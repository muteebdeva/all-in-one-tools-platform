import type { LucideIcon } from "lucide-react";
import {
  FileText,
  Image as ImageIcon,
  Video,
  Music,
  Share2,
  Type,
  Code2,
  Calculator,
} from "lucide-react";

export type ToolStatus = "ready" | "coming-soon";

export interface Tool {
  slug: string;
  name: string;
  description: string;
  category: string;
  status: ToolStatus;
  /** Short honest note shown on coming-soon tools (why it is not ready yet). */
  note?: string;
  popular?: boolean;
}

export interface Category {
  slug: string;
  name: string;
  description: string;
  icon: LucideIcon;
  color: string; // tailwind bg class for the icon chip
}

export const CATEGORIES: Category[] = [
  { slug: "pdf", name: "PDF Tools", description: "Merge, split, convert and edit PDF files.", icon: FileText, color: "bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300" },
  { slug: "image", name: "Image Tools", description: "Compress, resize, convert and edit images.", icon: ImageIcon, color: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300" },
  { slug: "video", name: "Video Tools", description: "Compress, cut, merge and convert video.", icon: Video, color: "bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-300" },
  { slug: "audio", name: "Audio Tools", description: "Cut, merge, convert and inspect audio.", icon: Music, color: "bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300" },
  { slug: "social", name: "Social Media Tools", description: "Thumbnails, metadata and media helpers.", icon: Share2, color: "bg-sky-100 text-sky-600 dark:bg-sky-900/40 dark:text-sky-300" },
  { slug: "text", name: "Text Tools", description: "Count, convert, compare and format text.", icon: Type, color: "bg-orange-100 text-orange-600 dark:bg-orange-900/40 dark:text-orange-300" },
  { slug: "developer", name: "Developer Tools", description: "JSON, Base64, QR codes, passwords and more.", icon: Code2, color: "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200" },
  { slug: "calculators", name: "Calculators", description: "Everyday maths, health and finance calculators.", icon: Calculator, color: "bg-teal-100 text-teal-600 dark:bg-teal-900/40 dark:text-teal-300" },
];

export const TOOLS: Tool[] = [
  // ---- PDF (Stage 1: 4 ready) ----
  { slug: "merge-pdf", name: "Merge PDF", description: "Combine multiple PDF files into one document, in the order you choose.", category: "pdf", status: "ready", popular: true },
  { slug: "split-pdf", name: "Split PDF", description: "Split a PDF into separate files by page range, or extract selected pages.", category: "pdf", status: "ready", popular: true },
  { slug: "jpg-to-pdf", name: "JPG to PDF", description: "Turn JPG images into a single PDF document, one image per page.", category: "pdf", status: "ready", popular: true },
  { slug: "pdf-to-jpg", name: "PDF to JPG", description: "Convert every page of a PDF into JPG images, downloaded as a ZIP.", category: "pdf", status: "ready", popular: true },
  { slug: "compress-pdf", name: "Compress PDF", description: "Reduce PDF file size.", category: "pdf", status: "coming-soon", note: "True PDF compression needs a full PDF re-writer in the browser. Planned for a later stage." },
  { slug: "rename-pdf", name: "Rename PDF", description: "Rename a PDF file without opening another app.", category: "pdf", status: "coming-soon", note: "Planned for a later stage." },
  { slug: "rotate-pdf", name: "Rotate PDF", description: "Rotate pages in a PDF by 90, 180 or 270 degrees.", category: "pdf", status: "ready" },
  { slug: "delete-pdf-pages", name: "Delete PDF Pages", description: "Remove unwanted pages from a PDF.", category: "pdf", status: "ready" },
  { slug: "reorder-pdf-pages", name: "Reorder PDF Pages", description: "Drag pages into a new order.", category: "pdf", status: "coming-soon", note: "Planned for a later stage." },
  { slug: "extract-pdf-pages", name: "Extract PDF Pages", description: "Save selected pages as a new PDF.", category: "pdf", status: "ready" },
  { slug: "protect-pdf", name: "Protect PDF", description: "Add a password to a PDF.", category: "pdf", status: "coming-soon", note: "Planned for a later stage. Password protection needs PDF encryption support in the browser." },
  { slug: "remove-pdf-password", name: "Remove PDF Password", description: "Unlock a PDF you are authorised to open.", category: "pdf", status: "coming-soon", note: "Only for PDFs you own or are authorised to unlock. Planned for a later stage." },
  { slug: "add-watermark", name: "Add Watermark", description: "Stamp text or an image across PDF pages.", category: "pdf", status: "ready" },
  { slug: "add-page-numbers", name: "Add Page Numbers", description: "Number every page of a PDF.", category: "pdf", status: "ready" },
  { slug: "sign-pdf", name: "Sign PDF", description: "Draw or type a signature onto a PDF.", category: "pdf", status: "coming-soon", note: "Planned for a later stage." },
  { slug: "pdf-preview", name: "PDF Preview", description: "View a PDF in your browser without uploading it.", category: "pdf", status: "coming-soon", note: "Planned for a later stage." },

  // ---- Image (Stage 1: 3 ready) ----
  { slug: "image-compressor", name: "Image Compressor", description: "Shrink JPG, PNG and WebP images without visible quality loss.", category: "image", status: "ready", popular: true },
  { slug: "image-resizer", name: "Image Resizer", description: "Resize an image to exact pixel dimensions.", category: "image", status: "ready", popular: true },
  { slug: "image-converter", name: "Image Converter", description: "Convert between JPG, PNG and WebP.", category: "image", status: "ready", popular: true },
  { slug: "jpg-to-png", name: "JPG to PNG", description: "Convert JPG images to PNG.", category: "image", status: "coming-soon", note: "Use the Image Converter tool for now — it already converts JPG to PNG." },
  { slug: "png-to-jpg", name: "PNG to JPG", description: "Convert PNG images to JPG.", category: "image", status: "coming-soon", note: "Use the Image Converter tool for now — it already converts PNG to JPG." },
  { slug: "webp-converter", name: "WebP Converter", description: "Convert images to and from WebP.", category: "image", status: "coming-soon", note: "Use the Image Converter tool for now — it already supports WebP." },
  { slug: "image-to-pdf", name: "Image to PDF", description: "Turn images into a PDF document.", category: "image", status: "coming-soon", note: "Use the JPG to PDF tool for now — it already does this for JPG images." },
  { slug: "image-cropper", name: "Image Cropper", description: "Crop an image to any area you select.", category: "image", status: "coming-soon", note: "Planned for a later stage." },
  { slug: "background-remover", name: "Background Remover", description: "Remove the background from a photo.", category: "image", status: "coming-soon", note: "Only possible client-side with a downloaded AI model (tens of MB). We will only ship this if a genuinely local model is available — never by uploading your photo." },
  { slug: "image-rotation", name: "Image Rotation", description: "Rotate or flip an image.", category: "image", status: "ready" },
  { slug: "image-watermark", name: "Image Watermark", description: "Add a text watermark to an image.", category: "image", status: "ready" },
  { slug: "passport-photo-maker", name: "Passport Photo Maker", description: "Crop and size a photo to passport dimensions.", category: "image", status: "coming-soon", note: "Planned for a later stage." },

  // ---- Video (Stage 1: none — needs FFmpeg.wasm, a large download) ----
  { slug: "video-compressor", name: "Video Compressor", description: "Reduce video file size.", category: "video", status: "coming-soon", note: "Needs FFmpeg.wasm (a ~30 MB download) running in your browser. Planned for Stage 2 — we will not upload your video to a server to do it." },
  { slug: "video-cutter", name: "Video Cutter", description: "Trim a video to a shorter clip.", category: "video", status: "coming-soon", note: "Needs FFmpeg.wasm in the browser. Planned for a later stage." },
  { slug: "video-merger", name: "Video Merger", description: "Join multiple videos into one.", category: "video", status: "coming-soon", note: "Needs FFmpeg.wasm in the browser. Planned for a later stage." },
  { slug: "video-to-gif", name: "Video to GIF", description: "Turn a video clip into an animated GIF.", category: "video", status: "coming-soon", note: "Needs FFmpeg.wasm in the browser. Planned for a later stage." },
  { slug: "video-to-mp3", name: "Video to MP3", description: "Extract the audio from a video as MP3.", category: "video", status: "coming-soon", note: "Needs FFmpeg.wasm in the browser. Planned for a later stage." },
  { slug: "video-format-converter", name: "Video Format Converter", description: "Convert between MP4, WebM and other formats.", category: "video", status: "coming-soon", note: "Needs FFmpeg.wasm in the browser. Planned for a later stage." },
  { slug: "video-speed-controller", name: "Video Speed Controller", description: "Speed up or slow down a video.", category: "video", status: "coming-soon", note: "Needs FFmpeg.wasm in the browser. Planned for a later stage." },
  { slug: "video-thumbnail-extractor", name: "Video Thumbnail Extractor", description: "Save a still frame from a video as an image.", category: "video", status: "coming-soon", note: "Planned for a later stage." },

  // ---- Audio (Stage 1: none — needs FFmpeg.wasm) ----
  { slug: "audio-cutter", name: "Audio Cutter", description: "Trim an audio file.", category: "audio", status: "coming-soon", note: "Needs FFmpeg.wasm in the browser. Planned for a later stage." },
  { slug: "audio-converter", name: "Audio Converter", description: "Convert between MP3, WAV and other formats.", category: "audio", status: "coming-soon", note: "Needs FFmpeg.wasm in the browser. Planned for a later stage." },
  { slug: "audio-merger", name: "Audio Merger", description: "Join audio files into one.", category: "audio", status: "coming-soon", note: "Needs FFmpeg.wasm in the browser. Planned for a later stage." },
  { slug: "audio-to-wav", name: "Audio to WAV", description: "Convert audio to uncompressed WAV.", category: "audio", status: "coming-soon", note: "Needs FFmpeg.wasm in the browser. Planned for a later stage." },
  { slug: "audio-metadata-viewer", name: "Audio Metadata Viewer", description: "See an audio file's title, artist, bitrate and more.", category: "audio", status: "coming-soon", note: "Planned for a later stage." },
  { slug: "audio-volume-controller", name: "Audio Volume Controller", description: "Make an audio file louder or quieter.", category: "audio", status: "coming-soon", note: "Needs FFmpeg.wasm in the browser. Planned for a later stage." },

  // ---- Social media (honest limits — no unauthorised downloads) ----
  { slug: "social-video-downloader", name: "Social Media Video Downloader", description: "Download videos from supported, authorised sources.", category: "social", status: "coming-soon", note: "Instagram, YouTube and TikTok block downloads from browsers and their terms forbid it. We will never claim to download from them, and we will only list sources that legally allow it." },
  { slug: "instagram-media-tools", name: "Instagram Media Tools", description: "Tools for Instagram media, where permitted.", category: "social", status: "coming-soon", note: "Instagram does not allow third-party downloading of other people's media. Any tool here will only work with media you own and can export yourself." },
  { slug: "media-metadata-viewer", name: "Media Metadata Viewer", description: "See a media file's size, dimensions, duration and format.", category: "social", status: "coming-soon", note: "Planned for a later stage." },

  // ---- Text (Stage 1: 2 ready) ----
  { slug: "word-counter", name: "Word Counter", description: "Count words, characters, sentences and paragraphs instantly.", category: "text", status: "ready", popular: true },
  { slug: "character-counter", name: "Character Counter", description: "Count characters with and without spaces.", category: "text", status: "coming-soon", note: "Use the Word Counter tool for now — it already counts characters." },
  { slug: "case-converter", name: "Case Converter", description: "Convert text to UPPERCASE, lowercase, Title Case and more.", category: "text", status: "ready", popular: true },
  { slug: "text-formatter", name: "Text Formatter", description: "Clean up messy text: fix spacing, line breaks and more.", category: "text", status: "coming-soon", note: "Planned for a later stage." },
  { slug: "remove-duplicate-lines", name: "Remove Duplicate Lines", description: "Delete repeated lines from a list or document.", category: "text", status: "ready" },
  { slug: "text-comparison", name: "Text Comparison", description: "Compare two texts and see what changed.", category: "text", status: "coming-soon", note: "Planned for a later stage." },
  { slug: "text-to-speech", name: "Text to Speech", description: "Hear text read aloud in your browser.", category: "text", status: "coming-soon", note: "Planned for a later stage. Uses your browser's built-in speech, where supported." },
  { slug: "lorem-ipsum-generator", name: "Lorem Ipsum Generator", description: "Generate placeholder text for designs.", category: "text", status: "ready" },
  { slug: "markdown-previewer", name: "Markdown Previewer", description: "Write Markdown and see the formatted result live.", category: "text", status: "ready" },

  // ---- Developer (Stage 1: 4 ready) ----
  { slug: "json-formatter", name: "JSON Formatter", description: "Format, beautify and validate JSON. Errors are explained, not hidden.", category: "developer", status: "ready", popular: true },
  { slug: "json-validator", name: "JSON Validator", description: "Check whether text is valid JSON.", category: "developer", status: "coming-soon", note: "Use the JSON Formatter tool for now — it already validates and shows errors." },
  { slug: "base64-encoder", name: "Base64 Encoder", description: "Encode text to Base64 — and decode it back, on the same page.", category: "developer", status: "ready", popular: true },
  { slug: "base64-decoder", name: "Base64 Decoder", description: "Decode Base64 back to plain text.", category: "developer", status: "coming-soon", note: "Use the Base64 Encoder tool for now — it has a Decode tab." },
  { slug: "url-encoder", name: "URL Encoder", description: "Encode text so it is safe inside a URL.", category: "developer", status: "ready" },
  { slug: "url-decoder", name: "URL Decoder", description: "Decode percent-encoded URLs back to readable text.", category: "developer", status: "coming-soon", note: "Use the URL Encoder tool for now — it has a Decode tab." },
  { slug: "html-formatter", name: "HTML Formatter", description: "Beautify messy HTML.", category: "developer", status: "coming-soon", note: "Planned for a later stage." },
  { slug: "css-formatter", name: "CSS Formatter", description: "Beautify messy CSS.", category: "developer", status: "coming-soon", note: "Planned for a later stage." },
  { slug: "uuid-generator", name: "UUID Generator", description: "Generate random UUIDs (v4).", category: "developer", status: "coming-soon", note: "Planned for a later stage." },
  { slug: "password-generator", name: "Password Generator", description: "Create strong random passwords with the length and characters you choose.", category: "developer", status: "ready", popular: true },
  { slug: "hash-generator", name: "Hash Generator", description: "Generate SHA-256 and other hashes of text.", category: "developer", status: "ready" },
  { slug: "qr-code-generator", name: "QR Code Generator", description: "Create a QR code from any text or link and download it as a PNG.", category: "developer", status: "ready", popular: true },

  // ---- Calculators (Stage 1: 2 ready) ----
  { slug: "percentage-calculator", name: "Percentage Calculator", description: "Work out percentages, increases, decreases and reverse percentages.", category: "calculators", status: "ready", popular: true },
  { slug: "age-calculator", name: "Age Calculator", description: "Work out an exact age from a date of birth.", category: "calculators", status: "ready" },
  { slug: "bmi-calculator", name: "BMI Calculator", description: "Check your Body Mass Index from height and weight.", category: "calculators", status: "ready", popular: true },
  { slug: "gst-calculator", name: "GST Calculator", description: "Add or remove GST from a price (Indian rates).", category: "calculators", status: "ready" },
  { slug: "scientific-calculator", name: "Scientific Calculator", description: "A full scientific calculator in your browser.", category: "calculators", status: "coming-soon", note: "Planned for a later stage." },
  { slug: "unit-converter", name: "Unit Converter", description: "Convert length, weight, temperature and more.", category: "calculators", status: "coming-soon", note: "Planned for a later stage." },
  { slug: "date-calculator", name: "Date Calculator", description: "Find the days between two dates, or add days to a date.", category: "calculators", status: "coming-soon", note: "Planned for a later stage." },
  { slug: "discount-calculator", name: "Discount Calculator", description: "Work out sale prices and savings.", category: "calculators", status: "ready" },
];

export const READY_TOOLS = TOOLS.filter((t) => t.status === "ready");

export function getTool(slug: string): Tool | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

export function getCategory(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function toolsByCategory(categorySlug: string): Tool[] {
  return TOOLS.filter((t) => t.category === categorySlug);
}

export function relatedTools(tool: Tool, count = 4): Tool[] {
  const sameCategory = TOOLS.filter((t) => t.category === tool.category && t.slug !== tool.slug);
  const others = TOOLS.filter((t) => t.category !== tool.category);
  return [...sameCategory, ...others].slice(0, count);
}
