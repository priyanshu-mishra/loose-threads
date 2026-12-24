/**
 * Every post has a picture made of one line that never lifts: an SVG path with a single M, in a box 1000 by 800.
 * The line comes in at the top and leaves at the bottom, so the pictures can follow each other down a page.
 * To give a new post its own picture, add its slug to ART. Without one it gets the ball of thread.
 */
type Pt = [number, number];
const n = (v: number) => Math.round(v * 10) / 10;
const poly = (p: Pt[]) => p.map(([x, y]) => `L${n(x)} ${n(y)}`).join('');
const range = (k: number) => Array.from({ length: k }, (_, i) => i);
/** Goes round from angle a, by turn (in turns), while the radius goes from r0 to r1. */
const wind = (cx: number, cy: number, r0: number, r1: number, a: number, turns: number, squash = 1) => { const k = Math.ceil(Math.abs(turns) * 40); return poly(range(k + 1).map((i) => { const t = i / k, A = (a + turns * t) * Math.PI * 2, r = r0 + (r1 - r0) * t; return [cx + Math.cos(A) * r, cy + Math.sin(A) * r * squash]; })); };

const ball = () => {
  const R = 262, pts: Pt[] = [];
  for (let b = 0; b < 3; b++) { const tilt = [0.5, -0.75, 1.75][b], c = Math.cos(tilt), s = Math.sin(tilt), T = 6; for (let i = 0; i <= T * 44; i++) { const k = i / (T * 44), y = -0.86 + 1.72 * k, r = Math.sqrt(1 - y * y), a = k * T * Math.PI * 2, X = Math.cos(a) * r, Y = y * 0.94 + Math.sin(a) * r * 0.3; pts.push([500 + (X * c - Y * s) * R, 385 + (X * s + Y * c) * R]); } }
  return `M640 -260C760 -60 760 20 640 90${poly(pts)}C300 760 520 700 640 730S760 900 640 1060`;
};
const piano = () => {
  const W = 92, L = 176, T = 210, B = 610, M = 440, b = 27; let d = `M640 -260C700 -60 60 40 ${L} ${T}L${L} ${B}`;
  for (let i = 1; i < 7; i++) { const x = L + i * W; d += `L${x - 5} ${B}`; d += i === 3 ? `L${x - 5} ${T}L${x + 5} ${T}L${x + 5} ${B}` : `L${x - 5} ${M}L${x - b} ${M}L${x - b} ${T}L${x + b} ${T}L${x + b} ${M}L${x + 5} ${M}L${x + 5} ${B}`; }
  return `${d}L${L + 7 * W} ${B}L${L + 7 * W} ${T}C${L + 7 * W + 10} 60 1010 120 960 330S700 780 640 1060`;
};
const chip = () => {
  const x0 = 250, y0 = 150, s = 500, leg = 58, k = 5, st = s / k; let d = `M640 -260C680 -120 200 -60 ${x0} ${y0}`;
  const side = (x: number, y: number, dx: number, dy: number, ox: number, oy: number) => { for (let i = 0; i < k; i++) { const a = i * st + st * 0.28, b = i * st + st * 0.72; d += poly([[x + dx * a, y + dy * a], [x + dx * a + ox * leg, y + dy * a + oy * leg], [x + dx * b + ox * leg, y + dy * b + oy * leg], [x + dx * b, y + dy * b]]); } };
  side(x0, y0, 1, 0, 0, -1); d += `L${x0 + s} ${y0}`; side(x0 + s, y0, 0, 1, 1, 0); d += `L${x0 + s} ${y0 + s}`; side(x0 + s, y0 + s, -1, 0, 0, 1); d += `L${x0} ${y0 + s}`; side(x0, y0 + s, 0, -1, -1, 0);
  return `${d}L${x0} ${y0 + 8}L${x0 + 70} ${y0 + 90}L370 530L370 370L340 370L500 235L660 370L630 370L630 530L545 530L545 430L455 430L455 530L372 540C330 580 420 600 520 590S600 800 640 1060`;
};
const bank = () => { let d = 'M640 -260C660 -80 560 20 500 130L170 300L830 300L500 130M'.replace(/M$/, ''); d += 'L500 145L190 288L190 335L240 335'; for (let i = 0; i < 5; i++) { const x = 250 + i * 116; d += `L${x} 335L${x} 575L${x + 36} 575L${x + 36} 335`; } return `${d}L810 335L810 590L840 590L840 635L160 635L160 680L870 680C930 690 700 800 640 1060`; };
const car = () => `M640 -260C640 -60 40 60 90 430L100 505L165 505${wind(255, 515, 74, 74, 0.52, 2)}L340 515L595 515${wind(690, 515, 74, 74, 0.52, 2)}L775 512L890 505C915 440 880 395 800 380L690 360C640 290 590 235 520 228L330 228C270 235 235 300 215 355L330 358L340 262L455 262L455 358L490 358L490 262L520 262C570 270 610 320 635 362L215 362C150 370 115 395 92 440L70 610${wind(190, 650, 38, 38, 0.6, 1.2)}${wind(320, 650, 38, 38, 0.5, 1.2)}L560 612${wind(625, 650, 38, 38, 0.6, 1.2)}${wind(755, 650, 38, 38, 0.5, 1.2)}C860 660 700 860 640 1060`;
const clock = () => `M640 -260C640 -120 470 -60 470 60L470 118L530 118L530 60C530 20 440 20 440 70S480 130 500 140${wind(500, 420, 280, 280, -0.25, 1.5)}${range(12).map((i) => { const a = (i / 12) * Math.PI * 2 + Math.PI / 2 + 0.14, b = a + 0.38, p = (r: number, t: number) => `${n(500 + Math.cos(t) * r)} ${n(420 + Math.sin(t) * r)}`; return `L${p(246, a - 0.02)}L${p(208, a + 0.02)}L${p(246, a + 0.06)}A246 246 0 0 1 ${p(246, b)}`; }).join('')}C505 600 490 500 500 420L690 414L690 426L512 428L604 492L596 504L500 432C470 520 420 800 640 1060`;
const blind = () => { let d = 'M640 -260C660 -80 200 -60 200 110L200 690L800 690L800 110L222 110L222 668L778 668L778 132L240 140'; for (let i = 0; i < 8; i++) { const y = 150 + i * 30; d += i % 2 ? `L762 ${y}L240 ${y}` : `L240 ${y}L762 ${y}`; } return `${d}L500 366L500 660L510 660L510 520L770 520L770 510L240 510C160 510 120 740 300 745S600 860 640 1060`; };
const breaches = () => { const pts: Pt[] = [], dips: Record<number, number> = { 9: 250, 21: 330, 24: 210, 38: 290 }; for (let i = 0; i <= 46; i++) { const x = 110 + i * 17, w = Math.sin(i * 2.4) * 46 + Math.sin(i * 1.1 + 1) * 34; pts.push([x, 300 + w * (0.5 + 0.5 * Math.sin(i * 0.17)) + (i % 2 ? 26 : -26) + (dips[i] ?? 0)]); } return `M640 -260C640 -60 60 40 90 290${poly(pts)}C940 300 950 460 880 470${poly(range(24).map((i) => [870 - i * 33, 470 + Math.sin(i * 0.4) * 16]))}C60 480 90 700 260 690S560 780 640 1060`; };
const hourglass = () => `M640 -260C650 -100 300 -40 280 90L720 90L720 130L290 130L310 160C310 290 380 340 478 392C380 450 310 510 310 640L280 650L280 690L720 690L720 650L330 645C400 560 440 570 495 520L500 260C440 250 390 240 352 210L650 210C610 250 560 256 508 262L506 520C560 570 610 570 672 642L690 640C690 510 620 450 522 392C620 340 690 290 690 160L720 128C860 160 860 560 760 720S650 940 640 1060`;
const bell = () => { const f = (x: number) => 620 - 440 * Math.exp(-(((x - 520) / 150) ** 2) / 2); let d = 'M640 -260C640 -80 40 60 70 610'; d += poly(range(8).map((i) => [80 + i * 22, f(80 + i * 22)])); for (let i = 0; i < 6; i++) { const x = 238 + i * 24; d += i % 2 ? `L${x} 612L${x} ${n(f(x) + 14)}` : `L${x} ${n(f(x) + 14)}L${x} 612`; } return `${d}L374 612L374 ${n(f(374))}${poly(range(46).map((i) => [376 + i * 12, f(376 + i * 12)]))}C960 630 960 660 900 660L110 660C60 670 120 740 300 730S600 860 640 1060`; };
const flask = () => `M640 -260C640 -120 400 -40 400 90L600 90L600 124L560 124L560 300L770 640C790 690 760 710 730 710L270 710C240 710 210 690 230 640L440 300L440 124L400 124L402 98C300 200 200 420 330 500${poly(range(25).map((i) => [330 + i * 14, 500 + Math.sin(i * 0.8) * 13]))}${wind(610, 590, 40, 40, 0.75, 1.3)}${wind(470, 630, 26, 26, 0, 1.3)}${wind(395, 575, 33, 33, 0, 1.3)}L470 420${wind(500, 392, 28, 28, 0.4, 1.4)}${wind(492, 240, 20, 20, 0.2, 1.4)}C900 200 940 640 860 760S660 940 640 1060`;
const boat = () => `M640 -260C640 -80 700 0 560 90L560 300L385 300C410 220 480 140 552 92L560 330L700 330C690 250 640 160 572 110L566 345L330 345C350 400 380 430 420 440L660 440C710 430 745 390 760 345L566 340L566 440${wind(520, 560, 380, 330, -0.05, 2.0, 0.2)}${wind(520, 575, 330, 130, 0.95, 2.1, 0.21)}C520 720 620 880 640 1060`;
const dolls = () => { const doll = (k: number) => { const X = (x: number) => n(500 + (x - 500) * k), Y = (y: number) => n(715 + (y - 715) * k); return `L${X(500)} ${Y(715)}L${X(330)} ${Y(715)}C${X(230)} ${Y(600)} ${X(260)} ${Y(430)} ${X(365)} ${Y(350)}C${X(300)} ${Y(180)} ${X(380)} ${Y(75)} ${X(500)} ${Y(75)}S${X(700)} ${Y(180)} ${X(635)} ${Y(350)}C${X(740)} ${Y(430)} ${X(770)} ${Y(600)} ${X(670)} ${Y(715)}L${X(505)} ${Y(715)}`; }; return `M640 -260C640 -60 100 40 120 500S260 740 500 725${doll(1)}${doll(0.77)}${doll(0.55)}${doll(0.34)}C500 780 640 800 640 1060`; };
const bubble = () => { const z: Pt[] = [[250, 400], [300, 330], [335, 385], [390, 250], [430, 340], [470, 300], [520, 430], [560, 350], [610, 380], [660, 220], [700, 290], [750, 200]]; return `M640 -260C640 -80 170 -40 170 180L170 440C170 510 210 540 270 540L330 540L300 690L450 540L740 540C810 540 840 500 840 440L840 170C840 110 800 80 740 80L270 80C200 80 190 120 192 200L192 420L250 400${poly(z)}${wind(770, 185, 22, 22, 0.4, 1.4)}C960 160 960 640 820 700S640 900 640 1060`; };
const pin = () => `M640 -260C640 -100 500 -60 500 80C370 80 290 170 290 285C290 420 440 500 500 640C560 500 710 420 710 285C710 170 630 80 505 80${wind(500, 280, 200, 92, -0.25, 0.5)}${wind(500, 280, 92, 92, 0.25, 1.75)}L470 250L505 225L508 335L470 338L545 336C560 480 520 560 500 640${wind(500, 660, 60, 330, 0.25, 3.05, 0.26)}C860 800 660 900 640 1060`;
const notes = () => `M640 -260C640 -60 120 20 150 300S200 600 310 640${wind(330, 590, 92, 92, 0.3, 2, 0.72)}C425 600 424 560 424 540L424 200L760 120L760 178L432 256L432 214L752 138L760 170L760 480${wind(668, 505, 92, 92, 0.0, 2.05, 0.72)}C900 560 900 700 780 760S640 920 640 1060`;
const coil = () => `M640 -260C640 -80 80 0 100 640L170 640${range(6).map((i) => { const r = 24 * 1.42 ** i, x = 190 + 62 * (1.42 ** i - 1) / 0.42 * 0.62; return wind(x, 640 - r, r, r * 1.2, 0.25, -1.06); }).join('')}C980 700 700 820 640 1060`;
const trolley = () => { let d = 'M640 -260C640 -80 60 -40 90 170L190 170C215 170 222 190 228 210L320 545L770 545L850 250L242 250L262 325L828 325L808 398L282 398L302 470L788 470L770 540L690 540L720 256L600 256L588 540L500 540L484 256L366 256L402 540L322 550L300 612L420 612'; d += `${wind(420, 676, 46, 46, -0.25, 1.9)}L460 612L690 612${wind(700, 676, 46, 46, -0.25, 1.9)}C860 640 660 860 640 1060`; return d; };
const globe = () => { const R = 270, cx = 500, cy = 390, ring = (rx: number, ry: number, a: number, t: number) => poly(range(61).map((i) => { const A = (a + (t * i) / 60) * Math.PI * 2; return [cx + Math.cos(A) * rx, cy + Math.sin(A) * ry]; })); let d = `M640 -260C640 -120 500 0 500 120${ring(R, R, -0.25, 1)}${ring(R * 0.68, R, -0.25, 1)}${ring(R * 0.3, R, -0.25, 1.5)}`; for (const [i, y] of [0.72, 0.4, 0, -0.4, -0.72].entries()) { const w = Math.sqrt(1 - y * y) * R, l = i % 2 ? 1 : -1; d += poly(range(21).map((k) => [cx + l * w * (1 - k / 10), cy + y * R + Math.sin((k / 20) * Math.PI) * 20])); } return `${d}C960 160 940 700 760 740S640 900 640 1060`; };
const hook = () => 'M640 -260C640 -120 200 -80 190 70L190 420L810 420L810 70L195 66L500 290L805 72L812 415L620 230L608 222L500 300L392 222L196 412L500 424L500 560C500 620 520 640 545 660C600 720 560 790 480 780C400 770 372 700 390 630L350 668L392 622L430 668C420 740 450 750 482 748C540 740 540 700 520 680C470 640 474 600 474 560L474 440C700 440 900 520 860 700S650 920 640 1060';

