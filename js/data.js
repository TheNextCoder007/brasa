'use strict';
// ================= DADOS: itens, lembranças, personagens, inimigos =================
const ITEMS = {
  paodequeijo: { name: 'Pão de Queijo', heal: 12, desc: 'Quentinho. Ou já foi.', eat: 'Crocante por fora, puxa-puxa por dentro.' },
  guarana: { name: 'Guaraná Quente', heal: 8, desc: 'Por que está quente?', eat: '...Por que estava quente?' },
  pacoca: { name: 'Paçoca', heal: 15, desc: 'Vai esfarelar no bolso inteiro.', eat: 'Esfarelou. Claro que esfarelou.' },
  brigadeiro: { name: 'Brigadeiro', heal: 20, desc: 'Grudado no papelzinho.', eat: 'Você lambe o papelzinho. Ninguém viu.' },
  bolo: { name: 'Bolo de Fubá', heal: 25, desc: 'Igualzinho ao dela. Quase.', eat: 'Tem gosto de tarde de domingo.' },
  cafe: { name: 'Café da Vó', heal: 999, desc: 'Doce demais. Perfeito.', eat: 'Doce demais. Exatamente como ela fazia.' }
};
const MEMS = {
  foto: { name: 'Foto Rasgada', desc: 'Metade é a vó sorrindo. A outra metade é você, pequeno, sujo de bolo.', battle: ['• Você mostra a foto rasgada.', '• Metade é ela. Metade é você.', '• O Pêndulo para de balançar por um segundo inteiro.'] },
  fita: { name: 'Fita "Pra Você"', desc: 'Uma fita cassete com a letra dela: "PRA OUVIR QUANDO EU NÃO ESTIVER".', battle: ['• Você aperta o play.', '• "...Oi, meu bem. Se você tá ouvindo isso..."', '• É a voz dela. A torre inteira vibra.'] },
  receita: { name: 'Receita Molhada', desc: 'Bolo de fubá. "Uma pitada de paciência" está sublinhado duas vezes.', battle: ['• Você lê a receita em voz alta.', '• "Uma xícara de fubá. Uma pitada de paciência."', '• Cheiro de bolo enche a torre.'] },
  chave: { name: 'Chavinha Dourada', desc: 'A chave de dar corda. Tem um coração gravado. É igual à que você usou...', battle: ['• Você mostra a chavinha dourada.', '• "Ela me dava corda todo domingo."', '• "...Todo domingo. Depois do café."'] }
};
const SPK = {
  narr: { name: '', voice: { f: 440, w: 'tri', v: 0.08 } },
  tita: { name: 'Tita', voice: { f: 980, w: 'p25', v: 0.07 }, portrait: 'tita', ps: 4 },
  agulha: { name: 'Dona Agulha', voice: { f: 560, w: 'tri', v: 0.12 }, portrait: 'agulha', ps: 1.6 },
  dj: { name: 'DJ Estática', voice: { f: 250, w: 'saw', v: 0.06 }, portrait: 'dj', ps: 1.6 },
  sombrinha: { name: 'Sombrinha', voice: { f: 720, w: 'sine', v: 0.14 }, portrait: 'sombrinha', ps: 1.6 },
  pendulo: { name: 'Pêndulo', voice: { f: 150, w: 'p50', v: 0.08 }, portrait: 'pendulo', ps: 1.2 },
  carretel: { name: 'Seu Carretel', voice: { f: 360, w: 'tri', v: 0.12 }, portrait: 'carretel', ps: 3 },
  dedal: { name: 'Dedal', voice: { f: 820, w: 'p12', v: 0.06 }, portrait: 'dedal', ps: 3 },
  radinho: { name: 'Radinho de Pilha', voice: { f: 520, w: 'saw', v: 0.05 }, portrait: 'radinho', ps: 3 },
  controle: { name: 'Controle Remoto', voice: { f: 640, w: 'p25', v: 0.06 }, portrait: 'controle', ps: 2.5 },
  gato: { name: 'Gato de Pelúcia', voice: { f: 600, w: 'tri', v: 0.12 }, portrait: 'gato', ps: 2.5 },
  next: { name: 'The Next One', voice: { f: 330, w: 'p25', v: 0.07 }, portrait: 'next', ps: 3.5 },
  ampulheta: { name: 'Ampulheta', voice: { f: 300, w: 'sine', v: 0.14 }, portrait: 'ampulheta', ps: 2.5 }
};
const say = (who, l) => Dlg.say(who, l);
const ask = (who, t, o) => Dlg.ask(who, t, o);
const NOME = () => (Save.d && Save.d.name) || '...';

