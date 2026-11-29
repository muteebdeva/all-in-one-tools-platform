"use client";

import { useState } from "react";
import { Check, Copy, Download, RefreshCw, QrCode as QrIcon } from "lucide-react";
import { formatJson, minifyJson, encodeBase64, decodeBase64, generatePassword, encodeUrl, decodeUrl, hashText, hashFile, type PasswordOptions, type HashAlgorithm } from "@/lib/developer";
import FileDropzone from "@/components/FileDropzone";
import { formatBytes } from "@/lib/download";
import { downloadText } from "@/lib/download";
import { ErrorAlert, PrimaryButton } from "./shared";

function useCopy() {
  const [copied, setCopied] = useState(false);
  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };
  return { copied, copy };
}

function CopyButton({ value, label }: { value: string; label?: string }) {
  const { copied, copy } = useCopy();
  return (
    <button
      onClick={() => copy(value)}
      disabled={!value}
      className="flex items-center gap-1.5 rounded-full border border-slate-300 px-4 py-2 text-xs font-medium transition hover:border-indigo-500 disabled:opacity-40 dark:border-slate-600"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied!" : label ?? "Copy"}
    </button>
  );
}

/* ---------------- JSON Formatter ---------------- */

const JSON_SAMPLE = '{\n  "name": "ToolKit",\n  "tools": 15,\n  "privacy": "local-only",\n  "features": ["merge-pdf", "qr-code", "password-generator"]\n}';

export function JsonFormatterTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const format = (minify: boolean) => {
    if (!input.trim()) return setError("Paste some JSON first.");
    const res = minify ? minifyJson(input) : formatJson(input);
    if (res.ok) {
      setOutput(res.output);
      setError("");
    } else {
      setOutput("");
      setError(`Invalid JSON: ${res.error}`);
    }
  };

  return (
    <div>
      <label className="text-sm font-semibold">JSON input</label>
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        rows={9}
        placeholder={JSON_SAMPLE}
        spellCheck={false}
        className="mt-1.5 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 font-mono text-sm leading-relaxed outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800"
        aria-label="JSON input"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <PrimaryButton onClick={() => format(false)}>Format / Beautify</PrimaryButton>
        <button onClick={() => format(true)} className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold hover:border-indigo-500 dark:border-slate-600">Minify</button>
        <button onClick={() => { setInput(JSON_SAMPLE); setError(""); }} className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold hover:border-indigo-500 dark:border-slate-600">Try sample</button>
        <button onClick={() => { setInput(""); setOutput(""); setError(""); }} className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold hover:border-red-400 dark:border-slate-600">Clear</button>
      </div>
      {error && <ErrorAlert message={error} />}
      {output && (
        <div className="mt-5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold">Formatted output</label>
            <div className="flex gap-2">
              <CopyButton value={output} />
              <button onClick={() => downloadText(output, "formatted.json", "application/json")} className="flex items-center gap-1.5 rounded-full border border-slate-300 px-4 py-2 text-xs font-medium hover:border-indigo-500 dark:border-slate-600">
                <Download className="h-3.5 w-3.5" /> Download .json
              </button>
            </div>
          </div>
          <pre className="mt-2 max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-2xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm dark:border-slate-700 dark:bg-slate-900">{output}</pre>
        </div>
      )}
    </div>
  );
}

/* ---------------- Base64 Encoder / Decoder ---------------- */

