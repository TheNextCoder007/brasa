'use strict';
// ================= ÁREAS 3.0 (parte 2): Vila, Estação e Parque =================

// ===================================================== CAPÍTULO 4 — VILA ESQUECIDA
const DOM = { // a Câmara de Vereadores: cinco dominós que nunca concordam na ordem de quem fala
  sena: { n: 6, nome: 'Sena', clue: ['Sena, seis pontos. A mais velha da caixa.', 'Eu sempre fico numa PONTA da fila. Primeira ou última, tanto faz. No meio eu fico enjoada.'] },
  duque: { n: 2, nome: 'Duque', clue: ['Duque. Dois pontinhos, muito prazer.', 'Eu falo LOGO DEPOIS da Sena. Ela me criou. Eu repito tudo que ela diz.'] },
  terno: { n: 3, nome: 'Terno', clue: ['Terno. Três pontos. O do meio da família.', 'Eu só peço uma coisa: falar ANTES da Quina. Ela fala demais e depois não sobra tempo.'] },
  quina: { n: 5, nome: 'Quina', clue: ['Quina! Cinco pontos! A mais bonita da caixa!', 'Eu NÃO abro a sessão e NÃO fecho a sessão. Nem primeira, nem última. Tenho princípios.'] },
  quadra: { n: 4, nome: 'Quadra', clue: ['Quadra. Quatro pontos. Quadrada. Literalmente.', 'Não me coloca do lado do Duque. Ele fica repetindo tudo no meu ouvido.'] }
};
const DOM_ORDEM = ['sena', 'duque', 'terno', 'quina', 'quadra'];
AREAS.vila = {
  name: 'A Vila Esquecida', chapter: 4, music: 'vila', theme: 'vila',
  map: carve(62, 34, m => {
    m.f(2, 3, 17, 8); m.s(5, 3, '^'); m.s(6, 3, '^'); m.f(12, 3, 16, 6, '#'); m.s(14, 6, 'h'); m.s(9, 4, 'r'); m.pts([[2, 8], [17, 3]], '|');
    m.f(7, 9, 10, 29); m.f(11, 9, 28, 10);
    m.f(29, 2, 32, 32, '$'); m.f(29, 9, 32, 10, ':'); m.f(29, 28, 32, 29, ':');
    m.f(11, 13, 27, 25); m.f(18, 17, 20, 19, '$'); m.f(12, 22, 16, 24, '"'); m.f(23, 14, 26, 16, '"');
    m.pts([[12, 14], [26, 25], [22, 23], [11, 25]], '|'); m.pts([[15, 18], [23, 20]], 'o');
    m.f(11, 26, 28, 29); m.f(8, 30, 10, 31, '"');
    m.f(33, 3, 54, 31); m.f(36, 4, 45, 9, '#'); m.s(40, 9, 'q'); m.f(46, 4, 52, 8, '#'); m.s(49, 8, 'u');
    m.f(35, 20, 44, 26, '"'); m.pts([[34, 12], [53, 20], [40, 28], [47, 13], [33, 3]], '|'); m.pts([[38, 15], [50, 25], [54, 3]], 'o');
    m.f(55, 15, 61, 16); m.s(57, 15, 'G'); m.s(57, 16, 'G'); m.s(61, 15, '>'); m.s(61, 16, '>'); m.s(53, 14, 'l');
    m.s(14, 14, 'S'); m.s(17, 15, 'f'); m.s(21, 13, 'c'); m.s(13, 20, 'y'); m.s(25, 23, 'b'); m.s(24, 15, 'p');
    m.f(3, 21, 5, 24); m.s(6, 22, '%'); m.s(4, 23, 'w');
    m.s(27, 29, 'k'); m.s(35, 30, 'g'); m.s(53, 5, 'i'); m.s(20, 28, 'x'); m.s(42, 29, 'j');
  }),
  exits: { '^': { to: 'costuraria', at: 'v' }, '>': { to: 'estacao', at: '<' } },
  doors: { G: { style: 'gate', open: f => !!f.passe_ok, on: async W => {
    if (W.hasKey('passe')) { W.f.passe_ok = 1; W.takeKey('passe'); Sound.sfx('door'); await say('narr', ['(Você mostra o Passe da Ponte. A cancela levanta com um rangido educado.)']); return titaSay(W, 'Pro leste! A Estação!'); }
    await say('narr', ['(Uma cancela listrada, com uma placa carimbada:)', '("ESTRADA DA ESTAÇÃO. SÓ PASSA COM PASSE DA PREFEITURA.")']);
  } } },
  ents: {
    h: { type: 'warp', to: 'vila_loja', at: 'v', draw: 'portaCasa', sign: 'LOJA', col: '#7a2e3e' },
    u: { type: 'warp', to: 'vila_correio', at: 'v', draw: 'portaCasa', sign: 'CORREIO', col: '#2a4a8a' },
    q: { type: 'warp', to: 'vila_pref', at: 'v', draw: 'portaCasa', sign: 'PREFEITURA', col: '#5a4a2a' },
    r: { type: 'sign', draw: 'placa', text: ['(VILA ESQUECIDA)', '(População: quem ficou.)', '(Alguém riscou embaixo: "e quem chegou também, sejam bem-vindos!")'] },
    l: { type: 'sign', draw: 'placa', text: ['(→ ESTAÇÃO FANTASMA)', '(Trens parados por tempo indeterminado. Reclamações com o Seu Apito.)'] },
    f: { type: 'npc', draw: 'filtro', who: 'filtro', talk: async W => {
      const f = W.f, n = (Save.d.pages || []).length;
      if (!f.filtro1) { f.filtro1 = 1; return say('filtro', ['Senta, senta. Água fresquinha? Não? Tudo bem, eu sou só um filtro de barro mesmo.', 'Eu sei todas as histórias dessa vila. Quer ouvir a melhor?', 'Há muito tempo, uma menina vinha pra cá pela portinha do sótão.', 'Ela brincava com todo mundo. Escrevia tudo num diário.', 'Um dia ela cresceu e a portinha ficou pequena. As páginas do diário se espalharam pelo Avesso.']); }
      if (n >= PAGE_COUNT) return say('filtro', ['Você achou todas as páginas?!', 'Então a menina... deixou alguma coisa pra trás. Na Torre do Relógio.', 'Uma porta do tamanho de uma criança. Vai lá. Ela ia gostar.']);
      return say('filtro', [`Já achou ${n} página${n === 1 ? '' : 's'} do diário? Faltam ${PAGE_COUNT - n}.`, 'A menina gostava de esconder coisa atrás de parede falsa. Parede que parece parede, mas não é.']);
    } },
    c: { type: 'npc', draw: 'chaleira', who: 'chaleira', talk: async W => {
      const f = W.f;
      if (!f.camara) return say('chaleira', ['Fiiiiu! Você ficou sabendo? A CÂMARA travou de novo!', 'Cinco dominós vereadores e nenhum deixa o outro falar primeiro. Toda santa semana.', 'E sem votação a Prefeita não assina nada. Nem passe, nem papel, nem bilhete.']);
      return say('chaleira', U.pick([
        ['Fiiiiu! Fofoca quentinha: dizem que no parque tem um carrossel que não gira há décadas.', 'E que o Seu Mola mora numa caixa lá. SURPRESA. Ele adora essa palavra.'],
        ['Você conhece a Dona Traça? Da biblioteca? Ela é avó de uma mariposa que sumiu atrás de uma luz...', '...Ué. Essa mariposa aí do seu lado não é ela não?'],
        ['O Selo do correio tá desesperado. Tem um malote cheio de carta que nunca foi entregue.', 'Carteiro bom faz falta, viu?'],
        ['Dizem que o Saco passou pela praça ontem de noite. Levou o banco da praça! O banco inteiro!', '...Ou foi anteontem. Aqui todo dia é ontem.']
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
    w: { type: 'pickup', kind: 'page', id: 'p2' },
    k: { type: 'pickup', kind: 'gold', n: 30, where: 'num cofre enferrujado' },
    g: { type: 'pickup', kind: 'gold', n: 15, where: 'na grama' },
    i: { type: 'pickup', kind: 'item', id: 'cocada' },
    x: { type: 'enemy', enemy: 'bilhete' },
    j: { type: 'enemy', enemy: 'botao' }
  },
  hint: W => {
    const f = W.f;
    if (!f.bus1) return ['A Prefeitura fica do outro lado do rio, pela ponte do norte. Fala com a Prefeita!'];
    if (!f.camara) return ['A Câmara fica no andar de cima da Prefeitura. Os cinco dominós têm que falar na ordem certa.', 'Ouve todos eles. Cada um tem uma manha. A ordem certa sai das manhas juntas.'];
    if (!f.passe_ok) return ['Agora é mostrar o passe na cancela do leste.'];
    if (!f.pipa && W.hasKey('linha')) return ['A Pipa lá na árvore precisa de linha... e você tem uma!'];
    return ['Pro leste é a Estação.', 'Ah, e ouvi dizer que tem um quartinho escondido na rua principal. Parede torta, sabe?'];
  },
  async enter(W, first) { if (first) await titaSay(W, ['Uma VILA! Com casinha, praça e tudo!', 'Aqui moram as coisas que foram esquecidas juntas. Tipo vizinhos.', 'E olha: tem uma Prefeitura do outro lado do rio. Prefeita sabe de tudo, né?']); }
};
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
AREAS.vila_pref = Object.assign(interior('Prefeitura', 'vila', m => { m.pts([[1, 2], [12, 2]], '|'); m.pts([[4, 4], [9, 4]], 'o'); m.f(5, 4, 8, 7, ','); m.s(6, 3, 'a'); m.f(1, 2, 2, 2, '-'); m.s(1, 2, 'u'); m.s(12, 7, 'g'); }, 14, 10), {
  exits: { v: { to: 'vila', at: 'q' } },
  ents: {
    u: { type: 'warp', to: 'vila_camara', at: 'd', floor: '-' },
    g: { type: 'pickup', kind: 'item', id: 'bolinho' },
    a: { type: 'npc', draw: 'bussola', who: 'bussola', talk: async W => {
      const f = W.f;
      if (!f.bus1) {
        f.bus1 = 1;
        await say('bussola', ['Bem-vindo à Prefeitura! Eu sou a Prefeita Bússola. Eu sempre sei pra onde ir.', 'Quer dizer... eu SABIA. Desde que o Pêndulo parou o tempo, eu só fico girando.']);
        await say('bussola', ['Você é a brasa que caiu no porão, né? A cidade inteira já sabe. Fofoca de chaleira.', 'Deixa eu te contar como as coisas estão, porque ninguém mais conta direito.', 'O Avesso é feito de coisa esquecida. E coisa esquecida só fica quentinha enquanto alguém lembra dela lá em cima.', 'Desde que a dona da casa partiu, ninguém lembra. E desde que o relógio parou... está tudo esfriando.']);
        await say('album', ['E o Saco? A senhora viu o Saco?']);
        await say('bussola', ['Vi. Todo mundo viu. Ele vem de noite e leva as coisas "pro caminhão".', 'Ele diz que o caminhão vem AMANHÃ. Mas aqui o amanhã nunca chega. O tempo parou.', '...O que me preocupa é o contrário. Se o Pêndulo andar de novo... o amanhã chega.', 'E o caminhão também.']);
        await titaSay(W, ['...Então se a gente consertar o relógio, tudo vai pro lixo?', 'E se não consertar, tudo congela?', '...Que escolha horrível.']);
        await say('bussola', ['Por isso ninguém foi até a Torre. Até agora.', 'Se você vai, precisa passar pela Estação. E pra estrada da Estação precisa de um PASSE.', 'Eu assino com o maior prazer. O problema é a Câmara.', 'Cinco vereadores. Cinco dominós. Lá em cima. E eles não votam nada porque não concordam QUEM FALA PRIMEIRO.', 'Ajeita a ordem dos discursos pra mim? Sobe a escada ali do canto.']);
        return;
      }
      if (f.camara && !f.bus_passe) {
        f.bus_passe = 1;
        await say('bussola', ['A CÂMARA VOTOU! Em décadas, a primeira votação!', 'Aprovado por cinco a zero: a brasa pode passar. Aqui o seu passe.']);
        await W.giveKey('passe', true);
        await say('bussola', ['E... tem mais uma coisa. Ficou pendurada na parede da Câmara por cinquenta anos.', 'A festa mais famosa que essa praça já viu. Acho que pertence a esse seu álbum aí.']);
        await giveRetrato(W, 'r5');
        await say('bussola', ['Um casamento com campeonato de dominó... foi assim que os vereadores ficaram tão competitivos.', 'Agora vai. Leste. Sempre leste. Disso eu tenho certeza.']);
        W.gold(30); Sound.sfx('coin'); return say('narr', '(Você ganhou 30 fichas pela ordem pública.)');
      }
      if (!f.camara) return say('bussola', ['A Câmara fica lá em cima. Os dominós precisam falar na ordem certa.', 'Ouve todos eles primeiro. Depois bate o martelo.']);
      return say('bussola', U.pick([['Norte, sul, leste... Ai, tô girando de novo.'], ['Leste. Sempre leste. É pra lá que fica a Torre.'], ['Dizem que quem acha todas as páginas do diário encontra a menina. Lenda local.']]));
    } }
  }
});
AREAS.vila_camara = {
  name: 'Câmara da Vila', music: 'vila', theme: 'interior', count: false,
  map: carve(16, 11, m => { m.f(1, 2, 14, 9); m.f(1, 2, 2, 2, '-'); m.s(1, 2, 'd'); m.f(4, 3, 12, 3, 'o'); m.pts([[14, 2], [1, 9], [14, 9]], '|'); m.f(4, 7, 12, 9, ','); m.s(8, 8, 'm'); m.s(13, 6, 'r'); }),
  exits: {},
  after(W) {
    const f = W.f; const xs = [4, 6, 8, 10, 12], who = ['quina', 'sena', 'quadra', 'duque', 'terno'];
    who.forEach((k, i) => { const e = W.mkEnt({ type: 'npc', draw: 'domino', who: k, o: f2 => ({ n: DOM[k].n, happy: !!f2.camara }), talk: async W2 => { if (W2.f.camara) return say(k, U.pick([['Ordem! Ordem! ...Ai, que saudade de discutir.'], ['Votação histórica. Vou contar pros meus netinhos. Dominó tem neto?']])); W2.f['dom_' + k] = 1; await say(k, DOM[k].clue); } }, xs[i], 5); e.uid = W.key + ':dom' + k; W.ents.push(e); });
  },
  ents: {
    d: { type: 'warp', to: 'vila_pref', at: 'u', floor: '-' },
    r: { type: 'sign', draw: 'placa', text: ['(PAUTA DO DIA)', '(1. Decidir a ordem dos discursos.)', '(2. Votar o passe da brasa.)', '(Rabiscado embaixo: "item 1 em discussão desde 1987".)'] },
    m: { type: 'npc', draw: 'pedestal', o: f => ({ letter: '⚖', ok: !!f.camara }), talk: async W => {
      const f = W.f; if (f.camara) return say('narr', '(O martelo da Câmara descansa. Sessão encerrada.)');
      const heard = DOM_ORDEM.filter(k => f['dom_' + k]).length;
      if (heard < 5) return say('narr', ['(O martelo da Câmara. Pra abrir a sessão, você precisa da ordem dos discursos.)', `(Você ouviu ${heard} de 5 vereadores.)`]);
      const left = DOM_ORDEM.slice().sort((a, b) => DOM[a].nome.localeCompare(DOM[b].nome)), pick = [];
      for (let i = 0; i < 5; i++) {
        const c = await ask('narr', `(Quem fala em ${i + 1}º lugar?)`, [...left.map(k => DOM[k].nome), 'Desistir']);
        if (c == null || c >= left.length) return;
        pick.push(left.splice(c, 1)[0]);
      }
      if (pick.join() !== DOM_ORDEM.join()) {
        Sound.sfx('wrong'); FX.shake(3, 0.3);
        const bad = pick.find((k, i) => k !== DOM_ORDEM[i]);
        return say('narr', ['(Você bate o martelo. Os dominós se enfileiram... e o caos começa na hora.)', `("${DOM[bad].nome.toUpperCase()} NÃO ACEITA ESSA POSIÇÃO!" "QUESTÃO DE ORDEM!" "EU PEDI A PALAVRA!")`, '(A sessão é suspensa. De novo.)']);
      }
      for (let i = 0; i < 5; i++) { Sound.sfx('thud'); FX.shake(1, 0.1); await wait(0.22); }
      f.camara = 1; Ach.give('domino'); Sound.sfx('solve');
      await say('narr', ['(Sena, Duque, Terno, Quina, Quadra. Cada um fala na sua vez.)', '(Ninguém interrompe ninguém. É quase assustador.)', '(Votação: cinco a zero. APROVADO!)']);
      await titaSay(W, 'Democracia! Agora volta lá embaixo e fala com a Prefeita.');
    } }
  }
};

// ===================================================== CAPÍTULO 5 — ESTAÇÃO FANTASMA
const ANT_LINK = [[0, 1], [1, 2], [2, 3], [3]];
const ANT_START = [2, 1, 2, 1];
const DIAL_OK = [9, 8, 1];
AREAS.estacao = {
  name: 'A Estação Fantasma', chapter: 5, music: 'radio', theme: 'estacao',
  map: carve(60, 27, m => {
    m.f(1, 8, 12, 20); m.s(0, 13, '<'); m.s(0, 14, '<'); m.pts([[1, 8], [12, 20], [1, 20]], 'o'); m.s(12, 8, '|');
    m.s(3, 9, 'S'); m.s(10, 18, 'a'); m.s(2, 18, 'b'); m.s(8, 8, 't');
    m.s(6, 7, '%'); m.f(5, 4, 8, 6); m.s(6, 5, 'w'); m.s(7, 4, 'q');
    m.f(13, 12, 13, 13, '~'); m.s(13, 12, '3'); m.s(13, 13, '3');
    m.f(14, 4, 57, 7); m.f(14, 8, 57, 10, ';'); m.f(14, 11, 57, 14); m.f(14, 15, 57, 17, ';'); m.f(14, 18, 57, 21);
    m.f(20, 8, 21, 10, ':'); m.f(44, 8, 45, 10, ':'); m.f(30, 15, 31, 17, ':'); m.f(52, 15, 53, 17, ':');
    m.pts([[14, 4], [36, 4], [14, 21], [57, 21]], '|'); m.pts([[28, 11], [38, 14], [48, 11], [24, 18], [46, 21]], 'o');
    m.s(24, 5, 'j'); m.s(18, 20, 'k'); m.s(50, 5, 'l'); m.s(40, 20, 'm');
    m.s(16, 12, 'p'); m.s(26, 13, 'e'); m.f(55, 4, 57, 4, '-'); m.s(56, 4, 'u');
    m.s(55, 22, '%'); m.f(53, 23, 57, 25); m.s(56, 24, 'n');
    m.s(35, 12, 'x'); m.s(27, 19, 'y'); m.s(56, 13, 'i'); m.s(15, 6, 'f'); m.s(34, 21, 'g');
  }),
  exits: { '<': { to: 'vila', at: '>' } },
  init(W) { const f = W.f; if (!f.ant4) f.ant4 = ANT_START.slice(); },
  async rot(W, i) {
    const f = W.f; if (f.antenas) return say('narr', '(A antena está firme, apontando pro leste. Sinal cheio!)');
    for (const k of ANT_LINK[i]) f.ant4[k] = (f.ant4[k] + 1) % 4;
    Sound.sfx('switch');
    if (f.ant4.every(d => d === 1)) { f.antenas = 1; Ach.give('antenas'); Sound.sfx('solve'); await wait(0.3); await say('narr', ['(As quatro antenas apontam pro leste ao mesmo tempo.)', '(BZZZT! Lá em cima, no estúdio, um painel acende!)']); await titaSay(W, 'Sinal cheio! O estúdio fica lá em cima, no fim da plataforma de cima.'); }
  },
  ents: {
    a: { type: 'npc', draw: 'radinho', who: 'radinho', talk: async W => {
      if (await deliver(W, 'radinho')) return;
      if (W.f.dj === 'spared') return say('radinho', ['Ela voltou pro ar! E tá tocando música boa!', 'Até eu fiquei com a pilha cheia.']);
      if (!W.f.antenas) return say('radinho', ['Psst. As antenas das plataformas tão todas tortas.', 'Elas têm que apontar pro LESTE, pra Torre. Mas cuidado: são ligadas umas nas outras.', 'Mexeu numa, a da frente mexe junto. Só a última é sozinha. Começa por ela, sei lá. Eu sou só um rádio.']);
      return say('radinho', ['Psst. Ei. Tá ouvindo? Ninguém tá ouvindo.', 'A DJ Estática vive trancada no estúdio. Só abre se alguém sintonizar a rádio favorita dela.', 'Era uma rádio de saudade... noventa e alguma coisa. Vírgula alguma coisa.', 'Tinha um adesivo dela em todo canto da cidade. Até em baú velho.']);
    } },
    b: { type: 'npc', draw: 'controle', who: 'controle', talk: async W => { await say('controle', ['Ninguém nunca me acha.', 'Eu tava no sofá. EMBAIXO DA ALMOFADA.', 'O TEMPO TODO.']); } },
    t: { type: 'sign', draw: 'placa', text: ['(Um cartaz rasgado, de 1971:)', '("GRANDE BAILE DA RÁDIO SAUDADE — 9_,_ FM — no salão da paróquia")', '(Os números estão comidos pela umidade. Sobrou só o 9.)'] },
    j: { type: 'npc', draw: 'antenaObj', o: f => ({ dir: (f.ant4 || ANT_START)[0], ok: !!f.antenas }), talk: W => AREAS.estacao.rot(W, 0) },
    k: { type: 'npc', draw: 'antenaObj', o: f => ({ dir: (f.ant4 || ANT_START)[1], ok: !!f.antenas }), talk: W => AREAS.estacao.rot(W, 1) },
    l: { type: 'npc', draw: 'antenaObj', o: f => ({ dir: (f.ant4 || ANT_START)[2], ok: !!f.antenas }), talk: W => AREAS.estacao.rot(W, 2) },
    m: { type: 'npc', draw: 'antenaObj', o: f => ({ dir: (f.ant4 || ANT_START)[3], ok: !!f.antenas }), talk: W => AREAS.estacao.rot(W, 3) },
    e: { type: 'sign', draw: 'placa', text: ['(PLATAFORMA 2 — LINHA DO PARQUE)', '(Próximo trem: quando a música voltar.)'] },
    p: { type: 'npc', draw: 'apito', who: 'apito', talk: async W => {
      const f = W.f;
      if (f.dj) {
        await say('apito', f.dj === 'spared' ? ['PRIIIIII! Ouviu? A MÚSICA VOLTOU!', 'O maquinista acordou! O trem pro Parque tá na plataforma!'] : ['...O rádio parou de vez.', 'Mas o maquinista acordou com o barulho. O trem pro Parque tá na plataforma.']);
        const c = await ask('apito', 'Embarcar pro Parque?', ['Embarcar', 'Ainda não']);
        if (c !== 0) return say('apito', 'O trem espera. Trem de estação fantasma tem paciência.');
        Sound.sfx('bell'); await say('narr', ['(Você sobe no vagão. As luzes piscam. O trem range e começa a andar.)', '(Lá fora, a Estação vai ficando pequena. A música da rádio vai junto, baixinha, até sumir.)']);
        return W.go('parque', '<');
      }
      return say('apito', ['PRIIII! Atenção, passageiro: TRENS PARADOS.', 'O maquinista só acorda com música. E a música acabou quando a DJ se trancou no estúdio.', 'Liga as antenas, sintoniza o painel lá em cima e convence a moça a voltar pro ar.']);
    } },
    u: { type: 'warp', to: 'estacao2', at: 'd', floor: '-' },
    n: { type: 'npc', draw: 'next', who: 'next', talk: async W => {
      const f = W.f;
      if (f.met_next) return say('next', U.pick([['Sempre tem um próximo.', 'Próximo chefe. Próximo jogo. Próximo você.'], ['Pode ir. Eu fico aqui vendo o show.', 'A DJ manda bem, né? Eu sei. Eu que fiz.'], ['Se achar um bug... finge que é feature.'], ['Já achou as páginas do diário? Eu escondi umas bem escondidas. Desculpa.']]));
      f.met_next = true;
      await say('next', ['Opa. Você me achou.', 'Eu sou o THE NEXT ONE.', 'Fui eu que montei esse lugar inteiro. Eu e uma quantidade irresponsável de café.', 'Cada coisa aqui embaixo saiu de algum canto da minha cabeça. A Tita, a DJ, o Álbum... até aquele Botão chato.']);
      if (f.tita) await say('tita', ['É ELE?!', 'Pede autógrafo! Pede autógrafo!']);
      const c = await ask('next', 'Não conta pra ninguém que eu tô aqui, beleza?', ['Valeu pelo jogo!', 'Tá difícil!']);
      await say('next', c === 0 ? ['...Valeu você por jogar.', 'Sério. Um jogo sem ninguém jogando é só uma coisa esquecida.'] : [`Hahaha. Segura o ${KEY.run} que a brasa encolhe.`, 'E se cair num chefe, dá pra tentar de novo na hora. Eu deixei. De nada.']);
      Ach.give('next'); W.giveItem('cafe', true);
    } },
    w: { type: 'pickup', kind: 'page', id: 'p3' },
    q: { type: 'pickup', kind: 'gold', n: 25, where: 'num achados e perdidos' },
    i: { type: 'pickup', kind: 'item', id: 'paodequeijo' },
    f: { type: 'pickup', kind: 'mem', id: 'fita' },
    g: { type: 'pickup', kind: 'gold', n: 15, where: 'entre os trilhos' },
    x: { type: 'enemy', enemy: 'fita' },
    y: { type: 'enemy', enemy: 'antena' }
  },
  trig: {
    '3': async W => {
      const f = W.f; if (f.apito1) return; f.apito1 = 1;
      W.p.dir = 'right'; const p = W.ent('p'); Sound.sfx('bell');
      await say('apito', ['PRIIIIIIIIII!', 'Passageiro! Um passageiro DE VERDADE! Faz quarenta anos!']);
      if (p) await W.walkE(p, 14, 12, 140);
      await say('apito', ['Seu Apito, chefe da estação. Ao seu dispor.', 'Daqui sai a linha pro Parque. Saía. Ninguém mais embarca desde que a rádio saiu do ar.', 'O maquinista dorme. Só acorda com música. Sempre foi assim.']);
      await say('album', ['Rádio... a Rádio Saudade? Ela dançou num baile da Rádio Saudade! Foi lá que ela conheceu o vô!']);
      await say('apito', ['Então você precisa da DJ Estática. Ela tocou naquele baile. Ela toca até hoje... pra ninguém.', 'O estúdio é lá em cima. Mas sem as antenas apontadas, nem a porta dela abre.', 'Cuidado com os trilhos. Atravessa só pelas passarelas.']);
      if (p) await W.walkE(p, 16, 12, 140);
    },
  },
  hint: W => {
    const f = W.f;
    if (!f.antenas) return ['As quatro antenas têm que apontar pro LESTE.', 'Girar uma gira a próxima também. Menos a última, que gira sozinha.', 'Acerta as da frente primeiro e deixa a última pro fim. Ou o contrário... pensa!'];
    if (!f.radio_ok) return ['O painel do estúdio pede uma frequência. Rádio Saudade... noventa e oito vírgula alguma coisa?', 'Tinha um adesivo no baú lá no sótão, lembra?'];
    if (!f.dj) return ['A DJ tá no estúdio, lá em cima.'];
    return ['O Seu Apito disse que o trem pro Parque tá pronto. Fala com ele.'];
  },
  async enter(W, first) { if (first) await titaSay(W, ['A Estação Fantasma. Tudo que já tocou e ninguém ouviu termina aqui.', 'Cuidado: aqueles buracos são os trilhos. Não tem fundo.']); }
};
AREAS.estacao2 = {
  name: 'Estúdio da Rádio', music: 'radio', theme: 'estacao', count: false,
  map: carve(32, 15, m => {
    m.f(2, 3, 8, 9); m.f(2, 3, 4, 3, '-'); m.s(3, 3, 'd'); m.s(8, 3, '|');
    m.f(9, 5, 20, 9); m.pts([[9, 9], [20, 9]], 'o'); m.s(17, 8, 'r');
    m.s(21, 6, 'D'); m.s(21, 7, 'D'); m.f(22, 3, 29, 11); m.f(23, 3, 23, 11, '1'); m.s(27, 7, 'g'); m.pts([[22, 3], [29, 3], [29, 11], [22, 11]], '|');
  }),
  exits: {},
  doors: { D: { style: 'studio', open: f => !!f.radio_ok, on: async W => say('narr', ['(A porta do estúdio. Uma luz vermelha pisca: NO AR.)', W.f.antenas ? '(Trancada. O painel de sintonia do lado está aceso.)' : '(Trancada. O painel de sintonia do lado está apagado: SEM SINAL.)']) } },
  after(W) {
    const f = W.f; if (!f.dial) f.dial = [0, 0, 0];
    for (let i = 0; i < 3; i++) { const e = W.mkEnt({ type: 'npc', draw: 'digito', o: f2 => ({ d: f2.dial[i], ok: !!f2.radio_ok }), talk: async W2 => AREAS.estacao2.dialT(W2, i) }, 12 + i * 2, 5); e.uid = W.key + ':dial' + i; W.ents.push(e); }
  },
  async dialT(W, i) {
    const f = W.f; if (f.radio_ok) return say('narr', '(Sintonizado: 98,1. A música enche o corredor.)');
    if (!f.antenas) return say('narr', '(O botão gira, mas o painel está mudo. SEM SINAL. As antenas lá embaixo...)');
    f.dial[i] = (f.dial[i] + 1) % 10; Sound.sfx('tick');
    if (f.dial.every((d, k) => d === DIAL_OK[k])) { f.radio_ok = 1; Ach.give('radio'); Sound.sfx('save'); await say('narr', ['(9... 8... 1. Chhh... uma música antiga começa a tocar.)', '(Um CLIQUE vem da porta do estúdio.)']); await titaSay(W, 'Rádio Saudade! Noventa e oito vírgula um!'); }
  },
  ents: {
    d: { type: 'warp', to: 'estacao', at: 'u', floor: '-' },
    r: { type: 'sign', draw: 'painel', text: ['(O painel de sintonia. Três botões: dezena, unidade e o número depois da vírgula.)', '(Cada botão gira de 0 a 9.)'] },
    g: { type: 'boss', draw: 'dj', boss: 'dj', hideIf: f => f.dj === 'killed', talk: async W => { if (W.f.dj === 'spared') return say('dj', ['—chhh— Ouvinte VIP no estúdio!', 'Essa próxima é pra você. Só pra você.']); } }
  },
  trig: {
    '1': async W => {
      const f = W.f; if (f.dj) return;
      W.p.dir = 'right';
      await say('dj', ['—CHHHHH— ALÔ, ALÔ, OUVINTES DO AVESSO!', 'Aqui é a DJ ESTÁTICA, tocando os sucessos que vocês ESQUECERAM!', 'Opa... temos um ouvinte AO VIVO no estúdio?!', 'Faz décadas que ninguém liga pro programa...', 'SEU CALOR VAI AQUECER MINHAS VÁLVULAS! VAMOS DE PEDIDO MUSICAL!']);
      await titaSay(W, ['Cuidado, o som dela EMPURRA! Segura firme!']);
      const r = await bossResult(W, 'dj', await W.battle('dj'));
      if (r === 'kill') {
        await say('narr', ['(O chiado para. O ponteiro de sintonia cai pro zero.)', '(Debaixo da mesa de som, uma fotografia velha, colada com fita.)']);
        await giveRetrato(W, 'r3');
        await titaSay(W, ['...Silêncio.', 'Eu nunca tinha ouvido esse lugar tão quieto.']);
      } else {
        await say('dj', ['—chhh— Uau. Uau, uau.', 'Sabe qual foi o melhor programa que eu já fiz? O Baile da Rádio Saudade. 1971.', 'Tinha um moço que dançava MUITO mal. E uma moça que contava os pisões.', 'Eu toquei a mesma música três vezes seguidas só pra ver se ele melhorava. Não melhorou.', 'Alguém tirou uma foto naquela noite e deixou aqui no estúdio. Toma. Acho que é da sua coleção.']);
        await giveRetrato(W, 'r3');
        await say('dj', ['E agora... uma música pra acordar o maquinista. Volume no MÁXIMO!']);
        Sound.sfx('bell'); FX.shake(3, 0.5); W.giveItem('bolo', true);
        await titaSay(W, ['O trem! Ouvi o trem apitando lá embaixo!', 'Volta lá e fala com o Seu Apito!']);
      }
    }
  },
  hint: W => W.f.radio_ok ? (W.f.dj ? ['O trem tá esperando lá embaixo!'] : ['A DJ tá ali dentro.']) : ['Três botões: 9, 8, 1. Noventa e oito vírgula um!', 'Ah, mas só funciona se as antenas lá embaixo estiverem certas.']
};

// ===================================================== CAPÍTULO 6 — PARQUE PARADO
const CAVALOS = { e: 'VERMELHO', f: 'AZUL', h: 'AMARELO', j: 'VERDE', l: 'BRANCO' };
const CAV_COL = { e: '#e84a4a', f: '#3a8ad8', h: '#e8c23a', j: '#3ad88a', l: '#f4f0e6' };
const CAV_ORDEM = ['e', 'l', 'j', 'h', 'f'];
AREAS.parque = {
  name: 'O Parque Parado', chapter: 6, music: 'parque', theme: 'parque',
  map: carve(66, 37, m => {
    m.f(1, 14, 9, 20); m.s(0, 16, '<'); m.s(0, 17, '<'); m.s(3, 15, 'S'); m.pts([[1, 14], [9, 20]], 'o'); m.s(5, 14, 'd');
    m.f(10, 16, 10, 18, ','); m.f(11, 5, 50, 31); m.f(11, 16, 50, 18, ',');
    m.f(26, 13, 34, 21, '~'); m.s(30, 17, 'k'); m.pts([[27, 14], [28, 14], [29, 14], [31, 14], [32, 14], [33, 14], [27, 20], [33, 20], [26, 17], [34, 17]], 'z');
    m.s(14, 8, 'e'); m.s(46, 8, 'f'); m.s(12, 29, 'h'); m.s(48, 29, 'j'); m.s(30, 6, 'l');
    m.s(26, 23, 'r'); m.s(20, 11, 'b'); m.s(38, 24, 'c'); m.s(44, 12, 'w'); m.s(36, 9, 'q');
    m.f(16, 24, 22, 28, '#'); m.s(19, 28, 'm');
    m.f(12, 5, 18, 7, '"'); m.f(40, 26, 49, 31, '"'); m.f(11, 29, 16, 31, '"');
    m.pts([[11, 5], [50, 5], [24, 5], [11, 31], [50, 31], [36, 31], [40, 13]], '|'); m.pts([[22, 9], [38, 6], [25, 29], [45, 20], [14, 21]], 'o');
    m.s(51, 17, 'G'); m.s(51, 18, 'G'); m.f(52, 11, 60, 24); m.f(54, 11, 54, 24, '1'); m.s(58, 17, 'g'); m.pts([[52, 11], [60, 11], [52, 24], [60, 24]], '|');
    m.f(61, 17, 64, 18); m.s(62, 17, 'H'); m.s(62, 18, 'H'); m.s(65, 17, '>'); m.s(65, 18, '>');
    m.s(42, 32, '%'); m.f(41, 33, 45, 34); m.s(44, 34, 'a');
    m.s(33, 10, 'x'); m.s(20, 22, 'y'); m.s(13, 6, 'i'); m.s(12, 29, 'h'); m.s(48, 29, 'j');
  }),
  exits: { '<': { to: 'estacao', at: 'e' }, '>': { to: 'beco', at: '<' } },
  doors: {
    G: { style: 'gate', open: f => !!f.carrossel, on: async W => { await say('narr', ['(Um portão de ferro com uma placa: "CAIXA DE SURPRESAS — SÓ ABRE COM O CARROSSEL GIRANDO".)']); } },
    H: { style: 'gate', open: f => !!f.mola, on: async W => { await say('narr', ['(O portão dos fundos do parque. Atrás dele, ruas escuras e chuva.)', '(Ele não abre enquanto o dono do parque não deixar.)']); } }
  },
  async lever(W, ch) {
    const f = W.f; if (f.carrossel) return say('narr', '(A alavanca está travada. O carrossel gira feliz.)');
    f.car_seq = f.car_seq || []; f.car_seq.push(ch); Sound.sfx('switch');
    const ok = f.car_seq.every((c, i) => c === CAV_ORDEM[i]);
    if (!ok) { f.car_seq = []; Sound.sfx('wrong'); return say('narr', [`(Você puxa a alavanca ${CAVALOS[ch]}.)`, '(Lá no centro, os cavalinhos relincham desafinados. Todas as alavancas do parque voltam pro lugar.)']); }
    if (f.car_seq.length < 5) return say('narr', `(Você puxa a alavanca ${CAVALOS[ch]}. Lá no centro, um cavalinho acende! (${f.car_seq.length}/5))`);
    f.carrossel = 1; Ach.give('carrossel'); Sound.sfx('solve'); FX.doFlash('255,220,140', 0.3);
    await say('narr', ['(As cinco luzes acendem. Uma musiquinha de caixinha de música começa...)', '(O CARROSSEL GIRA! Lá no fundo, o portão de ferro range e abre.)']);
    await titaSay(W, 'Olha como ele gira! Faz décadas que eu não via isso!');
  },
  ents: {
    d: { type: 'sign', draw: 'placa', text: ['(ESTAÇÃO PARQUE)', '(Último trem: há muito tempo. Próximo trem: agora, pelo visto.)'] },
    k: { type: 'npc', draw: 'carrossel', noShadow: true, o: f => ({ on: !!f.carrossel }), talk: async W => say('narr', W.f.carrossel ? ['(O carrossel gira, gira. Os cavalinhos sobem e descem.)'] : ['(Um carrossel parado. Cinco cavalinhos de cores diferentes.)', '(Cinco alavancas coloridas estão espalhadas pelo parque. Cada uma solta um cavalinho.)']) },
    z: { type: 'sign', text: ['(A cerquinha do carrossel. Não dá pra passar por aqui.)'] },
    e: { type: 'npc', draw: 'alavanca', o: f => ({ on: !!f.carrossel || (f.car_seq || []).includes('e'), col: CAV_COL.e }), talk: W => AREAS.parque.lever(W, 'e') },
    f: { type: 'npc', draw: 'alavanca', o: f => ({ on: !!f.carrossel || (f.car_seq || []).includes('f'), col: CAV_COL.f }), talk: W => AREAS.parque.lever(W, 'f') },
    h: { type: 'npc', draw: 'alavanca', o: f => ({ on: !!f.carrossel || (f.car_seq || []).includes('h'), col: CAV_COL.h }), talk: W => AREAS.parque.lever(W, 'h') },
    j: { type: 'npc', draw: 'alavanca', o: f => ({ on: !!f.carrossel || (f.car_seq || []).includes('j'), col: CAV_COL.j }), talk: W => AREAS.parque.lever(W, 'j') },
    l: { type: 'npc', draw: 'alavanca', o: f => ({ on: !!f.carrossel || (f.car_seq || []).includes('l'), col: CAV_COL.l }), talk: W => AREAS.parque.lever(W, 'l') },
    r: { type: 'sign', draw: 'placa', text: ['(REGULAMENTO DO CARROSSEL — página 1 de 5)', '("Os cinco cavalinhos saem um de cada vez. Puxe as alavancas na ordem em que eles saem.")', '("Regra 1: o VERMELHO nunca sai por último.")', '(As outras páginas foram parar em algum canto do parque. Típico.)'] },
    b: { type: 'sign', draw: 'placa', text: ['(BILHETERIA — fechada.)', '(Um papel colado no vidro: "Regulamento, página 2: o AZUL sai LOGO DEPOIS do AMARELO.")'] },
    c: { type: 'npc', draw: 'cavalinho', who: 'cavalo', o: f => ({ col: '#e84a4a', on: !!f.carrossel }), talk: async W => {
      if (W.f.carrossel) return say('cavalo', ['IIIRRRRHH! Eu tô GIRANDO! Quer dizer, os meus irmãos tão. Eu fugi. Mas tô feliz!']);
      return say('cavalo', ['Eu fugi do carrossel. Ele parou e eu fiquei entediado.', 'Quer saber da ordem? A página 3 do regulamento sou EU que sei de cor:', '"O VERMELHO sai ANTES do VERDE. Mas não LOGO antes." Eu dou um espaço pra ele. Sou educado.']);
    } },
    w: { type: 'npc', draw: 'roda', noShadow: true, o: f => ({ on: !!f.carrossel, pipa: f.pipa === 1 }), talk: async W => {
      const f = W.f;
      if (f.pipa === 1 && f.carrossel) {
        f.pipa = 2; Sound.sfx('solve');
        await say('narr', '(Com o parque funcionando, a roda-gigante dá uma volta... e a Pipa se solta lá no alto!)');
        await say('pipa', ['WIIIII! De novo livre! Valeu!', 'Vou voar pro norte. Lá venta mais forte!', 'Se eu sumir... me procura no frio, tá?']);
        return;
      }
      if (f.pipa === 1) await say('pipa', ['Ei! EI! Lá em cima! Sou eu, a Pipa!', 'Enganchei na roda-gigante. De novo. Se essa roda girasse um pouquinho, eu me soltava!']);
      return say('narr', ['(Uma roda-gigante enferrujada. Na cabine de baixo, um papel dobrado:)', '("Regulamento, página 5: o VERDE também não é o último. Coitado do VERDE, nunca é nada.")']);
    } },
    m: { type: 'warp', to: 'parque_espelhos', at: 'v', draw: 'portaCasa', sign: 'ESPELHOS', col: '#5a2a6a' },
    q: { type: 'pickup', kind: 'gold', n: 35, where: 'no fundo da barraca de tiro ao alvo' },
    i: { type: 'pickup', kind: 'item', id: 'algodao' },
    a: { type: 'pickup', kind: 'gold', n: 40, where: 'num cofrinho de porquinho quebrado' },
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
      if (r === 'kill') {
        await say('narr', ['(A manivela para. A mola cai, mole, pra fora da caixa.)', '(No fundo da caixa, uma foto de um menino rindo.)']);
        await giveRetrato(W, 'r6');
        await titaSay(W, ['A manivela parou.', '...Nenhuma surpresa.']);
      } else {
        await say('mola', ['Hahaha! HAHAHA! Que dia!', '...Sabe, eu tinha um dono. O Paulinho. Ele tinha medo de TUDO.', 'Chorou no primeiro susto. No segundo, riu. No terceiro, não parou mais!', 'A mãe dele girou minha manivela umas mil vezes naquele ano. A mãe dele ria mais que ele.', 'Eu guardei a foto no fundo da caixa. Toma. Surpresa de verdade é ter alguém pra mostrar.']);
        await giveRetrato(W, 'r6');
        await say('album', ['O Paulinho... é o seu pai, né? Ele tinha quatro anos nessa foto.']);
        W.giveItem('algodao', true);
        await titaSay(W, ['O portão dos fundos abriu! Lá fora... tá chovendo.']);
      }
    }
  },
  hint: W => {
    const f = W.f;
    if (!f.carrossel) return ['Cinco alavancas, cinco cavalinhos. O regulamento diz a ordem, mas as páginas estão espalhadas.', 'Uma tá na placa perto do carrossel, uma na bilheteria, uma o cavalinho fujão sabe, uma na roda-gigante...', '...e a última tá na Casa dos Espelhos. Boa sorte lá dentro.'];
    if (!f.mola) return ['O portão do Seu Mola abriu! Ele adora susto. Dá um susto de mentirinha pra ele.'];
    return ['O portão dos fundos dá pro Beco da Chuva.'];
  },
  async enter(W, first) { if (first) await titaSay(W, ['Um parque de diversões! Parado no meio de uma tarde que nunca acabou.', 'Eu sempre quis andar de roda-gigante. Mariposa nunca é convidada.']); }
};
AREAS.parque_espelhos = {
  name: 'Casa dos Espelhos', music: 'parque', theme: 'espelhos', count: false,
  map: carve(25, 19, m => {
    m.grid(1, 1, mazeRows(11, 8, 31, '#', '.')); m.s(2, 18, 'v'); m.s(3, 18, 'v'); m.s(2, 17, '.'); m.s(3, 17, '.'); m.f(2, 17, 3, 17);
    m.s(22, 2, 'r'); m.s(12, 9, 'g');
  }),
  exits: { v: { to: 'parque', at: 'm' } },
  ents: {
    r: { type: 'sign', draw: 'espelho', talk: async W => { Ach.give('espelhos'); await say('narr', ['(No espelho do fundo, alguém escreveu ao contrário. Você lê pelo reflexo:)', '("Regulamento, página 4: o BRANCO sai em 2º ou em 4º. Nunca nas pontas, nunca no meio.")', '(Do lado, menorzinho: "...e não conta pro VERMELHO que ele é o mais rápido.")']); } },
    g: { type: 'pickup', kind: 'gold', n: 20, where: 'atrás de um espelho rachado' }
  },
  async enter(W, first) { if (first) await titaSay(W, ['Que monte de mariposa linda! ...Ah. Sou eu. Várias vezes.', 'A página do regulamento tá no fundo. Bem no fundo.']); }
};
