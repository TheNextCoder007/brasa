'use strict';
// ================= ÁREAS 1.0 (parte 3): Beco, Quintal, Biblioteca, Cozinha, Torre e o quarto da Nina =================

// ===================================================== CAPÍTULO 7 — BECO DA CHUVA (rua, prédio e telhados)
const LAMP_EDGES = [[0, 1], [1, 2], [2, 3], [3, 4], [1, 3]];
AREAS.beco = {
  name: 'O Beco da Chuva', chapter: 7, music: 'rain', theme: 'beco', dark: true, rain: true,
  map: carve(64, 24, m => {
    m.s(0, 11, '<'); m.s(0, 12, '<'); m.f(1, 9, 18, 14); m.pts([[5, 9], [15, 14]], '|'); m.pts([[10, 9], [3, 14], [13, 10]], 'o');
    m.f(8, 9, 8, 14, '1');
    m.f(19, 10, 30, 11); m.f(29, 12, 30, 14); m.pts([[23, 11], [26, 10]], 'o'); m.s(28, 10, '|');
    m.s(24, 9, '%'); m.f(23, 6, 25, 8); m.s(24, 7, 'w');
    m.f(31, 9, 47, 15); m.f(36, 3, 46, 8, '#'); m.s(41, 8, 'p'); m.pts([[31, 9], [47, 15], [35, 15]], 'o'); m.s(47, 9, '|');
    m.s(33, 12, 'a'); m.s(45, 12, 'i'); m.s(12, 13, 'x'); m.s(2, 9, 's'); m.s(3, 12, 'S');
    // lado leste: só se chega descendo a escada de incêndio dos telhados
    m.f(50, 5, 54, 20); m.s(51, 5, 'e'); m.s(55, 12, 'G'); m.s(55, 13, 'G'); m.f(56, 6, 62, 20); m.f(57, 6, 57, 20, '2');
    m.s(60, 12, 'g'); m.s(58, 7, 'b'); m.pts([[56, 6], [62, 20], [50, 20]], '|'); m.s(52, 19, 'j'); m.s(61, 19, 'm'); m.s(52, 15, 'y');
    m.s(63, 12, '>'); m.s(63, 13, '>'); m.s(53, 9, 'S'); m.f(48, 10, 49, 14, '$');
  }),
  mods: f => { const L = []; if (f.sombrinha) for (let y = 10; y <= 14; y++) for (const x of [48, 49]) L.push([x, y, '.']); return L; },
  exits: { '<': { to: 'parque', at: '>' }, '>': { to: 'quintal', at: '<', cond: f => !!f.sombrinha, blocked: W => say('narr', '(A rua continua alagada pra lá. A Sombrinha está no caminho.)') } },
  doors: { G: { style: 'gate', open: f => !!f.postes, on: async W => { await say('narr', ['(Um portão enferrujado. Plaquinha: "SÓ ABRO QUANDO O BECO TIVER LUZ".)', '(Lá em cima, nos telhados, dá pra ver cinco postes apagados.)']); } } },
  ents: {
    a: { type: 'npc', draw: 'gato', who: 'gato', talk: async W => {
      if (await deliver(W, 'gato')) return;
      if (W.f.sombrinha === 'spared') return say('gato', ['Parou de chover em cima dela.', 'Miau. Tô treinando o miau. Tá bom?']);
      await say('gato', ['Miau. É assim que faz? Faz tempo que ninguém brinca comigo.', 'A Sombrinha fica no ponto de ônibus, do outro lado. Chovendo nela mesma.', 'Mas a rua do ponto alagou. Só dá pra chegar lá por cima. Pelos telhados.', 'O Chapéu-Coco do prédio tem a chave do telhado. Ele é meio rabugento. Chapéu, né.']);
    } },
    p: { type: 'warp', to: 'beco_predio', at: 'v', draw: 'portaCasa', sign: 'PRÉDIO', col: '#2a3a5a' },
    e: { type: 'sign', draw: 'placa', text: ['(A escada de incêndio. Ela sobe até os telhados.)'], talk: async W => { const c = await ask('narr', '(A escada de incêndio sobe até os telhados. Subir?)', ['Subir', 'Ficar']); if (c === 0) await W.go('beco_telhado', 'e'); } },
    b: { type: 'sign', draw: 'placa', text: ['(PONTO DE ÔNIBUS)', '(Linha 1971 — Centro. Próximo ônibus: ATRASADO.)', '(Alguém escreveu com caneta: "esperando desde sempre".)'] },
    s: { type: 'chaser', draw: 'saco', speed: 140, showIf: f => f.chase2 === 1, activeIf: f => f.chase2 === 1, caught: async (W, e) => {
      const f = W.f; Sound.sfx('hurt'); FX.shake(4, 0.3);
      await FX.fadeTo(1, 0.3); W.p.x = 10 * TS + 16; W.p.y = 11 * TS + 28; e.x = 2 * TS + 16; e.y = 11 * TS + 28; e.ti = 0; W.trail = [{ x: W.p.x, y: W.p.y }]; W.updCam(true); await FX.fadeTo(0, 0.3);
      await say('narr', '(O Saco te arrasta de volta pro começo da rua. Você escorrega do rasgo de novo.)');
    } },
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
      const f = W.f; if (f.chase2) return;
      f.chase2 = 1; W.refresh(); const s = W.ents.find(e => e.type === 'chaser'); if (s) s.paused = true;
      FX.shake(3, 0.4); Sound.sfx('thud');
      await say('narr', ['(Um caminhão de lixo passa pela esquina sem fazer barulho nenhum.)', '(Ele para. A tampa abre. Alguma coisa preta escorrega de lá de dentro.)']);
      await say('saco', ['Você de novo.', 'E com o álbum. Que bom. Eu vim buscar.', 'Me dá ele. Ninguém precisa de foto velha.']);
      await say('album', ['NÃO! Corre! Pro prédio, lá no fim da rua!']);
      W.trail = [{ x: W.p.x, y: W.p.y }]; if (s) { s.paused = false; s.ti = 0; }
    },
    '2': async W => {
      const f = W.f; if (f.sombrinha) return;
      W.p.dir = 'right';
      await say('sombrinha', ['...você também foi esquecida na chuva?', 'Eu fiquei nesse ponto de ônibus. Ele disse "já volto".', 'Já faz... chuva demais.', 'Se eu te cobrir... você fica? Fica aqui embaixo comigo.', 'Pra sempre.']);
      await titaSay(W, ['Tá escuro... fica perto da sua luz. Vai dar certo.']);
      const r = await bossResult(W, 'sombrinha', await W.battle('sombrinha'));
      if (r === 'kill') {
        await say('narr', ['(A Sombrinha se fecha sozinha e cai no chão molhado.)', '(Dentro dela, dobrada com cuidado, uma fotografia seca.)']);
        await giveRetrato(W, 'r4');
        await titaSay(W, ['A chuva parou.', '...Não do jeito que eu queria.']);
      } else {
        await say('sombrinha', ['Obrigada por ficar um pouquinho.', 'Sabe quem disse "já volto"? Um moço de chapéu. Ele me abriu em cima de uma moça, numa chuva igual a essa.', 'Levou ela até em casa, a pé. Ficou encharcado. Ela não molhou nem a barra do vestido.', 'Depois ele voltou pro ponto pra me buscar... mas o ônibus chegou primeiro, e ele subiu correndo pra não perder.', 'Eu guardei a foto que tiraram deles na porta da casa dela. Toma.']);
        await giveRetrato(W, 'r4');
        await say('sombrinha', ['...Ele não me esqueceu. Ele só não conseguiu voltar.', 'Acho que isso é diferente.']);
        await titaSay(W, ['Olha... parou de chover nela.', 'E lá no fim da rua, a água tá baixando. Dá pra passar!']);
      }
    }
  },
  hint: W => {
    const f = W.f;
    if (f.chase2 === 1) return ['CORRE pro prédio no fim da rua!'];
    if (!f.chave_telhado) return ['O Chapéu-Coco mora no prédio. Ele tem a chave do telhado.'];
    if (!f.postes) return ['Os cinco postes ficam nos telhados. Mas foram ligados errado: acender um mexe nos vizinhos de fio.'];
    if (!f.sombrinha) return ['O portão do ponto de ônibus abriu. A Sombrinha tá lá.'];
    return ['A rua alagada secou. Pro leste, um muro com neve por cima... é o quintal!'];
  },
  async enter(W, first) { if (first) await titaSay(W, ['Beco da Chuva. Aqui nunca para de chover.', 'Fica perto de mim. Eu brilho um pouquinho.']); }
};
AREAS.beco_predio = {
  name: 'Prédio da Rua da Chuva', music: 'rain', theme: 'interior', count: false,
  map: carve(34, 17, m => {
    m.f(1, 3, 13, 11); m.s(6, 12, 'v'); m.s(7, 12, 'v'); m.f(1, 3, 3, 3, '-'); m.s(2, 3, 'u'); m.pts([[13, 3], [1, 11], [13, 11]], 'o'); m.f(5, 5, 9, 9, ','); m.s(10, 5, 'c');
    m.f(18, 3, 32, 11); m.f(18, 3, 20, 3, '-'); m.s(19, 3, 'd'); m.f(30, 3, 32, 3, '-'); m.s(31, 3, 't'); m.pts([[22, 3], [26, 3]], '|');
    m.f(18, 7, 32, 7, ','); m.pts([[18, 11], [32, 11], [24, 11]], 'o'); m.s(28, 9, 'r');
    m.s(21, 12, '%'); m.f(19, 13, 23, 14); m.s(22, 14, 'g'); m.s(30, 10, 'y');
  }),
  exits: { v: { to: 'beco', at: 'p' } },
  ents: {
    u: { type: 'warp', to: 'beco_predio', at: 'd', floor: '-' },
    d: { type: 'warp', to: 'beco_predio', at: 'u', floor: '-' },
    t: { type: 'warp', to: 'beco_telhado', at: 'd', floor: '-', cond: f => !!f.chave_telhado, blocked: W => say('narr', ['(Uma escadinha até o alçapão do telhado. Cadeado.)', '(Alguém aqui no prédio deve ter a chave.)']) },
    c: { type: 'npc', draw: 'chapeu', who: 'chapeu', talk: async W => {
      const f = W.f;
      if (f.chave_telhado) return say('chapeu', U.pick([['Hmpf. Ainda aqui?', 'Telhado molhado escorrega. Não diz que eu não avisei.'], ['Ele tirava eu da cabeça pra cumprimentar todo mundo. Até poste.']]));
      f.chave_telhado = 1;
      await say('chapeu', ['Hmpf. Visita. Num prédio esquecido. Que novidade.', '...Esse álbum aí. Deixa eu ver.', '...', 'É ela. A moça da chuva.']);
      await say('album', ['O senhor conheceu ela?']);
      await say('chapeu', ['Eu era do Antônio. O chapéu do Antônio. Ele me usava em todo lugar.', 'Na noite da chuva, ele me tirou da cabeça pra cumprimentar o pai dela na porta. Educado, o Antônio.', 'Ficou tão nervoso que me esqueceu no portão. E esqueceu o guarda-chuva lá no ponto.', 'Dois esquecidos numa noite só. Foi a noite mais feliz da vida dele.']);
      await say('chapeu', ['Você quer chegar no ponto de ônibus, né? A rua de lá alagou faz tempo.', 'Vai por cima. Pelos telhados. Toma a chave do alçapão.']);
      await say('narr', '(Você ganhou a chave do telhado. Ela é pequena e cheira a feltro.)');
      await titaSay(W, ['Telhado! Na chuva! No escuro! ...Que ótimo.']);
    } },
    r: { type: 'sign', draw: 'placa', text: ['(Quadro de avisos do prédio:)', '("Os postes do telhado foram instalados pelo eletricista Seu Fio, que trocou todos os fios."', '("Acender um poste acende ou apaga os postes ligados nele. RECLAMAÇÕES: com o Seu Fio. Que sumiu.")'] },
    g: { type: 'pickup', kind: 'gold', n: 30, where: 'num vaso de samambaia de plástico' },
    y: { type: 'enemy', enemy: 'galocha' }
  },
  async enter(W, first) {
    const f = W.f;
    if (f.chase2 === 1) { f.chase2 = 2; Ach.give('fuga2'); Sound.sfx('door'); await say('narr', ['(Você bate a porta do prédio. Do lado de fora, o Saco se amassa no vidro.)']); await say('saco', ['...Tá bom. Eu espero.', 'Eu sou ótimo em esperar. Eu sou o que sobra depois que todo mundo vai embora.']); await titaSay(W, ['Ufa. Ufa. UFA.']); }
  }
};
AREAS.beco_telhado = {
  name: 'Os Telhados', music: 'rain', theme: 'beco', dark: true, rain: true, count: false, darkCol: 'rgba(3,5,14,0.72)',
  map: carve(46, 25, m => {
    m.f(1, 2, 44, 23, ';');
    m.f(1, 3, 9, 9, '.'); m.f(13, 3, 21, 10, '.'); m.f(25, 4, 33, 12, '.'); m.f(13, 14, 21, 21, '.'); m.f(25, 16, 35, 21, '.'); m.f(37, 6, 43, 21, '.');
    m.f(10, 6, 12, 6, ':'); m.f(22, 8, 24, 8, ':'); m.f(17, 11, 17, 13, ':'); m.f(22, 18, 24, 18, ':'); m.f(34, 8, 36, 8, ':'); m.f(36, 19, 36, 19, ':');
    m.f(2, 3, 4, 3, '-'); m.s(3, 3, 'd'); m.s(42, 20, 'e'); m.s(7, 8, 'r');
    m.s(5, 4, 'l'); m.s(17, 4, 'm'); m.s(29, 5, 'n'); m.s(17, 20, 'q'); m.s(30, 17, 'u');
    m.pts([[9, 3], [21, 10], [13, 21], [33, 4], [43, 6]], 'o'); m.s(41, 8, 'g'); m.s(27, 10, 'x');
  }),
  exits: {},
  lampIdx: { l: 0, m: 1, n: 2, q: 3, u: 4 },
  async lampToggle(W, e) {
    const f = W.f; if (f.postes) return say('narr', '(O poste brilha. Lá embaixo, o beco inteiro está dourado.)');
    const i = this.lampIdx[e.ch], nb = new Set([i]); for (const [a, b] of LAMP_EDGES) { if (a === i) nb.add(b); if (b === i) nb.add(a); }
    for (const ent of W.ents) if (ent.type === 'lamp' && nb.has(this.lampIdx[ent.ch])) { const id = 'lamp_' + ent.uid; W.f[id] = W.f[id] ? 0 : 1; }
    Sound.sfx('flame'); FX.doFlash('255,210,120', 0.15);
    const lit = W.ents.filter(x => x.type === 'lamp' && W.lampLit(x)).length;
    if (lit === 5) { f.postes = 1; Ach.give('poste'); Sound.sfx('solve'); await say('narr', ['(Os cinco postes acendem juntos. Lá embaixo, o beco inteiro fica dourado.)', '(Um portão range ao longe: o do ponto de ônibus.)']); await titaSay(W, 'Que lindo... a chuva brilha! Desce pela escada de incêndio, lá no último telhado!'); }
  },
  over(W) {
    ctx.strokeStyle = 'rgba(40,40,50,.9)'; ctx.lineWidth = 2;
    const L = {}; for (const e of W.ents) if (e.type === 'lamp') L[this.lampIdx[e.ch]] = e;
    for (const [a, b] of LAMP_EDGES) { const A = L[a], B = L[b]; if (!A || !B) continue; const sag = 30; ctx.beginPath(); ctx.moveTo(A.x, A.y - 60); ctx.quadraticCurveTo((A.x + B.x) / 2, (A.y + B.y) / 2 - 60 + sag, B.x, B.y - 60); ctx.stroke(); }
  },
  ents: {
    d: { type: 'warp', to: 'beco_predio', at: 't', floor: '-' },
    e: { type: 'sign', draw: 'placa', talk: async W => { const c = await ask('narr', '(A escada de incêndio desce até o ponto de ônibus. Descer?)', ['Descer', 'Ficar']); if (c === 0) await W.go('beco', 'e'); } },
    r: { type: 'sign', draw: 'placa', text: ['(Um bilhete amassado, preso com fita isolante:)', '("Postes do telhado: cada um está ligado por fio nos vizinhos. Siga os fios."', '("Mexeu num, mexe em todos que estão no mesmo fio. — Seu Fio")'] },
    l: { type: 'lamp', radius: 120 }, m: { type: 'lamp', radius: 120 }, n: { type: 'lamp', radius: 120 }, q: { type: 'lamp', radius: 120 }, u: { type: 'lamp', radius: 120 },
    g: { type: 'pickup', kind: 'gold', n: 25, where: 'numa calha entupida' },
    x: { type: 'enemy', enemy: 'goteira' }
  },
  hint: W => W.f.postes ? ['Pronto! Desce pela escada de incêndio, no telhado do canto.'] : ['Cada poste tá ligado por fio nos vizinhos. Acender um vira os que estão no mesmo fio.', 'Dá pra fazer com três toques. Qual poste tem mais fios?'],
  async enter(W, first) { if (first) await titaSay(W, ['Os telhados! Cuidado com a beirada. Lá embaixo é a rua.', 'Anda só nas tábuas pra atravessar.']); }
};

