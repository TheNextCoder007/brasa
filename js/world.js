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
    this.cur = it; this.answer = undefined; this._optR = null; const sp = SPK[it.who] || SPK.narr;
    this.ty = new Typer(it.t, sp.voice); this.csel = 0;
  },
  // layout das opções: em linha se couber, senão em duas colunas (assim nada fica por cima de nada)
  layout(o, tw) {
    setFont(30); const ws = o.map(s => ctx.measureText(s).width + 26);
    const total = ws.reduce((a, b) => a + b, 0) + 30 * (o.length - 1);
    if (total <= tw - 24 && o.length <= 4) { let x = 0; return { rows: 1, pos: ws.map((w, i) => { const p = { x, r: 0 }; x += w + 30; return p; }) }; }
    const colW = (tw - 24) / 2;
    if (Math.max(...ws) <= colW - 10) return { rows: Math.ceil(o.length / 2), pos: o.map((s, i) => ({ x: (i % 2) * colW, r: Math.floor(i / 2) })), cols: 2 };
    return { rows: o.length, pos: o.map((s, i) => ({ x: 0, r: i })) };
  },
  update(dt) {
    if (!this.active) return;
    this.ty.update(dt);
    if (!this.ty.done) { if (Input.p('x') || Input.p('z') || Mouse.tap()) this.ty.skip(); return; }
    const o = this.cur.opts;
    if (o) {
      const L = this._lay; const n = o.length;
      if (L && L.cols) {
        if (Input.p('left') || Input.p('right')) { this.csel = this.csel % 2 ? this.csel - 1 : Math.min(n - 1, this.csel + 1); Sound.sfx('move'); }
        if (Input.p('up')) { this.csel = (this.csel - 2 + n * 2) % n; Sound.sfx('move'); }
        if (Input.p('down')) { this.csel = (this.csel + 2) % n; if (this.csel >= n) this.csel = n - 1; Sound.sfx('move'); }
      } else {
        if (Input.p('left') || Input.p('up')) { this.csel = (this.csel + n - 1) % n; Sound.sfx('move'); }
        if (Input.p('right') || Input.p('down')) { this.csel = (this.csel + 1) % n; Sound.sfx('move'); }
      }
      const mt = this._optR ? Mouse.menu(n, i => this._optR[i], i => { this.csel = i; }) : -1;
      if (Input.p('z') || mt >= 0) { Sound.sfx('ok'); this.answer = this.csel; this.next(); }
      return;
    }
    if (Input.p('z') || Mouse.tap()) this.next();
  },
  draw() {
    if (!this.active || !this.cur) return;
    const sp = SPK[this.cur.who] || SPK.narr, hasP = !!sp.portrait, x = 20, w = 600;
    const tx0 = hasP ? x + 140 : x + 28, tw = x + w - tx0 - 24;
    const o = this.cur.opts, nl = wrap(this.ty.text, tw, 30).length;
    let lay = null; if (o) lay = this._lay = this.layout(o, tw);
    const h = Math.max(140, 18 + nl * 30 + (lay ? 10 + lay.rows * 34 : 0) + 18);
    const y = this.top ? 16 : H - h - 16;
    uiBox(x, y, w, h);
    if (sp.name) { const nw = Math.max(90, sp.name.length * 11 + 26); uiBox(x + 16, y - 22, nw, 30, { inner: false }); text(sp.name, x + 16 + nw / 2, y - 12, { size: 10, ps: true, c: '#ffb347', align: 'center' }); }
    if (hasP) { ctx.fillStyle = '#111'; ctx.fillRect(x + 18, y + 18, 104, 104); ctx.save(); ctx.beginPath(); ctx.rect(x + 18, y + 18, 104, 104); ctx.clip(); SPR[sp.portrait](x + 70, y + 72, sp.ps || 2, Clock.t, { calm: true }); ctx.restore(); }
    drawTyped(this.ty.text, this.ty.n, tx0, y + 18, tw, { size: 30, lh: 30 });
    if (o && this.ty.done) {
      const oy = y + 18 + nl * 30 + 10;
      this._optR = [];
      o.forEach((s, i) => { const p = lay.pos[i], ox = tx0 + 24 + p.x, yy = oy + p.r * 34; setFont(30); this._optR[i] = [ox - 24, yy - 2, ctx.measureText(s).width + 40, 34]; text(s, ox, yy, { size: 30, c: i === this.csel ? '#ffb347' : '#fff' }); if (i === this.csel) drawEmber(ox - 14, yy + 16, 2, Clock.t); });
    } else if (this.ty.done && Math.floor(Clock.t * 3) % 2) { P.at(x + w - 34, y + h - 26, 2); P.r(0, 0, 5, 1, '#fff'); P.r(1, 1, 3, 1, '#fff'); P.r(2, 2, 1, 1, '#fff'); }
  }
};

