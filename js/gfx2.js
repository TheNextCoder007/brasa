'use strict';
// ================= GRÁFICOS 2: cenários novos, puzzles e o elenco do Avesso =================
Object.assign(THEMES, {
  vila: { f1: '#4a4038', f2: '#564a40', fl: '#2e2620', w1: '#140e0a', wf: '#8a4a32', wf2: '#6e3a26', rug1: '#6a5a3a', rug2: '#7e6c46', style: 'stone', wall: 'brick', gr: '#3e6a32', gr2: '#57863f', liq: '#2a5a8a', liq2: '#4a8ac0', liquidAnim: true, bg: '#0c0a10' },
  parque: { f1: '#5a4630', f2: '#4e3c28', fl: '#3a2c1c', w1: '#120a06', wf: '#c23a3a', wf2: '#e8e0d0', rug1: '#8a6a48', rug2: '#a8845a', style: 'dirt', wall: 'tent', gr: '#4a6a2a', gr2: '#6a8a3a', liq: '#2a4a5a', liq2: '#4a7a8a', bg: '#06040a' },
  gelo: { f1: '#dfe8f2', f2: '#cbd8e6', fl: '#a8bcd0', w1: '#2a3a52', wf: '#7a9ac0', wf2: '#5a7aa2', rug1: '#9ab8d8', rug2: '#bcd4ec', style: 'snow', wall: 'icewall', gr: '#ffffff', gr2: '#e8f0f8', liq: '#1a2a4a', liq2: '#3a5a8a', liquidAnim: true, bg: '#0a1220' },
  biblioteca: { f1: '#3a2418', f2: '#442a1c', fl: '#28180e', w1: '#0e0806', wf: '#5a3420', wf2: '#3e2414', rug1: '#2a4a2a', rug2: '#3a6a3a', style: 'woodDark', wall: 'shelf', gr: '#2a4a2a', gr2: '#3a6a3a', liq: '#101830', liq2: '#2a3a6a', bg: '#050302' },
  cozinha: { f1: '#e8e0d0', f2: '#b8ae9c', fl: '#b8b0a0', w1: '#1a1410', wf: '#d8e8f0', wf2: '#8ab0c8', rug1: '#c23a3a', rug2: '#e8e0d0', style: 'checker', wall: 'azulejo', gr: '#c8a060', gr2: '#e8c080', liq: '#6a9ac0', liq2: '#a8d0f0', liquidAnim: true, bg: '#0c0806' },
  interior: { f1: '#6a4a2e', f2: '#5e4128', fl: '#4a321e', w1: '#140c08', wf: '#a8846a', wf2: '#8e6c54', rug1: '#7a2e3e', rug2: '#9e4258', style: 'parquet', wall: 'paper', gr: '#5a7a3a', gr2: '#7a9a4a', liq: '#2a5a8a', liq2: '#4a8ac0', bg: '#000' },
  segredo: { f1: '#6a5a44', f2: '#5e4e3a', fl: '#4a3c2c', w1: '#1a140c', wf: '#c8b088', wf2: '#a8906a', rug1: '#a85a4a', rug2: '#c8806a', style: 'parquet', wall: 'paper', gr: '#8a9a5a', gr2: '#a8b87a', liq: '#5a7a9a', liq2: '#8aaac8', bg: '#1a1208' }
});
// estilos de parede antigos usam o campo 'style'; os novos usam 'wall'
for (const k of ['vila', 'parque', 'gelo', 'biblioteca', 'cozinha', 'interior', 'segredo']) THEMES[k].styleWall = THEMES[k].wall;

