/** Figures for the posts on tuning, data centres, prompt injection and shopping agents. Numbers are typed from the sources in the captions; the rest is arithmetic (src/figures/check.mjs). */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { afterAll, beats, FIFTH, oneOf } from './more.ts';

const slide = { display: 'block', width: '100%', height: 44, margin: 0, accentColor: 'var(--dye)' } as const;
const Btn = ({ on, act, children }: { on?: boolean; act: () => void; children: ReactNode }) => <button type="button" className="pick" aria-pressed={on} onClick={act}>{children}</button>;

/** A soft plucked tone with eight overtones. One audio context for the page, made on the first press. */
let ctx: AudioContext | null = null;
function ring(freqs: number[], secs = 2.6, when = 0) {
  ctx ??= new AudioContext(); void ctx.resume(); const t = ctx.currentTime + 0.03 + when, out = ctx.createGain(); out.gain.value = 0.16 / freqs.length; out.connect(ctx.destination); const all: OscillatorNode[] = [];
  for (const f of freqs) for (let k = 1; k <= 8; k++) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1 / k ** 1.05, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0006, t + secs); o.connect(g).connect(out); o.start(t); o.stop(t + secs + 0.05); all.push(o); }
  return () => all.forEach((o) => { try { o.stop(); } catch { /* already over */ } });
}

const NAMES = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'C♯', 'G♯', 'D♯', 'A♯', 'F', 'C'];
export function FifthsSpiral() {
  const [n, setN] = useState(12), [size, setSize] = useState(1), stop = useRef(() => {}), at = (k: number, big: number) => { const a = (((k * 7) % 12) / 12 + (k * (FIFTH - 700) * big) / 1200) * Math.PI * 2 - Math.PI / 2, r = 40 + k * 9.6; return [(280 + Math.cos(a) * r).toFixed(1), (176 + Math.sin(a) * r).toFixed(1)]; };
  const line = Array.from({ length: n * 24 + 1 }, (_, i) => { const k = i / 24, a = (((k * 7) / 12) + (k * (FIFTH - 700) * size) / 1200) * Math.PI * 2 - Math.PI / 2, r = 40 + k * 9.6; return `${i ? 'L' : 'M'}${(280 + Math.cos(a) * r).toFixed(1)} ${(176 + Math.sin(a) * r).toFixed(1)}`; }).join('');
  const gap = n * (FIFTH - 700), play = () => { stop.current(); const stops = Array.from({ length: n + 1 }, (_, k) => { let f = 261.63 * 1.5 ** k; while (f >= 523) f /= 2; return ring([f], 0.9, k * 0.3); }); const end = ring([261.63], 2.2, (n + 1) * 0.3 + 0.1), last = ring([261.63 * 2 ** (((n * FIFTH) % 1200) / 1200)], 2.2, (n + 1) * 0.3 + 0.1); stop.current = () => { stops.forEach((s) => s()); end(); last(); }; };
  return (
    <figure className="plate">
      <svg viewBox="0 -28 560 408" role="img" aria-label={`After ${n} pure fifths you are ${gap.toFixed(2)} cents away from the piano’s note.`}>
        {NAMES.slice(0, 12).map((m, k) => { const a = (((k * 7) % 12) / 12) * Math.PI * 2 - Math.PI / 2, p = (r: number, dy = 0) => [(280 + Math.cos(a) * r).toFixed(1), (176 + dy + Math.sin(a) * r).toFixed(1)]; return <g key={m}><path d={`M${p(24).join(' ')}L${p(172).join(' ')}`} stroke="var(--line)" /><text x={p(192)[0]} y={p(192, 6)[1]} textAnchor="middle" style={{ fontSize: 16, fontWeight: 600 }}>{m}</text></g>; })}
        <path d={line} fill="none" stroke="var(--dye)" strokeWidth={2} opacity={0.35} />
        {Array.from({ length: n + 1 }, (_, k) => { const [x, y] = at(k, size); return <circle key={k} cx={x} cy={y} r={k === 0 || k === n ? 7 : 4.5} fill={k === n ? 'var(--acc2)' : 'var(--dye)'} />; })}
        <text x={552} y={24} textAnchor="end" style={{ fontSize: 15, fontWeight: 600 }}>{gap.toFixed(2)} cents out</text>
      </svg>
      <label style={{ display: 'block' }}><b>{n}</b> fifths up from C, to {NAMES[n]}<input type="range" min={1} max={12} value={n} onChange={(e) => setN(+e.target.value)} style={slide} /></label>
      <p className="picks"><Btn act={play}>Play the climb</Btn><Btn on={size === 5} act={() => setSize(size === 1 ? 5 : 1)}>Draw the error 5 times larger</Btn></p>
      <figcaption>Each step is a pure fifth, folded back into one octave when it plays. The spokes are the piano’s notes. The climb ends with the C you started from and the C you arrived at, sounding together. Sound is made in your browser.</figcaption>
    </figure>
  );
}
export function Beats() {
  const [c, setC] = useState(400), stop = useRef(() => {}), path = useRef<SVGPathElement>(null), b = beats(c), r = useRef(b);
  useEffect(() => { r.current = b; }, [b]);
  useEffect(() => { const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let raf = 0, ph = 0, last = 0; const go = (t: number) => { const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t; ph += dt * r.current; let d = ''; for (let i = 0; i <= 280; i++) { const e = Math.abs(Math.cos(Math.PI * (ph - (i / 280) * r.current * 0.9))); d += `${i ? 'L' : 'M'}${i * 2} ${(60 + Math.sin(i * 0.9) * 46 * (0.12 + 0.88 * e)).toFixed(1)}`; } path.current?.setAttribute('d', d); if (!still) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); return () => cancelAnimationFrame(raf); }, [c]);
  const play = (v: number) => { stop.current(); stop.current = ring([261.63, 261.63 * 2 ** (v / 1200)], 3.4); }, set = (v: number) => { setC(v); play(v); };
  return (
    <figure className="plate">
      <svg viewBox="0 0 560 120" role="img" aria-label={`At ${c} cents the third beats ${b.toFixed(1)} times a second.`}><path ref={path} fill="none" stroke="var(--dye)" strokeWidth={1.6} /></svg>
      <label style={{ display: 'block' }}>C and the E above it, <b>{c} cents</b> apart: <b>{b < 0.15 ? 'almost still' : `${b.toFixed(1)} beats a second`}</b><input type="range" min={376} max={412} value={c} onChange={(e) => setC(+e.target.value)} onPointerUp={() => play(c)} onKeyUp={() => play(c)} style={slide} /></label>
      <p className="picks"><Btn on={c === 386} act={() => set(386)}>Pure, 386</Btn><Btn on={c === 392} act={() => set(392)}>The singers, 392</Btn><Btn on={c === 400} act={() => set(400)}>A piano, 400</Btn></p>
      <figcaption>The throb is the fifth overtone of C against the fourth of E. It is calculated for middle C at 261.63 Hz.</figcaption>
    </figure>
  );
}

