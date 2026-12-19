// Copia os arquivos do jogo (a pasta de cima) para desktop/game
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..'), dst = path.join(__dirname, 'game');
fs.rmSync(dst, { recursive: true, force: true });
for (const f of ['index.html', 'style.css', 'js', 'icons', 'fonts']) fs.cpSync(path.join(src, f), path.join(dst, f), { recursive: true });
console.log('jogo copiado para desktop/game');