// ---------- INIMIGOS
// acts: {n, calm, t:[...]} ou {n, fn(B) -> linhas}
const ENEMIES = {
  novelo: {
    name: 'Novelo', draw: 'novelo', s: 5, hp: 20, atk: 2, def: 0, exp: 2, tutorial: true, bg: '#3a1a2a',
    check: 'Um novelo de lã que os gatos esqueceram.',
    intro: '• Um Novelo rola até você, tremendo de frio.\n• Tita: "Use GESTO pra conversar! Quando ele se acalmar, CALMA!"',
    flavor: ['• O Novelo desenrola um pouquinho.', '• Cheira a sofá de vó.'], calmMsg: '• O Novelo parece contente agora.',
    lines: ['Brr... frio...', 'Me enrola?', 'Os gatos não brincam mais comigo.'],
    patterns: ['yarnRoll'],
    acts: [{ n: 'Enrolar', calm: 55, t: ['Você enrola o fio solto com cuidado.', 'O Novelo ronrona. Novelos ronronam?'] }, { n: 'Brincar', calm: 55, t: ['Você joga o Novelo pra cima e pega.', 'Ele adora!'] }]
  },
  botao: {
    name: 'Botão', draw: 'botao', s: 5, hp: 28, atk: 3, def: 0, exp: 5, bg: '#2a1a3a',
    check: 'Caiu de um casaco em 1997. Ninguém procurou.',
    intro: '• Um Botão rola no seu caminho!', flavor: ['• O Botão gira de um lado pro outro.', '• Cheiro de naftalina.', '• O Botão tenta parecer ameaçador. Não consegue.'], calmMsg: '• O Botão parece completo.',
    lines: ['Caí de um casaco.', 'Quatro furos e nenhum propósito.', 'Você é uma casa de botão?'],
    patterns: ['btnRain', 'btnRoll'],
    acts: [{ n: 'Abotoar', calm: 60, t: ['Você abotoa o Botão numa casa imaginária.', 'Ele se sente útil de novo.'] }, { n: 'Elogiar furos', calm: 45, t: ['"Que furos simétricos!"', 'O Botão gira de vergonha.'] }]
  },
  meia: {
    name: 'Meia Sem Par', draw: 'meia', s: 5, hp: 32, atk: 3, def: 0, exp: 6, bg: '#2a1a3a',
    check: 'Sobreviveu à máquina de lavar. O par, não.',
    intro: '• A Meia Sem Par pula na sua frente!', flavor: ['• A Meia procura alguém igual a ela.', '• Tem um furo no dedão. Ela finge que não.'], calmMsg: '• A Meia está aconchegada.',
    lines: ['Cadê meu par?', 'Máquina de lavar maldita.', 'Eu era a meia da sorte.'],
    patterns: ['sockWave', 'sockSpin'],
    acts: [{ n: 'Procurar o par', calm: 50, t: ['Você procura... e acha uma meia parecida.', 'Não é o par. Mas serve.'] }, { n: 'Cheirar', calm: 0, ach: 'meia', t: ['Você cheira a meia.', '...Você se arrepende imediatamente.'] }, { n: 'Calçar', calm: 55, t: ['Você calça a meia. Fica quentinho.', 'Pros dois.'] }]
  },
  fita: {
    name: 'Fita K7', draw: 'fita', s: 5, hp: 36, atk: 4, def: 1, exp: 8, bg: '#1a2a2a',
    check: 'Gravaram novela por cima do lado B.',
    intro: '• A Fita K7 desenrola na sua direção!', flavor: ['• A Fita faz um barulho de rebobinar.', '• Tem escrito "MIX 94" na etiqueta.'], calmMsg: '• A Fita está tocando direitinho.',
    lines: ['—grrrrrr— (som de fita enroscando)', 'O lado B é melhor.', 'Ninguém tem mais toca-fitas.'],
    patterns: ['tapeSnake', 'noteWave'],
    acts: [{ n: 'Rebobinar c/ caneta', calm: 60, t: ['Você gira a fita com uma caneta. Clássico.', 'A Fita suspira, aliviada.'] }, { n: 'Ouvir', calm: 45, t: ['Uma gravação: alguém rindo num aniversário.', 'A Fita fica orgulhosa.'] }]
  },
  antena: {
    name: 'Antenita', draw: 'antena', s: 5, hp: 34, atk: 4, def: 1, exp: 8, bg: '#1a2a2a',
    check: 'Já transmitiu final de Copa. Hoje só chuvisco.',
    intro: '• Antenita sintoniza você!', flavor: ['• Chuvisco na tela.', '• Antenita mexe as orelhas de lata.'], calmMsg: '• Antenita pegou sinal!',
    lines: ['Chuvisco... chuvisco...', 'Sinal fraco.', 'Era final de Copa, todo mundo me olhava.'],
    patterns: ['zapLines', 'signalRings'],
    acts: [{ n: 'Ajustar', calm: 50, t: ['Você vira as antenas pra janela.', 'Imagem perfeita!'] }, { n: 'Dar um tapinha', calm: 55, t: ['Você dá um tapinha do lado.', 'Funciona. Sempre funciona.'] }]
  },
  goteira: {
    name: 'Goteira', draw: 'goteira', s: 5, hp: 36, atk: 4, def: 1, exp: 10, bg: '#101a2e',
    check: 'Ninguém subiu no telhado pra consertar.',
    intro: '• Ploc. Uma Goteira cai do nada!', flavor: ['• Ploc.', '• Ploc. Ploc.', '• A Goteira faz uma pocinha triste.'], calmMsg: '• A Goteira está tranquila no balde.',
    lines: ['Ploc.', 'Ninguém subiu no telhado.', 'Ploc. Ploc.'],
    patterns: ['dripRain', 'dripAimed'],
    acts: [{ n: 'Pôr um balde', calm: 60, t: ['Plim. Plim. Plim.', 'Ela finalmente tem onde cair.'] }, { n: 'Conversar', calm: 45, t: ['Ela pinga sobre o telhado que ninguém consertou.', 'Você escuta tudo.'] }]
  },
  galocha: {
    name: 'Galocha', draw: 'galocha', s: 5, hp: 40, atk: 5, def: 1, exp: 12, bg: '#101a2e',
    check: 'Feita pra chuva. Esquecida na chuva.',
    intro: '• Uma Galocha pisa forte!', flavor: ['• TUM. TUM.', '• A Galocha procura uma poça boa.'], calmMsg: '• A Galocha está saltitante.',
    lines: ['Tum. Tum.', 'Feita pra chuva. Esquecida na chuva.', 'Pula comigo!'],
    patterns: ['stomp', 'dripRain'],
    acts: [{ n: 'Pular na poça', calm: 60, t: ['SPLASH! Vocês dois pulam na poça.', 'A Galocha gargalha.'] }, { n: 'Achar o par', calm: 45, t: ['Você aponta outra galocha no fim do beco.', 'Ela fica radiante.'] }]
  },

  // ---------- CHEFES
  agulha: {
    name: 'Dona Agulha', draw: 'agulha', s: 4, ey: 112, hp: 110, atk: 4, def: 1, exp: 40, boss: true, music: 'boss1', bg: '#3a1a2a', voice: 'agulha',
    check: 'Costureira aposentada. Ainda espeta.',
    intro: '• Dona Agulha ajeita os óculos e aponta o agulhão.',
    flavor: ['• Dona Agulha conta pontos baixinho.', '• Cheiro de naftalina e chá de camomila.', '• Um alfinete cai. Ela finge que foi de propósito.'],
    low: '• A linha da Dona Agulha está embolada.', calmMsg: '• Dona Agulha baixou o agulhão.',
    lines: ['Não se mexe que eu tiro sua medida.', 'Na minha época, as coisas duravam.', 'Ninguém conserta mais nada. Rasgou, joga fora.', 'Trinta anos na mesma barra de vestido...', 'Meus olhos já não são os mesmos.', 'Para quieto, sô!'],
    calmLine: '...Hmpf. Você tem mãos boas, sabia?',
    patterns: ['needleRain', 'threadSweep', 'pinSpiral', 'stitch', 'agulhaMix'],
    acts: [
      { n: 'Elogiar bordado', fn: B => { const k = B.uses('elogio'); B.addCalm(k === 0 ? 25 : 10); return k === 0 ? ['• Você elogia os pontinhos do bordado.', '• Dona Agulha ajeita os óculos, fingindo que não ligou.'] : ['• Você elogia de novo.', '• "Tá, tá, já entendi." Mas ela sorriu.']; } },
      { n: 'Enfiar a linha', fn: B => { const k = B.uses('linha'); if (k === 0) { B.addCalm(15); return ['• Você se oferece pra enfiar a linha na agulha dela.', '• Ela hesita... e te entrega o carretel.']; } if (k === 1) { B.addCalm(40); return ['• Você passa a linha pelo buraquinho. De primeira.', '• Dona Agulha fica em silêncio por um tempo.', '• "...Meus olhos não deixam mais, sabe."']; } return ['• A linha já está enfiada.']; } },
      { n: 'Perguntar do vestido', fn: B => { const k = B.uses('vestido'); if (k === 0) { B.addCalm(20); return ['• Você pergunta do vestido.', '• "Vestido de formatura. A dona nunca veio buscar."', '• "Mas a barra tá perfeita. Isso eu garanto."']; } B.addCalm(5); return ['• Ela não quer mais falar disso.']; } }
    ],
    spareLine: 'Tá bom. Tá bom! Vai, passa. Mas leva um casaco, viu?', dieLine: '...Ficou... bem... alinhavado...', hurtLines: ['Ai! Que falta de modos!', 'Na minha época isso era falta de respeito!']
  },
  dj: {
    name: 'DJ Estática', draw: 'dj', s: 4, ey: 112, hp: 150, atk: 5, def: 1, exp: 60, boss: true, music: 'boss2', bg: '#142436', voice: 'dj',
    check: 'Rádio valvulado. Último programa ao vivo: 1987.',
    intro: '• DJ ESTÁTICA ENTRA NO AR! (O som empurra sua brasa!)',
    flavor: ['• Chiado. Muito chiado.', '• A DJ toca uma vinheta que ninguém lembra.', '• O ponteiro de sintonia tremelica.'],
    low: '• O sinal da DJ está fraquinho.', calmMsg: '• A DJ está tocando uma música calma.',
    lines: ['—CHHH— E AGORA, UM CLÁSSICO!', 'Vocês ainda me ouvem? ...Alô?', 'Tinha uma senhora que me ouvia toda manhã.', 'Ela cantava junto. Desafinada. Era a melhor parte.', 'NÃO MUDA DE ESTAÇÃO!', 'PEDIDOS PELO TELEFONE! ...Ninguém liga.', 'Um alô pro THE NEXT ONE, que me montou válvula por válvula!'],
    calmLine: '...Essa música... era a preferida dela.',
    patterns: ['eqBars', 'djNotes', 'vinyl', 'staticBurst'],
    acts: [
      { n: 'Pedir uma música', fn: B => { const k = B.uses('pedir'); if (k === 0) { B.addCalm(25); return ['• Você pede "aquela que tocava de manhã".', '• O ponteiro da DJ treme. Ela lembra.']; } B.addCalm(5); return ['• "JÁ TÁ NA FILA, OUVINTE!"']; } },
      { n: 'Dançar', fn: B => { const k = B.uses('danca'); B.addCalm(k < 2 ? 20 : 5); return k < 2 ? ['• Você dança. Mal. Muito mal.', '• A DJ AMA.'] : ['• Você dança de novo. As pernas doem.']; } },
      { n: 'Cantar junto', fn: B => { if (!B.used('pedir')) return ['• Você não sabe a letra... ainda.', '• (Talvez se ela tocasse a música certa?)']; const k = B.uses('cantar'); if (k === 0) { B.addCalm(35); return ['• Você canta junto. Desafinado.', '• A DJ para de chiar por um segundo inteiro.']; } B.addCalm(10); return ['• Vocês fazem um dueto. Péssimo. Lindo.']; } },
      { n: 'Aumentar o volume', fn: B => { B.diff += 0.15; B.addCalm(5); return ['• Você gira o volume no máximo!', '• "ISSO AÍ!!!" (Os ataques ficaram mais fortes.)']; } }
    ],
    spareLine: '—chhh— Valeu, ouvinte. Melhor programa em anos. Fim da transmissão.', dieLine: '—chhhhhhhhhhhhhhhhhhh—', hurtLines: ['—CHHK!— Interferência!', 'Ei! Isso é pirataria!']
  },
  sombrinha: {
    name: 'Sombrinha', draw: 'sombrinha', s: 4, ey: 110, hp: 170, atk: 6, def: 2, exp: 80, boss: true, music: 'boss3', bg: '#121a30', voice: 'sombrinha',
    check: 'Esquecida num ponto de ônibus. Ainda espera.',
    intro: '• A chuva apaga as luzes. Fique perto do seu próprio brilho.',
    flavor: ['• A chuva cai só em cima dela.', '• A Sombrinha olha pro fim da rua. Ninguém vem.', '• Um ônibus passa ao longe. Não para.'],
    low: '• As varetas da Sombrinha estão tortas.', calmMsg: '• A Sombrinha parou de chover.',
    lines: ['Fica.', 'Todo mundo diz "já volto".', 'Você brilha bonito. Igual farol de ônibus.', 'Lá fora é seco e ninguém precisa de mim.', 'Se eu te cobrir, você não vai embora.', 'Por que você não fica aqui embaixo?'],
    calmLine: '...Ela disse "já volto". Talvez ela só... não tenha conseguido.',
    patterns: ['rainSlant', 'umbrellaSpin', 'lightning', 'tearRing'],
    acts: [
      { n: 'Abrigar-se', fn: B => { const k = B.uses('abrigo'); B.addCalm(k < 2 ? 25 : 8); return k < 2 ? ['• Você fica embaixo dela um pouquinho.', '• Ela para de tremer.'] : ['• Você continua ali. Ela gosta.']; } },
      { n: '"Sentiram sua falta"', fn: B => { const k = B.uses('falta'); if (k === 0) { B.addCalm(35); return ['• Você diz que alguém deve ter sentido falta dela.', '• "...Você acha?"', '• "...Talvez."']; } B.addCalm(5); return ['• Ela já ouviu. Mas gostou de ouvir de novo.']; } },
      { n: 'Segurar o cabo', fn: B => { const k = B.uses('cabo'); B.addCalm(k === 0 ? 20 : 5); return ['• Você segura o cabo dela, como quem leva pra casa.', '• Ela fica bem quietinha.']; } },
      { n: 'Fechar ela', fn: B => { B.addCalm(-15); B.diff += 0.1; return ['• Você tenta fechar a Sombrinha!', '• Ela se debate. NÃO gostou NADA.']; } }
    ],
    spareLine: 'Se alguém um dia voltar no ponto... avisa que eu tô aqui?', dieLine: '...já... volto...', hurtLines: ['Ai...', 'Por quê...?']
  },
  pendulo: {
    name: 'Pêndulo', draw: 'pendulo', s: 3, ey: 116, hp: 280, atk: 7, def: 2, exp: 0, boss: true, final: true, music: 'final', bg: '#2a2010', voice: 'pendulo',
    check: 'O relógio da sala da vó. Parou às 11:59.',
    intro: '• O Pêndulo bate onze e cinquenta e nove.',
    flavor: ['• Tique. Taque.', '• Os ponteiros giram ao contrário por um segundo.', '• Cheiro de café das três da tarde.', '• O Pêndulo hesita entre um segundo e outro.'],
    low: '• O vidro do Pêndulo está trincado.', calmMsg: '• O Pêndulo está quase andando de novo.',
    line(B) { if (B.calm >= 100) return 'Tique... taque... (ele espera você.)'; const L = ['Tique.', 'Cada segundo é um segundo a mais sem ela.', 'Por que você ainda queima?', 'Lembrar dói. Esquecer dói mais.', 'Fica. Fica. Fica.', '...Que horas são, brasa?', 'Eu marquei TODOS os aniversários. Todos.', 'MEIA-NOITE. Quase. Quase.']; return L[B.turn % L.length]; },
    pattern(B) { return ['clockHands', 'gearRoll', 'numerals', 'pendulumSwing', 'clockHands', 'numerals', 'midnight'][B.turn % 7]; },
    acts: [
      { n: 'Ouvir o tique-taque', fn: B => { B.addCalm(10); return ['• Você escuta com atenção.', '• O ritmo é irregular. O Pêndulo está com medo.']; } },
      { n: 'Lembrar', menu: 'mems' },
      { n: 'Implorar', fn: B => { const k = B.uses('implorar'); B.addCalm(k === 0 ? 5 : 0); return k === 0 ? ['• Você pede pra voltar pra casa.', '• "CASA? Que casa? Vão VENDER a casa!"'] : ['• "Não adianta pedir."']; } }
    ],
    spareLine: '...Se eu andar de novo... você promete que lembra?', dieLine: '...meia... noite...', hurtLines: ['TIQUE!', 'Você vai quebrar o tempo!']
  }
};

