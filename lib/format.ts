/** Compact public counts while retaining the real signup total. */
export function formatWaitlistCount(count: number): string {
  if (count < 1_000) return count.toLocaleString('en-US');
  const thousands = Math.floor(count / 100) / 10;
  return `${thousands.toLocaleString('en-US', { maximumFractionDigits: 1 })}K`;
}
