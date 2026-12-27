// etkinlik.js — etkinlikler.html: liste + oynatıcı. İçerikler js/data/etkinlikler.js'te.
// etkinlikler.html?e=ayilar doğrudan etkinliği açar.
(function () {
  const Ses = Kodro.EtkinlikSes, O = '#16223f';
  const listeEl = document.getElementById('etk-izgara'), oyunEl = document.getElementById('etk-oyun');
  const el = (etiket, sinif, ic = '') => { const d = document.createElement(etiket); d.className = sinif; d.innerHTML = ic; return d; };
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------------------------------------------------------- liste
  function carkOnizleme(e) {
    const R = Kodro[e.resimler], s = [...e.sorular.map((q) => q.simge), e.hayal && e.hayal.simge].filter(Boolean);
    return `<svg viewBox="-112 -112 224 224" aria-hidden="true">${carkIc(R, s, 100, [])}</svg>`;
  }
  // Kendi sayfası olan etkinlik: Ülkeler
  const ulkeler = `<a class="etk-kart genis" href="./ulkeler.html"><span class="etk-dunya" aria-hidden="true">${['tr', 'jp', 'br', 'za', 'ca', 'kr'].map((k) => `<img src="./assets/bayraklar/${k}.svg" alt="" />`).join('')}</span><span class="etk-kart-yazi"><b>Ülkeler</b><span>Bayrağı tanı, uçakla dünya haritasında oraya git, ülkeyi öğren. Üç seviye, süreli.</span><em><i>Herkes için</i><i>Bayraklar ve harita</i></em></span></a>`;
  const turkiye = `<a class="etk-kart genis turkiye" href="./turkiye.html"><span class="etk-turkiye" aria-hidden="true">${['34-3', '20-3', '27-3'].map((k) => `<img src="./assets/turkiye/${k}.jpg" alt="" />`).join('')}</span><span class="etk-kart-yazi"><b>Türkiye</b><span>Fotoğraflara bak, hangi il olduğunu bul, otobüsle haritada oraya git. Bilemezsen sonraki ipucunu aç.</span><em><i>Herkes için</i><i>81 il ve harita</i></em></span></a>`;
  const klavye = `<a class="etk-kart genis klavye" href="./klavye-yarisi.html"><span class="etk-klavye" aria-hidden="true">${[...'KLAVYE'].map((h) => `<i>${h}</i>`).join('')}<img src="./assets/kodro/yuruyor.svg" alt="" /><img src="./assets/orbi/yuruyor.svg" alt="" /></span><span class="etk-kart-yazi"><b>Klavye Yarışı</b><span>Kelimeleri yaz, robotunu koştur. Tek başına, arkadaşlarınla sırayla ya da bütün sınıf aynı anda.</span><em><i>Genel ve İlkokul</i><i>Klavye hızı</i></em></span></a>`;
  const bilgi = `<a class="etk-kart genis bilgi" href="./bilgi-yorungesi.html"><span class="etk-bilgi" aria-hidden="true">${[...'ABCÇDEFGHIİJKL'].map((h, i) => `<i class="${i === 7 ? 's' : i > 7 ? '' : i === 2 ? 'p' : i === 5 ? 'y' : 'd'}" style="--i:${i}">${h}</i>`).join('')}<img src="./assets/orbi/emotion_celebrate.svg" alt="" /></span><span class="etk-kart-yazi"><b>Bilgi Yörüngesi</b><span>Her harf için bir soru: dinle, cevabı yaz, yörüngeyi yeşile çevir. Sekiz kategori, dört seviye, 300 saniye.</span><em><i>Herkes için</i><i>Bilgi yarışması</i></em></span></a>`;
  listeEl.innerHTML = ulkeler + turkiye + klavye + bilgi + Object.entries(Kodro.etkinlikler).map(([id, e]) => `
    <a class="etk-kart tema-${Kodro[e.resimler].tema.ad}" href="./etkinlikler.html?e=${id}">
      <span class="etk-kart-resim">${carkOnizleme(e)}<img src="./assets/kodro/guiding.svg" alt="" /></span>
      <span class="etk-kart-yazi"><b>${e.ad}</b><span>${e.tanit}</span><em><i>${e.grup}</i><i>${e.konu}</i></em></span>
    </a>`).join('') + '<div class="etk-kart bos"><img src="./assets/orbi/emotion_thinking.svg" alt="" /><b>Yeni etkinlikler yolda</b><span>ORBİ bir sonrakini hazırlıyor.</span></div>';

  // ---------------------------------------------------------------- çark çizimi
  // Dilim i, çark dönmemişken tepeden saat yönünde i. dilimin ortasında durur.
  function carkIc(R, simgeler, r, biten) {
    const { renk: RENK, jant, bitti: BITTI } = R.tema, n = simgeler.length, a = 2 * Math.PI / n, P = (q, ac) => `${(Math.sin(ac) * q).toFixed(2)} ${(-Math.cos(ac) * q).toFixed(2)}`;
    const sm = Math.min(.42, 4.5 / n) * r;
    return `<circle r="${r * 1.09}" fill="${jant[0]}" stroke="${O}" stroke-width="${r * .025}"/><circle r="${r * 1.045}" fill="${jant[1]}"/>`
      + simgeler.map((s, i) => {
        const b = (i - .5) * a, c = (i + .5) * a, renk = n % 4 === 1 && i === n - 1 ? RENK[2] : RENK[i % 4], bitti = biten.includes(i);
        const m = i * a;
        return `<g class="dilim${bitti ? ' bitti' : ''}" data-i="${i}"><path d="M0 0L${P(r, b)}A${r} ${r} 0 0 1 ${P(r, c)}Z" fill="${bitti ? BITTI : renk}" stroke="#fff" stroke-width="${r * .014}"/>`
          + `<g transform="rotate(${m * 180 / Math.PI}) translate(${-sm / 2} ${-r * .8 - sm / 2})${bitti ? '' : ''}" ${bitti ? 'opacity=".28"' : ''}><svg width="${sm}" height="${sm}" viewBox="0 0 100 100" overflow="visible">${R.simgeIc(s)}</svg></g>`
          + (bitti ? `<g transform="rotate(${m * 180 / Math.PI}) translate(0 ${-r * .8}) scale(${sm / 100})"><path d="M-26 2L-8 20 28 -20" fill="none" stroke="${O}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><path d="M-26 2L-8 20 28 -20" fill="none" stroke="#38c463" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></g>` : '') + '</g>';
      }).join('')
      + simgeler.map((_, i) => `<circle cx="${Math.sin((i + .5) * a) * r * 1.045}" cy="${-Math.cos((i + .5) * a) * r * 1.045}" r="${r * .024}" fill="${jant[2]}" stroke="${O}" stroke-width="${r * .009}"/>`).join('');
  }

  const kod = new URLSearchParams(location.search).get('e');
  if (!kod || !Object.prototype.hasOwnProperty.call(Kodro.etkinlikler, kod)) return;

  // ================================================================ oynatıcı
  const E = Kodro.etkinlikler[kod], R = Kodro[E.resimler], TEMA = R.tema;
  document.title = `Kodro — ${E.ad}`;
  document.body.classList.add('etk-acik');
  oyunEl.dataset.tema = TEMA.ad;
  oyunEl.hidden = false;
  const maddeler = [...E.sorular, ...(E.hayal ? [{ ...E.hayal, hayal: true }] : [])], N = maddeler.length, DILIM = 360 / N;
  const ANAHTAR = `kodro_etkinlik_${kod}`;
  let biten = [], aci = 0, donuyor = false, acik = null;
  try { biten = (JSON.parse(sessionStorage.getItem(ANAHTAR)) || []).filter((i) => i >= 0 && i < N); } catch (_) { biten = []; }
  const sakla = () => { try { sessionStorage.setItem(ANAHTAR, JSON.stringify(biten)); } catch (_) { /* gizli pencere */ } };

  oyunEl.innerHTML = `
    <div class="orman" aria-hidden="true">
      ${TEMA.sahne()}${TEMA.ucan ? `<div class="ucan a1">${TEMA.ucan}</div><div class="ucan a2">${TEMA.ucan}</div>` : ''}
    </div>
    <div class="e-ust">
      <a class="e-dugme geri" href="./etkinlikler.html" aria-label="Etkinliklere dön"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></a>
      <div class="petekler" id="petekler" role="img"></div>
      <button type="button" class="e-dugme" id="e-ses" aria-label="Sesi kapat"></button>
      <button type="button" class="e-dugme" id="e-tam" aria-label="Tam ekran"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
    </div>
    <div class="e-cark">
      <div class="e-kukla kodro" id="k-kodro"></div>
      <div class="cark-kutu" id="cark-kutu" role="button" tabindex="0" aria-label="Çarkı döndür">
        <svg viewBox="-112 -112 224 224" id="cark"><g id="cark-don"></g></svg>
        <div class="cark-orta">${Kodro.puppetSVG('kodro', 'front', 'happy')}</div>
        <div class="cark-ari" id="cark-ari">${TEMA.isaretci}</div>
      </div>
      <div class="e-kukla orbi" id="k-orbi"></div>
      <button type="button" class="e-buyuk" id="dondur">Döndür!</button>
    </div>
    <div class="e-perde" id="perde" hidden></div>
    <div class="e-giris" id="giris"><div class="giris-kutu">
      <div class="giris-ayilar" aria-hidden="true">${TEMA.giris.map(R.portre).join('')}</div>
      <h1>${E.ad}</h1><p>${E.tanit}</p>
      <button type="button" class="e-buyuk" id="basla"><svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>Başla</button>
      <p class="ses-notu" id="ses-notu" hidden>Bu bilgisayarda Türkçe konuşma sesi bulunamadı. Soruları öğretmen okuyabilir.</p>
    </div></div>`;
  const $ = (id) => document.getElementById(id);
  const don = $('cark-don'), perde = $('perde'), ariEl = $('cark-ari');

  // Kuklalar sadece yüz değiştirir; aynı pozda yeniden çizilmez
  const kukla = (kim, poz) => { const k = $(`k-${kim}`); if (k.dataset.p === poz) return; k.dataset.p = poz; k.innerHTML = Kodro.puppetSVG(kim, 'front', poz); };
  const ikisi = (poz) => { kukla('kodro', poz); kukla('orbi', poz); };
  const oku = (metin, sira, olay) => { if (Ses.kapali || !Kodro.sesliOku(metin, sira, olay)) return false; return true; };

  function carkCiz() {
    don.innerHTML = carkIc(R, maddeler.map((m) => m.simge), 100, biten);
    $('petekler').innerHTML = maddeler.map((_, i) => `<i class="${i < biten.length ? 'dolu' : ''}"></i>`).join('');
    $('petekler').setAttribute('aria-label', `${N} sorudan ${biten.length} tamam`);
  }
  const cevir = () => { don.setAttribute('transform', `rotate(${aci})`); };

  // Çark hangi dilimde duracak: kalanlardan rastgele; hayal sorusu en sona kalır
  function sec() {
    const k = maddeler.map((_, i) => i).filter((i) => !biten.includes(i)), soru = k.filter((i) => !maddeler[i].hayal);
    const l = soru.length ? soru : k;
    return l[Math.floor(Math.random() * l.length)];
  }
  function dondur() {
    if (donuyor || acik !== null || biten.length >= N) return;
    donuyor = true; Ses.baslat(); Ses.vuus(); $('dondur').disabled = true; ikisi('surprised');
    oyunEl.classList.add('donuyor'); don.querySelectorAll('.secili').forEach((d) => d.classList.remove('secili'));
    const i = sec(), bas = aci, sapma = (Math.random() - .5) * DILIM * .6;
    const hedef = bas + 360 * (sakin ? 1 : 5) + ((((-i * DILIM + sapma) - bas) % 360) + 360) % 360, sure = sakin ? 900 : 4600, t0 = performance.now();
    let son = Math.floor((bas + DILIM / 2) / DILIM);
    const kare = (t) => {
      const u = Math.min(1, (t - t0) / sure), y = 1 - (1 - u) ** 3.400;
      aci = bas + (hedef - bas) * y; cevir();
      const d = Math.floor((aci + DILIM / 2) / DILIM);
      if (d !== son) { son = d; Ses.tik(u < .5); ariEl.animate([{ rotate: '0deg' }, { rotate: '-16deg' }, { rotate: '0deg' }], { duration: 110 }); }
      if (u < 1) { requestAnimationFrame(kare); return; }
      aci = ((hedef % 360) + 360) % 360; cevir(); durdu(i);
    };
    requestAnimationFrame(kare);
  }
  function durdu(i) {
    donuyor = false; acik = i; oyunEl.classList.remove('donuyor'); Ses.dur(); ikisi('happy');
    const d = don.querySelector(`[data-i="${i}"]`); d.classList.add('secili'); d.parentNode.appendChild(d);
    setTimeout(() => (maddeler[i].hayal ? hayalAc(i) : soruAc(i)), sakin ? 200 : 1000);
  }

  // ---------------------------------------------------------------- soru
  const hoparlor = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9Z" fill="currentColor"/><path d="M16 8.500a5 5 0 0 1 0 7M18.500 6a8.500 8.500 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  let okumaNo = 0;
  function soruAc(i) {
    const q = maddeler[i], cevaplar = [{ y: q.dogru[0], r: q.dogru[1], d: true }, { y: q.yanlis[0], r: q.yanlis[1], d: false }];
    if (Math.random() < .5) cevaplar.reverse();
    perde.hidden = false; perde.className = 'e-perde soru'; oyunEl.classList.add('soruda');
    perde.innerHTML = `<div class="soru-ust"><span class="soru-simge">${R.simge(q.simge)}</span><h2>${q.soru}</h2><button type="button" class="e-dugme oku" aria-label="Soruyu dinle">${hoparlor}</button></div>
      <div class="cevaplar">${cevaplar.map((s, n) => `<button type="button" class="cevap s${n}" data-n="${n}"><span class="cevap-resim">${R.kart(s.r)}</span><span class="cevap-yazi">${s.y}</span><span class="cevap-isaret" aria-hidden="true"></span></button>`).join('')}</div>
      <div class="soru-alt" aria-live="polite"></div>`;
    const kartlar = [...perde.querySelectorAll('.cevap')];
    kartlar.forEach((_, n) => setTimeout(() => { if (acik === i) Ses.kart(n); }, 350 + n * 220));
    const hepsiniOku = () => {
      const no = ++okumaNo, parla = (n) => { if (no === okumaNo) kartlar.forEach((k, m) => k.classList.toggle('okunan', m === n)); };
      if (!oku(q.soru, false)) return;
      cevaplar.forEach((s, n) => oku(s.y, true, { basla: () => parla(n), bitti: () => parla(-1) }));
    };
    const zaman = setTimeout(hepsiniOku, 700);
    perde.querySelector('.oku').onclick = hepsiniOku;
    let bitti = false;
    kartlar.forEach((k, n) => { k.onclick = () => {
      if (bitti || k.disabled) return;
      clearTimeout(zaman); okumaNo++; kartlar.forEach((q2) => q2.classList.remove('okunan'));
      if (!cevaplar[n].d) {
        k.classList.add('yanlis'); k.disabled = true; Ses.yanlis(); ikisi('thinking'); oku('Bir daha düşün!');
        return;
      }
      bitti = true; k.classList.add('dogru'); kartlar[1 - n].classList.add('sonuk'); kartlar.forEach((q2) => { q2.disabled = true; });
      Ses.dogru(); ikisi('celebrate'); konfeti(k); oku(`Aferin! ${q.bilgi}`);
      const alt = perde.querySelector('.soru-alt'); alt.innerHTML = `<p>${q.bilgi}</p><button type="button" class="e-buyuk">Devam</button>`;
      alt.querySelector('button').onclick = () => tamam(i);
    }; });
  }
  function tamam(i) {
    if (acik !== i) return;
    acik = null; okumaNo++; biten.push(i); sakla(); if (window.speechSynthesis) speechSynthesis.cancel();
    perde.classList.add('kapaniyor');
    setTimeout(() => {
      perde.hidden = true; perde.innerHTML = ''; oyunEl.classList.remove('soruda'); carkCiz(); Ses.bal(); ikisi('happy');
      const p = $('petekler').children[biten.length - 1]; if (p) p.classList.add('yeni');
      $('dondur').disabled = false;
      if (biten.length >= N) setTimeout(bitis, 700);
    }, 260);
  }
  function konfeti(hedef, adet = 26) {
    if (sakin) return;
    const r = hedef.getBoundingClientRect();
    for (let i = 0; i < adet; i++) {
      const k = el('i', 'kfeti'); k.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height * .4}px;background:${['#f04d3e', '#ffc83d', '#35c8ff', '#38c463', '#fff', '#a06be8'][i % 6]}`;
      oyunEl.appendChild(k);
      const a = Math.random() * 6.283, d = 140 + Math.random() * Math.max(180, r.width * .7);
      k.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 60}px) rotate(${Math.random() * 500}deg)`, opacity: 1, offset: .55 }, { transform: `translate(${Math.cos(a) * d * 1.150}px,${Math.sin(a) * d + 160}px) rotate(${Math.random() * 900}deg)`, opacity: 0 }], { duration: 1300 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.5,1)' }).onfinish = () => k.remove();
    }
  }

  // ---------------------------------------------------------------- hayal sorusu
  // Doğru ya da yanlış yok: çocuk çıkartmaları ormana koyar, kurduğu sahneyi anlatır.
  function hayalAc(i) {
    const q = maddeler[i];
    perde.hidden = false; perde.className = 'e-perde hayal'; ikisi('happy');
    perde.innerHTML = `<div class="soru-ust"><span class="soru-simge">${R.simge(q.simge)}</span><h2>${q.soru}</h2><button type="button" class="e-dugme oku" aria-label="Soruyu dinle">${hoparlor}</button></div>
      <div class="hayal-govde">
        <div class="hayal-sahne" id="hayal-sahne">${R.hayalSahne()}<button type="button" class="hayal-sil">↺ Temizle</button></div>
        <div class="ipuclari">${q.ipuclari.map(([y, r]) => `<button type="button" class="ipucu"><span>${R.cikartma(r)}</span>${y}</button>`).join('')}</div>
        <div class="cikartmalar" aria-label="Çıkartmalar">${Object.entries(R.CIKARTMALAR).map(([k, ad]) => `<button type="button" data-c="${k}" aria-label="${ad}">${R.cikartma(k)}</button>`).join('')}</div>
      </div>
      <div class="soru-alt"><button type="button" class="e-buyuk" id="anlattim">Hayalimi anlattım!</button></div>`;
    const sahne = $('hayal-sahne');
    const tumunu = () => { if (oku(q.soru)) oku(q.yonerge, true); };
    const zaman = setTimeout(tumunu, 700);
    perde.querySelector('.oku').onclick = tumunu;
    perde.querySelectorAll('.ipucu').forEach((b, n) => { b.onclick = () => { clearTimeout(zaman); Ses.kart(n % 3); oku(q.ipuclari[n][0]); b.classList.add('secili'); }; });
    perde.querySelector('.hayal-sil').onclick = () => { sahne.querySelectorAll('.cikartma').forEach((c) => c.remove()); Ses.birak(); };
    // Sahnedeki çıkartma: sürükle, dışarı bırakırsan kalkar
    function yapistir(ad, x, y) {
      const c = el('div', 'cikartma', R.cikartma(ad)); sahne.appendChild(c);
      const koy = (px, py) => { const r = sahne.getBoundingClientRect(); c.style.left = `${(px - r.left) / r.width * 100}%`; c.style.top = `${(py - r.top) / r.height * 100}%`; };
      koy(x, y);
      c.koy = koy;
      c.onpointerdown = (ev) => { ev.preventDefault(); tut(c, ev); };
      return c;
    }
    function tut(c, ev) {
      const id = ev.pointerId; sahne.appendChild(c); c.classList.add('tutulan');
      const oyna = (e2) => { if (e2.pointerId === id) c.koy(e2.clientX, e2.clientY); };
      const birak = (e2) => {
        if (e2.pointerId !== id) return;
        removeEventListener('pointermove', oyna); removeEventListener('pointerup', birak); removeEventListener('pointercancel', birak);
        c.classList.remove('tutulan'); Ses.birak();
        const r = sahne.getBoundingClientRect();
        if (e2.clientX < r.left || e2.clientX > r.right || e2.clientY < r.top || e2.clientY > r.bottom) c.remove();
      };
      addEventListener('pointermove', oyna); addEventListener('pointerup', birak); addEventListener('pointercancel', birak);
    }
    const YER = [[.16, .72], [.84, .7], [.3, .84], [.7, .84], [.14, .2], [.86, .18], [.34, .22], [.68, .22], [.24, .5], [.78, .48], [.1, .9], [.92, .9]];
    let yer = 0;
    perde.querySelectorAll('.cikartmalar button').forEach((b) => {
      let bas = null;
      b.onpointerdown = (ev) => {
        clearTimeout(zaman); ev.preventDefault(); if (b.hasPointerCapture && b.hasPointerCapture(ev.pointerId)) b.releasePointerCapture(ev.pointerId);
        bas = { x: ev.clientX, y: ev.clientY, id: ev.pointerId }; Ses.birak();
        const git = (e2) => { if (bas && e2.pointerId === bas.id && Math.hypot(e2.clientX - bas.x, e2.clientY - bas.y) > 12) { bitir(); tut(yapistir(b.dataset.c, e2.clientX, e2.clientY), e2); } };
        const kalk = (e2) => { if (bas && e2.pointerId === bas.id) { bitir(); dokun(); } };
        const bitir = () => { bas = null; removeEventListener('pointermove', git); removeEventListener('pointerup', kalk); removeEventListener('pointercancel', kalk); };
        addEventListener('pointermove', git); addEventListener('pointerup', kalk); addEventListener('pointercancel', kalk);
      };
      // Dokunmak da yeter: çıkartma sahnede boş bir yere konar
      const dokun = () => { const r = sahne.getBoundingClientRect(), [u, v] = YER[yer++ % YER.length]; yapistir(b.dataset.c, r.left + r.width * u, r.top + r.height * v).classList.add('pop'); };
      b.onkeydown = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); dokun(); } };
    });
    $('anlattim').onclick = () => {
      clearTimeout(zaman); $('anlattim').disabled = true; Ses.dogru(); Ses.alkis(); ikisi('celebrate'); konfeti(sahne, 60); oku(q.kutlama);
      perde.querySelector('.soru-alt').innerHTML = `<p>${q.kutlama}</p><button type="button" class="e-buyuk">Devam</button>`;
      perde.querySelector('.soru-alt button').onclick = () => tamam(i);
    };
  }

  // ---------------------------------------------------------------- bitiş
  function bitis() {
    const b = E.bitis; perde.hidden = false; perde.className = 'e-perde bitis'; Ses.final(); ikisi('celebrate');
    perde.innerHTML = `<h2>${b.baslik}</h2><p>${b.alt}</p><div class="aile">${b.turler.map((t, i) => `<button type="button" style="--i:${i};background:${R.TUR[t].zemin}" data-t="${t}">${R.portre(t)}<span>${R.TUR[t].ad}</span></button>`).join('')}</div><div class="soru-alt"><button type="button" class="e-buyuk" id="yeniden">Yeniden oyna</button><a class="e-ikinci" href="./etkinlikler.html">Etkinlikler</a></div>`;
    perde.querySelectorAll('.aile button').forEach((k, n) => { k.onclick = () => { Ses.kart(n % 4); oku(R.TUR[k.dataset.t].ad); k.animate([{ scale: 1 }, { scale: 1.120, rotate: '-4deg' }, { scale: 1 }], { duration: 420 }); }; });
    setTimeout(() => { oku(b.baslik); oku(b.alt, true); }, 900);
    konfeti(perde.querySelector('.aile'), 80);
    $('yeniden').onclick = () => { biten = []; sakla(); perde.hidden = true; perde.innerHTML = ''; carkCiz(); ikisi('happy'); $('dondur').disabled = false; };
  }

  // ---------------------------------------------------------------- düğmeler
  const sesSimge = () => { $('e-ses').innerHTML = Ses.kapali ? '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9Z" fill="currentColor"/><path d="M16.500 9.500l5 5M21.500 9.500l-5 5"/></svg>' : hoparlor; $('e-ses').setAttribute('aria-label', Ses.kapali ? 'Sesi aç' : 'Sesi kapat'); };
  $('e-ses').onclick = () => { Ses.baslat(); Ses.sustur(!Ses.kapali); sesSimge(); };
  $('e-tam').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (oyunEl.requestFullscreen) oyunEl.requestFullscreen().catch(() => {}); };
  $('dondur').onclick = dondur;
  const kutu = $('cark-kutu');
  kutu.addEventListener('pointerup', dondur); // dokunmak da savurmak da çevirir
  kutu.onkeydown = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); dondur(); } };
  $('basla').onclick = () => {
    Ses.baslat(); Ses.muzikAc(TEMA.ad); $('giris').classList.add('kapaniyor'); setTimeout(() => { $('giris').remove(); }, 320);
    if (biten.length >= N) { bitis(); return; }
    oku(`${E.ad}. Çarkı çevir!`);
  };
  const sesVarMi = () => { $('ses-notu') && ($('ses-notu').hidden = !!(window.speechSynthesis && speechSynthesis.getVoices().some((v) => /^tr/i.test(v.lang)))); };
  setTimeout(sesVarMi, 1500); if (window.speechSynthesis) speechSynthesis.addEventListener('voiceschanged', sesVarMi);
  addEventListener('pagehide', () => { Ses.muzikKapat(); if (window.speechSynthesis) speechSynthesis.cancel(); });
  document.addEventListener('visibilitychange', () => { if ($('giris')) return; if (document.hidden) Ses.muzikKapat(); else Ses.muzikAc(TEMA.ad); });

  carkCiz(); cevir(); ikisi('happy'); sesSimge();
})();
