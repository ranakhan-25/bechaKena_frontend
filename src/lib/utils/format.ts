/** Format an amount in taka with Bengali digits, e.g. ৳১,২৫০ */
export function formatTaka(amount: number): string {
  const formatted = new Intl.NumberFormat("bn-BD", {
    maximumFractionDigits: 2,
  }).format(amount);
  return `৳${formatted}`;
}

/** Format a date in Bengali, e.g. ১৩ ডিসেম্বর ২০২৬ */
export function formatBengaliDate(value: string | Date): string {
  return new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}
