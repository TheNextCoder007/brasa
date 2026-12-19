'use strict';
// ================= CENAS: abertura, título, nome, opções, slides, game over, créditos =================
const Game = { scene: null, set(s) { if (this.scene && this.scene.exit) this.scene.exit(); this.scene = s; if (s.enter) s.enter(); } };

// brasas subindo (fundo de menus)
const Embers = {
  list: [],
  update(dt, n = 40) { while (this.list.length < n) this.list.push({ x: U.rand(0, W), y: H + U.rand(0, 200), v: U.rand(20, 60), s: U.ri(1, 2), ph: Math.random() * 6 }); for (const e of this.list) { e.y -= e.v * dt; e.x += Math.sin(Clock.t + e.ph) * 10 * dt; if (e.y < -10) { e.y = H + 10; e.x = U.rand(0, W); } } },
  draw() { for (const e of this.list) { const a = U.clamp(e.y / H, 0, 1); ctx.fillStyle = `rgba(255,${120 + e.s * 40},40,${a * 0.8})`; ctx.fillRect(Math.round(e.x), Math.round(e.y), e.s * 2, e.s * 2); } }
};

// ---------- tela "aperte Z"
const Boot = {
  t: 0, mouse: true,
  enter() { this.t = 0; },
  update(dt) { this.t += dt; Embers.update(dt, 20); if (Input.p('z') || Input.p('x') || Input.p('c') || Mouse.tap()) { Sound.unlock(); Sound.sfx('ok'); startFullscreen(); Game.set(Title); } },
  draw() {
    Embers.draw();
    text('THE NEXT ONE apresenta', 320, 120, { size: 12, ps: true, c: '#8a6a50', align: 'center' });
    drawEmber(320, 200, 4, this.t); glow(320, 200, 60, '255,140,40', 0.3);
    if (Math.floor(this.t * 2) % 2 === 0) text(TOUCH ? 'toque para começar' : '[ ENTER ] ou clique para começar', 320, 290, { size: 12, ps: true, c: '#bbb', align: 'center' });
    text('uma homenagem a UNDERTALE, de Toby Fox', 320, 400, { size: 22, c: '#7a6a5a', align: 'center' });
    text('use fones de ouvido :)', 320, 440, { size: 24, c: '#555', align: 'center' });
  }
};