const LIVES: [string, string, number, number, boolean][] = [
  ['Meta’s first promise on Hyperion', '4 years', 2029, 2033, true], ['What the bonds need', '20 years, five terms of 4', 2029, 2049, false], ['Meta’s guarantee', 'first 16 years', 2029, 2045, false], ['A server in Meta’s accounts', '5.5 years', 2029, 2034.5, false], ['A CoreWeave customer contract', 'about 5 years', 2029, 2034, false],
];
export function Lives() {
  const x = (y: number) => Math.round(8 + (y - 2029) * 26.6);
  return (
    <figure className="plate">
      <svg viewBox="0 0 560 300" role="img" aria-label={LIVES.map(([n, t]) => `${n}: ${t}`).join('. ')}>
        {[2029, 2033, 2037, 2041, 2045, 2049].map((y) => <g key={y}><path d={`M${x(y)} 0V272`} stroke="var(--line)" strokeDasharray={y > 2029 && y < 2049 ? '3 4' : undefined} /><text x={x(y)} y={292} textAnchor={y === 2029 ? 'start' : 'middle'}>{y}</text></g>)}
        {LIVES.map(([n, t, a, b, hot], i) => <g key={n}><text x={8} y={20 + i * 54} style={{ fontWeight: 600 }}>{n}<tspan style={{ fontWeight: 400, fill: 'var(--dim)' }}>{`  ${t}`}</tspan></text><rect x={x(a)} y={28 + i * 54} width={x(b) - x(a)} height={14} fill={hot ? 'var(--acc2)' : 'var(--dye)'} opacity={hot || i === 1 ? 1 : 0.45} /></g>)}
      </svg>
      <figcaption>How long each promise lasts, all drawn from 2029 so that they can be compared. The dashed lines are the dates on which Meta can leave. Sources: Meta’s annual report for 2025, BIS Bulletin 140, Van Nieuwerburgh and CoreWeave’s annual report.</figcaption>
    </figure>
  );
}
export function Renewal() {
  const [p, setP] = useState(90), all = [0, 1, 2, 3, 4].map((k) => afterAll(p / 100, k) * 100), tall = all.map((v) => Math.round(v * 1.3));
  return (
    <figure className="plate">
      <svg viewBox="0 0 560 190" role="img" aria-label={`If each renewal has a ${p}% chance, all four happen ${Math.round(all[4])}% of the time.`}>
        {all.map((v, k) => <g key={k}><rect x={k * 113} y={150 - tall[k]} width={99} height={tall[k]} fill={k === 4 ? 'var(--acc2)' : 'var(--dye)'} opacity={k === 4 ? 1 : [0.35, 0.47, 0.59, 0.71][k]} /><text x={k * 113 + 49} y={142 - tall[k]} textAnchor="middle" style={{ fontSize: 16, fontWeight: 600 }}>{Math.round(v)}%</text><text x={k * 113 + 49} y={170} textAnchor="middle">{2029 + k * 4} to {2033 + k * 4}</text></g>)}
      </svg>
      <label style={{ display: 'block' }}>Each time, the chance of a renewal is <b>{p}%</b><input type="range" min={50} max={100} value={p} onChange={(e) => setP(+e.target.value)} style={slide} /></label>
      <figcaption>The chance that the tenant is still there in each four-year term. Arithmetic, not data: the same chance each time, and each decision independent of the last.</figcaption>
    </figure>
  );
}

