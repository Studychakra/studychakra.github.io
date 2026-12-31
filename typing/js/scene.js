// The desk in 3D: a real keyboard and two human hands that type on it. Drawn with WebGL, without a library.
// Everything is measured in millimetres: x to the right, y away from the typist, z up from the top of the keys.
import { ROWS, reach, NAME } from './keyboard.js';
import { mesh } from './hand-mesh.js';

const U = 19.05, HIGH = 9, W = 15 * U, H = 5 * U, DESK = -HIGH - 9;
const FINGERS = ['thumb', 'first', 'middle', 'ring', 'little'], BASE = { thumb: 1, first: 5, middle: 10, ring: 15, little: 20 };
const HOME = { Left: { little: 'a', ring: 's', middle: 'd', first: 'f' }, Right: { little: ';', ring: 'l', middle: 'k', first: 'j' } };
const COLOUR = { little: [.86, .24, .16], ring: [.1, .62, .42], middle: [.27, .37, .95], first: [.93, .66, .08], none: [.62, .64, .72] };
const REST = { first: -1.5, middle: 3.5, ring: 1.5, little: -5.5 }, LONG = { thumb: 11, first: 10.5, middle: 11, ring: 10.5, little: 9.5 }, PAD = { thumb: 9, first: 6.6, middle: 6.8, ring: 6.4, little: 5.6 };

// ---------- small vector and matrix helpers ----------
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], size = a => Math.hypot(...a), unit = a => { const l = size(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const turn = (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), x = cross(k, v), d = dot(k, v) * (1 - c); return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d]; };
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const look = (eye, at, up) => { const z = unit(sub(eye, at)), x = unit(cross(up, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]); };
const frame = (d, up) => { const f = unit(d), r = unit(cross(f, up)); return [r, f, cross(r, f)]; };                      // right, along, up

// ---------- the keyboard ----------
const EXTRA = [[['Ctrl', 1.25], ['Fn', 1], ['Win', 1], ['Alt', 1], [' ', 6.25], ['Alt', 1.25], ['Menu', 1], ['Ctrl', 2.25]]];
export const PLACE = {};
const KEYS = [];
ROWS.slice(0, 4).forEach((row, i) => { let x = 0; for (const [a, b, w = 1] of row) { KEYS.push({ k: a, b, x: x * U, w: w * U, y: (4 - i) * U }); x += w; } });
{ let x = 0; for (const [a, w] of EXTRA[0]) { KEYS.push({ k: a === ' ' ? ' ' : `${a}${x < 5 ? 'L' : 'R'}`, name: a, x: x * U, w: w * U, y: 0 }); x += w; } }
KEYS.forEach((k, i) => { k.i = i; PLACE[k.k] = [k.x + k.w / 2, k.y + U / 2]; });

function keycaps() {
  const v = [], ix = [];                                                                        // x y z, nx ny nz, key
  const ring = (k, inset, z, r, nz, flat) => {                                                   // one rounded outline of a key
    const x0 = k.x + inset, x1 = k.x + k.w - inset, y0 = k.y + inset * .8, y1 = k.y + U - inset * 1.1, at = v.length / 7;
    for (const [cx, cy, a0] of [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2], [x1 - r, y0 + r, 3]]) for (let j = 0; j <= 5; j++) { const a = (a0 + j / 5) * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), h = flat ? 0 : Math.sqrt(1 - nz * nz); v.push(cx + c * r, cy + s * r, z, c * h, s * h, nz, k.i); }
    return at;
  };
  for (const k of KEYS) {
    const L = [ring(k, .5, -HIGH, 1.6, .15), ring(k, 1.9, -1.3, 2.4, .28), ring(k, 2.2, -.45, 2.4, .62), ring(k, 2.75, 0, 2.2, .93), ring(k, 3.6, 0, 1.8, 1, true)];
    for (let l = 0; l < L.length - 1; l++) for (let j = 0; j < 24; j++) { const a = L[l] + j, b = L[l] + (j + 1) % 24, c = L[l + 1] + j, d = L[l + 1] + (j + 1) % 24; ix.push(a, b, d, a, d, c); }
    for (let j = 1; j < 23; j++) ix.push(L[4], L[4] + j, L[4] + j + 1);
  }
  return { v: new Float32Array(v), ix: new Uint16Array(ix) };
}
// The letters are drawn once on a flat picture that is laid over the keys
function letters(gl) {
  const c = document.createElement('canvas'), s = 2048 / W; c.width = 2048; c.height = Math.round(H * s); const x = c.getContext('2d'), font = getComputedStyle(document.body).fontFamily;
  x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.scale(s, s); x.fillStyle = '#fff'; x.textBaseline = 'middle';
  for (const k of KEYS) {
    const cx = k.x + k.w / 2, cy = H - k.y - U / 2, n = k.name ?? NAME[k.k] ?? k.k; if (k.k === ' ') continue; x.textAlign = 'center';
    if (n.length > 1) { x.font = `600 3.9px ${font}`; x.textAlign = 'left'; x.fillText(n, k.x + 4.6, cy + .2); }
    else if (k.b && k.b.toLowerCase() !== k.k) { x.font = `600 5.4px ${font}`; x.fillText(k.b, cx, cy - 3); x.fillText(k.k, cx, cy + 3); }
    else { x.font = `650 8.4px ${font}`; x.fillText(n.toUpperCase(), cx, cy + .4); }
    if (k.k === 'f' || k.k === 'j') x.fillRect(cx - 2.2, cy + 4.6, 4.4, .75);
  }
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t;
}

