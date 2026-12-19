// Copia o jogo (pasta de cima) para mobile/www, que vira o app Android
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..'), dst = path.join(__dirname, 'www');
fs.rmSync(dst, { recursive: true, force: true });
for (const f of ['index.html', 'style.css', 'js', 'icons', 'fonts']) fs.cpSync(path.join(src, f), path.join(dst, f), { recursive: true });
console.log('jogo copiado para mobile/www');
