// turkiye-harita.js — tam ekran Türkiye haritası (canvas): iller, otobüs yolculuğu,
// il boyama, haritadan seçme. Veri: js/data/turkiye-haritasi.js
window.Kodro = window.Kodro || {};
Kodro.TurkiyeHarita = function (tuval, katman) {
  const H = Kodro.turkiyeHaritasi, c = tuval.getContext('2d'), sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RENK = { Marmara: '#f0a08c', Ege: '#f4c95d', Akdeniz: '#f39c5a', 'İç Anadolu': '#e9d9a0', Karadeniz: '#8cc28a', 'Doğu Anadolu': '#b7a3d6', 'Güneydoğu Anadolu': '#d98f7a' };
  const IL = Object.fromEntries(Kodro.iller.map((i) => [i.plaka, i])), kodlar = Object.keys(H.il), yol = {};
  kodlar.forEach((k) => { yol[k] = new Path2D(H.il[k].y); });
  const kara = new Path2D(H.kara), hepsi = new Path2D(); kodlar.forEach((k) => hepsi.addPath(yol[k]));
  let en = 0, boy = 0, dpr = 1, g = { x: 500, y: 215, w: 1060 }, bos = [0, 0, 0, 0], secili = null, parlak = 0, rota = [], cizilen = 0, adlar = false, anim = 0, kalemler = [], ustunde = null, isaret = {}, animNo = 0;
  const olcek = () => en / g.w;
  const ekran = (p) => { const s = olcek(); return [(en + bos[3] - bos[1]) / 2 + (p[0] - g.x) * s, (boy + bos[0] - bos[2]) / 2 + (p[1] - g.y) * s]; };
  const yay = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - d * .16]; };
  const nokta = (a, m, b, t) => [0, 1].map((i) => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * m[i] + t * t * b[i]);
  const soluk = (h, t) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), w = [244, 238, 220]; return `rgb(${v.map((x, i) => Math.round(x + (w[i] - x) * t)).join(',')})`; };
  function ciz() {
    const s = olcek(), [ox, oy] = ekran([0, 0]), dun = () => c.setTransform(dpr * s / 10, 0, 0, dpr * s / 10, dpr * ox, dpr * oy), k1 = 10 / s;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#3fb3c2'; c.fillRect(0, 0, tuval.width, tuval.height);
    dun(); c.lineJoin = 'round'; c.lineCap = 'butt';
    // Kıyı açıklığı: suyun kıyıda açılan rengi
    if (!anim) { c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 34 * k1; c.stroke(hepsi); c.lineWidth = 16 * k1; c.stroke(hepsi); }
    c.fillStyle = '#cfd8c4'; c.fill(kara); c.strokeStyle = '#cfd8c4'; c.lineWidth = 1.5 * k1; c.stroke(kara);
    kodlar.forEach((k) => {
      const d = isaret[k]; c.fillStyle = d === 'yanlis' ? '#9aa7ad' : d === 'dogru' ? '#54c98a' : k === ustunde ? '#fff6c9' : soluk(RENK[IL[k].bolge], .6 * parlak);
      c.fill(yol[k]);
    });
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = Math.min(2.4, .8 + s * .35) * k1; kodlar.forEach((k) => c.stroke(yol[k]));
    if (secili) { c.save(); c.shadowColor = 'rgba(27,42,74,.5)'; c.shadowBlur = 18 * dpr * parlak; c.fillStyle = parlak ? '#d62f3a' : RENK[IL[secili].bolge]; c.fill(yol[secili]); c.restore(); c.strokeStyle = '#fff'; c.lineWidth = (1 + 2.5 * parlak) * k1; c.stroke(yol[secili]); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (adlar) {
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 3.5;
      kodlar.forEach((k) => {
        if (k === secili) return; const i = H.il[k], w = (i.k[2] - i.k[0]) * s, [x, y] = ekran(i.m); if (w < 40 || x < -50 || x > en + 50 || y < 0 || y > boy) return;
        const b = Math.min(22, Math.max(12, w / 8)); c.font = `600 ${b}px 'Baloo 2','Segoe UI',sans-serif`; if (c.measureText(IL[k].ad).width > w * .95) return;
        c.strokeStyle = 'rgba(255,255,255,.8)'; c.strokeText(IL[k].ad, x, y); c.fillStyle = '#1b2a4a'; c.fillText(IL[k].ad, x, y);
      });
    }
    if (rota.length > 1) {
      c.strokeStyle = '#1b2a4a'; c.lineWidth = 3.5; c.lineCap = 'round'; c.setLineDash([2, 9]); const tam = Math.floor(cizilen);
      for (let i = secili ? rota.length - 2 : 0; i < rota.length - 1 && i <= tam; i++) {
        const t = i < tam ? 1 : cizilen - tam; if (!t) break; const a = rota[i], b = rota[i + 1], m = yay(a, b);
        c.beginPath(); c.moveTo(...ekran(a)); for (let j = 1; j <= 24; j++) c.lineTo(...ekran(nokta(a, m, b, t * j / 24))); c.stroke();
      }
      c.setLineDash([]); rota.forEach((p, i) => { if (i > cizilen + .001 || (secili && i < rota.length - 2)) return; const [x, y] = ekran(p); c.beginPath(); c.arc(x, y, 6, 0, 7); c.fillStyle = '#f7b733'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#1b2a4a'; c.stroke(); });
    }
    kalemler.forEach((k) => { const [x, y] = ekran(k.p); k.el.style.transform = `translate(${x}px,${y}px)`; });
  }
  function oynat(sure, kare) {
    const no = ++animNo, t0 = performance.now(); if (sakin) sure = 1;
    return new Promise((ok) => { anim = 1; const f = (t) => { if (no !== animNo) { ok(false); return; } const u = Math.min(1, Math.max(0, (t - t0) / sure)); if (u === 1) anim = 0; kare(u); ciz(); if (u < 1) requestAnimationFrame(f); else ok(true); }; requestAnimationFrame(f); });
  }
  const yumus = (u) => (u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2);
  const sigdir = (x, y, w, h) => { const fe = Math.max(120, en - bos[1] - bos[3]), fb = Math.max(120, boy - bos[0] - bos[2]); return { x, y, w: en / Math.min(fe / w, fb / h) }; };
  const turkiye = () => sigdir(500, 215, 1040, 465);
  const ilGorunum = (k) => { const [a, b, d, e] = H.il[k].k; return sigdir((a + d) / 2, (b + e) / 2, Math.max(150, (d - a) * 2.3), Math.max(95, (e - b) * 2.3)); };
  function gec(h, sure, ek) {
    const b = { ...g }, uz = Math.hypot(h.x - b.x, h.y - b.y), tepe = Math.max(b.w, h.w, Math.min(1060, uz * 1.7));
    return oynat(sure, (u) => { const e = yumus(u), l = Math.log(b.w) * (1 - e) + Math.log(h.w) * e, y = Math.log(tepe) - Math.max(Math.log(b.w), Math.log(h.w)); g = { x: b.x + (h.x - b.x) * e, y: b.y + (h.y - b.y) * e, w: Math.exp(l + y * Math.sin(Math.PI * e)) }; if (ek) ek(u); });
  }
  const isaretle = (sinif, p, ic) => { const el = document.createElement('div'); el.className = `h-${sinif}`; el.innerHTML = ic; katman.appendChild(el); const k = { el, p }; kalemler.push(k); return k; };
  const temizle = () => { kalemler.forEach((k) => k.el.remove()); kalemler = []; };
  const OTOBUS = '<svg viewBox="0 0 76 46" width="76" height="46"><rect x="3" y="4" width="70" height="32" rx="8" fill="#fff" stroke="#1b2a4a" stroke-width="3.500"/><path d="M5 24H71V28a6 6 0 0 1-6 6H11a6 6 0 0 1-6-6Z" fill="#d62f3a"/><path d="M10 10H20V20H10ZM24 10H34V20H24ZM38 10H48V20H38ZM53 10H63Q68 10 69 20H53Z" fill="#8fd6e8" stroke="#1b2a4a" stroke-width="2" stroke-linejoin="round"/><g fill="#1b2a4a"><circle cx="19" cy="37" r="7.500"/><circle cx="57" cy="37" r="7.500"/></g><g fill="#fff"><circle cx="19" cy="37" r="3"/><circle cx="57" cy="37" r="3"/></g></svg>';
  function boyutla() { dpr = Math.min(2, devicePixelRatio || 1); en = innerWidth; boy = innerHeight; tuval.width = en * dpr; tuval.height = boy * dpr; }
  addEventListener('resize', () => { boyutla(); if (!anim) { g = secili ? ilGorunum(secili) : turkiye(); ciz(); } });
  // Ekrandaki noktada hangi il var? Küçük iller için parmak payı bırakılır.
  function bul(x, y) {
    const s = olcek(), [ox, oy] = ekran([0, 0]), px = (x - ox) / s * 10, py = (y - oy) / s * 10;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); let k = kodlar.find((i) => c.isPointInPath(yol[i], px, py)); c.restore();
    if (!k) { const [d, i] = kodlar.map((i) => { const [a, b] = ekran(H.il[i].m); return [Math.hypot(a - x, b - y), i]; }).sort((a, b) => a[0] - b[0])[0]; if (d < 26) k = i; }
    return k || null;
  }
  boyutla(); g = turkiye(); ciz();
  return {
    bosluk(b) { bos = b; }, bul,
    ustune(k) { if (k !== ustunde) { ustunde = k; if (!anim) ciz(); } },
    boya(k, d) { if (d) isaret[k] = d; else isaret = {}; if (!anim) ciz(); },
    turkiye(sure = 1000) { secili = null; parlak = 0; adlar = false; isaret = {}; ustunde = null; temizle(); return gec(turkiye(), sure); },
    async git(k, onceki, vardi) {
      temizle(); adlar = false; parlak = 0; secili = null; isaret = {}; ustunde = null;
      const a = H.il[onceki].m, b = H.il[k].m, m = yay(a, b), ayni = k === onceki, eski = cizilen, uz = Math.hypot(b[0] - a[0], b[1] - a[1]); rota.push(b);
      const o = isaretle('otobus', a, `<i>${OTOBUS}</i>`), ic = o.el.firstChild, sola = b[0] < a[0];
      if (!await gec(ilGorunum(k), ayni ? 900 : 1500 + Math.min(1300, uz * 2), (u) => {
        const t = yumus(Math.min(1, u * 1.08)); o.p = ayni ? b : nokta(a, m, b, t); cizilen = eski + t;
        const p = ekran(nokta(a, m, b, Math.max(0, t - .01))), q = ekran(nokta(a, m, b, Math.min(1, t + .01))), aci = ayni ? 0 : Math.atan2(q[1] - p[1], Math.abs(q[0] - p[0])) * (sola ? -1 : 1);
        ic.style.transform = `rotate(${aci * .8}rad) scaleX(${sola ? -1 : 1}) translateY(${Math.sin(u * 60) * 1.2}px)`; if (u > .94) ic.style.opacity = 0;
      })) return false;
      cizilen = eski + 1; temizle(); secili = k; adlar = true;
      isaretle('igne', b, `<i></i><svg viewBox="0 0 48 62" width="50" height="64"><path d="M24 60C13 44 4 35 4 22a20 20 0 0 1 40 0C44 35 35 44 24 60Z" fill="#f7b733" stroke="#1b2a4a" stroke-width="3.500" stroke-linejoin="round"/><circle cx="24" cy="22" r="8.500" fill="#fff" stroke="#1b2a4a" stroke-width="3"/></svg><span>${IL[k].ad}</span>`);
      if (vardi) vardi(); return oynat(420, (u) => { parlak = yumus(u); });
    },
    async tur() { secili = null; parlak = 0; adlar = false; isaret = {}; temizle(); cizilen = 0; await gec(turkiye(), 1200); return oynat(Math.min(4200, 450 * rota.length), (u) => { cizilen = u * (rota.length - 1); }); },
    basla(k) { rota = [H.il[k].m]; cizilen = 0; }, temizRota() { rota = []; cizilen = 0; },
    yer: (k) => ekran(H.il[k].m), hareketli: () => !!anim,
  };
};
