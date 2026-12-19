'use strict';
// ================= ÁREAS: mapas, personagens, puzzles e roteiro =================
// Legenda: veja world.js. Os mapas são montados com mkMap (borda de parede + chão) e retoques por coordenada.
function mkMap(w, h, fn) {
  const g = [];
  for (let y = 0; y < h; y++) { const r = []; for (let x = 0; x < w; x++) r.push((x === 0 || y <= 1 || x === w - 1 || y === h - 1) ? '#' : '.'); g.push(r); }
  const api = {
    s(x, y, c) { if (y >= 0 && y < h && x >= 0 && x < w) g[y][x] = c; },
    f(x0, y0, x1, y1, c) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) api.s(x, y, c); },
    v(x, y0, y1, c = '#') { api.f(x, y0, x, y1, c); },
    h(y, x0, x1, c = '#') { api.f(x0, y, x1, y, c); },
    pts(list, c) { for (const [x, y] of list) api.s(x, y, c); },
    grid(x0, y0, rows) { rows.forEach((r, y) => r.split('').forEach((c, x) => api.s(x0 + x, y0 + y, c))); }
  };
  fn(api); return g.map(r => r.join(''));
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
// resultado padrão de chefe
async function bossResult(W, key, r) { const f = W.f; if (r === 'kill') { f[key] = 'killed'; W.removeBoss(); } else f[key] = 'spared'; return r; }

const AREAS = {};

// ===================================================== 1. SÓTÃO
AREAS.sotao = {
  name: 'Sótão Profundo', music: 'attic', theme: 'sotao',
  map: [
    '######################',
    '######################',
    '#o.|....c....|...#...#',
    '#..........e.....%.w.#',
    '#.b..............#...#',
    '#....,,,,,,......#####',
    '#....,,,,,,.....S....#',
    '#....,,_,,,..........#',
    '#..x.,,,,,,...x......#',
    '#....,,,,,,......._..#',
    '#o..........P.......o#',
    '##########TT##########',
    '##########vv##########'
  ],
  exits: { v: { to: 'costuraria', at: '<' } },
  doors: {
    T: {
      style: 'tralha', open: f => !!f.sotao_ok,
      on: async W => { await say('narr', ['(Uma pilha de tralha bloqueia a escada: caixas, um abajur, uma bicicleta sem roda...)', '(Tem duas placas de metal no chão. Parece que alguma coisa pesada precisa ficar em cima delas.)']); await titaSay(W, `Empurra as caixas! É só andar contra elas. Elas são mais leves do que parecem.`); }
    }
  },
  ents: {
    b: { type: 'sign', draw: 'bau', text: ['(O baú da vó. Tem um adesivo velho na tampa:)', '(RÁDIO SAUDADE — 98,1 FM)', '(Está trancado.)'] },
    c: { type: 'sign', draw: 'relogio', text: ['(Um relógio de pé, coberto de teias.)', '(Os ponteiros estão parados... às 11:59.)', '(Você jura que ouviu um "tique".)'] },
    e: { type: 'sign', draw: 'espelho', text: ['(Um espelho embaçado.)', '(Você se vê... e uma brasinha acesa no meio do peito.)'] },
    x: { type: 'push', text: ['(Uma caixa de papelão escrita "NATAL". Dá pra empurrar.)'] },
    w: { type: 'pickup', kind: 'page', id: 'p1' }
  },
  onPush(W) {
    const f = W.f, pd = W.platesDone(); if (f.sotao_ok || pd.on < pd.tot) return;
    return (async () => {
      f.sotao_ok = true; Sound.sfx('solve'); FX.shake(3, 0.3); Ach.give('caixas');
      await say('narr', ['(CLUNC! As placas afundam.)', '(Com um barulhão, a pilha de tralha escorrega pro lado e libera a escada!)']);
      await titaSay(W, 'Faxina feita! A vó ia ficar orgulhosa. Bora descer!');
    })();
  },
  hint: W => W.f.sotao_ok ? ['A escada tá livre! Lá embaixo é a Costuraria.'] : ['Tem duas placas no chão e duas caixas.', 'Caixa em cima de placa = escada livre. Matemática de sótão.', 'Ah, e aquele pedaço da parede ali do lado... tá meio torto, né?'],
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
    await tita(['Só tem um jeito: a Torre do Relógio, lá no fim do Avesso.', 'O Pêndulo mora lá. Foi ele que parou o tempo daqui.', 'Mas olha: as coisas aqui estão com frio. E coisa com frio... quer calor.', 'Elas vão tentar pegar o seu. Não é maldade. É saudade.']);
    await tita(['Deixa eu te mostrar como se conversa por aqui. Ó, um Novelo!']);
    const r = await W.battle('novelo');
    if (r === 'kill') await tita(['...Ah.', 'Ele virou cinza.', '...Eu disse CONVERSAR. Mas... tudo bem. A gente vai aprendendo.']);
    else await tita(['Viu só? Ele só queria um pouco de atenção.', 'Lembra: GESTO pra conversar, CALMA quando a pessoa estiver tranquila.', `E na hora do aperto, segura o ${KEY.run}. Sua brasa encolhe e fica mais difícil de acertar.`]);
    await tita(['Aquela lareirinha ali guarda o seu calor. Toque nela pra SALVAR.', 'A escada pra descer tá lá embaixo, mas... tá cheia de tralha. Típico de sótão.']);
    f.intro = true; f.tita = true; W.titaLock = false;
  }
};

// ===================================================== 2. COSTURARIA
AREAS.costuraria = {
  name: 'Costuraria', music: 'sew', theme: 'costuraria', hazardTo: [10, 6],
  map: [
    '########################################',
    '########################################',
    '#o..|..n...#+++++++++++++++++#.1.....|.#',
    '#.S........#++=====++++++++++#.1.......#',
    '#.......z..#++=+++=++++====++#.1..o....#',
    '#..........#++=+++=++++=++=++#.1.......#',
    '<....P......===+++=++++=++===D.1.......>',
    '<...........=+++++=++++=+++++#.1...g...>',
    '#.....a....#++++++======+++++#.1.......#',
    '#o.i......o#++++++=++++++++++#.1..o....#',
    '####%#######+++k===++++++++++#.1.......#',
    '#...j...q..#+++++++++++++++++#.1...m..|#',
    '#..........#+++++++++++++++++#.1.......#',
    '########################################'
  ],
  exits: { '<': { to: 'sotao', at: 'v' }, '>': { to: 'vila', at: '<' } },
  doors: {
    D: {
      style: 'curtain', open: f => !!f.cost_door,
      on: async W => {
        const f = W.f, n = f.cost_keys || 0;
        if (n >= 3) { await say('narr', ['(Uma cortina costurada com três casas de botão.)', '(Você encaixa os três Botões Dourados.)']); Sound.sfx('door'); f.cost_door = true; await say('narr', '(A cortina se abre!)'); await titaSay(W, 'Costura perfeita!'); }
        else await say('narr', ['(Uma cortina costurada, dura feito porta.)', `(Tem três casas de botão vazias. Você tem ${n}.)`]);
      }
    }
  },
  ents: {
    a: { type: 'npc', draw: 'carretel', who: 'carretel', talk: async W => {
      const f = W.f;
      if (await deliver(W, 'carretel')) return;
      if (f.agulha && !W.hasKey('linha') && !f.linha_dada) {
        f.linha_dada = 1;
        if (f.agulha === 'spared') await say('carretel', ['Ela tá até cantarolando! Faz anos que eu não ouço isso.', 'Toma, leva essa Linha Forte. Linha encerada, aguenta até pipa brava.', 'Vai que você encontra alguém precisando de um fio.']);
        else await say('carretel', ['...Cadê ela?', '...Por que tá cheirando a cinza aqui?', '...Leva essa linha. Eu não tenho mais pra quem enrolar.']);
        return W.giveKey('linha', true);
      }
      if (f.agulha === 'spared') return say('carretel', ['Obrigado, brasinha. A Costuraria tá mais quentinha.']);
      if (f.agulha === 'killed') return say('carretel', ['...']);
      if (!f.talk_carretel) { f.talk_carretel = true; return say('carretel', ['Ôpa! Gente nova! E quentinha!', 'Aqui é a Costuraria. Tudo que foi remendado e nunca buscado vem parar aqui.', 'Quem manda no pedaço é a Dona Agulha. Ela fechou a passagem com uma cortina de botão.', 'Dizem que ela perdeu três Botões Dourados por aí. Vai que você acha?', 'Ah, e o chão do ateliê é CHEIO de alfinete. Anda só em cima da costura!']); }
      return say('carretel', [`Achou os botões? Já tem ${f.cost_keys || 0}.`, 'Um tá no meio do ateliê. Outro... o Dedal vive se gabando que sabe onde tá.']);
    } },
    n: { type: 'npc', draw: 'dedal', who: 'dedal', talk: async W => {
      const f = W.f;
      if (f.dedal_btn) return say('dedal', U.pick([['Sou um dedal. Protejo dedos.', 'Ninguém mais me usa, então eu protejo... o ar.'], ['Sabia que mariposa come roupa? Fica de olho na sua amiga aí.']]));
      await say('dedal', ['Sou um dedal. Protejo dedos.', 'E guardo um Botão Dourado! Achei rolando por aí.', 'Mas só dou pra quem acertar a minha adivinha.']);
      const c = await ask('dedal', 'O que é, o que é: tem dente, mas não morde?', ['Agulha', 'Pente', 'Botão', 'Tesoura']);
      if (c === 1) { f.dedal_btn = 1; await say('dedal', ['PENTE! Acertou!', 'Toma, é seu. Dedal de palavra.']); f.cost_keys = (f.cost_keys || 0) + 1; Sound.sfx('item'); if (f.cost_keys >= 3) Ach.give('botoes'); await say('narr', `(Você ganhou um Botão Dourado! (${f.cost_keys}/3))`); }
      else { Sound.sfx('wrong'); await say('dedal', ['Errrrou! Pensa mais um pouquinho. Eu não vou fugir. Eu sou um dedal.']); }
      if (f.tita && !f.dedal_tita) { f.dedal_tita = 1; await tita('Ele disse que mariposa come roupa? EU NÃO COMO ROUPA. Mais.'); }
    } },
    z: { type: 'npc', draw: 'zelampiao', who: 'ze', scale: 2, talk: async W => {
      const f = W.f;
      const hello = f.met_ze ? null : ['Opa! Zé Lampião, às ordens. Iluminando o Avesso desde mil novecentos e lá vai pedrada.', 'Vendo uns quitutes. Aceito fichas. As coisas por aqui largam ficha quando a gente faz amizade... ou quando a gente bate. Eu prefiro amizade.'];
      f.met_ze = 1;
      await W.shop('ze', [['paodequeijo', 8], ['guarana', 6], ['cha', 14], ['cocada', 20]], hello);
    } },
    i: { type: 'pickup', kind: 'item', id: 'pacoca' },
    k: { type: 'pickup', kind: 'key', floor: '=' },
    j: { type: 'pickup', kind: 'key' },
    q: { type: 'pickup', kind: 'gold', n: 20, where: 'num carretel vazio' },
    m: { type: 'pickup', kind: 'mem', id: 'foto' },
    x: { type: 'enemy', enemy: 'botao' },
    y: { type: 'enemy', enemy: 'meia' },
    g: { type: 'boss', draw: 'agulha', boss: 'agulha', hideIf: f => f.agulha === 'killed', talk: async W => {
      if (W.f.agulha === 'spared') return say('agulha', ['Que foi? Rasgou alguma coisa?', 'Volta aqui quando precisar de remendo. Eu não vou a lugar nenhum mesmo.', 'Ah, e diz pro Carretel que o chá tá pronto.']);
    } }
  },
  onStep(W, c, tx, ty) { if (tx === 28 && ty === 6 && !W.f.pins && !W.f.alf_ok) { W.f.alf_ok = 1; Ach.give('alfinete'); } },
  trig: {
    '1': async W => {
      const f = W.f; if (f.agulha) return;
      W.p.dir = 'right';
      await say('agulha', ['Ora, ora. Uma brasa.', 'Faz quanto tempo que eu não vejo uma brasa?', 'Trinta anos costurando a mesma barra de vestido. Trinta anos.', 'E ninguém nunca veio buscar.', 'Esse seu calor... daria pra esquentar meus dedos de novo.']);
      await titaSay(W, ['Ela não é má! Ela só tá... com frio. Conversa com ela!']);
      await say('agulha', 'Não se mexe. Vai ser só uma picadinha.');
      const r = await bossResult(W, 'agulha', await W.battle('agulha'));
      if (r === 'kill') await titaSay(W, ['...', '...Ela só queria terminar o vestido.']);
      else { await say('agulha', ['Hmpf.', 'Toma. Pra viagem. Não vai passar frio por aí.']); W.giveItem('brigadeiro', true); await titaSay(W, ['Você conseguiu! Ela até sorriu!', 'Lá na frente é a Vila. Tem gente lá! Gente esquecida, mas gente.']); }
    }
  },
  hint: W => {
    const f = W.f;
    if (!f.cost_door) return [`Botões: ${f.cost_keys || 0} de 3.`, 'Um tá no meio dos alfinetes, seguindo a costura. Outro tá com o Dedal, ele adora uma adivinha.', 'E o terceiro... olha bem as paredes aqui da entrada. Tem uma meio torta.'];
    return ['Passando a cortina tem a Dona Agulha. Conversa antes de brigar, tá?'];
  },
  async enter(W, first) { if (first) await titaSay(W, ['A Costuraria! Cuidado com os alfinetes no chão.', 'Tá vendo a costura brilhando? Pisa SÓ nela.']); }
};

