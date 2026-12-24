/** Share pictures, 1200 by 630: the post's own drawing. `thread` is the one for every other page. */
import { existsSync } from 'node:fs';
import sharp from 'sharp';
import { allPosts } from '../../lib/posts.ts';
import { artOf, yarn } from '../../lib/art.ts';
export const getStaticPaths = async () => ['thread', ...(await allPosts()).map((p) => p.id)].map((slug) => ({ params: { slug } }));
export async function GET({ params }: { params: { slug: string } }) {
  const shot = `public/prints/${params.slug}-share.webp`; if (existsSync(shot)) return new Response(new Uint8Array(await sharp(shot).png({ palette: true, quality: 90 }).toBuffer()), { headers: { 'Content-Type': 'image/png' } });
  const a = artOf(params.slug), svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="-262 0 1524 800"><rect x="-300" width="1700" height="800" fill="${a.ground}"/>${yarn(a.d, a.thread, 16)}</svg>`;
  return new Response(new Uint8Array(await sharp(Buffer.from(svg)).png({ palette: true }).toBuffer()), { headers: { 'Content-Type': 'image/png' } });
}
