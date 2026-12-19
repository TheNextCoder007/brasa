'use strict';
// ================= GRÁFICOS 1.0: pontes, abismos, escadas, temas e personagens novos =================
Object.assign(THEMES, {
  porao: { f1: '#2e3432', f2: '#282e2c', fl: '#1c2120', w1: '#0a0c0c', wf: '#4a524e', wf2: '#3a423e', rug1: '#3a4a46', rug2: '#4a5a56', style: 'tiles', wall: 'concrete', gr: '#3a5a3a', gr2: '#4a6a4a', liq: '#1a3040', liq2: '#3a6080', liquidAnim: true, bg: '#000' },
  espelhos: { f1: '#2a1e3a', f2: '#34264a', fl: '#1c1428', w1: '#0c0814', wf: '#8a9ab0', wf2: '#b8c8dc', rug1: '#5a2a6a', rug2: '#7a3a8a', style: 'checker', wall: 'mirror', gr: '#5a3a7a', gr2: '#7a5a9a', liq: '#1a1030', liq2: '#3a2a60', bg: '#05030a' }
});
THEMES.porao.styleWall = 'concrete'; THEMES.espelhos.styleWall = 'mirror';
Object.assign(WALL2, {
  concrete(th, v) { P.r(0, 0, 16, 16, th.wf); P.r(0, 5, 16, 1, th.wf2); P.r(0, 11, 16, 1, th.wf2); if (v === 1) { P.r(3, 1, 1, 4, '#2a3a36'); P.r(3, 5, 1, 6, '#2a3a36'); } if (v === 2) { P.r(10, 0, 3, 16, '#5a6a64'); P.r(10, 0, 1, 16, '#7a8a84'); } if (v === 3) P.r(6, 12, 4, 3, '#2a4a3a'); },
  mirror(th, v) { P.r(0, 0, 16, 16, '#6a7a90'); P.r(1, 1, 14, 13, '#b8c8dc'); P.l(3, 11, 9, 3, '#eef4ff'); P.l(7, 13, 13, 6, '#eef4ff'); P.r(0, 14, 16, 2, '#c8a02a'); if (v === 2) { ctx.fillStyle = 'rgba(255,138,42,.25)'; P.r(6, 5, 4, 5); } }
});
// pisos novos (valem pra qualquer tema)
Object.assign(TILE_ART, {
  bridge(th, v) {
    const dark = th.bg && th.bg !== '#000' ? th.bg : '#000';
    P.r(0, 0, 16, 16, dark); P.r(0, 0, 16, 16, th.liq ? th.liq : '#000'); if (th.liq2) { P.r(2 + v * 2, 3, 4, 1, th.liq2); P.r(9 - v, 13, 4, 1, th.liq2); }
    P.r(0, 2, 16, 12, '#6a4a2a'); for (let x = 0; x < 16; x += 4) { P.r(x, 2, 1, 12, '#4a3018'); P.r(x + 1, 3, 2, 1, '#8a6a3a'); }
    P.r(0, 1, 16, 1, '#c8a070'); P.r(0, 14, 16, 1, '#c8a070'); P.px(2, 1, '#e8d0a0'); P.px(10, 14, '#e8d0a0'); return true;
  },
  abyss(th, v) { P.r(0, 0, 16, 16, '#000'); if (v === 1) P.px(4, 9, '#14141c'); if (v === 3) P.px(11, 4, '#14141c'); return true; },
  abyssEdge(th, v) { P.r(0, 0, 16, 16, '#000'); P.r(0, 0, 16, 4, th.fl); P.r(0, 0, 16, 2, th.f1); P.r(0, 4, 16, 1, '#0a0a10'); for (let x = 1; x < 16; x += 5) P.r(x, 4, 2, 2, th.fl); return true; },
  stairs(th, v) { P.r(0, 0, 16, 16, th.fl); for (let y = 0; y < 16; y += 4) { P.r(0, y, 16, 3, th.f1); P.r(0, y, 16, 1, th.f2); P.r(0, y + 3, 16, 1, '#000'); } P.r(0, 0, 1, 16, th.w1); P.r(15, 0, 1, 16, th.w1); return true; }
});
Object.assign(DECOR, {
  porao: {
    o: (x, y, tx, ty) => { P.at(x - 12, y - 28, 2); if ((tx + ty) % 2) { P.r(1, 1, 10, 13, '#5a4a32'); P.r(0, 3, 12, 2, '#3a3020'); P.r(0, 10, 12, 2, '#3a3020'); P.r(2, 1, 1, 13, '#7a6a48'); } else { P.r(0, 4, 12, 10, '#6a5a3a'); P.r(0, 2, 12, 3, '#8a7650'); P.r(5, 2, 2, 12, '#a8946a'); P.r(1, 12, 10, 2, 'rgba(40,80,110,.6)'); } },
    '|': (x, y) => { glow(x, y - 54, 34, '255,230,160', 0.2 + Math.sin(Clock.t * 13 + x) * 0.03); P.at(x - 6, y - 62, 2); P.r(2, 0, 2, 22, '#2a2a2a'); P.r(1, 22, 4, 2, '#5a5a5a'); P.c(3, 26, 2, '#ffe9a0'); P.r(4, 28, 3, 3, '#5a6a64'); P.r(0, 30, 6, 1, '#3a423e'); }
  },
  espelhos: {
    o: (x, y) => { P.at(x - 10, y - 40, 2); P.r(0, 0, 10, 20, '#c8a02a'); P.r(1, 1, 8, 17, '#b8c8dc'); P.l(2, 14, 7, 3, '#eef4ff'); drawEmber(x, y - 22, 1, Clock.t); },
    '|': (x, y) => { glow(x, y - 50, 34, '220,170,255', 0.22); P.at(x - 6, y - 58, 2); P.r(2, 8, 2, 20, '#8a7a9a'); P.r(0, 27, 6, 2, '#5a4a6a'); P.c(3, 5, 3, '#e8c8ff'); }
  }
});

