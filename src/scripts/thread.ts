/**
 * One thread that draws every picture. The line is a row of points on springs, worked out here; WebGL makes yarn of it:
 * three strands twisted round each other, stray fibres, light from the top left and a soft shadow on the cloth.
 * Without WebGL 2 the page keeps the still drawing that is already in the HTML.
 */
export interface Look { d: string; ground: string; thread: string }
/** Where the 1000 by 800 box of a picture goes on the canvas, in CSS pixels. */
export type Place = (w: number, h: number) => { x: number; y: number; s: number };

const QUAD = `#version 300 es
void main(){ vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = vec4(p * 2. - 1., 0.9999, 1.); }`;
/** Points along the line, with a smooth curve between them. */
const LINE = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D uP; uniform vec2 uV; uniform float uR; uniform int uN;
vec4 at(int i){ return texelFetch(uP, ivec2(clamp(i, 0, uN - 1), 0), 0); }
vec4 on(float f){ int i = int(floor(f)); float t = f - float(i); vec4 a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); return .5 * (2. * b + (c - a) * t + (2. * a - 5. * b + 4. * c - d) * t * t + (3. * b - a - 3. * c + d) * t * t * t); }
vec3 dir(float f){ vec3 v = on(f + .35).xyz - on(f - .35).xyz; return v / max(length(v), 1e-4); }
vec4 clip(vec3 p){ return vec4(p.x / uV.x * 2. - 1., 1. - p.y / uV.y * 2., -p.z / 900., 1.); }
`;
const YARN_V = `${LINE}
const int SIDES = 16; out vec3 vN, vT; out float vA, vS, vZ; out vec2 vXY;
void main(){ int q = gl_VertexID % 6; ivec2 o = ivec2(q == 1 || q == 2 || q == 4 ? 1 : 0, q == 2 || q == 4 || q == 5 ? 1 : 0); int cell = gl_VertexID / 6, ring = cell / SIDES + o.x, side = cell % SIDES + o.y;
  float f = float(ring) * .5, a = float(side) / float(SIDES) * 6.2831853; vec4 p = on(f); vec3 t = dir(f), b = cross(t, vec3(0., 0., 1.)); b /= max(length(b), 1e-3); vec3 n = cross(b, t);
  float tw = p.w / (uR * 3.1), k = abs(cos(1.5 * (a - tw))); vec3 r = cos(a) * n + sin(a) * b;
  vec3 w = p.xyz + r * uR * (.7 + .34 * pow(k, .6)); vN = r; vT = t; vA = a - tw; vS = p.w / uR; vZ = p.z; vXY = w.xy; gl_Position = clip(w); }`;
const YARN_F = `#version 300 es
precision highp float; in vec3 vN, vT; in float vA, vS, vZ; in vec2 vXY; uniform vec3 uC; uniform vec2 uV; uniform float uR; uniform sampler2D uS; out vec4 o;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
void main(){
  float ply = mod(vA + 1.0471976, 2.0943951) - 1.0471976, u = ply / 1.0471976; vec3 r = vN / max(length(vN), 1e-3), t = vT / max(length(vT), 1e-3), side = cross(t, r);
  float fib = ns(vec2(u * 9. + vS * .5, vS * .55 - u * 2.2)), fine = ns(vec2(u * 24. - vS * .9, vS * 1.4)); vec3 n = r + side * u * .95 + t * (u * .35 + (fib - .5) * .5) + side * (fine - .5) * .5; n /= max(length(n), 1e-3);
  vec3 L = vec3(-.46, -.62, .64), V = vec3(0., 0., 1.); float d = dot(n, L), dif = max(0., d * .72 + .28), rim = pow(1. - max(0., dot(r, V)), 2.4);
  float gap = 1. - smoothstep(.62, 1., abs(u)) * .72; vec2 s = texture(uS, vec2(vXY.x / uV.x, 1. - vXY.y / uV.y)).rg; float under = smoothstep(.02, .3, s.g - (vZ + uR) / 200.) * .55;
  vec3 c = uC * (.84 + .3 * fib) * (.92 + .16 * fine); c = c * (.3 + 1.02 * dif * dif + .22 * max(0., n.z)) * gap * (1. - under); c += (uC * .55 + .3) * rim * .2 * (.4 + dif); c += pow(max(0., dot(n, normalize(L + V))), 22.) * .09;
  o = vec4(c, 1.); }`;
/** Fibres that stand off the yarn. */
const FUZZ_V = `${LINE}
out float vK, vD; float h(float p){ return fract(sin(p * 91.345) * 47453.5453); }
void main(){ float id = float(gl_VertexID / 2), k = float(gl_VertexID & 1), f = h(id) * float(uN - 1), a = h(id + .3) * 6.2831853, l = .25 + .75 * h(id + .6); vec4 p = on(f); vec3 t = dir(f), b = cross(t, vec3(0., 0., 1.)); b /= max(length(b), 1e-3); vec3 n = cross(b, t), r = cos(a) * n + sin(a) * b;
  vec3 w = p.xyz + r * uR * (.86 + k * l * .62) + t * uR * k * (h(id + .8) - .3) * 1.7 + b * uR * k * (h(id + .9) - .5) * .7; vK = k; vD = max(0., dot(r, vec3(-.46, -.62, .64))); gl_Position = clip(w); }`;
const FUZZ_F = `#version 300 es
precision highp float; in float vK, vD; uniform vec3 uC; out vec4 o; void main(){ float a = (1. - vK) * .42 + .05; o = vec4((uC * (.55 + .6 * vD) + .1) * a, a); }`;
/** The shadow is the line again, wide and soft, kept at its darkest point so that crossings do not add up. G holds the height, for shadows of the thread on itself. */
const SHADE_V = `${LINE}
out vec2 vE; void main(){ int q = gl_VertexID % 6; float f = float(gl_VertexID / 6) + (q == 1 || q == 2 || q == 4 ? 1. : 0.), e = q == 2 || q == 4 || q == 5 ? 1. : -1.; vec4 p = on(f); vec3 t = dir(f); vec2 n = vec2(-t.y, t.x); n /= max(length(n), 1e-3); float w = uR * 2.1 + p.z * .8;
  vE = vec2(e, p.z / 200.); gl_Position = clip(vec3(p.xy + n * e * w + vec2(.5, .8) * (uR * .7 + p.z * .75), 0.)); }`;
const SHADE_F = `#version 300 es
precision highp float; in vec2 vE; out vec4 o; void main(){ float k = 1. - vE.x * vE.x; k *= k; o = vec4(k * (1. - .55 * clamp(vE.y, 0., 1.)), (vE.y + .1) * k, 0., 1.); }`;
const CLOTH_F = `#version 300 es
precision highp float; uniform vec3 uG; uniform vec2 uV; uniform float uD; uniform sampler2D uS; out vec4 o;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
void main(){ vec2 p = gl_FragCoord.xy / uD, q = p / uV; float s = texture(uS, q).r;
  vec2 c = p / 3.1; float over = step(1., mod(floor(c.x) + floor(c.y), 2.)); vec2 f = fract(c) - .5; float weft = over > .5 ? 1. - f.y * f.y * 2.4 : 1. - f.x * f.x * 2.4, slub = ns(over > .5 ? vec2(p.x * .05, floor(c.y)) : vec2(floor(c.x), p.y * .05));
  float w = .93 + (weft - .8) * .13 + (slub - .5) * .1 + (ns(p * .012) - .5) * .05; vec2 g = q - vec2(.3, .85); float light = 1.05 - dot(g, g) * .2;
  vec3 k = uG * w * light; k = mix(k, k * k * .32 + k * .1, s * .78); o = vec4(k, 1.); }`;

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export function thread(canvas: HTMLCanvasElement, looks: Look[], place: Place, first = 0) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const N = innerWidth < 720 ? 760 : 1150, FUZZ = innerWidth < 720 ? 5000 : 12000;
  const make = (v: string, f: string) => { const p = gl.createProgram()!; for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const h = gl.createShader(t)!; gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = new Map<string, WebGLUniformLocation | null>(); return { p, u: (k: string) => { if (!u.has(k)) u.set(k, gl.getUniformLocation(p, k)); return u.get(k)!; } }; };
  const cloth = make(QUAD, CLOTH_F), yarn = make(YARN_V, YARN_F), fuzz = make(FUZZ_V, FUZZ_F), shade = make(SHADE_V, SHADE_F);
  gl.bindVertexArray(gl.createVertexArray());
  const tex = (filter: number) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filter); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; };
  const points = tex(gl.NEAREST), shadow = tex(gl.LINEAR), buffer = gl.createFramebuffer();

  /** A path as N even points with its corners rounded, lifted where it crosses itself. Worked out once for each picture. */
  const shapes = new Map<number, Float32Array>(), ruler = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const shape = (i: number) => {
    const had = shapes.get(i); if (had) return had;
    ruler.setAttribute('d', looks[i].d); const len = ruler.getTotalLength(), a = new Float32Array(N * 3), gap = len / (N - 1);
    for (let k = 0; k < N; k++) { const p = ruler.getPointAtLength(k * gap); a[k * 3] = p.x; a[k * 3 + 1] = p.y; }
    for (let t = 0; t < 2; t++) for (let k = 1; k < N - 1; k++) for (let c = 0; c < 2; c++) a[k * 3 + c] = a[k * 3 + c] * 0.5 + (a[k * 3 - 3 + c] + a[k * 3 + 3 + c]) * 0.25;
    const lift = new Float32Array(N), near = Math.max(gap * 1.1, 9);
    for (let k = 0; k < N; k++) for (let m = 0; m < k - 14; m++) { const X = a[k * 3] - a[m * 3], Y = a[k * 3 + 1] - a[m * 3 + 1]; if (X * X + Y * Y < near * near) { lift[k] = Math.min(3, Math.max(lift[k], lift[m] + 1)); m += 3; } }
    for (let t = 0; t < 10; t++) { let was = lift[0]; for (let k = 1; k < N - 1; k++) { const v = lift[k]; lift[k] = Math.max(v * 0.94, (was + v * 2 + lift[k + 1]) / 4); was = v; } }
    for (let k = 0; k < N; k++) a[k * 3 + 2] = lift[k]; shapes.set(i, a); return a;
  };

  const P = new Float32Array(N * 4), V = new Float32Array(N * 3), goal = new Float32Array(N * 3), from = new Float32Array(N * 3);
  let W = 0, H = 0, R = 8, dpr = 1, now = first, t = 1, clock = 0, held = -1, mx = -1e4, my = -1e4, vx = 0, vy = 0, seen = true, raf = 0, last = 0;
  let ground = rgb(looks[first].ground), color = rgb(looks[first].thread);
  /** The picture on this canvas. The two loose ends are stretched to reach the top and the bottom edge. */
  const lay = (i: number, out: Float32Array) => {
    const a = shape(i), b = place(W, H), slim = W < 720, top = b.y + (slim ? 40 : -40) * b.s, foot = b.y + 850 * b.s;
    for (let k = 0; k < N; k++) {
      let x = b.x + a[k * 3] * b.s, y = b.y + a[k * 3 + 1] * b.s;
      if (y > foot && k > N / 2 && foot < H) { const u = (y - foot) / (210 * b.s); y = foot + u * Math.max(210 * b.s, H + 60 - foot); if (slim) { const q = Math.min(1, u * 3.4); x += q * q * (3 - 2 * q) * (W * 0.985 - x); } }
      if (y < top && k < N / 2 && top > 0) { const u = (top - y) / (220 * b.s); y = top - u * Math.max(220 * b.s, top + 60); if (slim) { const q = Math.min(1, u * 2.2); x += q * (2 - q) * (W * 0.95 - x); } }
      out[k * 3] = x; out[k * 3 + 1] = y; out[k * 3 + 2] = a[k * 3 + 2] * R * 1.9;
    }
  };
  const size = () => {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return; dpr = Math.min(2, devicePixelRatio, Math.sqrt(5e6 / (W * H))); canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); R = Math.max(4.2, place(W, H).s * 8.6);
    gl.bindTexture(gl.TEXTURE_2D, shadow); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, Math.ceil(W / 1.5), Math.ceil(H / 1.5), 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, buffer); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, shadow, 0);
    lay(now, goal); for (let k = 0; k < N; k++) for (let c = 0; c < 3; c++) P[k * 4 + c] = goal[k * 3 + c]; V.fill(0); t = 1;
  };
  const step = (dt: number) => {
    clock += dt; t = Math.min(1, t + dt / 1.9);
    const reach = 46, hx = held < 0 ? 0 : mx - goal[held * 3], hy = held < 0 ? 0 : my - goal[held * 3 + 1], rr = (R * 7) ** 2;
    for (let k = 0; k < N; k++) {
      const i = k * 3, j = k * 4, s = k / (N - 1); let e = Math.min(1, Math.max(0, t * 1.75 - s * 0.75)); e = e * e * (3 - 2 * e); // the thread is pulled through from its start
      const swing = Math.sin(e * Math.PI), wave = Math.sin(clock * 0.8 + s * 40) * R * 0.05;
      let X = from[i] + (goal[i] - from[i]) * e + Math.sin(s * 34 + e * 5) * swing * R * 9, Y = from[i + 1] + (goal[i + 1] - from[i + 1]) * e + Math.cos(s * 27 + e * 4) * swing * R * 7 + wave, Z = goal[i + 2] + swing * R * (4 + 3 * Math.sin(s * 60));
      if (held >= 0) { const g = Math.exp(-(((k - held) / reach) ** 2)); X += hx * g; Y += hy * g; Z += g * R * 4; }
      const dx = P[j] - mx, dy = P[j + 1] - my, r = held < 0 ? Math.exp(-(dx * dx + dy * dy) / rr) : 0; V[i] += vx * r * 5; V[i + 1] += vy * r * 5; Z += r * R * 1.2;
      const K = t < 1 ? 190 : 120, D = Math.exp(-dt * (t < 1 ? 17 : 6.5)); // loose enough to wobble once it has arrived
      V[i] = (V[i] + (X - P[j]) * K * dt) * D; V[i + 1] = (V[i + 1] + (Y - P[j + 1]) * K * dt) * D; V[i + 2] = (V[i + 2] + (Z - P[j + 2]) * K * dt) * D; P[j] += V[i] * dt; P[j + 1] += V[i + 1] * dt; P[j + 2] += V[i + 2] * dt;
    }
    vx *= 0.7; vy *= 0.7; const c = 1 - Math.exp(-dt * 3.2), g = rgb(looks[now].ground), h = rgb(looks[now].thread); for (let i = 0; i < 3; i++) { ground[i] += (g[i] - ground[i]) * c; color[i] += (h[i] - color[i]) * c; }
  };
  const draw = () => {
    let run = 0; for (let k = 0; k < N; k++) { const j = k * 4; if (k) run += Math.hypot(P[j] - P[j - 4], P[j + 1] - P[j - 3], P[j + 2] - P[j - 2]); P[j + 3] = run; }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, points); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, N, 1, 0, gl.RGBA, gl.FLOAT, P);
    const use = (q: ReturnType<typeof make>) => { gl.useProgram(q.p); gl.uniform1i(q.u('uP'), 0); gl.uniform1i(q.u('uS'), 1); gl.uniform2f(q.u('uV'), W, H); gl.uniform1f(q.u('uR'), R); gl.uniform1i(q.u('uN'), N); gl.uniform1f(q.u('uD'), dpr); gl.uniform3fv(q.u('uG'), ground); gl.uniform3fv(q.u('uC'), color); };
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, buffer); gl.viewport(0, 0, Math.ceil(W / 1.5), Math.ceil(H / 1.5)); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); use(shade); gl.drawArrays(gl.TRIANGLES, 0, (N - 1) * 6);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, shadow); gl.viewport(0, 0, canvas.width, canvas.height); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); gl.clear(gl.DEPTH_BUFFER_BIT);
    use(cloth); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.DEPTH_TEST); use(yarn); gl.drawArrays(gl.TRIANGLES, 0, (N - 1) * 2 * 16 * 6);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); use(fuzz); gl.drawArrays(gl.LINES, 0, FUZZ * 2); gl.depthMask(true); gl.disable(gl.BLEND);
  };
  const loop = (n: number) => { raf = 0; if (!seen || document.hidden) return; const dt = Math.min(1 / 30, Math.max(0.001, (n - last) / 1000)); last = n; step(dt / 2); step(dt / 2); draw(); raf = requestAnimationFrame(loop); };
  const wake = () => { if (still) draw(); else if (!raf) raf = requestAnimationFrame(loop); };
  const show = (i: number) => {
    if (i === now) return; for (let k = 0; k < N; k++) for (let c = 0; c < 3; c++) from[k * 3 + c] = P[k * 4 + c];
    now = i; held = -1; lay(i, goal); t = 0; if (still) { ground = rgb(looks[i].ground); color = rgb(looks[i].thread); size(); } wake();
  };
  size(); from.set(goal);
  if (!still) { for (let k = 0; k < N; k++) { const s = k / (N - 1); from[k * 3] = P[k * 4] = W * (0.62 + Math.sin(s * 9) * 0.05); from[k * 3 + 1] = P[k * 4 + 1] = -60 + s * (H + 120); from[k * 3 + 2] = P[k * 4 + 2] = 0; } t = 0; } // it starts as a plain hanging thread
  const spot = (e: PointerEvent) => { const b = canvas.getBoundingClientRect(), X = e.clientX - b.left, Y = e.clientY - b.top; if (mx > -1e3) { vx = Math.max(-40, Math.min(40, X - mx)); vy = Math.max(-40, Math.min(40, Y - my)); } mx = X; my = Y; };
  const nearest = () => { let best = -1, d = (R * 4) ** 2; for (let k = 0; k < N; k++) { const q = (P[k * 4] - mx) ** 2 + (P[k * 4 + 1] - my) ** 2; if (q < d) { d = q; best = k; } } return best; };
  if (!still) {
    canvas.addEventListener('pointermove', (e) => { spot(e); if (held < 0) canvas.style.cursor = nearest() >= 0 ? 'grab' : ''; });
    canvas.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; spot(e); held = nearest(); if (held >= 0) { canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; } });
    for (const k of ['pointerup', 'pointercancel', 'pointerleave'] as const) canvas.addEventListener(k, () => { held = -1; canvas.style.cursor = ''; if (k === 'pointerleave') mx = my = -1e4; });
  }
  let was = 0; new ResizeObserver(() => { const k = canvas.clientWidth * 1e4 + canvas.clientHeight; if (k === was) return; const begin = !was; was = k; if (!begin) size(); wake(); }).observe(canvas);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(canvas); document.addEventListener('visibilitychange', wake);
  canvas.addEventListener('webglcontextlost', () => canvas.classList.add('gone'));
  canvas.classList.add('live'); return { show };
}
