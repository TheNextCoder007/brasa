'use strict';
// ================= LOOP PRINCIPAL =================
function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  const k = s >= 1 ? Math.max(1, Math.floor(s * 4) / 4) : s;
  canvas.style.width = Math.floor(W * k) + 'px'; canvas.style.height = Math.floor(H * k) + 'px';
}
addEventListener('resize', fit); fit();

// controles de toque
document.querySelectorAll('#touch .tb').forEach(b => {
  const k = b.dataset.k;
  const on = e => { e.preventDefault(); Sound.unlock(); Input.press(k); };
  const off = e => { e.preventDefault(); Input.release(k); };
  b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
});
canvas.addEventListener('pointerdown', () => { Sound.unlock(); if (Game.scene === Boot) Boot.clicked = true; });

loadOpts();
// app instalável (PWA)
addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.__installPrompt = e; });
if (/^https?:/.test(location.protocol)) { const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.appendChild(l); }
if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { });
Account.bind();
Cloud.init();
Game.set(Boot);

let last = performance.now();
function frame(now) {
  let dt = (now - last) / 1000; last = now; if (dt > 0.05) dt = 0.05; if (dt < 0) dt = 0;
  Input.update(); Clock.update(dt); FX.update(dt);
  try {
    if (Game.scene) Game.scene.update(dt);
    if (Save.d && Game.scene === World) Save.d.time += dt;
    ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const [sx, sy] = FX.offset(); ctx.translate(sx, sy);
    if (Game.scene) Game.scene.draw();
    ctx.restore();
  } catch (e) { console.error(e); ctx.restore(); }
  FX.draw(); Ach.update(dt); Ach.draw(); Sound.tick();
  requestAnimationFrame(frame);
}
const fontsReady = (document.fonts && document.fonts.load) ? Promise.all([document.fonts.load('16px "Press Start 2P"'), document.fonts.load('28px "VT323"')]) : Promise.resolve();
Promise.race([fontsReady, new Promise(r => setTimeout(r, 2500))]).then(() => { _wrapCache.clear(); }).catch(() => { });
requestAnimationFrame(frame);