/** The thousand dots in a mixed-up but fixed order, so that the red ones do not line up. */
const ORDER = Array.from({ length: 1000 }, (_, i) => i); for (let i = 999, r = 7; i > 0; i--) { r = (r * 48271) % 2147483647; const j = r % (i + 1); [ORDER[i], ORDER[j]] = [ORDER[j], ORDER[i]]; }
export function Attempts() {
  const [p, setP] = useState(0.5), [n, setN] = useState(200), v = oneOf(p / 100, n) * 100, dots = 1000, bad = Math.round((v / 100) * dots);
  return (
    <figure className="plate">
      <svg viewBox="0 0 560 226" role="img" aria-label={`At ${p}% per attempt, ${n} attempts succeed at least once ${v.toFixed(0)}% of the time.`}>{Array.from({ length: dots }, (_, i) => { const k = ORDER[i]; return <circle key={i} cx={6 + (i % 50) * 11.18} cy={6 + Math.floor(i / 50) * 11.2} r={k < bad ? 4.4 : 2.2} fill={k < bad ? 'var(--acc2)' : 'var(--dye)'} opacity={k < bad ? 1 : 0.4} />; })}</svg>
      <label style={{ display: 'block', marginTop: 12 }}>Each attempt works <b>{p}%</b> of the time<input type="range" min={0.1} max={8.5} step={0.1} value={p} onChange={(e) => setP(+e.target.value)} style={slide} /></label>
      <label style={{ display: 'block' }}>Somebody tries <b>{n} times</b><input type="range" min={1} max={1000} value={n} onChange={(e) => setN(+e.target.value)} style={slide} /></label>
      <p aria-live="polite" style={{ margin: '4px 0 0' }}><b>At least one gets through in {v > 99.5 && v < 100 ? 'more than 99' : Math.round(v)}% of cases.</b></p>
      <figcaption>A thousand assistants, each attacked the same number of times. Red ones gave way at least once. The range runs up to the 8.5% of the weakest model in the competition. Arithmetic, not data: it treats every attempt as independent, and real attackers learn.</figcaption>
    </figure>
  );
}
const POWERS = [['Reads your private data', 'your mail, files or accounts'], ['Reads what strangers write', 'web pages, incoming mail, shared documents'], ['Can send something out', 'a message, a link, a payment']] as const;
const SAFE = ['It has no secrets to give away. It can still be made to send nonsense in your name.', 'Nobody outside can plant an instruction. You are trusting everyone who can write to it.', 'It can be fooled, but the secret stays in the room. Check that a picture or a link does not count as sending.'];
export function Trifecta() {
  const [on, setOn] = useState([true, true, true]), k = on.filter(Boolean).length, off = on.indexOf(false), P = [[280, 88], [214, 200], [346, 200]];
  return (
    <figure className="plate">
      <svg viewBox="0 0 560 300" role="img" aria-label={k === 3 ? 'All three powers together: data can be stolen.' : `${k} of three powers.`}>
        {P.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={84} fill="var(--dye)" opacity={on[i] ? 0.34 : 0.05} stroke="var(--dye)" strokeWidth={2} style={{ transition: 'opacity .25s' }} />)}
        <path d="M280 124C262 144 244 172 247 196C270 208 292 208 313 196C316 172 298 144 280 124Z" fill="var(--acc2)" opacity={k === 3 ? 1 : 0} style={{ transition: 'opacity .25s' }} /><text x={280} y={174} textAnchor="middle" style={{ fill: 'var(--bg)', fontWeight: 700, opacity: k === 3 ? 1 : 0 }}>stolen</text>
        <text x={376} y={60}>{POWERS[0][0]}</text><text x={122} y={210} textAnchor="end">Reads what</text><text x={122} y={226} textAnchor="end">strangers write</text><text x={440} y={210}>Can send</text><text x={440} y={226}>something out</text>
      </svg>
      <div className="checks">{POWERS.map(([t, e], i) => <label key={t}><input type="checkbox" checked={on[i]} onChange={() => setOn(on.map((v, j) => (j === i ? !v : v)))} /><span><b>{t}</b>, {e}</span></label>)}</div>
      <p aria-live="polite" style={{ margin: '10px 0 0', minHeight: '3.2em' }}><b>{k === 3 ? 'All three. A sentence in an email can walk out with your data.' : k === 2 ? SAFE[off] : k === 1 ? 'Very safe, and probably not much use as an assistant.' : 'A calculator.'}</b></p>
      <figcaption>Willison’s lethal trifecta. Switch one off.</figcaption>
    </figure>
  );
}