// ===================================================== 3. VILA ESQUECIDA (cidade)
AREAS.vila = {
  name: 'Vila Esquecida', music: 'vila', theme: 'vila',
  map: mkMap(44, 22, m => {
    m.f(1, 2, 42, 4, '#');
    m.s(6, 4, 'h'); m.s(17, 4, 'u'); m.s(29, 4, 'q');
    m.s(0, 11, '<'); m.s(0, 12, '<');
    m.f(36, 5, 42, 10, '#'); m.f(36, 13, 42, 18, '#'); m.s(43, 11, '>'); m.s(43, 12, '>');
    m.f(18, 9, 22, 11, '$'); m.pts([[16, 8], [24, 8], [16, 12], [24, 12]], 'o');
    m.f(2, 14, 8, 17, '"'); m.f(26, 14, 33, 17, '"'); m.f(11, 6, 14, 7, '"');
    m.f(9, 11, 15, 11, ','); m.f(25, 11, 35, 11, ','); m.f(20, 12, 20, 18, ','); m.f(20, 5, 20, 8, ',');
    m.pts([[3, 6], [33, 6], [12, 16], [31, 14], [4, 14], [35, 17]], '|');
    m.pts([[9, 5], [25, 5], [14, 18], [28, 18]], 'o');
    m.f(1, 19, 42, 20, '#'); m.f(19, 20, 23, 20, '.'); m.s(21, 19, '%');
    m.s(10, 7, 'S'); m.s(2, 9, 'r'); m.s(12, 10, 'f'); m.s(27, 7, 'c'); m.s(14, 14, 'y'); m.s(30, 11, 'b');
    m.s(37, 11, 'd'); m.s(37, 12, 't'); m.s(34, 9, 'n');
    m.s(5, 14, 'p'); m.s(23, 16, 'g'); m.s(34, 15, 'i'); m.s(19, 20, 'w'); m.s(23, 20, 'x');
  }),
  exits: { '<': { to: 'costuraria', at: '>' }, '>': { to: 'estacao', at: '<' } },
  ents: {
    h: { type: 'warp', to: 'vila_loja', at: 'v', draw: 'portaCasa', sign: 'LOJA', col: '#7a2e3e' },
    u: { type: 'warp', to: 'vila_correio', at: 'v', draw: 'portaCasa', sign: 'CORREIO', col: '#2a4a8a' },
    q: { type: 'warp', to: 'vila_prefeitura', at: 'v', draw: 'portaCasa', sign: 'PREFEITURA', col: '#5a4a2a' },
    r: { type: 'sign', draw: 'placa', text: ['(VILA ESQUECIDA)', '(População: quem ficou.)', '(Alguém riscou embaixo: "e quem chegou também, sejam bem-vindos!")'] },
    f: { type: 'npc', draw: 'filtro', who: 'filtro', talk: async W => {
      const f = W.f, n = (Save.d.pages || []).length;
      if (!f.filtro1) { f.filtro1 = 1; return say('filtro', ['Senta, senta. Água fresquinha? Não? Tudo bem, eu sou só um filtro de barro mesmo.', 'Eu sei todas as histórias dessa vila. Quer ouvir a melhor?', 'Há muito tempo, uma menina vinha pra cá pela portinha do sótão.', 'Ela brincava com todo mundo. Escrevia tudo num diário de capa amarela.', 'Um dia ela cresceu. E a porta ficou pequena demais.', 'Dizem que as páginas do diário dela ficaram espalhadas pelo Avesso inteiro.']); }
      if (n >= PAGE_COUNT) return say('filtro', ['Você achou todas as páginas?!', 'Então a menina... deixou alguma coisa pra trás. Na Torre do Relógio.', 'Uma porta do tamanho de uma criança. Vai lá. Ela ia gostar.']);
      return say('filtro', [`Já achou ${n} página${n === 1 ? '' : 's'} do diário? Faltam ${PAGE_COUNT - n}.`, 'A menina gostava de esconder coisa atrás de parede falsa. Parede que parece parede, mas não é.']);
    } },
    c: { type: 'npc', draw: 'chaleira', who: 'chaleira', talk: async W => {
      const f = W.f;
      if (!f.domino) return say('chaleira', ['Fiiiiu! Você ficou sabendo? Os DOMINÓS fecharam a rua de novo!', 'Eles brigam pra decidir quem fica na frente da fila. Toda santa semana.', 'Ouve o que cada um tem pra dizer. Aí você organiza. Eles só deitam quando a fila tá certa.']);
      return say('chaleira', U.pick([
        ['Fiiiiu! Fofoca quentinha: dizem que no parque tem um carrossel que não gira há décadas.', 'E que o Seu Mola mora numa caixa lá. SURPRESA. Ele adora essa palavra.'],
        ['Você conhece a Dona Traça? Da biblioteca? Ela é avó de uma mariposa que sumiu atrás de uma luz...', '...Ué. Essa mariposa aí do seu lado não é ela não?'],
        ['O Selo do correio tá desesperado. Tem um malote cheio de carta que nunca foi entregue.', 'Carteiro bom faz falta, viu?'],
        ['Fiiiiu! Eu fervo de tanta novidade. Volta depois que eu te conto mais.']
      ]));
    } },
    y: { type: 'npc', draw: 'ioio', who: 'ioio', talk: async W => {
      const f = W.f;
      if (!f.ioio) { f.ioio = 1; await say('ioio', ['Quer ver um truque? Olha! Vai e VOLTA!', 'Ninguém aprecia um bom vai-e-volta hoje em dia.', 'Toma, ganhei isso na feira e não gosto de rosa.']); return W.giveItem('pipoca', true); }
      return say('ioio', U.pick([['Vai... e volta! Vai... e volta!'], ['A Pipa tá presa naquela árvore faz um tempão. Ela diz que a linha dela arrebentou.'], ['Minha mãe dizia que quem vai sempre volta. Igual eu!']]));
    } },
    b: { type: 'npc', draw: 'bola', who: 'bola', talk: async W => {
      const f = W.f;
      if (f.bola) return say('bola', ['BOING! BOING! Obrigada! Eu tô redondinha!']);
      await say('bola', ['Oi... eu sou uma bola. Era. Agora eu só... fico aqui. Murcha.', 'Ninguém joga bola murcha.']);
      const c = await ask('narr', '(Seu peito tem ar quente. Bastante ar quente.)', ['Encher a bola', 'Deixar']);
      if (c !== 0) return;
      f.bola = 1; Sound.sfx('boing'); FX.shake(2, 0.2);
      await say('narr', '(Você sopra seu ar quentinho na válvula. Fffffff...)');
      await say('bola', ['BOING!!', 'EU TÔ CHEIA! EU QUICO! OLHA, EU QUICO!', 'Toma, achei isso debaixo de um sofá. É seu!']);
      W.gold(25); Sound.sfx('coin'); await say('narr', '(Você ganhou 25 fichas.)');
    } },
    d: { type: 'npc', draw: 'domino', who: 'duque', o: () => ({ n: 2 }), hideIf: f => f.domino, talk: W => AREAS.vila.domino(W, 'duque') },
    t: { type: 'npc', draw: 'domino', who: 'terno', o: () => ({ n: 3 }), hideIf: f => f.domino, talk: W => AREAS.vila.domino(W, 'terno') },
    n: { type: 'npc', draw: 'domino', who: 'quina', o: () => ({ n: 5 }), hideIf: f => f.domino, talk: W => AREAS.vila.domino(W, 'quina') },
    p: { type: 'npc', draw: 'pipa', who: 'pipa', oy: -46, noShadow: true, o: () => ({ stuck: true }), showIf: f => !f.pipa, talk: async W => {
      const f = W.f;
      if (!W.hasKey('linha')) return say('pipa', ['Ei! Aqui em cima! Na árvore!', 'Eu sou a Pipa. Eu VOAVA. Aí minha linha arrebentou e eu enganchei aqui.', 'Se alguém tivesse uma linha forte... eu voltava pro céu!']);
      await say('pipa', ['Isso aí é uma LINHA FORTE?!']);
      const c = await ask('narr', '(Dar a Linha Forte pra Pipa?)', ['Dar', 'Agora não']);
      if (c !== 0) return;
      W.takeKey('linha'); f.pipa = 1; Sound.sfx('solve');
      await say('narr', '(Você amarra a linha nova na Pipa. Ela dá um puxão... e se solta do galho!)');
      await say('pipa', ['LIVRE! EU TÔ LIVRE!', 'Valeu! Vou atrás de vento bom, lá pros lados do parque!', 'Se eu enganchar de novo... você me acha, né? Tchau!']);
      W.refresh();
    } },
    g: { type: 'pickup', kind: 'gold', n: 15, where: 'na grama' },
    i: { type: 'pickup', kind: 'item', id: 'cocada' },
    w: { type: 'pickup', kind: 'page', id: 'p2' },
    x: { type: 'pickup', kind: 'gold', n: 30, where: 'num cofre enferrujado' }
  },
  async domino(W, who) {
    const f = W.f;
    const clue = { duque: ['Eu sou o Duque. Dois pontinhos, muito prazer.', 'Escuta: eu NÃO fico do lado da Quina. Ela pisa no meu pé.'], terno: ['Terno. Três pontos. Eu sou o do meio da família, sabe? Fico em qualquer lugar.', 'Só quero que essa fila ande logo.'], quina: ['Quina! Cinco pontos! A mais bonita da caixa!', 'Mas a PRIMEIRA da fila? Eu? Nunca. Morro de vergonha de ir na frente.'] };
    await say(who, clue[who]); f['dom_' + who] = 1;
    if (!(f.dom_duque && f.dom_terno && f.dom_quina)) return say('narr', '(Os dominós começam a discutir de novo. Talvez você precise ouvir todos eles.)');
    const order = ['2 · 3 · 5', '2 · 5 · 3', '3 · 2 · 5', '3 · 5 · 2', '5 · 2 · 3', '5 · 3 · 2'];
    const c = await ask('narr', '(Organizar a fila? Do primeiro ao último:)', [...order, 'Deixar']);
    if (c === 6 || c == null) return;
    if (c !== 0) { Sound.sfx('wrong'); return say('narr', ['(Os dominós se arrumam... e começam a reclamar na hora.)', '("ELA PISOU NO MEU PÉ!" "EU NÃO VOU NA FRENTE!")', '(Eles se espalham de novo.)']); }
    for (let i = 0; i < 3; i++) { Sound.sfx('thud'); FX.shake(2, 0.1); await wait(0.25); }
    f.domino = 1; Ach.give('domino'); Sound.sfx('solve');
    await say('narr', ['(Os três se alinham perfeitamente... e TLEC, TLEC, TLEC!)', '(Deitam um em cima do outro, satisfeitos. A rua está livre!)']);
    W.refresh();
    await titaSay(W, 'Efeito dominó! Pro leste é a Estação Fantasma.');
  },
  hint: W => {
    const f = W.f;
    if (!f.domino) return ['Os dominós tão bloqueando a saída pro leste.', 'Conversa com os três. Cada um tem uma manha. Aí você monta a fila certinha.'];
    if (!f.pipa && W.hasKey('linha')) return ['A Pipa lá na árvore precisa de linha... e você tem uma!'];
    return ['Essa vila é cheia de gente pra conversar. E tem loja, correio, prefeitura...', 'Ah, ouvi dizer que tem um cofre escondido atrás da muralha do sul.'];
  },
  async enter(W, first) { if (first) await titaSay(W, ['Uma VILA! Com casinha, praça e tudo!', 'Aqui moram as coisas que foram esquecidas juntas. Tipo vizinhos.', 'Bora conhecer todo mundo! Fofoca também esquenta.']); }
};
// interiores da vila
function interior(name, music, build) { return { name, music, theme: 'interior', count: false, map: mkMap(12, 9, m => { m.s(5, 8, 'v'); m.s(6, 8, 'v'); build(m); }) }; }
AREAS.vila_loja = Object.assign(interior('Lojinha do Cofrinho', 'vila', m => { m.pts([[2, 2], [9, 2]], '|'); m.pts([[2, 4], [3, 4], [8, 4], [9, 4]], 'o'); m.f(4, 5, 7, 6, ','); m.s(5, 3, 'a'); m.s(10, 6, 'g'); }), {
  exits: { v: { to: 'vila', at: 'h' } },
  ents: {
    a: { type: 'npc', draw: 'cofrinho', who: 'cofrinho', scale: 2, talk: async W => {
      const f = W.f; const hello = f.met_cof ? null : ['Oinc! Bem-vindo à Lojinha do Cofrinho!', 'Eu guardo moedinha desde que me deram de presente de batizado. Agora eu VENDO coisa!', 'Aceito fichas. Só fichas. Não aceito promessa.']; f.met_cof = 1;
      await W.shop('cofrinho', [['pipoca', 6], ['algodao', 8], ['picole', 10], ['bolinho', 18], ['pamonha', 26]], hello);
    } },
    g: { type: 'pickup', kind: 'gold', n: 8, where: 'embaixo do tapete' }
  }
});
AREAS.vila_correio = Object.assign(interior('Correio do Avesso', 'vila', m => { m.pts([[2, 2], [9, 2]], 'o'); m.pts([[3, 2], [8, 2]], '|'); m.f(3, 5, 8, 6, ','); m.s(6, 3, 'a'); }), {
  exits: { v: { to: 'vila', at: 'u' } },
  ents: {
    a: { type: 'npc', draw: 'selo', who: 'selo', talk: async W => {
      const f = W.f;
      if (f.cartas_ok) return say('selo', ['Carteiro honorário! Todas as cartas entregues! Eu tô colando de felicidade!']);
      if (W.hasKey('cartas')) { const n = Object.keys(CARTAS).filter(k => f['carta_' + k]).length; return say('selo', [`${n} de 5 entregues! Continua!`, 'Carretel na Costuraria. Radinho na Estação. Gato no Beco. Pinguim lá no quintal gelado. E a Ampulheta... na Torre.']); }
      await say('selo', ['Ai, que bom, um cliente! Faz trinta anos que ninguém aparece.', 'Eu sou o Selo. Colei em mil cartas. Mas essas aqui... nunca saíram do correio.', 'Cinco cartas! Pra gente que mora espalhada pelo Avesso inteiro.']);
      const c = await ask('selo', 'Você entregaria pra mim? Eu não tenho perninha.', ['Entrego!', 'Agora não']);
      if (c !== 0) return say('selo', 'Tudo bem... eu espero. Eu sou bom em esperar. Sou um selo.');
      await say('selo', ['OBRIGADO! Toma o malote!', 'Carretel, Radinho, Gato, Pinguim e Ampulheta. É só conversar com eles.']);
      await W.giveKey('cartas', true);
    } }
  }
});
AREAS.vila_prefeitura = Object.assign(interior('Prefeitura', 'vila', m => { m.pts([[2, 2], [9, 2]], '|'); m.pts([[3, 4], [8, 4]], 'o'); m.f(4, 3, 7, 6, ','); m.s(6, 3, 'a'); m.s(2, 6, 'g'); }), {
  exits: { v: { to: 'vila', at: 'q' } },
  ents: {
    a: { type: 'npc', draw: 'bussola', who: 'bussola', talk: async W => {
      const f = W.f;
      if (!f.bus1) { f.bus1 = 1; await say('bussola', ['Bem-vindo à Prefeitura! Eu sou a Prefeita Bússola. Eu sempre sei pra onde ir.', 'Quer dizer... eu SABIA. Desde que o Pêndulo parou o tempo, eu só fico girando.', 'O Avesso é assim: oeste é o sótão, de onde todo mundo chega. Leste é a Torre do Relógio.', 'Entre um e outro: a Estação, o Parque, o Beco, o Quintal, a Biblioteca e a Cozinha.', 'Se você for até a Torre... diz pro Pêndulo que a gente sente falta do tique-taque.']); }
      if (f.domino && !f.bus_premio) { f.bus_premio = 1; await say('bussola', ['Você organizou os dominós! A rua tá livre!', 'Em nome da Vila Esquecida, receba essa recompensa pela ordem pública.']); W.gold(30); Sound.sfx('coin'); return say('narr', '(Você ganhou 30 fichas.)'); }
      return say('bussola', U.pick([['Norte, sul, leste... Ai, tô girando de novo.'], ['A vila tem 9 moradores fixos e 1 Pipa presa numa árvore. Censo atualizado.'], ['Dizem que quem acha todas as páginas do diário encontra a Nina. Lenda local.']]));
    } },
    g: { type: 'pickup', kind: 'item', id: 'bolinho' }
  }
});