export interface Art { d: string; ground: string; thread: string }
export const BALL: Art = { d: ball(), ground: '#3A1646', thread: '#74DDB4' };
export const ART: Record<string, Art> = {
  'every-piano-is-slightly-out-of-tune': { d: piano(), ground: '#F5B700', thread: '#1C2B78' },
  'the-building-outlives-the-chip': { d: chip(), ground: '#0E5B4B', thread: '#F9A9C6' },
  'your-agent-bought-the-wrong-thing': { d: trolley(), ground: '#E6432A', thread: '#BFE3FF' },
  'the-email-that-gives-orders': { d: hook(), ground: '#2338B8', thread: '#FF7B42' },
  'a-portfolio-made-of-dots': { d: globe(), ground: '#171536', thread: '#F5B53D' },
  'what-the-ai-safety-experiments-show': { d: flask(), ground: '#F6A5BA', thread: '#A91B2D' },
  'the-window-into-ai-reasoning': { d: blind(), ground: '#B9D5F3', thread: '#2340AE' },
  'twelve-hours-half-the-time': { d: hourglass(), ground: '#F2693A', thread: '#43102F' },
  'where-the-next-model-comes-from': { d: dolls(), ground: '#C4E267', thread: '#1D5140' },
  'should-ai-models-serve-time-in-public': { d: bank(), ground: '#7C1C2D', thread: '#FFC54B' },
  'the-car-that-knew-it-was-being-tested': { d: car(), ground: '#D7D1F6', thread: '#D5301E' },
  'the-history-of-one-number': { d: clock(), ground: '#11363E', thread: '#FFB288' },
  'when-the-reward-is-not-the-goal': { d: boat(), ground: '#1B8AAF', thread: '#FFF0A6' },
  'recursive-self-improvement-and-the-two-month-gap': { d: coil(), ground: '#FFD64A', thread: '#8528A6' },
  'does-microtiming-make-music-groove': { d: notes(), ground: '#EA8CC1', thread: '#1D1C50' },
  'a-market-that-answers-back': { d: bubble(), ground: '#FF9C80', thread: '#144B7A' },
  'a-number-with-an-address': { d: pin(), ground: '#87C7B4', thread: '#7B1445' },
  'thirty-one-thousand-forecasts': { d: breaches(), ground: '#1A1A3C', thread: '#FF5D6E' },
  'what-a-99-var-promises': { d: bell(), ground: '#CDE8D3', thread: '#0D6A4D' },
};
export const artOf = (slug: string): Art => ART[slug] ?? BALL;

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, k: number) => { const A = rgb(a), B = rgb(b); return `#${A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('')}`; };
const lum = (h: string) => { const [r, g, b] = rgb(h).map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const INK = '#14122B';
/** Text colour on a ground, and an accent that can be read on a light and on a dark page. */
export const inks = ({ ground, thread }: Art) => {
  const on = contrast(ground, '#FFFFFF') >= 4.5 ? '#FFFFFF' : INK;
  const readable = (page: string, to: string) => { const [best] = [ground, thread].sort((a, b) => contrast(b, page) - contrast(a, page)); let c = best; for (let i = 0; i < 20 && contrast(c, page) < 5; i++) c = mix(c, to, 0.08); return c; };
  return { on, light: readable('#FBFAFE', '#000000'), dark: readable('#14122B', '#FFFFFF') };
};
export const vars = (a: Art) => { const i = inks(a); return `--ground:${a.ground};--thread:${a.thread};--on:${i.on};--acc-l:${i.light};--acc-d:${i.dark}`; };

/** The still version of a picture: a twisted cord made of four strokes. Used in lists, share pictures and by my portfolio. */
export const yarn = (d: string, c: string, w = 15) => {
  const s = (color: string, width: number, more = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" ${more}/>`;
  return `<g transform="translate(5 9)" opacity=".26">${s('#000', w * 1.1)}</g>${s(mix(c, '#000000', 0.42), w)}${s(c, w * 0.8)}${s(mix(c, '#FFFFFF', 0.42), w * 0.42, `stroke-dasharray="${w * 0.42} ${w * 0.62}" opacity=".75"`)}`;
};
export const picture = (a: Art, w = 15) => `<svg viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${yarn(a.d, a.thread, w)}</svg>`;
