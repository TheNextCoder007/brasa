'use strict';
// ================= ATAQUES NOVOS (parque, quintal, biblioteca, cozinha, Seu Mola, Dona Traça) =================
// ---- Pipoca
PAT.popcorn = { dur: 7, box: [220, 150], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 0.75 / B.diff); i--;) {
  const x = U.rand(b.x + 20, b.x + b.w - 20);
  B.add({ x, y: b.y + b.h - 8, r: 6, d: 'kernel', delay: 0.6, life: 0.62, safe: 99, keep: true, onFire(o) { Sound.sfx('pop'); for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.35; B.add({ x: o.x, y: o.y, vx: Math.cos(a) * 120 * B.diff, vy: Math.sin(a) * 210 * B.diff, ay: 300, r: 5, d: 'popcorn', life: 3 }); } } });
} } };
PAT.popRain = { dur: 7, box: [200, 150], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 0.28 / B.diff); i--;) B.add({ x: U.rand(b.x + 8, b.x + b.w - 8), y: b.y - 8, vx: U.rand(-30, 30), vy: U.rand(60, 90) * B.diff, ay: 90, r: 5, d: 'popcorn', upd(o) { if (!o.bn && o.y > b.y + b.h - 6) { o.bn = 1; o.vy = -Math.abs(o.vy) * 0.5; } } }); } };
// ---- Bilhete
PAT.ticketSlice = { dur: 7, box: [230, 150], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 0.6 / B.diff); i--;) {
  const L = Math.random() < .5, y = U.clamp(B.soul.y + U.rand(-25, 25), b.y + 10, b.y + b.h - 10);
  B.add({ shape: 'r', x: L ? b.x - 30 : b.x + b.w + 4, y: y - 5, w: 26, h: 10, vx: (L ? 1 : -1) * 190 * B.diff, d: 'ticket' });
} } };
PAT.ticketFan = { dur: 7, box: [220, 170], soulAt: [0.5, 0.8], tick(B) { const b = B.boxT, cx = b.x + b.w / 2; for (let i = every(B, 'a', 1.0 / B.diff); i--;) {
  const base = Math.atan2(B.soul.y - b.y, B.soul.x - cx);
  for (let k = -2; k <= 2; k++) { const a = base + k * 0.28; B.add({ shape: 'r', x: cx - 8, y: b.y - 4, w: 16, h: 8, vx: Math.cos(a) * 130 * B.diff, vy: Math.sin(a) * 130 * B.diff, d: 'ticket' }); }
} } };
// ---- Picolé
PAT.meltDrip = { dur: 7, box: [210, 150], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 0.35 / B.diff); i--;) B.add({ x: U.rand(b.x + 8, b.x + b.w - 8), y: b.y + 4, r: 5, d: 'goo', safe: 0.4, hold: 0.4, upd(o) { if (o.t > o.hold) o.ay = 380 * B.diff; if (o.y > b.y + b.h - 6 && !o.sp) { o.sp = 1; o.dead = true; B.add({ shape: 'r', x: o.x - 12, y: b.y + b.h - 6, w: 24, h: 6, d: 'puddle', life: 1.6, safe: 0.2 }); } } }); } };
PAT.stickFall = { dur: 7, box: [230, 150], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 0.7 / B.diff); i--;) { const x = U.clamp(B.soul.x + U.rand(-50, 50), b.x + 8, b.x + b.w - 8); B.add({ shape: 'r', x: x - 4, y: b.y - 40, w: 8, h: 34, vy: 0, delay: 0.5, d: 'stick', upd(o) { if (o.t > o.delay) o.vy = 360 * B.diff; } }); } } };
// ---- Floco
PAT.flakeSpin = { dur: 8, box: [200, 180], tick(B, dt, t) { const b = B.boxT, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  for (let i = every(B, 'a', 0.16 / B.diff); i--;) { B.pv.ang = (B.pv.ang || 0) + 0.55; for (let k = 0; k < 3; k++) { const a = B.pv.ang + k * Math.PI * 2 / 3; B.add({ x: cx, y: cy, vx: Math.cos(a) * 80 * B.diff, vy: Math.sin(a) * 80 * B.diff, r: 4, d: 'flake', safe: 0.25 }); } }
} , soulAt: [0.5, 0.9] };
PAT.blizzard = { dur: 8, box: [240, 150], mode: 'wind', tick(B, dt, t) { const b = B.boxT; windCycle(B, t, 3, 70); for (let i = every(B, 'a', 0.12 / B.diff); i--;) B.add({ x: U.rand(b.x - 40, b.x + b.w + 40), y: b.y - 6, vx: Math.sin(t) * 60, vy: U.rand(70, 110) * B.diff, r: 4, d: 'flake' }); } };
// ---- Marcador e Livro
PAT.ribbonFall = { dur: 7.5, box: [230, 160], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 0.9 / B.diff); i--;) { const x0 = U.rand(b.x + 20, b.x + b.w - 20), ph = Math.random() * 6; for (let k = 0; k < 6; k++) B.add({ x: x0, y: b.y - 8 - k * 10, vy: 80 * B.diff, r: 4, d: 'ribbon', upd(o) { o.x = x0 + Math.sin(o.t * 4 + ph + k * 0.4) * 34; } }); } } };
PAT.pageFlip = { dur: 7.5, box: [240, 150], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 0.7 / B.diff); i--;) { const L = Math.random() < .5, y = U.rand(b.y + 15, b.y + b.h - 15); B.add({ shape: 'r', x: L ? b.x - 22 : b.x + b.w + 2, y: y - 10, w: 20, h: 20, vx: (L ? 1 : -1) * 120 * B.diff, d: 'page', upd(o) { o.y = y - 10 + Math.sin(o.t * 6) * 16; } }); } } };
PAT.letterRain = { dur: 8, box: [220, 160], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 0.25 / B.diff); i--;) B.add({ x: U.rand(b.x + 10, b.x + b.w - 10), y: b.y - 8, vy: U.rand(100, 140) * B.diff, r: 6, d: 'letter', txt: U.pick('ABCDEFGHIJLMNOPQRSTUVXZ'.split('')) }); } };
// ---- Panela e Colher
PAT.steamCols = { dur: 8, box: [250, 160], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 1.0 / B.diff); i--;) { const cols = 5, safe = U.ri(0, cols - 1), cw = b.w / cols; for (let k = 0; k < cols; k++) { if (k === safe) continue; B.add({ shape: 'r', x: b.x + k * cw + 4, y: b.y, w: cw - 8, h: b.h, delay: 0.8, life: 1.15, d: 'steam', keep: true }); } Sound.sfx('warn'); } } };
PAT.beanBurst = { dur: 7, box: [210, 170], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 1.1 / B.diff); i--;) { const x = U.rand(b.x + 30, b.x + b.w - 30), y = U.rand(b.y + 30, b.y + b.h - 30); B.add({ x, y, r: 12, d: 'warnCirc', delay: 0.6, life: 0.62, safe: 99, keep: true, onFire(o) { for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.random() * 0.3; B.add({ x: o.x, y: o.y, vx: Math.cos(a) * 120 * B.diff, vy: Math.sin(a) * 120 * B.diff, r: 4, d: 'bean' }); } Sound.sfx('pop'); } }); } } };
PAT.spoonSwing = { dur: 8, box: [200, 180], soulAt: [0.1, 0.1], start(B) { const b = B.boxT; B.pv.sp = B.add({ shape: 'l', x: b.x + b.w / 2, y: b.y + b.h / 2, len: 85, th: 9, d: 'spoon', keep: true, life: 99, safe: 0.9, ang: 0, pivot: true }); }, tick(B, dt, t) {
  B.pv.sp.ang += (1.6 + Math.sin(t * 0.8) * 0.8) * B.diff * dt; const b = B.boxT;
  for (let i = every(B, 'a', 0.8 / B.diff); i--;) B.add({ x: U.rand(b.x + 8, b.x + b.w - 8), y: b.y - 8, vy: 120 * B.diff, r: 4, d: 'bean' });
} };
// ---- SEU MOLA
PAT.springBounce = { dur: 8, box: [240, 160], start(B) { const b = B.boxT; for (let k = 0; k < 2; k++) B.add({ x: b.x + 40 + k * 150, y: b.y + 20, vx: (k ? -1 : 1) * 110 * B.diff, vy: 0, ay: 520, r: 12, d: 'spring', keep: true, life: 99, safe: 0.6, upd(o) {
  if (o.y > b.y + b.h - o.r) { o.y = b.y + b.h - o.r; o.vy = -U.rand(330, 400); Sound.sfx('boing'); }
  if (o.x < b.x + o.r) { o.x = b.x + o.r; o.vx = Math.abs(o.vx); } if (o.x > b.x + b.w - o.r) { o.x = b.x + b.w - o.r; o.vx = -Math.abs(o.vx); }
} }); }, tick(B) { const b = B.boxT; for (let i = every(B, 'c', 0.5 / B.diff); i--;) B.add({ x: U.rand(b.x + 6, b.x + b.w - 6), y: b.y - 6, vy: 90 * B.diff, r: 3, d: 'confetti', col: U.pick(['#e84a4a', '#e8c23a', '#3a8ad8', '#3ad88a']) }); } };
PAT.jackPop = { dur: 8.5, box: [240, 170], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 1.0 / B.diff); i--;) {
  const x = U.clamp(B.soul.x + U.rand(-40, 40), b.x + 16, b.x + b.w - 16), y = U.clamp(B.soul.y + U.rand(-40, 40), b.y + 16, b.y + b.h - 16);
  B.add({ shape: 'r', x: x - 14, y: y - 14, w: 28, h: 28, d: 'jackBox', delay: 0.75, life: 1.25, keep: true, onFire(o) { Sound.sfx('boing'); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) B.add({ x: o.x + 14, y: o.y + 14, vx: dx * 170 * B.diff, vy: dy * 170 * B.diff, r: 6, d: 'clownNose' }); } });
} } };
PAT.confetti = { dur: 7.5, box: [230, 160], tick(B, dt, t) { const b = B.boxT; for (let i = every(B, 'a', 0.08 / B.diff); i--;) { const L = (Math.floor(t / 1.5) % 2) === 0; B.add({ x: L ? b.x - 6 : b.x + b.w + 6, y: U.rand(b.y + 6, b.y + b.h - 6), vx: (L ? 1 : -1) * U.rand(90, 140) * B.diff, vy: U.rand(-20, 20), r: 3, d: 'confetti', col: U.pick(['#e84a4a', '#e8c23a', '#3a8ad8', '#3ad88a', '#c84ae8']) }); } } };
PAT.molaMix = { dur: 10, box: [240, 170], start(B) { PAT.springBounce.start(B); }, tick(B, dt, t) { const d0 = B.diff; B.diff = d0 * 0.75; PAT.jackPop.tick(B, dt, t); B.diff = d0; } };
// ---- DONA TRAÇA
PAT.mothSwarm = { dur: 8, box: [220, 170], mode: 'dark', tick(B, dt, t) { const b = B.boxT; for (let i = every(B, 'a', 0.5 / B.diff); i--;) { const a = Math.random() * Math.PI * 2, R = 160; B.add({ x: b.x + b.w / 2 + Math.cos(a) * R, y: b.y + b.h / 2 + Math.sin(a) * R, r: 6, d: 'moth', lit: true, life: 6, upd(o, dt2) {
  const ta = Math.atan2(B.soul.y - o.y, B.soul.x - o.x); o.a = o.a == null ? ta : o.a + U.clamp(U.angDiff(ta, o.a), -1.6 * dt2, 1.6 * dt2); const sp = 75 * B.diff; o.vx = Math.cos(o.a) * sp; o.vy = Math.sin(o.a) * sp; if (o.t > 4) o.dead = true;
} }); } } };
PAT.bookStorm = { dur: 8, box: [250, 160], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 0.55 / B.diff); i--;) { const L = Math.random() < .5, top = Math.random() < .5; B.add({ shape: 'r', x: L ? b.x - 24 : b.x + b.w + 4, y: top ? b.y + 6 : b.y + b.h - 26, w: 20, h: 20, vx: (L ? 1 : -1) * 150 * B.diff, d: 'book', col: U.pick(['#8a2a2a', '#2a5a8a', '#3a6a2a']) }); }
  for (let i = every(B, 'p', 0.4 / B.diff); i--;) B.add({ x: U.rand(b.x + 30, b.x + b.w - 30), y: b.y - 8, vy: 100 * B.diff, r: 5, d: 'letter', txt: U.pick(['S', 'H', '!']) }); } };
