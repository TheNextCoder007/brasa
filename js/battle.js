'use strict';
// ================= BATALHA =================
const TEXTBOX = { x: 32, y: 250, w: 576, h: 140 };
const BTN = ['GOLPE', 'GESTO', 'BOLSO', 'CALMA'];
const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
function every(B, k, int) { B.pv[k] = (B.pv[k] || 0) + B.dt; let n = 0; while (B.pv[k] >= int && n < 30) { B.pv[k] -= int; n++; } if (n >= 30) B.pv[k] = 0; return n; }
function windCycle(B, t, period, mag) { const w = Math.sin(t * Math.PI * 2 / period); B.wind.x = mag * Math.sign(w) * Math.min(1, Math.abs(w) * 3); }

// ---------------------------------------------------------- PADRÕES DE ATAQUE
const PAT = {};
PAT.yarnRoll = { dur: 6, box: [220, 140], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 0.9); i--;) { const L = Math.random() < .5; B.add({ x: L ? b.x - 12 : b.x + b.w + 12, y: U.rand(b.y + 14, b.y + b.h - 14), vx: (L ? 1 : -1) * U.rand(70, 100) * B.diff, vy: 0, r: 9, d: 'yarn' }); } } };
PAT.btnRain = { dur: 7, box: [190, 150], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 0.34 / B.diff); i--;) B.add({ x: U.rand(b.x + 8, b.x + b.w - 8), y: b.y - 10, vx: U.rand(-20, 20), vy: U.rand(110, 150) * B.diff, r: 7, d: 'button', upd(o) { if (!o.bn && o.y > b.y + b.h - 9) { o.bn = 1; o.vy = -Math.abs(o.vy) * 0.55; o.ay = 260; } } }); } };
PAT.btnRoll = { dur: 7, box: [230, 140], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 0.75 / B.diff); i--;) { const lane = U.ri(0, 2); const y = lane === 0 ? b.y + 12 : lane === 1 ? b.y + b.h / 2 : b.y + b.h - 12; const L = Math.random() < .5; B.add({ x: L ? b.x - 14 : b.x + b.w + 14, y, vx: (L ? 1 : -1) * 150 * B.diff, vy: 0, r: 10, d: 'button' }); } } };
PAT.sockWave = { dur: 7, box: [230, 150], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 0.55 / B.diff); i--;) { const y0 = U.rand(b.y + 25, b.y + b.h - 25), ph = Math.random() * 6; B.add({ x: b.x + b.w + 14, y: y0, vx: -120 * B.diff, vy: 0, r: 7, d: 'sock', upd(o) { o.y = y0 + Math.sin(o.t * 4 + ph) * 28; } }); } } };
PAT.sockSpin = { dur: 6.5, box: [190, 170], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 0.7 / B.diff); i--;) { const c = U.ri(0, 3); const x = c % 2 ? b.x + b.w + 10 : b.x - 10, y = c < 2 ? b.y - 10 : b.y + b.h + 10; const a = Math.atan2(B.soul.y - y, B.soul.x - x), sp = 140 * B.diff; B.add({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 7, d: 'sock' }); } } };
PAT.tapeSnake = { dur: 7, box: [200, 170], start(B) { const b = B.boxT; B.pv.h = { x: b.x + 14, y: b.y + 14, a: 0.7 }; }, tick(B, dt) {
  const h = B.pv.h; const ta = Math.atan2(B.soul.y - h.y, B.soul.x - h.x); h.a += U.clamp(U.angDiff(ta, h.a), -2.2 * dt, 2.2 * dt);
  const sp = 95 * B.diff; h.x += Math.cos(h.a) * sp * dt; h.y += Math.sin(h.a) * sp * dt;
  if (!h.b) h.b = B.add({ x: h.x, y: h.y, r: 8, d: 'tapeHead', keep: true, life: 99, safe: 0.4 }); h.b.x = h.x; h.b.y = h.y;
  for (let i = every(B, 'tr', 0.07); i--;) B.add({ x: h.x, y: h.y, r: 3, d: 'tape', life: 1.6, safe: 0.35, keep: true });
} };
PAT.noteWave = { dur: 7, box: [230, 150], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 0.4 / B.diff); i--;) { const L = Math.random() < .5, y0 = U.rand(b.y + 20, b.y + b.h - 20), ph = Math.random() * 6; B.add({ x: L ? b.x - 10 : b.x + b.w + 10, y: y0, vx: (L ? 1 : -1) * 125 * B.diff, vy: 0, r: 6, d: 'note', upd(o) { o.y = y0 + Math.sin(o.t * 5 + ph) * 22; } }); } } };
PAT.zapLines = { dur: 7, box: [210, 160], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 0.85 / B.diff); i--;) {
  if (Math.random() < .5) { const x = U.clamp(B.soul.x + U.rand(-30, 30), b.x + 8, b.x + b.w - 8); B.add({ shape: 'r', x: x - 7, y: b.y, w: 14, h: b.h, delay: 0.7, life: 0.98, d: 'zap', sfxOn: 'zap', keep: true }); }
  else { const y = U.clamp(B.soul.y + U.rand(-30, 30), b.y + 8, b.y + b.h - 8); B.add({ shape: 'r', x: b.x, y: y - 7, w: b.w, h: 14, delay: 0.7, life: 0.98, d: 'zap', sfxOn: 'zap', keep: true }); }
} } };
PAT.signalRings = { dur: 7, box: [220, 170], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 1.1 / B.diff); i--;) B.add({ shape: 'ring', x: b.x + b.w / 2, y: b.y - 30, R: 10, vR: 75 * B.diff, th: 6, gap: U.rand(0.25, 0.75) * Math.PI, gw: 0.6, life: 5, d: 'ring', keep: true }); } };
function mkDrop(B, x) { const b = B.boxT; B.add({ x, y: b.y + 5, r: 5, d: 'drop', safe: 0.45, hold: 0.45, upd(o) { if (o.t < o.hold) return; if (!o.ay) o.ay = 420 * B.diff; if (o.y > b.y + b.h - 7) { o.dead = true; for (const s of [-1, 1]) B.add({ x: o.x, y: o.y - 3, vx: s * 70, vy: -140, ay: 420, r: 3, d: 'drop', life: 1.2 }); } } }); }
PAT.dripRain = { dur: 7, box: [210, 150], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 0.3 / B.diff); i--;) mkDrop(B, U.rand(b.x + 8, b.x + b.w - 8)); } };
PAT.dripAimed = { dur: 7, box: [200, 150], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 0.55 / B.diff); i--;) mkDrop(B, U.clamp(B.soul.x, b.x + 8, b.x + b.w - 8)); for (let i = every(B, 'r', 0.5); i--;) mkDrop(B, U.rand(b.x + 8, b.x + b.w - 8)); } };
PAT.stomp = { dur: 7.5, box: [240, 150], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 1.5 / B.diff); i--;) { const x = U.clamp(B.soul.x, b.x + 20, b.x + b.w - 20); B.add({ shape: 'r', x: x - 18, y: b.y - 60, w: 36, h: 44, delay: 0.75, life: 2.2, d: 'boot', keep: true, fx: x, fy: b.y + b.h, upd(o) {
  if (o.t < o.delay) return;
  if (!o.land) { o.vy = 700; if (o.y + o.h >= b.y + b.h) { o.y = b.y + b.h - o.h; o.vy = 0; o.land = o.t; FX.shake(3, 0.15); Sound.sfx('thud'); for (const s of [-1, 1]) B.add({ shape: 'r', x: x - 5, y: b.y + b.h - 14, w: 10, h: 14, vx: s * 170 * B.diff, d: 'wave', life: 2 }); } }
  else if (o.t - o.land > 0.35) o.vy = -500;
} }); } } };
// ---- Dona Agulha
PAT.needleRain = { dur: 8, box: [200, 150], tick(B) { const b = B.boxT;
  for (let i = every(B, 'a', 0.22 / B.diff); i--;) B.add({ shape: 'l', x: U.rand(b.x + 6, b.x + b.w - 6), y: b.y - 4, len: 22, vy: U.rand(150, 190) * B.diff, th: 3, d: 'needle' });
  for (let i = every(B, 'w', 2.2); i--;) { const gap = U.ri(0, 4); for (let k = 0; k < 5; k++) { if (k === gap) continue; B.add({ shape: 'l', x: b.x + b.w * (k + 0.5) / 5, y: b.y - 4, len: 22, vy: 120 * B.diff, th: 3, d: 'needle', col: '#ffd24a' }); } }
} };
PAT.threadSweep = { dur: 8, box: [230, 160], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 1.25 / B.diff); i--;) {
  const down = (B.pv.n = (B.pv.n || 0) + 1) % 2 === 1, gx = U.rand(b.x + 20, b.x + b.w - 66), gw = 46, y = down ? b.y - 4 : b.y + b.h + 4, vy = (down ? 1 : -1) * 75 * B.diff;
  B.add({ shape: 'r', x: b.x - 4, y: y - 3, w: gx - (b.x - 4), h: 6, vy, d: 'thread' }); B.add({ shape: 'r', x: gx + gw, y: y - 3, w: (b.x + b.w + 4) - (gx + gw), h: 6, vy, d: 'thread' });
} } };
PAT.pinSpiral = { dur: 7, box: [230, 176], soulAt: [0.5, 0.88], start(B) { B.pv.ang = 0; }, tick(B, dt, t) {
  const b = B.boxT, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  if (!B.pv.cush) B.pv.cush = B.add({ x: cx, y: cy, r: 12, d: 'cushion', life: 99, keep: true, safe: 999 });
  if (t < 0.9) return;
  for (let i = every(B, 'a', 0.13 / B.diff); i--;) { B.pv.ang += 0.42; for (const k of [0, Math.PI]) { const a = B.pv.ang + k, sp = 100 * B.diff; B.add({ shape: 'l', x: cx + Math.cos(a) * 16, y: cy + Math.sin(a) * 16, len: 12, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, th: 3, d: 'pin', col: U.pick(['#e8d24a', '#4a8ad8', '#e84a8a', '#7ad84a']) }); } }
} };
PAT.stitch = { dur: 8.5, box: [240, 160], start(B) { B.pv.nx = B.boxT.x - 20; B.pv.dir = 1; }, tick(B, dt, t) {
  const b = B.boxT, pv = B.pv; pv.nx += pv.dir * 105 * B.diff * dt;
  if (pv.nx > b.x + b.w + 20) pv.dir = -1; if (pv.nx < b.x - 20 && pv.dir < 0) pv.dir = 1;
  const ph = (t * 1.6) % 2, tri = ph < 1 ? ph : 2 - ph, ny = b.y + 12 + tri * (b.h - 24);
  if (!pv.nd) pv.nd = B.add({ shape: 'l', x: pv.nx, y: ny, len: 30, th: 4, d: 'bigNeedle', keep: true, life: 99, ang: 0 });
  const nd = pv.nd; const dx = pv.nx - nd.x, dy = ny - nd.y; if (dx || dy) nd.ang = Math.atan2(dy, dx); nd.x = pv.nx; nd.y = ny;
  for (let i = every(B, 's', 0.09); i--;) B.add({ x: pv.nx, y: ny, r: 3, d: 'stitch', life: 2.2, safe: 0.3, keep: true });
  for (let i = every(B, 'p', 0.9 / B.diff); i--;) B.add({ shape: 'l', x: U.rand(b.x + 8, b.x + b.w - 8), y: b.y - 4, len: 16, vy: 140 * B.diff, th: 3, d: 'needle' });
} };
PAT.agulhaMix = { dur: 9, box: [230, 160], tick(B, dt, t) { const d0 = B.diff; B.diff = d0 * 0.8; PAT.threadSweep.tick(B, dt, t); B.diff = d0; const b = B.boxT; for (let i = every(B, 'm', 0.32); i--;) B.add({ shape: 'l', x: U.rand(b.x + 6, b.x + b.w - 6), y: b.y - 4, len: 22, vy: 160 * B.diff, th: 3, d: 'needle' }); } };
// ---- DJ Estática (vento)
PAT.eqBars = { dur: 8, box: [250, 150], mode: 'wind', soulAt: [0.5, 0.15], start(B) { const b = B.boxT, n = 10, cw = b.w / n; B.pv.bars = []; for (let i = 0; i < n; i++) B.pv.bars.push(B.add({ shape: 'r', x: b.x + i * cw + 3, y: b.y + b.h, w: cw - 6, h: 0, keep: true, life: 99, d: 'bar', i })); }, tick(B, dt, t) {
  const b = B.boxT; windCycle(B, t, 3, 55); const beat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2.2)), 3);
  for (const o of B.pv.bars) { const hh = (0.15 + 0.42 * (0.5 + 0.5 * Math.sin(t * 2.6 * B.diff + o.i * 0.8)) + 0.16 * beat) * b.h * Math.min(1, t / 0.8); o.h = hh; o.y = b.y + b.h - hh; }
  for (let i = every(B, 'n', 1.1); i--;) B.add({ x: b.x + b.w + 10, y: U.rand(b.y + 10, b.y + 40), vx: -110, r: 6, d: 'note' });
} };
PAT.djNotes = { dur: 7.5, box: [230, 150], mode: 'wind', tick(B, dt, t) { windCycle(B, t, 2.6, 60); PAT.noteWave.tick(B, dt, t); } };
PAT.vinyl = { dur: 8, box: [230, 170], mode: 'wind', soulAt: [0.5, 0.75], start(B) { const b = B.boxT; for (let k = 0; k < 3; k++) { const a = U.rand(0.3, Math.PI - 0.3), sp = 125 * B.diff; B.add({ x: b.x + 35 + k * 80, y: b.y + 26, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 11, d: 'disc', keep: true, life: 99, safe: 0.6, upd(o) {
  if (o.x < b.x + o.r) { o.x = b.x + o.r; o.vx = Math.abs(o.vx); } if (o.x > b.x + b.w - o.r) { o.x = b.x + b.w - o.r; o.vx = -Math.abs(o.vx); }
  if (o.y < b.y + o.r) { o.y = b.y + o.r; o.vy = Math.abs(o.vy); } if (o.y > b.y + b.h - o.r) { o.y = b.y + b.h - o.r; o.vy = -Math.abs(o.vy); }
} }); } }, tick(B, dt, t) { windCycle(B, t, 2.5, 60); } };
PAT.staticBurst = { dur: 8, box: [220, 170], mode: 'wind', tick(B, dt, t) { const b = B.boxT; windCycle(B, t, 2, 50); for (let i = every(B, 'a', 0.85 / B.diff); i--;) {
  B.add({ x: U.rand(b.x + 20, b.x + b.w - 20), y: U.rand(b.y + 20, b.y + b.h - 20), r: 14, d: 'warnCirc', delay: 0.7, life: 0.72, safe: 99, keep: true, onFire(o) { Sound.sfx('zap'); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; B.add({ x: o.x, y: o.y, vx: Math.cos(a) * 140 * B.diff, vy: Math.sin(a) * 140 * B.diff, r: 4, d: 'static' }); } } });
} } };
// ---- Sombrinha (escuro)
PAT.rainSlant = { dur: 8, box: [230, 160], mode: 'dark', tick(B) { const b = B.boxT;
  for (let i = every(B, 'a', 0.085 / B.diff); i--;) { const top = Math.random() < 0.75; B.add({ shape: 'l', x: top ? U.rand(b.x, b.x + b.w + 50) : b.x + b.w + 6, y: top ? b.y - 6 : U.rand(b.y, b.y + b.h), len: 10, vx: -60 * B.diff, vy: 190 * B.diff, th: 2, d: 'rain', dmg: 0.6 }); }
  for (let i = every(B, 'L', 2.6); i--;) { B.flash = 1; Sound.sfx('thunder'); }
} };
PAT.umbrellaSpin = { dur: 8, box: [240, 170], mode: 'dark', tick(B) { const b = B.boxT; for (let i = every(B, 'a', 1.0 / B.diff); i--;) { const L = Math.random() < .5; B.add({ x: L ? b.x - 14 : b.x + b.w + 14, y: U.rand(b.y + 20, b.y + b.h - 20), vx: (L ? 1 : -1) * 85 * B.diff, r: 10, d: 'miniUmb', lit: true, upd(o, dt) { o.sh = (o.sh || 0) + dt; if (o.sh > 0.55) { o.sh = 0; for (const s of [-1, 1]) B.add({ x: o.x, y: o.y, vy: s * 120 * B.diff, r: 4, d: 'drop' }); } } }); } } };
PAT.lightning = { dur: 8, box: [240, 160], mode: 'dark', tick(B) { const b = B.boxT;
  for (let i = every(B, 'a', 0.9 / B.diff); i--;) { const x = U.clamp(B.soul.x + U.rand(-40, 40), b.x + 10, b.x + b.w - 10); B.add({ shape: 'r', x: x - 9, y: b.y, w: 18, h: b.h, delay: 0.75, life: 1.0, d: 'bolt', lit: true, keep: true, onFire() { B.flash = 0.8; Sound.sfx('thunder'); } }); }
  for (let i = every(B, 'r', 0.25); i--;) B.add({ shape: 'l', x: U.rand(b.x, b.x + b.w + 40), y: b.y - 6, len: 8, vx: -40, vy: 170, th: 2, d: 'rain', dmg: 0.6 });
} };
PAT.tearRing = { dur: 8, box: [220, 176], mode: 'dark', tick(B) { for (let i = every(B, 'a', 2.0 / B.diff); i--;) {
  const n = 14, gap = U.ri(0, n - 1), R = 120, cx = B.soul.x, cy = B.soul.y;
  for (let k = 0; k < n; k++) { if (k === gap || k === (gap + 1) % n) continue; const a = k / n * Math.PI * 2; B.add({ x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, vx: -Math.cos(a) * 55 * B.diff, vy: -Math.sin(a) * 55 * B.diff, r: 5, d: 'drop', lit: true, life: 3.2, keep: true }); }
  Sound.sfx('warn');
} } };
// ---- Pêndulo
PAT.clockHands = { dur: 9, box: [184, 180], soulAt: [0.12, 0.12], start(B) { const b = B.boxT, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  B.pv.hh = B.add({ shape: 'l', x: cx, y: cy, len: 62, th: 8, d: 'hand', keep: true, life: 99, safe: 0.9, ang: -Math.PI / 2, pivot: true });
  B.pv.mh = B.add({ shape: 'l', x: cx, y: cy, len: 90, th: 6, d: 'hand', keep: true, life: 99, safe: 0.9, ang: 0, pivot: true });
}, tick(B, dt) { const k = B.diff; B.pv.hh.ang += 0.55 * k * dt; B.pv.mh.ang -= 1.25 * k * dt; const b = B.boxT;
  for (let i = every(B, 'a', 0.9 / k); i--;) { Sound.sfx('tick'); const a = Math.random() * Math.PI * 2; B.add({ x: b.x + b.w / 2 + Math.cos(a) * 120, y: b.y + b.h / 2 + Math.sin(a) * 120, vx: -Math.cos(a) * 90, vy: -Math.sin(a) * 90, r: 4, d: 'spark2', life: 4 }); }
} };
PAT.gearRoll = { dur: 8, box: [250, 160], tick(B) { const b = B.boxT;
  for (let i = every(B, 'a', 0.95 / B.diff); i--;) { const big = Math.random() < 0.4, r = big ? 18 : 11, top = Math.random() < 0.5, L = Math.random() < .5; B.add({ x: L ? b.x - r : b.x + b.w + r, y: top ? b.y + r : b.y + b.h - r, vx: (L ? 1 : -1) * (big ? 90 : 130) * B.diff, r: r - 2, gr: r, d: 'gear', rot: 0, vr: (L ? 1 : -1) * (top ? -1 : 1) * 4 }); }
  for (let i = every(B, 'b', 1.6 / B.diff); i--;) B.add({ x: U.rand(b.x + 20, b.x + b.w - 20), y: b.y - 10, vx: U.rand(-60, 60), ay: 300, r: 6, gr: 7, d: 'gear', rot: 0, vr: 5, upd(o) { if (o.y > b.y + b.h - o.gr) { o.y = b.y + b.h - o.gr; o.vy = -Math.max(200, Math.abs(o.vy) * 0.8); } } });
} };
PAT.pendulumSwing = { dur: 8.5, box: [270, 150], mode: 'wind', soulAt: [0.5, 0.2], start(B) { B.pv.bob = B.add({ x: 0, y: -999, r: 17, d: 'bob', keep: true, life: 99, safe: 0.8 }); }, tick(B, dt, t) {
  const b = B.boxT, px = b.x + b.w / 2, py = b.y - 110, L = 240, w = 1.5 * B.diff, a = Math.sin(t * w) * 0.62, bob = B.pv.bob;
  bob.x = px + Math.sin(a) * L; bob.y = py + Math.cos(a) * L; bob.px = px; bob.py = py; B.wind.x = Math.cos(t * w) * 70;
  for (let i = every(B, 'n', 0.75 / B.diff); i--;) B.add({ x: U.rand(b.x + 10, b.x + b.w - 10), y: b.y - 8, vy: 125 * B.diff, r: 7, d: 'numeral', txt: U.pick(ROMAN) });
} };
PAT.numerals = { dur: 8.5, box: [220, 176], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 0.42 / B.diff); i--;) {
  const k = (B.pv.k = (B.pv.k || 0) + 1), a = (k % 12) / 12 * Math.PI * 2 - Math.PI / 2, R = 95;
  const x = U.clamp(B.soul.x + Math.cos(a) * R, b.x + 10, b.x + b.w - 10), y = U.clamp(B.soul.y + Math.sin(a) * R, b.y + 10, b.y + b.h - 10), tx = B.soul.x, ty = B.soul.y;
  B.add({ x, y, r: 7, d: 'numeral', txt: ROMAN[k % 12], delay: 0.55, lit: true, life: 4, upd(o) { if (o.t >= o.delay && !o.go) { o.go = 1; const an = Math.atan2(ty - o.y, tx - o.x); o.vx = Math.cos(an) * 250 * B.diff; o.vy = Math.sin(an) * 250 * B.diff; } } });
} } };
PAT.midnight = { dur: 12.5, box: [190, 180], mode: 'dark', soulAt: [0.12, 0.88], start(B) { PAT.clockHands.start(B); B.pv.hh.lit = B.pv.mh.lit = true; B.pv.c = 0; }, tick(B, dt, t) {
  const k = B.diff * 1.15; B.pv.hh.ang += 0.7 * k * dt; B.pv.mh.ang -= 1.5 * k * dt; const b = B.boxT;
  for (let i = every(B, 'bell', 0.95); i--;) { if (B.pv.c >= 12) break; B.pv.c++; Sound.sfx('bell'); B.flash = 0.4; B.add({ shape: 'ring', x: b.x + b.w / 2, y: b.y + b.h / 2, R: 6, vR: 85, th: 6, gap: Math.random() * Math.PI * 2, gw: 0.95, life: 3, d: 'ring', lit: true, keep: true }); }
  if (t > 11.5) for (let i = every(B, 'hs', 0.25); i--;) B.add({ x: U.rand(b.x + 20, b.x + b.w - 20), y: U.rand(b.y + 20, b.y + b.h - 20), r: 6, d: 'spark', heal: true, life: 2, lit: true });
} };

