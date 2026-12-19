'use strict';
// ================= ÁREAS 1.0 (parte 1): ferramentas, Sótão, Porão e Costuraria =================
// Os mapas são "esculpidos": começa tudo vazio, você abre o chão e as paredes nascem sozinhas em volta.
function carve(w, h, fn) {
  const g = []; for (let y = 0; y < h; y++) g.push(new Array(w).fill(' '));
  const api = {
    s(x, y, c) { if (y >= 0 && y < h && x >= 0 && x < w) g[y][x] = c; },
    f(x0, y0, x1, y1, c = '.') { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) api.s(x, y, c); },
    h(y, x0, x1, c = '#') { api.f(x0, y, x1, y, c); }, v(x, y0, y1, c = '#') { api.f(x, y0, x, y1, c); },
    pts(list, c) { for (const [x, y] of list) api.s(x, y, c); },
    grid(x0, y0, rows) { rows.forEach((r, y) => r.split('').forEach((c, x) => { if (c !== ' ') api.s(x0 + x, y0 + y, c); })); },
    get: (x, y) => (g[y] && g[y][x]) || ' '
  };
  fn(api);
  const inside = c => c !== ' ' && c !== '#' && c !== '%';
  const out = g.map(r => r.slice());
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!inside(g[y][x])) continue;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const yy = y + dy, xx = x + dx; if (out[yy] && out[yy][xx] === ' ') out[yy][xx] = '#'; }
    for (const yy of [y - 1, y - 2]) if (out[yy] && out[yy][x] === ' ') out[yy][x] = '#';
  }
  return out.map(r => r.join(''));
}
// labirinto perfeito com semente fixa (sempre o mesmo): '=' caminho, fill no resto
function mazeRows(cw, ch, seed, fill = '+', path = '=') {
  const W2 = cw * 2 + 1, H2 = ch * 2 + 1, g = []; for (let y = 0; y < H2; y++) g.push(new Array(W2).fill(fill));
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const seen = new Set(), st = [[0, 0]]; seen.add('0,0'); g[1][1] = path;
  while (st.length) {
    const [x, y] = st[st.length - 1]; const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => a >= 0 && b >= 0 && a < cw && b < ch && !seen.has(a + ',' + b));
    if (!nb.length) { st.pop(); continue; }
    const [nx, ny] = nb[Math.floor(rnd() * nb.length)]; seen.add(nx + ',' + ny);
    g[y * 2 + 1 + (ny - y)][x * 2 + 1 + (nx - x)] = path; g[ny * 2 + 1][nx * 2 + 1] = path; st.push([nx, ny]);
  }
  return g.map(r => r.join(''));
}
const tita = (l) => say('tita', l);
async function titaSay(W, l) { if (W.f.tita) await say('tita', l); }
Object.assign(SPK, { forno: { name: 'Seu Forno', voice: { f: 180, w: 'p50', v: 0.09 }, portrait: 'forno', ps: 2 } });
SPR.pipaGelo = (cx, cy, s, t) => { SPR.pipa(cx, cy, s, t, { stuck: true }); ctx.fillStyle = 'rgba(170,215,255,.55)'; ctx.fillRect(cx - 18, cy - 24, 36, 48); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(cx - 14, cy - 20, 4, 14); ctx.fillRect(cx - 18, cy - 24, 36, 2); }; SPRH.pipaGelo = 12;

// ---------- cartas do Selo: entregar pra cinco destinatários espalhados pelo Avesso
const CARTAS = { carretel: 'Seu Carretel', radinho: 'Radinho de Pilha', gato: 'Gato de Pelúcia', pinguim: 'Pinguim de Geladeira', ampulheta: 'Ampulheta' };
const CARTA_TXT = {
  carretel: ['Uma carta pra mim? De quem?', '..."Obrigada pelo remendo no meu vestido de noiva. — Cida, 1974."', 'Cinquenta anos atrasada. E ainda assim chegou na hora certa.'],
  radinho: ['Carta? Pra MIM? Ninguém escreve pra rádio!', '..."Pedido musical: aquela que toca no fim da novela."', 'Ah, eu sei qual é! Eu SEI qual é! Valeu, carteiro!'],
  gato: ['Miau? Uma carta?', '..."Desculpa ter te esquecido na rodoviária. Eu chorei a viagem toda."', '...Ela chorou. Então ela lembrava. Miau.'],
  pinguim: ['Uma carta! Que geladinho no coração!', '..."Você era o enfeite mais bonito da geladeira da vó."', 'Eu SABIA. Eu sempre soube. Obrigado!'],
  ampulheta: ['Uma carta... depois de tanto tempo.', '..."Volto num minutinho."', 'Um minutinho. Eu contei cada grão. Ainda bem que alguém trouxe a resposta.']
};
async function deliver(W, who) {
  const f = W.f; if (!W.hasKey('cartas') || f['carta_' + who]) return false;
  f['carta_' + who] = 1; Sound.sfx('item');
  await say('narr', `(Você entrega a carta endereçada a ${CARTAS[who]}.)`);
  await say(who, CARTA_TXT[who]);
  const n = Object.keys(CARTAS).filter(k => f['carta_' + k]).length;
  if (n >= 5) {
    W.takeKey('cartas'); f.cartas_ok = 1; Sound.sfx('solve');
    await say('narr', ['(O malote ficou vazio. Ao longe, alguém assobia feito carteiro.)']);
    await W.giveKey('medalha', true); W.gold(60); Ach.give('carteiro');
    await say('narr', '(Você ganhou 60 fichas pelo serviço postal.)');
  } else await say('narr', `(Cartas entregues: ${n}/5.)`);
  return true;
}
async function bossResult(W, key, r) { const f = W.f; if (r === 'kill') { f[key] = 'killed'; W.removeBoss(); } else f[key] = 'spared'; return r; }
function interior(name, music, build, w = 12, h = 9) {
  return { name, music, theme: 'interior', count: false, map: carve(w, h, m => { m.f(1, 2, w - 2, h - 2); m.s(Math.floor(w / 2) - 1, h - 1, 'v'); m.s(Math.floor(w / 2), h - 1, 'v'); build(m); }) };
}
// ---------- canos / engrenagens: cada peça gira; a água (ou o movimento) passa de uma pra outra
function pipeFlow(cfg, rots) {
  const at = {}; cfg.cells.forEach((c, i) => at[c[0] + ',' + c[1]] = i);
  const D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const open = i => pipeOpen(cfg.cells[i][2], rots[i]);
  const s = at[cfg.src[0] + ',' + cfg.src[1]], wet = new Set();
  if (s == null || !open(s)[cfg.src[2]]) return { wet, ok: false };
  const q = [s]; wet.add(s);
  while (q.length) {
    const i = q.shift(), [x, y] = cfg.cells[i], o = open(i);
    for (let d = 0; d < 4; d++) { if (!o[d]) continue; const j = at[(x + D[d][0]) + ',' + (y + D[d][1])]; if (j == null || wet.has(j) || !open(j)[(d + 2) % 4]) continue; wet.add(j); q.push(j); }
  }
  const e = at[cfg.dst[0] + ',' + cfg.dst[1]];
  return { wet, ok: e != null && wet.has(e) && open(e)[cfg.dst[2]] };
}
function pipeEnts(W, cfg, flag, gx, gy, onRot) {
  const f = W.f; if (!f[flag]) f[flag] = cfg.cells.map(c => c[3]);
  cfg.cells.forEach((c, i) => {
    const e = W.mkEnt({ type: 'npc', ghost: true, draw: 'cano', noShadow: true, o: f2 => ({ shape: c[2], rot: f2[flag][i], wet: pipeFlow(cfg, f2[flag]).wet.has(i), brass: cfg.brass }), talk: async W2 => onRot(W2, i) }, gx + c[0], gy + c[1]);
    e.uid = W.key + ':pipe' + i; W.ents.push(e);
  });
}

