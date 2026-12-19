'use strict';
// ================= ÁREAS: mapas, personagens e roteiro =================
// '#' parede  ' ' vazio  '.' chão  ',' tapete  '~' chão decorado  'o' '|' objetos sólidos
// 'D' porta  'E' saída  'P' início  'S' lareira (save)  a-z entidades  0-9 gatilhos
function mkMap(w, h, fn) {
  const g = [];
  for (let y = 0; y < h; y++) { const r = []; for (let x = 0; x < w; x++) r.push((x === 0 || y <= 1 || x === w - 1 || y === h - 1) ? '#' : '.'); g.push(r); }
  const api = {
    s(x, y, c) { if (y >= 0 && y < h && x >= 0 && x < w) g[y][x] = c; },
    f(x0, y0, x1, y1, c) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) api.s(x, y, c); },
    v(x, y0, y1, c = '#') { api.f(x, y0, x, y1, c); }
  };
  fn(api); return g.map(r => r.join(''));
}
const tita = (l) => say('tita', l);
async function titaSay(W, l) { if (W.f.tita) await say('tita', l); }

const AREAS = {};

// ===================================================== SÓTÃO
AREAS.sotao = {
  name: 'Sótão Profundo', music: 'attic', theme: 'sotao', next: 'costuraria',
  map: mkMap(20, 12, m => {
    m.s(9, 11, 'E'); m.s(10, 11, 'E');
    for (const [x, y] of [[2, 2], [3, 2], [16, 2], [17, 3], [2, 9], [15, 9]]) m.s(x, y, 'o');
    m.s(6, 2, '|'); m.s(13, 2, '|');
    m.f(7, 5, 12, 7, ',');
    m.s(9, 9, 'P'); m.s(4, 4, 'b'); m.s(10, 2, 'c'); m.s(17, 6, 'e'); m.s(16, 8, 'S');
  }),
  ents: {
    b: { type: 'sign', draw: 'bau', text: ['(O baú da vó. Tem um adesivo velho na tampa:)', '(RÁDIO SAUDADE — 98,1 FM)', '(Está trancado.)'] },
    c: { type: 'sign', draw: 'relogio', text: ['(Um relógio de pé, coberto de teias.)', '(Os ponteiros estão parados... às 11:59.)', '(Você jura que ouviu um "tique".)'] },
    e: { type: 'sign', draw: 'espelho', text: ['(Um espelho embaçado.)', '(Você se vê... e uma brasinha acesa no meio do peito.)'] }
  },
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
    await tita(['Aquela lareirinha ali guarda o seu calor. Toque nela pra SALVAR.', 'Bora? Eu vou junto. Mariposa e luz, sabe como é.']);
    f.intro = true; f.tita = true; W.titaLock = false;
  }
};

