'use strict';
// ================= LOOP PRINCIPAL =================
function fit() {
  // no celular deitado, deixa espaço dos lados para o direcional e os botões
  const side = TOUCH && innerWidth > innerHeight ? Math.min(360, innerWidth * 0.4) : 0;
  const s = Math.min((innerWidth - side) / W, innerHeight / H);
  const k = s >= 1 ? Math.max(1, Math.floor(s * 4) / 4) : s;
  canvas.style.width = Math.floor(W * k) + 'px'; canvas.style.height = Math.floor(H * k) + 'px';
}
addEventListener('resize', fit); fit();

// controles de toque
document.querySelectorAll('#touch .tb').forEach(b => {
  const k = b.dataset.k;
  const on = e => { e.preventDefault(); Sound.unlock(); Input.press(k); b.classList.add('on'); if (navigator.vibrate) navigator.vibrate(8); };
  const off = e => { e.preventDefault(); Input.release(k); b.classList.remove('on'); };
  b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
});
// direcional analógico: arrasta o dedo, vale diagonal
(() => {
  const pad = document.getElementById('dpad'), knob = document.getElementById('knob'); if (!pad) return;
  const dirs = ['up', 'down', 'left', 'right']; let id = null;
  const set = (dx, dy) => {
    const r = pad.clientWidth / 2, len = Math.hypot(dx, dy), m = Math.min(len, r * 0.6), a = Math.atan2(dy, dx);
    knob.style.transform = len ? `translate(${Math.cos(a) * m}px,${Math.sin(a) * m}px)` : '';
    const dead = r * 0.25, want = { up: dy < -dead && Math.abs(dy) > Math.abs(dx) * 0.45, down: dy > dead && Math.abs(dy) > Math.abs(dx) * 0.45, left: dx < -dead && Math.abs(dx) > Math.abs(dy) * 0.45, right: dx > dead && Math.abs(dx) > Math.abs(dy) * 0.45 };
    for (const d of dirs) { if (want[d] && !Input.h(d)) Input.press(d); else if (!want[d] && Input.h(d)) Input.release(d); }
  };
  const pos = e => { const b = pad.getBoundingClientRect(); set(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2); };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); Sound.unlock(); id = e.pointerId; pad.setPointerCapture(id); pos(e); });
  pad.addEventListener('pointermove', e => { if (e.pointerId === id) pos(e); });
  const end = e => { if (e.pointerId !== id) return; id = null; set(0, 0); };
  pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
})();
Mouse.bind(canvas);
canvas.addEventListener('pointerdown', () => Sound.unlock());
// app Android: botão "voltar" do celular = VOLTAR do jogo
const NATIVE = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
if (NATIVE) { try { Capacitor.Plugins.App.addListener('backButton', () => { if (document.getElementById('acc').classList.contains('hidden')) { Input.press('x'); setTimeout(() => Input.release('x'), 80); } else Account.close(); }); } catch (e) { } }

loadOpts();
// app instalável (PWA)
addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.__installPrompt = e; });
if (!NATIVE && /^https?:/.test(location.protocol)) { const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.appendChild(l); }
if (!NATIVE && 'serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { });
Account.bind();
Cloud.init();
Game.set(Boot);

let last = performance.now();
function frame(now) {
  let dt = (now - last) / 1000; last = now; if (dt > 0.05) dt = 0.05; if (dt < 0) dt = 0;
  Input.update(); Mouse.update(); Clock.update(dt); FX.update(dt);
  try {
    if (Game.scene) Game.scene.update(dt);
    if (Save.d && Game.scene === World) Save.d.time += dt;
    ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const [sx, sy] = FX.offset(); ctx.translate(sx, sy);
    if (Game.scene) Game.scene.draw();
    ctx.restore();
  } catch (e) { console.error(e); ctx.restore(); }
  FX.draw(); Ach.update(dt); Ach.draw(); Sound.tick();
  const cur = Mouse.on() ? (Mouse.hover ? 'pointer' : 'default') : 'none'; if (canvas.style.cursor !== cur) canvas.style.cursor = cur;
  requestAnimationFrame(frame);
}
const fontsReady = (document.fonts && document.fonts.load) ? Promise.all([document.fonts.load('16px "Press Start 2P"'), document.fonts.load('28px "VT323"')]) : Promise.resolve();
Promise.race([fontsReady, new Promise(r => setTimeout(r, 2500))]).then(() => { _wrapCache.clear(); }).catch(() => { });
requestAnimationFrame(frame);
