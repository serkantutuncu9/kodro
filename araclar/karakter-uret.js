// assets/kodro ve assets/orbi içindeki SVG dosyalarını js/game/puppets.js'teki
// çizimden üretir. Çizimi değiştirince: node araclar/karakter-uret.js
const fs = require('fs');
const path = require('path');
const { puppetSVG, walkingSVG } = require('../js/game/puppets.js');
const POZLAR = { guiding: 'guiding', idle_front: 'idle' };
['happy', 'celebrate', 'surprised', 'sad', 'cry', 'thinking'].forEach((p) => { POZLAR[`emotion_${p}`] = p; });
['kodro', 'orbi'].forEach((who) => {
  const dir = path.join(__dirname, '..', 'assets', who);
  fs.mkdirSync(dir, { recursive: true });
  Object.entries(POZLAR).forEach(([ad, poz]) => fs.writeFileSync(path.join(dir, `${ad}.svg`), puppetSVG(who, 'front', poz, true)));
  ['side', 'back'].forEach((v) => fs.writeFileSync(path.join(dir, `idle_${v}.svg`), puppetSVG(who, v, 'idle', true)));
  fs.writeFileSync(path.join(dir, 'yuruyor.svg'), walkingSVG(who));
});
