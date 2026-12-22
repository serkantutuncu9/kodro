// tiles.js
// Karoların (zemin, engel, çukur) TEK çizim kaynağı. Her "dünya" kendi
// renkleri, zemin süsleri ve engelleriyle geliyor; seviyeler hangi dünyada
// geçeceğini Kodro.Karo.dunya() ile öğreniyor. Çizimler data-URI olarak bir
// kez üretilip saklanıyor, dosya yüklemesi yok (file:// ile sorunsuz).
(function (root) {
  const K = '#16223f'; // kontur — karakter ve nesnelerle aynı
  const svg = (ic, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>${defs}</defs>${ic}</svg>`;
  const lg = (id, a, b, yon = '0 0 0 1') => { const [x1, y1, x2, y2] = yon.split(' '); return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`; };
  const rg = (id, a, b, c) => `<radialGradient id="${id}" cx=".35" cy=".25" r=".85"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
  const ol = `stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const golge = (rx = 36, y = 90) => `<ellipse cx="50" cy="${y}" rx="${rx}" ry="7" fill="#0a1230" opacity=".28"/>`;
  const p = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
  const c = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
  const l = (d, s, w, e = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
  const yildiz = (x, y, r, f = '#fff', o = 1) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${f}" opacity="${o}"/>`;

  // ------------------------------------------------------------- zemin süsleri
  const ot = (x, y, r) => l(`M${x - 5} ${y - 7}Q${x - 3} ${y - 2} ${x - 1} ${y}M${x} ${y - 10}V${y}M${x + 6} ${y - 7}Q${x + 3} ${y - 2} ${x + 1} ${y}`, r, 2.6);
  const cicek = (x, y, f, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-5" r="3.8" fill="${f}" transform="rotate(${a})"/>`).join('')}<circle r="3" fill="#ffc83d"/></g>`;
  const yaprak = (x, y, a, f) => `<g transform="translate(${x} ${y}) rotate(${a})">${p('M0 -10Q8 -3 0 9Q-8 -3 0 -10Z', f)}${l('M0 -6V12', 'rgba(90,40,10,.5)', 1.5)}</g>`;
  const cakil = (x, y, r, f, g2) => `<ellipse cx="${x}" cy="${y + 1.5}" rx="${r}" ry="${r * 0.72}" fill="${g2}"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.7}" fill="${f}"/>`;
  const mantar = (x, y, f) => `<g transform="translate(${x} ${y})">${p('M-3 0h6l1 9h-8Z', '#fff3df')}${p('M-10 1Q-9 -10 0 -10T10 1Z', f)}${c(-4, -4, 1.8, '#fff')}${c(4, -3, 1.5, '#fff')}</g>`;
  const krater = (x, y, r, k1, k2) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.72}" fill="${k2}"/><ellipse cx="${x}" cy="${y + r * 0.16}" rx="${r * 0.82}" ry="${r * 0.54}" fill="${k1}"/>`;
  const vida = (f) => [[12, 12], [88, 12], [12, 82], [88, 82]].map(([x, y]) => c(x, y, 3, f) + l(`M${x - 1.6} ${y - 1.6}L${x + 1.6} ${y + 1.6}`, 'rgba(0,0,0,.4)', 1.2)).join('');
  const kar = (x, y, r, f) => l([0, 60, 120].map((a) => { const t = (a * Math.PI) / 180; return `M${x - r * Math.cos(t)} ${y - r * Math.sin(t)}L${x + r * Math.cos(t)} ${y + r * Math.sin(t)}`; }).join(''), f, 2);
  const serit = (x, y, w) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="9" rx="2" fill="#ffc83d"/>${Array.from({ length: Math.floor(w / 12) }, (_, i) => `<path d="M${i * 12 + 2} 9l5 -9h5l-5 9Z" fill="#2a2d3f"/>`).join('')}</div></g>`.replace('</div>', '');

  // Her dünya: a/b dama tonları, dip (karonun kalınlığı), ara (karolar arası),
  // sus: zemin süsleri, engel: engel adları, blok: labirent duvarı.
  const DUNYA = {
    cayir: { ad: 'Çayır', a: ['#97dc5f', '#7ccb49'], b: ['#86cf50', '#6cbb3c'], dip: '#458a2a', ara: '#35701f',
      sus: [ot(22, 30, '#5cab33') + ot(74, 70, '#5cab33'), cicek(24, 26, '#fff') + cicek(78, 66, '#fff', 0.8) + ot(66, 30, '#5cab33'), cicek(76, 24, '#ff8fb1') + cicek(22, 70, '#ff8fb1', 0.8), cakil(26, 72, 8, '#d9dfe6', '#8d9aa8') + cakil(38, 77, 5, '#c4ccd6', '#8d9aa8') + ot(74, 28, '#5cab33'), mantar(78, 68, '#f04d3e') + ot(24, 30, '#5cab33'), cicek(24, 24, '#ffe06a') + cicek(40, 20, '#ffe06a', 0.7) + ot(76, 74, '#5cab33')],
      engel: ['kaya', 'cali', 'kutuk', 'agac', 'sandik'], blok: 'citbitki', tas: ['#e3e8ef', '#a9b4c2', '#697689'] },
    sonbahar: { ad: 'Sonbahar', a: ['#f2cd72', '#e2b451'], b: ['#e7bf60', '#d4a440'], dip: '#9a6a22', ara: '#7c5218',
      sus: [yaprak(24, 28, 30, '#e8622c') + yaprak(76, 70, -50, '#c9401f'), yaprak(74, 24, 80, '#f08a24') + ot(24, 72, '#b98a2c'), mantar(24, 68, '#b5542a') + yaprak(74, 28, -20, '#e8622c'), yaprak(28, 74, 120, '#c9401f') + yaprak(44, 24, 10, '#f08a24') + yaprak(78, 60, -70, '#e8622c'), cakil(76, 72, 8, '#d8c3a5', '#97805c') + yaprak(26, 26, 50, '#f08a24')],
      engel: ['kaya', 'kabak', 'kutuk', 'sonagac', 'sandik'], blok: 'citbitki', tas: ['#efe2cd', '#c3ab88', '#82694a'] },
    col: { ad: 'Çöl', a: ['#fbe3a8', '#f1cf85'], b: ['#f5d896', '#e9c373'], dip: '#b98a45', ara: '#946b30',
      sus: [l('M14 30Q28 22 42 30T70 30M34 70Q48 62 62 70T88 70', '#dcb468', 3), cakil(26, 70, 8, '#e0b98a', '#a87a4a') + cakil(38, 75, 5, '#d3a877', '#a87a4a') + l('M54 28Q66 21 80 28', '#dcb468', 3), `<g transform="translate(76 26) rotate(20)">${p('M0 -9L2.6 -3L9 -2.6L4 1.6L5.6 8L0 4.4L-5.6 8L-4 1.6L-9 -2.6L-2.6 -3Z', '#f08a5c')}</g>` + l('M14 72Q28 65 42 72', '#dcb468', 3), ot(24, 30, '#9db04d') + ot(76, 74, '#9db04d'), l('M18 26Q32 18 46 26M54 74Q68 66 82 74', '#dcb468', 3) + cakil(76, 28, 5, '#e0b98a', '#a87a4a')],
      engel: ['kaktus', 'kaya', 'palmiye', 'testi', 'kaktus2'], blok: 'kumduvar', tas: ['#f6d6a4', '#d69e62', '#935f35'] },
    kar: { ad: 'Karlar', a: ['#d8ecfd', '#bcd9f4'], b: ['#cae3fa', '#aacdef'], dip: '#6d9ccb', ara: '#5480b0',
      sus: [kar(26, 28, 8, '#fff') + kar(76, 72, 6, '#fff'), `<ellipse cx="26" cy="72" rx="15" ry="7" fill="#fff" opacity=".9"/><ellipse cx="74" cy="26" rx="10" ry="5" fill="#fff" opacity=".8"/>`, l('M20 24L34 34L30 46M34 34L46 30', '#8fb9e2', 2.4) + kar(76, 70, 6, '#fff'), [[22, 70], [36, 64], [50, 70], [64, 64]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="5.5" fill="#93bbe3"/>`).join('') + kar(76, 24, 7, '#fff'), kar(74, 26, 9, '#fff') + `<ellipse cx="28" cy="74" rx="11" ry="5" fill="#fff" opacity=".85"/>`],
      engel: ['karagac', 'buz', 'kardan', 'kaya', 'karagac'], blok: 'buzduvar', tas: ['#f4f9ff', '#a9c0dc', '#6280a6'] },
    uzay: { ad: 'Derin Uzay', a: ['#2b4188', '#1d2f6b'], b: ['#24387a', '#17265a'], dip: '#0b1437', ara: '#070d26',
      sus: [yildiz(24, 26, 7, '#ffe9a8') + c(72, 66, 1.8, '#fff') + c(60, 24, 1.4, '#9fd0ff') + c(30, 72, 1.5, '#fff'), yildiz(76, 70, 6, '#bfe6ff') + c(24, 30, 1.8, '#fff') + c(46, 20, 1.3, '#fff'), l('M20 30L38 22L54 34L76 24', '#5f7fd0', 1.6) + [[20, 30], [38, 22], [54, 34], [76, 24]].map(([x, y]) => c(x, y, 2.8, '#dcecff')).join(''), `<g transform="translate(74 28) rotate(-18)"><circle r="9" fill="#e88a5c"/><path d="M-9 0A9 9 0 0 0 9 0Z" fill="#b65f3a"/><ellipse rx="16" ry="4" fill="none" stroke="#ffd9a0" stroke-width="2.4"/></g>` + c(24, 70, 1.8, '#fff') + c(40, 78, 1.3, '#9fd0ff'), l('M18 22L36 36', '#8fd0ff', 3, 'opacity=".55"') + c(38, 38, 4, '#e8f8ff') + c(74, 70, 1.8, '#fff')],
      engel: ['goktasi', 'uydu', 'gezegen', 'goktasi2', 'roket'], blok: ['goktasi', 'goktasi2'], tas: ['#8c93ad', '#555c78', '#2b304a'] },
    nebula: { ad: 'Mor Nebula', a: ['#6a3fa8', '#4d2a86'], b: ['#5c3498', '#402273'], dip: '#23104a', ara: '#180a36',
      sus: [`<ellipse cx="32" cy="32" rx="22" ry="11" fill="#ff7ad0" opacity=".28"/><ellipse cx="40" cy="28" rx="11" ry="5" fill="#ffc1ec" opacity=".35"/>` + c(76, 72, 1.8, '#fff'), yildiz(74, 26, 7, '#ffd1f3') + c(26, 70, 1.8, '#fff') + c(36, 26, 1.4, '#ffd1f3'), `<ellipse cx="68" cy="68" rx="22" ry="10" fill="#5fc8ff" opacity=".26"/>` + yildiz(24, 26, 5, '#fff'), l('M20 72Q34 56 50 70T80 62', '#ff9be0', 3, 'opacity=".4"') + c(70, 24, 1.8, '#fff'), yildiz(28, 70, 6, '#ffe9a8') + yildiz(44, 24, 4, '#fff') + c(76, 34, 1.8, '#fff')],
      engel: ['goktasi', 'kristalkaya', 'gezegen2', 'uydu', 'goktasi2'], blok: 'kristalkaya', tas: ['#c5a0ef', '#7a4fb5', '#3d2270'] },
    ay: { ad: 'Ay Yüzeyi', a: ['#b5bdd1', '#989fb8'], b: ['#a7b0c6', '#8b93ad'], dip: '#565e78', ara: '#3f465d',
      sus: [krater(28, 30, 12, '#7f87a2', '#c9d0e0') + krater(74, 72, 7, '#7f87a2', '#c9d0e0'), krater(72, 28, 10, '#7f87a2', '#c9d0e0'), [[24, 70], [34, 60], [44, 70], [54, 60]].map(([x, y]) => `<rect x="${x - 3}" y="${y - 5}" width="6" height="10" rx="3" fill="#7f87a2"/>`).join(''), cakil(26, 72, 8, '#cdd4e3', '#6f7791') + cakil(38, 76, 4.5, '#cdd4e3', '#6f7791') + krater(74, 28, 6, '#7f87a2', '#c9d0e0'), krater(26, 72, 9, '#7f87a2', '#c9d0e0') + krater(46, 26, 5, '#7f87a2', '#c9d0e0')],
      engel: ['goktasi', 'uydu', 'roket', 'goktasi2', 'bayrak'], blok: ['goktasi', 'goktasi2'], tas: ['#9a94bd', '#645f8c', '#35315a'] },
    guverte: { ad: 'İstasyon Güvertesi', a: ['#a3b3cc', '#8798b5'], b: ['#95a6c1', '#7a8ba9'], dip: '#4b5a78', ara: '#323e58',
      sus: [vida('#d5deec') + `<rect x="22" y="22" width="56" height="50" rx="7" fill="none" stroke="#6c7d9c" stroke-width="2.5"/>`, vida('#d5deec') + [34, 44, 54].map((y) => `<rect x="28" y="${y}" width="44" height="5" rx="2.5" fill="#54647f"/>`).join(''), vida('#d5deec') + serit(20, 68, 60), `<circle cx="50" cy="47" r="25" fill="#7c8dab" stroke="#5d6e8d" stroke-width="3"/><path d="M50 30V64M33 47H67" stroke="#5d6e8d" stroke-width="3"/>` + vida('#d5deec'), vida('#d5deec') + `<rect x="30" y="18" width="40" height="7" rx="3.5" fill="#7ff0ff"/><rect x="30" y="18" width="40" height="3" rx="1.5" fill="#fff"/>` + l('M50 25V70', '#6c7d9c', 2.5)],
      engel: ['dolap', 'konsol', 'varil', 'kutu', 'sunucu'], blok: 'panel', tas: ['#dfe7f3', '#9fb0cb', '#5b6c8c'] },
    laboratuvar: { ad: 'Laboratuvar', a: ['#e4edf4', '#cbd8e4'], b: ['#d8e4ee', '#bccbda'], dip: '#7d93aa', ara: '#647a92',
      sus: [p('M50 22L72 34V59L50 71L28 59V34Z', 'none', 'stroke="#9fc9d6" stroke-width="3"'), l('M14 30H38L48 42V74M86 66H66L58 56', '#7fc7cf', 3) + c(38, 30, 3.5, '#3fb5bf') + c(66, 66, 3.5, '#3fb5bf'), `<rect x="20" y="20" width="60" height="54" rx="9" fill="none" stroke="#b3c4d3" stroke-width="2.5"/>` + c(50, 47, 8, '#8fe0d4') + c(48, 44, 2.6, '#fff'), c(28, 30, 5, '#a5e3da') + c(40, 24, 3, '#a5e3da') + c(74, 70, 6, '#b9d7f5') + c(62, 76, 3, '#b9d7f5'), serit(20, 68, 60)],
      engel: ['tup', 'sunucu', 'konsol', 'dolap', 'mikroskop'], blok: 'cam', tas: ['#ffffff', '#b6cbdc', '#6e89a2'] },
    reaktor: { ad: 'Reaktör', a: ['#6a7090', '#525777'], b: ['#5e6484', '#484d6c'], dip: '#262a42', ara: '#181b2d',
      sus: [vida('#9aa1c2') + l('M16 47H84', '#f08a24', 5) + l('M16 45.5H84', '#ffd27a', 1.6), vida('#9aa1c2') + serit(20, 66, 60), `<circle cx="50" cy="47" r="22" fill="#3c415e"/><circle cx="50" cy="47" r="14" fill="#f08a24" opacity=".85"/><circle cx="50" cy="47" r="7" fill="#ffe08a"/>`, vida('#9aa1c2') + [30, 42, 54, 66].map((x) => `<rect x="${x}" y="26" width="6" height="42" rx="3" fill="#373b57"/>`).join(''), l('M50 8V40L28 60V84M50 40L74 60V84', '#7b82a8', 4) + c(50, 40, 5, '#f08a24')],
      engel: ['varil', 'cekirdek', 'kutu', 'dolap', 'sunucu'], blok: 'panel2', tas: ['#a8afce', '#646b8f', '#343854'] },
    // Uzay yolu: boşlukta yüzen yol panelleri (okul öncesi Ünite 8)
    uzayyolu: { ad: 'Uzay Yolu', a: ['#a9b9d9', '#7f93bd'], b: ['#9fb0d2', '#7689b3'], dip: '#2c3a66', ara: '#0b1033',
      sus: ['', '', '', ''], engel: ['goktasi', 'uydu'], blok: ['goktasi', 'goktasi2'], tas: ['#8c93ad', '#555c78', '#2b304a'] },
    // Göl: sağlam karolar buz-taşı, arası ve boş hücreler su (okul öncesi Ünite 6)
    gol: { ad: 'Göl', a: ['#f4fafe', '#d9eaf6'], b: ['#eaf4fb', '#cfe3f1'], dip: '#86abc8', ara: '#2f8fd0',
      sus: ['', '', '', ''],
      engel: ['buz', 'kaya'], blok: 'buzduvar', tas: ['#f4f9ff', '#a9c0dc', '#6280a6'] },
  };

  // ---------------------------------------------------------------- engeller
  const kayaCiz = (t) => svg(golge(40) + p('M12 84L16 52L34 26L60 18L82 38L90 72L86 86Q50 94 12 84Z', 'url(#g)', ol) + p('M34 26L60 18L66 44L42 52Z', t[0], 'opacity=".75"') + p('M66 44L82 38L90 72L70 70Z', t[2], 'opacity=".45"') + p('M42 52L66 44L70 70L44 80Z', t[1], 'opacity=".5"') + l('M34 26L42 52L16 60M42 52L44 80M42 52L66 44L60 18M66 44L70 70L88 74', K, 1.6, 'opacity=".35"') + `<ellipse cx="40" cy="34" rx="9" ry="4" fill="#fff" opacity=".6" transform="rotate(-25 40 34)"/>`, lg('g', t[0], t[2], '0 0 1 1'));
  const agacCiz = (a, b, kar2) => svg(golge(28) + `<rect x="43" y="70" width="14" height="20" rx="4" fill="#8a5a34" ${ol}/>` + [[74, 40], [54, 33], [34, 25]].map(([y, w]) => p(`M50 ${y - 32}L${50 + w} ${y}Q50 ${y + 9} ${50 - w} ${y}Z`, 'url(#g)', ol) + (kar2 ? p(`M50 ${y - 32}L${50 + w * 0.5} ${y - 16}Q${50 + w * 0.25} ${y - 9} ${50 + w * 0.1} ${y - 15}Q${50 - w * 0.2} ${y - 7} ${50 - w * 0.5} ${y - 16}Z`, '#fff') : p(`M46 ${y - 24}L${50 - w * 0.6} ${y - 5}L${50 - w * 0.25} ${y - 3}Z`, '#fff', 'opacity=".25"'))).join(''), lg('g', a, b, '0 0 1 1'));
  const goktasiCiz = (t, yon) => svg(golge(34) + `<g transform="rotate(${yon} 50 50)">${p('M50 10Q74 10 84 30Q96 52 82 72Q66 92 42 88Q16 84 11 58Q8 32 26 18Q38 10 50 10Z', 'url(#g)', ol)}${[[36, 34, 10], [66, 50, 12], [38, 66, 8], [60, 24, 5], [58, 76, 5]].map(([x, y, r]) => c(x, y, r, t[2], 'opacity=".8"') + c(x + 1.5, y + 2, r * 0.75, t[1], 'opacity=".55"')).join('')}</g><ellipse cx="32" cy="22" rx="10" ry="4.5" fill="#fff" opacity=".45" transform="rotate(-35 32 22)"/>`, rg('g', t[0], t[1], t[2]));
  const gezegenCiz = (a, b, d, h) => svg(l('M8 60A46 13 -14 0 1 92 40', h, 7, 'opacity=".65"') + c(50, 50, 30, 'url(#g)', ol) + p('M22 42Q50 50 79 40L80 48Q50 58 21 50Z', d, 'opacity=".4"') + p('M26 64Q50 72 74 64L70 70Q50 78 31 71Z', d, 'opacity=".4"') + l('M8 60A46 13 -14 0 0 92 40', K, 10) + l('M8 60A46 13 -14 0 0 92 40', h, 6) + `<ellipse cx="39" cy="32" rx="9" ry="5" fill="#fff" opacity=".6" transform="rotate(-30 39 32)"/>`, rg('g', a, b, d));
  const kutuCiz = (a, b, c2, ic) => svg(golge(40) + `<rect x="13" y="16" width="74" height="72" rx="9" fill="url(#g)" ${ol}/><path d="M16 78V79Q16 86 22 86H78Q84 86 84 79V78Z" fill="${c2}" opacity=".6"/><path d="M19 22H81" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".6"/>${ic}`, lg('g', a, b));
  const blokCiz = (a, b, dip, ic) => svg(`<rect x="1" y="1" width="98" height="98" rx="9" fill="${dip}"/><rect x="1" y="1" width="98" height="82" rx="9" fill="url(#g)"/>${ic}<rect x="1.5" y="1.5" width="97" height="97" rx="9" fill="none" stroke="${K}" stroke-width="3"/><path d="M8 6H92" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>`, lg('g', a, b));

  const ENGEL = {
    kaya: (d) => kayaCiz(d.tas),
    cali: () => svg(golge(38) + [[30, 62, 22], [70, 62, 22], [50, 70, 24], [38, 40, 20], [63, 40, 20], [50, 28, 17]].map(([x, y, r]) => c(x, y, r, 'url(#g)', ol)).join('') + [[30, 62, 20], [70, 62, 20], [50, 68, 22], [38, 41, 18], [63, 41, 18], [50, 30, 15]].map(([x, y, r]) => c(x, y, r, 'url(#g)')).join('') + [[34, 56], [66, 70], [52, 36], [70, 46]].map(([x, y]) => c(x, y, 4, '#f04d3e') + c(x - 1.2, y - 1.4, 1.2, '#fff')).join(''), rg('g', '#b4ec7a', '#55a83a', '#26692a')),
    kutuk: () => svg(golge(38) + p('M20 34V78Q20 90 50 90T80 78V34Z', 'url(#g)', ol) + l('M32 50V76M46 54V84M62 52V80M72 48V70', '#5d3a1e', 2.4, 'opacity=".6"') + `<ellipse cx="50" cy="34" rx="30" ry="14" fill="#f3d6a2" ${ol}/><ellipse cx="50" cy="34" rx="20" ry="9" fill="none" stroke="#c08f55" stroke-width="2.4"/><ellipse cx="50" cy="34" rx="10" ry="4.4" fill="none" stroke="#c08f55" stroke-width="2.4"/>` + p('M78 56Q92 48 94 58Q90 68 79 66Z', '#7cc24a', ol), lg('g', '#b9824e', '#74481f', '0 0 1 0')),
    agac: () => agacCiz('#8fdc6a', '#237a3a'), sonagac: () => agacCiz('#ffb04a', '#c9401f'), karagac: () => agacCiz('#5fb58f', '#1f6658', true),
    sandik: () => kutuCiz('#e2ab66', '#b1763a', '#70431b', `<path d="M16 40H84M16 63H84" stroke="#7d4f24" stroke-width="3"/><path d="M24 24L76 82M76 24L24 82" stroke="#7d4f24" stroke-width="9"/><path d="M24 24L76 82M76 24L24 82" stroke="#d1995a" stroke-width="5"/>${[[22, 25], [78, 25], [22, 80], [78, 80]].map(([x, y]) => c(x, y, 2.6, '#5d3a1e')).join('')}`),
    kabak: () => svg(golge(40) + [[28, 60, 20, 27], [72, 60, 20, 27], [39, 58, 19, 30], [61, 58, 19, 30], [50, 58, 15, 31]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#g)" stroke="#8c3a0c" stroke-width="2.6"/>`).join('') + p('M45 30Q44 16 56 12L60 17Q53 20 55 30Z', '#5f8f35', ol) + `<ellipse cx="36" cy="44" rx="5" ry="10" fill="#fff" opacity=".4" transform="rotate(15 36 44)"/>`, rg('g', '#ffc36b', '#f5832a', '#b94a10')),
    kaktus: () => svg(golge(28) + p('M22 40Q22 32 29 32T36 40V52H42V22Q42 10 50 10T58 22V62H64V48Q64 40 71 40T78 48V62Q78 74 66 74H58V90H42V64H34Q22 64 22 52Z', 'url(#g)', ol) + l('M50 18V84M29 38V50M71 46V60', '#2a7a45', 2.4, 'opacity=".55"') + l('M46 26h-1M54 36h1M46 48h-1M54 60h1M46 74h-1', '#fff', 2.6) + cicek(50, 11, '#ff8fb1', 1.15), lg('g', '#8fe08a', '#2f9a55', '0 0 1 0')),
    kaktus2: () => svg(golge(34) + `<ellipse cx="50" cy="58" rx="32" ry="33" fill="url(#g)" ${ol}/>` + l('M50 26V90M34 30Q22 58 34 86M66 30Q78 58 66 86', '#2a7a45', 2.4, 'opacity=".55"') + l('M42 40l-2 -2M58 40l2 -2M42 60l-2 -2M58 60l2 -2M26 52l-2 -2M74 52l2 -2M42 78l-2 -2M58 78l2 -2', '#fff', 2.8) + cicek(50, 25, '#ffd44a', 1.5), rg('g', '#b5f0a0', '#4db065', '#1f7040')),
    palmiye: () => svg(golge(28) + p('M46 90Q44 66 51 44L60 46Q54 66 58 90Z', 'url(#g)', ol) + l('M46 78H57M46 68H56M48 57H57', '#7a4c22', 2.4) + [-150, -110, -60, -20, 20, 160].map((a) => `<g transform="translate(55 43) rotate(${a}) scale(.92)">${p('M0 0Q20 -14 42 0Q22 4 0 0Z', '#3fa757', ol)}</g>`).join('') + c(49, 48, 5, '#8a5a34', ol) + c(60, 50, 5, '#8a5a34', ol), lg('g', '#d9a566', '#9a6633', '0 0 1 0')),
    testi: () => svg(golge(30) + p('M36 20H64L61 32Q84 44 80 66Q76 90 50 90T20 66Q16 44 39 32Z', 'url(#g)', ol) + `<ellipse cx="50" cy="20" rx="15" ry="5" fill="#6e2f17" ${ol}/>` + p('M19 54Q50 64 81 54L81 64Q50 74 20 64Z', '#fff3df') + l('M24 60L32 66L40 61L48 68L56 62L64 67L76 60', '#2f7fb5', 3) + `<ellipse cx="36" cy="44" rx="5" ry="9" fill="#fff" opacity=".45" transform="rotate(20 36 44)"/>`, rg('g', '#f5a377', '#cf6a3c', '#86361a')),
    buz: () => svg(golge(38) + p('M14 34L50 18L86 34V74L50 90L14 74Z', 'url(#g)', ol) + p('M14 34L50 50L86 34L50 18Z', '#f2fbff', 'opacity=".9"') + p('M50 50V90L86 74V34Z', '#4f9ad6', 'opacity=".35"') + l('M14 34L50 50L86 34M50 50V90', '#fff', 2.4, 'opacity=".8"') + l('M24 50L34 68M30 46L38 60', '#fff', 3.4, 'opacity=".85"'), lg('g', '#d5f1ff', '#6db6e8', '0 0 1 1')),
    kardan: () => svg(golge(32) + c(50, 68, 24, 'url(#g)', ol) + c(50, 34, 18, 'url(#g)', ol) + p('M32 46Q50 56 68 46L69 53Q50 63 31 53Z', '#f04d3e', ol) + p('M62 52L70 70L62 72L57 55Z', '#f04d3e', ol) + c(44, 31, 2.8, K) + c(57, 31, 2.8, K) + p('M50 35L64 39L50 41Z', '#f5832a', 'stroke="#16223f" stroke-width="1.6"') + c(50, 66, 2.6, K) + c(50, 77, 2.6, K) + `<rect x="36" y="4" width="28" height="13" rx="3" fill="#2c3c6e" ${ol}/><rect x="29" y="15" width="42" height="6" rx="3" fill="#2c3c6e" ${ol}/>`, rg('g', '#ffffff', '#e8f3ff', '#9dbfe2')),
    goktasi: (d) => goktasiCiz(d.tas, 0), goktasi2: (d) => goktasiCiz(d.tas, 130),
    uydu: () => svg(`<g transform="rotate(-24 50 50)">${[4, 66].map((x) => `<rect x="${x}" y="34" width="30" height="32" rx="3" fill="url(#g)" ${ol}/>` + l(`M${x + 10} 35V65M${x + 20} 35V65M${x + 1} 50H${x + 29}`, '#bfe0ff', 1.8)).join('')}<path d="M34 50H66" stroke="${K}" stroke-width="7"/><rect x="38" y="26" width="24" height="48" rx="7" fill="#eef3fb" ${ol}/><rect x="42" y="34" width="16" height="11" rx="3" fill="#ffc83d"/><circle cx="50" cy="58" r="6" fill="#f04d3e" ${ol}/><path d="M38 24Q50 10 62 24Z" fill="#c5d2e6" ${ol}/><path d="M50 16V6" stroke="${K}" stroke-width="3"/><circle cx="50" cy="5" r="3.5" fill="#35c8ff"/></g>`, lg('g', '#5fa8ff', '#1d4fb0')),
    gezegen: () => gezegenCiz('#ffd9a8', '#f09a4e', '#a3491d', '#ffe3a8'), gezegen2: () => gezegenCiz('#b9fff0', '#3fc4b4', '#14606e', '#ffa3dd'),
    roket: () => svg(golge(22) + p('M34 62L18 82L36 80ZM66 62L82 82L64 80Z', '#f04d3e', ol) + p('M50 6Q72 26 68 62L62 80H38L32 62Q28 26 50 6Z', 'url(#g)', ol) + p('M50 6Q62 17 66 32H34Q38 17 50 6Z', '#f04d3e', ol) + c(50, 46, 9.5, '#35c8ff', ol) + c(47, 43, 3, '#fff') + p('M42 81H58L50 97Z', '#ffc83d', ol), lg('g', '#ffffff', '#a9bcdd', '0 0 1 0')),
    bayrak: () => svg(golge(30) + `<ellipse cx="46" cy="84" rx="26" ry="9" fill="#7f87a2" ${ol}/><rect x="36" y="12" width="6" height="72" rx="3" fill="#e8edf6" ${ol}/>` + p('M42 16Q56 8 68 16T90 16V50Q80 56 68 50T42 50Z', 'url(#g)', ol) + l('M56 26L50 33L56 40M74 26L80 33L74 40M68 24L62 42', '#fff', 3.6), lg('g', '#ff7a66', '#cf2f26')),
    kristalkaya: () => svg(golge(38) + p('M14 86L22 46L34 34L42 60L44 86Z', 'url(#g)', ol) + p('M86 86L80 52L68 42L60 62L58 86Z', 'url(#g)', ol) + p('M34 88L36 34L50 10L65 34L67 88Z', 'url(#g)', ol) + p('M36 34L50 10L50 88L34 88Z', '#fff', 'opacity=".28"') + l('M50 12V86M36 34L50 42L65 34', '#fff', 1.8, 'opacity=".6"'), lg('g', '#ffb5f0', '#8a3fd0', '0 0 1 1')),
    dolap: () => kutuCiz('#dfe9f7', '#93a8c9', '#54678a', `<rect x="22" y="28" width="25" height="50" rx="4" fill="#b8c9e2" stroke="${K}" stroke-width="2"/><rect x="53" y="28" width="25" height="50" rx="4" fill="#b8c9e2" stroke="${K}" stroke-width="2"/>${l('M27 36H42M27 42H42M58 36H73M58 42H73', '#5d7299', 2.4)}<rect x="41" y="54" width="3.6" height="11" rx="1.8" fill="${K}"/><rect x="56" y="54" width="3.6" height="11" rx="1.8" fill="${K}"/>`),
    konsol: () => svg(golge(40) + p('M16 60L10 88H90L84 60Z', '#8ea3c4', ol) + `<rect x="12" y="12" width="76" height="50" rx="9" fill="url(#g)" ${ol}/><rect x="19" y="19" width="62" height="36" rx="5" fill="#0f2b4d"/>` + l('M24 42L34 42L40 28L48 50L54 36L60 42H76', '#5ff0c8', 3) + [24, 36, 48, 60, 72].map((x, i) => `<rect x="${x - 3}" y="70" width="9" height="7" rx="2" fill="${['#f04d3e', '#ffc83d', '#2fb96b', '#35c8ff', '#fff'][i]}"/>`).join(''), lg('g', '#e9f0fa', '#a9bcd8')),
    varil: () => svg(golge(32) + p('M20 22V80Q20 90 50 90T80 80V22Z', 'url(#g)', ol) + `<ellipse cx="50" cy="22" rx="30" ry="11" fill="#ffd27a" ${ol}/><ellipse cx="50" cy="22" rx="20" ry="6.5" fill="#d98a20"/>` + l('M20 42Q50 54 80 42M20 70Q50 82 80 70', K, 2.4, 'opacity=".55"') + p('M50 48L62 69H38Z', '#16223f') + l('M50 55V61M50 65V65.4', '#ffc83d', 3.2), lg('g', '#ffb84a', '#c96a12', '0 0 1 0')),
    kutu: () => kutuCiz('#7fc6ef', '#3b7fc0', '#1e4a80', `<rect x="21" y="27" width="58" height="50" rx="5" fill="none" stroke="#1e4a80" stroke-width="3.4"/><rect x="36" y="40" width="28" height="22" rx="3" fill="#fff"/>${l('M44 46L39.500 51L44 56M56 46L60.500 51L56 56', '#f04d3e', 3)}`),
    sunucu: () => kutuCiz('#5f6f94', '#36436a', '#1c2545', [27, 44, 61].map((y, i) => `<rect x="21" y="${y}" width="58" height="13" rx="3.5" fill="#1a2444"/>${c(29, y + 6.5, 3, ['#2fe08a', '#ffc83d', '#2fe08a'][i])}${c(38, y + 6.5, 3, '#35c8ff')}${l(`M50 ${y + 4}H73M50 ${y + 9}H73`, '#5f6f94', 2)}`).join('')),
    tup: () => svg(golge(32) + `<rect x="26" y="10" width="48" height="78" rx="9" fill="#dff6ff" opacity=".75"/><path d="M28 42Q39 36 50 42T72 42V78Q72 86 64 86H36Q28 86 28 78Z" fill="url(#g)"/>${c(40, 62, 5, '#fff', 'opacity=".6"')}${c(58, 54, 3.4, '#fff', 'opacity=".6"')}${c(55, 74, 4, '#fff', 'opacity=".6"')}<rect x="26" y="10" width="48" height="78" rx="9" fill="none" ${ol}/><rect x="20" y="6" width="60" height="13" rx="5" fill="#8ea3c4" ${ol}/><rect x="20" y="80" width="60" height="12" rx="5" fill="#8ea3c4" ${ol}/><path d="M34 26V72" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>`, lg('g', '#8ff5c8', '#17a98c')),
    mikroskop: () => svg(golge(34) + `<rect x="18" y="80" width="64" height="11" rx="5" fill="#2c3c6e" ${ol}/>` + l('M60 80Q84 66 72 40L58 26', K, 13) + l('M60 80Q84 66 72 40L58 26', '#dfe9f7', 7.5) + `<g transform="rotate(-28 46 36)"><rect x="36" y="10" width="20" height="46" rx="5" fill="url(#g)" ${ol}/><rect x="39" y="3" width="14" height="10" rx="3" fill="#2c3c6e" ${ol}/><rect x="40" y="55" width="12" height="9" rx="2" fill="#35c8ff" ${ol}/></g><rect x="24" y="69" width="38" height="7" rx="3" fill="#8ea3c4" ${ol}/>`, lg('g', '#ffffff', '#9fb4d4', '0 0 1 0')),
    cekirdek: () => svg(golge(36) + `<rect x="16" y="74" width="68" height="16" rx="6" fill="#4a5074" ${ol}/><rect x="16" y="8" width="68" height="14" rx="6" fill="#4a5074" ${ol}/><rect x="24" y="22" width="52" height="52" rx="6" fill="#241a2e" ${ol}/><circle cx="50" cy="48" r="24" fill="#ff8a24" opacity=".35"/><circle cx="50" cy="48" r="16" fill="url(#g)"/>` + l('M30 30L38 40M70 30L62 40M30 66L38 56M70 66L62 56', '#ffd27a', 3), rg('g', '#fffbe0', '#ffc13d', '#f0601c')),
    // labirent duvarları: hücreyi tam dolduran bloklar
    citbitki: (d) => { const r = d === DUNYA.sonbahar ? ['#9c9a3a', '#6f7226', '#474a14', '#c9822c', '#878b30', '#f2c767'] : ['#6fc04a', '#3f9133', '#2a6424', '#7fd058', '#58ab3e', '#b5ee8c']; return blokCiz(r[0], r[1], r[2], [[16, 20], [38, 14], [62, 20], [84, 16], [26, 42], [50, 38], [74, 44], [14, 64], [40, 62], [64, 66], [86, 64]].map(([x, y], i) => c(x, y, 12, i % 2 ? r[3] : r[4], 'opacity=".85"') + c(x - 3, y - 4, 4, r[5], 'opacity=".7"')).join('')); },
    kumduvar: () => blokCiz('#eebf7c', '#d59c58', '#94602f', l('M2 28H98M2 56H98M34 2V28M70 2V28M18 28V56M52 28V56M86 28V56M34 56V83M70 56V83', '#a8733a', 3) + l('M8 10H26M42 38H46M60 66H64', '#ffe3b4', 3)),
    buzduvar: () => blokCiz('#8fcdf7', '#4d97d6', '#24598f', l('M2 42H98M50 2V42M26 42V83M76 42V83', '#2f78b8', 3) + l('M12 14L26 30M60 12L70 24M38 54L46 64', '#fff', 4.5)),
    panel: () => blokCiz('#5d719b', '#42557f', '#212f52', `<rect x="13" y="13" width="74" height="56" rx="7" fill="#33446b"/><rect x="20" y="20" width="60" height="42" rx="5" fill="#4d6290"/>` + l('M34 20V62M50 20V62M66 20V62', '#33446b', 3) + [[8, 8], [92, 8], [8, 76], [92, 76]].map(([x, y]) => c(x, y, 2.8, '#dfe7f3')).join('')),
    panel2: () => blokCiz('#7a81a6', '#4f5578', '#23273f', `<rect x="12" y="14" width="76" height="54" rx="7" fill="#3a3f5c"/>` + serit(20, 20, 60) + serit(20, 53, 60) + `<rect x="24" y="36" width="52" height="10" rx="5" fill="#f08a24"/><rect x="24" y="36" width="52" height="4" rx="2" fill="#ffd27a"/>`),
    cam: () => blokCiz('#f4fbff', '#bcd6e6', '#7795ae', `<rect x="11" y="12" width="78" height="60" rx="8" fill="#9fdbe6" opacity=".75"/>` + l('M24 60L50 22M44 62L72 22', '#fff', 6, 'opacity=".8"') + c(92, 8, 2.6, '#7795ae') + c(8, 8, 2.6, '#7795ae')),
  };

  // ---------------------------------------------------------------- çukurlar
  const cukurCiz = (kenar, acik, ic1, ic2, ek = '') => svg(`<ellipse cx="50" cy="52" rx="44" ry="37" fill="${kenar}"/><ellipse cx="50" cy="50" rx="43" ry="35" fill="${acik}"/><ellipse cx="50" cy="54" rx="36" ry="29" fill="url(#g)" ${ol}/><path d="M17 46Q24 27 50 26T83 46Q74 34 50 34T17 46Z" fill="#000" opacity=".35"/>${ek}`, lg('g', ic2, ic1));
  const CUKUR = {
    cayir: () => cukurCiz('#4b8a2c', '#a9713f', '#6b3f1f', '#21110a', ot(14, 30, '#4b8a2c') + ot(86, 82, '#4b8a2c') + cakil(80, 24, 6, '#d9dfe6', '#8d9aa8')),
    sonbahar: () => cukurCiz('#a3742a', '#a9713f', '#6b3f1f', '#21110a', yaprak(16, 26, 40, '#e8622c') + yaprak(84, 78, -30, '#c9401f')),
    col: () => cukurCiz('#c99a50', '#e6bd78', '#a5703a', '#3d230f', cakil(16, 80, 6, '#e0b98a', '#a87a4a') + l('M30 60Q50 70 70 60', '#c08a4c', 3)),
    kar: () => cukurCiz('#fff', '#d5ebff', '#3f86c4', '#0d2d55', kar(16, 22, 6, '#fff') + l('M28 62Q50 74 72 62', '#8fc6f2', 3)),
    karadelik: () => svg(c(50, 50, 47, 'url(#h)') + `<g transform="rotate(-18 50 50)"><ellipse cx="50" cy="50" rx="45" ry="27" fill="none" stroke="#ff8a3d" stroke-width="8" opacity=".9"/><ellipse cx="50" cy="50" rx="36" ry="21" fill="none" stroke="#ffd98a" stroke-width="5"/><ellipse cx="50" cy="50" rx="45" ry="27" fill="none" stroke="#ff4f8b" stroke-width="2.6" stroke-dasharray="26 18"/></g>` + c(50, 50, 18, '#05040c', 'stroke="#fff1c9" stroke-width="2.4"') + yildiz(16, 20, 5, '#fff') + c(84, 82, 2, '#fff'), '<radialGradient id="h"><stop offset="0" stop-color="#ff7a2d"/><stop offset=".55" stop-color="#8a2a8f" stop-opacity=".8"/><stop offset="1" stop-color="#2a1260" stop-opacity="0"/></radialGradient>'),
    kapak: () => svg(`<rect x="8" y="10" width="84" height="80" rx="12" fill="#39456b" ${ol}/>${serit(16, 14, 68)}${serit(16, 78, 68)}<rect x="18" y="27" width="64" height="47" rx="6" fill="url(#g)" ${ol}/>`, lg('g', '#05070f', '#25304f')),
  };

  // ---------------------------------------------------------------- dünya seçimi
  const SIRA = {
    ders1: ['cayir', 'sonbahar', 'kar'],
    ders2: ['uzay', 'nebula', 'ay'],
    ders4: ['guverte', 'laboratuvar', 'reaktor'],
    ders5: ['cayir', 'col', 'sonbahar', 'kar'],
    ders6: ['laboratuvar', 'guverte', 'reaktor'],
    ders8: ['guverte', 'reaktor'],
  };
  const TEMEL = { grass: ['cayir'], space: ['uzay'], station: ['guverte'] };
  const bellek = {};
  const uri = (ad, uret) => bellek[ad] || (bellek[ad] = `url("data:image/svg+xml,${encodeURIComponent(uret())}")`);
  // Aynı seviye hep aynı görünsün diye rastgele değil, konumdan türeyen dağılım.
  const kar1 = (h) => { h = Math.imul(h ^ (h >>> 16), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return h ^ (h >>> 16); };
  const karma = (x, y, t = 0) => (kar1(kar1(kar1(x + 11) + y * 7919 + 3) + t * 104729) >>> 0) / 4294967296;

  function zeminSvg(dunya, sus, tek) {
    if (dunya === 'gol') return buzSvg(sus, tek);
    if (dunya === 'uzayyolu') return panelSvg(sus, tek);
    const d = DUNYA[dunya];
    const [a, b] = tek ? d.b : d.a;
    return svg(`<rect width="100" height="100" rx="9" fill="${d.dip}"/><rect width="100" height="93" rx="9" fill="url(#g)"/><path d="M7 3.500H93" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".4"/>${sus >= 0 ? d.sus[sus] : ''}`, lg('g', a, b));
  }

  // ---------------------------------------------------------------- göl: buz karo, kırık buz, su süsleri
  // Buz karosu: yan yüzü görünen kalın bir buz levhası. Üst yüzde derinlik
  // lekeleri, içte donmuş kabarcıklar, kenarda kırağı ve parlak çizgiler.
  const BUZ_IC = [
    [[30, 34, 2.4], [36, 42, 1.5], [70, 62, 2], [64, 70, 1.3]],
    [[66, 28, 2.2], [24, 66, 1.8], [30, 72, 1.2]],
    [[50, 46, 2.6], [56, 54, 1.4], [26, 28, 1.4]],
    [[72, 36, 1.8], [28, 58, 2.4], [34, 50, 1.3], [76, 70, 1.4]],
  ];
  const kabarcik = (l2) => l2.map(([x, y, r]) => c(x, y, r, 'none', `stroke="#ffffff" stroke-width="1.2" opacity=".85"`) + c(x - r * 0.35, y - r * 0.35, r * 0.3, '#fff')).join('');
  const kiragi = (x, y, r, a) => `<g transform="translate(${x} ${y}) rotate(${a})" opacity=".75">${l(`M0 0L${r} 0M${r * 0.4} 0L${r * 0.6} -${r * 0.25}M${r * 0.4} 0L${r * 0.6} ${r * 0.25}M${r * 0.7} 0L${r * 0.85} -${r * 0.18}M${r * 0.7} 0L${r * 0.85} ${r * 0.18}`, '#ffffff', 1.4)}</g>`;
  const buzYuz = (tek) => tek ? ['#f2faff', '#d3ebfa', '#b6dbf3'] : ['#f8fdff', '#dcf0fc', '#bfe0f5'];
  const buzSvg = (sus, tek) => { const [a, b, d2] = buzYuz(tek), v = sus < 0 ? (tek ? 2 : 0) : sus % 4;
    return svg(
      `<rect x="1" y="4" width="98" height="95" rx="11" fill="url(#y)"/>`
      + `<rect x="1" y="1" width="98" height="88" rx="11" fill="url(#g)"/>`
      + p(['M12 22Q30 12 48 20T84 18Q90 40 80 58Q60 70 40 62T14 70Q6 46 12 22Z', 'M20 60Q36 50 58 58T86 52Q88 74 70 80Q44 86 22 80Z', 'M30 16Q52 8 76 20Q84 44 66 52Q44 58 30 44Q20 30 30 16Z', 'M14 30Q32 24 44 36T70 34Q82 50 74 72Q48 82 24 72Q10 56 14 30Z'][v], d2, 'opacity=".45"')
      + kabarcik(BUZ_IC[v])
      + `<rect x="5" y="4.5" width="90" height="80" rx="8" fill="none" stroke="#ffffff" stroke-width="2.4" opacity=".8"/>`
      + l('M14 12Q30 8 46 10', '#ffffff', 4, 'opacity=".95"') + l('M12 22L28 10', '#ffffff', 2.4, 'opacity=".7"')
      + l('M60 78L84 64', '#ffffff', 2.6, 'opacity=".55"')
      + [kiragi(88, 14, 9, 135), kiragi(10, 80, 9, -45), kiragi(90, 78, 8, -135), kiragi(12, 12, 8, 45)][v]
      + `<rect x="1" y="1" width="98" height="98" rx="11" fill="none" stroke="#5f93bd" stroke-width="2" opacity=".55"/>`,
      lg('g', a, b, '0 0 1 1') + lg('y', '#9cc8e6', '#4f86b5')); };
  // Kırık buz: levha dört parçaya bölünmüş, parçalar birbirinden kaymış;
  // aralardan koyu su görünüyor, bir köşe kopup suya düşmüş.
  const kirikSvg = (tek) => { const [a, b] = buzYuz(tek);
    const parca = (d, f, dx, dy, o = 1) => `<g transform="translate(${dx} ${dy})"><path d="${d}" fill="${f}" opacity="${o}" stroke="#7fb2d6" stroke-width="1.6" stroke-linejoin="round"/></g>`;
    return svg(
      `<rect width="100" height="100" rx="11" fill="url(#s)"/>`
      + l('M10 70Q18 66 26 70', '#ffffff', 2, 'opacity=".4"') + l('M74 88Q82 84 90 88', '#ffffff', 2, 'opacity=".4"')
      // gölgeler (parçaların altındaki kalınlık)
      + parca('M4 6H46L42 30L52 44L34 58L6 52Z', '#4f86b5', -1, 4) + parca('M52 4H94V40L74 50L52 44L42 30Z', '#4f86b5', 2, 4)
      + parca('M6 58L34 62L50 50L56 74L44 94H10Q4 94 4 86Z', '#4f86b5', -2, 5) + parca('M60 52L78 56L94 48V64L72 80L60 74Z', '#4f86b5', 2, 5)
      // üst yüzler
      + parca('M4 6H46L42 30L52 44L34 58L6 52Z', 'url(#g)', -1, 0) + parca('M52 4H94V40L74 50L52 44L42 30Z', 'url(#g)', 2, 0)
      + parca('M6 58L34 62L50 50L56 74L44 94H10Q4 94 4 86Z', 'url(#g)', -2, 1) + parca('M60 52L78 56L94 48V64L72 80L60 74Z', 'url(#g)', 2, 1)
      // kopan küçük parça suda
      + `<g transform="translate(74 84) rotate(-14)"><path d="M-8 -3L4 -6L9 2L-2 6Z" fill="#4f86b5"/><path d="M-8 -5L4 -8L9 0L-2 4Z" fill="#e8f6ff" stroke="#7fb2d6" stroke-width="1.2"/></g>`
      // çatlak kenarı parıltısı ve ince saç çatlakları
      + l('M10 14L24 24L20 40M60 14L72 24L86 20M14 72L26 80M66 60L80 58', '#5b98c6', 1.6, 'opacity=".85"')
      + l('M12 12L22 10M58 10L72 8', '#ffffff', 3, 'opacity=".9"')
      + c(24, 36, 2, 'none', 'stroke="#fff" stroke-width="1.2"') + c(70, 28, 1.6, 'none', 'stroke="#fff" stroke-width="1.2"')
      // ünlem gibi uyarı çentiği yok: çocuk parçalanmış görüntüden anlar
      , lg('g', a, b, '0 0 1 1') + lg('s', '#1f6fb0', '#164f86')); };
  // Su hücresi süsleri (arka planı yok: altındaki hareketli su görünür)
  const nilufer = (x, y, k, a, cicekli) => `<g transform="translate(${x} ${y}) scale(${k}) rotate(${a})">`
    + `<circle cx="1.5" cy="3" r="15.5" fill="#0b3d6b" opacity=".22"/>`
    + `<path d="M0 0L14 -5A15 15 0 1 0 14 5Z" fill="url(#n)" stroke="#2c7a3a" stroke-width="1.6" stroke-linejoin="round"/>`
    + l('M0 0L-11 -8M0 0L-14 2M0 0L-8 11M0 0L4 12M0 0L5 -12', '#3f9a4a', 1.2, 'opacity=".8"')
    + l('M-9 -9Q-2 -14 6 -12', '#c8f3a8', 1.8, 'opacity=".8"')
    + (cicekli ? `<g transform="translate(-3 -1) rotate(${-a})">${[0, 60, 120, 180, 240, 300].map((r) => `<path d="M0 0Q-3 -6 0 -10Q3 -6 0 0Z" fill="#ffc2dc" stroke="#e57aa8" stroke-width=".8" transform="rotate(${r})"/>`).join('')}${[30, 150, 270].map((r) => `<path d="M0 0Q-2 -4 0 -7Q2 -4 0 0Z" fill="#fff0f6" transform="rotate(${r})"/>`).join('')}<circle r="2.2" fill="#ffd44a"/></g>` : '')
    + `</g>`;
  const SU = [
    () => '',
    () => nilufer(48, 54, 1.9, 30, false),
    () => nilufer(52, 50, 1.9, 200, true),
    () => `<g transform="translate(52 52) rotate(18)"><ellipse cx="1" cy="5" rx="17" ry="9" fill="#0b3d6b" opacity=".25"/><path d="M-16 -2L-6 -9L12 -7L18 1L8 8L-10 7Z" fill="#9fcbe8"/><path d="M-16 -5L-6 -12L12 -10L18 -2L8 5L-10 4Z" fill="#ecf8ff" stroke="#7fb2d6" stroke-width="1.4" stroke-linejoin="round"/>${l('M-8 -8L6 -9', '#fff', 2.2)}</g>`,
    () => nilufer(34, 40, 1.2, 120, false) + nilufer(66, 66, 1.4, 300, true),
  ];
  const suSvg = (v) => svg(SU[v](), `<linearGradient id="n" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8fdc6a"/><stop offset="1" stop-color="#3fa24c"/></linearGradient>`);

  // ---------------------------------------------------------------- uzay yolu
  // Yol paneli: kalın metal levha, iki yanında parlayan mavi şerit ışıklar,
  // köşelerde perçin; dört farklı orta desen (ok çizgisi değil: yön vermesin).
  const PANEL_DESEN = [
    () => [30, 50, 70].map((x) => `<rect x="${x - 7}" y="38" width="14" height="14" rx="3" fill="#6b7fa8" opacity=".55"/>`).join(''),
    () => [34, 41, 48, 55].map((y) => `<rect x="26" y="${y}" width="48" height="3.4" rx="1.7" fill="#5d7099" opacity=".75"/>`).join(''),
    () => p('M50 28L64 36V52L50 60L36 52V36Z', 'none', 'stroke="#647aa5" stroke-width="3" opacity=".8"') + c(50, 44, 5, '#5ff0ff', 'opacity=".55"'),
    () => `<rect x="24" y="30" width="52" height="28" rx="6" fill="#7085ae" opacity=".45"/>` + l('M30 44H70', '#9fb2d6', 2.4, 'opacity=".8"'),
  ];
  const panelSvg = (sus, tek) => { const v = sus < 0 ? (tek ? 1 : 0) : sus % 4, [a, b] = tek ? DUNYA.uzayyolu.b : DUNYA.uzayyolu.a;
    return svg(
      `<rect x="1" y="5" width="98" height="94" rx="12" fill="url(#y)"/>`
      + `<rect x="1" y="1" width="98" height="88" rx="12" fill="url(#g)"/>`
      + `<rect x="5" y="5" width="90" height="80" rx="9" fill="none" stroke="#d9e4f7" stroke-width="2" opacity=".7"/>`
      + PANEL_DESEN[v]()
      + `<rect x="9" y="12" width="5" height="66" rx="2.5" fill="#5ff0ff"/><rect x="86" y="12" width="5" height="66" rx="2.5" fill="#5ff0ff"/>`
      + `<rect x="7" y="10" width="9" height="70" rx="4.5" fill="#5ff0ff" opacity=".22"/><rect x="84" y="10" width="9" height="70" rx="4.5" fill="#5ff0ff" opacity=".22"/>`
      + [[22, 12], [78, 12], [22, 78], [78, 78]].map(([x, y]) => c(x, y, 2.6, '#e8eef9') + c(x + 0.6, y + 0.8, 1.2, '#4d5f88')).join('')
      + l('M22 7H60', '#ffffff', 2.4, 'opacity=".55"')
      + `<rect x="1" y="1" width="98" height="98" rx="12" fill="none" stroke="#16223f" stroke-width="2.4" opacity=".7"/>`,
      lg('g', a, b, '0 0 1 1') + lg('y', '#3a4a7a', '#1c2648')); };
  // Kırık panel: levha ikiye ayrılmış, parçalar eğilmiş; aradaki yarıktan
  // yıldızlar görünüyor, kopuk kablolar sarkıyor, kıvılcımlar ve uyarı şeridi.
  const kirikPanelSvg = (tek) => { const [a, b] = tek ? DUNYA.uzayyolu.b : DUNYA.uzayyolu.a;
    const yildizlar = [[46, 22], [54, 46], [44, 66], [58, 80], [50, 34]].map(([x, y], i) => c(x, y, i % 2 ? 1.2 : 1.8, '#fff', 'opacity=".9"')).join('');
    return svg(
      `<rect width="100" height="100" rx="12" fill="url(#s)"/>` + yildizlar
      // sol parça (gölge + yüz)
      + `<g transform="rotate(-4 20 50)">${p('M2 6H44L38 26L46 40L34 58L42 74L36 96H8Q2 96 2 88Z', '#1c2648', 'transform="translate(0 4)"')}${p('M2 2H44L38 22L46 36L34 54L42 70L36 92H8Q2 92 2 84Z', 'url(#g)', 'stroke="#16223f" stroke-width="2.2" stroke-linejoin="round"')}<rect x="8" y="10" width="5" height="70" rx="2.5" fill="#5ff0ff" opacity=".35"/></g>`
      // sağ parça
      + `<g transform="rotate(5 80 50)">${p('M58 8H98V90Q98 98 90 98H60L66 80L56 62L66 46L56 30Z', '#1c2648', 'transform="translate(0 4)"')}${p('M58 4H98V86Q98 94 90 94H60L66 76L56 58L66 42L56 26Z', 'url(#g)', 'stroke="#16223f" stroke-width="2.2" stroke-linejoin="round"')}`
      + `<g clip-path="url(#k)"><rect x="56" y="4" width="42" height="12" fill="#ffc83d"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${62 + i * 10} 4h6l-10 12h-6Z" fill="#16223f"/>`).join('')}</g></g>`
      // kopuk kablolar ve kıvılcımlar
      + l('M40 40Q50 50 46 62', '#ff6a3d', 3) + l('M44 44Q56 52 52 66', '#ffc83d', 2.6) + c(46, 62, 2.6, '#ff6a3d') + c(52, 66, 2.4, '#ffc83d')
      + `<g transform="translate(48 66)">${yildiz(0, 0, 7, '#fff3b0')}${yildiz(0, 0, 3.4, '#fff')}</g>`
      + `<g transform="translate(40 40)">${yildiz(0, 0, 4.4, '#ffd96a')}</g>`,
      lg('g', a, b, '0 0 1 1') + `<radialGradient id="s" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#2a1f5e"/><stop offset="1" stop-color="#080b24"/></radialGradient><clipPath id="k"><path d="M58 4H98V16H58Z"/></clipPath>`); };
  // Boşluk süsleri (arka planı yok: altındaki kayan yıldız alanı görünür)
  const BOSLUK = [
    () => '',
    () => `<g transform="translate(50 50) rotate(-18)"><ellipse rx="26" ry="7" fill="none" stroke="#ffd9a8" stroke-width="4" opacity=".75"/><circle r="15" fill="url(#p1)"/><path d="M-26 0A26 7 0 0 0 26 0" fill="none" stroke="#ffe3b8" stroke-width="4"/></g>`,
    () => `<g transform="translate(52 50) rotate(30)">${p('M-14 -4Q-12 -14 0 -13Q13 -12 14 -2Q15 10 2 12Q-12 13 -14 -4Z', '#7a6f8f', 'stroke="#3d3552" stroke-width="2"')}${c(-4, -3, 3.4, '#5b5170')}${c(6, 4, 2.4, '#5b5170')}</g>`,
    () => `<g transform="translate(50 50) rotate(-30)"><rect x="-6" y="-6" width="12" height="12" rx="2" fill="#e8eef9" stroke="#16223f" stroke-width="1.6"/><rect x="-24" y="-5" width="15" height="10" fill="#3f7fd8" stroke="#16223f" stroke-width="1.4"/><rect x="9" y="-5" width="15" height="10" fill="#3f7fd8" stroke="#16223f" stroke-width="1.4"/>${c(0, -10, 2, '#ff6a3d')}</g>`,
    () => `<g transform="translate(46 46) rotate(35)"><path d="M0 -2L-34 -1L-34 1L0 2Z" fill="#bfe6ff" opacity=".5"/>${c(0, 0, 4.4, '#fff')}${c(0, 0, 8, '#9fdcff', 'opacity=".35"')}</g>`,
  ];
  const boslukSvg = (v) => svg(BOSLUK[v](), `<radialGradient id="p1" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffb3c8"/><stop offset="1" stop-color="#c2447a"/></radialGradient>`);

  const Karo = {
    dunyalar: DUNYA,
    // Seviyenin dünyası: ders içindeki sırasına göre (ders ilerledikçe ortam değişir).
    // Seviyeye "dunya: 'col'" yazılırsa o geçerli olur.
    dunya(level, dersId, sira, toplam) {
      if (level.dunya && DUNYA[level.dunya]) return level.dunya;
      const liste = SIRA[dersId] || TEMEL[level.theme] || TEMEL.grass;
      return liste[Math.min(liste.length - 1, Math.floor((sira / Math.max(1, toplam)) * liste.length))];
    },
    ara: (dunya) => DUNYA[dunya].ara,
    // bos: üstünde nesne/engel/hedef yok mu? Süs sadece boş karolara, üçte birine konur.
    zemin(dunya, x, y, bos) {
      const tek = (x + y) % 2;
      const sus = dunya === 'gol' || dunya === 'uzayyolu' ? Math.floor(karma(x, y, 7) * 4) : bos && karma(x, y) < 0.36 ? Math.floor(karma(x, y, 7) * DUNYA[dunya].sus.length) : -1;
      return uri(`z|${dunya}|${sus}|${tek}`, () => zeminSvg(dunya, sus, tek));
    },
    // yogun: labirent gibi çok engelli seviye — çoğu tek tip duvar bloğu olsun ki yol okunabilsin.
    engel(dunya, x, y, yogun) {
      const d = DUNYA[dunya];
      const bloklar = [].concat(d.blok);
      const duvar = yogun && karma(x, y, 3) < 0.85;
      const liste = duvar ? bloklar : d.engel;
      const ad = liste[Math.floor(karma(x, y, 11) * liste.length)];
      return { ad, blok: duvar, resim: uri(`e|${ad}|${dunya}`, () => ENGEL[ad](d)) };
    },
    // 2x2'lik tekrar eden doku (ana sayfa kartları gibi düz arka planlar için)
    doku(dunya) {
      return uri(`d|${dunya}`, () => {
        const ic = [[0, 0, 0], [1, 0, 1], [0, 1, 1], [1, 1, 0]].map(([x, y, tek]) => zeminSvg(dunya, x && y ? 0 : -1, tek).replace('<svg ', `<svg x="${x * 108 + 4}" y="${y * 108 + 4}" width="100" height="100" `).replace(/id="g"/, `id="g${x}${y}"`).replace('url(#g)', `url(#g${x}${y})`)).join('');
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 216 216"><rect width="216" height="216" fill="${DUNYA[dunya].ara}"/>${ic}</svg>`;
      });
    },
    su: (x, y) => { const r = karma(x, y, 5), v = r < 0.6 ? 0 : r < 0.72 ? 1 : r < 0.84 ? 2 : r < 0.92 ? 3 : 4; return v ? uri(`s|${v}`, () => suSvg(v)) : 'none'; },
    kirik: (x, y, dunya = 'gol') => { const t = (x + y) % 2; return dunya === 'uzayyolu' ? uri(`ku|${t}`, () => kirikPanelSvg(t)) : uri(`k|${t}`, () => kirikSvg(t)); },
    bosluk: (x, y) => { const r = karma(x, y, 5), v = r < 0.8 ? 0 : r < 0.86 ? 1 : r < 0.92 ? 2 : r < 0.95 ? 3 : 4; return v ? uri(`b|${v}`, () => boslukSvg(v)) : 'none'; },
    // Hücreleri boşlukta yüzen dünyalar (su/uzay arka planı ızgaranın kendisinde)
    yuzen: (dunya) => dunya === 'gol' || dunya === 'uzayyolu',
    engelAd: (ad, dunya) => uri(`e|${ad}|${dunya}`, () => ENGEL[ad](DUNYA[dunya])),
    cukur(dunya) { const ad = CUKUR[dunya] ? dunya : ['uzay', 'nebula', 'ay'].includes(dunya) ? 'karadelik' : 'kapak'; return uri(`c|${ad}`, CUKUR[ad]); },
    // dosya üretimi için ham SVG
    ham: { zemin: zeminSvg, engel: (ad, dunya) => ENGEL[ad](DUNYA[dunya]), cukur: (ad) => CUKUR[ad]() },
    engelAdlari: Object.keys(ENGEL),
  };
  // Okul öncesi yığını: karodaki nesneleri tek tek çizer (sayı rakamı yok,
  // çocuk sayarak kaç tane olduğunu görür). Toplandıkça sondan biri uçar.
  const YIGIN = {
    1: [[22, 18, 56]],
    2: [[8, 26, 48], [44, 20, 48]],
    3: [[4, 38, 44], [52, 38, 44], [28, 4, 44]],
    4: [[4, 44, 42], [54, 44, 42], [4, 4, 42], [54, 4, 42]],
    5: [[2, 50, 38], [60, 50, 38], [31, 27, 38], [2, 4, 38], [60, 4, 38]],
  };
  Karo.yiginCiz = (el, ad, n) => {
    el.querySelectorAll('.yigin-tane').forEach((t) => t.remove());
    (YIGIN[Math.min(5, n)] || []).forEach(([x, y, w], i) => {
      const t = document.createElement('span');
      t.className = 'yigin-tane';
      t.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${w}%;background-image:url(./assets/items/${ad}.svg);animation-delay:${i * 0.18}s`;
      el.appendChild(t);
    });
  };
  // kap: karakterin de üstünde kalan katman; taş oradan uçar ki görünsün
  Karo.yiginAl = (el, kap, gecikme = 0) => {
    const l = el.querySelectorAll('.yigin-tane:not(.alindi)'), t = l[l.length - 1];
    if (!t) return;
    t.classList.add('alindi');
    const r = t.getBoundingClientRect(), k = kap && kap.getBoundingClientRect();
    if (k) {
      const u = document.createElement('span');
      u.className = 'yigin-ucan';
      u.style.cssText = `left:${r.left - k.left}px;top:${r.top - k.top}px;width:${r.width}px;height:${r.height}px;background-image:${t.style.backgroundImage};animation-delay:${gecikme}ms`;
      kap.appendChild(u);
      setTimeout(() => u.remove(), 900 + gecikme);
    }
    setTimeout(() => t.remove(), gecikme);
  };
  root.Kodro = root.Kodro || {};
  root.Kodro.Karo = Karo;
  if (typeof module !== 'undefined') module.exports = Karo;
})(typeof window !== 'undefined' ? window : globalThis);