// ===================================================== 4. ESTAÇÃO FANTASMA
const ANT_LINK = [[0, 1], [1, 2], [2, 0]]; // girar uma antena gira a vizinha também
AREAS.estacao = {
  name: 'Estação Fantasma', music: 'radio', theme: 'estacao',
  map: mkMap(46, 15, m => {
    m.v(13, 2, 13); m.s(13, 6, '.'); m.s(13, 7, '.');
    m.v(31, 2, 13); m.s(31, 6, 'D'); m.s(31, 7, 'D');
    m.s(0, 6, '<'); m.s(0, 7, '<'); m.s(45, 6, '>'); m.s(45, 7, '>');
    m.h(11, 1, 12); m.s(6, 11, '%');
    m.f(14, 11, 30, 11, '~'); m.f(1, 9, 12, 9, '~');
    m.pts([[11, 2], [2, 10], [15, 12], [29, 12], [37, 3]], 'o');
    m.pts([[6, 2], [19, 4], [25, 4], [41, 2], [41, 13]], '|');
    m.s(4, 3, 'S'); m.s(8, 8, 'a'); m.s(10, 4, 'b'); m.s(22, 2, 'r');
    m.s(17, 8, 'j'); m.s(22, 8, 'k'); m.s(27, 8, 'l');
    m.s(16, 5, 'x'); m.s(28, 6, 'y'); m.s(20, 12, 'x'); m.s(14, 13, 'i'); m.s(30, 13, 'm');
    m.s(3, 12, 'w'); m.s(10, 12, 'q');
    m.f(34, 2, 34, 13, '1'); m.s(39, 7, 'g'); m.s(44, 12, 'n');
  }),
  exits: { '<': { to: 'vila', at: '>' }, '>': { to: 'parque', at: '<' } },
  doors: { D: { style: 'studio', open: f => !!f.radio_ok, on: async W => { await say('narr', ['(A porta do estúdio. Uma luz vermelha pisca: NO AR.)', '(Trancada. Talvez aquele painel de sintonia...)']); } } },
  init(W) { const f = W.f; if (!f.ant) f.ant = [0, 2, 3]; },
  rot(W, i) {
    const f = W.f; if (f.antenas) return say('narr', '(A antena está firme, apontando pro leste. Sinal cheio!)');
    for (const k of ANT_LINK[i]) f.ant[k] = (f.ant[k] + 1) % 4;
    Sound.sfx('switch');
    if (f.ant.every(d => d === 1)) return (async () => { f.antenas = 1; Ach.give('antenas'); Sound.sfx('solve'); await wait(0.3); await say('narr', ['(As três antenas apontam pro leste ao mesmo tempo.)', '(BZZZT! O painel de sintonia acende lá dentro!)']); await titaSay(W, 'Sinal cheio! Agora é achar a rádio certa no painel.'); })();
  },
  ents: {
    a: { type: 'npc', draw: 'radinho', who: 'radinho', talk: async W => {
      if (await deliver(W, 'radinho')) return;
      if (W.f.dj === 'spared') return say('radinho', ['Ela voltou pro ar! E tá tocando música boa!', 'Até eu fiquei com a pilha cheia.']);
      if (!W.f.antenas) return say('radinho', ['Psst. As antenas lá na plataforma tão todas tortas.', 'Elas têm que apontar pro LESTE, pra Torre. Mas cuidado: são ligadas umas nas outras. Mexeu numa, a outra mexe junto.']);
      await say('radinho', ['Psst. Ei. Tá ouvindo? Ninguém tá ouvindo.', 'A DJ Estática vive trancada no estúdio. Só abre se alguém sintonizar a rádio favorita dela.', 'Era uma rádio de saudade... noventa e alguma coisa.', 'Minha memória é de pilha fraca. Desculpa.']);
    } },
    b: { type: 'npc', draw: 'controle', who: 'controle', talk: async W => { await say('controle', ['Ninguém nunca me acha.', 'Eu tava no sofá. EMBAIXO DA ALMOFADA.', 'O TEMPO TODO.']); } },
    j: { type: 'npc', draw: 'antenaObj', o: f => ({ dir: f.ant ? f.ant[0] : 0, ok: !!f.antenas }), talk: W => AREAS.estacao.rot(W, 0) },
    k: { type: 'npc', draw: 'antenaObj', o: f => ({ dir: f.ant ? f.ant[1] : 0, ok: !!f.antenas }), talk: W => AREAS.estacao.rot(W, 1) },
    l: { type: 'npc', draw: 'antenaObj', o: f => ({ dir: f.ant ? f.ant[2] : 0, ok: !!f.antenas }), talk: W => AREAS.estacao.rot(W, 2) },
    r: { type: 'npc', draw: 'painel', talk: async W => {
      if (W.f.radio_ok) return say('narr', '(O painel toca uma música antiga, baixinho.)');
      if (!W.f.antenas) return say('narr', ['(Um painel de sintonia enorme. Está mudo.)', '(Uma luzinha diz: SEM SINAL. VERIFIQUE AS ANTENAS.)']);
      const c = await ask('narr', '(O painel tem sinal! Qual frequência?)', ['88,8', '98,1', '104,7', 'Deixar']);
      if (c === 1) { Sound.sfx('save'); W.f.radio_ok = true; Ach.give('radio'); await say('narr', ['(Chhh... uma música antiga começa a tocar.)', '(Um CLIQUE vem da porta do estúdio.)']); await titaSay(W, 'Rádio Saudade! Como você sabia?'); }
      else if (c < 3) { Sound.sfx('zap'); await say('narr', '(Só chiado.)'); }
    } },
    n: { type: 'npc', draw: 'next', who: 'next', talk: async W => {
      const f = W.f;
      if (f.met_next) return say('next', U.pick([['Sempre tem um próximo.', 'Próximo chefe. Próximo jogo. Próximo você.'], ['Pode ir. Eu fico aqui vendo o show.', 'A DJ manda bem, né? Eu sei. Eu que fiz.'], ['Se achar um bug... finge que é feature.'], ['Já achou as páginas do diário? Eu escondi umas bem escondidas. Desculpa.']]));
      f.met_next = true;
      await say('next', ['Opa. Você me achou.', 'Eu sou o THE NEXT ONE.', 'Fui eu que montei esse lugar inteiro. Eu e uma quantidade irresponsável de café.', 'Cada coisa aqui embaixo saiu de algum canto da minha cabeça. A Tita, a DJ... até aquele Botão chato.']);
      if (f.tita) await say('tita', ['É ELE?!', 'Pede autógrafo! Pede autógrafo!']);
      const c = await ask('next', 'Não conta pra ninguém que eu tô aqui, beleza?', ['Valeu pelo jogo!', 'Tá difícil!']);
      await say('next', c === 0 ? ['...Valeu você por jogar.', 'Sério. Um jogo sem ninguém jogando é só uma coisa esquecida.'] : [`Hahaha. Segura o ${KEY.run} que a brasa encolhe.`, 'E tenta conversar. Quase ninguém aqui quer brigar de verdade.']);
      Ach.give('next'); W.giveItem('cafe', true);
    } },
    i: { type: 'pickup', kind: 'item', id: 'paodequeijo' },
    m: { type: 'pickup', kind: 'mem', id: 'fita' },
    w: { type: 'pickup', kind: 'page', id: 'p3' },
    q: { type: 'pickup', kind: 'gold', n: 25, where: 'num achados e perdidos' },
    x: { type: 'enemy', enemy: 'fita' },
    y: { type: 'enemy', enemy: 'antena' },
    g: { type: 'boss', draw: 'dj', boss: 'dj', hideIf: f => f.dj === 'killed', talk: async W => { if (W.f.dj === 'spared') return say('dj', ['—chhh— Ouvinte VIP no estúdio!', 'Essa próxima é pra você. Só pra você.']); } }
  },
  trig: {
    '1': async W => {
      const f = W.f; if (f.dj) return;
      W.p.dir = 'right';
      await say('dj', ['—CHHHHH— ALÔ, ALÔ, OUVINTES DO AVESSO!', 'Aqui é a DJ ESTÁTICA, tocando os sucessos que vocês ESQUECERAM!', 'Opa... temos um ouvinte AO VIVO no estúdio?!', 'Faz décadas que ninguém liga pro programa...', 'SEU CALOR VAI AQUECER MINHAS VÁLVULAS! VAMOS DE PEDIDO MUSICAL!']);
      await titaSay(W, ['Cuidado, o som dela EMPURRA! Segura firme!']);
      const r = await bossResult(W, 'dj', await W.battle('dj'));
      if (r === 'kill') await titaSay(W, ['...Silêncio.', 'Eu nunca tinha ouvido esse lugar tão quieto.']);
      else { await say('dj', ['Ei, ouvinte! Leva esse brinde da rádio!']); W.giveItem('bolo', true); await titaSay(W, 'Ela tem bom gosto musical, vai.'); }
    }
  },
  hint: W => {
    const f = W.f;
    if (!f.antenas) return ['As antenas da plataforma tão tortas. Elas têm que apontar todas pro leste.', 'Mas mexer numa mexe a vizinha! Vai testando. Paciência de rádio.'];
    if (!f.radio_ok) return ['Agora o painel tem sinal. Qual era a rádio favorita da vó? Tinha um adesivo... lá no sótão, lembra?'];
    return ['Passando o estúdio é o Parque. Dizem que é bonito. E meio assustador. Tipo palhaço.'];
  },
  async enter(W, first) { if (first) await titaSay(W, ['A Estação Fantasma. Tudo que já tocou e ninguém ouviu termina aqui.', 'Ouve esse chiado? É a DJ. Ela nunca sai do ar.']); }
};

