import { abs, allPosts, facts, iso } from '../lib/posts.ts';
/** The list my portfolio reads. Changing a field here changes it there too. */
export const GET = async () => new Response(JSON.stringify((await allPosts()).map(facts).map((p) => ({ slug: p.slug, url: abs(`${p.slug}/`), title: p.title, summary: p.summary, date: iso(p.date), mended: p.mends.length ? iso(p.mends.at(-1)!.date) : null, topics: p.topics, minutes: p.minutes, words: p.words, sources: p.sources.length, picture: abs(`prints/${p.slug}.webp`) }))), { headers: { 'Content-Type': 'application/json' } });