// ---------- the hand ----------
let HAND = null;
function hand() {
  if (HAND) return HAND;
  const m = mesh(), P = [], N = [], J = [], B = []; let T = m.index;
  for (let i = 0; i < m.count; i++) { P.push([m.pos[i * 3] / 100, m.pos[i * 3 + 1] / 100, m.pos[i * 3 + 2] / 100]); N.push(unit([m.nor[i * 3], m.nor[i * 3 + 1], m.nor[i * 3 + 2]])); J.push([...m.joint.subarray(i * 4, i * 4 + 4)]); B.push([...m.weight.subarray(i * 4, i * 4 + 4)].map(w => w / 255)); }
  // Each triangle is cut in four and rounded along the normals, so that no corners show at the edge of a finger
  const mid = new Map(), half = (a, b) => {
    const key = a < b ? a * 65536 + b : b * 65536 + a; let i = mid.get(key); if (i != null) return i;
    const m = add(P[a], P[b]).map(v => v / 2), pa = add(m, N[a], -dot(sub(m, P[a]), N[a])), pb = add(m, N[b], -dot(sub(m, P[b]), N[b])), w = {}; for (const q of [a, b]) J[q].forEach((j, k) => { w[j] = (w[j] || 0) + B[q][k] / 2; });
    const top = Object.entries(w).sort((x, y) => y[1] - x[1]).slice(0, 4), s = top.reduce((t, x) => t + x[1], 0); while (top.length < 4) top.push([0, 0]);
    i = P.push(add(m, add(add(pa, pb).map(v => v / 2), m, -1), .72)) - 1; N.push(unit(add(N[a], N[b]))); J.push(top.map(x => +x[0])); B.push(top.map(x => x[1] / s)); mid.set(key, i); return i;
  };
  const out = []; for (let i = 0; i < T.length; i += 3) { const [a, b, c] = [T[i], T[i + 1], T[i + 2]], x = half(a, b), y = half(b, c), z = half(c, a); out.push(a, x, z, x, b, y, z, y, c, x, y, z); }
  // For the nails and the folds of the skin: where each point lies on its own finger
  const rest = m.at.map((p, i) => { const f = FINGERS.find(f => i >= BASE[f] && i < BASE[f] + (f === 'thumb' ? 4 : 5)), end = f && i === BASE[f] + (f === 'thumb' ? 3 : 4), d = !f ? [0, 1, 0] : end ? sub(p, m.at[i - 1]) : sub(m.at[i + 1], p); return frame(d, m.up[i]); });
  const V = new Float32Array(P.length * 16);
  P.forEach((p, i) => {
    const j = J[i][B[i].indexOf(Math.max(...B[i]))]; let along = -99, side = 0, back = 0, kind = 0;
    if (j) { const f = FINGERS.findIndex((f, q) => j >= BASE[f] && j < (q < 4 ? BASE[FINGERS[q + 1]] : 25)), last = BASE[FINGERS[f]] + (f ? 3 : 2), o = m.at[last], [r, a, u] = rest[last], d = sub(p, o); along = dot(d, a); side = dot(d, r); kind = f + 1; back = dot(N[i], u); }
    V.set([...p, ...N[i], J[i][0] + J[i][1] * 32, J[i][2] + J[i][3] * 32, ...B[i], side, along, back, kind], i * 16);
  });
  return HAND = { V, T: new Uint16Array(out), at: m.at, rest };
}

// The sleeve of a shirt around the wrist. It moves with the hand like the wrist itself.
function sleeve() {
  const v = [], ix = [], n = 40, X = -9.3, Z = 37, put = (y, a, b, ny, inner) => { for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), l = Math.hypot(c / a, s / b), k = Math.sqrt(1 - ny * ny) * (inner ? -1 : 1); v.push(X + c * a + (y + 60) * .02, y, Z + s * b, c / a / l * k, ny, s / b / l * k, 0, 0, 1, 0, 0, 0, t * 30, y, 0, 0); } };
  put(-76, 29, 25, 0, true); put(-67, 31, 27, .5, true); put(-66, 32, 28, .95); put(-66.6, 33, 29, .4); put(-69, 33.4, 29.4, 0); put(-91, 34.4, 30, 0); put(-91.8, 33.8, 29.4, -.3); put(-93, 35, 30.4, .3); put(-118, 38, 33, .06); put(-430, 56, 46, .05);
  for (let l = 0; l < 9; l++) for (let i = 0; i < n; i++) { const a = l * n + i, b = l * n + (i + 1) % n; ix.push(a, b, b + n, a, b + n, a + n); }
  return { v: new Float32Array(v), ix: new Uint16Array(ix) };
}

