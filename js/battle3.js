'use strict';
// ================= BATALHA 3.0: ataques combinados, chefes mais difíceis e a fase 2 do Pêndulo =================
// mistura dois ataques num só (cada um com seu próprio relógio interno)
function mixPat(a, b, o = {}) {
  const A = PAT[a], Bp = PAT[b];
  return {
    dur: o.dur || Math.max(A.dur, Bp.dur), box: o.box || A.box, mode: o.mode || A.mode || Bp.mode, soulAt: o.soulAt || A.soulAt,
    start(B) { const pa = {}, pb = {}; B.pv = pa; if (A.start) A.start(B); B.pv = pb; if (Bp.start) Bp.start(B); B.pv = { pa, pb }; },
    tick(B, dt, t) { const pv = B.pv, d0 = B.diff; B.diff = d0 * (o.ka || 0.78); B.pv = pv.pa; A.tick(B, dt, t); B.diff = d0 * (o.kb || 0.72); B.pv = pv.pb; Bp.tick(B, dt, t); B.diff = d0; B.pv = pv; }
  };
}
Object.assign(PAT, {
  agulhaFinal: mixPat('needleRain', 'pinSpiral', { dur: 9, ka: 0.7, kb: 0.8 }),
  djMix: mixPat('eqBars', 'djNotes', { dur: 9 }),
  djFinale: mixPat('vinyl', 'staticBurst', { dur: 9, mode: 'wind', kb: 0.8 }),
  sombraMix: mixPat('rainSlant', 'lightning', { dur: 9, mode: 'dark' }),
  sombraFinal: mixPat('umbrellaSpin', 'tearRing', { dur: 10, mode: 'dark', ka: 0.8, kb: 0.85 }),
  molaFinal: mixPat('springBounce', 'confetti', { dur: 9 }),
  tracaMix: mixPat('mothSwarm', 'dustLetters', { dur: 9 }),
  tracaFinal: mixPat('bookStorm', 'tracaDark', { dur: 10, mode: 'dark', ka: 0.75, kb: 0.85 }),
  p2Storm: mixPat('clockHands', 'numerals', { dur: 10, ka: 0.95, kb: 0.8 }),
  p2Swing: mixPat('pendulumSwing', 'gearRoll', { dur: 10, mode: 'wind', kb: 0.75 }),
  // o tempo para... e volta pra trás: tudo que passou por você volta de novo
  p2Rewind: { dur: 10, box: [220, 180], tick(B, dt, t) {
    const b = B.boxT, pv = B.pv, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    if (!pv.freeze) for (let i = every(B, 'a', 0.3 / B.diff); i--;) { const a = Math.random() * Math.PI * 2, R = 150; B.add({ x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, vx: -Math.cos(a) * 95 * B.diff + U.rand(-20, 20), vy: -Math.sin(a) * 95 * B.diff + U.rand(-20, 20), r: 7, d: 'numeral', txt: U.pick(ROMAN), life: 8, keep: true }); }
    for (let i = every(B, 'f', 2.4); i--;) { pv.freeze = 0.7; Sound.sfx('tick'); B.flash = 0.35; for (const o of B.bullets) { o.svx = o.vx; o.svy = o.vy; o.vx = o.vy = 0; } }
    if (pv.freeze) { pv.freeze -= B.dt; if (pv.freeze <= 0) { pv.freeze = 0; Sound.sfx('bell'); for (const o of B.bullets) if (o.svx != null) { o.vx = -o.svx * 1.35; o.vy = -o.svy * 1.35; o.svx = null; } } }
  } }
});
ENEMIES.agulha.patterns = ['needleRain', 'threadSweep', 'pinSpiral', 'stitch', 'agulhaMix', 'agulhaFinal'];
ENEMIES.dj.patterns = ['eqBars', 'djNotes', 'vinyl', 'djMix', 'staticBurst', 'djFinale'];
ENEMIES.sombrinha.patterns = ['rainSlant', 'umbrellaSpin', 'sombraMix', 'lightning', 'tearRing', 'sombraFinal'];
ENEMIES.mola.patterns = ['springBounce', 'jackPop', 'confetti', 'molaMix', 'molaFinal'];
ENEMIES.traca.patterns = ['mothSwarm', 'bookStorm', 'tracaMix', 'dustLetters', 'tracaDark', 'tracaFinal'];
ENEMIES.agulha.hp = 150; ENEMIES.dj.hp = 180; ENEMIES.sombrinha.hp = 200; ENEMIES.mola.hp = 210; ENEMIES.traca.hp = 240; ENEMIES.pendulo.hp = 340;

// Pêndulo: fase 2, quando você chega perto de convencer (ou de quebrar) ele
const PEND = ENEMIES.pendulo;
const pendP1 = PEND.pattern;
PEND.pattern = B => B.p2 ? ['p2Storm', 'p2Rewind', 'p2Swing', 'midnight', 'p2Rewind', 'p2Storm'][B.turn % 6] : pendP1(B);
PEND.phase2 = B => {
  B.say(['• O Pêndulo para no meio do balanço.', '• ...', '• Os ponteiros começam a girar AO CONTRÁRIO.', '• "SE VOCÊ NÃO DEIXA O TEMPO PARAR..."', '• "...EU FAÇO ELE VOLTAR!"'], () => {
    B.bg = '#2a0a2a'; B.diff = Math.min(B.maxDiff + 0.1, B.diff + 0.12); B.maxDiff += 0.1; FX.shake(6, 0.6); Sound.sfx('bell'); Sound.play('boss5'); B.toMenu();
  });
};
PEND.acts.splice(2, 0, { n: 'Mostrar o álbum', fn: B => {
  const n = (Save.d.retratos || []).length; if (B.uses('album')) return ['• Ele já viu o álbum. Mas olha de novo, de canto de olho.'];
  B.addCalm(n * 3); return ['• Você abre o Álbum da Vó, página por página.', `• ${n} retrato${n === 1 ? '' : 's'}. Uma vida inteira em papel.`, n >= 9 ? '• "...Eu estava na parede da sala em todas essas fotos. Eu VI tudo isso."' : '• O Pêndulo desvia o olhar.'];
} });
