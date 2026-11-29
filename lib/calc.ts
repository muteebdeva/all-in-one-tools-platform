/** Calculator helpers — pure functions, testable in Node. */

export interface AgeResult {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  nextBirthday: { date: Date; daysAway: number; turningAge: number };
}

/** Exact age in years / months / days, plus the next birthday. Dates are "YYYY-MM-DD". */
export function calculateAge(
  dobInput: string,
  asOfInput?: string
): { ok: true; result: AgeResult } | { ok: false; error: string } {
  const dob = new Date(`${dobInput}T00:00:00`);
  const asOf = asOfInput ? new Date(`${asOfInput}T00:00:00`) : new Date();
  asOf.setHours(0, 0, 0, 0);
  if (isNaN(dob.getTime())) return { ok: false, error: "Enter a valid date of birth." };
  if (dob > asOf) return { ok: false, error: "The date of birth is in the future." };

  let years = asOf.getFullYear() - dob.getFullYear();
  let months = asOf.getMonth() - dob.getMonth();
  let days = asOf.getDate() - dob.getDate();
  if (days < 0) {
    months--;
    const prevMonth = new Date(asOf.getFullYear(), asOf.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }
  const totalDays = Math.floor((asOf.getTime() - dob.getTime()) / 86_400_000);

  // Next birthday (29 Feb birthdays are celebrated on 28 Feb in non-leap years).
  const month = dob.getMonth();
  const day = dob.getDate();
  let next = new Date(asOf.getFullYear(), month, day);
  if (month === 1 && day === 29 && next.getMonth() !== 1) next = new Date(asOf.getFullYear(), 1, 28);
  if (next.getTime() < asOf.getTime()) {
    // Birthday already passed this year — the next one is next year.
    next = new Date(asOf.getFullYear() + 1, month, day);
    if (month === 1 && day === 29 && next.getMonth() !== 1) next = new Date(asOf.getFullYear() + 1, 1, 28);
  }
  const daysAway = Math.round((next.getTime() - asOf.getTime()) / 86_400_000);
  return {
    ok: true,
    result: {
      years,
      months,
      days,
      totalDays,
      nextBirthday: { date: next, daysAway, turningAge: next.getFullYear() - dob.getFullYear() },
    },
  };
}

export interface DiscountResult {
  originalPrice: number;
  discountPercent: number;
  discountAmount: number;
  finalPrice: number;
}

export function calculateDiscount(
  price: number,
  discountPercent: number
): { ok: true; result: DiscountResult } | { ok: false; error: string } {
  if (!(price > 0)) return { ok: false, error: "Enter a price above zero." };
  if (discountPercent < 0 || discountPercent > 100) {
    return { ok: false, error: "Discount must be between 0% and 100%." };
  }
  const discountAmount = (price * discountPercent) / 100;
  return {
    ok: true,
    result: { originalPrice: price, discountPercent, discountAmount, finalPrice: price - discountAmount },
  };
}

export type GstMode = "add" | "remove";
export const GST_RATES = [5, 12, 18, 28] as const;

export interface GstResult {
  baseAmount: number;
  gstAmount: number;
  totalAmount: number;
  rate: number;
  mode: GstMode;
}

export function calculateGst(
  amount: number,
  rate: number,
  mode: GstMode
): { ok: true; result: GstResult } | { ok: false; error: string } {
  if (!(amount > 0)) return { ok: false, error: "Enter an amount above zero." };
  if (!GST_RATES.includes(rate as (typeof GST_RATES)[number])) {
    return { ok: false, error: "Choose a GST rate of 5%, 12%, 18% or 28%." };
  }
  if (mode === "add") {
    const gstAmount = (amount * rate) / 100;
    return { ok: true, result: { baseAmount: amount, gstAmount, totalAmount: amount + gstAmount, rate, mode } };
  }
  // Remove: the amount already includes GST.
  const baseAmount = (amount * 100) / (100 + rate);
  return {
    ok: true,
    result: { baseAmount, gstAmount: amount - baseAmount, totalAmount: amount, rate, mode },
  };
}