// ===================================================== 5. PARQUE DE DIVERSÕES
const CAR_COR = { e: 'AZUL', f: 'VERMELHO', h: 'AMARELO', j: 'VERDE' };
const CAR_ORDEM = ['f', 'j', 'h', 'e']; // vermelho, verde, amarelo, azul
const CAR_COL = { e: '#3a8ad8', f: '#e84a4a', h: '#e8c23a', j: '#3ad88a' };
AREAS.parque = {
  name: 'Parque Parado', music: 'parque', theme: 'parque',
  map: mkMap(46, 20, m => {
    m.s(0, 9, '<'); m.s(0, 10, '<'); m.s(45, 9, '>'); m.s(45, 10, '>');
    m.v(36, 2, 18); m.s(36, 9, 'G'); m.s(36, 10, 'G');
    m.f(38, 2, 38, 18, '1');
    m.f(2, 12, 8, 14, '"'); m.f(26, 16, 34, 18, '"'); m.f(39, 14, 44, 18, '"');
    m.f(10, 9, 30, 10, ','); m.f(18, 11, 18, 15, ',');
    m.pts([[4, 3], [8, 3], [4, 16], [9, 16], [28, 13], [33, 8], [41, 3]], 'o');
    m.pts([[12, 3], [24, 3], [12, 17], [34, 3], [43, 16]], '|');
    m.h(17, 1, 10); m.v(11, 17, 18); m.s(5, 17, '%'); m.s(3, 18, 'q'); m.s(8, 18, 'i');
    m.s(6, 8, 'S'); m.s(18, 7, 'k'); m.pts([[16, 7], [17, 7], [19, 7], [20, 7], [17, 6], [18, 6], [19, 6]], 'z');
    m.s(14, 13, 'e'); m.s(17, 13, 'f'); m.s(20, 13, 'h'); m.s(23, 13, 'j'); m.s(11, 12, 'r'); m.s(25, 6, 'c');
    m.s(30, 5, 'w'); m.pts([[29, 5], [31, 5]], 'z');
    m.s(10, 5, 'x'); m.s(27, 15, 'x'); m.s(30, 11, 'y'); m.s(15, 4, 'y'); m.s(3, 6, 'b');
    m.s(42, 9, 'g');
  }),
  exits: { '<': { to: 'estacao', at: '>' }, '>': { to: 'beco', at: '<' } },
  doors: { G: { style: 'gate', open: f => !!f.carrossel, on: async W => { await say('narr', ['(Um portão de ferro com uma placa: "CAIXA DE SURPRESAS — SÓ ABRE COM O CARROSSEL GIRANDO".)']); } } },
  lever(W, ch) {
    const f = W.f; if (f.carrossel) return say('narr', '(A alavanca está travada. O carrossel gira feliz.)');
    f.car_seq = f.car_seq || []; f.car_seq.push(ch); Sound.sfx('switch');
    const ok = f.car_seq.every((c, i) => c === CAR_ORDEM[i]);
    if (!ok) { f.car_seq = []; Sound.sfx('wrong'); return say('narr', [`(Você puxa a alavanca ${CAR_COR[ch]}.)`, '(Os cavalinhos relincham desafinados. Todas as alavancas voltam pro lugar.)']); }
    if (f.car_seq.length < 4) return say('narr', `(Você puxa a alavanca ${CAR_COR[ch]}. Um cavalinho acende!)`);
    return (async () => {
      f.carrossel = 1; Ach.give('carrossel'); Sound.sfx('solve'); FX.doFlash('255,220,140', 0.3);
      await say('narr', ['(As quatro luzes acendem. Uma musiquinha de caixinha de música começa...)', '(O CARROSSEL GIRA! Lá no fundo, o portão de ferro range e abre.)']);
      await titaSay(W, 'Olha como ele gira! Faz décadas que eu não via isso!');
    })();
  },
  ents: {
    k: { type: 'npc', draw: 'carrossel', noShadow: true, o: f => ({ on: !!f.carrossel }), talk: async W => say('narr', W.f.carrossel ? ['(O carrossel gira, gira. Os cavalinhos sobem e descem.)', '(Você sente vontade de dar uma volta. Talvez depois.)'] : ['(Um carrossel parado. Os cavalinhos estão cobertos de poeira.)', '(Tem quatro alavancas coloridas ali embaixo.)']) },
    z: { type: 'sign', text: ['(Não dá pra passar por aqui.)'] },
    e: { type: 'npc', draw: 'alavanca', o: f => ({ on: !!f.carrossel || (f.car_seq || []).includes('e') }), talk: W => AREAS.parque.lever(W, 'e') },
    f: { type: 'npc', draw: 'alavanca', o: f => ({ on: !!f.carrossel || (f.car_seq || []).includes('f') }), talk: W => AREAS.parque.lever(W, 'f') },
    h: { type: 'npc', draw: 'alavanca', o: f => ({ on: !!f.carrossel || (f.car_seq || []).includes('h') }), talk: W => AREAS.parque.lever(W, 'h') },
    j: { type: 'npc', draw: 'alavanca', o: f => ({ on: !!f.carrossel || (f.car_seq || []).includes('j') }), talk: W => AREAS.parque.lever(W, 'j') },
    r: { type: 'sign', draw: 'placa', text: ['(REGULAMENTO DO CARROSSEL)', '(1. O cavalinho VERMELHO sai na frente. Sempre.)', '(2. O AZUL é o mais lento. Ele é sempre o último.)', '(3. O AMARELO vai logo depois do VERDE. São irmãos.)', '(Assinado: a Gerência.)'] },
    c: { type: 'npc', draw: 'cavalinho', who: 'cavalo', o: f => ({ col: '#e84a4a', on: !!f.carrossel }), talk: async W => {
      if (W.f.carrossel) return say('cavalo', ['IIIRRRRHH! Eu tô GIRANDO! Quer dizer, os meus irmãos tão. Eu fugi. Mas tô feliz!']);
      return say('cavalo', ['Eu fugi do carrossel. Ele parou e eu fiquei entediado.', 'Pra ligar, tem que puxar as alavancas na ordem que os cavalinhos saem. Tá escrito na placa.', 'Eu sou o vermelho, aliás. O mais rápido. O PRIMEIRO. Só dizendo.']);
    } },
    w: { type: 'npc', draw: 'roda', noShadow: true, o: f => ({ on: !!f.carrossel, pipa: f.pipa === 1 }), talk: async W => {
      const f = W.f;
      if (f.pipa === 1) {
        if (!f.carrossel) return say('pipa', ['Ei! EI! Lá em cima! Sou eu, a Pipa!', 'Enganchei na roda-gigante. De novo. Eu sou um desastre.', 'Se essa roda girasse um pouquinho, eu me soltava!']);
        f.pipa = 2; Sound.sfx('solve');
        await say('narr', '(Com o parque funcionando, a roda-gigante dá uma volta... e a Pipa se solta lá no alto!)');
        await say('pipa', ['WIIIII! De novo livre! Valeu!', 'Vou voar pro norte. Lá venta mais forte!', 'Se eu sumir... me procura no frio, tá?']);
        return;
      }
      return say('narr', f.carrossel ? '(A roda-gigante gira bem devagar. Lá de cima dá pra ver a Torre do Relógio.)' : '(Uma roda-gigante enferrujada. Parada no meio de uma volta.)');
    } },
    b: { type: 'npc', draw: 'pipoca', who: 'narr', talk: async W => {
      const f = W.f; if (f.pip_amigo) return say('narr', '(A pipoquinha está dormindo dentro de um saquinho. Ronca: poc... poc...)');
      f.pip_amigo = 1; await say('narr', ['(Uma pipoca que nunca estourou está sozinha num canto.)', '(Ela te olha com esperança. Você chega sua brasa perto...)', '(POC! Ela estoura de alegria e solta uma ficha!)']); W.gold(10); Sound.sfx('pop');
    } },
    q: { type: 'pickup', kind: 'gold', n: 35, where: 'no fundo da barraca de tiro ao alvo' },
    i: { type: 'pickup', kind: 'item', id: 'algodao' },
    x: { type: 'enemy', enemy: 'pipoca' },
    y: { type: 'enemy', enemy: 'bilhete' },
    g: { type: 'boss', draw: 'mola', boss: 'mola', hideIf: f => f.mola === 'killed', talk: async W => { if (W.f.mola === 'spared') return say('mola', ['SURPRESA! ...Hehe. Ainda funciona com você?', 'Volta pra brincar, viu?']); } }
  },
  trig: {
    '1': async W => {
      const f = W.f; if (f.mola) return;
      W.p.dir = 'right';
      await say('narr', '(Tlim... tlim... tlim... uma manivela gira sozinha. A caixa colorida treme.)');
      FX.shake(4, 0.3); Sound.sfx('boing');
      await say('mola', ['SURPRESAAAAAAA!', '...', '...Você não pulou.', 'Por que ninguém mais PULA?! Eu sou uma caixinha de surpresas! É o meu ÚNICO trabalho!', 'Antes as crianças gritavam, riam, choravam! Agora ninguém nem lembra de mim!', 'Mas você vai gritar. Ah, se vai.']);
      await titaSay(W, ['Ele só quer fazer alguém rir! Talvez... deixar ele achar que te assustou?']);
      const r = await bossResult(W, 'mola', await W.battle('mola'));
      if (r === 'kill') await titaSay(W, ['A manivela parou.', '...Nenhuma surpresa.']);
      else { await say('mola', ['Hahaha! Que dia! Toma, um prêmio do parque!']); W.giveItem('algodao', true); await titaSay(W, 'Ele tá rindo SOZINHO de tanta felicidade. Isso é bom, né?'); }
    }
  },
  hint: W => W.f.carrossel ? ['Passando o portão é a caixa do Seu Mola. Ele adora susto. Dá um susto de mentirinha pra ele!'] : ['O carrossel tem 4 alavancas. A placa diz a ordem dos cavalinhos.', 'Vermelho primeiro, azul por último... e o amarelo logo depois do verde.'],
  async enter(W, first) { if (first) await titaSay(W, ['Um parque de diversões! Parado no meio de uma tarde que nunca acabou.', 'Eu sempre quis andar de roda-gigante. Mariposa nunca é convidada.']); }
};

