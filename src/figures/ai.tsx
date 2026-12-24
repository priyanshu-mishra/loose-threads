/** Figures for the AI posts. Every number is typed from the source named in the caption. */
import type { ReactNode } from 'react';
const Plate = ({ label, caption, h, children }: { label: string; caption: ReactNode; h: number; children: ReactNode }) => <figure className="plate"><svg viewBox={`0 0 560 ${h}`} role="img" aria-label={label}>{children}</svg><figcaption>{caption}</figcaption></figure>;

// metr.org/assets/benchmark_results_1_1.yaml, read 24 December 2026: minutes at 50%, 95% interval
const H: [string, string, number, number, number][] = [['Claude Opus 4.5', 'Nov 2025', 293, 162, 624], ['GPT-5.2', 'Dec 2025', 352, 198, 815], ['Claude Opus 4.6', 'Feb 2026', 719, 317, 3634], ['Gemini 3.1 Pro', 'Feb 2026', 384, 234, 695], ['GPT-5.4', 'Mar 2026', 342, 187, 769], ['Claude Mythos Preview', 'Apr 2026', 1045, 509, 3304]];
const hours = (m: number) => (m / 60 >= 10 ? Math.round(m / 60).toString() : (m / 60).toFixed(1));
export function Horizons() {
  const x = (m: number) => 178 + (Math.log(m / 120) / Math.log(4800 / 120)) * 372;
  return (
    <Plate h={H.length * 36 + 52} label={`Time horizon at 50% success, in hours, with 95% ranges. ${H.map(([n, , v, a, b]) => `${n}: ${hours(v)}, from ${hours(a)} to ${hours(b)}`).join('. ')}.`}
      caption="Length of task, in hours of human work, that each model completes half the time. Dot: METR’s estimate. Bar: 95% range. The scale is logarithmic. METR says measurements beyond 16 hours, right of the dashed line, are unreliable. Source: METR’s published data, read on 24 December 2026.">
      {[2, 4, 8, 16, 32, 64].map((h) => <g key={h}><path d={`M${x(h * 60)} 8V${H.length * 36 + 12}`} stroke={h === 16 ? 'var(--acc2)' : 'var(--line)'} strokeDasharray={h === 16 ? '5 4' : undefined} /><text x={x(h * 60)} y={H.length * 36 + 30} textAnchor="middle">{h} h</text></g>)}
      {H.map(([n, d, v, a, b], i) => <g key={n}><text x={0} y={26 + i * 36}>{n}</text><text x={0} y={40 + i * 36} style={{ fill: 'var(--dim)', fontSize: 11.5 }}>{d}</text><path d={`M${x(a)} ${28 + i * 36}H${x(b)}`} stroke="var(--dye, var(--fg))" strokeWidth={8} opacity={0.32} /><circle cx={x(v)} cy={28 + i * 36} r={6.5} fill="var(--dye, var(--fg))" stroke="var(--bg)" strokeWidth={2} /></g>)}
    </Plate>
  );
}
export function HalfTheTime() {
  return (
    <Plate h={118} label="Best public models in early 2026: about 12 hours of work at 50% success, about 1.5 hours at 80% success." caption="The same models, two standards. Length of task completed 50% and 80% of the time by the best public models. METR gives ranges of 5 to 61 hours for the first and 50 minutes to 2 hours 40 for the second. Source: METR, May 2026.">
      {([['Right half the time', 12, '12 hours'], ['Right four times in five', 1.5, '1½ hours']] as const).map(([n, v, t], i) => <g key={n}><text x={0} y={16 + i * 56}>{n}</text><rect x={0} y={24 + i * 56} width={v * 39} height={18} fill="var(--dye, var(--fg))" /><text x={v * 39 + 9} y={38 + i * 56} style={{ fontWeight: 600 }}>{t}</text></g>)}
    </Plate>
  );
}
export function FaithfulRates() {
  return (
    <Plate h={118} label="Share of cases in which a model that used a hint said so: Claude 3.7 Sonnet 25%, DeepSeek R1 39%." caption="How often a model that used a planted hint admitted it in its written reasoning. The pale part is the silence. Source: Chen and others, 2025.">
      {([['Claude 3.7 Sonnet', 25], ['DeepSeek R1', 39]] as const).map(([n, v], i) => <g key={n}><text x={0} y={16 + i * 56}>{n}</text><rect x={0} y={24 + i * 56} width={500} height={18} fill="var(--dye, var(--fg))" opacity={0.18} /><rect x={0} y={24 + i * 56} width={v * 5} height={18} fill="var(--dye, var(--fg))" /><text x={v * 5 + 9} y={38 + i * 56} style={{ fontWeight: 600 }}>{v}% said so</text></g>)}
    </Plate>
  );
}
