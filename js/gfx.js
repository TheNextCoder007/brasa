'use strict';
// ================= GRÁFICOS: personagens, chefes, cenário (tudo pixel-art procedural) =================
// Desenhistas de sprite: SPR[nome](cx, cy, s, t, o) — (cx,cy) = centro do sprite, s = escala
const SPR = {}, SPRH = {};

// ---------- protagonista (pés em x,y)
function drawPlayer(x, y, dir, walk, moving) {
  const fr = moving ? (Math.floor(walk) % 4) : 0;
  const side = dir === 'left' || dir === 'right';
  P.at(x - 12, y - 32, 2, dir === 'left', 12);
  const SK = '#f1c7a1', HR = '#3a2418', HD = '#e0702a', HDD = '#a84f1c', PN = '#3f4d7a', SH = '#222', EY = '#1a1a1a', WH = '#f5e6c8', CH = '#e2a88a';
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x - 9, y - 3, 18, 4);
  if (!side) {
    const l = fr === 1, r = fr === 3;
    P.r(3, 13, 2, l ? 1 : 2, PN); P.r(3, l ? 14 : 15, 2, 1, SH);
    P.r(7, 13, 2, r ? 1 : 2, PN); P.r(7, r ? 14 : 15, 2, 1, SH);
  } else if (fr === 1) { P.r(3, 13, 2, 2, PN); P.r(2, 15, 3, 1, SH); P.r(7, 13, 2, 2, PN); P.r(7, 15, 3, 1, SH); }
  else if (fr === 3) { P.r(4, 13, 2, 2, PN); P.r(4, 15, 3, 1, SH); P.r(6, 13, 2, 2, PN); P.r(6, 15, 3, 1, SH); }
  else { P.r(5, 13, 3, 2, PN); P.r(5, 15, 4, 1, SH); }
  if (fr === 1 || fr === 3) P.oy -= 2;
  if (dir === 'down') { P.r(2, 9, 8, 4, HD); P.r(1, 9, 1, 4, HD); P.r(10, 9, 1, 4, HD); P.px(1, 12, SK); P.px(10, 12, SK); P.r(4, 11, 4, 1, HDD); P.r(5, 9, 1, 2, WH); P.r(6, 9, 1, 2, WH); }
  else if (dir === 'up') { P.r(2, 9, 8, 4, HD); P.r(1, 9, 1, 4, HD); P.r(10, 9, 1, 4, HD); P.px(1, 12, SK); P.px(10, 12, SK); P.r(3, 8, 6, 2, HDD); }
  else { P.r(3, 9, 6, 4, HD); P.r(6, 10, 2, 3, HDD); P.px(7, 12, SK); }
  if (dir === 'down') { P.r(2, 1, 8, 8, HDD); P.r(3, 2, 6, 6, SK); P.r(3, 2, 6, 2, HR); P.px(3, 4, HR); P.px(8, 4, HR); P.px(4, 5, EY); P.px(7, 5, EY); P.px(3, 6, CH); P.px(8, 6, CH); }
  else if (dir === 'up') { P.r(2, 1, 8, 8, HDD); P.r(3, 2, 6, 6, HR); P.r(3, 7, 6, 1, HDD); }
  else { P.r(2, 1, 8, 8, HDD); P.r(4, 2, 6, 6, SK); P.r(4, 2, 6, 2, HR); P.r(4, 2, 2, 5, HR); P.px(8, 5, EY); P.px(9, 6, CH); }
}

// ---------- Tita, a mariposa
SPR.tita = (cx, cy, s, t) => {
  const f = Math.sin(t * 14) > 0; P.at(cx - 7 * s, cy - 5 * s, s);
  if (f) { P.r(0, 0, 6, 5, '#cdb8ea'); P.r(8, 0, 6, 5, '#cdb8ea'); P.r(1, 1, 2, 2, '#8d6fc0'); P.r(11, 1, 2, 2, '#8d6fc0'); P.r(1, 5, 4, 2, '#b49ad8'); P.r(9, 5, 4, 2, '#b49ad8'); }
  else { P.r(0, 3, 6, 4, '#cdb8ea'); P.r(8, 3, 6, 4, '#cdb8ea'); P.r(1, 4, 2, 2, '#8d6fc0'); P.r(11, 4, 2, 2, '#8d6fc0'); }
  P.r(6, 2, 2, 7, '#efe3c4'); P.r(5, 1, 4, 3, '#f6eedb'); P.px(5, 2, '#222'); P.px(8, 2, '#222');
  P.px(5, 0, '#9a8a6a'); P.px(8, 0, '#9a8a6a'); P.px(4, -1, '#9a8a6a'); P.px(9, -1, '#9a8a6a');
  P.r(6, 5, 2, 1, '#d8c9a5'); P.r(6, 7, 2, 1, '#d8c9a5');
}; SPRH.tita = 5;

// ---------- inimigos comuns
SPR.novelo = (cx, cy, s, t) => {
  const b = Math.round(Math.sin(t * 3)); P.at(cx, cy + b * s, s);
  P.l(9, 5, 15, 9, '#b34a6a'); P.l(15, 9, 19, 7, '#b34a6a');
  P.c(0, 0, 10, '#8a3050'); P.c(0, 0, 9, '#b34a6a'); P.c(-2, -2, 5, '#c75d7d');
  P.l(-8, -4, 6, -8, '#8a3050'); P.l(-9, 2, 8, -5, '#8a3050'); P.l(-6, 7, 9, 1, '#8a3050');
  P.px(-3, -1, '#1a0a10'); P.px(3, -1, '#1a0a10'); P.r(-1, 2, 3, 1, '#6a2038'); P.px(-5, 1, '#e88aa8'); P.px(5, 1, '#e88aa8');
}; SPRH.novelo = 11;

