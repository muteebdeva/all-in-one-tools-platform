"use client";

import { useState } from "react";
import { PrimaryButton } from "./shared";
import { calculateAge, calculateDiscount, calculateGst, GST_RATES, type AgeResult, type GstMode } from "@/lib/calc";

function num(v: string): number | null {
  if (v.trim() === "") return null;
  const n = parseFloat(v);
  return isNaN(n) ? null : n;
}

function Field({ label, value, onChange, suffix, placeholder }: { label: string; value: string; onChange: (v: string) => void; suffix?: string; placeholder?: string }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      <div className="relative mt-1.5">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          inputMode="decimal"
          placeholder={placeholder}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800"
        />
        {suffix && <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">{suffix}</span>}
      </div>
    </label>
  );
}

function ResultBox({ title, lines }: { title: string; lines: { label: string; value: string; big?: boolean }[] }) {
  return (
    <div className="mt-6 rounded-2xl border border-indigo-200 bg-indigo-50 p-5 dark:border-indigo-900 dark:bg-indigo-950/40">
      <h3 className="font-semibold text-indigo-900 dark:text-indigo-200">{title}</h3>
      <dl className="mt-3 space-y-2">
        {lines.map((l) => (
          <div key={l.label} className="flex items-baseline justify-between gap-4">
            <dt className="text-sm text-slate-500 dark:text-slate-400">{l.label}</dt>
            <dd className={l.big ? "text-xl font-bold text-indigo-700 dark:text-indigo-300" : "font-semibold"}>{l.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ---------------- Percentage Calculator ---------------- */

type PctMode = "of" | "increase" | "decrease" | "what-pct";

const PCT_MODES: { mode: PctMode; label: string; aLabel: string; bLabel: string; hint: string }[] = [
  { mode: "of", label: "What is X% of Y?", aLabel: "Percentage (%)", bLabel: "Number", hint: "Example: 20% of 250 = 50" },
  { mode: "increase", label: "Increase by X%", aLabel: "Increase (%)", bLabel: "Original number", hint: "Example: 250 increased by 20% = 300" },
  { mode: "decrease", label: "Decrease by X%", aLabel: "Decrease (%)", bLabel: "Original number", hint: "Example: 250 decreased by 20% = 200" },
  { mode: "what-pct", label: "X is what % of Y?", aLabel: "Part (X)", bLabel: "Whole (Y)", hint: "Example: 50 is 20% of 250" },
];

export function PercentageCalculatorTool() {
  const [mode, setMode] = useState<PctMode>("of");
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState("");
  const active = PCT_MODES.find((m) => m.mode === mode)!;

  const calc = () => {
    const x = num(a);
    const y = num(b);
    if (x === null || y === null) return setError("Enter both numbers.");
    setError("");
    if (mode === "of") setResult(`${x}% of ${y} = ${(x / 100) * y}`);
    if (mode === "increase") setResult(`${y} increased by ${x}% = ${y * (1 + x / 100)}`);
    if (mode === "decrease") setResult(`${y} decreased by ${x}% = ${y * (1 - x / 100)}`);
    if (mode === "what-pct") {
      if (y === 0) return setError("The whole number cannot be zero.");
      setResult(`${x} is ${((x / y) * 100).toFixed(2)}% of ${y}`);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {PCT_MODES.map((m) => (
          <button
            key={m.mode}
            onClick={() => { setMode(m.mode); setResult(null); setError(""); }}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${mode === m.mode ? "bg-indigo-600 text-white" : "border border-slate-300 hover:border-indigo-500 dark:border-slate-600"}`}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label={active.aLabel} value={a} onChange={setA} placeholder="e.g. 20" />
        <Field label={active.bLabel} value={b} onChange={setB} placeholder="e.g. 250" />
      </div>
      <p className="mt-2 text-xs text-slate-400">{active.hint}</p>
      {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
      <div className="mt-5">
        <PrimaryButton onClick={calc}>Calculate</PrimaryButton>
      </div>
      {result && <ResultBox title="Result" lines={[{ label: active.label, value: result, big: true }]} />}
    </div>
  );
}

/* ---------------- BMI Calculator ---------------- */

export function BmiCalculatorTool() {
  const [unit, setUnit] = useState<"metric" | "imperial">("metric");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [bmi, setBmi] = useState<number | null>(null);
  const [error, setError] = useState("");

  const category = (v: number) => {
    if (v < 18.5) return { name: "Underweight", cls: "text-sky-600 dark:text-sky-400" };
    if (v < 25) return { name: "Healthy weight", cls: "text-emerald-600 dark:text-emerald-400" };
    if (v < 30) return { name: "Overweight", cls: "text-amber-600 dark:text-amber-400" };
    return { name: "Obese", cls: "text-red-600 dark:text-red-400" };
  };

  const calc = () => {
    const h = num(height);
    const w = num(weight);
    if (h === null || w === null || h <= 0 || w <= 0) return setError("Enter a valid height and weight above zero.");
    setError("");
    if (unit === "metric") {
      // height in cm
      if (h < 50 || h > 250) return setError("Height looks wrong — enter centimetres between 50 and 250.");
      if (w < 10 || w > 500) return setError("Weight looks wrong — enter kilograms between 10 and 500.");
      setBmi(w / Math.pow(h / 100, 2));
    } else {
      // height in inches, weight in pounds
      if (h < 20 || h > 100) return setError("Height looks wrong — enter inches between 20 and 100.");
      if (w < 20 || w > 1100) return setError("Weight looks wrong — enter pounds between 20 and 1100.");
      setBmi((w / Math.pow(h, 2)) * 703);
    }
  };

  return (
    <div>
      <div className="flex gap-2">
        {(["metric", "imperial"] as const).map((u) => (
          <button
            key={u}
            onClick={() => { setUnit(u); setBmi(null); setError(""); }}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold capitalize transition ${unit === u ? "bg-indigo-600 text-white" : "border border-slate-300 hover:border-indigo-500 dark:border-slate-600"}`}
          >
            {u === "metric" ? "Metric (cm / kg)" : "Imperial (in / lb)"}
          </button>
        ))}
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label={unit === "metric" ? "Height" : "Height"} value={height} onChange={setHeight} suffix={unit === "metric" ? "cm" : "in"} placeholder={unit === "metric" ? "e.g. 175" : "e.g. 69"} />
        <Field label="Weight" value={weight} onChange={setWeight} suffix={unit === "metric" ? "kg" : "lb"} placeholder={unit === "metric" ? "e.g. 70" : "e.g. 154"} />
      </div>
      {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
      <div className="mt-5">
        <PrimaryButton onClick={calc}>Calculate BMI</PrimaryButton>
      </div>
      {bmi !== null && (
        <ResultBox
          title="Your BMI"
          lines={[
            { label: "BMI", value: bmi.toFixed(1), big: true },
            { label: "Category", value: category(bmi).name },
            { label: "Healthy range", value: "18.5 – 24.9" },
          ]}
        />
      )}
      {bmi !== null && (
        <div className="mt-4">
          <div className="relative h-3 overflow-hidden rounded-full bg-gradient-to-r from-sky-400 via-emerald-400 via-50% to-red-400">
            <div
              className="absolute top-0 h-full w-1 -translate-x-1/2 bg-slate-900 dark:bg-white"
              style={{ left: `${Math.min(100, Math.max(0, ((bmi - 14) / (36 - 14)) * 100))}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between text-[11px] text-slate-400">
            <span>14</span><span>18.5</span><span>25</span><span>30</span><span>36+</span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            BMI is a rough guide only — it does not account for muscle, age or body type. Talk to a doctor for health advice.
          </p>
        </div>
      )}
    </div>
  );
}

/* ---------------- Age Calculator ---------------- */

export function AgeCalculatorTool() {
  const today = new Date().toISOString().slice(0, 10);
  const [dob, setDob] = useState("2008-06-20");
  const [asOf, setAsOf] = useState(today);
  const [result, setResult] = useState<AgeResult | null>(null);
  const [error, setError] = useState("");

  const calc = () => {
    const res = calculateAge(dob, asOf);
    if (!res.ok) {
      setResult(null);
      return setError(res.error);
    }
    setError("");
    setResult(res.result);
  };

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold">Date of birth</span>
          <input
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800"
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Age at this date</span>
          <input
            type="date"
            value={asOf}
            onChange={(e) => setAsOf(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800"
          />
          <span className="mt-1 block text-xs text-slate-400">Defaults to today. Change it to work out an age on a past or future date.</span>
        </label>
      </div>
      {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
      <div className="mt-5">
        <PrimaryButton onClick={calc}>Calculate age</PrimaryButton>
      </div>
      {result && (
        <ResultBox
          title="Your age"
          lines={[
            { label: "Age", value: `${result.years} years, ${result.months} months, ${result.days} days`, big: true },
            { label: "Total days lived", value: result.totalDays.toLocaleString("en-IN") },
            {
              label: "Next birthday",
              value: result.nextBirthday.daysAway === 0
                ? `Today! You turn ${result.nextBirthday.turningAge}.`
                : `${result.nextBirthday.date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })} — in ${result.nextBirthday.daysAway} day${result.nextBirthday.daysAway === 1 ? "" : "s"} (turning ${result.nextBirthday.turningAge})`,
            },
          ]}
        />
      )}
    </div>
  );
}

/* ---------------- Discount Calculator ---------------- */

export function DiscountCalculatorTool() {
  const [price, setPrice] = useState("");
  const [pct, setPct] = useState("");
  const [result, setResult] = useState<{ discountAmount: number; finalPrice: number } | null>(null);
  const [error, setError] = useState("");

  const calc = () => {
    const p = num(price);
    const d = num(pct);
    if (p === null || d === null) return setError("Enter the price and the discount percentage.");
    const res = calculateDiscount(p, d);
    if (!res.ok) {
      setResult(null);
      return setError(res.error);
    }
    setError("");
    setResult(res.result);
  };

  const fmt = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Original price" value={price} onChange={setPrice} suffix="₹" placeholder="e.g. 1499" />
        <Field label="Discount" value={pct} onChange={setPct} suffix="%" placeholder="e.g. 25" />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {[10, 20, 25, 30, 40, 50].map((d) => (
          <button key={d} onClick={() => setPct(String(d))} className="rounded-full border border-slate-300 px-3 py-1.5 text-xs font-medium hover:border-indigo-500 dark:border-slate-600">
            {d}% off
          </button>
        ))}
      </div>
      {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
      <div className="mt-5">
        <PrimaryButton onClick={calc}>Calculate discount</PrimaryButton>
      </div>
      {result && (
        <ResultBox
          title="Sale price"
          lines={[
            { label: "You pay", value: fmt(result.finalPrice), big: true },
            { label: "You save", value: fmt(result.discountAmount) },
            { label: "Original price", value: fmt(num(price) ?? 0) },
          ]}
        />
      )}
    </div>
  );
}

/* ---------------- GST Calculator ---------------- */

export function GstCalculatorTool() {
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState<number>(18);
  const [mode, setMode] = useState<GstMode>("add");
  const [result, setResult] = useState<{ baseAmount: number; gstAmount: number; totalAmount: number } | null>(null);
  const [error, setError] = useState("");

  const calc = () => {
    const a = num(amount);
    if (a === null) return setError("Enter an amount.");
    const res = calculateGst(a, rate, mode);
    if (!res.ok) {
      setResult(null);
      return setError(res.error);
    }
    setError("");
    setResult(res.result);
  };

  const fmt = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {(["add", "remove"] as const).map((m) => (
          <button
            key={m}
            onClick={() => { setMode(m); setResult(null); setError(""); }}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold capitalize transition ${mode === m ? "bg-indigo-600 text-white" : "border border-slate-300 hover:border-indigo-500 dark:border-slate-600"}`}
          >
            {m === "add" ? "Add GST" : "Remove GST"}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-400">
        {mode === "add"
          ? "Your amount is the price before tax — GST is added on top."
          : "Your amount already includes GST — the tax part is worked out and taken off."}
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Amount" value={amount} onChange={setAmount} suffix="₹" placeholder="e.g. 1000" />
        <label className="block">
          <span className="text-sm font-semibold">GST rate</span>
          <select
            value={rate}
            onChange={(e) => setRate(parseInt(e.target.value, 10))}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800"
          >
            {GST_RATES.map((r) => (
              <option key={r} value={r}>{r}%</option>
            ))}
          </select>
        </label>
      </div>
      {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
      <div className="mt-5">
        <PrimaryButton onClick={calc}>Calculate GST</PrimaryButton>
      </div>
      {result && (
        <ResultBox
          title={mode === "add" ? "Price with GST" : "Price without GST"}
          lines={[
            { label: "Total", value: fmt(result.totalAmount), big: true },
            { label: "Price before GST", value: fmt(result.baseAmount) },
            { label: `GST (${rate}%)`, value: fmt(result.gstAmount) },
          ]}
        />
      )}
    </div>
  );
}
