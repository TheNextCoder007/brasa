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
// analógico (estilo Roblox): encosta o dedo em qualquer lugar da metade esquerda, ele nasce ali e segue o dedo
(() => {
  const zone = document.getElementById('stickZone'), stick = document.getElementById('stick'), knob = document.getElementById('knob'); if (!zone) return;
  const R = 46, DEAD = 0.12; let id = null, cx = 0, cy = 0;
  const dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const set = (x, y) => {
    const len = Math.hypot(x, y), cl = Math.min(len, R), a = Math.atan2(y, x);
    knob.style.transform = len ? `translate(${Math.cos(a) * cl}px,${Math.sin(a) * cl}px)` : '';
    let m = cl / R; m = m < DEAD ? 0 : Math.min(1, (m - DEAD) / (1 - DEAD - 0.08));
    Input.axis.on = id !== null; Input.axis.x = m ? Math.cos(a) * m : 0; Input.axis.y = m ? Math.sin(a) * m : 0;
    // direções "de tecla" pros menus (com folga pra não ficar piscando)
    for (const [d, [vx, vy]] of Object.entries(dirs)) { const c = Input.axis.x * vx + Input.axis.y * vy, on = Input.h(d); if (!on && c > 0.6) Input.press(d); else if (on && c < 0.4) Input.release(d); }
  };
  const inCanvas = e => { const r = canvas.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
  zone.addEventListener('pointerdown', e => {
    e.preventDefault(); Sound.unlock();
    if (id !== null) return;
    if (Mouse.on() && inCanvas(e)) { Mouse.down(e); return; } // tela de menu: o toque vai pro jogo
    id = e.pointerId; zone.setPointerCapture(id);
    cx = e.clientX; cy = e.clientY; stick.style.left = cx + 'px'; stick.style.top = cy + 'px'; stick.classList.remove('idle'); set(0, 0);
  });
  zone.addEventListener('pointermove', e => { if (e.pointerId === id) set(e.clientX - cx, e.clientY - cy); });
  const end = e => { if (e.pointerId !== id) return; id = null; set(0, 0); stick.style.left = ''; stick.style.top = ''; stick.classList.add('idle'); };
  zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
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
  const cur = Mouse.on() && !TOUCH ? (Mouse.hover ? 'pointer' : 'default') : 'none'; if (canvas.style.cursor !== cur) canvas.style.cursor = cur;
  requestAnimationFrame(frame);
}
const fontsReady = (document.fonts && document.fonts.load) ? Promise.all([document.fonts.load('16px "Press Start 2P"'), document.fonts.load('28px "VT323"')]) : Promise.resolve();
Promise.race([fontsReady, new Promise(r => setTimeout(r, 2500))]).then(() => { _wrapCache.clear(); }).catch(() => { });
requestAnimationFrame(frame);