PAT.dustLetters = { dur: 8, box: [220, 176], tick(B) { const b = B.boxT; for (let i = every(B, 'a', 0.5 / B.diff); i--;) {
  const k = (B.pv.k = (B.pv.k || 0) + 1), word = 'SILENCIO', a = k * 0.9, R = 100;
  const x = U.clamp(B.soul.x + Math.cos(a) * R, b.x + 10, b.x + b.w - 10), y = U.clamp(B.soul.y + Math.sin(a) * R, b.y + 10, b.y + b.h - 10), tx = B.soul.x, ty = B.soul.y;
  B.add({ x, y, r: 7, d: 'letter', txt: word[k % word.length], delay: 0.6, life: 4, upd(o) { if (o.t >= o.delay && !o.go) { o.go = 1; const an = Math.atan2(ty - o.y, tx - o.x); o.vx = Math.cos(an) * 220 * B.diff; o.vy = Math.sin(an) * 220 * B.diff; } } });
} } };
PAT.tracaDark = { dur: 11, box: [220, 176], mode: 'dark', tick(B, dt, t) { const d0 = B.diff; B.diff = d0 * 0.8; PAT.mothSwarm.tick(B, dt, t); B.diff = d0; const b = B.boxT;
  for (let i = every(B, 'c', 1.4 / B.diff); i--;) B.add({ shape: 'ring', x: b.x + b.w / 2, y: b.y + b.h / 2, R: 6, vR: 70, th: 6, gap: Math.random() * Math.PI * 2, gw: 1.0, life: 3, d: 'ring', col: '#e8c86a', lit: true, keep: true });
  if (t > 10) for (let i = every(B, 'hs', 0.25); i--;) B.add({ x: U.rand(b.x + 20, b.x + b.w - 20), y: U.rand(b.y + 20, b.y + b.h - 20), r: 6, d: 'spark', heal: true, life: 2, lit: true });
} };

