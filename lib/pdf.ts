/** PDF helpers. All run in the browser with pdf-lib / PDF.js — files never leave the device. */
import JSZip from "jszip";

export async function mergePdfs(files: File[]): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib");
  const out = await PDFDocument.create();
  for (const file of files) {
    const src = await PDFDocument.load(await file.arrayBuffer());
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));
  }
  const bytes = await out.save();
  return new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
}

export async function splitPdf(
  file: File,
  ranges: { from: number; to: number }[]
): Promise<{ blob: Blob; name: string }[]> {
  const { PDFDocument } = await import("pdf-lib");
  const src = await PDFDocument.load(await file.arrayBuffer());
  const total = src.getPageCount();
  const base = file.name.replace(/\.pdf$/i, "");
  const results: { blob: Blob; name: string }[] = [];
  for (let i = 0; i < ranges.length; i++) {
    const { from, to } = ranges[i];
    if (from < 1 || to > total || from > to) {
      throw new Error(`Range ${from}–${to} is invalid. This PDF has ${total} pages.`);
    }
    const doc = await PDFDocument.create();
    const pages = await doc.copyPages(src, Array.from({ length: to - from + 1 }, (_, k) => from - 1 + k));
    pages.forEach((p) => doc.addPage(p));
    const bytes = await doc.save();
    results.push({
      blob: new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }),
      name: `${base}-pages-${from}-${to}.pdf`,
    });
  }
  return results;
}

export async function getPdfPageCount(file: File): Promise<number> {
  const { PDFDocument } = await import("pdf-lib");
  const src = await PDFDocument.load(await file.arrayBuffer());
  return src.getPageCount();
}

/** Parse a page selection like "1, 3-5, 7" into sorted, unique 1-based page numbers. */
export function parsePageSelection(input: string, total: number): number[] {
  const pages = new Set<number>();
  for (const part of input.split(",")) {
    const s = part.trim();
    if (!s) continue;
    const range = s.match(/^(\d+)\s*-\s*(\d+)$/);
    if (range) {
      const from = parseInt(range[1], 10);
      const to = parseInt(range[2], 10);
      if (from < 1 || to > total || from > to) {
        throw new Error(`Range “${s}” is invalid. This PDF has ${total} pages.`);
      }
      for (let p = from; p <= to; p++) pages.add(p);
    } else {
      const n = parseInt(s, 10);
      if (isNaN(n) || n < 1 || n > total) {
        throw new Error(`Page “${s}” is invalid. Enter page numbers from 1 to ${total}.`);
      }
      pages.add(n);
    }
  }
  if (pages.size === 0) throw new Error("Enter at least one page number.");
  return Array.from(pages).sort((a, b) => a - b);
}

function toBlob(bytes: Uint8Array): Blob {
  return new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
}

/** Rotate pages by 90, 180 or 270 degrees. `pages` is 1-based; omit to rotate all pages. */
export async function rotatePdf(
  file: File,
  degrees: 90 | 180 | 270,
  pages?: number[]
): Promise<Blob> {
  const { PDFDocument, degrees: deg } = await import("pdf-lib");
  const doc = await PDFDocument.load(await file.arrayBuffer());
  const total = doc.getPageCount();
  const targets = pages ?? Array.from({ length: total }, (_, i) => i + 1);
  for (const p of targets) {
    if (p < 1 || p > total) throw new Error(`Page ${p} does not exist. This PDF has ${total} pages.`);
    const page = doc.getPage(p - 1);
    const current = page.getRotation().angle;
    page.setRotation(deg((current + degrees) % 360));
  }
  return toBlob(await doc.save());
}

/** Delete the given 1-based pages. */
export async function deletePdfPages(file: File, pagesToDelete: number[]): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.load(await file.arrayBuffer());
  const total = doc.getPageCount();
  const sorted = Array.from(new Set(pagesToDelete)).sort((a, b) => b - a); // delete from the end first
  for (const p of sorted) {
    if (p < 1 || p > total) throw new Error(`Page ${p} does not exist. This PDF has ${total} pages.`);
    doc.removePage(p - 1);
  }
  if (doc.getPageCount() === 0) throw new Error("You cannot delete every page — at least one page must remain.");
  return toBlob(await doc.save());
}

/** Save only the given 1-based pages as a new PDF, in the order given. */
export async function extractPdfPages(file: File, pages: number[]): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib");
  const src = await PDFDocument.load(await file.arrayBuffer());
  const total = src.getPageCount();
  for (const p of pages) {
    if (p < 1 || p > total) throw new Error(`Page ${p} does not exist. This PDF has ${total} pages.`);
  }
  const doc = await PDFDocument.create();
  const copied = await doc.copyPages(src, pages.map((p) => p - 1));
  copied.forEach((p) => doc.addPage(p));
  return toBlob(await doc.save());
}