const FLOOR_STYLES = {
  stone(th, v) { P.r(0, 0, 16, 16, th.fl); for (const [x, y, w, h] of [[1, 1, 6, 6], [8, 1, 7, 4], [8, 6, 7, 5], [1, 8, 6, 7], [8, 12, 7, 3]]) P.r(x, y, w, h, (x + y + v) % 3 ? th.f1 : th.f2); if (v === 2) P.px(4, 4, '#6a5a4a'); },
  dirt(th, v) { P.r(0, 0, 16, 16, th.f1); for (let i = 0; i < 6; i++) P.px((i * 7 + v * 3) % 16, (i * 5 + v) % 16, th.f2); if (v === 1) P.r(3, 10, 3, 1, th.fl); if (v === 3) { P.px(11, 3, '#e8c23a'); P.px(12, 4, '#e84a8a'); } },
  snow(th, v) { P.r(0, 0, 16, 16, th.f1); for (let i = 0; i < 5; i++) P.px((i * 5 + v * 4) % 16, (i * 7 + v * 3) % 16, th.f2); if (v === 2) P.e(8, 11, 4, 1, th.f2); },
  woodDark(th, v) { P.r(0, 0, 16, 16, th.f1); for (let r = 0; r < 4; r++) { P.r(0, r * 4 + 3, 16, 1, th.fl); P.r((v * 3 + r * 9) % 16, r * 4, 1, 3, th.fl); } if (v === 1) P.px(6, 6, th.f2); },
  checker(th, v) { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) P.r(x * 8, y * 8, 8, 8, (x + y) % 2 ? th.f2 : th.f1); if (v === 3) P.px(3, 3, '#fff'); },
  parquet(th, v) { P.r(0, 0, 16, 16, th.f1); for (let i = 0; i < 4; i++) { P.r(i * 4, 0, 1, 8, th.fl); P.r(0, 8 + i * 2, 16, 1, th.fl); } P.r(0, 8, 16, 1, th.fl); if (v === 2) P.px(9, 4, th.f2); }
};
const WALL_STYLES = {};
const WALL2 = {
  brick(th, v) { P.r(0, 0, 16, 16, th.wf); for (let y = 0; y < 16; y += 4) { P.r(0, y + 3, 16, 1, th.wf2); P.r(((y / 4) % 2) * 4 + 2, y, 1, 3, th.wf2); P.r(((y / 4) % 2) * 4 + 10, y, 1, 3, th.wf2); } if (v === 1) { P.r(4, 3, 8, 7, '#2a2a3a'); P.r(5, 4, 6, 5, '#ffd88a'); P.r(7, 4, 1, 5, '#2a2a3a'); P.r(5, 6, 6, 1, '#2a2a3a'); P.r(3, 10, 10, 1, '#5a3020'); } if (v === 3) { P.r(5, 4, 6, 6, '#3a4a5a'); P.r(6, 5, 4, 4, '#5a7a9a'); } },
  tent(th, v) { for (let x = 0; x < 16; x += 4) P.r(x, 0, 2, 16, th.wf), P.r(x + 2, 0, 2, 16, th.wf2); P.r(0, 12, 16, 1, '#8a2a2a'); for (let x = 0; x < 16; x += 4) P.r(x + 1, 13, 2, 2, '#e8c23a'); },
  icewall(th, v) { P.r(0, 0, 16, 16, th.wf); P.r(0, 0, 16, 3, '#f0f6ff'); for (let x = 0; x < 16; x += 5) P.r(x + 1, 3, 2, 2 + ((x + v) % 3), '#f0f6ff'); P.l(3, 7, 7, 12, th.wf2); P.l(11, 6, 13, 11, '#9abada'); },
  shelf(th, v) { P.r(0, 0, 16, 16, th.wf); P.r(0, 0, 16, 1, th.wf2); P.r(0, 7, 16, 1, th.wf2); P.r(0, 14, 16, 2, th.wf2); const C = ['#8a2a2a', '#2a5a8a', '#3a6a2a', '#8a6a2a', '#5a2a6a', '#c8b088']; for (let row = 0; row < 2; row++) { let x = 1; let k = v + row * 3; while (x < 15) { const w = 1 + ((k * 7) % 2), h = 4 + ((k * 5) % 2); P.r(x, row * 7 + 1 + (5 - h), w, h, C[k % C.length]); x += w + ((k % 4) ? 0 : 1); k++; } } },
  azulejo(th, v) { P.r(0, 0, 16, 16, th.wf); P.r(0, 0, 16, 1, th.wf2); P.r(0, 8, 16, 1, th.wf2); P.r(0, 0, 1, 16, th.wf2); P.r(8, 0, 1, 16, th.wf2); for (const [x, y] of [[4, 4], [12, 12], [12, 4], [4, 12]]) { P.px(x, y, '#3a7ab0'); P.px(x - 1, y, '#3a7ab0'); P.px(x + 1, y, '#3a7ab0'); P.px(x, y - 1, '#3a7ab0'); P.px(x, y + 1, '#3a7ab0'); } },
  paper(th, v) { P.r(0, 0, 16, 16, th.wf); for (let x = 2; x < 16; x += 5) for (let y = 2; y < 14; y += 5) { P.px(x, y, th.wf2); P.px(x + 1, y + 1, th.wf2); } P.r(0, 12, 16, 4, '#5a3a22'); P.r(0, 12, 16, 1, '#7a5232'); }
};
// a parede dos temas novos é escolhida pelo campo 'wall'
for (const [k, th] of Object.entries(THEMES)) if (th.wall) WALL_STYLES[th.style] = WALL_STYLES[th.style] || ((t, v) => WALL2[t.wall](t, v));
const TILE_ART = {
  wallFace(th, v) { if (!th.wall) return false; P.r(0, 0, 16, 16, th.wf); WALL2[th.wall](th, v); P.r(0, 0, 16, 1, th.w1); return true; },
  grass(th, v) { drawFloor(th, v); if (th.style === 'snow') { P.e(8, 10, 6, 3, '#ffffff'); P.e(5, 8, 3, 2, '#f4f8ff'); P.px(9, 8, '#dfe8f2'); } else { for (const [x, y] of [[2, 10], [7, 6], [11, 12], [13, 5], [4, 3]]) { P.r(x, y, 1, 3, th.gr); P.px(x - 1, y + 1, th.gr2); P.px(x + 1, y, th.gr2); } } return true; },
  liquid(th, v) { P.r(0, 0, 16, 16, th.liq); P.r(0, 0, 16, 2, 'rgba(0,0,0,.35)'); P.r(2 + v * 2, 6, 5, 1, th.liq2); P.r(9 - v, 11, 4, 1, th.liq2); return true; },
  ice(th, v) { P.r(0, 0, 16, 16, '#a8d0ec'); P.r(0, 0, 16, 1, '#c8e4f8'); P.l(2 + v, 12, 7 + v, 7, '#e8f6ff'); P.l(9, 4, 12, 1, '#e8f6ff'); P.px(13, 13, '#ffffff'); P.r(0, 15, 16, 1, '#88b4d4'); return true; },
  plate(th, v) { drawFloor(th, v); P.r(3, 3, 10, 10, '#3a3a40'); P.r(4, 4, 8, 8, '#8a8a92'); P.r(4, 4, 8, 1, '#b8b8c0'); P.r(6, 7, 4, 2, '#c8a02a'); return true; },
  stitch(th, v) { drawFloor(th, 0); for (let i = 1; i < 16; i += 4) { P.r(i, 7, 2, 1, '#ffe08a'); P.r(7, i, 1, 2, '#ffe08a'); } P.px(7, 7, '#ffd24a'); return true; },
  pins(th, v) { drawFloor(th, v); if (v === 1) { P.px(5, 9, '#d8dce4'); } if (v === 3) { P.px(11, 4, '#d8dce4'); } return true; },
  wallTop(th, v) { if (th.wall !== 'brick') return false; P.r(0, 0, 16, 16, '#7a3a26'); for (let y = 0; y < 16; y += 4) { P.r(0, y + 3, 16, 1, '#5a2818'); for (let x = (y / 4) % 2 ? 0 : 4; x < 16; x += 8) P.r(x, y, 1, 3, '#5a2818'); } P.r(0, 0, 16, 1, '#9a4a32'); return true; },
  deco(th, v) {
    if (!th.wall) return false; drawFloor(th, 0);
    if (th.style === 'stone') { P.r(0, 6, 16, 4, '#6a5a4a'); P.r(0, 6, 16, 1, '#8a7a6a'); }
    else if (th.style === 'dirt') { P.r(0, 0, 16, 16, '#6a5038'); P.r(0, 7, 16, 2, '#8a6a48'); for (let x = 0; x < 16; x += 4) P.r(x, 6, 2, 4, '#4a3420'); }
    else if (th.style === 'snow') { P.r(0, 0, 16, 16, '#c8d8ea'); P.l(0, 4, 15, 12, '#b0c4da'); }
    else if (th.style === 'woodDark') { P.r(0, 0, 16, 16, th.rug1); P.r(0, 0, 16, 1, '#c8a02a'); P.r(0, 15, 16, 1, '#c8a02a'); P.px(4, 8, '#c8a02a'); P.px(12, 8, '#c8a02a'); }
    else if (th.style === 'checker') { P.r(0, 0, 16, 16, '#c8a060'); P.r(0, 0, 16, 1, '#8a6a3a'); for (let i = 2; i < 16; i += 4) P.r(i, 2, 1, 12, '#a88048'); }
    else { P.r(0, 0, 16, 16, th.rug1); P.r(1, 1, 14, 14, th.rug2); P.r(2, 2, 12, 12, th.rug1); }
    return true;
  }
};