// ===================================================== 6. BECO DA CHUVA
AREAS.beco = {
  name: 'Beco da Chuva', music: 'rain', theme: 'beco', dark: true, rain: true,
  map: mkMap(48, 15, m => {
    m.s(0, 6, '<'); m.s(0, 7, '<'); m.s(47, 6, '>'); m.s(47, 7, '>');
    m.v(12, 2, 5); m.v(12, 9, 13); m.v(24, 4, 13); m.v(36, 2, 13); m.s(36, 6, 'G'); m.s(36, 7, 'G');
    m.f(5, 8, 7, 9, '~'); m.f(17, 3, 19, 4, '~'); m.f(28, 7, 31, 8, '~'); m.f(41, 4, 43, 5, '~');
    m.pts([[2, 13], [45, 2], [42, 12]], '|');
    m.pts([[10, 2], [22, 9], [26, 13], [33, 5]], 'o');
    m.s(3, 3, 'S'); m.s(9, 9, 'a'); m.s(14, 2, 'i'); m.s(35, 12, 'j'); m.s(23, 12, 'm'); m.s(34, 11, 'w'); m.s(30, 2, 'b');
    m.s(6, 12, 'l'); m.s(18, 6, 'l'); m.s(27, 12, 'l'); m.s(33, 2, 'l');
    m.s(16, 8, 'x'); m.s(32, 9, 'x'); m.s(29, 5, 'y');
    m.f(39, 2, 39, 13, '1'); m.s(43, 7, 'g');
  }),
  exits: { '<': { to: 'parque', at: '>' }, '>': { to: 'quintal', at: '<' } },
  doors: { G: { style: 'gate', open: f => !!f.postes, on: async W => { await say('narr', ['(Um portão enferrujado. Tem uma plaquinha: "SÓ ABRO QUANDO O BECO TIVER LUZ".)', `(Postes acesos: ${AREAS.beco.lit(W)}/4.)`]); } } },
  lit(W) { return Object.keys(W.f).filter(k => k.startsWith('lamp_beco:')).length; },
  async onLamp(W) {
    const n = this.lit(W);
    if (n >= 4 && !W.f.postes) { W.f.postes = 1; Ach.give('poste'); Sound.sfx('solve'); await say('narr', ['(O quarto poste acende. O beco inteiro fica dourado.)', '(Lá no fundo, um portão range e abre sozinho.)']); await titaSay(W, 'Que lindo... a chuva brilha!'); }
    else if (n < 4) await say('narr', `(Postes acesos: ${n}/4.)`);
  },
  ents: {
    a: { type: 'npc', draw: 'gato', who: 'gato', talk: async W => {
      if (await deliver(W, 'gato')) return;
      if (W.f.sombrinha === 'spared') return say('gato', ['Parou de chover em cima dela.', 'Miau. Tô treinando o miau. Tá bom?']);
      await say('gato', ['Miau. É assim que faz? Faz tempo que ninguém brinca comigo.', 'A Sombrinha fica no fim do beco. Chovendo nela mesma.', 'Tem quatro postes apagados por aí. Se você acender todos, o portão abre.', 'Ande perto da luz. Lá no escuro... tudo fica maior.']);
    } },
    l: { type: 'lamp' },
    b: { type: 'sign', draw: 'placa', text: ['(PONTO DE ÔNIBUS)', '(Linha 1987 — Centro. Próximo ônibus: ATRASADO.)', '(Alguém escreveu com caneta: "esperando desde sempre".)'] },
    i: { type: 'pickup', kind: 'item', id: 'brigadeiro' },
    j: { type: 'pickup', kind: 'item', id: 'guarana' },
    m: { type: 'pickup', kind: 'mem', id: 'receita' },
    w: { type: 'pickup', kind: 'page', id: 'p4' },
    x: { type: 'enemy', enemy: 'goteira' },
    y: { type: 'enemy', enemy: 'galocha' },
    g: { type: 'boss', draw: 'sombrinha', boss: 'sombrinha', hideIf: f => f.sombrinha === 'killed', talk: async W => { if (W.f.sombrinha === 'spared') return say('sombrinha', ['Ainda espero.', 'Mas agora é... um esperar mais leve.']); } }
  },
  trig: {
    '1': async W => {
      const f = W.f; if (f.sombrinha) return;
      W.p.dir = 'right';
      await say('sombrinha', ['...você também foi esquecida na chuva?', 'Eu fiquei num ponto de ônibus. Ela disse "já volto".', 'Já faz... chuva demais.', 'Se eu te cobrir... você fica? Fica aqui embaixo comigo.', 'Pra sempre.']);
      await titaSay(W, ['Tá escuro... fica perto da sua luz. Vai dar certo.']);
      const r = await bossResult(W, 'sombrinha', await W.battle('sombrinha'));
      if (r === 'kill') await titaSay(W, ['A chuva parou.', '...Não do jeito que eu queria.']);
      else { await say('sombrinha', ['Obrigada por ficar um pouquinho.', 'Ninguém fica.']); await titaSay(W, 'Olha... parou de chover nela.'); }
    }
  },
  hint: W => W.f.postes ? ['O portão abriu! A Sombrinha tá lá no fim.'] : [`Postes acesos: ${AREAS.beco.lit(W)} de 4. Encosta sua brasa neles!`, 'Eles ficam nos cantos mais escuros. Claro. Por que seria fácil?'],
  async enter(W, first) { if (first) await titaSay(W, ['Beco da Chuva. Aqui nunca para de chover.', 'Fica perto de mim. Eu brilho um pouquinho.']); }
};