// ---------- shaders ----------
const LIGHT = unit([-.42, .5, 1]);
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
`;
const VERT = `${HEAD}
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 j; layout(location=3) in vec4 w; layout(location=4) in vec4 f; layout(location=5) in float key;
uniform mat4 cam, sun; uniform int kind; uniform vec4 bone[75]; uniform float down[${KEYS.length}]; uniform vec4 tint[${KEYS.length}];
out vec3 P, Nn, R; out vec4 S, F; flat out vec4 T; out float D;
void main() {
  vec3 q = p, m = n; T = vec4(0.); D = 0.; R = p; F = f;
  if (kind == 1) { int k = int(key + .5); q.z -= down[k]; T = tint[k]; D = down[k]; }
  if (kind == 2 || kind == 4) {
    ivec4 b = ivec4(int(j.x) % 32, int(j.x) / 32, int(j.y) % 32, int(j.y) / 32); vec4 a0 = vec4(0.), a1 = a0, a2 = a0;
    for (int i = 0; i < 4; i++) { a0 += bone[b[i] * 3] * w[i]; a1 += bone[b[i] * 3 + 1] * w[i]; a2 += bone[b[i] * 3 + 2] * w[i]; }
    q = vec3(dot(a0, vec4(p, 1.)), dot(a1, vec4(p, 1.)), dot(a2, vec4(p, 1.))); m = vec3(dot(a0.xyz, n), dot(a1.xyz, n), dot(a2.xyz, n));
  }
  P = q; Nn = normalize(m); S = sun * vec4(q, 1.); S.xyz = S.xyz * .5 + .5; gl_Position = cam * vec4(q, 1.);
}`;
const FRAG = `${HEAD}
in vec3 P, Nn, R; in vec4 S, F; flat in vec4 T; in float D; out vec4 o;
uniform int kind; uniform float flip; uniform vec3 eye, L; uniform sampler2DShadow dark; uniform sampler2D abc; uniform float night; uniform vec4 nail[6]; uniform vec3 skin, joint[4];
float cord(vec2 p) { float h = 0.; for (int i = 0; i < 4; i++) { vec2 a = joint[i].xy, b = mix(vec2(-10., -62.), a, .28), d = b - a; float t = clamp(dot(p - a, d) / dot(d, d), 0., 1.), q = length(p - a - d * t); h += exp(-q * q / 14.) * smoothstep(0., .15, t) * (1. - t) * .5; q = length((p - a - vec2(0., 1.)) * vec2(1., .8)); h += exp(-q * q / 42.) * 1.1; } return h; }
float h1(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
float lit(float bias) { float s = 0.; for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) s += texture(dark, vec3(S.xy + vec2(x, y) * .0011, S.z - bias)); return s / 25.; }
float ggx(vec3 N, vec3 H, float r) { float a = r * r, d = max(dot(N, H), 0.); d = d * d * (a * a - 1.) + 1.; return a * a / (3.14159 * d * d); }
void main() {
  vec3 N = normalize(Nn), V = normalize(eye - P), glow = normalize(vec3(142., 330., 150.) - P); vec3 c; float day = mix(1., .5, night);
  vec3 sunc = vec3(1.08, .98, .86) * day, sky = vec3(.8, .87, 1.) * .55 * mix(1., .55, night), warm = vec3(.42, .33, .27) * .5 * day, scr = vec3(.62, .74, 1.) * mix(.35, .6, night);
  if (kind == 0) {                                                                                 // the desk
    float y = P.y * .012 + noise(vec3(P.xy * vec2(.006, .02), 2.)) * 1.6, g = noise(vec3(P.x * .012, P.y * .5, 1.)) * .5 + noise(vec3(P.x * .03, P.y * 1.7, 7.)) * .3 + noise(vec3(P.x * .004, y * 9., 3.)) * .5;
    g = mix(g, noise(vec3(P.x * .02, P.y * 2.6 + sin(P.x * .01) * 3., 4.)), .5); vec3 a = mix(vec3(.17, .085, .04), vec3(.36, .205, .105), smoothstep(.2, .85, g)); a *= mix(1., .55, night);
    float s = lit(.002), edge = length(max(abs(P.xy - vec2(${(W / 2).toFixed(1)}, ${(H / 2).toFixed(1)})) - vec2(${(W / 2 + 6).toFixed(1)}, ${(H / 2 + 6).toFixed(1)}), 0.)), ao = 1. - .55 * exp(-edge * .11);
    vec3 h = normalize(L + V), h2 = normalize(glow + V); c = a * (sunc * s * .85 + sky * .8 * ao + scr * .35);
  } else if (kind == 1 || kind == 3) {                                                             // keys and their frame
    vec3 a = kind == 3 ? vec3(.014, .015, .018) : vec3(.028, .030, .036); float r = kind == 3 ? .42 : .52, s = lit(.0025), ao = kind == 1 ? smoothstep(-${HIGH.toFixed(1)}, -.5, P.z + D) * .85 + .15 : 1., shine = 0.;
    vec3 add = vec3(0.);
    if (kind == 1) {
      vec2 uv = R.xy / vec2(${W.toFixed(2)}, ${H.toFixed(2)}); float t = texture(abc, uv).r * smoothstep(.75, .98, N.z), on = floor(T.a), bar = fract(T.a) * 2.;
      a = mix(a, T.rgb, on); a += (noise(R * 9.) - .5) * .012; a = mix(a, on > .5 ? vec3(.05, .05, .12) : vec3(.93, .94, .97), t);
      float ky = mod(R.y, ${U.toFixed(2)}), strip = smoothstep(2.1, 2.6, ky) * (1. - smoothstep(3.4, 3.9, ky)) * step(.1, bar) * (1. - on); a = mix(a, T.rgb, strip * step(-1.6, R.z)); add = T.rgb * on * .05 + T.rgb * strip * .1;
    }
    vec3 h = normalize(L + V), h2 = normalize(glow + V); float f = .04 + .96 * pow(1. - max(dot(N, V), 0.), 5.);
    c = a * (sunc * max(dot(N, L), 0.) * s * 1.25 + (sky * (.5 + .5 * N.z) + scr * max(dot(N, glow), 0.) * .6) * ao) + (ggx(N, h, r) * s * sunc * .035 + ggx(N, h2, r + .06) * scr * .07 + f * sky * .25) * ao + add;
  } else if (kind == 4) {                                                                          // the sleeve
    vec2 u = vec2(F.x * 1.9, F.y * 1.6); float t = .5 + .25 * sin(u.x * 3.1) * sin(u.y * 3.1), stitch = smoothstep(.35, .1, abs(F.y + 88.5)) * step(.4, fract(F.x * .55)); vec3 a = mix(vec3(.30, .42, .62), vec3(.42, .55, .74), t) * (.86 + .2 * noise(R * .08)); a *= 1. - stitch * .4;
    float wave = noise(vec3(R.x * .05, R.y * .09, R.z * .05)); N = normalize(N + (vec3(noise(R * .07 + 3.), noise(R * .07 + 9.), noise(R * .07 + 5.)) - .5) * .5); float s = lit(.004), low = smoothstep(-20., 40., P.z);
    c = a * (sunc * max(dot(N, L), 0.) * s * 1.1 + mix(warm, sky, .5 + .5 * N.z) * (.5 + .5 * low) + scr * max(dot(N, glow), 0.) * .3) * (.92 + .12 * wave);
  } else {                                                                                         // skin
    int fi = int(F.w + .5); float al = F.y, sd = F.x, top = smoothstep(-.1, .35, F.z);
    // fine lines, pores and the folds over the finger joints
    vec3 q = R * 1.15; float e = .35, n0 = noise(q * 1.9) * .6 + noise(q * 4.3) * .4; vec3 g = vec3(noise((q + vec3(e, 0, 0)) * 1.9) * .6 + noise((q + vec3(e, 0, 0)) * 4.3) * .4, noise((q + vec3(0, e, 0)) * 1.9) * .6 + noise((q + vec3(0, e, 0)) * 4.3) * .4, noise((q + vec3(0, 0, e)) * 1.9) * .6 + noise((q + vec3(0, 0, e)) * 4.3) * .4) - n0; N = normalize(N - (g - dot(g, N) * N) * .3);
    if (F.z > 0.) { float c0 = cord(R.xy); vec2 t = vec2(cord(R.xy + vec2(.6, 0.)), cord(R.xy + vec2(0., .6))) - c0; N = normalize(N - (vec3(flip, 0., 0.) * t.x + vec3(0., 1., 0.) * t.y) * smoothstep(.0, .5, F.z) * .9); }
    float fold = 0., red = 0., pip = fi == 1 ? -30. : fi == 5 ? -20. : -26.; if (fi > 0) {
      float wob = noise(R * .5) * 1.6; for (int i = 0; i < 2; i++) { float at = i == 0 ? 0. : pip, d = al - at, span = i == 0 ? 2.1 : 3.4; fold += exp(-d * d / (span * span)) * smoothstep(.55, .95, sin((d + wob) * (i == 0 ? 3.2 : 2.5)) * .5 + .5) * (.45 + .55 * top); red += exp(-d * d / 40.) * (.2 + .6 * top); }
      red += smoothstep(8., 20., al) * .7; }
    for (int i = 0; i < 4; i++) { float q = length(R.xy - joint[i].xy); red += exp(-q * q / 60.) * .55 * step(0., F.z); }
    vec3 a = skin * mix(vec3(1.), vec3(1.02, .76, .70), clamp(red, 0., 1.) * .8); a *= .9 + .1 * noise(R * .1) + .1 * noise(R * .5) - fold * .3; float r = .52, sp = .02;
    // the nail
    float half_ = fi == 1 ? 6.6 : fi == 5 ? 4.3 : 5.1, from = fi == 1 ? 10. : fi == 5 ? 6.6 : 8.2, to = fi == 1 ? 24.5 : fi == 5 ? 16.8 : 20.6, mask = 0.;
    if (F.z > .02 && fi > 0) { vec2 u = vec2(sd / half_, (al - (from + to) * .5) / ((to - from) * .5)); float d = pow(pow(abs(u.x), 3.) + pow(abs(u.y), 3.2), 1. / 3.1); mask = 1. - smoothstep(.93, 1., d); float rim = smoothstep(.86, .97, d) * (1. - smoothstep(1., 1.14, d));
      a *= 1. - rim * .28; vec4 col = nail[fi]; float moon = smoothstep(.25, .1, length(u - vec2(0., -1.02)) - .3), tip = smoothstep(.72, .82, u.y); vec3 na = mix(vec3(.86, .60, .52) * (.6 + skin.r * .55), vec3(.95, .86, .8), max(moon * .35, tip * .4)); na = mix(na, col.rgb, col.a); a = mix(a, na, mask); r = mix(r, .2, mask); sp = mix(sp, .05, mask); }
    float s = lit(.0035), d = dot(N, L); vec3 wrap = vec3(smoothstep(-.42, 1., d), smoothstep(-.2, 1., d), smoothstep(-.13, 1., d)); vec3 sh = mix(vec3(.34, .16, .12) * max(0., .5 + d * .5), vec3(1.), s);
    float low = smoothstep(-6., 34., P.z), ao = .42 + .58 * low; ao *= .72 + .28 * smoothstep(-.8, .6, N.z); vec3 h = normalize(L + V), h2 = normalize(glow + V); float f = pow(1. - max(dot(N, V), 0.), 4.);
    c = a * (sunc * wrap * sh * 1.35 + mix(warm, sky, .5 + .5 * N.z) * ao * 1.05 + scr * max(dot(N, glow) * .7 + .3, 0.) * .42 * ao);
    c += ggx(N, h, r) * s * sunc * sp * 1.5 + ggx(N, h2, r + .04) * scr * sp * ao + f * (sky * .22 + scr * .14) * ao + a * vec3(.5, .13, .07) * f * .3;
  }
  c = c / (1. + max(max(c.r, c.g), c.b) * .22) * 1.05; o = vec4(pow(c, vec3(1. / 2.2)), 1.);
}`;
const SHADE = `${HEAD}out vec4 o; void main() { o = vec4(1.); }`;

function program(gl, vs, fs) {
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getAttachedShaders(p).map(x => gl.getShaderInfoLog(x)).join('') || 'link');
  const at = {}; return { p, u: n => at[n] ??= gl.getUniformLocation(p, n) };
}

// ---------- the pose of one hand: rows of a 3 x 4 matrix for each joint ----------
// at: where the hand stands, tips: where each finger touches. The right hand is worked out as a left one in a mirror.
const YAW = -.25, PITCH = .08, ROLL = .06, tilt = v => turn(turn(turn(v, [0, 1, 0], ROLL), [1, 0, 0], PITCH), [0, 0, 1], YAW);
const stand = (h, at, i) => add(tilt(sub(h.at[i], h.at[11])), at), SPAN = {};
const span = (h, f) => SPAN[f] ||= [0, 1].reduce((t, k) => t + size(sub(h.at[BASE[f] + 2 + k], h.at[BASE[f] + 1 + k])), size(sub(h.at[BASE[f] + 4], h.at[BASE[f] + 3])) + LONG[f]);
function pose(h, at, tips, out) {
  const { at: P, rest } = h, ends = {};
  const set = (i, R, o) => { const r = rest[i]; for (let a = 0; a < 3; a++) { const row = [0, 1, 2].map(b => R[0][a] * r[0][b] + R[1][a] * r[1][b] + R[2][a] * r[2][b]); out.set([...row, o[a] - dot(row, P[i])], i * 12 + a * 4); } };
  for (const i of [0, 5, 10, 15, 20]) set(i, rest[i].map(tilt), stand(h, at, i));
  for (const f of FINGERS) {
    const thumb = f === 'thumb', b = BASE[f] + 1, n = thumb ? 2 : 3, tip = tips[f], pole = thumb ? tilt([.6, -.42, .68]) : unit(add([0, 0, 1], tilt([0, 0, 1]), .6)), len = k => size(sub(P[b + k + 1], P[b + k]));
    let base = stand(h, at, b);
    if (thumb) { const o = stand(h, at, 1), d = unit(add(tilt(rest[1][1]), unit(sub(tip, o)), .55)), side = unit(cross(d, pole)); set(1, [side, d, cross(side, d)], o); base = add(o, d, size(sub(P[2], P[1]))); }
    const L = Array.from({ length: n - 1 }, (_, k) => len(k)); L.push(len(n - 1) + LONG[f]);
    const v = sub(tip, base), want = Math.min(size(v), L.reduce((x, y) => x + y) * .998), d = unit(v), side = unit(cross(d, pole)), k3 = thumb ? .5 : .36;
    const chain = a => { let ang = 0, x = 0, y = 0; for (let k = 0; k < n; k++) { if (k) ang -= k === 1 ? a : a * k3; x += L[k] * Math.cos(ang); y += L[k] * Math.sin(ang); } return [x, y]; };
    let lo = 0, hi = 2; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (Math.hypot(...chain(m)) > want) lo = m; else hi = m; }
    const bend = (lo + hi) / 2, c = chain(bend); let o = base, ang = Math.atan2(-c[1], c[0]);
    for (let k = 0; k < n; k++) { if (k) ang -= k === 1 ? bend : bend * k3; const dir = turn(d, side, ang), R = [side, dir, cross(side, dir)]; set(b + k, R, o); if (k === n - 1) set(b + n, R, add(o, dir, len(k))); o = add(o, dir, L[k]); }
    ends[f] = o;
  }
  return ends;
}

// ---------- the scene ----------
export function scene(kb, { top: top_ = .06, onSlow } = {}) {
  const cv = document.createElement('canvas'); cv.className = 'desk3d'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' }); if (!gl) return null;
  let A, Z, tex, H3; try { A = program(gl, VERT, FRAG); Z = program(gl, VERT, SHADE); H3 = hand(); } catch (e) { console.warn('3D keyboard is off:', e.message); return null; }
  tex = letters(gl); document.fonts?.ready.then(() => { if (!gl.isContextLost()) { gl.deleteTexture(tex); tex = letters(gl); go(); } });
  const buffer = (data, t = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, data, gl.STATIC_DRAW); return b; };
  const shape = (v, ix, stride, list) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); buffer(v); buffer(ix, gl.ELEMENT_ARRAY_BUFFER); for (const [i, n, o] of list) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, o * 4); } gl.bindVertexArray(null); return { a, n: ix.length }; };
  const K = keycaps(), keys = shape(K.v, K.ix, 7, [[0, 3, 0], [1, 3, 3], [5, 1, 6]]), skin = shape(H3.V, H3.T, 16, [[0, 3, 0], [1, 3, 3], [2, 2, 6], [3, 4, 8], [4, 4, 12]]);
  const cuff = sleeve(), arm = shape(cuff.v, cuff.ix, 16, [[0, 3, 0], [1, 3, 3], [2, 2, 6], [3, 4, 8], [4, 4, 12]]);
  const box = (x0, y0, x1, y1, z0, z1, r) => {                                                       // a rounded box: the frame of the keyboard
    const v = [], ix = [], ring = (g, z, nz) => { for (const [cx, cy, a0] of [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2], [x1 - r, y0 + r, 3]]) for (let j = 0; j <= 7; j++) { const a = (a0 + j / 7) * Math.PI / 2, h = Math.sqrt(1 - nz * nz); v.push(cx + Math.cos(a) * (r + g), cy + Math.sin(a) * (r + g), z, Math.cos(a) * h, Math.sin(a) * h, nz); } };
    ring(0, z0, 0); ring(0, z1 - 1.6, .1); ring(-.5, z1 - .5, .7); ring(-1.6, z1, 1); for (let l = 0; l < 3; l++) for (let j = 0; j < 32; j++) { const a = l * 32 + j, b = l * 32 + (j + 1) % 32; ix.push(a, b, b + 32, a, b + 32, a + 32); } for (let j = 1; j < 31; j++) ix.push(96, 96 + j, 97 + j);
    return shape(new Float32Array(v), new Uint16Array(ix), 6, [[0, 3, 0], [1, 3, 3]]);
  };
  const body = box(-7, -7, W + 7, H + 8, DESK, -HIGH + 2.5, 6), desk = shape(new Float32Array([-900, -500, DESK, 0, 0, 1, 1200, -500, DESK, 0, 0, 1, 1200, 1600, DESK, 0, 0, 1, -900, 1600, DESK, 0, 0, 1]), new Uint16Array([0, 1, 2, 0, 2, 3]), 6, [[0, 3, 0], [1, 3, 3]]);
  // shadows
  const SZ = 1536, depth = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, depth); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SZ, SZ);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const C = [W / 2, H / 2 - 30, 0], sunv = look(add(C, LIGHT, 400), C, [0, 1, 0]), sun = mul(new Float32Array([1 / 215, 0, 0, 0, 0, 1 / 175, 0, 0, 0, 0, -2 / 700, 0, 0, 0, -50 / 350 - 1, 1]), sunv);

  // The camera: the eyes of the typist, high enough to see the letters between the fingers
  const eye = [W / 2, -140, 580], view = look(eye, [W / 2, H / 2 - 8, 0], [0, 1, 0]); let cam = null, wide = 0, tall = 0, scale = 1;
  const flat = p => { const c = [0, 1, 2, 3].map(r => cam[r] * p[0] + cam[4 + r] * p[1] + cam[8 + r] * p[2] + cam[12 + r]); return [(c[0] / c[3] * .5 + .5) * wide, (.5 - c[1] / c[3] * .5) * tall]; };
  const fit = () => {
    wide = cv.clientWidth; tall = cv.clientHeight; if (!wide || !tall) return false; const px = Math.min(devicePixelRatio || 1, 2) * scale; cv.width = Math.round(wide * px); cv.height = Math.round(tall * px);
    const n = 100, f = 3000, asp = wide / tall, base = new Float32Array([1, 0, 0, 0, 0, asp, 0, 0, 0, 0, -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0]); cam = mul(base, view);
    const a = flat([-9, H / 2, 0]), b = flat([W + 9, H / 2, 0]), s = .965 * wide / (b[0] - a[0]);                                                // the keyboard fills the width
    base[0] *= s; base[5] *= s; cam = mul(base, view); const top = flat([W / 2, H + 9, -4])[1], want = wide * top_; base[9] = 2 * (want - top) / tall; cam = mul(base, view);
    return true;
  };

  // ---------- movement ----------
  const spot = { Left: {}, Right: {} }, palm = {}, mirror = p => [W - p[0], p[1], p[2]];
  for (const h of ['Left', 'Right']) {
    const s = h === 'Left' ? 1 : -1; for (const f in HOME[h]) { const [x, y] = PLACE[HOME[h][f]]; spot[h][f] = [x, y + REST[f], PAD[f]]; }
    spot[h].thumb = [spot[h].first[0] + s * 21, PLACE[' '][1] + 2, PAD.thumb];
    palm[h] = [(spot[h].middle[0] + spot[h].first[0]) / 2 - s * 5, spot[h].middle[1] - 71, 27];
  }
  const start = h => { const g = { palm: [...palm[h]] }; for (const f of FINGERS) g[f] = [...spot[h][f]]; return g; };
  let want = [], goal = { Left: start('Left'), Right: start('Right') }, cur = structuredClone(goal), tap = {}, tau = 45, raf = 0, last = 0, shown = true, press = new Float32Array(KEYS.length), dirty = true, dead = false, slow = [], busyNow = false;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches, bones = { Left: new Float32Array(300), Right: new Float32Array(300) }, tips = {};
  const aim = () => {
    for (const h of ['Left', 'Right']) {
      const g = start(h), w = want.find(x => x[0] === h && PLACE[x[2]]);
      if (w && w[1] !== 'thumb') {
        const s = h === 'Left' ? 1 : -1; let [x, y] = PLACE[w[2]]; const k = KEYS.find(k => k.k === w[2]); if (k.w > U * 1.3) x += s * (k.w / 2 - U * .55) * (w[2] === 'Enter' || w[2].startsWith('Shift') || w[2] === 'Backspace' ? 1 : 0);      // a wide key is hit near the hand
        const t = [x, y + REST[w[1]], PAD[w[1]]], d = sub(t, spot[h][w[1]]), len = Math.hypot(d[0], d[1]), m = len ? (len * .2 + Math.max(0, len - 23) * .5) / len : 0; g.palm = add(g.palm, [d[0] * m, d[1] * (d[1] < 0 ? Math.max(m, .75) : m), 0]);
        const o = len ? Math.max(0, len * m - 5) * .85 / len : 0; for (const f of FINGERS) g[f] = add(g[f], [d[0] * o, d[1] * o, o * 9]); g[w[1]] = t;
        // Too far for this finger: the whole hand goes along
        for (let i = 0; i < 4; i++) { const left = h === 'Left', q = left ? t : mirror(t), v = sub(q, stand(H3, left ? g.palm : mirror(g.palm), BASE[w[1]] + 1)), over = size(v) - span(H3, w[1]) * .985; if (over <= 0) break; const e = unit([v[0], v[1], 0]).map(a => a * over * 1.15); if (!left) e[0] = -e[0]; g.palm = add(g.palm, e); for (const f of FINGERS) if (f !== w[1]) g[f] = add(g[f], e, .6); }
        g.thumb = add(spot[h].thumb, sub(g.palm, palm[h]), .92);
      }
      goal[h] = g;
    }
  };
  const push = new Float32Array(KEYS.length), tint = new Float32Array(KEYS.length * 4), node = {}; for (const e of kb.querySelectorAll('.kk')) node[e.dataset.k] = e;
  const draw = () => {
    if (dead || gl.isContextLost() || !cam && !fit()) return;
    const night = document.documentElement.dataset.theme === 'dark' ? 1 : 0, now = performance.now();
    for (const h of ['Left', 'Right']) {
      const c = cur[h], g = goal[h], m = h === 'Left' ? p => p : mirror, t = {};
      for (const f of FINGERS) { const far = Math.hypot(g[f][0] - c[f][0], g[f][1] - c[f][1]), dip = tap[h + f] ? push_(h, f, now) : 0, on = want.some(w => w[0] === h && w[1] === f); t[f] = m(add(c[f], [0, 0, Math.min(9, far * .45) + (on ? 0 : .4) - dip])); }
      tips[h] = pose(H3, m(c.palm), t, bones[h]); if (h === 'Right') { for (const f in tips.Right) tips.Right[f] = mirror(tips.Right[f]); for (let i = 0; i < 25; i++) { const o = i * 12, b = bones.Right; for (let q = 0; q < 4; q++) b[o + q] = -b[o + q]; b[o + 3] += W; } }
    }
    KEYS.forEach((k, i) => {
      const e = node[k.k], c = e?.classList, f = e?.dataset.f; let col = COLOUR[f] || COLOUR.none, a = f ? .4 : 0; if (c?.contains('hit')) { col = [.12, .72, .5]; a += 1; } else if (c?.contains('miss')) { col = [.95, .3, .22]; a += 1; } else if (c?.contains('next')) { col = [1, .74, .12]; a += 1; }
      tint.set([...col, a], i * 4); push[i] = press[i];
    });
    const paint = (S, light) => {
      gl.useProgram(S.p); gl.uniformMatrix4fv(S.u('cam'), false, light ? sun : cam); gl.uniformMatrix4fv(S.u('sun'), false, sun); gl.uniform1fv(S.u('down'), push);
      if (!light) { gl.uniform4fv(S.u('tint'), tint); gl.uniform3fv(S.u('eye'), eye); gl.uniform3fv(S.u('L'), LIGHT); gl.uniform1f(S.u('night'), night); gl.uniform3f(S.u('skin'), .40, .195, .105); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, depth); gl.uniform1i(S.u('dark'), 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(S.u('abc'), 1); }
      const one = (s, kind) => { gl.uniform1i(S.u('kind'), kind); gl.bindVertexArray(s.a); gl.drawElements(gl.TRIANGLES, s.n, gl.UNSIGNED_SHORT, 0); };
      if (!light) one(desk, 0); one(body, 3); one(keys, 1);
      if (shown) for (const h of ['Left', 'Right']) { gl.frontFace(h === 'Left' ? gl.CCW : gl.CW); gl.uniform4fv(S.u('bone'), bones[h]); if (!light) { gl.uniform1f(S.u('flip'), h === 'Left' ? 1 : -1); gl.uniform3fv(S.u('joint'), [6, 11, 16, 21].flatMap(i => H3.at[i])); } if (!light) gl.uniform4fv(S.u('nail'), [0, 0, 0, 0, ...FINGERS.flatMap(f => { const on = want.some(w => w[0] === h && w[1] === f); return [...(COLOUR[f] || [1, .74, .12]), on ? .92 : 0]; })]); one(skin, 2); gl.frontFace(h === 'Left' ? gl.CW : gl.CCW); one(arm, 4); gl.frontFace(gl.CCW); }
    };
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SZ, SZ); gl.clear(gl.DEPTH_BUFFER_BIT); gl.cullFace(gl.FRONT); paint(Z, true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.cullFace(gl.BACK); gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); paint(A, false);
  };
  const push_ = (h, f, now) => { const left = tap[h + f] - now; return left > 0 ? 3.2 * Math.sin(Math.min(1, left / 110) * Math.PI) : 0; };
  const step = now => {
    raf = 0; if (dead || !cv.isConnected) return; const dt = Math.min(60, now - last), k = 1 - Math.exp(-dt / tau); if (busyNow && !globalThis.keep3d) {
      // A device that cannot keep up gets a smaller picture first, then the flat hands. The first frames do not count: the page is still loading then.
      slow.push(now - last); const n = slow.length, m = n > 8 ? slow.slice(3).sort((a, b) => a - b)[(n - 3) >> 1] : 0;
      if (m > 150 && onSlow) { onSlow(); return; } if (n > 24) { slow = []; if (m > 48) { if (scale > .6) { scale = scale === 1 ? .7 : .5; fit(); } else if (onSlow) { onSlow(); return; } } }
    } last = now; let far = 0;
    for (const h of ['Left', 'Right']) for (const f in cur[h]) for (const i of [0, 1, 2]) { const d = goal[h][f][i] - cur[h][f][i]; cur[h][f][i] += d * k; far = Math.max(far, Math.abs(d)); }
    let busy = false; for (const f in tap) { if (now > tap[f]) delete tap[f]; else busy = true; }
    KEYS.forEach((key, i) => { const c = node[key.k]?.classList, to = c?.contains('hit') || c?.contains('miss') ? 3.4 : 0; press[i] += (to - press[i]) * (1 - Math.exp(-dt / 22)); if (Math.abs(to - press[i]) > .05) busy = true; else press[i] = to; });
    if (far < .08) cur = structuredClone(goal); draw(); busyNow = far >= .08 || busy; if (busyNow) raf = requestAnimationFrame(step);
  };
  const go = () => { if (raf || dead || !cv.isConnected) return; if (!last || performance.now() - last > 100) last = performance.now() - 16; raf = requestAnimationFrame(step); };
  const move = () => { aim(); if (still()) cur = structuredClone(goal); go(); };
  const eyes = new MutationObserver(go); eyes.observe(kb, { subtree: true, attributes: true, attributeFilter: ['class'] }); eyes.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const quit = () => { if (dead) return; dead = true; eyes.disconnect(); seen.disconnect(); cancelAnimationFrame(raf); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
  const seen = new ResizeObserver(() => { if (!cv.isConnected) return quit(); if (fit()) draw(); }); seen.observe(cv);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!dead) { dead = true; onSlow?.(); } });
  aim(); cur = structuredClone(goal);
  return {
    canvas: cv, quit, point(c) { want = c == null ? [] : reach(c); move(); }, fingers(l) { want = l; move(); },
    tap(c) { for (const w of reach(c)) tap[w[0] + w[1]] = performance.now() + 110; go(); }, pace(ms) { tau = ms; }, show(v) { shown = v; go(); }, frame() { cam = null; fit(); draw(); },
    // For the tests: where a fingertip and a key are on the screen
    tip: (h, f) => flat(tips[h][f]), key: k => flat([...PLACE[k], 0]), settle() { aim(); cur = structuredClone(goal); draw(); }
  };
}