SPR.botao = (cx, cy, s, t) => {
  const b = Math.round(Math.sin(t * 4) * 1.5); P.at(cx, cy + b, s);
  P.l(-10, 0, -15, -4 + b, '#e8e0d0'); P.l(10, 0, 15, -4 - b, '#e8e0d0');
  P.c(0, 0, 10, '#7a5530'); P.c(0, 0, 9, '#c9a26b'); P.c(0, 0, 6, '#d9b47e'); P.ring(0, 0, 6, '#b08850');
  P.r(-4, -4, 3, 3, '#2a1a0e'); P.r(2, -4, 3, 3, '#2a1a0e'); P.px(-3, -4, '#fff'); P.px(3, -4, '#fff');
  P.r(-4, 2, 3, 2, '#2a1a0e'); P.r(2, 2, 3, 2, '#2a1a0e');
}; SPRH.botao = 11;

SPR.meia = (cx, cy, s, t) => {
  const w = Math.round(Math.sin(t * 3) * 1.2); P.at(cx, cy, s);
  for (let i = 0; i < 16; i++) { const c = (Math.floor(i / 3) % 2) ? '#e8e4da' : '#c23a3a'; P.r(-5 + (i < 5 ? w : 0), -12 + i, 9, 1, c); }
  P.r(-5, 4, 16, 6, '#e8e4da'); P.r(-5, 4, 16, 1, '#c23a3a'); P.r(8, 5, 4, 4, '#c23a3a'); P.r(-5, 9, 6, 1, '#c23a3a');
  P.r(-6 + w, -13, 11, 2, '#f4f0e6');
  P.r(-3 + w, -7, 2, 2, '#1a1a1a'); P.r(2 + w, -7, 2, 2, '#1a1a1a'); P.r(-1 + w, -3, 3, 1, '#5a1a1a');
}; SPRH.meia = 12;

SPR.fita = (cx, cy, s, t) => {
  const b = Math.round(Math.sin(t * 5)); P.at(cx, cy + b * s, s);
  P.r(-13, -8, 26, 16, '#1e1e26'); P.r(-12, -7, 24, 14, '#33333d');
  P.r(-10, -6, 20, 6, '#e8d9a8'); P.r(-10, -3, 20, 1, '#c75d3a');
  P.r(-5, -5, 2, 2, '#1a1a1a'); P.r(3, -5, 2, 2, '#1a1a1a');
  P.r(-8, 1, 16, 5, '#151519'); P.r(-2, 2, 4, 2, '#5a3a2a');
  const a = t * 6; for (const rx of [-5, 5]) { P.c(rx, 3, 2, '#d9d9d9'); P.px(rx + Math.round(Math.cos(a) * 1.5), 3 + Math.round(Math.sin(a) * 1.5), '#26262e'); }
}; SPRH.fita = 9;

SPR.antena = (cx, cy, s, t) => {
  const b = Math.round(Math.sin(t * 4)); P.at(cx, cy + b * s, s);
  P.l(-2, -8, -9, -19, '#aaa'); P.l(2, -8, 9, -19, '#aaa'); P.c(-9, -19, 1, '#ddd'); P.c(9, -19, 1, '#ddd');
  P.r(-11, -8, 22, 16, '#5a5a66'); P.r(-9, -6, 15, 12, '#1a1a1a');
  for (let i = 0; i < 22; i++) P.px(-9 + U.ri(0, 14), -6 + U.ri(0, 11), Math.random() < .5 ? '#cfcfcf' : '#6a6a6a');
  P.r(-7, -3, 2, 2, '#fff'); P.r(2, -3, 2, 2, '#fff');
  P.c(9, -3, 1, '#c9a26b'); P.c(9, 2, 1, '#c9a26b');
  P.r(-9, 8, 3, 3, '#3a3a44'); P.r(6, 8, 3, 3, '#3a3a44');
  if (Math.sin(t * 9) > 0.6) { P.px(-10, -21, '#ffe066'); P.px(10, -21, '#7ae0ff'); }
}; SPRH.antena = 14;

SPR.goteira = (cx, cy, s, t) => {
  const b = Math.round(Math.sin(t * 3)); P.at(cx, cy + b * s, s);
  for (let i = 0; i < 9; i++) { const w = Math.round(i * 0.85); P.r(-w, -13 + i, 2 * w + 1, 1, '#5aa0d8'); }
  P.c(0, 2, 9, '#3d7fc0'); P.c(0, 1, 8, '#5aa0d8');
  P.r(-5, -3, 2, 4, '#cfe8ff');
  P.r(-3, 1, 2, 2, '#0e2a44'); P.r(2, 1, 2, 2, '#0e2a44'); P.px(-3, 4 + Math.round((t * 2) % 3), '#cfe8ff');
  P.r(-1, 6, 3, 1, '#0e2a44');
}; SPRH.goteira = 12;

SPR.galocha = (cx, cy, s, t) => {
  const hop = Math.max(0, Math.round(Math.sin(t * 5) * 3)); P.at(cx, cy - hop * s, s);
  P.r(-6, -14, 11, 18, '#e8c21a'); P.r(-6, -14, 11, 2, '#f7da4a'); P.r(-6, 2, 18, 7, '#e8c21a'); P.r(-6, 8, 19, 2, '#3a3a3a'); P.r(8, 3, 3, 4, '#f7da4a');
  P.r(-6, -12, 1, 10, '#c9a00a');
  P.r(-3, -8, 2, 2, '#1a1a1a'); P.r(2, -8, 2, 2, '#1a1a1a'); P.r(-2, -4, 4, 1, '#8a6a0a');
}; SPRH.galocha = 12;

