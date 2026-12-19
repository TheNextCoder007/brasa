// BRASA — site de apresentação
const REPO = 'TheNextCoder007/brasa';
const GAME = 'https://brasa-jogo.vercel.app';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- o fósforo risca quando a página abre
requestAnimationFrame(() => document.querySelector('.hero').classList.add('lit'));

// ---------- brasas subindo na abertura (fogem um pouco do mouse)
(() => {
  const cv = document.getElementById('embers'), g = cv.getContext('2d');
  let w = 0, h = 0, dpr = 1, on = true, mx = -999, my = -999;
  const P = [];
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; };
  const spawn = (y) => ({ x: Math.random() * w, y: y ?? h + 10, vy: 20 + Math.random() * 45, vx: 0, s: Math.random() < .25 ? 4 : 2, life: 0, max: 4 + Math.random() * 6, ph: Math.random() * 6 });
  size(); addEventListener('resize', size);
  const N = Math.round(Math.min(90, w / 14));
  for (let i = 0; i < N; i++) P.push(spawn(Math.random() * h));
  cv.parentElement.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  cv.parentElement.addEventListener('pointerleave', () => { mx = my = -999; });
  const cols = ['#ff8a2a', '#ffd36b', '#e0452a'];
  let last = performance.now();
  const draw = (now) => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    for (const p of P) {
      if (!calm) {
        p.life += dt; p.y -= p.vy * dt; p.x += (Math.sin(p.life * 1.7 + p.ph) * 14 + p.vx) * dt;
        const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy);
        if (d < 110) { p.vx += dx / d * 260 * dt; p.y += dy / d * 40 * dt; }
        p.vx *= 0.96;
        if (p.y < -10 || p.life > p.max) Object.assign(p, spawn());
      }
      const a = calm ? .6 : Math.max(0, Math.min(1, p.life * 2, (p.max - p.life) / 1.5));
      g.globalAlpha = a; g.fillStyle = cols[(p.ph * 10 | 0) % 3];
      g.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    }
    g.globalAlpha = 1;
    if (on && !calm) requestAnimationFrame(draw); else running = false;
  };
  let running = false;
  const start = () => { if (running) return; running = true; requestAnimationFrame(t => { last = t; draw(t); }); };
  // só anima enquanto a abertura está na tela
  new IntersectionObserver(([en]) => { on = en.isIntersecting; if (on) start(); }).observe(cv);
  start();
})();

// ---------- menu de chefes (setas também funcionam)
(() => {
  const B = {
    agulha: ['Dona Agulha', '• Dona Agulha conta pontos baixinho. Linhas atravessam a caixa e os alfinetes caem do teto.'],
    dj: ['DJ Estática', '• Chiado. Muito chiado. O som da rádio empurra a sua brasa pra lá e pra cá.'],
    mola: ['Seu Mola', '• Seu Mola faz "boing" com a boca. Uma caixinha de surpresas que ninguém mais acha assustadora.'],
    sombrinha: ['Sombrinha', '• A chuva cai só em cima dela. A luta é no escuro, e você só enxerga perto da brasa.'],
    traca: ['Dona Traça', '• A avó da Tita. Ela come as páginas das memórias, uma por uma, pra ninguém sofrer com elas.'],
    pendulo: ['Pêndulo', '• Segunda fase: os ponteiros giram AO CONTRÁRIO. "Se você não deixa o tempo parar, eu faço ele voltar!"']
  };
  const tabs = [...document.querySelectorAll('.boss-menu [role=tab]')], img = document.getElementById('bossShot'), txt = document.getElementById('bossText');
  Object.keys(B).forEach(k => { const i = new Image(); i.src = `img/boss_${k}.png`; });
  const pick = (t, focus) => {
    tabs.forEach(x => { x.setAttribute('aria-selected', x === t); x.tabIndex = x === t ? 0 : -1; });
    const k = t.dataset.b; img.src = `img/boss_${k}.png`; img.alt = `Luta contra ${B[k][0]}`; txt.textContent = B[k][1];
    if (focus) t.focus();
  };
  tabs.forEach((t, i) => {
    t.tabIndex = i ? -1 : 0;
    t.addEventListener('click', () => pick(t));
    t.addEventListener('mouseenter', () => { if (matchMedia('(hover: hover)').matches) pick(t); });
    t.addEventListener('keydown', e => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
})();

// ---------- personagens falam (texto aparece letra por letra, como no jogo)
(() => {
  const who = [...document.querySelectorAll('.who')], box = document.getElementById('castSay'), nm = document.getElementById('castName'), ln = document.getElementById('castLine');
  let timer = null;
  const talk = (b) => {
    who.forEach(x => x.setAttribute('aria-pressed', x === b));
    nm.textContent = b.dataset.n; clearInterval(timer); box.classList.remove('done');
    const full = b.dataset.l;
    if (calm) { ln.textContent = full; box.classList.add('done'); return; }
    let i = 0; ln.textContent = '';
    timer = setInterval(() => { i += 1; ln.textContent = full.slice(0, i); if (i >= full.length) { clearInterval(timer); box.classList.add('done'); } }, 28);
  };
  who.forEach(b => b.addEventListener('click', () => talk(b)));
  who[0].setAttribute('aria-pressed', 'true'); box.classList.add('done');
})();

// ---------- versão atual e links diretos de download
(async () => {
  try {
    const r = await fetch(GAME + '/version.json', { cache: 'no-store' }); if (!r.ok) throw 0;
    const v = await r.json();
    document.getElementById('verNow').textContent = 'v' + v.version;
    document.getElementById('verHero').textContent = 'Versão ' + v.version + '.';
    if (v.exe) document.getElementById('dlExe').href = v.exe;
    if (v.apk) document.getElementById('dlApk').href = v.apk;
    if (v.appimage) document.getElementById('dlLinux').href = v.appimage;
  } catch { document.getElementById('verNow').textContent = 'veja no GitHub'; }
})();

// ---------- diário de atualizações (lido do CHANGELOG do GitHub; se falhar, usa a cópia do site)
(async () => {
  const el = document.getElementById('timeline');
  let md = '';
  for (const u of [`https://raw.githubusercontent.com/${REPO}/main/CHANGELOG.md`, 'changelog.md']) {
    try { const r = await fetch(u, { cache: 'no-store' }); if (r.ok) { md = await r.text(); break; } } catch { }
  }
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[(.+?)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  const parts = md.split(/^## /m).slice(1);
  if (!parts.length) { el.innerHTML = `<li class="now"><p class="empty">Não deu pra carregar agora. Veja as atualizações no <a href="https://github.com/${REPO}/blob/main/CHANGELOG.md">GitHub</a>.</p></li>`; return; }
  el.innerHTML = parts.map((p, i) => {
    const [head, ...rest] = p.split('\n');
    const items = rest.filter(l => /^\s*-\s+/.test(l)).map(l => `<li>${inline(l.replace(/^\s*-\s+/, ''))}</li>`).join('');
    const [ver, ...title] = head.split(' — ');
    return `<li${i ? '' : ' class="now"'}><h3>${esc(ver.trim())}${title.length ? ': ' + esc(title.join(' — ')) : ''}${i ? '' : '<small>atual</small>'}</h3><ul>${items}</ul></li>`;
  }).join('');
})();