export type PageNumberPosition =
  | "bottom-center" | "bottom-left" | "bottom-right"
  | "top-center" | "top-left" | "top-right";
export type PageNumberFormat = "number" | "page-number" | "number-of" | "page-number-of";

export function formatPageNumber(format: PageNumberFormat, n: number, total: number): string {
  switch (format) {
    case "number": return `${n}`;
    case "page-number": return `Page ${n}`;
    case "number-of": return `${n} of ${total}`;
    case "page-number-of": return `Page ${n} of ${total}`;
  }
}

/** Stamp a page number on every page. */
export async function addPageNumbers(
  file: File,
  opts: { position?: PageNumberPosition; format?: PageNumberFormat; startAt?: number; fontSize?: number } = {}
): Promise<Blob> {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.load(await file.arrayBuffer());
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const size = opts.fontSize ?? 11;
  const position = opts.position ?? "bottom-center";
  const format = opts.format ?? "number";
  const startAt = opts.startAt ?? 1;
  const total = doc.getPageCount();
  doc.getPages().forEach((page, i) => {
    const n = startAt + i;
    const text = formatPageNumber(format, n, startAt + total - 1);
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(text, size);
    const margin = 24;
    const top = position.startsWith("top");
    const x =
      position.endsWith("center") ? (width - textWidth) / 2
      : position.endsWith("right") ? width - textWidth - margin
      : margin;
    const y = top ? height - margin - size : margin;
    page.drawText(text, { x, y, size, font, color: rgb(0.35, 0.35, 0.35) });
  });
  return toBlob(await doc.save());
}

export type WatermarkPosition = "center" | "top-left" | "top-right" | "bottom-left" | "bottom-right";

/** Stamp text across every page of a PDF. */
export async function addWatermark(
  file: File,
  opts: { text: string; opacity?: number; position?: WatermarkPosition; diagonal?: boolean; fontSize?: number }
): Promise<Blob> {
  const { PDFDocument, StandardFonts, rgb, degrees: deg } = await import("pdf-lib");
  const text = opts.text.trim();
  if (!text) throw new Error("Enter the watermark text first.");
  const doc = await PDFDocument.load(await file.arrayBuffer());
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const opacity = opts.opacity ?? 0.3;
  const diagonal = opts.diagonal ?? true;
  const position = opts.position ?? "center";
  doc.getPages().forEach((page) => {
    const { width, height } = page.getSize();
    // Shrink the text until it fits the page width (with a margin).
    let size = opts.fontSize ?? 48;
    while (size > 10 && font.widthOfTextAtSize(text, size) > width - 80) size -= 2;
    const textWidth = font.widthOfTextAtSize(text, size);
    const textHeight = size;
    let x = (width - textWidth) / 2;
    let y = (height - textHeight) / 2;
    if (position === "top-left" || position === "bottom-left") x = 36;
    if (position === "top-right" || position === "bottom-right") x = width - textWidth - 36;
    if (position.startsWith("top")) y = height - textHeight - 36;
    if (position.startsWith("bottom")) y = 36;
    page.drawText(text, {
      x, y, size, font,
      color: rgb(0.5, 0.5, 0.5),
      opacity,
      rotate: diagonal ? deg(45) : deg(0),
    });
  });
  return toBlob(await doc.save());
}

export async function jpgImagesToPdf(files: File[]): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.create();
  for (const file of files) {
    const bytes = await file.arrayBuffer();
    let img;
    if (/\.png$/i.test(file.name) || file.type === "image/png") {
      img = await doc.embedPng(bytes);
    } else {
      img = await doc.embedJpg(bytes);
    }
    const page = doc.addPage([img.width, img.height]);
    page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
  }
  const out = await doc.save();
  return new Blob([out as unknown as BlobPart], { type: "application/pdf" });
}

/** Render each PDF page to a JPG and return a ZIP blob. Progress callback receives 0–100. */
export async function pdfToJpgZip(
  file: File,
  scale = 2,
  onProgress?: (pct: number) => void
): Promise<Blob> {
  const pdfjs = await import("pdfjs-dist");
  // The worker is served as a static file from /public (copied from the
  // installed pdfjs-dist package — see the postinstall script). It is never
  // bundled by webpack, which would fail to minify it.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (pdfjs as any).GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const data = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data }).promise;
  const zip = new JSZip();
  const base = file.name.replace(/\.pdf$/i, "");
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Your browser could not create a canvas for rendering.");
    await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.92)
    );
    if (blob) zip.file(`${base}-page-${pageNum}.jpg`, blob);
    onProgress?.(Math.round((pageNum / pdf.numPages) * 100));
  }
  return zip.generateAsync({ type: "blob" });
}