// ---------- CHEFES
SPR.agulha = (cx, cy, s, t, o = {}) => {
  const b = Math.round(Math.sin(t * 2) * 1.5); P.at(cx, cy + b * s, s);
  P.r(-10, 14, 20, 3, '#7a5530'); P.r(-8, 17, 16, 6, '#b8323c'); for (let i = 0; i < 3; i++) P.r(-8, 18 + i * 2, 16, 1, '#8e2630'); P.r(-10, 23, 20, 3, '#7a5530');
  const sx = -21; P.r(sx, -22, 2, 40, '#c8ccd4'); P.r(sx, -22, 1, 40, '#eef0f4'); P.r(sx, -20, 2, 3, '#120a0a'); P.r(sx, 16, 2, 2, '#8a8e96');
  P.l(sx + 1, -18, -13, -4, '#d23a4a');
  P.l(-13, 3, -19, 0, '#9e2a33'); P.l(13, 3, 17, 8, '#9e2a33');
  P.e(0, 0, 14, 12, '#8e2630'); P.e(0, -1, 13, 11, '#c23a44'); P.e(-4, -5, 5, 3, '#d8545c');
  for (const lx of [-7, 0, 7]) P.l(lx, -10, Math.round(lx * 0.6), 11, '#9e2a33');
  P.r(-4, -13, 8, 2, '#3f7a3a'); P.r(-7, -12, 3, 1, '#3f7a3a'); P.r(4, -12, 3, 1, '#3f7a3a'); P.r(-1, -16, 2, 3, '#2e5a2a');
  const pins = [[-9, -8, -14, -19, '#e8d24a'], [-4, -10, -6, -22, '#4a8ad8'], [3, -10, 5, -23, '#e84a8a'], [9, -7, 15, -18, '#7ad84a'], [12, -3, 20, -8, '#e8e8e8']];
  for (const [x0, y0, x1, y1, c] of pins) { const w = Math.round(Math.sin(t * 3 + x0)); P.l(x0, y0, x1 + w, y1, '#c8ccd4'); P.c(x1 + w, y1, 1, c); }
  P.c(-5, -2, 3, '#f0e0d8'); P.c(5, -2, 3, '#f0e0d8'); P.ring(-5, -2, 3, '#e8d8a0'); P.ring(5, -2, 3, '#e8d8a0'); P.l(-2, -3, 2, -3, '#e8d8a0');
  if ((t % 4) < 0.12) { P.r(-6, -2, 3, 1, '#1a0a0a'); P.r(4, -2, 3, 1, '#1a0a0a'); } else { P.r(-6, -2, 2, 2, '#1a0a0a'); P.r(4, -2, 2, 2, '#1a0a0a'); }
  if (o.calm) { P.r(-2, 5, 5, 1, '#5a1018'); P.px(-3, 4, '#5a1018'); P.px(3, 4, '#5a1018'); } else P.r(-2, 4, 5, 1, '#5a1018');
  P.l(10, 6, 12, 11, '#d23a4a'); P.c(12, 13, 2, '#d23a4a'); P.px(12, 11, '#3f7a3a'); P.px(11, 13, '#ffe0a0');
}; SPRH.agulha = 22;

SPR.dj = (cx, cy, s, t, o = {}) => {
  const beat = (Math.sin(t * Math.PI * 4) > 0.5) ? 1 : 0, b = Math.round(Math.sin(t * 2.5)); P.at(cx, cy + b * s, s);
  P.l(8, -14, 18, -30, '#b8b8c0'); P.c(18, -30, 1, '#e8e8f0'); if (Math.sin(t * 11) > 0.3) { P.px(20, -32, '#ffe066'); P.px(16, -33, '#7ae0ff'); P.px(21, -29, '#ffe066'); }
  P.r(-18, -21, 36, 2, '#2a2a30'); P.r(-20, -19, 2, 8, '#2a2a30'); P.r(18, -19, 2, 8, '#2a2a30');
  P.r(-18, -14, 36, 30, '#4a2812'); P.r(-17, -13, 34, 28, '#8a5228'); P.r(-17, -13, 34, 2, '#a8683a');
  P.r(-23, -13, 6, 10, '#3a3a44'); P.r(17, -13, 6, 10, '#3a3a44'); P.r(-22, -12, 2, 8, '#55556a'); P.r(20, -12, 2, 8, '#55556a');
  P.r(-13, -10, 26, 5, '#0e1a0e'); P.r(-12, -9, 24, 3, o.calm ? '#ffb347' : '#3ad88a'); P.r(Math.round(-11 + ((t * 6) % 22)), -10, 1, 5, '#e84a3a');
  for (const kx of [-8, 8]) { P.c(kx, 1, 4, '#2a1a0e'); P.c(kx, 1, 3, '#d8c49a'); const a = t * (kx < 0 ? 2 : -3); P.l(kx, 1, kx + Math.round(Math.cos(a) * 3), 1 + Math.round(Math.sin(a) * 3), '#2a1a0e'); }
  const gh = 4 + beat * 2; P.r(-9, 8 - beat, 18, gh, '#d9c49a'); for (let i = 0; i < gh; i += 2) P.r(-9, 8 - beat + i, 18, 1, '#a8946a');
  P.r(-14, 16, 4, 3, '#3a2010'); P.r(10, 16, 4, 3, '#3a2010');
}; SPRH.dj = 24;

