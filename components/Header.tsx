"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Moon, Sun, Wrench, Menu, X } from "lucide-react";
import SearchBar from "./SearchBar";

export default function Header() {
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = window.localStorage.getItem("toolkit-theme");
    const isDark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem("toolkit-theme", next ? "dark" : "light");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-slate-900/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="ToolKit home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Wrench className="h-5 w-5" />
          </span>
          <span className="text-xl font-bold tracking-tight">ToolKit</span>
        </Link>

        <div className="hidden min-w-0 flex-1 md:block">
          <SearchBar />
        </div>

        <nav className="ml-auto hidden items-center gap-5 text-sm font-medium text-slate-600 dark:text-slate-300 lg:flex">
          <Link href="/#categories" className="hover:text-indigo-600">Categories</Link>
          <Link href="/#how-it-works" className="hover:text-indigo-600">How it works</Link>
          <Link href="/privacy" className="hover:text-indigo-600">Privacy</Link>
        </nav>

        <button
          onClick={toggleTheme}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {mounted && (dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />)}
        </button>

        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300 md:hidden"
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-200 px-4 pb-4 pt-3 dark:border-slate-800 md:hidden">
          <SearchBar onNavigate={() => setMenuOpen(false)} />
          <nav className="mt-3 flex flex-col gap-3 text-sm font-medium">
            <Link href="/#categories" onClick={() => setMenuOpen(false)}>Categories</Link>
            <Link href="/#how-it-works" onClick={() => setMenuOpen(false)}>How it works</Link>
            <Link href="/privacy" onClick={() => setMenuOpen(false)}>Privacy</Link>
            <Link href="/about" onClick={() => setMenuOpen(false)}>About</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
