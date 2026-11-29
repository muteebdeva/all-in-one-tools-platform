"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, FileText, Trash2, X } from "lucide-react";
import FileDropzone from "@/components/FileDropzone";
import { ErrorAlert, PrimaryButton, ProgressBar, DownloadResult } from "./shared";
import { downloadBlob, formatBytes, checkFileSize } from "@/lib/download";
import {
  mergePdfs, splitPdf, getPdfPageCount, jpgImagesToPdf, pdfToJpgZip,
  rotatePdf, deletePdfPages, extractPdfPages, addPageNumbers, addWatermark,
  parsePageSelection,
  type PageNumberPosition, type PageNumberFormat, type WatermarkPosition,
} from "@/lib/pdf";
import JSZip from "jszip";

/* ---------------- Merge PDF ---------------- */

export function MergePdfTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);

  const addFiles = (incoming: File[]) => {
    setError("");
    setResult(null);
    const bad = incoming.filter((f) => f.type !== "application/pdf" && !/\.pdf$/i.test(f.name));
    if (bad.length) return setError("Only PDF files are accepted. Please remove non-PDF files and try again.");
    for (const f of incoming) {
      const sizeErr = checkFileSize(f, 50);
      if (sizeErr) return setError(sizeErr);
    }
    setFiles((prev) => [...prev, ...incoming]);
  };

  const move = (i: number, dir: -1 | 1) => {
    setFiles((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  const run = async () => {
    if (files.length < 2) return setError("Choose at least 2 PDF files to merge.");
    setError("");
    setBusy(true);
    try {
      setResult(await mergePdfs(files));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Merging failed. The files may be damaged or password-protected.");
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setFiles([]);
    setResult(null);
    setError("");
  };

  return (
    <div>
      <FileDropzone accept="application/pdf,.pdf" multiple onFiles={addFiles} hint="Add 2 or more PDF files. They merge in the order shown below." />
      {files.length > 0 && (
        <ul className="mt-4 space-y-2">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900">
              <FileText className="h-4 w-4 shrink-0 text-red-500" />
              <span className="min-w-0 flex-1 truncate font-medium">{f.name}</span>
              <span className="shrink-0 text-xs text-slate-400">{formatBytes(f.size)}</span>
              <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" className="rounded p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"><ArrowUp className="h-4 w-4" /></button>
              <button onClick={() => move(i, 1)} disabled={i === files.length - 1} aria-label="Move down" className="rounded p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"><ArrowDown className="h-4 w-4" /></button>
              <button onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label="Remove file" className="rounded p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950"><X className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}
      {error && <ErrorAlert message={error} />}
      <div className="mt-5 flex flex-wrap gap-2">
        <PrimaryButton onClick={run} disabled={busy || files.length < 2}>{busy ? "Merging…" : "Merge PDFs"}</PrimaryButton>
        {files.length > 0 && (
          <button onClick={reset} className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold dark:border-slate-600">Clear all</button>
        )}
      </div>
      {result && (
        <DownloadResult
          label="Download merged PDF"
          detail={`${files.length} files combined.`}
          onDownload={() => downloadBlob(result, "merged.pdf")}
          onReset={reset}
        />
      )}
    </div>
  );
}

/* ---------------- Split PDF ---------------- */

function parseRanges(input: string): { from: number; to: number }[] {
  return input
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((part) => {
      const m = part.match(/^(\d+)\s*-\s*(\d+)$/);
      if (m) return { from: parseInt(m[1], 10), to: parseInt(m[2], 10) };
      const single = parseInt(part, 10);
      if (!isNaN(single)) return { from: single, to: single };
      throw new Error(`Could not understand “${part}”. Use ranges like 1-3, 5, 7-9.`);
    });
}

export function SplitPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<number | null>(null);
  const [ranges, setRanges] = useState("1-3");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);
  const [partCount, setPartCount] = useState(0);

  const addFiles = async (incoming: File[]) => {
    const f = incoming[0];
    if (!f) return;
    setError("");
    setResult(null);
    if (f.type !== "application/pdf" && !/\.pdf$/i.test(f.name)) return setError("Please choose a PDF file.");
    const sizeErr = checkFileSize(f, 50);
    if (sizeErr) return setError(sizeErr);
    setFile(f);
    try {
      const count = await getPdfPageCount(f);
      setPages(count);
      setRanges(`1-${Math.min(3, count)}`);
    } catch {
      setError("That PDF could not be read. It may be damaged or password-protected.");
      setFile(null);
    }
  };

  const run = async () => {
    if (!file) return setError("Choose a PDF file first.");
    let parsed;
    try {
      parsed = parseRanges(ranges);
    } catch (e) {
      return setError(e instanceof Error ? e.message : "Invalid page ranges.");
    }
    setError("");
    setBusy(true);
    try {
      const parts = await splitPdf(file, parsed);
      const zip = new JSZip();
      parts.forEach((p) => zip.file(p.name, p.blob));
      setResult(await zip.generateAsync({ type: "blob" }));
      setPartCount(parts.length);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Splitting failed.");
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPages(null);
    setResult(null);
    setError("");
    setRanges("1-3");
  };

  return (
    <div>
      <FileDropzone accept="application/pdf,.pdf" onFiles={addFiles} hint="Choose one PDF file to split." />
      {file && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900">
          <span className="font-medium">{file.name}</span>
          <span className="text-slate-400"> — {pages !== null ? `${pages} pages` : "reading…"}</span>
        </div>
      )}
      {pages !== null && (
        <label className="mt-4 block">
          <span className="text-sm font-semibold">Page ranges</span>
          <input
            value={ranges}
            onChange={(e) => setRanges(e.target.value)}
            placeholder="e.g. 1-3, 5, 7-9"
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800"
          />
          <span className="mt-1 block text-xs text-slate-400">Each range becomes a separate PDF. They download together as a ZIP.</span>
        </label>
      )}
      {error && <ErrorAlert message={error} />}
      <div className="mt-5">
        <PrimaryButton onClick={run} disabled={busy || !file}>{busy ? "Splitting…" : "Split PDF"}</PrimaryButton>
      </div>
      {result && (
        <DownloadResult
          label="Download ZIP with split PDFs"
          detail={`${partCount} file${partCount === 1 ? "" : "s"} created.`}
          onDownload={() => downloadBlob(result, "split-pdf.zip")}
          onReset={reset}
        />
      )}
    </div>
  );
}

/* ---------------- JPG to PDF ---------------- */

export function JpgToPdfTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);

  const addFiles = (incoming: File[]) => {
    setError("");
    setResult(null);
    const bad = incoming.filter((f) => !/^image\/(jpeg|png)$/.test(f.type));
    if (bad.length) return setError("Only JPG and PNG images are accepted for this tool.");
    for (const f of incoming) {
      const sizeErr = checkFileSize(f, 20);
      if (sizeErr) return setError(sizeErr);
    }
    setFiles((prev) => [...prev, ...incoming]);
    setPreviews((prev) => [...prev, ...incoming.map((f) => URL.createObjectURL(f))]);
  };

  const removeAt = (i: number) => {
    URL.revokeObjectURL(previews[i]);
    setFiles(files.filter((_, j) => j !== i));
    setPreviews(previews.filter((_, j) => j !== i));
  };

  const run = async () => {
    if (files.length === 0) return setError("Choose at least one image.");
    setError("");
    setBusy(true);
    try {
      setResult(await jpgImagesToPdf(files));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create the PDF. The images may be damaged.");
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    previews.forEach((u) => URL.revokeObjectURL(u));
    setFiles([]);
    setPreviews([]);
    setResult(null);
    setError("");
  };

  return (
    <div>
      <FileDropzone accept="image/jpeg,image/png,.jpg,.jpeg,.png" multiple onFiles={addFiles} hint="Add JPG or PNG images. Each image becomes one page, in order." />
      {previews.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {previews.map((src, i) => (
            <div key={src} className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`Page ${i + 1}`} className="h-28 w-full object-cover" />
              <button onClick={() => removeAt(i)} aria-label={`Remove image ${i + 1}`} className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1.5 py-0.5 text-[11px] text-white">Page {i + 1}</span>
            </div>
          ))}
        </div>
      )}
      {error && <ErrorAlert message={error} />}
      <div className="mt-5">
        <PrimaryButton onClick={run} disabled={busy || files.length === 0}>{busy ? "Creating PDF…" : "Create PDF"}</PrimaryButton>
      </div>
      {result && (
        <DownloadResult
          label="Download PDF"
          detail={`${files.length} image${files.length === 1 ? "" : "s"} → 1 PDF.`}
          onDownload={() => downloadBlob(result, "images.pdf")}
          onReset={reset}
        />
      )}
    </div>
  );
}

