// evcil-resimleri.js — "Kedileri Tanıyalım" ve "Köpekleri Tanıyalım" resimleri (kendi çizimlerimiz).
// Kodro.KediResim ve Kodro.KopekResim; ortak parçalar için ayi-resimleri.js önce yüklenmeli.
window.Kodro = window.Kodro || {};
(function () {
  const O = '#16223f';
  const K = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const { g, balik, bulut, gunes, cicek, agac, cam, kus, portreZemin, cayir, denizalti, SIMGE: AYI } = Kodro.AyiResim.parca;
  const cizgi = (d, r, w) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 8}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${r}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const tuy = (rx, ry, n, d) => { let p = ''; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, f = i % 2 ? 1 : 1 + d; p += `${i ? 'L' : 'M'}${(Math.cos(a) * rx * f).toFixed(1)} ${(Math.sin(a) * ry * f).toFixed(1)}`; } return p + 'Z'; };
  const yazi = (x, y, m, s, r = '#fff') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Baloo 2',Arial" font-weight="800" font-size="${s}" fill="${r}" stroke="${O}" stroke-width="${s / 5}" stroke-linejoin="round" paint-order="stroke">${m}</text>`;
  const kalp = (x, y, s = 1, r = '#ff6f91') => g(`<path d="M0 18C-26 0 -20 -20 -7 -18 -2 -17 0 -11 0 -9 0 -11 2 -17 7 -18 20 -20 26 0 0 18Z" fill="${r}" ${K}/>`, x, y, s);
  const zzz = (x, y) => [[0, 0, 32], [26, -26, 25], [46, -46, 19]].map(([a, b, s]) => yazi(x + a, y + b, 'Z', s)).join('');
  const kabar = (x, y, w, m, yon = 1) => `<path d="M${x - w / 2 + 14} ${y - 24}H${x + w / 2 - 14}Q${x + w / 2} ${y - 24} ${x + w / 2} ${y - 10}V${y + 8}Q${x + w / 2} ${y + 22} ${x + w / 2 - 14} ${y + 22}H${x - yon * 6 + 12}L${x - yon * 28} ${y + 42}L${x - yon * 6 - 12} ${y + 22}H${x - w / 2 + 14}Q${x - w / 2} ${y + 22} ${x - w / 2} ${y + 8}V${y - 10}Q${x - w / 2} ${y - 24} ${x - w / 2 + 14} ${y - 24}Z" fill="#fff" ${K}/><text x="${x}" y="${y + 9}" text-anchor="middle" font-family="'Baloo 2',Arial" font-weight="800" font-size="28" fill="${O}">${m}</text>`;

  // ================================================================ KEDİ
  const KEDI = {
    tekir: { ad: 'Tekir', k: '#a9a39b', a: '#fff', goz: '#7ccf5a', cizgi: '#6d675f', zemin: '#e3ead2' },
    sarman: { ad: 'Sarman', k: '#ffa94a', a: '#fff3dd', goz: '#5bbf6a', cizgi: '#e27d1e', zemin: '#ffe7b0' },
    van: { ad: 'Van kedisi', k: '#fff', a: '#fff', goz: '#3fa9f5', goz2: '#ffb020', leke: '#e8833a', zemin: '#cfe9ff' },
    ankara: { ad: 'Ankara kedisi', k: '#fff', a: '#fff', goz: '#4cbf8a', kabarik: 1, zemin: '#ffd9e6' },
    siyam: { ad: 'Siyam kedisi', k: '#f3e2c7', a: '#7b5a4a', goz: '#3f9df5', maske: '#7b5a4a', zemin: '#d9f0e6' },
    iran: { ad: 'İran kedisi', k: '#c9cddb', a: '#eef0f7', goz: '#ff9f2e', kabarik: 1, zemin: '#e4dcff' },
    siyah: { ad: 'Kara kedi', k: '#40435c', a: '#565a78', goz: '#ffd23d', zemin: '#ffe0c2' },
    uc: { ad: 'Üç renkli kedi', k: '#fff', a: '#fff', goz: '#7ccf5a', alaca: 1, zemin: '#d5f0c0' },
  };
  // Yüz: merkez (0,0), yaklaşık 116×110. h: 'mutlu' | 'miyav' | 'kizgin' | 'saskin' | 'uzgun'
  function kYuz(tur, h) {
    const t = KEDI[tur], kr = t.maske || t.k, ic = t.k === '#40435c' ? '#7d6f8f' : '#ffb3bd';
    const kulak = (y, r) => `<path d="M${y * 50} -12L${y * 47} -60 ${y * 10} -38Z" fill="${r}" ${K}/><path d="M${y * 43} -24L${y * 42} -47 ${y * 24} -36Z" fill="${ic}"/>`;
    const kafa = t.kabarik ? `<path d="${tuy(54, 43, 17, .13)}" fill="${t.k}" ${K}/>` : `<ellipse rx="54" ry="43" fill="${t.k}" ${K}/>`;
    let d = '';
    if (t.cizgi) d = `<path d="M0 -40V-22M-14 -38L-11 -24M14 -38L11 -24M-51 -4L-38 -2M-50 10L-38 9M51 -4L38 -2M50 10L38 9" fill="none" stroke="${t.cizgi}" stroke-width="6" stroke-linecap="round"/>`;
    if (t.maske) d = `<path d="M0 -22Q34 -20 34 10Q30 38 0 40Q-30 38 -34 10Q-34 -20 0 -22Z" fill="${t.maske}" opacity=".85"/>`;
    if (t.leke) d = `<path d="M-12 -41Q-42 -36 -47 -16Q-30 -12 -12 -26ZM12 -41Q42 -36 47 -16Q30 -12 12 -26Z" fill="${t.leke}"/>`;
    if (t.alaca) d = '<path d="M-6 -42Q-44 -36 -51 -10Q-44 8 -22 4Q-4 -6 -6 -42Z" fill="#ffa94a"/><path d="M8 -42Q44 -36 51 -8Q42 4 24 0Q8 -12 8 -42Z" fill="#40435c"/>';
    const kapali = (s) => `<path d="M-30 ${-4 * s}Q-20 ${-15 * s} -10 ${-4 * s}M10 ${-4 * s}Q20 ${-15 * s} 30 ${-4 * s}" fill="none" stroke="${t.maske || t.k === '#40435c' ? '#fff' : O}" stroke-width="4.5" stroke-linecap="round"/>`;
    const g1 = (x, r) => `<ellipse cx="${x}" cy="-5" rx="11" ry="${h === 'saskin' ? 13 : 11.5}" fill="#fff" stroke="${O}" stroke-width="3"/><ellipse cx="${x}" cy="-5" rx="8.4" ry="9.4" fill="${r}"/><ellipse cx="${x}" cy="-5" rx="${h === 'saskin' ? 5.5 : 4}" ry="8" fill="${O}"/><circle cx="${x + 3}" cy="-9" r="2.8" fill="#fff"/>`;
    const gz = h === 'mutlu' ? kapali(1) : h === 'uyku' ? kapali(-.6).replace(/-4 \* s/g, '') : g1(-20, t.goz) + g1(20, t.goz2 || t.goz) + (h === 'kizgin' ? `<path d="M-34 -22L-10 -12M34 -22L10 -12" ${K} style="stroke-width:5"/>` : h === 'uzgun' ? `<path d="M-32 -14L-12 -21M32 -14L12 -21" ${K} style="stroke-width:4"/>` : '');
    const agiz = h === 'miyav' ? `<ellipse cy="28" rx="10" ry="9" fill="#b8405a" stroke="${O}" stroke-width="3"/><ellipse cy="32" rx="6" ry="4" fill="#ff9dae"/>`
      : h === 'kizgin' ? `<path d="M-14 24Q0 18 14 24L11 35Q0 30 -11 35Z" fill="#b8405a" stroke="${O}" stroke-width="3"/><path d="M-9 23l3 8 3 -8M3 23l3 8 3 -8" fill="#fff"/>`
      : h === 'uzgun' ? `<path d="M-8 30Q0 22 8 30" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>`
      : `<path d="M-11 19Q-6 28 0 20Q6 28 11 19" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>`;
    return `${kulak(-1, t.leke || (t.alaca ? '#ffa94a' : kr))}${kulak(1, t.leke || (t.alaca ? '#40435c' : kr))}${kafa}${d}${t.kabarik ? '' : `<ellipse rx="54" ry="43" fill="none" ${K}/>`}<ellipse cx="-37" cy="14" rx="8" ry="5" fill="#ff9d94" opacity=".7"/><ellipse cx="37" cy="14" rx="8" ry="5" fill="#ff9d94" opacity=".7"/>${gz}${t.maske ? '' : `<ellipse cx="-9" cy="18" rx="11" ry="8" fill="${t.a}"/><ellipse cx="9" cy="18" rx="11" ry="8" fill="${t.a}"/>`}<path d="M-7 8H7L0 16Z" fill="#ff7f93" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>${agiz}<path d="M-28 16L-62 10M-28 21L-62 24M28 16L62 10M28 21L62 24" stroke="${t.k === '#40435c' ? '#e8ecff' : O}" stroke-width="2.4" stroke-linecap="round"/>`;
  }
  const kKuyruk = (t) => t.maske || t.leke || (t.alaca ? '#ffa94a' : t.k);
  // Oturan kedi: yüz merkezi (0,0), ayaklar y≈128. pati: 'yala' ön patiyi ağza götürür
  function kOtur(tur, { h, pati, kuyruk = 1, on = '', ust = '' } = {}) {
    const t = KEDI[tur], ay = t.maske || t.k;
    return `${kuyruk ? `<g class="kuyruk">${cizgi('M34 116Q86 122 82 78Q80 58 94 52', kKuyruk(t), 15)}</g>` : ''}<path d="M0 22C36 22 50 72 50 104Q50 128 28 128H-28Q-50 128 -50 104C-50 72 -36 22 0 22Z" fill="${t.k}" ${K}/>${t.cizgi ? `<path d="M-47 82h13M-49 98h13M47 82h-13M49 98h-13" stroke="${t.cizgi}" stroke-width="6" stroke-linecap="round"/>` : ''}${t.alaca ? '<path d="M46 74Q26 78 28 100T48 118Q51 96 46 74Z" fill="#40435c"/><path d="M-46 76Q-28 84 -34 104L-49 104Q-51 88 -46 76Z" fill="#ffa94a"/>' : ''}<ellipse cy="72" rx="22" ry="27" fill="${t.maske ? '#fff6e6' : t.a}"/>${pati === 'yala' ? `${cizgi('M-14 92V120', ay, 15)}${on}${kYuz(tur, h)}${cizgi('M34 84Q56 60 22 34', ay, 15)}<path d="M4 28Q8 40 18 36" fill="#ff8a9a" stroke="${O}" stroke-width="3"/>` : `${cizgi('M-14 92V120M14 92V120', ay, 15)}${on}${kYuz(tur, h)}`}${ust}`;
  }
  // Yandan kedi: gövde merkezi (0,0), başı sağda. bacak: 'zipla' | 'yuru'
  function kYan(tur, { h, bacak = 'yuru', kuyruk = 'M-62 -6Q-104 -14 -96 -56', on = '' } = {}) {
    const t = KEDI[tur], ay = t.maske || t.k;
    const b = bacak === 'zipla' ? 'M-50 10L-88 40M-38 16L-70 54M42 10L78 34M34 16L62 50' : 'M-46 12V50M-26 16V50M28 16V50M48 12V50';
    return `${cizgi(kuyruk, kKuyruk(t), 14)}${cizgi(b, ay, 15)}<ellipse rx="70" ry="33" fill="${t.k}" ${K}/>${t.cizgi ? `<path d="M-30 -28v18M-10 -31v18M10 -31v18" stroke="${t.cizgi}" stroke-width="7" stroke-linecap="round"/>` : ''}${on}${g(kYuz(tur, h), 68, -30, .78)}`;
  }
  const kUyu = (tur) => { const t = KEDI[tur]; return `<ellipse rx="78" ry="38" fill="${t.k}" ${K}/>${t.cizgi ? `<path d="M6 -36v18M26 -34v18M46 -29v17" stroke="${t.cizgi}" stroke-width="7" stroke-linecap="round"/>` : ''}${cizgi('M66 14Q40 44 -10 30', kKuyruk(t), 14)}${g(kYuz(tur, 'uyku'), -44, 2, .74, -8)}`; };

  // ================================================================ KÖPEK
  const KOPEK = {
    kangal: { ad: 'Kangal', k: '#ecc68c', a: '#4a4358', kulak: 'sark', kr: '#4a4358', burun: 1, zemin: '#e3f2c4' },
    golden: { ad: 'Golden', k: '#f5bd5f', a: '#ffe5b0', kulak: 'sark', kr: '#dd9a38', zemin: '#ffe9b8' },
    husky: { ad: 'Haski', k: '#66708f', a: '#fff', kulak: 'dik', kr: '#66708f', maske: 1, goz: '#4fb6ff', zemin: '#cfe9ff' },
    dalma: { ad: 'Dalmaçyalı', k: '#fff', a: '#fff', kulak: 'sark', kr: '#3a3f58', benek: 1, zemin: '#ffd6d6' },
    kanis: { ad: 'Kaniş', k: '#f7dfd3', a: '#fff1ea', kulak: 'puf', kr: '#f0c9b8', puf: 1, zemin: '#e9dcff' },
    buldog: { ad: 'Buldog', k: '#e3b98f', a: '#fff', kulak: 'kucuk', kr: '#c08f63', sarkik: 1, zemin: '#d3efe4' },
    kurt: { ad: 'Kurt köpeği', k: '#d99a55', a: '#4a4358', kulak: 'dik', kr: '#4a4358', burun: 1, zemin: '#ffe0c2' },
    sosis: { ad: 'Sosis köpek', k: '#a8653c', a: '#e2a873', kulak: 'sark', kr: '#7d4527', zemin: '#d9ecff' },
  };
  function pYuz(tur, h) {
    const t = KOPEK[tur];
    const kulak = { sark: (y) => `<path d="M${y * 30} -40Q${y * 62} -44 ${y * 66} -8Q${y * 68} 26 ${y * 50} 26Q${y * 36} 22 ${y * 42} -12Z" fill="${t.kr}" ${K}/>`, dik: (y) => `<path d="M${y * 46} -14L${y * 48} -66 ${y * 10} -40Z" fill="${t.kr}" ${K}/><path d="M${y * 41} -26L${y * 42} -52 ${y * 23} -38Z" fill="#ffb3bd"/>`, kucuk: (y) => `<path d="M${y * 22} -40Q${y * 34} -62 ${y * 56} -44Q${y * 58} -22 ${y * 44} -20Z" fill="${t.kr}" ${K}/>`, puf: (y) => `<path d="${tuy(22, 30, 9, .16)}" transform="translate(${y * 52} -2)" fill="${t.kr}" ${K}/>` }[t.kulak];
    const arkada = t.kulak === 'dik' || t.kulak === 'kucuk';
    let d = '';
    if (t.maske) d = '<path d="M0 -8Q-12 -34 -30 -26Q-46 -14 -42 14Q-30 42 0 44Q30 42 42 14Q46 -14 30 -26Q12 -34 0 -8Z" fill="#fff"/>';
    if (t.benek) d = `<g fill="#3a3f58"><circle cx="-8" cy="-32" r="6"/><circle cx="16" cy="-36" r="4"/><circle cx="-34" cy="14" r="5"/><circle cx="37" cy="8" r="4"/><path d="M34 -24A15 16 0 1 0 34 4A15 16 0 0 0 34 -24Z" opacity=".95"/></g>`;
    if (tur === 'buldog') d = '<path d="M-4 -44Q-14 -14 -16 2H16Q14 -14 4 -44Z" fill="#fff"/>';
    if (tur === 'sosis') d = '<circle cx="-19" cy="-24" r="5" fill="#e2a873"/><circle cx="19" cy="-24" r="5" fill="#e2a873"/>';
    const gz = h === 'uyku' ? `<path d="M-28 -8Q-19 2 -10 -8M10 -8Q19 2 28 -8" fill="none" stroke="${O}" stroke-width="4.5" stroke-linecap="round"/>` : h === 'mutlu' ? `<path d="M-28 -4Q-19 -15 -10 -4M10 -4Q19 -15 28 -4" fill="none" stroke="${tur === 'dalma' ? '#8a90b0' : O}" stroke-width="4.5" stroke-linecap="round"/>`
      : [-19, 19].map((x) => `<ellipse cx="${x}" cy="-8" rx="${h === 'saskin' ? 10 : 9}" ry="${h === 'saskin' ? 12 : 10}" fill="#fff" stroke="${O}" stroke-width="2.6"/><circle cx="${x * .96}" cy="-7" r="6.6" fill="${t.goz || '#5b3a26'}"/><circle cx="${x * .96}" cy="-7" r="4" fill="${O}"/><circle cx="${x * .96 + 2.5}" cy="-10" r="2.5" fill="#fff"/>`).join('');
    const bz = t.a === '#4a4358' ? '#fff' : O;
    const burunlu = t.sarkik ? `<path d="M0 6Q-34 2 -34 26Q-30 42 -10 36Q0 32 10 36Q30 42 34 26Q34 2 0 6Z" fill="${t.a}" stroke="${O}" stroke-width="3"/>` : `<ellipse cy="20" rx="26" ry="19" fill="${t.a}" stroke="${O}" stroke-width="3"/>`;
    const agiz = h === 'hav' ? `<path d="M-15 24Q0 20 15 24Q13 46 0 46Q-13 46 -15 24Z" fill="#b8405a" stroke="${O}" stroke-width="3"/><ellipse cy="39" rx="8" ry="5" fill="#ff9dae"/>`
      : h === 'dil' ? `<path d="M-11 27Q-12 58 0 59Q12 58 11 27Z" fill="#ff8a9a" stroke="${O}" stroke-width="3"/><path d="M0 32v14" stroke="#d95f78" stroke-width="3" stroke-linecap="round"/><path d="M-15 24Q-7 32 0 25Q7 32 15 24" fill="none" stroke="${bz}" stroke-width="3.4" stroke-linecap="round"/>`
      : h === 'uzgun' ? `<path d="M-10 34Q0 26 10 34" fill="none" stroke="${bz}" stroke-width="3.4" stroke-linecap="round"/>` : `<path d="M0 18V25M-13 24Q-7 33 0 25Q7 33 13 24" fill="none" stroke="${bz}" stroke-width="3.4" stroke-linecap="round"/>`;
    return `${arkada ? kulak(-1) + kulak(1) : ''}<ellipse rx="49" ry="47" fill="${t.k}" ${K}/>${d}<ellipse rx="49" ry="47" fill="none" ${K}/>${arkada ? '' : kulak(-1) + kulak(1)}${t.puf ? `<path d="${tuy(34, 22, 11, .16)}" transform="translate(0 -44)" fill="${t.kr}" ${K}/>` : ''}${gz}${burunlu}<ellipse cy="11" rx="10.500" ry="7.500" fill="${O}"${t.a === '#4a4358' ? ' stroke="#8d86a3" stroke-width="2"' : ''}/><ellipse cx="-3.500" cy="8.500" rx="3.500" ry="2" fill="#fff" opacity=".65"/>${agiz}`;
  }
  function pOtur(tur, { h, on = '', ust = '', kuyruk = 'M36 112Q78 112 88 78' } = {}) {
    const t = KOPEK[tur], bn = t.benek ? '<g fill="#3a3f58"><circle cx="-36" cy="84" r="6"/><circle cx="38" cy="92" r="6"/><circle cx="-30" cy="108" r="4"/><circle cx="33" cy="70" r="4"/></g>' : '';
    const gogus = t.a === '#4a4358' ? (tur === 'kurt' ? '#ecc08a' : '#f7e0b8') : t.a;
    return `${kuyruk ? `<g class="kuyruk">${cizgi(kuyruk, tur === 'kurt' ? t.kr : t.k, 15)}</g>` : ''}<path d="M0 24C36 24 52 74 52 106Q52 130 30 130H-30Q-52 130 -52 106C-52 74 -36 24 0 24Z" fill="${t.k}" ${K}/>${bn}<ellipse cy="76" rx="24" ry="29" fill="${gogus}"/>${cizgi('M-16 94V122M16 94V122', t.k, 17)}${on}${pYuz(tur, h)}${ust}`;
  }
  function pYan(tur, { h, boy = 74, kuyruk, on = '', bacak = 36 } = {}) {
    const t = KOPEK[tur], x = boy - 26, sut = 14 + bacak;
    return `<g class="kuyruk">${cizgi(kuyruk || `M${-boy + 6} -10Q${-boy - 26} -24 ${-boy - 20} -56`, tur === 'kurt' ? t.kr : t.k, 14)}</g>${cizgi(`M${-x} 12V${sut}M${-x + 21} 16V${sut}M${x - 21} 16V${sut}M${x} 12V${sut}`, t.k, 17)}<ellipse rx="${boy}" ry="35" fill="${t.k}" ${K}/>${t.maske ? `<path d="M${-boy + 14} 12Q0 26 ${boy - 14} 12Q${boy - 26} 32 0 33Q${-boy + 26} 32 ${-boy + 14} 12Z" fill="#fff"/>` : ''}${on}${g(pYuz(tur, h), boy, -32, .8)}`;
  }

  // ================================================================ insanlar ve eşyalar
  // Ayakta insan: baş merkezi (0,0), ayaklar y≈150
  function kisi({ sac = '#6b4027', ten = '#ffd3ae', ust = '#4fb0ff', alt = '#3a4262', uzun = 0, kol = 'M-24 46Q-46 66 -40 90M24 46Q46 66 40 90', yuz = 'gul', on = '', bas = '' } = {}) {
    return `${uzun ? `<path d="M-32 -8Q-40 40 -26 46H26Q40 40 32 -8Z" fill="${sac}" ${K}/>` : ''}${cizgi('M-12 104V144M12 104V144', alt, 17)}<path d="M-22 32H22Q30 34 32 52L36 112H-36L-32 52Q-30 34 -22 32Z" fill="${ust}" ${K}/>${on}${cizgi(kol, ust, 14)}<circle r="32" fill="${ten}" ${K}/><path d="M-32 -2Q-38 -38 0 -38Q38 -38 32 -2Q22 -8 16 -20Q-6 -8 -32 -2Z" fill="${sac}" ${K}/><circle cx="-11" cy="4" r="4" fill="${O}"/><circle cx="11" cy="4" r="4" fill="${O}"/><ellipse cx="-19" cy="13" rx="5" ry="3.400" fill="#ff9d94"/><ellipse cx="19" cy="13" rx="5" ry="3.400" fill="#ff9d94"/>${yuz === 'gul' ? `<path d="M-9 14Q0 24 9 14" fill="none" ${K} style="stroke-width:3.400"/>` : `<ellipse cy="17" rx="7" ry="6" fill="#b8405a" stroke="${O}" stroke-width="3"/>`}${bas}`;
  }
  const el = (d, r = '#ffd3ae', kol = '#ff8a5c') => cizgi(d, kol, 24) + '';
  const kase = (x, y, ic, r = '#f04d3e', s = 1) => g(`<ellipse cy="-14" rx="62" ry="17" fill="${ic}" ${K}/><path d="M-62 -14Q-60 32 -40 34H40Q60 32 62 -14Q40 4 0 4Q-40 4 -62 -14Z" fill="${r}" ${K}/>`, x, y, s);
  const mamaTepe = '<g fill="#a8653c" stroke="#16223f" stroke-width="3">' + [[-38, -20], [-20, -26], [0, -22], [20, -27], [38, -20], [-29, -36], [-8, -42], [12, -42], [30, -36], [2, -56]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="10"/>`).join('') + '</g>';
  const yumak = (r = '#ff6f91', s = 1, x = 0, y = 0) => g(`<path d="M24 26Q48 40 66 26T96 34" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M24 26Q48 40 66 26T96 34" fill="none" stroke="${r}" stroke-width="4" stroke-linecap="round"/><circle r="36" fill="${r}" ${K}/><path d="M-32 -12Q0 -34 30 -18M-35 4Q0 -20 35 -2M-31 18Q0 -4 33 12M-14 -32Q-30 0 -8 34M8 -34Q-10 0 14 32" fill="none" stroke="#fff" stroke-width="3.500" opacity=".6" stroke-linecap="round"/>`, x, y, s);
  const fare = `<path d="M34 12Q60 20 58 -4Q58 -16 70 -14" fill="none" ${K}/><path d="M-46 14Q-30 -24 6 -22Q40 -18 40 14Q0 24 -46 14Z" fill="#b9c0d6" ${K}/><circle cx="-10" cy="-20" r="12" fill="#ffb3bd" ${K}/><circle cx="-26" cy="0" r="4" fill="${O}"/><circle cx="-47" cy="13" r="5" fill="#ff7f93" ${K} style="stroke-width:3"/>`;
  const kemik = `<path d="M-30 -10H30A13 13 0 1 1 46 0A13 13 0 1 1 30 10H-30A13 13 0 1 1 -46 0A13 13 0 1 1 -30 -10Z" fill="#fff6e2" ${K}/>`;
  const topu = (r = '#f04d3e') => `<circle r="36" fill="${r}" ${K}/><path d="M-34 -10Q0 14 34 -10M-34 10Q0 34 32 16" fill="none" stroke="#fff" stroke-width="7"/><circle r="36" fill="none" ${K}/>`;
  const minder = (r = '#ff8fa8') => `<path d="M-104 0Q-108 -22 -84 -20H84Q108 -22 104 0Q112 26 84 24H-84Q-112 26 -104 0Z" fill="${r}" ${K}/>`;
  const kutu = `<path d="M-42 -14L42 -14 36 40H-36Z" fill="#d9a066" ${K}/><path d="M-42 -14L-60 -34 -14 -34 0 -14ZM42 -14L60 -34 14 -34 0 -14Z" fill="#eabf8a" ${K}/>`;
  const kelebek = `<path d="M0 0Q-30 -42 -42 -16Q-44 6 0 6ZM0 0Q30 -42 42 -16Q44 6 0 6ZM0 6Q-30 14 -24 32Q-8 38 0 10ZM0 6Q30 14 24 32Q8 38 0 10Z" fill="#b48cff" ${K}/><path d="M0 -8V24M-2 -10L-10 -26M2 -10L10 -26" ${K} style="stroke-width:5"/>`;
  const balon = (r = '#f04d3e') => `<path d="M0 34Q-8 54 4 74" fill="none" ${K}/><ellipse rx="28" ry="34" fill="${r}" ${K}/><path d="M-6 34H6L0 28Z" fill="${r}" ${K}/><path d="M-14 -10Q-12 -22 -4 -24" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>`;
  const tasmaBoyun = (r = '#f04d3e') => `<path d="M-37 34Q0 60 37 34L39 46Q0 74 -39 46Z" fill="${r}" ${K}/><circle cy="66" r="10" fill="#ffd23d" ${K}/>`;
  const kulube = `<path d="M-52 0V56H52V0" fill="#e07a4a" ${K}/><path d="M-66 6L0 -52 66 6Z" fill="#c23b3b" ${K}/><path d="M-22 56V26A22 22 0 0 1 22 26V56Z" fill="#4a2f2a" ${K}/>`;

  // ---------- zeminler ----------
  const oda = '<rect width="320" height="240" fill="#ffe6c9"/><path d="M40 0V176M100 0V176M160 0V176M220 0V176M280 0V176" stroke="#fbd6ae" stroke-width="12"/><rect y="176" width="320" height="64" fill="#d99a63"/><rect y="170" width="320" height="10" fill="#fff" stroke="#16223f" stroke-width="3"/><ellipse cx="160" cy="214" rx="126" ry="20" fill="#8fd0e8"/>';
  const park = `<rect width="320" height="240" fill="#bfe9ff"/>${bulut(64, 46, .9)}${bulut(262, 38, .7)}<path d="M0 154Q80 124 170 150T320 140V240H0Z" fill="#a6dd83"/><path d="M0 186Q100 166 190 184T320 178V240H0Z" fill="#85ca63"/>`;
  const gece = `<rect width="320" height="240" fill="#263262"/><circle cx="262" cy="48" r="24" fill="#ffe99a"/><circle cx="252" cy="42" r="20" fill="#263262"/><g fill="#fff"><circle cx="40" cy="40" r="3"/><circle cx="92" cy="24" r="2.500"/><circle cx="196" cy="34" r="3"/><circle cx="294" cy="102" r="2.500"/><circle cx="24" cy="98" r="2.500"/></g><path d="M0 190Q160 172 320 190V240H0Z" fill="#3b4a86"/>`;
  const karli = '<rect width="320" height="240" fill="#a5dbfb"/><path d="M0 140L60 70 120 134 190 56 260 134 320 96V240H0Z" fill="#cfeaff"/><path d="M0 168Q90 150 170 166T320 160V240H0Z" fill="#fff"/>';
  const hizC = (l) => `<path d="${l.map(([x, y, w]) => `M${x} ${y}h${w}`).join('')}" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`;

  // ================================================================ kedi kartları
  const havKart = () => `${park}${g(pOtur('golden', { h: 'hav' }), 104, 92, 1)}${kabar(236, 66, 136, 'Hav hav!')}`;
  const KEDI_KART = {
    miyav: () => `${oda}${g(kOtur('sarman', { h: 'miyav' }), 98, 96, .98)}${kabar(238, 62, 128, 'Miyav!')}`,
    hav: havKart,
    gorur: () => `${gece}${g(kOtur('siyah', { h: 'saskin' }), 118, 98, .96)}${g(fare, 252, 204, .72)}<path d="M150 88L222 184 282 176 172 78Z" fill="#fff3a8" opacity=".3"/>`,
    goremez: () => `${gece}${g(kOtur('siyah', { h: 'uyku', ust: `<path d="M-55 -17Q0 -28 55 -17V8Q0 -3 -55 8Z" fill="#f04d3e" ${K}/>` }), 150, 98, .96)}${yazi(252, 118, '?', 56, '#ffd23d')}${yazi(48, 96, '?', 40, '#ffd23d')}`,
    yalar: () => `${oda}${g(kOtur('tekir', { h: 'mutlu', pati: 'yala' }), 154, 92, 1.05)}<g fill="#fff" stroke="#16223f" stroke-width="2.500"><path d="M66 60l5 11 11 5-11 5-5 11-5-11-11-5 11-5ZM256 40l5 11 11 5-11 5-5 11-5-11-11-5 11-5Z"/></g>`,
    fircalar: () => `${oda}${g(kOtur('tekir', { h: 'saskin' }), 140, 92, 1.05)}<path d="M156 118L276 70" stroke="${O}" stroke-width="18" stroke-linecap="round"/><path d="M156 118L276 70" stroke="#4fb0ff" stroke-width="10" stroke-linecap="round"/><path d="M146 108L176 96 182 112 152 124Z" fill="#fff" ${K}/><g fill="#fff" stroke="#8fd3ff" stroke-width="3"><circle cx="124" cy="136" r="12"/><circle cx="142" cy="144" r="10"/><circle cx="160" cy="138" r="13"/><circle cx="102" cy="58" r="8"/><circle cx="212" cy="52" r="10"/><circle cx="238" cy="130" r="8"/></g>`,
    hisseder: () => `<rect width="320" height="240" fill="#ffe6c9"/><rect y="196" width="320" height="44" fill="#d99a63"/><rect x="-10" y="40" width="82" height="170" fill="#d9a066" ${K}/><rect x="248" y="40" width="82" height="170" fill="#d9a066" ${K}/><path d="M31 40v40M289 40v40" stroke="#eabf8a" stroke-width="18"/>${g(kOtur('tekir', { kuyruk: 0 }), 160, 92, 1)}<path d="M132 108L82 98M132 114L82 118M188 108L238 98M188 114L238 118" stroke="#f04d3e" stroke-width="6" stroke-linecap="round"/>`,
    yazar: () => `${oda}${g(kOtur('tekir', { h: 'mutlu' }), 112, 90, 1)}<rect x="178" y="126" width="116" height="84" rx="6" fill="#fff" ${K} transform="rotate(6 236 168)"/><path d="M196 150q12 -10 24 0t24 0 24 2M194 174q12 -10 24 0t24 0" fill="none" stroke="#2f8cff" stroke-width="5" stroke-linecap="round"/><path d="M176 118L238 178" stroke="${O}" stroke-width="18"/><path d="M176 118L230 170" stroke="#ffd23d" stroke-width="10"/>`,
    mirlar: () => `${oda}${g(kOtur('sarman', { h: 'mutlu' }), 152, 94, 1.05)}${kalp(58, 62, 1.200)}${kalp(262, 52, 1.400)}${kalp(276, 118, .8)}${kalp(40, 122, .8)}`,
    tislar: () => `${oda}${g(kYan('sarman', { h: 'kizgin', kuyruk: 'M-58 -10Q-86 -50 -64 -96' }), 148, 144, 1.050)}${yazi(262, 60, 'Tısss!', 32, '#ffd23d')}`,
    uyur: () => `${oda}${g(minder('#8f9bff'), 160, 186, 1.150)}${g(kUyu('sarman'), 160, 142, 1.150)}${zzz(196, 80)}`,
    yuzer: () => `<rect width="320" height="240" fill="#bfe9ff"/>${gunes(272, 44, 19)}<path d="M0 118Q20 106 40 118T80 118T120 118T160 118T200 118T240 118T280 118T320 118V240H0Z" fill="#3fa4ea" stroke="${O}" stroke-width="4"/>${g(kYuz('sarman', 'saskin'), 156, 96, 1.050)}<ellipse cx="156" cy="156" rx="90" ry="28" fill="#fff" ${K}/><path d="M84 142L92 172M228 142L220 172M136 183V154M176 183V154" stroke="#f04d3e" stroke-width="16"/><ellipse cx="156" cy="156" rx="90" ry="28" fill="none" ${K}/><path d="M0 176Q20 164 40 176T80 176T120 176T160 176T200 176T240 176T280 176T320 176V240H0Z" fill="#2c86d3"/>`,
    su: () => `${oda}${kase(160, 166, '#5cc4ff', '#2f8cff', 1.450)}<path d="M122 144q10 -7 20 0t20 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${g('<path d="M0 -30Q24 4 20 18A20 20 0 0 1 -20 18Q-24 4 0 -30Z" fill="#4fb6ff" stroke="#16223f" stroke-width="4"/><path d="M-9 16a9 9 0 0 0 9 9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>', 160, 70, 1.300)}`,
    sut: () => `${oda}${kase(116, 176, '#fff', '#ff8fa8', 1.150)}<path d="M206 96L228 58H276L298 96V206H206Z" fill="#fff" ${K}/><path d="M206 96H298M228 58V40H276V58" fill="#fff" ${K}/><path d="M208 132Q230 116 252 132T296 132V176Q274 188 252 176T208 176Z" fill="#4fb0ff"/><text x="252" y="164" text-anchor="middle" font-family="'Baloo 2',Arial" font-weight="800" font-size="30" fill="#fff">SÜT</text>`,
    yastik: () => `${portreZemin('#ffd9e6')}<path d="M92 236V150Q84 74 160 70Q236 74 228 150V236Z" fill="#ffa94a" ${K}/><path d="M160 122Q202 124 200 164Q196 190 160 178Q124 190 120 164Q118 124 160 122Z" fill="#ff8fa8" ${K}/><ellipse cx="110" cy="116" rx="17" ry="22" fill="#ff8fa8" ${K} transform="rotate(-24 110 116)"/><ellipse cx="143" cy="94" rx="16" ry="21" fill="#ff8fa8" ${K}/><ellipse cx="178" cy="94" rx="16" ry="21" fill="#ff8fa8" ${K}/><ellipse cx="211" cy="116" rx="17" ry="22" fill="#ff8fa8" ${K} transform="rotate(24 211 116)"/>`,
    tekerlek: () => `${park}${g(kYan('sarman', { h: 'saskin' }), 146, 118, 1.050)}${[98, 119, 175, 196].map((x) => `<circle cx="${x}" cy="184" r="15" fill="#3a4262" ${K}/><circle cx="${x}" cy="184" r="6" fill="#dfe6f5"/>`).join('')}${hizC([[8, 96, 26], [4, 122, 20], [10, 150, 24]])}`,
    veteriner: () => `<rect width="320" height="240" fill="#d3efe4"/><rect x="22" y="22" width="62" height="62" rx="12" fill="#fff" ${K}/><path d="M53 34v38M34 53h38" stroke="#38c463" stroke-width="14" stroke-linecap="round"/>${g(kisi({ ust: '#fff', alt: '#38a86a', sac: '#5a3825', uzun: 1, kol: 'M-24 46Q-56 60 -74 76M24 46Q42 66 38 88', on: '<path d="M-14 34Q-14 66 4 68M14 34Q14 60 4 68V80" fill="none" stroke="#3a4262" stroke-width="5"/><circle cx="4" cy="84" r="8" fill="#b9c0d6" stroke="#16223f" stroke-width="3"/>' }), 232, 74, 1.050)}<rect x="10" y="180" width="190" height="70" rx="8" fill="#fff" ${K}/>${g(kOtur('tekir', { h: 'mutlu' }), 96, 112, .54)}`,
    berber: () => `<rect width="320" height="240" fill="#ffe0c2"/><rect x="24" y="20" width="26" height="92" rx="12" fill="#fff" ${K}/><path d="M26 44L48 30M26 66L48 52M26 88L48 74M28 106L48 94" stroke="#f04d3e" stroke-width="8"/>${g(kisi({ ust: '#a06be8', sac: '#3a3f58', kol: 'M-24 46Q-58 48 -74 30M24 46Q42 66 38 88', bas: `<path d="M-14 11Q-6 5 0 10Q6 5 14 11Q6 17 0 12Q-6 17 -14 11Z" fill="#3a3f58"/>` }), 232, 74, 1.050)}<path d="M126 74L166 108M130 110L160 76" stroke="${O}" stroke-width="7" stroke-linecap="round"/><circle cx="170" cy="112" r="8" fill="none" ${K}/><circle cx="164" cy="70" r="8" fill="none" ${K}/><rect x="10" y="190" width="170" height="60" rx="14" fill="#f04d3e" ${K}/>${g(kOtur('tekir', { h: 'saskin' }), 88, 118, .58)}`,
    oksar: () => `${oda}${g(kOtur('uc', { h: 'mutlu' }), 132, 106, .98)}${cizgi('M330 22Q230 22 168 56', '#4fb0ff', 26)}${cizgi('M196 42L156 60', '#ffd3ae', 20)}${kalp(48, 62, 1.200)}${kalp(262, 108, 1)}`,
    ceker: () => `${oda}${g(kYan('uc', { h: 'uzgun', kuyruk: 'M-60 -4Q-100 -12 -128 -14' }), 196, 150, 1)}${cizgi('M-10 88Q26 100 48 124', '#4fb0ff', 26)}${cizgi('M36 116L64 138', '#ffd3ae', 20)}${yazi(238, 60, 'Ah!', 36, '#ff8a5c')}`,
    ziplar: () => `${oda}<rect x="196" y="98" width="130" height="16" rx="6" fill="#a8653c" ${K}/><path d="M236 98L230 66H270L264 98Z" fill="#e07a4a" ${K}/><path d="M250 66Q232 40 236 24Q252 36 250 66ZM250 66Q268 40 276 34Q276 56 250 66Z" fill="#5fb84d" ${K}/>${g(kYan('tekir', { h: '', bacak: 'zipla', kuyruk: 'M-60 6Q-100 26 -112 0' }), 122, 128, .92, -28)}<path d="M36 212Q40 176 62 160" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 14"/>`,
    ucar: () => `<rect width="320" height="240" fill="#9fdcff"/>${bulut(58, 56, 1.100)}${bulut(262, 190, 1.200)}${bulut(60, 206)}${gunes(276, 44, 18)}<path d="M150 118Q110 40 74 52Q84 76 72 84Q88 100 80 112Q112 130 150 130Z" fill="#fff" ${K}/><path d="M160 118Q190 36 228 44Q220 70 232 78Q218 94 226 106Q196 128 160 130Z" fill="#fff" ${K}/>${g(kYan('tekir', { h: 'saskin', bacak: 'zipla' }), 146, 138, .92)}`,
  };

  // ================================================================ köpek kartları
  const inek = `<path d="M-46 -30Q-88 -46 -92 -18Q-78 0 -46 -8ZM46 -30Q88 -46 92 -18Q78 0 46 -8Z" fill="#fff" ${K}/><path d="M-34 -48Q-48 -76 -28 -84Q-26 -62 -16 -54ZM34 -48Q48 -76 28 -84Q26 -62 16 -54Z" fill="#f3dfb6" ${K}/><path d="M0 -58Q54 -56 50 -4Q50 58 0 60Q-50 58 -50 -4Q-54 -56 0 -58Z" fill="#fff" ${K}/><path d="M-48 -28Q-34 -56 -6 -57Q-2 -20 -24 -4Q-42 0 -49 -8Z" fill="#40435c"/><path d="M0 14Q50 12 48 42Q40 66 0 66Q-40 66 -48 42Q-50 12 0 14Z" fill="#ffb9c4" ${K}/><ellipse cx="-17" cy="32" rx="6" ry="7" fill="${O}"/><ellipse cx="17" cy="32" rx="6" ry="7" fill="${O}"/><ellipse cy="52" rx="13" ry="7" fill="#b8405a" stroke="${O}" stroke-width="3"/>${[-21, 21].map((x) => `<circle cx="${x}" cy="-12" r="9" fill="#fff" stroke="${O}" stroke-width="2.600"/><circle cx="${x}" cy="-11" r="5.500" fill="${O}"/><circle cx="${x + 2}" cy="-13" r="2" fill="#fff"/>`).join('')}`;
  const KOPEK_KART = {
    hav: havKart,
    moo: () => `${cayir}${g(inek, 112, 126, 1.100)}${kabar(246, 58, 118, 'Möö!')}`,
    sallar: () => `${park}${g(pOtur('golden', { h: 'dil', kuyruk: 'M36 112Q84 104 104 66' }), 136, 92, 1.050)}<path d="M220 188Q258 172 264 130M204 128Q222 106 246 112" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>${kalp(52, 64, 1.200)}`,
    saklanir: () => `${oda}<path d="M56 206Q50 120 160 112Q270 120 264 206Z" fill="#a06be8" ${K}/><g fill="#ffd23d"><circle cx="100" cy="172" r="7"/><circle cx="214" cy="150" r="7"/><circle cx="232" cy="188" r="7"/></g>${g(pYuz('golden', 'uzgun'), 160, 142, .92)}<path d="M92 152Q160 186 228 152L236 206H84Z" fill="#a06be8" ${K}/><circle cx="130" cy="190" r="7" fill="#ffd23d"/><circle cx="186" cy="188" r="7" fill="#ffd23d"/>`,
    koklar: () => `${park}${g(pYan('kangal', { kuyruk: 'M-66 -10Q-98 -24 -94 -60Q-92 -78 -72 -74' }), 108, 136, .98)}${g(kemik, 268, 206, .8, -14)}<path d="M206 146q14 8 6 20t10 18M228 140q14 8 6 20t10 18" fill="none" stroke="#ff8a3c" stroke-width="6" stroke-linecap="round"/>`,
    gozluklu: () => `${park}${g(pOtur('kangal', { ust: `<circle cx="-20" cy="-7" r="19" fill="#cfefff" fill-opacity=".55" stroke="#f04d3e" stroke-width="7"/><circle cx="20" cy="-7" r="19" fill="#cfefff" fill-opacity=".55" stroke="#f04d3e" stroke-width="7"/><path d="M-39 -10L-50 -16M39 -10L50 -16" stroke="#f04d3e" stroke-width="6" stroke-linecap="round"/>` }), 158, 90, 1.050)}`,
    solur: () => `<rect width="320" height="240" fill="#ffe9a8"/>${gunes(266, 54, 28)}<path d="M0 180Q160 160 320 180V240H0Z" fill="#a6dd83"/>${g(pOtur('dalma', { h: 'dil' }), 136, 88, 1.080)}<path d="M206 118q10 8 0 18M222 110q16 16 0 34" fill="none" stroke="#4fb6ff" stroke-width="6" stroke-linecap="round"/>`,
    yelpaze: () => `<rect width="320" height="240" fill="#ffe9a8"/>${gunes(52, 50, 22)}<path d="M0 180Q160 160 320 180V240H0Z" fill="#a6dd83"/>${g(pOtur('dalma', { h: 'mutlu' }), 126, 92, 1.030)}${cizgi('M160 180Q196 176 214 156', '#fff', 17)}<path d="M216 160L176 84Q222 44 276 66Q296 82 292 116Z" fill="#ff6f91" ${K}/><path d="M216 160L200 70M216 160L238 58M216 160L276 78" stroke="#fff" stroke-width="5"/>`,
    mama: () => `${oda}${g(mamaTepe, 160, 172, 1.450)}${kase(160, 172, 'none', '#2f8cff', 1.450)}${g(kemik, 160, 196, .74)}`,
    cikolata: () => `${portreZemin('#ffe0c2')}<g transform="rotate(-10 160 120)"><rect x="82" y="34" width="156" height="176" rx="12" fill="#7a4630" ${K}/>${[0, 1, 2].map((x) => [0, 1].map((y) => `<rect x="${94 + x * 46}" y="${46 + y * 46}" width="40" height="38" rx="6" fill="#95593d" stroke="#5f3322" stroke-width="4"/>`).join('')).join('')}<path d="M76 134L102 124 126 138 154 124 182 138 210 124 244 136V216H76Z" fill="#f04d3e" ${K}/><path d="M76 170H244" stroke="#ffd23d" stroke-width="14"/></g>`,
    tasma: () => `${park}${cizgi('M170 148Q240 150 330 40', '#f04d3e', 9)}${g(pOtur('sosis', { h: 'dil', ust: tasmaBoyun() }), 138, 90, 1.050)}`,
    tac: () => `${portreZemin('#e9dcff')}${g(pOtur('sosis', { h: 'mutlu', ust: `<path d="M-34 -36L-42 -78 -18 -58 0 -86 18 -58 42 -78 34 -36Q0 -46 -34 -36Z" fill="#ffd23d" ${K}/><circle cy="-54" r="6" fill="#f04d3e"/><circle cx="-22" cy="-50" r="4.500" fill="#2f8cff"/><circle cx="22" cy="-50" r="4.500" fill="#2f8cff"/>` }), 160, 104, .98)}`,
    rehber: () => `${park}<path d="M0 196H320V240H0Z" fill="#c9cfdd"/><path d="M20 220h40M100 220h40M180 220h40M260 220h40" stroke="#fff" stroke-width="7"/>${g(kisi({ ust: '#38a86a', sac: '#3a3f58', kol: 'M-24 46Q-46 66 -56 84M24 46Q46 66 56 84', bas: `<path d="M-25 -4H-4V8Q-14 16 -25 8ZM25 -4H4V8Q14 16 25 8ZM-6 0H6" fill="${O}" stroke="${O}" stroke-width="3"/>` }), 92, 66, .96)}<path d="M38 146L14 214" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M38 146L14 214" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${g(pYan('golden', { on: `<path d="M8 -36L22 32M36 -30L46 22" stroke="#ff8a1f" stroke-width="11"/>` }), 214, 156, .82)}<path d="M146 146L226 122" stroke="${O}" stroke-width="8" stroke-linecap="round"/>`,
    oyuncak: () => `${oda}${g(pOtur('kanis', { kuyruk: '', ust: `<circle cx="19" cy="-8" r="13" fill="#f0c9b8"/><circle cx="19" cy="-8" r="11" fill="#2f8cff" ${K}/><path d="M15 -12l8 8M23 -12l-8 8" stroke="#fff" stroke-width="3"/><path d="M-20 84h40M-12 78v12M0 78v12M12 78v12" stroke="#a8653c" stroke-width="4" stroke-linecap="round"/>` }), 150, 100, .94)}<path d="M206 176h74M280 176a14 14 0 1 1 0 .1M218 176a0 0 0 0 0 0 0" fill="none" stroke="#ffb020" stroke-width="8" stroke-linecap="round"/>`,
    kizak: () => `${karli}<path d="M8 186H92Q106 186 102 170M20 186V160M76 186V160M10 160H92" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 186H92Q106 186 102 170M20 186V160M76 186V160M10 160H92" fill="none" stroke="#e07a4a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><rect x="22" y="122" width="54" height="36" rx="8" fill="#4fb0ff" ${K}/><path d="M92 160L158 142" stroke="${O}" stroke-width="5"/>${g(pYan('husky', { h: 'dil', on: `<path d="M22 -34L28 32M-20 -34Q0 -20 26 -8" fill="none" stroke="#f04d3e" stroke-width="10"/>`, kuyruk: 'M-66 -10Q-92 -30 -76 -58Q-62 -66 -54 -50' }), 214, 140, .92)}`,
    kisaBacak: () => `${karli}${g(pYan('sosis', { h: 'saskin', boy: 104, bacak: 16, kuyruk: 'M-98 -8Q-122 -14 -126 -38' }), 146, 164, .92)}`,
    kapali: () => `${oda}${g(pYuz('golden', 'uyku'), 96, 134, .78, -6)}${g(pYuz('kangal', 'uyku'), 224, 134, .78, 6)}${g(pYuz('sosis', 'uyku'), 160, 122, .84)}<path d="M36 158Q160 186 284 158L268 214Q160 232 52 214Z" fill="#d9a066" ${K}/><path d="M50 184Q160 208 270 184M84 170L90 220M130 176L132 224M190 176L188 224M236 170L230 220" fill="none" stroke="#b07a45" stroke-width="5"/>`,
    acik: () => `${oda}${g(pYuz('golden', 'saskin'), 96, 134, .78, -6)}${g(pYuz('kangal', 'saskin'), 224, 134, .78, 6)}${g(pYuz('sosis', 'saskin'), 160, 122, .84)}<path d="M36 158Q160 186 284 158L268 214Q160 232 52 214Z" fill="#d9a066" ${K}/><path d="M50 184Q160 208 270 184M84 170L90 220M130 176L132 224M190 176L188 224M236 170L230 220" fill="none" stroke="#b07a45" stroke-width="5"/>`,
    sorar: () => `${park}${g(kisi({ ust: '#ff8a5c', sac: '#5a3825', uzun: 1, kol: 'M-24 46Q-46 66 -40 90M24 46Q44 58 52 44' }), 62, 112, .68)}${g(kisi({ ust: '#2f8cff', sac: '#3a3f58' }), 170, 74, .92)}${cizgi('M206 158Q226 172 240 166', '#f04d3e', 6)}${g(pOtur('husky', { ust: tasmaBoyun() }), 262, 144, .6)}${kabar(74, 40, 100, 'Olur mu?', 1).replace('font-size="28"', 'font-size="21"')}`,
    kosar: () => `${park}${g(kisi({ ust: '#ff8a5c', sac: '#5a3825', uzun: 1, yuz: 'acik', kol: 'M-24 46Q-46 34 -56 16M24 46Q56 40 78 28' }), 104, 90, .86, 12)}${hizC([[8, 96, 28], [4, 128, 24], [12, 160, 26]])}${g(pOtur('husky', { h: 'uzgun' }), 252, 122, .76)}${yazi(252, 58, '!', 48, '#ffd23d')}`,
    yuruyus: () => `${park}${agac(284, 180, .9)}${g(kisi({ ust: '#a06be8', sac: '#6b4027', kol: 'M-24 46Q-46 66 -40 90M24 46Q44 62 54 74' }), 66, 82, .86)}${cizgi('M112 146Q150 152 196 142', '#f04d3e', 6)}${g(pYan('kurt', { h: 'dil', on: '<path d="M44 -28L52 22" stroke="#f04d3e" stroke-width="10"/>' }), 186, 158, .8)}`,
    tv: () => `${oda}<rect x="16" y="66" width="122" height="86" rx="10" fill="#3a4262" ${K}/><rect x="26" y="76" width="102" height="66" rx="4" fill="#9fdcff"/>${g(kemik, 77, 109, .74, -16)}<path d="M50 152L40 178M104 152L114 178M62 46L77 66 98 42" fill="none" ${K}/><path d="M170 128Q172 98 198 100H300Q318 104 312 130L320 206H164Z" fill="#ff8fa8" ${K}/>${g(pOtur('kurt', { kuyruk: '' }), 240, 100, .74)}<path d="M160 176H330V214H160Z" fill="#ffa9bc" ${K}/>`,
  };

  // ---------- çark simgeleri ----------
  const kulakS = `<path d="M30 74Q10 50 28 24Q50 4 72 24Q86 44 66 58Q58 64 60 76Q56 94 40 90Q30 86 30 74Z" fill="#ffd3ae" ${K}/><path d="M40 56Q32 38 48 30Q64 30 62 44Q50 44 50 56" fill="none" ${K}/>`;
  const S = {
    ses: () => `<path d="M12 38V62H30L54 82V18L30 38Z" fill="#4fb0ff" ${K}/><path d="M66 36Q76 50 66 64M78 24Q96 50 78 76" fill="none" ${K} style="stroke-width:7"/>`,
    gece: () => AYI.ay(), dunya: () => AYI.dunya(), hayal: () => AYI.hayal(), tabak: () => AYI.tabak(),
    kabarcik: () => `<circle cx="38" cy="60" r="28" fill="#bfe9ff" ${K}/><circle cx="72" cy="34" r="19" fill="#dff4ff" ${K}/><circle cx="76" cy="76" r="12" fill="#bfe9ff" ${K}/><path d="M24 52Q28 42 38 40M62 30Q66 24 72 23" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
    biyik: () => `<path d="M32 42H68L50 62Z" fill="#ff7f93" ${K}/><path d="M50 62V72M50 72Q40 84 30 74M50 72Q60 84 70 74M26 52L4 44M26 60L2 62M26 68L6 80M74 52L96 44M74 60L98 62M74 68L94 80" fill="none" ${K} style="stroke-width:5"/>`,
    kalp: () => kalp(50, 54, 1.900),
    saat: () => `<circle cx="50" cy="52" r="38" fill="#fff" ${K}/><path d="M50 52V28M50 52L68 62" ${K} style="stroke-width:7"/><path d="M50 18v4M84 52h-4M50 86v-4M16 52h4" ${K}/>`,
    bardak: () => `<path d="M22 14H78L70 88H30Z" fill="#fff" ${K}/><path d="M26 42H74L69 84H31Z" fill="#8fe0c8"/><path d="M22 14H78L70 88H30Z" fill="none" ${K}/><path d="M56 34L72 2" stroke="#f04d3e" stroke-width="8" stroke-linecap="round"/>`,
    pati: () => AYI.pati(),
    canta: () => `<path d="M34 30V18H66V30" fill="none" ${K} style="stroke-width:7"/><rect x="10" y="30" width="80" height="54" rx="12" fill="#f04d3e" ${K}/><path d="M50 42v30M35 57h30" stroke="#fff" stroke-width="11" stroke-linecap="round"/>`,
    el: () => `<path d="M30 92Q12 70 10 52Q12 42 22 48L30 58V22Q32 12 40 20V46V12Q44 4 50 12V46V16Q56 8 62 16V50V28Q68 20 74 28V62Q72 84 60 92Z" fill="#ffd3ae" ${K}/>`,
    raf: () => `<path d="M8 84H40V60H66V36H94" fill="none" stroke="${O}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 84H40V60H66V36H94" fill="none" stroke="#e07a4a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 60V24M22 20L10 36M22 20L34 36" fill="none" ${K} style="stroke-width:7"/>`,
    gulen: () => `<circle cx="50" cy="50" r="40" fill="#ffd23d" ${K}/><circle cx="36" cy="42" r="5.500" fill="${O}"/><circle cx="64" cy="42" r="5.500" fill="${O}"/><path d="M30 58Q50 82 70 58" fill="none" ${K} style="stroke-width:6"/>`,
    burun: () => `<path d="M50 24Q88 22 84 48Q74 70 50 72Q26 70 16 48Q12 22 50 24Z" fill="#3a3f58" ${K}/><ellipse cx="34" cy="50" rx="8" ry="6" fill="${O}"/><ellipse cx="66" cy="50" rx="8" ry="6" fill="${O}"/><path d="M34 34Q42 29 52 31" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M50 72V88" ${K} style="stroke-width:6"/>`,
    gunes: () => gunes(50, 50, 22),
    kapi: () => `<rect x="22" y="8" width="56" height="84" rx="6" fill="#c98148" ${K}/><rect x="32" y="18" width="36" height="26" rx="4" fill="#a8653c"/><rect x="32" y="54" width="36" height="28" rx="4" fill="#a8653c"/><circle cx="67" cy="50" r="5" fill="#ffd23d" ${K} style="stroke-width:3"/>`,
    baston: () => `<circle cx="28" cy="46" r="19" fill="#3a3f58" ${K}/><circle cx="72" cy="46" r="19" fill="#3a3f58" ${K}/><path d="M44 42Q50 36 56 42M10 42L2 34M90 42L98 34" fill="none" ${K} style="stroke-width:6"/><path d="M18 40Q22 34 30 34M62 40Q66 34 74 34" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    kizak: () => `<circle cx="50" cy="50" r="40" fill="#2f8cff" ${K}/>${[0, 60, 120].map((a) => `<path d="M22 50H78M31 41l9 9-9 9M69 41l-9 9 9 9" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${a} 50 50)"/>`).join('')}`,
    goz: () => `<path d="M4 50Q50 4 96 50Q50 96 4 50Z" fill="#fff" ${K}/><circle cx="50" cy="50" r="20" fill="#7a4e30" ${K}/><circle cx="50" cy="50" r="9" fill="${O}"/><circle cx="57" cy="43" r="5" fill="#fff"/>`,
    soru: () => `<path d="M10 16H90V68H54L34 88V68H10Z" fill="#fff" ${K}/><text x="50" y="58" text-anchor="middle" font-family="'Baloo 2',Arial" font-weight="800" font-size="46" fill="#f04d3e">?</text>`,
    takvim: () => `<rect x="10" y="18" width="80" height="72" rx="10" fill="#fff" ${K}/><path d="M10 40H90V28Q90 18 80 18H20Q10 18 10 28Z" fill="#f04d3e" ${K}/><path d="M30 8V26M70 8V26" ${K} style="stroke-width:7"/><path d="M32 64l12 12 24 -24" fill="none" stroke="#38c463" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`,
  };

  // ---------- çıkartmalar ----------
  const orta = (ic, s = 1) => g(ic, 50, 50, s);
  const KEDI_CIK = {
    yumak: ['Yumak', () => g(yumak(), 38, 46, .86)], balik: ['Balık', () => g(balik(), 44, 50, .74)], fare: ['Oyuncak fare', () => g(fare, 46, 54, .82)], kutu: ['Kutu', () => orta(kutu, .84)],
    top: ['Top', () => orta(topu(), 1.050)], minder: ['Minder', () => `<path d="M10 50Q4 32 22 32Q50 38 78 32Q96 32 90 50Q96 74 78 74Q50 68 22 74Q4 74 10 50Z" fill="#8f9bff" ${K}/><circle cx="50" cy="53" r="5" fill="#fff" stroke="${O}" stroke-width="3"/>`], kelebek: ['Kelebek', () => orta(kelebek, 1.050)], kus: ['Kuş', () => g(kus, 46, 56, .6)],
    sarman: ['Sarman', () => g(kYuz('sarman'), 50, 58, .78)], siyah: ['Kara kedi', () => g(kYuz('siyah'), 50, 58, .78)], kopek: ['Köpek', () => g(pYuz('golden'), 50, 52, .78)], kalp: ['Kalp', () => kalp(50, 54, 1.800)],
  };
  const KOPEK_CIK = {
    top: ['Top', () => orta(topu('#38c463'), 1.050)], kemik: ['Kemik', () => orta(kemik, .82)], frizbi: ['Frizbi', () => `<ellipse cx="50" cy="52" rx="44" ry="20" fill="#ff8a1f" ${K}/><ellipse cx="50" cy="48" rx="27" ry="10" fill="#ffd23d" ${K}/>`], kulube: ['Kulübe', () => orta(kulube, .74)],
    agac: ['Ağaç', () => agac(50, 94, .76)], gunes: ['Güneş', () => gunes(50, 50, 22)], havuz: ['Havuz', () => Kodro.AyiResim.cikartma('havuz').replace(/<\/?svg[^>]*>/g, '')], dondurma: ['Dondurma', () => Kodro.AyiResim.cikartma('dondurma').replace(/<\/?svg[^>]*>/g, '')],
    dalma: ['Dalmaçyalı', () => g(pYuz('dalma'), 50, 52, .76)], husky: ['Haski', () => g(pYuz('husky'), 50, 58, .76)], kedi: ['Kedi', () => g(kYuz('sarman'), 50, 58, .78)], balon: ['Balon', () => g(balon(), 48, 36, .92)],
  };

  // ---------- tam ekran sahneler ----------
  const cerceve = (x, y, w, h, ic) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#fff" stroke="${O}" stroke-width="6"/><rect x="${x + 13}" y="${y + 13}" width="${w - 26}" height="${h - 26}" fill="#cfe9ff"/>${ic}`;
  const evSahne = () => `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><rect width="1600" height="900" fill="#ffd9ad"/><path d="${Array.from({ length: 17 }, (_, i) => `M${i * 100} 0V700`).join('')}" stroke="#fbcb95" stroke-width="26"/>
    <rect y="672" width="1600" height="228" fill="#c98a55"/><path d="M0 742H1600M0 822H1600M240 690V742M620 742V822M1010 690V742M1380 742V822M160 822V900M820 822V900" stroke="#b07444" stroke-width="5"/><rect y="654" width="1600" height="26" fill="#fff" stroke="${O}" stroke-width="4"/>
    <rect x="150" y="150" width="330" height="330" rx="16" fill="#fff" stroke="${O}" stroke-width="7"/><svg x="170" y="170" width="290" height="290" viewBox="0 0 290 290"><rect width="290" height="290" fill="#8fd6ff"/>${gunes(224, 66, 28)}<g class="bulut b1">${bulut(80, 90, 1.200)}</g><path d="M0 220Q80 180 160 214T290 200V290H0Z" fill="#8fd26f"/>${agac(70, 262, 1.100)}</svg><path d="M315 170V460M170 315H460" stroke="#fff" stroke-width="16"/><path d="M120 128Q160 300 104 500H64V128ZM510 128Q470 300 526 500H566V128Z" fill="#ff8a7a" stroke="${O}" stroke-width="6"/><path d="M50 126H580" stroke="${O}" stroke-width="18" stroke-linecap="round"/><path d="M50 126H580" stroke="#a8653c" stroke-width="9" stroke-linecap="round"/>
    ${cerceve(1040, 130, 150, 150, g(kYuz('siyah'), 1115, 212, .8))}${cerceve(1230, 170, 120, 120, g(balik(), 1286, 230, .68))}
    <path d="M1040 520Q1040 430 1130 436H1450Q1540 430 1540 520V760H1040Z" fill="#6fa8e8" stroke="${O}" stroke-width="7"/><rect x="1080" y="590" width="420" height="110" rx="24" fill="#8fc0f5" stroke="${O}" stroke-width="7"/><path d="M1290 594V698" stroke="${O}" stroke-width="6"/><rect x="1000" y="556" width="92" height="206" rx="34" fill="#5b94d6" stroke="${O}" stroke-width="7"/><rect x="1490" y="556" width="92" height="206" rx="34" fill="#5b94d6" stroke="${O}" stroke-width="7"/><path d="M1060 762v32M1520 762v32" stroke="${O}" stroke-width="16"/>
    ${g(kUyu('sarman'), 1330, 556, 1.050)}
    <path d="M620 300V760" stroke="${O}" stroke-width="46"/><path d="M620 300V760" stroke="#e8c48f" stroke-width="34"/><path d="${Array.from({ length: 11 }, (_, i) => `M604 ${344 + i * 38}h32`).join('')}" stroke="#c99a5c" stroke-width="6"/><rect x="530" y="288" width="180" height="34" rx="16" fill="#ff8fa8" stroke="${O}" stroke-width="6"/><rect x="520" y="748" width="200" height="34" rx="16" fill="#ff8fa8" stroke="${O}" stroke-width="6"/>${g(kOtur('uc'), 612, 176, .86)}
    <ellipse cx="800" cy="838" rx="560" ry="66" fill="#7fc9c0" stroke="${O}" stroke-width="6"/><ellipse cx="800" cy="838" rx="470" ry="46" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="3 22" stroke-linecap="round"/>
    <g class="yumak">${g(yumak(), 470, 830, 1)}</g>${g(yumak('#ffc83d'), 1150, 846, .8)}${g(kOtur('tekir'), 62, 676, .96)}</svg>`;
  const parkSahne = () => `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="gok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cc9ff"/><stop offset="1" stop-color="#e6f7ff"/></linearGradient></defs><rect width="1600" height="900" fill="url(#gok)"/><g class="gunes-don">${gunes(210, 150, 60)}</g><g class="bulut b1">${bulut(480, 130, 2.200)}</g><g class="bulut b2">${bulut(980, 180, 1.800)}</g><g class="bulut b3">${bulut(1340, 110, 2.300)}</g>
    <path d="M0 560Q260 430 560 540T1120 510 1600 560V900H0Z" fill="#b5e29a"/>${agac(120, 620, 2.300)}${agac(330, 596, 1.700)}${agac(1270, 590, 1.800)}${agac(1490, 620, 2.500)}${agac(560, 574, 1.200)}${agac(1080, 566, 1.200)}
    <path d="M0 640Q300 570 700 630T1600 610V900H0Z" fill="#94d374"/><path d="${Array.from({ length: 21 }, (_, i) => `M${i * 80} 610l20 -22 20 22v88h-40Z`).join('')}" fill="#fff" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M0 640H1640M0 674H1640" stroke="${O}" stroke-width="18"/><path d="M0 640H1640M0 674H1640" stroke="#fff" stroke-width="9"/>
    <path d="M0 720Q360 660 760 712T1600 696V900H0Z" fill="#7cc55e"/><path d="M700 900Q760 780 1000 760T1600 742V812Q1280 806 1120 830T980 900Z" fill="#f0d59b"/>
    ${g(kulube, 1330, 664, 2)}${g(pYuz('dalma', 'dil'), 1330, 736, .8)}${g(pOtur('husky'), 62, 704, .9)}${g(pOtur('kanis', { h: 'mutlu' }), 440, 712, .76)}
    <g class="zipla">${g(topu(), 330, 846, .8)}</g>${g(kemik, 1130, 862, 1, -12)}${[[90, 862, '#ff7f9c'], [300, 870, '#ffb020'], [640, 862, '#b48cff'], [1450, 868, '#ff7f9c'], [1550, 850, '#fff']].map(([x, y, r]) => g(cicek(0, 0, r), x, y, 2.300)).join('')}</svg>`;
  const evHayal = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-130 0 900 360" preserveAspectRatio="xMidYMax slice"><rect x="-130" width="900" height="360" fill="#ffe0bb"/><path d="${Array.from({ length: 13 }, (_, i) => `M${-95 + i * 70} 0V262`).join('')}" stroke="#fbd0a0" stroke-width="16"/><rect x="-130" y="256" width="900" height="104" fill="#d0935e"/><rect x="-130" y="248" width="900" height="13" fill="#fff" stroke="${O}" stroke-width="3"/><rect x="40" y="66" width="130" height="130" rx="8" fill="#9fdcff" stroke="#fff" stroke-width="12"/><path d="M105 66V196M40 131H170" stroke="#fff" stroke-width="8"/><path d="M480 250V196Q480 158 516 158H664Q700 158 700 196V250" fill="#6fa8e8" ${K}/><rect x="462" y="210" width="256" height="74" rx="20" fill="#8fc0f5" ${K}/><ellipse cx="320" cy="322" rx="270" ry="26" fill="#7fc9c0"/>${g(kOtur('tekir'), 320, 204, .98)}</svg>`;
  const parkHayal = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-130 0 900 360" preserveAspectRatio="xMidYMax slice"><rect x="-130" width="900" height="360" fill="#bfe9ff"/>${bulut(20, 120, 1.300)}${bulut(560, 110, 1.400)}<path d="M-130 230Q100 180 320 222T770 212V360H-130Z" fill="#a6dd83"/>${agac(-60, 262, 1.300)}${agac(60, 246, 1)}${agac(590, 248, 1.100)}${agac(700, 264, 1.400)}<path d="M-130 284Q180 256 340 280T770 272V360H-130Z" fill="#85ca63"/>${g(pOtur('golden', { h: 'dil' }), 320, 200, 1)}${cicek(200, 318)}${cicek(456, 322, '#ffb020')}${cicek(110, 330, '#b48cff')}</svg>`;

  // ---------- dışarı ----------
  const sar = (vb, ic, ek = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${ek}>${ic}</svg>`;
  const kume = (TUR, KART, CIK, yuz, vb, hayalSahne, tema) => ({
    TUR, KART: Object.keys(KART), CIKARTMALAR: Object.fromEntries(Object.entries(CIK).map(([k, v]) => [k, v[0]])),
    kart: (ad) => sar('0 0 320 240', KART[ad](), 'preserveAspectRatio="xMidYMid slice"'),
    simge: (ad) => sar('0 0 100 100', S[ad]()), simgeIc: (ad) => S[ad](),
    portre: (tur) => sar(vb, yuz(tur)), cikartma: (ad) => sar('-6 -6 112 112', CIK[ad][1]()), hayalSahne, tema,
  });
  Kodro.KediResim = kume(KEDI, KEDI_KART, KEDI_CIK, kYuz, '-72 -70 144 128', evHayal, {
    ad: 'ev', sahne: evSahne, isaretci: sar('-66 -52 140 104', g(fare, 0, 0, .95)), ucan: '', giris: ['sarman', 'tekir', 'siyam'],
    renk: ['#ff9fb2', '#ffd95e', '#8fdcc8', '#b9a6f5'], jant: ['#b5566f', '#ffc9d4', '#fff'], bitti: '#fff0e4',
  });
  Kodro.KopekResim = kume(KOPEK, KOPEK_KART, KOPEK_CIK, pYuz, '-76 -72 152 136', parkHayal, {
    ad: 'park', sahne: parkSahne, isaretci: sar('-66 -52 132 104', g(kemik, 0, 0, 1.050)), ucan: '', giris: ['dalma', 'golden', 'husky'],
    renk: ['#ffb35c', '#7fd3f7', '#a4dc7a', '#ffe06b'], jant: ['#a34a2c', '#ffa27a', '#fff'], bitti: '#f3f7e6',
  });
})();