// ===================================================== CAPÍTULO 8 — QUINTAL DE INVERNO
const LAGO1 = [
  '##############',
  '#..*o*o***o**#',
  '#..*o********#',
  '#..o**o******#',
  '#..********o*#',
  '#..***o*c****#',
  '#..**ooo*****#',
  '#..*o********#',
  '#..*o****o***#',
  '##############'];
const LAGO2 = [
  '###################',
  '#..**o*******o****#',
  '#..*********oo****#',
  '#..x***o******o***#',
  '#..**o*****o**o*o*#',
  '#..o*o***********..',
  '#..o******o*****o*#',
  '#..********o*****o#',
  '#..******o*o**o***#',
  '###################'];
AREAS.quintal = {
  name: 'O Quintal de Inverno', chapter: 8, music: 'gelo', theme: 'gelo', snow: true,
  map: carve(64, 33, m => {
    m.s(0, 16, '<'); m.s(0, 17, '<'); m.f(1, 6, 12, 26, '"'); m.f(4, 10, 9, 20); m.pts([[1, 6], [12, 6], [1, 26]], '|'); m.pts([[3, 22], [10, 24]], 'o');
    m.s(3, 8, 'S'); m.s(6, 13, 'a'); m.s(10, 11, 'r');
    m.grid(14, 3, LAGO1); m.s(14, 8, '.'); m.s(13, 8, '.');
    m.grid(14, 19, LAGO2); m.s(14, 24, '.'); m.s(13, 24, 'b'); m.s(11, 22, 'n');
    m.f(33, 24, 34, 24); m.f(35, 14, 54, 30, '"'); m.f(37, 18, 52, 28); m.pts([[35, 14], [54, 14], [54, 30], [35, 30]], '|'); m.pts([[40, 20], [48, 26]], 'o');
    m.f(13, 15, 34, 15); m.s(31, 15, 'Q'); m.s(38, 16, 'S');
    m.f(55, 21, 62, 22); m.s(57, 21, 'D'); m.s(57, 22, 'D'); m.s(63, 21, '>'); m.s(63, 22, '>');
    m.s(45, 16, 'k'); m.s(51, 29, 'h'); m.s(45, 24, 'y'); m.s(33, 24, '4'); m.s(43, 28, 'i');
    m.s(6, 27, '%'); m.f(5, 28, 7, 28); m.s(6, 28, 'w');
  }),
  exits: { '<': { to: 'beco', at: '>' }, '>': { to: 'biblioteca', at: '<' } },
  doors: {
    Q: { style: 'ice', open: f => !!f.gelo_atalho, on: async W => {
      if (W.p.x > 31 * TS) { W.f.gelo_atalho = 1; Sound.sfx('flame'); FX.doFlash('255,180,90', 0.3); return say('narr', ['(Você encosta sua brasa no bloco de gelo.)', '(Ssssss... ele derrete! Agora tem um atalho entre os dois lados do quintal.)']); }
      return say('narr', ['(Um bloco de gelo grosso tapa a passagem.)', '(Do outro lado dá pra ver uma luzinha. Daqui você não alcança.)']);
    } },
    D: { style: 'secret', open: f => !!f.neve2, on: async W => say('narr', ['(A porta dos fundos da casa. Trancada por dentro.)', '(Pela fresta, dá pra ver estantes e mais estantes de livros.)']) }
  },
  ents: {
    a: { type: 'npc', draw: 'pinguim', who: 'pinguim', talk: async W => {
      if (await deliver(W, 'pinguim')) return;
      return say('pinguim', ['Olá! Pinguim de Geladeira, às suas ordens. Eu caí da porta e vim parar aqui.', 'Os lagos são escorregadios. Você só para quando bate em alguma coisa, ou quando chega na terra firme.', 'E se empurrar alguma coisa no gelo, ela escorrega até bater também. Física de geladeira.']);
    } },
    r: { type: 'sign', draw: 'placa', text: ['(QUINTAL DA DONA NINA)', '(Proibido pisar na horta. Que está embaixo de um metro de neve.)'] },
    b: { type: 'npc', draw: 'boneco', who: 'boneco', hideIf: f => !!f.neve2, talk: async W => {
      const f = W.f;
      if (W.hasKey('cenoura')) {
        W.takeKey('cenoura'); f.neve2 = 1; Sound.sfx('solve');
        await say('narr', '(Você encaixa a cenoura no rosto do boneco. Plóc.)');
        await say('boneco', ['MEU NARIZ! Eu tô inteiro de novo!', 'Sabe quem me fez? Uma senhora e um menininho. Na geada de 94.', 'Não era neve de verdade. Era só gelo fininho na grama. Mas o menino jurava que era neve.', 'Eu era do tamanho de uma garrafa. Ela disse que eu era o primeiro boneco de neve do Brasil.']);
        await say('boneco', ['Ela tirou uma foto. O menino tava de gorro vermelho, todo sério, segurando a cenoura.', 'Eu guardei. Debaixo do chapéu. Toma.']);
        await giveRetrato(W, 'r7');
        await say('album', ['...O menino de gorro vermelho.', `É você, ${NOME()}. Você tinha três anos.`]);
        await titaSay(W, ['...Você?', '...Ah. Então era por isso que o Avesso te deixou entrar.']);
        await say('boneco', ['Vou sair da frente do lago. Lá do outro lado tem a porta dos fundos da casa. Eu destranquei. Boa sorte, menino de gorro.']);
        W.refresh(); return;
      }
      if (!f.neve1) { f.neve1 = 1; return say('boneco', ['Ah... uma brasa. Você vai me derreter?', 'Não precisa ter medo de mim, não. Eu só estou... incompleto.', 'O vento levou meu nariz. Uma cenoura. Ela escorregou lá pro meio do lago de cima.', 'Eu não saio daqui sem nariz. Boneco sem nariz não tem cara.', 'Se você trouxer... eu saio da frente do lago de baixo. Combinado?']); }
      return say('boneco', ['A cenoura tá na ilhazinha do lago de cima.', 'No gelo, a gente só para quando bate. Pensa antes de escorregar.']);
    } },
    n: { type: 'npc', draw: 'boneco', who: 'boneco', showIf: f => !!f.neve2, talk: async W => say('boneco', ['Ainda tô aqui. Feliz. Derretendo devagarinho. Tá tudo bem.', 'O lago de baixo é mais difícil. Tem uma caixa na beira. Ela pode virar freio, se você empurrar no lugar certo.']) },
    c: { type: 'pickup', kind: 'kitem', id: 'cenoura' },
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
    x: { type: 'push', draw: 'caixa', text: ['(Um caixote de madeira na beira do lago.)'] },
    w: { type: 'pickup', kind: 'page', id: 'p5' },
    h: { type: 'pickup', kind: 'gold', n: 20, where: 'congeladas num picolé' },
    i: { type: 'pickup', kind: 'item', id: 'picole' },
    y: { type: 'enemy', enemy: 'picole' }
  },
  trig: { '4': async W => { if (W.f.gelo2) return; W.f.gelo2 = 1; Ach.give('gelo'); await titaSay(W, ['ATRAVESSAMOS! Os dois lagos!', 'Eu fiquei tonta só de olhar.']); } },
  hint: W => {
    const f = W.f;
    if (!f.neve2 && !W.hasKey('cenoura')) return ['A cenoura do boneco tá na ilha do lago de cima.', 'No gelo você só para quando bate. Às vezes o caminho certo é o mais comprido.'];
    if (!f.neve2) return ['Leva a cenoura pro boneco, lá na beira do lago de baixo!'];
    return ['O lago de baixo é mais difícil. Tem um caixote na beira: empurra ele pro gelo e ele vira freio.', 'Se der errado, sai do quintal e volta: o caixote volta pro lugar.'];
  },
  async enter(W, first) { if (first) await titaSay(W, ['NEVE! Neve de verdade! No Avesso!', 'Esse é o quintal de inverno. Tudo que derreteu um dia vem congelar aqui.', 'Ai. Mariposa e frio... não combinam. Fica perto de mim, brasinha.']); }
};

