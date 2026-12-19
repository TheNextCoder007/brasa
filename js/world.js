'use strict';
// ================= DIÁLOGO =================
const Dlg = {
  active: false, q: [], cur: null, ty: null, res: null, csel: 0, answer: undefined, top: false,
  reset() { this.active = false; this.q = []; this.cur = null; this.res = null; },
  say(who, lines) { lines = Array.isArray(lines) ? lines : [lines]; return new Promise(res => { this.q = lines.map(t => ({ who, t })); this.res = res; this.active = true; this.next(); }); },
  ask(who, t, opts) { return new Promise(res => { this.q = [{ who, t, opts }]; this.res = res; this.active = true; this.next(); }); },
  next() {
    const it = this.q.shift();
    if (!it) { this.active = false; this.cur = null; const r = this.res; this.res = null; r && r(this.answer); return; }
    this.cur = it; this.answer = undefined; const sp = SPK[it.who] || SPK.narr;
    this.ty = new Typer(it.t, sp.voice); this.csel = 0;
  },
  update(dt) {
    if (!this.active) return;
    this.ty.update(dt);
    if (!this.ty.done) { if (Input.p('x') || Input.p('z')) this.ty.skip(); return; }
    const o = this.cur.opts;
    if (o) {
      if (Input.p('left') || Input.p('up')) { this.csel = (this.csel + o.length - 1) % o.length; Sound.sfx('move'); }
      if (Input.p('right') || Input.p('down')) { this.csel = (this.csel + 1) % o.length; Sound.sfx('move'); }
      if (Input.p('z')) { Sound.sfx('ok'); this.answer = this.csel; this.next(); }
      return;
    }
    if (Input.p('z')) this.next();
  },
  draw() {
    if (!this.active || !this.cur) return;
    const sp = SPK[this.cur.who] || SPK.narr, hasP = !!sp.portrait, x = 20, w = 600, h = 140, y = this.top ? 16 : H - h - 16;
    uiBox(x, y, w, h);
    if (sp.name) { const nw = Math.max(90, sp.name.length * 11 + 26); uiBox(x + 16, y - 22, nw, 30, { inner: false }); text(sp.name, x + 16 + nw / 2, y - 12, { size: 10, ps: true, c: '#ffb347', align: 'center' }); }
    let tx = x + 28;
    if (hasP) { ctx.fillStyle = '#111'; ctx.fillRect(x + 18, y + 18, 104, 104); ctx.save(); ctx.beginPath(); ctx.rect(x + 18, y + 18, 104, 104); ctx.clip(); SPR[sp.portrait](x + 70, y + 72, sp.ps || 2, Clock.t, { calm: true }); ctx.restore(); tx = x + 140; }
    const tw = x + w - tx - 24;
    drawTyped(this.ty.text, this.ty.n, tx, y + 18, tw, { size: 30, lh: 30 });
    const o = this.cur.opts;
    if (o && this.ty.done) {
      const lines = wrap(this.ty.text, tw, 30).length, oy = y + 22 + lines * 30 + 4;
      const per = Math.min(150, tw / o.length);
      o.forEach((s, i) => { const ox = tx + 24 + i * per; text(s, ox, Math.min(oy, y + h - 36), { size: 30, c: i === this.csel ? '#ffb347' : '#fff' }); if (i === this.csel) drawEmber(ox - 14, Math.min(oy, y + h - 36) + 16, 2, Clock.t); });
    } else if (this.ty.done && Math.floor(Clock.t * 3) % 2) { P.at(x + w - 34, y + h - 26, 2); P.r(0, 0, 5, 1, '#fff'); P.r(1, 1, 3, 1, '#fff'); P.r(2, 2, 1, 1, '#fff'); }
  }
};

