/**
 * The front page: every post sewn into one cloth, hung from a rail. The cloth is a grid of points held together by
 * distance (Verlet), so it can be pushed and pulled; WebGL draws it with light. Without WebGL it is a flat picture.
 */
import { dyeOf, swatch } from './swatches.ts';

const VERT = `#version 300 es
in vec2 aUv; in vec3 aP, aN; uniform vec2 uV; out vec2 vU; out vec3 vN;
void main(){ vU = aUv; vN = aN; vec2 c = uV * vec2(.5, .42); vec2 p = c + (aP.xy - c) * (1. + aP.z / 1100.); gl_Position = vec4(p.x / uV.x * 2. - 1., 1. - p.y / uV.y * 2., -aP.z / 2000., 1.); }`;
const FRAG = `#version 300 es
precision highp float; in vec2 vU; in vec3 vN; uniform sampler2D uT; uniform vec4 uHot; out vec4 o;
void main(){ vec3 n = vN / max(length(vN), 1e-4), c = texture(uT, vU).rgb; if (!gl_FrontFacing) n = -n; float f = abs(n.z);
  float l = .5 + .62 * max(0., dot(n, vec3(-.36, -.48, .8))), sheen = pow(1. - f, 2.) * .22;
  bool hot = vU.x > uHot.x && vU.x < uHot.z && vU.y > uHot.y && vU.y < uHot.w; o = vec4(c * l * (hot ? 1.13 : 1.) + sheen * vec3(.7, .75, 1.), 1.); }`;