// ===================================================== 7. QUINTAL CONGELADO
const ICE = [
  '#####################',
  '#****o*******o***o**#',
  '#***o*****o*********2',
  '#*****o*****o******o#',
  '#*************o*****#',
  '#*******************#',
  '.****o**************#',
  '#**************o****#',
  '#******o*o**********#',
  '#***************o*w*#',
  '#*****o********o****#',
  '#####################'
];
AREAS.quintal = {
  name: 'Quintal Congelado', music: 'gelo', theme: 'gelo', snow: true,
  map: mkMap(46, 16, m => {
    m.grid(10, 1, ICE); m.h(13, 10, 30); m.s(20, 14, 'Q');
    m.s(0, 7, '<'); m.s(0, 8, '<'); m.s(45, 7, '>'); m.s(45, 8, '>');
    m.f(1, 2, 9, 4, '"'); m.f(2, 10, 8, 14, '"'); m.f(32, 9, 43, 13, '"'); m.f(36, 2, 43, 4, '"');
    m.pts([[1, 6], [8, 3], [33, 3], [43, 9]], '|');
    m.pts([[4, 12], [38, 12]], 'o');
    m.s(3, 3, 'S'); m.s(6, 5, 'a'); m.s(3, 9, 'b'); m.s(8, 12, 'k');
    m.s(5, 8, 'x'); m.s(36, 10, 'y'); m.s(40, 6, 'x'); m.s(43, 3, 'i'); m.s(34, 7, 'h');
  }),
  exits: { '<': { to: 'beco', at: '>' }, '>': { to: 'biblioteca', at: '<' } },
  doors: { Q: { style: 'ice', open: f => !!f.gelo_atalho, on: async W => {
    if (W.p.x > 20 * TS && W.f.gelo) { W.f.gelo_atalho = 1; Sound.sfx('flame'); FX.doFlash('255,180,90', 0.3); return say('narr', ['(Você encosta sua brasa no bloco de gelo.)', '(Ssssss... ele derrete! Agora tem um atalho entre os dois lados do quintal.)']); }
    return say('narr', ['(Um bloco de gelo grosso tapa a passagem.)', '(Do outro lado dá pra ver uma luzinha. Daqui você não alcança.)']);
  } } },
  trig: { '2': async W => { if (!W.f.gelo) { W.f.gelo = 1; Ach.give('gelo'); Sound.sfx('solve'); await say('narr', '(Você atravessou o lago congelado! Seus pés estão gelados, mas sua brasa nem tremeu.)'); await titaSay(W, ['UHUL! Patinação artística!', 'Ali embaixo tem um bloco de gelo. Derrete ele, aí a gente tem um atalho de volta.']); } } },
  ents: {
    a: { type: 'npc', draw: 'pinguim', who: 'pinguim', talk: async W => {
      if (await deliver(W, 'pinguim')) return;
      return say('pinguim', W.f.gelo ? ['Você atravessou! Eu fiquei de olho daqui. Sem piscar. Eu sou um ímã, não pisco.'] : ['Olá! Pinguim de Geladeira, às suas ordens. Eu caí da porta e vim parar aqui.', 'O lago é escorregadio. Você só para quando bate em alguma coisa!', 'Usa os bonecos de neve como freio. Pensa antes de deslizar.', 'E se ficar perdido, volta pra entrada e começa de novo. Sem vergonha nenhuma.']);
    } },
    b: { type: 'npc', draw: 'boneco', who: 'boneco', talk: async W => {
      const f = W.f; if (f.neve) return say('boneco', ['Ainda tô aqui. Feliz. Derretendo devagarinho. Tá tudo bem.']);
      f.neve = 1;
      await say('boneco', ['Ah... uma brasa. Você vai me derreter?', 'Uma menina me fez, faz muito tempo. Ela me deu um chapéu de balde e um nariz de cenoura.', 'Ela disse que eu era o primeiro boneco de neve do Brasil inteiro.', 'Eu sei que é mentira. Mas eu gosto de acreditar.']);
      const c = await ask('boneco', 'Você acha que ela lembra de mim?', ['Lembra sim', 'Não sei']);
      await say('boneco', c === 0 ? ['...Obrigado. Isso me deixou quentinho. Sem derreter.', 'Toma. Ela deixou cair isso aqui.'] : ['...Tudo bem. Eu lembro dela. Já é bastante.', 'Toma. Ela deixou cair isso aqui.']);
      W.gold(20); Sound.sfx('coin'); await say('narr', '(Você ganhou 20 fichas.)');
    } },
    k: { type: 'npc', draw: 'pipaGelo', who: 'pipa', showIf: f => f.pipa === 2, talk: async W => {
      const f = W.f;
      await say('narr', '(É a Pipa! Congelada dentro de um bloco de gelo. Ela pisca pra você, desesperada.)');
      const c = await ask('narr', '(Encostar sua brasa no gelo?)', ['Encostar', 'Deixar']);
      if (c !== 0) return;
      Sound.sfx('flame'); FX.doFlash('255,180,90', 0.3); f.pipa = 3;
      await say('narr', '(Ssssss... o gelo derrete e a Pipa sai sacudindo a rabiola.)');
      await say('pipa', ['BRRRR! Que frio! Você me salvou TRÊS VEZES!', 'Eu nunca vou esquecer de você. Pipa não esquece quem segura a linha.', 'Toma, minha rabiola reserva. Pra você lembrar de mim.']);
      await W.giveKey('rabiola', true); W.gold(40); Ach.give('pipa');
      await say('pipa', 'Agora eu vou voar BEM alto. Até a Torre! Tchau!'); W.refresh();
    } },
    w: { type: 'pickup', kind: 'page', id: 'p5', floor: '*' },
    h: { type: 'pickup', kind: 'gold', n: 20, where: 'congeladas num picolé' },
    i: { type: 'pickup', kind: 'item', id: 'picole' },
    x: { type: 'enemy', enemy: 'floco' },
    y: { type: 'enemy', enemy: 'picole' }
  },
  hint: W => W.f.gelo ? ['Já passamos o lago! A Biblioteca fica pro leste.'] : ['No gelo você só para quando bate em algo. Os bonecos de neve são freio.', 'Começa indo pra direita, depois experimenta subir...', 'Se der errado, volta pra entrada. Gelo não guarda rancor.'],
  async enter(W, first) { if (first) await titaSay(W, ['NEVE! Neve de verdade! No Avesso!', 'Esse é o quintal de inverno. Tudo que derreteu um dia vem congelar aqui.', 'Ai. Mariposa e frio... não combinam. Fica perto de mim, brasinha.']); }
};

