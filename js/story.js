'use strict';
// ================= HISTÓRIA 1.0: o Álbum, os retratos da vó, flashbacks, capítulos e o Saco =================
Object.assign(SPK, {
  album: { name: 'Álbum', voice: { f: 240, w: 'tri', v: 0.12 }, portrait: 'album', ps: 4 },
  saco: { name: 'O Saco', voice: { f: 90, w: 'saw', v: 0.07 }, portrait: 'saco', ps: 3.5 },
  apito: { name: 'Seu Apito', voice: { f: 1300, w: 'p12', v: 0.05 }, portrait: 'apito', ps: 4 },
  chapeu: { name: 'Chapéu-Coco', voice: { f: 210, w: 'tri', v: 0.12 }, portrait: 'chapeu', ps: 4 },
  livro: { name: 'Livro de História', voice: { f: 380, w: 'p25', v: 0.07 }, portrait: 'livroHist', ps: 3.5 },
  geladeira: { name: 'Geladeira', voice: { f: 160, w: 'sine', v: 0.14 }, portrait: 'geladeira', ps: 2.5 },
  galinha: { name: 'Galinha de Louça', voice: { f: 900, w: 'p12', v: 0.05 }, portrait: 'galinha', ps: 4 },
  vovo: { name: 'Nina', voice: { f: 520, w: 'tri', v: 0.1 }, portrait: 'vovo', ps: 4 },
  sena: { name: 'Sena', voice: { f: 380, w: 'p50', v: 0.06 }, portrait: 'domino', ps: 3 },
  quadra: { name: 'Quadra', voice: { f: 500, w: 'p50', v: 0.06 }, portrait: 'domino', ps: 3 }
});
Object.assign(KEYITEMS, {
  album: { name: 'Álbum da Vó', desc: 'Um álbum de couro com nove molduras. Ele fala. Ele chora um pouquinho.' },
  passe: { name: 'Passe da Ponte', desc: 'Assinado pela Prefeita Bússola: "Deixe passar. É de casa."' },
  vela: { name: 'Toco de Vela', desc: 'Acende com a sua brasa. Ilumina lugar escuro.' },
  chave_porao: { name: 'Chave do Registro', desc: 'Uma chave de borboleta, de abrir registro de água.' },
  cenoura: { name: 'Cenoura', desc: 'O nariz de um boneco de neve. Meio mordida. Quem mordeu?' },
  engrenagem: { name: 'Engrenagem Pequena', desc: 'Uma engrenagem de latão. Falta numa máquina, em algum lugar.' }
});

