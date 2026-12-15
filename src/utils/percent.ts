/** Whole-number percentage that only reads 100 when everything is done. */
export function completionPercent(done: number, total: number): number {
  if (total === 0) return 0;
  if (done >= total) return 100;
  return Math.min(99, Math.round((done / total) * 100));
}