// ================= MUNDO =================
const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const SOLID_ENT = new Set(['npc', 'sign', 'save', 'boss']);
const SAVE_LINES = {
  sotao: '(A lareirinha acende sozinha. O calor volta pro seu peito.)',
  costuraria: '(Cheiro de linha e chá de camomila. Você se sente costurado de volta.)',
  estacao: '(O fogo estala no ritmo de uma música antiga.)',
  beco: '(Mesmo na chuva, o fogo não apaga. Nem você.)',
  torre: '(Tique. Taque. O fogo não liga pro tempo.)'
};
const World = {
  key: null, A: null, map: null, mw: 0, mh: 0, ents: [], p: { x: 0, y: 0, dir: 'down', walk: 0, moving: false }, cam: { x: 0, y: 0 },
  busy: 0, ui: null, t: 0, banner: 0, rain: [], tita: { x: 0, y: 0 }, hist: [], excl: 0, enc: -1, titaShow: false, titaLock: false, firstEnter: false,
  get f() { return Save.d.flags; },
  enter() { },
  reset() { this.busy = 0; this.ui = null; this.enc = -1; this.titaLock = false; Dlg.reset(); },
  load(key, spawn) {
    this.key = key; const A = this.A = AREAS[key];
    this.map = A.map.map(r => r.split('')); this.mh = this.map.length; this.mw = this.map[0].length; this.ents = [];
    let start = { x: 2, y: 3 };
    for (let y = 0; y < this.mh; y++) for (let x = 0; x < this.mw; x++) {
      const c = this.map[y][x];
      if (c === 'P') { start = { x, y }; this.map[y][x] = '.'; }
      else if (c === 'S') { this.ents.push(this.mkEnt({ type: 'save' }, x, y)); this.map[y][x] = '.'; }
      else if (c >= 'a' && c <= 'z' && c !== 'o') { const def = A.ents && A.ents[c]; this.map[y][x] = '.'; if (def) { const e = this.mkEnt(def, x, y); if (!this.isGone(e)) this.ents.push(e); } }
    }
    let sp = start;
    if (spawn === 'save') { const s = this.ents.find(e => e.type === 'save'); if (s) sp = { x: s.tx, y: s.ty + 1 }; }
    this.p.x = sp.x * TS + 16; this.p.y = sp.y * TS + 28; this.p.dir = 'down'; this.p.moving = false;
    this.hist = []; this.tita.x = this.p.x + 30; this.tita.y = this.p.y - 44; this.titaShow = !!this.f.tita;
    this.ui = null; this.banner = 3; this.enc = -1; this.excl = 0; this.rain = [];
    this.firstEnter = !this.f['seen_' + key]; this.f['seen_' + key] = true;
    Sound.play(A.music);
    this.updCam(true);
  },
  begin() { if (this.A.enter) this.run(() => this.A.enter(this, this.firstEnter)); },
  mkEnt(def, x, y) { return Object.assign({}, def, { tx: x, ty: y, x: x * TS + 16, y: y * TS + 28, hx: x * TS + 16, hy: y * TS + 28, uid: this.key + ':' + x + ',' + y, wt: 0, vx: 0, vy: 0, cool: 0 }); },
  isGone(e) {
    const f = this.f;
    if (e.type === 'pickup') return !!f['got_' + e.uid];
    if (e.type === 'enemy') return !!f['def_' + e.uid];
    if (e.hideIf) return e.hideIf(f);
    return false;
  },
  async run(fn) { this.busy++; try { await fn(); } catch (e) { console.error(e); } finally { this.busy = Math.max(0, this.busy - 1); } },
  doorOpen() { return this.A.doorOpen ? this.A.doorOpen(this.f) : false; },
  solidAt(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= this.mw || ty >= this.mh) return true;
    const c = this.map[ty][tx];
    if (c === '#' || c === ' ' || c === 'o' || c === '|') return true;
    if (c === 'D') return !this.doorOpen();
    for (const e of this.ents) if (SOLID_ENT.has(e.type) && e.tx === tx && e.ty === ty) return true;
    return false;
  },
  free(x, y, hw = 9, hh = 10) {
    const pts = [[x - hw, y - hh], [x + hw, y - hh], [x - hw, y - 1], [x + hw, y - 1], [x, y - hh], [x, y - 1]];
    for (const [px, py] of pts) if (this.solidAt(Math.floor(px / TS), Math.floor(py / TS))) return false;
    return true;
  },
  tileAt(x, y) { const tx = Math.floor(x / TS), ty = Math.floor(y / TS); return (this.map[ty] && this.map[ty][tx]) || '#'; },

  update(dt) {
    this.t += dt; if (this.banner > 0) this.banner -= dt; if (this.excl > 0) this.excl -= dt;
    if (this.enc >= 0) this.enc += dt;
    if (this.A.rain) this.updRain(dt);
    this.updTita(dt);
    if (Dlg.active) { Dlg.update(dt); this.updEnts(dt, true); this.updCam(); return; }
    if (this.ui) { this.updUI(); this.updCam(); return; }
    if (this.busy > 0 || this.enc >= 0) { this.p.moving = false; this.updEnts(dt, true); this.updCam(); return; }
    // movimento
    const p = this.p; let dx = (Input.h('right') ? 1 : 0) - (Input.h('left') ? 1 : 0), dy = (Input.h('down') ? 1 : 0) - (Input.h('up') ? 1 : 0);
    p.moving = !!(dx || dy);
    if (dx) p.dir = dx < 0 ? 'left' : 'right'; if (dy) p.dir = dy < 0 ? 'up' : 'down';
    if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
    const spd = Input.h('run') ? 175 : 115;
    if (p.moving) {
      const nx = p.x + dx * spd * dt; if (this.free(nx, p.y)) p.x = nx;
      const ny = p.y + dy * spd * dt; if (this.free(p.x, ny)) p.y = ny;
      p.walk += dt * (Input.h('run') ? 11 : 8);
      this.hist.push({ x: p.x, y: p.y }); if (this.hist.length > 40) this.hist.shift();
    }
    if (Input.p('z')) this.interact();
    else if (Input.p('c') || Input.p('x')) { this.ui = { k: 'menu', i: 0 }; Sound.sfx('move'); }
    this.updEnts(dt, false);
    // coletáveis
    for (const e of this.ents) if (e.type === 'pickup' && !e.taken) { const d = U.dist(p.x, p.y, e.x, e.y); if (d < 22 && !e.block) { this.collect(e); break; } if (d > 40) e.block = false; }
    // gatilhos e saídas
    const c = this.tileAt(p.x, p.y - 4);
    if (c >= '0' && c <= '9' && this.A.trig && this.A.trig[c]) this.run(() => this.A.trig[c](this));
    else if (c === 'E' && this.A.next) this.run(async () => { Sound.sfx('door'); await FX.fadeTo(1, 0.4); this.load(this.A.next); this.begin(); await FX.fadeTo(0, 0.4); });
    this.updCam();
  },
  updCam(snap) {
    const vw = W, vh = H, mw = this.mw * TS, mh = this.mh * TS;
    let tx = this.p.x - vw / 2, ty = this.p.y - 16 - vh / 2;
    tx = mw <= vw ? (mw - vw) / 2 : U.clamp(tx, 0, mw - vw); ty = mh <= vh ? (mh - vh) / 2 : U.clamp(ty, 0, mh - vh);
    if (snap) { this.cam.x = tx; this.cam.y = ty; } else { this.cam.x = U.lerp(this.cam.x, tx, 0.2); this.cam.y = U.lerp(this.cam.y, ty, 0.2); }
  },
  updTita(dt) {
    if (!this.titaShow || this.titaLock) return;
    const h = this.hist.length > 16 ? this.hist[this.hist.length - 16] : { x: this.p.x + 26, y: this.p.y };
    const tx = h.x + (this.p.dir === 'left' ? 22 : -22), ty = h.y - 44 + Math.sin(this.t * 3) * 4;
    this.tita.x = U.lerp(this.tita.x, tx, Math.min(1, dt * 4)); this.tita.y = U.lerp(this.tita.y, ty, Math.min(1, dt * 4));
  },
  updEnts(dt, frozen) {
    const p = this.p;
    for (const e of this.ents) {
      if (e.type !== 'enemy') continue;
      if (e.cool > 0) e.cool -= dt;
      if (frozen) continue;
      const d = U.dist(e.x, e.y, p.x, p.y);
      let vx = 0, vy = 0;
      if (d < 150 && e.cool <= 0) { vx = (p.x - e.x) / d * 58; vy = (p.y - e.y) / d * 58; }
      else { e.wt -= dt; if (e.wt <= 0) { e.wt = U.rand(1, 2.5); const a = Math.random() * Math.PI * 2; e.vx = Math.random() < 0.4 ? 0 : Math.cos(a) * 30; e.vy = Math.random() < 0.4 ? 0 : Math.sin(a) * 30; } vx = e.vx; vy = e.vy; if (U.dist(e.x, e.y, e.hx, e.hy) > 90) { vx = (e.hx - e.x) * 0.8; vy = (e.hy - e.y) * 0.8; } }
      const nx = e.x + vx * dt; if (this.free(nx, e.y, 8, 8)) e.x = nx;
      const ny = e.y + vy * dt; if (this.free(e.x, ny, 8, 8)) e.y = ny;
      if (d < 24 && e.cool <= 0) { this.encounter(e); break; }
    }
  },
  interact() {
    const [dx, dy] = DIRV[this.p.dir], px = this.p.x + dx * 24, py = this.p.y - 8 + dy * 24;
    const tx = Math.floor(px / TS), ty = Math.floor(py / TS);
    let e = this.ents.find(e => SOLID_ENT.has(e.type) && e.tx === tx && e.ty === ty);
    if (!e) e = this.ents.find(e => SOLID_ENT.has(e.type) && U.dist(e.x, e.y - 12, px, py) < 26);
    if (e) { this.talk(e); return; }
    if (this.map[ty] && this.map[ty][tx] === 'D' && this.A.door && !this.doorOpen()) this.run(() => this.A.door(this));
  },
  talk(e) {
    this.run(async () => {
      if (e.type === 'save') return this.savePoint(e);
      if (e.type === 'sign') return say('narr', e.text);
      if (e.talk) return e.talk(this, e);
      if (e.lines) return say(e.who || 'narr', e.lines);
    });
  },
  async savePoint(e) {
    const d = Save.d; d.hp = stats(d).maxhp; Sound.sfx('heal');
    await say('narr', [SAVE_LINES[this.key] || '(O fogo crepita.)', '(CALOR restaurado.)']);
    const c = await ask('narr', `${d.name}   LV ${d.lv}   ${U.fmtTime(d.time)}\n${this.A.name}`, ['Salvar', 'Voltar']);
    if (c !== 0) return;
    d.area = this.key; d.sx = e.tx; d.sy = e.ty;
    const res = await Save.commit(); Sound.sfx('save'); if (res === 'cloud') Ach.give('nuvem');
    await say('narr', res === 'cloud' ? '(Progresso salvo na nuvem. ☁)' : res === 'fail' ? '(Salvo neste aparelho. A nuvem não respondeu agora...)' : '(Progresso salvo neste aparelho.)');
  },
  giveItem(id, announce) {
    const d = Save.d;
    if (d.items.length >= 8) { if (announce) this.run(() => say('narr', `(Você ganharia ${ITEMS[id].name}, mas o bolso está cheio.)`)); return false; }
    d.items.push(id); Sound.sfx('item');
    if (announce) this.run(() => say('narr', `(Você recebeu: ${ITEMS[id].name}.)`));
    return true;
  },
  removeBoss() { this.ents = this.ents.filter(e => e.type !== 'boss'); },
  collect(e) {
    const d = Save.d, f = this.f;
    this.run(async () => {
      if (e.kind === 'item') {
        if (d.items.length >= 8) { e.block = true; return say('narr', `(Tem um ${ITEMS[e.id].name} aqui, mas seu bolso está cheio.)`); }
        d.items.push(e.id); Sound.sfx('item'); this.take(e);
        await say('narr', `(Você achou: ${ITEMS[e.id].name}.)`);
      } else if (e.kind === 'key') {
        f.cost_keys = (f.cost_keys || 0) + 1; Sound.sfx('item'); this.take(e); if (f.cost_keys >= 3) Ach.give('botoes');
        await say('narr', `(Você achou um Botão Dourado! (${f.cost_keys}/3))`);
      } else if (e.kind === 'mem') {
        if (!d.mems.includes(e.id)) d.mems.push(e.id); Sound.sfx('spark'); this.take(e); if (d.mems.length >= 4) Ach.give('mems');
        await say('narr', [`(Você achou uma lembrança: ${MEMS[e.id].name}.)`, '(' + MEMS[e.id].desc + ')']);
        if (f.tita) await say('tita', d.mems.length === 1 ? ['Isso aí brilha diferente.', 'É uma LEMBRANÇA. Guarda bem. Lembranças esquentam quem tá com frio.'] : 'Mais uma lembrança! Tá ficando quentinho aqui.');
      }
    });
  },
  take(e) { e.taken = true; this.f['got_' + e.uid] = 1; this.ents = this.ents.filter(x => x !== e); },
  encounter(e) {
    this.run(async () => {
      this.excl = 0.5; Sound.sfx('enc'); await wait(0.45);
      const r = await this.battle(e.enemy);
      if (r === 'flee') e.cool = 3; else { this.f['def_' + e.uid] = 1; this.ents = this.ents.filter(x => x !== e); }
    });
  },
  battle(key, opt = {}) {
    return new Promise(res => {
      this.enc = 0; Sound.stopMusic(0.1);
      wait(0.75).then(() => {
        this.enc = -1;
        Game.set(new Battle(key, Object.assign({}, opt, { onEnd: r => { Game.set(World); Sound.play(this.A.music); FX.fade = 1; FX.fadeTo(0, 0.35); res(r); } })));
      });
    });
  },
  updRain(dt) {
    while (this.rain.length < 110) this.rain.push({ x: U.rand(-40, W + 40), y: U.rand(-H, 0), v: U.rand(380, 520), l: U.ri(6, 12) });
    for (const r of this.rain) { r.y += r.v * dt; r.x -= r.v * 0.22 * dt; if (r.y > H) { r.y = U.rand(-60, -10); r.x = U.rand(-20, W + 80); } }
  },

  // ---------- menu de pausa
  updUI() {
    const u = this.ui, d = Save.d;
    const nav = (n, horiz) => { if (Input.p(horiz ? 'left' : 'up')) { u.i = (u.i + n - 1) % n; Sound.sfx('move'); } if (Input.p(horiz ? 'right' : 'down')) { u.i = (u.i + 1) % n; Sound.sfx('move'); } };
    if (u.k === 'menu') {
      nav(4);
      if (Input.p('z')) {
        Sound.sfx('ok');
        if (u.i === 0) { if (d.items.length) this.ui = { k: 'items', i: 0 }; else Sound.sfx('back'); }
        else if (u.i === 1) this.ui = { k: 'status', i: 0 };
        else if (u.i === 2) { if (d.mems.length) this.ui = { k: 'mems', i: 0 }; else Sound.sfx('back'); }
        else { this.ui = null; this.run(async () => { const c = await ask('narr', 'Voltar ao título? O que não foi salvo na lareira se perde.', ['Não', 'Sim']); if (c === 1) { await FX.fadeTo(1, 0.4); Game.set(Title); FX.fadeTo(0, 0.4); } }); }
      } else if (Input.p('x') || Input.p('c')) { this.ui = null; Sound.sfx('back'); }
    } else if (u.k === 'items') {
      if (!d.items.length) { this.ui = { k: 'menu', i: 0 }; return; }
      nav(d.items.length); u.i = Math.min(u.i, d.items.length - 1);
      if (Input.p('z')) { Sound.sfx('ok'); this.ui = { k: 'itemAct', i: 0, item: u.i }; }
      else if (Input.p('x') || Input.p('c')) { this.ui = { k: 'menu', i: 0 }; Sound.sfx('back'); }
    } else if (u.k === 'itemAct') {
      nav(3, true);
      if (Input.p('z')) {
        const id = d.items[u.item], it = ITEMS[id]; this.ui = null;
        if (u.i === 0) { d.items.splice(u.item, 1); const mx = stats(d).maxhp, b = d.hp; d.hp = Math.min(mx, d.hp + it.heal); Sound.sfx('heal'); Ach.ate(); this.run(() => say('narr', [`(Você comeu: ${it.name}.)`, '(' + it.eat + ')', d.hp >= mx ? '(CALOR no máximo!)' : `(Recuperou ${d.hp - b} de CALOR.)`])); }
        else if (u.i === 1) this.run(() => say('narr', `(${it.name} — cura ${it.heal >= 999 ? 'tudo' : it.heal}. ${it.desc})`));
        else { d.items.splice(u.item, 1); this.run(() => say('narr', `(Você deixou ${it.name} pra trás. Alguém vai achar. Um dia.)`)); }
      } else if (Input.p('x') || Input.p('c')) { this.ui = { k: 'items', i: u.item }; Sound.sfx('back'); }
    } else if (u.k === 'mems') {
      nav(d.mems.length);
      if (Input.p('z')) { const m = MEMS[d.mems[u.i]]; this.ui = null; this.run(() => say('narr', '(' + m.desc + ')')); }
      else if (Input.p('x') || Input.p('c')) { this.ui = { k: 'menu', i: 2 }; Sound.sfx('back'); }
    } else if (u.k === 'status') {
      if (Input.p('x') || Input.p('c') || Input.p('z')) { this.ui = { k: 'menu', i: 1 }; Sound.sfx('back'); }
    }
  },
  drawUI() {
    const u = this.ui, d = Save.d, st = stats(d);
    uiBox(24, 24, 180, 112);
    text(d.name, 44, 38, { size: 30 }); text('LV ' + d.lv, 44, 70, { size: 24, c: '#ccc' }); text(`CALOR ${d.hp}/${st.maxhp}`, 44, 94, { size: 24, c: '#ffb347' });
    uiBox(24, 146, 180, 160);
    ['BOLSO', 'STATUS', 'LEMBRAR', 'TÍTULO'].forEach((s, i) => {
      const dim = (i === 0 && !d.items.length) || (i === 2 && !d.mems.length);
      text(s, 64, 170 + i * 32, { size: 12, ps: true, c: dim ? '#666' : '#fff' });
      if (u.k === 'menu' && u.i === i) drawEmber(46, 176 + i * 32, 2, this.t);
    });
    if (u.k === 'items' || u.k === 'itemAct') {
      uiBox(216, 24, 400, 400);
      d.items.forEach((id, i) => { text(ITEMS[id].name, 256, 44 + i * 34, { size: 30 }); if ((u.k === 'items' ? u.i : u.item) === i) drawEmber(236, 60 + i * 34, 2, this.t); });
      ctx.fillStyle = '#444'; ctx.fillRect(236, 362, 360, 2);
      if (u.k === 'itemAct') ['USAR', 'INFO', 'LARGAR'].forEach((s, i) => { const x = 256 + i * 120; text(s, x, 382, { size: 12, ps: true, c: u.i === i ? '#ffb347' : '#fff' }); if (u.i === i) drawEmber(x - 18, 388, 2, this.t); });
    }
    if (u.k === 'mems') {
      uiBox(216, 24, 400, 230);
      d.mems.forEach((id, i) => { text(MEMS[id].name, 256, 46 + i * 34, { size: 30, c: '#ffe9a0' }); if (u.i === i) drawEmber(236, 62 + i * 34, 2, this.t); });
      text(`${d.mems.length}/4 lembranças`, 600, 218, { size: 24, c: '#999', align: 'right' });
    }
    if (u.k === 'status') {
      uiBox(216, 24, 400, 380);
      text('"' + d.name + '"', 244, 44, { size: 34 });
      const L = [['LV', d.lv], ['CALOR', `${d.hp} / ${st.maxhp}`], ['ATQ', st.atk], ['DEF', st.def], ['CINZA', d.exp], ['PRÓX.', d.lv < 7 ? LV_EXP[d.lv + 1] - d.exp : '—'], ['POUPADOS', d.spares], ['TEMPO', U.fmtTime(d.time)]];
      L.forEach(([a, b], i) => { text(a, 244, 96 + i * 34, { size: 28, c: '#ccc' }); text(String(b), 420, 96 + i * 34, { size: 28 }); });
      text(Cloud.user ? '☁ conectado' : 'save local', 596, 370, { size: 22, c: '#888', align: 'right' });
    }
  },

  // ---------- desenho
  draw() {
    const A = this.A, th = A.theme, cx = Math.round(this.cam.x), cy = Math.round(this.cam.y), t = this.t;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(-cx, -cy);
    const x0 = Math.max(0, Math.floor(cx / TS)), y0 = Math.max(0, Math.floor(cy / TS)), x1 = Math.min(this.mw - 1, Math.floor((cx + W) / TS)), y1 = Math.min(this.mh - 1, Math.floor((cy + H) / TS));
    const objs = [];
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const c = this.map[ty][tx], v = Math.floor(U.hash(tx, ty) * 4);
      let kind = 'floor';
      if (c === '#') { const below = this.map[ty + 1] && this.map[ty + 1][tx]; kind = (below && below !== '#' && below !== ' ') ? 'wallFace' : 'wallTop'; }
      else if (c === ' ') kind = 'void'; else if (c === ',') kind = 'alt'; else if (c === '~') kind = 'deco';
      ctx.drawImage(tileCanvas(th, kind, v), tx * TS, ty * TS);
      if (c === 'o' || c === '|') objs.push({ y: ty * TS + 28, f: () => DECOR[th][c](tx * TS + 16, ty * TS + 30) });
      if (c === 'D' && !this.doorOpen()) drawDoor(th, tx * TS, ty * TS, this.f.cost_keys || 0);
      if (c === 'E') { ctx.fillStyle = `rgba(255,180,90,${0.08 + Math.sin(t * 3) * 0.04})`; ctx.fillRect(tx * TS, ty * TS, TS, TS); }
    }
    for (const e of this.ents) objs.push({ y: e.y, f: () => this.drawEnt(e) });
    const p = this.p; objs.push({ y: p.y, f: () => drawPlayer(Math.round(p.x), Math.round(p.y), p.dir, p.walk, p.moving) });
    objs.sort((a, b) => a.y - b.y); for (const o of objs) o.f();
    if (this.titaShow) { glow(this.tita.x, this.tita.y, 26, '230,210,255', 0.18); SPR.tita(Math.round(this.tita.x), Math.round(this.tita.y), 2, t); }
    if (this.excl > 0) { text('!', p.x, p.y - 62, { size: 20, ps: true, c: '#ffb347', align: 'center', shadow: '#000' }); }
    ctx.restore();
    if (A.dark) this.drawDark(cx, cy);
    if (A.rain) { ctx.strokeStyle = 'rgba(140,190,255,.45)'; ctx.lineWidth = 2; ctx.beginPath(); for (const r of this.rain) { ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - r.l * 0.22, r.y + r.l); } ctx.stroke(); }
    if (this.banner > 0) { const a = Math.min(1, this.banner, (3 - this.banner) * 2); ctx.globalAlpha = Math.max(0, a); text('— ' + A.name + ' —', W / 2, 26, { size: 14, ps: true, c: '#fff', align: 'center', shadow: '#000' }); ctx.globalAlpha = 1; }
    if (this.ui) this.drawUI();
    Dlg.top = this.p.y - cy > H - 170; Dlg.draw();
    if (this.enc >= 0) {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      const sx = p.x - cx, sy = p.y - cy - 16, k = Math.max(0, (this.enc - 0.45) / 0.3);
      if (this.enc > 0.45 || Math.floor(this.enc * 14) % 2 === 0) drawEmber(U.lerp(sx, 320, k), U.lerp(sy, 320, k), 2, t);
    }
  },
  drawEnt(e) {
    const t = this.t;
    if (e.type === 'save') return drawLareira(e.x, e.y, t);
    if (e.type === 'pickup') { if (e.kind === 'mem') return drawSparkle(e.x, e.y, t, '#ffe9a0', true); if (e.kind === 'key') { P.at(e.x, e.y - 12 + Math.round(Math.sin(t * 3) * 2), 2); P.c(0, 0, 4, '#c8a02a'); P.c(0, 0, 3, '#ffd24a'); P.px(-1, -1, '#7a5a10'); P.px(1, -1, '#7a5a10'); P.px(-1, 1, '#7a5a10'); P.px(1, 1, '#7a5a10'); return; } return drawSparkle(e.x, e.y, t); }
    const name = e.draw || (e.enemy && ENEMIES[e.enemy].draw); if (!name || !SPR[name]) return;
    const s = 2, hh = SPRH[name] || 10;
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(e.x - 12, e.y - 4, 24, 4);
    ctx.save(); if (e.type === 'enemy' && e.cool > 0) ctx.globalAlpha = 0.5;
    const o = { calm: e.type === 'boss' && this.f[e.boss] === 'spared' };
    SPR[name](Math.round(e.x), Math.round(e.y - hh * s), s, t, o); ctx.restore();
  },
  drawDark(cx, cy) {
    const g = this.dkc || (this.dkc = mkCanvas(W, H)), d = g.getContext('2d');
    d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H); d.fillStyle = 'rgba(3,5,14,0.9)'; d.fillRect(0, 0, W, H);
    d.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r) => { const gr = d.createRadialGradient(x, y, r * 0.15, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = gr; d.fillRect(x - r, y - r, r * 2, r * 2); };
    hole(this.p.x - cx, this.p.y - 16 - cy, 100 + Math.sin(this.t * 7) * 3);
    if (this.titaShow) hole(this.tita.x - cx, this.tita.y - cy, 46);
    for (let ty = 0; ty < this.mh; ty++) for (let tx = 0; tx < this.mw; tx++) if (this.map[ty][tx] === '|') hole(tx * TS + 16 - cx, ty * TS - 10 - cy, 120 + Math.sin(this.t * 5 + tx) * 4);
    for (const e of this.ents) { if (e.type === 'save') hole(e.x - cx, e.y - 14 - cy, 100); if (e.type === 'pickup' && e.kind === 'mem') hole(e.x - cx, e.y - 10 - cy, 30); if (e.type === 'boss') hole(e.x - cx, e.y - 30 - cy, 70); }
    ctx.drawImage(g, 0, 0);
  }
};
