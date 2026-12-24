// dunya-harita.js — tam ekran düz dünya haritası (canvas): uçuş, yakınlaşma,
// ülke boyama, yer işareti ve gezilen rota. Veri: js/data/dunya-haritasi.js
window.Kodro = window.Kodro || {};
Kodro.DunyaHarita = function (tuval, katman) {
  const H = Kodro.dunyaHaritasi, c = tuval.getContext('2d'), sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RENK = { Avrupa: '#f6cf6b', Asya: '#f3a878', Afrika: '#b9d27c', 'Kuzey Amerika': '#8fd0b5', 'Güney Amerika': '#e3a3bd', Okyanusya: '#b9a7e2', '': '#d9d5c8' };
  const EK_AD = { gl: 'Grönland', eh: 'Batı Sahra', tw: 'Tayvan', pr: 'Porto Riko', nc: 'Yeni Kaledonya' };
  const AD = Object.fromEntries(Kodro.ulkeler.map((u) => [u.kod, { us: 'ABD', gb: 'Birleşik Krallık', ae: 'BAE', cd: 'DR Kongo', cg: 'Kongo', cf: 'Orta Afrika Cum.', kktc: 'KKTC', cy: 'Güney Kıbrıs', nr: 'Nauru' }[u.kod] || u.ad]).concat(Object.entries(EK_AD)));
  const kodlar = Object.keys(H.ince), kaba = {}, ince = {}, kutu = {};
  kodlar.forEach((k) => {
    kaba[k] = new Path2D(H.kaba[k]);
    // Kutu: bağıl yoldan (ekranda olmayan ülkeyi hiç çizmemek için)
    let x = 0, y = 0; const b = [1e9, 1e9, -1e9, -1e9];
    for (const p of H.kaba[k].split('M').slice(1)) { const s = (p.match(/-?\d+/g) || []).map(Number); x = s[0]; y = s[1]; for (let i = 0; i < s.length; i += 2) { if (i) { x += s[i]; y += s[i + 1]; } b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } }
    kutu[k] = b.map((v) => v / 10);
  });
  const inceYol = (k) => ince[k] || (ince[k] = new Path2D(H.ince[k]));
  const kure = new Path2D(H.sinir), izgara = new Path2D(H.izgara), buz = new Path2D(H.antarktika);
  let en = 0, boy = 0, dpr = 1, g = { x: 1000, y: 470, w: 2100 }, bos = [0, 0, 0, 0], secili = null, parlak = 0, rota = [], cizilen = 0, etiketli = false, anim = 0, kalemler = [];

  function boyutla() {
    dpr = Math.min(2, devicePixelRatio || 1); en = innerWidth; boy = innerHeight;
    tuval.width = en * dpr; tuval.height = boy * dpr; ciz();
  }
  const olcek = () => en / g.w;
  // Harita → ekran (boş alanın ortası bakış noktasıdır; bos: üst, sağ, alt, sol)
  const ekran = (p) => { const s = olcek(); return [(en + bos[3] - bos[1]) / 2 + (p[0] - g.x) * s, (boy + bos[0] - bos[2]) / 2 + (p[1] - g.y) * s]; };
  function yay(a, b) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - d * .22 - 2]; }
  const nokta = (a, m, b, t) => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * m[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * m[1] + t * t * b[1]];

  // Seçili ülke varken diğerleri krem rengine yaklaşır
  const soluk = (h, t) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), w = [246, 240, 222]; return `rgb(${v.map((x, i) => Math.round(x + (w[i] - x) * t)).join(',')})`; };
  function ciz() {
    const s = olcek(), [ox, oy] = ekran([0, 0]), ayrinti = !anim && g.w < 900 || g.w < 260;
    const alan = (b) => b[2] * s + ox > -4 && b[0] * s + ox < en + 4 && b[3] * s + oy > -4 && b[1] * s + oy < boy + 4;
    const olc = (k) => c.setTransform(dpr * s / k, 0, 0, dpr * s / k, dpr * ox, dpr * oy);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0f659c'; c.fillRect(0, 0, tuval.width, tuval.height);
    olc(1); c.fillStyle = '#2189c4'; c.fill(kure); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1 / s; c.stroke(izgara);
    c.fillStyle = '#eef6fa'; c.fill(buz);
    c.lineJoin = 'round';
    const boya = (k, renk, cizgi, kalin) => {
      const d = ayrinti ? 100 : 10, y = ayrinti ? inceYol(k) : kaba[k];
      olc(d); c.fillStyle = renk; c.fill(y); c.strokeStyle = cizgi; c.lineWidth = kalin * d / s; c.stroke(y);
    };
    c.globalAlpha = 1;
    kodlar.forEach((k) => { if (k !== secili && alan(kutu[k])) boya(k, soluk(RENK[H.kita[k] || ''], .62 * parlak), parlak ? '#a9b7bd' : '#fff', g.w < 700 ? 1.2 : .6); });
    if (secili && H.ince[secili]) {
      if (parlak) { c.save(); c.shadowColor = 'rgba(5,30,55,.55)'; c.shadowBlur = 18 * dpr * parlak; boya(secili, '#ff5a3c', '#fff', 1); c.restore(); }
      boya(secili, parlak ? '#ff5a3c' : RENK[H.kita[secili] || ''], '#fff', .6 + 2.400 * parlak);
    }
    if (etiketli) etiketle(s);
    // Gezilen rota
    if (rota.length > 1) {
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round'; c.setLineDash([2, 9]);
      const tam = Math.floor(cizilen);
      for (let i = secili ? rota.length - 2 : 0; i < rota.length - 1 && i <= tam; i++) {
        const t = i < tam ? 1 : cizilen - tam; if (!t) break;
        const a = rota[i], b = rota[i + 1], m = yay(a, b); c.beginPath(); c.moveTo(...ekran(a));
        for (let j = 1; j <= 30; j++) c.lineTo(...ekran(nokta(a, m, b, t * j / 30))); c.stroke();
      }
      c.setLineDash([]);
      rota.forEach((p, i) => { if (i > cizilen + .001 || (secili && i < rota.length - 2)) return; const [x, y] = ekran(p); c.beginPath(); c.arc(x, y, 5, 0, 7); c.fillStyle = '#ffd23f'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#0d2b45'; c.stroke(); });
    }
    kalemler.forEach((k) => { const [x, y] = ekran(k.p); k.el.style.transform = `translate(${x}px,${y}px)`; });
  }
  function etiketle(s) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 3.5; c.lineJoin = 'round';
    Object.entries(H.etiket).forEach(([k, [x, y, w]]) => {
      if (k === secili || !AD[k]) return;
      const px = w * s, [ex, ey] = ekran([x, y]); if (px < 34 || ex < -60 || ex > en + 60 || ey < -20 || ey > boy + 20) return;
      const b = Math.min(20, Math.max(12, px / 9)); c.font = `600 ${b}px 'Baloo 2','Segoe UI',sans-serif`;
      if (c.measureText(AD[k]).width > px * .96) return;
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.strokeText(AD[k], ex, ey); c.fillStyle = '#0d2b45'; c.fillText(AD[k], ex, ey);
    });
  }
  let animNo = 0;
  // Bütün hareketler buradan geçer; yeni hareket eskisini durdurur
  function oynat(sure, kare) {
    const no = ++animNo, t0 = performance.now(); if (sakin) sure = Math.min(sure, 1);
    return new Promise((ok) => {
      anim = 1;
      const f = (t) => {
        if (no !== animNo) { ok(false); return; }
        const u = Math.min(1, Math.max(0, (t - t0) / sure)); if (u === 1) anim = 0;
        kare(u); ciz();
        if (u < 1) requestAnimationFrame(f); else ok(true);
      };
      requestAnimationFrame(f);
    });
  }
  const yumus = (u) => (u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2);
  const dunya = () => { const o = (en - bos[1] - bos[3]) / Math.max(1, boy - bos[0] - bos[2]); return { x: 1000, y: 455, w: Math.max(2060, 900 * o) * en / Math.max(1, en - bos[1] - bos[3]) }; };
  const kucukMu = (kod) => !H.etiket[kod] || H.etiket[kod][2] < 6; // haritada zor seçilen ülke
  function ulkeGorunum(kod) {
    const y = H.yer[kod], [a, b, d, e] = y.k, fe = Math.max(120, en - bos[1] - bos[3]), fb = Math.max(120, boy - bos[0] - bos[2]);
    const genis = kucukMu(kod) ? (H.kita[kod] === 'Okyanusya' || !H.ince[kod] ? 330 : /^(mv|sc|mu|km|cv|st)$/.test(kod) ? 200 : 60) : 0, gw = Math.max(d - a, 14, genis / 1.9) * 1.9, gh = Math.max(e - b, 10, genis / 4) * 1.9, s = Math.min(fe / gw, fb / gh, fe / 30);
    return { x: (a + d) / 2, y: (b + e) / 2, w: en / s };
  }
  // Uzaklaşıp yakınlaşan kamera: w'nin logaritması üzerinden, ortada yükselir
  function gec(h, sure, ek) {
    const b = { ...g }, uz = Math.hypot(h.x - b.x, h.y - b.y), tepe = Math.max(b.w, h.w, Math.min(2100, uz * 1.9));
    return oynat(sure, (u) => {
      const e = yumus(u), l = Math.log(b.w) * (1 - e) + Math.log(h.w) * e, yuk = Math.max(0, Math.log(tepe) - Math.max(Math.log(b.w), Math.log(h.w)));
      g = { x: b.x + (h.x - b.x) * e, y: b.y + (h.y - b.y) * e, w: Math.exp(l + yuk * Math.sin(Math.PI * e)) }; if (ek) ek(u, e);
    });
  }
  const isaretle = (sinif, p, ic) => { const el = document.createElement('div'); el.className = `h-${sinif}`; el.innerHTML = ic; katman.appendChild(el); const k = { el, p }; kalemler.push(k); return k; };
  const temizle = () => { kalemler.forEach((k) => k.el.remove()); kalemler = []; };
  const UCAK = '<svg viewBox="0 0 64 64" width="58" height="58"><path d="M60 32C60 28 54 26 48 26H39L25 5H18L25 26H14L8 18H3L6.500 32 3 46H8L14 38H25L18 59H25L39 38H48C54 38 60 36 60 32Z" fill="#fff" stroke="#0d2b45" stroke-width="3.500" stroke-linejoin="round"/><path d="M47 32H52" stroke="#2189c4" stroke-width="4" stroke-linecap="round"/></svg>';

  addEventListener('resize', () => { const d = !secili; boyutla(); if (!anim) { g = d ? dunya() : ulkeGorunum(secili); ciz(); } });
  boyutla(); g = dunya(); ciz();

  return {
    bosluk(b) { bos = b; },
    dunya(sure = 1400) { secili = null; parlak = 0; etiketli = false; temizle(); return gec(dunya(), sure); },
    // Uçak a'dan ülkeye gider, sonra ülke boyanır ve başkente işaret düşer
    async git(kod, onceki, ad, olay = {}) {
      temizle(); etiketli = false; parlak = 0; secili = null;
      const a = H.yer[onceki].b, b = H.yer[kod].b, m = yay(a, b), ayni = onceki === kod, eski = cizilen;
      rota.push(b); const uz = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const ucak = isaretle('ucak', a, `<i>${UCAK}</i>`), h = ulkeGorunum(kod);
      const donus = ucak.el.firstChild;
      if (!await gec(h, ayni ? 1300 : 1700 + Math.min(1500, uz * 1.300), (u, e) => {
        const t = yumus(Math.min(1, u * 1.080)); ucak.p = ayni ? b : nokta(a, m, b, t); cizilen = eski + t;
        const p = ekran(nokta(a, m, b, Math.max(0, t - .01))), q = ekran(nokta(a, m, b, Math.min(1, t + .01))); if (!ayni) donus.style.rotate = `${Math.atan2(q[1] - p[1], q[0] - p[0])}rad`;
        donus.style.scale = .75 + .5 * Math.sin(Math.PI * Math.min(1, t)); if (u > .93) donus.style.opacity = 0;
      })) return false;
      cizilen = eski + 1; temizle(); secili = kod; etiketli = true;
      const kucuk = (H.etiket[kod] ? H.etiket[kod][2] : 0) * olcek() < 44;
      isaretle(`igne${kucuk ? ' kucuk' : ''}`, b, `<i></i><svg viewBox="0 0 48 62" width="50" height="64"><path d="M24 60C13 44 4 35 4 22a20 20 0 0 1 40 0C44 35 35 44 24 60Z" fill="#ffd23f" stroke="#0d2b45" stroke-width="3.500" stroke-linejoin="round"/><circle cx="24" cy="22" r="8.500" fill="#fff" stroke="#0d2b45" stroke-width="3"/></svg>${ad ? `<span>${ad}</span>` : ''}`);
      if (olay.vardi) olay.vardi();
      return oynat(420, (u) => { parlak = yumus(u); });
    },
    // Bitişte bütün yolculuk baştan çizilir
    async tur() { secili = null; parlak = 0; etiketli = false; temizle(); cizilen = 0; await gec(dunya(), 1300); return oynat(Math.min(4200, 500 * rota.length), (u) => { cizilen = u * (rota.length - 1); }); },
    basla(kod) { rota = [H.yer[kod].b]; cizilen = 0; },
    temizRota() { rota = []; cizilen = 0; },
    durum: () => ({ g: { ...g }, secili, rota: rota.length }),
  };
};
