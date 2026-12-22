/** A chance in words that never claims to be certain. */
export const percent = (v: number) => (v > 0.99 ? 'over 99%' : v < 0.01 ? 'under 1%' : `${Math.round(v * 100)}%`)
