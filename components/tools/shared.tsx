"use client";

import { AlertTriangle, Download, RotateCcw, CheckCircle2 } from "lucide-react";

export function ErrorAlert({ message }: { message: string }) {
  return (
    <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300" role="alert">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  return (
    <div className="mt-4">
      <div className="flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
        <span>{label ?? "Processing…"}</span>
        <span>{value}%</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
    >
      {children}
    </button>
  );
}

export function DownloadResult({
  label,
  onDownload,
  onReset,
  detail,
}: {
  label: string;
  onDownload: () => void;
  onReset: () => void;
  detail?: string;
}) {
  return (
    <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900 dark:bg-emerald-950/40">
      <div className="flex items-center gap-2 font-semibold text-emerald-800 dark:text-emerald-300">
        <CheckCircle2 className="h-5 w-5" /> Done — your file is ready
      </div>
      {detail && <p className="mt-1 text-sm text-emerald-700 dark:text-emerald-400">{detail}</p>}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button
          onClick={onDownload}
          className="flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          <Download className="h-4 w-4" /> {label}
        </button>
        <button
          onClick={onReset}
          className="flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700"
        >
          <RotateCcw className="h-4 w-4" /> Start over
        </button>
      </div>
    </div>
  );
}
