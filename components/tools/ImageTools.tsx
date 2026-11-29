"use client";

import { useState } from "react";
import FileDropzone from "@/components/FileDropzone";
import { ErrorAlert, PrimaryButton, DownloadResult } from "./shared";
import { downloadBlob, formatBytes, checkFileSize } from "@/lib/download";
import {
  compressImage,
  resizeImage,
  convertImage,
  rotateImage,
  watermarkImage,
  imageDimensions,
  FORMAT_LABEL,
  FORMAT_EXT,
  type ImageFormat,
  type ImageWatermarkPosition,
} from "@/lib/image";

function useSingleImage(accept: RegExp, maxMB = 20) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [dims, setDims] = useState<{ width: number; height: number } | null>(null);
  const [error, setError] = useState("");

  const addFiles = async (incoming: File[]) => {
    const f = incoming[0];
    if (!f) return;
    setError("");
    if (!accept.test(f.type)) return setError("That file type is not supported by this tool. Please choose an image file.");
    const sizeErr = checkFileSize(f, maxMB);
    if (sizeErr) return setError(sizeErr);
    if (preview) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(URL.createObjectURL(f));
    try {
      setDims(await imageDimensions(f));
    } catch {
      setDims(null);
    }
  };

  const reset = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview("");
    setDims(null);
    setError("");
  };

  return { file, preview, dims, error, setError, addFiles, reset };
}

function PreviewCard({ preview, file, dims }: { preview: string; file: File; dims: { width: number; height: number } | null }) {
  return (
    <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={preview} alt="Preview" className="max-h-72 w-full object-contain bg-slate-100 dark:bg-slate-800" />
      <div className="flex flex-wrap gap-x-4 gap-y-1 bg-white px-4 py-3 text-sm dark:bg-slate-900">
        <span className="font-medium">{file.name}</span>
        <span className="text-slate-400">{formatBytes(file.size)}</span>
        {dims && <span className="text-slate-400">{dims.width} × {dims.height} px</span>}
      </div>
    </div>
  );
}

/* ---------------- Image Compressor ---------------- */

export function ImageCompressorTool() {
  const img = useSingleImage(/^image\/(jpeg|png|webp)$/);
  const [quality, setQuality] = useState(70);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; name: string } | null>(null);

  const run = async () => {
    if (!img.file) return img.setError("Choose an image first.");
    img.setError("");
    setBusy(true);
    try {
      const blob = await compressImage(img.file, quality / 100);
      const name = img.file.name.replace(/\.[^.]+$/, "") + "-compressed." + (img.file.type.split("/")[1] === "jpeg" ? "jpg" : img.file.type.split("/")[1]);
      setResult({ blob, name });
    } catch (e) {
      img.setError(e instanceof Error ? e.message : "Compression failed. Try a smaller image.");
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    img.reset();
    setResult(null);
  };

  return (
    <div>
      <FileDropzone accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onFiles={img.addFiles} hint="JPG, PNG or WebP. The compressed image keeps the same format." />
      {img.file && img.preview && <PreviewCard preview={img.preview} file={img.file} dims={img.dims} />}
      <label className="mt-5 block">
        <span className="flex justify-between text-sm font-semibold">
          <span>Quality</span>
          <span className="text-indigo-600 dark:text-indigo-400">{quality}%</span>
        </span>
        <input
          type="range"
          min={10}
          max={95}
          value={quality}
          onChange={(e) => setQuality(parseInt(e.target.value, 10))}
          className="mt-2 w-full accent-indigo-600"
          aria-label="Compression quality"
        />
        <span className="mt-1 block text-xs text-slate-400">Lower quality = smaller file. 70% usually looks the same as the original.</span>
      </label>
      {img.error && <ErrorAlert message={img.error} />}
      <div className="mt-5">
        <PrimaryButton onClick={run} disabled={busy || !img.file}>{busy ? "Compressing…" : "Compress image"}</PrimaryButton>
      </div>
      {result && img.file && (
        <DownloadResult
          label="Download compressed image"
          detail={`${formatBytes(img.file.size)} → ${formatBytes(result.blob.size)} (${Math.max(0, Math.round((1 - result.blob.size / img.file.size) * 100))}% smaller)`}
          onDownload={() => downloadBlob(result.blob, result.name)}
          onReset={reset}
        />
      )}
    </div>
  );
}

/* ---------------- Image Resizer ---------------- */