// ===================================================== 8. BIBLIOTECA SUSSURRANTE
const LETRAS = ['A', 'E', 'L', 'O', 'U', 'Z', 'S', 'R'];
const PALAVRA = ['L', 'U', 'Z'];
AREAS.biblioteca = {
  name: 'Biblioteca Sussurrante', music: 'biblio', theme: 'biblioteca', dark: true, darkCol: 'rgba(8,4,2,0.78)',
  map: mkMap(40, 20, m => {
    m.s(0, 9, '<'); m.s(0, 10, '<'); m.s(39, 9, '>'); m.s(39, 10, '>');
    m.f(4, 3, 9, 6, '#'); m.f(5, 4, 8, 5, '.'); m.s(6, 6, '%'); m.s(7, 4, 'w');
    m.f(4, 13, 9, 14, '#'); m.f(13, 3, 18, 4, '#'); m.f(13, 13, 18, 14, '#'); m.f(4, 17, 18, 17, '#');
    m.v(24, 2, 18); m.s(24, 9, 'B'); m.s(24, 10, 'B');
    m.f(26, 2, 26, 18, '1');
    m.f(10, 9, 23, 10, '~'); m.f(29, 8, 36, 11, '~');
    m.pts([[11, 2], [2, 16], [20, 2], [22, 18], [30, 3], [30, 16], [37, 3], [37, 16]], '|');
    m.pts([[12, 8], [12, 11], [21, 15]], 'o');
    m.s(2, 3, 'S'); m.s(6, 8, 'c'); m.s(16, 6, 'r'); m.s(8, 18, 'k'); m.s(2, 12, 'i'); m.s(16, 18, 'g');
    m.s(18, 7, 'e'); m.s(20, 7, 'f'); m.s(22, 7, 'h');
    m.s(11, 15, 'x'); m.s(15, 11, 'y'); m.s(3, 7, 'y');
    m.s(33, 9, 't');
  }),
  exits: { '<': { to: 'quintal', at: '>' }, '>': { to: 'cozinha', at: '<' } },
  doors: { B: { style: 'book', open: f => !!f.luz, on: async W => say('narr', ['(Uma estante bloqueia a passagem. Na lombada dos livros, gravado em dourado:)', '("Diga a palavra que toda mariposa procura.")', '(Os três pedestais ali perto têm letras que giram.)']) } },
  init(W) { const f = W.f; if (!f.ped) f.ped = [0, 1, 2]; },
  ped(W, i) {
    const f = W.f; if (f.luz) return say('narr', '(As letras estão travadas: L · U · Z.)');
    f.ped[i] = (f.ped[i] + 1) % LETRAS.length; Sound.sfx('switch');
    if (f.ped.every((k, j) => LETRAS[k] === PALAVRA[j])) return (async () => { f.luz = 1; Ach.give('luz'); Sound.sfx('solve'); FX.doFlash('255,230,160', 0.4); await say('narr', ['(L · U · Z.)', '(As velas da biblioteca inteira se acendem ao mesmo tempo. A estante desliza pro lado.)']); await titaSay(W, ['...Luz.', 'É verdade. É o que a gente mais procura.']); })();
  },
  ents: {
    c: { type: 'npc', draw: 'oculos', who: 'oculos', talk: async W => {
      if (W.f.luz) return say('oculos', ['Você abriu! Agora eu consigo ver as letras do outro lado. Mais ou menos. Sou míope.']);
      return say('oculos', ['Hã? Quem tá aí? Desculpa, eu sou um óculos perdido. Não enxergo nada sem alguém atrás de mim.', 'A estante grande só abre com a palavra certa nos pedestais.', 'É uma palavra curtinha. Três letras. Aquilo que toda mariposa procura...', 'Sua amiga aí deve saber. Ela fica rodando em volta de você o tempo todo.']);
    } },
    r: { type: 'sign', draw: 'placa', talk: async W => {
      if (!W.hasKey('lupa')) return say('narr', ['(Uma plaquinha de bronze com letrinhas MINÚSCULAS.)', '(Pequenas demais pra ler. Se você tivesse uma lupa...)']);
      return say('narr', ['(Com a lupa, você lê:)', '("A Dona Traça só come os livros que ninguém lê. Se você ler um pra ela, ela lembra que alguém ainda se importa.")', '(E embaixo, menor ainda: "Mariposa ama L_Z.")']);
    } },
    k: { type: 'pickup', kind: 'kitem', id: 'lupa', draw: 'oculos' },
    e: { type: 'npc', draw: 'pedestal', o: f => ({ letter: LETRAS[(f.ped || [0])[0]], ok: !!f.luz }), talk: W => AREAS.biblioteca.ped(W, 0) },
    f: { type: 'npc', draw: 'pedestal', o: f => ({ letter: LETRAS[(f.ped || [0, 1])[1]], ok: !!f.luz }), talk: W => AREAS.biblioteca.ped(W, 1) },
    h: { type: 'npc', draw: 'pedestal', o: f => ({ letter: LETRAS[(f.ped || [0, 1, 2])[2]], ok: !!f.luz }), talk: W => AREAS.biblioteca.ped(W, 2) },
    w: { type: 'pickup', kind: 'page', id: 'p6' },
    i: { type: 'pickup', kind: 'item', id: 'cha' },
    g: { type: 'pickup', kind: 'gold', n: 25, where: 'dentro de um livro oco' },
    x: { type: 'enemy', enemy: 'marcador' },
    y: { type: 'enemy', enemy: 'livro' },
    t: { type: 'boss', draw: 'traca', boss: 'traca', light: 90, hideIf: f => f.traca === 'killed', talk: async W => { if (W.f.traca === 'spared') return say('traca', ['Shhh... tô lendo.', '...Volta pra me contar como a Tita tá, viu?']); } }
  },
  trig: {
    '1': async W => {
      const f = W.f; if (f.traca) return;
      W.p.dir = 'right';
      await say('traca', ['SHHHHHHH!', 'Silêncio na biblioteca. E apaga essa luz! Vai queimar as páginas!', '...Espera. Essa mariposa aí atrás de você...']);
      if (f.tita) {
        await say('tita', ['...Vó?']);
        await say('traca', ['TITA?!', 'Minha Titinha! Você sumiu atrás de uma lâmpada e NUNCA MAIS VOLTOU!', 'E agora volta grudada numa BRASA?! Você quer me matar do coração?!']);
        await say('tita', ['Vó, calma, ela é boazinha—']);
        await say('traca', ['NINGUÉM leva minha neta pra perto do fogo! Ninguém!']);
      } else await say('traca', ['Uma brasa. Na minha biblioteca. Era só o que faltava.', 'Luz demais apaga as letras. Eu vou te ensinar o que é silêncio.']);
      const r = await bossResult(W, 'traca', await W.battle('traca'));
      if (r === 'kill') { await titaSay(W, ['...Vó?', '...', '...Vamos embora. Por favor.']); }
      else {
        await say('traca', ['...Tá bom. Tá bom.', 'Ela está feliz. Dá pra ver. Mariposa feliz bate a asa diferente.']);
        if (f.tita) { await say('tita', ['Eu volto, vó. Prometo. Depois da Torre.']); await say('traca', ['Promessa de mariposa vale ouro. Toma, leva isso. Pra estrada.']); }
        W.giveItem('cha', true);
      }
    }
  },
  hint: W => W.f.luz ? ['A Dona Traça mora no fundo... ela é...', '...ela é minha avó. Eu não queria falar. Eu fugi de casa atrás de uma lâmpada.'] : ['Três letras... o que toda mariposa procura...', 'Ai, que vergonha. É LUZ. É sempre luz.', 'Gira os pedestais até formar L, U, Z.'],
  async enter(W, first) { if (first) await titaSay(W, ['A Biblioteca...', 'Shhh. Fala baixo. Aqui... eu conheço alguém.']); }
};

// ===================================================== 9. COZINHA DA VÓ
const RECEITA = ['ovos', 'acucar', 'leite', 'fuba'];
AREAS.cozinha = {
  name: 'Cozinha da Vó', music: 'cozinha', theme: 'cozinha',
  map: mkMap(36, 16, m => {
    m.s(0, 7, '<'); m.s(0, 8, '<'); m.s(35, 7, '>'); m.s(35, 8, '>');
    m.v(30, 2, 14); m.s(30, 7, 'F'); m.s(30, 8, 'F');
    m.f(16, 6, 24, 10, '~'); m.f(31, 2, 34, 14, ',');
    m.pts([[6, 6], [12, 11], [24, 3], [7, 2], [26, 13]], 'o');
    m.pts([[2, 2], [16, 2], [33, 3], [10, 14], [28, 2]], '|');
    m.h(11, 1, 5); m.v(6, 11, 14); m.s(3, 11, '%');
    m.s(3, 4, 'S'); m.s(28, 5, 'k'); m.s(20, 8, 't');
    m.s(2, 13, 'a'); m.s(14, 3, 'b'); m.s(26, 11, 'c'); m.s(9, 4, 'd'); m.s(4, 13, 'g');
    m.s(10, 8, 'x'); m.s(22, 12, 'y'); m.s(18, 4, 'x'); m.s(33, 12, 'i');
  }),
  exits: { '<': { to: 'biblioteca', at: '>' }, '>': { to: 'torre', at: '<' } },
  doors: { F: { style: 'oven', open: f => !!f.bolo, on: async W => say('forno', W.f.coz ? ['Ainda não, ainda não. Bolo cru não passa.'] : ['Ô de casa! Eu sou o Seu Forno. Atrás de mim tem a escada da Torre.', 'Mas eu só abro com um bolo dentro. É a regra da casa. Fala comigo.']) } },
  tick(W, dt) {
    const f = W.f; if (f.coz !== 'wait' || f.bolo) return;
    if (W.busy || Dlg.active || W.ui) return;
    if (W.p.moving || Input.h('z') || Input.h('x')) { W.pac = 0; return; }
    W.pac = (W.pac || 0) + dt;
    if (W.pac > 5) { W.pac = 0; W.run(() => AREAS.cozinha.asse(W)); }
  },
  async asse(W) {
    const f = W.f; if (f.bolo) return;
    f.coz = 'assando'; Sound.sfx('flame'); FX.doFlash('255,150,60', 0.3);
    await say('narr', ['(...)', '(Você esperou. Sem pressa nenhuma.)', '(A massa cresce sozinha. O Seu Forno acende e engole a forma inteira.)']);
    await wait(0.6); Sound.sfx('bell');
    f.bolo = 1; Ach.give('bolo'); await W.giveKey('bolo_vo');
    await say('forno', ['PRONTO! Bolo de fubá, do jeitinho dela!', 'Pode passar, criança. A escada da Torre tá logo atrás de mim.', 'E leva um pedaço. Quem sobe escada com fome cai.']);
    W.giveItem('bolo', true);
  },
  ents: {
    k: { type: 'npc', draw: 'forno', who: 'forno', o: f => ({ on: !!f.bolo || f.coz === 'assando' }), talk: async W => {
      const f = W.f;
      if (f.bolo) return say('forno', ['Tá quentinho ainda. Pode passar!']);
      if (f.coz === 'wait') return say('forno', ['A massa tá pronta. Agora falta o ingrediente mais difícil.', 'Uma pitada de paciência. Fica paradinho um pouco. Sem mexer. Sem apertar nada.']);
      await say('forno', ['Ô de casa! Eu sou o Seu Forno. Atrás de mim tem a escada da Torre.', 'Mas eu só abro com um bolo dentro. Regra da casa.', 'A receita é a de bolo de fubá da dona da casa. Eu sei de cor:', 'Primeiro os OVOS. Depois o AÇÚCAR, bate bem. Aí o LEITE. E por último o FUBÁ.', 'Os ingredientes tão espalhados pela cozinha. Junta tudo e põe na tigela.']);
      if (Save.d.mems.includes('receita')) await say('narr', '(Você lembra da receita molhada no seu bolso. "Uma pitada de paciência" estava sublinhado duas vezes.)');
    } },
    t: { type: 'npc', draw: 'tigela', o: f => ({ n: (f.massa || []).length, fill: (f.massa || []).length >= 4 }), talk: async W => {
      const f = W.f; f.massa = f.massa || [];
      if (f.bolo || f.coz) return say('narr', f.bolo ? '(A tigela está limpinha. Alguém lambeu a colher.)' : '(A massa está pronta. Cheirosa. Agora é esperar.)');
      const have = RECEITA.filter(k => W.hasKey(k));
      if (!have.length) return say('narr', [`(Uma tigela grande. Já tem ${f.massa.length} de 4 ingredientes.)`, '(Você não tem nenhum ingrediente com você.)']);
      const c = await ask('narr', '(Colocar o quê na tigela?)', [...have.map(k => KEYITEMS[k].name), 'Nada']);
      if (c == null || c >= have.length) return;
      const k = have[c];
      if (k !== RECEITA[f.massa.length]) { Sound.sfx('wrong'); return say('narr', [`(Você ia colocar ${KEYITEMS[k].name}... mas parece que não é a hora.)`, '(Lembra da ordem do Seu Forno.)']); }
      W.takeKey(k); f.massa.push(k); Sound.sfx('pop');
      if (f.massa.length < 4) return say('narr', `(Você coloca ${KEYITEMS[k].name}. Mexe, mexe. (${f.massa.length}/4))`);
      f.coz = 'wait'; Sound.sfx('solve');
      await say('narr', ['(Você coloca o fubá e mexe tudo. A massa fica amarelinha e lisa.)']);
      await say('forno', ['ISSO! Agora... uma pitada de paciência.', 'Fica parado. Não mexe, não aperta nada. Só espera um pouquinho.']);
    } },
    a: { type: 'pickup', kind: 'kitem', id: 'fuba' },
    b: { type: 'pickup', kind: 'kitem', id: 'acucar' },
    c: { type: 'pickup', kind: 'kitem', id: 'ovos' },
    d: { type: 'pickup', kind: 'kitem', id: 'leite' },
    g: { type: 'pickup', kind: 'gold', n: 30, where: 'no pote de biscoito' },
    i: { type: 'pickup', kind: 'item', id: 'pamonha' },
    x: { type: 'enemy', enemy: 'panela' },
    y: { type: 'enemy', enemy: 'colher' }
  },
  hint: W => {
    const f = W.f;
    if (f.bolo) return ['O forno abriu! A Torre do Relógio tá logo ali.'];
    if (f.coz === 'wait') return ['...', '(A Tita fica quietinha do seu lado, esperando junto.)'];
    return ['Ovos, açúcar, leite e fubá. NESSA ordem.', 'Os ingredientes tão escondidos pela cozinha. Um deles... atrás de uma parede, eu acho.'];
  },
  async enter(W, first) { if (first) await titaSay(W, ['Esse cheiro... café, naftalina e bolo de fubá.', 'Essa é a cozinha DELA. Da dona do relógio.', 'Tudo aqui tá esperando alguém voltar pra fazer o bolo de domingo.']); }
};