// ---------- pessoinhas pros retratos (escala livre)
function person(x, y, s, o = {}) {
  P.at(x - 5 * s, y - 24 * s, s);
  const skin = o.skin || '#f1c7a1', hair = o.hair || '#3a2418', top = o.top || '#7a4a6a', bot = o.bot || '#3a3a4a';
  if (o.long) P.r(2, 1, 6, 8, hair);
  P.r(2, 0, 6, 3, hair); P.c(5, 4, 3, skin); P.r(2, 1, 6, 2, hair); P.px(4, 4, '#000'); P.px(6, 4, '#000'); if (o.smile !== false) P.r(4, 6, 3, 1, '#a04a3a');
  if (o.dress) { P.r(2, 8, 6, 6, top); P.r(1, 13, 8, 6, top); P.r(0, 17, 10, 3, top); P.r(3, 20, 1, 3, skin); P.r(6, 20, 1, 3, skin); }
  else { P.r(2, 8, 6, 7, top); P.r(2, 15, 2, 7, bot); P.r(6, 15, 2, 7, bot); P.r(2, 22, 2, 1, '#1a1a1a'); P.r(6, 22, 2, 1, '#1a1a1a'); }
  P.r(1, 9, 1, 5, o.arm || skin); P.r(8, 9, 1, 5, o.arm || skin);
  if (o.glasses) { P.r(3, 3, 2, 2, '#ddd'); P.r(6, 3, 2, 2, '#ddd'); }
  if (o.mustache) P.r(3, 5, 4, 1, hair);
}
const ANTONIO = { hair: '#1a1a1a', top: '#2a3a5a', bot: '#2a2a2a', mustache: true };
const NINA_MOCA = { hair: '#5a2a1a', long: true, top: '#c84a5a', dress: true };
const RETRATOS = {
  r1: { year: 1958, title: 'Nina, 7 anos', where: 'porao',
    art(t) { P.at(120, 40, 4); P.r(0, 0, 100, 55, '#7ab0d8'); P.r(0, 36, 100, 19, '#5a8a3a'); P.r(8, 6, 40, 34, '#c8a878'); P.r(8, 4, 40, 3, '#8a4a32'); P.r(22, 24, 9, 12, '#5a3a22'); P.r(36, 12, 8, 8, '#8ac8f0'); SPR.nina(330, 196, 4, t); SPR.tita(410, 110 + Math.sin(t * 3) * 4, 3, t); },
    lines: ['Era a primeira foto dela.', 'Sete anos. Dente da frente faltando. Joelho ralado de subir no sótão.', 'No verso, com letra de criança: "Eu e a minha amiga mariposa."', 'Ninguém nunca acreditou na mariposa.'] },
  r2: { year: 1968, title: 'A formatura', where: 'costuraria',
    art(t) { P.at(120, 40, 4); P.r(0, 0, 100, 55, '#4a2a4a'); for (let i = 0; i < 10; i++) P.r(i * 10 + 2, 0, 4, 55, '#5a3a5a'); P.r(0, 44, 100, 11, '#3a2030'); person(300, 236, 4, { ...NINA_MOCA, top: '#f0ece0' }); P.at(120, 40, 4); P.r(48, 20, 16, 2, '#c8a02a'); SPR.agulha(420, 150, 1.6, t, { calm: true }); },
    lines: ['O vestido da formatura. Branco, com renda na gola.', 'A costureira do bairro passou três noites em claro pra terminar a barra.', '"Fica pronto na sexta", ela prometeu. Ficou pronto na quinta.', 'Nina dizia que aquele foi o vestido mais bem feito da vida dela.'] },
  r3: { year: 1971, title: 'O baile da Rádio Saudade', where: 'estacao',
    art(t) { P.at(120, 40, 4); P.r(0, 0, 100, 55, '#1a2a4a'); for (let i = 0; i < 8; i++) { P.r(i * 13, 2, 7, 2, ['#e84a4a', '#ffd24a', '#3ad88a', '#3a8ad8'][i % 4]); } P.r(0, 40, 100, 15, '#5a3a22'); for (let x = 0; x < 100; x += 8) P.r(x, 40, 4, 15, '#6a4a2a'); person(270, 226, 4, NINA_MOCA); person(330, 226, 4, ANTONIO); SPR.dj(440, 150, 1.4, t, { calm: true }); for (let i = 0; i < 4; i++) text('♪', 200 + i * 60, 70 + Math.sin(t * 3 + i) * 10, { size: 26, c: '#ffe9a0' }); },
    lines: ['O baile da Rádio Saudade, no salão da paróquia.', 'Foi a noite em que ela conheceu o Antônio.', 'Ele pisou no pé dela onze vezes. Ela contou.', 'Na décima segunda música, ela pisou no dele de volta. Ali começou tudo.'] },
  r4: { year: 1971, title: 'O guarda-chuva preto', where: 'beco',
    art(t) { P.at(120, 40, 4); P.r(0, 0, 100, 55, '#0e1424'); P.r(0, 42, 100, 13, '#1a2234'); P.r(76, 8, 2, 34, '#5a5a6a'); P.r(70, 6, 14, 6, '#c8c8d0'); P.r(71, 7, 12, 4, '#2a4a8a'); person(290, 228, 4, NINA_MOCA); person(334, 228, 4, ANTONIO); SPR.sombrinha(312, 128, 1.5, t, { calm: true }); ctx.strokeStyle = 'rgba(160,200,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 40; i++) { const x = 120 + ((i * 47 + t * 90) % 400), y = 40 + ((i * 31 + t * 300) % 220); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14); } ctx.stroke(); },
    lines: ['Chovia muito. O ônibus não vinha.', 'O Antônio abriu um guarda-chuva preto e levou ela até em casa. A pé. Debaixo de chuva.', 'Ele ficou todo molhado. Ela não.', 'O guarda-chuva ficou esquecido no ponto. Os dois nunca mais lembraram dele.'] },
  r5: { year: 1973, title: 'O casamento na praça', where: 'vila',
    art(t) { P.at(120, 40, 4); P.r(0, 0, 100, 55, '#8ac8f0'); P.r(0, 38, 100, 17, '#8a7a5a'); for (let i = 0; i < 12; i++) { P.l(i * 9, 6, i * 9 + 9, 6, '#fff'); P.r(i * 9 + 3, 6, 3, 3, ['#e84a4a', '#ffd24a', '#3a8ad8'][i % 3]); } person(290, 224, 4, { ...NINA_MOCA, top: '#fff8f0' }); person(336, 224, 4, ANTONIO); P.at(120, 40, 4); P.r(66, 34, 24, 3, '#7a5232'); for (let i = 0; i < 4; i++) { P.r(68 + i * 5, 30, 4, 4, '#f0ece0'); P.px(69 + i * 5, 31, '#000'); P.px(70 + i * 5, 32, '#000'); } },
    lines: ['Casaram na praça, porque a igreja estava em reforma.', 'A festa teve bolo de fubá, guaraná quente e um campeonato de dominó.', 'O Antônio perdeu todas as partidas. Disse que foi de propósito.', 'Não foi.'] },
  r6: { year: 1979, title: 'Paulinho e o Seu Mola', where: 'parque',
    art(t) { P.at(120, 40, 4); P.r(0, 0, 100, 55, '#e8d8b0'); P.r(0, 40, 100, 15, '#a86a3a'); person(250, 230, 4, { hair: '#5a2a1a', long: true, top: '#5a8a5a', dress: true }); person(320, 236, 3, { hair: '#3a2418', top: '#e8c23a', bot: '#3a5a8a' }); SPR.mola(400, 170, 1.4, t, { calm: true }); for (let i = 0; i < 6; i++) P.at(0, 0, 1), P.r(380 + i * 12, 80 + Math.sin(t * 5 + i) * 6, 6, 6, ['#e84a4a', '#ffd24a', '#3ad88a'][i % 3]); },
    lines: ['O Paulinho tinha quatro anos e medo de tudo.', 'Ganhou uma caixinha de surpresas de Natal. Chorou no primeiro susto.', 'No segundo susto, riu. No terceiro, não parou mais de rir.', 'Nina girou aquela manivela umas mil vezes naquele ano.'] },
  r7: { year: 1994, title: 'A geada', where: 'quintal',
    art(t) { P.at(120, 40, 4); P.r(0, 0, 100, 55, '#c8d8ea'); P.r(0, 36, 100, 19, '#f4f8ff'); for (let i = 0; i < 20; i++) P.px((i * 37 + Math.floor(t * 8)) % 100, (i * 13 + Math.floor(t * 12)) % 36, '#fff'); SPR.vovo(280, 230, 4, t); drawPlayer(330, 232, 'left', 0, false); SPR.boneco(410, 170, 3, t); },
    lines: ['A geada de 94. O quintal amanheceu branquinho.', 'Não era neve. Era só gelo fino na grama. Mas pro neto dela era neve.', 'Os dois fizeram um boneco do tamanho de uma garrafa.', 'Ela jurou que era o primeiro boneco de neve do Brasil. O neto acreditou por anos.'] },
  r8: { year: 2009, title: 'A hora da história', where: 'biblioteca',
    art(t) { P.at(120, 40, 4); P.r(0, 0, 100, 55, '#3a2418'); for (let y = 2; y < 34; y += 8) { P.r(4, y + 6, 92, 2, '#5a3420'); for (let x = 6; x < 94; x += 4) P.r(x, y, 3, 6, ['#8a2a2a', '#2a5a8a', '#3a6a2a', '#8a6a2a'][(x + y) % 4]); } P.r(0, 40, 100, 15, '#2a1a10'); SPR.vovo(300, 232, 4, t); drawPlayer(350, 234, 'left', 0, false); P.at(120, 40, 4); P.r(50, 34, 8, 5, '#f0e4c8'); P.r(54, 34, 1, 5, '#a8906a'); SPR.traca(180, 100, 0.7, t, { calm: true }); },
    lines: ['Toda noite, uma história antes de dormir.', 'O livro preferido tinha uma traça morando nele. Ela comia as páginas do fim.', 'Então a vó inventava os finais. Toda noite um diferente.', 'O neto só descobriu anos depois que o livro nunca teve final nenhum.'] },
  r9: { year: 2025, title: 'O último domingo', where: 'cozinha',
    art(t) { P.at(120, 40, 4); P.r(0, 0, 100, 55, '#d8e8f0'); for (let x = 0; x < 100; x += 8) for (let y = 0; y < 40; y += 8) P.px(x + 4, y + 4, '#3a7ab0'); P.r(0, 40, 100, 15, '#e8e0d0'); P.r(20, 36, 60, 3, '#8a5a32'); P.e(42, 34, 8, 3, '#e8c060'); P.r(60, 31, 5, 5, '#fff'); P.r(61, 32, 3, 3, '#5a3a22'); SPR.vovo(230, 234, 4, t); drawPlayer(420, 236, 'left', 0, false); P.at(120, 40, 4); P.c(86, 12, 7, '#f0ece0'); P.l(86, 12, 86, 7, '#000'); P.l(86, 12, 90, 12, '#000'); },
    lines: ['O último domingo. Bolo de fubá e café às três.', 'Ela esqueceu o nome do neto duas vezes naquela tarde. Riu das duas.', '"Não tem problema esquecer o nome", ela disse. "Eu lembro do cheiro."', 'Ele foi embora cedo. Tinha coisa pra fazer. Ele não lembra mais o quê.'] }
};
const RETRATO_ORDEM = ['r1', 'r2', 'r5', 'r3', 'r6', 'r4', 'r7', 'r8', 'r9'];

// ---------- cena de flashback: um retrato em sépia que vira lembrança
class Flashback {
  mouse = true;
  constructor(id, done, replay) { this.r = RETRATOS[id]; this.id = id; this.done = done; this.replay = replay; this.t = 0; this.i = -1; this.ty = null; this.leaving = false; }
  enter() { Sound.play('segredo'); }
  next() { this.i++; if (this.i < this.r.lines.length) this.ty = new Typer(this.r.lines[this.i], SPK.narr.voice, 26); else this.finish(); }
  update(dt) {
    this.t += dt; if (this.leaving) return;
    if (this.i < 0) { if (this.t > 1.6) this.next(); return; }
    this.ty.update(dt);
    if (Input.p('z') || Input.p('x') || Mouse.tap()) { if (!this.ty.done) this.ty.skip(); else this.next(); }
    if (Input.p('c') || Mouse.back) this.finish();
  }
  async finish() { if (this.leaving) return; this.leaving = true; await FX.fadeTo(1, 0.8); FX.fade = 0; this.done(); }
  draw() {
    ctx.fillStyle = '#0a0806'; ctx.fillRect(0, 0, W, H);
    const a = Math.min(1, this.t / 1.2), dev = Math.min(1, this.t / 2.4);
    ctx.globalAlpha = a;
    ctx.save(); ctx.translate(320, 150); ctx.rotate(-0.025); ctx.translate(-320, -150);
    ctx.fillStyle = '#efe6d2'; ctx.fillRect(104, 26, 432, 268);
    ctx.save(); ctx.beginPath(); ctx.rect(120, 40, 400, 220); ctx.clip();
    this.r.art(this.t);
    ctx.globalCompositeOperation = 'color'; ctx.fillStyle = '#7a5a30'; ctx.fillRect(120, 40, 400, 220);
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#f0dcb0'; ctx.fillRect(120, 40, 400, 220);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgba(239,230,210,${1 - dev})`; ctx.fillRect(120, 40, 400, 220);
    const g = ctx.createRadialGradient(320, 150, 120, 320, 150, 260); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,20,0,.45)'); ctx.fillStyle = g; ctx.fillRect(120, 40, 400, 220);
    ctx.restore();
    text(`${this.r.year} — ${this.r.title}`, 320, 266, { size: 24, c: '#5a3a1a', align: 'center' });
    ctx.restore(); ctx.globalAlpha = 1;
    if (this.ty) drawTyped(this.ty.text, this.ty.n, 320, 318, 520, { size: 28, lh: 32, align: 'center', c: '#f0e4c8' });
    if (!this.replay) { const n = (Save.d.retratos || []).length; text(`retratos no álbum: ${n}/9`, 630, 456, { size: 20, c: '#6a5a40', align: 'right' }); }
  }
}
async function giveRetrato(W, id, intro) {
  const d = Save.d; d.retratos = d.retratos || [];
  if (d.retratos.includes(id)) return;
  d.retratos.push(id); Sound.sfx('spark'); FX.doFlash('255,230,170', 0.5);
  if (intro) await say('narr', intro);
  await say('narr', '(Uma fotografia antiga escorrega na sua mão. Ela ainda está morna.)');
  await new Promise(res => { FX.fadeTo(1, 0.6).then(() => { Game.set(new Flashback(id, () => { Game.set(World); Sound.play(W.A.music); FX.fade = 1; FX.fadeTo(0, 0.6); res(); })); FX.fade = 0; }); });
  if (W.hasKey('album')) await say('album', U.pick([['Ah... essa eu lembro. Encaixou direitinho.', `Faltam ${9 - d.retratos.length}.`], ['Ela guardava essa na primeira página, sabia?', `Mais ${9 - d.retratos.length} e eu fico inteiro.`], ['*fungada* Desculpa. Álbum também chora.', `Faltam ${9 - d.retratos.length}.`]]));
  if (d.retratos.length >= 9) Ach.give('album');
}
// rever um retrato pelo menu LEMBRAR
function replayRetrato(id) { const back = Game.scene; FX.fadeTo(1, 0.4).then(() => { Game.set(new Flashback(id, () => { Game.set(back); Sound.play(World.A.music); FX.fade = 1; FX.fadeTo(0, 0.5); }, true)); FX.fade = 0; }); }

