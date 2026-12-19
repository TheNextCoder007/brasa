'use strict';
// ================= DADOS 2: itens novos, coisas de missão, diário, elenco e inimigos novos =================
Object.assign(ITEMS, {
  pipoca: { name: 'Pipoca Doce', heal: 10, desc: 'Rosa. Por que pipoca doce é rosa?', eat: 'Grudou no dente. Valeu a pena.' },
  algodao: { name: 'Algodão-Doce', heal: 12, desc: 'Uma nuvem que dá pra comer.', eat: 'Sumiu na boca. Igual mágica.' },
  picole: { name: 'Picolé de Groselha', heal: 14, desc: 'Pinta a língua de vermelho.', eat: 'Sua língua agora é vermelha. Pra sempre, talvez.' },
  cha: { name: 'Chá de Camomila', heal: 16, desc: 'Da Dona Agulha. Acalma até chaleira.', eat: 'Você fica calminho. Calminho.' },
  cocada: { name: 'Cocada', heal: 18, desc: 'Dura feito tijolo. Doce feito vó.', eat: 'Crack. Era seu dente? Não. Ufa.' },
  bolinho: { name: 'Bolinho de Chuva', heal: 22, desc: 'Com canela e açúcar. Melhor em dia de chuva.', eat: 'Tá chovendo lá fora? Devia estar.' },
  pamonha: { name: 'Pamonha', heal: 30, desc: '"Pamonha fresquinha, pamonha caseira..."', eat: 'Você ouve a musiquinha do carro de som na sua cabeça.' }
});
const KEYITEMS = {
  linha: { name: 'Linha Forte', desc: 'Um carretel de linha encerada. Aguenta até pipa brava.' },
  cartas: { name: 'Malote de Cartas', desc: 'Cartas que nunca chegaram. Pra Carretel, Radinho, Gato, Pinguim e Ampulheta.' },
  rabiola: { name: 'Rabiola Colorida', desc: 'Presente da Pipa. Balança mesmo sem vento.' },
  ficha: { name: 'Ficha do Carrossel', desc: 'Uma ficha dourada com um cavalinho gravado.' },
  fuba: { name: 'Fubá', desc: 'Uma xícara de fubá. Amarelinho.' },
  acucar: { name: 'Açúcar', desc: 'Um pote de açúcar. Uma formiga já te viu.' },
  ovos: { name: 'Ovos', desc: 'Três ovos. Cuidado.' },
  leite: { name: 'Leite', desc: 'Uma garrafa de leite de saquinho... em garrafa. Confuso.' },
  bolo_vo: { name: 'Bolo de Fubá da Vó', desc: 'Quentinho, saído do forno. Cheira a domingo.' },
  lupa: { name: 'Lupa da Biblioteca', desc: 'Faz letra pequena ficar grande. E segredo pequeno também.' },
  medalha: { name: 'Medalha de Carteiro', desc: '"Entregador Honorário do Avesso". Brilha quando você anda rápido.' }
};
// as 6 páginas do diário: um mistério espalhado pelo Avesso
const PAGES = {
  p1: { title: 'O sótão', text: ['"Hoje achei uma porta atrás das caixas do sótão. Era pequena, do meu tamanho."', '"Tinha uma luz do outro lado. Uma mariposa me disse oi."', '"Mamãe diz que eu invento coisas. Eu não invento. — N."'] },
  p2: { title: 'A praça', text: ['"Tem uma vila inteira lá embaixo! Um filtro de barro que conta histórias e uma chaleira que fofoca."', '"Eu prometi que voltava amanhã. — N."'] },
  p3: { title: 'O rádio', text: ['"A moça do rádio tocou a minha música. A de dançar na cozinha."', '"Eu dancei sozinha. Não estava sozinha. — N."'] },
  p4: { title: 'A chuva', text: ['"Esqueci meu guarda-chuva roxo no ponto de ônibus. Chorei muito."', '"Se alguém achar, por favor, diga que eu volto. — N."'] },
  p5: { title: 'O inverno', text: ['"Lá embaixo neva. NEVA! No Brasil! Fiz um boneco e ele falou comigo."', '"Acho que estou crescendo. A porta do sótão está ficando apertada. — N."'] },
  p6: { title: 'A última página', text: ['"Hoje a porta não abriu mais. Eu cresci demais."', '"Vou guardar a chavinha dourada no relógio da sala. Um dia alguém pequeno vai precisar dela."', '"Se for você... deixa a luz acesa pra mim. — Nina"'] }
};
const PAGE_COUNT = 6;