// ---------- objetos de cenário dos lugares novos ('o' e '|')
Object.assign(DECOR, {
  vila: {
    o: (x, y, tx, ty) => { if ((tx + ty) % 2) { P.at(x - 14, y - 22, 2); P.r(0, 4, 14, 3, '#7a5232'); P.r(0, 7, 2, 4, '#4a3020'); P.r(12, 7, 2, 4, '#4a3020'); P.r(0, 0, 14, 2, '#7a5232'); P.r(1, 2, 1, 2, '#4a3020'); P.r(12, 2, 1, 2, '#4a3020'); } else { P.at(x - 10, y - 26, 2); P.e(5, 9, 6, 4, '#7a4a2a'); P.r(-1, 5, 12, 4, '#9a5a32'); P.e(5, 4, 5, 3, '#3e6a32'); P.px(3, 3, '#e84a6a'); P.px(7, 2, '#e8c23a'); P.px(5, 4, '#e84a6a'); } },
    '|': (x, y) => { P.at(x - 16, y - 70, 2); P.r(7, 18, 3, 17, '#5a3a22'); P.e(8, 11, 9, 9, '#2e5a28'); P.e(6, 8, 6, 5, '#3e7232'); P.e(11, 13, 5, 4, '#26502a'); P.px(4, 6, '#57863f'); P.px(12, 9, '#57863f'); }
  },
  parque: {
    o: (x, y) => { P.at(x - 12, y - 30, 2); P.r(0, 4, 12, 11, '#c23a3a'); for (let i = 0; i < 12; i += 4) P.r(i, 4, 2, 11, '#e8e0d0'); P.r(-1, 2, 14, 2, '#e8c23a'); P.e(6, 1, 6, 2, '#e8c23a'); },
    '|': (x, y) => { P.at(x - 6, y - 66, 2); P.r(2, 0, 2, 33, '#7a6a5a'); P.r(0, 31, 6, 2, '#4a3a2a'); const c = ['#e84a4a', '#e8c23a', '#3ad88a', '#4a8ad8']; for (let i = 0; i < 4; i++) { const on = Math.floor(Clock.t * 3 + i) % 4 === 0; P.c(3 + (i % 2 ? 3 : -3), 3 + i * 3, 1, on ? '#fff6d0' : c[i]); } }
  },
  gelo: {
    o: (x, y) => { P.at(x - 10, y - 28, 2); P.c(5, 10, 5, '#ffffff'); P.c(5, 4, 4, '#f4f8ff'); P.px(3, 3, '#222'); P.px(7, 3, '#222'); P.r(5, 5, 3, 1, '#ff8a2a'); P.r(1, 0, 8, 1, '#2a2a3a'); P.r(3, -3, 4, 3, '#2a2a3a'); P.l(0, 8, -3, 5, '#6a4a2a'); P.l(10, 8, 13, 5, '#6a4a2a'); },
    '|': (x, y) => { P.at(x - 14, y - 66, 2); P.r(6, 26, 3, 7, '#4a3020'); for (let i = 0; i < 4; i++) { const w = 4 + i * 3; P.r(7 - w, 4 + i * 6, w * 2 + 1, 6, '#2e5a48'); P.r(7 - w, 4 + i * 6, w * 2 + 1, 2, '#ffffff'); } P.px(7, 2, '#ffffff'); P.px(7, 3, '#e8f0f8'); }
  },
  biblioteca: {
    o: (x, y) => { P.at(x - 14, y - 26, 2); P.r(0, 6, 14, 3, '#6a4428'); P.r(1, 9, 2, 4, '#4a2e1a'); P.r(11, 9, 2, 4, '#4a2e1a'); P.r(2, 3, 5, 3, '#8a2a2a'); P.r(2, 2, 5, 1, '#e8e0c8'); P.r(8, 4, 4, 2, '#2a5a8a'); P.r(8, 2, 3, 2, '#3a6a2a'); },
    '|': (x, y) => { glow(x, y - 52, 30, '255,200,120', 0.25 + Math.sin(Clock.t * 9 + x) * 0.04); P.at(x - 6, y - 60, 2); P.r(2, 10, 2, 20, '#c8a02a'); P.r(0, 28, 6, 2, '#8a6a1a'); P.r(1, 6, 4, 5, '#f4ecd8'); P.r(2, 3 + (Math.floor(Clock.t * 8) % 2), 2, 3, '#ffb347'); P.px(2, 2, '#fff6d0'); }
  },
  cozinha: {
    o: (x, y) => { P.at(x - 14, y - 30, 2); P.r(0, 2, 14, 13, '#e8e4dc'); P.r(0, 2, 14, 3, '#2a2a30'); for (const k of [2, 9]) { P.c(k + 1, 3, 1, '#5a5a62'); } P.r(2, 7, 10, 6, '#3a3a40'); P.r(3, 8, 8, 4, '#5a4a3a'); P.r(2, 6, 10, 1, '#8a8a92'); P.r(1, 15, 2, 1, '#2a2a30'); P.r(11, 15, 2, 1, '#2a2a30'); },
    '|': (x, y) => { P.at(x - 8, y - 58, 2); P.r(2, 8, 4, 2, '#e8e0d0'); P.r(1, 10, 6, 18, 'rgba(200,230,255,.55)'); P.r(1, 18, 6, 10, '#e8c23a'); P.r(2, 11, 1, 6, '#ffffff'); P.r(2, 6, 4, 2, '#c23a3a'); }
  },
  interior: {
    o: (x, y) => { P.at(x - 14, y - 26, 2); P.r(0, 2, 14, 9, '#7a2e3e'); P.r(0, 0, 14, 4, '#9e4258'); P.r(-1, 3, 2, 8, '#7a2e3e'); P.r(13, 3, 2, 8, '#7a2e3e'); P.r(1, 11, 2, 2, '#3a2010'); P.r(11, 11, 2, 2, '#3a2010'); },
    '|': (x, y) => { glow(x, y - 50, 34, '255,220,150', 0.22); P.at(x - 8, y - 58, 2); P.r(3, 10, 2, 18, '#6a4a2a'); P.r(1, 27, 6, 2, '#4a3020'); P.r(0, 3, 8, 7, '#e8c88a'); P.r(1, 9, 6, 1, '#c8a060'); }
  },
  segredo: {
    o: (x, y) => { P.at(x - 10, y - 26, 2); P.r(0, 4, 10, 9, '#c8806a'); P.r(1, 5, 8, 7, '#e8a08a'); P.c(5, 2, 3, '#f1c7a1'); P.px(4, 2, '#222'); P.px(6, 2, '#222'); P.r(2, -1, 6, 2, '#6a3a22'); },
    '|': (x, y) => { glow(x, y - 50, 34, '255,220,150', 0.25); P.at(x - 8, y - 58, 2); P.r(3, 10, 2, 18, '#8a6a4a'); P.r(1, 27, 6, 2, '#6a4a2a'); P.r(0, 3, 8, 7, '#f4d8a8'); }
  }
});

// ---------- portas: cada estilo desenha a porta fechada num tile de 32x32
const DOOR_ART = {
  curtain(x, y, n) { P.at(x, y, 2); P.r(0, 0, 16, 16, '#5b3a7a'); for (let i = 1; i < 16; i += 3) P.r(i, 0, 1, 16, '#4a2a66'); P.r(0, 0, 16, 2, '#3a2050'); for (let k = 0; k < 3; k++) { P.r(3 + k * 4, 7, 3, 2, '#1a0a20'); if (k < n) P.c(4 + k * 4, 8, 1, '#ffd24a'); } },
  studio(x, y) { P.at(x, y, 2); P.r(0, 0, 16, 16, '#4a5058'); P.r(1, 1, 14, 14, '#5a626c'); P.r(2, 2, 12, 4, '#3a3a40'); P.r(4, 3, 8, 2, Math.sin(Clock.t * 4) > 0 ? '#ff3a2a' : '#6a1a14'); P.r(12, 9, 2, 2, '#c8c8c8'); },
  tralha(x, y) { P.at(x, y, 2); P.r(0, 0, 16, 16, '#2a1e16'); P.r(0, 6, 9, 10, '#7a5a36'); P.r(0, 6, 9, 2, '#9a7646'); P.r(7, 1, 9, 9, '#6a4a2a'); P.r(7, 1, 9, 2, '#8a6a3a'); P.r(2, 10, 3, 2, '#e8e0c8'); P.l(9, 12, 15, 15, '#5a4a6a'); },
  gate(x, y) { P.at(x, y, 2); P.r(0, 0, 16, 16, 'rgba(0,0,0,0)'); for (let i = 1; i < 16; i += 3) P.r(i, 0, 2, 16, '#2a2a30'); P.r(0, 2, 16, 2, '#3a3a44'); P.r(0, 11, 16, 2, '#3a3a44'); for (let i = 1; i < 16; i += 3) P.px(i, 0, '#8a8a98'); },
  dominos(x, y) { P.at(x, y, 2); P.r(0, 0, 16, 16, '#4a4038'); P.r(1, 2, 14, 2, '#c8a060'); P.r(1, 9, 14, 2, '#c8a060'); P.r(2, 0, 2, 16, '#7a5232'); P.r(12, 0, 2, 16, '#7a5232'); P.r(5, 4, 6, 5, '#e8e0d0'); P.px(7, 6, '#c23a3a'); P.px(8, 6, '#c23a3a'); },
  mirror(x, y) { P.at(x, y, 2); P.r(0, 0, 16, 16, '#8a9ab0'); P.r(1, 1, 14, 14, '#b8c8dc'); P.l(3, 12, 10, 3, '#e8f0ff'); P.l(6, 14, 13, 6, '#e8f0ff'); P.r(0, 0, 16, 1, '#c8a02a'); P.r(0, 15, 16, 1, '#c8a02a'); },
  ice(x, y) { P.at(x, y, 2); P.r(0, 0, 16, 16, '#9ac4e4'); P.r(1, 1, 14, 14, '#c8e4f8'); P.l(2, 13, 9, 3, '#ffffff'); P.l(8, 14, 14, 6, '#ffffff'); P.r(0, 15, 16, 1, '#6a94b4'); },
  book(x, y) { P.at(x, y, 2); P.r(0, 0, 16, 16, '#5a3420'); for (let i = 0; i < 16; i += 2) P.r(i, 1, 2, 14, ['#8a2a2a', '#2a5a8a', '#3a6a2a', '#8a6a2a', '#5a2a6a'][(i / 2) % 5]); P.r(6, 6, 4, 4, '#c8a02a'); P.px(7, 7, '#2a1a0a'); },
  oven(x, y) { P.at(x, y, 2); P.r(0, 0, 16, 16, '#2a2a30'); P.r(1, 1, 14, 14, '#4a4a52'); P.r(3, 4, 10, 8, '#1a1a1e'); P.r(4, 5, 8, 2, '#3a3a44'); P.r(2, 2, 12, 1, '#8a8a98'); },
  clock(x, y) { P.at(x, y, 2); P.r(0, 0, 16, 16, '#4a2a14'); P.r(1, 1, 14, 14, '#6e4220'); P.c(8, 8, 5, '#d8b04a'); P.c(8, 8, 4, '#efe6cc'); P.l(8, 8, 8, 5, '#1a0a0a'); P.l(8, 8, 10, 8, '#1a0a0a'); },
  secret(x, y, n) { P.at(x, y, 2); P.r(0, 0, 16, 16, '#3a2a1a'); P.r(1, 1, 14, 14, '#5a4028'); for (let k = 0; k < 6; k++) { const on = k < n; P.r(2 + (k % 3) * 4, 4 + Math.floor(k / 3) * 6, 3, 4, on ? '#e8d9a8' : '#2a1e12'); } }
};
function drawDoor(theme, x0, y0, n, style, ch) {
  const st = style || (theme === 'costuraria' ? 'curtain' : 'studio');
  (DOOR_ART[st] || DOOR_ART.studio)(x0, y0, st === 'secret' ? ((Save.d && Save.d.pages) || []).length : n);
}

