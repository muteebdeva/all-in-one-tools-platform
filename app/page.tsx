"use client";

import Link from "next/link";
import { ShieldCheck, Zap, MousePointerClick, Download, Star, Clock, ArrowRight, Sparkles } from "lucide-react";
import { CATEGORIES, TOOLS, getTool } from "@/lib/tools";
import { useLocalStorage, RECENT_KEY, FAVOURITES_KEY } from "@/hooks/useLocalStorage";
import ToolCard from "@/components/ToolCard";
import SearchBar from "@/components/SearchBar";

export default function Home() {
  const [recent] = useLocalStorage<string[]>(RECENT_KEY, []);
  const [favourites] = useLocalStorage<string[]>(FAVOURITES_KEY, []);

  const recentTools = recent.map(getTool).filter((t): t is NonNullable<typeof t> => Boolean(t));
  const favouriteTools = favourites.map(getTool).filter((t): t is NonNullable<typeof t> => Boolean(t));
  const popularTools = TOOLS.filter((t) => t.popular);

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-12 text-center sm:pt-20">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" /> 100% free · No sign-up · No uploads
        </span>
        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
          Every tool you need. <span className="text-indigo-600 dark:text-indigo-400">One place.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-500 dark:text-slate-400 sm:text-lg">
          Merge PDFs, compress images, format JSON, generate QR codes and more — all free, all in your browser.
          Your files never leave your device.
        </p>
        <div className="mx-auto mt-7 max-w-xl">
          <SearchBar />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
          <span>Popular:</span>
          {popularTools.slice(0, 4).map((t) => (
            <Link key={t.slug} href={`/tools/${t.slug}`} className="rounded-full border border-slate-200 bg-white px-3 py-1 font-medium hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900">
              {t.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Recently used + Favourites */}
      {(recentTools.length > 0 || favouriteTools.length > 0) && (
        <section className="mx-auto max-w-6xl px-4 pb-4">
          <div className="grid gap-6 md:grid-cols-2">
            {recentTools.length > 0 && (
              <div>
                <h2 className="flex items-center gap-2 text-lg font-bold"><Clock className="h-5 w-5 text-indigo-500" /> Recently used</h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {recentTools.slice(0, 4).map((t) => (
                    <ToolCard key={t.slug} tool={t} />
                  ))}
                </div>
              </div>
            )}
            {favouriteTools.length > 0 && (
              <div>
                <h2 className="flex items-center gap-2 text-lg font-bold"><Star className="h-5 w-5 fill-amber-400 text-amber-400" /> Your favourites</h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {favouriteTools.slice(0, 4).map((t) => (
                    <ToolCard key={t.slug} tool={t} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Popular tools */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Popular tools</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">The tools people reach for most — ready to use right now.</p>
          </div>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popularTools.map((t) => (
            <ToolCard key={t.slug} tool={t} />
          ))}
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-10">
        <h2 className="text-2xl font-bold tracking-tight">Browse by category</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {TOOLS.filter((t) => t.status === "ready").length} tools ready today — more on the way. Every tool has its own page.
        </p>
        <div className="mt-5 space-y-8">
          {CATEGORIES.map((cat) => {
            const tools = TOOLS.filter((t) => t.category === cat.slug);
            const ready = tools.filter((t) => t.status === "ready").length;
            return (
              <div key={cat.slug}>
                <div className="flex items-center gap-3">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${cat.color}`}>
                    <cat.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-bold">{cat.name}</h3>
                    <p className="text-xs text-slate-400">{cat.description} · {ready} of {tools.length} ready</p>
                  </div>
                </div>
                <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {tools.map((t) => (
                    <ToolCard key={t.slug} tool={t} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-10">
        <h2 className="text-center text-2xl font-bold tracking-tight">How it works</h2>
        <p className="mx-auto mt-1 max-w-xl text-center text-sm text-slate-500 dark:text-slate-400">
          Three steps. No account, no waiting, no upload.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { icon: MousePointerClick, title: "1. Pick a tool", text: "Search or browse to the tool you need. Every tool has its own page with clear instructions." },
            { icon: Zap, title: "2. Process locally", text: "Drop in a file or type your text. Everything runs in your browser using JavaScript — nothing is sent to a server." },
            { icon: Download, title: "3. Download the result", text: "Save the finished file straight to your device. Temporary data is cleaned up automatically." },
          ].map((s) => (
            <div key={s.title} className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-card dark:border-slate-800 dark:bg-slate-900">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-300">
                <s.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-bold">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy first */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="rounded-3xl bg-indigo-600 px-6 py-10 text-center text-white sm:px-12">
          <ShieldCheck className="mx-auto h-10 w-10" />
          <h2 className="mt-4 text-2xl font-bold tracking-tight">Privacy first, by design</h2>
          <p className="mx-auto mt-2 max-w-2xl leading-relaxed text-indigo-100">
            Your files stay on your device. Supported tools process your files locally in your browser.
            There is no database, no user account and no file storage — so there is nothing to leak, sell or lose.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm font-medium">
            <span className="rounded-full bg-white/15 px-4 py-2">No uploads</span>
            <span className="rounded-full bg-white/15 px-4 py-2">No accounts</span>
            <span className="rounded-full bg-white/15 px-4 py-2">No tracking of file contents</span>
            <span className="rounded-full bg-white/15 px-4 py-2">No storage</span>
          </div>
          <Link href="/privacy" className="mt-7 inline-flex items-center gap-1.5 rounded-full bg-white px-6 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50">
            Read the Privacy Policy <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