// ===================================================== CAPÍTULO 9 — BIBLIOTECA SUSSURRANTE (térreo + mezanino)
const LETRAS = ['A', 'C', 'E', 'L', 'O', 'S', 'U', 'Z'];
const PALAVRA = ['C', 'A', 'S', 'A'];
const ESTANTES = [
  '##########',
  '#####..._#',
  '#.x...#_.#',
  'N..#.....#',
  '#...##...#',
  '#.....x...',
  '#.....#..#',
  '##########'];
AREAS.biblioteca = {
  name: 'A Biblioteca Sussurrante', chapter: 9, music: 'biblio', theme: 'biblioteca', dark: true, darkCol: 'rgba(8,4,2,0.74)',
  map: carve(52, 28, m => {
    m.s(0, 13, '<'); m.s(0, 14, '<'); m.f(1, 10, 8, 17); m.s(2, 11, 'S'); m.s(6, 16, 'c'); m.s(8, 10, '|');
    m.f(9, 13, 9, 14); m.f(10, 3, 36, 24);
    for (const y of [6, 10, 14]) { m.f(13, y, 19, y, '#'); m.f(23, y, 30, y, '#'); }
    m.f(13, 18, 30, 18, '~'); m.pts([[10, 3], [36, 24], [10, 24], [21, 3]], '|'); m.pts([[33, 6], [33, 16]], 'o');
    m.s(12, 4, 'e'); m.s(34, 22, 'f'); m.s(16, 22, 'r'); m.f(34, 3, 36, 3, '-'); m.s(35, 3, 'u');
    m.s(20, 2, '%'); m.s(20, 1, 'k');
    m.s(37, 12, 'B'); m.s(37, 13, 'B'); m.f(38, 7, 48, 18); m.f(40, 7, 40, 18, '1'); m.s(45, 12, 't'); m.pts([[38, 7], [48, 7], [38, 18], [48, 18]], '|');
    m.f(49, 12, 50, 13); m.s(51, 12, '>'); m.s(51, 13, '>');
    m.s(16, 12, 'x'); m.s(28, 20, 'y'); m.s(11, 23, 'i'); m.s(26, 4, 'g');
  }),
  exits: { '<': { to: 'quintal', at: '>' }, '>': { to: 'cozinha', at: '<', cond: f => !!f.traca, blocked: W => say('narr', '(Uma porta pesada. Não abre enquanto a dona da biblioteca não deixar.)') } },
  doors: { B: { style: 'book', open: f => !!f.luz, on: async W => say('narr', ['(Uma estante bloqueia a passagem. Na lombada dos livros, gravado em dourado:)', '("Diga a palavra que ela escrevia no fim de toda história.")', '(Os quatro pedestais ali perto têm letras que giram.)']) } },
  init(W) { const f = W.f; if (!f.ped4) f.ped4 = [0, 1, 2, 3]; },
  after(W) {
    for (let i = 0; i < 4; i++) { const e = W.mkEnt({ type: 'npc', draw: 'pedestal', o: f => ({ letter: LETRAS[f.ped4[i]], ok: !!f.luz }), talk: async W2 => AREAS.biblioteca.ped(W2, i) }, 19 + i * 2, 21); e.uid = W.key + ':ped' + i; W.ents.push(e); }
  },
  async ped(W, i) {
    const f = W.f; if (f.luz) return say('narr', '(As letras estão travadas: C · A · S · A.)');
    f.ped4[i] = (f.ped4[i] + 1) % LETRAS.length; Sound.sfx('switch');
    if (f.ped4.every((k, j) => LETRAS[k] === PALAVRA[j])) { f.luz = 1; Ach.give('luz'); Sound.sfx('solve'); FX.doFlash('255,230,160', 0.4); await say('narr', ['(C · A · S · A.)', '(As velas da biblioteca inteira se acendem ao mesmo tempo. A estante grande desliza pro lado.)']); await titaSay(W, ['"E todo mundo voltou pra casa." Ela terminava toda história assim.', '...Eu conheço quem mora atrás dessa estante.']); }
  },
  ents: {
    c: { type: 'npc', draw: 'oculos', who: 'oculos', talk: async W => {
      if (W.f.luz) return say('oculos', ['Você abriu! Agora eu consigo ver as letras do outro lado. Mais ou menos. Sou míope.']);
      return say('oculos', ['Hã? Quem tá aí? Desculpa, eu sou um óculos perdido. Não enxergo nada sem alguém atrás de mim.', 'A estante grande só abre com a palavra certa nos pedestais. Quatro letras.', 'Cada letra tá escondida num livro. Quatro livros falantes, espalhados aqui e lá em cima, no mezanino.', 'Um deles tem letra MIÚDA. Nem eu leio. Tinha uma lupa por aí... atrás de uma parede que não é parede, lá no alto do salão.']);
    } },
    e: { type: 'npc', draw: 'livroHist', who: 'livro', talk: async W => say('livro', ['Eu sou o Livro das Receitas Perdidas. Página 1:', '"A PRIMEIRA letra da palavra é a primeira letra de CAFÉ."', 'Café das três, claro. Sempre café.']) },
    f: { type: 'npc', draw: 'livroHist', who: 'livro', talk: async W => {
      if (!W.hasKey('lupa')) return say('narr', ['(Um livrinho de bolso. A letra é MINÚSCULA.)', '(Pequena demais pra ler. Se você tivesse uma lupa...)']);
      return say('livro', ['(Com a lupa, você lê:)', '"A SEGUNDA letra da palavra é a ÚLTIMA letra do nome dela: NINA."']);
    } },
    k: { type: 'pickup', kind: 'kitem', id: 'lupa', draw: 'oculos' },
    r: { type: 'sign', draw: 'placa', text: ['(Plaquinha de bronze:)', '("Aqui a dona da casa lia pro neto toda noite. O livro preferido não tinha final."', '("Então ela inventava um. E todo final terminava com a mesma palavra.")'] },
    u: { type: 'warp', to: 'biblioteca2', at: 'd', floor: '-' },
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
      if (r === 'kill') {
        await say('narr', ['(Pó de livro velho cai devagar, como neve.)', '(De dentro do livro sem final, uma fotografia escorrega.)']);
        await giveRetrato(W, 'r8');
        await titaSay(W, ['...Vó?', '...', '...Vamos embora. Por favor.']);
      } else {
        await say('traca', ['...Tá bom. Tá bom.', 'Ela está feliz. Dá pra ver. Mariposa feliz bate a asa diferente.', 'Sabe esse livro aqui? O sem final? Eu morava nele. Lá em cima, na estante do quarto.', 'Toda noite uma senhora lia ele pro neto. Eu comia as últimas páginas, desculpa. Era o meu jantar.', 'E ela inventava o final. Toda noite um diferente. Eu ficava ouvindo, quietinha, de barriga cheia.', 'Fizeram uma foto disso. Ela guardava dentro do livro. Toma.']);
        await giveRetrato(W, 'r8');
        if (f.tita) { await say('tita', ['Eu volto, vó. Prometo. Depois da Torre.']); await say('traca', ['Promessa de mariposa vale ouro. Toma, leva isso. Pra estrada.']); }
        W.giveItem('cha', true);
        await titaSay(W, ['A porta do fundo dá pra cozinha. Dá pra sentir o cheiro de café daqui.']);
      }
    }
  },
  hint: W => {
    const f = W.f;
    if (!f.luz) return ['Quatro livros, quatro letras. Dois aqui embaixo e dois no mezanino.', 'Um deles só lê quem tem lupa. A lupa tá atrás de uma parede falsa, no fundo do salão, perto do meio.', 'Ela terminava toda história com a mesma palavra...'];
    if (!f.traca) return ['A Dona Traça mora no fundo... ela é...', '...ela é minha avó. Eu fugi de casa atrás de uma lâmpada.'];
    return ['A cozinha é logo ali, pela porta do fundo.'];
  },
  async enter(W, first) { if (first) await titaSay(W, ['A Biblioteca...', 'Shhh. Fala baixo. Aqui... eu conheço alguém.']); }
};
AREAS.biblioteca2 = {
  name: 'O Mezanino', music: 'biblio', theme: 'biblioteca', dark: true, darkCol: 'rgba(8,4,2,0.7)', count: false,
  map: carve(36, 20, m => {
    m.f(14, 4, 33, 17); m.f(31, 4, 33, 4, '-'); m.s(32, 4, 'd'); m.pts([[14, 4], [33, 17], [14, 17], [24, 4]], '|');
    for (const x of [18, 22, 26]) m.f(x, 7, x, 14, '#');
    m.grid(4, 8, ESTANTES); m.f(1, 10, 3, 12); m.s(2, 11, 'h'); m.s(13, 13, '.');
    m.s(30, 15, 'g'); m.s(20, 16, 'y'); m.s(16, 5, 'r'); m.s(28, 12, 'j');
  }),
  exits: {},
  doors: { N: { style: 'book', open: f => !!f.estantes, on: async W => say('narr', ['(Uma estante estreita, encaixada na parede. Atrás dela dá pra ouvir alguém lendo baixinho.)', '(Ela está presa num trilho. Duas placas no chão da sala ao lado parecem controlar o trilho.)']) } },
  onPush(W) {
    const f = W.f, pd = W.platesDone(); if (f.estantes || pd.on < pd.tot) return;
    return (async () => { f.estantes = 1; Sound.sfx('solve'); Ach.give('estantes'); FX.shake(2, 0.3); await say('narr', ['(CLAC! As duas placas afundam. A estante estreita desliza no trilho.)']); await titaSay(W, 'Abriu um cantinho de leitura lá atrás!'); })();
  },
  ents: {
    d: { type: 'warp', to: 'biblioteca', at: 'u', floor: '-' },
    x: { type: 'push', draw: 'caixa', text: ['(Um carrinho de livros. Rodinhas emperradas, mas empurra.)'] },
    h: { type: 'npc', draw: 'livroHist', who: 'livro', talk: async W => say('livro', ['Psiu. Aqui é o cantinho de leitura. Eu sou o livro da última página.', '"A QUARTA letra da palavra é igual à SEGUNDA."', 'Simples, né? Os finais bons são simples.']) },
    r: { type: 'npc', draw: 'livroHist', who: 'livro', talk: async W => say('livro', ['Eu sou o Dicionário de Saudades. Verbete único:', '"A TERCEIRA letra da palavra é a primeira de SAUDADE."']) },
    j: { type: 'npc', draw: 'alavanca', o: () => ({}), talk: async W => { const c = await ask('narr', '(Uma alavanca escrita "RECOLOCAR CARRINHOS". Puxar?)', ['Puxar', 'Deixar']); if (c === 0 && !W.f.estantes) { Sound.sfx('switch'); W.resetPush(); await say('narr', '(Os carrinhos voltam pro lugar com um rangido.)'); } } },
    g: { type: 'pickup', kind: 'gold', n: 20, where: 'marcando uma página' },
    y: { type: 'enemy', enemy: 'marcador' }
  },
  hint: W => W.f.estantes ? ['O livro da última página tá no cantinho de leitura.'] : ['Dois carrinhos, duas placas. Empurra com calma: carrinho no canto não sai.', 'A alavanca do lado recoloca tudo, se enroscar.']
};