SPR.sombrinha = (cx, cy, s, t, o = {}) => {
  const b = Math.round(Math.sin(t * 2) * 2); P.at(cx, cy + b * s, s);
  P.r(0, 2, 2, 22, '#3a2a20'); P.r(-4, 24, 6, 2, '#3a2a20'); P.r(-4, 21, 2, 4, '#3a2a20');
  for (let dy = -16; dy <= 0; dy++) { const w = Math.round(24 * Math.sqrt(1 - (dy / 16.5) ** 2)); P.r(-w, dy, 2 * w + 1, 1, dy < -11 ? '#8a5ab0' : '#6e4396'); }
  for (const ex of [-24, -12, 0, 12, 24]) P.l(0, -17, ex, 0, '#4a2a66');
  for (const ex of [-18, -6, 6, 18]) P.e(ex, 1, 6, 2, '#6e4396');
  P.r(-20, 2, 40, 1, '#2e1a40'); P.r(-1, -21, 2, 5, '#3a2a20');
  P.e(0, -6, 6, 4, '#f4f0ff'); const lx = U.clamp(Math.round((o.lx || 0) * 3), -3, 3), ly = U.clamp(Math.round((o.ly || 0) * 2), -1, 2);
  P.c(lx, -6 + ly, 2, '#2a1a3a'); P.px(lx - 1, -7 + ly, '#fff');
  if (!o.calm) { const tt = (t * 1.2) % 1; P.r(4, -2 + Math.round(tt * 14), 1, 2, '#8ccaff'); }
  P.r(1, 8, 4, 3, '#d84a7a'); P.r(5, 9, 2, 1, '#d84a7a'); P.px(0, 10, '#d84a7a');
}; SPRH.sombrinha = 22;

SPR.pendulo = (cx, cy, s, t, o = {}) => {
  P.at(cx, cy, s);
  P.r(-12, -32, 24, 4, '#4a2a14'); P.e(0, -32, 10, 4, '#5a341a'); P.c(0, -37, 1, '#d8b04a');
  P.r(-14, -28, 28, 26, '#4a2a14'); P.r(-13, -27, 26, 24, '#6e4220'); P.r(-13, -27, 26, 1, '#8a5a2a');
  P.c(0, -15, 11, '#d8b04a'); P.c(0, -15, 10, '#efe6cc');
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; P.px(Math.round(Math.sin(a) * 8), -15 - Math.round(Math.cos(a) * 8), '#3a2a1a'); }
  P.r(-5, -18, 2, 3, '#1a0a0a'); P.r(4, -18, 2, 3, '#1a0a0a');
  if ((t % 5) > 0.15) { P.px(-5, -18, o.calm ? '#ffe0a0' : '#ff6a3a'); P.px(4, -18, o.calm ? '#ffe0a0' : '#ff6a3a'); }
  const ha = o.calm ? Math.PI * 2 * (11.98 / 12) : t * 0.4, ma = o.calm ? -0.05 : t * 2.4;
  P.l(0, -15, Math.round(Math.sin(ha) * 5), -15 - Math.round(Math.cos(ha) * 5), '#1a0a0a');
  P.l(0, -15, Math.round(Math.sin(ma) * 8), -15 - Math.round(Math.cos(ma) * 8), '#3a1a0a');
  P.r(-10, -2, 20, 34, '#4a2a14'); P.r(-9, -1, 18, 32, '#6e4220');
  P.r(-6, 2, 12, 24, '#120c06'); P.r(-6, 2, 1, 24, '#2a2014');
  const sw = Math.sin(t * 2.2) * 0.5, bx = Math.round(Math.sin(sw) * 18), by = 3 + Math.round(Math.cos(sw) * 19);
  P.l(0, 3, U.clamp(bx, -5, 5), by, '#b8902a'); P.c(U.clamp(bx, -3, 3), by, 3, '#d8b04a'); P.px(U.clamp(bx, -3, 3) - 1, by - 1, '#fff3c0');
  P.r(-13, 32, 26, 4, '#4a2a14'); P.r(-11, 36, 4, 3, '#3a2010'); P.r(7, 36, 4, 3, '#3a2010');
  if (o.crack) { P.l(-12, -26, -4, -10, '#0a0505'); P.l(-4, -10, -8, 0, '#0a0505'); P.l(8, -1, 3, 14, '#0a0505'); P.l(5, -24, 9, -12, '#0a0505'); }
}; SPRH.pendulo = 38;

