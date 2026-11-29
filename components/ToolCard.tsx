"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import type { Tool } from "@/lib/tools";
import { useLocalStorage, FAVOURITES_KEY } from "@/hooks/useLocalStorage";

export default function ToolCard({ tool }: { tool: Tool }) {
  const [favourites, setFavourites] = useLocalStorage<string[]>(FAVOURITES_KEY, []);
  const isFav = favourites.includes(tool.slug);

  const toggleFav = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFavourites(isFav ? favourites.filter((s) => s !== tool.slug) : [...favourites, tool.slug]);
  };

  return (
    <Link
      href={`/tools/${tool.slug}`}
      className="group relative flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover dark:border-slate-800 dark:bg-slate-900"
    >
      <button
        onClick={toggleFav}
        aria-label={isFav ? `Remove ${tool.name} from favourites` : `Add ${tool.name} to favourites`}
        className="absolute right-3 top-3 rounded-full p-1.5 text-slate-300 transition hover:bg-slate-100 hover:text-amber-400 dark:hover:bg-slate-800"
      >
        <Star className={`h-4 w-4 ${isFav ? "fill-amber-400 text-amber-400" : ""}`} />
      </button>
      <h3 className="pr-6 text-base font-semibold leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
        {tool.name}
      </h3>
      <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        {tool.description}
      </p>
      <span
        className={`mt-4 inline-flex w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold ${
          tool.status === "ready"
            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300"
            : "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300"
        }`}
      >
        {tool.status === "ready" ? "Ready to use" : "Coming soon"}
      </span>
    </Link>
  );
}