// ---------------------------------------------------------- DESENHO DOS PROJÉTEIS
function lineEnds(o) { const a = o.ang != null ? o.ang : Math.atan2(o.vy, o.vx), c = Math.cos(a), s = Math.sin(a); return o.pivot ? [o.x, o.y, o.x + c * o.len, o.y + s * o.len] : [o.x, o.y, o.x - c * o.len, o.y - s * o.len]; }
function strokeLine(x1, y1, x2, y2, w, c) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
const BD = {
  yarn(o) { sc(o.x, o.y, o.r, '#b34a6a'); sc(o.x - 2, o.y - 2, o.r - 4, '#c75d7d'); sl(o.x - 6, o.y - 2, o.x + 5, o.y - 6, '#8a3050'); sl(o.x - 6, o.y + 4, o.x + 6, o.y, '#8a3050'); },
  button(o) { sc(o.x, o.y, o.r, '#7a5530'); sc(o.x, o.y, o.r - 2, '#c9a26b'); ctx.fillStyle = '#2a1a0e'; const k = o.r > 8 ? 3 : 2; for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ctx.fillRect(Math.round(o.x + dx * k - 1), Math.round(o.y + dy * k - 1), 2, 2); },
  sock(o) { P.at(Math.round(o.x / 2) * 2 - 6, Math.round(o.y / 2) * 2 - 8, 2); for (let i = 0; i < 6; i++) P.r(0, i, 4, 1, (i >> 1) % 2 ? '#e8e4da' : '#c23a3a'); P.r(0, 6, 7, 3, '#e8e4da'); P.r(5, 6, 2, 3, '#c23a3a'); },
  tapeHead(o) { P.at(Math.round(o.x / 2) * 2 - 12, Math.round(o.y / 2) * 2 - 8, 2); P.r(0, 0, 12, 8, '#1e1e26'); P.r(1, 1, 10, 3, '#e8d9a8'); P.c(3, 5, 1, '#ddd'); P.c(8, 5, 1, '#ddd'); P.px(3, 2, '#e84a3a'); P.px(8, 2, '#e84a3a'); },
  tape(o) { ctx.fillStyle = o.t < o.safe ? '#3a2a20' : '#6a4a32'; ctx.fillRect(Math.round(o.x) - 3, Math.round(o.y) - 3, 6, 6); },
  note(o) { const c = o.col || '#ffd24a'; sc(o.x - 2, o.y + 3, 5, c); ctx.fillStyle = c; ctx.fillRect(Math.round(o.x) + 2, Math.round(o.y) - 9, 2, 12); ctx.fillRect(Math.round(o.x) + 2, Math.round(o.y) - 9, 6, 2); ctx.fillRect(Math.round(o.x) + 6, Math.round(o.y) - 7, 2, 3); },
  zap(o) { if (o.t < o.delay) { if (Math.floor(o.t * 14) % 2) { ctx.fillStyle = 'rgba(255,224,102,.35)'; ctx.fillRect(o.x, o.y, o.w, o.h); } ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 2; ctx.strokeRect(o.x + 1, o.y + 1, o.w - 2, o.h - 2); } else { ctx.fillStyle = '#fff6b0'; ctx.fillRect(o.x, o.y, o.w, o.h); ctx.fillStyle = '#ffe066'; if (o.w > o.h) for (let x = o.x; x < o.x + o.w; x += 8) ctx.fillRect(x, o.y + 4 + ((x / 8) % 2) * 4, 8, 2); else for (let y = o.y; y < o.y + o.h; y += 8) ctx.fillRect(o.x + 4 + ((y / 8) % 2) * 4, y, 2, 8); } },
  ring(o) { P.at(0, 0, 2); P.ring(o.x / 2, o.y / 2, o.R / 2, o.col || '#7ae0ff', a => Math.abs(U.angDiff(a, o.gap)) < o.gw / 2); P.ring(o.x / 2, o.y / 2, o.R / 2 - 1, o.col || '#7ae0ff', a => Math.abs(U.angDiff(a, o.gap)) < o.gw / 2); },
  drop(o) { const c = o.t < (o.safe || 0) ? '#2a5a88' : '#8ccaff'; sc(o.x, o.y + 1, o.r, c); ctx.fillStyle = c; ctx.fillRect(Math.round(o.x) - 1, Math.round(o.y) - o.r - 4, 2, 4); },
  boot(o) { if (o.t < o.delay) { if (Math.floor(o.t * 12) % 2) { ctx.fillStyle = 'rgba(255,90,60,.5)'; ctx.fillRect(o.fx - 20, o.fy - 6, 40, 6); } return; } P.at(Math.round(o.x), Math.round(o.y), 2); P.r(2, 0, 11, 17, '#e8c21a'); P.r(2, 15, 16, 5, '#e8c21a'); P.r(2, 20, 17, 2, '#3a3a3a'); P.r(4, 4, 2, 2, '#1a1a1a'); P.r(9, 4, 2, 2, '#1a1a1a'); },
  wave(o) { ctx.fillStyle = '#ffe9a0'; ctx.fillRect(o.x, o.y + 6, o.w, o.h - 6); ctx.fillStyle = '#fff'; ctx.fillRect(o.x + 2, o.y, o.w - 4, 6); },
  needle(o) { const [x1, y1, x2, y2] = lineEnds(o); strokeLine(x1, y1, x2, y2, 3, o.col || '#d8dce4'); ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(x1) - 1, Math.round(y1) - 1, 2, 2); ctx.fillStyle = '#120a0a'; ctx.fillRect(Math.round(x2) - 1, Math.round(y2) - 1, 2, 2); },
  pin(o) { const [x1, y1, x2, y2] = lineEnds(o); strokeLine(x1, y1, x2, y2, 2, '#d8dce4'); sc(x2, y2, 4, o.col || '#e84a8a'); },
  thread(o) { ctx.fillStyle = '#d23a4a'; ctx.fillRect(o.x, o.y, o.w, o.h); ctx.fillStyle = '#ff8a8a'; for (let x = o.x; x < o.x + o.w; x += 10) ctx.fillRect(x, o.y + 2, 5, 2); },
  cushion(o) { sc(o.x, o.y, 14, '#8e2630'); sc(o.x, o.y, 12, '#c23a44'); sl(o.x - 6, o.y - 10, o.x - 4, o.y + 10, '#9e2a33'); sl(o.x + 6, o.y - 10, o.x + 4, o.y + 10, '#9e2a33'); },
  bigNeedle(o) { const [x1, y1, x2, y2] = lineEnds(o); strokeLine(x1, y1, x2, y2, 5, '#c8ccd4'); strokeLine(x1, y1, x2, y2, 2, '#fff'); sc(x2, y2, 3, '#120a0a'); },
  stitch(o) { ctx.fillStyle = o.t < o.safe ? '#6a2030' : '#ff5a6a'; ctx.fillRect(Math.round(o.x) - 3, Math.round(o.y) - 1, 6, 3); },
  bar(o) { const segs = Math.ceil(o.h / 8); for (let i = 0; i < segs; i++) { const yy = o.y + o.h - (i + 1) * 8; const fr = i * 8 / 150; ctx.fillStyle = fr > 0.55 ? '#ff4a3a' : fr > 0.35 ? '#ffd24a' : '#3ad88a'; ctx.fillRect(o.x, Math.max(o.y, yy), o.w, Math.min(6, o.y + o.h - Math.max(o.y, yy))); } },
  disc(o) { sc(o.x, o.y, o.r, '#111'); P.ring(o.x / 2, o.y / 2, o.r / 2 - 2, '#333'); sc(o.x, o.y, 4, '#d23a4a'); const a = Clock.t * 8; ctx.fillStyle = '#666'; ctx.fillRect(Math.round(o.x + Math.cos(a) * 8), Math.round(o.y + Math.sin(a) * 8), 2, 2); },
  warnCirc(o) { if (Math.floor(o.t * 14) % 2) { P.at(0, 0, 2); P.ring(o.x / 2, o.y / 2, o.r / 2, '#ff5a4a'); } },
  static(o) { ctx.fillStyle = U.pick(['#fff', '#aaa', '#7ae0ff', '#666']); ctx.fillRect(Math.round(o.x) - 3, Math.round(o.y) - 3, 6, 6); },
  rain(o) { const [x1, y1, x2, y2] = lineEnds(o); strokeLine(x1, y1, x2, y2, 2, '#8ccaff'); },
  miniUmb(o) { P.at(Math.round(o.x / 2) * 2, Math.round(o.y / 2) * 2, 2); for (let dy = -4; dy <= 0; dy++) { const w = Math.round(6 * Math.sqrt(1 - (dy / 4.5) ** 2)); P.r(-w, dy, 2 * w + 1, 1, '#8a5ab0'); } P.r(0, 1, 1, 4, '#3a2a20'); P.r(-1, 4, 1, 1, '#3a2a20'); },
  bolt(o) { if (o.t < o.delay) { if (Math.floor(o.t * 16) % 2) { ctx.fillStyle = 'rgba(200,220,255,.6)'; ctx.fillRect(o.x + o.w / 2 - 1, o.y, 2, o.h); } return; } ctx.fillStyle = '#fff'; let x = o.x + o.w / 2; for (let y = o.y; y < o.y + o.h; y += 10) { const nx = o.x + o.w / 2 + U.rand(-6, 6); ctx.fillRect(Math.min(x, nx) - 3, y, Math.abs(nx - x) + 6, 10); x = nx; } ctx.fillStyle = 'rgba(180,210,255,.4)'; ctx.fillRect(o.x, o.y, o.w, o.h); },
  hand(o) { const [x1, y1, x2, y2] = lineEnds(o); const safe = o.t < o.safe; strokeLine(x1, y1, x2, y2, o.th, safe ? 'rgba(216,176,74,.35)' : '#d8b04a'); if (!safe) strokeLine(x1, y1, x2, y2, 2, '#fff3c0'); sc(x2, y2, 5, safe ? 'rgba(216,176,74,.35)' : '#d8b04a'); sc(x1, y1, 6, '#6e4220'); },
  spark2(o) { ctx.fillStyle = Math.floor(o.t * 10) % 2 ? '#ffc23a' : '#ff6a1a'; ctx.fillRect(Math.round(o.x) - 3, Math.round(o.y) - 3, 6, 6); },
  gear(o) { const r = o.gr || o.r; const n = r > 12 ? 10 : 7; ctx.fillStyle = '#a8883a'; for (let i = 0; i < n; i++) { const a = o.rot + i / n * Math.PI * 2; ctx.fillRect(Math.round(o.x + Math.cos(a) * r) - 3, Math.round(o.y + Math.sin(a) * r) - 3, 6, 6); } sc(o.x, o.y, r - 2, '#8a7040'); sc(o.x, o.y, Math.max(2, r / 2.6), '#2a2116'); },
  bob(o) { if (o.px != null) { strokeLine(o.px, o.py, o.x, o.y, 4, '#b8902a'); } sc(o.x, o.y, o.r, o.t < o.safe ? 'rgba(216,176,74,.4)' : '#d8b04a'); sc(o.x - 5, o.y - 5, 4, '#fff3c0'); },
  numeral(o) { if (o.delay && o.t < o.delay && Math.floor(o.t * 14) % 2) return; ctx.fillStyle = '#efe6cc'; setFont(10, true); const w = ctx.measureText(o.txt).width + 6; ctx.fillRect(Math.round(o.x - w / 2), Math.round(o.y - 8), Math.round(w), 16); text(o.txt, o.x, o.y - 5, { size: 10, ps: true, c: '#3a2a1a', align: 'center' }); },
  spark(o) { const k = Math.floor(o.t * 10) % 2; ctx.fillStyle = '#6aff8a'; ctx.fillRect(Math.round(o.x) - 1, Math.round(o.y) - 6 - k, 2, 12 + 2 * k); ctx.fillRect(Math.round(o.x) - 6 - k, Math.round(o.y) - 1, 12 + 2 * k, 2); ctx.fillStyle = '#e0ffe8'; ctx.fillRect(Math.round(o.x) - 1, Math.round(o.y) - 1, 2, 2); }
};