// ---------- NPCs
SPR.carretel = (cx, cy, s, t) => {
  const b = Math.round(Math.sin(t * 3) * 0.6); P.at(cx, cy + b * s, s);
  P.l(-6, 0, -9, 3, '#a07c4e'); P.l(6, 0, 9, -3, '#a07c4e');
  P.r(-7, -10, 14, 3, '#a07c4e'); P.r(-5, -7, 10, 13, '#3a7ac8'); for (let i = 0; i < 13; i += 2) P.r(-5, -7 + i, 10, 1, '#2e62a2'); P.r(-7, 6, 14, 3, '#a07c4e');
  P.r(-3, -4, 2, 2, '#fff'); P.r(2, -4, 2, 2, '#fff'); P.px(-2, -3, '#111'); P.px(3, -3, '#111'); P.r(-1, 1, 3, 1, '#173a66');
}; SPRH.carretel = 10;
SPR.dedal = (cx, cy, s, t) => {
  P.at(cx, cy, s);
  P.e(0, -4, 6, 4, '#b8bcc8'); P.r(-6, -4, 13, 11, '#b8bcc8'); P.r(-7, 6, 15, 2, '#8a8e9a');
  for (let y = -6; y < 4; y += 2) for (let x = -4; x < 6; x += 3) P.px(x + (y % 4 ? 1 : 0), y, '#8a8e9a');
  P.r(-3, 0, 2, 2, '#1a1a1a'); P.r(2, 0, 2, 2, '#1a1a1a'); P.r(-1, 4, 3, 1, '#5a5e6a');
}; SPRH.dedal = 8;
SPR.radinho = (cx, cy, s, t) => {
  const b = Math.round(Math.sin(t * 6) * 0.5); P.at(cx, cy + b * s, s);
  P.l(5, -8, 11, -18, '#aaa'); P.r(-8, -8, 16, 16, '#c23a3a'); P.r(-7, -7, 14, 14, '#d84a4a');
  P.r(-6, -5, 7, 8, '#e8d9b0'); for (let i = 0; i < 8; i += 2) P.r(-6, -5 + i, 7, 1, '#b8a880');
  P.c(4, -3, 2, '#2a2a2a'); P.r(2, 3, 4, 2, '#2a2a2a'); P.r(-4, -2, 1, 2, '#1a1a1a'); P.r(-2, -2, 1, 2, '#1a1a1a');
}; SPRH.radinho = 9;
SPR.controle = (cx, cy, s, t) => {
  P.at(cx, cy, s);
  P.r(-4, -12, 9, 24, '#2a2a30'); P.r(-3, -11, 7, 22, '#3a3a44'); P.c(0, -8, 1, '#e84a3a');
  for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) P.px(-2 + x * 2, -2 + y * 3, '#9a9aa8');
  P.r(-2, -5, 1, 1, '#fff'); P.r(2, -5, 1, 1, '#fff');
}; SPRH.controle = 12;
SPR.gato = (cx, cy, s, t) => {
  const b = Math.round(Math.sin(t * 2) * 0.6); P.at(cx, cy, s);
  P.l(8, 6, 12, 0 + b, '#8a7a9a'); P.e(0, 4, 8, 6, '#a898b8'); P.c(0, -5, 7, '#a898b8');
  P.r(-7, -13, 3, 4, '#a898b8'); P.r(4, -13, 3, 4, '#a898b8'); P.px(-6, -11, '#e8a8c8'); P.px(5, -11, '#e8a8c8');
  P.r(-4, -6, 2, 1, '#1a1a1a'); P.r(2, -6, 2, 1, '#1a1a1a'); P.px(0, -4, '#e8a8c8');
  P.l(-2, -1, 2, -1, '#6a5a7a'); P.l(-3, 3, -1, 6, '#6a5a7a'); P.px(4, -8, '#6a5a7a'); P.px(5, -9, '#6a5a7a');
}; SPRH.gato = 12;
SPR.ampulheta = (cx, cy, s, t) => {
  P.at(cx, cy, s);
  P.r(-8, -14, 16, 2, '#6a4a2a'); P.r(-8, 12, 16, 2, '#6a4a2a'); P.r(-8, -12, 1, 24, '#6a4a2a'); P.r(7, -12, 1, 24, '#6a4a2a');
  for (let i = 0; i < 12; i++) { const w = Math.round(6 - i / 2); P.r(-w, -12 + i, 2 * w, 1, '#cfe6f0'); P.r(-w, 11 - i, 2 * w, 1, '#cfe6f0'); }
  const k = (t * 0.2) % 1; for (let i = 0; i < 12; i++) { const w = Math.round(6 - i / 2); if (i > 3 + k * 8) P.r(-w + 1, -12 + i, 2 * w - 2, 1, '#e8c87a'); if (i < 2 + k * 8) P.r(-w + 1, 11 - i, 2 * w - 2, 1, '#e8c87a'); }
  if (Math.floor(t * 8) % 2) P.r(0, 0, 1, 8, '#e8c87a');
  P.r(-3, -9, 1, 2, '#1a1a1a'); P.r(2, -9, 1, 2, '#1a1a1a');
}; SPRH.ampulheta = 14;
SPR.bau = (cx, cy, s) => {
  P.at(cx, cy, s);
  P.r(-12, -6, 24, 14, '#6a4020'); P.r(-12, -10, 24, 5, '#7a4a26'); P.r(-12, -6, 24, 1, '#3a2010');
  P.r(-12, -10, 2, 18, '#c9a24a'); P.r(10, -10, 2, 18, '#c9a24a'); P.r(-2, -7, 4, 4, '#c9a24a'); P.px(0, -5, '#2a1a0a');
  P.r(-8, 0, 8, 3, '#e8e0c8'); P.px(-7, 1, '#c23a3a'); P.px(-5, 1, '#3a3a8a');
}; SPRH.bau = 8;
SPR.relogio = (cx, cy, s, t) => {
  P.at(cx, cy, s);
  P.r(-7, -24, 14, 46, '#3a2414'); P.r(-6, -23, 12, 44, '#4e3020'); P.c(0, -16, 5, '#a89870'); P.c(0, -16, 4, '#c8bc98');
  P.l(0, -16, -1, -19, '#1a1a1a'); P.l(0, -16, 0, -20, '#1a1a1a');
  P.r(-3, -6, 6, 20, '#1a120a'); P.l(0, -5, 0, 9, '#7a6a3a'); P.c(0, 10, 2, '#9a8a4a');
  for (let i = 0; i < 4; i++) P.l(-7 + i * 4, -24, -4 + i * 4, -19 + i, 'rgba(220,220,230,.35)');
}; SPRH.relogio = 22;
SPR.espelho = (cx, cy, s, t) => {
  P.at(cx, cy, s);
  P.r(-7, -18, 14, 30, '#6a4a2a'); P.r(-5, -16, 10, 26, '#3a4a5a'); P.l(-3, -12, 2, -16, '#8aa0b8'); P.l(-4, -6, 3, -13, '#5a7088');
  P.r(-2, 4, 3, 4, '#ff8a2a'); P.px(-1, 3, '#ffc23a'); P.r(-8, 12, 16, 2, '#4a3018');
}; SPRH.espelho = 16;
SPR.painel = (cx, cy, s, t) => {
  P.at(cx, cy, s);
  P.r(-14, -14, 28, 24, '#3a3a44'); P.r(-13, -13, 26, 22, '#4a4a58');
  P.r(-11, -11, 22, 6, '#0e1a0e'); P.r(-10, -10, 20, 4, '#2aa86a'); P.r(Math.round(-9 + ((Math.sin(t) + 1) * 8)), -11, 1, 6, '#e84a3a');
  P.c(-6, 2, 4, '#2a2a30'); P.c(-6, 2, 3, '#8a8a98'); P.c(6, 2, 4, '#2a2a30'); P.c(6, 2, 3, '#8a8a98');
  P.l(-6, 2, -6 + Math.round(Math.cos(t) * 3), 2 + Math.round(Math.sin(t) * 3), '#1a1a1a');
  P.r(-12, 10, 3, 4, '#2a2a30'); P.r(9, 10, 3, 4, '#2a2a30');
}; SPRH.painel = 14;