// ---------- objetos de puzzle
SPR.caixa = (cx, cy, s, t, o = {}) => {
  P.at(cx - 14, cy - 30, 2);
  const c1 = o.theme === 'gelo' ? '#7a9ab0' : '#7a5a36', c2 = o.theme === 'gelo' ? '#9abad0' : '#9a7646';
  P.r(0, 3, 14, 12, c1); P.r(0, 1, 14, 3, c2); P.r(6, 1, 2, 14, o.on ? '#ffd24a' : '#c9b48a'); P.r(0, 14, 14, 1, '#3a2a1a');
  if (o.on) { P.r(2, 6, 3, 2, '#ffd24a'); P.r(9, 6, 3, 2, '#ffd24a'); } else P.r(2, 6, 3, 2, '#e8e0c8');
}; SPRH.caixa = 0;
SPR.poste = (cx, cy, s, t, o = {}) => {
  if (o.lit) glow(cx, cy - 58, 44, '255,210,120', 0.3 + Math.sin(t * 6) * 0.03);
  P.at(cx - 8, cy - 64, 2); P.r(3, 4, 2, 28, '#2a2e3a'); P.r(1, 30, 6, 2, '#1a1e2a'); P.r(0, 0, 8, 3, '#2a2e3a');
  P.r(1, 3, 6, 3, o.lit ? '#ffe9a0' : '#3a3e4a'); if (o.lit) P.r(2, 3, 4, 1, '#fff'); else P.px(3, 4, '#5a5e6a');
}; SPRH.poste = 0;
SPR.alavanca = (cx, cy, s, t, o = {}) => {
  P.at(cx, cy, 2); P.r(-5, 4, 10, 4, o.col || '#4a4a52'); P.r(-4, 3, 8, 1, o.col ? 'rgba(255,255,255,.35)' : '#6a6a72');
  const a = o.on ? 0.6 : -0.6; P.l(0, 4, Math.round(Math.sin(a) * 9), 4 - Math.round(Math.cos(a) * 9), '#8a8a92'); P.c(Math.round(Math.sin(a) * 9), 4 - Math.round(Math.cos(a) * 9), 2, o.on ? '#3ad88a' : '#e84a3a');
}; SPRH.alavanca = 4;
SPR.antenaObj = (cx, cy, s, t, o = {}) => {
  P.at(cx, cy, 2); P.r(-1, -6, 2, 14, '#6a6a72'); P.r(-5, 7, 10, 2, '#3a3a40');
  const d = o.dir || 0, ang = d * Math.PI / 2 - Math.PI / 2, dx = Math.cos(ang), dy = Math.sin(ang);
  P.c(0, -8, 4, o.ok ? '#3ad88a' : '#b8bcc8'); P.c(0, -8, 3, '#d8dce4'); P.l(0, -8, Math.round(dx * 9), -8 + Math.round(dy * 6), o.ok ? '#3ad88a' : '#e84a3a'); P.c(Math.round(dx * 9), -8 + Math.round(dy * 6), 1, o.ok ? '#3ad88a' : '#ffb347');
  if (o.ok && Math.sin(t * 8) > 0) { P.px(Math.round(dx * 12), -8 + Math.round(dy * 8), '#7affb0'); }
}; SPRH.antenaObj = 8;
SPR.pedestal = (cx, cy, s, t, o = {}) => {
  P.at(cx, cy, 2); P.r(-6, 0, 12, 9, '#5a4028'); P.r(-7, -2, 14, 3, '#7a5a3a'); P.r(-5, 9, 10, 2, '#3a2a1a');
  P.r(-5, -13, 10, 11, o.ok ? '#2a4a2a' : '#e8e0c8'); P.r(-5, -13, 10, 1, '#c8a02a');
  text(o.letter || '?', cx, cy - 25, { size: 22, ps: false, c: o.ok ? '#7affb0' : '#2a1a0a', align: 'center' });
}; SPRH.pedestal = 6;
SPR.tigela = (cx, cy, s, t, o = {}) => {
  P.at(cx, cy, 2); P.e(0, 2, 11, 6, '#c8c0b0'); P.e(0, 0, 10, 4, '#e8e0d0'); P.e(0, 0, 8, 2, o.fill ? '#e8c23a' : '#8a8478');
  if (o.n) for (let i = 0; i < o.n; i++) P.px(-6 + i * 3, -1, ['#e8c23a', '#ffffff', '#ffe08a', '#f4f0e6'][i % 4]);
  P.r(-11, 5, 22, 2, '#a8a090');
}; SPRH.tigela = 4;
SPR.relogioGrande = (cx, cy, s, t, o = {}) => {
  P.at(cx, cy, 2); P.r(-14, -14, 28, 28, '#4a2a14'); P.c(0, 0, 12, '#d8b04a'); P.c(0, 0, 11, '#efe6cc');
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; P.px(Math.round(Math.sin(a) * 9), -Math.round(Math.cos(a) * 9), '#3a2a1a'); }
  const h = (o.h || 11) % 12, ha = h / 12 * Math.PI * 2 + (o.h === 11 ? 59 / 60 * Math.PI / 6 : 0), ma = o.h === 11 ? Math.PI * 2 * 59 / 60 : 0;
  P.l(0, 0, Math.round(Math.sin(ha) * 6), -Math.round(Math.cos(ha) * 6), '#1a0a0a'); P.l(0, 0, Math.round(Math.sin(ma) * 9), -Math.round(Math.cos(ma) * 9), '#3a1a0a'); P.c(0, 0, 1, '#c8a02a');
}; SPRH.relogioGrande = 14;
SPR.portaCasa = (cx, cy, s, t, e = {}) => {
  P.at(cx - 16, cy - 16 - 12, 2); P.r(1, 0, 14, 16, '#3a2414'); P.r(2, 1, 12, 15, e.col || '#6a3a22'); P.r(3, 2, 10, 6, 'rgba(0,0,0,.25)'); P.r(3, 9, 10, 6, 'rgba(0,0,0,.25)'); P.c(11, 9, 1, '#e8c23a');
  if (e.sign) { P.r(0, -6, 16, 5, '#e8e0c8'); P.r(0, -6, 16, 1, '#8a6a3a'); text(e.sign, cx, cy - 16 - 12 - 11, { size: 16, c: '#2a1a0a', align: 'center' }); }
}; SPRH.portaCasa = 0;
SPR.placa = (cx, cy, s, t) => { P.at(cx, cy, 2); P.r(-1, -2, 2, 12, '#5a3a22'); P.r(-8, -10, 16, 9, '#8a6a3a'); P.r(-7, -9, 14, 7, '#c8a060'); P.r(-5, -7, 10, 1, '#6a4a2a'); P.r(-5, -5, 7, 1, '#6a4a2a'); }; SPRH.placa = 8;
SPR.forno = (cx, cy, s, t, o = {}) => {
  if (o.on) glow(cx, cy - 6, 50, '255,140,40', 0.3);
  P.at(cx, cy, 2); P.r(-16, -18, 32, 30, '#2a2a30'); P.r(-15, -17, 30, 28, '#4a4a52'); P.r(-12, -6, 24, 14, '#1a1a1e'); if (o.on) P.r(-11, -5, 22, 12, '#c23a0a'), P.r(-9, 1, 18, 5, '#ffb347');
  P.r(-12, -14, 24, 4, '#6a6a72'); for (let i = 0; i < 4; i++) P.c(-9 + i * 6, -12, 1, '#2a2a30'); P.r(-10, -8, 20, 1, '#8a8a98');
}; SPRH.forno = 12;
SPR.carrossel = (cx, cy, s, t, o = {}) => {
  const sp = o.on ? t * 2 : 0; P.at(cx, cy, 2);
  P.e(0, 10, 26, 6, '#8a2a2a'); P.e(0, 9, 25, 5, '#c23a3a'); P.r(-1, -26, 2, 36, '#c8a02a');
  P.e(0, -26, 26, 6, '#e8e0d0'); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; P.l(0, -32, Math.round(Math.cos(a) * 26), -26 + Math.round(Math.sin(a) * 6), i % 2 ? '#c23a3a' : '#e8e0d0'); } P.c(0, -33, 2, '#e8c23a');
  const C = ['#e84a4a', '#e8c23a', '#3a8ad8', '#3ad88a'];
  for (let i = 0; i < 4; i++) { const a = sp + i / 4 * Math.PI * 2, hx = Math.round(Math.cos(a) * 19), hy = Math.round(Math.sin(a) * 4), bob = o.on ? Math.round(Math.sin(t * 4 + i) * 2) : 0; P.r(hx, -22, 1, 22, '#c8a02a'); P.r(hx - 4, -6 + hy + bob, 9, 5, C[i]); P.r(hx + 3, -9 + hy + bob, 3, 4, C[i]); P.r(hx - 3, -1 + hy + bob, 1, 3, '#3a2a1a'); P.r(hx + 3, -1 + hy + bob, 1, 3, '#3a2a1a'); P.px(hx + 5, -8 + hy + bob, '#1a1a1a'); }
}; SPRH.carrossel = 18;
SPR.cavalinho = (cx, cy, s, t, o = {}) => {
  const c = o.col || '#e84a4a', b = o.on ? Math.round(Math.sin(t * 5) * 1.5) : 0; P.at(cx, cy + b, 2);
  P.r(-1, -16, 2, 22, '#c8a02a'); P.r(-7, -4, 13, 7, c); P.r(4, -9, 4, 7, c); P.r(6, -10, 4, 3, c); P.r(-8, -5, 2, 3, '#3a2a1a'); P.r(3, -11, 2, 3, '#3a2a1a');
  P.r(-6, 3, 2, 5, c); P.r(3, 3, 2, 5, c); P.px(8, -9, '#1a1a1a'); P.r(-3, -6, 5, 2, '#e8c23a');
}; SPRH.cavalinho = 8;
SPR.roda = (cx, cy, s, t, o = {}) => {
  const a0 = o.on ? t * 0.6 : 0; P.at(cx, cy, 2);
  P.l(-14, 26, 0, -6, '#6a6a72'); P.l(14, 26, 0, -6, '#6a6a72'); P.ring(0, -6, 22, '#b8bcc8'); P.ring(0, -6, 21, '#8a8e96');
  const C = ['#e84a4a', '#e8c23a', '#3a8ad8', '#3ad88a', '#c84ae8', '#e88a3a'];
  for (let i = 0; i < 6; i++) { const a = a0 + i / 6 * Math.PI * 2, x = Math.round(Math.cos(a) * 21), y = -6 + Math.round(Math.sin(a) * 21); P.l(0, -6, x, y, '#8a8e96'); P.r(x - 3, y, 6, 5, C[i]); P.r(x - 3, y, 6, 1, '#fff'); }
  P.c(0, -6, 3, '#c8a02a');
  if (o.pipa) { const k = o.pipaX || 0; SPR.pipa(cx + k, cy - 70, 1.5, t, { stuck: true }); }
}; SPRH.roda = 26;

