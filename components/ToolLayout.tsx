"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Star } from "lucide-react";
import type { Tool } from "@/lib/tools";
import { relatedTools, getCategory } from "@/lib/tools";
import { useLocalStorage, FAVOURITES_KEY, recordRecentTool } from "@/hooks/useLocalStorage";
import ToolCard from "./ToolCard";

export default function ToolLayout({ tool, children }: { tool: Tool; children: React.ReactNode }) {
  const [favourites, setFavourites] = useLocalStorage<string[]>(FAVOURITES_KEY, []);
  const isFav = favourites.includes(tool.slug);
  const category = getCategory(tool.category);

  useEffect(() => {
    recordRecentTool(tool.slug);
  }, [tool.slug]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400"
      >
        <ArrowLeft className="h-4 w-4" /> All tools
      </Link>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
            {category?.name ?? tool.category}
          </span>
          <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">{tool.name}</h1>
          <p className="mt-2 max-w-2xl text-slate-500 dark:text-slate-400">{tool.description}</p>
        </div>
        <button
          onClick={() => setFavourites(isFav ? favourites.filter((s) => s !== tool.slug) : [...favourites, tool.slug])}
          className="flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 px-3 py-2 text-sm font-medium dark:border-slate-700"
          aria-label={isFav ? "Remove from favourites" : "Add to favourites"}
        >
          <Star className={`h-4 w-4 ${isFav ? "fill-amber-400 text-amber-400" : "text-slate-400"}`} />
          <span className="hidden sm:inline">{isFav ? "Favourited" : "Favourite"}</span>
        </button>
      </div>

      <div className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          <strong>Your files stay on your device.</strong> Supported tools process your files locally in your
          browser. Nothing is uploaded, stored or tracked.
        </span>
      </div>

      <div className="mt-8 animate-fade-up">{children}</div>

      <section className="mt-14">
        <h2 className="text-xl font-bold">Related tools</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {relatedTools(tool).map((t) => (
            <ToolCard key={t.slug} tool={t} />
          ))}
        </div>
      </section>
    </div>
  );
}
