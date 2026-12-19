'use strict';
// ================= ÁUDIO: sintetizador chiptune + trilha original =================
const NI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const mf = m => 440 * Math.pow(2, (m - 69) / 12);
function nm(n) { const m = /^([A-G])([#b]?)(-?\d)$/.exec(n); if (!m) return null; return (+m[3] + 1) * 12 + NI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }
// "C5:4 r:2 E5:2" -> eventos (passos de 1/16)
function seq(str) {
  const ev = []; let s = 0;
  for (const tok of str.trim().split(/\s+/)) {
    if (!tok || tok === '|') continue;
    const [n, l0] = tok.split(':'); const l = l0 ? parseFloat(l0) : 1;
    if (n !== 'r') { if ('ksho'.includes(n)) ev.push({ s, d: n, l }); else ev.push({ s, m: nm(n), l }); }
    s += l;
  }
  return { ev, len: s };
}
const CQ = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], dim: [0, 3, 6], sus: [0, 5, 7], maj7: [0, 4, 7, 11] };
function chord(name, oct) { const m = /^([A-G])([#b]?)(.*)$/.exec(name); const root = (oct + 1) * 12 + NI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); return (CQ[m[3]] || CQ['']).map(i => root + i); }
function arp(chords, per, oct, step, order) {
  const ev = [];
  chords.forEach((c, i) => { const ns = chord(c, oct); ns.push(ns[0] + 12); for (let s = 0, k = 0; s < per; s += step, k++) ev.push({ s: i * per + s, m: ns[order[k % order.length] % ns.length], l: step }); });
  return { ev, len: chords.length * per };
}
function bass(chords, per, oct, rh) {
  const ev = [];
  chords.forEach((c, i) => { const root = chord(c, oct)[0]; let s = 0; while (s < per) { for (const [off, l] of rh) { if (s >= per) break; if (off !== null) ev.push({ s: i * per + s, m: root + off, l }); s += l; } } });
  return { ev, len: chords.length * per };
}
function rep(str, n) { return Array(n).fill(str).join(' '); }
function ch(w, v, sq, o = {}) { const map = {}; for (const e of sq.ev) (map[e.s] || (map[e.s] = [])).push(e); return { w, v, len: sq.len, map, env: o.env, gate: o.gate }; }

const TRACKS = {};
(function buildTracks() {
  const T = (bpm, chs) => ({ bpm, chs });
  // --- TEMA (título)
  const tC = ['Am', 'F', 'C', 'G', 'Am', 'F', 'G', 'E'];
  const tLead = 'E5:4 D5:2 C5:2 B4:4 C5:2 D5:2 | C5:6 A4:2 r:4 E4:2 A4:2 | G4:4 C5:2 E5:2 D5:4 C5:2 B4:2 | B4:8 r:4 G4:2 B4:2 | A5:4 G5:2 E5:2 C5:4 D5:2 E5:2 | F5:6 E5:2 C5:4 A4:4 | B4:4 C5:2 D5:2 E5:4 D5:2 B4:2 | G#4:8 B4:4 E5:4';
  TRACKS.title = T(80, [ch('p25', .09, seq(tLead)), ch('p12', .045, arp(tC, 16, 4, 1, [0, 1, 2, 3, 2, 1]), { env: 'pluck' }), ch('tri', .16, bass(tC, 16, 2, [[0, 6], [0, 2], [7, 4], [0, 4]]))]);
  // --- final / créditos (mesmo tema em maior)
  const eC = ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'C'];
  TRACKS.ending = T(76, [ch('p25', .08, seq('E5:4 D5:2 C5:2 D5:4 G4:4 | C5:4 E5:2 G5:2 A5:8 | G5:4 E5:2 C5:2 F5:4 E5:2 D5:2 | C5:12 r:4 | E5:4 D5:2 C5:2 D5:4 G5:4 | A5:4 G5:2 E5:2 C6:8 | A5:4 G5:2 F5:2 E5:4 D5:4 | C5:16')), ch('p12', .04, arp(eC, 16, 4, 2, [0, 1, 2, 3]), { env: 'pluck' }), ch('tri', .15, bass(eC, 16, 2, [[0, 8], [7, 8]]))]);
  // --- sótão
  const aC = ['C', 'Em', 'F', 'G'];
  TRACKS.attic = T(92, [ch('tri', .11, seq('E5:2 G5:2 C6:4 B5:2 G5:2 E5:4 | A5:2 G5:2 E5:4 D5:4 r:4 | F5:2 A5:2 C6:4 A5:2 F5:2 E5:4 | D5:2 E5:2 G5:4 r:8')), ch('p12', .035, arp(aC, 16, 4, 2, [0, 1, 2, 1]), { env: 'pluck' }), ch('tri', .12, bass(aC, 16, 2, [[0, 4], [null, 4], [7, 4], [null, 4]]))]);
  // --- costuraria
  const sC = ['F', 'Dm', 'Bb', 'C'];
  TRACKS.sew = T(112, [ch('p25', .075, seq('F5:1 r:1 A5:1 r:1 C6:2 A5:2 G5:2 F5:2 E5:2 F5:2 | D5:2 F5:2 A5:4 G5:2 F5:2 D5:4 | Bb4:2 D5:2 F5:2 Bb5:2 A5:2 G5:2 F5:4 | E5:2 G5:2 C6:4 Bb5:2 A5:2 G5:4')), ch('p12', .035, arp(sC, 16, 4, 2, [0, 1, 2, 1]), { env: 'pluck' }), ch('tri', .14, bass(sC, 16, 2, [[0, 2], [null, 2], [7, 2], [null, 2]])), ch('drum', .1, seq(rep('k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:2', 4)))]);
  // --- estação
  const rC = ['Dm', 'Bb', 'Gm', 'A'];
  const rLead = 'A4:2 D5:2 r:1 F5:1 E5:2 D5:2 C5:2 A4:4 | Bb4:2 D5:2 F5:3 G5:1 F5:2 D5:2 Bb4:4 | G4:2 Bb4:2 D5:2 G5:2 F5:2 E5:2 D5:4 | C#5:4 E5:4 A5:6 r:2';
  const rBass = [[0, 3], [12, 1], [null, 2], [0, 2], [3, 2], [null, 2], [7, 2], [10, 2]];
  TRACKS.radio = T(118, [ch('p50', .06, seq(rLead)), ch('tri', .15, bass(rC, 16, 2, rBass)), ch('p12', .03, arp(rC, 16, 4, 4, [0, 1, 2, 1]), { env: 'pluck' }), ch('drum', .1, seq(rep('k:2 h:1 h:1 s:2 h:2 k:1 k:1 h:2 s:2 h:2', 4)))]);
  // --- beco da chuva
  const bC = ['Dm', 'Gm', 'C', 'F', 'Bb', 'Gm', 'A', 'A'];
  const bLead = 'D5:6 F5:2 E5:4 D5:4 | Bb4:8 A4:4 G4:4 | C5:6 E5:2 G5:4 E5:4 | F5:12 r:4 | D5:6 C5:2 Bb4:4 D5:4 | G5:8 F5:4 E5:4 | E5:6 C#5:2 A4:8 | r:16';
  TRACKS.rain = T(70, [ch('sine', .1, seq(bLead)), ch('tri', .05, arp(bC, 16, 4, 2, [0, 1, 2, 3, 2, 1, 2, 1]), { env: 'pluck' }), ch('tri', .12, bass(bC, 16, 2, [[0, 16]])), ch('drum', .05, seq(rep('h:4 h:4 h:4 h:2 h:2', 8)))]);
  // --- torre do relógio
  const cC = ['Em', 'C', 'Am', 'B'];
  TRACKS.clock = T(100, [ch('p25', .06, seq('B4:2 E5:2 G5:2 B5:2 A5:4 G5:4 | E5:2 G5:2 C6:4 B5:4 G5:4 | A5:2 E5:2 C5:4 A4:4 C5:4 | B4:4 D#5:4 F#5:4 B5:4')), ch('p12', .03, arp(cC, 16, 4, 2, [0, 2, 1, 2]), { env: 'pluck' }), ch('tri', .13, bass(cC, 16, 2, [[0, 4], [7, 4], [0, 4], [7, 4]])), ch('drum', .07, seq(rep('k:4 h:4 o:4 h:4', 4)))]);
  // --- batalha comum
  const btC = ['Am', 'Am', 'F', 'G'];
  TRACKS.battle = T(140, [ch('p25', .07, seq('A4:1 A4:1 C5:2 E5:2 A5:2 G5:2 E5:2 C5:2 D5:2 | E5:2 E5:1 E5:1 D5:2 C5:2 B4:2 C5:2 A4:4 | F4:2 A4:2 C5:2 F5:2 E5:2 C5:2 A4:4 | G4:2 B4:2 D5:2 G5:2 F5:2 D5:2 B4:4')), ch('p12', .03, arp(btC, 16, 5, 1, [0, 1, 2, 1]), { env: 'pluck' }), ch('tri', .15, bass(btC, 16, 2, [[0, 2], [12, 2]])), ch('drum', .11, seq(rep('k:2 h:2 s:2 h:2 k:2 h:2 s:2 h:1 h:1', 4)))]);
  // --- chefe 1 (Dona Agulha)
  const b1C = ['Cm', 'Ab', 'Bb', 'G'];
  TRACKS.boss1 = T(150, [ch('p25', .075, seq('C5:2 Eb5:2 G5:2 C6:2 Bb5:2 G5:2 Eb5:2 G5:2 | Ab5:4 G5:2 Eb5:2 C5:4 Eb5:4 | Bb4:2 D5:2 F5:2 Bb5:2 Ab5:2 F5:2 D5:4 | B4:4 D5:4 G5:4 B5:4')), ch('p12', .035, arp(b1C, 16, 4, 1, [0, 1, 2, 3]), { env: 'pluck' }), ch('tri', .16, bass(b1C, 16, 2, [[0, 1], [null, 1], [0, 1], [12, 1]])), ch('drum', .12, seq(rep('k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:2', 4)))]);
  // --- chefe 2 (DJ Estática)
  TRACKS.boss2 = T(138, [ch('saw', .045, seq(rLead)), ch('p25', .035, seq(rLead.replace(/(\d):/g, (m, d) => m))), ch('tri', .17, bass(rC, 16, 2, rBass)), ch('p12', .03, arp(rC, 16, 5, 1, [0, 1, 2, 3]), { env: 'pluck' }), ch('drum', .13, seq(rep('k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:1 h:1', 4)))]);
  // --- chefe 3 (Sombrinha)
  TRACKS.boss3 = T(126, [ch('p25', .07, seq(bLead)), ch('sine', .05, seq(bLead)), ch('p12', .035, arp(bC, 16, 4, 1, [0, 1, 2, 3, 2, 1]), { env: 'pluck' }), ch('tri', .15, bass(bC, 16, 2, [[0, 2], [0, 2], [12, 2], [0, 2]])), ch('drum', .1, seq(rep('k:4 h:2 h:2 s:4 h:2 h:2', 8)))]);
  // --- chefe final (Pêndulo)
  const fC = ['Em', 'C', 'D', 'B', 'Em', 'C', 'Am', 'B'];
  TRACKS.final = T(160, [ch('p25', .075, seq('E5:2 G5:2 B5:2 E6:2 D6:2 B5:2 G5:2 B5:2 | C6:4 B5:2 G5:2 E5:4 G5:4 | D5:2 F#5:2 A5:2 D6:2 C6:2 A5:2 F#5:4 | D#5:4 F#5:4 B5:8 | E5:2 B4:2 E5:2 G5:2 F#5:2 E5:2 D5:2 E5:2 | C5:4 E5:4 G5:4 C6:4 | A5:4 G5:2 E5:2 C5:4 E5:4 | D#5:2 F#5:2 A5:2 B5:2 D#6:8')), ch('p12', .035, arp(fC, 16, 4, 1, [0, 1, 2, 3, 2, 1]), { env: 'pluck' }), ch('tri', .17, bass(fC, 16, 2, [[0, 1], [null, 1], [12, 1], [0, 1]])), ch('drum', .13, seq(rep('k:2 h:1 h:1 s:2 h:2 k:2 k:1 h:1 s:2 o:2', 8)))]);
  // --- vila (praça, forró de cidade pequena)
  const vC = ['G', 'C', 'D', 'G', 'Em', 'C', 'D', 'D'];
  TRACKS.vila = T(116, [ch('p25', .07, seq('D5:2 G5:2 B5:2 A5:2 G5:2 E5:2 D5:4 | E5:2 G5:2 C6:4 B5:2 A5:2 G5:4 | A5:2 F#5:2 D5:4 E5:2 F#5:2 A5:4 | G5:12 r:4 | B5:2 A5:2 G5:2 E5:2 G5:4 B5:4 | C6:2 B5:2 A5:2 G5:2 E5:4 C5:4 | D5:2 E5:2 F#5:2 G5:2 A5:4 F#5:4 | D5:8 r:8')), ch('p12', .03, arp(vC, 16, 4, 2, [0, 2, 1, 2]), { env: 'pluck' }), ch('tri', .14, bass(vC, 16, 2, [[0, 3], [7, 1], [12, 2], [7, 2]])), ch('drum', .07, seq(rep('k:3 h:1 s:2 k:2 k:2 h:2 s:2 h:2', 8)))]);
  // --- parque (valsinha de carrossel)
  const pC = ['F', 'C', 'C7', 'F', 'Bb', 'F', 'C7', 'F'];
  TRACKS.parque = T(132, [ch('p12', .07, seq('A5:6 G5:3 F5:3 | E5:6 G5:6 | Bb5:6 A5:3 G5:3 | A5:12 | D6:6 C6:3 Bb5:3 | A5:6 F5:6 | G5:3 A5:3 Bb5:3 G5:3 | F5:12')), ch('p25', .03, bass(pC, 12, 4, [[null, 3], [4, 3], [7, 3], [4, 3]]), { env: 'pluck' }), ch('tri', .14, bass(pC, 12, 2, [[0, 3], [null, 9]]))]);
  // --- quintal gelado
  const gC = ['Dmaj7', 'Bm7', 'Gmaj7', 'A'];
  TRACKS.gelo = T(84, [ch('sine', .09, seq('F#5:4 A5:4 C#6:4 A5:4 | D6:8 B5:8 | B5:4 D6:4 F#6:4 D6:4 | E6:8 C#6:4 r:4')), ch('tri', .04, arp(gC, 16, 5, 1, [0, 1, 2, 3, 2, 1]), { env: 'pluck' }), ch('tri', .1, bass(gC, 16, 2, [[0, 8], [7, 8]]))]);
  // --- biblioteca (sussurrada)
  const lC = ['Am', 'Dm', 'E', 'Am', 'F', 'Dm', 'E', 'E'];
  TRACKS.biblio = T(72, [ch('tri', .09, seq('A4:4 C5:4 E5:4 D5:4 | F5:6 E5:2 D5:8 | B4:4 D5:4 G#5:4 E5:4 | A5:12 r:4 | C6:4 A5:4 F5:4 A5:4 | D5:6 F5:2 A5:8 | G#5:4 B5:4 E5:4 D5:4 | B4:16')), ch('p12', .025, arp(lC, 16, 4, 2, [0, 1, 2, 1]), { env: 'pluck' }), ch('tri', .1, bass(lC, 16, 2, [[0, 16]]))]);
  // --- cozinha (agitada, panela no fogo)
  const kC = ['C', 'Am', 'Dm', 'G7'];
  TRACKS.cozinha = T(128, [ch('p25', .07, seq('C5:1 E5:1 G5:2 E5:2 C5:2 D5:2 F5:2 A5:4 | A5:2 G5:2 E5:2 C5:2 E5:4 r:4 | D5:2 F5:2 A5:2 D6:2 C6:2 A5:2 F5:4 | G5:2 B5:2 D6:4 B5:2 G5:2 F5:4')), ch('p12', .03, arp(kC, 16, 4, 1, [0, 1, 2, 1]), { env: 'pluck' }), ch('tri', .15, bass(kC, 16, 2, [[0, 2], [7, 2], [12, 2], [7, 2]])), ch('drum', .08, seq(rep('k:2 h:2 s:2 h:1 h:1', 8)))]);
  // --- quarto secreto (caixinha de música)
  const xC = ['C', 'Am', 'F', 'G'];
  TRACKS.segredo = T(66, [ch('sine', .08, seq('E6:4 D6:2 C6:2 G5:8 | A5:4 C6:2 E6:2 D6:8 | C6:4 A5:2 F5:2 A5:4 C6:4 | B5:8 D6:8')), ch('p12', .03, arp(xC, 16, 5, 2, [0, 1, 2, 3]), { env: 'pluck' })]);
  // --- chefe 4 (Seu Mola)
  const m4 = ['C', 'Ab', 'F', 'G'];
  TRACKS.boss4 = T(152, [ch('p25', .075, seq('G5:1 G5:1 C6:2 G5:2 E5:2 C5:2 E5:2 G5:4 | Ab5:2 C6:2 Eb6:2 C6:2 Ab5:4 G5:4 | F5:2 A5:2 C6:2 F6:2 E6:2 C6:2 A5:4 | G5:2 B5:2 D6:2 G6:2 F6:4 D6:4')), ch('p12', .035, arp(m4, 16, 5, 1, [0, 2, 1, 2]), { env: 'pluck' }), ch('tri', .16, bass(m4, 16, 2, [[0, 2], [12, 2], [7, 2], [12, 2]])), ch('drum', .12, seq(rep('k:2 h:1 h:1 s:2 h:2 k:2 k:2 s:2 o:2', 4)))]);
  // --- chefe 5 (Dona Traça)
  const m5 = ['Dm', 'Bb', 'C', 'A', 'Dm', 'Gm', 'A', 'A'];
  TRACKS.boss5 = T(132, [ch('tri', .1, seq('D5:4 F5:2 A5:2 D6:4 C6:4 | Bb5:4 A5:2 F5:2 D5:8 | C5:4 E5:2 G5:2 C6:4 Bb5:4 | A5:8 C#5:8 | D5:2 E5:2 F5:2 A5:2 D6:4 F6:4 | G5:4 Bb5:4 D6:8 | E5:2 G5:2 A5:4 C#6:4 E6:4 | A5:16')), ch('p12', .035, arp(m5, 16, 4, 1, [0, 1, 2, 3, 2, 1]), { env: 'pluck' }), ch('tri', .14, bass(m5, 16, 2, [[0, 4], [7, 2], [0, 2]])), ch('drum', .08, seq(rep('k:4 h:2 h:2 s:4 h:4', 8)))]);
  // --- game over
  TRACKS.gameover = T(60, [ch('tri', .12, seq('A4:4 G4:4 F4:4 E4:8 r:4 D4:4 E4:8 r:12')), ch('p12', .03, arp(['Am', 'F', 'E'], 16, 3, 4, [0, 1, 2]), { env: 'pluck' })]);
})();

const Sound = {
  ctx: null, out: null, mus: null, sfxG: null, waves: {}, noise: null, cur: null, curName: null, pending: null,
  vol: { music: 0.7, sfx: 0.8 },
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try { this.ctx = new AC(); } catch (e) { return; }
      const c = this.ctx;
      this.out = c.createGain(); this.out.gain.value = 0.9;
      const comp = c.createDynamicsCompressor(); this.out.connect(comp); comp.connect(c.destination);
      this.mus = c.createGain(); this.mus.connect(this.out);
      this.sfxG = c.createGain(); this.sfxG.connect(this.out);
      this.applyVol();
      for (const d of [0.125, 0.25, 0.5]) this.waves['p' + Math.round(d * 100)] = this.pulse(d);
      const len = c.sampleRate, b = c.createBuffer(1, len, c.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < len; i++) dd[i] = Math.random() * 2 - 1;
      this.noise = b;
      if (this.pending) { const p = this.pending; this.pending = null; this.curName = null; this.play(p); }
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  applyVol() { if (!this.ctx) return; this.mus.gain.value = this.vol.music * 0.6; this.sfxG.gain.value = this.vol.sfx * 0.75; },
  pulse(d) { const n = 40, re = new Float32Array(n), im = new Float32Array(n); for (let i = 1; i < n; i++) re[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * d); return this.ctx.createPeriodicWave(re, im); },
  osc(w, f, t, dur, v, dest, env, slide) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    if (this.waves[w]) o.setPeriodicWave(this.waves[w]); else o.type = w === 'tri' ? 'triangle' : w === 'saw' ? 'sawtooth' : w;
    o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.005);
    if (env === 'pluck') g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    else { g.gain.setValueAtTime(v, t + Math.max(0.006, dur - 0.03)); g.gain.linearRampToValueAtTime(0.0001, t + dur); }
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
  },
  nz(t, dur, v, dest, hp, lp) {
    const c = this.ctx, s = c.createBufferSource(); s.buffer = this.noise;
    const g = c.createGain(); let node = s;
    if (hp) { const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; node.connect(f); node = f; }
    if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; node.connect(f); node = f; }
    node.connect(g); g.connect(dest);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  },
  drum(d, t, v, dest) {
    if (d === 'k') this.osc('sine', 150, t, 0.16, v * 1.8, dest, 'pluck', 40);
    else if (d === 's') { this.nz(t, 0.13, v, dest, 1200); this.osc('tri', 200, t, 0.07, v * .6, dest, 'pluck', 120); }
    else if (d === 'h') this.nz(t, 0.035, v * .55, dest, 7000);
    else if (d === 'o') this.nz(t, 0.2, v * .35, dest, 5000);
  },
  play(name) {
    if (this.curName === name) return;
    this.stopMusic(0.2); this.curName = name;
    if (!this.ctx) { this.pending = name; return; }
    const tr = TRACKS[name]; if (!tr) return;
    const g = this.ctx.createGain(); g.gain.value = 1; g.connect(this.mus);
    this.cur = { tr, step: 0, next: this.ctx.currentTime + 0.06, g };
  },
  stopMusic(fade = 0.25) {
    if (this.cur && this.ctx) {
      const g = this.cur.g, t = this.ctx.currentTime;
      g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0.0001, t + fade);
      setTimeout(() => { try { g.disconnect(); } catch (e) { } }, (fade + 0.6) * 1000);
    }
    this.cur = null; this.curName = null; this.pending = null;
  },
  tick() {
    const c = this.cur; if (!c || !this.ctx) return;
    const now = this.ctx.currentTime, spb = 60 / c.tr.bpm / 4;
    if (c.next < now - 0.2) c.next = now + 0.05;
    while (c.next < now + 0.12) {
      for (const chn of c.tr.chs) {
        const evs = chn.map[c.step % chn.len];
        if (evs) for (const e of evs) {
          if (chn.w === 'drum') this.drum(e.d, c.next, chn.v, c.g);
          else this.osc(chn.w, mf(e.m), c.next, e.l * spb * (chn.gate || 0.9), chn.v, c.g, chn.env);
        }
      }
      c.step++; c.next += spb;
    }
  },
  voice(v) { if (!this.ctx) return; this.osc(v.w || 'p50', v.f * (1 + U.rand(-0.04, 0.04)), this.ctx.currentTime, 0.045, v.v || 0.1, this.sfxG); },
  sfx(n) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, d = this.sfxG;
    const arpS = (fs, w, gap, len, v) => fs.forEach((f, i) => this.osc(w, f, t + i * gap, len, v, d));
    switch (n) {
      case 'move': this.osc('p25', 880, t, 0.03, 0.07, d); break;
      case 'ok': this.osc('p25', 660, t, 0.05, 0.08, d); this.osc('p25', 990, t + 0.05, 0.06, 0.08, d); break;
      case 'back': this.osc('p25', 440, t, 0.05, 0.08, d); this.osc('p25', 330, t + 0.05, 0.06, 0.08, d); break;
      case 'hurt': this.nz(t, 0.2, 0.3, d, 300); this.osc('p50', 260, t, 0.25, 0.14, d, 'pluck', 70); break;
      case 'hit': this.nz(t, 0.2, 0.35, d, 600); this.osc('saw', 320, t, 0.22, 0.12, d, 'pluck', 50); break;
      case 'swing': this.nz(t, 0.18, 0.2, d, 2500); this.osc('saw', 180, t, 0.14, 0.06, d, 'pluck', 900); break;
      case 'miss': this.osc('tri', 300, t, 0.2, 0.12, d, 'pluck', 180); break;
      case 'spare': arpS([784, 988, 1175, 1568, 1976], 'p12', 0.06, 0.12, 0.08); break;
      case 'dust': this.nz(t, 1.1, 0.25, d, 0, 1800); this.osc('tri', 400, t, 0.8, 0.08, d, 'pluck', 60); break;
      case 'save': arpS([523, 659, 784, 1047], 'p25', 0.08, 0.14, 0.08); break;
      case 'heal': arpS([523, 784, 1047], 'tri', 0.07, 0.14, 0.14); break;
      case 'item': arpS([880, 1175, 1568], 'p25', 0.06, 0.1, 0.07); break;
      case 'enc': for (let i = 0; i < 3; i++) { this.osc('p50', 990, t + i * 0.14, 0.06, 0.09, d); this.osc('p50', 660, t + i * 0.14 + 0.06, 0.06, 0.09, d); } break;
      case 'break': this.osc('saw', 600, t, 0.35, 0.14, d, 'pluck', 60); this.nz(t, 0.3, 0.3, d, 800); break;
      case 'shard': this.nz(t, 0.5, 0.25, d, 1500); arpS([1200, 900, 700, 500], 'p12', 0.05, 0.08, 0.05); break;
      case 'lvl': arpS([523, 659, 784, 1047, 1319], 'p25', 0.07, 0.12, 0.08); break;
      case 'tick': this.nz(t, 0.025, 0.12, d, 4000); this.osc('sine', 1800, t, 0.03, 0.05, d, 'pluck'); break;
      case 'thunder': this.nz(t, 1.4, 0.5, d, 0, 500); this.nz(t, 0.2, 0.3, d, 2000); break;
      case 'bell': this.osc('sine', 523, t, 1.6, 0.16, d, 'pluck'); this.osc('sine', 1046, t, 1.0, 0.07, d, 'pluck'); this.osc('tri', 1568, t, 0.6, 0.04, d, 'pluck'); break;
      case 'door': this.osc('tri', 140, t, 0.3, 0.16, d, 'pluck', 70); this.nz(t, 0.25, 0.15, d, 0, 900); break;
      case 'zap': this.osc('saw', 1400, t, 0.14, 0.06, d, 'pluck', 200); this.nz(t, 0.1, 0.12, d, 3000); break;
      case 'warn': this.osc('p50', 1200, t, 0.04, 0.05, d); this.osc('p50', 1200, t + 0.08, 0.04, 0.05, d); break;
      case 'thud': this.osc('sine', 120, t, 0.25, 0.3, d, 'pluck', 40); this.nz(t, 0.15, 0.2, d, 0, 600); break;
      case 'flame': this.nz(t, 0.3, 0.25, d, 1500); this.osc('saw', 300, t, 0.2, 0.05, d, 'pluck', 900); break;
      case 'spark': this.osc('sine', 1500, t, 0.08, 0.08, d, 'pluck'); this.osc('sine', 2000, t + 0.05, 0.08, 0.06, d, 'pluck'); break;
      case 'pop': this.osc('sine', 900, t, 0.06, 0.12, d, 'pluck', 300); this.nz(t, 0.04, 0.15, d, 2000); break;
      case 'boing': this.osc('tri', 200, t, 0.3, 0.14, d, 'pluck', 700); break;
      case 'push': this.nz(t, 0.12, 0.15, d, 0, 500); this.osc('tri', 90, t, 0.1, 0.12, d, 'pluck', 60); break;
      case 'slide': this.nz(t, 0.25, 0.08, d, 3000); this.osc('sine', 1400, t, 0.2, 0.03, d, 'pluck', 900); break;
      case 'switch': this.osc('p50', 1200, t, 0.03, 0.08, d); this.osc('p25', 600, t + 0.03, 0.05, 0.08, d); break;
      case 'solve': arpS([523, 659, 784, 1047, 784, 1047, 1319], 'p25', 0.07, 0.12, 0.08); break;
      case 'coin': this.osc('p25', 988, t, 0.06, 0.08, d); this.osc('p25', 1319, t + 0.06, 0.16, 0.08, d, 'pluck'); break;
      case 'wrong': this.osc('p50', 200, t, 0.12, 0.1, d); this.osc('p50', 150, t + 0.12, 0.2, 0.1, d); break;
      case 'type': this.osc('p25', 700, t, 0.03, 0.05, d); break;
    }
  }
};