export function Base64Tool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const run = () => {
    if (!input) return setError("Enter some text first.");
    if (mode === "encode") {
      setOutput(encodeBase64(input));
      setError("");
    } else {
      const res = decodeBase64(input);
      if (res.ok) {
        setOutput(res.output);
        setError("");
      } else {
        setOutput("");
        setError(res.error);
      }
    }
  };

  return (
    <div>
      <div className="flex gap-2">
        {(["encode", "decode"] as const).map((m) => (
          <button
            key={m}
            onClick={() => { setMode(m); setOutput(""); setError(""); }}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold capitalize transition ${
              mode === m ? "bg-indigo-600 text-white" : "border border-slate-300 hover:border-indigo-500 dark:border-slate-600"
            }`}
          >
            {m}
          </button>
        ))}
      </div>
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        rows={6}
        placeholder={mode === "encode" ? "Text to encode, e.g. Hello, world!" : "Base64 to decode, e.g. SGVsbG8sIHdvcmxkIQ=="}
        className="mt-4 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 font-mono text-sm outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800"
        aria-label={mode === "encode" ? "Text to encode" : "Base64 to decode"}
      />
      {error && <ErrorAlert message={error} />}
      <div className="mt-4 flex flex-wrap gap-2">
        <PrimaryButton onClick={run}>{mode === "encode" ? "Encode to Base64" : "Decode from Base64"}</PrimaryButton>
        {output && <CopyButton value={output} label="Copy result" />}
      </div>
      {output && (
        <div className="mt-5">
          <label className="text-sm font-semibold">Result</label>
          <textarea value={output} readOnly rows={6} className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-sm outline-none dark:border-slate-700 dark:bg-slate-900" aria-label="Result" />
        </div>
      )}
      <p className="mt-4 text-xs text-slate-400">
        Note: Base64 is an encoding, not encryption — anyone can decode it. Never use it to “protect” a password or secret.
      </p>
    </div>
  );
}

/* ---------------- QR Code Generator ---------------- */

export function QrCodeTool() {
  const [text, setText] = useState("https://example.com");
  const [size, setSize] = useState(512);
  const [dark, setDark] = useState("#000000");
  const [light, setLight] = useState("#ffffff");
  const [dataUrl, setDataUrl] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const generate = async () => {
    if (!text.trim()) return setError("Enter text or a link first.");
    if (text.length > 2000) return setError("QR codes work best under 2,000 characters. Please shorten the text.");
    setError("");
    setBusy(true);
    try {
      const QRCode = (await import("qrcode")).default;
      setDataUrl(await QRCode.toDataURL(text, { width: size, margin: 2, color: { dark, light } }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not generate the QR code.");
    } finally {
      setBusy(false);
    }
  };

  const download = () => {
    if (!dataUrl) return;
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = "qrcode.png";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div>
      <label className="text-sm font-semibold">Text or link</label>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="https://example.com"
        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800"
        aria-label="Text or link for the QR code"
      />
      <div className="mt-4 grid grid-cols-3 gap-3">
        <label className="block">
          <span className="text-sm font-semibold">Size</span>
          <select value={size} onChange={(e) => setSize(parseInt(e.target.value, 10))} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm outline-none dark:border-slate-600 dark:bg-slate-800">
            <option value={256}>256 px</option>
            <option value={512}>512 px</option>
            <option value={1024}>1024 px</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Code colour</span>
          <input type="color" value={dark} onChange={(e) => setDark(e.target.value)} className="mt-1.5 h-11 w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-1 dark:border-slate-600 dark:bg-slate-800" aria-label="QR code colour" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Background</span>
          <input type="color" value={light} onChange={(e) => setLight(e.target.value)} className="mt-1.5 h-11 w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-1 dark:border-slate-600 dark:bg-slate-800" aria-label="QR background colour" />
        </label>
      </div>
      {error && <ErrorAlert message={error} />}
      <div className="mt-5">
        <PrimaryButton onClick={generate} disabled={busy}>{busy ? "Generating…" : "Generate QR code"}</PrimaryButton>
      </div>
      {dataUrl && (
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={dataUrl} alt="Generated QR code" className="h-64 w-64 rounded-lg" />
          <p className="mt-3 max-w-full break-all text-center text-xs text-slate-400">{text}</p>
          <div className="mt-4 flex gap-2">
            <button onClick={download} className="flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700">
              <Download className="h-4 w-4" /> Download PNG
            </button>
            <button onClick={generate} className="flex items-center gap-2 rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold dark:border-slate-600">
              <RefreshCw className="h-4 w-4" /> Regenerate
            </button>
          </div>
        </div>
      )}
      {!dataUrl && (
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-400 dark:border-slate-700">
          <QrIcon className="mb-2 h-8 w-8" />
          Your QR code will appear here.
        </div>
      )}
    </div>
  );
}

/* ---------------- Password Generator ---------------- */

export function PasswordGeneratorTool() {
  const [opts, setOpts] = useState<PasswordOptions>({ length: 16, uppercase: true, lowercase: true, numbers: true, symbols: true });
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { copied, copy } = useCopy();

  const generate = () => {
    try {
      setPassword(generatePassword(opts));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not generate a password.");
    }
  };

  const strength = (p: string) => {
    if (!p) return { label: "", cls: "" };
    const score = [p.length >= 12, p.length >= 16, /[A-Z]/.test(p), /[0-9]/.test(p), /[^A-Za-z0-9]/.test(p)].filter(Boolean).length;
    if (score <= 2) return { label: "Weak", cls: "bg-red-500 w-1/4" };
    if (score === 3) return { label: "Fair", cls: "bg-amber-500 w-2/4" };
    if (score === 4) return { label: "Strong", cls: "bg-emerald-500 w-3/4" };
    return { label: "Very strong", cls: "bg-emerald-600 w-full" };
  };
  const s = strength(password);

  return (
    <div>
      <label className="flex justify-between text-sm font-semibold">
        <span>Length</span>
        <span className="text-indigo-600 dark:text-indigo-400">{opts.length} characters</span>
      </label>
      <input
        type="range"
        min={8}
        max={64}
        value={opts.length}
        onChange={(e) => setOpts({ ...opts, length: parseInt(e.target.value, 10) })}
        className="mt-2 w-full accent-indigo-600"
        aria-label="Password length"
      />
      <div className="mt-4 grid grid-cols-2 gap-3">
        {(
          [
            ["uppercase", "Uppercase (A–Z)"],
            ["lowercase", "Lowercase (a–z)"],
            ["numbers", "Numbers (0–9)"],
            ["symbols", "Symbols (!@#…)"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm dark:border-slate-700">
            <input
              type="checkbox"
              checked={opts[key]}
              onChange={(e) => setOpts({ ...opts, [key]: e.target.checked })}
              className="h-4 w-4 accent-indigo-600"
            />
            {label}
          </label>
        ))}
      </div>
      {error && <ErrorAlert message={error} />}
      <div className="mt-5">
        <PrimaryButton onClick={generate}>Generate password</PrimaryButton>
      </div>
      {password && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3">
            <code className="min-w-0 flex-1 break-all font-mono text-base font-semibold">{password}</code>
            <button
              onClick={() => copy(password)}
              className="flex shrink-0 items-center gap-1.5 rounded-full bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div className={`h-full rounded-full ${s.cls}`} />
            </div>
            <span className="text-xs font-semibold">{s.label}</span>
          </div>
          <p className="mt-3 text-xs text-slate-400">
            Generated with your device’s secure random number generator. ToolKit never sees, stores or sends your passwords.
          </p>
        </div>
      )}
    </div>
  );
}

/* ---------------- URL Encoder / Decoder ---------------- */

export function UrlEncoderTool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [component, setComponent] = useState(true);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const run = () => {
    if (!input) return setError("Enter some text first.");
    if (mode === "encode") {
      try {
        setOutput(encodeUrl(input, component));
        setError("");
      } catch {
        setError("That text could not be URL-encoded.");
      }
    } else {
      const res = decodeUrl(input);
      if (res.ok) {
        setOutput(res.output);
        setError("");
      } else {
        setOutput("");
        setError(res.error);
      }
    }
  };

  return (
    <div>
      <div className="flex gap-2">
        {(["encode", "decode"] as const).map((m) => (
          <button
            key={m}
            onClick={() => { setMode(m); setOutput(""); setError(""); }}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold capitalize transition ${
              mode === m ? "bg-indigo-600 text-white" : "border border-slate-300 hover:border-indigo-500 dark:border-slate-600"
            }`}
          >
            {m}
          </button>
        ))}
      </div>
      {mode === "encode" && (
        <label className="mt-4 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={component} onChange={(e) => setComponent(e.target.checked)} className="h-4 w-4 accent-indigo-600" />
          Encode everything (for a value inside a URL — spaces become %20, &amp; becomes %26)
        </label>
      )}
      {mode === "encode" && !component && (
        <p className="mt-2 text-xs text-slate-400">“Encode a whole URL” leaves : / ? # &amp; = alone, so the address stays a valid address.</p>
      )}
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        rows={6}
        placeholder={mode === "encode" ? "Text to encode, e.g. hello world & friends" : "URL to decode, e.g. hello%20world%20%26%20friends"}
        className="mt-4 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 font-mono text-sm outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800"
        aria-label={mode === "encode" ? "Text to encode" : "URL to decode"}
      />
      {error && <ErrorAlert message={error} />}
      <div className="mt-4 flex flex-wrap gap-2">
        <PrimaryButton onClick={run}>{mode === "encode" ? "Encode URL" : "Decode URL"}</PrimaryButton>
        {output && <CopyButton value={output} label="Copy result" />}
      </div>
      {output && (
        <div className="mt-5">
          <label className="text-sm font-semibold">Result</label>
          <textarea value={output} readOnly rows={6} className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-sm outline-none dark:border-slate-700 dark:bg-slate-900" aria-label="Result" />
        </div>
      )}
    </div>
  );
}

