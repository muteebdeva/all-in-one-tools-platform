/** Image helpers — Canvas API + browser-image-compression. All local. */

export type ImageFormat = "image/jpeg" | "image/png" | "image/webp";

export const FORMAT_LABEL: Record<ImageFormat, string> = {
  "image/jpeg": "JPG",
  "image/png": "PNG",
  "image/webp": "WebP",
};

export const FORMAT_EXT: Record<ImageFormat, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export function loadImage(file: File | Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("That file could not be read as an image. Please try a JPG, PNG or WebP file."));
    };
    img.src = url;
  });
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: ImageFormat,
  quality = 0.92
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Could not create the image. Your browser may be out of memory."))),
      type,
      quality
    );
  });
}

export function drawToCanvas(img: HTMLImageElement, width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not create a canvas.");
  // White background so PNG transparency becomes white in JPG output.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** Compress with browser-image-compression (dynamic import — only loaded on this tool). */
export async function compressImage(
  file: File,
  quality: number, // 0–1
  maxWidthOrHeight = 1920
): Promise<Blob> {
  const imageCompression = (await import("browser-image-compression")).default;
  return imageCompression(file, {
    maxSizeMB: 10,
    maxWidthOrHeight,
    initialQuality: quality,
    useWebWorker: true,
  });
}

/** Resize to exact dimensions (keeps aspect only if one side is left blank by the caller). */
export async function resizeImage(
  file: File,
  width: number,
  height: number,
  format: ImageFormat,
  quality = 0.92
): Promise<Blob> {
  const img = await loadImage(file);
  const canvas = drawToCanvas(img, width, height);
  return canvasToBlob(canvas, format, quality);
}

/** Convert format, optionally scaling down so huge photos don't crash phones. */
export async function convertImage(
  file: File,
  format: ImageFormat,
  quality = 0.92,
  maxDimension = 4000
): Promise<Blob> {
  const img = await loadImage(file);
  let { width, height } = img;
  if (Math.max(width, height) > maxDimension) {
    const ratio = maxDimension / Math.max(width, height);
    width *= ratio;
    height *= ratio;
  }
  const canvas = drawToCanvas(img, width, height);
  return canvasToBlob(canvas, format, quality);
}

export function imageDimensions(file: File): Promise<{ width: number; height: number }> {
  return loadImage(file).then((img) => ({ width: img.naturalWidth, height: img.naturalHeight }));
}

/** Rotate 90/180/270 degrees and optionally flip. Output keeps the input format unless told otherwise. */
export async function rotateImage(
  file: File,
  degrees: 90 | 180 | 270,
  opts: { flipHorizontal?: boolean; flipVertical?: boolean; format?: ImageFormat; quality?: number } = {}
): Promise<Blob> {
  const img = await loadImage(file);
  const swap = degrees === 90 || degrees === 270;
  const canvas = document.createElement("canvas");
  canvas.width = swap ? img.naturalHeight : img.naturalWidth;
  canvas.height = swap ? img.naturalWidth : img.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not create a canvas.");
  const format = opts.format ?? (file.type as ImageFormat) ?? "image/jpeg";
  if (format === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((degrees * Math.PI) / 180);
  ctx.scale(opts.flipHorizontal ? -1 : 1, opts.flipVertical ? -1 : 1);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  return canvasToBlob(canvas, format, opts.quality ?? 0.92);
}

export type ImageWatermarkPosition =
  | "center" | "top-left" | "top-right" | "bottom-left" | "bottom-right";

/** Draw text over an image. Font size is in pixels on the image itself. */
export async function watermarkImage(
  file: File,
  opts: {
    text: string;
    position?: ImageWatermarkPosition;
    opacity?: number;
    fontSize?: number;
    color?: string;
    format?: ImageFormat;
    quality?: number;
  }
): Promise<Blob> {
  const text = opts.text.trim();
  if (!text) throw new Error("Enter the watermark text first.");
  const img = await loadImage(file);
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not create a canvas.");
  ctx.drawImage(img, 0, 0);
  const size = opts.fontSize ?? Math.max(20, Math.round(img.naturalWidth / 15));
  const opacity = opts.opacity ?? 0.5;
  const position = opts.position ?? "bottom-right";
  ctx.font = `bold ${size}px sans-serif`;
  ctx.globalAlpha = opacity;
  ctx.fillStyle = opts.color ?? "#ffffff";
  ctx.strokeStyle = "rgba(0,0,0,0.45)";
  ctx.lineWidth = Math.max(2, size / 12);
  const margin = Math.round(size * 0.6);
  ctx.textBaseline = "middle";
  const x =
    position.endsWith("left") ? margin
    : position.endsWith("right") ? canvas.width - margin
    : canvas.width / 2;
  const y =
    position.startsWith("top") ? margin + size / 2
    : position.startsWith("bottom") ? canvas.height - margin - size / 2
    : canvas.height / 2;
  ctx.textAlign = position.endsWith("left") ? "left" : position.endsWith("right") ? "right" : "center";
  ctx.strokeText(text, x, y);
  ctx.fillText(text, x, y);
  ctx.globalAlpha = 1;
  const format = opts.format ?? (file.type as ImageFormat) ?? "image/jpeg";
  return canvasToBlob(canvas, format, opts.quality ?? 0.92);
}