const WHERE = ['EU account or card', 'US debit card', 'US credit card'] as const, WHAT = ['A thief used my details', 'I gave my agent the card with no limit', 'It stayed inside my limits, but it is not what I meant'] as const;
const RULING: [string, string][][] = [
  [['The bank, mostly', 'You did not consent, so it must refund you by the end of the next working day. You can lose up to €50, or everything if you were grossly negligent.'], ['The bank, mostly', 'Report it quickly. If your card or code was stolen you can lose $50 if you tell the bank within two business days, and up to $500 after that. Leave it for more than 60 days after the statement, and there is no limit on what is taken later.'], ['The card company', 'Your loss is capped at $50.']],
  [['Unclear', 'Did you consent to this amount and this shop, or only to having an agent? The bank must prove that you did.'], ['Probably you', 'You gave it the means to pay. Until you tell the bank to stop, that does not count as unauthorised.'], ['Probably you', 'It turns on whether the agent had actual, implied or apparent authority, and you gave it the card.']],
  [['Probably you', 'You approved the terms and the terms were met. What is left is the shop’s returns policy, and the right to cancel most online orders within 14 days.'], ['Probably you', 'The payment was authorised. You can complain to the shop.'], ['Probably you', 'You can dispute goods that are not as agreed. These were as agreed.']],
];
export function WhoPays() {
  const [w, setW] = useState(0), [h, setH] = useState(2), [who, why] = RULING[h][w];
  return (
    <figure className="plate who">
      <p className="picks" role="group" aria-label="Where">{WHERE.map((t, i) => <Btn key={t} on={w === i} act={() => setW(i)}>{t}</Btn>)}</p>
      <p className="picks" role="group" aria-label="What happened">{WHAT.map((t, i) => <Btn key={t} on={h === i} act={() => setH(i)}>{t}</Btn>)}</p>
      <div aria-live="polite" className="ruling"><span>Who carries the loss?</span><strong>{who}</strong><p>{why}</p></div>
      <figcaption>My reading of PSD2, Regulation E and the Truth in Lending Act, simplified. The answers for a thief are settled law. The others have not been tested in court for AI agents, as far as I know.</figcaption>
    </figure>
  );
}
export function ShelfTest() {
  const R: [string, number][] = [['GPT-4o', 71.7], ['Claude Sonnet 4', 28.7], ['Gemini 2.0 Flash', 0]];
  return (
    <figure className="plate">
      <svg viewBox="0 0 560 172" role="img" aria-label={R.map(([n, v]) => `${n} failed ${v}% of the time`).join('. ')}>{R.map(([n, v], i) => <g key={n}><text x={0} y={16 + i * 56}>{n}</text><rect x={0} y={24 + i * 56} width={470} height={18} fill="var(--dye)" opacity={0.18} /><rect x={0} y={24 + i * 56} width={v * 4.7} height={18} fill="var(--acc2)" /><text x={480} y={38 + i * 56} style={{ fontWeight: 600 }}>{v}% wrong</text></g>)}</svg>
      <figcaption>How often each model failed to pick the product with a rating 0.1 higher, when everything else was the same. These models date from 2024 and 2025. Newer ones in the same paper, from late 2025, failed less than 2% of the time. Source: Allouah and others, 2025.</figcaption>
    </figure>
  );
}
