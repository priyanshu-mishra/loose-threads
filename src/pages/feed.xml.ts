import { abs, allPosts, xml } from '../lib/posts.ts';
import { feedHtml } from '../lib/feed.ts';
export const GET = async () => {
  const items = (await allPosts()).map((p) => { const u = abs(`${p.id}/`), s = p.data.sources, html = feedHtml(p.body ?? '', s.map((v) => v.id), u) + (s.length ? `<h2>Sources</h2><ol>${s.map((v) => `<li>${xml(`${v.author} (${v.year}). ${v.title}.`)} <a href="${xml(v.url)}">${xml(v.url)}</a></li>`).join('')}</ol>` : '');
    return `<item><title>${xml(p.data.title)}</title><link>${u}</link><guid isPermaLink="true">${u}</guid><pubDate>${p.data.date.toUTCString()}</pubDate><description>${xml(p.data.summary)}</description><content:encoded><![CDATA[${html.replaceAll(']]>', ']]&gt;')}]]></content:encoded></item>`; });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Loose threads</title><link>${abs()}</link><description>Notes by Priyanshu Mishra on AI safety, AI agents, risk, music and building things.</description><language>en-gb</language><atom:link href="${abs('feed.xml')}" rel="self" type="application/rss+xml"/>${items.join('\n')}</channel></rss>`, { headers: { 'Content-Type': 'application/xml' } });
};