// ===================================================== CAPÍTULO 10 — COZINHA DA VÓ (+ despensa)
const RECEITA = ['ovos', 'acucar', 'leite', 'fuba'];
const GELADEIRA_COD = [1, 3, 0, 4];
AREAS.cozinha = {
  name: 'A Cozinha da Vó', chapter: 10, music: 'cozinha', theme: 'cozinha',
  map: carve(50, 26, m => {
    m.s(0, 12, '<'); m.s(0, 13, '<'); m.f(1, 3, 34, 22); m.f(14, 10, 20, 14, '~');
    m.s(17, 12, 't'); m.s(32, 6, 'k'); m.s(3, 4, 'S');
    m.s(6, 3, 'd'); m.f(5, 2, 7, 2, '#');
    m.s(24, 3, 'h'); m.s(24, 4, '_'); m.s(27, 9, 'x'); m.s(25, 4, 'b');
    m.s(10, 3, 'g'); m.s(15, 3, 'c'); m.s(12, 6, 'r');
    m.s(12, 23, '%'); m.f(11, 24, 13, 24); m.s(12, 24, 'a');
    m.pts([[1, 3], [34, 3], [34, 22], [1, 22], [20, 3], [8, 22]], '|'); m.pts([[29, 16], [5, 9], [26, 20]], 'o');
    m.s(35, 11, 'F'); m.s(35, 12, 'F'); m.f(36, 8, 46, 16); m.f(36, 9, 37, 15, '3'); m.pts([[46, 8], [46, 16]], '|'); m.s(44, 12, 's');
    m.f(47, 11, 48, 12, '-'); m.s(49, 11, '>'); m.s(49, 12, '>');
    m.s(10, 16, 'y'); m.s(28, 14, 'j'); m.s(31, 20, 'i');
  }),
  exits: { '<': { to: 'biblioteca', at: '>' }, '>': { to: 'torre', at: '<', cond: f => !!f.saco_fim, blocked: W => say('narr', '(O Saco está no meio da escada. Não dá pra passar.)') } },
  doors: { F: { style: 'oven', open: f => !!f.bolo, on: async W => say('forno', W.f.coz ? ['Ainda não, ainda não. Bolo cru não passa.'] : ['Ô de casa! Eu sou o Seu Forno. Atrás de mim tem a escada da Torre.', 'Mas eu só abro com um bolo dentro. É a regra da casa. Fala comigo, ali do lado.']) } },
  after(W) {
    const f = W.f; if (!f.gel) f.gel = [0, 0, 0, 0];
    for (let i = 0; i < 4; i++) { const e = W.mkEnt({ type: 'npc', draw: 'digito', o: f2 => ({ d: f2.gel[i], ok: !!f2.leite_ok }), talk: async W2 => AREAS.cozinha.gelT(W2, i) }, 8 + i, 5); e.uid = W.key + ':gel' + i; W.ents.push(e); }
  },
  async gelT(W, i) {
    const f = W.f; if (f.leite_ok) return say('narr', '(A geladeira já abriu. Cheira a leite e a pudim velho.)');
    f.gel[i] = (f.gel[i] + 1) % 10; Sound.sfx('tick');
    if (f.gel.every((d, k) => d === GELADEIRA_COD[k])) {
      f.leite_ok = 1; Sound.sfx('solve'); Ach.give('geladeira');
      await say('narr', ['(1 · 3 · 0 · 4. A geladeira faz BLIM e a porta abre.)']);
      await say('geladeira', ['Ahhh... treze de abril. O último domingo.', 'Ela abriu essa porta pra pegar o leite do café. Toma. Ainda tá gelado. Eu sou boa nisso.']);
      await W.giveKey('leite', true);
    }
  },
  tick(W, dt) {
    const f = W.f; if (f.coz !== 'wait' || f.bolo) return;
    if (W.busy || Dlg.active || W.ui) return;
    if (W.p.moving || Input.h('z') || Input.h('x')) { W.pac = 0; return; }
    W.pac = (W.pac || 0) + dt;
    if (W.pac > 6) { W.pac = 0; W.run(() => AREAS.cozinha.asse(W)); }
  },
  async asse(W) {
    const f = W.f; if (f.bolo) return;
    f.coz = 'assando'; Sound.sfx('flame'); FX.doFlash('255,150,60', 0.3);
    await say('narr', ['(...)', '(Você esperou. Sem pressa nenhuma.)', '(A massa cresce sozinha. O Seu Forno acende e engole a forma inteira.)']);
    await wait(0.6); Sound.sfx('bell');
    f.bolo = 1; Ach.give('bolo'); await W.giveKey('bolo_vo');
    await say('forno', ['PRONTO! Bolo de fubá, do jeitinho dela!', 'Sabe quando foi a última vez que eu assei esse bolo? Num domingo. Treze de abril.', 'Ela fez café, cortou o bolo e ficou esperando o neto chegar. Ele chegou. Ficou pouco. Tinha pressa.', 'Tiraram uma foto. Ficou presa aqui, na minha porta, esse tempo todo.']);
    await giveRetrato(W, 'r9');
    await say('album', ['...', 'Nove. Eu tô inteiro.', `${NOME()}... você lembra desse domingo?`]);
    const c = await ask('album', 'Lembra?', ['Lembro', 'Queria ter ficado mais']);
    await say('album', c === 0 ? ['Ela também lembrava. Mesmo quando esquecia o resto.'] : ['...Todo mundo queria. Ela sabia disso. Ela não ficou brava.', 'Ela guardou um pedaço de bolo pra você no pote. Como sempre.']);
    W.giveItem('bolo', true);
    await titaSay(W, ['O forno abriu. A escada da Torre tá lá atrás.', '...Mas tem alguma coisa lá. Tá ouvindo? Plástico.']);
  },
  ents: {
    d: { type: 'warp', to: 'cozinha_despensa', at: 'v', draw: 'portaCasa', sign: 'DESPENSA', col: '#6a4a2a' },
    k: { type: 'npc', draw: 'forno', who: 'forno', o: f => ({ on: !!f.bolo || f.coz === 'assando' }), talk: async W => {
      const f = W.f;
      if (f.bolo) return say('forno', ['Tá quentinho ainda. Pode passar!']);
      if (f.coz === 'wait') return say('forno', ['A massa tá pronta. Agora falta o ingrediente mais difícil.', 'Uma pitada de paciência. Fica paradinho um pouco. Sem mexer. Sem apertar nada.']);
      await say('forno', ['Ô de casa! Eu sou o Seu Forno. Atrás de mim tem a escada da Torre.', 'Mas eu só abro com um bolo dentro. Regra da casa.', 'A receita é a de bolo de fubá da dona da casa. Ela cantava assim:', '"Primeiro o que a galinha dá, depois o que adoça o chá,"', '"depois o que a vaquinha dá, e o amarelinho por último vai."', 'Mistura na tigela do centro, nessa ordem. Errou a ordem, a massa desanda.']);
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
      if (k !== RECEITA[f.massa.length]) { Sound.sfx('wrong'); return say('narr', [`(Você ia colocar ${KEYITEMS[k].name}... mas parece que não é a hora.)`, '(Lembra da musiquinha do Seu Forno.)']); }
      W.takeKey(k); f.massa.push(k); Sound.sfx('pop');
      if (f.massa.length < 4) return say('narr', `(Você coloca ${KEYITEMS[k].name}. Mexe, mexe. (${f.massa.length}/4))`);
      f.coz = 'wait'; Sound.sfx('solve');
      await say('narr', ['(Você coloca o fubá e mexe tudo. A massa fica amarelinha e lisa.)']);
      await say('forno', ['ISSO! Agora... uma pitada de paciência.', 'Fica parado. Não mexe, não aperta nada. Só espera.']);
    } },
    h: { type: 'sign', draw: 'placa', text: ['(Lá no alto da prateleira, o pote de AÇÚCAR. Alto demais pra alcançar.)', '(Embaixo dela, uma tábua solta no chão faz "clec" quando alguém pisa... ou quando alguma coisa pesada fica em cima.)'] },
    x: { type: 'push', draw: 'caixa', text: ['(O banquinho da cozinha. Ela subia nele pra alcançar a prateleira.)'] },
    b: { type: 'pickup', kind: 'kitem', id: 'acucar', showIf: f => !!f.acucar_cai },
    g: { type: 'npc', draw: 'geladeira', who: 'geladeira', o: f => ({ open: !!f.leite_ok }), talk: async W => {
      if (W.f.leite_ok) return say('geladeira', ['Mmmm. Zumbido. Eu tô bem. Obrigada por perguntar.']);
      return say('geladeira', ['Bzzzz. Sou a Geladeira. Tenho senha. Coisa moderna que o neto instalou.', 'Quatro números. Os botõezinhos aqui do lado.', 'A dona anotou num papelzinho na minha porta: "dia e mês do último domingo".']);
    } },
    c: { type: 'sign', draw: 'placa', text: ['(Um calendário de parede, de folhinha. Está em ABRIL.)', '(O domingo 13 está circulado de caneta vermelha: "ALMOÇO — o neto vem!")', '(Todos os domingos depois do 13 estão em branco.)'] },
    r: { type: 'sign', draw: 'placa', text: ['(Um bilhete na porta da geladeira, letra tremida:)', '("senha da geladeira = DIA e MÊS do último domingo (2 números + 2 números)")'] },
    a: { type: 'pickup', kind: 'kitem', id: 'fuba' },
    s: { type: 'npc', draw: 'saco', who: 'saco', showIf: f => !!f.bolo && !f.saco_fim, talk: W => AREAS.cozinha.saco(W) },
    i: { type: 'pickup', kind: 'item', id: 'pamonha' },
    j: { type: 'pickup', kind: 'gold', n: 30, where: 'no pote de biscoito' },
    y: { type: 'enemy', enemy: 'panela' }
  },
  onPush(W, e) {
    const f = W.f; if (f.acucar_cai) return;
    if (e.tx === 24 && e.ty === 4) return (async () => { f.acucar_cai = 1; Sound.sfx('thud'); FX.shake(2, 0.3); await say('narr', ['(O banquinho pisa na tábua solta. CLEC. A prateleira balança...)', '(...e o pote de açúcar cai, inteirinho, do lado.)']); W.refresh(); })();
  },
  trig: { '3': async W => { const f = W.f; if (!f.bolo || f.saco_fim || f.saco_vista) return; f.saco_vista = 1; await AREAS.cozinha.saco(W); } },
  async saco(W) {
    const f = W.f; if (f.saco_fim) return;
    W.p.dir = 'right'; await W.pan(44, 12, 0.2);
    await say('saco', ['Chegou.', 'Eu disse que eu sempre acho tudo.', 'Amanhã o caminhão vem. Tudo dessa casa vai pra ele. A geladeira, o forno, os livros, o relógio.', 'E esse álbum. Principalmente esse álbum.']);
    await say('album', ['Por quê?! Por que você quer tanto me levar?!']);
    await say('saco', ['Porque foi ele que me encheu.', '...', 'Seu dono. Esse aí, com a brasa no peito. Hoje à tarde, no sótão.', 'Ele abriu o saco preto, olhou o álbum por um segundo e jogou dentro. Sem abrir.', 'Eu sou o saco que você encheu. Eu sou a parte de você que queria acabar logo com isso.']);
    await W.unpan();
    await titaSay(W, ['...', 'É verdade?']);
    const c = await ask('saco', 'Então? Eu levo ou não levo?', ['Esvaziar o saco', 'Deixar ele ir']);
    if (c === 0) {
      Sound.sfx('spark'); FX.doFlash('255,220,160', 0.5); f.saco_fim = 'vazio'; Ach.give('saco');
      await say('narr', ['(Você enfia a mão no Saco e começa a tirar as coisas de dentro, uma por uma.)', '(Um cachecol de tricô. Uma xícara sem asa. Um caderno de receitas. Uma caixa de botões.)', '(Coisas que não valem nada. Coisas que valem tudo.)']);
      await say('saco', ['...O que você tá fazendo?', '...Ninguém nunca me esvaziou. A gente só enche saco. Depois amarra. Depois joga fora.', '...', 'Tá leve. Eu tô leve.', 'Pode subir. Eu fico aqui. Vazio. É bom ser vazio, pra variar.']);
    } else {
      f.saco_fim = 'foi';
      await say('saco', ['...Tá bom.', 'Eu vou na frente. O caminhão chega amanhã, de qualquer jeito.', 'Se o relógio andar.']);
      await say('narr', '(O Saco se arrasta escada abaixo e some no escuro, farfalhando.)');
    }
    W.refresh();
    await titaSay(W, ['A escada da Torre tá livre.', 'Lá em cima é o Pêndulo. E depois dele... o amanhã. Seja lá o que vier.']);
  },
  hint: W => {
    const f = W.f;
    if (!f.bolo) {
      const L = [];
      if (!W.hasKey('ovos') && !(f.massa || []).includes('ovos')) L.push('Ovos: a Galinha de Louça mora na despensa. Tá escuro lá dentro.');
      if (!W.hasKey('acucar') && !(f.massa || []).includes('acucar') && !f.acucar_cai) L.push('Açúcar: empurra o banquinho até a tábua solta embaixo da prateleira.');
      if (!W.hasKey('leite') && !(f.massa || []).includes('leite')) L.push('Leite: a geladeira tem senha. Olha o calendário.');
      if (!W.hasKey('fuba') && !(f.massa || []).includes('fuba')) L.push('Fubá: a vó escondia o fubá bom atrás de uma parede. Juro.');
      if (!f.acucar_cai) L.push('Se o banquinho enroscar na parede, sai da cozinha e volta: ele volta pro lugar.');
      return L.length ? L : ['Tudo na tigela, na ordem da musiquinha. Depois, paciência.'];
    }
    return ['A escada da Torre fica atrás do Seu Forno.'];
  },
  async enter(W, first) { if (first) await titaSay(W, ['Esse cheiro... café, naftalina e bolo de fubá.', 'Essa é a cozinha DELA. Da dona do relógio.', 'Tudo aqui tá esperando alguém voltar pra fazer o bolo de domingo.']); }
};
AREAS.cozinha_despensa = {
  name: 'A Despensa', music: 'cozinha', theme: 'cozinha', dark: true, darkCol: 'rgba(6,4,2,0.93)', count: false, noPoleLight: true,
  map: carve(23, 16, m => { m.grid(1, 1, mazeRows(10, 6, 53, '#', '.')); m.s(2, 13, '.'); m.s(2, 14, '.'); m.s(2, 15, 'v'); m.s(3, 15, 'v'); m.s(3, 14, '.'); m.s(20, 2, 'g'); }),
  exits: { v: { to: 'cozinha', at: 'd' } },
  ents: {
    g: { type: 'npc', draw: 'galinha', who: 'galinha', o: f => ({ egg: !f.ovos_ok }), light: 60, talk: async W => {
      const f = W.f; if (f.ovos_ok) return say('galinha', ['Có. Có. Volta pra cozinha, meu bem. Aqui é escuro.']);
      f.ovos_ok = 1;
      await say('galinha', ['Cocoricó! Ai, desculpa, isso é do galo.', 'Eu sou a Galinha de Louça. Ficava em cima da geladeira, guardando os ovos.', 'Me puseram aqui no escuro quando começaram a encaixotar a casa.', 'Você veio buscar ovo? Pro bolo de fubá? ...Pro bolo DELA?', 'Leva. Leva os três. E me leva junto na memória, pelo menos.']);
      await W.giveKey('ovos', true);
    } }
  },
  async enter(W, first) { if (first) await titaSay(W, ['Escuro... e cheiro de alho.', 'Ouvi um cocoricó lá no fundo.']); }
};

