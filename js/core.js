'use strict';
// ================= CORE: canvas, utilidades, input, texto, pixel painter =================
const W = 640, H = 480, TS = 32;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; }

const U = {
  clamp: (v, a, b) => v < a ? a : (v > b ? b : v),
  lerp: (a, b, t) => a + (b - a) * t,
  rand: (a, b) => a + Math.random() * (b - a),
  ri: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
  pick: a => a[Math.floor(Math.random() * a.length)],
  dist: (a, b, c, d) => Math.hypot(c - a, d - b),
  hash(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; },
  segDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
    let t = l2 ? ((px - x1) * dx + (py - y1) * dy) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
    return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
  },
  angDiff(a, b) { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; },
  fmtTime(s) { s = Math.floor(s || 0); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h + ':' + String(m).padStart(2, '0'); }
};

// ---------- relógio do jogo: waits e tweens (pausam junto com o jogo)
const Clock = {
  t: 0, list: [],
  update(dt) {
    this.t += dt;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const j = this.list[i]; if (!j) continue;
      j.e += dt;
      const k = Math.min(1, j.e / j.d);
      if (j.fn) j.fn(k);
      if (k >= 1) { this.list.splice(i, 1); j.res(); }
    }
  }
};
function wait(sec) { return new Promise(res => Clock.list.push({ e: 0, d: Math.max(0.001, sec), res })); }
const EASE = { lin: k => k, out: k => 1 - (1 - k) * (1 - k), inOut: k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2 };
function tween(obj, props, dur, ease = EASE.inOut) {
  const from = {}; for (const k in props) from[k] = obj[k];
  return new Promise(res => Clock.list.push({ e: 0, d: Math.max(0.001, dur), res, fn: k => { const e = ease(k); for (const p in props) obj[p] = from[p] + (props[p] - from[p]) * e; } }));
}