// ---------------------------------------------------------- CENA DE BATALHA
class Battle {
  // no celular dá pra tocar nos botões da batalha; no PC o mouse fica desligado aqui
  get mouse() { return TOUCH && (this.state === 'menu' || this.state === 'sub' || this.state === 'text'); }
  constructor(key, opt = {}) {
    const E = ENEMIES[key]; this.key = key; this.E = E; this.opt = opt;
    this.hp = E.hp; this.calm = 0; this.turn = 0; this.t = 0; this.diff = 1; this.flags = {};
    const T = BOSS_TIER[key]; this.tier = T; if (T) { this.diff = T.d; this.atk = T.atk; } this.maxDiff = T ? T.d + 0.45 : 1.6;
    this.box = { ...TEXTBOX }; this.boxT = { ...TEXTBOX };
    this.soul = { x: 320, y: 320 }; this.inv = 0; this.bullets = []; this.parts = []; this.nums = []; this.pv = {};
    this.sel = 0; this.sub = 0; this.list = null; this.ex = 320; this.ey = E.ey || 140; this.shakeE = 0; this.alpha = 0; this.hpShow = 0; this.hpDisp = E.hp;
    this.mode = 'normal'; this.wind = { x: 0, y: 0 }; this.flash = 0; this.dt = 0; this.fade = 1; this.cut = 0; this.over = false;
    this.state = 'menu'; this.typer = new Typer(E.intro || ('• ' + E.name + ' aparece!'));
    this.dk = mkCanvas(W, H);
    Sound.play(E.music || 'battle');
  }
  enter() { }
  uses(k) { const n = this.flags[k] || 0; this.flags[k] = n + 1; return n; }
  used(k) { return !!this.flags[k]; }
  addCalm(n) { this.calm = U.clamp(this.calm + n, 0, 100); }
  add(o) { const b = Object.assign({ shape: 'c', vx: 0, vy: 0, t: 0, life: 10 }, o); this.bullets.push(b); return b; }
  get st() { return stats(Save.d); }
  say(lines, next) { this.state = 'text'; this.q = lines.slice(); this.typer = new Typer(this.q.shift()); this.after = next; }
  flavor() {
    const E = this.E;
    if (this.calm >= 100) return E.calmMsg || ('• ' + E.name + ' não quer mais lutar.');
    if (this.hp < E.hp * 0.3 && E.low) return E.low;
    return U.pick(E.flavor);
  }
  toMenu() { this.state = 'menu'; this.boxT = { ...TEXTBOX }; this.mode = 'normal'; this.wind.x = 0; this.typer = new Typer(this.flavor()); }

