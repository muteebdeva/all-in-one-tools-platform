import Link from "next/link";
import { ShieldCheck, Wrench } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Wrench className="h-5 w-5" />
              </span>
              <span className="text-xl font-bold">ToolKit</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Every tool you need. One place. Free online tools that process your files
              locally in your browser — no uploads, no accounts, no storage.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Tools</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <li><Link href="/tools/merge-pdf" className="hover:text-indigo-600">Merge PDF</Link></li>
              <li><Link href="/tools/image-compressor" className="hover:text-indigo-600">Image Compressor</Link></li>
              <li><Link href="/tools/json-formatter" className="hover:text-indigo-600">JSON Formatter</Link></li>
              <li><Link href="/tools/qr-code-generator" className="hover:text-indigo-600">QR Code Generator</Link></li>
              <li><Link href="/#categories" className="hover:text-indigo-600">All categories</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Company</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <li><Link href="/about" className="hover:text-indigo-600">About</Link></li>
              <li><Link href="/contact" className="hover:text-indigo-600">Contact</Link></li>
              <li><Link href="/privacy" className="hover:text-indigo-600">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-indigo-600">Terms of Service</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Privacy first</h3>
            <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              Your files stay on your device. Supported tools process your files locally in your browser.
            </p>
          </div>
        </div>
        <div className="mt-10 border-t border-slate-200 pt-6 text-center text-xs text-slate-400 dark:border-slate-800">
          © {new Date().getFullYear()} ToolKit. Free tools, no accounts, no uploads.
        </div>
      </div>
    </footer>
  );
}
