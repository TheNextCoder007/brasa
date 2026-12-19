// Gera o version.json que avisa os jogos instalados que saiu versão nova (o GitHub roda isso depois de publicar)
const fs = require('fs'), path = require('path'); const v = process.argv[2];
const base = `https://github.com/TheNextCoder007/brasa/releases/download/v${v}/BRASA-${v}`;
const MIN = v; // versões abaixo disso não deixam mais jogar (só BAIXAR): sempre a mais nova
const j = { version: v, min: MIN, exe: base + '.exe', appimage: base + '.AppImage', apk: base + '.apk', url: base + '.exe', page: 'https://github.com/TheNextCoder007/brasa/releases/latest' };
fs.writeFileSync(path.join(__dirname, '..', 'version.json'), JSON.stringify(j, null, 2) + '\n'); console.log(j);
