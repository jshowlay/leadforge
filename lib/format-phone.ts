/** Format 10 US digits as (555) 123-4567 */
export function formatUsPhone(digits: string): string {
  const d = digits.replace(/\D/g, "").slice(0, 10);
  if (d.length < 10) {
    const padded = d.padEnd(10, "0");
    return formatUsPhone(padded);
  }
  const a = d.slice(0, 3);
  const b = d.slice(3, 6);
  const c = d.slice(6, 10);
  return `(${a}) ${b}-${c}`;
}