Object.assign(SPK, {
  ze: { name: 'Zé Lampião', voice: { f: 300, w: 'tri', v: 0.12 }, portrait: 'zelampiao', ps: 4 },
  selo: { name: 'Selo', voice: { f: 700, w: 'p25', v: 0.06 }, portrait: 'selo', ps: 4 },
  pipa: { name: 'Pipa', voice: { f: 900, w: 'p12', v: 0.06 }, portrait: 'pipa', ps: 4 },
  duque: { name: 'Duque', voice: { f: 420, w: 'p50', v: 0.06 }, portrait: 'domino', ps: 3 },
  terno: { name: 'Terno', voice: { f: 470, w: 'p50', v: 0.06 }, portrait: 'domino', ps: 3 },
  quina: { name: 'Quina', voice: { f: 540, w: 'p50', v: 0.06 }, portrait: 'domino', ps: 3 },
  bussola: { name: 'Prefeita Bússola', voice: { f: 480, w: 'tri', v: 0.12 }, portrait: 'bussola', ps: 3.5 },
  cofrinho: { name: 'Cofrinho', voice: { f: 260, w: 'p25', v: 0.07 }, portrait: 'cofrinho', ps: 3.5 },
  filtro: { name: 'Seu Filtro', voice: { f: 200, w: 'tri', v: 0.14 }, portrait: 'filtro', ps: 3.5 },
  chaleira: { name: 'Dona Chaleira', voice: { f: 760, w: 'p12', v: 0.06 }, portrait: 'chaleira', ps: 3.5 },
  ioio: { name: 'Ioiô', voice: { f: 880, w: 'p25', v: 0.06 }, portrait: 'ioio', ps: 3.5 },
  bola: { name: 'Bola Murcha', voice: { f: 330, w: 'sine', v: 0.12 }, portrait: 'bola', ps: 4 },
  oculos: { name: 'Óculos Perdido', voice: { f: 600, w: 'tri', v: 0.1 }, portrait: 'oculos', ps: 4 },
  vela: { name: 'Vela de Sete Anos', voice: { f: 1000, w: 'sine', v: 0.1 }, portrait: 'vela', ps: 3.5 },
  dente: { name: 'Dente de Leite', voice: { f: 950, w: 'p12', v: 0.05 }, portrait: 'dente', ps: 4 },
  pinguim: { name: 'Pinguim de Geladeira', voice: { f: 520, w: 'p25', v: 0.07 }, portrait: 'pinguim', ps: 3.5 },
  boneco: { name: 'Seu Neve', voice: { f: 280, w: 'sine', v: 0.14 }, portrait: 'boneco', ps: 3 },
  mola: { name: 'Seu Mola', voice: { f: 620, w: 'p25', v: 0.07 }, portrait: 'mola', ps: 1.5 },
  traca: { name: 'Dona Traça', voice: { f: 820, w: 'sine', v: 0.1 }, portrait: 'traca', ps: 1.8 },
  nina: { name: 'Nina', voice: { f: 1100, w: 'tri', v: 0.1 }, portrait: 'nina', ps: 4 },
  colher: { name: 'Colher de Pau', voice: { f: 340, w: 'tri', v: 0.12 }, portrait: 'colher', ps: 3.5 },
  cavalo: { name: 'Cavalinho', voice: { f: 560, w: 'p25', v: 0.06 }, portrait: 'cavalinho', ps: 3.5 }
});