// ---------- cartão de capítulo (primeira vez num lugar novo)
const Chapter = {
  t: 0, n: 0, name: '', on: false,
  show(n, name) { this.t = 0; this.n = n; this.name = name; this.on = true; },
  draw(dt) {
    if (!this.on) return; this.t += dt;
    const a = this.t < 0.6 ? this.t / 0.6 : this.t > 3.2 ? Math.max(0, 1 - (this.t - 3.2) / 0.8) : 1;
    if (this.t > 4) { this.on = false; return; }
    ctx.globalAlpha = a * 0.75; ctx.fillStyle = '#000'; ctx.fillRect(0, 170, W, 120); ctx.globalAlpha = a;
    text('CAPÍTULO ' + this.n, 320, 190, { size: 12, ps: true, c: '#ffb347', align: 'center' });
    text(this.name, 320, 218, { size: 40, c: '#fff', align: 'center', shadow: '#000' });
    ctx.fillStyle = '#ffb347'; const w = Math.min(1, this.t / 1.2) * 200; ctx.fillRect(320 - w / 2, 270, w, 2);
    ctx.globalAlpha = 1;
  }
};

// ---------- dificuldade dos chefes: cada um mais difícil que o anterior
const BOSS_TIER = {
  agulha: { d: 1.05, min: 4, heal: 3.6, atk: 6 },
  dj: { d: 1.15, min: 5, heal: 4.2, atk: 6 },
  sombrinha: { d: 1.22, min: 5, heal: 4.6, atk: 7 },
  mola: { d: 1.28, min: 6, heal: 5.0, atk: 7 },
  traca: { d: 1.36, min: 6, heal: 5.5, atk: 8 },
  pendulo: { d: 1.42, min: 10, heal: 6.0, atk: 9 }
};

