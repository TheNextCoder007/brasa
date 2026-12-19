// Copia os arquivos do jogo (a pasta de cima) para desktop/game
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..'), dst = path.join(__dirname, 'game');
fs.rmSync(dst, { recursive: true, force: true });
for (const f of ['index.html', 'style.css', 'js', 'icons', 'fonts']) fs.cpSync(path.join(src, f), path.join(dst, f), { recursive: true });
console.log('jogo copiado para desktop/game');
// a versão do jogo (js/scenes.js) tem que bater com a do exe (package.json), senão o aviso de atualização se confunde
const gv = (fs.readFileSync(path.join(src, 'js/scenes.js'), 'utf8').match(/GAME_VERSION = '([\d.]+)'/) || [])[1];
const pv = require('./package.json').version;
if (gv !== pv) { console.error(`ERRO: GAME_VERSION ${gv} diferente da versão do package.json ${pv}`); process.exit(1); }
// gera o version.json do site: é ele que avisa os exe antigos que saiu versão nova
fs.writeFileSync(path.join(src, 'version.json'), JSON.stringify({ version: pv, url: `https://github.com/TheNextCoder007/brasa/releases/download/v${pv}/BRASA-${pv}.exe`, page: 'https://github.com/TheNextCoder007/brasa/releases/latest' }, null, 2) + '\n');
console.log('version.json ->', pv);
