// fare-sertifika.js — Fare Okulu, Klavye Okulu ve Oyun Atölyesi sertifikaları (A4 yatay).
// İki çeşit: 'yildizli' (her oyunun yıldızlarıyla) ve 'sade'.
// Süsler SVG olarak çizilip tuvale basılıyor, yazılar tuvalde Baloo 2 ile
// yazılıyor. Çerçeve, sağ alttaki farenin kablosudur.
window.Kodro = window.Kodro || {};
Kodro.FareSertifika = (function () {
  const W = 1485, H = 1050, O = '#16223f', F = '"Baloo 2", "Segoe UI", sans-serif';
  const koy = (s, x, y, w, h) => s.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" overflow="visible" `);
  const onbellek = {};

  function resimYap(src) {
    return new Promise((tamam, hata) => { const i = new Image(); i.onload = () => tamam(i); i.onerror = hata; i.src = src; });
  }

  // Yıldızlı sertifikada oyun kutularının yeri: farede 5+5, klavyede 4+4
  const yer = (b, i) => {
    if (b.okul === 'oyun') return [372 + i * 380, 650];
    const s = b.okul === 'klavye' ? 4 : 5; return [398 + (i % s) * (s === 4 ? 172 : 166), 640 + Math.floor(i / s) * 106];
  };
  // Oyun Atölyesi: sağ alttaki süs küçük bir oyun ekranı (KODRO kütüğün üstünden zıplıyor)
  const oyunEkrani = () => `<svg viewBox="0 0 300 190"><rect x="5" y="5" width="290" height="180" rx="22" fill="#7fcdfb" stroke="${O}" stroke-width="8"/><circle cx="240" cy="48" r="20" fill="#ffe27a"/><path d="M9 130Q80 100 150 122T291 112V181H9Z" fill="#8fd26f"/><path d="M9 146H291V160Q291 181 270 181H30Q9 181 9 160Z" fill="#c98b4f"/><path d="M9 146H291" stroke="#5fb83e" stroke-width="9"/><rect x="190" y="112" width="34" height="34" rx="6" fill="#a8683a" stroke="${O}" stroke-width="5"/><ellipse cx="207" cy="112" rx="17" ry="6" fill="#e3b07a" stroke="${O}" stroke-width="5"/><path d="M70 120Q130 40 190 80" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="4 12" stroke-linecap="round"/>${koy(Kodro.puppetSVG('kodro', 'side', 'happy'), 104, 22, 92, 92)}<rect x="226" y="16" width="56" height="24" rx="8" fill="${O}" opacity=".8"/><text x="254" y="34" font-family="Arial" font-weight="700" font-size="16" fill="#ffd24a" text-anchor="middle">10</text></svg>`;

  function zemin(b) {
    const y = b.tur === 'yildizli', kl = b.okul === 'klavye', oy = b.okul === 'oyun';
    const [arka, tepe, tepe2] = oy ? (y ? ['#b9e3ff', '#4f9be8', '#7ab8f2'] : ['#c9f0d6', '#47b06b', '#6cc98b']) : kl ? (y ? ['#cdbcf7', '#8f6fe0', '#a98cf0'] : ['#ffd0c4', '#f07a5e', '#f79a80']) : y ? ['#ffd86b', '#f7b93c', '#ffc94f'] : ['#a9e1ff', '#5fbf52', '#7cd062'];
    const fare = b.fare.replace(/<g class="oklar[\s\S]*?<\/g>/g, '').replace(/class="tus f-sol"/, 'fill="#ffc83d"').replace(/class="tus f-sag"/, 'fill="#fff"').replace(/class="teker"/, 'fill="#a9bcdd"').replace(/<path class="tus"[^>]*>/, '').replace(/<path d="M74 48V20[^>]*>/, '');
    const kablo = 'M1330 806C1322 730 1443 770 1443 670V112A70 70 0 0 0 1373 42H112A70 70 0 0 0 42 112V938A70 70 0 0 0 112 1008H1150';
    const kupon = y ? b.etkinlikler.map((e, i) => {
      const [x, yy] = yer(b, i);
      if (oy) return `<rect x="${x}" y="${yy}" width="350" height="110" rx="22" fill="#eaf5ff" stroke="#8fc2f0" stroke-width="3"/>${koy(e.ikon, x + 12, yy + 12, 115, 86)}<circle cx="${x + 316}" cy="${yy + 55}" r="18" fill="#38c463" stroke="${O}" stroke-width="3"/><path d="M${x + 306} ${yy + 55}l7 7 13-14" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
      return `<rect x="${x}" y="${yy}" width="156" height="94" rx="20" fill="#fff6da" stroke="#f0c552" stroke-width="3"/>${koy(e.ikon, x + 6, yy + 18, 54, 58)}${[0, 1, 2].map((j) => koy(b.yildiz, x + 62 + j * 29, yy + 46, 28, 28)).join('')}`;
    }).join('') : '';
    const kod = Kodro.puppetSVG('kodro', 'front', 'celebrate'), orb = Kodro.puppetSVG('orbi', 'front', 'celebrate');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 2}" height="${H * 2}">
      <rect width="${W}" height="${H}" fill="${arka}"/>
      <path d="M0 880Q360 740 800 860T${W} 800V${H}H0Z" fill="${tepe2}"/><path d="M0 960Q480 860 ${W} 950V${H}H0Z" fill="${tepe}"/>
      <rect x="42" y="42" width="1401" height="966" rx="70" fill="#fffdf6"/>
      <path d="${kablo}" fill="none" stroke="${O}" stroke-width="22" stroke-linecap="round"/><path d="${kablo}" fill="none" stroke="#f04d3e" stroke-width="11" stroke-linecap="round"/>
      <rect x="1140" y="986" width="52" height="44" rx="8" fill="#dfe8f8" stroke="${O}" stroke-width="5"/><rect x="1192" y="995" width="28" height="26" fill="#a9bcdd" stroke="${O}" stroke-width="5"/>
      ${kupon}
      ${y ? koy(kod, 66, 640, 340, 340) : koy(kod, 70, 560, 420, 420)}
      ${y ? koy(orb, kl ? 1212 : 1180, kl ? 66 : 80, kl ? 180 : 210, kl ? 180 : 210) : koy(orb, 1192, 72, 205, 205)}
      ${oy ? `<g transform="rotate(-6 1270 860)">${koy(oyunEkrani(), 1166, 800, 250, 158)}</g>` : kl ? `<g transform="rotate(-5 1260 860)">${koy(Kodro.klavyeSVG(), 1112, 782, 300, 150)}</g>` : `<g transform="rotate(8 1320 880)">${koy(fare, 1236, 748, 170, 237)}</g>`}</svg>`;
  }

  // Türkçe adları satıra sığdır: uzunsa yazı küçülür
  function sigdir(x, metin, boy, en, kalin) {
    do { x.font = `${kalin} ${boy}px ${F}`; boy -= 2; } while (boy > 14 && x.measureText(metin).width > en);
  }

  async function ciz(cv, b) {
    await Promise.all([600, 800].map((k) => document.fonts.load(`${k} 60px "Baloo 2"`, 'Aşğİı')));
    const z = await (onbellek[b.okul + b.tur] = onbellek[b.okul + b.tur] || resimYap(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(zemin(b))}`));
    const logo = await (onbellek.logo = onbellek.logo || resimYap(window.KODRO_LOGO));
    const x = cv.getContext('2d'), s = cv.width / W, y = b.tur === 'yildizli', kl = b.okul === 'klavye';
    x.setTransform(s, 0, 0, s, 0, 0);
    x.drawImage(z, 0, 0, W, H);
    const lw = y ? 250 : 290;
    x.drawImage(logo, W / 2 - lw / 2, 74, lw, lw * window.KODRO_LOGO_ORAN);
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const yaz = (m, px, py, boy, renk, kalin = 600, en = 1000) => { sigdir(x, m, boy, en, kalin); x.fillStyle = renk; x.fillText(m, px, py); };
    const t = y ? 300 : 345;
    const oy = b.okul === 'oyun', vurgu = oy ? '#1f6fc4' : kl ? '#6a45c9' : '#f04d3e';
    yaz(oy ? 'Oyun Atölyesi Sertifikası' : kl ? 'Klavye Ustası Sertifikası' : 'Fare Ustası Sertifikası', W / 2, t, y ? 88 : 98, vurgu, 800, 980);
    yaz('Bu sertifikanın sahibi', W / 2, t + 58, 32, '#4b5f86');
    if (b.ad) yaz(b.ad, W / 2, t + 158, 92, '#194779', 800, 900); else yaz('Öğrencinin adı', W / 2, t + 158, 80, 'rgba(25,71,121,.22)', 800);
    x.strokeStyle = '#ffc83d'; x.lineWidth = 7; x.lineCap = 'round'; x.setLineDash([1, 16]);
    x.beginPath(); x.moveTo(W / 2 - 440, t + 190); x.lineTo(W / 2 + 440, t + 190); x.stroke(); x.setLineDash([]);
    const mx = y ? W / 2 + (kl ? 0 : 66) : W / 2 + (kl ? 44 : 108);
    if (y) {
      const n = b.etkinlikler.length;
      yaz(oy ? 'Oyun Atölyesi’nde iki oyunu kendisi kodladı ve oynadı!' : `${kl ? 'Klavye' : 'Fare'} Okulu’ndaki ${n} oyunu bitirdi, ${n * 3} yıldızın hepsini topladı!`, W / 2, t + 250, 37, O, 600, 1180);
      yaz('KODRO ve ORBİ seni kutluyor!', W / 2, t + 297, 34, O);
      b.etkinlikler.forEach((e, i) => (oy ? (yaz(e.ad, yer(b, i)[0] + 214, yer(b, i)[1] + 50, 32, O, 800, 150), yaz('tamamlandı', yer(b, i)[0] + 214, yer(b, i)[1] + 84, 22, '#4b5f86', 600, 150)) : yaz(e.ad, yer(b, i)[0] + 106, yer(b, i)[1] + 36, 23, O, 600, 86)));
    } else {
      yaz(oy ? 'KODRO Koşu ve ORBİ Uçuş oyunlarını kodladı.' : `${kl ? 'Klavye' : 'Fare'} Okulu’nu başarıyla bitirdi.`, mx + (kl ? 48 : 0), t + 262, 44, O);
      yaz(oy ? 'Artık olaylar, yer çekimi ve puanla kendi oyununu yapıyor.' : kl ? 'Artık harfleri buluyor, siliyor ve kelimeler yazıyor.' : 'Artık fareyi gezdiriyor, tıklıyor, taşıyor ve çiziyor.', mx + (kl ? 62 : 0), t + 320, 38, O, 600, kl ? 800 : 860);
      yaz('KODRO ve ORBİ seni kutluyor!', mx + (kl ? 48 : 0), t + 392, 44, vurgu, 800);
    }
    const iy = y ? 930 : 900;
    [[b.tarih, 'Tarih', mx - (kl ? 172 : 190)], [b.ogretmen, 'Öğretmen', mx + (kl ? 172 : 190)]].forEach(([d, ad, px]) => {
      if (d) yaz(d, px, iy - 12, 32, '#194779', 600, 320);
      x.strokeStyle = '#a9bcdd'; x.lineWidth = 4; x.beginPath(); x.moveTo(px - (kl ? 145 : 160), iy); x.lineTo(px + (kl ? 145 : 160), iy); x.stroke();
      yaz(ad, px, iy + 34, 25, '#4b5f86');
    });
    return cv;
  }

  async function sayfa(b) {
    const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; // A4'te ~250 dpi
    await ciz(cv, b);
    return cv.toDataURL('image/jpeg', 0.92);
  }
  const ara = () => new Promise((r) => setTimeout(r, 0));

  async function pdf(liste, ilerle) {
    const d = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    for (let i = 0; i < liste.length; i++) {
      ilerle(i + 1); await ara();
      if (i) d.addPage();
      d.addImage(await sayfa(liste[i]), 'JPEG', 0, 0, 297, 210);
    }
    const ad = liste.length > 1 ? 'Sinif' : liste[0].ad.replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '_');
    d.save(`${ad}_${{ klavye: 'Klavye_Ustasi', oyun: 'Oyun_Atolyesi', fare: 'Fare_Ustasi' }[liste[0].okul] || 'Fare_Ustasi'}_${liste[0].tur === 'sade' ? 'Sade' : 'Yildizli'}.pdf`);
  }

  async function yazdir(liste, ilerle) {
    let k = document.getElementById('yazdir');
    if (!k) { k = document.createElement('div'); k.id = 'yazdir'; document.body.appendChild(k); }
    k.innerHTML = '';
    for (let i = 0; i < liste.length; i++) {
      ilerle(i + 1); await ara();
      const r = await resimYap(await sayfa(liste[i])); k.appendChild(r);
    }
    window.print();
  }
  return { ciz, pdf, yazdir };
})();
