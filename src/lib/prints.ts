import { existsSync } from 'node:fs';
import { artOf, picture } from './art.ts';
import { url } from './posts.ts';
/** The picture of a post for a list: a print of the live yarn if there is one (public/prints), otherwise the drawing. */
export const print = (slug: string, w = 15) => existsSync(`public/prints/${slug}.webp`) ? `<img src="${url(`prints/${slug}.webp`)}" alt="" width="1200" height="960" loading="lazy" decoding="async">` : picture(artOf(slug), w);
