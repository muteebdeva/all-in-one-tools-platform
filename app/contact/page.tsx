import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact ToolKit — report a broken tool, suggest a new tool, or ask a question.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Contact</h1>
      <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
        Found a bug? Want a tool added? Have a question about privacy? We would like to hear from you.
      </p>
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
        <h2 className="font-bold">Before you write</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <li>
            <strong>Never send us your files.</strong> ToolKit cannot accept files by email — and because tools
            run locally, we do not need them. Describe the problem instead (tool name, file type, file size, browser).
          </li>
          <li>If a tool fails, try a smaller file or a desktop browser first — phones run out of memory on very large files.</li>
          <li>Tool requests are welcome. The most-requested honest, local-only tools get built first.</li>
        </ul>
      </div>
      <p className="mt-8 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        Email: <a href="mailto:hello@toolkit.example.com" className="font-semibold text-indigo-600 hover:underline">hello@toolkit.example.com</a>
      </p>
      <p className="mt-2 text-xs text-slate-400">
        This is a placeholder address for the Stage 1 build — replace it with the real contact email before launch.
      </p>
    </div>
  );
}