// ---------- O ELENCO
SPR.zelampiao = (cx, cy, s, t) => {
  const fl = Math.floor(t * 8) % 2; glow(cx, cy - 2 * s, 18 * s / 2, '255,190,90', 0.25);
  P.at(cx, cy, s); P.r(-2, -14, 4, 2, '#3a3a40'); P.r(-1, -16, 2, 2, '#3a3a40'); P.r(-5, -12, 10, 2, '#6a6a72');
  P.r(-6, -10, 12, 13, 'rgba(255,230,160,.6)'); P.r(-6, -10, 1, 13, '#6a6a72'); P.r(5, -10, 1, 13, '#6a6a72');
  P.r(-1, -6 - fl, 2, 4, '#ffb347'); P.px(0, -7 - fl, '#fff6d0'); P.r(-2, -2, 4, 2, '#c23a0a');
  P.r(-7, 3, 14, 4, '#6a6a72'); P.r(-6, 7, 12, 2, '#4a4a52');
  P.r(-4, -5, 2, 2, '#1a1a1a'); P.r(3, -5, 2, 2, '#1a1a1a'); P.l(-3, 0, -1, 1, '#4a2a0a'); P.l(1, 1, 3, 0, '#4a2a0a');
  P.r(-9, -2, 3, 1, '#c8c8c8'); P.r(-11, -3, 2, 3, '#e8e0d0'); // bigode
}; SPRH.zelampiao = 9;
SPR.selo = (cx, cy, s, t) => {
  const b = Math.round(Math.sin(t * 4) * 0.6); P.at(cx, cy + b * s, s);
  for (let i = -6; i <= 6; i += 2) { P.px(i, -11, '#e8e0d0'); P.px(i, 9, '#e8e0d0'); } for (let j = -10; j <= 8; j += 2) { P.px(-7, j, '#e8e0d0'); P.px(7, j, '#e8e0d0'); }
  P.r(-6, -10, 13, 19, '#e8e0d0'); P.r(-5, -9, 11, 17, '#3a8ad8'); P.c(0, -4, 3, '#e8c23a'); P.r(-4, 3, 9, 3, '#c23a3a');
  P.r(-3, -2, 2, 2, '#1a1a1a'); P.r(2, -2, 2, 2, '#1a1a1a'); P.r(-6, -13, 13, 3, '#2a4a8a'); P.r(-3, -15, 7, 2, '#2a4a8a');
  P.r(5, 2, 6, 6, '#a07c4e'); P.r(5, 2, 6, 1, '#7a5a30');
}; SPRH.selo = 11;
SPR.pipa = (cx, cy, s, t, o = {}) => {
  const w = o.stuck ? Math.round(Math.sin(t * 6) * 1) : Math.round(Math.sin(t * 3) * 2); P.at(cx, cy + w, s);
  for (let i = 0; i <= 9; i++) { const ww = i < 5 ? i : 9 - i; P.r(-ww, -9 + i * 2, ww * 2 + 1, 2, i < 5 ? '#e84a4a' : '#e8c23a'); }
  P.l(0, -9, 0, 9, '#7a5a30'); P.l(-5, 0, 5, 0, '#7a5a30');
  P.px(-2, -3, '#1a1a1a'); P.px(2, -3, '#1a1a1a'); if (o.stuck) P.r(-1, 0, 3, 1, '#5a1a1a'); else { P.px(-1, 1, '#5a1a1a'); P.px(0, 2, '#5a1a1a'); P.px(1, 1, '#5a1a1a'); }
  for (let i = 0; i < 5; i++) { const x = Math.round(Math.sin(t * 4 + i) * 2); P.px(x, 10 + i * 2, '#e8e0d0'); if (i % 2) P.r(x - 1, 10 + i * 2, 3, 1, i % 4 === 1 ? '#3a8ad8' : '#3ad88a'); }
}; SPRH.pipa = 10;
SPR.domino = (cx, cy, s, t, o = {}) => {
  const b = Math.round(Math.sin(t * 3 + (o.n || 0)) * 0.6); P.at(cx, cy + b * s, s);
  P.r(-6, -14, 12, 26, '#1a1a1a'); P.r(-5, -13, 10, 24, '#f4f0e6'); P.r(-5, -1, 10, 1, '#1a1a1a');
  const pips = { 1: [[0, 0]], 2: [[-2, -2], [2, 2]], 3: [[-2, -2], [0, 0], [2, 2]], 4: [[-2, -2], [2, -2], [-2, 2], [2, 2]], 5: [[-2, -2], [2, -2], [0, 0], [-2, 2], [2, 2]], 6: [[-2, -3], [2, -3], [-2, 0], [2, 0], [-2, 3], [2, 3]] };
  for (const [x, y] of (pips[o.n] || [])) P.px(x, 6 + y, '#1a1a1a');
  P.r(-3, -8, 2, 2, '#1a1a1a'); P.r(2, -8, 2, 2, '#1a1a1a'); P.r(-2, -4, 4, 1, o.happy ? '#c23a3a' : '#5a5a5a');
  if (o.sel) { P.r(-7, -18, 14, 1, '#ffb347'); P.px(0, -19, '#ffb347'); }
}; SPRH.domino = 12;
SPR.bussola = (cx, cy, s, t) => {
  P.at(cx, cy, s); P.c(0, 0, 10, '#8a6a2a'); P.c(0, 0, 9, '#c8a02a'); P.c(0, 0, 7, '#f4ecd8'); P.r(-1, -13, 3, 3, '#8a6a2a');
  const a = Math.sin(t * 3.3) * 2.5 + Math.sin(t * 1.7) * 1.3; P.l(0, 0, Math.round(Math.sin(a) * 6), -Math.round(Math.cos(a) * 6), '#c23a3a'); P.l(0, 0, -Math.round(Math.sin(a) * 5), Math.round(Math.cos(a) * 5), '#3a3a44');
  P.r(-4, -3, 2, 1, '#1a1a1a'); P.r(3, -3, 2, 1, '#1a1a1a'); P.r(-6, 9, 3, 3, '#8a6a2a'); P.r(4, 9, 3, 3, '#8a6a2a');
  P.r(-5, -16, 10, 2, '#2a2a30'); P.r(-3, -21, 6, 5, '#2a2a30'); P.r(-3, -17, 6, 1, '#c23a3a');
}; SPRH.bussola = 12;
SPR.cofrinho = (cx, cy, s, t) => {
  const b = Math.round(Math.sin(t * 2) * 0.5); P.at(cx, cy + b * s, s);
  P.e(0, 0, 11, 8, '#e88aa8'); P.e(-2, -2, 6, 4, '#f4a8c0'); P.r(-3, -9, 6, 1, '#6a2a3a'); P.r(9, -2, 4, 5, '#e88aa8'); P.px(11, -1, '#6a2a3a'); P.px(11, 1, '#6a2a3a');
  P.r(-8, -9, 3, 3, '#e88aa8'); P.r(4, -9, 3, 3, '#e88aa8'); P.r(-7, 7, 3, 3, '#c86a88'); P.r(4, 7, 3, 3, '#c86a88');
  P.r(-2, -4, 2, 2, '#1a1a1a'); P.r(4, -4, 2, 2, '#1a1a1a'); P.l(12, 2, 15, -1, '#e88aa8'); P.px(-6, 0, '#ffd24a');
}; SPRH.cofrinho = 10;
SPR.filtro = (cx, cy, s, t) => {
  P.at(cx, cy, s); P.e(0, -10, 8, 3, '#b8603a'); P.r(-8, -10, 16, 10, '#c8704a'); P.r(-9, 0, 18, 2, '#a8502a'); P.r(-8, 2, 16, 12, '#c8704a'); P.e(0, 14, 8, 2, '#a8502a');
  P.r(6, 6, 4, 2, '#d8d8d8'); P.r(9, 7, 1, 3, '#d8d8d8'); P.r(-4, -6, 2, 1, '#2a1a0a'); P.r(2, -6, 2, 1, '#2a1a0a'); P.r(-3, -3, 6, 1, '#7a3a1a');
  P.r(-5, -2, 10, 3, '#e8e8e8'); P.r(-4, 1, 8, 1, '#d8d8d8'); // barba
}; SPRH.filtro = 14;
SPR.chaleira = (cx, cy, s, t) => {
  const st = Math.floor(t * 3) % 3; P.at(cx, cy, s);
  P.e(0, 2, 10, 8, '#3a8ad8'); P.e(-2, 0, 6, 4, '#5aa8f0'); P.r(-6, -7, 12, 3, '#2a6aaa'); P.r(-2, -10, 4, 3, '#1a1a1a');
  P.l(9, 2, 15, -4, '#3a8ad8'); P.l(-9, -2, -13, 4, '#2a6aaa'); P.l(-13, 4, -9, 6, '#2a6aaa');
  for (let i = 0; i < 3; i++) if (i <= st) P.c(16 + i * 2, -6 - i * 3, 1, 'rgba(255,255,255,.6)');
  P.r(-4, 0, 2, 2, '#1a1a1a'); P.r(3, 0, 2, 2, '#1a1a1a'); P.r(-1, 4, 3, 1, '#1a3a6a'); P.px(-6, 3, '#f4a8c0'); P.px(6, 3, '#f4a8c0');
}; SPRH.chaleira = 10;
SPR.ioio = (cx, cy, s, t) => {
  const y = Math.round(Math.abs(Math.sin(t * 3)) * 8); P.at(cx, cy, s); P.l(0, -14, 0, -14 + y, '#e8e0d0'); P.c(0, -14 + y, 5, '#c23a3a'); P.c(0, -14 + y, 3, '#e84a4a'); P.c(0, -14 + y, 1, '#e8c23a');
  P.r(-5, -2, 10, 10, '#e8c23a'); P.r(-3, 0, 2, 2, '#1a1a1a'); P.r(2, 0, 2, 2, '#1a1a1a'); P.r(-2, 4, 4, 1, '#8a2a2a'); P.r(-4, 8, 2, 4, '#3a3a44'); P.r(2, 8, 2, 4, '#3a3a44');
}; SPRH.ioio = 12;
SPR.bola = (cx, cy, s, t) => { P.at(cx, cy, s); P.e(0, 4, 10, 6, '#e8e0d0'); P.e(0, 4, 9, 5, '#f4f0e6'); for (const [x, y] of [[-4, 2], [3, 5], [-1, 7]]) P.r(x, y, 3, 2, '#2a2a2a'); P.r(-4, 1, 2, 1, '#1a1a1a'); P.r(3, 1, 2, 1, '#1a1a1a'); P.l(-2, 5, 2, 5, '#5a5a5a'); }; SPRH.bola = 6;
SPR.oculos = (cx, cy, s, t) => { const b = Math.round(Math.sin(t * 2.5)); P.at(cx, cy + b, s); P.ring(-5, 0, 4, '#2a2a30'); P.ring(5, 0, 4, '#2a2a30'); P.c(-5, 0, 3, 'rgba(180,220,255,.5)'); P.c(5, 0, 3, 'rgba(180,220,255,.5)'); P.l(-1, -1, 1, -1, '#2a2a30'); P.l(-9, 0, -12, 5, '#2a2a30'); P.l(9, 0, 12, 5, '#2a2a30'); P.px(-5, 0, '#1a1a1a'); P.px(5, 0, '#1a1a1a'); }; SPRH.oculos = 5;
SPR.vela = (cx, cy, s, t) => { const f = Math.floor(t * 9) % 2; glow(cx, cy - 18 * s / 2, 14, '255,200,120', 0.25); P.at(cx, cy, s); P.r(-3, -6, 6, 16, '#e8a8c8'); for (let i = 0; i < 16; i += 4) P.r(-3, -6 + i, 6, 2, '#f4f0ff'); P.r(0, -9, 1, 3, '#2a2a2a'); P.r(-1, -13 - f, 3, 4, '#ffb347'); P.px(0, -12 - f, '#fff6d0'); P.r(-2, 0, 1, 1, '#1a1a1a'); P.r(1, 0, 1, 1, '#1a1a1a'); text('7', cx, cy + 12, { size: 14, c: '#e8c23a', align: 'center' }); }; SPRH.vela = 10;
SPR.dente = (cx, cy, s, t) => { const b = Math.round(Math.sin(t * 3) * 0.6); P.at(cx, cy + b * s, s); P.e(0, -4, 7, 6, '#f8f4ec'); P.r(-7, -4, 14, 6, '#f8f4ec'); P.r(-7, 2, 5, 7, '#f8f4ec'); P.r(2, 2, 5, 7, '#f8f4ec'); P.r(-3, -4, 2, 2, '#1a1a1a'); P.r(2, -4, 2, 2, '#1a1a1a'); P.r(-1, 0, 3, 1, '#c23a3a'); P.px(-5, -1, '#f4a8c0'); P.px(5, -1, '#f4a8c0'); }; SPRH.dente = 9;
SPR.pinguim = (cx, cy, s, t) => { const b = Math.round(Math.sin(t * 2) * 0.6); P.at(cx, cy + b * s, s); P.e(0, 2, 8, 10, '#1a1a2a'); P.e(0, 4, 6, 8, '#f4f4f8'); P.c(0, -8, 6, '#1a1a2a'); P.r(-3, -9, 2, 2, '#ffffff'); P.r(2, -9, 2, 2, '#ffffff'); P.px(-2, -8, '#1a1a1a'); P.px(3, -8, '#1a1a1a'); P.r(-1, -6, 3, 2, '#ffb347'); P.r(-5, 12, 4, 2, '#ffb347'); P.r(2, 12, 4, 2, '#ffb347'); P.r(-9, 0, 2, 8, '#1a1a2a'); P.r(8, 0, 2, 8, '#1a1a2a'); }; SPRH.pinguim = 13;
SPR.boneco = (cx, cy, s, t) => { P.at(cx, cy, s); P.c(0, 6, 8, '#ffffff'); P.c(0, -6, 6, '#f4f8ff'); P.r(-2, -8, 2, 2, '#1a1a1a'); P.r(2, -8, 2, 2, '#1a1a1a'); P.r(-1, -5, 4, 1, '#ff8a2a'); P.r(-6, -13, 12, 2, '#3a8a3a'); P.r(-4, -17, 8, 4, '#e8c23a'); for (const y of [3, 7]) P.px(0, y, '#3a3a3a'); P.l(-7, 2, -13, -3, '#6a4a2a'); P.l(7, 2, 13, -3, '#6a4a2a'); P.r(-6, -3, 12, 2, '#3a8a3a'); }; SPRH.boneco = 14;
SPR.nina = (cx, cy, s, t) => {
  const b = Math.round(Math.sin(t * 2) * 0.5); P.at(cx, cy + b * s, s);
  P.r(-3, 8, 2, 4, '#f1c7a1'); P.r(1, 8, 2, 4, '#f1c7a1'); P.r(-4, 12, 3, 1, '#7a2a2a'); P.r(1, 12, 3, 1, '#7a2a2a');
  P.r(-6, -2, 12, 10, '#e8c86a'); P.r(-7, 4, 14, 5, '#e8c86a'); for (let i = -6; i < 7; i += 3) P.px(i, 6, '#ffffff');
  P.c(0, -7, 5, '#f1c7a1'); P.r(-5, -12, 10, 3, '#5a3a22'); P.r(-6, -10, 2, 9, '#5a3a22'); P.r(5, -10, 2, 9, '#5a3a22'); P.r(-7, -2, 2, 4, '#5a3a22'); P.r(6, -2, 2, 4, '#5a3a22'); P.px(-7, 2, '#c23a3a'); P.px(7, 2, '#c23a3a');
  P.px(-2, -7, '#1a1a1a'); P.px(2, -7, '#1a1a1a'); P.r(-1, -4, 3, 1, '#c86a5a'); P.px(-4, -5, '#f4a8a0'); P.px(4, -5, '#f4a8a0');
}; SPRH.nina = 12;

