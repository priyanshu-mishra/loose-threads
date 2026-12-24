/** The sums behind more.tsx. */
export const cents = (ratio: number) => 1200 * Math.log2(ratio);
export const FIFTH = cents(3 / 2);
/** Beats a second between middle C's fifth overtone and the fourth of a note c cents above it. */
export const beats = (c: number, f = 261.63) => Math.abs(4 * f * 2 ** (c / 1200) - 5 * f);
/** The chance that k independent decisions all go the same way. */
export const afterAll = (p: number, k: number) => p ** k;
/** The chance that at least one of n independent attempts works. */
export const oneOf = (p: number, n: number) => 1 - (1 - p) ** n;