// ================= MUNDO =================
// Legenda dos mapas:
//  '#' parede  ' ' vazio  '.' chão  ',' tapete/caminho  '~' chão decorado  '"' mato/neve (anda)  'o' '|' objetos sólidos  '$' água/buraco (sólido)
//  'P' início  'S' lareira  a-z entidades (exceto o)  0-9 gatilhos (ao pisar)  '<' '>' '^' 'v' 'E' saídas
//  'A'-'Z' portas (A.doors)  '%' parede falsa (segredo)  '+' alfinete (volta pro começo)  '=' costura (caminho seguro)  '*' gelo  '_' placa de pressão
//  ':' ponte (anda)  ';' abismo (sólido)  '-' escada (anda)   A.mods(f, W) troca tiles conforme o progresso
const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const SOLID_ENT = new Set(['npc', 'sign', 'save', 'boss', 'push', 'lamp']);
const EXIT_CH = '<>^vE';
const WALK_CH = '.,~"=_+*%P:-';
const SAVE_LINES = {
  sotao: '(A lareirinha acende sozinha. O calor volta pro seu peito.)',
  costuraria: '(Cheiro de linha e chá de camomila. Você se sente costurado de volta.)',
  vila: '(A lareira da praça. Todo mundo da vila já esquentou as mãos aqui.)',
  estacao: '(O fogo estala no ritmo de uma música antiga.)',
  parque: '(A lareira tem cheiro de algodão-doce queimado. Do jeito bom.)',
  beco: '(Mesmo na chuva, o fogo não apaga. Nem você.)',
  quintal: '(Uma lareira no meio da neve. Seus dedos agradecem.)',
  biblioteca: '(O fogo lê junto com você. Baixinho.)',
  cozinha: '(É o forno. Tá quentinho. Cheira a domingo.)',
  torre: '(Tique. Taque. O fogo não liga pro tempo.)',
  porao: '(Uma lareira de ferro, enferrujada. Ainda esquenta. Teimosa.)',
  torre3: '(Lá no alto, o fogo dança no vento do mostrador.)'
};
const World = {
  key: null, A: null, map: null, mw: 0, mh: 0, ents: [], p: { x: 0, y: 0, dir: 'down', walk: 0, moving: false }, cam: { x: 0, y: 0 },
  busy: 0, ui: null, t: 0, banner: 0, rain: [], snow: [], tita: { x: 0, y: 0 }, hist: [], excl: 0, enc: -1, titaShow: false, titaLock: false, firstEnter: false,
  slide: null, pushT: 0, lastTile: null, hz: 0,
  get f() { return Save.d.flags; },
  get mouse() { return TOUCH && (Dlg.active || !!this.ui); },
  enter() { },
  reset() { this.busy = 0; this.ui = null; this.enc = -1; this.titaLock = false; this.slide = null; Dlg.reset(); },
  load(key, spawn) {
    this.key = key; const A = this.A = AREAS[key];
    if (A.init) A.init(this);
    this.map = A.map.map(r => r.split('')); this.mh = this.map.length; this.mw = this.map[0].length; this.ents = [];
    let start = { x: 2, y: 3 };
    for (let y = 0; y < this.mh; y++) for (let x = 0; x < this.mw; x++) {
      const c = this.map[y][x];
      if (c === 'P') { start = { x, y }; this.map[y][x] = '.'; }
      else if (c === 'S') { this.ents.push(this.mkEnt({ type: 'save' }, x, y)); this.map[y][x] = '.'; }
      else if (c >= 'a' && c <= 'z' && c !== 'o' && c !== 'v') {
        const def = A.ents && A.ents[c]; this.map[y][x] = (def && def.floor) || '.';
        if (def) { const e = this.mkEnt(def, x, y); e.ch = c; if (!this.isGone(e)) this.ents.push(e); }
      }
    }
    if (A.mods) for (const [x, y, c] of (A.mods(this.f, this) || [])) if (this.map[y] && x >= 0 && x < this.mw) this.map[y][x] = c;
    let sp = start;
    if (spawn === 'save') {
      // a lareira do save (ou a mais perto dela, se o mapa mudou), nascendo num vizinho livre
      const d = Save.d || {}, L = this.ents.filter(e => e.type === 'save'), far = e => d.sx == null ? 0 : Math.abs(e.tx - d.sx) + Math.abs(e.ty - d.sy);
      const s = L.sort((a, b) => far(a) - far(b))[0];
      if (s) { const [dx, dy] = [[0, 1], [1, 0], [-1, 0], [0, -1]].find(([x, y]) => !this.solidAt(s.tx + x, s.ty + y)) || [0, 1]; sp = { x: s.tx + dx, y: s.ty + dy }; }
    }
    else if (spawn) { const m = this.findSpawn(spawn); if (m) sp = m; }
    this.p.x = sp.x * TS + 16; this.p.y = sp.y * TS + 28; this.p.dir = this.spawnDir || 'down'; this.p.moving = false; this.spawnDir = null;
    this.hist = []; this.tita.x = this.p.x + 30; this.tita.y = this.p.y - 44; this.titaShow = !!this.f.tita && !A.noTita;
    this.ui = null; this.banner = 3; this.enc = -1; this.camLock = null; this.trail = null; this.excl = 0; this.rain = []; this.snow = []; this.slide = null; this.pushT = 0;
    this.lastTile = this.tileKey(this.p.x, this.p.y - 4);
    this.firstEnter = !this.f['seen_' + key]; this.f['seen_' + key] = true;
    if (this.firstEnter && A.chapter) { Chapter.show(A.chapter, A.name); this.banner = 0; }
    this.f.visited = this.f.visited || {}; if (!this.f.visited[key] && A.count !== false) { this.f.visited[key] = 1; if (Object.keys(this.f.visited).length >= 10) Ach.give('turista'); }
    if (A.after) A.after(this);
    this.unstick();
    Sound.play(A.music);
    this.updCam(true);
  },
  // segurança: se nasceu dentro de parede ou móvel, vai pro chão livre mais perto
  unstick() {
    if (this.free(this.p.x, this.p.y)) return;
    const { tx, ty } = this.ptile(); let best = null, bd = 1e9;
    for (let y = 0; y < this.mh; y++) for (let x = 0; x < this.mw; x++) { const d = Math.hypot(x - tx, y - ty); if (d < bd && '.,_'.includes(this.map[y][x]) && !this.solidAt(x, y)) { bd = d; best = { x, y }; } }
    if (!best) return;
    this.p.x = best.x * TS + 16; this.p.y = best.y * TS + 28; this.tita.x = this.p.x + 30; this.tita.y = this.p.y - 44; this.lastTile = this.tileKey(this.p.x, this.p.y - 4);
  },
  // acha onde nascer ao chegar por uma saída/porta: ao lado do marcador, num chão livre
  findSpawn(mark) {
    const raw = this.A.map; const pts = [];
    for (let y = 0; y < raw.length; y++) for (let x = 0; x < raw[y].length; x++) if (raw[y][x] === mark) pts.push({ x, y });
    if (!pts.length) return null;
    const m = pts[Math.floor((pts.length - 1) / 2)];
    for (const [dx, dy, d] of [[0, 1, 'down'], [0, -1, 'up'], [-1, 0, 'left'], [1, 0, 'right']]) {
      const c = raw[m.y + dy] && raw[m.y + dy][m.x + dx];
      if (c && (WALK_CH.includes(c) || this.isDoorCh(c)) && c !== mark) { this.spawnDir = d; return { x: m.x + dx, y: m.y + dy }; }
    }
    return m;
  },
  begin() { if (this.A.enter) this.run(async () => { if (Chapter.on) await wait(2.6); await this.A.enter(this, this.firstEnter); }); },
  async go(key, at) {
    this.slide = null; Sound.sfx('door'); await FX.fadeTo(1, 0.35); this.load(key, at); this.begin(); await FX.fadeTo(0, 0.35);
  },
  mkEnt(def, x, y) { return Object.assign({}, def, { tx: x, ty: y, x: x * TS + 16, y: y * TS + 28, hx: x * TS + 16, hy: y * TS + 28, uid: this.key + ':' + x + ',' + y, wt: 0, vx: 0, vy: 0, cool: 0 }); },
  isGone(e) {
    const f = this.f;
    if (e.type === 'pickup') return !!f['got_' + e.uid];
    if (e.type === 'enemy') return !!f['def_' + e.uid];
    if (e.hideIf && e.hideIf(f, this)) return true;
    if (e.showIf && !e.showIf(f, this)) return true;
    return false;
  },
  // recarrega as entidades (quando um NPC aparece/some por causa de um flag)
  refresh() { const p = { ...this.p }, keep = this.ents.filter(e => e.type === 'push'); this.load(this.key); Object.assign(this.p, p); for (const k of keep) { const e = this.ents.find(x => x.uid === k.uid); if (e) Object.assign(e, { tx: k.tx, ty: k.ty, x: k.x, y: k.y }); } this.banner = 0; this.updCam(true); },
  async run(fn) { this.busy++; try { await fn(); } catch (e) { console.error(e); } finally { this.busy = Math.max(0, this.busy - 1); } },
  door(c) { const A = this.A; if (A.doors && A.doors[c]) return A.doors[c]; if (c === 'D' && A.door) return { on: A.door, open: A.doorOpen, style: A.doorStyle }; return null; },
  doorOpen(c = 'D') { const d = this.door(c); return d ? !!(d.open && d.open(this.f, this)) : true; },
  isDoorCh(c) { return c >= 'A' && c <= 'Z' && c !== 'P' && c !== 'S' && c !== 'E'; },
  solidAt(tx, ty, forPush) {
    if (tx < 0 || ty < 0 || tx >= this.mw || ty >= this.mh) return true;
    const c = this.map[ty][tx];
    if (c === '#' || c === ' ' || c === 'o' || c === '|' || c === '$' || c === ';') return true;
    if (this.isDoorCh(c)) return !this.doorOpen(c);
    if (forPush && (EXIT_CH.includes(c) || c === '%' || (c >= '0' && c <= '9'))) return true;
    for (const e of this.ents) if ((SOLID_ENT.has(e.type) || e.solid) && e.tx === tx && e.ty === ty && !e.ghost) return true;
    return false;
  },
  free(x, y, hw = 9, hh = 10) {
    const pts = [[x - hw, y - hh], [x + hw, y - hh], [x - hw, y - 1], [x + hw, y - 1], [x, y - hh], [x, y - 1]];
    for (const [px, py] of pts) if (this.solidAt(Math.floor(px / TS), Math.floor(py / TS))) return false;
    return true;
  },
  tileAt(x, y) { const tx = Math.floor(x / TS), ty = Math.floor(y / TS); return (this.map[ty] && this.map[ty][tx]) || '#'; },
  tileKey(x, y) { return Math.floor(x / TS) + ',' + Math.floor(y / TS); },
  ptile() { return { tx: Math.floor(this.p.x / TS), ty: Math.floor((this.p.y - 4) / TS) }; },

  update(dt) {
    this.t += dt; this.dt = dt; if (this.banner > 0) this.banner -= dt; if (this.excl > 0) this.excl -= dt; if (this.hz > 0) this.hz -= dt;
    if (this.enc >= 0) this.enc += dt;
    if (this.A.rain) this.updRain(dt);
    if (this.A.snow) this.updSnow(dt);
    if (this.A.tick) this.A.tick(this, dt);
    this.updTita(dt);
    for (const e of this.ents) if (e.anim) e.anim(e, dt, this);
    if (Dlg.active) { Dlg.update(dt); this.updEnts(dt, true); this.updCam(); return; }
    if (this.ui) { this.updUI(); this.updCam(); return; }
    if (this.busy > 0 || this.enc >= 0) { this.p.moving = !!this.p.cut; this.updEnts(dt, true); this.updCam(); return; }
    const p = this.p;
    if (this.slide) this.updSlide(dt);
    else {
      // movimento
      const mv = Input.move(); let dx = mv.x, dy = mv.y; const mag = Math.hypot(dx, dy);
      p.moving = mag > 0.01;
      if (p.moving) { if (Math.abs(dx) > Math.abs(dy) * 1.05) p.dir = dx < 0 ? 'left' : 'right'; else p.dir = dy < 0 ? 'up' : 'down'; }
      const spd = Input.h('run') ? 175 : 115;
      let blocked = false;
      if (p.moving) {
        const nx = p.x + dx * spd * dt; if (this.free(nx, p.y)) p.x = nx; else if (dx) blocked = true;
        const ny = p.y + dy * spd * dt; if (this.free(p.x, ny)) p.y = ny; else if (dy) blocked = true;
        p.walk += dt * (Input.h('run') ? 11 : 8) * Math.max(0.5, Math.min(1, mag));
        this.hist.push({ x: p.x, y: p.y }); if (this.hist.length > 40) this.hist.shift();
        if (this.trail) { const l = this.trail[this.trail.length - 1]; if (!l || U.dist(l.x, l.y, p.x, p.y) > 6) { this.trail.push({ x: p.x, y: p.y }); if (this.trail.length > 3000) this.trail.shift(); } }
      }
      // empurrar caixas
      if (blocked && Math.min(Math.abs(dx), Math.abs(dy)) < 0.35 * mag) { this.pushT += dt; if (this.pushT > 0.16) { this.pushT = 0; this.tryPush(); } } else this.pushT = 0;
      if (Input.p('z')) this.interact();
      else if (Input.p('c') || Input.p('x')) { this.ui = { k: 'menu', i: 0 }; Sound.sfx('move'); }
    }
    this.updEnts(dt, false);
    // coletáveis
    for (const e of this.ents) if (e.type === 'pickup' && !e.taken) { const d = U.dist(p.x, p.y, e.x, e.y); if (d < 22 && !e.block) { this.collect(e); break; } if (d > 40) e.block = false; }
    // pisou num tile novo?
    const k = this.tileKey(p.x, p.y - 4);
    if (k !== this.lastTile) { this.lastTile = k; this.onTile(); }
    this.updCam();
  },
  onTile() {
    const { tx, ty } = this.ptile(), c = this.map[ty] && this.map[ty][tx], A = this.A, p = this.p;
    if (c >= '0' && c <= '9' && A.trig && A.trig[c]) return this.run(() => A.trig[c](this, tx, ty));
    if (EXIT_CH.includes(c)) {
      const ex = (A.exits && A.exits[c]) || (c === 'E' && A.next ? { to: A.next, at: '<' } : null);
      if (ex && (!ex.cond || ex.cond(this.f, this))) return this.run(() => this.go(ex.to, ex.at));
      if (ex) return this.run(() => ex.blocked ? ex.blocked(this) : say('narr', '(Ainda não dá pra passar por aqui. Falta alguma coisa.)'));
      return;
    }
    for (const e of this.ents) if (e.type === 'warp' && e.tx === tx && e.ty === ty) { if (!e.cond || e.cond(this.f, this)) return this.run(() => this.go(e.to, e.at)); if (e.blocked) return this.run(() => e.blocked(this)); }
    if (c === '+') return this.run(() => this.pinHazard());
    if (c === '*') { const [dx, dy] = DIRV[p.dir]; this.slide = { dx, dy }; Sound.sfx('swing'); }
    if (c === '%') { const id = 'sec_' + this.key + ':' + tx + ',' + ty; if (!this.f[id]) { this.f[id] = 1; this.f.secrets = (this.f.secrets || 0) + 1; Sound.sfx('spark'); if (this.f.secrets >= 5) Ach.give('passagens'); } }
    if (A.onStep) A.onStep(this, c, tx, ty);
  },
  // gelo: escorrega até bater em algo ou sair do gelo
  updSlide(dt) {
    const p = this.p, s = this.slide, sp = 230;
    p.moving = false;
    // centraliza no eixo perpendicular
    if (s.dx) p.y = U.lerp(p.y, Math.floor((p.y - 4) / TS) * TS + 28, Math.min(1, dt * 14));
    if (s.dy) p.x = U.lerp(p.x, Math.floor(p.x / TS) * TS + 16, Math.min(1, dt * 14));
    const { tx, ty } = this.ptile();
    const cx = tx * TS + 16, cy = ty * TS + 28;
    const nextSolid = this.solidAt(tx + s.dx, ty + s.dy);
    const pastCenter = (s.dx > 0 && p.x >= cx) || (s.dx < 0 && p.x <= cx) || (s.dy > 0 && p.y >= cy) || (s.dy < 0 && p.y <= cy);
    if (nextSolid && pastCenter) { p.x = s.dx ? cx : p.x; p.y = s.dy ? cy : p.y; this.slide = null; Sound.sfx('thud'); return; }
    if (this.map[ty][tx] !== '*' && pastCenter) { this.slide = null; return; }
    p.x += s.dx * sp * dt; p.y += s.dy * sp * dt;
    const k = this.tileKey(p.x, p.y - 4); if (k !== this.lastTile) { this.lastTile = k; this.onTile(); }
  },
  async pinHazard() {
    const A = this.A; this.slide = null;
    Sound.sfx('hurt'); FX.shake(3, 0.2); FX.doFlash('255,80,80', 0.35);
    const to = A.hazardTo || [2, 2];
    await FX.fadeTo(1, 0.2); this.p.x = to[0] * TS + 16; this.p.y = to[1] * TS + 28; this.lastTile = this.tileKey(this.p.x, this.p.y - 4); this.updCam(true); await FX.fadeTo(0, 0.25);
    this.f.pins = (this.f.pins || 0) + 1;
    if (this.f.pins === 1) { await say('narr', ['(AI! Um alfinete escondido no tecido!)', '(Você volta pro começo, chupando o dedo.)']); await titaSay(this, 'Pisa só onde tem costura! Os pontinhos marcam o caminho seguro.'); }
  },
  tryPush() {
    const p = this.p, [dx, dy] = DIRV[p.dir];
    const tx = Math.floor((p.x + dx * 18) / TS), ty = Math.floor((p.y - 8 + dy * 18) / TS);
    const e = this.ents.find(e => e.type === 'push' && e.tx === tx && e.ty === ty);
    if (!e || e.fixed || e.moving) return;
    const nx = e.tx + dx, ny = e.ty + dy;
    if (this.solidAt(nx, ny, true)) { Sound.sfx('thud'); return; }
    const c = this.map[ny][nx]; if (!'._,~"*'.includes(c)) { Sound.sfx('thud'); return; }
    e.moving = true; e.tx = nx; e.ty = ny; Sound.sfx('thud');
    tween(e, { x: nx * TS + 16, y: ny * TS + 28 }, 0.16).then(() => {
      e.moving = false;
      // caixa no gelo escorrega
      if (this.map[ny][nx] === '*' && !this.solidAt(nx + dx, ny + dy, true) && '._,~"*'.includes(this.map[ny + dy][nx + dx])) { this.pushDir = [dx, dy]; this.slideBox(e, dx, dy); return; }
      if (this.A.onPush) this.run(() => this.A.onPush(this, e));
    });
  },
  slideBox(e, dx, dy) {
    const nx = e.tx + dx, ny = e.ty + dy;
    if (this.map[e.ty][e.tx] !== '*' || this.solidAt(nx, ny, true) || !'._,~"*'.includes(this.map[ny][nx])) { if (this.A.onPush) this.run(() => this.A.onPush(this, e)); return; }
    e.moving = true; e.tx = nx; e.ty = ny;
    tween(e, { x: nx * TS + 16, y: ny * TS + 28 }, 0.08, EASE.lin).then(() => { e.moving = false; this.slideBox(e, dx, dy); });
  },
  // quantas placas estão cobertas por caixas
  platesDone() { let tot = 0, on = 0; for (let y = 0; y < this.mh; y++) for (let x = 0; x < this.mw; x++) if (this.map[y][x] === '_') { tot++; if (this.ents.some(e => e.type === 'push' && e.tx === x && e.ty === y)) on++; } return { tot, on }; },
  updCam(snap) {
    const vw = W, vh = H, mw = this.mw * TS, mh = this.mh * TS;
    const fx = this.camLock ? this.camLock.x : this.p.x, fy = this.camLock ? this.camLock.y : this.p.y - 16;
    let tx = fx - vw / 2, ty = fy - vh / 2;
    tx = mw <= vw ? (mw - vw) / 2 : U.clamp(tx, 0, mw - vw); ty = mh <= vh ? (mh - vh) / 2 : U.clamp(ty, 0, mh - vh);
    const k = this.camLock ? 0.06 : 0.2;
    if (snap) { this.cam.x = tx; this.cam.y = ty; } else { this.cam.x = U.lerp(this.cam.x, tx, k); this.cam.y = U.lerp(this.cam.y, ty, k); }
  },
  updTita(dt) {
    if (!this.titaShow || this.titaLock) return;
    const h = this.hist.length > 16 ? this.hist[this.hist.length - 16] : { x: this.p.x + 26, y: this.p.y };
    const tx = h.x + (this.p.dir === 'left' ? 22 : -22), ty = h.y - 44 + Math.sin(this.t * 3) * 4;
    this.tita.x = U.lerp(this.tita.x, tx, Math.min(1, dt * 4)); this.tita.y = U.lerp(this.tita.y, ty, Math.min(1, dt * 4));
  },
  updEnts(dt, frozen) {
    const p = this.p;
    for (const e of this.ents) if (e.type === 'chaser' && !frozen && !this.slide && (!e.activeIf || e.activeIf(this.f, this))) this.updChaser(e, dt);
    for (const e of this.ents) {
      if (e.type !== 'enemy') continue;
      if (e.cool > 0) e.cool -= dt;
      if (frozen) continue;
      const d = U.dist(e.x, e.y, p.x, p.y);
      let vx = 0, vy = 0;
      if (d < 150 && e.cool <= 0) { vx = (p.x - e.x) / d * 58; vy = (p.y - e.y) / d * 58; }
      else { e.wt -= dt; if (e.wt <= 0) { e.wt = U.rand(1, 2.5); const a = Math.random() * Math.PI * 2; e.vx = Math.random() < 0.4 ? 0 : Math.cos(a) * 30; e.vy = Math.random() < 0.4 ? 0 : Math.sin(a) * 30; } vx = e.vx; vy = e.vy; if (U.dist(e.x, e.y, e.hx, e.hy) > 90) { vx = (e.hx - e.x) * 0.8; vy = (e.hy - e.y) * 0.8; } }
      const nx = e.x + vx * dt; if (this.free(nx, e.y, 8, 8) && !'*+'.includes(this.tileAt(nx, e.y - 4))) e.x = nx;
      const ny = e.y + vy * dt; if (this.free(e.x, ny, 8, 8) && !'*+'.includes(this.tileAt(e.x, ny - 4))) e.y = ny;
      if (d < 24 && e.cool <= 0 && !this.slide) { this.encounter(e); break; }
    }
  },
  // perseguidor (ex.: o Saco no porão): anda atrás de você contornando parede; se encostar, chama e.caught
  updChaser(e, dt) {
    if (e.caughtNow || e.paused) return;
    const p = this.p, sp = e.speed || 100, tr = this.trail || (this.trail = []);
    if (U.dist(e.x, e.y, p.x, p.y) < 20) { e.caughtNow = true; this.run(async () => { if (e.caught) await e.caught(this, e); e.caughtNow = false; }); return; }
    // segue o rastro exato que você deixou (nunca fica preso numa parede)
    e.ti = e.ti || 0; while (e.ti < tr.length && U.dist(e.x, e.y, tr[e.ti].x, tr[e.ti].y) < 5) e.ti++;
    const g = e.ti < tr.length ? tr[e.ti] : p, d = U.dist(e.x, e.y, g.x, g.y);
    if (d > 0.5) { const k = Math.min(1, sp * dt / d); e.x += (g.x - e.x) * k; e.y += (g.y - e.y) * k; }
    e.tx = Math.floor(e.x / TS); e.ty = Math.floor((e.y - 4) / TS);
  },
  // ---------- ajudantes de cutscene
  ent(ch) { return this.ents.find(e => e.ch === ch); },
  async walkP(tx, ty, spd = 110) {
    const p = this.p;
    for (const [x, y] of [[tx * TS + 16, p.y], [tx * TS + 16, ty * TS + 28]]) {
      const d = U.dist(p.x, p.y, x, y); if (d < 1) continue;
      p.dir = Math.abs(x - p.x) > Math.abs(y - p.y) ? (x < p.x ? 'left' : 'right') : (y < p.y ? 'up' : 'down');
      p.moving = true; p.cut = true; const x0 = p.x, y0 = p.y;
      await new Promise(res => Clock.list.push({ e: 0, d: d / spd, res, fn: k => { p.x = U.lerp(x0, x, k); p.y = U.lerp(y0, y, k); p.walk = (p.walk || 0) + 0.14; this.hist.push({ x: p.x, y: p.y }); if (this.hist.length > 40) this.hist.shift(); } }));
    }
    p.moving = false; p.cut = false; this.lastTile = this.tileKey(p.x, p.y - 4);
  },
  walkE(e, tx, ty, spd = 90) { const x = tx * TS + 16, y = ty * TS + 28, T = Math.max(0.05, U.dist(e.x, e.y, x, y) / spd); e.tx = tx; e.ty = ty; return tween(e, { x, y }, T, EASE.lin); },
  async pan(tx, ty, hold = 0) { this.camLock = { x: tx * TS + 16, y: ty * TS + 12 }; await wait(1.0 + hold); },
  unpan() { this.camLock = null; return wait(0.6); },
  interact() {
    const [dx, dy] = DIRV[this.p.dir], px = this.p.x + dx * 24, py = this.p.y - 8 + dy * 24;
    const tx = Math.floor(px / TS), ty = Math.floor(py / TS);
    const can = e => SOLID_ENT.has(e.type) || e.type === 'spot' || e.solid;
    let e = this.ents.find(e => can(e) && e.tx === tx && e.ty === ty);
    if (!e) e = this.ents.find(e => can(e) && e.type !== 'spot' && U.dist(e.x, e.y - 12, px, py) < 26);
    if (e) { this.talk(e); return; }
    const c = this.map[ty] && this.map[ty][tx];
    if (c && this.isDoorCh(c)) { const d = this.door(c); if (d && d.on && !this.doorOpen(c)) this.run(() => d.on(this, c)); }
  },
  talk(e) {
    this.run(async () => {
      if (e.type === 'save') return this.savePoint(e);
      if (e.type === 'push') return e.text ? say('narr', e.text) : null;
      if (e.type === 'lamp') return this.lamp(e);
      if (e.talk) { this.f.talked = this.f.talked || {}; if (e.who) this.f.talked[e.who] = 1; if (Object.keys(this.f.talked).length >= 25) Ach.give('fofoca'); return e.talk(this, e); }
      if (e.type === 'sign' || e.type === 'spot') return say('narr', e.text);
      if (e.lines) return say(e.who || 'narr', e.lines);
    });
  },
  async lamp(e) {
    if (this.A.lampToggle) return this.A.lampToggle(this, e);
    const id = 'lamp_' + e.uid;
    if (this.f[id]) return say('narr', e.litText || '(O poste está aceso. A chuva brilha em volta dele.)');
    this.f[id] = 1; Sound.sfx('flame'); FX.doFlash('255,210,120', 0.25);
    await say('narr', e.text || '(Você encosta sua brasa no pavio. O poste acende!)');
    if (this.A.onLamp) await this.A.onLamp(this, e);
  },
  lampLit(e) { return !!this.f['lamp_' + e.uid]; },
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
  // itens-chave ("COISAS")
  hasKey(id) { return (Save.d.keys || []).includes(id); },
  giveKey(id, announce) { const d = Save.d; d.keys = d.keys || []; if (!d.keys.includes(id)) d.keys.push(id); Sound.sfx('item'); if (announce) return say('narr', `(Você guardou: ${KEYITEMS[id].name}.)`); },
  takeKey(id) { const d = Save.d; d.keys = (d.keys || []).filter(k => k !== id); },
  gold(n) { const d = Save.d; d.gold = Math.max(0, (d.gold || 0) + n); if (d.gold >= 300) Ach.give('rico'); },
  // loja: lista de [itemId, preço]
  async shop(who, list, hello) {
    const d = Save.d;
    if (hello) await say(who, hello);
    for (; ;) {
      const opts = list.map(([id, pr]) => `${ITEMS[id].name} ${pr}F`); opts.push('Sair');
      const c = await ask(who, `Você tem ${d.gold || 0} fichas. Vai levar o quê?`, opts);
      if (c == null || c >= list.length) return say(who, U.pick(['Volte sempre!', 'Passa aqui de novo, viu?', 'Tchau, freguês!']));
      const [id, pr] = list[c];
      if ((d.gold || 0) < pr) { Sound.sfx('back'); await say(who, 'Hmm... faltou ficha aí.'); continue; }
      if (d.items.length >= 8) { Sound.sfx('back'); await say(who, 'Seu bolso tá cheio! Come alguma coisa antes.'); continue; }
      this.gold(-pr); d.items.push(id); Sound.sfx('item'); this.f.bought = (this.f.bought || 0) + 1; Ach.give('fregues');
      await say(who, U.pick(['Boa escolha!', 'Tá fresquinho. Eu acho.', 'Isso aí esquenta a alma.']));
    }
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
      } else if (e.kind === 'gold') {
        this.take(e); this.gold(e.n || 10); Sound.sfx('item');
        await say('narr', `(Você achou ${e.n || 10} fichas${e.where ? ' ' + e.where : ''}!)`);
      } else if (e.kind === 'kitem') {
        this.take(e); await this.giveKey(e.id); await say('narr', [`(Você achou: ${KEYITEMS[e.id].name}.)`, '(' + KEYITEMS[e.id].desc + ')']);
        if (e.after) await e.after(this);
      } else if (e.kind === 'page') {
        d.pages = d.pages || []; if (!d.pages.includes(e.id)) d.pages.push(e.id); this.take(e); Sound.sfx('spark');
        await say('narr', [`(Uma página de diário, amarelada. "${PAGES[e.id].title}")`, ...PAGES[e.id].text, `(Páginas do diário: ${d.pages.length}/${PAGE_COUNT})`]);
        if (d.pages.length >= PAGE_COUNT) Ach.give('diario');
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
    this.lastBattle = { key, snap: JSON.stringify(Save.d) };
    return new Promise(res => {
      this.enc = 0; Sound.stopMusic(0.1);
      wait(0.75).then(() => {
        this.enc = -1;
        const o = Object.assign({}, opt, { onEnd: r => { this.lastBattle = null; Game.set(World); Sound.play(this.A.music); FX.fade = 1; FX.fadeTo(0, 0.35); res(r); } });
        this.lastBattle.opt = o; Game.set(new Battle(key, o));
      });
    });
  },
  updRain(dt) {
    while (this.rain.length < 110) this.rain.push({ x: U.rand(-40, W + 40), y: U.rand(-H, 0), v: U.rand(380, 520), l: U.ri(6, 12) });
    for (const r of this.rain) { r.y += r.v * dt; r.x -= r.v * 0.22 * dt; if (r.y > H) { r.y = U.rand(-60, -10); r.x = U.rand(-20, W + 80); } }
  },
  updSnow(dt) {
    while (this.snow.length < 70) this.snow.push({ x: U.rand(0, W), y: U.rand(-H, 0), v: U.rand(30, 70), ph: Math.random() * 6, s: U.ri(1, 2) });
    for (const s of this.snow) { s.y += s.v * dt; s.x += Math.sin(this.t + s.ph) * 20 * dt; if (s.y > H) { s.y = -6; s.x = U.rand(0, W); } }
  },

  // ---------- menu de pausa
  MENU: ['BOLSO', 'COISAS', 'LEMBRAR', 'TITA', 'STATUS', 'TÍTULO'],
  updUI() {
    const u = this.ui, d = Save.d;
    const nav = (n, horiz) => { if (Input.p(horiz ? 'left' : 'up')) { u.i = (u.i + n - 1) % n; Sound.sfx('move'); } if (Input.p(horiz ? 'right' : 'down')) { u.i = (u.i + 1) % n; Sound.sfx('move'); } };
    const back = () => Input.p('x') || Input.p('c') || Mouse.tap();
    const tap = (n, rect) => Mouse.menu(n, rect, i => { u.i = i; }) >= 0;
    if (u.k === 'menu') {
      nav(6);
      if (Input.p('z') || tap(6, i => [28, 186 + i * 32, 172, 32])) {
        Sound.sfx('ok');
        if (u.i === 0) { if (d.items.length) this.ui = { k: 'items', i: 0 }; else Sound.sfx('back'); }
        else if (u.i === 1) { if ((d.keys || []).length || (d.pages || []).length) this.ui = { k: 'keys', i: 0 }; else Sound.sfx('back'); }
        else if (u.i === 2) { if (this.memList().length) this.ui = { k: 'mems', i: 0 }; else Sound.sfx('back'); }
        else if (u.i === 3) { this.ui = null; this.run(() => this.titaHint()); }
        else if (u.i === 4) this.ui = { k: 'status', i: 0 };
        else { this.ui = null; this.run(async () => { const c = await ask('narr', 'Voltar ao título? O que não foi salvo na lareira se perde.', ['Não', 'Sim']); if (c === 1) { await FX.fadeTo(1, 0.4); Game.set(Title); FX.fadeTo(0, 0.4); } }); }
      } else if (back()) { this.ui = null; Sound.sfx('back'); }
    } else if (u.k === 'items') {
      if (!d.items.length) { this.ui = { k: 'menu', i: 0 }; return; }
      nav(d.items.length); u.i = Math.min(u.i, d.items.length - 1);
      if (Input.p('z') || tap(d.items.length, i => [220, 40 + i * 34, 392, 34])) { Sound.sfx('ok'); this.ui = { k: 'itemAct', i: 0, item: u.i }; }
      else if (back()) { this.ui = { k: 'menu', i: 0 }; Sound.sfx('back'); }
    } else if (u.k === 'itemAct') {
      nav(3, true);
      if (Input.p('z') || tap(3, i => [236 + i * 120, 374, 112, 34])) {
        const id = d.items[u.item], it = ITEMS[id]; this.ui = null;
        if (u.i === 0) { d.items.splice(u.item, 1); const mx = stats(d).maxhp, b = d.hp; d.hp = Math.min(mx, d.hp + it.heal); Sound.sfx('heal'); Ach.ate(); this.run(() => say('narr', [`(Você comeu: ${it.name}.)`, '(' + it.eat + ')', d.hp >= mx ? '(CALOR no máximo!)' : `(Recuperou ${d.hp - b} de CALOR.)`])); }
        else if (u.i === 1) this.run(() => say('narr', `(${it.name} — cura ${it.heal >= 999 ? 'tudo' : it.heal}. ${it.desc})`));
        else { d.items.splice(u.item, 1); this.run(() => say('narr', `(Você deixou ${it.name} pra trás. Alguém vai achar. Um dia.)`)); }
      } else if (back()) { this.ui = { k: 'items', i: u.item }; Sound.sfx('back'); }
    } else if (u.k === 'keys') {
      const L = this.keyList(); if (!L.length) { this.ui = { k: 'menu', i: 1 }; return; }
      nav(L.length); u.i = Math.min(u.i, L.length - 1);
      const top = Math.max(0, Math.min(u.i - 4, L.length - 10));
      if (Input.p('z') || Mouse.menu(Math.min(10, L.length - top), j => [220, 40 + j * 34, 392, 34], j => { u.i = top + j; }) >= 0) { const it = L[u.i]; this.ui = null; this.run(() => it.page ? say('narr', [`("${it.name}")`, ...it.text]) : say('narr', `(${it.name}: ${it.desc})`)); }
      else if (back()) { this.ui = { k: 'menu', i: 1 }; Sound.sfx('back'); }
    } else if (u.k === 'mems') {
      const ML = this.memList(); nav(ML.length); u.i = Math.min(u.i, ML.length - 1);
      const top = Math.max(0, Math.min(u.i - 4, ML.length - 10));
      if (Input.p('z') || Mouse.menu(Math.min(10, ML.length - top), j => [220, 42 + j * 34, 392, 34], j => { u.i = top + j; }) >= 0) { const m = ML[u.i]; this.ui = null; if (m.ret) replayRetrato(m.id); else this.run(() => say('narr', '(' + m.desc + ')')); }
      else if (back()) { this.ui = { k: 'menu', i: 2 }; Sound.sfx('back'); }
    } else if (u.k === 'status') {
      if (back() || Input.p('z')) { this.ui = { k: 'menu', i: 4 }; Sound.sfx('back'); }
    }
  },
  memList() { const d = Save.d; return [...d.mems.map(id => ({ ...MEMS[id], id })), ...RETRATO_ORDEM.filter(id => (d.retratos || []).includes(id)).map(id => ({ name: `Retrato ${RETRATOS[id].year}`, id, ret: true }))]; },
  // recoloca as caixas no lugar original (puxar a cordinha)
  resetPush() { const p = { ...this.p }; this.load(this.key); Object.assign(this.p, p); this.banner = 0; this.updCam(true); },
  keyList() { const d = Save.d; return [...(d.keys || []).map(id => KEYITEMS[id]).filter(Boolean), ...(d.pages || []).map(id => ({ ...PAGES[id], name: 'Diário: ' + PAGES[id].title, page: true }))]; },
  async titaHint() {
    if (!this.f.tita || this.A.noTita) return say('narr', '(Você chama a Tita... mas ela não está aqui.)');
    const h = this.A.hint ? this.A.hint(this) : null;
    await say('tita', h || U.pick([['Tô aqui! Voando em círculos, mas tô aqui.'], ['Quer uma dica? Conversa com todo mundo. Coisa esquecida adora contar história.'], ['Já salvou hoje? Lareira é amiga.']]));
  },
  drawUI() {
    const u = this.ui, d = Save.d, st = stats(d);
    uiBox(24, 24, 180, 136);
    text(d.name, 44, 38, { size: 30 }); text('LV ' + d.lv, 44, 70, { size: 24, c: '#ccc' }); text(`CALOR ${d.hp}/${st.maxhp}`, 44, 94, { size: 24, c: '#ffb347' }); text(`FICHAS ${d.gold || 0}`, 44, 118, { size: 24, c: '#ffd24a' });
    uiBox(24, 170, 180, 224);
    this.MENU.forEach((s, i) => {
      const dim = (i === 0 && !d.items.length) || (i === 1 && !(d.keys || []).length && !(d.pages || []).length) || (i === 2 && !this.memList().length) || (i === 3 && !this.f.tita);
      text(s, 64, 192 + i * 32, { size: 12, ps: true, c: dim ? '#666' : '#fff' });
      if (u.k === 'menu' && u.i === i) drawEmber(46, 198 + i * 32, 2, this.t);
    });
    if (u.k === 'items' || u.k === 'itemAct') {
      uiBox(216, 24, 400, 400);
      d.items.forEach((id, i) => { text(ITEMS[id].name, 256, 44 + i * 34, { size: 30 }); if ((u.k === 'items' ? u.i : u.item) === i) drawEmber(236, 60 + i * 34, 2, this.t); });
      ctx.fillStyle = '#444'; ctx.fillRect(236, 362, 360, 2);
      if (u.k === 'itemAct') ['USAR', 'INFO', 'LARGAR'].forEach((s, i) => { const x = 256 + i * 120; text(s, x, 382, { size: 12, ps: true, c: u.i === i ? '#ffb347' : '#fff' }); if (u.i === i) drawEmber(x - 18, 388, 2, this.t); });
    }
    if (u.k === 'keys') {
      const L = this.keyList(), top = Math.max(0, Math.min(u.i - 4, L.length - 10));
      uiBox(216, 24, 400, 400);
      L.slice(top, top + 10).forEach((it, j) => { const i = top + j; text(it.name, 256, 44 + j * 34, { size: 28, c: it.page ? '#e8d9a8' : '#fff' }); if (u.i === i) drawEmber(236, 60 + j * 34, 2, this.t); });
      text(`diário ${(d.pages || []).length}/${PAGE_COUNT}`, 600, 392, { size: 22, c: '#888', align: 'right' });
    }
    if (u.k === 'mems') {
      const ML = this.memList(), top = Math.max(0, Math.min(u.i - 4, ML.length - 10));
      uiBox(216, 24, 400, 400);
      ML.slice(top, top + 10).forEach((m, j) => { const i = top + j; text(m.name, 256, 46 + j * 34, { size: 28, c: m.ret ? '#e8d0a0' : '#ffe9a0' }); if (u.i === i) drawEmber(236, 62 + j * 34, 2, this.t); });
      text(`lembranças ${d.mems.length}/4   retratos ${(d.retratos || []).length}/9`, 600, 392, { size: 22, c: '#888', align: 'right' });
    }
    if (u.k === 'status') {
      uiBox(216, 24, 400, 400);
      text('"' + d.name + '"', 244, 44, { size: 34 });
      const L = [['LV', d.lv], ['CALOR', `${d.hp} / ${st.maxhp}`], ['ATQ', st.atk], ['DEF', st.def], ['CINZA', d.exp], ['PRÓX.', d.lv < 7 ? LV_EXP[d.lv + 1] - d.exp : '—'], ['POUPADOS', d.spares], ['FICHAS', d.gold || 0], ['TEMPO', U.fmtTime(d.time)]];
      L.forEach(([a, b], i) => { text(a, 244, 92 + i * 32, { size: 28, c: '#ccc' }); text(String(b), 420, 92 + i * 32, { size: 28 }); });
      text(Cloud.user ? '☁ conectado' : 'save local', 596, 392, { size: 22, c: '#888', align: 'right' });
    }
  },

  // ---------- desenho
  draw() {
    const A = this.A, th = A.theme, cx = Math.round(this.cam.x), cy = Math.round(this.cam.y), t = this.t;
    ctx.fillStyle = THEMES[th].bg || '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(-cx, -cy);
    const x0 = Math.max(0, Math.floor(cx / TS)), y0 = Math.max(0, Math.floor(cy / TS)), x1 = Math.min(this.mw - 1, Math.floor((cx + W) / TS)), y1 = Math.min(this.mh - 1, Math.floor((cy + H) / TS));
    const objs = [];
    const wallish = c => c === '#' || c === '%' || c === ' ';
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const c = this.map[ty][tx], v = Math.floor(U.hash(tx, ty) * 4);
      let kind = 'floor';
      if (c === '#' || c === '%') { const below = this.map[ty + 1] && this.map[ty + 1][tx]; kind = (below && !wallish(below)) ? 'wallFace' : 'wallTop'; }
      else if (c === ' ') kind = 'void'; else if (c === ',') kind = 'alt'; else if (c === '~') kind = 'deco'; else if (c === '"') kind = 'grass';
      else if (c === ':') kind = 'bridge'; else if (c === ';') kind = 'abyss'; else if (c === '-') kind = 'stairs';
      else if (c === '$') kind = 'liquid'; else if (c === '*') kind = 'ice'; else if (c === '_') kind = 'plate'; else if (c === '=') kind = 'stitch'; else if (c === '+') kind = 'pins';
      if (kind === 'abyss') { const up = this.map[ty - 1] && this.map[ty - 1][tx]; ctx.drawImage(tileCanvas(th, up && up !== ';' && !wallish(up) ? 'abyssEdge' : 'abyss', v), tx * TS, ty * TS); }
      else ctx.drawImage(tileCanvas(th, kind, v), tx * TS, ty * TS);
      if (c === '$' && THEMES[th].liquidAnim) { ctx.fillStyle = `rgba(255,255,255,${0.05 + 0.05 * Math.sin(t * 2 + tx + ty)})`; ctx.fillRect(tx * TS + 6, ty * TS + 10 + Math.round(Math.sin(t * 2 + tx) * 3), 12, 2); }
      if (c === 'o' || c === '|') objs.push({ y: ty * TS + 28, f: () => (DECOR[th][c])(tx * TS + 16, ty * TS + 30, tx, ty) });
      if (this.isDoorCh(c) && !this.doorOpen(c)) { const d = this.door(c); drawDoor(th, tx * TS, ty * TS, this.f.cost_keys || 0, d && d.style, c); }
      if (EXIT_CH.includes(c)) { ctx.fillStyle = `rgba(255,180,90,${0.08 + Math.sin(t * 3) * 0.04})`; ctx.fillRect(tx * TS, ty * TS, TS, TS); }
    }
    for (const e of this.ents) if (e.type !== 'spot' && e.type !== 'warp') objs.push({ y: e.y + (e.type === 'push' ? -2 : 0), f: () => this.drawEnt(e) });
    for (const e of this.ents) if (e.type === 'warp' && e.draw && SPR[e.draw]) objs.push({ y: e.y - 40, f: () => SPR[e.draw](e.x, e.y - 16, 2, t, e) });
    const p = this.p; objs.push({ y: p.y, f: () => drawPlayer(Math.round(p.x), Math.round(p.y), p.dir, p.walk, p.moving || !!this.slide) });
    objs.sort((a, b) => a.y - b.y); for (const o of objs) o.f();
    if (A.over) A.over(this, t);
    if (this.titaShow) { glow(this.tita.x, this.tita.y, 26, '230,210,255', 0.18); SPR.tita(Math.round(this.tita.x), Math.round(this.tita.y), 2, t); }
    if (this.excl > 0) { text('!', p.x, p.y - 62, { size: 20, ps: true, c: '#ffb347', align: 'center', shadow: '#000' }); }
    ctx.restore();
    if (A.dark) this.drawDark(cx, cy);
    if (A.tint) { ctx.fillStyle = A.tint; ctx.fillRect(0, 0, W, H); }
    if (A.rain) { ctx.strokeStyle = 'rgba(140,190,255,.45)'; ctx.lineWidth = 2; ctx.beginPath(); for (const r of this.rain) { ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - r.l * 0.22, r.y + r.l); } ctx.stroke(); }
    if (A.snow) { ctx.fillStyle = 'rgba(240,248,255,.85)'; for (const s of this.snow) ctx.fillRect(Math.round(s.x), Math.round(s.y), s.s * 2, s.s * 2); }
    if (this.banner > 0) { const a = Math.min(1, this.banner, (3 - this.banner) * 2); ctx.globalAlpha = Math.max(0, a); text('— ' + A.name + ' —', W / 2, 26, { size: 14, ps: true, c: '#fff', align: 'center', shadow: '#000' }); ctx.globalAlpha = 1; }
    if (A.hud) A.hud(this);
    if (Chapter.on) Chapter.draw(this.dt || 1 / 60);
    if (this.ui) this.drawUI();
    Dlg.top = this.p.y - cy > H - 190; Dlg.draw();
    if (this.enc >= 0) {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      const sx = p.x - cx, sy = p.y - cy - 16, k = Math.max(0, (this.enc - 0.45) / 0.3);
      if (this.enc > 0.45 || Math.floor(this.enc * 14) % 2 === 0) drawEmber(U.lerp(sx, 320, k), U.lerp(sy, 320, k), 2, t);
    }
  },
  drawEnt(e) {
    const t = this.t;
    if (e.type === 'save') return drawLareira(e.x, e.y, t);
    if (e.type === 'push') return (SPR[e.draw || 'caixa'] || SPR.caixa)(e.x, e.y, 2, t, { on: this.map[e.ty][e.tx] === '_', fixed: e.fixed, theme: this.A.theme });
    if (e.type === 'lamp') return SPR.poste(e.x, e.y, 2, t, { lit: this.lampLit(e) });
    if (e.type === 'pickup') {
      if (e.kind === 'mem') return drawSparkle(e.x, e.y, t, '#ffe9a0', true);
      if (e.kind === 'page') return drawSparkle(e.x, e.y, t, '#e8d9a8', true);
      if (e.kind === 'gold') { P.at(e.x, e.y - 10 + Math.round(Math.sin(t * 4) * 2), 2); P.c(0, 0, 3, '#c8a02a'); P.c(0, 0, 2, '#ffd24a'); P.px(0, 0, '#fff3b0'); return; }
      if (e.kind === 'key') { P.at(e.x, e.y - 12 + Math.round(Math.sin(t * 3) * 2), 2); P.c(0, 0, 4, '#c8a02a'); P.c(0, 0, 3, '#ffd24a'); P.px(-1, -1, '#7a5a10'); P.px(1, -1, '#7a5a10'); P.px(-1, 1, '#7a5a10'); P.px(1, 1, '#7a5a10'); return; }
      if (e.kind === 'kitem' && e.draw && SPR[e.draw]) return SPR[e.draw](e.x, e.y - 10 + Math.round(Math.sin(t * 3) * 2), 2, t, e);
      return drawSparkle(e.x, e.y, t);
    }
    const name = e.draw || (e.enemy && ENEMIES[e.enemy].draw); if (!name || !SPR[name]) return;
    const s = e.scale || 2, hh = SPRH[name] || 10;
    if (!e.noShadow) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(e.x - 12, e.y - 4, 24, 4); }
    ctx.save(); if (e.type === 'enemy' && e.cool > 0) ctx.globalAlpha = 0.5;
    const o = Object.assign({ calm: e.type === 'boss' && this.f[e.boss] === 'spared' }, e.o ? e.o(this.f, this, e) : {});
    SPR[name](Math.round(e.x + (e.ox || 0)), Math.round(e.y - hh * s + (e.oy || 0)), s, t, o); ctx.restore();
  },
  drawDark(cx, cy) {
    const g = this.dkc || (this.dkc = mkCanvas(W, H)), d = g.getContext('2d');
    d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H); d.fillStyle = this.A.darkCol || 'rgba(3,5,14,0.9)'; d.fillRect(0, 0, W, H);
    d.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r) => { if (x < -r || y < -r || x > W + r || y > H + r) return; const gr = d.createRadialGradient(x, y, r * 0.15, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = gr; d.fillRect(x - r, y - r, r * 2, r * 2); };
    hole(this.p.x - cx, this.p.y - 16 - cy, 100 + Math.sin(this.t * 7) * 3);
    if (this.titaShow) hole(this.tita.x - cx, this.tita.y - cy, 46);
    const x0 = Math.max(0, Math.floor(cx / TS) - 4), x1 = Math.min(this.mw - 1, Math.floor((cx + W) / TS) + 4), y0 = Math.max(0, Math.floor(cy / TS) - 4), y1 = Math.min(this.mh - 1, Math.floor((cy + H) / TS) + 4);
    if (!this.A.noPoleLight) for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (this.map[ty][tx] === '|') hole(tx * TS + 16 - cx, ty * TS - 10 - cy, 120 + Math.sin(this.t * 5 + tx) * 4);
    for (const e of this.ents) {
      if (e.type === 'save') hole(e.x - cx, e.y - 14 - cy, 100);
      if (e.type === 'pickup' && (e.kind === 'mem' || e.kind === 'page')) hole(e.x - cx, e.y - 10 - cy, 30);
      if (e.type === 'boss') hole(e.x - cx, e.y - 30 - cy, 70);
      if (e.type === 'lamp' && this.lampLit(e)) hole(e.x - cx, e.y - 50 - cy, e.radius || 150);
      if (e.light) hole(e.x - cx, e.y - 20 - cy, e.light);
    }
    ctx.drawImage(g, 0, 0);
  }
};