const AREAS = {};

// ===================================================== CAPÍTULO 1 — SÓTÃO
const SOKO = [
  '###########',
  '#...#.....#',
  '#.x.#.x...#',
  '#...._#.#.#',
  '##.##x#...#',
  '#..._...#.#',
  '#.#.#._...#',
  '#.........#',
  '#####TT####'
];
AREAS.sotao = {
  name: 'O Sótão', chapter: 1, music: 'attic', theme: 'sotao',
  map: carve(40, 16, m => {
    m.f(1, 3, 13, 12); m.pts([[1, 3], [13, 3], [1, 12], [13, 12], [6, 12]], 'o'); m.pts([[9, 3]], '|'); m.f(5, 7, 9, 9, ',');
    m.s(4, 3, 'c'); m.s(7, 3, 'e'); m.s(2, 6, 'b'); m.s(11, 4, 'S'); m.s(12, 9, 'k'); m.s(3, 11, 'j'); m.s(7, 10, 'P');
    m.f(14, 7, 21, 8, '~'); m.s(20, 7, 'r');
    m.grid(22, 2, SOKO); m.s(22, 7, '~'); m.s(22, 8, '~'); m.s(27, 11, 'v'); m.s(28, 11, 'v');
    m.s(17, 9, '%'); m.s(17, 10, '%'); m.f(15, 11, 19, 13); m.s(18, 12, 'w'); m.s(16, 13, 'g'); m.s(19, 11, 'o');
  }),
  exits: { v: { to: 'porao', at: '^' } },
  doors: {
    T: {
      style: 'tralha', open: f => !!f.sotao_ok,
      on: async W => { await say('narr', ['(Uma pilha de tralha em cima do alçapão: um abajur, uma bicicleta sem roda, um saco de roupa velha...)', '(Tem três placas de metal no chão do quartinho. Coisa pesada precisa ficar em cima delas.)']); await titaSay(W, ['Empurra as caixas! É só andar contra elas.', 'Mas pensa antes: caixa encostada no canto não sai mais. Se enroscar, puxa a cordinha do corredor.']); }
    }
  },
  ents: {
    b: { type: 'sign', draw: 'bau', text: ['(O baú da vó. Tem um adesivo velho na tampa:)', '(RÁDIO SAUDADE — 98,1 FM)', '(Está trancado. Alguém riscou o 1 e escreveu do lado, com batom: "o 1 é o mais importante".)'] },
    c: { type: 'sign', draw: 'relogio', text: ['(O relógio de pé da sala. Trouxeram ele pro sótão pra ir embora com o resto.)', '(Os ponteiros estão parados... às 11:59.)', '(Você jura que ouviu um "tique".)'] },
    e: { type: 'sign', draw: 'espelho', text: ['(Um espelho embaçado.)', '(Você se vê... e uma brasinha acesa no meio do peito.)'] },
    k: { type: 'sign', draw: 'saco', o: () => ({ calm: true }), text: ['(Um saco de lixo preto, cheio até a boca.)', '(Foi você que encheu. Hoje à tarde. Roupa velha, papel, um álbum de couro...)', '(...Um álbum? O saco está rasgado no fundo. O álbum não está mais lá.)'] },
    j: { type: 'sign', draw: 'caixa', text: ['(Três caixas de mudança, escritas com pincel atômico:)', '("GUARDAR" — vazia.)', '("DOAR" — meio cheia.)', '("LIXO" — transbordando.)'] },
    r: { type: 'npc', draw: 'alavanca', o: () => ({}), talk: async W => { const c = await ask('narr', '(Uma cordinha pendurada no teto. Ela recoloca as caixas do quartinho no lugar.)', ['Puxar', 'Deixar']); if (c === 0 && !W.f.sotao_ok) { Sound.sfx('switch'); W.resetPush(); FX.shake(2, 0.2); await say('narr', '(Clonc. As caixas voltam pro lugar de antes. Do nada. É o Avesso.)'); } } },
    x: { type: 'push', text: ['(Uma caixa de papelão escrita "NATAL". Dá pra empurrar.)'] },
    w: { type: 'pickup', kind: 'page', id: 'p1' },
    g: { type: 'pickup', kind: 'gold', n: 10, where: 'numa lata de biscoito' }
  },
  onPush(W) {
    const f = W.f, pd = W.platesDone(); if (f.sotao_ok || pd.on < pd.tot) return;
    return (async () => {
      f.sotao_ok = true; Sound.sfx('solve'); FX.shake(3, 0.3); Ach.give('caixas');
      await say('narr', ['(CLUNC! CLUNC! CLUNC! As três placas afundam.)', '(A pilha de tralha escorrega pro lado e libera o alçapão!)']);
      await titaSay(W, 'Faxina feita! Lá embaixo é o porão. Cheira a mofo daqui.');
    })();
  },
  hint: W => W.f.sotao_ok ? ['O alçapão tá livre! Desce pro porão.'] : ['Três placas, três caixas.', 'Não deixa caixa encostada no canto. De lá ela não sai.', 'Se enroscar, a cordinha no corredor recoloca tudo.', 'E aquela parede ali embaixo do corredor... tá meio torta, né?'],
  async enter(W) {
    const f = W.f; if (f.intro) return;
    W.p.dir = 'down'; await wait(1.0);
    await say('narr', ['(...)', '(Você acorda num chão de madeira. Está escuro. Está frio.)', '(Mas tem alguma coisa quente no seu peito.)']);
    W.titaShow = true; W.titaLock = true; W.tita.x = W.p.x + 260; W.tita.y = W.p.y - 160;
    Sound.sfx('spark'); await tween(W.tita, { x: W.p.x + 34, y: W.p.y - 44 }, 1.6);
    await tita(['Ah! AH! Uma brasa! Uma brasa DE VERDADE!', 'Desculpa, desculpa. Faz muito tempo que não aparece nada quente aqui embaixo.', 'Eu sou a Tita. Mariposa. Não como roupa. Não acredite em boatos.']);
    await tita([`E você é...? ${NOME()}? Que nome bonito. Tem cheiro de casa.`, 'Boas-vindas ao AVESSO. É pra cá que vem tudo que foi esquecido.', 'Brinquedo que ninguém brinca. Rádio que ninguém liga. Guarda-chuva que ficou no ponto de ônibus...', '...E você, pelo visto.']);
    const c = await ask('tita', 'Você quer voltar lá pra cima, né?', ['Quero', 'Não sei']);
    await tita(c === 0 ? ['Claro que quer. Todo mundo quer.'] : ['...Ninguém sabe, no começo. Tudo bem.']);
    await tita(['Só tem um jeito: a Torre do Relógio, lá no fim do Avesso.', 'O Pêndulo mora lá. Foi ele que parou o tempo daqui.', 'E desde que ele parou... o Avesso tá esfriando. Devagarinho. Todo dia um pouco.', 'As coisas aqui estão com frio. E coisa com frio... quer calor. Elas vão tentar pegar o seu.', 'Não é maldade. É saudade.']);
    await tita(['Deixa eu te mostrar como se conversa por aqui. Ó, um Novelo!']);
    const r = await W.battle('novelo');
    if (r === 'kill') await tita(['...Ah.', 'Ele virou cinza.', '...Eu disse CONVERSAR. Mas... tudo bem. A gente vai aprendendo.']);
    else await tita(['Viu só? Ele só queria um pouco de atenção.', 'Lembra: GESTO pra conversar, CALMA quando a pessoa estiver tranquila.', `E na hora do aperto, segura o ${KEY.run}. Sua brasa encolhe e fica mais difícil de acertar.`]);
    await tita(['Aquela lareirinha ali guarda o seu calor. Toque nela pra SALVAR.', 'Pra descer, tem um alçapão no quartinho do fundo. Só que... tá cheio de tralha. Típico de sótão.']);
    f.intro = true; f.tita = true; W.titaLock = false;
  }
};