// ---- desenho dos projéteis novos
Object.assign(BD, {
  kernel(o) { if (Math.floor(o.t * 12) % 2) { sc(o.x, o.y, 7, '#ffe08a'); } sc(o.x, o.y, 4, '#e8c23a'); },
  popcorn(o) { sc(o.x, o.y, o.r, '#fff6d0'); sc(o.x - 2, o.y - 2, 3, '#ffffff'); ctx.fillStyle = '#e8c23a'; ctx.fillRect(Math.round(o.x) + 1, Math.round(o.y) + 1, 2, 2); },
  ticket(o) { ctx.fillStyle = '#e8c23a'; ctx.fillRect(o.x, o.y, o.w, o.h); ctx.fillStyle = '#a8801a'; ctx.fillRect(o.x + o.w * 0.66, o.y, 2, o.h); ctx.fillStyle = '#1a1a1a'; ctx.fillRect(o.x, o.y + o.h / 2 - 1, 2, 2); ctx.fillRect(o.x + o.w - 2, o.y + o.h / 2 - 1, 2, 2); },
  goo(o) { const c = o.t < o.safe ? '#7a2a4a' : '#e84a8a'; sc(o.x, o.y, o.r, c); ctx.fillStyle = c; ctx.fillRect(Math.round(o.x) - 1, Math.round(o.y) - o.r - 3, 2, 3); },
  puddle(o) { ctx.fillStyle = o.t < o.safe ? 'rgba(232,74,138,.35)' : '#e84a8a'; ctx.fillRect(o.x, o.y, o.w, o.h); ctx.fillStyle = '#f8a8c8'; ctx.fillRect(o.x + 3, o.y, o.w - 10, 2); },
  stick(o) { if (o.t < o.delay && Math.floor(o.t * 14) % 2) return; ctx.fillStyle = '#c8a060'; ctx.fillRect(o.x, o.y, o.w, o.h); ctx.fillStyle = '#e8c080'; ctx.fillRect(o.x + 1, o.y, 2, o.h); },
  flake(o) { const x = Math.round(o.x), y = Math.round(o.y); ctx.fillStyle = o.t < (o.safe || 0) ? '#5a7a9a' : '#e8f4ff'; ctx.fillRect(x - 5, y - 1, 10, 2); ctx.fillRect(x - 1, y - 5, 2, 10); ctx.fillRect(x - 3, y - 3, 2, 2); ctx.fillRect(x + 1, y + 1, 2, 2); ctx.fillRect(x + 1, y - 3, 2, 2); ctx.fillRect(x - 3, y + 1, 2, 2); },
  ribbon(o) { ctx.fillStyle = '#a83a4a'; ctx.fillRect(Math.round(o.x) - 4, Math.round(o.y) - 4, 8, 8); ctx.fillStyle = '#c8a02a'; ctx.fillRect(Math.round(o.x) - 4, Math.round(o.y) - 1, 8, 2); },
  page(o) { ctx.fillStyle = '#f4ecd8'; ctx.fillRect(o.x, o.y, o.w, o.h); ctx.fillStyle = '#b8a888'; for (let i = 4; i < o.h - 2; i += 4) ctx.fillRect(o.x + 3, o.y + i, o.w - 6, 1); ctx.fillStyle = '#8a7a5a'; ctx.fillRect(o.x, o.y, 2, o.h); },
  letter(o) { if (o.delay && o.t < o.delay && Math.floor(o.t * 14) % 2) return; text(o.txt, Math.round(o.x), Math.round(o.y) - 10, { size: 20, c: '#f4ecd8', align: 'center' }); },
  steam(o) { if (o.t < o.delay) { if (Math.floor(o.t * 14) % 2) { ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(o.x, o.y, o.w, o.h); } ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(o.x + 1, o.y + 1, o.w - 2, o.h - 2); } else { ctx.fillStyle = 'rgba(240,240,250,.9)'; ctx.fillRect(o.x, o.y, o.w, o.h); ctx.fillStyle = '#fff'; for (let y = o.y; y < o.y + o.h; y += 12) ctx.fillRect(o.x + 4 + Math.sin(y + o.t * 20) * 4, y, o.w - 10, 4); } },
  bean(o) { sc(o.x, o.y, 4, '#3a1a12'); ctx.fillStyle = '#6a3a2a'; ctx.fillRect(Math.round(o.x) - 2, Math.round(o.y) - 2, 2, 2); },
  spoon(o) { const [x1, y1, x2, y2] = lineEnds(o); const safe = o.t < o.safe; strokeLine(x1, y1, x2, y2, 7, safe ? 'rgba(168,122,74,.35)' : '#a87a4a'); sc(x2, y2, 10, safe ? 'rgba(168,122,74,.35)' : '#c8925a'); },
  spring(o) { const s = o.t < o.safe; ctx.fillStyle = s ? 'rgba(184,188,200,.4)' : '#b8bcc8'; for (let i = -2; i <= 2; i++) ctx.fillRect(Math.round(o.x) - 10 + (i % 2 ? 2 : 0), Math.round(o.y) + i * 4 - 1, 18, 2); sc(o.x, o.y - 12, 6, s ? 'rgba(232,74,74,.4)' : '#e84a4a'); },
  confetti(o) { ctx.fillStyle = o.col || '#e8c23a'; const k = Math.floor(o.t * 10) % 2; ctx.fillRect(Math.round(o.x) - (k ? 3 : 1), Math.round(o.y) - (k ? 1 : 3), k ? 6 : 2, k ? 2 : 6); },
  jackBox(o) { if (o.t < o.delay) { if (Math.floor(o.t * 12) % 2) { ctx.strokeStyle = '#ff5a4a'; ctx.lineWidth = 2; ctx.strokeRect(o.x, o.y, o.w, o.h); } return; } ctx.fillStyle = '#3a6ad8'; ctx.fillRect(o.x, o.y, o.w, o.h); ctx.fillStyle = '#e8c23a'; ctx.fillRect(o.x + 4, o.y + 10, 8, 8); ctx.fillRect(o.x + 16, o.y + 10, 8, 8); },
  clownNose(o) { sc(o.x, o.y, o.r, '#e84a4a'); sc(o.x - 2, o.y - 2, 2, '#ffaaaa'); },
  moth(o) { const f = Math.floor(o.t * 14) % 2; ctx.fillStyle = '#9a8aaa'; ctx.fillRect(Math.round(o.x) - (f ? 7 : 5), Math.round(o.y) - 4, f ? 6 : 4, 6); ctx.fillRect(Math.round(o.x) + 1, Math.round(o.y) - 4, f ? 6 : 4, 6); ctx.fillStyle = '#d8c8a8'; ctx.fillRect(Math.round(o.x) - 1, Math.round(o.y) - 4, 2, 8); ctx.fillStyle = '#e8c86a'; ctx.fillRect(Math.round(o.x) - (f ? 5 : 4), Math.round(o.y) - 2, 2, 2); },
  book(o) { ctx.fillStyle = o.col || '#8a2a2a'; ctx.fillRect(o.x, o.y, o.w, o.h); ctx.fillStyle = '#f4ecd8'; ctx.fillRect(o.x + 2, o.y + 2, o.w - 6, o.h - 4); ctx.fillStyle = '#c8a02a'; ctx.fillRect(o.x + o.w - 4, o.y, 2, o.h); }
});