// ---------- título
// ---------- aviso de versão nova (só na versão de PC)
const GAME_VERSION = '3.0.0';
function cmpVer(a, b) { const A = String(a).split('.').map(Number), B = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { const d = (A[i] || 0) - (B[i] || 0); if (d) return Math.sign(d); } return 0; }
const Updater = {
  desktop: /Electron/i.test(navigator.userAgent), android: !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()), checked: false, latest: null, url: null, notes: '', forced: false,
  async check() {
    if (!(this.desktop || this.android) || this.checked) return; this.checked = true;
    for (const src of ['https://brasa-jogo.vercel.app/version.json']) {
      try {
        const r = await fetch(src + '?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) continue;
        const j = await r.json();
        if (j.min && cmpVer(GAME_VERSION, j.min) < 0) this.forced = true;
        if (j.version && cmpVer(j.version, GAME_VERSION) > 0) { this.latest = j.version; const pg = j.page || 'https://github.com/TheNextCoder007/brasa/releases/latest'; this.url = (this.android ? j.apk : /Linux/i.test(navigator.userAgent) ? j.appimage : (j.exe || j.url)) || pg; Sound.sfx('lvl'); }
        return;
      } catch (e) { }
    }
  },
  open() { if (this.url) openURL(this.url); },
};
// começa em tela cheia (no navegador precisa de um toque/tecla; no PC a janela já abre cheia)
function startFullscreen() { if (Updater.desktop || Updater.android) return; try { if (!document.fullscreenElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => { }); } catch (e) { } }
function quitGame() { try { if (Updater.android && Capacitor.Plugins && Capacitor.Plugins.App) return Capacitor.Plugins.App.exitApp(); } catch (e) { } window.close(); }
const Title = {
  mouse: true, sel: 0, t: 0, hasSave: false, loading: false, msg: '', confirm: null,
  items() { if (Updater.forced && Updater.latest) return ['BAIXAR v' + Updater.latest, 'SAIR']; const L = ['CONTINUAR', 'NOVO JOGO', 'NUVEM', 'EXTRAS', 'OPÇÕES']; if (Updater.latest) L.push('BAIXAR v' + Updater.latest); if (Updater.desktop || Updater.android) L.push('SAIR'); return L; },
  step() { return this.items().length > 6 ? 22 : 26; },
  enter() { this.t = 0; this.loading = false; this.msg = ''; this.confirm = null; this.sel = 0; Sound.play('title'); this.refresh(); Updater.check(); },
  async refresh() {
    const loc = Save.readLocal() || Save.readLocal('brasa_save_guest');
    this.hasSave = !!loc; this.ending = loc && loc.ending;
    if (Cloud.user) { try { const c = await Cloud.pull(); if (c) { this.hasSave = true; this.ending = this.ending || c.ending; } } catch (e) { } }
    if (!this.hasSave && this.sel === 0) this.sel = 1;
  },
  update(dt) {
    this.t += dt; Embers.update(dt);
    if (this.loading) return;
    if (this.confirm) {
      if (Input.p('left') || Input.p('right')) { this.confirm.i ^= 1; Sound.sfx('move'); }
      const mc = Mouse.menu(2, i => [250 + i * 140 - 60, 256, 120, 44], i => { this.confirm.i = i; });
      if (Mouse.back) { this.confirm = null; Sound.sfx('back'); return; }
      if (Input.p('z') || mc >= 0) { const yes = this.confirm.i === 1; this.confirm = null; if (yes) { Sound.sfx('ok'); Game.set(new NameEntry()); } else Sound.sfx('back'); }
      if (Input.p('x')) { this.confirm = null; Sound.sfx('back'); }
      return;
    }
    const n = this.items().length; if (this.sel >= n) this.sel = 0;
    if (Input.p('up')) { this.sel = (this.sel + n - 1) % n; Sound.sfx('move'); }
    if (Input.p('down')) { this.sel = (this.sel + 1) % n; Sound.sfx('move'); }
    if (Mouse.menu(n, i => [170, 232 + i * this.step(), 300, this.step()], i => { if (i !== this.sel) { this.sel = i; Sound.sfx('move'); } }) >= 0) return this.pick();
    if (Input.p('z')) this.pick();
  },
  async pick() {
    const i = this.sel;
    if (Updater.forced && Updater.latest) { if (this.items()[i] === 'SAIR') { Sound.sfx('back'); await FX.fadeTo(1, 0.3); quitGame(); } else { Sound.sfx('ok'); Updater.open(); this.msg = 'Baixando... depois feche o jogo e abra a versão nova.'; } return; }
    if (i === 0) {
      if (!this.hasSave) { Sound.sfx('back'); return; }
      Sound.sfx('ok'); this.loading = true; this.msg = Cloud.user ? 'Buscando seu save na nuvem...' : 'Carregando...';
      const d = await Save.best(); this.loading = false;
      if (!d) { this.msg = 'Nenhum save encontrado.'; return; }
      Save.d = Save.norm(d); Ach.merge(d.ach);
      await FX.fadeTo(1, 0.5); World.reset(); World.load(d.area || 'sotao', 'save'); Game.set(World); World.begin(); FX.fadeTo(0, 0.5);
    } else if (i === 1) { Sound.sfx('ok'); if (this.hasSave) this.confirm = { i: 0 }; else Game.set(new NameEntry()); }
    else if (i === 2) { Sound.sfx('ok'); Account.open(); }
    else if (i === 3) { Sound.sfx('ok'); Game.set(new Extras()); }
    else if (i === 4) { Sound.sfx('ok'); Game.set(new Options()); }
    else if (this.items()[i] === 'SAIR') { Sound.sfx('back'); await FX.fadeTo(1, 0.3); quitGame(); }
    else if (this.items()[i].startsWith('BAIXAR')) { Sound.sfx('ok'); Updater.open(); this.msg = 'Baixando no navegador... depois feche o jogo e abra o exe novo.'; }
    else { Sound.sfx('ok'); const pr = window.__installPrompt; window.__installPrompt = null; if (pr) { pr.prompt(); } this.sel = 0; }
  },
  draw() {
    const t = this.t;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#000'); g.addColorStop(1, '#1a0904'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    Embers.draw();
    glow(320, 96, 110, '255,120,30', 0.22 + Math.sin(t * 3) * 0.04);
    drawEmber(320, 70, 4, t);
    const fl = Math.sin(t * 9) > 0.85 ? '#ffe0a0' : '#ffb347';
    text('BRASA', 324, 122, { size: 56, ps: true, c: '#6a1a04', align: 'center' });
    text('BRASA', 320, 118, { size: 56, ps: true, c: fl, align: 'center' });
    text('uma história sobre o que a gente esquece', 320, 186, { size: 26, c: '#b8a090', align: 'center' });
    if (this.ending) text(this.ending === 'calor' ? '★ final: calor' : this.ending === 'cinzas' ? '✦ final: cinzas' : '✧ final: brasa', 320, 210, { size: 22, c: this.ending === 'calor' ? '#ffd24a' : '#777', align: 'center' });
    this.items().forEach((s, i) => {
      const y = 236 + i * this.step(), dim = i === 0 && !this.hasSave && !Updater.forced, on = i === this.sel;
      text(s, 320, y, { size: 14, ps: true, c: dim ? '#555' : on ? '#ffb347' : '#fff', align: 'center' });
      if (on) { setFont(14, true); const w = ctx.measureText(s).width; drawEmber(320 - w / 2 - 22, y + 7, 2, t); }
    });
    const cloud = !Cloud.ready ? 'save local (nuvem não configurada)' : Cloud.user ? '☁ ' + (Cloud.user.email || 'conectado') : '☁ nuvem: não conectado — vá em NUVEM';
    text(cloud, 320, 432, { size: 22, c: '#777', align: 'center' });
    text('um jogo de THE NEXT ONE', 10, 456, { size: 20, c: '#6a5040' });
    const ag = ACH_LIST.filter(a => Ach.has(a.id)).length; if (ag) text(`★ ${ag}/${ACH_LIST.length}`, 630, 8, { size: 22, c: '#8a7030', align: 'right' });
    text('v' + GAME_VERSION, 630, 456, { size: 20, c: '#333', align: 'right' });
    if (Updater.latest) { const p = 0.6 + Math.sin(t * 4) * 0.4; ctx.globalAlpha = p; text(`★ NOVA VERSÃO v${Updater.latest} DISPONÍVEL!`, 10, 8, { size: 22, c: '#7affb0' }); ctx.globalAlpha = 1; text('escolha BAIXAR no menu', 10, 28, { size: 20, c: '#4a9a70' }); }
    if (Updater.forced && Updater.latest) { uiBox(70, 300, 500, 96, { border: '#ff6a4a' }); text('Esta versão do BRASA não funciona mais.', 320, 314, { size: 26, c: '#ff9a7a', align: 'center' }); text(`Baixe a v${Updater.latest} pra continuar jogando.`, 320, 342, { size: 24, align: 'center' }); text('Seu save não se perde: ele está no PC e na nuvem.', 320, 368, { size: 20, c: '#aaa', align: 'center' }); }
    if (this.msg) text(this.msg, 320, 410, { size: 22, c: '#ffb347', align: 'center' });
    if (this.confirm) {
      uiBox(110, 180, 420, 130); text('Começar do zero?', 320, 198, { size: 30, align: 'center' });
      text('O save antigo só é substituído quando você salvar.', 320, 228, { size: 22, c: '#aaa', align: 'center' });
      ['Não', 'Sim'].forEach((s, i) => { const x = 250 + i * 140; text(s, x, 264, { size: 30, c: this.confirm.i === i ? '#ffb347' : '#fff', align: 'center' }); if (this.confirm.i === i) drawEmber(x - 36, 280, 2, t); });
    }
  }
};

