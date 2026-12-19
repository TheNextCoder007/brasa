'use strict';
// ================= NUVEM (Supabase) + SAVE =================
// ERA: o jogo foi refeito na 1.0 (as versões de teste iam até a 0.5.2). Saves e conquistas de antes dela não valem mais (são apagados/ignorados uma vez).
const SAVE_ERA = 3;
try {
  if (localStorage.getItem('brasa_era') !== String(SAVE_ERA)) {
    for (const k of Object.keys(localStorage)) if (k.startsWith('brasa_save_') || k === 'brasa_ach') localStorage.removeItem(k);
    localStorage.setItem('brasa_era', String(SAVE_ERA));
  }
} catch (e) { }
const Cloud = {
  sb: null, user: null, ready: false,
  init() {
    try {
      const C = window.BRASA_CONFIG || {};
      if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY || !window.supabase) return;
      this.sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
      this.ready = true;
      this.sb.auth.getSession().then(({ data }) => { this.user = (data && data.session && data.session.user) || null; if (Game.scene && Game.scene.refresh) Game.scene.refresh(); });
      this.sb.auth.onAuthStateChange((ev, s) => { this.user = (s && s.user) || null; if (ev === 'PASSWORD_RECOVERY') setTimeout(() => Account.openRecovery(), 0); });
    } catch (e) { console.warn('Nuvem indisponível', e); this.ready = false; }
  },
  err(e) {
    const m = (e && e.message) || String(e);
    if (/Invalid login/i.test(m)) return 'E-mail ou senha errados.';
    if (/already registered|already been registered/i.test(m)) return 'Esse e-mail já tem conta. Tente ENTRAR.';
    if (/at least 6/i.test(m)) return 'A senha precisa ter pelo menos 6 caracteres.';
    if (/not confirmed/i.test(m)) return 'Confirme seu e-mail primeiro (veja a caixa de entrada).';
    if (/valid email|invalid format/i.test(m)) return 'Esse e-mail não parece válido.';
    if (/rate limit|too many/i.test(m)) return 'Muitas tentativas. Espere um pouquinho.';
    if (/fetch|network/i.test(m)) return 'Sem conexão com a nuvem.';
    if (/expired|invalid.*(token|otp)|otp.*invalid|token.*invalid/i.test(m)) return 'Código errado ou vencido. Peça outro em REENVIAR.';
    if (/different from the old|should be different/i.test(m)) return 'A senha nova tem que ser diferente da antiga.';
    if (/security purposes|after \d+ seconds/i.test(m)) return 'Espere um minutinho antes de pedir outro código.';
    return m;
  },
  async signUp(email, pw) { const { data, error } = await this.sb.auth.signUp({ email, password: pw }); if (error) throw error; if (data.session) this.user = data.user; return !!data.session; },
  async signIn(email, pw) { const { data, error } = await this.sb.auth.signInWithPassword({ email, password: pw }); if (error) throw error; this.user = data.user; },
  async sendReset(email) { const { error } = await this.sb.auth.resetPasswordForEmail(email); if (error) throw error; },
  async finishReset(email, code, pw) {
    const { data, error } = await this.sb.auth.verifyOtp({ email, token: code, type: 'recovery' }); if (error) throw error;
    this.user = data.user;
    const r = await this.sb.auth.updateUser({ password: pw }); if (r.error) throw r.error;
  },
  async signOut() { try { await this.sb.auth.signOut(); } catch (e) { } this.user = null; },
  async pull() {
    if (!this.user) return null;
    const { data, error } = await this.sb.from('saves').select('data').eq('user_id', this.user.id).maybeSingle();
    if (error) throw error; const d = data ? data.data : null; return d && d.era === SAVE_ERA ? d : null;
  },
  async push(d) {
    if (!this.user) return;
    const { error } = await this.sb.from('saves').upsert({ user_id: this.user.id, data: d, updated_at: new Date().toISOString() });
    if (error) throw error;
  }
};

const LV_EXP = [0, 0, 10, 30, 60, 110, 180, 260, 1e9];
function stats(d) { return { maxhp: 16 + 4 * d.lv, atk: 6 + 2 * d.lv, def: Math.floor((d.lv - 1) / 2) }; }

