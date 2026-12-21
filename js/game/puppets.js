// puppets.js
// KODRO ve ORBİ'nin TEK çizim kaynağı: parçalı (eklemli) SVG kuklalar.
// Her uzuv kendi eklem noktasında (0,0) çizilip translate() ile yerine
// konuyor; bu yüzden CSS'teki rotate() animasyonları doğru eklemden dönüyor.
//
// İki yerde kullanılıyor:
//   1) Oyun sahnesi: Kodro.puppetSVG() çıktısı sayfaya gömülüyor, hareketler
//      taşıyıcı öğedeki is-* sınıflarıyla açılıp kapanıyor (character.js).
//   2) assets/kodro|orbi/*.svg: aynı çizimin kendi animasyonunu içinde
//      taşıyan dosya hâlleri (araclar/karakter-uret.js üretiyor).
(function (root) {
  const O = '#16223f', S = '#cbd9ee', RL = '#ff8d7d', C = '#35c8ff', CL = '#c8f4ff';
  // Hacim hissi düz renkten değil ışıktan geliyor: ışık sol üstten vuruyor,
  // her malzemenin (beyaz kabuk, lacivert eklem, kırmızı, cam) kendi degradesi
  // var. ID'ler her çizimde farklı ki aynı sayfadaki kuklalar çakışmasın.
  let uid = 0, U = 'k0';
  const g = (n) => `url(#${U}${n})`;
  const defs = () => {
    const stops = (l) => l.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('');
    const rad = (n, l, o = 'cx=".34" cy=".24" r=".86"') => `<radialGradient id="${U}${n}" ${o}>${stops(l)}</radialGradient>`;
    const lin = (n, l, o = 'x1="0" y1="0" x2="1" y2="0"') => `<linearGradient id="${U}${n}" ${o}>${stops(l)}</linearGradient>`;
    return '<defs>'
      + rad('w', [[0, '#ffffff'], [0.42, '#f6f9ff'], [0.7, '#d3dff2'], [0.9, '#9db2d6'], [1, '#8199c4']])
      + rad('n', [[0, '#8ba2ea'], [0.35, '#4a5fa8'], [0.75, '#26356a'], [1, '#141d42']])
      + rad('r', [[0, '#ffc0b0'], [0.3, '#ff6b57'], [0.7, '#e03a2e'], [1, '#97201d']])
      + rad('v', [[0, '#4a63b0'], [0.3, '#1c2b5c'], [0.75, '#0c1533'], [1, '#050a1c']], 'cx=".3" cy=".12" r="1"')
      + rad('e', [[0, '#eafcff'], [0.45, '#5fd6ff'], [1, '#0b8fe0']], 'cx=".5" cy=".62" r=".62"')
      + lin('wc', [[0, '#c3d1ea'], [0.28, '#ffffff'], [0.55, '#eef3fc'], [1, '#8da3cc']])
      + lin('nc', [[0, '#33457f'], [0.3, '#7189d6'], [0.6, '#33457f'], [1, '#141d42']])
      + rad('gl', [[0, '#ffffff', 0.95], [0.6, '#ffffff', 0.35], [1, '#ffffff', 0]], 'cx=".5" cy=".5" r=".5"')
      + rad('sh', [[0, '#0a1230', 0.5], [0.6, '#0a1230', 0.28], [1, '#0a1230', 0]], 'cx=".5" cy=".5" r=".5"')
      + lin('ao', [[0, '#0f1b44', 0.5], [1, '#0f1b44', 0]], 'x1="0" y1="0" x2="0" y2="1"')
      + lin('rim', [[0, '#7fd8ff', 0], [0.6, '#7fd8ff', 0.1], [1, '#9fe4ff', 0.95]], 'x1="0" y1="0" x2="1" y2="1"')
      + '</defs>';
  };
  const ol = `stroke="${O}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
  const gloss = (x, y, rx, ry, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="${g('gl')}"/>`;
  const at = (x, y, rot, inner) => `<g transform="translate(${x} ${y})${rot ? ` rotate(${rot})` : ''}">${inner}</g>`;
  const part = (cls, inner) => `<g class="${cls}">${inner}</g>`;
  // İsim yazıları: yazı tipine bağlı kalmasın diye harfler çizgi olarak tanımlı (10 birim yükseklik).
  const HARF = { K: [7, 'M0 0V10M7 0L0 6M2.4 4.2L7 10'], O: [8, 'M4 0A4 5 0 0 1 4 10A4 5 0 0 1 4 0Z'], D: [7, 'M0 0H2.6Q7 0 7 5T2.6 10H0Z'], R: [7, 'M0 10V0H4Q7 0 7 2.9T4 5.8H0M3.4 5.8L7 10'], B: [7, 'M0 0V10H4Q7 10 7 7.4T4 4.8H0M4 4.8Q6.4 4.8 6.4 2.4T4 0H0'], '\u0130': [0, 'M0 0V10M0 -3.6V-3.4'] };
  function yazi(kelime, cx, cy, h, renk, kalin) {
    const k = h / 10, ara = 3.4;
    const en = [...kelime].reduce((t, c) => t + HARF[c][0] + ara, -ara);
    let x = -en / 2;
    const d = [...kelime].map((c) => { const r = `<path transform="translate(${x.toFixed(2)} -5)" d="${HARF[c][1]}"/>`; x += HARF[c][0] + ara; return r; }).join('');
    return `<g transform="translate(${cx} ${cy})"><g class="pp-yazi"><g transform="scale(${k})" fill="none" stroke="${renk}" stroke-width="${kalin}" stroke-linecap="round" stroke-linejoin="round">${d}</g></g></g>`;
  }

  // ------------------------------------------------------------------ pozlar
  // armL/armR: omuzdan açı (0 = aşağı sarkık, + = dışa/yukarı doğru)
  const POSES = {
    idle: { eyes: 'open', mouth: 'smile', armL: 16, armR: 16 },
    happy: { eyes: 'happy', mouth: 'open', armL: 22, armR: 112 },
    celebrate: { eyes: 'happy', mouth: 'open', armL: 126, armR: 126 },
    surprised: { eyes: 'wide', mouth: 'o', armL: 58, armR: 58 },
    sad: { eyes: 'sad', mouth: 'frown', armL: 4, armR: 4 },
    cry: { eyes: 'cry', mouth: 'frown', armL: 4, armR: 4 },
    thinking: { eyes: 'up', mouth: 'flat', armL: 10, armR: 10, think: true },
    guiding: { eyes: 'open', mouth: 'smile', armL: 16, armR: 104 },
  };

  // ------------------------------------------------------------------ gözler
  // glow=true: ORBİ (koyu vizör üstünde parlak göz), false: KODRO (beyaz yüz)
  function eye(kind, w, h, glow) {
    const arc = (d) => glow
      ? `<path d="${d}" fill="none" stroke="${C}" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${CL}" stroke-width="3" stroke-linecap="round"/>`
      : `<path d="${d}" fill="none" stroke="${O}" stroke-width="7.5" stroke-linecap="round"/>`;
    if (kind === 'happy') return arc(`M${-w * 0.5} 4Q0 ${-h * 0.5} ${w * 0.5} 4`);
    if (kind === 'wide') { w *= 1.2; h *= 1.08; }
    const r = w / 2;
    const dy = kind === 'up' ? -h * 0.12 : kind === 'sad' || kind === 'cry' ? h * 0.1 : 0;
    const dx = kind === 'up' ? w * 0.1 : 0;
    const ball = glow
      ? `<rect x="${-r - 3}" y="${-h / 2 - 3}" width="${w + 6}" height="${h + 6}" rx="${r + 3}" fill="${C}" opacity=".28"/><rect x="${-r}" y="${-h / 2}" width="${w}" height="${h}" rx="${r}" fill="${g('e')}"/><ellipse cx="${-r * 0.25}" cy="${-h * 0.24}" rx="${w * 0.2}" ry="${h * 0.13}" fill="#fff"/>`
      : `<rect x="${-r}" y="${-h / 2}" width="${w}" height="${h}" rx="${r}" fill="${g('v')}" stroke="#fff" stroke-opacity=".9" stroke-width="1.6"/><rect x="${-r * 0.66 + dx}" y="${-h * 0.36 + dy}" width="${w * 0.66}" height="${h * 0.74}" rx="${r * 0.62}" fill="${g('e')}"/><circle cx="${-r * 0.12 + dx}" cy="${-h * 0.17 + dy}" r="${w * 0.17}" fill="#fff"/>`;
    return ball;
  }
  function eyePair(kind, x1, x2, w1, w2, h, glow, lidFill) {
    let s = at(x1, 0, 0, eye(kind, w1, h, glow)) + at(x2, 0, 0, eye(kind, w2, h, glow));
    if (kind === 'sad' || kind === 'cry') {
      // dışa doğru düşen kapaklar
      s += `<path d="M${x1 - w1 * 0.8} ${-h * 0.62}H${x1 + w1 * 0.8}V${-h * 0.42}L${x1 - w1 * 0.8} ${-h * 0.04}Z" fill="${lidFill}"/><path d="M${x2 + w2 * 0.8} ${-h * 0.62}H${x2 - w2 * 0.8}V${-h * 0.42}L${x2 + w2 * 0.8} ${-h * 0.04}Z" fill="${lidFill}"/>`;
    }
    return s;
  }
  function tears(x1, x2, y) {
    const d = (x, c) => at(x, y, 0, part(`pp-tear ${c}`, `<path d="M0 0Q7 10 0 14Q-7 10 0 0Z" fill="${C}" stroke="${O}" stroke-width="2"/>`));
    return d(x1, '') + d(x2, 'pp-tear2');
  }
  function mouth(kind, glow) {
    const c = glow ? C : O;
    const l = (d) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round"/>`;
    if (kind === 'open') return `<path d="M-10 -3H10Q9 10 0 10T-10 -3Z" fill="${glow ? C : O}" ${glow ? '' : `stroke="${O}" stroke-width="3" stroke-linejoin="round"`}/>${glow ? '' : `<path d="M-5 6Q0 2 5 6Q3 9 0 9T-5 6Z" fill="#ff6b57"/>`}`;
    if (kind === 'o') return `<ellipse cy="3" rx="5.5" ry="7" fill="${c}"/>`;
    if (kind === 'frown') return l('M-8 5Q0 -3 8 5');
    if (kind === 'flat') return l('M-6 2H6');
    return l('M-8 0Q0 8 8 0');
  }

  // ================================================================== KODRO
  // Göğüsteki kırmızı isimlik bir KOD BLOĞU: üstte girinti, altta çıkıntı.
  const blokYol = (w, h) => `M${-w} ${-h}h${w * 0.5}q2 5 6 5t6 -5H${w}q4 0 4 4V${h - 4}q0 4 -4 4H${-w * 0.5 + 12}q-2 5 -6 5t-6 -5H${-w}q-4 0 -4 -4V${-h + 4}q0 -4 4 -4Z`;
  const codeBlock = (w, h) => `<path d="${blokYol(w, h)}" transform="translate(1.2 2.4)" fill="#0f1b44" opacity=".35"/><path d="${blokYol(w, h)}" fill="${g('r')}" ${ol}/><path d="M${-w + 1} ${h - 4}H${w - 1}" stroke="#7d1715" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/><path d="M${-w + 1} ${-h + 3.4}h${w * 0.4}" stroke="#fff" stroke-opacity=".75" stroke-width="2.4" stroke-linecap="round"/>`;

  const kArm = (cls) => part(cls, `<rect x="-6" y="-2" width="12" height="24" rx="5" fill="${g('nc')}" ${ol}/>
    <circle cy="45" r="9.5" fill="${g('n')}" ${ol}/><rect x="-11.5" y="14" width="23" height="27" rx="10" fill="${g('wc')}" ${ol}/><path d="M-8 37Q0 41 8 37" stroke="#6f86b5" stroke-opacity=".6" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect x="-5" y="20" width="5.5" height="12" rx="2.7" fill="${g('r')}"/>
    <circle r="11" fill="${g('w')}" ${ol}/><circle cx="-1" cy="0" r="4.4" fill="${g('r')}" stroke="${O}" stroke-width="1.2"/>`);
  const bot = (d, toe, far) => `<path d="${d}" fill="${g('n')}" ${ol}/>${toe}${far ? `<path d="${d}" fill="#0a1230" opacity=".35"/>` : ''}`;
  const kBacak = (far) => `<rect x="-6.5" y="-4" width="13" height="20" rx="5" fill="${g('nc')}" ${ol}/><rect x="-12" y="7" width="24" height="20" rx="9" fill="${g('wc')}" ${ol}/>${far ? `<rect x="-12" y="7" width="24" height="20" rx="9" fill="#0a1230" opacity=".22"/>` : ''}`;
  const kLegFront = (cls) => part(cls, kBacak() + bot('M-17 38Q-18 20 0 20T17 38Q0 42 -17 38Z', `<path d="M-9 27Q0 22.5 9 27" stroke="${g('r')}" stroke-width="5" fill="none" stroke-linecap="round"/>` + gloss(-7, 25, 5, 2.4, -25) + `<path d="M-15 36.5Q0 40 15 36.5" stroke="#8fa6ee" stroke-opacity=".55" stroke-width="1.8" fill="none" stroke-linecap="round"/>`));
  const kLegSide = (cls, far) => part(cls, kBacak(far) + bot('M-14 38V28Q-13 20 -2 20Q20 21 22 38Z', `<path d="M4 27Q11 28 15 32" stroke="${g('r')}" stroke-width="5" fill="none" stroke-linecap="round"/>` + gloss(-5, 25, 5, 2.4, -20), far));
  const crest = `<path d="M-13 -84V-92q0 -4 4 -4h5q0 -6 4 -6t4 6h5q4 0 4 4V-84Z" fill="${'%R%'}" ${ol}/>` ;
  const tepe = () => crest.replace('%R%', g('r')) + gloss(-4, -94, 5, 2, 0);
  const ear = (x) => `<rect x="${x - 10}" y="-66" width="20" height="40" rx="9" fill="${g('n')}" ${ol}/><rect x="${x - 4}" y="-58" width="8" height="24" rx="4" fill="${g('r')}" class="pp-light"/>`;
  const skull = (w) => `<rect x="${-w}" y="-88" width="${w * 2}" height="84" rx="41" fill="${g('w')}" ${ol}/>
    <path d="M${-w + 34} -6.5H${w - 36}Q${w - 3} -8 ${w - 2.5} -46" stroke="${g('rim')}" stroke-width="3" fill="none" stroke-linecap="round"/>` + gloss(-w + 27, -74, 17, 7, -24);

  function kodro(view, p) {
    const shadow = `<ellipse cx="100" cy="191" rx="50" ry="9" fill="${g('sh')}" class="pp-shadow"/>`;
    const face = (ex1, ex2, w2, mx) => at((ex1 + ex2) / 2, -50, 0, part('pp-eyes', eyePair(p.eyes, (ex1 - ex2) / 2, (ex2 - ex1) / 2, 21, w2, 30, false, '#f3f7fe')))
      + `<ellipse cx="${ex1 - 12}" cy="-27" rx="7.5" ry="5" fill="${RL}" opacity=".5"/>${w2 > 18 ? `<ellipse cx="${ex2 + 12}" cy="-27" rx="7.5" ry="5" fill="${RL}" opacity=".5"/>` : ''}`
      + at(mx, -26, 0, mouth(p.mouth)) + (p.eyes === 'cry' ? tears(ex1, ex2, -36) : '');
    const neck = `<rect x="87" y="92" width="26" height="18" rx="5" fill="${g('nc')}" ${ol}/>`;

    if (view === 'side') {
      return shadow + part('pp-bob',
        at(95, 120, 0, kArm('pp-armB'))
        + at(106, 150, 0, kLegSide('pp-legB', true)) + at(94, 150, 0, kLegSide('pp-legF', false))
        + neck
        + `<path d="M76 114Q76 102 89 102H109Q124 102 125 116V142Q125 157 109 157H91Q76 157 76 144Z" fill="${g('w')}" ${ol}/><path d="M84 103H116L121 116H79Z" fill="${g('ao')}"/>`
        + `<path d="M125 113H113q-4 0 -4 4V134q0 4 4 4H125Z" fill="${g('r')}" ${ol}/>`
        + at(98, 120, 0, kArm('pp-armF'))
        + at(100, 100, 0, part('pp-head', tepe() + skull(50) + `<circle cx="-24" cy="-46" r="18" fill="${g('n')}" ${ol}/><circle cx="-24" cy="-46" r="13" fill="${g('r')}" class="pp-light"/><circle cx="-24" cy="-46" r="10" fill="${g('w')}" stroke="${O}" stroke-width="1.4"/>${yazi('K', -24, -46, 10, O, 3)}` + face(13, 38, 14, 25))));
    }
    const legs = at(82, 150, 0, kLegFront('pp-legL')) + at(118, 150, 0, kLegFront('pp-legR'));
    const torso = `<path d="M64 115Q64 102 79 102H121Q136 102 136 115L131 143Q129 158 113 158H87Q71 158 69 143Z" fill="${g('w')}" ${ol}/><path d="M72 103H128Q134 106 133 116Q100 124 67 116Q66 106 72 103Z" fill="${g('ao')}"/><path d="M90 156.5H112Q127 156 130 140" stroke="${g('rim')}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    const armL = at(61, 119, p.armL, kArm('pp-armL'));
    const armRn = `<g transform="translate(200 0) scale(-1 1)">${at(61, 119, p.armR, kArm('pp-armR'))}</g>`;
    if (view === 'back') {
      return shadow + part('pp-bob', legs + armL + armRn + neck + torso
        + `<rect x="75" y="110" width="50" height="40" rx="11" fill="${g('n')}" ${ol}/><rect x="80" y="116" width="40" height="19" rx="6" fill="${g('v')}"/>${yazi('KODRO', 100, 125.5, 8.6, CL, 2.2)}<rect x="84" y="139" width="20" height="5" rx="2.5" fill="${C}" class="pp-light"/><circle cx="113" cy="141.5" r="3" fill="${g('r')}"/>` + gloss(86, 113, 9, 2.4, 0)
        + at(100, 100, 0, part('pp-head', ear(-51) + ear(51) + tepe() + skull(50) + `<path d="M0 -84V-66M-26 -28Q0 -17 26 -28" stroke="#9db2d6" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cy="-52" r="15" fill="${g('n')}" ${ol}/><circle cy="-52" r="11" fill="${g('w')}" stroke="${O}" stroke-width="1.2"/>${yazi('K', 0, -52, 11, '#e03a2e', 3)}`)));
    }
    const armR = p.think
      ? `<g><path d="M139 119L147 138L124 108" fill="none" stroke="${O}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><path d="M139 119L147 138L124 108" fill="none" stroke="#e6edf9" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M136 119L143 135L124 110" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="122" cy="102" r="9.5" fill="${g('n')}" ${ol}/></g>`
      : '';
    return shadow + part('pp-bob', legs + armL + (p.think ? '' : armRn)
      + neck + torso + at(100, 130, 0, codeBlock(29, 13) + yazi('KODRO', 0, 0.9, 10.6, '#fff', 2.5))
      + at(100, 100, p.think ? -5 : 0, part('pp-head', ear(-51) + ear(51) + tepe() + skull(50) + face(-20, 20, 21, 0))) + armR);
  }

  // =================================================================== ORBİ
  function orbi(view, p) {
    const RX = 90, RY = 25;
    const arcF = `M${-RX} 0A${RX} ${RY} 0 0 0 ${RX} 0`, arcB = `M${RX} 0A${RX} ${RY} 0 0 0 ${-RX} 0`;
    const ring = (d, front) => `<path d="${d}" fill="none" stroke="${C}" stroke-width="12" opacity="${front ? 0.2 : 0.12}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#0d5e9c" stroke-width="${front ? 6.4 : 4.6}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${C}" stroke-width="${front ? 4.4 : 2.8}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="${front ? 1.7 : 0.8}" stroke-linecap="round" transform="translate(0 -.9)"/>`;
    // Uydu: yarım turunu önde, yarım turunu gövdenin arkasında atıyor.
    const moon = (front) => `<g opacity="${front ? 1 : 0}"><circle r="${front ? 8.5 : 6.5}" fill="${g('r')}" ${ol}/><animateMotion dur="3.6s" repeatCount="indefinite" path="${arcF}A${RX} ${RY} 0 0 0 ${-RX} 0"/><animate attributeName="opacity" dur="3.6s" repeatCount="indefinite" calcMode="discrete" keyTimes="0;.5" values="${front ? '1;0' : '0;1'}"/></g>`;
    const tilt = view === 'side' ? 12 : view === 'back' ? 10 : -12;
    const ringB = at(0, 14, tilt, part('pp-ring', ring(arcB, false) + moon(false)));
    const ringF = at(0, 14, tilt, part('pp-ring', `<path d="${arcF}" fill="none" stroke="#0f1b44" stroke-width="7" opacity=".22" transform="translate(0 6) scale(.63 .9)"/>` + ring(arcF, true) + moon(true)));
    const hand = (cls) => part(cls, `<rect x="-11" y="-20" width="22" height="34" rx="11" fill="${g('wc')}" ${ol}/><circle cy="15" r="9.5" fill="${g('n')}" ${ol}/><circle cx="-1" cy="-8" r="4" fill="${g('r')}"/>`);
    const antenna = at(0, -54, 0, part('pp-ant', `<path d="M0 4Q-3 -12 4 -24" stroke="${O}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-1 4Q-4 -12 3 -24" stroke="#7189d6" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="4" cy="-29" r="14" fill="${C}" opacity=".3" class="pp-light"/><circle cx="4" cy="-29" r="8.5" fill="${g('e')}" ${ol}/><circle cx="1.4" cy="-32" r="2.4" fill="#fff"/>`));
    const cap = `<path d="M-27 -51Q0 -70 27 -51Q16 -42 0 -42T-27 -51Z" fill="${g('n')}" ${ol}/>` + gloss(-8, -55, 9, 3, -12);
    const ball = `<circle r="58" fill="${g('w')}" ${ol}/><path d="M-10 55.5A56 56 0 0 0 55 -10" stroke="${g('rim')}" stroke-width="3.4" fill="none" stroke-linecap="round"/>` + gloss(-30, -36, 18, 9, -42);
    const nozzle = `<path d="M-17 52H17L11 66H-11Z" fill="${g('nc')}" ${ol}/>`;
    const flame = part('pp-flame', `<path d="M-11 67Q0 100 11 67Z" fill="${C}" opacity=".45"/><path d="M-8 67Q0 92 8 67Z" fill="${C}"/><path d="M-4 67Q0 83 4 67Z" fill="#fff"/>`);
    const beam = part('pp-beam', `<path d="M0 66V73" stroke="var(--beam, ${C})" stroke-width="13" opacity=".35" stroke-linecap="round"/><path d="M0 66V73" stroke="var(--beam, ${C})" stroke-width="6" stroke-linecap="round"/><path d="M0 66V72" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`);
    const pos = (a) => { // el konumu: kol yok, el gövdenin çevresinde süzülüyor
      const t = ((90 + a) * Math.PI) / 180; const k = a > 40 ? 78 : 74;
      return [Math.cos(t) * k * 1.0 - (a <= 40 ? 46 : 6), Math.sin(t) * k * 0.72 - (a <= 40 ? 24 : 0)];
    };
    const hands = (() => { const [lx, ly] = pos(p.armL), [rx, ry] = pos(p.armR);
      const flip = (a) => (a > 90 ? 180 - (a - 90) * 0.3 : a * 0.5);
      return at(lx, ly, flip(p.armL), hand('pp-armL')) + `<g transform="scale(-1 1)">${at(rx, ry, flip(p.armR), hand('pp-armR'))}</g>`; })();
    const face = (e1, e2, w2, mx) => at((e1 + e2) / 2, -12, 0, part('pp-eyes', eyePair(p.eyes, (e1 - e2) / 2, (e2 - e1) / 2, 14, w2, 22, true, '#0c1533')))
      + at(mx, 5, 0, `<g transform="scale(.72)">${mouth(p.mouth, true)}</g>`) + (p.eyes === 'cry' ? tears(e1, e2, -2) : '');
    let body;
    if (view === 'side') {
      body = ball + cap + `<path d="M-10 -33Q12 -38 47 -34Q58 -16 54 9Q40 18 12 15Q-12 12 -13 -10T-10 -33Z" fill="${g('v')}" stroke="#8da3cc" stroke-width="3.4"/><path d="M-10 -33Q12 -38 47 -34Q58 -16 54 9Q40 18 12 15Q-12 12 -13 -10T-10 -33Z" fill="none" stroke="${O}" stroke-width="1.6"/>` + gloss(6, -27, 13, 4, -8) + face(13, 36, 10, 25)
        + `<circle cx="-34" cy="-4" r="15" fill="${g('n')}" ${ol}/><circle cx="-34" cy="-4" r="7.5" fill="${g('r')}" class="pp-light"/>` + yazi('ORB\u0130', 20, 29, 9, '#2c3c6e', 2.6);
    } else if (view === 'back') {
      body = ball + cap + `<circle r="33" fill="none" stroke="#a9bcdd" stroke-width="2.6"/><path d="M-28 -14H28L33 0L28 14H-28L-33 0Z" fill="${g('n')}" ${ol}/>${yazi('ORB\u0130', 0, 0.8, 11, CL, 2.4)}` + gloss(-12, -10, 12, 2.6, 0);
    } else {
      body = ball + cap + `<rect x="-43" y="-37" width="86" height="54" rx="26" fill="${g('v')}" stroke="#8da3cc" stroke-width="3.6"/><rect x="-43" y="-37" width="86" height="54" rx="26" fill="none" stroke="${O}" stroke-width="1.6"/>` + gloss(-20, -29, 16, 4.5, -10) + face(-17, 17, 14, 0) + `<circle cx="-33" cy="-41" r="4" fill="${g('r')}"/><circle cx="33" cy="-41" r="4" fill="${g('r')}"/>` + yazi('ORB\u0130', 0, 28.5, 10, '#2c3c6e', 2.6);
    }
    const sideHand = at(-8, 44, 14, hand('pp-armF'));
    return `<ellipse cx="100" cy="193" rx="42" ry="8" fill="${g('sh')}" class="pp-shadow"/>` + part('pp-bob', at(100, 104, 0, part('pp-lean', ringB + flame + beam + nozzle + antenna + (view === 'side' ? '' : hands) + body + ringF + (view === 'side' ? sideHand : ''))));
  }

  // ============================================================== ANİMASYON
  // is-* sınıfları taşıyıcı öğede (oyun), e-* sınıfları svg'nin kendisinde.
  const CSS = `
.pp{overflow:visible;display:block}
.is-flipped .pp-yazi{transform:scaleX(-1)}
.pp-beam{opacity:0}
.pp-kodro .pp-bob{animation:pp-nefes 2.6s ease-in-out infinite}
.pp-orbi .pp-bob{animation:pp-suzul 2.4s ease-in-out infinite}
.pp-shadow{transform-origin:100px 192px}
.pp-orbi .pp-shadow{animation:pp-golge 2.4s ease-in-out infinite}
.pp-head{animation:pp-bas 5.2s ease-in-out infinite}
.pp-eyes{animation:pp-kirp 4.4s linear infinite}
.pp-ant{animation:pp-anten 2.4s ease-in-out infinite}
.pp-light{animation:pp-isik 2.2s ease-in-out infinite}
.pp-flame{animation:pp-alev .28s ease-in-out infinite alternate;transform-origin:0 66px}
.pp-tear{animation:pp-yas 1.3s ease-in infinite}.pp-tear2{animation-delay:.6s}
.pp-armL,.pp-armR{animation:pp-kol 2.6s ease-in-out infinite}
@keyframes pp-nefes{50%{transform:translateY(-2.5px)}}
@keyframes pp-suzul{50%{transform:translateY(-9px)}}
@keyframes pp-golge{50%{transform:scale(.82)}}
@keyframes pp-bas{0%,55%,100%{transform:rotate(0)}65%,80%{transform:rotate(-4deg)}90%{transform:rotate(3deg)}}
@keyframes pp-kirp{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.08)}}
@keyframes pp-anten{50%{transform:rotate(9deg)}}
@keyframes pp-isik{50%{opacity:.45}}
@keyframes pp-alev{from{transform:scaleY(.65)}to{transform:scaleY(1.1)}}
@keyframes pp-yas{0%{opacity:0;transform:translateY(0)}20%{opacity:1}100%{opacity:0;transform:translateY(26px)}}
@keyframes pp-kol{50%{transform:rotate(5deg)}}
/* yürüme: --adim bir tam adım döngüsü */
.is-walking .pp-kodro .pp-bob{animation:pp-yuru-govde calc(var(--adim,.44s)/2) ease-in-out infinite}
.is-walking .pp-head{animation:pp-yuru-bas var(--adim,.44s) ease-in-out infinite}
.is-walking .v-side .pp-legF,.is-walking .v-side .pp-armB{animation:pp-sal var(--adim,.44s) ease-in-out infinite}
.is-walking .v-side .pp-legB,.is-walking .v-side .pp-armF{animation:pp-sal2 var(--adim,.44s) ease-in-out infinite}
.is-walking.is-reverse .v-side [class*=pp-leg],.is-walking.is-reverse .v-side [class*=pp-arm]{animation-direction:reverse}
.is-walking .pp-kodro:not(.v-side) .pp-legL{animation:pp-kaldir var(--adim,.44s) ease-in-out infinite}
.is-walking .pp-kodro:not(.v-side) .pp-legR{animation:pp-kaldir2 var(--adim,.44s) ease-in-out infinite}
.is-walking .pp-kodro:not(.v-side) .pp-armR{animation:pp-kol-sal var(--adim,.44s) ease-in-out infinite}
.is-walking .pp-kodro:not(.v-side) .pp-armL{animation:pp-kol-sal2 var(--adim,.44s) ease-in-out infinite}
/* Oyunda her hücre = bir adım döngüsü + duruş; dosya hâlinde (is-loop) sürekli. */
.is-walking:not(.is-loop) .pp-bob,.is-walking:not(.is-loop) .pp-head,.is-walking:not(.is-loop) [class*=pp-leg],.is-walking:not(.is-loop) [class*=pp-arm]{animation-iteration-count:1!important}
.is-walking:not(.is-loop) .pp-kodro .pp-bob{animation-iteration-count:2!important}
@keyframes pp-sal{0%,100%{transform:rotate(0)}25%{transform:rotate(-36deg)}75%{transform:rotate(36deg)}}
@keyframes pp-sal2{0%,100%{transform:rotate(0)}25%{transform:rotate(36deg)}75%{transform:rotate(-36deg)}}
@keyframes pp-kaldir2{0%,50%,100%{transform:translateY(0)}75%{transform:translateY(-13px) scaleY(.85)}}
@keyframes pp-kol-sal2{0%,50%,100%{transform:rotate(0)}75%{transform:rotate(24deg)}}
@keyframes pp-kaldir{0%,50%,100%{transform:translateY(0)}25%{transform:translateY(-13px) scaleY(.85)}}
@keyframes pp-kol-sal{0%,50%,100%{transform:rotate(0)}25%{transform:rotate(24deg)}}
@keyframes pp-yuru-govde{50%{transform:translateY(-6px)}}
@keyframes pp-yuru-bas{25%{transform:rotate(3deg)}75%{transform:rotate(-3deg)}}
/* ORBİ uçarken öne eğilir, alevi büyür */
.pp-lean{transition:transform .18s ease}
.is-walking .v-side .pp-lean{transform:rotate(13deg)}
.is-walking.is-reverse .v-side .pp-lean{transform:rotate(-13deg)}
.is-walking .pp-orbi:not(.v-side) .pp-lean{transform:scale(1.05,.95)}
.is-walking .pp-flame{animation-name:pp-alev-hizli}
@keyframes pp-alev-hizli{from{transform:scale(1.3,1.2)}to{transform:scale(1.6,1.9)}}
/* dönüş, toplama, çarpma, sevinç */
.is-turning .pp{animation:pp-don .26s ease-out}
@keyframes pp-don{0%{transform:scaleX(.25)}70%{transform:scaleX(1.08)}100%{transform:scaleX(1)}}
.is-collecting .pp{animation:pp-hop .42s ease-out}
.is-collecting .pp-armL,.is-collecting .pp-armR,.is-collecting .pp-armF{animation:pp-uzan .42s ease-out}
@keyframes pp-hop{0%{transform:scale(1.1,.88)}40%{transform:translateY(-16%) scale(.95,1.07)}80%{transform:scale(1.06,.94)}}
@keyframes pp-uzan{40%{transform:rotate(95deg)}}
.is-nod .pp-head,.is-nod .pp-lean{animation:pp-evet .4s ease-in-out}
@keyframes pp-evet{30%{transform:translateY(5px) rotate(4deg)}70%{transform:translateY(-4px) rotate(-3deg)}}
.pp{transform-origin:50% 92%}
.pp-orbi{transform-origin:50% 52%}
.e-celebrate .pp-bob{animation:pp-zipla .62s ease-in-out infinite!important}
.e-celebrate .pp-armL,.e-celebrate .pp-armR{animation:pp-salla .31s ease-in-out infinite alternate!important}
.e-celebrate .pp-legL,.e-celebrate .pp-legR{animation:pp-bacak .62s ease-in-out infinite!important}
.e-celebrate .pp-shadow{animation:pp-golge-z .62s ease-in-out infinite!important}
@keyframes pp-zipla{0%,100%{transform:translateY(0) scale(1.04,.95)}12%{transform:translateY(0) scale(1)}50%{transform:translateY(-20px)}88%{transform:translateY(0)}}
@keyframes pp-golge-z{50%{transform:scale(.6)}}
@keyframes pp-salla{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}
@keyframes pp-bacak{50%{transform:rotate(16deg)}}
.e-happy .pp-armR,.e-guiding .pp-armR{animation:pp-salla .5s ease-in-out infinite alternate}
.e-surprised .pp-head,.e-surprised .pp-lean{animation:pp-sasir 1.1s ease-in-out infinite}
@keyframes pp-sasir{0%,100%{transform:translateY(0)}12%{transform:translateY(-8px)}24%{transform:translateY(0)}}
.e-sad .pp-head,.e-cry .pp-head{animation:pp-uzgun 2.8s ease-in-out infinite}
.e-sad .pp-lean,.e-cry .pp-lean{animation:pp-uzgun 2.8s ease-in-out infinite}
@keyframes pp-uzgun{0%,100%{transform:translateY(5px) rotate(-3deg)}50%{transform:translateY(7px) rotate(3deg)}}
/* ızgarada: hiçbir hareket karonun dışına taşmasın */
.is-grid .pp-orbi .pp-bob{animation-name:pp-suzul-k}
.is-grid.is-collecting .pp{animation-name:pp-hop-k}
.is-grid.is-collecting .pp-armL,.is-grid.is-collecting .pp-armR,.is-grid.is-collecting .pp-armF{animation-name:pp-uzan-k}
.is-grid .e-celebrate .pp-bob{animation-name:pp-zipla-k!important}
.is-grid .e-surprised .pp-head,.is-grid .e-surprised .pp-lean{animation-name:pp-sasir-k}
.is-grid.is-walking .v-side .pp-lean{transform:rotate(8deg)}
.is-grid.is-walking.is-reverse .v-side .pp-lean{transform:rotate(-8deg)}
@keyframes pp-suzul-k{50%{transform:translateY(-4px)}}
@keyframes pp-hop-k{0%{transform:scale(1.04,.84)}45%{transform:scale(.95,1.02)}75%{transform:scale(1.03,.95)}}
@keyframes pp-uzan-k{40%{transform:rotate(55deg)}}
@keyframes pp-zipla-k{0%,100%{transform:translateY(5px) scale(1.02,.95)}50%{transform:translateY(-3px)}}
@keyframes pp-sasir-k{0%,100%{transform:translateY(0)}12%{transform:translateY(-3px)}24%{transform:translateY(0)}}
/* kalem modu (çizim dersleri) */
.is-pen .pp-shadow,.is-pen .pp-flame,.is-pen .pp-beam{display:none}
.is-pen .pp-bob{animation-name:pp-suzul-k}
.is-pen .pp-eyes{translate:var(--bakx,0) var(--baky,0);transition:translate .3s ease}
.is-pen.kalem-solda .pp-armL,.is-pen.kalem-sagda .pp-armR{display:none}
.is-pen.kalemsiz .pp-armL,.is-pen.kalemsiz .pp-armR{display:inline}
.is-pen.kalemsiz .kalem,.is-pen.kalemsiz .kalem-ok{display:none}
.kalem-kol{position:absolute;left:0;top:0;width:0;height:0;transition:transform .38s ease}
.kalem-govde{position:absolute;transform-origin:50% 52%;transition:transform .38s ease}
.kalem,.kalem-ok{position:absolute;left:0;top:0;overflow:visible;transform-origin:0 0}
.kalem-isik{opacity:.55}
.is-lasering .kalem{animation:pp-karala .17s ease-in-out infinite alternate}
.is-lasering .kalem-isik{animation:pp-lazer .09s linear infinite alternate}
.is-lasering .pp-bob{animation-duration:.5s}
.is-lasering .pp-ant{animation-duration:.4s}
.is-pen.is-walking .kalem{transform:translate(8%,-6%)}
.is-pen.is-walking .kalem-isik{opacity:0}
@keyframes pp-karala{from{transform:rotate(-3.5deg)}to{transform:rotate(3.5deg)}}
@keyframes pp-lazer{from{opacity:1}to{opacity:.6}}
@media (prefers-reduced-motion:reduce){.pp,.pp *{animation:none!important}}
`;

  // Dosya olarak yürüyen hâl (ana sayfa kartları): yan görünüm, adım atıyor.
  function walkingSVG(who) {
    const inner = puppetSVG(who, 'side', 'idle');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -20 220 220" width="512" height="512"><style>${CSS}</style><g class="is-walking is-loop" style="--adim:.8s">${inner.replace('viewBox="0 0 200 200"', 'width="200" height="200" viewBox="0 0 200 200"')}</g></svg>`;
  }
  // Çizim derslerinde ORBİ'nin elindeki lazer kalem. Ucu (0,0)'da, gövdesi
  // sağa (+x) uzanıyor; 200 birim = karakterin çizim kutusu. Eli de kalemle
  // birlikte çiziliyor ki karalarken el ve kalem beraber oynasın.
  function penSVG(size) {
    U = `ppk${++uid}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" class="kalem" width="${size}" height="${size}" viewBox="0 0 200 200">${defs()}
      <g class="kalem-isik"><circle r="17" fill="var(--beam,${C})" opacity=".3"/><circle r="8" fill="var(--beam,${C})" opacity=".75"/><circle r="3.4" fill="#fff"/></g>
      <path d="M2 0L22 -9V9Z" fill="var(--beam,${C})" ${ol}/><path d="M22 -10.500H34V10.500H22Z" fill="${g('r')}" ${ol}/>
      <rect x="33" y="-10.5" width="62" height="21" rx="6" fill="#f4f7fd" ${ol}/><path d="M36 5.500H92" stroke="#a9bcdd" stroke-width="6" stroke-linecap="round"/><path d="M39 -5H88" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
      <rect x="66" y="-13" width="34" height="24" rx="12" fill="${g('w')}" ${ol}/><circle cx="60" cy="0" r="14.5" fill="${g('n')}" ${ol}/><path d="M53 -9q-7 4 -3 10M60 -12q-8 5 -5 12" stroke="#8ba2ea" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="84" cy="-1" r="4.4" fill="${g('r')}"/></svg>`;
  }
  // Kalem ucunun gideceği yönü gösteren ok (0° = yukarı).
  function yonOkuSVG(size) {
    return `<svg xmlns="http://www.w3.org/2000/svg" class="kalem-ok" width="${size}" height="${size}" viewBox="0 0 200 200"><path d="M-7 -26V-58H-21L0 -86L21 -58H7V-26Z" fill="#ffc83d" stroke="${O}" stroke-width="5" stroke-linejoin="round"/></svg>`;
  }

  const VIEWS = { down: 'front', up: 'back', left: 'side', right: 'side', front: 'front', back: 'back', side: 'side' };
  function puppetSVG(who, view, pose, standalone) {
    const v = VIEWS[view] || 'front';
    U = `pp${who[0]}${++uid}`;
    const p = POSES[pose] || POSES.idle;
    const inner = (who === 'orbi' ? orbi : kodro)(v, p);
    const size = standalone ? ' width="512" height="512"' : '';
    // Dosya hâlinde zıplama/halka kırpılmasın diye biraz pay bırakıyoruz.
    const vb = standalone ? '-10 -20 220 220' : '0 0 200 200';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${size} class="pp pp-${who} v-${v} e-${pose || 'idle'}">${standalone ? `<style>${CSS}</style>` : ''}${defs()}${inner}</svg>`;
  }

  root.Kodro = root.Kodro || {};
  root.Kodro.puppetSVG = puppetSVG;
  root.Kodro.penSVG = penSVG;
  root.Kodro.yonOkuSVG = yonOkuSVG;
  root.Kodro.puppetCSS = CSS;
  if (typeof document !== 'undefined') {
    const st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  if (typeof module !== 'undefined') module.exports = { puppetSVG, walkingSVG };
})(typeof window !== 'undefined' ? window : globalThis);
