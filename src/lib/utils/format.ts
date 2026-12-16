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

/** Mask a phone/email for display, e.g. 01*****678 or ra***@example.com. */
export function maskIdentifier(value: string): string {
  const trimmed = value.trim();
  if (trimmed.includes("@")) {
    const [local, domain] = trimmed.split("@");
    const head = local.slice(0, Math.min(2, local.length));
    return `${head}***@${domain}`;
  }
  if (trimmed.length <= 5) return trimmed;
  return `${trimmed.slice(0, 2)}*****${trimmed.slice(-3)}`;
}
