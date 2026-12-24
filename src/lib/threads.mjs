/**
 * Two small additions to Markdown, so that a post stays readable as plain text:
 *   [@id]        cites the source with that id
 *   ^[a note]    puts a note in the margin; it may hold links and citations
 * Headings also get an id, so they can be linked to.
 */
export const slugify = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const el = (hName, hProperties, children) => ({ type: 'emphasis', data: { hName, hProperties }, children });
const text = (value) => ({ type: 'text', value });
const plain = (n) => n.value ?? (n.children ?? []).map(plain).join('');

export function threads() {
  return (tree, file) => {
    const ids = (file.data.astro?.frontmatter?.sources ?? []).map((s) => s.id), seen = {};
    const cite = (id) => {
      const n = ids.indexOf(id) + 1;
      if (!n) throw new Error(`[@${id}] has no entry in sources (${file.path ?? ''})`);
      const k = (seen[id] = (seen[id] ?? 0) + 1);
      return el('sup', { className: ['cite'] }, [{ type: 'link', url: `#src-${id}`, data: { hProperties: { id: `cite-${id}-${k}`, ariaLabel: `Source ${n}` } }, children: [text(String(n))] }]);
    };
    /** Rebuilds a list of inline nodes; `[`depth decides where a note ends. */
    const weave = (nodes) => {
      const root = [], open = []; let out = root, depth = 0;
      for (const node of nodes) {
        if (node.type !== 'text') { if (node.children) node.children = weave(node.children); out.push(node); continue; }
        let run = '';
        const flush = () => { if (run) out.push(text(run)); run = ''; };
        for (const part of node.value.split(/(\[@[a-z0-9-]+\]|\^\[|\[|\])/)) {
          const c = /^\[@(.+)\]$/.exec(part);
          if (c) { flush(); out.push(cite(c[1])); }
          else if (part === '^[') { flush(); const note = el('span', { className: ['note'], role: 'note' }, []); out.push(note); open.push([out, depth]); out = note.children; depth = 0; }
          else if (part === ']' && open.length && depth === 0) { flush(); [out, depth] = open.pop(); }
          else { depth += part === '[' ? 1 : part === ']' ? -1 : 0; run += part; }
        }
        flush();
      }
      if (open.length) throw new Error(`A margin note ^[ is never closed (${file.path ?? ''})`);
      return root;
    };
    const walk = (node) => {
      if (!node.children) return;
      if (['paragraph', 'heading', 'tableCell'].includes(node.type)) {
        if (node.type === 'heading') (node.data ??= {}).hProperties = { id: slugify(plain(node)) };
        node.children = weave(node.children);
      } else node.children.forEach(walk);
    };
    walk(tree);
  };
}