// ===================================================== CAPÍTULO 2 — PORÃO
const PIPES = { // [col, linha, forma, giro inicial]; a água entra pela esquerda de (0,1) e sai pela direita de (4,2)
  src: [0, 1, 3], dst: [4, 2, 1],
  cells: [[0, 0, 'L', 2], [1, 0, 'L', 3], [2, 0, 'I', 0], [3, 0, 'L', 1], [4, 0, 'L', 0],
    [0, 1, 'I', 0], [1, 1, 'L', 1], [2, 1, 'T', 1], [3, 1, 'T', 2], [4, 1, 'I', 0],
    [0, 2, 'L', 1], [1, 2, 'I', 1], [2, 2, 'L', 3], [3, 2, 'L', 2], [4, 2, 'I', 0],
    [0, 3, 'T', 3], [1, 3, 'L', 0], [2, 3, 'I', 1], [3, 3, 'L', 3], [4, 3, 'I', 1]]
};
AREAS.porao = {
  name: 'O Porão', chapter: 2, music: 'radio', theme: 'porao', dark: true, darkCol: 'rgba(4,8,10,0.82)',
  map: carve(52, 27, m => {
    m.f(3, 3, 9, 6); m.s(5, 3, '-'); m.s(6, 3, '^'); m.s(7, 3, '-'); m.s(4, 6, 'S'); m.s(9, 3, '|');
    m.f(2, 8, 31, 19, '$'); m.f(2, 8, 4, 19); m.f(5, 8, 31, 9); m.f(8, 7, 10, 7);
    m.f(29, 8, 31, 19);
    m.f(12, 12, 18, 15); m.pts([[12, 12], [18, 12], [12, 15]], 'o'); m.s(15, 12, 'a'); m.f(5, 13, 11, 13, ':');
    m.f(19, 14, 28, 14, ':'); m.s(5, 18, 'x'); m.s(3, 16, 'i'); m.pts([[2, 19], [31, 8]], 'o');
    m.s(24, 15, 'q');
    m.f(33, 4, 46, 13); m.f(32, 8, 32, 9); m.pts([[33, 4], [46, 4], [46, 13]], 'o'); m.s(44, 4, '|');
    m.s(36, 7, 'k'); m.s(42, 8, 'd'); m.s(45, 11, 'y'); m.s(33, 12, 'h'); m.s(39, 11, 't');
    m.f(29, 20, 31, 22); m.f(4, 21, 28, 22); m.f(4, 23, 5, 24); m.f(4, 24, 47, 25); m.f(46, 19, 49, 23); m.s(50, 19, '>'); m.s(50, 20, '>');
    m.pts([[12, 21], [18, 22], [24, 21], [10, 24], [17, 25], [23, 24], [30, 25], [36, 24], [41, 25]], 'o');
    m.s(30, 21, 's'); m.s(30, 20, '1'); m.s(31, 20, '1'); m.f(46, 21, 49, 21, '2');
    m.s(30, 19, 'F'); m.s(31, 19, 'F'); m.s(29, 19, '#'); m.s(20, 21, 'g');
  }),
  exits: { '^': { to: 'sotao', at: 'v' }, '>': { to: 'costuraria', at: '<', cond: f => f.chase === 2, blocked: W => AREAS.porao.porta(W) } },
  doors: { F: { style: 'tralha', open: f => !!f.porao_seco, on: async W => say('narr', ['(Uma grade de ferro. Do outro lado, um túnel estreito: a lavanderia antiga.)', '(A grade está presa na lama. Com essa água toda, não tem jeito de abrir.)']) } },
  mods(f) { if (!f.porao_seco) return []; const out = []; for (let y = 10; y <= 19; y++) for (let x = 5; x <= 28; x++) if (this.map[y][x] === '$') out.push([x, y, (x * 7 + y) % 3 ? ',' : '.']); return out; },
  async porta(W) {
    if (W.f.chase === 1) return AREAS.porao.trig['2'](W);
    await say('narr', ['(A porta da lavanderia. Emperrada.)', '(O Álbum se mexe debaixo do seu braço.)']);
    await say('album', ['Espera! A gente não pode ir embora ainda.', 'Quando a água baixou, eu vi uma coisa brilhando na grade do ralo. Lá no meio, onde era o lago.', 'Eu acho que é uma das minhas fotos!']);
  },
  after(W) { pipeEnts(W, PIPES, 'pipes', 37, 6, (W2, i) => AREAS.porao.rot(W2, i)); },
  async rot(W, i) {
    const f = W.f; if (f.porao_seco) return say('narr', '(Os canos estão firmes. A água corre direitinho pro ralo.)');
    f.pipes[i] = (f.pipes[i] + 1) % 4; Sound.sfx('switch');
  },
  ents: {
    a: { type: 'npc', draw: 'album', who: 'album', o: f => ({ sad: true, wet: !f.porao_seco }), hideIf: f => !!f.album1, talk: async W => {
      const f = W.f; f.album1 = 1;
      await say('album', ['...Hm? Quem tá aí? Não pisa em mim, eu tô encharcado.', 'Eu sou um álbum de fotografia. Era. Agora eu sou um caderno molhado com nove molduras vazias.']);
      await titaSay(W, 'Um álbum! Coitadinho... cadê suas fotos?');
      await say('album', ['O SACO levou. Aquele saco preto, grandão, que anda sozinho.', 'Ele caiu lá do sótão rasgado, eu caí junto, e as fotos... voaram. Pro Avesso inteiro.', 'Eram as fotos DELA. Da dona da casa. Da menina que virou vó.', 'Sem as fotos, eu vou esquecendo. Já não lembro a cor do vestido de formatura.']);
      const c = await ask('album', 'Você... me leva junto? Eu não tenho perna. Só lombada.', ['Levo', 'Levo, claro']);
      await say('album', [c === 0 ? 'Obrigado.' : 'Obrigado! E sem drama, hein? Gostei.', 'Ah, toma. Eu tava usando de marcador de página. É a chave do registro de água.', 'Esse porão alaga desde que os canos se soltaram. Se a água baixar, dá pra passar pela lavanderia.']);
      await W.giveKey('album'); await W.giveKey('chave_porao', true);
      await say('narr', '(Você guardou o Álbum da Vó. Ele pesa menos do que parece.)');
      await titaSay(W, ['Os canos ficam na salinha do leste. Bora!']);
      W.refresh();
    } },
    k: { type: 'npc', draw: 'painel', talk: async W => {
      const f = W.f; if (f.porao_seco) return say('narr', '(O registro está aberto. A água corre pro ralo, cantando.)');
      if (!W.hasKey('chave_porao')) return say('narr', ['(O registro de água. Falta a chave de borboleta.)', '(Ouve-se a água correndo pelos canos soltos e caindo no porão.)']);
      const r = pipeFlow(PIPES, f.pipes);
      const c = await ask('narr', '(Abrir o registro?)', ['Abrir', 'Deixar']); if (c !== 0) return;
      if (!r.ok) { Sound.sfx('wrong'); FX.shake(2, 0.2); return say('narr', ['(FSSSSH! A água espirra pra todo lado pelos canos tortos.)', '(Você fecha correndo. A água tem que sair do registro, na esquerda, e chegar no ralo, na direita, sem furo no caminho.)']); }
      f.porao_seco = 1; Sound.sfx('solve'); Ach.give('canos'); FX.shake(3, 0.6);
      await say('narr', ['(A água entra nos canos, faz a curva certinha... e some no ralo com um GLUB enorme.)', '(O porão inteiro esvazia. Tem coisa brilhando lá no fundo, onde era o lago.)']);
      W.refresh(); await titaSay(W, 'Secou! Ó, ali no meio: tem alguma coisa presa na grade do ralo!');
    } },
    d: { type: 'sign', draw: 'placa', text: ['(Uma plaquinha: RALO →)', '(A água sai do registro, à esquerda dos canos, e tem que chegar no ralo pela direita.)', '(Cada cano gira quando você mexe nele.)'] },
    t: { type: 'sign', draw: 'placa', text: ['(Rabiscado na parede, com giz:)', '("cano reto: passa direto. cano curvo: vira a esquina. cano de três bocas: espalha."', '("água que sai pela boca errada vaza.")'] },
    q: { type: 'npc', draw: 'cano', noShadow: true, o: () => ({ shape: 'X', rot: 0 }), showIf: f => !!f.porao_seco && !f.ralo, talk: async W => {
      const f = W.f; f.ralo = 1; W.refresh();
      await giveRetrato(W, 'r1', '(Presa na grade do ralo, uma fotografia. Molhada, mas inteira.)');
      await titaSay(W, ['...Era ela. Pequenininha.', 'E aquela mariposa no canto da foto...', '...Deixa pra lá. Mariposa é tudo igual.']);
      await wait(0.4); FX.shake(5, 0.8); Sound.sfx('thud'); await wait(0.6);
      await say('narr', ['(Alguma coisa grande cai lá no fundo do porão. PLOFT.)', '(Um farfalhar de plástico. Cheiro de lixo.)']);
      f.chase = 1; W.refresh(); const s = W.ents.find(e => e.type === 'chaser'); if (s) { s.x = 12 * TS + 16; s.y = 17 * TS + 28; s.paused = true; }
      await W.pan(12, 15, 0.2);
      await say('saco', ['...Achei.', 'Coisa velha. Coisa molhada. Coisa que ninguém quer.', 'TUDO PRO SACO.', 'O caminhão vem amanhã. E amanhã... tudo isso vira lixo.']);
      await W.unpan();
      await say('album', ['É ELE! O SACO!', 'Ele quer me levar de volta! CORRE! Pela grade da lavanderia, lá embaixo!']);
      await titaSay(W, [`Segura o ${KEY.run} e CORRE! Não deixa ele encostar!`]);
      W.trail = [{ x: W.p.x, y: W.p.y }]; if (s) { s.paused = false; s.ti = 0; }
    } },
    s: { type: 'chaser', draw: 'saco', speed: 128, showIf: f => f.chase === 1, activeIf: (f, W) => f.chase === 1, caught: async (W, e) => {
      const f = W.f; f.pegos = (f.pegos || 0) + 1; Sound.sfx('hurt'); FX.shake(4, 0.3);
      await FX.fadeTo(1, 0.3);
      W.p.x = 30 * TS + 16; W.p.y = 21 * TS + 28; e.x = 30 * TS + 16; e.y = 15 * TS + 28; W.slide = null; W.trail = [{ x: W.p.x, y: W.p.y }]; e.ti = 0; W.updCam(true);
      await FX.fadeTo(0, 0.3);
      await say('narr', f.pegos === 1 ? ['(O Saco te engole por um segundo. Lá dentro é escuro e cheira a caixa de mudança.)', '(Você escapa pelo rasgo do fundo e cai de volta na entrada do túnel.)'] : '(De novo pra entrada do túnel!)');
      if (f.pegos === 1) await titaSay(W, [`Segura o ${KEY.run}! E corta as curvas rente!`]);
    } },
    h: { type: 'pickup', kind: 'gold', n: 15, where: 'num pote de pregos' },
    g: { type: 'pickup', kind: 'item', id: 'pacoca' },
    i: { type: 'pickup', kind: 'item', id: 'guarana' },
    x: { type: 'enemy', enemy: 'goteira' },
    y: { type: 'enemy', enemy: 'meia' }
  },
  trig: {
    '1': async W => {
      const f = W.f; if (f.ralo || f.ralo_aviso) return; f.ralo_aviso = 1;
      await titaSay(W, ['Ei, peraí! E aquela coisa brilhando no ralo?', 'Fica lá em cima, no meio de onde era o lago. Vamos ver antes de ir embora!']);
    },
    '2': async W => {
      const f = W.f; if (f.chase !== 1) return;
      f.chase = 2; W.refresh(); Sound.sfx('door'); FX.shake(3, 0.3); Ach.give('fuga');
      await say('narr', ['(Você atravessa a porta da lavanderia e bate ela com força.)', '(BAM! Do outro lado, o Saco amassa contra a madeira.)']);
      await say('saco', ['...Tudo bem.', 'O caminhão vem amanhã. Eu tenho até amanhã.', 'Eu sempre acho tudo. Sempre.']);
      await say('album', ['*fungada* Obrigado. Ele quase me levou.', 'Essa porta dá nos fundos da Costuraria. A Dona Agulha... ela costurou pra vó a vida inteira.', 'Se tem alguém que guardou uma foto dela, é a Dona Agulha.']);
      await titaSay(W, 'Bora! E sem saco atrás da gente, por favor.');
    }
  },
  hint: W => {
    const f = W.f;
    if (!f.album1) return ['Tem alguém choramingando no meio do porão. Atravessa a pontezinha.'];
    if (!f.porao_seco) return ['Os canos ficam na salinha do leste. Gira até a água ir do registro, na esquerda, pro ralo, na direita.', 'Quando achar que tá certo, abre o registro. Se vazar, nada de mais: é só tentar de novo.'];
    if (!f.ralo) return ['Tem coisa brilhando na grade do ralo, no meio de onde era o lago.'];
    if (f.chase === 1) return [`CORRE! Segura o ${KEY.run}! Pela grade, túnel afora, até a porta do leste!`];
    return ['A porta do leste dá na Costuraria.'];
  },
  async enter(W, first) { if (first) await titaSay(W, ['O porão da casa... alagado.', 'Fica perto. Aqui é escuro de verdade.']); }
};

