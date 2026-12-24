/** The thread beside the text: a needle sews it down the page as you read, with a loop at every heading. */
export function seam(svg: SVGSVGElement, flow: HTMLElement) {
  const NS = 'http://www.w3.org/2000/svg', heads = [...flow.querySelectorAll<HTMLElement>(':scope > h2')], links = [...document.querySelectorAll<HTMLAnchorElement>('.side a')];
  const el = (tag: string, a: Record<string, string>, to: Element = svg) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); to.append(e); return e; };
  const X = 22, clip = el('rect', { x: '-20', y: '-20', width: '90', height: '0' }, el('clipPath', { id: 'sewn' }, el('defs', {})));
  const guide = el('path', { class: 'guide' }), g = el('g', { 'clip-path': 'url(#sewn)' }), cord = ['shade', 'edge', 'body', 'twist'].map((c) => el('path', { class: c }, g)), needle = el('path', { class: 'needle', d: 'M0 -4C4.5 -4 5 4 4 14L0.6 62L0 66L-0.6 62L-4 14C-5 4 -4.5 -4 0 -4ZM0 1C-1.8 1 -1.8 13 0 13S1.8 1 0 1Z' });
  let H = 0, marks: number[] = [], line = guide as SVGPathElement, table: [number, number][] = [];
  const measure = () => {
    const t = flow.getBoundingClientRect().top; H = flow.offsetHeight; marks = heads.map((h) => h.getBoundingClientRect().top - t + h.offsetHeight / 2); svg.setAttribute('height', String(H)); let d = `M${X} -40`, y = 0, k = 0;
    const down = (to: number) => { while (to - y > 1) { const s = Math.min(150, to - y), w = (k++ % 2 ? 5 : -5) * Math.min(1, s / 100); d += `C${X + w} ${y + s * 0.33} ${X + w} ${y + s * 0.67} ${X} ${y + s}`; y += s; } };
    for (const m of marks) { down(m - 20); d += `C${X + 2} ${m + 6} ${X + 26} ${m + 22} ${X + 27} ${m + 2}S${X + 2} ${m - 20} ${X - 5} ${m - 2}S${X} ${m + 22} ${X} ${m + 34}`; y = m + 34; } down(H);
    for (const p of [guide, ...cord]) p.setAttribute('d', d);
    const L = line.getTotalLength(), n = Math.ceil(L / 8); table = Array.from({ length: n + 1 }, (_, i) => { const p = line.getPointAtLength((i / n) * L); return [p.x, p.y]; }); draw();
  };
  const draw = () => {
    const t = flow.getBoundingClientRect().top, y = Math.max(0, Math.min(H, innerHeight * 0.52 - t)); clip.setAttribute('height', String(y + 20)); const p = table.findLast((q) => q[1] <= y) ?? [X, 0]; needle.setAttribute('transform', `translate(${p[0]} ${y})`); needle.style.opacity = y >= H ? '0' : '1';
    const at = marks.findLastIndex((m) => m < y + 60); links.forEach((a, i) => a.toggleAttribute('data-on', i === at)); flow.style.setProperty('--read', String(H ? y / H : 0));
  };
  let raf = 0; addEventListener('scroll', () => { raf ||= requestAnimationFrame(() => { raf = 0; draw(); }); }, { passive: true }); new ResizeObserver(measure).observe(flow); measure();
}