// ---------- cenas de texto (prólogo e finais)
const PROLOGUE = [
  { t: 'Fazia três meses que a vó tinha partido.', art: 'house' },
  { t: 'A casa dela ia ser vendida. Me deram uma tarde pra separar o que ia pro lixo.', art: 'boxes' },
  { t: 'Tudo no sótão cheirava a ela. Café, naftalina e bolo de fubá.', art: 'attic' },
  { t: 'No canto, o relógio de pé da sala. Parado às 11:59.', art: 'clock' },
  { t: 'Achei a chavinha dourada. Dei corda. Uma volta só.', art: 'key' },
  { t: 'Tique.', art: 'black' },
  { t: '...Taque.', art: 'black' }
];
const ENDINGS = {
  calor: { title: 'FINAL: CALOR', slides: [
    { t: 'O Pêndulo deu um passo. Um segundo inteiro.', art: 'clock2' },
    { t: 'E então outro. E outro.', art: 'clock2' },
    { t: 'Lá embaixo, Dona Agulha terminou a barra do vestido. A DJ voltou pro ar. A Sombrinha parou de chover.', art: 'friends' },
    { t: 'A Tita voou até a luz da janela. Dessa vez, sem medo.', art: 'window' },
    { t: 'Acordei no sótão. Era de manhã. Meio-dia em ponto.', art: 'window' },
    { t: 'Não joguei nada fora.', art: 'boxes' },
    { t: 'A gente não guarda as coisas pra não esquecer.', art: 'black' },
    { t: 'A gente lembra pra poder guardar.', art: 'ember' }
  ] },
  brasa: { title: 'FINAL: BRASA', slides: [
    { t: 'O relógio voltou a andar. Devagar, meio torto.', art: 'clock2' },
    { t: 'Acordei no sótão. O sol já ia alto.', art: 'window' },
    { t: 'Algumas coisas ficaram lá embaixo. Algumas eu deixei ir.', art: 'boxes' },
    { t: 'Levei o relógio comigo. Às vezes, de noite, acho que ouço ele dizer meu nome.', art: 'clock2' },
    { t: 'Talvez eu volte lá um dia. Talvez dê pra fazer melhor.', art: 'ember' }
  ] },
  cinzas: { title: 'FINAL: CINZAS', slides: [
    { t: 'O tique-taque parou. Dessa vez, de vez.', art: 'clock' },
    { t: 'Acordei no sótão. Estava frio. Muito frio.', art: 'attic' },
    { t: 'O caminhão levou tudo no dia seguinte.', art: 'house' },
    { t: 'Eu não senti nada.', art: 'black' },
    { t: '...Nem falta.', art: 'ash' }
  ] }
};
function decideEnding() {
  const f = Save.d.flags, bosses = ['agulha', 'dj', 'sombrinha', 'pendulo'];
  const killed = bosses.filter(k => f[k] === 'killed').length;
  if (f.pendulo === 'killed' || killed >= 3) return 'cinzas';
  if (killed === 0 && Save.d.kills === 0 && Save.d.mems.length >= 4) return 'calor';
  return 'brasa';
}
