import { xml } from './posts.ts';
/** A post's Markdown as simple HTML for feed readers. shortcut: covers the Markdown posts use; tables and code come through as paragraphs. */
export function feedHtml(body: string, ids: string[], page: string) {
  return body.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/<Figure[\s\S]*?<\/Figure>/g, '\n\n@@FIG\n\n').replace(/^<[A-Z]\w*[^>]*\/>$/gm, '\n\n@@FIG\n\n').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).map((b) => {
    if (b === '@@FIG') return `<p><em>A figure is on <a href="${xml(page)}">the page</a>.</em></p>`;
    const h = xml(b).replace(/\[@([a-z0-9-]+)\]/g, (_, id: string) => `<sup>${ids.indexOf(id) + 1}</sup>`).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t: string, u: string) => `<a href="${new URL(u, page).href}">${t}</a>`).replace(/\^\[([^\]]*)\]/g, ' ($1)').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*\n]+)\*/g, '<em>$1</em>').replace(/`([^`]+)`/g, '<code>$1</code>');
    const m = /^(#{2,3}) (.+)$/.exec(h); return m ? `<h${m[1].length}>${m[2]}</h${m[1].length}>` : `<p>${h}</p>`;
  }).join('\n');
}