  // ----- ações do jogador
  choose() {
    const E = this.E;
    if (this.sel === 0) { this.state = 'aim'; this.aimR = 130; this.aimT = 0; Sound.sfx('ok'); }
    else if (this.sel === 1) { this.list = { kind: 'acts', items: ['Observar', ...E.acts.map(a => a.n)] }; this.sub = 0; this.state = 'sub'; Sound.sfx('ok'); }
    else if (this.sel === 2) { if (!Save.d.items.length) { Sound.sfx('back'); return; } this.list = { kind: 'items', items: Save.d.items.map(i => ITEMS[i].name) }; this.sub = 0; this.state = 'sub'; Sound.sfx('ok'); }
    else { this.list = { kind: 'mercy', items: E.boss ? ['Poupar'] : ['Poupar', 'Fugir'] }; this.sub = 0; this.state = 'sub'; Sound.sfx('ok'); }
  }
  pickSub() {
    const L = this.list, i = this.sub, E = this.E;
    if (L.kind === 'acts') {
      if (i === 0) return this.say([`• ${E.name.toUpperCase()} — ATQ ${E.atk} DEF ${E.def}`, '• ' + E.check], () => this.enemyTurn());
      const act = E.acts[i - 1];
      if (act.menu === 'mems') {
        const avail = Save.d.mems.filter(m => !this.flags['mem_' + m]);
        if (!avail.length) return this.say(Save.d.mems.length ? ['• Você já contou tudo o que lembrava.'] : ['• Você tenta lembrar de alguma coisa...', '• ...mas suas mãos estão vazias.'], () => this.enemyTurn());
        this.list = { kind: 'mems', items: avail.map(m => MEMS[m].name), ids: avail }; this.sub = 0; return;
      }
      if (act.ach) Ach.give(act.ach);
      const before = this.calm; let lines;
      if (act.fn) lines = act.fn(this); else { this.addCalm(act.calm); lines = act.t.map(s => '• ' + s); }
      if (before < 100 && this.calm >= 100 && E.calmMsg) lines.push(E.calmMsg);
      return this.say(lines, () => this.enemyTurn());
    }
    if (L.kind === 'mems') {
      const id = L.ids[i]; this.flags['mem_' + id] = 1; const before = this.calm; this.addCalm(25); Sound.sfx('spark');
      const lines = MEMS[id].battle.slice(); if (before < 100 && this.calm >= 100) lines.push(E.calmMsg);
      return this.say(lines, () => this.enemyTurn());
    }
    if (L.kind === 'items') {
      const id = Save.d.items[i], it = ITEMS[id]; Save.d.items.splice(i, 1);
      const mx = this.st.maxhp, before = Save.d.hp; Save.d.hp = Math.min(mx, Save.d.hp + it.heal); Sound.sfx('heal'); Ach.ate();
      return this.say([`• Você comeu: ${it.name}.`, '• ' + it.eat, Save.d.hp >= mx ? '• Seu CALOR está no máximo!' : `• Recuperou ${Save.d.hp - before} de CALOR.`], () => this.enemyTurn());
    }
    if (L.kind === 'mercy') {
      if (i === 1) { Sound.sfx('back'); this.state = 'flee'; this.fleeT = 0; return; }
      if (this.calm >= 100 && this.tier && this.turn < this.tier.min) return this.say(['• ' + E.name + ' quer parar...', '• ...mas ainda tem coisa presa na garganta. (Aguente mais ' + (this.tier.min - this.turn) + (this.tier.min - this.turn > 1 ? ' turnos.)' : ' turno.)')], () => this.enemyTurn());
      if (this.calm >= 100) {
        if (E.spareLine) { this.bubbleThen(E.spareLine, () => this.doSpare()); } else this.doSpare();
        return;
      }
      return this.say(['• Você tenta acalmar ' + E.name + '...', '• ...mas ainda não é a hora.'], () => this.enemyTurn());
    }
  }
  bubbleThen(txt, next) { this.state = 'bubble'; this.bubble = new Typer(txt, SPK[this.E.voice] ? SPK[this.E.voice].voice : { f: 500, w: 'tri' }); this.bubbleNext = next; this.bT = 0; }
  doSpare() { this.state = 'sparing'; this.spT = 0; Sound.sfx('spare'); Save.d.spares++; Ach.give('faisca'); if (this.E.boss) { Ach.give(this.key); if (!this.tookDmg) Ach.give('intocavel'); } }
  strike(acc) {
    const E = this.E;
    if (acc <= 0) { Sound.sfx('miss'); this.nums.push({ x: this.ex, y: this.ey - 40, t: 0, s: 'ERROU', c: '#bbb' }); this.state = 'atkfx'; this.fxT = 0; this.dmg = 0; return; }
    let dmg = Math.round(this.st.atk * (0.6 + 1.6 * Math.pow(acc, 1.5)) - E.def + U.rand(0, 2)); dmg = Math.max(1, dmg);
    if (acc > 0.92) dmg = Math.round(dmg * 1.25);
    this.dmg = dmg; this.state = 'atkfx'; this.fxT = 0; Sound.sfx('flame');
    for (let i = 0; i < 26; i++) { const a = Math.random() * Math.PI * 2, s = U.rand(60, 220); this.parts.push({ x: this.ex, y: this.ey, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: U.rand(0.4, 0.8), c: U.pick(['#ff6a1a', '#ffc23a', '#fff6d0']), s: U.ri(2, 4) }); }
  }
  applyHit() {
    const E = this.E; if (!this.dmg) return;
    Sound.sfx('hit'); this.shakeE = 0.5; this.hpShow = 1.6; this.hp = Math.max(0, this.hp - this.dmg);
    this.nums.push({ x: this.ex, y: this.ey - 50, t: 0, s: String(this.dmg), c: '#ff5a4a', crit: this.dmg && this.aimAcc > 0.92 });
    if (this.calm > 0 && this.calm < 100) this.calm = Math.max(0, this.calm - 10);
  }
  afterHit() {
    const E = this.E;
    if (this.hp <= 0) { if (E.dieLine) this.bubbleThen(E.dieLine, () => this.doKill()); else this.doKill(); return; }
    if (E.hurtLines && Math.random() < 0.6) { this.bubbleThen(U.pick(E.hurtLines), () => this.enemyTurn()); return; }
    this.enemyTurn();
  }
  doKill() { this.state = 'dying'; this.dyT = 0; Sound.sfx('dust'); Save.d.kills++; Ach.give('cinza'); if (this.E.boss && !this.tookDmg) Ach.give('intocavel'); }