SPR.next = (cx, cy, s, t) => {
  const b = Math.round(Math.sin(t * 2) * 0.6); P.at(cx, cy + b * s, s);
  P.r(-5, 10, 4, 3, '#24243a'); P.r(1, 10, 4, 3, '#24243a'); P.r(-6, 12, 5, 1, '#111'); P.r(1, 12, 5, 1, '#111');
  P.r(-7, -2, 14, 12, '#1e1e2e'); P.r(-9, 0, 2, 8, '#1e1e2e'); P.r(7, 0, 2, 8, '#1e1e2e'); P.r(-7, -2, 14, 1, '#2e2e44');
  P.r(-2, 1, 1, 5, '#ffb347'); P.r(2, 1, 1, 5, '#ffb347'); P.px(-1, 2, '#ffb347'); P.px(0, 3, '#ffb347'); P.px(1, 4, '#ffb347');
  P.e(0, -8, 7, 7, '#2a2a40'); P.e(0, -7, 5, 5, '#0a0a12');
  if ((t % 3.2) > 0.12) { P.r(-4, -8, 3, 1, '#ff8a2a'); P.r(1, -8, 3, 1, '#ff8a2a'); P.px(-4, -9, '#ffc23a'); P.px(3, -9, '#ffc23a'); }
  P.r(-6, 7, 12, 3, '#55556a'); P.px(-4, 8, '#e84a3a'); P.px(4, 8, '#3ad88a'); P.px(3, 7, '#7ab8ff');
}; SPRH.next = 13;
// lareira (ponto de save) — pés em x,y
function drawLareira(x, y, t) {
  glow(x, y - 14, 46, '255,140,40', 0.22 + Math.sin(t * 9) * 0.04);
  P.at(x - 14, y - 30, 2);
  P.r(0, 4, 14, 11, '#6e3326'); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) P.r(i * 4 + (j % 2 ? 2 : 0), 6 + j * 3, 1, 1, '#4a2018');
  P.r(-1, 2, 16, 2, '#3a2418'); P.r(-1, 2, 16, 1, '#5a3a28');
  P.r(3, 8, 8, 7, '#140a06'); P.r(4, 13, 6, 2, '#5a2a12');
  const f = Math.floor(t * 10) % 2;
  P.r(5, 11, 4, 3, '#ff6a1a'); P.r(6, 9 - f, 2, 3, '#ff6a1a'); P.r(6, 11, 2, 3, '#ffc23a'); P.px(7 - f, 10, '#ffc23a'); P.px(6 + f, 12, '#fff6d0');
  if (Math.floor(t * 3) % 3 === 0) P.px(4 + f * 5, 6 - f, '#ffc23a');
}
function drawSparkle(x, y, t, col = '#ffe9a0', big) {
  const k = Math.floor(t * 6) % 4, r = big ? 4 : 3;
  P.at(x, y - 10 + Math.round(Math.sin(t * 3) * 2), 2);
  const L = k === 0 ? r : k === 2 ? r - 1 : r - 2;
  P.r(-L, 0, 2 * L + 1, 1, col); P.r(0, -L, 1, 2 * L + 1, col); P.px(0, 0, '#fff');
  if (big) { glow(x, y - 10, 22, '255,220,120', 0.25); }
}