// ===================================================== COSTURARIA
AREAS.costuraria = {
  name: 'Costuraria', music: 'sew', theme: 'costuraria', next: 'estacao',
  map: mkMap(40, 12, m => {
    m.v(12, 1, 10); m.s(12, 5, '.'); m.s(12, 6, '.');
    m.v(31, 1, 10); m.s(31, 5, 'D'); m.s(31, 6, 'D');
    m.s(39, 5, 'E'); m.s(39, 6, 'E');
    m.f(17, 3, 25, 8, ',');
    for (const [x, y] of [[14, 2], [29, 3], [16, 9], [27, 9], [7, 2]]) m.s(x, y, 'o');
    for (const [x, y] of [[19, 2], [23, 2], [35, 2], [37, 10]]) m.s(x, y, '|');
    m.f(14, 6, 15, 6, '~'); m.f(26, 5, 28, 5, '~');
    m.s(2, 6, 'P'); m.s(4, 3, 'S'); m.s(7, 8, 'a'); m.s(9, 3, 'n'); m.s(6, 10, 'i');
    m.s(14, 10, 'k'); m.s(26, 2, 'k'); m.s(30, 10, 'k');
    m.s(13, 2, 'm');
    m.s(20, 5, 'x'); m.s(25, 7, 'y'); m.s(22, 9, 'x');
    m.f(33, 2, 33, 10, '1'); m.s(36, 6, 'g');
  }),
  door: async W => {
    const f = W.f; if (f.cost_door) return; const n = f.cost_keys || 0;
    if (n >= 3) { await say('narr', ['(Uma cortina costurada com três casas de botão.)', '(Você encaixa os três Botões Dourados.)']); Sound.sfx('door'); f.cost_door = true; await say('narr', '(A cortina se abre!)'); await titaSay(W, 'Costura perfeita!'); }
    else await say('narr', ['(Uma cortina costurada, dura feito porta.)', `(Tem três casas de botão vazias. Você tem ${n}.)`]);
  },
  doorOpen: f => !!f.cost_door,
  ents: {
    a: { type: 'npc', draw: 'carretel', who: 'carretel', talk: async W => {
      const f = W.f;
      if (f.agulha === 'spared') return say('carretel', ['Ela tá até cantarolando! Faz anos que eu não ouço isso.', 'Obrigado, brasinha.']);
      if (f.agulha === 'killed') return say('carretel', ['...Cadê ela?', '...Por que tá cheirando a cinza aqui?']);
      if (!f.talk_carretel) { f.talk_carretel = true; return say('carretel', ['Ôpa! Gente nova! E quentinha!', 'Aqui é a Costuraria. Tudo que foi remendado e nunca buscado vem parar aqui.', 'Quem manda no pedaço é a Dona Agulha. Ela fechou a passagem com uma cortina de botão.', 'Dizem que ela perdeu três Botões Dourados por aí. Vai que você acha?']); }
      return say('carretel', [`Achou os botões? Já tem ${f.cost_keys || 0}.`, 'Ela é brava, mas tem coração de algodão.']);
    } },
    n: { type: 'npc', draw: 'dedal', who: 'dedal', talk: async W => {
      await say('dedal', ['Sou um dedal. Protejo dedos.', 'Ninguém mais me usa, então eu protejo... o ar.', 'Sabia que mariposa come roupa? Fica de olho na sua amiga aí.']);
      if (W.f.tita) await tita('EU NÃO COMO ROUPA. Mais.');
    } },
    i: { type: 'pickup', kind: 'item', id: 'pacoca' },
    k: { type: 'pickup', kind: 'key' },
    m: { type: 'pickup', kind: 'mem', id: 'foto' },
    x: { type: 'enemy', enemy: 'botao' },
    y: { type: 'enemy', enemy: 'meia' },
    g: { type: 'boss', draw: 'agulha', boss: 'agulha', hideIf: f => f.agulha === 'killed', talk: async W => {
      if (W.f.agulha === 'spared') return say('agulha', ['Que foi? Rasgou alguma coisa?', 'Volta aqui quando precisar de remendo. Eu não vou a lugar nenhum mesmo.']);
    } }
  },
  trig: {
    '1': async W => {
      const f = W.f; if (f.agulha) return;
      W.p.dir = 'right';
      await say('agulha', ['Ora, ora. Uma brasa.', 'Faz quanto tempo que eu não vejo uma brasa?', 'Trinta anos costurando a mesma barra de vestido. Trinta anos.', 'E ninguém nunca veio buscar.', 'Esse seu calor... daria pra esquentar meus dedos de novo.']);
      await titaSay(W, ['Ela não é má! Ela só tá... com frio. Conversa com ela!']);
      await say('agulha', 'Não se mexe. Vai ser só uma picadinha.');
      const r = await W.battle('agulha');
      if (r === 'kill') { f.agulha = 'killed'; W.removeBoss(); await titaSay(W, ['...', '...Ela só queria terminar o vestido.']); }
      else { f.agulha = 'spared'; await say('agulha', ['Hmpf.', 'Toma. Pra viagem. Não vai passar frio por aí.']); W.giveItem('brigadeiro', true); await titaSay(W, ['Você conseguiu! Ela até sorriu!']); }
    }
  },
  async enter(W, first) { if (first) await titaSay(W, ['A Costuraria! Cuidado com os alfinetes no chão.', 'E com os botões. Eles mordem. Mais ou menos.']); }
};