  // ----- turno do inimigo
  enemyTurn() {
    const E = this.E;
    const name = E.pattern ? E.pattern(this) : E.patterns[this.turn % E.patterns.length];
    this.pat = PAT[name]; const [bw, bh] = this.pat.box;
    this.boxT = { x: 320 - bw / 2, y: 302 - bh / 2, w: bw, h: bh };
    let line = E.line ? E.line(this) : E.lines[this.turn % E.lines.length];
    if (this.calm >= 100 && E.calmLine && !this.flags.saidCalm) { this.flags.saidCalm = 1; line = E.calmLine; }
    this.state = 'etalk'; this.bubble = new Typer(line, SPK[E.voice] ? SPK[E.voice].voice : { f: 500 + (E.hp % 7) * 40, w: 'tri', v: 0.09 }); this.bT = 0;
    this.bullets = []; this.pv = {};
  }
  startDodge() {
    const p = this.pat, b = this.boxT; this.state = 'dodge'; this.pt = 0; this.pv = {}; this.bullets = []; this.mode = p.mode || 'normal'; this.wind.x = 0;
    const sa = p.soulAt || [0.5, 0.5]; this.soul.x = b.x + b.w * sa[0]; this.soul.y = b.y + b.h * sa[1];
    if (p.start) p.start(this);
  }
  endTurn() { this.bullets = []; this.turn++; this.diff = Math.min(this.maxDiff, this.diff + 0.05); if (this.E.phase2 && !this.p2 && this.hp > 0 && (this.hp < this.E.hp * 0.5 || this.calm >= 50 || this.turn >= 6)) { this.p2 = true; return this.E.phase2(this); } this.toMenu(); }
  hurt(mult = 1) {
    if (this.inv > 0) return;
    const dmg = Math.max(1, Math.round((this.atk || this.E.atk) * mult) - this.st.def);
    Save.d.hp -= dmg; this.inv = 1; this.tookDmg = true; FX.shake(4, 0.2); Sound.sfx('hurt');
    if (Save.d.hp <= 0) { Save.d.hp = 0; this.state = 'dead'; this.deadT = 0; Sound.stopMusic(0.05); Sound.sfx('break'); }
  }
  finish(res) {
    if (this.over) return; this.over = true;
    FX.fadeTo(1, 0.35).then(() => { if (this.opt.onEnd) this.opt.onEnd(res); else Game.set(Title); });
  }