// ---------- nome
class NameEntry {
  mouse = true;
  constructor() { this.name = ''; this.stage = 0; this.i = 0; this.t = 0; this.msg = ''; }
  enter() { Sound.play('attic'); NameBox.show(this); }
  exit() { NameBox.hide(); }
  update(dt) {
    this.t += dt; Embers.update(dt, 15);
    if (this.stage === 0) {
      if (TOUCH && Input.p('z')) Input._t.push('Enter');
      for (const k of Input.typed) {
        if (k === 'Backspace') { this.name = this.name.slice(0, -1); Sound.sfx('back'); }
        else if (k === 'Enter') {
          const nm = this.name.trim();
          if (!nm) { Sound.sfx('back'); continue; }
          const up = nm.toUpperCase();
          if (up === 'TITA') { this.msg = 'Tita: "Ei! Esse nome é MEU!"'; Sound.sfx('back'); continue; }
          this.msg = (up === 'VO' || up === 'VÓ' || up === 'VOVO' || up === 'VOVÓ') ? '...Ela ia gostar.' : up === 'PENDULO' || up === 'PÊNDULO' ? 'Tique.' : /NEXT/.test(up) ? '...Espera. VOCÊ é o criador?!' : '';
          this.stage = 1; this.i = 0; Sound.sfx('ok'); NameBox.hide(); return;
        }
        else if (k === 'Escape') { Sound.sfx('back'); return Game.set(Title); }
        else if (k.length === 1 && this.name.length < 10 && /[\p{L}\p{N} \-'.]/u.test(k)) { this.name += k; Sound.sfx('type'); }
      }
      if (Mouse.back || (TOUCH && Input.p('x'))) { Sound.sfx('back'); Game.set(Title); }
    } else {
      if (Input.p('left') || Input.p('right')) { this.i ^= 1; Sound.sfx('move'); }
      const mc = Mouse.menu(2, i => [250 + i * 140 - 60, 312, 120, 48], i => { this.i = i; });
      if (Input.p('x') || Mouse.back) { this.stage = 0; Sound.sfx('back'); this.msg = ''; NameBox.show(this); }
      else if (Input.p('z') || mc >= 0) {
        if (this.i === 0) { this.stage = 0; this.msg = ''; Sound.sfx('back'); NameBox.show(this); return; }
        Sound.sfx('save'); Save.d = Save.fresh(this.name.trim());
        Game.set(new Slides(PROLOGUE, null, async () => { World.reset(); World.load('sotao'); Game.set(World); FX.fade = 1; World.begin(); await FX.fadeTo(0, 1.2); }, { flashEnd: true }));
      }
    }
  }
  draw() {
    Embers.draw();
    text(this.stage === 0 ? 'Como você se chama?' : 'É esse o seu nome?', 320, 90, { size: 36, align: 'center' });
    const nm = this.name + (this.stage === 0 && Math.floor(this.t * 2) % 2 ? '_' : ' ');
    const shake = this.stage === 1 ? 1 : 0;
    text(nm, 320 + (shake ? U.rand(-1, 1) : 0), 180 + (shake ? U.rand(-1, 1) : 0), { size: 24, ps: true, c: '#ffb347', align: 'center' });
    if (this.msg) text(this.msg, 320, 240, { size: 28, c: '#cdb8ea', align: 'center' });
    if (this.stage === 0) { text(TOUCH ? 'toque na caixa para digitar  •  OK confirma' : 'digite no teclado  •  ENTER confirma  •  ESC volta', 320, 400, { size: 24, c: '#777', align: 'center' }); }
    else ['Não', 'Sim'].forEach((s, i) => { const x = 250 + i * 140; text(s, x, 320, { size: 34, c: this.i === i ? '#ffb347' : '#fff', align: 'center' }); if (this.i === i) drawEmber(x - 40, 338, 2, this.t); });
  }
}

// ---------- opções
class Options {
  mouse = true;
  constructor() { this.i = 0; this.t = 0; }
  update(dt) {
    this.t += dt; Embers.update(dt, 15);
    if (Input.p('up')) { this.i = (this.i + 2) % 3; Sound.sfx('move'); }
    if (Input.p('down')) { this.i = (this.i + 1) % 3; Sound.sfx('move'); }
    const ch = (Input.p('right') ? 1 : 0) - (Input.p('left') ? 1 : 0);
    if (ch && this.i < 2) { const k = this.i === 0 ? 'music' : 'sfx'; Sound.vol[k] = U.clamp(Math.round((Sound.vol[k] + ch * 0.1) * 10) / 10, 0, 1); Sound.applyVol(); Sound.sfx('move'); saveOpts(); }
    const mc = Mouse.menu(3, i => [110, 138 + i * 56, 440, 40], i => { if (i !== this.i) { this.i = i; Sound.sfx('move'); } });
    if (mc >= 0 && mc < 2 && Mouse.x >= 350) { const k = mc === 0 ? 'music' : 'sfx'; Sound.vol[k] = U.clamp(Math.round((Mouse.x - 360) / 16 + 0.5) / 10, 0, 1); Sound.applyVol(); Sound.sfx('move'); saveOpts(); }
    if ((Input.p('z') || mc >= 2) && this.i === 2) { Sound.sfx('back'); Game.set(Title); }
    if (Input.p('x') || Input.p('c') || Mouse.back) { Sound.sfx('back'); Game.set(Title); }
  }
  draw() {
    Embers.draw(); text('OPÇÕES', 320, 70, { size: 20, ps: true, c: '#ffb347', align: 'center' });
    const rows = [['MÚSICA', Sound.vol.music], ['EFEITOS', Sound.vol.sfx], ['VOLTAR', null]];
    rows.forEach(([s, v], i) => {
      const y = 150 + i * 56; text(s, 150, y, { size: 12, ps: true, c: this.i === i ? '#ffb347' : '#fff' }); if (this.i === i) drawEmber(126, y + 6, 2, this.t);
      if (v != null) { for (let k = 0; k < 10; k++) { ctx.fillStyle = k < Math.round(v * 10) ? '#ff8a2a' : '#333'; ctx.fillRect(360 + k * 16, y - 2, 12, 16); } }
    });
    if (TOUCH) text('Lado esquerdo: analógico • OK confirma • VOLTAR volta • ❚❚ pausa', 320, 400, { size: 22, c: '#777', align: 'center' });
    else { text('SETAS/WASD mover   •   ENTER/ESPAÇO confirmar   •   ESC voltar/menu', 320, 392, { size: 22, c: '#777', align: 'center' }); text('segure SHIFT: correr e encolher a brasa   •   F4/F11 tela cheia', 320, 416, { size: 22, c: '#777', align: 'center' }); }
  }
}
// ---------- extras: conquistas, créditos, avaliar
class Extras {
  mouse = true;
  constructor(sel = 0) { this.i = sel; this.t = 0; }
  items() { return ['CONQUISTAS', 'CRÉDITOS', 'AVALIAR O JOGO', 'VOLTAR']; }
  update(dt) {
    this.t += dt; Embers.update(dt, 15); const n = 4;
    if (Input.p('up')) { this.i = (this.i + n - 1) % n; Sound.sfx('move'); }
    if (Input.p('down')) { this.i = (this.i + 1) % n; Sound.sfx('move'); }
    const mc = Mouse.menu(n, i => [150, 166 + i * 50, 340, 40], i => { if (i !== this.i) { this.i = i; Sound.sfx('move'); } });
    if (Input.p('x') || Input.p('c') || Mouse.back) { Sound.sfx('back'); return Game.set(Title); }
    if (Input.p('z') || mc >= 0) {
      Sound.sfx('ok');
      if (this.i === 0) Game.set(new AchScreen());
      else if (this.i === 1) Game.set(new Credits(null));
      else if (this.i === 2) { openURL('https://github.com/TheNextCoder007/brasa/issues/new?template=avaliacao.yml'); this.msg = 'Abrindo a página de avaliação no navegador...'; }
      else Game.set(Title);
    }
  }
  draw() {
    Embers.draw(); text('EXTRAS', 320, 80, { size: 20, ps: true, c: '#ffb347', align: 'center' });
    const got = ACH_LIST.filter(a => Ach.has(a.id)).length;
    this.items().forEach((s, i) => { const y = 176 + i * 50, on = this.i === i; text(s, 320, y, { size: 14, ps: true, c: on ? '#ffb347' : '#fff', align: 'center' }); if (on) { setFont(14, true); drawEmber(320 - ctx.measureText(s).width / 2 - 22, y + 7, 2, this.t); } });
    text(`★ ${got}/${ACH_LIST.length}`, 470, 178, { size: 22, c: '#8a7030' });
    text(this.msg || 'Gostou? Deixa sua nota e um comentário lá no GitHub :)', 320, 400, { size: 22, c: this.msg ? '#ffb347' : '#777', align: 'center' });
  }
}

// ---------- caixa de digitar o nome no celular (abre o teclado do aparelho)
const NameBox = {
  el: null, inp: null, scene: null,
  init() {
    if (this.el) return; this.el = document.getElementById('nameBox'); this.inp = document.getElementById('nameIn'); if (!this.el) return;
    this.inp.addEventListener('input', () => { if (!this.scene) return; let v = this.inp.value.replace(/[^\p{L}\p{N} \-'.]/gu, '').slice(0, 10); if (v !== this.inp.value) this.inp.value = v; this.scene.name = v; Sound.sfx('type'); });
    const ok = e => { e.preventDefault(); Input._t.push('Enter'); };
    this.inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(e); });
    document.getElementById('nameOk').addEventListener('click', ok);
  },
  show(scene) { if (!TOUCH) return; this.init(); if (!this.el) return; this.scene = scene; this.inp.value = scene.name; this.el.classList.remove('hidden'); try { this.inp.focus(); } catch (e) { } },
  hide() { if (!this.el) return; this.el.classList.add('hidden'); this.inp.blur(); this.scene = null; }
};

function saveOpts() { try { localStorage.setItem('brasa_opts', JSON.stringify(Sound.vol)); } catch (e) { } }
function loadOpts() { try { const o = JSON.parse(localStorage.getItem('brasa_opts')); if (o) { Sound.vol.music = o.music ?? 0.7; Sound.vol.sfx = o.sfx ?? 0.8; } } catch (e) { } }

// ---------- slides (prólogo e finais)
const ART = {
  house(t) { P.at(120, 40, 4); P.r(0, 0, 100, 55, '#0a0e22'); for (let i = 0; i < 14; i++) P.px((i * 37) % 100, (i * 13) % 30, Math.sin(t * 2 + i) > 0 ? '#fff' : '#667'); P.c(82, 10, 5, '#e8e4c8'); P.c(84, 9, 5, '#0a0e22'); P.r(0, 48, 100, 7, '#0a1208'); P.r(30, 26, 40, 24, '#1a1418'); for (let i = 0; i < 12; i++) P.r(28 + i, 26 - i, 44 - i * 2, 1, '#241a1e'); P.r(58, 8, 5, 10, '#1a1418'); P.r(36, 32, 8, 7, '#ffb347'); P.r(39, 32, 1, 7, '#1a1418'); P.r(36, 35, 8, 1, '#1a1418'); P.r(52, 34, 8, 16, '#0e0a0c'); },
  boxes() { P.at(120, 40, 4); P.r(0, 0, 100, 55, '#2a1e16'); P.r(0, 40, 100, 15, '#3a2a20'); const bx = (x, y, w, h, l) => { P.r(x, y, w, h, '#7a5a36'); P.r(x, y, w, 2, '#9a7646'); P.r(x + w / 2 - 1, y, 2, h, '#c9b48a'); }; bx(10, 24, 22, 18); bx(36, 30, 18, 12); bx(14, 10, 16, 14); bx(64, 20, 26, 22); bx(70, 8, 14, 12); text('LIXO', 120 + 21 * 4, 40 + 32 * 4, { size: 12, ps: true, c: '#3a2010', align: 'center' }); text('?', 120 + 77 * 4, 40 + 30 * 4, { size: 16, ps: true, c: '#3a2010', align: 'center' }); },
  attic(t) { P.at(120, 40, 4); P.r(0, 0, 100, 55, '#1e1610'); for (let i = 0; i < 25; i++) P.r(50 - i * 2, i * 2, 4 + i * 4, 2, '#2a1e16'); ctx.globalAlpha = 0.25; P.r(60, 10, 12, 12, '#ffe0a0'); for (let i = 0; i < 30; i++) P.r(60 - i, 22 + i, 12 + i / 2, 1, '#ffe0a0'); ctx.globalAlpha = 1; P.r(60, 10, 12, 12, '#ffe9b0'); P.r(65, 10, 2, 12, '#2a1e16'); P.r(60, 15, 12, 2, '#2a1e16'); for (let i = 0; i < 10; i++) P.px(40 + ((i * 17 + Math.floor(t * 3)) % 40), 25 + ((i * 7 + Math.floor(t * 2)) % 25), '#ffe0a0'); },
  clock(t) { P.at(120, 40, 4); P.r(0, 0, 100, 55, '#120c08'); P.r(38, 2, 24, 53, '#3a2414'); P.r(40, 4, 20, 51, '#4e3020'); P.c(50, 14, 8, '#c8bc98'); P.ring(50, 14, 8, '#8a7040'); P.l(50, 14, 49, 8, '#1a1a1a'); P.l(50, 14, 48, 8, '#1a1a1a'); P.l(50, 14, 50, 7, '#1a1a1a'); P.r(45, 26, 10, 26, '#1a120a'); P.l(50, 27, 50, 44, '#7a6a3a'); P.c(50, 45, 3, '#9a8a4a'); },
  clock2(t) { ART.clock(t); P.at(120, 40, 4); P.r(45, 26, 10, 26, '#1a120a'); const a = Math.sin(t * 2.5) * 0.4; P.l(50, 27, 50 + Math.sin(a) * 16, 27 + Math.cos(a) * 17, '#d8b04a'); P.c(Math.round(50 + Math.sin(a) * 16), Math.round(27 + Math.cos(a) * 17), 3, '#d8b04a'); },
  key(t) { P.at(120, 40, 4); P.r(0, 0, 100, 55, '#120c08'); glow(320, 150, 90, '255,210,110', 0.25); P.ring(38, 27, 8, '#d8b04a'); P.ring(38, 27, 7, '#d8b04a'); P.r(46, 26, 24, 3, '#d8b04a'); P.r(62, 29, 3, 6, '#d8b04a'); P.r(67, 29, 3, 4, '#d8b04a'); P.px(37, 26, '#ff6a8a'); P.px(39, 26, '#ff6a8a'); P.r(37, 27, 3, 1, '#ff6a8a'); P.px(38, 28, '#ff6a8a'); },
  black() { },
  ember(t) { glow(320, 150, 120, '255,140,40', 0.35); drawEmber(320, 150, 6, t); },
  ash(t) { for (let i = 0; i < 40; i++) { ctx.fillStyle = '#555'; ctx.fillRect(140 + ((i * 53) % 360), 60 + ((i * 29 + t * 20) % 200), 3, 3); } drawEmber(320, 150, 5, 0, true); },
  window(t) { P.at(120, 40, 4); P.r(0, 0, 100, 55, '#2a1e16'); P.r(30, 6, 40, 34, '#ffe9b0'); P.r(32, 8, 36, 30, '#8ac8f0'); P.c(58, 18, 5, '#fff3c0'); P.r(49, 6, 2, 34, '#2a1e16'); P.r(30, 22, 40, 2, '#2a1e16'); P.r(26, 40, 48, 3, '#4a3020'); SPR.tita(120 + 48 * 4 + Math.sin(t) * 30, 40 + 20 * 4 + Math.cos(t * 1.3) * 10, 3, t); },
  friends2(t) { ctx.fillStyle = '#1a1424'; ctx.fillRect(120, 40, 400, 220); ctx.save(); ctx.beginPath(); ctx.rect(120, 40, 400, 220); ctx.clip(); SPR.mola(220, 170, 1.6, t, { calm: true }); SPR.traca(330, 150, 1.6, t, { calm: true }); SPR.pipa(440, 110, 3, t); ctx.restore(); },
  friends(t) { P.at(120, 40, 4); P.r(0, 0, 100, 55, '#1a1424'); ctx.save(); ctx.beginPath(); ctx.rect(120, 40, 400, 220); ctx.clip(); SPR.agulha(210, 160, 2, t, { calm: true }); SPR.dj(320, 160, 2, t, { calm: true }); SPR.sombrinha(430, 160, 2, t, { calm: true }); ctx.restore(); }
};
class Slides {
  mouse = true;
  constructor(slides, music, done, opt = {}) { this.s = slides; this.i = 0; this.music = music; this.done = done; this.opt = opt; this.t = 0; this.st = 0; this.ty = new Typer(slides[0].t, SPK.narr.voice, 30); this.leaving = false; }
  enter() { if (this.music) Sound.play(this.music); else Sound.stopMusic(0.5); }
  update(dt) {
    this.t += dt; this.st += dt; if (this.leaving) return;
    if (this.st > 0.4) this.ty.update(dt);
    if (Input.p('c') || Mouse.back) return this.finish();
    if (Input.p('z') || Input.p('x') || Mouse.tap()) {
      if (!this.ty.done) this.ty.skip();
      else if (this.i < this.s.length - 1) { this.i++; this.st = 0; this.ty = new Typer(this.s[this.i].t, SPK.narr.voice, 30); if (this.s[this.i].t === 'Tique.' || this.s[this.i].t === '...Taque.') Sound.sfx('tick'); }
      else this.finish();
    }
  }
  async finish() {
    if (this.leaving) return; this.leaving = true;
    if (this.opt.flashEnd) { Sound.sfx('bell'); FX.doFlash('255,255,255', 1); await wait(0.8); }
    else await FX.fadeTo(1, 0.8);
    FX.fade = 0; this.done();
  }
  draw() {
    const sl = this.s[this.i], a = Math.min(1, this.st * 2.5);
    ctx.globalAlpha = a;
    if (sl.art === 'ember' || sl.art === 'ash') ART[sl.art](this.t);
    else if (sl.art !== 'black') { ctx.save(); ctx.beginPath(); ctx.rect(120, 40, 400, 220); ctx.clip(); (ART[sl.art] || ART.black)(this.t); ctx.restore(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.strokeRect(118, 38, 404, 224); }
    ctx.globalAlpha = 1;
    drawTyped(this.ty.text, this.ty.n, 320, 300, 460, { size: 32, lh: 34, align: 'center' });
    if (this.opt.title && this.i === this.s.length - 1 && this.ty.done) text(this.opt.title, 320, 420, { size: 14, ps: true, c: '#ffb347', align: 'center' });
    text(TOUCH ? 'MENU: pular' : 'C ou botão direito: pular', 630, 456, { size: 20, c: '#333', align: 'right' });
  }
}

// ---------- game over
class GameOver {
  mouse = true;
  constructor() { this.t = 0; this.stage = 0; this.i = 0; this.ty = null; this.lines = [`Ei... ${NOME()}.`, 'Não apaga agora.', 'Ainda tem calor aí. Eu sei que tem.']; this.k = 0; }
  enter() { Sound.play('gameover'); }
  update(dt) {
    this.t += dt; Embers.update(dt, 12);
    if (this.stage === 0) { if (this.t > 1.8) { this.stage = 1; this.ty = new Typer(this.lines[0], SPK.tita.voice, 24); } return; }
    if (this.stage === 1) {
      this.ty.update(dt);
      if (Input.p('z') || Input.p('x') || Mouse.tap()) { if (!this.ty.done) this.ty.skip(); else if (++this.k < this.lines.length) this.ty = new Typer(this.lines[this.k], SPK.tita.voice, 24); else this.stage = 2; }
      return;
    }
    const O = this.opts(), n = O.length, bx = i => 320 + (i - (n - 1) / 2) * 190;
    if (Input.p('left')) { this.i = (this.i + n - 1) % n; Sound.sfx('move'); }
    if (Input.p('right')) { this.i = (this.i + 1) % n; Sound.sfx('move'); }
    const mc = Mouse.menu(n, i => [bx(i) - 90, 380, 180, 36], i => { this.i = i; });
    if (Input.p('z') || mc >= 0) {
      Sound.sfx('ok'); const k = O[this.i];
      if (k === 'TÍTULO') return Game.set(Title);
      Ach.give('apagou');
      if (k === 'TENTAR DE NOVO') {
        const L = World.lastBattle; Save.d = JSON.parse(L.snap); Save.d.hp = stats(Save.d).maxhp; Save.d.flags.retries = (Save.d.flags.retries || 0) + 1;
        if (Save.d.flags.retries >= 10) Ach.give('teimoso');
        FX.fade = 1; Game.set(new Battle(L.key, L.opt)); FX.fadeTo(0, 0.5); return;
      }
      const name = Save.d.name, d = Save.readLocal();
      FX.fade = 1;
      if (d && d.name) { Save.d = Save.norm(d); Ach.persist(); World.reset(); World.load(d.area || 'sotao', 'save'); }
      else { Save.d = Save.fresh(name); World.reset(); World.load('sotao'); }
      Game.set(World); World.begin(); FX.fadeTo(0, 0.6);
    }
  }
  opts() { const L = World.lastBattle; return (L && L.opt && ENEMIES[L.key] && ENEMIES[L.key].boss) ? ['TENTAR DE NOVO', 'LAREIRA', 'TÍTULO'] : ['CONTINUAR', 'TÍTULO']; }
  draw() {
    Embers.draw();
    const a = Math.min(1, this.t / 1.5); ctx.globalAlpha = a;
    text('APAGOU...', 320, 110, { size: 36, ps: true, c: '#7a7a82', align: 'center' });
    ctx.globalAlpha = 1;
    if (this.stage >= 1 && this.ty) { SPR.tita(320, 210 + Math.sin(this.t * 3) * 4, 3, this.t); drawTyped(this.ty.text, this.ty.n, 320, 262, 420, { size: 32, c: '#cdb8ea', align: 'center' }); }
    const O = this.opts(), n = O.length;
    if (this.stage === 2) O.forEach((s, i) => { const x = 320 + (i - (n - 1) / 2) * 190; text(s, x, 390, { size: 14, ps: true, c: this.i === i ? '#ffb347' : '#fff', align: 'center' }); if (this.i === i) { setFont(14, true); drawEmber(x - ctx.measureText(s).width / 2 - 22, 397, 2, this.t); } });
  }
}

// ---------- créditos
class Credits {
  mouse = true;
  constructor(endTitle) { this.end = endTitle; this.y = H; this.t = 0; }
  enter() { Sound.play(this.end && this.end.includes('CINZAS') ? 'gameover' : 'ending'); }
  lines() {
    const L = ['BRASA', '', 'uma história sobre o que a gente esquece', '', '', '— CRIADO POR —', '', 'THE NEXT ONE', '', '', '— TOTALMENTE INSPIRADO EM —', '', 'UNDERTALE', 'de Toby Fox', '', 'Tudo aqui nasceu do amor por UNDERTALE:', 'as lutas de desviar dentro da caixa,', 'a escolha de poupar em vez de lutar,', 'os personagens estranhos e carinhosos.', 'Obrigado, Toby, por mostrar que um jogo', 'pode acabar sem ninguém se machucar.', '', 'BRASA é um jogo de fã, feito com respeito.', 'Se você ainda não jogou UNDERTALE, jogue!', '', '', '— ELENCO —', '', 'Tita, a mariposa', 'Dona Agulha', 'DJ Estática', 'Seu Mola', 'Sombrinha', 'Dona Traça', 'Pêndulo', '', 'Nina', '', 'Zé Lampião • Selo • Pipa • Prefeita Bússola', 'Cofrinho • Seu Filtro • Dona Chaleira • Ioiô', 'Duque, Terno e Quina • Bola Murcha • Cavalinho', 'Pinguim de Geladeira • Seu Neve • Óculos Perdido • Seu Forno', '', 'Seu Carretel • Dedal • Radinho de Pilha', 'Controle Remoto • Gato de Pelúcia • Ampulheta', 'Botão • Meia Sem Par • Novelo', 'Fita K7 • Antenita • Goteira • Galocha', '', '', '— FEITO COM —', '', 'pixels desenhados em código', 'música sintetizada nota por nota', 'e muito pão de queijo', '', '— AGRADECIMENTO ESPECIAL —', '', 'você, por lembrar de jogar', '', ''];
    if (Save.d && this.end) { L.push(`${Save.d.name} — LV ${Save.d.lv}`, `poupados: ${Save.d.spares}   •   apagados: ${Save.d.kills}`, `lembranças: ${Save.d.mems.length}/4   •   diário: ${(Save.d.pages || []).length}/6`, '', this.end, ''); }
    L.push('', '', 'Obrigado por lembrar.');
    return L;
  }
  update(dt) {
    this.t += dt; Embers.update(dt, 30);
    this.y -= dt * (Input.h('z') ? 140 : 38);
    const total = this.lines().length * 36;
    if (Input.p('x') || Input.p('c') || Mouse.tap() || Mouse.back || this.y < -total - 40) { Game.set(this.end ? Title : new Extras(1)); }
  }
  draw() {
    Embers.draw();
    this.lines().forEach((s, i) => {
      const y = this.y + i * 36; if (y < -40 || y > H + 10) return;
      if (s === 'UNDERTALE') { const p = 0.75 + 0.25 * Math.sin(this.t * 3); glow(320, y + 12, 150, '255,200,90', 0.22 * p); text(s, 320, y - 6, { size: 28, ps: true, c: '#ffe08a', align: 'center' }); return; }
      const head = s === 'BRASA' || s === 'THE NEXT ONE' || s.startsWith('—') || s.startsWith('FINAL');
      text(s, 320, y, { size: head ? 16 : 30, ps: head, c: head ? '#ffb347' : s === 'Obrigado por lembrar.' ? '#ffe9a0' : '#ddd', align: 'center' });
    });
  }
}