// ===================================================== ESTAÇÃO
AREAS.estacao = {
  name: 'Estação Fantasma', music: 'radio', theme: 'estacao', next: 'beco',
  map: mkMap(42, 12, m => {
    m.v(13, 1, 10); m.s(13, 6, '.'); m.s(13, 7, '.');
    m.v(31, 1, 10); m.s(31, 6, 'D'); m.s(31, 7, 'D');
    m.s(41, 6, 'E'); m.s(41, 7, 'E');
    m.f(14, 5, 30, 5, '~'); m.f(22, 2, 22, 10, '~'); m.f(1, 9, 12, 9, '~');
    for (const [x, y] of [[16, 2], [28, 10], [3, 10], [11, 2]]) m.s(x, y, 'o');
    for (const [x, y] of [[19, 3], [25, 8], [39, 2], [39, 10]]) m.s(x, y, '|');
    m.s(2, 6, 'P'); m.s(4, 3, 'S'); m.s(8, 8, 'a'); m.s(10, 4, 'b'); m.s(27, 2, 'r'); m.s(14, 10, 'i');
    m.s(18, 7, 'x'); m.s(25, 3, 'y'); m.s(29, 8, 'x');
    m.s(30, 10, 'm');
    m.f(34, 2, 34, 10, '1'); m.s(37, 6, 'g'); m.s(40, 9, 'n');
  }),
  door: async W => { if (W.f.radio_ok) return; await say('narr', ['(A porta do estúdio. Uma luz vermelha pisca: NO AR.)', '(Trancada. Talvez aquele painel de sintonia...)']); },
  doorOpen: f => !!f.radio_ok,
  ents: {
    a: { type: 'npc', draw: 'radinho', who: 'radinho', talk: async W => {
      if (W.f.dj === 'spared') return say('radinho', ['Ela voltou pro ar! E tá tocando música boa!', 'Até eu fiquei com a pilha cheia.']);
      await say('radinho', ['Psst. Ei. Tá ouvindo? Ninguém tá ouvindo.', 'A DJ Estática vive trancada no estúdio. Só abre se alguém sintonizar a rádio favorita dela.', 'Era uma rádio de saudade... noventa e alguma coisa.', 'Minha memória é de pilha fraca. Desculpa.']);
    } },
    b: { type: 'npc', draw: 'controle', who: 'controle', talk: async W => {
      await say('controle', ['Ninguém nunca me acha.', 'Eu tava no sofá. EMBAIXO DA ALMOFADA.', 'O TEMPO TODO.']);
    } },
    r: { type: 'npc', draw: 'painel', talk: async W => {
      if (W.f.radio_ok) return say('narr', '(O painel toca uma música antiga, baixinho.)');
      const c = await ask('narr', '(Um painel de sintonia enorme. Qual frequência?)', ['88,8', '98,1', '104,7', 'Deixar']);
      if (c === 1) { Sound.sfx('save'); W.f.radio_ok = true; Ach.give('radio'); await say('narr', ['(Chhh... uma música antiga começa a tocar.)', '(Um CLIQUE vem da porta do estúdio.)']); await titaSay(W, 'Rádio Saudade! Como você sabia?'); }
      else if (c < 3) { Sound.sfx('zap'); await say('narr', '(Só chiado.)'); }
    } },
    n: { type: 'npc', draw: 'next', who: 'next', talk: async W => {
      const f = W.f;
      if (f.met_next) return say('next', U.pick([['Sempre tem um próximo.', 'Próximo chefe. Próximo jogo. Próximo você.'], ['Pode ir. Eu fico aqui vendo o show.', 'A DJ manda bem, né? Eu sei. Eu que fiz.'], ['Se achar um bug... finge que é feature.']]));
      f.met_next = true;
      await say('next', ['Opa. Você me achou.', 'Eu sou o THE NEXT ONE.', 'Fui eu que montei esse lugar inteiro. Eu e uma quantidade irresponsável de café.', 'Cada coisa aqui embaixo saiu de algum canto da minha cabeça. A Tita, a DJ... até aquele Botão chato.']);
      if (f.tita) await say('tita', ['É ELE?!', 'Pede autógrafo! Pede autógrafo!']);
      const c = await ask('next', 'Não conta pra ninguém que eu tô aqui, beleza?', ['Valeu pelo jogo!', 'Tá difícil!']);
      await say('next', c === 0 ? ['...Valeu você por jogar.', 'Sério. Um jogo sem ninguém jogando é só uma coisa esquecida.'] : [`Hahaha. Segura o ${KEY.run} que a brasa encolhe.`, 'E tenta conversar. Quase ninguém aqui quer brigar de verdade.']);
      Ach.give('next'); W.giveItem('cafe', true);
    } },
    i: { type: 'pickup', kind: 'item', id: 'paodequeijo' },
    m: { type: 'pickup', kind: 'mem', id: 'fita' },
    x: { type: 'enemy', enemy: 'fita' },
    y: { type: 'enemy', enemy: 'antena' },
    g: { type: 'boss', draw: 'dj', boss: 'dj', hideIf: f => f.dj === 'killed', talk: async W => {
      if (W.f.dj === 'spared') return say('dj', ['—chhh— Ouvinte VIP no estúdio!', 'Essa próxima é pra você. Só pra você.']);
    } }
  },
  trig: {
    '1': async W => {
      const f = W.f; if (f.dj) return;
      W.p.dir = 'right';
      await say('dj', ['—CHHHHH— ALÔ, ALÔ, OUVINTES DO AVESSO!', 'Aqui é a DJ ESTÁTICA, tocando os sucessos que vocês ESQUECERAM!', 'Opa... temos um ouvinte AO VIVO no estúdio?!', 'Faz décadas que ninguém liga pro programa...', 'SEU CALOR VAI AQUECER MINHAS VÁLVULAS! VAMOS DE PEDIDO MUSICAL!']);
      await titaSay(W, ['Cuidado, o som dela EMPURRA! Segura firme!']);
      const r = await W.battle('dj');
      if (r === 'kill') { f.dj = 'killed'; W.removeBoss(); await titaSay(W, ['...Silêncio.', 'Eu nunca tinha ouvido esse lugar tão quieto.']); }
      else { f.dj = 'spared'; await say('dj', ['Ei, ouvinte! Leva esse brinde da rádio!']); W.giveItem('bolo', true); await titaSay(W, 'Ela tem bom gosto musical, vai.'); }
    }
  },
  async enter(W, first) { if (first) await titaSay(W, ['A Estação Fantasma. Tudo que já tocou e ninguém ouviu termina aqui.', 'Ouve esse chiado? É a DJ. Ela nunca sai do ar.']); }
};

