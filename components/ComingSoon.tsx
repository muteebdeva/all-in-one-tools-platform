import Link from "next/link";
import { Clock, ShieldCheck, ArrowRight } from "lucide-react";
import type { Tool } from "@/lib/tools";
import { relatedTools } from "@/lib/tools";
import ToolCard from "@/components/ToolCard";

export default function ComingSoon({ tool }: { tool: Tool }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 text-center sm:py-16">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300">
        <Clock className="h-7 w-7" />
      </span>
      <h1 className="mt-5 text-3xl font-bold tracking-tight">{tool.name} — coming soon</h1>
      <p className="mx-auto mt-3 max-w-xl leading-relaxed text-slate-500 dark:text-slate-400">
        {tool.description}
      </p>
      {tool.note && (
        <div className="mx-auto mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-left text-sm leading-relaxed text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
          <strong>Why it isn&apos;t ready yet: </strong>
          {tool.note}
        </div>
      )}
      <p className="mt-6 flex items-start justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
        We would rather show this honest notice than a fake button. When this tool ships, it will process your
        files locally in your browser, like every other ToolKit tool.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Browse ready tools <ArrowRight className="h-4 w-4" />
      </Link>

      <div className="mt-14 text-left">
        <h2 className="text-xl font-bold">Meanwhile, try these</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {relatedTools(tool)
            .filter((t) => t.status === "ready")
            .slice(0, 4)
            .map((t) => (
              <ToolCard key={t.slug} tool={t} />
            ))}
        </div>
      </div>
    </div>
  );
}
