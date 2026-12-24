// ayi-resimleri.js — "Ayıları Tanıyalım" etkinliğinin resimleri (kendi çizimlerimiz).
// Kodro.AyiResim.kart(ad): şık resmi (320×240) · .simge(ad): çark simgesi (100×100)
// .portre(tur): ayı türünün yüzü · .cikartma(ad): hayal sahnesinin çıkartmaları
window.Kodro = window.Kodro || {};
Kodro.AyiResim = (function () {
  const O = '#16223f';
  const K = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const g = (ic, x = 0, y = 0, s = 1, r = 0, ayna = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s * ayna} ${s})">${ic}</g>`;

  // k: kürk, a: burun çevresi, ic: kulak içi, gogus: göğüs lekesi
  const TUR = {
    boz: { ad: 'Boz ayı', k: '#a8714a', a: '#ecd0ac', ic: '#ecd0ac', karin: '#c99468', zemin: '#d9f0c9' },
    kutup: { ad: 'Kutup ayısı', k: '#fbfdff', a: '#e3edf8', ic: '#cfdef0', karin: '#eef4fb', zemin: '#bfe3fb' },
    panda: { ad: 'Panda', k: '#ffffff', a: '#ffffff', ic: '#3b425f', karin: '#ffffff', uzuv: '#3b425f', kulak: '#3b425f', zemin: '#d5f0c0' },
    gunes: { ad: 'Güneş ayısı', k: '#4d4a5c', a: '#f0b678', ic: '#6d6879', karin: '#4d4a5c', gogus: 'hilal', zemin: '#ffe6a6' },
    asya: { ad: 'Kara Asya ayısı', k: '#444b66', a: '#c9b39b', ic: '#666e8c', karin: '#444b66', gogus: 'v', zemin: '#dcd9f7' },
    amerika: { ad: 'Kara ayı', k: '#5c4a48', a: '#d9a878', ic: '#7d6663', karin: '#6d5856', zemin: '#ffd9c4' },
    gozluklu: { ad: 'Gözlüklü ayı', k: '#544648', a: '#f3dfb6', ic: '#74625f', karin: '#544648', gozluk: 1, zemin: '#c9eee0' },
    tembel: { ad: 'Tembel ayı', k: '#4b4753', a: '#e4ddd6', ic: '#6b6676', karin: '#4b4753', gogus: 'u', tuylu: 1, zemin: '#f7dfc0' },
  };
  const goz = (x, y, r = 5) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="${O}"/><circle cx="${x + r * .35}" cy="${y - r * .45}" r="${r * .4}" fill="#fff"/>`;
  const tuy = (rx, ry, n, d) => { let p = ''; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, f = i % 2 ? 1 : 1 + d; p += `${i ? 'L' : 'M'}${(Math.cos(a) * rx * f).toFixed(1)} ${(Math.sin(a) * ry * f).toFixed(1)}`; } return p + 'Z'; };

  // Yüz: merkez (0,0), yaklaşık 116×100. h: 'uyku' | 'saskin' | 'dil'
  function yuz(tur, h) {
    const t = TUR[tur], koyuGoz = ['gunes', 'asya', 'amerika', 'tembel'].includes(tur);
    const kulak = (x) => `<circle cx="${x}" cy="-33" r="17" fill="${t.kulak || t.k}" ${K}/><circle cx="${x}" cy="-32" r="8" fill="${t.ic}"/>`;
    const kafa = t.tuylu ? `<path d="${tuy(52, 43, 18, .13)}" fill="${t.k}" ${K}/>` : `<ellipse rx="54" ry="45" fill="${t.k}" ${K}/>`;
    let leke = '';
    if (tur === 'panda') leke = '<ellipse cx="-21" cy="-6" rx="14" ry="17" fill="#3b425f" transform="rotate(24 -21 -6)"/><ellipse cx="21" cy="-6" rx="14" ry="17" fill="#3b425f" transform="rotate(-24 21 -6)"/>';
    if (t.gozluk) leke = '<path d="M-38 -10A17 18 0 1 1 -8 2Q-14 20 -24 14Q-38 8 -38 -10ZM38 -10A17 18 0 1 0 8 2Q14 20 24 14Q38 8 38 -10Z" fill="#f3dfb6"/><ellipse cx="-20" cy="-8" rx="10" ry="11" fill="#544648"/><ellipse cx="20" cy="-8" rx="10" ry="11" fill="#544648"/>';
    if (tur === 'gunes') leke = '<path d="M-34 -4Q-24 -20 -10 -10Q0 -4 10 -10Q24 -20 34 -4Q32 24 0 30Q-32 24 -34 -4Z" fill="#f0b678" opacity=".55"/>';
    const beyaz = tur === 'panda' || t.gozluk || koyuGoz;
    const gz = h === 'uyku'
      ? `<path d="M-27 -5Q-19 4 -11 -5M11 -5Q19 4 27 -5" fill="none" stroke="${beyaz ? '#fff' : O}" stroke-width="4" stroke-linecap="round"/>`
      : beyaz ? `<circle cx="-19" cy="-7" r="7.5" fill="#fff"/><circle cx="19" cy="-7" r="7.5" fill="#fff"/>${goz(-18, -6, 4.6)}${goz(18, -6, 4.6)}` : goz(-19, -6, 6) + goz(19, -6, 6);
    const agiz = h === 'saskin' || h === 'bagir' ? `<ellipse cy="29" rx="${h === 'bagir' ? 10 : 6}" ry="${h === 'bagir' ? 9 : 6}" fill="#8c2f3f" ${K} style="stroke-width:3"/>`
      : `${h === 'dil' ? '<path d="M-5 27Q-6 44 2 45 9 44 7 27Z" fill="#ff8a9a" stroke="#16223f" stroke-width="3"/>' : ''}<path d="M-10 25Q-5 32 0 25Q5 32 10 25" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>`;
    return `${kulak(-37)}${kulak(37)}${kafa}${leke}<ellipse cx="-39" cy="12" rx="8" ry="5" fill="#ff9d94" opacity=".7"/><ellipse cx="39" cy="12" rx="8" ry="5" fill="#ff9d94" opacity=".7"/>${gz}<ellipse cy="19" rx="23" ry="17" fill="${t.a}" stroke="${O}" stroke-width="3"/><ellipse cy="11" rx="9" ry="6.5" fill="${O}"/><ellipse cx="-3" cy="9" rx="3" ry="1.8" fill="#fff" opacity=".6"/>${agiz}`;
  }
  const gogus = (t) => `<g transform="translate(0 -4) scale(1.12 1.2)">${gogusCiz(t)}</g>`;
  const gogusCiz = (t) => ({
    hilal: '<path d="M-27 40Q0 82 27 40Q18 56 0 56Q-18 56 -27 40Z" fill="#ffa62b" stroke="#ffd166" stroke-width="3" stroke-linejoin="round"/>',
    v: '<path d="M-24 42L0 70L24 42L16 42L0 58L-16 42Z" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>',
    u: '<path d="M-20 44Q0 72 20 44" fill="none" stroke="#f3ece4" stroke-width="7" stroke-linecap="round"/>',
  }[t.gogus] || '');
  const pence = (x, y, n = 3, u = 7) => Array.from({ length: n }, (_, i) => `<path d="M${x + (i - (n - 1) / 2) * 7} ${y}v${u}" stroke="#fff8e8" stroke-width="4" stroke-linecap="round"/>`).join('');
  // Oturan ayı: yüz merkezi (0,0), ayaklar y≈120. kol: 'acik' | 'yukari' | 'yok'
  function otur(tur, { h, kol = '', on = '' } = {}) {
    const t = TUR[tur], u = t.uzuv || t.k;
    const govde = t.tuylu ? `<path d="${tuy(47, 47, 20, .12)}" transform="translate(0 76)" fill="${t.k}" ${K}/>` : `<ellipse cy="76" rx="50" ry="47" fill="${t.k}" ${K}/>`;
    const ay = (x) => `<ellipse cx="${x}" cy="117" rx="21" ry="14" fill="${u}" ${K}/><ellipse cx="${x}" cy="119" rx="10" ry="6" fill="${t.ic === '#3b425f' ? '#7b83a3' : t.ic}"/>`;
    const kl = { '': `<path d="M-42 58Q-58 82 -38 94M42 58Q58 82 38 94" fill="none" stroke="${O}" stroke-width="25" stroke-linecap="round"/><path d="M-42 58Q-58 82 -38 94M42 58Q58 82 38 94" fill="none" stroke="${u}" stroke-width="17" stroke-linecap="round"/>`,
      acik: `<path d="M-40 60Q-70 62 -84 44M40 60Q70 62 84 44" fill="none" stroke="${O}" stroke-width="25" stroke-linecap="round"/><path d="M-40 60Q-70 62 -84 44M40 60Q70 62 84 44" fill="none" stroke="${u}" stroke-width="17" stroke-linecap="round"/>`,
      yok: '' }[kol];
    return `${govde}${t.karin !== t.k ? `<ellipse cy="84" rx="30" ry="30" fill="${t.karin}"/>` : ''}${tur === 'panda' ? `<path d="M-46 60Q0 26 46 60Q44 42 0 40Q-44 42 -46 60Z" fill="${u}"/>` : ''}${gogus(t)}${ay(-27)}${ay(27)}${on}${kl}${yuz(tur, h)}`;
  }
  // Yandan duran ayı: gövde merkezi (0,0), başı sağda
  function yan(tur, { h, sirt = '', kafaY = -30, kafaS = .78 } = {}) {
    const t = TUR[tur], u = t.uzuv || t.k;
    const b = (x, r = 0) => `<path d="M${x} 14V52" stroke="${O}" stroke-width="32" stroke-linecap="round" transform="rotate(${r} ${x} 14)"/><path d="M${x} 14V52" stroke="${u}" stroke-width="24" stroke-linecap="round" transform="rotate(${r} ${x} 14)"/>${t.tuylu ? `<g transform="rotate(${r} ${x} 14)">${pence(x, 58, 3, 8)}</g>` : ''}`;
    const gv = t.tuylu ? `<path d="${tuy(74, 40, 24, .12)}" fill="${t.k}" ${K}/>` : `<ellipse rx="78" ry="42" fill="${t.k}" ${K}/>`;
    return `${b(-34, 14)}${b(52, -12)}<circle cx="-78" cy="-10" r="10" fill="${u}" ${K}/>${gv}${b(-54, -8)}${b(30, 8)}${sirt}${g(yuz(tur, h), 76, kafaY, kafaS)}`;
  }
  const uyuyan = (tur) => { const t = TUR[tur]; return `<ellipse rx="74" ry="40" fill="${t.k}" ${K}/><path d="M30 34Q52 42 66 30" fill="none" ${K}/>${g(yuz(tur, 'uyku'), -44, 6, .78, -8)}`; };
  const zzz = (x, y) => [[0, 0, 30], [24, -24, 24], [42, -44, 18]].map(([a, b, s]) => `<text x="${x + a}" y="${y + b}" font-family="'Baloo 2',Arial" font-weight="800" font-size="${s}" fill="#fff" stroke="${O}" stroke-width="5" paint-order="stroke">Z</text>`).join('');

  // ---------- doğa parçaları ----------
  const cam = (x, y, s = 1, r = '#3f9a5b') => g(`<rect x="-7" y="0" width="14" height="24" fill="#8a5a3a" ${K}/><path d="M0 -92L30 -52H18L40 -22H24L48 8H-48L-24 -22H-40L-18 -52H-30Z" fill="${r}" ${K}/><path d="M0 -84L-20 -56H-8L-28 -26H-14L-34 2H-6Z" fill="#fff" opacity=".16"/>`, x, y, s);
  const agac = (x, y, s = 1) => g(`<path d="M-12 0L-8 -60H8L12 0Z" fill="#9a6a43" ${K}/><path d="M-46 -62A28 28 0 0 1 -30 -108A34 34 0 0 1 30 -110A28 28 0 0 1 46 -62Q24 -44 0 -52Q-24 -44 -46 -62Z" fill="#5fb84d" ${K}/>`, x, y, s);
  const cicek = (x, y, r = '#ff7f9c') => `<path d="M${x} ${y}v12" stroke="#3f9a5b" stroke-width="3"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${x + Math.sin(a / 57.3) * 5}" cy="${y - Math.cos(a / 57.3) * 5}" r="4" fill="${r}"/>`).join('')}<circle cx="${x}" cy="${y}" r="3.4" fill="#ffe066"/>`;
  const gunes = (x, y, r = 24) => `${Array.from({ length: 10 }, (_, i) => `<path d="M${x} ${y - r - 6}v-10" stroke="#ffb020" stroke-width="6" stroke-linecap="round" transform="rotate(${i * 36} ${x} ${y})"/>`).join('')}<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd23d" ${K}/>`;
  const balik = (r = '#ff9a5a', y = '#ff6f6f') => `<path d="M38 0L66 -20V20Z" fill="${y}" ${K}/><path d="M-8 -22Q8 -42 24 -18Z" fill="${y}" ${K}/><ellipse rx="46" ry="26" fill="${r}" ${K}/><path d="M-16 -20Q-6 0 -16 20" fill="none" ${K}/>${goz(-28, -6, 5)}<path d="M6 -8q7 8 0 16M20 -8q7 8 0 16" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`;
  const balKupu = `<path d="M-32 -20Q-48 34 -24 40H24Q48 34 32 -20Z" fill="#c98148" ${K}/><path d="M-34 -8Q-20 10 -12 -4Q-4 26 6 -2Q18 16 34 -8L32 -22H-32Z" fill="#ffc21f" ${K}/><rect x="-38" y="-34" width="76" height="16" rx="8" fill="#ffd95e" ${K}/><rect x="-20" y="14" width="40" height="18" rx="6" fill="#fff6dc" stroke="${O}" stroke-width="3"/><path d="M-9 26l0 -6 5 4 5-4v6M8 20q8 0 4 6h-5" fill="none" stroke="${O}" stroke-width="0"/><path d="M0 18l4 2.6v5L0 28l-4-2.4v-5Z" fill="#ffb020" stroke="${O}" stroke-width="2"/>`;
  const elma = `<path d="M0 -14C18 -30 36 -14 30 8 26 28 10 32 0 26 -10 32 -26 28 -30 8 -36 -14 -18 -30 0 -14Z" fill="#f04d3e" ${K}/><path d="M0 -14Q0 -28 8 -32" fill="none" ${K}/><path d="M4 -24Q18 -36 24 -24Q14 -14 4 -24Z" fill="#6cc24a" stroke="${O}" stroke-width="3"/><path d="M-20 -4Q-18 -12 -11 -13" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`;
  const cilek = `<path d="M-20 -8Q0 -22 20 -8 22 14 0 28 -22 14 -20 -8Z" fill="#ff5a6e" ${K}/><path d="M-18 -10L-8 -20 0 -12 8 -20 18 -10 6 -6H-6Z" fill="#6cc24a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M-8 2v3M6 0v3M0 12v3" stroke="#ffe9a8" stroke-width="3.4" stroke-linecap="round"/>`;
  const ot = (r = '#5fb84d') => `<path d="M-26 18Q-30 -10 -40 -20Q-14 -14 -14 18ZM-14 18Q-14 -24 -4 -38Q8 -20 2 18ZM0 18Q8 -18 30 -26Q22 -6 18 18Z" fill="${r}" ${K}/>`;
  const bambu = (x, y, s = 1, r = 0) => g(`<g ${K} fill="#8ed15a"><rect x="-10" y="-92" width="20" height="46" rx="5"/><rect x="-11" y="-46" width="22" height="48" rx="5"/><rect x="-12" y="2" width="24" height="50" rx="5"/></g><path d="M10 -44Q40 -72 56 -58Q42 -36 10 -44ZM-12 4Q-42 -22 -56 -6Q-42 14 -12 4ZM10 -88Q26 -116 46 -108Q38 -84 10 -88Z" fill="#4fae4a" ${K}/><path d="M-4 -84v28M-5 -38v30M-5 10v30" stroke="#fff" stroke-width="4" opacity=".45" stroke-linecap="round"/>`, x, y, s, r);
  const kartanesi = (x, y, r = 9) => [0, 60, 120].map((a) => `<path d="M${x - r} ${y}h${r * 2}" stroke="#fff" stroke-width="3.4" stroke-linecap="round" transform="rotate(${a} ${x} ${y})"/>`).join('');
  const bulut = (x, y, s = 1) => g('<path d="M-40 14A18 18 0 0 1 -32 -16A24 24 0 0 1 12 -24A20 20 0 0 1 40 14Z" fill="#fff" opacity=".95"/>', x, y, s);
  const kus = `<path d="M-40 10L-74 -4 -66 22Z" fill="#2f8cff" ${K}/><path d="M-8 34v16M12 34v16" stroke="#ff9a1f" stroke-width="6" stroke-linecap="round"/><ellipse rx="50" ry="38" fill="#4fb0ff" ${K}/><ellipse cx="8" cy="12" rx="28" ry="22" fill="#d9f0ff"/><path d="M-30 -6Q-10 -20 10 4Q-6 26 -30 14Z" fill="#2f8cff" ${K}/><circle cx="36" cy="-30" r="27" fill="#4fb0ff" ${K}/>${goz(42, -34, 5.5)}<path d="M60 -34L84 -24 58 -18Z" fill="#ffb020" ${K}/><path d="M28 -56q2 -14 14 -14q-4 6 0 14" fill="#2f8cff" ${K}/>`;
  const fok = `<path d="M-78 26Q-104 16 -100 40Q-88 44 -72 36Z" fill="#8094ad" ${K}/><path d="M-80 34Q-50 40 0 38Q56 40 56 0Q56 -46 22 -46Q-6 -46 -12 -14Q-24 8 -80 26Z" fill="#9fb2c9" ${K}/><path d="M6 24Q-6 46 -22 50Q-4 58 18 38Z" fill="#8094ad" ${K}/>${goz(14, -18, 6)}${goz(42, -18, 6)}<ellipse cx="29" cy="-2" rx="16" ry="11" fill="#dde6f1" stroke="${O}" stroke-width="3"/><ellipse cx="29" cy="-7" rx="6" ry="4.4" fill="${O}"/><path d="M12 -2h-14M12 4l-13 4M46 -2h14M46 4l13 4" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`;
  const kopekbaligi = `<path d="M74 0L112 -40Q104 0 116 34Z" fill="#6f8bb0" ${K}/><path d="M-6 -36Q14 -84 34 -78Q26 -52 34 -30Z" fill="#6f8bb0" ${K}/><path d="M-100 6Q-60 -44 0 -42Q56 -38 88 0Q50 40 -14 40Q-70 40 -100 6Z" fill="#7f9cc4" ${K}/><path d="M-92 10Q-50 16 60 14Q20 40 -14 38Q-66 38 -92 10Z" fill="#eaf1fa"/><path d="M0 22Q-6 52 -26 60Q-28 36 -22 24Z" fill="#6f8bb0" ${K}/>${goz(-60, -10, 6)}<path d="M-84 14Q-62 26 -42 12" fill="#fff" ${K}/><path d="M-74 18l4 6 5-6 5 7 5-8" fill="none" stroke="${O}" stroke-width="2.6"/><path d="M-26 -12q-7 10 0 20M-14 -14q-7 11 0 22" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`;

  // ---------- zeminler (320×240) ----------
  const orman = '<rect width="320" height="240" fill="#bfe6ff"/><path d="M0 150L60 70 110 128 170 44 236 128 276 88 320 140V240H0Z" fill="#9db7dc"/><path d="M170 44L150 72 166 66 176 78 190 70Z M60 70L46 88 60 84 72 86Z" fill="#fff"/><path d="M0 168Q80 140 160 164T320 156V240H0Z" fill="#8fd26f"/>';
  const cayir = '<rect width="320" height="240" fill="#cdeeff"/><path d="M0 150Q80 118 170 146T320 134V240H0Z" fill="#a6dd83"/><path d="M0 184Q100 164 190 182T320 176V240H0Z" fill="#85ca63"/>';
  const buz = '<rect width="320" height="240" fill="#a9dcfa"/><path d="M0 150L50 92 96 140 150 70 214 146 262 104 320 150V240H0Z" fill="#e3f4ff"/><path d="M150 70L128 98 146 94 158 106 176 100Z" fill="#fff"/><path d="M0 176Q90 156 170 174T320 168V240H0Z" fill="#fff"/><path d="M214 210Q260 196 320 206V240H190Z" fill="#6bbdf0"/>';
  const denizalti = '<rect width="320" height="240" fill="#59b7ee"/><path d="M0 0H320V24Q280 40 240 24T160 24T80 24T0 24Z" fill="#a8e0ff"/><path d="M0 206Q80 190 160 206T320 200V240H0Z" fill="#f3d694"/><path d="M34 212Q22 182 36 160Q48 184 44 212ZM284 208Q272 176 288 150Q300 180 296 208Z" fill="#3fae78"/><circle cx="70" cy="70" r="7" fill="#fff" opacity=".6"/><circle cx="258" cy="80" r="9" fill="#fff" opacity=".6"/><circle cx="246" cy="58" r="5" fill="#fff" opacity=".6"/>';
  const dal = '<path d="M-6 58Q120 40 326 62V78Q120 60 -6 76Z" fill="#9a6a43" stroke="#16223f" stroke-width="4"/>';
  const yaprak = (x, y, r = 0, s = 1) => g(`<path d="M0 0Q16 -20 40 -8Q26 14 0 0Z" fill="#5fb84d" ${K}/>`, x, y, s, r);
  const govdeAgac = (x, w = 44) => `<path d="M${x - w / 2 - 6} 244L${x - w / 2} -4H${x + w / 2}L${x + w / 2 + 6} 244Z" fill="#a97648" ${K}/><path d="M${x - 8} 30v34M${x + 9} 96v40M${x - 10} 164v36" stroke="#7d5433" stroke-width="4" stroke-linecap="round"/>`;
  const portreZemin = (r) => `<rect width="320" height="240" fill="${r}"/><circle cx="160" cy="130" r="112" fill="#fff" opacity=".4"/>`;
  const cokYuz = (liste, x0, y0, dx, dy, s, sut) => liste.map((t, i) => g(yuz(t), x0 + (i % sut) * dx, y0 + Math.floor(i / sut) * dy, s)).join('');
  const rakam = (n, x, y) => `<circle cx="${x}" cy="${y}" r="24" fill="#f04d3e" ${K}/><text x="${x}" y="${y + 12}" text-anchor="middle" font-family="'Baloo 2',Arial" font-weight="800" font-size="34" fill="#fff">${n}</text>`;

  // Sarkan tembel ayı: dört pençesiyle dalda asılı
  const asili = (() => {
    const t = TUR.tembel, kol = (a, b, c, d) => `<path d="M${a} ${b}L${c} ${d}" stroke="${O}" stroke-width="28" stroke-linecap="round"/><path d="M${a} ${b}L${c} ${d}" stroke="${t.k}" stroke-width="20" stroke-linecap="round"/>${[-8, 0, 8].map((q) => `<path d="M${c + q} ${d}Q${c + q + 1} ${d - 26} ${c + q + 11} ${d - 25}" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M${c + q} ${d}Q${c + q + 1} ${d - 26} ${c + q + 11} ${d - 25}" fill="none" stroke="#fff3d6" stroke-width="5" stroke-linecap="round"/>`).join('')}`;
    return `${kol(210, 150, 236, 86)}${kol(188, 146, 204, 84)}<g transform="translate(164 158)"><path d="${tuy(74, 42, 24, .12)}" fill="${t.k}" ${K}/></g>${kol(134, 146, 128, 84)}${kol(112, 150, 98, 86)}${g(yuz('tembel'), 92, 168, .86, -6)}`;
  })();

  const KART = {
    sekiz: () => `${portreZemin('#d9f0c9')}${cokYuz(['boz', 'kutup', 'panda', 'gunes', 'asya', 'amerika', 'gozluklu', 'tembel'], 48, 96, 74, 88, .56, 4)}${rakam(8, 160, 32)}`,
    uc: () => `${portreZemin('#ffe3c9')}${cokYuz(['boz', 'kutup', 'panda'], 64, 148, 96, 0, .76, 3)}${rakam(3, 160, 42)}`,
    orman: () => `${orman}${cam(38, 190, .95)}${cam(284, 186, 1.05)}${cam(240, 178, .7, '#57b06d')}${cam(82, 178, .66, '#57b06d')}${g(otur('boz'), 160, 124, .78)}${cicek(108, 214)}${cicek(222, 212, '#ffb020')}`,
    deniz: () => `<rect width="320" height="240" fill="#bfe9ff"/>${gunes(270, 44, 20)}${bulut(70, 44, .9)}<path d="M0 104Q20 90 40 104T80 104T120 104T160 104T200 104T240 104T280 104T320 104V240H0Z" fill="#3fa4ea" stroke="${O}" stroke-width="4"/><path d="M0 150Q20 138 40 150T80 150T120 150T160 150T200 150T240 150T280 150T320 150V240H0Z" fill="#2c86d3"/><path d="M118 84H206L190 108H134Z" fill="#f04d3e" ${K}/><path d="M160 84V26L202 74H160Z" fill="#fff" ${K}/>${g(balik(), 92, 188, .8)}${g(balik('#ffd23d', '#ffa62b'), 232, 198, .7, 0, -1)}`,
    ayiYemek: () => `${cayir}<ellipse cx="160" cy="196" rx="146" ry="34" fill="#fff" ${K}/><ellipse cx="160" cy="192" rx="122" ry="24" fill="#e6eefb"/>${g(ot(), 252, 156, 1.25)}${g(balKupu, 160, 132, 1.35)}${g(elma, 62, 154, 1.05)}${g(cilek, 104, 186, .95)}${g(balik(), 212, 192, .86)}`,
    kus: () => `<rect width="320" height="240" fill="#d3efff"/>${bulut(64, 50)}${bulut(262, 72, .8)}${g(dal, 0, 134)}${yaprak(20, 192, -40)}${yaprak(270, 190, -50)}${yaprak(284, 212, 30)}${g(kus, 156, 138, 1.35)}`,
    asili: () => `<rect width="320" height="240" fill="#d6f2c4"/><circle cx="60" cy="30" r="60" fill="#8fd26f"/><circle cx="270" cy="20" r="70" fill="#8fd26f"/>${dal}${asili}${yaprak(20, 66, -30, 1.1)}${yaprak(270, 74, 40, 1.1)}${yaprak(288, 56, -50)}`,
    uzunKol: () => `${cayir}<g fill="none" stroke-linecap="round"><path d="M128 158Q80 160 34 214M192 158Q240 160 286 214" stroke="${O}" stroke-width="30"/><path d="M128 158Q80 160 34 214M192 158Q240 160 286 214" stroke="${TUR.tembel.k}" stroke-width="22"/></g>${g(otur('tembel', { kol: 'yok', h: 'saskin' }), 160, 96, .92)}`,
    gunesAyi: () => `${portreZemin(TUR.gunes.zemin)}${g(otur('gunes'), 160, 84, 1.12)}`,
    asyaAyi: () => `${portreZemin(TUR.asya.zemin)}${g(otur('asya'), 160, 84, 1.12)}`,
    kucuk: () => `${cayir}${cicek(64, 176)}${g(cicek(0, 0, '#ffb020'), 236, 160, 1.6)}${g(otur('gunes'), 156, 160, .5)}<path d="M206 122V222M198 122h16M198 222h16" stroke="#f04d3e" stroke-width="5" stroke-linecap="round"/>`,
    buyuk: () => `${buz}${g(otur('kutup'), 150, 82, 1.22)}<path d="M284 26V226M274 26h20M274 226h20" stroke="#f04d3e" stroke-width="6" stroke-linecap="round"/>`,
    sirtta: () => `${cayir}${g(yan('tembel', { sirt: `${g(otur('tembel', { kol: '' }), -22, -72, .5)}` }), 142, 148, 1)}${cicek(38, 206)}`,
    kucakta: () => `${cayir}${g(otur('tembel', { kol: 'yok' }), 160, 78, 1.12)}${g(otur('tembel', { h: 'uyku' }), 160, 154, .46)}<g fill="none" stroke-linecap="round"><path d="M112 146Q104 196 154 194M208 146Q216 196 172 200" stroke="${O}" stroke-width="28"/><path d="M112 146Q104 196 154 194M208 146Q216 196 172 200" stroke="${TUR.tembel.k}" stroke-width="20"/></g>`,
    bambu: () => `<rect width="320" height="240" fill="#e3f7cf"/><path d="M0 196Q160 170 320 196V240H0Z" fill="#a6dd83"/>${bambu(98, 150, 1.25, -8)}${bambu(222, 150, 1.25, 8)}${bambu(160, 146, 1.45)}`,
    balik: () => `${denizalti}${g(balik(), 156, 124, 2)}`,
    magara: () => `<rect width="320" height="240" fill="#b9d8f2"/>${cam(26, 190, .9, '#4d9c78')}${cam(300, 192, .9, '#4d9c78')}<path d="M36 214Q30 50 160 38Q290 50 286 214Z" fill="#8d97ae" ${K}/><path d="M48 130Q70 50 160 40Q250 48 274 126Q250 104 224 112Q200 84 160 90Q112 80 92 108Q64 104 48 130Z" fill="#fff" stroke="${O}" stroke-width="3"/><path d="M76 214Q76 112 160 108Q246 112 246 214Z" fill="#3a4262" ${K}/><path d="M0 204Q80 190 160 206T320 200V240H0Z" fill="#fff"/>${g(uyuyan('boz'), 164, 184, .84)}${zzz(182, 146)}${kartanesi(28, 50)}${kartanesi(76, 24, 7)}${kartanesi(292, 60)}${kartanesi(246, 24, 7)}`,
    agacta: () => `<rect width="320" height="240" fill="#cdeeff"/><path d="M0 206Q160 186 320 206V240H0Z" fill="#8fd26f"/><path d="M146 230L152 130H178L186 230Z" fill="#a97648" ${K}/><path d="M42 146A40 40 0 0 1 60 76A54 54 0 0 1 160 40A54 54 0 0 1 262 76A40 40 0 0 1 280 146Q220 176 160 160Q100 176 42 146Z" fill="#5fb84d" ${K}/>${g(uyuyan('boz'), 164, 92, .86)}${zzz(196, 54)}`,
    agacaCik: () => `<rect width="320" height="240" fill="#cdeeff"/>${bulut(52, 180, .8)}${bulut(276, 200, .8)}${govdeAgac(160, 46)}<path d="M52 24A40 40 0 0 1 90 -20H230A40 40 0 0 1 268 24Q220 48 190 28Q160 46 130 28Q100 48 52 24Z" fill="#5fb84d" ${K}/>${g(otur('boz', { h: 'bagir' }), 160, 98, .92)}<g fill="none" stroke="#f04d3e" stroke-width="7" stroke-linecap="round"><path d="M88 92Q72 112 88 134M66 80Q42 112 66 146M232 92Q248 112 232 134M254 80Q278 112 254 146"/></g>`,
    paylas: () => `${cayir}${g(otur('boz', { kol: '' }), 92, 104, .92)}${g(otur('panda', { kol: '' }), 238, 116, .8)}${g(balKupu, 166, 186, .86)}<path d="M166 74C156 58 134 66 140 84 144 96 160 104 166 112 172 104 188 96 192 84 198 66 176 58 166 74Z" fill="#ff7f9c" ${K}/>`,
    kutuplar: () => `${buz}<path d="M236 160Q236 118 278 118T318 160Z" fill="#fff" ${K}/><path d="M264 160v-14a14 14 0 0 1 28 0v14Z" fill="#7fbfe8" ${K}/>${g(yan('kutup'), 122, 156, .98)}${kartanesi(40, 40)}${kartanesi(112, 26, 7)}${kartanesi(214, 44)}${kartanesi(290, 72, 8)}`,
    ekvator: () => `<rect width="320" height="240" fill="#ffe3a0"/>${gunes(64, 58, 30)}<path d="M0 172Q80 150 160 170T320 160V240H0Z" fill="#f3c46a"/><path d="M0 206Q100 190 200 204T320 200V240H0Z" fill="#e8ad4c"/><path d="M226 206Q238 140 218 84L236 80Q258 140 250 206Z" fill="#a97648" ${K}/><path d="M226 84Q180 46 156 84Q190 74 226 90ZM228 82Q214 34 172 32Q206 52 224 86ZM230 82Q250 34 292 40Q256 56 234 88ZM232 84Q280 56 304 96Q268 80 232 92ZM230 86Q262 96 268 134Q246 104 226 92Z" fill="#4fae4a" ${K}/><circle cx="224" cy="96" r="9" fill="#8a5a3a" ${K}/><circle cx="242" cy="98" r="9" fill="#8a5a3a" ${K}/><path d="M92 206V148Q92 134 106 134T120 148V206ZM120 184H134Q142 184 142 172V160M92 190H78Q70 190 70 178V168" fill="#6cc24a" ${K}/><path d="M120 184H134Q142 184 142 172V160M92 190H78Q70 190 70 178V168" fill="none" stroke="#6cc24a" stroke-width="9" stroke-linecap="round"/>`,
    balikFok: () => `${buz}${g(fok, 194, 132, 1.2)}${g(balik(), 78, 192, .96)}${kartanesi(40, 44)}${kartanesi(280, 40)}`,
    kopekbaligi: () => `${denizalti}${g(kopekbaligi, 154, 124, 1.2)}`,
    gozlukluAyi: () => `${portreZemin(TUR.gozluklu.zemin)}${g(otur('gozluklu'), 160, 84, 1.12)}`,
    tembelAyi: () => `${portreZemin(TUR.tembel.zemin)}${g(otur('tembel'), 160, 84, 1.12)}`,
    balAyisi: () => `${portreZemin('#ffe6a6')}${g(otur('gunes', { h: 'dil' }), 138, 84, 1.12)}${g(balKupu, 252, 180, 1.05)}<g transform="translate(262 78)"><ellipse cx="-6" cy="-14" rx="9" ry="13" fill="#fff" stroke="${O}" stroke-width="3" transform="rotate(-20 -6 -14)"/><ellipse rx="17" ry="12" fill="#ffd23d" ${K}/><path d="M-4 -11v22M5 -10v20" stroke="${O}" stroke-width="5"/></g>`,
    kokluTirman: () => `<rect width="320" height="240" fill="#d3f0ff"/><path d="M0 204Q160 186 320 204V240H0Z" fill="#8fd26f"/>${govdeAgac(252, 42)}${g(otur('boz'), 252, 86, .72)}${g(otur('boz', { kol: '' }), 78, 122, .84)}${g(balKupu, 168, 192, .66)}<g fill="none" stroke="#ff8a3c" stroke-width="6" stroke-linecap="round"><path d="M150 158q-14 -10 -4 -22t-6 -22M170 154q-12 -10 -2 -22t-6 -22"/></g>`,
    yuruyen: () => `${cayir}${g(yan('boz'), 170, 138, 1)}<g fill="#5b8f42" opacity=".75">${[[30, 214], [66, 224], [102, 214], [268, 222]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="6"/><circle cx="${x - 7}" cy="${y - 9}" r="3"/><circle cx="${x}" cy="${y - 11}" r="3"/><circle cx="${x + 7}" cy="${y - 9}" r="3"/>`).join('')}</g>`,
  };

  // ---------- çark simgeleri (100×100) ----------
  const pati = `<ellipse cx="50" cy="62" rx="22" ry="18" fill="#7a4e30" ${K}/><ellipse cx="24" cy="42" rx="9" ry="11" fill="#7a4e30" ${K}/><ellipse cx="42" cy="28" rx="9" ry="12" fill="#7a4e30" ${K}/><ellipse cx="62" cy="28" rx="9" ry="12" fill="#7a4e30" ${K}/><ellipse cx="78" cy="42" rx="9" ry="11" fill="#7a4e30" ${K}/>`;
  const SIMGE = {
    pati: () => pati,
    ev: () => `<path d="M20 48V86H80V48" fill="#fff3d6" ${K}/><path d="M10 52L50 16 90 52Z" fill="#f04d3e" ${K}/><path d="M40 86V64a10 10 0 0 1 20 0v22Z" fill="#9a6a43" ${K}/>`,
    tabak: () => `<circle cx="50" cy="54" r="32" fill="#fff" ${K}/><circle cx="50" cy="54" r="19" fill="#d9e8fb"/><path d="M8 24v18M15 24v18M11.500 42v40M90 24q-8 14 0 28v30" fill="none" ${K}/>`,
    tembel: () => g(yuz('tembel'), 50, 54, .74),
    hilal: () => `<circle cx="50" cy="50" r="38" fill="#4d4a5c" ${K}/><path d="M22 40Q50 92 78 40Q66 60 50 60Q34 60 22 40Z" fill="#ffa62b" stroke="#ffd166" stroke-width="4" stroke-linejoin="round"/>`,
    cetvel: () => `<g transform="rotate(-35 50 50)"><rect x="8" y="34" width="84" height="32" rx="6" fill="#ffd23d" ${K}/><path d="M22 34v14M36 34v10M50 34v14M64 34v10M78 34v14" ${K}/></g>`,
    yavru: () => `${g(yuz('boz'), 50, 56, .66)}<circle cx="50" cy="84" r="9" fill="#8fd3ff" ${K}/><circle cx="50" cy="84" r="3" fill="#fff"/>`,
    panda: () => g(yuz('panda'), 50, 54, .74),
    ay: () => `<circle cx="50" cy="50" r="40" fill="#3b4a86" ${K}/><path d="M60 22A30 30 0 1 0 78 66A26 26 0 0 1 60 22Z" fill="#ffe066" ${K}/><path d="M68 26h12l-12 14h12" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>`,
    kalkan: () => `<path d="M50 10L86 22V48Q84 78 50 92Q16 78 14 48V22Z" fill="#4fb0ff" ${K}/><path d="M50 26l7 14 15 2-11 11 3 15-14-7-14 7 3-15-11-11 15-2Z" fill="#ffd23d" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`,
    pusula: () => `<circle cx="50" cy="50" r="38" fill="#fff" ${K}/><path d="M50 20L60 50H40Z" fill="#f04d3e" ${K}/><path d="M50 80L60 50H40Z" fill="#8fb4e6" ${K}/><circle cx="50" cy="50" r="5" fill="${O}"/>`,
    kutup: () => g(yuz('kutup'), 50, 54, .74),
    dunya: () => `<circle cx="50" cy="50" r="38" fill="#4fb0ff" ${K}/><path d="M34 18Q52 20 46 36Q34 40 30 52Q18 48 14 40Q20 24 34 18ZM52 50Q72 46 74 62Q66 82 54 86Q50 70 48 62ZM66 20Q82 30 84 42Q72 42 66 34Z" fill="#6cc24a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`,
    bal: () => g(balKupu, 50, 50, .98),
    yildiz: () => `<path d="M50 8L62 36 92 38 69 58 77 88 50 71 23 88 31 58 8 38 38 36Z" fill="#ffd23d" ${K}/>${goz(41, 48, 4.500)}${goz(59, 48, 4.500)}<path d="M42 58q8 8 16 0" fill="none" ${K} style="stroke-width:3.400"/>`,
    hayal: () => `<path d="M24 66A19 19 0 0 1 24 30A26 26 0 0 1 70 24A20 20 0 0 1 78 64Q50 76 24 66Z" fill="#fff" ${K}/><circle cx="26" cy="80" r="7" fill="#fff" ${K}/><circle cx="14" cy="92" r="4" fill="#fff" ${K} style="stroke-width:3"/><path d="M30 58A20 20 0 0 1 70 58" fill="none" stroke="#f04d3e" stroke-width="6"/><path d="M37 58A13 13 0 0 1 63 58" fill="none" stroke="#ffd23d" stroke-width="6"/><path d="M43 58A7 7 0 0 1 57 58" fill="none" stroke="#4fb0ff" stroke-width="6"/>`,
  };

  // ---------- hayal sahnesi: ormandaki kutup ayısı + çıkartmalar ----------
  const hayalSahne = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-130 0 900 360" preserveAspectRatio="xMidYMax slice"><rect x="-130" width="900" height="360" fill="#bfe6ff"/><path d="M-130 200L-50 110 60 230H-130ZM770 200L700 90 580 230H770Z" fill="#b6cbe8"/><path d="M0 210L110 92 200 180 320 60 440 184 530 110 640 200V360H0Z" fill="#9db7dc"/><path d="M320 60L284 98 312 90 328 108 356 94ZM110 92L88 116 112 110 130 114Z" fill="#fff"/><path d="M-130 230Q160 200 320 232T770 220V360H-130Z" fill="#a6dd83"/>${cam(-90, 262, 1.5)}${cam(-20, 244, 1.05, '#57b06d')}${cam(668, 244, 1.1, '#57b06d')}${cam(736, 264, 1.55)}${cam(50, 256, 1.35)}${cam(130, 240, .95, '#57b06d')}${cam(520, 238, 1, '#57b06d')}${cam(596, 258, 1.45)}<path d="M-130 284Q180 256 340 280T770 272V360H-130Z" fill="#85ca63"/>${g(otur('kutup', { h: 'saskin' }), 320, 212, .92)}${cicek(210, 312)}${cicek(446, 318, '#ffb020')}${cicek(94, 322, '#b48cff')}</svg>`;
  const CIKARTMA = {
    kar: ['Kar', () => `<circle cx="50" cy="50" r="40" fill="#4fb0ff" ${K}/>${[0, 60, 120].map((a) => `<path d="M24 50H76M32 42l8 8-8 8M68 42l-8 8 8 8" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" transform="rotate(${a} 50 50)"/>`).join('')}`],
    gunes: ['Güneş', () => gunes(50, 50, 22)],
    havuz: ['Havuz', () => `<ellipse cx="50" cy="58" rx="44" ry="26" fill="#ff7f9c" ${K}/><ellipse cx="50" cy="52" rx="34" ry="16" fill="#6fd0ff" ${K}/><path d="M32 52q6 -5 12 0t12 0 12 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`],
    dondurma: ['Dondurma', () => `<path d="M30 50L50 94 70 50Z" fill="#e8ad4c" ${K}/><circle cx="50" cy="34" r="25" fill="#ffb9d2" ${K}/><path d="M28 46q7 10 14 2t14 2 16 -4" fill="#ffb9d2" ${K}/><circle cx="50" cy="10" r="6" fill="#f04d3e" ${K}/>`],
    balik: ['Balık', () => g(balik(), 44, 50, .74)],
    bal: ['Bal', () => g(balKupu, 50, 50, .98)],
    cilek: ['Çilek', () => g(cilek, 50, 48, 1.5)],
    arkadas: ['Boz ayı', () => g(yuz('boz'), 50, 54, .74)],
    panda: ['Panda', () => g(yuz('panda'), 50, 54, .74)],
    tavsan: ['Tavşan', () => `<path d="M34 46Q20 6 34 6T46 44M66 46Q80 6 66 6T54 44" fill="#f3e9f7" ${K}/><ellipse cx="50" cy="62" rx="32" ry="28" fill="#f3e9f7" ${K}/>${goz(38, 58)}${goz(62, 58)}<path d="M45 68h10l-5 6Z" fill="#ff7f9c" ${K} style="stroke-width:3"/><ellipse cx="28" cy="70" rx="6" ry="4" fill="#ff9d94"/><ellipse cx="72" cy="70" rx="6" ry="4" fill="#ff9d94"/>`],
    semsiye: ['Şemsiye', () => `<path d="M50 48V84Q50 92 60 90" fill="none" ${K} style="stroke-width:6"/><path d="M8 50A42 40 0 0 1 92 50Q82 40 71 50Q60 40 50 50Q40 40 29 50Q18 40 8 50Z" fill="#a06be8" ${K}/><path d="M50 10Q30 26 29 50Q40 40 50 50Q60 40 71 50Q70 26 50 10Z" fill="#ffd23d" ${K}/>`],
    yagmur: ['Yağmur', () => `<path d="M24 54A17 17 0 0 1 26 22A24 24 0 0 1 70 20A18 18 0 0 1 76 54Z" fill="#dfeaf8" ${K}/><path d="M30 66l-5 14M50 66l-5 18M70 66l-5 14" stroke="#2f8cff" stroke-width="7" stroke-linecap="round"/>`],
  };
  // ---------- tam ekran sahne: orman ----------
  const agaclar = (liste) => liste.map(([x, y, s, r]) => cam(x, y, s, r)).join('');
  const ari = `<svg viewBox="0 0 90 84"><g class="kanat"><ellipse cx="34" cy="22" rx="14" ry="21" fill="#fff" stroke="${O}" stroke-width="4" transform="rotate(-24 34 22)"/><ellipse cx="54" cy="22" rx="14" ry="21" fill="#e8f6ff" stroke="${O}" stroke-width="4" transform="rotate(20 54 22)"/></g><path d="M14 50L2 54 14 58Z" fill="${O}"/><ellipse cx="46" cy="54" rx="34" ry="25" fill="#ffd23d" stroke="${O}" stroke-width="4"/><path d="M34 30.500V77.500M50 29.500V78.500" stroke="${O}" stroke-width="9"/><circle cx="66" cy="48" r="4.500" fill="${O}"/><path d="M62 60q6 6 12 0" fill="none" stroke="${O}" stroke-width="3.500" stroke-linecap="round"/><path d="M66 31Q68 18 78 18M74 35Q80 24 88 27" fill="none" stroke="${O}" stroke-width="3.500" stroke-linecap="round"/></svg>`;
  const sahne = () => `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
        <defs><linearGradient id="gok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0ff"/><stop offset="1" stop-color="#e6f7ff"/></linearGradient></defs>
        <rect width="1600" height="900" fill="url(#gok)"/>
        <g class="gunes-don">${gunes(1380, 130, 62)}</g>
        <g class="bulut b1">${bulut(240, 150, 2.600)}</g><g class="bulut b2">${bulut(900, 100, 1.900)}</g><g class="bulut b3">${bulut(1180, 220, 2.200)}</g>
        <path d="M0 560L220 270 400 480 640 200 900 500 1120 300 1330 500 1480 380 1600 520V900H0Z" fill="#a9c2e6"/>
        <path d="M640 200L572 284 620 268 652 306 716 288ZM220 270L172 334 214 322 252 344ZM1120 300L1072 344 1114 336 1144 360 1174 348Z" fill="#fff"/>
        <path d="M0 600Q260 510 560 580T1120 560 1600 590V900H0Z" fill="#8fcf86"/>
        ${agaclar([[90, 590, 1.500, '#4d9c6d'], [220, 575, 1.200, '#57b06d'], [330, 580, 1.500, '#4d9c6d'], [1240, 572, 1.400, '#57b06d'], [1370, 580, 1.700, '#4d9c6d'], [1510, 588, 1.400, '#57b06d'], [470, 574, 1, '#57b06d'], [1130, 566, 1, '#4d9c6d']])}
        <path d="M0 690Q300 610 700 670T1600 650V900H0Z" fill="#a6dd83"/>
        <path d="M980 660Q900 720 1010 770T900 900H1230Q1240 820 1140 770T1080 660Z" fill="#6fc6f3"/><path d="M1000 720h50M1040 800h70M990 850h60" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>
        ${agaclar([[40, 750, 2.700, '#3f9a5b'], [1560, 750, 2.900, '#3f9a5b'], [1400, 720, 2, '#4aa765'], [200, 725, 1.900, '#4aa765']])}
        <path d="M0 800Q360 720 760 790T1600 770V900H0Z" fill="#7cc55e"/>
        ${[[120, 850, '#ff7f9c'], [330, 830, '#ffb020'], [420, 866, '#b48cff'], [1240, 850, '#ff7f9c'], [1360, 820, '#ffb020'], [1490, 860, '#b48cff'], [640, 850, '#fff']].map(([x, y, r]) => `<g transform="translate(${x} ${y}) scale(2.400)">${cicek(0, 0, r)}</g>`).join('')}
      </svg>`;

  const sar = (vb, ic, ek = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${ek}>${ic}</svg>`;
  return {
    TUR, KART: Object.keys(KART), CIKARTMALAR: Object.fromEntries(Object.entries(CIKARTMA).map(([k, v]) => [k, v[0]])),
    kart: (ad) => sar('0 0 320 240', KART[ad](), 'preserveAspectRatio="xMidYMid slice"'),
    simge: (ad) => sar('0 0 100 100', SIMGE[ad]()),
    simgeIc: (ad) => SIMGE[ad](),
    portre: (tur) => sar('-72 -66 144 128', yuz(tur)),
    cikartma: (ad) => sar('-6 -6 112 112', CIKARTMA[ad][1]()),
    tema: { ad: 'orman', sahne, isaretci: ari, ucan: ari, giris: ['panda', 'boz', 'kutup'], renk: ['#ffc83d', '#ff9f5a', '#8fd26f', '#6fc3f5'], jant: ['#8a5a3a', '#c98f5a', '#ffe7a8'], bitti: '#f7ecd2' },
    hayalSahne, parca: { cam, agac, cicek, bulut, gunes, otur, yan, yuz, g, balik, kus, ot, goz, kartanesi, rakam, buz, cayir, denizalti, orman, portreZemin, SIMGE },
  };
})();