// ===================================================== CAPÍTULO 3 — COSTURARIA (térreo + ateliê)
const RIDDLES = [
  ['O que é, o que é: tem dente, mas não morde?', ['Agulha', 'Pente', 'Botão', 'Tesoura'], 1],
  ['O que é, o que é: quanto mais se tira, maior fica?', ['Linha', 'Buraco', 'Saudade', 'Bainha'], 1],
  ['O que é, o que é: tem cabeça, tem dente, tem barba, mas não é gente?', ['Alho', 'Carretel', 'Dedal', 'Alfinete'], 0]
];
AREAS.costuraria = {
  name: 'A Costuraria', chapter: 3, music: 'sew', theme: 'costuraria',
  map: carve(46, 22, m => {
    m.f(1, 8, 8, 14); m.s(0, 10, '<'); m.s(0, 11, '<'); m.pts([[1, 8], [8, 14], [1, 14]], 'o'); m.s(2, 9, 'S'); m.s(6, 13, 'x');
    m.f(9, 10, 9, 11, '~'); m.s(9, 10, '3'); m.s(9, 11, '3');
    m.f(10, 4, 30, 16); m.f(13, 9, 26, 9, 'o'); m.s(19, 9, '.'); m.s(20, 9, '.'); m.f(14, 11, 25, 14, ',');
    m.pts([[10, 4], [30, 4], [10, 16], [30, 16], [17, 4], [24, 4]], '|'); m.pts([[11, 16], [29, 16], [22, 4]], 'o');
    m.s(16, 8, 'n'); m.s(23, 8, 'z'); m.s(27, 12, 'a'); m.s(12, 13, 'y'); m.s(28, 6, 'i');
    m.f(12, 4, 14, 4, '-'); m.s(13, 4, 'u');
    m.s(31, 9, 'D'); m.s(31, 10, 'D'); m.f(32, 6, 42, 14); m.f(34, 6, 34, 14, '1'); m.s(39, 10, 'g'); m.pts([[32, 6], [42, 6], [42, 14], [32, 14]], '|'); m.s(41, 13, 'm');
    m.s(20, 17, 'F'); m.s(21, 17, 'F'); m.s(20, 18, 'v'); m.s(21, 18, 'v');
    m.s(5, 7, '%'); m.f(4, 4, 7, 6); m.s(5, 5, 'q');
  }),
  exits: { '<': { to: 'porao', at: '>' }, v: { to: 'vila', at: '^' } },
  doors: {
    D: { style: 'curtain', open: f => !!f.cost_door, on: async W => {
      const f = W.f, n = f.cost_keys || 0;
      if (n >= 3) { await say('narr', ['(Uma cortina costurada com três casas de botão.)', '(Você encaixa os três Botões Dourados.)']); Sound.sfx('door'); f.cost_door = true; await say('narr', '(A cortina se abre sozinha, como quem respira.)'); await titaSay(W, 'Costura perfeita!'); }
      else await say('narr', ['(Uma cortina costurada, dura feito porta.)', `(Tem três casas de botão vazias. Você tem ${n}.)`]);
    } },
    F: { style: 'curtain', open: f => !!f.agulha, on: async W => { await say('narr', ['(A porta da frente da loja. Está COSTURADA no batente, com linha grossa, ponto por ponto.)', '(Do outro lado dá pra ouvir uma praça. Gente conversando. Uma chaleira apitando.)']); await titaSay(W, 'Quem costura uma porta?! ...Ah. Eu sei quem.'); } }
  },
  ents: {
    a: { type: 'npc', draw: 'carretel', who: 'carretel', talk: async W => {
      const f = W.f;
      if (await deliver(W, 'carretel')) return;
      if (f.agulha === 'spared') return say('carretel', ['Ela tá até cantarolando! Faz anos que eu não ouço isso.', 'E a porta da frente tá aberta! Sai, menino, vai ver a Vila!']);
      if (f.agulha === 'killed') return say('carretel', ['...', '...Pode ir. A porta tá aberta. Não tem mais quem costure ela.']);
      return say('carretel', [`Achou os botões? Já tem ${f.cost_keys || 0}.`, 'Um tá com o Dedal, ali no balcão. Ele só dá pra quem acerta as três adivinhas dele. As TRÊS. Seguidas.', 'E dois ficaram lá em cima, no ateliê. Mas o ateliê é escuro e o chão é cheio de alfinete. Pisa só na costura.']);
    } },
    n: { type: 'npc', draw: 'dedal', who: 'dedal', talk: async W => {
      const f = W.f;
      if (f.dedal_btn) return say('dedal', U.pick([['Sou um dedal. Protejo dedos.', 'Ninguém mais me usa, então eu protejo... o ar.'], ['Três de três! Você é bom de cabeça. Sabe quem também era? A dona da casa. Ela me vencia toda vez.']]));
      await say('dedal', ['Sou um dedal. Protejo dedos.', 'E guardo um Botão Dourado! Mas regra é regra: três adivinhas SEGUIDAS.', 'Errou uma, começa do zero. Preparado?']);
      for (let i = 0; i < RIDDLES.length; i++) {
        const [q, op, ok] = RIDDLES[i];
        const c = await ask('dedal', `(${i + 1}/3) ${q}`, op);
        if (c !== ok) { Sound.sfx('wrong'); return say('dedal', ['Errrrou!', i === 0 ? 'Logo na primeira! Pensa mais um pouquinho.' : 'Tava indo tão bem! Do começo, do começo.', 'Eu não vou fugir. Eu sou um dedal.']); }
        Sound.sfx('ok'); if (i < 2) await say('dedal', U.pick([['Hmm! Certo. Próxima!'], ['Acertou. Mas a próxima é mais difícil.'], ['Boa! Não fica convencido.']]));
      }
      f.dedal_btn = 1; Ach.give('dedal'); await say('dedal', ['TRÊS DE TRÊS!', 'Toma, é seu. Dedal de palavra.']);
      f.cost_keys = (f.cost_keys || 0) + 1; Sound.sfx('item'); if (f.cost_keys >= 3) Ach.give('botoes');
      await say('narr', `(Você ganhou um Botão Dourado! (${f.cost_keys}/3))`);
      if (f.tita && !f.dedal_tita) { f.dedal_tita = 1; await tita('Ele ficou falando que mariposa come roupa? EU NÃO COMO ROUPA. Mais.'); }
    } },
    z: { type: 'npc', draw: 'zelampiao', who: 'ze', scale: 2, talk: async W => {
      const f = W.f;
      const hello = f.met_ze ? null : ['Opa! Zé Lampião, às ordens. Iluminando o Avesso desde mil novecentos e lá vai pedrada.', 'Vendo uns quitutes. Aceito fichas. As coisas por aqui largam ficha quando a gente faz amizade... ou quando a gente bate. Eu prefiro amizade.'];
      f.met_ze = 1;
      await W.shop('ze', [['paodequeijo', 8], ['guarana', 6], ['cha', 14], ['cocada', 20]], hello);
    } },
    u: { type: 'warp', to: 'costuraria2', at: 'd', floor: '-' },
    i: { type: 'pickup', kind: 'item', id: 'pacoca' },
    q: { type: 'pickup', kind: 'gold', n: 20, where: 'num carretel vazio' },
    m: { type: 'pickup', kind: 'mem', id: 'foto' },
    x: { type: 'enemy', enemy: 'botao' },
    y: { type: 'enemy', enemy: 'meia' },
    g: { type: 'boss', draw: 'agulha', boss: 'agulha', hideIf: f => f.agulha === 'killed', talk: async W => {
      if (W.f.agulha === 'spared') return say('agulha', ['Que foi? Rasgou alguma coisa?', 'Volta aqui quando precisar de remendo. Eu não vou a lugar nenhum mesmo.', 'Ah, e diz pro Carretel que o chá tá pronto.']);
    } }
  },
  trig: {
    '3': async W => {
      const f = W.f; if (f.met_carretel) return; f.met_carretel = 1;
      const c = W.ent('a'); W.p.dir = 'right';
      await say('carretel', ['Ôpa! Quem tá aí? Pelos fundos?!']);
      if (c) { await W.walkE(c, 11, 12, 140); await W.walkE(c, 11, 11, 140); }
      await say('carretel', ['Gente nova! E quentinha! E... com um álbum debaixo do braço?', 'Aqui é a Costuraria. Tudo que foi remendado e nunca buscado vem parar aqui.', 'Eu sou o Seu Carretel. Ajudante da Dona Agulha há sessenta anos. Sem aumento.']);
      await say('album', ['Seu Carretel! A Dona Agulha ainda tem aquela foto? A da formatura?']);
      await say('carretel', ['Tem. Ela guarda espetada na almofada de alfinete. Não deixa ninguém nem olhar.', 'Mas olha... ela anda esquisita. Desde que o tempo parou, ela costura o MESMO vestido todo dia.', 'E costurou a porta da frente. Diz que é pra ninguém mais ir embora sem avisar.', 'Ela fica atrás da cortina de botão. Três Botões Dourados abrem a cortina.']);
      await titaSay(W, ['Três botões. Tá. A gente acha.', '...Porta costurada. Que coisa triste.']);
      if (c) { await W.walkE(c, 11, 12, 140); await W.walkE(c, 27, 12, 140); }
    },
    '1': async W => {
      const f = W.f; if (f.agulha) return;
      W.p.dir = 'right';
      await say('agulha', ['Ora, ora. Uma brasa.', 'Faz quanto tempo que eu não vejo uma brasa?', 'Trinta anos costurando a mesma barra de vestido. Trinta anos.', 'E ninguém nunca veio buscar.', 'Esse seu calor... daria pra esquentar meus dedos de novo.']);
      await titaSay(W, ['Ela não é má! Ela só tá... com frio. Conversa com ela!']);
      await say('agulha', 'Não se mexe. Vai ser só uma picadinha.');
      const r = await bossResult(W, 'agulha', await W.battle('agulha'));
      await AREAS.costuraria.afterBoss(W, r);
    }
  },
  async afterBoss(W, r) {
    if (r === 'kill') {
      await say('narr', ['(A Dona Agulha vira um montinho de cinza prateada.)', '(Da almofada de alfinete, uma fotografia escorrega pro chão.)']);
      await giveRetrato(W, 'r2');
      await say('narr', ['(Lá longe, a linha da porta da frente afrouxa sozinha e cai.)']);
      await titaSay(W, ['...', '...Ela só queria terminar o vestido.']);
      return;
    }
    await say('agulha', ['...Hmpf.', 'Senta aí. Não, não senta. Escuta.', 'Esse vestido aqui... não é de formatura. É o dos oitenta anos dela.', 'Ela encomendou, escolheu o tecido, veio provar duas vezes. A festa ia ser no salão da paróquia.', 'Aí ela parou de vir.', 'E eu fiquei aqui, refazendo a barra. Porque se a barra nunca ficar pronta... ninguém precisa dizer que ela não vem mais.']);
    await say('album', ['...Dona Agulha.']);
    await say('agulha', ['Eu sei, eu sei. Eu sei.', 'Toma. A da formatura. O primeiro vestido que eu fiz pra ela.', 'Cuida bem. Foto não se costura.']);
    await giveRetrato(W, 'r2');
    await say('agulha', ['E a porta... vai. Eu descosturo. Ponto por ponto.']);
    Sound.sfx('door'); FX.shake(2, 0.3);
    await say('narr', ['(Lá na frente da loja, a linha da porta se solta inteira, num fio só.)']);
    W.giveItem('brigadeiro', true);
    await titaSay(W, ['Você conseguiu! Ela até sorriu!', 'Lá fora é a Vila. Gente esquecida, mas gente.']);
  },
  hint: W => {
    const f = W.f;
    if (!f.cost_door) return [`Botões: ${f.cost_keys || 0} de 3.`, 'O Dedal dá um se você acertar as três adivinhas dele, seguidas.', 'Os outros dois estão lá em cima, no ateliê: um no fim do labirinto de costura, outro no bordado.'];
    if (!f.agulha) return ['Passando a cortina tem a Dona Agulha. Conversa antes de brigar, tá?'];
    return ['A porta da frente abriu! Lá fora é a Vila.'];
  },
  async enter(W, first) { if (first) await titaSay(W, ['A Costuraria! Cheirinho de chá e linha nova.']); }
};
// ateliê: andar de cima, escuro, com o labirinto de costura e o bordado
const LO_START = [[0, 0, 0], [0, 1, 1], [1, 0, 0]];
AREAS.costuraria2 = {
  name: 'O Ateliê', music: 'sew', theme: 'costuraria', dark: true, darkCol: 'rgba(10,4,16,0.9)', count: false, hazardTo: [4, 5],
  map: carve(42, 26, m => {
    m.f(2, 3, 6, 6); m.f(4, 3, 6, 3, '-'); m.s(5, 3, 'd'); m.s(2, 6, '|');
    m.grid(8, 3, mazeRows(13, 8, 7)); m.s(7, 4, '='); m.s(8, 4, '='); m.f(35, 17, 38, 20); m.s(34, 18, '='); m.s(37, 19, 'k'); m.s(38, 17, '|');
    m.f(3, 7, 4, 11); m.f(1, 12, 7, 22); m.pts([[1, 12], [7, 12]], '|'); m.s(4, 22, 'r');
    m.s(0, 22, '%'); m.s(0, 23, 'w');
  }),
  exits: {},
  after(W) {
    const f = W.f; if (!f.bordado_st) f.bordado_st = LO_START.map(r => r.slice());
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) {
      const e = W.mkEnt({ type: 'npc', draw: 'tear', o: f2 => ({ on: !!(f2.bordado || f2.bordado_st[y][x]) }), talk: async W2 => AREAS.costuraria2.tear(W2, x, y) }, 2 + x * 2, 14 + y * 2);
      e.uid = W.key + ':tear' + x + y; W.ents.push(e);
    }
  },
  async tear(W, x, y) {
    const f = W.f; if (f.bordado) return say('narr', '(O bordado está completo: nove florzinhas. Igual ao da toalha de mesa da vó.)');
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < 3 && b < 3) f.bordado_st[b][a] ^= 1; }
    Sound.sfx('switch');
    if (f.bordado_st.every(r => r.every(v => v))) {
      f.bordado = 1; Sound.sfx('solve'); Ach.give('bordado'); FX.doFlash('255,200,230', 0.3);
      await say('narr', ['(As nove florzinhas se completam ao mesmo tempo.)', '(Do meio do bordado, um Botão Dourado cai no chão, tlim.)']);
      f.cost_keys = (f.cost_keys || 0) + 1; Sound.sfx('item'); if (f.cost_keys >= 3) Ach.give('botoes');
      await say('narr', `(Você pegou um Botão Dourado! (${f.cost_keys}/3))`);
    }
  },
  ents: {
    d: { type: 'warp', to: 'costuraria', at: 'u', floor: '-' },
    k: { type: 'pickup', kind: 'key' },
    w: { type: 'pickup', kind: 'gold', n: 25, where: 'costuradas na barra de uma cortina' },
    r: { type: 'sign', draw: 'placa', text: ['(Um bilhete preso num bastidor:)', '("Bordado de flor: cada ponto que eu dou mexe nos vizinhos de cima, de baixo e dos lados."', '("Só fica pronto quando as nove florzinhas aparecem juntas. — A.")'] }
  },
  onStep(W, c, tx, ty) { if (tx === 34 && ty === 18 && !W.f.alf_ok) { W.f.alf_ok = 1; if (!W.f.pins) Ach.give('alfinete'); } },
  hint: W => {
    const f = W.f;
    if (!f.bordado) return ['O bastidor do sul: cada florzinha que você mexe vira as vizinhas também.', 'Dá pra fazer com cinco pontos. Pensa antes de sair mexendo.'];
    return ['O labirinto de costura leva ao outro botão. Pisa SÓ na costura amarela.', 'Tá escuro, então vai devagar. Beco sem saída é normal. Volta e tenta outro lado.'];
  },
  async enter(W, first) { if (first) await titaSay(W, ['Que escuro... E o chão é TODO alfinete.', 'Só a costura amarelinha é segura. Eu brilho um pouco, fica perto.']); }
};
