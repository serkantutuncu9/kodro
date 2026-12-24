// anlatimlar-yeni.js — okul öncesi (oo1–oo8), 1. sınıf (b1–b9) ve Oyun
// Atölyesi (ders9 KODRO Koşu, ders10 ORBİ Uçuş) ünitelerinin animasyonlu anlatımları. Biçim anlatimlar.js
// ile aynı; okul öncesi ve 1. sınıfta cümleler sesli okunur, bloklarda yazı
// yerine oklar vardır.
window.Kodro = window.Kodro || {};
(function () {
  // Bloklarla aynı kalın beyaz ok ve tekrar simgesi (custom-blocks.js)
  const okImg = (aci) => (typeof okSimgesi === 'function' ? `<img class="ab-ok" src="${okSimgesi(aci)}" alt="">` : '➡');
  const OK = { R: { t: okImg(0), c: 'sag' }, L: { t: okImg(180), c: 'sol' }, U: { t: okImg(-90), c: 'yukari' }, D: { t: okImg(90), c: 'asagi' } };
  const YAZI = { R: { t: 'sağa git', c: 'sag' }, L: { t: 'sola git', c: 'sol' }, U: { t: 'yukarı git', c: 'yukari' }, D: { t: 'aşağı git', c: 'asagi' } };
  const YON = { R: 'right', L: 'left', U: 'up', D: 'down' };
  const basla = { t: '▶', c: 'basla' };
  const kodroBasla = { t: 'KODRO çalıştığında', c: 'basla' };
  const orbiBasla = { t: 'ORBİ çalıştığında', c: 'basla' };
  const tekrarla = (n, ic) => ({ t: `tekrarla [${n}] kere`, c: 'tekrar', ic });
  const tekrarOk = (n, ic) => ({ t: `${typeof tekrarSimgesi === 'string' ? `<img class="ab-ok" src="${tekrarSimgesi}" alt="">` : '🔁'} [${n}] kez`, c: 'tekrar', ic }); // 1. sınıfın oklu tekrar bloğu
  const olay = (t, ic) => ({ t, c: 'olay', ic });
  const TOPLA = { t: `<img class="ab-ok" src="${Kodro.toplaSimgesi || ''}" alt="">`, c: 'al' };
  const SEPET = (tur) => ({ t: `<img class="ab-ok genis" src="${Kodro.sepetSimgesi ? Kodro.sepetSimgesi(tur) : ''}" alt="">`, c: 'al' });
  const ikonImg = (src) => `<img class="ab-ok" src="${src || ''}" alt="">`;
  const CIZ = { t: ikonImg(Kodro.cizSimgesi), c: 'ciz' }, ATLA = { t: ikonImg(Kodro.atlaSimgesi), c: 'atla' };
  const BOYA = (r) => ({ t: ikonImg(Kodro.renkSimgesi ? Kodro.renkSimgesi(r) : ''), c: 'boya' });
  // Ünite 9 (olaylar): başlık bloğu ve komutlar
  const OLAY = (id, kim, ic) => ({ t: `${Kodro.Olay ? (id.startsWith('tik_') ? ikonImg(Kodro.Olay.tikResmi(kim)) : ikonImg(Kodro.Olay.tusResmi(id)) + ikonImg(Kodro.Olay.yuzResmi(kim))) : ''}`, c: id.startsWith('tik_') ? 'tik' : 'olay', ic });
  const ZIPLA = { t: ikonImg(Kodro.Olay && Kodro.Olay.komutResmi('olay_zipla')), c: 'zipla' };
  const oklar = (yol) => yol.split('').map((h) => OK[h]);
  const yazili = (yol) => yol.split('').map((h) => YAZI[h]);

  // Blokları sırayla yakıp yolu yürür (ilk: ilk yön bloğunun numarası)
  async function yuru(s, yol, ilk = 1) {
    const h = yol.split('');
    for (let i = 0; i < h.length; i++) { s.yan(ilk + i); await s.git(YON[h[i]]); }
    s.yan([]); s.poz('celebrate'); await s.bekle(1300);
  }

  // ---------- Blok yapbozu sahnesi (okul öncesi Ünite 1–2) ----------
  const EL = '<svg viewBox="0 0 120 150" width="44" height="55"><path d="M44 14Q46 2 58 2T72 14V62Q96 60 102 78L108 104Q108 124 98 132V148H40V134Q14 116 8 92 6 78 20 80L44 96Z" fill="#ffc83d" stroke="#16223f" stroke-width="6" stroke-linejoin="round"/></svg>';
  function yapbozKur(s, parcalar, ornekler, w = 150) {
    const b = s.buyuk('', 'linear-gradient(160deg, #eaf2ff, #d7e4fb)');
    b.style.display = 'block';
    b.innerHTML = ornekler.map(([ad, x, y = 40, ob = 150]) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${ob}px;height:${ob}px;border-radius:16px;border:3px dashed #8fa6cc;overflow:hidden;opacity:.45" class="ornek-${ad}">${Kodro.Resimler.tam(ad)}</div>`).join('')
      + parcalar.map((p) => `<div class="yp" style="position:absolute;left:0;top:0;width:${w}px;height:${w / p.n}px;border:2px solid #16223f;border-radius:6px;background:url('${Kodro.Resimler.uri(p.ad)}') 0 ${(-p.i * w) / p.n}px / ${w}px ${w}px;transition:transform .8s cubic-bezier(.3,1.35,.5,1);box-shadow:0 4px 8px rgba(0,0,0,.18)"></div>`).join('')
      + `<div class="yp-el" style="position:absolute;left:0;top:0;transition:transform .8s cubic-bezier(.3,1.35,.5,1);z-index:5;opacity:0">${EL}</div>`;
    const el = [...b.querySelectorAll('.yp')], el2 = b.querySelector('.yp-el');
    const koy = (i, x, y) => { el[i].style.transform = `translate(${x}px,${y}px)`; };
    const elKoy = (x, y, gor = 1) => { el2.style.opacity = gor; el2.style.transform = `translate(${x + 90}px,${y + 10}px)`; };
    return { b, el, koy, elKoy };
  }
  // Bir parçayı tutup hedefe taşır (el ile birlikte)
  async function tasi(s, y, i, [x0, y0], [x1, y1]) {
    y.elKoy(x0, y0); await s.bekle(650);
    y.el[i].style.zIndex = 4; y.koy(i, x1, y1); y.elKoy(x1, y1); await s.bekle(900);
    y.el[i].style.zIndex = '';
  }
  function bitir(s, y, ad) {
    y.elKoy(0, 0, 0);
    const o = y.b.querySelector(`.ornek-${ad}`);
    if (o) { o.style.opacity = 1; o.style.border = '3px solid #38c463'; o.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08) rotate(-3deg)' }, { transform: 'scale(1)' }], { duration: 700 }); }
    Kodro.Sound.collect();
  }

  // ---------- Mini oyun sahnesi (Oyun Atölyesi) ----------
  function kosuKur(s) {
    const b = s.buyuk(`<div style="position:absolute;inset:0;background:linear-gradient(#7fcdfb,#e4f6ff)"></div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:56px;background:#c98b4f;border-top:10px solid #5fb83e"></div>
      <div class="kutuk" style="position:absolute;left:470px;bottom:56px;width:34px;height:38px;border-radius:6px;background:#a8683a;border:3px solid #16223f"></div>
      <div class="kod-kukla" style="position:absolute;left:90px;bottom:52px;width:96px;height:96px">${Kodro.puppetSVG('kodro', 'side', 'idle')}</div>
      <div class="tus" style="position:absolute;left:16px;top:14px;padding:4px 14px;border-radius:10px;background:#fff;border:3px solid #16223f;color:#16223f;font-size:16px">␣ boşluk</div>
      <div class="puan" style="position:absolute;right:14px;top:14px;padding:4px 14px;border-radius:10px;background:rgba(22,34,63,.85);color:#ffd24a;font-size:18px">Puan: 0</div>`);
    b.style.display = 'block';
    return { b, kukla: b.querySelector('.kod-kukla'), kutuk: b.querySelector('.kutuk'), tus: b.querySelector('.tus'), puan: b.querySelector('.puan') };
  }
  const kay = (k, ms) => k.kutuk.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-560px)' }], { duration: ms, easing: 'linear', fill: 'forwards' });
  const zipla = (k) => { k.tus.animate([{ background: '#ffc83d', transform: 'translateY(3px)' }, { background: '#fff', transform: 'none' }], { duration: 400 }); return k.kukla.animate([{ transform: 'none' }, { transform: 'translateY(-110px)', offset: 0.5 }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' }); };

  Object.assign(Kodro.anlatimlar, {
    // ------------------------------------------------ Okul öncesi Ünite 1
    oo1: {
      baslik: 'Blok nedir?',
      sahneler: [
        {
          soz: 'Bunlar blok. Bloklar yapboz gibi birbirine takılır. Bak!',
          async oyna(s) {
            const y = yapbozKur(s, [{ ad: 'kedi', i: 0, n: 2 }, { ad: 'kedi', i: 1, n: 2 }], [['kedi', 270]]);
            y.koy(0, 10, 16); y.koy(1, 90, 120); await s.bekle(700);
            await tasi(s, y, 0, [10, 16], [90, 45]);
            bitir(s, y, 'kedi'); s.soz('Kedi oldu! Bloklar birleşince resim tamamlanır.'); await s.bekle(1500);
          },
        },
        {
          soz: 'Resme bak. Blokları aynı sırayla alt alta tak.',
          async oyna(s) {
            const y = yapbozKur(s, [{ ad: 'kopek', i: 0, n: 3 }, { ad: 'kopek', i: 1, n: 3 }, { ad: 'kopek', i: 2, n: 3 }], [['kopek', 270]]);
            y.koy(0, 20, 170); y.koy(1, 60, 24); y.koy(2, 100, 100); await s.bekle(700);
            await tasi(s, y, 1, [60, 24], [60, 70]);
            await tasi(s, y, 0, [20, 170], [60, 20]);
            await tasi(s, y, 2, [100, 100], [60, 120]);
            bitir(s, y, 'kopek'); s.soz('Baş en üstte, ayaklar en altta. Sıra çok önemli!'); await s.bekle(1500);
          },
        },
      ],
    },
    // ------------------------------------------------ Okul öncesi Ünite 2
    oo2: {
      baslik: 'Doğru bloğu bul',
      sahneler: [
        {
          soz: 'Bir blok bu resme ait değil. Onu kenara çek!',
          async oyna(s) {
            const y = yapbozKur(s, [{ ad: 'panda', i: 0, n: 3 }, { ad: 'kedi', i: 1, n: 3 }, { ad: 'panda', i: 1, n: 3 }, { ad: 'panda', i: 2, n: 3 }], [['panda', 270]]);
            y.koy(0, 60, 20); y.koy(1, 60, 70); y.koy(2, 0, 190); y.koy(3, 60, 120); await s.bekle(900);
            y.el[1].animate([{ translate: '0 0' }, { translate: '-8px 0' }, { translate: '8px 0' }, { translate: '0 0' }], { duration: 400, iterations: 2 }); await s.bekle(900);
            await tasi(s, y, 1, [60, 70], [-120, 200]);
            await tasi(s, y, 2, [0, 190], [60, 70]);
            bitir(s, y, 'panda'); s.soz('Panda tamam! Kedi parçası başka resmin.'); await s.bekle(1500);
          },
        },
        {
          soz: 'İki resim karışmış. Her birini kendi yerine tak.',
          async oyna(s) {
            const y = yapbozKur(s, [{ ad: 'kedi', i: 0, n: 2 }, { ad: 'kurbaga', i: 1, n: 2 }, { ad: 'kurbaga', i: 0, n: 2 }, { ad: 'kedi', i: 1, n: 2 }], [['kedi', 172, 150, 76], ['kurbaga', 306, 150, 76]], 110);
            [12, 72, 132, 192].forEach((yy, i) => y.koy(i, 14, yy));
            await s.bekle(700);
            await tasi(s, y, 0, [14, 12], [155, 26]);
            await tasi(s, y, 3, [14, 192], [155, 81]);
            bitir(s, y, 'kedi');
            await tasi(s, y, 2, [14, 132], [290, 26]);
            await tasi(s, y, 1, [14, 72], [290, 81]);
            bitir(s, y, 'kurbaga'); s.soz('İkisi de tamam! Aferin!'); await s.bekle(1500);
          },
        },
      ],
    },
    // ------------------------------------------------ Okul öncesi Ünite 3
    oo3: {
      baslik: 'Oklar ne yapar?',
      sahneler: [
        {
          tema: 'cayir', kim: 'kodro', basla: { x: 1, y: 1, facing: 'right' }, nesne: [{ x: 3, y: 1, ad: 'kristal' }],
          soz: 'Ok, KODRO’ya nereye gideceğini söyler. Bu ok sağa gösteriyor.',
          kod: [basla, ...oklar('RR')],
          oyna: (s) => yuru(s, 'RR'),
        },
        {
          tema: 'nebula', kim: 'orbi', basla: { x: 3, y: 0, facing: 'down' }, nesne: [{ x: 3, y: 3, ad: 'kristal' }],
          soz: 'Aşağı ok, aşağı götürür. Kaç tane ok lazım? Say: bir, iki, üç!',
          kod: [basla, ...oklar('DDD')],
          oyna: (s) => yuru(s, 'DDD'),
        },
        {
          tema: 'nebula', kim: 'orbi', basla: { x: 1, y: 3, facing: 'right' }, nesne: [{ x: 3, y: 1, ad: 'kristal' }],
          soz: 'Okları karıştırabilirsin: önce sağa, sonra yukarı!',
          kod: [basla, ...oklar('RRUU')],
          oyna: (s) => yuru(s, 'RRUU'),
        },
      ],
    },
    // ------------------------------------------------ Okul öncesi Ünite 4
    oo4: {
      baslik: 'Yolu bul',
      sahneler: [
        {
          tema: 'sonbahar', kim: 'kodro', basla: { x: 1, y: 1, facing: 'right' }, nesne: [{ x: 3, y: 1, ad: 'kristal' }, { x: 5, y: 1, ad: 'kristal' }],
          soz: 'Bütün kristalleri topla. Yolun sonuna kadar git!',
          kod: [basla, ...oklar('RRRR')],
          oyna: (s) => yuru(s, 'RRRR'),
        },
        {
          tema: 'uzay', kim: 'orbi', basla: { x: 1, y: 2, facing: 'right' }, duvar: [[2, 2]], nesne: [{ x: 3, y: 2, ad: 'kristal' }],
          soz: 'Önünde engel var! Etrafından dolaş: yukarı, sağa, sağa, aşağı.',
          kod: [basla, ...oklar('URRD')],
          oyna: (s) => yuru(s, 'URRD'),
        },
      ],
    },
    // ------------------------------------------------ 1. sınıf Ünite 1
    b1: {
      baslik: 'Yön blokları',
      sahneler: [
        {
          tema: 'cayir', kim: 'kodro', basla: { x: 1, y: 1, facing: 'right' }, nesne: [{ x: 4, y: 1, ad: 'kristal' }],
          soz: 'Her blok KODRO’yu bir kare götürür. Sağ ok sağa götürür.',
          kod: [basla, ...oklar('RRR')],
          oyna: (s) => yuru(s, 'RRR'),
        },
        {
          tema: 'col', kim: 'kodro', basla: { x: 1, y: 0, facing: 'down' }, duvar: [[2, 0], [2, 1], [3, 0], [3, 1]], nesne: [{ x: 3, y: 2, ad: 'kristal' }],
          soz: 'Bu yol L harfine benziyor: önce aşağı, sonra sağa.',
          kod: [basla, ...oklar('DDRR')],
          oyna: (s) => yuru(s, 'DDRR'),
        },
        {
          tema: 'uzay', kim: 'orbi', basla: { x: 1, y: 0, facing: 'right' }, duvar: [[1, 1], [3, 2]], nesne: [{ x: 2, y: 3, ad: 'kristal' }],
          soz: 'Yol kıvrılınca bloklar da değişir. Önce yolu parmağınla izle!',
          kod: [basla, ...oklar('RDDLDR')],
          oyna: (s) => yuru(s, 'RDDLDR'),
        },
      ],
    },
    // ------------------------------------------------ 1. sınıf Ünite 2
    b2: {
      baslik: 'Önce planla',
      sahneler: [
        {
          tema: 'laboratuvar', kim: 'kodro', basla: { x: 1, y: 1, facing: 'right' }, duvar: [[2, 1], [2, 2]], nesne: [{ x: 3, y: 2, ad: 'kristal' }],
          soz: 'Önünde dolap var. Hemen blok dizme; önce yolu düşün.',
          kod: [basla, ...oklar('URRDD')],
          oyna: (s) => yuru(s, 'URRDD'),
        },
        {
          tema: 'col', kim: 'orbi', basla: { x: 1, y: 0, facing: 'right' }, duvar: [[2, 1]], nesne: [{ x: 3, y: 0, ad: 'kristal' }, { x: 2, y: 2, ad: 'kristal' }],
          soz: 'İki kristal var. Hangisine önce gidersen yol daha kısa olur?',
          kod: [basla, ...oklar('RRDDL')],
          oyna: (s) => yuru(s, 'RRDDL'),
        },
      ],
    },
    // ------------------------------------------------ Okul öncesi Ünite 8
    oo8: {
      baslik: 'Uzay yolu',
      sahneler: [
        {
          tema: 'uzayyolu', kim: 'kodro', basla: { x: 1, y: 1, facing: 'right' }, karolar: [[1, 1], [2, 1], [4, 1], [5, 1], [2, 0], [3, 0], [4, 0]], kirik: [[3, 1]],
          nesne: [{ x: 2, y: 1, ad: 'kristal', sayi: 1, yigin: true }, { x: 5, y: 1, ad: 'gem_ruby', sayi: 1, yigin: true }],
          soz: 'Kırık panel yolu kesiyor! Üstünden dolaş: yukarı, sağa, sağa, aşağı. Her taşın kendi sepeti var: sepetin köşesindeki resme bak.',
          kod: [basla, OK.R, SEPET('kristal'), OK.U, OK.R, OK.R, OK.D, OK.R, SEPET('gem_ruby')],
          async oyna(s) {
            const adim = [['right'], ['topla'], ['up'], ['right'], ['right'], ['down'], ['right'], ['topla']];
            for (let i = 0; i < adim.length; i++) { s.yan(i + 1); if (adim[i][0] === 'topla') await s.topla(); else await s.git(adim[i][0]); }
            s.yan([]); s.poz('celebrate'); await s.bekle(1300);
          },
        },
        {
          tema: 'uzayyolu', kim: 'orbi', basla: { x: 1, y: 1, facing: 'right' }, karolar: [[1, 1], [2, 1], [3, 1]], kirik: [[2, 2]],
          nesne: [{ x: 2, y: 1, ad: 'gem_sapphire', sayi: 3, yigin: true }],
          soz: 'Burada üç mavi taş var. Mavi taş sepetini tekrar bloğuna koy, üç seç. Kırmızı sepet mavi taşı almaz!',
          kod: [basla, OK.R, tekrarOk(3, [SEPET('gem_sapphire')])],
          async oyna(s) { s.yan(1); await s.git('right'); for (let i = 0; i < 3; i++) { s.yan(2); s.rozet(`${i + 1}`); await s.bekle(300); s.yan(3); await s.topla(); } s.yan([]); s.rozet(''); s.poz('celebrate'); await s.bekle(1300); },
        },
      ],
    },
    // ------------------------------------------------ Okul öncesi Ünite 7
    oo7: {
      baslik: 'Topla',
      sahneler: [
        {
          tema: 'guverte', kim: 'kodro', basla: { x: 1, y: 1, facing: 'right' }, nesne: [{ x: 3, y: 1, ad: 'kristal', sayi: 1, yigin: true }],
          soz: 'KODRO kristalin üstüne geldi. Ama bak, kristal hâlâ orada! Üstüne gelmek yetmez.',
          kod: [basla, ...oklar('RR')],
          async oyna(s) { await yuru(s, 'RR'); s.poz('thinking'); s.rozet('?'); await s.bekle(1200); s.rozet(''); },
        },
        {
          tema: 'guverte', kim: 'kodro', basla: { x: 1, y: 1, facing: 'right' }, nesne: [{ x: 3, y: 1, ad: 'kristal', sayi: 1, yigin: true }],
          soz: 'Sepetli bloğu tak. KODRO kristali alır, sepetine koyar!',
          kod: [basla, ...oklar('RR'), TOPLA],
          async oyna(s) { s.yan(1); await s.git('right'); s.yan(2); await s.git('right'); s.yan(3); await s.topla(); s.yan([]); s.poz('celebrate'); await s.bekle(1300); },
        },
        {
          tema: 'nebula', kim: 'orbi', basla: { x: 1, y: 1, facing: 'right' }, nesne: [{ x: 2, y: 1, ad: 'gem_peridot', sayi: 3, yigin: true }],
          soz: 'Bu karoda üç taş var. Say: bir, iki, üç! Topla bloğunu tekrar bloğuna koy, üç seç.',
          kod: [basla, OK.R, tekrarOk(3, [TOPLA])],
          async oyna(s) { s.yan(1); await s.git('right'); for (let i = 0; i < 3; i++) { s.yan(2); s.rozet(`${i + 1}`); await s.bekle(300); s.yan(3); await s.topla(); } s.yan([]); s.rozet(''); s.poz('celebrate'); await s.bekle(1300); },
        },
      ],
    },
    // ------------------------------------------------ Okul öncesi Ünite 6
    oo6: {
      baslik: 'Göl yolu',
      sahneler: [
        {
          tema: 'gol', kim: 'kodro', basla: { x: 0, y: 2, facing: 'right' }, karolar: [[0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2]], nesne: [{ x: 5, y: 2, ad: 'kristal' }],
          soz: 'Gölün üstünde karolar var. Yalnız karoların üstünden yürü. Suya basarsan düşersin!',
          kod: [basla, ...oklar('RRRRR')],
          oyna: (s) => yuru(s, 'RRRRR'),
        },
        {
          tema: 'gol', kim: 'orbi', basla: { x: 0, y: 2, facing: 'right' }, karolar: [[0, 2], [1, 2], [3, 2], [4, 2], [1, 1], [2, 1], [3, 1]], kirik: [[2, 2]], nesne: [{ x: 4, y: 2, ad: 'kristal' }],
          soz: 'Bu karo kırık! Ona basma. Yukarıdan dolaş: yukarı, sağa, sağa, aşağı.',
          kod: [basla, ...oklar('RURRDR')],
          oyna: (s) => yuru(s, 'RURRDR'),
        },
      ],
    },
    // ------------------------------------------------ Okul öncesi Ünite 5
    oo5: {
      baslik: 'Tekrar et',
      sahneler: [
        {
          tema: 'col', kim: 'kodro', basla: { x: 1, y: 1, facing: 'right' }, nesne: [{ x: 4, y: 1, ad: 'kristal' }],
          soz: 'Bu mor blok tekrar bloğu. İçine bir ok koy, sayıyı seç. Ok o kadar çalışır!',
          kod: [basla, tekrarOk(3, [OK.R])],
          async oyna(s) { for (let i = 0; i < 3; i++) { s.yan(1); s.rozet(`${i + 1}`); await s.bekle(300); s.yan(2); await s.git('right'); } s.yan([]); s.rozet(''); s.poz('celebrate'); await s.bekle(1300); },
        },
        {
          tema: 'uzay', kim: 'orbi', basla: { x: 3, y: 0, facing: 'down' }, nesne: [{ x: 3, y: 1, ad: 'kristal' }, { x: 3, y: 3, ad: 'kristal' }],
          soz: 'Aşağı oku üç kere tekrarla. Yoldaki bütün kristalleri toplarsın!',
          kod: [basla, tekrarOk(3, [OK.D])],
          async oyna(s) { for (let i = 0; i < 3; i++) { s.yan(1); s.rozet(`${i + 1}`); await s.bekle(300); s.yan(2); await s.git('down'); } s.yan([]); s.rozet(''); s.poz('celebrate'); await s.bekle(1300); },
        },
      ],
    },
    // ------------------------------------------------ 1. sınıf Ünite 3
    b3: {
      baslik: 'Tekrarla',
      sahneler: [
        {
          tema: 'uzay', kim: 'orbi', basla: { x: 1, y: 1, facing: 'right' }, nesne: [{ x: 5, y: 1, ad: 'kristal' }],
          soz: 'Uzun yol için aynı bloğu dört kere dizdik. Çok uzun oldu!',
          kod: [basla, ...oklar('RRRR')],
          oyna: (s) => yuru(s, 'RRRR'),
        },
        {
          tema: 'uzay', kim: 'orbi', basla: { x: 1, y: 1, facing: 'right' }, nesne: [{ x: 5, y: 1, ad: 'kristal' }],
          soz: 'Tekrar bloğu içindekini seçtiğin sayı kadar yapar. Aynı yol, iki blok!',
          kod: [basla, tekrarOk(4, [OK.R])],
          async oyna(s) { for (let i = 0; i < 4; i++) { s.yan(1); s.rozet(`${i + 1}. kere`); await s.bekle(300); s.yan(2); await s.git('right'); } s.yan([]); s.rozet(''); s.poz('celebrate'); await s.bekle(1300); },
        },
        {
          tema: 'col', kim: 'kodro', basla: { x: 1, y: 0, facing: 'down' }, nesne: [{ x: 4, y: 3, ad: 'kristal' }],
          soz: 'L yolu için iki tekrar bloğu: önce aşağı oku üç kere, sonra sağ oku üç kere.',
          kod: [basla, tekrarOk(3, [OK.D]), tekrarOk(3, [OK.R])],
          async oyna(s) {
            for (let i = 0; i < 3; i++) { s.yan(1); s.rozet(`${i + 1}. kere`); await s.bekle(250); s.yan(2); await s.git('down'); }
            for (let i = 0; i < 3; i++) { s.yan(3); s.rozet(`${i + 1}. kere`); await s.bekle(250); s.yan(4); await s.git('right'); }
            s.yan([]); s.rozet(''); s.poz('celebrate'); await s.bekle(1300);
          },
        },
      ],
    },
    // ------------------------------------------------ 1. sınıf Ünite 9
    b9: {
      baslik: 'Olaylar',
      sahneler: [
        {
          tema: 'cayir', kim: 'kodro', basla: { x: 3, y: 2, facing: 'down' },
          soz: 'Bu blok bir olay bekler. KODRO’ya tıklayınca içindeki blok çalışır: zıpla!',
          kod: [OLAY('tik_kodro', 'kodro', [ZIPLA])],
          async oyna(s) { for (let i = 0; i < 2; i++) { await s.tikla(); s.yan(0); await s.bekle(150); s.yan(1); await s.zipla(); s.yan([]); await s.bekle(500); } s.poz('celebrate'); await s.bekle(1000); },
        },
        {
          tema: 'col', kim: 'kodro', basla: { x: 1, y: 1, facing: 'right' }, nesne: [{ x: 3, y: 1, ad: 'kristal' }, { x: 3, y: 2, ad: 'kristal' }],
          soz: 'Tuşlar da olaydır! Sağ ok tuşuna basınca sağa, aşağı ok tuşuna basınca aşağı gider.',
          kod: [OLAY('tus_sag', 'kodro', [OK.R]), '-', OLAY('tus_asagi', 'kodro', [OK.D])],
          async oyna(s) { for (const [id, n, y] of [['tus_sag', 0, 'right'], ['tus_sag', 0, 'right'], ['tus_asagi', 2, 'down']]) { await s.tus(Kodro.Olay.tusResmi(id)); s.yan([n, n + 1]); await s.git(y); s.yan([]); } s.poz('celebrate'); await s.bekle(1300); },
        },
        {
          tema: 'nebula', kim: 'orbi', basla: { x: 1, y: 2, facing: 'right' }, nesne: [{ x: 3, y: 2, ad: 'gem_peridot', sayi: 1, yigin: true }],
          soz: 'Bir olayın içine birden çok blok takabilirsin. ORBİ’ye bir kere tıkla: sağa, sağa gider, taşı toplar, zıplar!',
          kod: [OLAY('tik_orbi', 'orbi', [OK.R, OK.R, TOPLA, ZIPLA])],
          async oyna(s) { await s.tikla(); s.yan([0, 1]); await s.git('right'); s.yan([0, 2]); await s.git('right'); s.yan([0, 3]); await s.topla(); s.yan([0, 4]); await s.zipla(); s.yan([]); s.poz('celebrate'); await s.bekle(1300); },
        },
        {
          tema: 'ay', kim: 'orbi', basla: { x: 2, y: 1, facing: 'right' }, nesne: [{ x: 3, y: 1, ad: 'gem_ruby', sayi: 2, yigin: true }],
          soz: 'Önce blokları tak, sonra Çalıştır’a bas. Şimdi sıra sende: tuşlara bas ve oyna!',
          kod: [OLAY('tus_sag', 'orbi', [OK.R]), '-', OLAY('tus_bosluk', 'orbi', [TOPLA])],
          async oyna(s) { await s.tus(Kodro.Olay.tusResmi('tus_sag')); s.yan([0, 1]); await s.git('right'); s.yan([]); for (let i = 0; i < 2; i++) { await s.tus(Kodro.Olay.tusResmi('tus_bosluk')); s.yan([2, 3]); await s.topla(); s.yan([]); } s.poz('celebrate'); await s.bekle(1300); },
        },
      ],
    },
    // ------------------------------------------------ 1. sınıf Ünite 8
    b8: {
      baslik: 'Yol ustası',
      sahneler: [
        {
          tema: 'reaktor', kim: 'kodro', basla: { x: 1, y: 0, facing: 'right' }, duvar: [[4, 0], [5, 0], [1, 1], [2, 1], [4, 1], [5, 1], [1, 2], [2, 2]], nesne: [{ x: 5, y: 3, ad: 'kristal' }],
          soz: 'Uzun yolu parçalara ayır! Önce sağa iki adım, sonra aşağı üç adım, sonra yine sağa iki adım.',
          kod: [basla, tekrarOk(2, [OK.R]), tekrarOk(3, [OK.D]), tekrarOk(2, [OK.R])],
          async oyna(s) {
            for (const [k, n, y] of [[1, 2, 'right'], [3, 3, 'down'], [5, 2, 'right']]) for (let i = 0; i < n; i++) { s.yan(k); s.rozet(`${i + 1}. kere`); await s.bekle(220); s.yan(k + 1); await s.git(y); }
            s.yan([]); s.rozet(''); s.poz('celebrate'); await s.bekle(1300);
          },
        },
        {
          tema: 'sonbahar', kim: 'orbi', basla: { x: 0, y: 2, facing: 'right' }, nesne: [2, 4, 6].map((x) => ({ x, y: 1, ad: 'gem_ruby', sayi: 2, yigin: true })), duvar: [[1, 1], [3, 1], [5, 1]],
          soz: 'Her dalda iki taş var. Aynı hareket yeniden geliyor: sağ, sağ, yukarı, topla, topla, aşağı. Bu parçayı üç kere tekrarla!',
          kod: [basla, tekrarOk(3, [OK.R, OK.R, OK.U, TOPLA, TOPLA, OK.D])],
          async oyna(s) {
            for (let i = 0; i < 3; i++) { s.yan(1); s.rozet(`${i + 1}. kere`); await s.bekle(220); for (const [k, y] of [[2, 'right'], [3, 'right'], [4, 'up'], [5, 'topla'], [6, 'topla'], [7, 'down']]) { s.yan(k); if (y === 'topla') await s.topla(); else await s.git(y); } }
            s.yan([]); s.rozet(''); s.poz('celebrate'); await s.bekle(1300);
          },
        },
      ],
    },
    // ------------------------------------------------ 1. sınıf Ünite 7
    b7: {
      baslik: 'Topla ve tekrarla',
      sahneler: [
        {
          tema: 'guverte', kim: 'kodro', basla: { x: 1, y: 1, facing: 'right' }, nesne: [{ x: 4, y: 1, ad: 'gem_ruby', sayi: 1, yigin: true }],
          soz: 'Tekrarla taşın üstüne git. Taş kendiliğinden gelmez: sepetli topla bloğunu tak!',
          kod: [basla, tekrarOk(3, [OK.R]), TOPLA],
          async oyna(s) { for (let i = 0; i < 3; i++) { s.yan(1); s.rozet(`${i + 1}. kere`); await s.bekle(250); s.yan(2); await s.git('right'); } s.rozet(''); s.yan(3); await s.topla(); s.yan([]); s.poz('celebrate'); await s.bekle(1300); },
        },
        {
          tema: 'ay', kim: 'orbi', basla: { x: 2, y: 1, facing: 'right' }, nesne: [{ x: 3, y: 1, ad: 'gem_peridot', sayi: 4, yigin: true }],
          soz: 'Bu karoda dört taş var. Dört sepet dizmek yerine topla bloğunu tekrar bloğuna koy, dördü seç!',
          kod: [basla, OK.R, tekrarOk(4, [TOPLA])],
          async oyna(s) { s.yan(1); await s.git('right'); for (let i = 0; i < 4; i++) { s.yan(2); s.rozet(`${i + 1}`); await s.bekle(300); s.yan(3); await s.topla(); } s.yan([]); s.rozet(''); s.poz('celebrate'); await s.bekle(1300); },
        },
        {
          tema: 'cayir', kim: 'orbi', basla: { x: 1, y: 1, facing: 'right' }, nesne: [2, 3, 4].map((x) => ({ x, y: 1, ad: 'gem_ruby', sayi: 2, yigin: true })),
          soz: 'Her karoda iki taş var. Yürü, topla, topla! Bu üç bloğu birlikte tekrarla.',
          kod: [basla, tekrarOk(3, [OK.R, TOPLA, TOPLA])],
          async oyna(s) { for (let i = 0; i < 3; i++) { s.yan(1); s.rozet(`${i + 1}. kere`); await s.bekle(250); s.yan(2); await s.git('right'); s.yan(3); await s.topla(); s.yan(4); await s.topla(); } s.yan([]); s.rozet(''); s.poz('celebrate'); await s.bekle(1300); },
        },
      ],
    },
    // ------------------------------------------------ 1. sınıf Ünite 6
    b6: {
      baslik: 'Tekrarla çiz',
      sahneler: [
        {
          tema: 'uzay', kim: 'orbi', basla: { x: 1, y: 0, facing: 'right' }, cizgi: [[1, 0, 2, 0], [2, 0, 2, 1], [2, 1, 3, 1], [3, 1, 3, 2], [3, 2, 4, 2], [4, 2, 4, 3]],
          soz: 'Merdiveni oklarla çizerken aynı iki oku üç kere dizmiştik. Tekrar bloğuyla iki ok yeter: sağ ve aşağı, üç kere!',
          kod: [basla, tekrarOk(3, [OK.R, OK.D])],
          async oyna(s) { for (let i = 0; i < 3; i++) { s.yan(1); s.rozet(`${i + 1}. kere`); await s.bekle(300); s.yan(2); await s.git('right'); s.yan(3); await s.git('down'); } s.yan([]); s.rozet(''); s.poz('celebrate'); await s.bekle(1300); },
        },
        {
          tema: 'nebula', kim: 'orbi', basla: { x: 0, y: 1, facing: 'right' }, cizgi: [[0, 1, 1, 1], [2, 1, 3, 1], [4, 1, 5, 1]],
          soz: 'Kesik çizgi de bir tekrar! Çiz, sağa git, atla, sağa git. Bu dört bloğu üç kere tekrarla.',
          kod: [basla, tekrarOk(3, [CIZ, OK.R, ATLA, OK.R])],
          async oyna(s) {
            for (let i = 0; i < 3; i++) {
              s.yan(1); s.rozet(`${i + 1}. kere`); await s.bekle(250);
              s.yan(2); await s.kalem(true); s.yan(3); await s.git('right');
              s.yan(4); await s.kalem(false); s.yan(5); await s.git('right');
            }
            s.yan([]); s.rozet(''); s.poz('celebrate'); await s.bekle(1300);
          },
        },
      ],
    },
    // ------------------------------------------------ 1. sınıf Ünite 5
    b5: {
      baslik: 'ORBİ çiziyor',
      sahneler: [
        {
          tema: 'nebula', kim: 'orbi', basla: { x: 1, y: 1, facing: 'right' }, cizgi: [[1, 1, 2, 1], [2, 1, 3, 1], [3, 1, 4, 1]],
          soz: 'ORBİ yürürken arkasında çizgi bırakır. Her ok bir kare çizer. Kesik çizgiyi say: üç kare, üç sağ ok!',
          kod: [basla, ...oklar('RRR')],
          oyna: (s) => yuru(s, 'RRR'),
        },
        {
          tema: 'col', kim: 'orbi', basla: { x: 1, y: 0, facing: 'right' }, cizgi: [[1, 0, 2, 0], [2, 0, 3, 0], [4, 2, 3, 2], [3, 2, 2, 2]],
          soz: 'Kalemli blok çizer, zıplayan blok çizmeden gider. Önce çiz, sonra atla, sonra yine çiz: iki ayrı çizgi!',
          kod: [basla, ...oklar('RR'), ATLA, ...oklar('RDD'), CIZ, ...oklar('LL')],
          async oyna(s) {
            const adim = ['right', 'right', 'atla', 'right', 'down', 'down', 'ciz', 'left', 'left'];
            for (let i = 0; i < adim.length; i++) { s.yan(i + 1); if (adim[i] === 'atla') await s.kalem(false); else if (adim[i] === 'ciz') await s.kalem(true); else await s.git(adim[i]); }
            s.yan([]); s.poz('celebrate'); await s.bekle(1300);
          },
        },
        {
          tema: 'uzay', kim: 'orbi', basla: { x: 1, y: 0, facing: 'right' }, cizgi: [[1, 0, 2, 0, '#ff4d4f'], [2, 0, 3, 0, '#ff4d4f'], [3, 0, 3, 1, '#2f8cff'], [3, 1, 3, 2, '#2f8cff']],
          soz: 'Boya damlası kalemin rengini değiştirir. Kırmızı damla, iki sağ ok; mavi damla, iki aşağı ok.',
          kod: [basla, BOYA('#ff4d4f'), ...oklar('RR'), BOYA('#2f8cff'), ...oklar('DD')],
          async oyna(s) {
            s.yan(1); await s.renk('#ff4d4f'); s.yan(2); await s.git('right'); s.yan(3); await s.git('right');
            s.yan(4); await s.renk('#2f8cff'); s.yan(5); await s.git('down'); s.yan(6); await s.git('down');
            s.yan([]); s.poz('celebrate'); await s.bekle(1300);
          },
        },
      ],
    },
    // ------------------------------------------------ 1. sınıf Ünite 4
    b4: {
      baslik: 'Usta tekrarlar',
      sahneler: [
        {
          tema: 'reaktor', kim: 'kodro', basla: { x: 1, y: 0, facing: 'right' }, nesne: [{ x: 4, y: 3, ad: 'kristal' }],
          soz: 'Merdiven: sağ ok ve aşağı ok birlikte tekrarlanır. Tekrar bloğunun içine iki blok koyabilirsin!',
          kod: [basla, tekrarOk(3, [OK.R, OK.D])],
          async oyna(s) { for (let i = 0; i < 3; i++) { s.yan(1); s.rozet(`${i + 1}. kere`); await s.bekle(300); s.yan(2); await s.git('right'); s.yan(3); await s.git('down'); } s.yan([]); s.rozet(''); s.poz('celebrate'); await s.bekle(1300); },
        },
        {
          tema: 'uzay', kim: 'orbi', basla: { x: 1, y: 1, facing: 'right' }, nesne: [{ x: 6, y: 2, ad: 'kristal' }],
          soz: 'Tekrar bloklarını art arda da dizebilirsin: sağa üç kere, bir kere aşağı, sonra yine sağa iki kere.',
          kod: [basla, tekrarOk(3, [OK.R]), OK.D, tekrarOk(2, [OK.R])],
          async oyna(s) {
            for (let i = 0; i < 3; i++) { s.yan(1); s.rozet(`${i + 1}. kere`); await s.bekle(250); s.yan(2); await s.git('right'); }
            s.rozet(''); s.yan(3); await s.git('down');
            for (let i = 0; i < 2; i++) { s.yan(4); s.rozet(`${i + 1}. kere`); await s.bekle(250); s.yan(5); await s.git('right'); }
            s.rozet('');
            s.yan([]); s.poz('celebrate'); await s.bekle(1300);
          },
        },
      ],
    },
    // ------------------------------------------------ 3. sınıf Ünite 9
    ders9: {
      baslik: 'Koşu oyunu nasıl kodlanır?',
      sahneler: [
        {
          soz: 'Oyunlar OLAYLARLA çalışır. Boşluğa basılınca o olayın içindeki bloklar çalışır: senin yazacağın "zıpla" fonksiyonu.',
          kod: [olay('boşluğa basılınca', [{ t: 'zıpla ( )', c: 'fonksiyon' }])],
          async oyna(s) {
            const k = kosuKur(s);
            for (let i = 0; i < 2; i++) {
              kay(k, 2200); await s.bekle(1150);
              s.yan([0, 1]); zipla(k); await s.bekle(1050); s.yan([]);
            }
            s.soz('Zıplamak = zıplama gücünü 11 yapmak. Yer çekimi onu her karede azaltır, KODRO önce yükselir sonra iner.'); await s.bekle(1200);
          },
        },
        {
          soz: 'Oyun saniyede 60 kare çizer. "her karede" içindeki fonksiyonlar her karede yeniden çalışır.',
          kod: [olay('her karede', [{ t: 'engelleri kaydır ( )', c: 'fonksiyon' }, { t: 'yer çekimi ( )', c: 'fonksiyon' }])],
          async oyna(s) {
            const k = kosuKur(s);
            k.tus.remove();
            kay(k, 2400);
            for (let i = 1; i <= 60; i++) { s.yan([0, 1]); s.rozet(`kare ${i}`); await s.bekle(40); }
            await s.bekle(400); s.yan([]); s.rozet('');
            s.soz('Her engelin x’i her karede "hız" kadar azalınca engeller akıyormuş gibi görünür.'); await s.bekle(1500);
          },
        },
        {
          soz: 'KODRO bir engeli geçince "puan" değişkeni 1 artar. Engele değerse oyun biter.',
          kod: [olay('engel geçilince', [{ t: 'puan [1] göre değiştir', c: 'degisken' }]), olay('her karede', [{ t: 'eğer engele değiyor mu? ise', c: 'kosul' }, { t: 'oyunu bitir', c: 'kosul' }])],
          async oyna(s) {
            const k = kosuKur(s);
            for (let i = 1; i <= 3; i++) {
              kay(k, 2000); await s.bekle(1000); zipla(k); await s.bekle(900);
              s.yan([0, 1]); k.puan.textContent = `Puan: ${i}`; Kodro.Sound.collect(); await s.bekle(500); s.yan([]);
            }
            s.soz('Olayları birleştirince oyunun kendisi ortaya çıkar!'); await s.bekle(1300);
          },
        },
        {
          soz: 'Havadan gelen engelin üstünden zıplanmaz. Aşağı ok basılıyken KODRO’nun boyu 50 olur, altından geçer.',
          kod: [olay('her karede', [{ t: 'eğer aşağı ok basılı mı? ise boy [50] ayarla', c: 'kosul' }]), olay('engel geçilince', [{ t: 'hızlan ( )', c: 'fonksiyon' }, { t: 'eğer hız < 10 ise hız [0.5] göre değiştir', c: 'kosul' }])],
          async oyna(s) {
            const k = kosuKur(s);
            k.kutuk.style.cssText += ';bottom:118px;width:56px;height:30px;background:#ff9a3d;border-radius:10px';
            k.tus.textContent = '⬇ aşağı ok';
            const hizEl = document.createElement('div');
            hizEl.style.cssText = 'position:absolute;left:16px;bottom:64px;padding:2px 10px;border-radius:8px;background:rgba(22,34,63,.8);color:#fff;font-size:15px';
            k.b.appendChild(hizEl);
            let hiz = 4;
            for (let i = 0; i < 3; i++) {
              hizEl.textContent = `Hız: ${hiz}`;
              const sure = 2400 - i * 500;
              kay(k, sure); await s.bekle(sure * 0.42);
              s.yan([0, 1]); k.tus.animate([{ background: '#ffc83d' }, { background: '#fff' }], { duration: 500 });
              k.kukla.animate([{ transform: 'none' }, { transform: 'scale(1.15,.58)', offset: 0.15 }, { transform: 'scale(1.15,.58)', offset: 0.85 }, { transform: 'none' }], { duration: sure * 0.4, easing: 'ease-out' });
              await s.bekle(sure * 0.45); s.yan([2, 3, 4]); hiz += 0.5; Kodro.Sound.collect(); await s.bekle(400); s.yan([]);
            }
            hizEl.textContent = `Hız: ${hiz}`;
            s.soz('"hızlan" fonksiyonu her engelde hızı biraz artırır; 10’a gelince durur. Oyun yavaş yavaş zorlaşır!'); await s.bekle(1500);
          },
        },
        {
          // Ustalık bölümleri: zamanlayıcı değişkeniyle gece-gündüz, ikili engel
          soz: 'Ustalık: "zaman" değişkeni her karede 1 artar. Zaman "gün süresi"ni geçince gökyüzü değişir ve zaman yeniden 0 olur.',
          kod: [olay('her karede', [{ t: 'gün döngüsü ( )', c: 'fonksiyon' }]), { t: 'zaman [1] göre değiştir', c: 'degisken' }, { t: 'eğer zaman > gün süresi ise', c: 'kosul' }, { t: 'gökyüzünü değiştir · zaman [0] ayarla', c: 'kosul' }],
          async oyna(s) {
            const k = kosuKur(s);
            k.tus.remove();
            const gece = document.createElement('div');
            gece.style.cssText = 'position:absolute;inset:0;background:radial-gradient(2px 2px at 20% 20%,#fff 99%,transparent),radial-gradient(2px 2px at 70% 30%,#fff 99%,transparent),radial-gradient(1.6px 1.6px at 45% 12%,#fff 99%,transparent),linear-gradient(#0b1533,#2b3f73);opacity:0;pointer-events:none';
            k.b.insertBefore(gece, k.b.children[1]);
            const sayac = document.createElement('div');
            sayac.style.cssText = 'position:absolute;left:16px;top:14px;padding:4px 12px;border-radius:10px;background:#fff;border:3px solid #16223f;color:#16223f;font-size:16px';
            k.b.appendChild(sayac);
            k.kutuk.style.width = '72px'; // ikili engel: yan yana iki kutu
            k.kutuk.style.background = 'repeating-linear-gradient(90deg,#a8683a 0 33px,#16223f 33px 36px)';
            let gecemi = false;
            for (let tur = 0; tur < 2; tur++) {
              kay(k, 2600);
              for (let z = 0; z <= 60; z += 4) { sayac.textContent = `zaman: ${z}`; s.yan(z < 60 ? [1] : [2]); await s.bekle(70); if (z === 28) zipla(k); }
              s.yan([3]); gecemi = !gecemi;
              gece.animate([{ opacity: gecemi ? 0 : 1 }, { opacity: gecemi ? 1 : 0 }], { duration: 900, fill: 'forwards' });
              sayac.textContent = 'zaman: 0'; await s.bekle(1100); s.yan([]);
            }
            s.soz('Gün süresini rastgele seçersen gece her oyunda başka zaman gelir. Yan yana iki engel gelirse erken zıpla!'); await s.bekle(1600);
          },
        },
      ],
    },
    // ------------------------------------------------ 3. sınıf Ünite 10
    ders10: {
      baslik: 'ORBİ nasıl uçar?',
      sahneler: [
        {
          soz: 'Yer çekimi her karede süzülme gücünü azaltır, ORBİ düşer. Tıklayınca "süzül" süzülme gücünü 7 yapar, ORBİ yükselir.',
          kod: [olay('her karede', [{ t: 'yer çekimi ( )', c: 'fonksiyon' }]), olay('ekrana tıklanınca', [{ t: 'süzül ( )', c: 'fonksiyon' }]), { t: 'lazer izini aç', c: 'lazer' }],
          async oyna(s) {
            const yol = [[30, 90], [90, 150], [120, 110], [190, 170], [220, 120], [290, 175], [320, 120], [400, 150]];
            const nk = yol.map(([x, y]) => `${x},${y}`).join(' ');
            const b = s.buyuk(`<div style="position:absolute;inset:0;background:linear-gradient(#0a1236,#2d2a7e)"></div>
              <svg viewBox="0 0 448 256" style="position:absolute;inset:0;width:100%;height:100%">
                <rect x="150" y="0" width="34" height="70" fill="#8fe3ff" stroke="#16223f" stroke-width="3"/><rect x="150" y="200" width="34" height="56" fill="#8fe3ff" stroke="#16223f" stroke-width="3"/>
                <rect x="260" y="0" width="34" height="90" fill="#8fe3ff" stroke="#16223f" stroke-width="3"/><rect x="260" y="230" width="34" height="26" fill="#8fe3ff" stroke="#16223f" stroke-width="3"/>
                <polyline class="iz" points="${nk}" fill="none" stroke="#35e0ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" style="filter:drop-shadow(0 0 6px #35e0ff)"/>
              </svg><div class="orb" style="position:absolute;left:0;top:0;width:64px;height:64px">${Kodro.puppetSVG('orbi', 'side', 'happy')}</div>`);
            b.style.display = 'block';
            const orb = b.querySelector('.orb'), iz = b.querySelector('.iz');
            const sure = 4200;
            orb.animate(yol.map(([x, y]) => ({ transform: `translate(${x - 32}px,${y - 36}px)` })), { duration: sure, easing: 'linear', fill: 'forwards' });
            iz.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: sure, easing: 'linear', fill: 'forwards' });
            for (let i = 0; i < yol.length - 1; i++) { s.yan(yol[i + 1][1] < yol[i][1] ? [2, 3] : [0, 1]); await s.bekle(sure / (yol.length - 1)); }
            s.yan(4); s.soz('Lazer izi de ORBİ’nin uçtuğu yolu çizer. Haydi kendi oyununu kodla!'); await s.bekle(1500);
          },
        },
        {
          soz: 'Her yeni sütunda zar atılır: boşluk bazen yukarıda, bazen aşağıda olur. İşte rastgele sayı!',
          kod: [olay('yeni engel oluşunca', [{ t: 'boşluk yüksekliğini ayarla [rastgele 140–260]', c: 'hareket' }])],
          async oyna(s) {
            const b = s.buyuk('<div style="position:absolute;inset:0;background:linear-gradient(#0a1236,#2d2a7e)"></div><div class="zar" style="position:absolute;left:18px;top:14px;width:46px;height:46px;border-radius:10px;background:#fff;border:3px solid #16223f;display:grid;place-items:center;font-size:22px;color:#16223f">?</div>');
            b.style.display = 'block';
            const zar = b.querySelector('.zar');
            for (const [i, g] of [[0, 90], [1, 170], [2, 60], [3, 140]]) {
              s.yan([0, 1]);
              for (let r = 0; r < 6; r++) { zar.textContent = 110 + ((r * 47 + i * 31) % 180); await s.bekle(70); }
              zar.textContent = 290 - g;
              const x = 110 + i * 85, ac = 80;
              b.insertAdjacentHTML('beforeend', `<div style="position:absolute;left:${x}px;top:0;width:30px;height:${g - ac / 2}px;background:#8fe3ff;border:3px solid #16223f;border-top:0"></div><div style="position:absolute;left:${x}px;top:${g + ac / 2}px;width:30px;bottom:0;background:#8fe3ff;border:3px solid #16223f;border-bottom:0"></div>`);
              Kodro.Sound.collect(); await s.bekle(600); s.yan([]);
            }
            s.soz('Her oyun farklı olur; ORBİ’yi yukarı aşağı uçurman gerekir!'); await s.bekle(1500);
          },
        },
      ],
    },
  });
})();