// ---------- input
const Input = {
  held: {}, pressed: {}, _p: {}, typed: [], _t: [], block: false,
  axis: { x: 0, y: 0, on: false }, // analógico do celular (-1..1)
  // vetor de movimento: analógico (com intensidade) ou teclado (8 direções)
  move() { const a = this.axis; if (a.on && (a.x || a.y)) return { x: a.x, y: a.y }; let x = (this.h('right') ? 1 : 0) - (this.h('left') ? 1 : 0), y = (this.h('down') ? 1 : 0) - (this.h('up') ? 1 : 0); if (x && y) { x *= 0.7071; y *= 0.7071; } return { x, y }; },
  map: {
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    Enter: 'z', NumpadEnter: 'z', Space: 'z', KeyZ: 'z', // confirmar
    Escape: 'x', KeyX: 'x',                              // voltar
    KeyC: 'c', Tab: 'c',                                 // menu
    ShiftLeft: 'run', ShiftRight: 'run'                  // segurar: correr / encolher a brasa
  },
  update() { this.pressed = this._p; this._p = {}; this.typed = this._t; this._t = []; },
  p(k) { if (this.pressed[k]) { this.pressed[k] = false; return true; } return false; },
  h(k) { return !!this.held[k]; },
  press(k) { if (!this.held[k]) this._p[k] = true; this.held[k] = true; },
  release(k) { this.held[k] = false; },
  clear() { this.held = {}; this._p = {}; this.pressed = {}; this._t = []; this.axis.x = this.axis.y = 0; }
};
addEventListener('keydown', e => {
  if (Input.block) return;
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return; // digitando numa caixa de texto
  if (e.code === 'Escape' && !e.repeat) Input._t.push('Escape');
  if (typeof Sound !== 'undefined') Sound.unlock();
  if (e.code === 'F4') { e.preventDefault(); toggleFullscreen(); return; }
  const k = Input.map[e.code];
  if (k) { e.preventDefault(); if (!e.repeat) Input.press(k); }
  if (!e.repeat && (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Enter')) Input._t.push(e.key);
  if (e.key === 'Backspace') e.preventDefault();
});
addEventListener('keyup', e => { const k = Input.map[e.code]; if (k) Input.release(k); });
addEventListener('blur', () => Input.clear());
// ---------- mouse / toque (só nas telas de menu; no mundo e na batalha o cursor some)
const TOUCH = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0 && !matchMedia('(pointer:fine)').matches;
const KEY = TOUCH ? { ok: 'OK', back: 'VOLTAR', run: 'CORRER', menu: 'MENU' } : { ok: 'ENTER', back: 'ESC', run: 'SHIFT', menu: 'C' };
const Mouse = {
  x: -99, y: -99, click: false, moved: false, wheel: 0, back: false, hover: false, _c: false, _m: false, _w: 0, _b: false,
  update() { this.click = this._c; this.moved = this._m; this.wheel = this._w; this.back = this._b; this._c = this._m = this._b = false; this._w = 0; this.hover = false; },
  on() { return !!(Game.scene && Game.scene.mouse); },
  in(x, y, w, h) { return this.x >= x && this.x < x + w && this.y >= y && this.y < y + h; },
  // lista de botões: devolve o índice sob o cursor (ou -1) e marca o cursor de "mãozinha"
  pick(n, rect) { if (!this.on()) return -1; for (let i = 0; i < n; i++) { const r = rect(i); if (r && this.in(r[0], r[1], r[2], r[3])) { this.hover = true; return i; } } return -1; },
  // atalho: mexeu o mouse em cima -> seleciona; clicou -> confirma. Devolve o índice clicado ou -1
  menu(n, rect, setSel) { const i = this.pick(n, rect); if (i < 0) return -1; if (this.moved || this.click) setSel(i); if (this.click) { this.click = false; return i; } return -1; },
  tap() { if (this.on() && this.click) { this.click = false; return true; } return false; },
  bind(cv) {
    const pos = e => { const r = cv.getBoundingClientRect(); this.x = (e.clientX - r.left) * W / r.width; this.y = (e.clientY - r.top) * H / r.height; };
    cv.addEventListener('pointermove', e => { pos(e); this._m = true; });
    this.down = e => { pos(e); this._m = true; if (e.button === 0) this._c = true; if (e.button === 2) this._b = true; };
    cv.addEventListener('pointerdown', this.down);
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('wheel', e => { this._w += Math.sign(e.deltaY); }, { passive: true });
  }
};
function openURL(u) {
  const C = window.Capacitor; try { if (C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.Browser) return C.Plugins.Browser.open({ url: u }); } catch (e) { }
  window.open(u, '_blank', 'noopener');
}
function toggleFullscreen() {
  try { if (!document.fullscreenElement) document.documentElement.requestFullscreen(); else document.exitFullscreen(); } catch (e) { }
}

// ---------- efeitos de tela
const FX = {
  fade: 0, shakeT: 0, shakeA: 0, flash: 0, flashCol: '255,255,255',
  shake(a, t) { this.shakeA = a; this.shakeT = t; },
  fadeTo(v, d) { return tween(this, { fade: v }, d, EASE.lin); },
  doFlash(col = '255,255,255', v = 1) { this.flashCol = col; this.flash = v; },
  update(dt) { if (this.shakeT > 0) this.shakeT -= dt; if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 2.5); },
  offset() { if (this.shakeT > 0) { const a = this.shakeA; return [Math.round(U.rand(-a, a)), Math.round(U.rand(-a, a))]; } return [0, 0]; },
  draw() {
    if (this.flash > 0) { ctx.fillStyle = `rgba(${this.flashCol},${this.flash})`; ctx.fillRect(0, 0, W, H); }
    if (this.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${U.clamp(this.fade, 0, 1)})`; ctx.fillRect(0, 0, W, H); }
  }
};

// ---------- texto
const FONT = { vt: '"VT323", monospace', ps: '"Press Start 2P", monospace' };
function setFont(size, ps, g = ctx) { g.font = size + 'px ' + (ps ? FONT.ps : FONT.vt); }
function text(s, x, y, o = {}) {
  const g = o.g || ctx;
  if (o.ps) s = psSafe(s);
  setFont(o.size || 28, o.ps, g); g.textAlign = o.align || 'left'; g.textBaseline = 'top';
  if (o.shadow) { g.fillStyle = o.shadow; g.fillText(s, Math.round(x) + (o.sd || 2), Math.round(y) + (o.sd || 2)); }
  g.fillStyle = o.c || '#fff'; g.fillText(s, Math.round(x), Math.round(y));
}
const _psCache = new Map();
function psSafe(s) { let r = _psCache.get(s); if (r === undefined) { r = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); _psCache.set(s, r); } return r; }
const _wrapCache = new Map();
function wrap(s, maxW, size, ps) {
  const key = s + '|' + maxW + '|' + size + '|' + (ps ? 1 : 0);
  const hit = _wrapCache.get(key); if (hit) return hit;
  setFont(size, ps);
  const out = [];
  for (const para of s.split('\n')) {
    const words = para.split(' '); let line = '';
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
    }
    out.push(line);
  }
  if (_wrapCache.size > 800) _wrapCache.clear();
  _wrapCache.set(key, out); return out;
}
function drawTyped(str, n, x, y, maxW, o = {}) {
  const size = o.size || 28, lh = o.lh || size + 2;
  const lines = wrap(str, maxW, size, o.ps);
  let rem = n;
  for (let i = 0; i < lines.length; i++) {
    if (rem <= 0) break;
    const L = lines[i]; text(L.slice(0, rem), x, y + i * lh, o); rem -= L.length + 1;
  }
}

// ---------- máquina de escrever com "voz"
class Typer {
  constructor(t, voice, speed = 42) { this.text = t || ''; this.n = 0; this.acc = 0; this.voice = voice; this.speed = speed; this.pause = 0; this.k = 0; }
  get done() { return this.n >= this.text.length; }
  skip() { this.n = this.text.length; }
  get str() { return this.text.slice(0, this.n); }
  update(dt) {
    if (this.done) return;
    if (this.pause > 0) { this.pause -= dt; return; }
    this.acc += dt * this.speed;
    while (this.acc >= 1 && !this.done) {
      this.acc -= 1;
      const ch = this.text[this.n++];
      if (ch !== ' ' && ch !== '\n' && (this.k++ % 2 === 0) && this.voice) Sound.voice(this.voice);
      const nx = this.text[this.n];
      if ('.!?'.includes(ch) && (nx === ' ' || nx === '\n' || nx === undefined || nx === '"')) { this.pause = 0.2; this.acc = 0; break; }
      if (ch === ',' && nx === ' ') { this.pause = 0.08; this.acc = 0; break; }
    }
  }
}

// ---------- pintor de pixel-art (coordenadas em "pixels de sprite")
const P = {
  g: ctx, ox: 0, oy: 0, s: 2, fl: false, fw: 0,
  at(x, y, s, fl, fw) { this.ox = Math.round(x); this.oy = Math.round(y); this.s = s; this.fl = !!fl; this.fw = fw || 0; return this; },
  r(x, y, w, h, c) {
    if (c) this.g.fillStyle = c;
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    if (w <= 0 || h <= 0) return;
    if (this.fl) x = this.fw - x - w;
    const s = this.s; this.g.fillRect(this.ox + x * s, this.oy + y * s, w * s, h * s);
  },
  px(x, y, c) { this.r(x, y, 1, 1, c); },
  c(cx, cy, r, c) {
    this.g.fillStyle = c; r = Math.round(r);
    for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy)); this.r(cx - w, cy + dy, 2 * w + 1, 1); }
  },
  e(cx, cy, rx, ry, c) {
    this.g.fillStyle = c;
    for (let dy = -ry; dy <= ry; dy++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry)))); this.r(cx - w, cy + dy, 2 * w + 1, 1); }
  },
  ring(cx, cy, r, c, skip) {
    this.g.fillStyle = c; const n = Math.max(8, Math.ceil(r * 6.3));
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; if (skip && skip(a)) continue; this.r(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 1, 1); }
  },
  l(x0, y0, x1, y1, c) {
    this.g.fillStyle = c;
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1; let err = dx + dy;
    for (let i = 0; i < 600; i++) {
      this.r(x0, y0, 1, 1);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
};
// atalhos em coordenadas de tela (grade de 2px)
function sc(x, y, r, c) { P.at(0, 0, 2); P.c(x / 2, y / 2, Math.max(1, Math.round(r / 2)), c); }
function sl(x1, y1, x2, y2, c) { P.at(0, 0, 2); P.l(x1 / 2, y1 / 2, x2 / 2, y2 / 2, c); }

function mkSprite(rows, pal) {
  const h = rows.length, w = rows[0].length, c = mkCanvas(w, h), g = c.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const ch = rows[y][x]; if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }
  return c;
}
function drawSpr(spr, x, y, s) { ctx.drawImage(spr, Math.round(x), Math.round(y), spr.width * s, spr.height * s); }

const EMBER_PAL = { o: '#ff6a1a', y: '#ffc23a', w: '#fff6d0', d: '#c23a0a' };
const EMBER = [
  mkSprite(['...o....', '...oo...', '..oyo...', '..oyoo..', '.oyyyo..', '.oyywyo.', 'oyywwyo.', 'oyywwyoo', '.oyyyyo.', '..oooo..'], EMBER_PAL),
  mkSprite(['....o...', '...oo...', '...oyo..', '..ooyo..', '..oyyyo.', '.oywyyo.', '.oywwyyo', 'ooywwyyo', '.oyyyyo.', '..oooo..'], EMBER_PAL)
];
const EMBER_COLD = mkSprite(['...o....', '...oo...', '..oyo...', '..oyoo..', '.oyyyo..', '.oyywyo.', 'oyywwyo.', 'oyywwyoo', '.oyyyyo.', '..oooo..'], { o: '#6a6a72', y: '#9a9aa2', w: '#cfcfd6' });
// desenha a brasa centrada em (x,y)
function drawEmber(x, y, s = 2, t = 0, cold) {
  const spr = cold ? EMBER_COLD : EMBER[Math.floor(t * 8) % 2];
  drawSpr(spr, x - 4 * s, y - 6 * s, s);
}
function glow(x, y, r, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// caixa estilo "joguinho": preta com borda branca e filete laranja
function uiBox(x, y, w, h, o = {}) {
  ctx.fillStyle = o.bg || '#000'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = o.border || '#fff';
  ctx.fillRect(x, y, w, 4); ctx.fillRect(x, y + h - 4, w, 4); ctx.fillRect(x, y, 4, h); ctx.fillRect(x + w - 4, y, 4, h);
  if (o.inner !== false) { ctx.fillStyle = o.inner || 'rgba(255,138,42,.55)'; ctx.fillRect(x + 7, y + 7, w - 14, 1); ctx.fillRect(x + 7, y + h - 8, w - 14, 1); }
}
