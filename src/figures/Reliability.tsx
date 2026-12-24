import { useState } from 'react';
/** p to the power n: the chance that a job of n steps goes through when every step has to work. */
export function Reliability() {
  const [p, setP] = useState(98), [n, setN] = useState(30), all = (p / 100) ** n, x = (k: number) => 34 + (k / 100) * 516, y = (v: number) => 190 - v * 172;
  const line = Array.from({ length: 101 }, (_, k) => `${k ? 'L' : 'M'}${x(k).toFixed(1)} ${y((p / 100) ** k).toFixed(1)}`).join(''), out = `${p}% per step, ${n} steps: the whole job works ${all < 0.01 ? 'less than 1' : Math.round(all * 100)}% of the time.`;
  return (
    <figure className="plate">
      <svg viewBox="0 0 560 232" role="img" aria-label={out}>
        {[0, 0.5, 1].map((v) => <g key={v}><path d={`M34 ${y(v)}H550`} stroke="var(--line)" /><text x={28} y={y(v) + 4} textAnchor="end">{v * 100}</text></g>)}
        <path d={line} fill="none" stroke="var(--dye, var(--fg))" strokeWidth={3} /><path d={`M${x(n)} 190V${y(all)}`} stroke="var(--fg)" strokeDasharray="3 4" /><circle cx={x(n)} cy={y(all)} r={7} fill="var(--fg)" stroke="var(--bg)" strokeWidth={2} />
        {[1, 25, 50, 75, 100].map((k) => <text key={k} x={x(k)} y={209} textAnchor="middle">{k}</text>)}<text x={292} y={228} textAnchor="middle">steps in the job (height: % of jobs that work)</text>
      </svg>
      <label style={{ display: 'block', marginTop: 10 }}>Each step works <b>{p}%</b> of the time<input type="range" min={80} max={100} step={0.5} value={p} onChange={(e) => setP(+e.target.value)} style={{ display: 'block', width: '100%', height: 44, margin: 0, accentColor: 'var(--dye)' }} /></label>
      <label style={{ display: 'block' }}>The job has <b>{n} steps</b><input type="range" min={1} max={100} value={n} onChange={(e) => setN(+e.target.value)} style={{ display: 'block', width: '100%', height: 44, margin: 0, accentColor: 'var(--dye)' }} /></label>
      <p aria-live="polite" style={{ margin: '4px 0 0' }}><b>{out}</b></p>
      <figcaption>Arithmetic, not data: every step must work, no step depends on another, and nothing is retried.</figcaption>
    </figure>
  );
}
