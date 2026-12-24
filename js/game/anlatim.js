// anlatim.js
// Ders başındaki kısa animasyonlu anlatımlar. Sahnelerin içeriği
// js/data/anlatimlar.js'te; burası onları oynatan motor: solda bloklar sırayla
// yanar, sağdaki sahnede KODRO/ORBİ aynı anda o bloğun işini yapar.

window.Kodro = window.Kodro || {};

(function () {
  const HUCRE = 64, EN = 7, BOY = 4;
  const ANAHTAR = 'kodro_anlatim_v1';
  const RENK = { hareket: '#4a9e84', donus: '#4c78a8', tekrar: '#9a55ad', kosul: '#b5653f', sensor: '#a08a3c', ciz: '#4a9e84', fonksiyon: '#7d4fc4', degisken: '#c2527e', topla: '#a08a3c', basla: '#a5734f', olay: '#c8862e', sag: '#3f9fd8', sol: '#9a6fd6', yukari: '#3fae68', asagi: '#ef8a3c', lazer: '#7d4fc4', al: '#e8a020', ciz: '#13a88f', atla: '#5f6f8f', boya: '#3a4262', zipla: '#e0559a', tik: '#c9487f' };
  // Okul öncesi ve 1. sınıf: anlatım cümleleri sesli okunur
  const kucukMu = (ders) => ((Kodro.sinifi && Kodro.sinifi(ders)) || {}).grade <= 1;
  const oku = (ders, metin) => { if (kucukMu(ders) && Kodro.sesliOku) Kodro.sesliOku(metin); };
  // Sahnenin teması bir karo dünyasıdır (js/game/tiles.js); 'metal' ve 'kagit' çizim zeminidir.
  const karoMu = (tema) => !!Kodro.Karo.dunyalar[tema];
  const SAG = { up: 'right', right: 'down', down: 'left', left: 'up' };
  const SOL = { up: 'left', left: 'down', down: 'right', right: 'up' };
  const YON = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  class Iptal extends Error {}

  let acik = null; // { el, ders, i, jeton, temizle }

  function okunanlar() { try { return JSON.parse(localStorage.getItem(ANAHTAR)) || {}; } catch (e) { return {}; } }
  function isaretle(id) { try { localStorage.setItem(ANAHTAR, JSON.stringify({ ...okunanlar(), [id]: true })); } catch (e) { /* kayıt yoksa her seferinde gösterilir */ } }

  // Bloklar: { t: 'tekrarla [5] kere', c: 'tekrar', ic: [...] } — [5] sayı baloncuğu olur.
  function blokHtml(liste, say) {
    return liste.map((b) => {
      if (b === '-') return '<div class="anlatim-ara"></div>';
      const no = say.n++;
      const yazi = b.t.replace(/\[([^\]]+)\]/g, '<em>$1</em>');
      const kendi = `<div class="ab" data-no="${no}" style="--c:${RENK[b.c]}">${yazi}</div>`;
      if (!b.ic) return kendi;
      let h = `<div class="ab-c" style="--c:${RENK[b.c]}">${kendi}<div class="ab-ic">${blokHtml(b.ic, say)}</div>`;
      if (b.degilse) h += `<div class="ab" data-no="${say.n++}" style="--c:${RENK[b.c]}">değilse</div><div class="ab-ic">${blokHtml(b.degilse, say)}</div>`;
      return `${h}</div>`;
    }).join('');
  }

  // ------------------------------------------------ sahnede kullanılan komutlar
  function sahneApi(kok, sahne, jeton) {
    const alan = kok.querySelector('.anlatim-sahne');
    const kod = kok.querySelector('.anlatim-kod');
    const temizlik = [];
    alan.innerHTML = '';
    const say = { n: 0 };
    kod.hidden = !sahne.kod;
    kod.innerHTML = sahne.kod ? blokHtml(sahne.kod, say) : '';
    const ekle = (cls, stil = '', ic = '') => { const d = document.createElement('div'); d.className = cls; d.style.cssText = stil; d.innerHTML = ic; alan.appendChild(d); return d; };
    const canli = () => { if (jeton.iptal) throw new Iptal(); };
    const bekle = (ms) => new Promise((ok, ret) => setTimeout(() => (jeton.iptal ? ret(new Iptal()) : ok()), ms));

    const st = { x: 0, y: 0, facing: 'right', heading: 90, ...(sahne.basla || {}) };
    const nesneler = {};
    let kukla = null, cizim = null, rozet = null, kutu = null;
    const cizerMi = sahne.tema === 'metal' || sahne.tema === 'kagit';
    const metrik = { cellPx: HUCRE, offsetX: 0, offsetY: 0 };

    alan.classList.toggle('su-zemin', sahne.tema === 'gol');
    alan.classList.toggle('uzay-zemin', sahne.tema === 'uzayyolu');
    if (karoMu(sahne.tema)) {
      for (let y = 0; y < BOY; y++) for (let x = 0; x < EN; x++) {
        const dolu = [...(sahne.duvar || []), ...(sahne.nesne || []).map((n) => [n.x, n.y])].some((d) => d[0] === x && d[1] === y);
        const has = (l) => (l || []).some((d) => d[0] === x && d[1] === y);
        // Göl sahnesi: listelenen karolar dışı su, "kirik" listesi kırık karo
        const yz = Kodro.Karo.yuzen(sahne.tema);
        const resim = yz && has(sahne.kirik) ? Kodro.Karo.kirik(x, y, sahne.tema) : yz && !has(sahne.karolar) ? (sahne.tema === 'gol' ? Kodro.Karo.su(x, y) : Kodro.Karo.bosluk(x, y)) : Kodro.Karo.zemin(sahne.tema, x, y, !dolu);
        ekle('hucre', `left:${x * HUCRE + 1}px;top:${y * HUCRE + 1}px`).style.backgroundImage = resim;
      }
      if (Kodro.Karo.yuzen(sahne.tema)) alan.style.background = ''; else alan.style.background = Kodro.Karo.ara(sahne.tema);
      (sahne.duvar || []).forEach(([x, y]) => { ekle('nesne', `left:${x * HUCRE}px;top:${y * HUCRE}px`).style.backgroundImage = Kodro.Karo.engel(sahne.tema, x, y, false).resim; });
      (sahne.nesne || []).forEach((n) => {
        if (n.yigin) { const el = ekle('nesne yigin-kutu', `left:${n.x * HUCRE}px;top:${n.y * HUCRE}px`); Kodro.Karo.yiginCiz(el, n.ad, n.sayi); nesneler[`${n.x},${n.y}`] = { ...n, el }; return; }
        nesneler[`${n.x},${n.y}`] = { ...n, el: ekle('nesne', `left:${n.x * HUCRE}px;top:${n.y * HUCRE}px;background-image:url(./assets/items/${n.ad}.svg)`, n.sayi ? `<b>${n.sayi}</b>` : '') };
      });
    } else if (cizerMi) {
      alan.style.background = sahne.tema === 'kagit' ? 'url(./assets/tiles/sketchbook_paper.jpg) center / cover' : 'linear-gradient(135deg, #3a3f4a, #23262e)';
      alan.insertAdjacentHTML('beforeend', '<svg class="cizim"></svg>');
      cizim = alan.querySelector('svg.cizim');
    }
    if (karoMu(sahne.tema) || cizerMi) {
      kukla = new Kodro.CharacterView(ekle('kukla'), sahne.kim);
      kukla.el.classList.add('kukla');
      temizlik.push(() => kukla.destroy());
      if (cizerMi) kalemKoy(st.x, st.y, st.heading, false);
      else kukla.render(st, metrik);
    }
    function kalemKoy(x, y, heading, drawing, moving) { kukla.placeAsPen({ x, y, heading, drawing, moving, color: st.renk || (sahne.tema === 'kagit' ? '#194779' : '#35c8ff'), alan: { x0: 0, y0: 0, x1: EN * HUCRE, y1: BOY * HUCRE } }, 84); }

    function kaydir(hedef, ms, herKare) {
      const b = { x: st.x, y: st.y, heading: st.heading };
      const t0 = performance.now();
      return new Promise((ok, ret) => {
        const kare = () => {
          if (jeton.iptal) { ret(new Iptal()); return; }
          const t = Math.min(1, (performance.now() - t0) / ms);
          const m = (k) => b[k] + ((hedef[k] ?? b[k]) - b[k]) * t;
          st.x = m('x'); st.y = m('y'); st.heading = m('heading');
          herKare(t < 1);
          if (t < 1) requestAnimationFrame(kare); else ok();
        };
        kare();
      });
    }
    const ilerle = (px) => { const r = (st.heading * Math.PI) / 180; return { x: st.x + px * Math.sin(r), y: st.y - px * Math.cos(r) }; };
    const duvarMi = (x, y) => (sahne.duvar || []).some((d) => d[0] === x && d[1] === y) || x < 0 || y < 0 || x >= EN || y >= BOY;

    // 1. sınıf çizim sahnesi: hedef kesik çizgi, ORBİ kalem açıkken iz bırakır
    let cizimKat = null, kalem = true, kalemRenk = '#2f8cff';
    if (sahne.cizgi) {
      const NS = 'http://www.w3.org/2000/svg', m = (v) => v * HUCRE + HUCRE / 2;
      cizimKat = document.createElementNS(NS, 'svg');
      cizimKat.setAttribute('class', 'anlatim-cizim'); cizimKat.setAttribute('viewBox', `0 0 ${EN * HUCRE} ${BOY * HUCRE}`);
      alan.appendChild(cizimKat);
      const cizgi = (x1, y1, x2, y2, stil) => { const l = document.createElementNS(NS, 'line'); l.setAttribute('x1', m(x1)); l.setAttribute('y1', m(y1)); l.setAttribute('x2', m(x2)); l.setAttribute('y2', m(y2)); l.setAttribute('style', stil); cizimKat.appendChild(l); return l; };
      sahne.cizgi.forEach(([x1, y1, x2, y2, r]) => { cizgi(x1, y1, x2, y2, 'stroke:rgba(12,18,48,.5);stroke-width:12'); cizgi(x1, y1, x2, y2, `stroke:${r || '#fff'};stroke-width:7;stroke-dasharray:9 8`); });
      cizimKat._ciz = (x1, y1, x2, y2, ms) => { const l = cizgi(x1, y1, x2, y2, `stroke:${kalemRenk};stroke-width:10;filter:drop-shadow(0 0 5px ${kalemRenk})`); l.style.strokeDasharray = `${HUCRE} ${HUCRE}`; l.style.strokeDashoffset = HUCRE; l.style.transition = `stroke-dashoffset ${ms}ms linear`; requestAnimationFrame(() => requestAnimationFrame(() => { l.style.strokeDashoffset = 0; })); };
    }
    const api = {
      bekle,
      async kalem(acik) { canli(); kalem = acik; Kodro.Sound.turn(); kukla.nod && kukla.nod(); await bekle(450); },
      yan(no) { canli(); kod.querySelectorAll('.yanan').forEach((e) => e.classList.remove('yanan')); [].concat(no).forEach((n) => { const e = kod.querySelector(`[data-no="${n}"]`); if (e) e.classList.add('yanan'); }); },
      soz(t) { canli(); kok.querySelector('.anlatim-soz p').textContent = t; oku(acik && acik.ders, t); },
      rozet(t, tur = '') { canli(); if (rozet) rozet.remove(); rozet = t ? ekle(`anlatim-rozet zip ${tur}`, '', t) : null; },
      kutu(ad, deger) { canli(); if (kutu) kutu.remove(); kutu = ekle('anlatim-kutucuk zip', '', `<b>${deger}</b><span>${ad}</span>`); Kodro.Sound.collect(); },
      poz(p) { canli(); if (cizerMi) kukla.setPenPose(p); else kukla.setLook(p === 'idle' ? st.facing : 'down', p, true); },
      // --- ızgara
      async ileri(ms = 620) {
        canli();
        const [dx, dy] = YON[st.facing];
        if (duvarMi(st.x + dx, st.y + dy)) { kukla.render(st, metrik); kukla.bump(); Kodro.Sound.crash(); await bekle(600); return false; }
        if (cizimKat && kalem) cizimKat._ciz(st.x, st.y, st.x + dx, st.y + dy, ms);
        st.x += dx; st.y += dy;
        kukla.render(st, metrik, { moveMs: ms });
        Kodro.Sound.step(sahne.kim, ms);
        await bekle(ms + 130);
        Object.values(nesneler).forEach((q) => q.yigin && q.el.classList.toggle('ustunde', q.x === st.x && q.y === st.y));
        const n = nesneler[`${st.x},${st.y}`];
        if (n && !n.sayi && !n.alindi) { n.alindi = true; n.el.classList.add('gitti'); kukla.collect(); Kodro.Sound.collect(); await bekle(420); }
        return true;
      },
      // Yön oklarıyla yürüme (okul öncesi ve 1. sınıf blokları)
      async git(yon, ms) { canli(); st.facing = yon; return api.ileri(ms); },
      async sag() { canli(); st.facing = SAG[st.facing]; kukla.render(st, metrik, { moveMs: 300 }); Kodro.Sound.turn(); await bekle(520); },
      async sol() { canli(); st.facing = SOL[st.facing]; kukla.render(st, metrik, { moveMs: 300 }); Kodro.Sound.turn(); await bekle(520); },
      async topla() {
        canli();
        const n = nesneler[`${st.x},${st.y}`];
        n.sayi--; if (n.yigin) Kodro.Karo.yiginAl(n.el, alan); else n.el.querySelector('b').textContent = n.sayi; kukla.collect(); Kodro.Sound.collect();
        if (!n.sayi) n.el.classList.add('gitti');
        await bekle(650);
      },
      sayi() { return nesneler[`${st.x},${st.y}`]?.sayi || 0; },
      // --- olaylar (1. sınıf Ünite 9): basılan tuş, tıklayan el, zıplama
      async tus(resim) { canli(); const e = ekle('anlatim-tus', '', `<img src="${resim}" alt="">`); Kodro.Sound.turn(); await bekle(620); e.remove(); },
      async tikla() { canli(); const e = ekle('anlatim-tik', `left:${st.x * HUCRE + 34}px;top:${st.y * HUCRE + 26}px`, '<svg viewBox="0 0 120 150" width="44" height="55"><path d="M44 14Q46 2 58 2T72 14V62Q96 60 102 78L108 104Q108 124 98 132V148H40V134Q14 116 8 92 6 78 20 80L44 96Z" fill="#ffc83d" stroke="#16223f" stroke-width="6" stroke-linejoin="round"/></svg>'); await bekle(750); e.remove(); },
      async zipla() { canli(); if (Kodro.Sound.cal) Kodro.Sound.cal('zipla'); kukla.el.animate([{ transform: 'none' }, { transform: 'translateY(-46px) scale(.97,1.04)', offset: 0.45 }, { transform: 'scale(1.1,.88)', offset: 0.85 }, { transform: 'none' }], { duration: 620 }); await bekle(700); },
      onuKapali() { const [dx, dy] = YON[st.facing]; return duvarMi(st.x + dx, st.y + dy); },
      // --- çizim
      async ciz(px, ms = 480) {
        canli();
        const h = ilerle(px);
        const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        const renk = st.renk || (sahne.tema === 'kagit' ? '#194779' : '#8fe3ff');
        Object.entries({ x1: st.x, y1: st.y, x2: st.x, y2: st.y, stroke: renk, 'stroke-width': 4.5, 'stroke-linecap': 'round' }).forEach(([k, v]) => l.setAttribute(k, v));
        cizim.appendChild(l);
        Kodro.Sound.laser(ms / 1000);
        await kaydir(h, ms, (suruyor) => { l.setAttribute('x2', st.x); l.setAttribute('y2', st.y); kalemKoy(st.x, st.y, st.heading, suruyor); });
      },
      async don(derece, ms = 320) { canli(); await kaydir({ heading: st.heading + derece }, ms, () => kalemKoy(st.x, st.y, st.heading, false)); },
      async atla(px, ms = 380) { canli(); await kaydir(ilerle(px), ms, (s) => kalemKoy(st.x, st.y, st.heading, false, s)); },
      temizleCizim(yeni) { canli(); cizim.innerHTML = ''; Object.assign(st, yeni); kalemKoy(st.x, st.y, st.heading, false); },
      renk(r) { st.renk = r; kalemRenk = r; if (cizimKat) { canli(); Kodro.Sound.turn(); if (kukla.nod) kukla.nod(); return bekle(450); } },  // 1. sınıf çiziminde de kalem rengi
      // --- serbest sahne
      buyuk(html, zemin) { canli(); let b = alan.querySelector('.anlatim-buyuk'); if (!b) b = ekle('anlatim-buyuk'); b.innerHTML = html; if (zemin) b.style.background = zemin; return b; },
      kuklaHtml(kim, poz) { return `<div class="kukla">${Kodro.puppetSVG(kim, 'down', poz)}</div>`; },
    };
    return { api, temizle: () => temizlik.forEach((f) => f()) };
  }

  // ------------------------------------------------------------------- pencere
  async function oynat(i) {
    const a = acik;
    if (a.jeton) a.jeton.iptal = true;
    if (a.temizle) a.temizle();
    a.i = i;
    const jeton = (a.jeton = { iptal: false });
    const { sahneler } = Kodro.anlatimlar[a.ders];
    const sahne = sahneler[i];
    const son = i === sahneler.length - 1;
    const kim = sahne.anlatan || (sahne.kim === 'orbi' ? 'kodro' : 'orbi');
    const el = a.el;
    el.querySelector('.anlatim-soz img').src = `./assets/${kim}/${sahne.anlatanPoz || 'guiding'}.svg`;
    el.querySelector('.anlatim-soz p').textContent = sahne.soz;
    oku(a.ders, sahne.soz);
    el.querySelector('.noktalar').innerHTML = sahneler.map((_, n) => `<i class="${n === i ? 'su' : ''}"></i>`).join('');
    const ileri = el.querySelector('.ileri');
    ileri.textContent = son ? 'Başla ▶' : 'İleri ›';
    ileri.classList.remove('hazir');
    el.querySelector('.geri').disabled = i === 0;
    const s = sahneApi(el, sahne, jeton);
    a.temizle = s.temizle;
    try {
      await s.api.bekle(900);
      await sahne.oyna(s.api);
      ileri.classList.add('hazir');
    } catch (e) {
      if (!(e instanceof Iptal)) { console.error('Anlatım sahnesi hatası:', e); ileri.classList.add('hazir'); }
    }
  }

  function kapat() {
    if (!acik) return;
    acik.jeton.iptal = true;
    if (acik.temizle) acik.temizle();
    isaretle(acik.ders);
    if (window.speechSynthesis) speechSynthesis.cancel();
    acik.el.remove();
    document.removeEventListener('keydown', tus);
    acik = null;
  }
  function tus(e) { if (e.key === 'Escape') kapat(); }

  Kodro.Anlatim = {
    izlendi: (dersId) => !Kodro.anlatimlar[dersId] || !!okunanlar()[dersId],
    ac(dersId) {
      if (acik || !Kodro.anlatimlar[dersId]) return;
      const el = document.createElement('div');
      el.className = 'anlatim';
      el.innerHTML = `<div class="anlatim-kutu" role="dialog" aria-modal="true" aria-label="Ünite anlatımı">
        <div class="anlatim-ust"><b></b><button type="button" class="atla">Anlatımı Geç ✕</button></div>
        <div class="anlatim-soz"><img alt="" /><p aria-live="polite"></p></div>
        <div class="anlatim-govde"><div class="anlatim-kod"></div><div class="anlatim-sahne"></div></div>
        <div class="anlatim-alt"><button type="button" class="geri">‹ Geri</button><button type="button" class="tekrar">↻ Tekrar İzle</button><div class="noktalar"></div><button type="button" class="ileri"></button></div>
      </div>`;
      el.querySelector('.anlatim-ust b').textContent = `🎬 ${Kodro.anlatimlar[dersId].baslik}`;
      document.body.appendChild(el);
      document.addEventListener('keydown', tus);
      acik = { el, ders: dersId, i: 0 };
      el.addEventListener('click', () => Kodro.Sound.unlock(), true);
      el.querySelector('.atla').addEventListener('click', kapat);
      el.querySelector('.geri').addEventListener('click', () => oynat(acik.i - 1));
      el.querySelector('.tekrar').addEventListener('click', () => oynat(acik.i));
      el.querySelector('.ileri').addEventListener('click', () => (acik.i < Kodro.anlatimlar[dersId].sahneler.length - 1 ? oynat(acik.i + 1) : kapat()));
      oynat(0);
    },
  };
})();