// ---------- objetos de puzzle novos
// cano: shape I/L/T, rot 0..3, wet = água passando. Usado no porão (e engrenagens na torre, com o.brass)
const PIPE_OPEN = { I: [1, 0, 1, 0], L: [1, 1, 0, 0], T: [1, 1, 1, 0], X: [1, 1, 1, 1] }; // cima, direita, baixo, esquerda (rot 0)
function pipeOpen(shape, rot) { const b = PIPE_OPEN[shape]; return [0, 1, 2, 3].map(d => b[(d - rot + 4) % 4]); }
SPR.cano = (cx, cy, s, t, o = {}) => {
  P.at(cx - 16, cy - 30, 2);
  const brass = o.brass, base = brass ? '#3a2e1c' : '#1e2624', pipe = brass ? '#a8843a' : '#6a7a76', hi = brass ? '#e8c86a' : '#9aaaa6', wet = o.wet ? (brass ? '#ffd24a' : '#4a9ad8') : null;
  P.r(0, 0, 16, 16, base); P.r(0, 0, 16, 1, '#000'); P.r(0, 0, 1, 16, '#000');
  const op = pipeOpen(o.shape || 'I', o.rot || 0);
  const seg = [[6, 0, 4, 8], [8, 6, 8, 4], [6, 8, 4, 8], [0, 6, 8, 4]];
  op.forEach((on, d) => { if (!on) return; const [x, y, w, h] = seg[d]; P.r(x, y, w, h, pipe); P.r(x + (w > 4 ? 0 : 1), y + (h > 4 ? 0 : 1), w > 4 ? w : 1, h > 4 ? h : 1, hi); if (wet) P.r(x + (w > 4 ? 0 : 1) + (w > 4 ? 0 : 1), y + (h > 4 ? 0 : 1) + (h > 4 ? 0 : 1), w > 4 ? w : 2, h > 4 ? h : 2, wet); });
  P.r(5, 5, 6, 6, pipe); P.r(6, 6, 4, 4, wet || hi);
  if (brass) { const a = t * (o.wet ? 3 : 0.3); for (let i = 0; i < 6; i++) P.px(Math.round(8 + Math.cos(a + i) * 5), Math.round(8 + Math.sin(a + i) * 5), '#6a5028'); }
};
SPRH.cano = -1;
// tear de bordado (3x3): o.on mostra a florzinha bordada
SPR.tear = (cx, cy, s, t, o = {}) => {
  P.at(cx - 14, cy - 28, 2);
  P.r(0, 0, 14, 14, '#8a6a3a'); P.r(1, 1, 12, 12, o.on ? '#f0e4c8' : '#5b3a7a');
  if (o.on) { P.r(6, 3, 2, 8, '#3a8a3a'); P.c(7, 5, 2, '#e84a6a'); P.px(7, 5, '#ffd24a'); P.r(4, 8, 2, 1, '#3a8a3a'); P.r(8, 9, 2, 1, '#3a8a3a'); }
  else for (let i = 2; i < 12; i += 3) P.r(i, 2, 1, 10, '#4a2a66');
};
SPRH.tear = 0;
// maçaneta de dígito (cofres, sintonia): mostra um número
SPR.digito = (cx, cy, s, t, o = {}) => { P.at(cx - 10, cy - 30, 2); P.r(0, 0, 10, 14, '#2a2a30'); P.r(1, 1, 8, 9, '#0e1410'); text(String(o.d ?? 0), cx, cy - 27, { size: 22, c: o.ok ? '#6aff8a' : '#ffb347', align: 'center' }); P.r(3, 11, 4, 2, '#8a8a98'); };
SPRH.digito = 0;