Object.assign(ENEMIES, {
  pipoca: {
    name: 'Pipoca', draw: 'pipoca', s: 5, hp: 40, atk: 5, def: 1, exp: 12, gold: 14, bg: '#3a1a1a',
    check: 'Sobrou no fundo do saquinho. Ninguém come o milho que não estourou.',
    intro: '• Uma Pipoca pula na sua frente! POC!', flavor: ['• POC. POC.', '• Cheiro de matinê de domingo.', '• A Pipoca treme. Vai estourar de novo?'], calmMsg: '• A Pipoca está estourada de felicidade.',
    lines: ['POC!', 'Eu era do saquinho grande!', 'Ninguém come o piruá...'],
    patterns: ['popcorn', 'popRain'],
    acts: [{ n: 'Assoprar', calm: 55, t: ['Você assopra a Pipoca pra esfriar.', 'Ela solta um "pocinho" de alegria.'] }, { n: 'Comer o piruá', calm: 50, t: ['Você come um piruá. Crack!', 'Ninguém NUNCA come o piruá. A Pipoca fica emocionada.'] }]
  },
  bilhete: {
    name: 'Bilhete', draw: 'bilhete', s: 5, hp: 38, atk: 5, def: 1, exp: 12, gold: 14, bg: '#3a2a10',
    check: 'Ingresso de uma sessão que nunca começou.',
    intro: '• Um Bilhete corta o ar! "Ingresso, por favor!"', flavor: ['• O Bilhete se dobra ao meio, nervoso.', '• "VIP"? Não, está escrito "VIA".'], calmMsg: '• O Bilhete foi carimbado. Está feliz.',
    lines: ['Ingresso, por favor!', 'Fila única!', 'A sessão começa já-já... faz quarenta anos.'],
    patterns: ['ticketSlice', 'ticketFan'],
    acts: [{ n: 'Carimbar', calm: 60, t: ['TUM! Você carimba o Bilhete.', 'Ele finalmente foi usado.'] }, { n: 'Furar a fila', calm: -10, t: ['Você tenta furar a fila.', 'O Bilhete fica INDIGNADO.'] }, { n: 'Guardar de lembrança', calm: 55, t: ['Você guarda o Bilhete no bolso, de lembrança.', 'Ele fica vermelhinho.'] }]
  },
  picole: {
    name: 'Picolé', draw: 'picole', s: 5, hp: 46, atk: 5, def: 1, exp: 14, gold: 16, bg: '#1a2a3a',
    check: 'Caiu do palito na calçada. Ainda acha que dá pra salvar.',
    intro: '• Um Picolé desliza até você!', flavor: ['• O Picolé derrete um pouquinho.', '• Pinga groselha no chão.'], calmMsg: '• O Picolé está refrescado e contente.',
    lines: ['Tá calor? TÁ CALOR?', 'Não chega perto com essa brasa!', 'Eu era o último do freezer.'],
    patterns: ['meltDrip', 'stickFall'],
    acts: [{ n: 'Ficar longe', calm: 55, t: ['Você dá dois passos pra trás. Sua brasa esquenta menos.', 'O Picolé suspira de alívio.'] }, { n: 'Ler o palito', calm: 50, t: ['Tem uma piada no palito: "O que o pato disse pra pata? Vem quá."', 'Vocês dois riem. Ruim demais.'] }]
  },
  floco: {
    name: 'Floco', draw: 'floco', s: 5, hp: 44, atk: 6, def: 1, exp: 14, gold: 15, bg: '#1a2a3a',
    check: 'Nenhum floco é igual. Esse aqui é igual a outro, e isso o incomoda.',
    intro: '• Um Floco de Neve gira na sua direção.', flavor: ['• O Floco gira devagar.', '• Faz um frio danado.'], calmMsg: '• O Floco pousou tranquilo.',
    lines: ['Eu sou único.', 'Né?', 'NÉ???'],
    patterns: ['flakeSpin', 'blizzard'],
    acts: [{ n: 'Dizer que é único', calm: 60, t: ['"Você é único."', 'O Floco brilha inteirinho.'] }, { n: 'Pegar na língua', calm: 40, t: ['Você tenta pegar o Floco com a língua.', 'Ele acha nojento. Mas divertido.'] }]
  },
  marcador: {
    name: 'Marcador', draw: 'marcador', s: 5, hp: 50, atk: 6, def: 2, exp: 16, gold: 16, bg: '#2a1a12',
    check: 'Marcou a página 47 de um livro que ninguém terminou.',
    intro: '• Um Marcador de Página desce como fita!', flavor: ['• O Marcador se enrola de vergonha.', '• Página 47. Sempre a 47.'], calmMsg: '• O Marcador encontrou o lugar dele.',
    lines: ['Página quarenta e sete.', 'Ninguém passou da 47.', 'Não pule o capítulo!'],
    patterns: ['ribbonFall', 'pageFlip'],
    acts: [{ n: 'Ler a página 47', calm: 55, t: ['Você lê a página 47 em voz alta.', 'O Marcador chora de emoção. É uma página boa.'] }, { n: 'Virar a página', calm: 50, t: ['Você vira pra página 48.', 'O Marcador nunca tinha visto a 48. Que mundo novo!'] }]
  },
  livro: {
    name: 'Livro Aberto', draw: 'livro', s: 5, hp: 52, atk: 6, def: 2, exp: 16, gold: 18, bg: '#141a2a',
    check: 'Emprestado em 1989. Devolução: nunca.',
    intro: '• Um Livro Aberto bate as páginas feito asa!', flavor: ['• Ffffrrrr. As páginas viram sozinhas.', '• Cheiro de livro velho. O melhor cheiro.'], calmMsg: '• O Livro está sendo lido. Está em paz.',
    lines: ['Me devolve!', 'Multa por atraso!', 'Tinha um final feliz... eu acho.'],
    patterns: ['pageFlip', 'letterRain'],
    acts: [{ n: 'Ler em voz alta', calm: 55, t: ['"Era uma vez..."', 'O Livro se acomoda pra ouvir a própria história.'] }, { n: 'Cheirar', calm: 45, t: ['Você cheira o Livro.', 'Diferente da meia, esse cheiro é ótimo.'] }]
  },
  panela: {
    name: 'Panela de Pressão', draw: 'panela', s: 5, hp: 58, atk: 7, def: 2, exp: 18, gold: 20, bg: '#2a1a12',
    check: 'Feijão de domingo. A válvula assobia há anos.',
    intro: '• PSSSSSSSHHHH! Uma Panela de Pressão!', flavor: ['• A válvula gira, gira, gira.', '• Cheiro de feijão com louro.'], calmMsg: '• A pressão baixou. Tá no ponto.',
    lines: ['PSSSHHH!', 'Não abre antes de tirar a pressão!', 'O feijão TÁ QUASE.'],
    patterns: ['steamCols', 'beanBurst'],
    acts: [{ n: 'Tirar a pressão', calm: 55, t: ['Você levanta a válvula com um garfo. PSSSHHH...', 'A Panela relaxa.'] }, { n: 'Pôr na pia', calm: 50, t: ['Você coloca a Panela embaixo da torneira.', 'Truque de vó. Funciona.'] }]
  },
  colher: {
    name: 'Colher de Pau', draw: 'colher', s: 5, hp: 54, atk: 7, def: 2, exp: 18, gold: 18, bg: '#2a1a12',
    check: 'Mexeu mil panelas de doce de leite. E deu umas palmadas, dizem.',
    intro: '• A Colher de Pau gira no ar. Ameaçadora.', flavor: ['• A Colher bate na palma da mão. Plec.', '• Tem cheiro de doce de leite.'], calmMsg: '• A Colher está mexendo devagarinho.',
    lines: ['Olha a colher!', 'Mexe sempre pro mesmo lado!', 'Quem mandou pôr a mão na panela?'],
    patterns: ['spoonSwing', 'beanBurst'],
    acts: [{ n: 'Lavar a louça', calm: 60, t: ['Você lava a louça toda. Sem ninguém pedir.', 'A Colher fica orgulhosa de você.'] }, { n: 'Pedir desculpa', calm: 45, t: ['"Desculpa ter posto a mão na panela."', 'A Colher amolece. Um pouquinho.'] }]
  },

  // ---------- CHEFES NOVOS
  mola: {
    name: 'Seu Mola', draw: 'mola', s: 3.2, ey: 128, hp: 170, atk: 6, def: 2, exp: 70, gold: 60, boss: true, music: 'boss4', bg: '#2a1036', voice: 'mola',
    check: 'Caixinha de surpresa. A surpresa é sempre ele. Sempre.',
    intro: '• SURPRESAAA! Seu Mola salta da caixa!',
    flavor: ['• Seu Mola faz "boing" com a boca.', '• A manivela gira sozinha. Tlim, tlim, tlim...', '• Seu Mola faz uma careta. Ninguém ri.'],
    low: '• A mola do Seu Mola está frouxa.', calmMsg: '• Seu Mola está rindo de verdade agora.',
    lines: ['SURPRESA!', '...Surpresa?', 'Ninguém mais se assusta comigo.', 'Antes as crianças GRITAVAM! Que tempo bom!', 'Gira a manivela, vai. Gira!', 'Pop goes the... não, essa é gringa.'],
    calmLine: '...Faz tempo que ninguém ria COMIGO. E não DE mim.',
    patterns: ['springBounce', 'jackPop', 'confetti', 'molaMix'],
    acts: [
      { n: 'Fingir susto', fn: B => { const k = B.uses('susto'); B.addCalm(k === 0 ? 30 : 8); return k === 0 ? ['• "AAAH! QUE SUSTO!"', '• Seu Mola gargalha tanto que a mola enrosca.'] : ['• Você finge de novo. Ele já sacou. Mas gostou.']; } },
      { n: 'Girar a manivela', fn: B => { const k = B.uses('manivela'); if (k < 2) { B.addCalm(20); return ['• Tlim, tlim, tlim... a musiquinha toca.', k === 0 ? '• Seu Mola fecha os olhos. Lembra da loja de brinquedos.' : '• Ele cantarola junto. Desafinado.']; } B.addCalm(5); return ['• A manivela está ficando dura.']; } },
      { n: 'Contar uma piada', fn: B => { if (!B.used('susto')) return ['• Você conta uma piada. Seu Mola não ri.', '• (Talvez ele precise se sentir engraçado primeiro?)']; const k = B.uses('piada'); B.addCalm(k === 0 ? 35 : 5); return k === 0 ? ['• "Por que a mola foi ao médico? Tava pra baixo."', '• Seu Mola ri tanto que cai da caixa. Volta. Ri mais.'] : ['• Ele já conhece essa.']; } },
      { n: 'Fechar a tampa', fn: B => { B.addCalm(-15); B.diff += 0.1; return ['• Você tenta fechar a tampa!', '• "NÃO! LÁ DENTRO É ESCURO!" (Os ataques ficaram mais fortes.)']; } }
    ],
    spareLine: 'Vai, pode ir! Mas volta pra brincar, hein? Surpresa... é ter amigo!', dieLine: 'boing... ...b..o..i..n..g...', hurtLines: ['AI! Isso não teve graça!', 'Boing!']
  },
  traca: {
    name: 'Dona Traça', draw: 'traca', s: 3.2, ey: 118, hp: 210, atk: 7, def: 2, exp: 90, gold: 70, boss: true, music: 'boss5', bg: '#1a1422', voice: 'traca',
    check: 'Bibliotecária há 70 anos. Avó da Tita. Come livros, mas só os que ninguém lê.',
    intro: '• Dona Traça apaga as velas. Só sobra a sua luz.',
    flavor: ['• Pó de livro velho flutua no ar.', '• Dona Traça ajeita os óculos com uma pata. Com outra. Com outra.', '• Shhhhh.'],
    low: '• As asas de Dona Traça estão cansadas.', calmMsg: '• Dona Traça fecha o livro com carinho.',
    lines: ['SHHHH! Silêncio na biblioteca!', 'Luz forte estraga os livros.', 'A Tita era assim, sabia? Sempre atrás de luz.', 'Ela foi atrás de uma lâmpada e nunca mais voltou.', 'Livro que ninguém lê, eu como. É o meu jeito de lembrar deles.', 'Você vai levar minha neta embora também?'],
    calmLine: '...Minha Titinha. Ela tá bem, então? Tá feliz?',
    patterns: ['mothSwarm', 'bookStorm', 'dustLetters', 'tracaDark'],
    acts: [
      { n: 'Falar baixinho', fn: B => { const k = B.uses('baixo'); B.addCalm(k === 0 ? 20 : 6); return k === 0 ? ['• Você sussurra: "desculpa o barulho".', '• Dona Traça assente. Educação é tudo.'] : ['• Você continua sussurrando. Ela gosta.']; } },
      { n: 'Falar da Tita', fn: B => { const k = B.uses('tita'); if (k === 0) { B.addCalm(35); return ['• Você conta que a Tita está viajando com você.', '• "...Ela come direito? Ela ainda tem medo de lâmpada fluorescente?"', '• Dona Traça para de bater as asas.']; } B.addCalm(10); return ['• Você conta das trapalhadas da Tita.', '• Dona Traça ri baixinho. "É a minha neta mesmo."']; } },
      { n: 'Ler um livro', fn: B => { const k = B.uses('ler'); B.addCalm(k < 2 ? 18 : 4); return ['• Você pega um livro esquecido e lê um trecho.', k === 0 ? '• "...Esse ninguém lia desde 1970." Ela sorri.' : '• Ela escuta de olhos fechados.']; } },
      { n: 'Brilhar mais forte', fn: B => { B.addCalm(-20); B.diff += 0.12; return ['• Você brilha com toda a força!', '• "APAGA ISSO! VAI QUEIMAR AS PÁGINAS!" (Os ataques ficaram mais fortes.)']; } }
    ],
    spareLine: 'Cuida dela, viu? E manda ela escrever. Uma cartinha. Uma só.', dieLine: '...que... silêncio...', hurtLines: ['SHHH!', 'Na biblioteca não se luta!']
  }
});
ENEMIES.mola.calmFollow = true;

// finais: agora são 6 chefes
function decideEnding() {
  const f = Save.d.flags, bosses = ['agulha', 'dj', 'mola', 'sombrinha', 'traca', 'pendulo'];
  const killed = bosses.filter(k => f[k] === 'killed').length;
  if (f.pendulo === 'killed' || killed >= 4) return 'cinzas';
  if (killed === 0 && Save.d.kills === 0 && Save.d.mems.length >= 4) return 'calor';
  return 'brasa';
}
ENDINGS.calor.slides.splice(2, 1,
  { t: 'Lá embaixo, Dona Agulha terminou a barra do vestido. A DJ voltou pro ar. A Sombrinha parou de chover.', art: 'friends' },
  { t: 'O Seu Mola fez uma criança rir. A Dona Traça recebeu uma cartinha. A Pipa voou mais alto que a torre.', art: 'friends2' });