const Save = {
  d: null,
  key(uid) { return 'brasa_save_' + (uid || (Cloud.user ? Cloud.user.id : 'guest')); },
  fresh(name) { return { v: 3, era: SAVE_ERA, name, area: 'sotao', sx: null, sy: null, lv: 1, exp: 0, hp: 20, items: ['paodequeijo', 'guarana'], mems: [], flags: {}, kills: 0, spares: 0, time: 0, savedAt: 0, ending: null, gold: 0, keys: [], pages: [] }; },
  norm(d) { if (!d) return d; d.gold = d.gold || 0; d.keys = d.keys || []; d.pages = d.pages || []; d.flags = d.flags || {}; d.items = d.items || []; d.mems = d.mems || []; if ((d.v || 1) < 3 && typeof migrate3 === 'function') migrate3(d); d.retratos = d.retratos || []; if (!AREAS[d.area]) { d.area = 'sotao'; d.sx = d.sy = null; } return d; },
  readLocal(k) { try { const d = JSON.parse(localStorage.getItem(k || this.key())); return d && d.era === SAVE_ERA ? d : null; } catch (e) { return null; } },
  writeLocal(d) { try { localStorage.setItem(this.key(), JSON.stringify(d)); } catch (e) { } },
  async best() {
    let local = this.readLocal(), cloud = null;
    if (Cloud.user) {
      try { cloud = await Cloud.pull(); } catch (e) { console.warn(e); }
      if (!cloud && !local) local = this.readLocal('brasa_save_guest'); // adota o save de convidado
    }
    if (cloud && (!local || (cloud.savedAt || 0) >= (local.savedAt || 0))) return cloud;
    return local;
  },
  async commit() {
    const d = this.d; d.savedAt = Date.now();
    const copy = JSON.parse(JSON.stringify(d));
    this.writeLocal(copy);
    if (Cloud.user) { try { await Cloud.push(copy); return 'cloud'; } catch (e) { console.warn(e); return 'fail'; } }
    return 'local';
  },
  gainExp(n) {
    const d = this.d; d.exp += n; let up = false;
    while (d.lv < 7 && d.exp >= LV_EXP[d.lv + 1]) { d.lv++; d.hp += 4; up = true; }
    return up;
  }
};