// ===================================================== BECO DA CHUVA
AREAS.beco = {
  name: 'Beco da Chuva', music: 'rain', theme: 'beco', next: 'torre', dark: true, rain: true,
  map: mkMap(48, 12, m => {
    m.v(12, 1, 5); m.v(12, 8, 10);
    m.v(24, 4, 10);
    m.v(36, 1, 6); m.v(36, 9, 10);
    m.s(47, 6, 'E'); m.s(47, 7, 'E');
    m.f(5, 8, 7, 9, '~'); m.f(17, 3, 19, 4, '~'); m.f(28, 7, 31, 8, '~'); m.f(41, 4, 43, 5, '~');
    for (const [x, y] of [[6, 2], [18, 9], [30, 2], [42, 9], [45, 2]]) m.s(x, y, '|');
    for (const [x, y] of [[10, 2], [22, 9], [26, 9], [34, 3]]) m.s(x, y, 'o');
    m.s(2, 6, 'P'); m.s(3, 3, 'S'); m.s(9, 9, 'a'); m.s(14, 2, 'i'); m.s(35, 10, 'j');
    m.s(17, 6, 'x'); m.s(29, 5, 'y'); m.s(32, 9, 'x');
    m.s(23, 10, 'm');
    m.f(39, 2, 39, 10, '1'); m.s(43, 7, 'g');
  }),
  ents: {
    a: { type: 'npc', draw: 'gato', who: 'gato', talk: async W => {
      if (W.f.sombrinha === 'spared') return say('gato', ['Parou de chover em cima dela.', 'Miau. Tô treinando o miau. Tá bom?']);
      await say('gato', ['Miau. É assim que faz? Faz tempo que ninguém brinca comigo.', 'A Sombrinha fica no fim do beco. Chovendo nela mesma.', 'Ande perto da luz. Lá no escuro... tudo fica maior.']);
    } },
    i: { type: 'pickup', kind: 'item', id: 'brigadeiro' },
    j: { type: 'pickup', kind: 'item', id: 'guarana' },
    m: { type: 'pickup', kind: 'mem', id: 'receita' },
    x: { type: 'enemy', enemy: 'goteira' },
    y: { type: 'enemy', enemy: 'galocha' },
    g: { type: 'boss', draw: 'sombrinha', boss: 'sombrinha', hideIf: f => f.sombrinha === 'killed', talk: async W => {
      if (W.f.sombrinha === 'spared') return say('sombrinha', ['Ainda espero.', 'Mas agora é... um esperar mais leve.']);
    } }
  },
  trig: {
    '1': async W => {
      const f = W.f; if (f.sombrinha) return;
      W.p.dir = 'right';
      await say('sombrinha', ['...você também foi esquecida na chuva?', 'Eu fiquei num ponto de ônibus. Ela disse "já volto".', 'Já faz... chuva demais.', 'Se eu te cobrir... você fica? Fica aqui embaixo comigo.', 'Pra sempre.']);
      await titaSay(W, ['Tá escuro... fica perto da sua luz. Vai dar certo.']);
      const r = await W.battle('sombrinha');
      if (r === 'kill') { f.sombrinha = 'killed'; W.removeBoss(); await titaSay(W, ['A chuva parou.', '...Não do jeito que eu queria.']); }
      else { f.sombrinha = 'spared'; await say('sombrinha', ['Obrigada por ficar um pouquinho.', 'Ninguém fica.']); await titaSay(W, 'Olha... parou de chover nela.'); }
    }
  },
  async enter(W, first) { if (first) await titaSay(W, ['Beco da Chuva. Aqui nunca para de chover.', 'Fica perto dos postes. E de mim. Eu brilho um pouquinho.']); }
};

