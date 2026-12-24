/** The cloth beside a post grows as you read: one stitch a word. Press a stitch to go to its word. */
import { weave } from '../lib/cloth.ts';
import { dyeOf } from './swatches.ts';

export function reading(canvas: HTMLCanvasElement, note: HTMLElement) {
  const cloth = canvas.dataset.cloth!, D = dyeOf(canvas), flow = document.querySelector<HTMLElement>('.flow')!, x = canvas.getContext('2d')!;
  let cols = 24, s = 6, blocks: { top: number; h: number; from: number; n: number }[] = [], last = -1, slim = false;
  const count = (e: Element) => { const c = e.cloneNode(true) as Element; c.querySelectorAll('.cite').forEach((v) => v.remove()); return (c.textContent ?? '').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length; };
  const measure = () => {
    slim = matchMedia('(max-width: 1080px)').matches; const dpr = Math.min(2, devicePixelRatio), w = slim ? innerWidth : 168;
    if (slim) { canvas.width = w * dpr; canvas.height = 7 * dpr; canvas.style.cssText = `width:${w}px;height:7px`; }
    else { const max = innerHeight * 0.74; s = 7; do { cols = Math.floor(w / s); s -= 0.25; } while (Math.ceil(cloth.length / cols) * s > max && s > 2); const h = Math.ceil(cloth.length / cols) * s; canvas.width = cols * s * dpr; canvas.height = h * dpr; canvas.style.cssText = `width:${cols * s}px;height:${h}px`; }
    x.setTransform(dpr, 0, 0, dpr, 0, 0); let from = 0;
    blocks = [...flow.querySelectorAll<HTMLElement>(':scope > :is(p, h2, h3, ul, ol, blockquote, table)')].map((e) => { const r = e.getBoundingClientRect(), n = count(e), b = { top: r.top + scrollY, h: r.height, from, n }; from += n; return b; });
    const k = cloth.length / Math.max(1, from); blocks.forEach((b) => { b.from *= k; b.n *= k; }); last = -1; draw();
  };
  const draw = () => {
    const y = scrollY + innerHeight * 0.62; let at = 0; for (const b of blocks) { if (y < b.top) break; at = b.from + b.n * Math.min(1, (y - b.top) / b.h); }
    if (scrollY + innerHeight > document.documentElement.scrollHeight - 4) at = cloth.length;
    const to = Math.round(at); if (to === last) return; last = to;
    if (slim) { const W = innerWidth, k = W / cloth.length; x.fillStyle = getComputedStyle(document.body).backgroundColor; x.fillRect(0, 0, W, 7); x.fillStyle = D.dye; x.fillRect(0, 0, to * k, 5); x.fillStyle = D.stitch; for (let i = 0; i < to; i++) if (cloth[i] >= 'A' && cloth[i] <= 'L') x.fillRect(i * k, 0, 2, 7); }
    else { x.fillStyle = D.warp; x.fillRect(0, 0, 999, 9999); weave(cloth, cols, s, D, (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); }, 0, to); }
    note.textContent = to >= cloth.length ? `Woven: ${cloth.length.toLocaleString('en-GB')} words.` : `${to.toLocaleString('en-GB')} of ${cloth.length.toLocaleString('en-GB')} words. One stitch each; bright ones cite a source.`;
  };
  let raf = 0; const soon = () => { raf ||= requestAnimationFrame(() => { raf = 0; draw(); }); };
  addEventListener('scroll', soon, { passive: true }); new ResizeObserver(measure).observe(flow); addEventListener('resize', measure); measure();
  canvas.addEventListener('click', (e) => { const r = canvas.getBoundingClientRect(), i = slim ? ((e.clientX - r.left) / r.width) * cloth.length : Math.floor((e.clientY - r.top) / s) * cols + (e.clientX - r.left) / s, b = [...blocks].reverse().find((v) => v.from <= i) ?? blocks[0]; if (b) scrollTo({ top: b.top + b.h * ((i - b.from) / Math.max(1, b.n)) - innerHeight * 0.4 }); });
}
