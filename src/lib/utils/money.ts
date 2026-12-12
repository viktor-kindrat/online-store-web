export function formatMinor(minor: number): string {
  const hasFraction = minor % 100 !== 0;
  const formatted = new Intl.NumberFormat('uk-UA', {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(minor / 100);
  return `${formatted}\u00a0₴`;
}