/* ---------------- PDF to JPG ---------------- */

export function PdfToJpgTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<number | null>(null);
  const [quality, setQuality] = useState<"1.5" | "2" | "3">("2");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);

  const addFiles = async (incoming: File[]) => {
    const f = incoming[0];
    if (!f) return;
    setError("");
    setResult(null);
    setProgress(0);
    if (f.type !== "application/pdf" && !/\.pdf$/i.test(f.name)) return setError("Please choose a PDF file.");
    const sizeErr = checkFileSize(f, 50);
    if (sizeErr) return setError(sizeErr);
    setFile(f);
    try {
      setPages(await getPdfPageCount(f));
    } catch {
      setError("That PDF could not be read. It may be damaged or password-protected.");
      setFile(null);
    }
  };

  const run = async () => {
    if (!file) return setError("Choose a PDF file first.");
    setError("");
    setBusy(true);
    setProgress(0);
    try {
      setResult(await pdfToJpgZip(file, parseFloat(quality), setProgress));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Conversion failed. Large PDFs may run out of memory on phones — try fewer pages.");
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPages(null);
    setResult(null);
    setError("");
    setProgress(0);
  };

  return (
    <div>
      <FileDropzone accept="application/pdf,.pdf" onFiles={addFiles} hint="Choose one PDF. Every page becomes a JPG image, downloaded as a ZIP." />
      {file && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900">
          <span className="font-medium">{file.name}</span>
          <span className="text-slate-400"> — {pages !== null ? `${pages} pages` : "reading…"}</span>
        </div>
      )}
      <label className="mt-4 block">
        <span className="text-sm font-semibold">Image quality</span>
        <select
          value={quality}
          onChange={(e) => setQuality(e.target.value as "1.5" | "2" | "3")}
          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800"
        >
          <option value="1.5">Standard (smaller files)</option>
          <option value="2">High (recommended)</option>
          <option value="3">Very high (large files)</option>
        </select>
      </label>
      {busy && <ProgressBar value={progress} label="Rendering pages…" />}
      {error && <ErrorAlert message={error} />}
      <div className="mt-5">
        <PrimaryButton onClick={run} disabled={busy || !file}>{busy ? "Converting…" : "Convert to JPG"}</PrimaryButton>
      </div>
      {result && (
        <DownloadResult
          label="Download ZIP with JPGs"
          detail={pages !== null ? `${pages} page${pages === 1 ? "" : "s"} converted.` : undefined}
          onDownload={() => downloadBlob(result, "pdf-pages.zip")}
          onReset={reset}
        />
      )}
    </div>
  );
}