// ---------- utilidades de cena
async function sacoAppears(W, e, lines) { if (e) { e.hidden = false; FX.shake(3, 0.3); Sound.sfx('enc'); } if (lines) await say('saco', lines); }
function lerpWalk(W, e, path, spd = 90) { return path.reduce((p, [x, y]) => p.then(() => W.walkE(e, x, y, spd)), Promise.resolve()); }

// ---------- saves da 2.x: o mapa mudou todo. Volta pro começo do capítulo onde parou, com os anteriores feitos.
const CAP_ORDEM = ['sotao', 'porao', 'costuraria', 'vila', 'estacao', 'parque', 'beco', 'quintal', 'biblioteca', 'cozinha', 'torre'];
const CAP_DE = { costuraria2: 'costuraria', vila_loja: 'vila', vila_correio: 'vila', vila_pref: 'vila', vila_camara: 'vila', estacao2: 'estacao', parque_espelhos: 'parque', beco_predio: 'beco', beco_telhado: 'beco', biblioteca2: 'biblioteca', cozinha_despensa: 'cozinha', torre2: 'torre', torre3: 'torre', segredo: 'torre' };
const CAP_FEITO = [
  { f: { intro: true, sotao_ok: true }, r: null },
  { f: { porao_seco: 1, ralo: 1, chase: 2, album1: 1 }, k: ['album', 'chave_porao'], r: 'r1' },
  { f: { met_carretel: 1, cost_door: true, cost_keys: 3, alf_ok: 1, bordado: 1, dedal_btn: 1 }, b: 'agulha', r: 'r2' },
  { f: { passe_ok: 1, camara: 1, bus1: 1, bus_passe: 1 }, k: ['passe'], r: 'r5' },
  { f: { antenas: 1, radio_ok: 1, apito1: 1 }, b: 'dj', r: 'r3' },
  { f: { carrossel: 1 }, b: 'mola', r: 'r6' },
  { f: { chave_telhado: 1, chase2: 2, postes: 1 }, b: 'sombrinha', r: 'r4' },
  { f: { neve1: 1, neve2: 1, gelo2: 1 }, r: 'r7' },
  { f: { luz: 1, estantes: 1 }, k: ['lupa'], b: 'traca', r: 'r8' },
  { f: { leite_ok: 1, ovos_ok: 1, acucar_cai: 1, coz: 'assando', bolo: 1, saco_fim: 'foi' }, r: 'r9' }
];
function migrate3(d) {
  const f = d.flags = d.flags || {};
  let area = CAP_DE[d.area] || d.area; let cap = CAP_ORDEM.indexOf(area); if (cap < 0) cap = 0;
  d.retratos = d.retratos || []; d.keys = d.keys || [];
  for (let i = 0; i < cap; i++) {
    const c = CAP_FEITO[i]; Object.assign(f, c.f);
    if (c.b && !f[c.b]) f[c.b] = 'spared';
    for (const k of c.k || []) if (!d.keys.includes(k)) d.keys.push(k);
    if (c.r && !d.retratos.includes(c.r)) d.retratos.push(c.r);
  }
  if (cap > 0 && f.tita === undefined) f.tita = true;
  // limpa o que mudou de sentido na 3.0 (puzzles do capítulo atual recomeçam)
  for (const k of Object.keys(f)) if (/^lamp_|^seen_/.test(k)) delete f[k];
  for (let i = 0; i < cap; i++) f['seen_' + CAP_ORDEM[i]] = true;
  d.keys = d.keys.filter(k => KEYITEMS[k]);
  d.area = area; d.sx = d.sy = null;
  if (area === 'beco') { d.sx = 3; d.sy = 12; }
  d.v = 3; d.migrado = 1;
  return d;
}