// ---------- TILESETS
const THEMES = {
  sotao: { f1: '#3a2a20', f2: '#33241b', fl: '#271a13', w1: '#120c09', wf: '#4a3326', wf2: '#3a271c', rug1: '#5a2a2a', rug2: '#7a3c3c', style: 'planks', bg: '#000' },
  costuraria: { f1: '#3b2d4d', f2: '#45365a', fl: '#2a1f3a', w1: '#110b1a', wf: '#5a3d6e', wf2: '#47305a', rug1: '#7a2e3e', rug2: '#9e4258', style: 'fabric', bg: '#000' },
  estacao: { f1: '#2c3a36', f2: '#334540', fl: '#1d2826', w1: '#0a100e', wf: '#3f5a52', wf2: '#324a43', rug1: '#2f2f2f', rug2: '#3a3a3a', style: 'tiles', bg: '#000' },
  beco: { f1: '#2a3044', f2: '#23293b', fl: '#161b28', w1: '#07090f', wf: '#363e57', wf2: '#2b3248', rug1: '#1f3a5a', rug2: '#2a4a70', style: 'cobble', bg: '#000' },
  torre: { f1: '#3d3222', f2: '#463a28', fl: '#2a2116', w1: '#0e0a05', wf: '#6a5432', wf2: '#544228', rug1: '#5a4a2a', rug2: '#7a6436', style: 'brass', bg: '#000' }
};
const TILE_CACHE = new Map();
function tileCanvas(theme, kind, v) {
  const key = theme + ':' + kind + ':' + v; let c = TILE_CACHE.get(key); if (c) return c;
  c = mkCanvas(32, 32); const old = P.g; P.g = c.getContext('2d'); P.at(0, 0, 2);
  drawTileArt(THEMES[theme], kind, v); P.g = old; TILE_CACHE.set(key, c); return c;
}
function drawFloor(th, v) {
  P.r(0, 0, 16, 16, th.f1);
  switch (th.style) {
    case 'planks': for (let r = 0; r < 4; r++) { const y = r * 4; P.r(0, y + 3, 16, 1, th.fl); P.r((v * 5 + r * 7) % 16, y, 1, 3, th.fl); } if (v === 1) P.px(5, 9, th.f2); if (v === 3) P.r(10, 1, 2, 1, th.f2); break;
    case 'fabric': for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if ((x + y * 3) % 4 === 0) P.px(x, y, th.f2); if (v === 2) { P.r(3, 8, 6, 1, th.fl); for (let i = 0; i < 6; i += 2) P.px(3 + i, 7, th.fl); } break;
    case 'tiles': P.r(0, 0, 16, 1, th.fl); P.r(0, 8, 16, 1, th.fl); P.r(0, 0, 1, 16, th.fl); P.r(8, 0, 1, 16, th.fl); if (v === 2) P.r(2, 2, 5, 5, th.f2); if (v === 3) P.r(10, 10, 4, 4, th.f2); break;
    case 'cobble': P.r(0, 0, 16, 16, th.fl); P.e(4, 4, 3, 2, th.f1); P.e(11, 3, 3, 2, th.f2); P.e(3, 11, 3, 2, th.f2); P.e(11, 11, 4, 3, th.f1); P.e(7, 7, 2, 1, th.f1); if (v % 2) P.px(10, 10, '#3a4a6a'); break;
    case 'brass': P.r(0, 0, 16, 1, th.fl); P.r(0, 0, 1, 16, th.fl); for (const [x, y] of [[2, 2], [13, 2], [2, 13], [13, 13]]) P.px(x, y, '#8a7040'); if (v === 3) P.ring(8, 8, 4, th.f2); break;
  }
}
function drawTileArt(th, kind, v) {
  switch (kind) {
    case 'void': P.r(0, 0, 16, 16, '#000'); break;
    case 'wallTop': P.r(0, 0, 16, 16, th.w1); if (v === 1) P.px(4, 5, th.fl); break;
    case 'wallFace':
      P.r(0, 0, 16, 16, th.wf);
      if (th.style === 'planks') for (let x = 0; x < 16; x += 4) P.r(x, 0, 1, 16, th.wf2);
      else if (th.style === 'fabric') { for (let x = 1; x < 16; x += 5) P.r(x, 0, 2, 16, th.wf2); for (let y = 3; y < 14; y += 5) P.px((y * 3) % 16, y, '#c8a0d8'); }
      else if (th.style === 'tiles') { P.r(0, 6, 16, 3, th.wf2); P.r(0, 7, 16, 1, '#5a8a7a'); }
      else if (th.style === 'cobble') { for (let y = 0; y < 14; y += 4) { P.r(0, y + 3, 16, 1, th.wf2); P.r(((y / 4) % 2) * 6 + 3, y, 1, 3, th.wf2); P.r(((y / 4) % 2) * 6 + 11, y, 1, 3, th.wf2); } }
      else { P.r(0, 3, 16, 1, th.wf2); P.r(0, 10, 16, 1, th.wf2); P.px(3, 6, '#a88a50'); P.px(12, 6, '#a88a50'); }
      P.r(0, 0, 16, 1, th.w1); P.r(0, 14, 16, 2, th.wf2); P.r(0, 15, 16, 1, th.w1); break;
    case 'floor': drawFloor(th, v); break;
    case 'alt':
      P.r(0, 0, 16, 16, th.rug1);
      for (let i = 0; i < 4; i++) P.r(8 - i, 4 + i, 2 * i + 1, 1, th.rug2); for (let i = 0; i < 3; i++) P.r(8 - i, 10 - i, 2 * i + 1, 1, th.rug2);
      P.px(1, 1, th.rug2); P.px(14, 14, th.rug2); P.px(14, 1, th.rug2); P.px(1, 14, th.rug2); break;
    case 'deco':
      drawFloor(th, 0);
      if (th.style === 'fabric') { P.l(0, 8, 4, 6, '#c23a3a'); P.l(4, 6, 8, 10, '#c23a3a'); P.l(8, 10, 12, 7, '#c23a3a'); P.l(12, 7, 15, 9, '#c23a3a'); }
      else if (th.style === 'tiles') { P.r(0, 7, 16, 2, '#121212'); P.r(0, 7, 16, 1, '#2a2a2a'); if (v % 2) P.r(6, 6, 3, 4, '#5a5a5a'); }
      else if (th.style === 'cobble') { P.e(8, 8, 7, 5, '#1f3a5a'); P.e(8, 8, 5, 3, '#2a4a70'); P.r(5, 6, 3, 1, '#6a8ab0'); }
      else if (th.style === 'brass') { P.r(0, 0, 16, 16, th.f2); P.ring(8, 8, 6, '#8a7040'); P.ring(8, 8, 3, '#8a7040'); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; P.px(8 + Math.round(Math.cos(a) * 7), 8 + Math.round(Math.sin(a) * 7), '#a88a50'); } }
      else { P.px(4, 4, '#5a4a3a'); P.px(11, 9, '#5a4a3a'); }
      break;
  }
}

