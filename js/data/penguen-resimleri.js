// penguen-resimleri.js — "Penguenleri Tanıyalım" etkinliğinin resimleri (kendi çizimlerimiz).
// Ortak doğa parçaları ayi-resimleri.js'ten gelir; o dosya bundan önce yüklenmeli.
window.Kodro = window.Kodro || {};
Kodro.PenguenResim = (function () {
  const O = '#16223f', T = '#ff9f1f';
  const K = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const { g, balik, kus, ot, bulut, gunes, kartanesi, rakam, denizalti, orman, cayir, cam, yan, cicek, portreZemin, SIMGE: AYI } = Kodro.AyiResim.parca;

  // k: sırt ve baş, b: karın, yuz: başa çizilen türe özgü desen
  const TUR = {
    imparator: { ad: 'İmparator penguen', k: '#363d5c', b: '#fff', zemin: '#ffe9a8', yuz: '<path d="M-50 -2Q-52 30 -28 38Q-20 22 -34 0ZM50 -2Q52 30 28 38Q20 22 34 0Z" fill="#ffc52e"/>', gogus: '#ffe48a' },
    kral: { ad: 'Kral penguen', k: '#4a5674', b: '#fff', zemin: '#ffd3ad', yuz: '<path d="M-48 -14Q-58 24 -24 40Q-24 14 -34 -8ZM48 -14Q58 24 24 40Q24 14 34 -8Z" fill="#ff8a1f"/>', gogus: '#ffb35c' },
    adelie: { ad: 'Adelie pengueni', k: '#363d5c', b: '#fff', zemin: '#cfe6ff', yuz: '<circle cx="-19" cy="-8" r="14" fill="#fff"/><circle cx="19" cy="-8" r="14" fill="#fff"/>', gaga: '#b5533c' },
    gentoo: { ad: 'Gentoo pengueni', k: '#363d5c', b: '#fff', zemin: '#c9f0e2', yuz: '<path d="M-42 -14Q-34 -42 0 -36Q34 -42 42 -14Q26 -26 0 -24Q-26 -26 -42 -14Z" fill="#fff"/>' },
    kaya: { ad: 'Kaya pengueni', k: '#363d5c', b: '#fff', zemin: '#ffd6d6', yuz: '<path d="M-8 -22L-34 -28 -66 -46 -56 -28 -70 -24 -52 -16 -34 -18ZM8 -22L34 -28 66 -46 56 -28 70 -24 52 -16 34 -18Z" fill="#ffe14d" stroke="#16223f" stroke-width="3" stroke-linejoin="round"/>', gz: '#e8463a' },
    makaroni: { ad: 'Makaroni pengueni', k: '#363d5c', b: '#fff', zemin: '#e4dcff', yuz: '<path d="M0 -30Q-24 -42 -46 -30 -62 -20 -66 0 -52 -14 -38 -16 -18 -20 0 -20 18 -20 38 -16 52 -14 66 0 62 -20 46 -30 24 -42 0 -30Z" fill="#ff9a1f" stroke="#16223f" stroke-width="3" stroke-linejoin="round"/>', gaga: '#d9663a' },
    mavi: { ad: 'Mavi penguen', k: '#4b8fd6', b: '#fff', zemin: '#bfe8ff', yuz: '<path d="M-46 8Q-24 2 0 14Q24 2 46 8Q36 42 0 45Q-36 42 -46 8Z" fill="#fff"/>', gaga: '#46506e' },
    afrika: { ad: 'Afrika pengueni', k: '#363d5c', b: '#fff', zemin: '#ffe0c2', yuz: '<path d="M0 -40Q-46 -40 -44 0Q-40 34 -18 40Q-30 14 -30 -2Q-28 -26 0 -26Q28 -26 30 -2Q30 14 18 40Q40 34 44 0Q46 -40 0 -40Z" fill="#fff"/><path d="M-29 -17Q-19 -28 -9 -17M9 -17Q19 -28 29 -17" fill="none" stroke="#ff9dae" stroke-width="6" stroke-linecap="round"/>', gaga: '#46506e', serit: 1 },
    pembe: { ad: '', k: '#ff8fc0', b: '#ffe14d', zemin: '#fff', yuz: '' },
  };

  // Yüz: merkez (0,0), yaklaşık 108×96. h: 'uyku' | 'acik' (ağzı açık) | 'saskin'
  function yuz(tur, h) {
    const t = TUR[tur], ga = t.gaga || T, i = t.gz || O;
    const gz = h === 'uyku' ? '<path d="M-28 -7Q-19 3 -10 -7M10 -7Q19 3 28 -7" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>'
      : [-19, 19].map((x) => `<circle cx="${x}" cy="-8" r="9.5" fill="#fff" ${tur === 'adelie' ? '' : ''}/><circle cx="${x * .95}" cy="-7" r="6" fill="${i}"/><circle cx="${x * .95 + 2}" cy="-9.5" r="2.4" fill="#fff"/>`).join('');
    const gaga = h === 'acik' ? `<path d="M-15 6Q0 -5 15 6L0 16Z" fill="${ga}" ${K} style="stroke-width:3"/><path d="M-11 14L0 32 11 14 0 18Z" fill="${ga}" ${K} style="stroke-width:3"/>` : `<path d="M-15 7Q0 -5 15 7Q8 23 0 26Q-8 23 -15 7Z" fill="${ga}" ${K} style="stroke-width:3"/><path d="M-10 10Q0 15 10 10" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>`;
    return `<ellipse rx="53" ry="46" fill="${t.k}" ${K}/>${t.yuz}<ellipse rx="53" ry="46" fill="none" ${K}/>${['kaya', 'makaroni'].includes(tur) ? t.yuz : ''}<ellipse cx="-35" cy="12" rx="8" ry="5" fill="#ff8d8d" opacity=".75"/><ellipse cx="35" cy="12" rx="8" ry="5" fill="#ff8d8d" opacity=".75"/>${gz}${gaga}`;
  }
  const kanatlar = {
    '': 'M-40 48Q-72 74 -64 112Q-46 108 -38 86Z',
    acik: 'M-38 46Q-82 44 -102 74Q-70 86 -38 80Z',
    yukari: 'M-40 66Q-84 46 -96 8Q-62 18 -34 48Z',
    onde: 'M-44 52Q-66 88 -26 104Q-18 94 -30 84Z',
  };
  // Ayakta penguen: yüz merkezi (0,0), ayaklar y≈136
  function ayakta(tur, { h, kanat = '', on = '', ust = '' } = {}) {
    const t = TUR[tur], kn = `<path d="${kanatlar[kanat]}" fill="${t.k}" ${K}/>`, ayak = tur === 'mavi' ? '#ffb7a0' : tur === 'pembe' ? '#8f6be8' : T;
    const ay = (x) => `<path d="M${x - 24} 138Q${x - 20} 120 ${x} 120Q${x + 20} 120 ${x + 24} 138Q${x + 12} 143 ${x + 8} 137Q${x} 145 ${x - 8} 137Q${x - 12} 143 ${x - 24} 138Z" fill="${ayak}" ${K}/>`;
    const kk = kn + g(kn, 0, 0, 1, 0, -1);
    return `${ay(-22)}${ay(22)}${kanat === 'onde' ? '' : kk}<path d="M0 22C44 22 58 62 56 92C54 122 30 132 0 132C-30 132 -54 122 -56 92C-58 62 -44 22 0 22Z" fill="${t.k}" ${K}/><path d="M0 38C30 38 40 66 39 92C38 116 20 124 0 124C-20 124 -38 116 -39 92C-40 66 -30 38 0 38Z" fill="${t.b}"/>${t.gogus ? `<path d="M-32 54Q0 38 32 54Q22 76 0 76Q-22 76 -32 54Z" fill="${t.gogus}" opacity=".8"/>` : ''}${t.serit ? `<path d="M-34 108Q-34 58 0 54Q34 58 34 108" fill="none" stroke="${O}" stroke-width="5"/>` : ''}${on}${kanat === 'onde' ? kk : ''}${yuz(tur, h)}${ust}`;
  }
  // Yüzen penguen: yatay, başı sağda; merkez (0,0), boy yaklaşık 210
  function yuzen(tur, h) {
    const t = TUR[tur];
    return `<path d="M-84 4L-124 -18Q-114 0 -128 6Q-112 10 -116 26Z" fill="${T}" ${K}/><path d="M-96 2C-70 -46 20 -56 62 -34V40C20 54 -66 44 -96 2Z" fill="${t.k}" ${K}/><path d="M-84 10C-40 30 16 28 60 14V37C20 50 -56 42 -84 10Z" fill="${t.b}"/>${t.gogus ? `<path d="M34 20L60 14V37L38 41Z" fill="${t.gogus}"/>` : ''}<path d="M20 -8Q-6 -14 -50 30Q-30 44 14 22Z" fill="${t.k}" ${K}/>${g(yuz(tur, h), 72, -2, .86)}`;
  }

  // ---------- doğa ----------
  const buzul = (x, y, s = 1) => g(`<path d="M-70 0L-52 -56 -26 -44 -6 -92 26 -70 40 -36 62 -26 74 0Z" fill="#dff3ff" ${K}/><path d="M-6 -92L-12 -50 8 -30 -4 0H-70L-52 -56 -26 -44Z" fill="#fff" opacity=".85"/><path d="M-6 -92L-12 -50 8 -30 -4 -4M40 -36L30 -14" fill="none" stroke="#9fd0ee" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`, x, y, s);
  const kutupZemin = `<rect width="320" height="240" fill="#a5dbfb"/><path d="M0 140L48 84 92 128 140 62 200 134 250 92 320 142V240H0Z" fill="#cfeaff"/><path d="M140 62L118 92 136 86 150 98 166 92Z" fill="#fff"/><path d="M0 162Q90 142 170 160T320 154V240H0Z" fill="#fff"/><path d="M0 200Q120 180 320 196V240H0Z" fill="#e4f2fd"/>`;
  const baloncuk = (l) => l.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".45" stroke="#fff" stroke-width="2.5"/>`).join('');
  const hiz = (l) => `<path d="${l.map(([x, y, w]) => `M${x} ${y}h${w}`).join('')}" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/>`;
  const damla = (x, y, r = 0, s = 1) => g(`<path d="M0 -13Q11 2 9 8A9.500 9.500 0 0 1 -9 8Q-11 2 0 -13Z" fill="#4fb6ff" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M-4 7a4 4 0 0 0 4 4" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/>`, x, y, s, r);
  const yaprak = (x, y, r = 0, s = 1) => g(`<path d="M-44 6Q-20 -36 44 -8Q14 36 -44 6Z" fill="#5fb84d" ${K}/><path d="M-40 5Q0 -2 34 -7M-14 2l6 -13M4 -1l8 -12M-6 1l10 11" fill="none" stroke="#2f7a34" stroke-width="3.500" stroke-linecap="round"/>`, x, y, s, r);
  const yumurta = (x, y, s = 1) => g('<path d="M0 -26C16 -26 22 -4 21 6A21 20 0 0 1 -21 6C-22 -4 -16 -26 0 -26Z" fill="#fff6df" stroke="#16223f" stroke-width="4"/><path d="M-9 -10Q-13 -2 -12 6" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="7" cy="-2" r="3" fill="#e8d3a5"/><circle cx="2" cy="12" r="2.500" fill="#e8d3a5"/>', x, y, s);
  const atki = (r, r2) => `<path d="M-44 28Q0 58 44 28L47 43Q0 74 -47 43Z" fill="${r}" ${K}/><path d="M20 52L34 46 42 86 22 90Z" fill="${r}" ${K}/><path d="M24 72l16 -3" stroke="${r2}" stroke-width="6"/>`;
  const fiyonk = (r) => `<path d="M0 -44L-28 -60V-30ZM0 -44L28 -60V-30Z" fill="${r}" ${K}/><circle cy="-44" r="8" fill="${r}" ${K}/>`;
  const papyon = (y = 46) => `<path d="M0 ${y}L-24 ${y - 13}V${y + 13}ZM0 ${y}L24 ${y - 13}V${y + 13}Z" fill="#f04d3e" ${K}/><circle cy="${y}" r="7" fill="#f04d3e" ${K}/>`;
  const sapka = `<path d="M-46 -34H46" ${K} style="stroke-width:13"/><path d="M-28 -36L-31 -82H31L28 -36Z" fill="#2b3150" ${K}/><path d="M-29 -48H29" stroke="#f04d3e" stroke-width="9"/>`;
  // Küçük dünya: iğne kutbu gösterir (y: 1 güney, -1 kuzey)
  const kure = (x, y, yon) => g(`<circle r="33" fill="#4fb0ff" ${K}/><path d="M-22 -14Q-6 -24 2 -10Q-4 4 -14 8Q-26 0 -22 -14ZM8 2Q22 -4 24 8Q18 20 8 18Z" fill="#6cc24a"/><path d="M-22 ${yon * 24.600}Q0 ${yon * 14} 22 ${yon * 24.600}A33 33 0 0 ${yon > 0 ? 1 : 0} -22 ${yon * 24.600}Z" fill="#fff"/><circle r="33" fill="none" ${K}/>${g(`<path d="M0 0L-13 -24A15 15 0 1 1 13 -24Z" fill="#f04d3e" ${K}/><circle cy="-30" r="5.500" fill="#fff"/>`, 0, yon * 28, .8, yon > 0 ? 180 : 0)}`, x, y);
  const cetvel = (x, y1, y2) => `<path d="M${x} ${y1}V${y2}M${x - 10} ${y1}h20M${x - 10} ${y2}h20" stroke="#f04d3e" stroke-width="6" stroke-linecap="round"/>`;
  const buyutec = (x, y, s = 1, r = 0) => g(`<path d="M18 18L42 42" stroke="${O}" stroke-width="17" stroke-linecap="round"/><path d="M20 20L41 41" stroke="#c98148" stroke-width="9" stroke-linecap="round"/><circle r="25" fill="#cfefff" fill-opacity=".8" stroke="${O}" stroke-width="13"/><circle r="25" fill="none" stroke="#ffd23d" stroke-width="5"/><path d="M-13 -5A14 14 0 0 1 -3 -14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`, x, y, s, r);
  const SEKIZ = ['imparator', 'kral', 'adelie', 'gentoo', 'kaya', 'makaroni', 'mavi', 'afrika'];
  const cok = (n, x0, y0, dx, dy, s, sut) => Array.from({ length: n }, (_, i) => g(yuz(SEKIZ[i % 8]), x0 + (i % sut) * dx, y0 + Math.floor(i / sut) * dy, s)).join('');

  const KART = {
    suda: () => `${denizalti}${hiz([[14, 84, 44], [6, 118, 34], [22, 152, 40]])}${g(yuzen('imparator'), 174, 120, .84, -6)}${baloncuk([[52, 62, 8], [36, 176, 6], [84, 44, 5], [288, 48, 7], [102, 184, 5]])}`,
    karada: () => `${kutupZemin}${g(ayakta('imparator', { kanat: 'acik' }), 176, 82, .92, 9)}<path d="M92 92q-14 12 -8 30M74 104q-10 10 -6 22" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
    kus: () => `<rect width="320" height="240" fill="#d3efff"/>${bulut(62, 48)}${bulut(268, 66, .8)}<path d="M0 206Q160 186 320 206V240H0Z" fill="#8fd26f"/>${g(kus, 152, 134, 1.45)}`,
    balik: () => `${denizalti}${g(balik('#ffb13d', '#ff7a4d'), 152, 124, 2)}`,
    baliklarla: () => `${kutupZemin}${g(ayakta('imparator', { h: 'acik', kanat: '' }), 98, 82, .96)}<ellipse cx="232" cy="206" rx="78" ry="20" fill="#fff" ${K}/>${g(balik('#6fb7e8', '#3f86c9'), 204, 184, .82)}${g(balik('#ff9a5a', '#ff6f6f'), 258, 186, .82)}${g(balik('#ffd23d', '#ffa62b'), 230, 150, .82)}`,
    yaprakla: () => `${cayir}${yaprak(104, 92, -18, 1.500)}${yaprak(222, 108, 24, 1.500)}${yaprak(150, 172, 6, 1.700)}${g(ot(), 270, 204, .9)}${g(ot(), 44, 206, .9)}`,
    siyahBeyaz: () => `${portreZemin('#a5dbfb')}${g(ayakta('imparator'), 160, 76, 1.130)}`,
    sariPembe: () => `${portreZemin('#d5f0c0')}${g(ayakta('pembe'), 160, 76, 1.130)}`,
    antarktika: () => `${kutupZemin}${buzul(58, 172, .8)}${g(ayakta('imparator'), 146, 124, .66)}${g(ayakta('kral'), 86, 158, .46)}${g(ayakta('adelie'), 210, 156, .48)}${kure(272, 58, 1)}${kartanesi(30, 34)}${kartanesi(104, 40, 7)}`,
    kuzey: () => `<rect width="320" height="240" fill="#33407c"/><path d="M0 74Q60 20 130 62T320 30V84Q250 64 190 98T0 120Z" fill="#5ff0b0" opacity=".5"/><path d="M0 104Q80 66 160 104T320 82V104Q240 92 170 128T0 138Z" fill="#8f8bff" opacity=".5"/><path d="M0 172Q90 154 170 170T320 164V240H0Z" fill="#fff"/><path d="M0 208Q120 192 320 206V240H0Z" fill="#dcecfb"/>${g(yan('kutup'), 124, 164, .9)}${kure(272, 76, -1)}${kartanesi(40, 36)}${kartanesi(130, 30, 7)}${kartanesi(206, 48, 6)}`,
    yuzmek: () => `${denizalti}${g(ayakta('gentoo', { kanat: 'acik' }), 160, 88, .98, -14)}<g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"><path d="M42 106Q26 124 40 146M268 78Q292 90 290 114"/></g>${baloncuk([[42, 58, 8], [280, 164, 8], [64, 36, 5], [250, 44, 6], [292, 148, 5]])}`,
    ucmak: () => `<rect width="320" height="240" fill="#9fdcff"/>${gunes(272, 46, 19)}${bulut(58, 60, 1.100)}${bulut(262, 164, 1.200)}${bulut(56, 200, 1.200)}${g(ayakta('gentoo', { kanat: 'yukari', h: 'acik' }), 158, 92, .9, 12)}<path d="M70 118q-14 10 -28 8M78 146q-14 12 -30 12" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
    tuyYag: () => `${kutupZemin}${g(ayakta('imparator'), 160, 82, 1.040)}${damla(66, 72, -34, 1.250)}${damla(108, 34, -18, 1.250)}${damla(214, 34, 18, 1.250)}${damla(256, 72, 34, 1.250)}${damla(50, 128, -60, 1.100)}${damla(272, 128, 60, 1.100)}`,
    kiyafet: () => `${kutupZemin}${g(ayakta('imparator', { on: `<path d="M-41 64L-10 124H-46Q-60 96 -41 64ZM41 64L10 124H46Q60 96 41 64Z" fill="#2b3150" ${K}/><circle cy="78" r="4" fill="${O}"/><circle cy="96" r="4" fill="${O}"/>`, ust: papyon(50) + sapka }), 160, 100, .92)}`,
    baba: () => `${kutupZemin}${g(ayakta('imparator', { ust: atki('#2f8cff', '#bfe0ff') }), 160, 74, 1.040)}${yumurta(160, 200, 1)}${kartanesi(40, 44)}${kartanesi(280, 52)}`,
    anne: () => `${kutupZemin}${g(ayakta('imparator', { ust: fiyonk('#ff6fa5') }), 160, 82, 1)}${yumurta(160, 204, 1)}${kartanesi(40, 44)}${kartanesi(280, 52)}`,
    onsekiz: () => `${portreZemin('#cfe6ff')}${cok(18, 58, 84, 41, 56, .33, 6)}${rakam(18, 160, 30)}`,
    uc: () => `${portreZemin('#ffe3c9')}${cok(3, 82, 148, 78, 0, .66, 3)}${rakam(3, 160, 42)}`,
    imparator: () => `${kutupZemin}${g(ayakta('imparator'), 144, 70, 1.180)}${cetvel(262, 22, 232)}`,
    maviP: () => `${cayir}${cicek(62, 180)}${cicek(252, 184, '#ffb020')}${g(ayakta('mavi'), 150, 158, .48)}${cetvel(210, 136, 226)}`,
    denizde: () => `${denizalti}${g(yuzen('adelie', 'acik'), 118, 142, .86, -10)}${g(balik('#ffd23d', '#ffa62b'), 262, 84, .6, 0, -1)}${g(balik('#ff9a5a', '#ff6f6f'), 268, 136, .56, 0, -1)}${g(balik('#c08bff', '#8f6be8'), 222, 50, .46, 0, -1)}${baloncuk([[46, 60, 7], [66, 40, 5], [150, 60, 6]])}`,
    ormanda: () => `${orman}${cam(34, 190, 1)}${cam(290, 188, 1.050)}${cam(244, 176, .7, '#57b06d')}${g(ayakta('adelie', { h: 'saskin' }), 142, 106, .8)}${buyutec(222, 176, .95)}`,
  };

  // ---------- çark simgeleri (100×100) ----------
  const SIMGE = {
    sure: () => `<path d="M42 8H58M50 10V22M78 24l8 -8" ${K} style="stroke-width:7"/><circle cx="50" cy="56" r="35" fill="#fff" ${K}/><path d="M50 56V21A35 35 0 0 1 80.300 73.500Z" fill="#ff8a5c"/><circle cx="50" cy="56" r="35" fill="none" ${K}/><path d="M50 56V34M50 56L66 65" ${K} style="stroke-width:6"/>`,
    penguen: () => g(yuz('imparator'), 50, 50, .84),
    tabak: () => AYI.tabak(),
    palet: () => `<path d="M50 14C78 14 92 32 92 50C92 66 78 66 68 66C58 66 58 74 62 80C64 86 58 88 50 88C26 88 8 72 8 50C8 30 26 14 50 14Z" fill="#e9b97c" ${K}/><circle cx="30" cy="38" r="8" fill="#f04d3e"/><circle cx="52" cy="29" r="8" fill="#ffd23d"/><circle cx="73" cy="41" r="8" fill="#2f8cff"/><circle cx="27" cy="61" r="8" fill="#38c463"/>`,
    dunya: () => AYI.dunya(),
    kanat: () => `<path d="M76 10Q34 18 20 58Q14 78 24 90Q34 82 40 86Q46 74 56 76Q58 64 70 62Q86 38 76 10Z" fill="#363d5c" ${K}/><path d="M70 22Q42 32 30 74M66 42Q50 48 42 72" fill="none" stroke="#8d9bc7" stroke-width="5" stroke-linecap="round"/>`,
    kar: () => `<circle cx="50" cy="50" r="40" fill="#2f8cff" ${K}/>${[0, 60, 120].map((a) => `<path d="M22 50H78M31 41l9 9-9 9M69 41l-9 9 9 9" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${a} 50 50)"/>`).join('')}`,
    yumurta: () => yumurta(50, 54, 1.560),
    sayi: () => `<rect x="8" y="22" width="84" height="56" rx="16" fill="#38c463" ${K}/><text x="50" y="66" text-anchor="middle" font-family="'Baloo 2',Arial" font-weight="800" font-size="44" fill="#fff">123</text>`,
    cetvel: () => AYI.cetvel(),
    buyutec: () => buyutec(42, 42, 1.050),
  };

  // ---------- tam ekran sahne ----------
  const uzak = (x, y, s, tur = 'imparator') => g(ayakta(tur), x, y, s);
  const sahne = () => `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
    <defs><linearGradient id="gok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fa9ea"/><stop offset=".6" stop-color="#c9ebff"/></linearGradient><linearGradient id="su" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f93d9"/><stop offset="1" stop-color="#7fd0f5"/></linearGradient></defs>
    <rect width="1600" height="900" fill="url(#gok)"/>
    <g class="gunes-don">${gunes(1380, 140, 56)}</g>
    <g class="bulut b1">${bulut(240, 160, 2.400)}</g><g class="bulut b2">${bulut(860, 110, 1.800)}</g><g class="bulut b3">${bulut(1160, 230, 2.100)}</g>
    <path d="M0 520L170 330 300 450 470 260 680 470 860 350 1020 470 1230 290 1420 470 1600 380V640H0Z" fill="#b9dcf6"/>
    <path d="M470 260L404 334 452 318 486 352 542 328ZM1230 290L1172 340 1216 330 1250 362 1296 348ZM170 330L122 384 164 374 196 392 224 380Z" fill="#fff"/>
    <rect y="540" width="1600" height="360" fill="url(#su)"/>
    <path d="M90 600h90M420 640h130M760 600h80M1080 650h140M1390 606h100M640 700h110" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>
    ${buzul(300, 610, 1.900)}${buzul(1290, 616, 2.200)}${buzul(700, 584, 1)}${buzul(1010, 588, .8)}
    <g class="yuzen-buz"><path d="M500 690Q580 664 690 676T820 700Q760 722 640 720T500 690Z" fill="#fff" ${K}/>${uzak(590, 612, .5, 'adelie')}${uzak(664, 618, .46, 'gentoo')}</g>
    <path d="M0 720Q240 640 520 730T1040 750 1600 690V900H0Z" fill="#eaf6ff"/>
    <g class="yuruyen">${uzak(56, 640, .7)}${uzak(456, 604, .62, 'kral')}</g>
    <g class="yuruyen y2">${uzak(1440, 622, .78)}${uzak(1524, 646, .54, 'kaya')}</g>
    <path d="M0 810Q360 740 760 806T1600 780V900H0Z" fill="#fff"/><path d="M0 862Q400 820 820 858T1600 846V900H0Z" fill="#dcedfb"/>
  </svg>${Array.from({ length: 22 }, (_, i) => `<i class="kar-tanesi" style="left:${(i * 37 + 5) % 100}%;--b:${8 + (i * 5) % 11}px;--s:${9 + (i * 7) % 9}s;--g:${-(i * 13) % 17}s"></i>`).join('')}`;

  const sar = (vb, ic, ek = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${ek}>${ic}</svg>`;
  return {
    TUR, KART: Object.keys(KART),
    kart: (ad) => sar('0 0 320 240', KART[ad](), 'preserveAspectRatio="xMidYMid slice"'),
    simge: (ad) => sar('0 0 100 100', SIMGE[ad]()),
    simgeIc: (ad) => SIMGE[ad](),
    portre: (tur) => sar('-72 -58 144 116', yuz(tur)),
    tema: {
      ad: 'kutup', sahne, isaretci: sar('-60 -52 120 104', yuz('mavi')), ucan: '', giris: ['adelie', 'imparator', 'kaya'],
      renk: ['#5cc4ff', '#ffd95e', '#b3a4ff', '#7fe3cb'], jant: ['#2f6fb0', '#a9dcf8', '#ffffff'], bitti: '#e8f4fd',
    },
  };
})();