// ===================================================== CAPÍTULO 11 — TORRE DO RELÓGIO (3 andares)
const GEARS = { brass: true, src: [0, 1, 3], dst: [3, 2, 1],
  cells: [[0, 0, 'T', 1], [1, 0, 'I', 0], [2, 0, 'L', 2], [3, 0, 'T', 3],
    [0, 1, 'I', 0], [1, 1, 'L', 0], [2, 1, 'L', 3], [3, 1, 'L', 1],
    [0, 2, 'L', 2], [1, 2, 'L', 2], [2, 2, 'L', 1], [3, 2, 'L', 3],
    [0, 3, 'I', 1], [1, 3, 'T', 0], [2, 3, 'L', 0], [3, 3, 'I', 0]] };
AREAS.torre = {
  name: 'A Torre do Relógio', chapter: 11, music: 'clock', theme: 'torre',
  map: carve(40, 25, m => {
    m.s(0, 16, '<'); m.s(0, 17, '<'); m.f(1, 10, 30, 22); m.pts([[8, 10], [23, 10], [8, 22], [24, 22]], '|'); m.pts([[6, 13], [26, 13], [26, 19]], 'o');
    m.s(3, 9, 'N'); m.s(3, 8, '^'); m.s(11, 16, 'S'); m.s(5, 18, 'a'); m.s(27, 21, 'i'); m.s(2, 13, 'm');
    m.s(12, 13, 'k'); m.s(19, 14, 'z');
    m.f(15, 5, 18, 8); m.s(16, 9, 'R'); m.s(17, 9, 'R'); m.f(15, 5, 18, 5, '-'); m.s(16, 5, 'u');
  }),
  exits: { '<': { to: 'cozinha', at: '>' }, '^': { to: 'segredo', at: 'v' } },
  doors: {
    R: { style: 'clock', open: f => !!f.engrenagens, on: async W => say('narr', ['(Um portão de ferro com engrenagens no lugar da fechadura.)', '(Tudo parado. O motor da torre não chega até ele.)']) },
    N: { style: 'secret', open: () => (Save.d.pages || []).length >= PAGE_COUNT, on: async W => { const n = (Save.d.pages || []).length; await say('narr', ['(Uma portinha do tamanho de uma criança, escondida na parede.)', `(Tem seis molduras vazias, do tamanho de páginas de diário. ${n} delas brilham.)`]); } }
  },
  after(W) { pipeEnts(W, GEARS, 'gears', 14, 12, (W2, i) => AREAS.torre.rot(W2, i)); },
  async rot(W, i) {
    const f = W.f; if (f.engrenagens) return say('narr', '(As engrenagens giram juntas. Tique, taque.)');
    f.gears[i] = (f.gears[i] + 1) % 4; Sound.sfx('tick');
    if (pipeFlow(GEARS, f.gears).ok) { f.engrenagens = 1; Ach.give('engrenagens'); Sound.sfx('solve'); FX.shake(3, 0.5); await say('narr', ['(A última engrenagem encaixa. O motor da torre ronca, tosse... e as engrenagens giram, uma empurrando a outra.)', '(O portão de engrenagens se abre com um suspiro de óleo velho.)']); await titaSay(W, 'A escada! Ela sobe pro relógio!'); }
  },
  ents: {
    a: { type: 'npc', draw: 'ampulheta', who: 'ampulheta', talk: async W => {
      if (await deliver(W, 'ampulheta')) return;
      await say('ampulheta', ['Shhh... cada grão que cai é um segundo esquecido.', 'O Pêndulo parou tudo lá em cima. Às 11:59. Mas aqui embaixo a areia ainda cai.', 'Lá no relógio, o mostrador só aceita a hora preferida dela.', 'Ela tomava café sempre na mesma hora. Toda tarde. EM PONTO. Nem um minuto a mais.']);
    } },
    k: { type: 'sign', draw: 'painel', text: ['(O motor da torre. Ele gira a engrenagem da esquerda.)', '(O movimento tem que passar de engrenagem em engrenagem até o eixo da direita, que abre o portão.)', '(Cada engrenagem tem dentes só de alguns lados. Gire até os dentes se encontrarem.)'] },
    z: { type: 'sign', draw: 'placa', text: ['(→ EIXO DO PORTÃO)'] },
    u: { type: 'warp', to: 'torre2', at: 'd', floor: '-' },
    i: { type: 'pickup', kind: 'item', id: 'cafe' },
    m: { type: 'pickup', kind: 'mem', id: 'chave' }
  },
  hint: W => W.f.engrenagens ? ['A escada pro relógio tá aberta.'] : ['As engrenagens têm que levar o movimento do motor, na esquerda, até o eixo, na direita.', 'Igual aos canos do porão, lembra? Só que de latão.'],
  async enter(W, first) { if (first) await titaSay(W, ['A Torre do Relógio...', 'Ouviu? Nenhum tique-taque. Nenhum.']); }
};
AREAS.torre2 = {
  name: 'O Mostrador', music: 'clock', theme: 'torre', count: false,
  map: carve(30, 16, m => {
    m.f(1, 3, 28, 13); m.f(2, 3, 4, 3, '-'); m.s(3, 3, 'd'); m.f(25, 3, 27, 3, '-'); m.s(26, 3, 'u');
    m.s(14, 5, 'c'); m.f(10, 8, 18, 11, '~'); m.pts([[1, 13], [28, 13], [8, 3], [20, 3]], '|'); m.s(22, 10, 'r'); m.s(6, 11, 'g');
  }),
  exits: {},
  after(W) {
    const f = W.f; if (f.hh == null) { f.hh = 11; f.mm = 11; }
    const mk = (k, x) => { const e = W.mkEnt({ type: 'npc', draw: 'digito', o: f2 => ({ d: f2[k], ok: !!f2.tres }), talk: async W2 => AREAS.torre2.dial(W2, k) }, x, 7); e.uid = W.key + ':' + k; W.ents.push(e); };
    mk('hh', 12); mk('mm', 16);
  },
  async dial(W, k) {
    const f = W.f; if (f.tres) return say('narr', '(Três horas em ponto. Cheiro de café.)');
    f[k] = f[k] % 12 + 1; Sound.sfx('tick');
    if (f.hh === 3 && f.mm === 12) {
      f.tres = 1; Sound.sfx('bell'); FX.doFlash('255,220,160', 0.3); Ach.give('relogio');
      await say('narr', ['(Três badaladas ecoam pela torre. Blém. Blém. Blém.)', '(Cheiro de café passado. A escada pro topo se destranca.)']);
      await titaSay(W, 'Café das três, em ponto! Era a hora mais quentinha do dia.');
    }
  },
  ents: {
    d: { type: 'warp', to: 'torre', at: 'u', floor: '-' },
    u: { type: 'warp', to: 'torre3', at: 'd', floor: '-', cond: f => !!f.tres, blocked: W => say('narr', ['(A escada pro topo está travada pelo mecanismo do relógio.)', '(Os ponteiros precisam marcar a hora certa.)']) },
    c: { type: 'npc', draw: 'relogioGrande', o: f => ({ h: f.tres ? 3 : 11 }), talk: async W => say('narr', W.f.tres ? '(Três horas. O ponteiro grande treme, querendo andar.)' : ['(O mostrador gigante, por dentro. Os ponteiros estão parados às 11:59.)', '(Embaixo dele, dois mostradores: o da esquerda mexe o ponteiro PEQUENO, o da direita o ponteiro GRANDE.)']) },
    r: { type: 'sign', draw: 'placa', text: ['(Riscado na parede, com letra de criança:)', '("vovó toma café quando o ponteiro pequeno tá no 3 e o grande tá no 12. NUNCA atrasa.")'] },
    g: { type: 'pickup', kind: 'gold', n: 40, where: 'presas numa engrenagem velha' }
  },
  hint: W => W.f.tres ? ['A escada pro topo tá aberta. O Pêndulo tá lá.'] : ['A Ampulheta falou do café da tarde. Em ponto.', 'Tem um recado de criança riscado na parede. Lê ele.']
};
AREAS.torre3 = {
  name: 'O Topo da Torre', music: 'clock', theme: 'torre', count: false,
  map: carve(26, 20, m => { m.f(2, 3, 23, 17); m.f(3, 17, 5, 17, '-'); m.s(4, 17, 'd'); m.f(2, 10, 23, 10, '1'); m.f(9, 4, 17, 8, '~'); m.s(13, 5, 'g'); m.pts([[2, 3], [23, 3], [2, 15], [23, 15]], '|'); m.s(20, 14, 'S'); }),
  exits: {},
  ents: {
    d: { type: 'warp', to: 'torre2', at: 'u', floor: '-' },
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
      await say('album', ['Eu vou junto. Ele precisa ver as fotos. Todas elas.']);
      Sound.stopMusic(1);
      await wait(0.8); Sound.sfx('bell'); await wait(1.2);
      await say('pendulo', ['Tique.', 'Taque.', 'Então você veio. A brasa que me deu corda.', 'Eu era o relógio da sala dela. Marquei cada aniversário. Cada café das três.', 'E um dia ela parou. E eu parei junto.', 'Às 11:59. Um minuto antes de amanhecer.', 'Se eu andar, o amanhã chega. E com ele, o caminhão. E com ele, o fim de tudo isso aqui.', 'Você quer que eu ande. Eu sei que quer. Mas eu não vou deixar ela ir embora de novo.']);
      if (Save.d.mems.length) await say('narr', '(As lembranças no seu bolso estão quentes. O álbum também.)');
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
  async enter(W, first) { if (first) await say('narr', ['(O topo da torre. O vento entra pelos buracos do mostrador.)', '(Lá na frente, um pêndulo enorme. Parado no meio do balanço.)']); }
};

// ===================================================== SEGREDO: o quarto da Nina
AREAS.segredo = {
  name: 'Quarto da Nina', music: 'segredo', theme: 'segredo', noTita: true, count: false,
  map: carve(16, 11, m => { m.f(1, 2, 14, 8); m.s(7, 9, 'v'); m.s(8, 9, 'v'); m.f(5, 5, 10, 7, '~'); m.pts([[2, 2], [3, 2], [13, 6]], 'o'); m.pts([[13, 2], [2, 7]], '|'); m.s(8, 4, 'a'); m.s(11, 3, 'b'); }),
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
