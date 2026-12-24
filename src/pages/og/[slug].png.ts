/** Share pictures: the post's own cloth, 1200 by 630. `cloth` is all of them together. */
import sharp from 'sharp';
import { allPosts, facts, type Post } from '../../lib/posts.ts';
import { weave } from '../../lib/cloth.ts';
import { TOPICS } from '../../lib/topics.ts';
const piece = (p: Post, X: number, Y: number, W: number, H: number) => { let s = Math.sqrt((W * H) / p.words); while (Math.ceil(p.words / Math.floor(W / s)) * s > H) s *= 0.99; const cols = Math.floor(W / s); s = W / cols; let r = `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#F4F2FB"/>`; weave(p.cloth, cols, s, { ...TOPICS[p.topic], warp: '#F4F2FB' }, (c, x, y, w, h) => { if (y < H) r += `<rect x="${(X + x).toFixed(1)}" y="${(Y + y).toFixed(1)}" width="${w.toFixed(1)}" height="${Math.min(h, H - y).toFixed(1)}" fill="${c}"/>`; }, 0, p.words, Math.ceil(H / s)); return r; };
export async function getStaticPaths() { const all = (await allPosts()).map(facts); return [{ params: { slug: 'cloth' }, props: { list: all.slice(0, 8) } }, ...all.map((p) => ({ params: { slug: p.slug }, props: { list: [p] } }))]; }
export async function GET({ props }: { props: { list: Post[] } }) {
  const one = props.list.length === 1, svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">${props.list.map((p, i) => (one ? piece(p, 0, 0, 1200, 630) : piece(p, (i % 4) * 300, Math.floor(i / 4) * 315, 300, 315))).join('')}</svg>`;
  return new Response(new Uint8Array(await sharp(Buffer.from(svg)).png({ palette: true }).toBuffer()), { headers: { 'Content-Type': 'image/png' } });
}
