'use strict';
// ================= CONQUISTAS =================
const ACH_LIST = [
  { id: 'faisca', n: 'Primeira Faísca', d: 'Poupe alguém pela primeira vez.' },
  { id: 'cinza', n: 'Mão Pesada', d: 'Apague alguém pela primeira vez.' },
  { id: 'agulha', n: 'Bem Alinhavado', d: 'Poupe a Dona Agulha.' },
  { id: 'dj', n: 'Fim da Transmissão', d: 'Poupe a DJ Estática.' },
  { id: 'sombrinha', n: 'Céu Limpo', d: 'Poupe a Sombrinha.' },
  { id: 'pendulo', n: 'Meio-Dia em Ponto', d: 'Poupe o Pêndulo.' },
  { id: 'intocavel', n: 'Intocável', d: 'Vença um chefe sem levar nenhum dano.' },
  { id: 'botoes', n: 'Casa de Botão', d: 'Ache os 3 Botões Dourados.' },
  { id: 'radio', n: 'Rádio Saudade', d: 'Sintonize a frequência certa.' },
  { id: 'mems', n: 'Memória Boa', d: 'Encontre as 4 lembranças da vó.' },
  { id: 'fome', n: 'Barriga Cheia', d: 'Coma 10 itens.' },
  { id: 'meia', n: 'Arrependimento', d: 'Cheire a Meia Sem Par.' },
  { id: 'apagou', n: 'Ainda Tem Calor', d: 'Apague... e continue mesmo assim.' },
  { id: 'nuvem', n: 'Nas Nuvens', d: 'Salve seu progresso na nuvem.' },
  { id: 'next', n: 'O Próximo', d: 'Encontre o criador do Avesso.', secret: true },
  { id: 'mola', n: 'Surpresa!', d: 'Poupe o Seu Mola.' },
  { id: 'traca', n: 'Silêncio, Por Favor', d: 'Poupe a Dona Traça.' },
  { id: 'caixas', n: 'Faxina no Sótão', d: 'Empurre as caixas pro lugar certo.' },
  { id: 'alfinete', n: 'Pé de Pano', d: 'Atravesse o campo de alfinetes sem pisar em nenhum.' },
  { id: 'domino', n: 'Efeito Dominó', d: 'Ponha a Câmara dos Dominós em ordem.' },
  { id: 'antenas', n: 'Sinal Cheio', d: 'Alinhe as quatro antenas da Estação.' },
  { id: 'carrossel', n: 'Volta no Carrossel', d: 'Faça o carrossel girar de novo.' },
  { id: 'poste', n: 'Acendedor', d: 'Acenda os cinco postes dos telhados.' },
  { id: 'gelo', n: 'Patinação Artística', d: 'Atravesse os dois lagos congelados.' },
  { id: 'luz', n: 'Quatro Letrinhas', d: 'Descubra a palavra que ela escrevia no fim das histórias.' },
  { id: 'bolo', n: 'Bolo de Fubá', d: 'Asse o bolo da vó.' },
  { id: 'carteiro', n: 'Carteiro do Avesso', d: 'Entregue todas as cartas do Selo.' },
  { id: 'pipa', n: 'Linha Esticada', d: 'Ajude a Pipa a voar de novo.' },
  { id: 'fregues', n: 'Freguês', d: 'Compre alguma coisa numa loja.' },
  { id: 'rico', n: 'Cofrinho Cheio', d: 'Junte 300 fichas.' },
  { id: 'turista', n: 'Turista do Avesso', d: 'Visite 10 lugares diferentes.' },
  { id: 'fofoca', n: 'Boca de Matraca', d: 'Converse com 25 personagens.' },
  { id: 'passagens', n: 'Parede de Papel', d: 'Ache 5 passagens secretas.' },
  { id: 'diario', n: 'Querido Diário', d: 'Junte as 6 páginas do diário.' },
  { id: 'nina', n: 'Uma Volta Só', d: 'Encontre o quarto secreto da torre.', secret: true },
  { id: 'fuga', n: 'Pernas Pra Que Te Quero', d: 'Fuja do Saco no Porão.' },
  { id: 'fuga2', n: 'Porta Batida', d: 'Fuja do Saco no Beco da Chuva.' },
  { id: 'canos', n: 'Encanador', d: 'Esvazie o Porão alagado.' },
  { id: 'dedal', n: 'Charadista', d: 'Responda as três charadas do Dedal.' },
  { id: 'bordado', n: 'Ponto Cruz', d: 'Complete o bordado do Ateliê.' },
  { id: 'espelhos', n: 'Do Outro Lado', d: 'Ache a saída da Casa dos Espelhos.' },
  { id: 'estantes', n: 'Bibliotecário', d: 'Arrume os carrinhos de livros do Mezanino.' },
  { id: 'geladeira', n: 'Treze de Abril', d: 'Descubra a senha da geladeira.' },
  { id: 'engrenagens', n: 'Relojoeiro', d: 'Faça as engrenagens da Torre girarem.' },
  { id: 'relogio', n: 'Café das Três', d: 'Acerte o relógio na hora certa.' },
  { id: 'album', n: 'Álbum Completo', d: 'Junte os nove retratos da Nina.' },
  { id: 'saco', n: 'Leveza', d: 'Esvazie o Saco.', secret: true },
  { id: 'teimoso', n: 'Teimosia', d: 'Tente um chefe de novo 10 vezes.' },
  { id: 'fim_brasa', n: 'Final: Brasa', d: 'Termine o jogo.' },
  { id: 'fim_calor', n: 'Final: Calor', d: 'Ninguém apagado, ninguém esquecido.', secret: true },
  { id: 'fim_cinzas', n: 'Final: Cinzas', d: 'O tique-taque parou de vez.', secret: true }
];
const Ach = {
  got: new Set(), toasts: [],
  load() { try { (JSON.parse(localStorage.getItem('brasa_ach')) || []).forEach(a => this.got.add(a)); } catch (e) { } },
  persist() {
    try { localStorage.setItem('brasa_ach', JSON.stringify([...this.got])); } catch (e) { }
    if (Save.d) Save.d.ach = [...new Set([...(Save.d.ach || []), ...this.got])];
  },
  merge(arr) { if (Array.isArray(arr)) { arr.forEach(a => this.got.add(a)); this.persist(); } },
  has(id) { return this.got.has(id); },
  give(id) {
    if (this.got.has(id)) return;
    const a = ACH_LIST.find(x => x.id === id); if (!a) return;
    this.got.add(id); this.persist(); this.toasts.push({ a, t: 0 });
    if (typeof Sound !== 'undefined') Sound.sfx('lvl');
  },
  ate() { if (!Save.d) return; const f = Save.d.flags; f.eaten = (f.eaten || 0) + 1; if (f.eaten >= 10) this.give('fome'); },
  update(dt) { const t = this.toasts[0]; if (t) { t.t += dt; if (t.t > 3.8) this.toasts.shift(); } },
  draw() {
    const t = this.toasts[0]; if (!t) return;
    const k = Math.min(1, t.t * 4, (3.8 - t.t) * 4), w = 300, h = 62, x = Math.round(W - (w + 12) * EASE.out(Math.max(0, k))), y = 12;
    uiBox(x, y, w, h, { border: '#ffb347' });
    P.at(x + 16, y + 18, 2); const c = '#ffd24a'; P.r(5, 0, 2, 2, c); P.r(4, 2, 4, 2, c); P.r(0, 4, 12, 2, c); P.r(2, 6, 8, 2, c); P.r(1, 8, 4, 3, c); P.r(7, 8, 4, 3, c);
    text('CONQUISTA!', x + 52, y + 14, { size: 10, ps: true, c: '#ffb347' });
    text(t.a.n, x + 52, y + 28, { size: 28 });
  }
};
Ach.load();