// ---------- painel de conta (HTML por cima do canvas)
const Account = {
  isOpen: false,
  el: id => document.getElementById(id),
  open() {
    this.isOpen = true; Input.block = true; Input.clear();
    this.el('acc').classList.remove('hidden'); this.el('accMsg').textContent = '';
    this.render();
    if (!TOUCH) setTimeout(() => { const f = Cloud.user ? this.el('accClose') : (Cloud.ready ? this.el('accEmail') : this.el('accClose')); f && f.focus(); }, 30);
  },
  close() {
    this.isOpen = false; this.el('acc').classList.add('hidden'); Input.clear();
    setTimeout(() => { Input.block = false; }, 60);
    if (Game.scene && Game.scene.refresh) Game.scene.refresh();
    canvas.focus && canvas.focus();
  },
  render() {
    const st = this.el('accStatus');
    if (!Cloud.ready) {
      st.innerHTML = 'A nuvem ainda não foi configurada neste jogo.<br>Seu progresso fica salvo <b>neste navegador</b>.<br><br>(Quem cuida do jogo: veja o LEIA-ME.md.)';
      this.el('accForm').classList.add('hidden'); this.el('accLogged').classList.add('hidden'); return;
    }
    if (Cloud.user && this.mode !== 'newpw') {
      st.innerHTML = 'Conectado como<br><b style="color:#fff">' + escapeHtml(Cloud.user.email || '') + '</b><br>Seus saves vão pra nuvem automaticamente.';
      this.el('accForm').classList.add('hidden'); this.el('accReset').classList.add('hidden'); this.el('accLogged').classList.remove('hidden');
    } else if (this.mode === 'reset' || this.mode === 'newpw') {
      const np = this.mode === 'newpw';
      st.innerHTML = np ? 'Escolha sua senha nova.' : 'Mandamos um e-mail pra<br><b style="color:#fff">' + escapeHtml(this.el('accEmail').value.trim()) + '</b><br>Se vier um código, digite aqui. Se vier um link, toque nele. Olhe também no spam.';
      for (const id of ['accCode', 'accCodeL', 'accResend']) this.el(id).classList.toggle('hidden', np);
      this.el('accForm').classList.add('hidden'); this.el('accLogged').classList.add('hidden'); this.el('accReset').classList.remove('hidden');
    } else {
      st.innerHTML = 'Entre ou crie uma conta pra guardar o progresso na nuvem e continuar em qualquer lugar.';
      this.el('accForm').classList.remove('hidden'); this.el('accLogged').classList.add('hidden'); this.el('accReset').classList.add('hidden');
    }
  },
  openRecovery() { this.mode = 'newpw'; this.msg(''); if (!this.isOpen) this.open(); else this.render(); setTimeout(() => this.el('accNew').focus(), 50); },
  busy(b) { for (const id of ['accIn', 'accUp', 'accSync', 'accOut', 'accForgot', 'accResetGo', 'accResend', 'accResetBack']) this.el(id).disabled = b; },
  msg(m) { this.el('accMsg').textContent = m; },
  async act(kind) {
    const email = this.el('accEmail').value.trim(), pw = this.el('accPass').value;
    this.busy(true); this.msg('...');
    try {
      if (kind === 'in') { await Cloud.signIn(email, pw); this.msg('Bem-vindo(a) de volta!'); }
      else if (kind === 'up') { const logged = await Cloud.signUp(email, pw); this.msg(logged ? 'Conta criada! Você já está conectado(a).' : 'Conta criada! Confirme pelo link que chegou no seu e-mail e depois ENTRE.'); }
      else if (kind === 'forgot' || kind === 'resend') {
        if (!/.+@.+\..+/.test(email)) { this.msg('Escreva seu e-mail no campo de cima primeiro.'); this.mode = null; }
        else { await Cloud.sendReset(email); this.mode = 'reset'; this.msg(kind === 'resend' ? 'Código novo enviado!' : ''); setTimeout(() => this.el('accCode').focus(), 30); }
      }
      else if (kind === 'reset' && this.mode === 'newpw') {
        const np = this.el('accNew').value;
        if (np.length < 6) this.msg('A senha nova precisa ter pelo menos 6 caracteres.');
        else { const r = await Cloud.sb.auth.updateUser({ password: np }); if (r.error) throw r.error; this.mode = null; this.el('accNew').value = ''; this.msg('Senha trocada! Você já está conectado(a).'); }
      }
      else if (kind === 'reset') {
        const code = this.el('accCode').value.replace(/\D/g, ''), np = this.el('accNew').value;
        if (code.length < 6) this.msg('Digite o código que chegou no e-mail.');
        else if (np.length < 6) this.msg('A senha nova precisa ter pelo menos 6 caracteres.');
        else { await Cloud.finishReset(email, code, np); this.mode = null; this.el('accCode').value = this.el('accNew').value = ''; this.msg('Senha trocada! Você já está conectado(a).'); }
      }
      else if (kind === 'out') { await Cloud.signOut(); this.msg('Você saiu da conta.'); }
      else if (kind === 'sync') {
        const d = Save.readLocal() || Save.readLocal('brasa_save_guest');
        if (!d) this.msg('Não há save neste aparelho para enviar.');
        else { await Cloud.push(d); Save.writeLocal(d); this.msg('Save enviado pra nuvem! ☁'); }
      }
    } catch (e) { this.msg(Cloud.err(e)); }
    this.busy(false); this.render();
  },
  bind() {
    this.el('accIn').onclick = () => this.act('in');
    this.el('accUp').onclick = () => this.act('up');
    this.el('accOut').onclick = () => this.act('out');
    this.el('accSync').onclick = () => this.act('sync');
    this.el('accClose').onclick = () => this.close();
    this.el('accForgot').onclick = () => this.act('forgot');
    this.el('accResend').onclick = () => this.act('resend');
    this.el('accResetGo').onclick = () => this.act('reset');
    this.el('accResetBack').onclick = () => { this.mode = null; this.msg(''); this.render(); };
    this.el('acc').addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); this.close(); }
      if (e.key === 'Enter' && (e.target.id === 'accEmail' || e.target.id === 'accPass')) { e.preventDefault(); this.act('in'); }
      if (e.key === 'Enter' && (e.target.id === 'accCode' || e.target.id === 'accNew')) { e.preventDefault(); this.act('reset'); }
      e.stopPropagation();
    });
  }
};
function escapeHtml(s) { return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
