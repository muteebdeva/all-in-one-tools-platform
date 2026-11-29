/** Pure text helpers — no libraries needed, fully testable in Node. */

export interface WordStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  readingTimeMinutes: number;
}

export function countWords(text: string): WordStats {
  const trimmed = text.trim();
  const words = trimmed === "" ? 0 : trimmed.split(/\s+/).length;
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, "").length;
  const sentences = (text.match(/[.!?]+(\s|$)/g) || []).length;
  const paragraphs = trimmed === "" ? 0 : trimmed.split(/\n\s*\n/).length;
  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    readingTimeMinutes: words / 200,
  };
}

export type CaseMode =
  | "upper"
  | "lower"
  | "title"
  | "sentence"
  | "camel"
  | "snake"
  | "kebab";

export function convertCase(text: string, mode: CaseMode): string {
  const words = text
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const cap = (w: string) => (w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w);
  switch (mode) {
    case "upper":
      return text.toUpperCase();
    case "lower":
      return text.toLowerCase();
    case "title":
      return words.map(cap).join(" ");
    case "sentence":
      return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
    case "camel":
      return words.map((w, i) => (i === 0 ? w.toLowerCase() : cap(w))).join("");
    case "snake":
      return words.map((w) => w.toLowerCase()).join("_");
    case "kebab":
      return words.map((w) => w.toLowerCase()).join("-");
  }
}

/** Remove repeated lines, keeping the first occurrence of each line in order. */
export function removeDuplicateLines(
  text: string,
  opts: { caseSensitive?: boolean; ignoreEmpty?: boolean } = {}
): { output: string; total: number; unique: number; removed: number } {
  const caseSensitive = opts.caseSensitive ?? true;
  const ignoreEmpty = opts.ignoreEmpty ?? true;
  const seen = new Set<string>();
  const kept: string[] = [];
  let total = 0;
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (trimmed === "" && ignoreEmpty) continue;
    total++;
    const key = caseSensitive ? line : line.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    kept.push(line);
  }
  return { output: kept.join("\n"), total, unique: kept.length, removed: total - kept.length };
}

const LOREM_SENTENCES = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
  "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
  "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
  "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
  "Curabitur pretium tincidunt lacus, nulla gravida orci a odio.",
  "Nullam varius, turpis et commodo pharetra, est eros bibendum elit, nec luctus magna felis sollicitudin mauris.",
  "Integer in mauris eu nibh euismod gravida.",
  "Duis ac tellus et risus vulputate vehicula.",
  "Donec lobortis risus a elit, etiam tempor ut ullamcorper felis.",
  "Aenean commodo ligula eget dolor aenean massa.",
  "Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus.",
  "Donec quam felis, ultricies nec, pellentesque eu, pretium quis, sem.",
  "Nulla consequat massa quis enim, donec pede justo, fringilla vel, aliquet nec, vulputate eget, arcu.",
  "In enim justo, rhoncus ut, imperdiet a, venenatis vitae, justo.",
  "Nullam dictum felis eu pede mollis pretium.",
];

const LOREM_WORDS = LOREM_SENTENCES.join(" ").replace(/[.,]/g, "").split(/\s+/);

/** Generate classic placeholder text. */
export function generateLorem(
  mode: "paragraphs" | "sentences" | "words",
  count: number
): string {
  const n = Math.max(1, Math.min(count, mode === "paragraphs" ? 20 : mode === "sentences" ? 100 : 5000));
  if (mode === "words") {
    const words: string[] = [];
    for (let i = 0; i < n; i++) words.push(LOREM_WORDS[i % LOREM_WORDS.length]);
    return words.join(" ");
  }
  if (mode === "sentences") {
    const out: string[] = [];
    for (let i = 0; i < n; i++) out.push(LOREM_SENTENCES[i % LOREM_SENTENCES.length]);
    return out.join(" ");
  }
  const paras: string[] = [];
  for (let p = 0; p < n; p++) {
    const len = 4 + (p % 3); // 4–6 sentences per paragraph
    const s: string[] = [];
    for (let i = 0; i < len; i++) s.push(LOREM_SENTENCES[(p * 5 + i) % LOREM_SENTENCES.length]);
    paras.push(s.join(" "));
  }
  return paras.join("\n\n");
}

/** Escape text so it can never be interpreted as HTML. */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderInline(text: string): string {
  // Code spans first, held aside so nothing inside them is formatted.
  const codes: string[] = [];
  let out = text.replace(/`([^`]+)`/g, (_, c) => {
    codes.push(c);
    return `\u0000${codes.length - 1}\u0000`;
  });
  out = out.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => {
    const url = src.trim();
    if (!/^(https?:|mailto:|#)/i.test(url)) return alt;
    return `<img src="${url}" alt="${alt}" class="md-img" />`;
  });
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    const url = href.trim();
    if (!/^(https?:|mailto:|#)/i.test(url)) return label;
    return `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  out = out.replace(/~~([^~]+)~~/g, "<del>$1</del>");
  out = out.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[Number(i)]}</code>`);
  return out;
}

/**
 * Small safe Markdown renderer — headings, bold/italic, lists, links, code.
 * All HTML in the input is escaped first, so a pasted `<script>` can never run.
 */
export function renderMarkdown(src: string): string {
  const escaped = escapeHtml(src);
  const lines = escaped.split("\n");
  const html: string[] = [];
  let inCode = false;
  let codeLines: string[] = [];
  let list: "ul" | "ol" | null = null;
  let para: string[] = [];

  const closeList = () => {
    if (list) {
      html.push(`</${list}>`);
      list = null;
    }
  };
  const closePara = () => {
    if (para.length) {
      html.push(`<p>${renderInline(para.join(" "))}</p>`);
      para = [];
    }
  };

  for (const raw of lines) {
    const line = raw;
    if (line.trim().startsWith("```")) {
      if (inCode) {
        html.push(`<pre><code>${codeLines.join("\n")}</code></pre>`);
        codeLines = [];
        inCode = false;
      } else {
        closePara();
        closeList();
        inCode = true;
      }
      continue;
    }
    if (inCode) {
      codeLines.push(line);
      continue;
    }
    if (line.trim() === "") {
      closePara();
      closeList();
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      closePara();
      closeList();
      const level = heading[1].length;
      html.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
      continue;
    }
    if (/^\s*---+\s*$/.test(line)) {
      closePara();
      closeList();
      html.push("<hr />");
      continue;
    }
    if (/^\s*>\s?/.test(line)) {
      closePara();
      closeList();
      html.push(`<blockquote>${renderInline(line.replace(/^\s*>\s?/, ""))}</blockquote>`);
      continue;
    }
    const ul = line.match(/^\s*[-*]\s+(.*)$/);
    const ol = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (ul || ol) {
      closePara();
      const kind = ul ? "ul" : "ol";
      if (list !== kind) {
        closeList();
        list = kind;
        html.push(`<${kind}>`);
      }
      html.push(`<li>${renderInline((ul ?? ol)![1])}</li>`);
      continue;
    }
    closeList();
    para.push(line.trim());
  }
  if (inCode) html.push(`<pre><code>${codeLines.join("\n")}</code></pre>`);
  closePara();
  closeList();
  return html.join("\n");
}
