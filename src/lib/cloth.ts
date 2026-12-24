/**
 * A post as cloth. One stitch for every word, in order, one letter each: a to l is the length of the word (l is 12 or
 * more), a capital means a source is cited there, a digit is a word of a heading. Nothing is random.
 */
export function clothOf(body: string): string {
  const text = body.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/<Figure[\s\S]*?<\/Figure>/g, ' ').replace(/^<[^>]+\/>$/gm, ' ').replace(/\]\([^)\s]+\)/g, ']');
  let out = '';
  for (const line of text.split('\n')) {
    const head = /^#{2,3} /.test(line);
    for (const w of line.replace(/^[#>*-]+ /, '').replace(/(\[@[a-z0-9-]+\])/g, '$1 ').split(/\s+/)) {
      const cited = /\[@/.test(w), n = Math.min(12, w.replace(/\[@[^\]]*\]/g, '').replace(/[^\p{L}\p{N}]/gu, '').length);
      if (!n) { if (cited) out = out.replace(/[a-l]$/, (c) => c.toUpperCase()); continue; }
      const c = head ? String(Math.min(9, n)) : String.fromCharCode(96 + n);
      out += cited && !head ? c.toUpperCase() : c;
    }
  }
  return out;
}

export interface Dye { dye: string; stitch: string; warp: string }
const mix = (a: string, b: string, k: number) => { const p = (s: string, i: number) => parseInt(s.slice(i, i + 2), 16); return `rgb(${[1, 3, 5].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * k)).join()})`; };

/** Every thread of a piece as a rectangle. Used by the browser (canvas) and by the build (share pictures). */
export function weave(cloth: string, cols: number, s: number, D: Dye, rect: (color: string, x: number, y: number, w: number, h: number) => void, from = 0, to = cloth.length, rows = Math.ceil(cloth.length / cols)) {
  const shade = Array.from({ length: 13 }, (_, n) => mix(D.dye, n < 6 ? D.warp : '#0B0D22', n < 6 ? (6 - n) * 0.09 : (n - 6) * 0.075)), g = Math.max(1, s * 0.16);
  const line = mix(D.warp, '#0B0D22', 0.2), knot = mix(D.stitch, '#0B0D22', 0.1);
  for (let i = from; i < cols * rows; i++) {
    const x = (i % cols) * s, y = Math.floor(i / cols) * s, c = cloth[i];
    if (!c || i >= to) { rect(line, x + s * 0.34, y, s * 0.32, s); continue; } // bare warp, not woven yet
    if (c < ':') { rect(mix(D.dye, '#0B0D22', 0.62), x, y + g / 2, s, s - g); continue; }
    const cited = c < 'a', n = c.toLowerCase().charCodeAt(0) - 96;
    if (cited) { rect(line, x + s * 0.34, y, s * 0.32, s); rect(knot, x - s * 0.22, y + g / 2, s * 1.44, s - g); continue; }
    if (n % 2) { rect(line, x + s * 0.34, y, s * 0.32, s); rect(shade[n], x, y + g / 2, s, s - g); } // the dyed thread passes over
    else { rect(shade[n], x, y + g, s, s - g * 2); rect(mix(D.warp, D.dye, 0.1), x + g / 2, y, s - g, s); } // it passes under the warp
  }
}