export function ImageResizerTool() {
  const img = useSingleImage(/^image\/(jpeg|png|webp)$/);
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [keepAspect, setKeepAspect] = useState(true);
  const [format, setFormat] = useState<ImageFormat>("image/jpeg");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);

  const onWidth = (v: string) => {
    setWidth(v);
    if (keepAspect && img.dims && v) {
      const w = parseInt(v, 10);
      if (!isNaN(w)) setHeight(String(Math.round((img.dims.height / img.dims.width) * w)));
    }
  };
  const onHeight = (v: string) => {
    setHeight(v);
    if (keepAspect && img.dims && v) {
      const h = parseInt(v, 10);
      if (!isNaN(h)) setWidth(String(Math.round((img.dims.width / img.dims.height) * h)));
    }
  };

  const run = async () => {
    if (!img.file) return img.setError("Choose an image first.");
    const w = parseInt(width, 10);
    const h = parseInt(height, 10);
    if (isNaN(w) || isNaN(h) || w < 1 || h < 1 || w > 8000 || h > 8000) {
      return img.setError("Enter a valid width and height between 1 and 8000 pixels.");
    }
    img.setError("");
    setBusy(true);
    try {
      setResult(await resizeImage(img.file, w, h, format));
    } catch (e) {
      img.setError(e instanceof Error ? e.message : "Resizing failed. Try smaller dimensions.");
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    img.reset();
    setResult(null);
    setWidth("");
    setHeight("");
  };

  return (
    <div>
      <FileDropzone accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onFiles={img.addFiles} hint="JPG, PNG or WebP." />
      {img.file && img.preview && <PreviewCard preview={img.preview} file={img.file} dims={img.dims} />}
      {img.dims && (
        <div className="mt-5 grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-sm font-semibold">Width (px)</span>
            <input value={width} onChange={(e) => onWidth(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder={String(img.dims.width)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800" />
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Height (px)</span>
            <input value={height} onChange={(e) => onHeight(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder={String(img.dims.height)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800" />
          </label>
        </div>
      )}
      <label className="mt-4 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={keepAspect} onChange={(e) => setKeepAspect(e.target.checked)} className="h-4 w-4 accent-indigo-600" />
        Keep aspect ratio (changing one side updates the other)
      </label>
      <label className="mt-4 block">
        <span className="text-sm font-semibold">Output format</span>
        <select value={format} onChange={(e) => setFormat(e.target.value as ImageFormat)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800">
          <option value="image/jpeg">JPG</option>
          <option value="image/png">PNG</option>
          <option value="image/webp">WebP</option>
        </select>
      </label>
      <div className="mt-4 flex flex-wrap gap-2">
        {[
          { label: "1080 × 1080 (Instagram)", w: 1080, h: 1080 },
          { label: "1920 × 1080 (HD)", w: 1920, h: 1080 },
          { label: "800 × 800", w: 800, h: 800 },
        ].map((p) => (
          <button key={p.label} onClick={() => { setWidth(String(p.w)); setHeight(String(p.h)); }} className="rounded-full border border-slate-300 px-3 py-1.5 text-xs font-medium hover:border-indigo-500 dark:border-slate-600">
            {p.label}
          </button>
        ))}
      </div>
      {img.error && <ErrorAlert message={img.error} />}
      <div className="mt-5">
        <PrimaryButton onClick={run} disabled={busy || !img.file}>{busy ? "Resizing…" : "Resize image"}</PrimaryButton>
      </div>
      {result && img.file && (
        <DownloadResult
          label="Download resized image"
          detail={`${width} × ${height} px, ${FORMAT_LABEL[format]}, ${formatBytes(result.size)}`}
          onDownload={() => downloadBlob(result, img.file!.name.replace(/\.[^.]+$/, "") + `-resized.${FORMAT_EXT[format]}`)}
          onReset={reset}
        />
      )}
    </div>
  );
}

/* ---------------- Image Converter ---------------- */

export function ImageConverterTool() {
  const img = useSingleImage(/^image\/(jpeg|png|webp)$/);
  const [format, setFormat] = useState<ImageFormat>("image/png");
  const [quality, setQuality] = useState(92);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);
  const [resultPreview, setResultPreview] = useState("");

  const run = async () => {
    if (!img.file) return img.setError("Choose an image first.");
    img.setError("");
    setBusy(true);
    try {
      const blob = await convertImage(img.file, format, quality / 100);
      if (resultPreview) URL.revokeObjectURL(resultPreview);
      setResultPreview(URL.createObjectURL(blob));
      setResult(blob);
    } catch (e) {
      img.setError(e instanceof Error ? e.message : "Conversion failed.");
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    img.reset();
    if (resultPreview) URL.revokeObjectURL(resultPreview);
    setResult(null);
    setResultPreview("");
  };

  return (
    <div>
      <FileDropzone accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onFiles={img.addFiles} hint="JPG, PNG or WebP in — JPG, PNG or WebP out." />
      {img.file && img.preview && <PreviewCard preview={img.preview} file={img.file} dims={img.dims} />}
      <label className="mt-5 block">
        <span className="text-sm font-semibold">Convert to</span>
        <select value={format} onChange={(e) => setFormat(e.target.value as ImageFormat)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800">
          <option value="image/jpeg">JPG — smallest, no transparency</option>
          <option value="image/png">PNG — lossless, keeps transparency</option>
          <option value="image/webp">WebP — modern, small and sharp</option>
        </select>
      </label>
      {(format === "image/jpeg" || format === "image/webp") && (
        <label className="mt-4 block">
          <span className="flex justify-between text-sm font-semibold">
            <span>Quality</span>
            <span className="text-indigo-600 dark:text-indigo-400">{quality}%</span>
          </span>
          <input type="range" min={10} max={100} value={quality} onChange={(e) => setQuality(parseInt(e.target.value, 10))} className="mt-2 w-full accent-indigo-600" aria-label="Output quality" />
        </label>
      )}
      {img.error && <ErrorAlert message={img.error} />}
      <div className="mt-5">
        <PrimaryButton onClick={run} disabled={busy || !img.file}>{busy ? "Converting…" : `Convert to ${FORMAT_LABEL[format]}`}</PrimaryButton>
      </div>
      {result && resultPreview && (
        <div className="mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={resultPreview} alt="Converted preview" className="max-h-64 w-full rounded-2xl border border-slate-200 object-contain bg-slate-100 dark:border-slate-700 dark:bg-slate-800" />
          <DownloadResult
            label={`Download ${FORMAT_LABEL[format]}`}
            detail={`${formatBytes(result.size)}`}
            onDownload={() => downloadBlob(result, img.file!.name.replace(/\.[^.]+$/, "") + `.${FORMAT_EXT[format]}`)}
            onReset={reset}
          />
        </div>
      )}
    </div>
  );
}

/* ---------------- Image Rotation ---------------- */

export function ImageRotationTool() {
  const img = useSingleImage(/^image\/(jpeg|png|webp)$/);
  const [degrees, setDegrees] = useState<90 | 180 | 270>(90);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [format, setFormat] = useState<ImageFormat>("image/jpeg");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);
  const [resultPreview, setResultPreview] = useState("");

  const run = async () => {
    if (!img.file) return img.setError("Choose an image first.");
    img.setError("");
    setBusy(true);
    try {
      const blob = await rotateImage(img.file, degrees, { flipHorizontal: flipH, flipVertical: flipV, format });
      if (resultPreview) URL.revokeObjectURL(resultPreview);
      setResultPreview(URL.createObjectURL(blob));
      setResult(blob);
    } catch (e) {
      img.setError(e instanceof Error ? e.message : "Rotation failed.");
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    img.reset();
    if (resultPreview) URL.revokeObjectURL(resultPreview);
    setResult(null);
    setResultPreview("");
    setFlipH(false);
    setFlipV(false);
  };

  const desc = [
    `Rotated ${degrees}°`,
    flipH ? "flipped horizontally" : "",
    flipV ? "flipped vertically" : "",
  ].filter(Boolean).join(", ");

  return (
    <div>
      <FileDropzone accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onFiles={img.addFiles} hint="JPG, PNG or WebP. Rotating never uploads the image." />
      {img.file && img.preview && <PreviewCard preview={img.preview} file={img.file} dims={img.dims} />}
      <div className="mt-5">
        <span className="text-sm font-semibold">Rotate</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {([90, 180, 270] as const).map((d) => (
            <button
              key={d}
              onClick={() => setDegrees(d)}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${degrees === d ? "bg-indigo-600 text-white" : "border border-slate-300 hover:border-indigo-500 dark:border-slate-600"}`}
            >
              {d}° clockwise
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm dark:border-slate-700">
          <input type="checkbox" checked={flipH} onChange={(e) => setFlipH(e.target.checked)} className="h-4 w-4 accent-indigo-600" />
          Flip horizontal (mirror)
        </label>
        <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm dark:border-slate-700">
          <input type="checkbox" checked={flipV} onChange={(e) => setFlipV(e.target.checked)} className="h-4 w-4 accent-indigo-600" />
          Flip vertical
        </label>
      </div>
      <label className="mt-4 block">
        <span className="text-sm font-semibold">Output format</span>
        <select value={format} onChange={(e) => setFormat(e.target.value as ImageFormat)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800">
          <option value="image/jpeg">JPG</option>
          <option value="image/png">PNG</option>
          <option value="image/webp">WebP</option>
        </select>
      </label>
      {img.error && <ErrorAlert message={img.error} />}
      <div className="mt-5">
        <PrimaryButton onClick={run} disabled={busy || !img.file}>{busy ? "Rotating…" : "Rotate image"}</PrimaryButton>
      </div>
      {result && resultPreview && (
        <div className="mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={resultPreview} alt="Rotated preview" className="max-h-64 w-full rounded-2xl border border-slate-200 object-contain bg-slate-100 dark:border-slate-700 dark:bg-slate-800" />
          <DownloadResult
            label={`Download ${FORMAT_LABEL[format]}`}
            detail={desc}
            onDownload={() => downloadBlob(result, img.file!.name.replace(/\.[^.]+$/, "") + `-rotated.${FORMAT_EXT[format]}`)}
            onReset={reset}
          />
        </div>
      )}
    </div>
  );
}

/* ---------------- Image Watermark ---------------- */

export function ImageWatermarkTool() {
  const img = useSingleImage(/^image\/(jpeg|png|webp)$/);
  const [text, setText] = useState("© ToolKit");
  const [position, setPosition] = useState<ImageWatermarkPosition>("bottom-right");
  const [opacity, setOpacity] = useState(50);
  const [fontSize, setFontSize] = useState("");
  const [color, setColor] = useState("#ffffff");
  const [format, setFormat] = useState<ImageFormat>("image/jpeg");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);
  const [resultPreview, setResultPreview] = useState("");

  const run = async () => {
    if (!img.file) return img.setError("Choose an image first.");
    if (!text.trim()) return img.setError("Enter the watermark text first.");
    const size = fontSize.trim() === "" ? undefined : parseInt(fontSize, 10);
    if (size !== undefined && (isNaN(size) || size < 8 || size > 500)) {
      return img.setError("Font size must be between 8 and 500 pixels.");
    }
    img.setError("");
    setBusy(true);
    try {
      const blob = await watermarkImage(img.file, {
        text, position, opacity: opacity / 100, fontSize: size, color, format,
      });
      if (resultPreview) URL.revokeObjectURL(resultPreview);
      setResultPreview(URL.createObjectURL(blob));
      setResult(blob);
    } catch (e) {
      img.setError(e instanceof Error ? e.message : "Could not add the watermark.");
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    img.reset();
    if (resultPreview) URL.revokeObjectURL(resultPreview);
    setResult(null);
    setResultPreview("");
    setText("© ToolKit");
    setOpacity(50);
  };

  return (
    <div>
      <FileDropzone accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onFiles={img.addFiles} hint="JPG, PNG or WebP. The watermark is drawn on your device." />
      {img.file && img.preview && <PreviewCard preview={img.preview} file={img.file} dims={img.dims} />}
      <label className="mt-5 block">
        <span className="text-sm font-semibold">Watermark text</span>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g. © Your Name"
          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800"
        />
      </label>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold">Position</span>
          <select value={position} onChange={(e) => setPosition(e.target.value as ImageWatermarkPosition)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none dark:border-slate-600 dark:bg-slate-800">
            <option value="bottom-right">Bottom right</option>
            <option value="bottom-left">Bottom left</option>
            <option value="top-right">Top right</option>
            <option value="top-left">Top left</option>
            <option value="center">Centre</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Font size (px) — blank = auto</span>
          <input
            value={fontSize}
            onChange={(e) => setFontSize(e.target.value.replace(/\D/g, ""))}
            inputMode="numeric"
            placeholder={img.dims ? String(Math.max(20, Math.round(img.dims.width / 15))) : "auto"}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800"
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Text colour</span>
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="mt-1.5 h-11 w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-1 dark:border-slate-600 dark:bg-slate-800" aria-label="Watermark colour" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Output format</span>
          <select value={format} onChange={(e) => setFormat(e.target.value as ImageFormat)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none dark:border-slate-600 dark:bg-slate-800">
            <option value="image/jpeg">JPG</option>
            <option value="image/png">PNG</option>
            <option value="image/webp">WebP</option>
          </select>
        </label>
      </div>
      <label className="mt-4 block">
        <span className="flex justify-between text-sm font-semibold">
          <span>Opacity</span>
          <span className="text-indigo-600 dark:text-indigo-400">{opacity}%</span>
        </span>
        <input type="range" min={10} max={100} value={opacity} onChange={(e) => setOpacity(parseInt(e.target.value, 10))} className="mt-2 w-full accent-indigo-600" aria-label="Watermark opacity" />
      </label>
      {img.error && <ErrorAlert message={img.error} />}
      <div className="mt-5">
        <PrimaryButton onClick={run} disabled={busy || !img.file}>{busy ? "Adding watermark…" : "Add watermark"}</PrimaryButton>
      </div>
      {result && resultPreview && (
        <div className="mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={resultPreview} alt="Watermarked preview" className="max-h-64 w-full rounded-2xl border border-slate-200 object-contain bg-slate-100 dark:border-slate-700 dark:bg-slate-800" />
          <DownloadResult
            label={`Download ${FORMAT_LABEL[format]}`}
            detail={`“${text}” added at ${opacity}% opacity.`}
            onDownload={() => downloadBlob(result, img.file!.name.replace(/\.[^.]+$/, "") + `-watermarked.${FORMAT_EXT[format]}`)}
            onReset={reset}
          />
        </div>
      )}
    </div>
  );
}