  // ----- update
  update(dt) {
    this.t += dt; this.dt = dt;
    if (this.alpha < 1) this.alpha = Math.min(1, this.alpha + dt * 3);
    const k = Math.min(1, dt * 12); for (const p of ['x', 'y', 'w', 'h']) this.box[p] = U.lerp(this.box[p], this.boxT[p], k);
    if (this.shakeE > 0) this.shakeE -= dt; if (this.hpShow > 0) this.hpShow -= dt; if (this.inv > 0) this.inv -= dt; if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 2);
    this.hpDisp = U.lerp(this.hpDisp, this.hp, Math.min(1, dt * 6));
    for (const p of this.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 200 * dt; p.life -= dt; } this.parts = this.parts.filter(p => p.life > 0);
    for (const n of this.nums) n.t += dt; this.nums = this.nums.filter(n => n.t < 1.2);
    const E = this.E;
    switch (this.state) {
      case 'menu':
        this.typer.update(dt);
        if (Input.p('left')) { this.sel = (this.sel + 3) % 4; Sound.sfx('move'); }
        if (Input.p('right')) { this.sel = (this.sel + 1) % 4; Sound.sfx('move'); }
        if (Mouse.menu(4, i => [32 + i * 148, 428, 132, 48], i => { this.sel = i; }) >= 0) { this.choose(); break; }
        if (Input.p('z')) this.choose();
        if (Input.p('x')) this.typer.skip();
        break;
      case 'sub': {
        const n = this.list.items.length;
        if (Input.p('up')) { this.sub = (this.sub - 2 + n) % n; Sound.sfx('move'); }
        if (Input.p('down')) { this.sub = (this.sub + 2) % n; Sound.sfx('move'); }
        if (Input.p('left')) { this.sub = this.sub % 2 ? this.sub - 1 : Math.min(n - 1, this.sub + 1); Sound.sfx('move'); }
        if (Input.p('right')) { this.sub = this.sub % 2 ? this.sub - 1 : Math.min(n - 1, this.sub + 1); Sound.sfx('move'); }
        if (this.sub >= n) this.sub = n - 1;
        if (Mouse.on()) {
          const pg = Math.floor(this.sub / 6);
          if (Mouse.menu(4, i => [32 + i * 148, 428, 132, 48], i => { this.sel = i; }) >= 0) { this.choose(); break; }
          if (n > 6 && Mouse.pick(1, () => [TEXTBOX.x + TEXTBOX.w - 180, TEXTBOX.y + TEXTBOX.h - 36, 176, 34]) === 0 && Mouse.tap()) { this.sub = ((pg + 1) * 6) % n; Sound.sfx('move'); break; }
          if (Mouse.menu(Math.min(6, n - pg * 6), j => [TEXTBOX.x + 30 + (j % 2) * 260, TEXTBOX.y + 16 + Math.floor(j / 2) * 32, 250, 32], j => { this.sub = pg * 6 + j; }) >= 0) { Sound.sfx('ok'); this.pickSub(); break; }
        }
        if (Input.p('z')) { Sound.sfx('ok'); this.pickSub(); }
        else if (Input.p('x') || Input.p('c')) { Sound.sfx('back'); if (this.list.kind === 'mems') { this.list = { kind: 'acts', items: ['Observar', ...E.acts.map(a => a.n)] }; this.sub = 0; } else this.toMenuNoReset(); }
        break;
      }
      case 'text':
        this.typer.update(dt);
        if (Input.p('z') || Input.p('x') || Mouse.tap()) {
          if (!this.typer.done) this.typer.skip();
          else if (this.q.length) this.typer = new Typer(this.q.shift());
          else { const a = this.after; this.after = null; a && a(); }
        }
        break;
      case 'aim':
        this.aimT += dt; this.aimR = 130 - this.aimT * 115;
        if (Input.p('z')) { const d = Math.abs(this.aimR - 26); const acc = d > 70 ? 0 : 1 - d / 70; this.aimAcc = acc; this.strike(acc); }
        else if (this.aimR <= -10) { this.aimAcc = 0; this.strike(0); }
        break;
      case 'atkfx':
        this.fxT += dt;
        if (this.fxT > 0.3 && !this.hitDone) { this.hitDone = true; this.applyHit(); }
        if (this.fxT > 1.1) { this.hitDone = false; this.afterHit(); }
        break;
      case 'bubble':
        this.bubble.update(dt); this.bT += dt;
        if (Input.p('z') || Input.p('x')) { if (!this.bubble.done) this.bubble.skip(); else { const n = this.bubbleNext; this.bubbleNext = null; n(); } }
        else if (this.bubble.done && this.bT > 3.5) { const n = this.bubbleNext; this.bubbleNext = null; n(); }
        break;
      case 'etalk':
        this.bubble.update(dt); this.bT += dt;
        this.soul.x = this.boxT.x + this.boxT.w / 2; this.soul.y = this.boxT.y + this.boxT.h / 2;
        if (Input.p('z') || Input.p('x')) { if (!this.bubble.done) this.bubble.skip(); else this.startDodge(); }
        else if (this.bubble.done && this.bT > 2.6) this.startDodge();
        break;
      case 'dodge': this.updDodge(dt); break;
      case 'sparing':
        this.spT += dt;
        if (this.spT > 1.2) { this.gone = true; this.state = 'x'; const g = E.gold || Math.round(E.exp * 0.8); Save.d.gold = (Save.d.gold || 0) + g; if (Save.d.gold >= 300) Ach.give('rico'); this.say([`• Você poupou ${E.name}.`, `• Ganhou 0 CINZA e ${g} FICHAS.`], () => this.finish('spare')); }
        break;
      case 'dying':
        this.dyT += dt; this.cut = Math.min(1, this.dyT / 1.3);
        if (Math.random() < 0.9) for (let i = 0; i < 3; i++) this.parts.push({ x: this.ex + U.rand(-60, 60), y: this.ey - 90 + this.cut * 180, vx: U.rand(-20, 40), vy: U.rand(-90, -30), life: U.rand(0.6, 1.2), c: U.pick(['#777', '#999', '#555', '#bbb']), s: 2, ash: true });
        if (this.dyT > 1.6) {
          this.gone = true; this.state = 'x'; const up = Save.gainExp(E.exp);
          const g = Math.round((E.gold || E.exp) * 0.5); Save.d.gold = (Save.d.gold || 0) + g; const lines = [`• ${E.name} virou cinzas.`, `• Ganhou ${E.exp} CINZA e ${g} FICHAS.`]; if (up) { lines.push(`• Seu LV subiu para ${Save.d.lv}. Você se sente... mais forte?`); Sound.sfx('lvl'); }
          this.say(lines, () => this.finish('kill'));
        }
        break;
      case 'flee':
        this.fleeT += dt; this.soul.x -= 260 * dt;
        if (this.fleeT > 0.8) { this.state = 'x'; this.say(['• Você saiu de fininho...'], () => this.finish('flee')); }
        break;
      case 'dead':
        this.deadT += dt;
        if (this.deadT > 0.9 && !this.shattered) { this.shattered = true; Sound.sfx('shard'); for (let i = 0; i < 8; i++) { const a = U.rand(-Math.PI, 0); this.parts.push({ x: this.soul.x, y: this.soul.y, vx: Math.cos(a) * U.rand(60, 160), vy: Math.sin(a) * U.rand(80, 200), life: 2, c: U.pick(['#ff6a1a', '#ffc23a']), s: 4 }); } }
        if (this.deadT > 2.6 && !this.over) { this.over = true; Game.set(new GameOver()); }
        break;
    }
  }
  toMenuNoReset() { this.state = 'menu'; }
  updDodge(dt) {
    const p = this.pat; this.pt += dt;
    const focus = Input.h('run'), sp = focus ? 75 : 150;
    const mv = Input.move(), dx = mv.x, dy = mv.y;
    const s = this.soul, b = this.box;
    s.x += (dx * sp + this.wind.x * (focus ? 0.6 : 1)) * dt; s.y += (dy * sp + this.wind.y) * dt;
    s.x = U.clamp(s.x, b.x + 10, b.x + b.w - 10); s.y = U.clamp(s.y, b.y + 10, b.y + b.h - 10);
    if (this.pt > 0.15) p.tick(this, dt, this.pt);
    if (this.E.boss && this.E.hp && every(this, '_heal', this.tier ? this.tier.heal : 3.4)) { const bb = this.boxT; this.add({ x: U.rand(bb.x + 20, bb.x + bb.w - 20), y: U.rand(bb.y + 20, bb.y + bb.h - 20), r: 6, d: 'spark', heal: true, life: 2.4, lit: true }); }
    const hr = focus ? 3 : 4;
    for (const o of this.bullets) {
      o.t += dt;
      if (o.upd) o.upd(o, dt, this);
      o.vx += (o.ay ? 0 : 0); o.vy += (o.ay || 0) * dt; o.x += o.vx * dt; o.y += o.vy * dt;
      if (o.vr) o.rot = (o.rot || 0) + o.vr * dt;
      if (o.vR) o.R += o.vR * dt;
      if (o.delay && !o.fired && o.t >= o.delay) { o.fired = 1; if (o.sfxOn) Sound.sfx(o.sfxOn); if (o.onFire) o.onFire(o, this); }
      if (o.t > o.life) o.dead = true;
      const m = 160; if (!o.keep && (o.x < b.x - m || o.x > b.x + b.w + m || o.y < b.y - m || o.y > b.y + b.h + m)) o.dead = true;
      if (o.dead || o.t < (o.safe || 0) || (o.delay && o.t < o.delay)) continue;
      let hit = false;
      if (o.shape === 'c') hit = U.dist(o.x, o.y, s.x, s.y) < o.r + hr;
      else if (o.shape === 'r') hit = s.x + hr > o.x && s.x - hr < o.x + o.w && s.y + hr > o.y && s.y - hr < o.y + o.h;
      else if (o.shape === 'l') { const [x1, y1, x2, y2] = lineEnds(o); hit = U.segDist(s.x, s.y, x1, y1, x2, y2) < o.th / 2 + hr; }
      else if (o.shape === 'ring') { const d = U.dist(o.x, o.y, s.x, s.y); if (Math.abs(d - o.R) < o.th / 2 + hr) { const a = Math.atan2(s.y - o.y, s.x - o.x); hit = Math.abs(U.angDiff(a, o.gap)) > o.gw / 2; } }
      if (hit) {
        if (o.heal) { o.dead = true; Save.d.hp = Math.min(this.st.maxhp, Save.d.hp + 3); Sound.sfx('spark'); }
        else { this.hurt(o.dmg || 1); if (this.state === 'dead') return; }
      }
    }
    this.bullets = this.bullets.filter(o => !o.dead);
    if (this.pt >= p.dur) this.endTurn();
  }

  // ----- desenho
  draw() {
    const E = this.E, t = this.t;
    // fundo
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.5; ctx.fillStyle = this.bg || E.bg || '#222';
    for (let i = 0; i < 9; i++) { const y = 20 + i * 26 + Math.sin(t + i) * 3; ctx.fillRect(0, Math.round(y), W, 2); }
    for (let i = 0; i < 12; i++) { const x = ((i * 60 + t * 12) % (W + 60)) - 30; ctx.fillRect(Math.round(x), 10, 2, 220); }
    ctx.globalAlpha = 1;
    // inimigo
    if (!this.gone) this.drawEnemy();
    // números e partículas
    for (const p of this.parts) { ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s * 2, p.s * 2); } ctx.globalAlpha = 1;
    // mira (fósforo)
    if (this.state === 'aim') {
      P.at(0, 0, 2); P.ring(this.ex / 2, this.ey / 2, 13, 'rgba(255,255,255,.8)'); P.ring(this.ex / 2, this.ey / 2, 12, 'rgba(255,255,255,.3)');
      if (this.aimR > 0) { P.ring(this.ex / 2, this.ey / 2, this.aimR / 2, '#ff8a2a'); P.ring(this.ex / 2, this.ey / 2, this.aimR / 2 + 1, '#ffc23a'); }
      text(TOUCH ? 'OK!' : '!', this.ex, this.ey - 8, { size: 12, ps: true, c: '#fff', align: 'center' });
    }
    if (this.state === 'atkfx' && this.fxT < 0.35) glow(this.ex, this.ey, 90 * (1 - this.fxT), '255,160,60', 0.6);
    if (this.hpShow > 0 && E.hp) {
      const bw = 140, x = this.ex - bw / 2, y = this.ey + (E.s || 4) * (SPRH[E.draw] || 20) * 0.5 + 18;
      ctx.fillStyle = '#3a0a0a'; ctx.fillRect(x, Math.min(y, 228), bw, 10); ctx.fillStyle = '#ff8a2a'; ctx.fillRect(x, Math.min(y, 228), bw * this.hpDisp / E.hp, 10);
    }
    for (const n of this.nums) { const yy = n.y - n.t * 30 - Math.sin(Math.min(1, n.t * 3) * Math.PI) * 10; text(n.s, n.x, yy, { size: 20, ps: true, c: n.c, align: 'center', shadow: '#000' }); if (n.crit) text('EM CHEIO!', n.x, yy - 22, { size: 10, ps: true, c: '#ffc23a', align: 'center', shadow: '#000' }); }
    // balão
    if ((this.state === 'etalk' || this.state === 'bubble') && this.bubble) this.drawBubble();
    // caixa
    const b = this.box, bx = Math.round(b.x), by = Math.round(b.y), bw = Math.round(b.w), bh = Math.round(b.h);
    ctx.fillStyle = '#000'; ctx.fillRect(bx, by, bw, bh);
    if (this.state === 'dodge' || this.state === 'dead') this.drawArena(bx, by, bw, bh);
    ctx.fillStyle = '#fff'; ctx.fillRect(bx - 4, by - 4, bw + 8, 4); ctx.fillRect(bx - 4, by + bh, bw + 8, 4); ctx.fillRect(bx - 4, by, 4, bh); ctx.fillRect(bx + bw, by, 4, bh);
    if (this.state === 'dodge' && this.mode === 'wind') this.drawWind(bx, by, bw, bh);
    if (['menu', 'text'].includes(this.state) || (this.state === 'x' && this.typer)) drawTyped(this.typer.text, this.typer.n, TEXTBOX.x + 26, TEXTBOX.y + 18, TEXTBOX.w - 50, { size: 30, lh: 32 });
    if (this.state === 'sub') this.drawSub();
    if (this.state === 'dodge' && E.tutorial && this.turn === 0) text(`Setas: mover   •   Segure ${KEY.run}: encolher a brasa`, 320, by - 30, { size: 24, c: '#ffc23a', align: 'center' });
    if (this.state === 'flee') drawEmber(this.soul.x, this.soul.y, 2, t);
    this.drawHud();
    this.drawButtons();
  }
  drawEnemy() {
    const E = this.E, s = E.s || 4, t = this.t;
    let ox = 0; if (this.shakeE > 0) ox = Math.round(Math.sin(this.shakeE * 60) * this.shakeE * 16);
    const o = { calm: this.calm >= 100, lx: (this.soul.x - 320) / 100, ly: (this.soul.y - 300) / 100, crack: this.hp < E.hp * 0.4 };
    ctx.save();
    ctx.globalAlpha = this.alpha * (this.state === 'sparing' ? Math.max(0, 1 - this.spT / 1.2) : 1);
    if (this.state === 'dying' || (this.state === 'x' && this.cut > 0)) { const top = this.ey - 120 + this.cut * 240; ctx.beginPath(); ctx.rect(0, top, W, 400); ctx.clip(); }
    SPR[E.draw](this.ex + ox, this.ey, s, t, o);
    if (this.state === 'sparing') { ctx.globalAlpha = 0.5 * Math.min(1, this.spT * 3); ctx.globalCompositeOperation = 'lighter'; SPR[E.draw](this.ex, this.ey, s, t, o); }
    ctx.restore();
    if (this.state === 'sparing') for (let i = 0; i < 2; i++) this.parts.push({ x: this.ex + U.rand(-60, 60), y: this.ey + U.rand(-60, 60), vx: 0, vy: -60, life: 0.6, c: '#fff6d0', s: 1 });
  }
  drawBubble() {
    const E = this.E, bw = 210, x = Math.min(this.ex + 96, W - bw - 10), y = 40;
    const lines = wrap(this.bubble.text, bw - 22, 24); const h = Math.max(50, lines.length * 24 + 22);
    ctx.fillStyle = '#fff'; ctx.fillRect(x, y, bw, h);
    ctx.beginPath(); ctx.moveTo(x, y + 24); ctx.lineTo(x - 16, y + 34); ctx.lineTo(x, y + 40); ctx.fill();
    drawTyped(this.bubble.text, this.bubble.n, x + 11, y + 10, bw - 22, { size: 24, lh: 24, c: '#000' });
  }
  drawArena(bx, by, bw, bh) {
    const t = this.t;
    ctx.save(); ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.clip();
    const lit = [];
    for (const o of this.bullets) { if (this.mode === 'dark' && o.lit) { lit.push(o); continue; } (BD[o.d] || BD.static)(o); }
    if (this.mode === 'dark') {
      const g = this.dk.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
      g.fillStyle = `rgba(2,3,10,${0.97 * (1 - this.flash * 0.85)})`; g.fillRect(bx, by, bw, bh);
      g.globalCompositeOperation = 'destination-out';
      const gr = g.createRadialGradient(this.soul.x, this.soul.y, 10, this.soul.x, this.soul.y, 66); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(this.soul.x - 70, this.soul.y - 70, 140, 140);
      ctx.drawImage(this.dk, 0, 0);
      for (const o of lit) (BD[o.d] || BD.static)(o);
    }
    ctx.restore();
    if (this.state === 'dead') { if (!this.shattered) { drawEmber(this.soul.x, this.soul.y, 2, 0, this.deadT > 0.3); if (this.deadT > 0.3) { ctx.fillStyle = '#000'; ctx.fillRect(Math.round(this.soul.x) - 1, Math.round(this.soul.y) - 10, 2, 20); } } return; }
    if (this.inv > 0 && Math.floor(this.inv * 12) % 2) return;
    const focus = Input.h('run');
    glow(this.soul.x, this.soul.y, 22, '255,140,40', 0.35);
    drawEmber(this.soul.x, this.soul.y, focus ? 1.5 : 2, t);
    if (focus) { ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(this.soul.x) - 2, Math.round(this.soul.y) - 2, 4, 4); }
  }
  drawWind(bx, by, bw, bh) {
    const dir = Math.sign(this.wind.x); if (!dir) return; const t = this.t;
    ctx.fillStyle = 'rgba(122,224,255,.7)';
    for (let i = 0; i < 4; i++) { const y = by + 18 + i * (bh - 36) / 3; const x = dir > 0 ? bx + bw + 10 + ((t * 40) % 10) : bx - 22 - ((t * 40) % 10); P.at(Math.round(x), Math.round(y), 2); if (dir > 0) { P.r(0, 0, 4, 1); P.r(3, -1, 1, 3); } else { P.r(0, 0, 4, 1); P.r(0, -1, 1, 3); } }
  }
  drawSub() {
    const L = this.list, x0 = TEXTBOX.x + 60, y0 = TEXTBOX.y + 20, page = Math.floor(this.sub / 6), pages = Math.ceil(L.items.length / 6);
    text(TOUCH ? "◀ VOLTAR" : "ESC: voltar", TEXTBOX.x + 4, TEXTBOX.y - 30, { size: 24, c: '#8a8a8a' });
    if (pages > 1) text(`pág. ${page + 1}/${pages}  ▲▼`, TEXTBOX.x + TEXTBOX.w - 30, TEXTBOX.y + TEXTBOX.h - 30, { size: 22, c: '#777', align: 'right' });
    L.items.forEach((s, i) => {
      if (Math.floor(i / 6) !== page) return;
      const j = i % 6, x = x0 + (j % 2) * 260, y = y0 + Math.floor(j / 2) * 32;
      let c = '#fff'; if (L.kind === 'mercy' && i === 0 && this.calm >= 100) c = '#ffb347';
      text('• ' + s, x, y, { size: s.length > 15 ? 26 : 30, c });
      if (i === this.sub) drawEmber(x - 20, y + 16, 2, this.t);
    });
    if (L.kind === 'items') { const it = ITEMS[Save.d.items[this.sub]]; if (it) text(`+${it.heal >= 999 ? 'TUDO' : it.heal} CALOR`, TEXTBOX.x + TEXTBOX.w - 4, TEXTBOX.y - 30, { size: 24, c: '#ffb347', align: 'right' }); }
    if (L.kind === 'mercy' || L.kind === 'acts' || L.kind === 'mems') { const bw = 120, x = TEXTBOX.x + TEXTBOX.w - bw - 4, y = TEXTBOX.y - 22; text('calma', x - 8, y - 8, { size: 24, c: '#aaa', align: 'right' }); ctx.fillStyle = '#2a2a2a'; ctx.fillRect(x, y, bw, 10); ctx.fillStyle = this.calm >= 100 ? '#ffb347' : '#7ab8ff'; ctx.fillRect(x, y, bw * this.calm / 100, 10); }
  }
  drawHud() {
    const d = Save.d, st = this.st, y = 400;
    text(d.name, 34, y, { size: 26 }); text('LV ' + d.lv, 170, y, { size: 26 });
    text('CALOR', 250, y + 2, { size: 12, ps: true, c: '#ffb347' });
    const bw = Math.min(160, 40 + st.maxhp * 2.4); ctx.fillStyle = '#5a1a0a'; ctx.fillRect(320, y + 2, bw, 18);
    ctx.fillStyle = '#ff6a1a'; const fr = U.clamp(d.hp / st.maxhp, 0, 1); ctx.fillRect(320, y + 2, bw * fr, 18); ctx.fillStyle = '#ffc23a'; ctx.fillRect(320, y + 2, bw * fr, 4);
    text(`${Math.max(0, d.hp)} / ${st.maxhp}`, 330 + bw, y, { size: 26 });
  }
  drawButtons() {
    const active = this.state === 'menu' || this.state === 'sub';
    for (let i = 0; i < 4; i++) {
      const x = 32 + i * 148, y = 432, w = 132, h = 40, on = active && this.sel === i;
      const c = on ? '#ffb347' : '#c86418';
      ctx.fillStyle = c; ctx.fillRect(x, y, w, 3); ctx.fillRect(x, y + h - 3, w, 3); ctx.fillRect(x, y, 3, h); ctx.fillRect(x + w - 3, y, 3, h);
      if (on) drawEmber(x + 22, y + 20, 2, this.t); else drawIcon(i, x + 14, y + 8, c);
      text(BTN[i], x + 44, y + 14, { size: 12, ps: true, c });
    }
  }
}
function drawIcon(i, x, y, c) {
  P.at(x, y, 2); ctx.fillStyle = c;
  if (i === 0) { P.r(6, 2, 2, 10); P.r(5, 0, 4, 3); }
  else if (i === 1) { P.r(1, 2, 10, 6); P.r(3, 8, 2, 2); P.r(2, 4, 1, 1, '#000'); P.r(5, 4, 1, 1, '#000'); P.r(8, 4, 1, 1, '#000'); ctx.fillStyle = c; }
  else if (i === 2) { P.r(2, 3, 8, 8); P.r(4, 1, 4, 2); P.r(4, 6, 4, 1, '#000'); ctx.fillStyle = c; }
  else { P.r(5, 1, 2, 2); P.r(3, 3, 6, 3); P.r(1, 5, 10, 2); P.r(5, 7, 2, 4); }
}
