import { weave, type Dye } from '../lib/cloth.ts';

/** Largest square stitch that fits every word of a piece into w by h. */
export function fit(n: number, w: number, h: number) { let s = Math.sqrt((w * h) / n); while (Math.ceil(n / Math.floor(w / s)) * s > h) s *= 0.985; return { s: w / Math.floor(w / s), cols: Math.floor(w / s) }; }
export const dyeOf = (el: HTMLElement): Dye => ({ dye: el.dataset.dye!, stitch: el.dataset.stitch!, warp: '#F4F2FB' });
/** Draws a whole piece onto a canvas at the given pixel size, and leaves bare warp below it. */
export function swatch(x: CanvasRenderingContext2D, cloth: string, D: Dye, ox: number, oy: number, w: number, h: number, mends = 0) {
  const { s, cols } = fit(cloth.length, w, h);
  x.save(); x.beginPath(); x.rect(ox, oy, w, h); x.clip(); x.fillStyle = D.warp; x.fillRect(ox, oy, w, h);
  weave(cloth, cols, s, D, (c, a, b, p, q) => { x.fillStyle = c; x.fillRect(ox + a, oy + b, p, q); }, 0, cloth.length, Math.ceil(h / s));
  x.fillStyle = D.stitch; for (let m = 0; m < mends; m++) for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) x.fillRect(ox + w - (m + 1) * s * 8 + i * s, oy + h - s * 8 + j * s, s, s); // a darn for every correction
  x.restore();
}
export const paintAll = () => document.querySelectorAll<HTMLCanvasElement>('canvas[data-cloth]').forEach((c) => {
  const w = Math.round((c.clientWidth || 240) * Math.min(2, devicePixelRatio)); c.width = w; c.height = Math.round((w * 2) / 3); swatch(c.getContext('2d')!, c.dataset.cloth!, dyeOf(c), 0, 0, c.width, c.height, Number(c.dataset.mends ?? 0));
});