// ---------- inimigos novos
SPR.pipoca = (cx, cy, s, t) => { const b = Math.round(Math.abs(Math.sin(t * 5)) * -2); P.at(cx, cy + b * s, s); P.r(-6, -2, 12, 12, '#e8e0d0'); for (let i = -6; i < 6; i += 3) P.r(i, -2, 2, 12, '#c23a3a'); P.r(-7, -3, 14, 2, '#c23a3a'); for (const [x, y] of [[-4, -6], [0, -8], [4, -6], [-2, -4], [3, -3]]) P.c(x, y, 2, '#fff6d0'); P.r(-3, 2, 2, 2, '#1a1a1a'); P.r(2, 2, 2, 2, '#1a1a1a'); P.r(-1, 5, 3, 1, '#5a1a1a'); }; SPRH.pipoca = 10;
SPR.bilhete = (cx, cy, s, t) => { const a = Math.sin(t * 3) * 2; P.at(cx, cy + Math.round(a), s); P.r(-11, -6, 22, 12, '#e8c23a'); P.r(-11, -6, 22, 1, '#c8a01a'); for (let y = -5; y < 6; y += 2) { P.px(-11, y, '#1a1a1a'); P.px(10, y, '#1a1a1a'); } P.r(4, -6, 1, 12, '#a8801a'); P.r(-8, -3, 9, 1, '#8a6a1a'); P.r(-8, 1, 6, 1, '#8a6a1a'); P.r(-6, -1, 2, 2, '#1a1a1a'); P.r(-1, -1, 2, 2, '#1a1a1a'); text('Nº', cx + 15, cy - 12, { size: 14, c: '#5a3a0a' }); }; SPRH.bilhete = 7;
SPR.picole = (cx, cy, s, t) => { const b = Math.round(Math.sin(t * 3)); P.at(cx, cy + b * s, s); P.r(-1, 8, 3, 7, '#c8a060'); P.e(0, -4, 6, 4, '#e84a8a'); P.r(-6, -4, 12, 12, '#e84a8a'); P.r(-6, -2, 12, 3, '#f4f0e6'); P.r(-4, -6, 3, 6, '#f8a8c8'); P.r(-3, 2, 2, 2, '#1a1a1a'); P.r(2, 2, 2, 2, '#1a1a1a'); const d = (t * 1.5) % 1; P.r(4, 8 + Math.round(d * 6), 1, 2, '#e84a8a'); }; SPRH.picole = 10;
SPR.floco = (cx, cy, s, t) => { const a = t * 0.8; P.at(cx, cy, s); for (let i = 0; i < 6; i++) { const b = a + i / 6 * Math.PI * 2, x = Math.cos(b), y = Math.sin(b); P.l(0, 0, Math.round(x * 10), Math.round(y * 10), '#cfe8ff'); P.l(Math.round(x * 6), Math.round(y * 6), Math.round(x * 6 + Math.cos(b + 0.8) * 3), Math.round(y * 6 + Math.sin(b + 0.8) * 3), '#cfe8ff'); } P.c(0, 0, 3, '#ffffff'); P.px(-1, 0, '#2a4a6a'); P.px(1, 0, '#2a4a6a'); }; SPRH.floco = 10;
SPR.marcador = (cx, cy, s, t) => { const w = Math.round(Math.sin(t * 3) * 2); P.at(cx, cy, s); P.r(-4, -14, 8, 24, '#8a2a3a'); P.r(-3, -13, 6, 22, '#a83a4a'); P.r(-4, 10, 4, 3, '#8a2a3a'); P.r(0, 10, 4, 3, '#8a2a3a'); P.l(0, -14, w, -20, '#c8a02a'); P.c(w, -21, 1, '#e8c23a'); P.r(-2, -6, 1, 2, '#1a1a1a'); P.r(1, -6, 1, 2, '#1a1a1a'); P.r(-1, -2, 2, 1, '#3a0a1a'); P.r(-3, 2, 6, 1, '#c8a02a'); }; SPRH.marcador = 13;
SPR.livro = (cx, cy, s, t) => { const f = Math.sin(t * 6) * 3; P.at(cx, cy, s); P.r(-12, -6, 12, 14, '#2a5a8a'); P.r(0, -6, 12, 14, '#2a5a8a'); P.r(-11, -5 - Math.round(f / 2), 10, 12, '#f4ecd8'); P.r(1, -5 + Math.round(f / 2), 10, 12, '#f4ecd8'); for (let i = 0; i < 4; i++) { P.r(-9, -2 + i * 3, 7, 1, '#b8a888'); P.r(3, -2 + i * 3, 7, 1, '#b8a888'); } P.r(-1, -7, 2, 16, '#1a3a5a'); P.r(-7, -1, 2, 2, '#1a1a1a'); P.r(5, -1, 2, 2, '#1a1a1a'); }; SPRH.livro = 8;
SPR.panela = (cx, cy, s, t) => { P.at(cx, cy, s); for (let i = 0; i < 3; i++) { const y = -14 - i * 4 - Math.round((t * 8) % 4); P.c(Math.round(Math.sin(t * 3 + i) * 3), y, 2, 'rgba(255,255,255,.5)'); } P.r(-2, -12, 4, 3, '#2a2a30'); P.r(-10, -9, 20, 3, '#6a6e76'); P.r(-9, -6, 18, 14, '#8a8e96'); P.r(-8, -5, 16, 12, '#a8acb4'); P.r(-13, -4, 4, 2, '#2a2a30'); P.r(9, -4, 4, 2, '#2a2a30'); P.r(-4, -1, 2, 2, '#1a1a1a'); P.r(3, -1, 2, 2, '#1a1a1a'); P.r(-2, 3, 5, 1, '#3a3a40'); }; SPRH.panela = 9;
SPR.colher = (cx, cy, s, t) => { const a = Math.sin(t * 3) * 0.2; P.at(cx, cy, s); P.e(0, -10, 5, 7, '#a87a4a'); P.e(0, -10, 4, 6, '#c8925a'); P.r(-1, -3, 3, 18, '#a87a4a'); P.r(-2, -12, 1, 2, '#1a1a1a'); P.r(2, -12, 1, 2, '#1a1a1a'); P.r(-1, -8, 3, 1, '#6a4a2a'); }; SPRH.colher = 12;
// ---------- chefes novos
SPR.mola = (cx, cy, s, t, o = {}) => {
  const k = o.calm ? 0 : Math.sin(t * 5), ext = Math.round(6 + k * 4); P.at(cx, cy, s);
  P.r(-16, 6, 32, 20, '#3a6ad8'); P.r(-16, 6, 32, 3, '#5a8af0'); for (let i = -14; i < 16; i += 8) P.r(i, 11, 5, 5, '#e8c23a'); P.r(-17, 24, 34, 3, '#2a4aa8');
  P.r(16, 12, 6, 2, '#c8c8c8'); P.r(20, 8, 2, 10, '#c8c8c8');
  for (let i = 0; i < ext; i++) P.r(-5 + (i % 2) * 2, 6 - i * 2, 8, 1, '#b8bcc8');
  const hy = 6 - ext * 2 - 12; P.c(0, hy, 11, '#f4f0e6'); P.c(0, hy, 10, '#ffffff');
  P.r(-11, hy - 14, 22, 4, '#c23a3a'); P.r(-6, hy - 20, 12, 6, '#c23a3a'); P.c(0, hy - 21, 2, '#e8c23a');
  P.c(0, hy + 1, 2, '#e84a4a'); P.r(-6, hy - 4, 3, 3, '#1a1a1a'); P.r(4, hy - 4, 3, 3, '#1a1a1a'); P.c(-7, hy + 3, 2, '#f8a8a8'); P.c(7, hy + 3, 2, '#f8a8a8');
  if (o.calm) P.r(-4, hy + 5, 9, 1, '#8a1a1a'); else { P.r(-5, hy + 5, 11, 2, '#8a1a1a'); P.r(-3, hy + 5, 2, 1, '#fff'); P.r(2, hy + 5, 2, 1, '#fff'); }
  P.r(-14, hy + 9, 28, 3, '#e84a4a'); for (let i = -13; i < 14; i += 4) P.r(i, hy + 12, 3, 2, '#e8c23a');
}; SPRH.mola = 28;
SPR.traca = (cx, cy, s, t, o = {}) => {
  const f = Math.sin(t * (o.calm ? 3 : 8)); P.at(cx, cy + Math.round(Math.sin(t * 2) * 1.5) * s, s);
  const wy = Math.round(f * 3);
  P.e(-15, -4 + wy, 13, 9, '#7a6a8a'); P.e(15, -4 + wy, 13, 9, '#7a6a8a'); P.e(-15, -4 + wy, 11, 7, '#9a8aaa'); P.e(15, -4 + wy, 11, 7, '#9a8aaa');
  P.c(-16, -5 + wy, 4, '#4a3a5a'); P.c(16, -5 + wy, 4, '#4a3a5a'); P.c(-16, -5 + wy, 2, '#e8c86a'); P.c(16, -5 + wy, 2, '#e8c86a');
  P.e(-10, 9 - wy, 8, 5, '#6a5a7a'); P.e(10, 9 - wy, 8, 5, '#6a5a7a');
  P.e(0, 4, 5, 13, '#d8c8a8'); for (let i = -6; i < 14; i += 3) P.r(-4, 4 + i, 9, 1, '#b8a888');
  P.c(0, -11, 6, '#e8dcc0'); P.l(-2, -16, -7, -25, '#8a7a5a'); P.l(2, -16, 7, -25, '#8a7a5a'); P.r(-8, -26, 3, 2, '#8a7a5a'); P.r(5, -26, 3, 2, '#8a7a5a');
  P.ring(-3, -11, 2, '#c8a02a'); P.ring(3, -11, 2, '#c8a02a'); P.px(-3, -11, '#1a1a1a'); P.px(3, -11, '#1a1a1a'); P.l(-1, -11, 1, -11, '#c8a02a');
  P.r(-2, -7, 4, 1, o.calm ? '#8a5a4a' : '#5a3a2a'); P.l(5, -11, 8, -5, '#c8a02a');
  P.r(6, 10, 8, 10, '#5a2a2a'); P.r(7, 11, 6, 8, '#f4ecd8'); P.r(9, 13, 3, 1, '#8a7a5a');
}; SPRH.traca = 22;
