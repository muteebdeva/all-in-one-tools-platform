"use client";

import { useMemo, useState } from "react";
import { Copy, Check, Trash2 } from "lucide-react";
import { countWords, convertCase, removeDuplicateLines, generateLorem, renderMarkdown, type CaseMode } from "@/lib/text";
import { downloadText } from "@/lib/download";
import { PrimaryButton } from "./shared";

/* ---------------- Word Counter ---------------- */

const SAMPLE =
  "Paste or type your text here. ToolKit counts words, characters, sentences and paragraphs instantly — all on your device.";

export function WordCounterTool() {
  const [text, setText] = useState("");
  const stats = useMemo(() => countWords(text), [text]);

  const cards = [
    { label: "Words", value: stats.words },
    { label: "Characters", value: stats.characters },
    { label: "Characters (no spaces)", value: stats.charactersNoSpaces },
    { label: "Sentences", value: stats.sentences },
    { label: "Paragraphs", value: stats.paragraphs },
    { label: "Reading time", value: stats.readingTimeMinutes < 1 && stats.words > 0 ? "< 1 min" : `${Math.ceil(stats.readingTimeMinutes)} min` },
  ];

  return (
    <div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={10}
        placeholder={SAMPLE}
        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm leading-relaxed outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800"
        aria-label="Text to count"
      />
      <div className="mt-3 flex gap-2">
        <button
          onClick={() => setText(SAMPLE)}
          className="rounded-full border border-slate-300 px-4 py-2 text-xs font-medium hover:border-indigo-500 dark:border-slate-600"
        >
          Try sample text
        </button>
        <button
          onClick={() => setText("")}
          className="flex items-center gap-1.5 rounded-full border border-slate-300 px-4 py-2 text-xs font-medium hover:border-red-400 dark:border-slate-600"
        >
          <Trash2 className="h-3.5 w-3.5" /> Clear
        </button>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{c.value}</div>
            <div className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">{c.label}</div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs text-slate-400">
        Reading time assumes about 200 words per minute. Your text never leaves this page.
      </p>
    </div>
  );
}

/* ---------------- Case Converter ---------------- */

const CASES: { mode: CaseMode; label: string; example: string }[] = [
  { mode: "upper", label: "UPPERCASE", example: "HELLO WORLD" },
  { mode: "lower", label: "lowercase", example: "hello world" },
  { mode: "title", label: "Title Case", example: "Hello World" },
  { mode: "sentence", label: "Sentence case", example: "Hello world" },
  { mode: "camel", label: "camelCase", example: "helloWorld" },
  { mode: "snake", label: "snake_case", example: "hello_world" },
  { mode: "kebab", label: "kebab-case", example: "hello-world" },
];

export function CaseConverterTool() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (mode: CaseMode, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(mode);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // Clipboard blocked — user can still select the text manually.
    }
  };

  return (
    <div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={6}
        placeholder="Type or paste text here…"
        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm leading-relaxed outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800"
        aria-label="Text to convert"
      />
      {text.trim() === "" ? (
        <p className="mt-4 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          Enter some text above to see all seven case styles instantly.
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {CASES.map((c) => {
            const value = convertCase(text, c.mode);
            return (
              <div key={c.mode} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">{c.label}</div>
                  <div className="mt-1 break-words text-sm">{value}</div>
                </div>
                <button
                  onClick={() => copy(c.mode, value)}
                  className="flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium hover:border-indigo-500 dark:border-slate-600"
                  aria-label={`Copy ${c.label}`}
                >
                  {copied === c.mode ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied === c.mode ? "Copied" : "Copy"}
                </button>
              </div>
            );
          })}
        </div>
      )}
      <div className="mt-5">
        <PrimaryButton onClick={() => setText("")} disabled={text === ""}>Clear text</PrimaryButton>
      </div>
    </div>
  );
}

/* ---------------- Remove Duplicate Lines ---------------- */