// ===================================================== TORRE DO RELÓGIO
AREAS.torre = {
  name: 'Torre do Relógio', music: 'clock', theme: 'torre', next: null,
  map: mkMap(30, 16, m => {
    m.f(1, 2, 28, 2, '#');
    m.f(11, 3, 19, 6, '~');
    for (const [x, y] of [[6, 4], [23, 4], [6, 11], [23, 11]]) m.s(x, y, '|');
    for (const [x, y] of [[3, 5], [26, 5], [4, 10], [25, 10]]) m.s(x, y, 'o');
    m.s(15, 13, 'P'); m.s(11, 12, 'S'); m.s(20, 12, 'a'); m.s(27, 14, 'i'); m.s(2, 13, 'm');
    m.f(1, 8, 28, 8, '1'); m.s(15, 4, 'g');
  }),
  ents: {
    a: { type: 'npc', draw: 'ampulheta', who: 'ampulheta', talk: async W => {
      await say('ampulheta', ['Shhh... cada grão que cai é um segundo esquecido.', 'O Pêndulo parou tudo lá em cima. Mas aqui embaixo... a areia ainda cai.', 'Leve as lembranças que você achou. Elas pesam menos do que parecem.']);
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
        await tita(['É aqui. A Torre.', 'Daqui eu não passo. Mariposa e relógio não se dão bem. Tempo demais.']);
        if (Save.d.kills > 0) await tita(['Eu vi o que você fez lá atrás.', 'Mas eu ainda acho que tem calor aí. Eu sinto.']);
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
  async enter(W, first) { if (first) await titaSay(W, ['A Torre do Relógio...', 'Ouviu? Nenhum tique-taque. Nenhum.']); }
};