export function hang(canvas: HTMLCanvasElement, tag: HTMLElement) {
  const list = [...document.querySelectorAll<HTMLAnchorElement>('.posts a[data-title]')], swatches = list.map((a) => a.querySelector('canvas')!);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
  let W = 0, H = 0, cols = 0, rows = 0, cw = 0, ch = 0, x0 = 0, hot = -1;
  const pic = document.createElement('canvas');
  const paint = () => {
    const k = 330, h = 220; pic.width = cols * k; pic.height = rows * h; const x = pic.getContext('2d')!; x.fillStyle = '#F4F2FB'; x.fillRect(0, 0, pic.width, pic.height);
    for (let i = 0; i < cols * rows; i++) {
      const X = (i % cols) * k, Y = Math.floor(i / cols) * h, c = swatches[i];
      if (c) swatch(x, c.dataset.cloth!, dyeOf(c), X, Y, k, h, Number(c.dataset.mends ?? 0));
      else { x.fillStyle = '#C9CADD'; for (let a = 0; a < k; a += 6) x.fillRect(X + a + 2, Y, 2, h); } // still to be written: warp only
      x.strokeStyle = 'rgba(21,23,46,.5)'; x.lineWidth = 2; x.setLineDash([9, 7]); x.strokeRect(X + 4, Y + 4, k - 8, h - 8);
    }
    return pic;
  };
  const size = () => {
    W = canvas.clientWidth; H = canvas.clientHeight; const dpr = Math.min(2, devicePixelRatio); canvas.width = W * dpr; canvas.height = H * dpr;
    cols = W < 720 ? 3 : W < 1100 ? 4 : 5; rows = Math.ceil((list.length + 1) / cols); cw = Math.min(W * 0.92, ((H - 130) * 0.86 * cols * 1.5) / rows); ch = (cw / cols / 1.5) * rows; x0 = (W - cw) / 2;
  };
  size();
  if (!gl) { const x = canvas.getContext('2d'); if (x) x.drawImage(paint(), x0 * canvas.width / W, 96 * canvas.width / W, cw * canvas.width / W, ch * canvas.width / W); return; }

  const GX = W < 720 ? 40 : 66, GY = Math.max(16, Math.round((GX * ch) / cw)), N = (GX + 1) * (GY + 1), p = new Float32Array(N * 3), q = new Float32Array(N * 3), n = new Float32Array(N * 3), uv = new Float32Array(N * 2), TOP = 96;
  let dx = 0, dy = 0; const pin = new Uint8Array(N), at = (i: number, j: number) => j * (GX + 1) + i;
  const reset = () => {
    dx = cw / GX; dy = ch / GY;
    for (let j = 0; j <= GY; j++) for (let i = 0; i <= GX; i++) { const k = at(i, j); uv[k * 2] = i / GX; uv[k * 2 + 1] = j / GY; p[k * 3] = q[k * 3] = x0 + i * dx; p[k * 3 + 1] = q[k * 3 + 1] = TOP + j * dy * 0.9 + (still ? 0 : -j * 2); p[k * 3 + 2] = q[k * 3 + 2] = Math.sin(i * 0.55) * 16; pin[k] = j === 0 && (i % Math.round(GX / (cols * 2)) === 0 || i === GX) ? 1 : 0; }
  };
  reset();
  const idx = new Uint32Array(GX * GY * 6); let o = 0;
  for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const a = at(i, j), b = a + 1, c = a + GX + 1, d = c + 1; idx.set([a, c, b, b, c, d], o); o += 6; }

  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; }, prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog); gl.useProgram(prog); gl.enable(gl.DEPTH_TEST);
  const buf = (name: string, sizeOf: number, data: Float32Array, use: number) => { const b = gl.createBuffer(), l = gl.getAttribLocation(prog, name); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, use); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, sizeOf, gl.FLOAT, false, 0, 0); return () => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data); }; };
  buf('aUv', 2, uv, gl.STATIC_DRAW); const upP = buf('aP', 3, p, gl.DYNAMIC_DRAW), upN = buf('aN', 3, n, gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  const uV = gl.getUniformLocation(prog, 'uV'), uHot = gl.getUniformLocation(prog, 'uHot');
  const upload = () => { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paint()); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const a = gl.getExtension('EXT_texture_filter_anisotropic'); if (a) gl.texParameterf(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 8); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); };
  upload();

  let mx = -1e4, my = -1e4, vx = 0, vy = 0, held = -1, moved = 0, t = 0;
  const link = (a: number, b: number, rest: number) => {
    const i = a * 3, j = b * 3, X = p[j] - p[i], Y = p[j + 1] - p[i + 1], Z2 = p[j + 2] - p[i + 2], d = Math.sqrt(X * X + Y * Y + Z2 * Z2) || 1e-4; if (d < rest * 0.98 && rest > 0) return; // cloth pulls, it does not push
    const wa = pin[a] || a === held ? 0 : 1, wb = pin[b] || b === held ? 0 : 1, w = wa + wb; if (!w) return; const f = (d - rest) / d / w;
    p[i] += X * f * wa; p[i + 1] += Y * f * wa; p[i + 2] += Z2 * f * wa; p[j] -= X * f * wb; p[j + 1] -= Y * f * wb; p[j + 2] -= Z2 * f * wb;
  };
  const step = () => {
    t += 1 / 60; const R = Math.max(70, cw / 11);
    for (let k = 0; k < N; k++) {
      const i = k * 3; if (pin[k]) { p[i] = q[i]; p[i + 1] = q[i + 1]; continue; }
      if (k === held) { p[i] += (mx - p[i]) * 0.5; p[i + 1] += (my - p[i + 1]) * 0.5; p[i + 2] += (90 - p[i + 2]) * 0.2; q[i] = p[i]; q[i + 1] = p[i + 1]; q[i + 2] = p[i + 2]; continue; }
      const X = p[i], Y = p[i + 1], Z = p[i + 2], u = uv[k * 2], v = uv[k * 2 + 1], dX = X - mx, dY = Y - my, r = Math.exp(-(dX * dX + dY * dY) / (R * R)), sp = Math.min(30, Math.hypot(vx, vy));
      const wind = still ? 0 : (Math.sin(t * 0.9 + u * 7) * 0.05 + Math.sin(t * 1.7 - u * 11 + v * 4) * 0.035) * v;
      p[i] += (X - q[i]) * 0.985 + vx * r * 0.035; p[i + 1] += (Y - q[i + 1]) * 0.985 + 0.24 + vy * r * 0.02; p[i + 2] += (Z - q[i + 2]) * 0.975 + wind - r * sp * 0.16 - Z * 0.0006;
      q[i] = X; q[i + 1] = Y; q[i + 2] = Z;
    }
    for (let it = 0; it < 7; it++) for (let j = 0; j <= GY; j++) for (let i = 0; i <= GX; i++) { const k = at(i, j); if (i < GX) link(k, k + 1, dx); if (j < GY) link(k, k + GX + 1, dy); }
    vx *= 0.8; vy *= 0.8;
  };
  const draw = () => {
    for (let j = 0; j <= GY; j++) for (let i = 0; i <= GX; i++) { const l = at(Math.max(0, i - 1), j) * 3, r = at(Math.min(GX, i + 1), j) * 3, u = at(i, Math.max(0, j - 1)) * 3, d = at(i, Math.min(GY, j + 1)) * 3, k = at(i, j) * 3, ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[d] - p[u], by = p[d + 1] - p[u + 1], bz = p[d + 2] - p[u + 2]; n[k] = ay * bz - az * by; n[k + 1] = az * bx - ax * bz; n[k + 2] = ax * by - ay * bx; }
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); upP(); upN(); gl.uniform2f(uV, W, H);
    const c = hot % cols, r = Math.floor(hot / cols); gl.uniform4f(uHot, hot < 0 ? 2 : c / cols, r / rows, hot < 0 ? 2 : (c + 1) / cols, (r + 1) / rows); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_INT, 0);
  };
  const nearest = () => { let b = -1, bd = (dx * 2.2) ** 2; for (let k = 0; k < N; k++) { const s = 1 + p[k * 3 + 2] / 1100, X = W / 2 + (p[k * 3] - W / 2) * s - mx, Y = H * 0.42 + (p[k * 3 + 1] - H * 0.42) * s - my, d = X * X + Y * Y; if (d < bd) { bd = d; b = k; } } return b; };
  const point = () => {
    const k = nearest(), i = k < 0 ? -1 : Math.min(rows - 1, Math.floor(uv[k * 2 + 1] * rows)) * cols + Math.min(cols - 1, Math.floor(uv[k * 2] * cols)); hot = i < list.length ? i : -1;
    canvas.classList.toggle('over', hot >= 0); tag.classList.toggle('on', i >= 0 && held < 0);
    if (i >= 0) { const a = list[i]; tag.textContent = a ? a.dataset.title! : 'Not written yet'; if (a) { const s = document.createElement('span'); s.textContent = a.dataset.line!; tag.append(s); } tag.style.transform = `translate(${Math.min(W - 300, Math.max(8, mx + 18))}px, ${Math.min(H - 90, my + 20)}px)`; }
  };
  canvas.addEventListener('pointermove', (e) => { const b = canvas.getBoundingClientRect(), X = e.clientX - b.left, Y = e.clientY - b.top; if (mx > -1e3) { vx = X - mx; vy = Y - my; moved += Math.abs(vx) + Math.abs(vy); } mx = X; my = Y; point(); if (still) draw(); });
  canvas.addEventListener('pointerdown', (e) => { const b = canvas.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; vx = vy = 0; moved = 0; if (!still && e.pointerType === 'mouse') { held = nearest(); canvas.classList.toggle('held', held >= 0); canvas.setPointerCapture(e.pointerId); } point(); });
  const drop = () => { held = -1; canvas.classList.remove('held'); };
  canvas.addEventListener('pointerup', () => { drop(); if (moved < 8 && hot >= 0) location.href = list[hot].href; }); canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('pointerleave', () => { drop(); mx = my = -1e4; hot = -1; tag.classList.remove('on'); if (still) draw(); });
  for (let i = 0; i < (still ? 160 : 40); i++) step();
  let seen = true, raf = 0; const loop = () => { if (!seen || document.hidden) { raf = 0; return; } step(); draw(); raf = requestAnimationFrame(loop); };
  if (still) draw(); else { new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) loop(); }).observe(canvas); document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) loop(); }); loop(); }
  let was = W; addEventListener('resize', () => { if (Math.abs(canvas.clientWidth - was) < 2) return; was = canvas.clientWidth; size(); reset(); upload(); if (still) { for (let i = 0; i < 160; i++) step(); draw(); } });
}