// ---------- personagens novos
SPR.saco = (cx, cy, s, t, o = {}) => {
  const k = s / 2, wob = Math.sin(t * 6) * 1.2;
  P.at(cx - 16 * k, cy - 22 * k, s);
  P.e(8, 12 + wob * 0.2, 9, 9, '#101014'); P.e(8, 11, 8, 8, '#1c1c24'); P.r(5, 1, 6, 4, '#1c1c24'); P.r(6, 0, 4, 2, '#26262e');
  P.r(3, 3, 2, 1, '#2e2e38'); P.r(11, 2, 2, 1, '#2e2e38'); P.l(4, 14, 7, 16, '#2e2e38');
  const eye = o.calm ? '#bbbbcc' : '#ffffff'; P.r(5, 9, 2, 2, eye); P.r(10, 9, 2, 2, eye); P.px(6, 10, '#000'); P.px(11, 10, '#000');
  if (!o.calm) { P.r(6, 14, 5, 1, '#000'); P.px(7, 13, '#000'); P.px(9, 13, '#000'); }
};
SPRH.saco = 10;
SPR.album = (cx, cy, s, t, o = {}) => {
  P.at(cx - 12, cy - 22 + Math.round(Math.sin(t * 2) * 1), 2);
  P.r(0, 2, 12, 14, '#5a2a1a'); P.r(1, 3, 10, 12, '#7a3a22'); P.r(0, 2, 2, 14, '#3a180e'); P.r(3, 5, 6, 5, '#e8dcc0'); P.r(4, 6, 4, 3, '#8a7a5a');
  P.px(4, 11, '#000'); P.px(8, 11, '#000'); P.r(5, 13, 3, 1, o.sad ? '#000' : '#3a180e');
  if (o.wet) for (let i = 0; i < 3; i++) P.px(2 + i * 4, 16 + ((Math.floor(t * 4) + i) % 3), '#4a9ad8');
};
SPRH.album = 8;
SPR.apito = (cx, cy, s, t) => {
  P.at(cx - 12, cy - 24, 2);
  P.r(2, 6, 12, 7, '#c8c8d0'); P.r(2, 6, 12, 2, '#e8e8f0'); P.c(4, 10, 3, '#a8a8b0'); P.r(12, 8, 4, 3, '#8a8a98'); P.r(4, 2, 8, 4, '#2a3a5a'); P.r(3, 5, 10, 1, '#1a2a4a'); P.px(7, 3, '#ffd24a');
  P.px(6, 9, '#000'); P.px(10, 9, '#000'); P.r(7, 11, 3, 1, '#4a4a52');
};
SPRH.apito = 8;
SPR.chapeu = (cx, cy, s, t) => {
  P.at(cx - 14, cy - 16 + Math.round(Math.sin(t * 1.6)), 2);
  P.e(7, 9, 8, 2, '#2a2a30'); P.r(2, 2, 10, 7, '#34343c'); P.r(2, 6, 10, 2, '#7a2a2a'); P.r(3, 1, 8, 2, '#3c3c46');
  P.px(5, 4, '#ddd'); P.px(9, 4, '#ddd'); P.r(6, 5, 3, 1, '#ddd');
};
SPRH.chapeu = 6;
SPR.livroHist = (cx, cy, s, t, o = {}) => {
  P.at(cx - 14, cy - 26, 2);
  P.r(0, 4, 14, 12, '#2a4a8a'); P.r(1, 5, 12, 10, '#3a5a9a'); P.r(6, 4, 2, 12, '#1a2a5a'); P.r(2, 7, 3, 1, '#ffd24a'); P.r(9, 7, 3, 1, '#ffd24a');
  P.px(3, 10, '#fff'); P.px(10, 10, '#fff'); P.r(5, 12, 4, 1, '#ffd24a');
  if (Math.sin(t * 2) > 0.6) { P.r(2, 2, 4, 2, '#f0e4c8'); P.r(8, 2, 4, 2, '#f0e4c8'); }
};
SPRH.livroHist = 8;
SPR.geladeira = (cx, cy, s, t, o = {}) => {
  P.at(cx - 12, cy - 50, 2);
  P.r(0, 0, 12, 25, '#e8ece8'); P.r(0, 9, 12, 1, '#a8b0ac'); P.r(10, 3, 1, 4, '#8a908c'); P.r(10, 12, 1, 6, '#8a908c'); P.r(1, 24, 10, 1, '#a8b0ac');
  P.r(2, 2, 3, 3, o.open ? '#6aff8a' : '#e84a4a'); P.px(4, 14, '#000'); P.px(7, 14, '#000'); P.r(4, 17, 4, 1, '#8a908c');
};
SPRH.geladeira = 24;
SPR.galinha = (cx, cy, s, t, o = {}) => {
  P.at(cx - 10, cy - 22, 2);
  P.e(5, 8, 5, 4, '#f4f0e8'); P.c(8, 4, 3, '#f4f0e8'); P.r(10, 4, 2, 1, '#e8a02a'); P.r(7, 0, 2, 2, '#e84a4a'); P.px(8, 3, '#000');
  P.r(1, 7, 3, 3, '#3a7ab0'); P.r(3, 11, 1, 2, '#e8a02a'); P.r(6, 11, 1, 2, '#e8a02a'); if (o.egg) P.e(-1, 11, 2, 2, '#fff8e8');
};
SPRH.galinha = 8;
SPR.vovo = (cx, cy, s, t, o = {}) => { // vulto da vó nas lembranças
  P.at(cx - 10, cy - 34, 2);
  P.r(3, 0, 6, 3, '#d8d8e0'); P.c(6, 5, 3, '#f1c7a1'); P.r(4, 4, 1, 1, '#000'); P.r(7, 4, 1, 1, '#000'); P.r(3, 5, 6, 1, '#8a8a98');
  P.r(2, 9, 8, 9, '#7a4a6a'); P.r(1, 10, 1, 6, '#f1c7a1'); P.r(10, 10, 1, 6, '#f1c7a1'); P.r(3, 18, 2, 2, '#3a2a22'); P.r(7, 18, 2, 2, '#3a2a22');
};
SPRH.vovo = 12;
