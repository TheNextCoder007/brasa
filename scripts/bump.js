// Muda a versão do jogo em todos os lugares de uma vez:  node scripts/bump.js 1.4.0
const fs = require('fs'), path = require('path'); const v = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(v || '')) { console.error('uso: node scripts/bump.js 1.4.0'); process.exit(1); }
const root = path.join(__dirname, '..'); const ed = (f, fn) => { const p = path.join(root, f); fs.writeFileSync(p, fn(fs.readFileSync(p, 'utf8'))); console.log('ok', f); };
ed('js/scenes.js', s => s.replace(/GAME_VERSION = '[\d.]+'/, `GAME_VERSION = '${v}'`));
ed('sw.js', s => s.replace(/brasa-v[\d.]+/, `brasa-v${v}`));
for (const f of ['desktop/package.json', 'mobile/package.json']) ed(f, s => s.replace(/"version": "[\d.]+"/, `"version": "${v}"`));
console.log(`\nAgora: git commit -am "v${v}" && git tag v${v} && git push && git push origin v${v}\nO GitHub gera o exe, o AppImage e o APK sozinho e publica a release.`);
