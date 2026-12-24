import { getCollection, type CollectionEntry } from 'astro:content';
import { artOf } from './art.ts';
import { TOPICS, type Topic } from './topics.ts';

export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export const SITE = 'https://priyanshu-mishra.github.io';
export const PORTFOLIO = 'https://github.com/priyanshu-mishra/Portfolio';
export const url = (p = '') => `${BASE}/${p}`;
export const abs = (p = '') => `${SITE}${url(p)}`;

/** Words a reader reads: no figures, link addresses, citations or comments. */
const count = (body: string) => body.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/<Figure[\s\S]*?<\/Figure>/g, ' ').replace(/^<[^>]+\/>$/gm, ' ').replace(/\]\([^)\s]+\)/g, ']').replace(/\[@[^\]]*\]/g, ' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
export function facts(p: CollectionEntry<'posts'>) {
  const words = count(p.body ?? '');
  return { slug: p.id, ...p.data, art: artOf(p.id), words, minutes: Math.max(1, Math.round(words / 230)), topic: p.data.topics[0] as Topic };
}
export type Post = ReturnType<typeof facts>;

/** Newest first. Drafts and future dates show while writing (npm run dev), never on the published site. */
export async function allPosts() {
  const now = Date.now();
  const list = await getCollection('posts', (p) => import.meta.env.DEV || (!p.data.draft && p.data.date.getTime() <= now));
  return list.sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id));
}
export const day = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const iso = (d: Date) => d.toISOString().slice(0, 10);
export const length = (p: Post) => `${p.minutes} minute read${p.sources.length ? `, ${p.sources.length} sources` : ''}`;
export const label = (t: Topic) => TOPICS[t].label;
export const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