/* ---------------- Hash Generator ---------------- */

const HASH_ALGOS: { algo: HashAlgorithm; label: string; note: string }[] = [
  { algo: "SHA-256", label: "SHA-256", note: "Recommended — the standard choice." },
  { algo: "SHA-512", label: "SHA-512", note: "Stronger, longer output (128 characters)." },
  { algo: "SHA-1", label: "SHA-1", note: "Old and weak — only for checking old checksums, never for security." },
];

export function HashGeneratorTool() {
  const [algo, setAlgo] = useState<HashAlgorithm>("SHA-256");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [hash, setHash] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const generate = async () => {
    if (!text.trim() && !file) return setError("Enter some text or choose a file first.");
    setError("");
    setBusy(true);
    try {
      setHash(file ? await hashFile(file, algo) : await hashText(text, algo));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not generate the hash. Your browser may not support this algorithm.");
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setText("");
    setFile(null);
    setHash("");
    setError("");
  };

  return (
    <div>
      <label className="text-sm font-semibold">Algorithm</label>
      <div className="mt-2 flex flex-wrap gap-2">
        {HASH_ALGOS.map((a) => (
          <button
            key={a.algo}
            onClick={() => { setAlgo(a.algo); setHash(""); }}
            title={a.note}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${algo === a.algo ? "bg-indigo-600 text-white" : "border border-slate-300 hover:border-indigo-500 dark:border-slate-600"}`}
          >
            {a.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-400">{HASH_ALGOS.find((a) => a.algo === algo)?.note}</p>
      <label className="mt-4 block text-sm font-semibold">
        Text to hash
        <textarea
          value={text}
          onChange={(e) => { setText(e.target.value); setFile(null); }}
          rows={4}
          placeholder="Type or paste text here…"
          className="mt-1.5 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 font-mono text-sm outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800"
          aria-label="Text to hash"
        />
      </label>
      <div className="mt-2 text-center text-xs font-medium text-slate-400">— or hash a whole file instead —</div>
      <div className="mt-2">
        <FileDropzone
          accept="*"
          onFiles={(incoming) => { const f = incoming[0]; if (f) { setFile(f); setText(""); setHash(""); setError(""); } }}
          hint="Drop any file here to hash its contents. The file never leaves your device."
        />
      </div>
      {file && (
        <div className="mt-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900">
          <span className="font-medium">{file.name}</span>
          <span className="text-slate-400"> — {formatBytes(file.size)}</span>
          <button onClick={() => setFile(null)} className="ml-3 text-xs font-semibold text-red-500">Remove</button>
        </div>
      )}
      {error && <ErrorAlert message={error} />}
      <div className="mt-4 flex flex-wrap gap-2">
        <PrimaryButton onClick={generate} disabled={busy}>{busy ? "Hashing…" : `Generate ${algo} hash`}</PrimaryButton>
        {hash && <CopyButton value={hash} label="Copy hash" />}
        {(text || file || hash) && (
          <button onClick={reset} className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold hover:border-red-400 dark:border-slate-600">Clear</button>
        )}
      </div>
      {hash && (
        <div className="mt-5">
          <label className="text-sm font-semibold">{algo} hash</label>
          <textarea value={hash} readOnly rows={3} className="mt-1.5 w-full break-all rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-sm outline-none dark:border-slate-700 dark:bg-slate-900" aria-label="Hash output" />
          <p className="mt-2 text-xs text-slate-400">
            A hash is a one-way fingerprint: the same input always gives the same hash, but you cannot get the input back from the hash.
            Use it to check that a file downloaded correctly, by comparing hashes.
          </p>
        </div>
      )}
    </div>
  );
}