// ---------- objetos de cenário ('o' e '|'), pés em x,y
const DECOR = {
  sotao: {
    o: (x, y) => { P.at(x - 14, y - 26, 2); P.r(0, 3, 14, 10, '#7a5a36'); P.r(0, 1, 14, 3, '#9a7646'); P.r(6, 1, 2, 12, '#c9b48a'); P.r(0, 12, 14, 1, '#4a3420'); P.r(2, 6, 3, 2, '#e8e0c8'); },
    '|': (x, y) => { P.at(x - 8, y - 56, 2); P.r(3, 0, 2, 28, '#4a3020'); P.r(0, 26, 8, 2, '#2a1a10'); P.r(1, 2, 6, 1, '#4a3020'); P.r(0, 3, 8, 12, '#5a4a6a'); P.r(0, 3, 8, 2, '#6a5a7a'); P.r(1, 15, 2, 4, '#5a4a6a'); P.r(5, 15, 2, 3, '#5a4a6a'); }
  },
  costuraria: {
    o: (x, y) => { P.at(x - 12, y - 30, 2); P.r(0, 0, 12, 3, '#a07c4e'); P.r(1, 3, 10, 9, '#c23a3a'); for (let i = 0; i < 9; i += 2) P.r(1, 3 + i, 10, 1, '#9e2a33'); P.r(0, 12, 12, 3, '#a07c4e'); P.l(11, 6, 15, 12, '#c23a3a'); },
    '|': (x, y) => { P.at(x - 10, y - 58, 2); P.e(5, 6, 5, 6, '#d8c4a0'); P.r(0, 6, 11, 8, '#d8c4a0'); P.r(3, 14, 5, 2, '#c8b490'); P.r(5, 16, 1, 10, '#3a2a1a'); P.l(5, 26, 1, 29, '#3a2a1a'); P.l(5, 26, 9, 29, '#3a2a1a'); P.r(2, 8, 7, 1, '#c23a3a'); P.px(5, 4, '#e8d24a'); }
  },
  estacao: {
    o: (x, y) => { P.at(x - 12, y - 32, 2); P.r(0, 0, 12, 16, '#1e1e1e'); P.r(1, 1, 10, 14, '#2a2a2a'); P.c(6, 5, 3, '#111'); P.c(6, 5, 1, '#444'); P.c(6, 11, 2, '#111'); },
    '|': (x, y) => { P.at(x - 8, y - 60, 2); P.r(3, 4, 2, 26, '#555'); P.r(1, 28, 6, 2, '#333'); P.r(1, 0, 6, 5, '#3a3a3a'); P.r(2, 1, 4, 3, Math.sin(Clock.t * 3) > 0 ? '#3ad88a' : '#1a6a4a'); }
  },
  beco: {
    o: (x, y) => { P.at(x - 10, y - 26, 2); P.r(1, 2, 9, 11, '#4a5a5a'); for (let i = 2; i < 9; i += 3) P.r(1 + i, 3, 1, 10, '#3a4848'); P.r(0, 1, 11, 2, '#6a7a7a'); P.r(4, 0, 3, 1, '#6a7a7a'); },
    '|': (x, y) => { glow(x, y - 58, 40, '255,210,120', 0.25); P.at(x - 8, y - 64, 2); P.r(3, 4, 2, 28, '#2a2e3a'); P.r(1, 30, 6, 2, '#1a1e2a'); P.r(0, 0, 8, 3, '#2a2e3a'); P.r(1, 3, 6, 3, '#ffe9a0'); P.r(2, 3, 4, 1, '#fff'); }
  },
  torre: {
    o: (x, y) => { P.at(x, y - 14, 2); const a = Clock.t * 0.8; for (let i = 0; i < 8; i++) { const b = a + i / 8 * Math.PI * 2; P.r(Math.round(Math.cos(b) * 7) - 1, Math.round(Math.sin(b) * 7) - 1, 2, 2, '#8a7040'); } P.c(0, 0, 6, '#8a7040'); P.c(0, 0, 3, '#3d3222'); P.px(0, 0, '#c8a860'); },
    '|': (x, y) => { P.at(x - 9, y - 62, 2); P.r(1, 0, 8, 31, '#6a5432'); P.r(2, 0, 2, 31, '#8a7040'); P.r(0, 0, 10, 2, '#544228'); P.r(0, 29, 10, 2, '#544228'); }
  }
};
function drawDoor(theme, x0, y0, n) {
  if (theme === 'costuraria') {
    P.at(x0, y0, 2); P.r(0, 0, 16, 16, '#5b3a7a'); for (let i = 1; i < 16; i += 3) P.r(i, 0, 1, 16, '#4a2a66'); P.r(0, 0, 16, 2, '#3a2050');
    for (let k = 0; k < 3; k++) { P.r(3 + k * 4, 7, 3, 2, '#1a0a20'); if (k < n) P.c(4 + k * 4, 8, 1, '#ffd24a'); }
  } else {
    P.at(x0, y0, 2); P.r(0, 0, 16, 16, '#4a5058'); P.r(1, 1, 14, 14, '#5a626c'); P.r(2, 2, 12, 4, '#3a3a40');
    P.r(4, 3, 8, 2, Math.sin(Clock.t * 4) > 0 ? '#ff3a2a' : '#6a1a14'); P.r(12, 9, 2, 2, '#c8c8c8');
  }
}