// ---------- tela de conquistas
class AchScreen {
  mouse = true;
  constructor() { this.i = 0; this.t = 0; this.top = 0; }
  update(dt) {
    this.t += dt; Embers.update(dt, 15); const n = ACH_LIST.length;
    if (Input.p('up')) { this.i = (this.i + n - 1) % n; Sound.sfx('move'); }
    if (Input.p('down')) { this.i = (this.i + 1) % n; Sound.sfx('move'); }
    if (this.i < this.top) this.top = this.i; if (this.i > this.top + 5) this.top = this.i - 5;
    if (Mouse.on() && Mouse.wheel) { this.top = U.clamp(this.top + Mouse.wheel, 0, n - 6); this.i = U.clamp(this.i, this.top, this.top + 5); }
    Mouse.menu(6, r => [52, 100 + r * 54, 536, 50], r => { this.i = this.top + r; });
    const bk = Mouse.pick(1, () => [240, 440, 160, 30]) === 0 && Mouse.tap();
    if (bk || Mouse.back || Input.p('x') || Input.p('c') || Input.p('z')) { Sound.sfx('back'); Game.set(new Extras(0)); }
  }
  draw() {
    Embers.draw();
    const got = ACH_LIST.filter(a => Ach.has(a.id)).length;
    text('CONQUISTAS', 320, 28, { size: 18, ps: true, c: '#ffb347', align: 'center' });
    text(`${got} / ${ACH_LIST.length}`, 320, 56, { size: 26, c: '#aaa', align: 'center' });
    uiBox(40, 86, 560, 352);
    for (let r = 0; r < 6; r++) {
      const i = this.top + r, a = ACH_LIST[i]; if (!a) break;
      const y = 104 + r * 54, on = Ach.has(a.id), hide = a.secret && !on;
      if (i === this.i) { ctx.fillStyle = 'rgba(255,138,42,.15)'; ctx.fillRect(52, y - 4, 536, 50); }
      P.at(64, y + 8, 2); const c = on ? '#ffd24a' : '#3a3a3a'; P.r(5, 0, 2, 2, c); P.r(4, 2, 4, 2, c); P.r(0, 4, 12, 2, c); P.r(2, 6, 8, 2, c); P.r(1, 8, 4, 3, c); P.r(7, 8, 4, 3, c);
      text(hide ? '???' : a.n, 104, y - 2, { size: 28, c: on ? '#fff' : '#777' });
      text(hide ? 'Conquista secreta.' : a.d, 104, y + 22, { size: 22, c: on ? '#bbb' : '#555' });
    }
    if (this.top > 0) text('▲', 580, 92, { size: 20, c: '#777' });
    if (this.top + 6 < ACH_LIST.length) text('▼', 580, 414, { size: 20, c: '#777' });
    text(TOUCH ? "◀ VOLTAR" : "ESC: voltar", 320, 448, { size: 22, c: '#555', align: 'center' });
  }
}