/* ---------------- Shared single-PDF helper (Stage 2 tools) ---------------- */

function useSinglePdf() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);

  const addFiles = async (incoming: File[]) => {
    const f = incoming[0];
    if (!f) return;
    setError("");
    setResult(null);
    if (f.type !== "application/pdf" && !/\.pdf$/i.test(f.name)) return setError("Please choose a PDF file.");
    const sizeErr = checkFileSize(f, 50);
    if (sizeErr) return setError(sizeErr);
    setFile(f);
    try {
      setPages(await getPdfPageCount(f));
    } catch {
      setError("That PDF could not be read. It may be damaged or password-protected.");
      setFile(null);
    }
  };

  const reset = () => {
    setFile(null);
    setPages(null);
    setResult(null);
    setError("");
    setBusy(false);
  };

  return { file, pages, error, setError, busy, setBusy, result, setResult, addFiles, reset };
}

function PdfFileCard({ file, pages }: { file: File; pages: number | null }) {
  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900">
      <span className="font-medium">{file.name}</span>
      <span className="text-slate-400"> — {pages !== null ? `${pages} page${pages === 1 ? "" : "s"}` : "reading…"}</span>
    </div>
  );
}

const inputCls =
  "mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800";
const labelCls = "mt-4 block text-sm font-semibold";

/* ---------------- Rotate PDF ---------------- */

