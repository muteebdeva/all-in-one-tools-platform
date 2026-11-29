/** Download helpers. Everything is a Blob in browser memory — nothing is uploaded. */

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Give the browser a moment to start the download, then free the memory.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadText(text: string, filename: string, mime = "text/plain") {
  downloadBlob(new Blob([text], { type: `${mime};charset=utf-8` }), filename);
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

/** Warn early about files that are likely too big for a phone browser. Returns an error message or null. */
export function checkFileSize(file: File, maxMB: number): string | null {
  const max = maxMB * 1024 * 1024;
  if (file.size > max) {
    return `"${file.name}" is ${formatBytes(file.size)}. This tool works best with files under ${maxMB} MB on this device — a larger file may freeze or crash a mobile browser. Please use a smaller file or a desktop browser.`;
  }
  return null;
}