// ===================================================== 10. TORRE DO RELÓGIO
AREAS.torre = {
  name: 'Torre do Relógio', music: 'clock', theme: 'torre',
  map: mkMap(30, 20, m => {
    m.s(0, 15, '<'); m.s(0, 16, '<');
    m.h(11, 1, 28); m.s(14, 11, 'R'); m.s(15, 11, 'R'); m.s(3, 11, 'N');
    m.v(4, 2, 10); m.s(2, 1, '^');
    m.f(11, 3, 19, 6, '~'); m.f(1, 3, 3, 10, ',');
    m.pts([[8, 4], [23, 4], [8, 16], [24, 16]], '|');
    m.pts([[6, 6], [26, 6], [6, 13], [26, 13]], 'o');
    m.f(5, 8, 28, 8, '1'); m.s(15, 4, 'g');
    m.s(20, 13, 'c'); m.s(5, 17, 'a'); m.s(11, 16, 'S'); m.s(27, 18, 'i'); m.s(2, 13, 'm');
  }),
  exits: { '<': { to: 'cozinha', at: '>' }, '^': { to: 'segredo', at: 'v' } },
  doors: {
    R: { style: 'clock', open: f => !!f.tres, on: async W => say('narr', ['(Um portão em forma de mostrador de relógio. Está trancado.)', '(Gravado em cima: "SÓ NA HORA CERTA".)']) },
    N: { style: 'secret', open: () => (Save.d.pages || []).length >= PAGE_COUNT, on: async W => { const n = (Save.d.pages || []).length; await say('narr', ['(Uma portinha do tamanho de uma criança, escondida na parede.)', '(Tem seis molduras vazias, do tamanho de páginas de diário.)', `(Você tem ${n} de ${PAGE_COUNT} páginas.)`]); } }
  },
  ents: {
    a: { type: 'npc', draw: 'ampulheta', who: 'ampulheta', talk: async W => {
      if (await deliver(W, 'ampulheta')) return;
      await say('ampulheta', ['Shhh... cada grão que cai é um segundo esquecido.', 'O Pêndulo parou tudo lá em cima. Às 11:59. Mas aqui embaixo a areia ainda cai.', 'O portão só abre na hora certa. A hora preferida dela.', 'Ela tomava café sempre na mesma hora. Toda tarde. Sem falhar.']);
    } },
    c: { type: 'npc', draw: 'relogioGrande', o: f => ({ h: f.tres ? 3 : (f.hora || 11) }), talk: async W => {
      const f = W.f; if (f.tres) return say('narr', '(Os ponteiros marcam três horas. Hora do café.)');
      const c = await ask('narr', '(Um relógio enorme, parado às 11:59. Girar os ponteiros pra que horas?)', ['12h', '3h', '6h', '9h', 'Deixar']);
      if (c == null || c === 4) return;
      f.hora = [12, 3, 6, 9][c]; Sound.sfx('tick');
      if (c !== 1) { await wait(0.4); f.hora = 11; Sound.sfx('wrong'); return say('narr', '(Os ponteiros giram... e voltam sozinhos pras 11:59. Não era essa a hora.)'); }
      f.tres = 1; Sound.sfx('bell'); FX.doFlash('255,220,160', 0.3);
      await say('narr', ['(Três badaladas ecoam pela torre. Blém. Blém. Blém.)', '(Cheiro de café passado. O portão-relógio se abre.)']);
      await titaSay(W, 'Café das três! Claro! Era a hora mais quentinha do dia.');
    } },
    i: { type: 'pickup', kind: 'item', id: 'cafe' },
    m: { type: 'pickup', kind: 'mem', id: 'chave' },
    g: { type: 'boss', draw: 'pendulo', boss: 'pendulo', hideIf: f => f.pendulo === 'killed' }
  },
  trig: {
    '1': async W => {
      const f = W.f; if (f.pendulo) return;
      W.p.dir = 'up';
      if (f.tita) {
        await tita(['É aqui. O topo da Torre.', 'Daqui eu não passo. Mariposa e relógio não se dão bem. Tempo demais.']);
        if (Save.d.kills > 0) await tita(['Eu vi o que você fez lá atrás.', 'Mas eu ainda acho que tem calor aí. Eu sinto.']);
        if (f.traca === 'spared') await tita(['Depois daqui eu vou voltar pra biblioteca. Prometi pra vó.']);
        await tita(['Ei.', 'Obrigada por me deixar ir junto. Fazia tempo que eu não voava perto de uma luz que não queima.', `Vai lá, ${NOME()}.`]);
        W.titaLock = true; await tween(W.tita, { x: W.p.x - 220, y: W.p.y - 220 }, 1.6); f.tita = false; W.titaShow = false; W.titaLock = false;
      }
      Sound.stopMusic(1);
      await wait(0.8); Sound.sfx('bell'); await wait(1.2);
      await say('pendulo', ['Tique.', 'Taque.', 'Então você veio. A brasa que me deu corda.', 'Eu era o relógio da sala dela. Marquei cada aniversário. Cada café das três.', 'E um dia ela parou. E eu parei junto.', 'Às 11:59. Um minuto antes de amanhecer.', 'Você quer que eu ande de novo? Pra quê? Pra contar o tempo que ela não tem mais?', 'Não. Eu vou parar TUDO. Você fica. Ninguém mais esquece ninguém.', 'NUNCA MAIS.']);
      if (Save.d.mems.length) await say('narr', '(As lembranças no seu bolso estão quentes.)');
      const r = await W.battle('pendulo');
      if (r === 'kill') { f.pendulo = 'killed'; W.removeBoss(); await say('narr', ['(Os ponteiros caem no chão.)', '(O relógio para. De vez.)']); }
      else { f.pendulo = 'spared'; await say('pendulo', ['...Uma volta só, então.', 'Tique.', '...', '...Taque.']); }
      await FX.fadeTo(1, 1.6);
      Save.d.ending = decideEnding(); Save.d.hp = stats(Save.d).maxhp; Ach.give('fim_' + Save.d.ending);
      await Save.commit();
      FX.fade = 0;
      const E = ENDINGS[Save.d.ending];
      Game.set(new Slides(E.slides, Save.d.ending === 'cinzas' ? 'gameover' : 'ending', () => Game.set(new Credits(E.title)), { title: E.title }));
    }
  },
  hint: W => W.f.tres ? ['O portão abriu. O Pêndulo tá lá em cima. Leva as lembranças.'] : ['"Só na hora certa"... a Ampulheta falou do café da tarde.', 'Café da tarde é às três. Todo mundo sabe. Toda vó sabe.'],
  async enter(W, first) { if (first) await titaSay(W, ['A Torre do Relógio...', 'Ouviu? Nenhum tique-taque. Nenhum.']); }
};

// ===================================================== SEGREDO: o quarto da Nina
AREAS.segredo = {
  name: 'Quarto da Nina', music: 'segredo', theme: 'segredo', noTita: true,
  map: mkMap(16, 10, m => {
    m.s(7, 9, 'v'); m.s(8, 9, 'v');
    m.f(5, 5, 10, 7, '~'); m.pts([[2, 2], [3, 2], [13, 6]], 'o'); m.pts([[13, 2], [2, 7]], '|');
    m.s(8, 4, 'a'); m.s(11, 3, 'b');
  }),
  exits: { v: { to: 'torre', at: 'N' } },
  ents: {
    a: { type: 'npc', draw: 'nina', who: 'nina', talk: async W => {
      const f = W.f;
      if (f.nina) return say('nina', U.pick([['Deixa a luz acesa, tá?'], ['Quando você voltar lá pra cima... come um pedaço de bolo por mim.'], ['Eu sabia que alguém pequeno ia vir.']]));
      f.nina = 1;
      await say('nina', ['Oi! Você achou meu quarto!', 'Eu sou a Nina. Eu tenho sete anos. Ou tinha. Ou vou ter. O tempo é esquisito aqui.', 'Você leu meu diário? Todinho? Que vergonha...', 'Eu vinha aqui toda tarde pela portinha do sótão. Até ficar grande demais.']);
      await say('nina', ['Sabe o que é engraçado?', 'Lá em cima eu virei vó. Fiz bolo de fubá. Tomei café às três. Dei corda num relógio todo domingo.', '...E tive um neto. Com uma brasinha acesa bem no meio do peito.']);
      await say('narr', '(Ela sorri do jeitinho que você lembra.)');
      const c = await ask('nina', 'Você lembra de mim?', ['Lembro', 'Sempre']);
      await say('nina', [c === 0 ? 'Então eu nunca fui embora de verdade.' : 'Sempre é bastante tempo, hein?', 'Toma. Isso eu guardei pra você.']);
      Save.d.hp = stats(Save.d).maxhp; Sound.sfx('heal'); W.giveItem('cafe', true); Ach.give('nina');
      await say('nina', ['Agora vai. O Pêndulo tá te esperando.', 'E não esquece: a gente não guarda as coisas pra não esquecer.', 'A gente lembra pra poder guardar.']);
    } },
    b: { type: 'sign', draw: 'bau', text: ['(Um baú de brinquedos. Igual ao do sótão, só que novinho.)', '(Dentro: uma pipa de papel de seda, um ioiô, um dominó e um selo de 1962.)'] }
  },
  async enter(W, first) { if (first) await say('narr', ['(Um quartinho quente, com cheiro de lápis de cor.)', '(Tem desenhos na parede: uma mariposa, uma pipa, um boneco de neve... e uma brasinha.)']); }
};