export function RotatePdfTool() {
  const pdf = useSinglePdf();
  const [degrees, setDegrees] = useState<90 | 180 | 270>(90);
  const [scope, setScope] = useState<"all" | "pages">("all");
  const [pageInput, setPageInput] = useState("1");

  const run = async () => {
    if (!pdf.file || pdf.pages === null) return pdf.setError("Choose a PDF file first.");
    let targets: number[] | undefined;
    if (scope === "pages") {
      try {
        targets = parsePageSelection(pageInput, pdf.pages);
      } catch (e) {
        return pdf.setError(e instanceof Error ? e.message : "Invalid page selection.");
      }
    }
    pdf.setError("");
    pdf.setBusy(true);
    try {
      pdf.setResult(await rotatePdf(pdf.file, degrees, targets));
    } catch (e) {
      pdf.setError(e instanceof Error ? e.message : "Rotation failed.");
    } finally {
      pdf.setBusy(false);
    }
  };

  const reset = () => {
    pdf.reset();
    setScope("all");
    setPageInput("1");
  };

  return (
    <div>
      <FileDropzone accept="application/pdf,.pdf" onFiles={pdf.addFiles} hint="Choose one PDF to rotate." />
      {pdf.file && <PdfFileCard file={pdf.file} pages={pdf.pages} />}
      <div className="mt-4">
        <span className="text-sm font-semibold">Rotate by</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {([90, 180, 270] as const).map((d) => (
            <button
              key={d}
              onClick={() => setDegrees(d)}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${degrees === d ? "bg-indigo-600 text-white" : "border border-slate-300 hover:border-indigo-500 dark:border-slate-600"}`}
            >
              {d}°
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4">
        <span className="text-sm font-semibold">Which pages?</span>
        <div className="mt-2 flex flex-wrap gap-2">
          <button onClick={() => setScope("all")} className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${scope === "all" ? "bg-indigo-600 text-white" : "border border-slate-300 hover:border-indigo-500 dark:border-slate-600"}`}>All pages</button>
          <button onClick={() => setScope("pages")} className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${scope === "pages" ? "bg-indigo-600 text-white" : "border border-slate-300 hover:border-indigo-500 dark:border-slate-600"}`}>Selected pages</button>
        </div>
        {scope === "pages" && (
          <input
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value)}
            placeholder="e.g. 1, 3-5"
            className={inputCls}
            aria-label="Pages to rotate"
          />
        )}
      </div>
      {pdf.error && <ErrorAlert message={pdf.error} />}
      <div className="mt-5">
        <PrimaryButton onClick={run} disabled={pdf.busy || !pdf.file}>{pdf.busy ? "Rotating…" : "Rotate PDF"}</PrimaryButton>
      </div>
      {pdf.result && (
        <DownloadResult
          label="Download rotated PDF"
          detail={scope === "all" ? `All pages rotated ${degrees}°.` : `${pageInput} rotated ${degrees}°.`}
          onDownload={() => downloadBlob(pdf.result!, "rotated.pdf")}
          onReset={reset}
        />
      )}
    </div>
  );
}

/* ---------------- Delete PDF Pages ---------------- */

export function DeletePdfPagesTool() {
  const pdf = useSinglePdf();
  const [pageInput, setPageInput] = useState("2");
  const [remaining, setRemaining] = useState<number | null>(null);

  const run = async () => {
    if (!pdf.file || pdf.pages === null) return pdf.setError("Choose a PDF file first.");
    let targets: number[];
    try {
      targets = parsePageSelection(pageInput, pdf.pages);
    } catch (e) {
      return pdf.setError(e instanceof Error ? e.message : "Invalid page selection.");
    }
    if (targets.length >= pdf.pages) return pdf.setError("You cannot delete every page — at least one page must remain.");
    pdf.setError("");
    pdf.setBusy(true);
    try {
      const out = await deletePdfPages(pdf.file, targets);
      pdf.setResult(out);
      setRemaining(pdf.pages - targets.length);
    } catch (e) {
      pdf.setError(e instanceof Error ? e.message : "Could not delete those pages.");
    } finally {
      pdf.setBusy(false);
    }
  };

  const reset = () => {
    pdf.reset();
    setPageInput("2");
    setRemaining(null);
  };

  return (
    <div>
      <FileDropzone accept="application/pdf,.pdf" onFiles={pdf.addFiles} hint="Choose one PDF, then pick the pages to remove." />
      {pdf.file && <PdfFileCard file={pdf.file} pages={pdf.pages} />}
      {pdf.pages !== null && (
        <label className={labelCls}>
          Pages to delete
          <input
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value)}
            placeholder="e.g. 2, 4-6"
            className={inputCls}
          />
          <span className="mt-1 block text-xs font-normal text-slate-400">Separate pages with commas, use a dash for a range. The rest of the PDF stays in order.</span>
        </label>
      )}
      {pdf.error && <ErrorAlert message={pdf.error} />}
      <div className="mt-5">
        <PrimaryButton onClick={run} disabled={pdf.busy || !pdf.file}>{pdf.busy ? "Deleting…" : "Delete pages"}</PrimaryButton>
      </div>
      {pdf.result && (
        <DownloadResult
          label="Download PDF without those pages"
          detail={remaining !== null ? `${remaining} page${remaining === 1 ? "" : "s"} left.` : undefined}
          onDownload={() => downloadBlob(pdf.result!, "pages-deleted.pdf")}
          onReset={reset}
        />
      )}
    </div>
  );
}

/* ---------------- Extract PDF Pages ---------------- */

export function ExtractPdfPagesTool() {
  const pdf = useSinglePdf();
  const [pageInput, setPageInput] = useState("1-3");

  const run = async () => {
    if (!pdf.file || pdf.pages === null) return pdf.setError("Choose a PDF file first.");
    let targets: number[];
    try {
      targets = parsePageSelection(pageInput, pdf.pages);
    } catch (e) {
      return pdf.setError(e instanceof Error ? e.message : "Invalid page selection.");
    }
    pdf.setError("");
    pdf.setBusy(true);
    try {
      pdf.setResult(await extractPdfPages(pdf.file, targets));
    } catch (e) {
      pdf.setError(e instanceof Error ? e.message : "Could not extract those pages.");
    } finally {
      pdf.setBusy(false);
    }
  };

  const reset = () => {
    pdf.reset();
    setPageInput("1-3");
  };

  return (
    <div>
      <FileDropzone accept="application/pdf,.pdf" onFiles={pdf.addFiles} hint="Choose one PDF, then pick the pages to save as a new file." />
      {pdf.file && <PdfFileCard file={pdf.file} pages={pdf.pages} />}
      {pdf.pages !== null && (
        <label className={labelCls}>
          Pages to extract
          <input
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value)}
            placeholder="e.g. 1-3, 5"
            className={inputCls}
          />
          <span className="mt-1 block text-xs font-normal text-slate-400">The extracted pages keep their order in the new PDF.</span>
        </label>
      )}
      {pdf.error && <ErrorAlert message={pdf.error} />}
      <div className="mt-5">
        <PrimaryButton onClick={run} disabled={pdf.busy || !pdf.file}>{pdf.busy ? "Extracting…" : "Extract pages"}</PrimaryButton>
      </div>
      {pdf.result && (
        <DownloadResult
          label="Download extracted pages"
          detail={`Pages ${pageInput} saved as a new PDF.`}
          onDownload={() => downloadBlob(pdf.result!, "extracted-pages.pdf")}
          onReset={reset}
        />
      )}
    </div>
  );
}

/* ---------------- Add Page Numbers ---------------- */

export function AddPageNumbersTool() {
  const pdf = useSinglePdf();
  const [position, setPosition] = useState<PageNumberPosition>("bottom-center");
  const [format, setFormat] = useState<PageNumberFormat>("number");
  const [startAt, setStartAt] = useState("1");
  const [fontSize, setFontSize] = useState("11");

  const run = async () => {
    if (!pdf.file) return pdf.setError("Choose a PDF file first.");
    const start = parseInt(startAt, 10);
    const size = parseInt(fontSize, 10);
    if (isNaN(start) || start < 0) return pdf.setError("Start numbering at 0 or above.");
    if (isNaN(size) || size < 6 || size > 48) return pdf.setError("Font size must be between 6 and 48.");
    pdf.setError("");
    pdf.setBusy(true);
    try {
      pdf.setResult(await addPageNumbers(pdf.file, { position, format, startAt: start, fontSize: size }));
    } catch (e) {
      pdf.setError(e instanceof Error ? e.message : "Could not add page numbers.");
    } finally {
      pdf.setBusy(false);
    }
  };

  const reset = () => {
    pdf.reset();
    setStartAt("1");
    setFontSize("11");
  };

  return (
    <div>
      <FileDropzone accept="application/pdf,.pdf" onFiles={pdf.addFiles} hint="Choose one PDF to number." />
      {pdf.file && <PdfFileCard file={pdf.file} pages={pdf.pages} />}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold">Position</span>
          <select value={position} onChange={(e) => setPosition(e.target.value as PageNumberPosition)} className={inputCls}>
            <option value="bottom-center">Bottom centre</option>
            <option value="bottom-left">Bottom left</option>
            <option value="bottom-right">Bottom right</option>
            <option value="top-center">Top centre</option>
            <option value="top-left">Top left</option>
            <option value="top-right">Top right</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Format</span>
          <select value={format} onChange={(e) => setFormat(e.target.value as PageNumberFormat)} className={inputCls}>
            <option value="number">1, 2, 3…</option>
            <option value="page-number">Page 1, Page 2…</option>
            <option value="number-of">1 of 10, 2 of 10…</option>
            <option value="page-number-of">Page 1 of 10…</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Start numbering at</span>
          <input value={startAt} onChange={(e) => setStartAt(e.target.value.replace(/\D/g, ""))} inputMode="numeric" className={inputCls} />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Font size (pt)</span>
          <input value={fontSize} onChange={(e) => setFontSize(e.target.value.replace(/\D/g, ""))} inputMode="numeric" className={inputCls} />
        </label>
      </div>
      {pdf.error && <ErrorAlert message={pdf.error} />}
      <div className="mt-5">
        <PrimaryButton onClick={run} disabled={pdf.busy || !pdf.file}>{pdf.busy ? "Adding numbers…" : "Add page numbers"}</PrimaryButton>
      </div>
      {pdf.result && (
        <DownloadResult
          label="Download numbered PDF"
          detail={pdf.pages !== null ? `Numbers added to ${pdf.pages} pages.` : undefined}
          onDownload={() => downloadBlob(pdf.result!, "numbered.pdf")}
          onReset={reset}
        />
      )}
    </div>
  );
}

/* ---------------- Add Watermark (PDF) ---------------- */

export function AddWatermarkTool() {
  const pdf = useSinglePdf();
  const [text, setText] = useState("CONFIDENTIAL");
  const [opacity, setOpacity] = useState(30);
  const [position, setPosition] = useState<WatermarkPosition>("center");
  const [diagonal, setDiagonal] = useState(true);
  const [fontSize, setFontSize] = useState("48");

  const run = async () => {
    if (!pdf.file) return pdf.setError("Choose a PDF file first.");
    if (!text.trim()) return pdf.setError("Enter the watermark text first.");
    const size = parseInt(fontSize, 10);
    if (isNaN(size) || size < 10 || size > 200) return pdf.setError("Font size must be between 10 and 200.");
    pdf.setError("");
    pdf.setBusy(true);
    try {
      pdf.setResult(await addWatermark(pdf.file, { text, opacity: opacity / 100, position, diagonal, fontSize: size }));
    } catch (e) {
      pdf.setError(e instanceof Error ? e.message : "Could not add the watermark.");
    } finally {
      pdf.setBusy(false);
    }
  };

  const reset = () => {
    pdf.reset();
    setText("CONFIDENTIAL");
    setOpacity(30);
    setDiagonal(true);
  };

  return (
    <div>
      <FileDropzone accept="application/pdf,.pdf" onFiles={pdf.addFiles} hint="Choose one PDF to stamp a watermark on." />
      {pdf.file && <PdfFileCard file={pdf.file} pages={pdf.pages} />}
      <label className={labelCls}>
        Watermark text
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. CONFIDENTIAL" className={inputCls} />
      </label>
      <label className="mt-4 block">
        <span className="flex justify-between text-sm font-semibold">
          <span>Opacity</span>
          <span className="text-indigo-600 dark:text-indigo-400">{opacity}%</span>
        </span>
        <input type="range" min={5} max={80} value={opacity} onChange={(e) => setOpacity(parseInt(e.target.value, 10))} className="mt-2 w-full accent-indigo-600" aria-label="Watermark opacity" />
      </label>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold">Position</span>
          <select value={position} onChange={(e) => setPosition(e.target.value as WatermarkPosition)} className={inputCls}>
            <option value="center">Centre of page</option>
            <option value="top-left">Top left</option>
            <option value="top-right">Top right</option>
            <option value="bottom-left">Bottom left</option>
            <option value="bottom-right">Bottom right</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Font size (pt)</span>
          <input value={fontSize} onChange={(e) => setFontSize(e.target.value.replace(/\D/g, ""))} inputMode="numeric" className={inputCls} />
        </label>
      </div>
      <label className="mt-4 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={diagonal} onChange={(e) => setDiagonal(e.target.checked)} className="h-4 w-4 accent-indigo-600" />
        Diagonal (45°) across the page
      </label>
      {pdf.error && <ErrorAlert message={pdf.error} />}
      <div className="mt-5">
        <PrimaryButton onClick={run} disabled={pdf.busy || !pdf.file}>{pdf.busy ? "Adding watermark…" : "Add watermark"}</PrimaryButton>
      </div>
      {pdf.result && (
        <DownloadResult
          label="Download watermarked PDF"
          detail={`“${text}” stamped on every page.`}
          onDownload={() => downloadBlob(pdf.result!, "watermarked.pdf")}
          onReset={reset}
        />
      )}
    </div>
  );
}
