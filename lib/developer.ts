/** Developer helpers — pure functions, testable in Node. Uses Web Crypto where available. */

export function formatJson(input: string, indent = 2): { ok: true; output: string } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(input);
    return { ok: true, output: JSON.stringify(parsed, null, indent) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Invalid JSON." };
  }
}

export function minifyJson(input: string): { ok: true; output: string } | { ok: false; error: string } {
  try {
    return { ok: true, output: JSON.stringify(JSON.parse(input)) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Invalid JSON." };
  }
}

export function encodeBase64(text: string): string {
  // btoa only handles Latin-1, so encode UTF-8 first.
  return btoa(unescape(encodeURIComponent(text)));
}

export function decodeBase64(input: string): { ok: true; output: string } | { ok: false; error: string } {
  try {
    const cleaned = input.trim().replace(/\s/g, "");
    return { ok: true, output: decodeURIComponent(escape(atob(cleaned))) };
  } catch {
    return { ok: false, error: "That is not valid Base64. Check for missing or extra characters." };
  }
}

export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
}

export function generatePassword(opts: PasswordOptions): string {
  let pool = "";
  if (opts.lowercase) pool += "abcdefghijklmnopqrstuvwxyz";
  if (opts.uppercase) pool += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (opts.numbers) pool += "0123456789";
  if (opts.symbols) pool += "!@#$%^&*()-_=+[]{};:,.<>?";
  if (!pool) throw new Error("Choose at least one character type.");
  // crypto.getRandomValues is the secure way to pick random characters.
  const random = new Uint32Array(opts.length);
  crypto.getRandomValues(random);
  return Array.from(random, (n) => pool[n % pool.length]).join("");
}

export function generateUuid(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  // Fallback for older browsers.
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** URL-encode text. `component` encodes everything (for a value inside a URL); off leaves :/?#&= alone (for a whole URL). */
export function encodeUrl(text: string, component = true): string {
  return component ? encodeURIComponent(text) : encodeURI(text);
}

export function decodeUrl(input: string): { ok: true; output: string } | { ok: false; error: string } {
  try {
    return { ok: true, output: decodeURIComponent(input) };
  } catch {
    return { ok: false, error: "That is not valid percent-encoding. Check for a stray % or an incomplete sequence like %2." };
  }
}

export type HashAlgorithm = "SHA-256" | "SHA-512" | "SHA-1";

export async function hashBytes(data: ArrayBuffer | Uint8Array, algo: HashAlgorithm): Promise<string> {
  const buf = await crypto.subtle.digest(algo, data as ArrayBuffer);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function hashText(text: string, algo: HashAlgorithm): Promise<string> {
  return hashBytes(new TextEncoder().encode(text), algo);
}

export async function hashFile(file: File, algo: HashAlgorithm): Promise<string> {
  return hashBytes(await file.arrayBuffer(), algo);
}