export function RemoveDuplicateLinesTool() {
  const [text, setText] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(true);
  const [ignoreEmpty, setIgnoreEmpty] = useState(true);
  const [copied, setCopied] = useState(false);

  const res = text === "" ? null : removeDuplicateLines(text, { caseSensitive, ignoreEmpty });

  const copy = async () => {
    if (!res) return;
    try {
      await navigator.clipboard.writeText(res.output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={10}
        placeholder={"Paste a list here, one item per line.\nDuplicate lines are removed, the first copy stays.\nDuplicate lines are removed, the first copy stays."}
        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm leading-relaxed outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800"
        aria-label="Text with duplicate lines"
      />
      <div className="mt-3 flex flex-wrap gap-3">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} className="h-4 w-4 accent-indigo-600" />
          Case sensitive (“Apple” and “apple” are different)
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={ignoreEmpty} onChange={(e) => setIgnoreEmpty(e.target.checked)} className="h-4 w-4 accent-indigo-600" />
          Remove empty lines
        </label>
      </div>
      {res && (
        <div className="mt-5">
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Lines in", value: res.total },
              { label: "Unique lines", value: res.unique },
              { label: "Removed", value: res.removed },
            ].map((c) => (
              <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{c.value}</div>
                <div className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">{c.label}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={copy}
              className="flex items-center gap-1.5 rounded-full bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied!" : "Copy clean text"}
            </button>
            <button
              onClick={() => downloadText(res.output, "deduplicated.txt")}
              className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold hover:border-indigo-500 dark:border-slate-600"
            >
              Download .txt
            </button>
            <button
              onClick={() => setText("")}
              className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold hover:border-red-400 dark:border-slate-600"
            >
              Clear
            </button>
          </div>
          <label className="mt-5 block text-sm font-semibold">Clean text</label>
          <textarea
            value={res.output}
            readOnly
            rows={8}
            className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-relaxed outline-none dark:border-slate-700 dark:bg-slate-900"
            aria-label="Cleaned text"
          />
        </div>
      )}
    </div>
  );
}

/* ---------------- Lorem Ipsum Generator ---------------- */

const LOREM_PRESETS = [
  { label: "1 paragraph", mode: "paragraphs" as const, count: 1 },
  { label: "3 paragraphs", mode: "paragraphs" as const, count: 3 },
  { label: "5 sentences", mode: "sentences" as const, count: 5 },
  { label: "100 words", mode: "words" as const, count: 100 },
];

export function LoremIpsumTool() {
  const [mode, setMode] = useState<"paragraphs" | "sentences" | "words">("paragraphs");
  const [count, setCount] = useState("3");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const n = parseInt(count, 10);
    if (isNaN(n) || n < 1) return;
    setOutput(generateLorem(mode, n));
    setCopied(false);
  };

  const copy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {(["paragraphs", "sentences", "words"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold capitalize transition ${mode === m ? "bg-indigo-600 text-white" : "border border-slate-300 hover:border-indigo-500 dark:border-slate-600"}`}
          >
            {m}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="block">
          <span className="text-sm font-semibold">How many {mode}?</span>
          <input
            value={count}
            onChange={(e) => setCount(e.target.value.replace(/\D/g, ""))}
            inputMode="numeric"
            className="mt-1.5 w-32 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800"
          />
        </label>
        <PrimaryButton onClick={generate}>Generate</PrimaryButton>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {LOREM_PRESETS.map((p) => (
          <button
            key={p.label}
            onClick={() => { setMode(p.mode); setCount(String(p.count)); setOutput(generateLorem(p.mode, p.count)); }}
            className="rounded-full border border-slate-300 px-3 py-1.5 text-xs font-medium hover:border-indigo-500 dark:border-slate-600"
          >
            {p.label}
          </button>
        ))}
      </div>
      {output && (
        <div className="mt-5">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={copy}
              className="flex items-center gap-1.5 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied!" : "Copy text"}
            </button>
            <button
              onClick={() => downloadText(output, "lorem-ipsum.txt")}
              className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold hover:border-indigo-500 dark:border-slate-600"
            >
              Download .txt
            </button>
          </div>
          <div className="mt-4 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-relaxed dark:border-slate-700 dark:bg-slate-900">
            {output.split("\n\n").map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Markdown Previewer ---------------- */

const MD_SAMPLE = `# Welcome to the Markdown Previewer

Write **bold** and *italic* text, lists and links — the preview updates as you type.

## A list

- First item
- Second item with \`inline code\`
- [A link to example.com](https://example.com)

> A quote block. Your Markdown never leaves this page.

\`\`\`
A code block
stays exactly as typed.
\`\`\`
`;

const mdPreviewCls =
  "prose-sm max-w-none space-y-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-relaxed dark:border-slate-700 dark:bg-slate-900 [&_h1]:text-xl [&_h1]:font-bold [&_h2]:text-lg [&_h2]:font-bold [&_h3]:font-bold [&_a]:text-indigo-600 [&_a]:underline dark:[&_a]:text-indigo-400 [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[13px] dark:[&_code]:bg-slate-800 [&_pre]:overflow-auto [&_pre]:rounded-xl [&_pre]:bg-slate-900 [&_pre]:p-4 [&_pre]:text-slate-100 dark:[&_pre]:bg-black [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_blockquote]:border-l-4 [&_blockquote]:border-indigo-300 [&_blockquote]:pl-3 [&_blockquote]:italic [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_hr]:border-slate-200 dark:[&_hr]:border-slate-700";

export function MarkdownPreviewerTool() {
  const [src, setSrc] = useState(MD_SAMPLE);
  const [copied, setCopied] = useState(false);
  const html = renderMarkdown(src);

  const copyHtml = async () => {
    try {
      await navigator.clipboard.writeText(html);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label className="text-sm font-semibold">Markdown</label>
          <textarea
            value={src}
            onChange={(e) => setSrc(e.target.value)}
            rows={16}
            spellCheck={false}
            className="mt-1.5 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 font-mono text-sm leading-relaxed outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800"
            aria-label="Markdown input"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={copyHtml}
              className="flex items-center gap-1.5 rounded-full border border-slate-300 px-4 py-2 text-xs font-medium hover:border-indigo-500 dark:border-slate-600"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "HTML copied!" : "Copy HTML"}
            </button>
            <button
              onClick={() => downloadText(src, "document.md", "text/markdown")}
              className="rounded-full border border-slate-300 px-4 py-2 text-xs font-medium hover:border-indigo-500 dark:border-slate-600"
            >
              Download .md
            </button>
            <button
              onClick={() => setSrc("")}
              className="rounded-full border border-slate-300 px-4 py-2 text-xs font-medium hover:border-red-400 dark:border-slate-600"
            >
              Clear
            </button>
          </div>
        </div>
        <div>
          <span className="text-sm font-semibold">Preview</span>
          <div
            className={`mt-1.5 min-h-[24rem] ${mdPreviewCls}`}
            dangerouslySetInnerHTML={{ __html: html || '<p class="text-slate-400">Nothing to preview yet.</p>' }}
          />
        </div>
      </div>
      <p className="mt-4 text-xs text-slate-400">
        Supports headings, bold, italic, strikethrough, lists, links, images, quotes, inline code and code blocks.
        Any HTML you paste is shown as plain text — it can never run as code.
      </p>
    </div>
  );
}
