// fare.js — Fare Okulu (?okul=fare) ve Klavye Okulu (?okul=klavye).
// Kod içermeyen iki ayrı içerik; sınıflardan bağımsız çalışırlar.
//
// Tasarım ilkeleri:
// - Okuma gerektirmez: yönerge seslendirilir (bilgisayarda Türkçe ses varsa),
//   hayalet imleç hareketi gösterir, sol alttaki fare doğru tuşu yakar.
// - Süre, can, "yanlış" yok. Takılan çocuğa ipucu kendiliğinden tekrar gelir.
// - Beceriler kolaydan zora: gezdir → tıkla → çift tıkla → sağ tuş → taşı →
//   basılı tutup izle → teker → hepsi bir arada (boyama). Her etkinlik 3 aşama.
// Yeni etkinlik eklemek için ETKINLIKLER dizisine bir kayıt eklemek yeterli.
(function () {
  const G = 1280, Y = 720, O = '#16223f';
  const ogretmenMi = location.hash === '#sertifika';
  const P = new URLSearchParams(location.search);
  // Eski bağlantılar sınıf sayfasına gider
  if (P.get('sinif') && !ogretmenMi) location.replace(`./sinif.html?sinif=${P.get('sinif')}`);
  const OKUL = ['fare', 'klavye'].includes(P.get('okul')) ? P.get('okul') : null;
  const OYUN_BELGESI = P.get('okul') === 'oyun'; // 3. sınıf Ünite 9 sertifikası
  const KAYIT = OKUL === 'klavye' ? 'kodro_klavye_v1' : 'kodro_fare_v1';
  const sahne = document.getElementById('sahne');
  const Ses = Kodro.Sound;
  let k = 1, temizlik = null, el = null; // el: açık aşamanın bağlamı

  // ---------- Kayıt ----------
  const oku = () => { try { return JSON.parse(localStorage.getItem(KAYIT) || localStorage.getItem('kodro_sinif1_v1')) || {}; } catch (e) { return {}; } };
  const veri = Object.assign({ biten: {}, sessiz: false }, oku());
  const yaz = () => { try { localStorage.setItem(KAYIT, JSON.stringify(veri)); } catch (e) { /* kayıtsız da çalışır */ } };

  // ---------- Yardımcılar ----------
  const ekle = (ana, cls, html = '', st = '', tag = 'div') => {
    const d = document.createElement(tag);
    d.className = cls; d.innerHTML = html; d.style.cssText = st; ana.appendChild(d); return d;
  };
  const nesne = (ana, cls, x, y, w, h, html) => ekle(ana, `n ${cls}`, html, `left:${x}px;top:${y}px;width:${w}px;height:${h}px`);
  const koy = (e, x, y) => { e.style.left = `${x}px`; e.style.top = `${y}px`; };
  const uzak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const karis = (d) => { const a = d.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const kukla = (kim, poz = 'idle') => `<div class="pf">${Kodro.puppetSVG(kim, 'front', poz)}</div>`;
  const resim = (ad) => `<img src="./assets/items/${ad}.svg" alt="" draggable="false">`;
  const nokta = (e) => { const r = sahne.getBoundingClientRect(); return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }; };
  const cal = (ad) => { if (!veri.sessiz) Ses[ad](); };

  function soyle(metin) {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    if (veri.sessiz) return;
    const sesler = speechSynthesis.getVoices().filter((s) => /^tr/i.test(s.lang));
    if (!sesler.length) return; // Türkçe ses yoksa yabancı aksanla okutma
    const u = new SpeechSynthesisUtterance(metin);
    u.voice = sesler.find((s) => s.localService) || sesler[0];
    u.lang = 'tr-TR'; u.rate = 0.9; u.pitch = 1.15;
    speechSynthesis.speak(u);
  }
  if (window.speechSynthesis) speechSynthesis.getVoices(); // listeyi önceden yükletir

  // ---------- Çizimler ----------
  const svg = (w, h, ic) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${ic}</svg>`;
  const cz = `stroke="${O}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const YP = 'M50 6L63 35 95 39 71 61 78 93 50 77 22 93 29 61 5 39 37 35Z';
  const yildiz = (dolu = true) => svg(100, 100, `<path d="${YP}" fill="${dolu ? '#ffc83d' : '#e3e9f5'}" ${cz}/>${dolu ? '<path d="M50 20L41 41 22 44" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>' : ''}`);
  const balon = (r) => svg(100, 150, `<path d="M50 112q-10 14 2 34" fill="none" ${cz}/><path d="M42 118L50 104 58 118Z" fill="${r}" ${cz}/><ellipse cx="50" cy="56" rx="43" ry="52" fill="${r}" ${cz}/><path d="M24 48q3-20 17-27" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".8"/>`);
  const kutu = (r) => svg(120, 120, `<path d="M14 50H106V112H14Z" fill="${r}" ${cz}/><path d="M50 50H70V112H50Z" fill="#fff" opacity=".9"/><path d="M14 50H106V112H14Z" fill="none" ${cz}/><g class="kapak"><path d="M60 28C40 -4 16 14 34 28ZM60 28C80 -4 104 14 86 28Z" fill="#ffc83d" ${cz}/><path d="M8 28H112V52H8Z" fill="${r}" ${cz}/><path d="M50 28H70V52H50Z" fill="#fff" opacity=".9"/></g>`);
  const bulut = () => svg(150, 110, '<path d="M36 96a30 30 0 0 1-2-60 38 38 0 0 1 70-9 34 34 0 0 1 14 69Z" fill="#fff" stroke="#b9d3f2" stroke-width="5"/>');
  const roket = () => svg(100, 170, `<path d="M36 132Q50 176 64 132Z" fill="#ffc83d" ${cz}/><path d="M24 84L6 124 28 122ZM76 84L94 124 72 122Z" fill="#f04d3e" ${cz}/><path d="M50 5C82 36 82 92 70 132H30C18 92 18 36 50 5Z" fill="#fff" ${cz}/><path d="M50 5C62 17 69 31 72 45H28C31 31 38 17 50 5Z" fill="#f04d3e" ${cz}/><circle cx="50" cy="74" r="15" fill="#35c8ff" ${cz}/>`);
  const ay = () => svg(160, 160, `<circle cx="80" cy="80" r="72" fill="#ffe9a8" ${cz}/><g fill="#eccb73"><circle cx="54" cy="56" r="14"/><circle cx="104" cy="92" r="18"/><circle cx="62" cy="112" r="9"/><circle cx="104" cy="44" r="8"/></g>`);
  const sandik = () => svg(150, 110, `<path d="M12 48Q12 10 46 10H104Q138 10 138 48Z" fill="#c97a35" ${cz}/><path d="M12 48H138V102H12Z" fill="#a85f25" ${cz}/><path d="M30 12V102M120 12V102" stroke="#ffc83d" stroke-width="10"/><rect x="62" y="38" width="26" height="30" rx="5" fill="#ffc83d" ${cz}/>`);
  const sepet = (r) => svg(220, 170, `<path d="M36 64Q110 -40 184 64" fill="none" stroke="${O}" stroke-width="18"/><path d="M36 64Q110 -40 184 64" fill="none" stroke="${r}" stroke-width="9"/><path d="M18 72H202L180 160H40Z" fill="${r}" ${cz}/><path d="M32 100H188M38 128H182M74 76L82 158M110 76V158M146 76L138 158" stroke="#fff" stroke-width="5" opacity=".5"/><rect x="8" y="58" width="204" height="26" rx="13" fill="${r}" ${cz}/>`);
  const firca = () => svg(120, 120, `<path d="M104 8Q116 16 108 28L62 78 44 62Z" fill="#35c8ff" ${cz}/><path d="M44 62L62 78 52 88 34 72Z" fill="#fff" ${cz}/><path d="M34 72L52 88Q44 112 8 110 22 100 20 88 22 74 34 72Z" fill="#f04d3e" ${cz}/>`);
  const yolIkon = () => svg(190, 110, `<path d="M16 88C60 88 50 26 94 26S130 84 176 58" fill="none" stroke="${O}" stroke-width="34" stroke-linecap="round"/><path d="M16 88C60 88 50 26 94 26S130 84 176 58" fill="none" stroke="#ffe9a8" stroke-width="24" stroke-linecap="round"/><path d="M16 88C60 88 50 26 94 26S130 84 176 58" fill="none" stroke="#e0a526" stroke-width="5" stroke-dasharray="10 14" stroke-linecap="round"/>`);
  const BLOKYOL = 'M8 8H40Q44 20 56 20T72 8H292V68H72Q68 80 56 80T40 68H8Z';
  const blok = (r, ok) => svg(300, 84, `<path d="${BLOKYOL}" fill="${r}" ${cz}/><g transform="translate(170 39) rotate(${ok})"><path d="M-28 -7H6V-20L30 0 6 20V7H-28Z" fill="#fff"/></g>`);
  const lamba = (r) => svg(110, 150, `<path d="M55 8C84 8 101 29 101 54 101 80 80 88 76 108H34C30 88 9 80 9 54 9 29 26 8 55 8Z" class="cam" fill="${r}" ${cz}/><path d="M34 108H76V126Q76 142 55 142T34 126Z" fill="#a9bcdd" ${cz}/><path d="M36 120H74" ${cz}/><path d="M28 50q4-18 20-23" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".85"/>`);
  const parcaIkon = () => svg(120, 120, `<path d="M14 38H42A17 17 0 1 1 68 38H96V62A17 17 0 1 1 96 88V112H14Z" fill="#a06be8" ${cz}/><path d="M28 54V96" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>`);
  const esIkon = () => svg(170, 120, `<rect x="12" y="16" width="66" height="88" rx="14" fill="#35a8e8" ${cz}/><g transform="translate(24 40) scale(.42)"><path d="${YP}" fill="#fff"/></g><rect x="92" y="16" width="66" height="88" rx="14" fill="#fff" ${cz}/><g transform="translate(101 36) scale(.48)"><path d="${YP}" fill="#ffc83d" ${cz}/></g>`);
  const sagIkon = () => svg(100, 150, '<path d="M50 34V14" fill="none" stroke="#16223f" stroke-width="6" stroke-linecap="round"/><path d="M8 84V100Q8 144 50 144T92 100V84Z" fill="#dfe8f8" stroke="#16223f" stroke-width="5"/><path d="M8 84V78Q8 34 50 34V84Z" fill="#fff" stroke="#16223f" stroke-width="5"/><path d="M92 84V78Q92 34 50 34V84Z" fill="#f04d3e" stroke="#16223f" stroke-width="5"/>');
  const IMLEC = svg(64, 64, '<path d="M5 4v46l12-10 8 19 11-5-8-18h16Z" fill="#fff" stroke="#f04d3e" stroke-width="5" stroke-linejoin="round"/>');
  const OK = svg(100, 70, '<path d="M8 26H56V6L92 35 56 64V44H8Z" fill="#fff" stroke="#16223f" stroke-width="5" stroke-linejoin="round"/>');
  const TIK = svg(64, 64, '<path d="M10 34L26 50 54 16" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>');
  const EV = svg(64, 64, `<path d="M6 32L32 8 58 32M14 28V56H50V28" fill="#ffe9a8" ${cz}/><path d="M26 56V40H38V56" fill="#f04d3e" ${cz}/>`);
  const HOPARLOR = svg(64, 64, `<path d="M6 24H18L34 10V54L18 40H6Z" fill="#35c8ff" ${cz}/><g class="dalga" fill="none" ${cz}><path d="M42 24q6 8 0 16M50 16q12 16 0 32"/></g><path class="carpi" d="M44 24L58 40M58 24L44 40" stroke="#f04d3e" stroke-width="7" stroke-linecap="round"/>`);
  const FARE = svg(148, 206, `<path d="M74 48V20Q74 2 96 6" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round"/>
    <path class="tus" d="M24 92Q24 46 72 46V108H24Z" style="display:none"/>
    <path d="M24 106V138Q24 190 74 190T124 138V106Z" fill="#dfe8f8" ${cz}/><path class="tus f-sol" d="M24 106V96Q24 46 74 46V106Z" ${cz}/><path class="tus f-sag" d="M124 106V96Q124 46 74 46V106Z" ${cz}/><rect class="teker" x="64" y="62" width="20" height="34" rx="10" ${cz}/>
    <g class="oklar yon4" fill="#ffc83d" stroke="${O}" stroke-width="4" stroke-linejoin="round"><path d="M-6 128L12 114V142ZM154 128L136 114V142ZM74 212L60 196H88Z"/></g>
    <g class="oklar dik" fill="#ffc83d" stroke="${O}" stroke-width="4" stroke-linejoin="round"><path class="yk" d="M118 52L136 28 154 52Z"/><path class="as" d="M118 72L136 96 154 72Z"/></g>`);

  // ---------- Ortak ekran parçaları ----------
  function olcekle() {
    k = Math.min(innerWidth / G, innerHeight / Y);
    sahne.style.transform = `translate(${(innerWidth - G * k) / 2}px,${(innerHeight - Y * k) / 2}px) scale(${k})`;
  }
  addEventListener('resize', olcekle);

  function sesDugmesi() {
    const b = ekle(sahne, `yuvar ses${veri.sessiz ? ' kapali' : ''}`, HOPARLOR, '', 'button');
    b.setAttribute('aria-label', 'Sesi aç veya kapat');
    b.onclick = () => { veri.sessiz = !veri.sessiz; yaz(); b.classList.toggle('kapali', veri.sessiz); if (veri.sessiz) { if (window.speechSynthesis) speechSynthesis.cancel(); } else cal('collect'); };
  }

  function konfeti(adet = 60) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const R = ['#ffc83d', '#f04d3e', '#35c8ff', '#38c463', '#fff'];
    for (let i = 0; i < adet; i++) {
      const c = ekle(sahne, 'konfeti', '', `left:${Math.random() * G}px;top:-40px;background:${R[i % 5]}`);
      c.animate([{ transform: 'rotate(0)' }, { transform: `translate(${Math.random() * 200 - 100}px,${Y + 80}px) rotate(${Math.random() * 1400 - 700}deg)` }], { duration: 1500 + Math.random() * 1300, easing: 'ease-in' }).onfinish = () => c.remove();
    }
  }

  function bosalt() {
    if (temizlik) temizlik();
    temizlik = el = null;
    if (window.speechSynthesis) speechSynthesis.cancel();
    sahne.innerHTML = '';
  }

  const biten = (e) => veri.biten[e.id] || 0;
  const bittiMi = (o = 'fare') => OKULLAR[o].liste.every((e) => biten(e) >= 3);
  const belgeVar = (o) => (veri.belge === 1 ? o === 'fare' : !!(veri.belge || {})[o]);

  const anaSayfa = () => { location.href = './index.html#okullar'; };
  // Okul belirtilmeden gelindiyse
  function secim() {
    bosalt();
    document.body.className = '';
    ekle(sahne, 'baslik', 'Hangi okula gidelim?', '', 'h1');
    const ev = ekle(sahne, 'yuvar ev', EV, '', 'button'); ev.setAttribute('aria-label', 'Kodro ana sayfası'); ev.onclick = anaSayfa;
    sesDugmesi();
    [['fare', 'Fareyi tut, tıkla, sürükle', `<span class="s-resim minik">${FARE}${Kodro.puppetSVG('orbi', 'front', 'happy')}</span>`], ['klavye', 'Harfleri bul, kelime yaz', `<span class="s-resim defterli">${Kodro.klavyeSVG()}${Kodro.puppetSVG('kodro', 'front', 'happy')}</span>`]].forEach(([o, alt, r], i) => {
      const b = ekle(sahne, `sinif-sec s${i}`, `${r}<b>${OKULLAR[o].ad}</b><span>${alt}</span>`, `left:${i ? 670 : 110}px`, 'button');
      b.onclick = () => { location.href = `./fare.html?okul=${o}`; };
    });
  }

  // ---------- Sertifika ekranı ----------
  // ogretmen: sertifika.html'den gelindiyse (fare.html#sertifika) kilit yok.
  function sertifika(ogretmen, okul) {
    const acikOkul = ogretmen ? ['fare', 'klavye', 'oyun'] : [OKUL || 'oyun'];
    if (!acikOkul.includes(okul)) okul = acikOkul[0];
    const U = OKULLAR[okul];
    bosalt();
    document.body.className = 'kagit';
    const ev = ekle(sahne, 'yuvar ev', EV, '', 'button');
    ev.setAttribute('aria-label', 'Geri dön');
    ev.onclick = () => { if (ogretmen) location.href = './sertifika.html'; else if (okul === 'oyun') location.href = './sinif.html?sinif=3'; else menu(okul); };
    if (acikOkul.length > 1) {
      const sk = ekle(sahne, 'sekmeler');
      acikOkul.forEach((o) => { const b = ekle(sk, o === okul ? 'secili' : '', OKULLAR[o].belge, '', 'button'); b.onclick = () => { const ad = document.getElementById('s-ad').value; sertifika(ogretmen, o); const y = document.getElementById('s-ad'); y.value = ad; y.dispatchEvent(new Event('input', { bubbles: true })); }; });
    } else ekle(sahne, 'baslik', `${U.belge} Sertifikası`, 'font-size:46px;top:28px', 'h1');
    const bugun = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
    const f = ekle(sahne, 'form', `<label>Öğrencinin adı soyadı<textarea id="s-ad" rows="${ogretmen ? 3 : 2}" maxlength="4000" placeholder="Adını yaz"></textarea></label><small>Birden çok öğrenci için her satıra bir ad yaz.</small>
      <label>Öğretmenin adı (isteğe bağlı)<input id="s-ogr" maxlength="40"></label><label>Tarih<input id="s-tar" maxlength="30" value="${bugun}"></label>
      <div class="turler"><button data-t="yildizli"><canvas width="297" height="210"></canvas>Yıldızlı</button><button data-t="sade"><canvas width="297" height="210"></canvas>Sade</button></div>`);
    const on = ekle(sahne, 'onizleme', '', '', 'canvas'); on.width = 1485; on.height = 1050;
    const pdf = ekle(sahne, 'is', 'PDF indir', 'left:676px', 'button'), yz = ekle(sahne, 'is mavi', 'Yazdır', 'left:962px', 'button');
    const durum = ekle(sahne, 'durum', '');
    const S = Kodro.FareSertifika, al = (id) => f.querySelector(id).value.trim();
    let tur = 'yildizli', bekle = 0;
    f.querySelector('#s-ogr').value = veri.ogretmen || '';
    if (!ogretmen && veri.ad) f.querySelector('#s-ad').value = veri.ad;
    const adlar = () => al('#s-ad').split(/\r?\n/).map((s) => (s.split('\t').find((h) => h.trim()) || '').trim()).filter(Boolean);
    const bilgi = (ad, t = tur) => ({ ad, tur: t, ogretmen: al('#s-ogr'), tarih: al('#s-tar'), okul, etkinlikler: U.liste.map((e) => ({ ad: e.ad, ikon: e.ikon() })), yildiz: yildiz(), fare: FARE });
    const tazele = async () => {
      const no = ++bekle, n = adlar();
      await S.ciz(on, bilgi(n[0] || ''));
      if (no !== bekle) return;
      durum.textContent = n.length > 1 ? `${n.length} öğrenci: tek dosyada ${n.length} sayfa` : '';
    };
    f.querySelectorAll('[data-t]').forEach((b) => {
      S.ciz(b.firstChild, bilgi('Ad Soyad', b.dataset.t));
      b.classList.toggle('secili', b.dataset.t === tur);
      b.onclick = () => { tur = b.dataset.t; f.querySelectorAll('[data-t]').forEach((q) => q.classList.toggle('secili', q === b)); cal('turn'); tazele(); };
    });
    f.addEventListener('input', () => { veri.ogretmen = al('#s-ogr'); yaz(); tazele(); });
    const uret = (is) => async () => {
      const n = adlar();
      if (!n.length) { durum.textContent = 'Önce adı yaz.'; f.querySelector('#s-ad').focus(); return; }
      pdf.disabled = yz.disabled = true;
      try { await is(n.map((ad) => bilgi(ad)), (i) => { durum.textContent = `Hazırlanıyor: ${i} / ${n.length}`; }); durum.textContent = 'Hazır!'; if (!ogretmen) { veri.belge = { ...(veri.belge === 1 ? { fare: 1 } : veri.belge), [okul]: 1 }; yaz(); } } catch (e) { durum.textContent = 'Sertifika hazırlanamadı. Yeniden dene.'; console.error(e); }
      pdf.disabled = yz.disabled = false;
    };
    pdf.onclick = uret(S.pdf); yz.onclick = uret(S.yazdir);
    tazele();
  }

  // ---------- Menü ----------
  function menu(okul) {
    const U = OKULLAR[okul] || OKULLAR.fare, L = U.liste;
    bosalt();
    document.body.className = U.tema;
    const hepsi = bittiMi(U.id);
    ekle(sahne, 'baslik', hepsi ? U.usta : U.ad, '', 'h1');
    const ev = ekle(sahne, 'yuvar ev', EV, '', 'button');
    ev.setAttribute('aria-label', 'Kodro ana sayfası');
    ev.onclick = anaSayfa;
    sesDugmesi();
    const kap = ekle(sahne, `kartlar${L.length < 9 ? ' dortlu' : ''}${hepsi ? ' bitmis' : ''}`);
    const sira = L.find((e) => biten(e) < 3);
    L.forEach((e) => {
      const b = ekle(kap, `kart${e === sira ? ' sira' : ''}`, `<span class="resim" style="background:${e.renk}">${e.ikon()}</span><span>${e.ad}</span><span class="puan">${[0, 1, 2].map((i) => yildiz(i < biten(e))).join('')}</span>`, '', 'button');
      b.onclick = () => { cal('collect'); baslat(e, biten(e) >= 3 ? 0 : biten(e)); };
    });
    if (hepsi) {
      konfeti(90);
      const sb = ekle(sahne, `belge-al${belgeVar(okul) ? '' : ' yeni'}`, 'Sertifikam', '', 'button');
      sb.onclick = () => { cal('collect'); sertifika(false, okul); };
    }
    // Öğretmen düğmeleri (küçük ve kenarda)
    const t = ekle(sahne, 'kucuk', 'Tam ekran', 'right:140px', 'button');
    t.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); };
    if (L.some(biten)) {
      const s = ekle(sahne, 'kucuk', 'Yıldızları sil', 'left:140px', 'button');
      s.onclick = () => {
        if (s.dataset.sor) { veri.biten = {}; delete veri.belge; delete veri.izlenen; delete veri.rekor; delete veri.ad; yaz(); menu(okul); return; }
        s.dataset.sor = 1; s.textContent = 'Emin misin?';
        setTimeout(() => { if (s.isConnected) { delete s.dataset.sor; s.textContent = 'Yıldızları sil'; } }, 4000);
      };
    }
  }

  // ---------- Etkinlik çatısı ----------
  function ac(e, no) {
    bosalt();
    const a = e.asamalar[no];
    document.body.className = a.arka || e.arka || OKULLAR[e.okul].tema;
    const iptal = new AbortController(), zaman = new Set(), kapananlar = [];
    let bitti = false, sonHareket = performance.now(), raf = 0;
    const kareler = [];
    const alan = ekle(sahne, 'alan', '', 'position:absolute;inset:0');

    const ev = ekle(sahne, 'yuvar ev', EV, '', 'button');
    ev.setAttribute('aria-label', 'Etkinliklere dön');
    ev.onclick = () => menu(e.okul);
    sesDugmesi();
    const orbi = ekle(sahne, 'pf yardimci', Kodro.puppetSVG('orbi', 'front', 'idle'));
    const soz = ekle(sahne, 'balon-soz', a.soz, '', 'button');
    soz.setAttribute('aria-label', `${a.soz} Tekrar dinle`);
    ekle(sahne, 'asamalar', [0, 1, 2].map((i) => `<span class="${i === no ? 'simdi' : ''}">${yildiz(i < no)}</span>`).join(''));
    const fareEl = ekle(sahne, `fare ${a.fare || e.fare || 'yok'}`, FARE);
    if (e.klavye && document.activeElement) document.activeElement.blur(); // Boşluk/Enter bir düğmeye basmasın

    const c = el = {
      alan, e, no,
      on: (hedef, ad, fn, sec) => hedef.addEventListener(ad, fn, { signal: iptal.signal, ...sec }),
      sonra: (ms, fn) => { const t = setTimeout(() => { zaman.delete(t); fn(); }, ms); zaman.add(t); },
      kare: (fn) => kareler.push(fn),
      ilerledi: () => { sonHareket = performance.now(); hayaletSil(); },
      kapat: (fn) => kapananlar.push(fn),
      soz(m) { soz.textContent = m; soyle(m); },
      uyar(m) { soz.textContent = m; soyle(m); c.sonra(2200, () => { if (!bitti) soz.textContent = a.soz; }); },
      ipucu: null, // () => {tip, a, b} | null
      bitir() {
        if (bitti) return;
        bitti = true; hayaletSil();
        veri.biten[e.id] = Math.max(veri.biten[e.id] || 0, no + 1); yaz();
        orbi.innerHTML = Kodro.puppetSVG('orbi', 'front', 'celebrate');
        sahne.querySelectorAll('.asamalar span')[no].innerHTML = yildiz(true);
        cal('win'); konfeti();
        soz.textContent = ['Harika!', 'Çok güzel!', 'Süpersin!'][no]; soyle(soz.textContent);
        c.sonra(2100, () => (no < 2 ? ac(e, no + 1) : kutla(e)));
      },
    };

    // Hayalet imleç: ne yapılacağını gösterir. Aşama başında bir kez, sonra
    // çocuk 8 saniye ilerleyemezse yeniden.
    let hayalet = null, anim = null;
    function hayaletSil() { if (anim) anim.cancel(); anim = null; if (hayalet) hayalet.remove(); hayalet = null; }
    function goster() {
      const i = !bitti && !hayalet && c.ipucu && c.ipucu();
      if (!i) return;
      hayalet = ekle(sahne, 'hayalet', `<div class="halka"></div>${IMLEC}`);
      const T = (p) => `translate(${p.x}px,${p.y}px)`;
      const bas = { x: 640, y: 620 }, son = i.b || i.a;
      const yol = i.yol || [i.a, son];
      const sureli = i.tip === 'gez' || i.tip === 'surukle';
      const kf = [{ transform: T(bas), opacity: 0 }, { transform: T(bas), opacity: 1, offset: 0.08 }, { transform: T(i.a), offset: 0.38, opacity: 1 }];
      if (sureli) yol.forEach((p, j) => kf.push({ transform: T(p), offset: 0.46 + (0.42 * (j + 1)) / yol.length, opacity: 1 }));
      kf.push({ transform: T(sureli ? son : i.a), opacity: 1, offset: 0.92 }, { transform: T(sureli ? son : i.a), opacity: 0 });
      anim = hayalet.animate(kf, { duration: 3400, easing: 'ease-in-out' });
      const h = hayalet.firstChild, v = { opacity: 1, transform: 'scale(.5)' }, z = { opacity: 0, transform: 'scale(1.3)' };
      if (i.tip === 'tik') h.animate([v, z], { duration: 600, delay: 1500 });
      if (i.tip === 'cift') { h.animate([v, z], { duration: 260, delay: 1500, iterations: 2 }); }
      if (i.tip === 'surukle') h.animate([{ opacity: 1, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(.6)' }], { duration: 1600, delay: 1350 });
      anim.onfinish = () => { hayaletSil(); sonHareket = performance.now(); };
    }
    soz.onclick = () => { soyle(a.soz); hayaletSil(); goster(); };

    // Gerçek farenin tuşları ekrandaki farede yanar
    c.on(window, 'pointerdown', (o) => {
      if (o.button === 2) { fareEl.classList.add('basili-sag'); if (!e.klavye && e.id !== 'teker' && e.id !== 'sag') { soz.textContent = 'O sağ tuş. Sol tuşa bas!'; soyle(soz.textContent); c.sonra(2600, () => { if (!bitti) soz.textContent = a.soz; }); } } else if (o.button === 0) fareEl.classList.add('basili-sol');
    }, { capture: true });
    ['pointerup', 'pointercancel', 'blur'].forEach((ad) => c.on(window, ad, () => fareEl.classList.remove('basili-sol', 'basili-sag')));

    let once = performance.now();
    const dongu = (t) => {
      const dt = Math.min(50, t - once); once = t;
      if (!document.hidden) kareler.forEach((f) => f(t, dt));
      if (t - sonHareket > 8000) { sonHareket = t; goster(); }
      raf = requestAnimationFrame(dongu);
    };
    raf = requestAnimationFrame(dongu);
    temizlik = () => { iptal.abort(); kapananlar.forEach((f) => f()); zaman.forEach(clearTimeout); cancelAnimationFrame(raf); hayaletSil(); };

    a.kur(c);
    soyle(a.soz);
    c.sonra(900, goster);
  }

  // ---------- "Nasıl yapılır" anlatımı ----------
  // Bir oyuna ilk girişte: solda el ve fare, sağda ekranda olan biten. İki tur
  // oynar, sonra oyun kendiliğinden başlar (çocuk henüz tıklamayı bilmeyebilir);
  // yeşil ok beklemeden başlatır. yol: [zaman, x, y] (sağ ekran 480×400),
  // bas: [başla, bitir, tuş], sahne(kap) → her karede çağrılan çizim.
  const EL = `<g class="el" fill="#f4f7fd" stroke="${O}" stroke-width="5" stroke-linejoin="round"><path d="M38 218C20 206 2 178 -4 154 -8 138 12 130 22 146L34 166V150H120V160Q140 168 136 196 130 226 116 244V330H44V252Z"/><path d="M44 290H116" stroke="#35c8ff" stroke-width="12"/><path class="p-orta" d="M78 176V96Q78 80 93 80T108 96V176Z"/><path class="p-isaret" d="M40 176V92Q40 76 55 76T70 92V176Z"/><path d="M30 172H122" stroke="none"/><path d="M42 168Q78 186 118 168V186Q80 204 42 186Z" stroke="none"/></g>`;
  const yer = (d, x, y) => { d.style.left = `${x}px`; d.style.top = `${y}px`; };
  const ANLATIM = {
    gezdir: { soz: 'Elini farenin üstüne koy ve kaydır. Ok da seninle gezer.', yol: [[0, 80, 330], [0.4, 130, 110], [0.8, 370, 220]], bas: [], sahne(k) { const a = nesne(k, 'yildiz', 130, 110, 130, 130, yildiz()), b = nesne(k, 'yildiz', 370, 220, 130, 130, yildiz()); return (t) => { a.classList.toggle('yandi', t > 0.38); b.classList.toggle('yandi', t > 0.78); }; } },
    tikla: { soz: 'Balonun üstüne git. İşaret parmağınla sol tuşa bir kez bas.', yol: [[0, 90, 340], [0.42, 270, 165]], bas: [[0.52, 0.62, 'sol']], sahne(k) { const a = nesne(k, '', 270, 185, 150, 225, balon('#f04d3e')); return (t) => { a.style.opacity = t < 0.56 ? 1 : Math.max(0, 1 - (t - 0.56) * 14); a.style.scale = t < 0.56 ? 1 : 1 + (t - 0.56) * 8; }; } },
    es: { soz: 'Bir karta tıkla, sonra aynısını bul.', yol: [[0, 60, 350], [0.25, 130, 200], [0.4, 130, 200], [0.6, 350, 200]], bas: [[0.29, 0.36, 'sol'], [0.64, 0.71, 'sol']], sahne(k) { const c = [130, 350].map((x) => nesne(k, 'esk', x, 200, 170, 170, `<div class="ic"><div class="sirt">${yildiz()}</div><div class="yuz">${resim('gem_ruby')}</div></div>`)); return (t) => { c[0].classList.toggle('acik', t > 0.33); c[1].classList.toggle('acik', t > 0.68); c.forEach((q) => q.classList.toggle('oldu', t > 0.84)); }; } },
    cift: { soz: 'Kutuya arka arkaya iki kez bas: tık tık!', yol: [[0, 90, 340], [0.36, 245, 225]], bas: [[0.46, 0.51, 'sol'], [0.56, 0.61, 'sol']], sahne(k) { const a = nesne(k, 'kutu', 240, 215, 190, 190, `<div class="odul">${resim('kristal')}</div>${kutu('#35c8ff')}<div class="ikinokta"><i></i><i></i></div>`); return (t) => { a.classList.toggle('bir', t > 0.48); a.classList.toggle('acik', t > 0.58); }; } },
    sag: { soz: 'Bu kez orta parmağınla sağ tuşa bas.', yol: [[0, 90, 340], [0.42, 250, 190]], bas: [[0.52, 0.62, 'sag']], sahne(k) { k.style.background = '#26357f'; const a = nesne(k, 'lamba kir', 245, 190, 170, 231, lamba('#f04d3e')); return (t) => a.classList.toggle('yandi', t > 0.56); } },
    tasi: { soz: 'Sol tuşa bas, bırakma! Götür, sonra parmağını kaldır.', yol: [[0, 60, 330], [0.25, 110, 120], [0.36, 110, 120], [0.74, 350, 270]], bas: [[0.3, 0.8, 'sol']], sahne(k) { const s = nesne(k, '', 350, 300, 210, 162, sepet('#f04d3e')), a = nesne(k, '', 110, 110, 110, 110, resim('gem_ruby')); s.style.zIndex = 2; return (t, p) => { if (t < 0.33) yer(a, 110, 110); else if (t < 0.78) yer(a, p.x, p.y - 10); else yer(a, 350, 262); a.style.zIndex = t > 0.78 ? 1 : 3; }; } },
    yapboz: { soz: 'Parçayı tut, boş yerine taşı ve bırak.', yol: [[0, 60, 340], [0.25, 110, 270], [0.36, 110, 270], [0.74, 334, 160]], bas: [[0.3, 0.8, 'sol']], sahne(k) { nesne(k, 'yuva', 330, 160, 170, 170, '').style.cssText += 'border-radius:8px'; const a = nesne(k, '', 110, 270, 168, 168, parcaIkon()); return (t, p) => { if (t < 0.33) yer(a, 110, 270); else if (t < 0.78) yer(a, p.x, p.y); else yer(a, 334, 160); }; } },
    yol: { soz: 'KODRO’yu tut, parmağını kaldırmadan yolda yavaşça yürüt.', yol: [[0, 60, 130], [0.2, 80, 270], [0.28, 80, 270], [0.5, 200, 200], [0.66, 280, 235], [0.84, 400, 160]], bas: [[0.24, 0.88, 'sol']], sahne(k) { ekle(k, '', `<svg viewBox="0 0 480 400" width="480" height="400"><path d="M80 290Q150 205 200 222T280 258 400 182" fill="none" stroke="${O}" stroke-width="76" stroke-linecap="round"/><path d="M80 290Q150 205 200 222T280 258 400 182" fill="none" stroke="#ffe9a8" stroke-width="66" stroke-linecap="round"/></svg>`, 'position:absolute;inset:0'); nesne(k, '', 410, 165, 80, 80, resim('kristal')); const a = nesne(k, 'gezgin', 80, 245, 120, 120, kukla('kodro')); return (t, p) => { if (t < 0.28) yer(a, 80, 245); else yer(a, p.x, p.y - 22); }; } },
    teker: { soz: 'İşaret parmağınla ortadaki tekeri ileri çevir.', yol: [[0, 330, 300], [1, 330, 300]], bas: [[0.15, 0.85, 'teker']], sahne(k) { k.style.background = '#26357f'; nesne(k, '', 220, 70, 100, 100, ay()); const a = nesne(k, '', 220, 310, 84, 143, roket()); return (t) => { const a2 = Math.max(0, Math.min(1, (t - 0.15) / 0.65)); yer(a, 220, 320 - 160 * (Math.floor(a2 * 4) + Math.min(1, ((a2 * 4) % 1) * 2)) / 4); }; } },
    boya: { soz: 'Sol tuşa bas, bırakmadan gez. Ok nereden geçerse orası çizilir.', yol: [[0, 60, 340], [0.18, 110, 290], [0.28, 110, 290], [0.46, 200, 110], [0.64, 290, 290], [0.82, 390, 120]], bas: [[0.23, 0.86, 'sol']], sahne(k) { k.style.background = '#fff'; const s = ekle(k, '', '<svg viewBox="0 0 480 400" width="480" height="400"><polyline fill="none" stroke="#f04d3e" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/></svg>', 'position:absolute;inset:0').querySelector('polyline'); let n = []; return (t, p) => { if (t < 0.28) n = []; else if (t < 0.83) n.push(`${p.x},${p.y}`); s.setAttribute('points', n.join(' ')); }; } },
  };
  const TUR = 4300; // bir turun süresi (ms)

  function anlat(e, sonra) {
    const a = ANLATIM[e.id];
    bosalt();
    document.body.className = e.arka === 'gece' ? '' : e.arka || '';
    const ev = ekle(sahne, 'yuvar ev', EV, '', 'button');
    ev.setAttribute('aria-label', 'Etkinliklere dön'); ev.onclick = () => menu(e.okul);
    sesDugmesi();
    ekle(sahne, 'pf yardimci', Kodro.puppetSVG('orbi', 'front', 'idle'));
    const soz = ekle(sahne, 'balon-soz genis', a.soz, '', 'button'); soz.onclick = () => soyle(a.soz);
    const fare = ekle(sahne, 'ders-fare', `<svg viewBox="-60 0 270 400">${FARE.replace(/^<svg[^>]*>|<\/svg>$/g, '')}${EL}</svg>`);
    const kap = ekle(sahne, 'ders-ekran');
    const ciz = a.sahne(kap), ok = ekle(kap, 'ders-ok', IMLEC.replace('fill="#fff" stroke="#f04d3e"', `fill="#ffc83d" stroke="${O}"`)), basla = ekle(sahne, 'ders-basla', OK, '', 'button');
    basla.setAttribute('aria-label', 'Etkinliğe başla');
    const cizgi = ekle(basla, 'dolan');
    const ic = fare.firstChild, par = { sol: fare.querySelector('.p-isaret'), sag: fare.querySelector('.p-orta'), teker: fare.querySelector('.p-isaret') };
    const yum = (t) => (t < 0.5 ? 2 * t * t : 1 - ((2 - 2 * t) ** 2) / 2);
    let raf = 0, t0 = performance.now(), basili = '', tur = 0, kapali = false;
    const git = () => { if (kapali) return; kapali = true; (veri.izlenen = veri.izlenen || {})[e.id] = 1; yaz(); sonra(); };
    basla.onclick = () => { cal('collect'); git(); };
    const kare = (s) => {
      const g = Math.max(0, s - t0);
      if (g >= TUR * 2) { git(); return; }
      if (Math.floor(g / TUR) !== tur) tur = Math.floor(g / TUR);
      const t = Math.min(1, ((g % TUR) / TUR) * 1.12); // sonda kısa bir bekleme
      let i = a.yol.findIndex((q) => q[0] > t); if (i < 0) i = a.yol.length;
      const p0 = a.yol[Math.max(0, i - 1)], p1 = a.yol[Math.min(a.yol.length - 1, i)];
      const u = p1[0] > p0[0] ? yum((t - p0[0]) / (p1[0] - p0[0])) : 0;
      const p = { x: p0[1] + (p1[1] - p0[1]) * u, y: p0[2] + (p1[2] - p0[2]) * u };
      ok.style.transform = `translate(${p.x}px,${p.y}px)`;
      ic.style.transform = `translate(${(p.x - 240) * 0.2}px,${(p.y - 200) * 0.2}px)`;
      const b = (a.bas.find((q) => t >= q[0] && t < q[1]) || [])[2] || '';
      if (b !== basili) { basili = b; fare.classList.toggle('basili-sol', b === 'sol'); fare.classList.toggle('basili-sag', b === 'sag'); fare.classList.toggle('teker-don', b === 'teker'); if (b) cal('turn'); }
      const dk = b === 'teker' ? ((t * 5) % 1) : 0;
      par.sol.style.transform = b === 'sol' ? 'translateY(7px)' : b === 'teker' ? `translate(16px,${6 - dk * 26}px)` : '';
      par.sag.style.transform = b === 'sag' ? 'translateY(7px)' : '';
      cizgi.style.width = `${(g / (TUR * 2)) * 100}%`;
      ciz(t, p);
      raf = requestAnimationFrame(kare);
    };
    raf = requestAnimationFrame(kare);
    temizlik = () => { kapali = true; cancelAnimationFrame(raf); };
    soyle(a.soz);
  }
  // Menüden ve kutlamadan girişler buradan geçer: anlatım yalnız ilk seferde
  // Klavye oyunlarının anlatımı: üstte küçük sahne, altta basılan tuşu
  // gösteren el. a: {soz, tus: [[zaman, tuş], ...], sahne(kap) → (t, i) => çiz}
  const PARMAK = svg(120, 190, `<path d="M44 14Q46 2 58 2T72 14V84H82Q98 84 102 98L110 128Q112 150 100 164V190H36V166Q10 146 6 118 4 102 18 104L44 122Z" fill="#f4f7fd" ${cz}/><path d="M72 84V112M88 92V116" fill="none" ${cz}/><path d="M36 176H100" stroke="#35c8ff" stroke-width="11"/>`);
  function anlatK(e, sonra) {
    const a = OKULLAR.klavye.liste.anlatim[e.id];
    bosalt();
    document.body.className = e.arka === 'gece' ? 'gece' : OKULLAR[e.okul].tema;
    const ev = ekle(sahne, 'yuvar ev', EV, '', 'button'); ev.setAttribute('aria-label', 'Etkinliklere dön'); ev.onclick = () => menu(e.okul);
    sesDugmesi();
    ekle(sahne, 'pf yardimci', Kodro.puppetSVG('orbi', 'front', 'idle'));
    const soz = ekle(sahne, 'balon-soz genis', a.soz, '', 'button'); soz.onclick = () => soyle(a.soz);
    const alan = ekle(sahne, 'alan', '', 'position:absolute;inset:0');
    const kb = OKULLAR.klavye.liste.klavye({ alan, on() {}, kapat() {} });
    const kap = ekle(sahne, 'ders-ekran genis'), ciz = a.sahne(kap), el2 = ekle(sahne, 'parmak', PARMAK);
    const basla = ekle(sahne, 'ders-basla yan', OK, '', 'button'), cizgi = ekle(basla, 'dolan'); basla.setAttribute('aria-label', 'Etkinliğe başla');
    let raf = 0, son = -1, kapali = false; const t0 = performance.now();
    const git = () => { if (kapali) return; kapali = true; (veri.izlenen = veri.izlenen || {})[e.id] = 1; yaz(); sonra(); };
    basla.onclick = () => { cal('collect'); git(); };
    const enter = (o) => { if (o.key === 'Enter' && !o.repeat) { o.preventDefault(); git(); } };
    addEventListener('keydown', enter);
    const kare = (s) => {
      const g = Math.max(0, s - t0);
      if (g >= TUR * 2) { git(); return; }
      const t = Math.min(1, ((g % TUR) / TUR) * 1.1);
      let i = -1; a.tus.forEach((q, j) => { if (t >= q[0]) i = j; }); // i: en son basılan tuş
      const h = a.tus[Math.min(i + 1, a.tus.length - 1)], o = i >= 0 ? a.tus[i] : null;
      const p1 = kb.merkez(h[1]), p0 = o ? kb.merkez(o[1]) : { x: 1010, y: 560 };
      const bas = o ? o[0] + 0.06 : 0, u = i + 1 < a.tus.length ? Math.max(0, Math.min(1, (t - bas) / Math.max(0.02, (h[0] - 0.05 - bas) * 0.7))) : 0, v = u * u * (3 - 2 * u);
      const basili = o && t < o[0] + 0.06;
      el2.style.transform = `translate(${p0.x + (p1.x - p0.x) * v - 58}px,${p0.y + (p1.y - p0.y) * v + (basili ? 46 : 32)}px) rotate(-8deg)`;
      if (i !== son) { son = i; if (i >= 0) { kb.vur(o[1], true); cal('turn'); } if (i + 1 < a.tus.length) kb.yak(h[1]); else kb.sondur(); }
      cizgi.style.width = `${(g / (TUR * 2)) * 100}%`;
      ciz(t, i);
      raf = requestAnimationFrame(kare);
    };
    raf = requestAnimationFrame(kare);
    temizlik = () => { kapali = true; cancelAnimationFrame(raf); kb.sondur(); removeEventListener('keydown', enter); };
    soyle(a.soz);
  }
  const baslat = (e, no) => {
    if (no === 0 && e.klavye && !(veri.izlenen || {})[e.id]) { anlatK(e, () => ac(e, 0)); return; }
    if (no === 0 && ANLATIM[e.id] && !(veri.izlenen || {})[e.id]) anlat(e, () => ac(e, 0)); else ac(e, no); };

  function kutla(e) {
    const L = OKULLAR[e.okul].liste, s = L[L.indexOf(e) + 1];
    const p = ekle(sahne, 'perde');
    const b = ekle(p, 'kutla', `<div>${e.ad} tamam!</div><div class="uc">${yildiz().repeat(3)}</div><div class="pf" style="left:250px;top:172px;width:220px;height:200px">${Kodro.puppetSVG('kodro', 'front', 'celebrate')}</div>`);
    const i = ekle(b, 'ileri', OK, '', 'button');
    i.setAttribute('aria-label', 'Devam et');
    i.onclick = () => { cal('collect'); if (!bittiMi(e.okul) && s && (veri.biten[s.id] || 0) < 3) baslat(s, veri.biten[s.id] || 0); else menu(e.okul); };
    if (e.klavye) {
      ekle(i, 'enterde', 'Enter ↵');
      const bas = (o) => { if (o.key === 'Enter' && !o.repeat) { o.preventDefault(); i.onclick(); } };
      const eski = temizlik; addEventListener('keydown', bas);
      temizlik = () => { removeEventListener('keydown', bas); if (eski) eski(); };
    }
    soyle(e.klavye ? `${e.ad} tamam! Enter’a bas.` : `${e.ad} tamam! Yeşil oka tıkla.`);
  }

  // ---------- Ortak mekanikler ----------
  // Sürükle-bırak. hedefBul(p) → yuva | null; birak(yuva) → kabul edildi mi
  function tasinir(c, oge, hedefBul, birak, oynat) {
    const ev = { x: parseFloat(oge.style.left), y: parseFloat(oge.style.top) };
    let fark = null, yakin = null;
    const isaret = (h) => { if (yakin === h) return; if (yakin) yakin.el.classList.remove('yakin'); yakin = h; if (h) h.el.classList.add('yakin'); };
    c.on(oge, 'pointerdown', (o) => {
      if (o.button !== 0) return;
      const p = nokta(o);
      fark = { x: parseFloat(oge.style.left) - p.x, y: parseFloat(oge.style.top) - p.y };
      oge.setPointerCapture(o.pointerId); oge.classList.add('elde'); c.ilerledi(); cal('turn');
    });
    c.on(oge, 'pointermove', (o) => {
      if (!fark) return;
      const p = nokta(o); koy(oge, p.x + fark.x, p.y + fark.y);
      isaret(hedefBul({ x: p.x + fark.x, y: p.y + fark.y })); c.ilerledi();
      if (oynat) oynat();
    });
    const bit = () => {
      if (!fark) return;
      fark = null; oge.classList.remove('elde');
      const h = yakin; isaret(null);
      if (h) { oge.classList.add('oldu'); cal('collect'); birak(h); } else koy(oge, ev.x, ev.y); // nazikçe yerine döner
    };
    c.on(oge, 'pointerup', bit); c.on(oge, 'pointercancel', bit); c.on(oge, 'lostpointercapture', bit);
    return ev;
  }
  const enYakin = (liste, p, r) => liste.filter((h) => uzak(h, p) < r).sort((x, y) => uzak(x, p) - uzak(y, p))[0] || null;

  // ---------- Aşama kurucular ----------
  const YERLER = {
    6: [[300, 260], [560, 400], [800, 230], [1080, 350], [400, 580], [860, 590]],
    9: [[270, 230], [470, 400], [640, 220], [830, 370], [1030, 210], [1170, 430], [330, 600], [660, 590], [970, 600]],
  };
  const yildizYak = (adet, boy) => (c) => {
    const h = YERLER[adet].map(([x, y]) => ({ x, y, el: nesne(c.alan, 'yildiz', x, y, boy, boy, yildiz()) }));
    const orbi = nesne(c.alan, 'asansor', 640, 660, 96, 96, kukla('orbi')); orbi.style.pointerEvents = 'none';
    let f = null; const o = { x: 640, y: 660 };
    c.on(window, 'pointermove', (e) => {
      f = nokta(e);
      h.forEach((s) => { if (!s.ok && uzak(s, f) < boy * 0.56) { s.ok = true; s.el.classList.add('yandi'); cal('collect'); c.ilerledi(); } });
      if (h.every((s) => s.ok)) c.bitir();
    });
    c.kare(() => { if (f) { o.x += (f.x + 70 - o.x) * 0.09; o.y += (f.y + 60 - o.y) * 0.09; koy(orbi, o.x, o.y); } });
    c.ipucu = () => { const s = h.filter((q) => !q.ok); return s.length ? { tip: 'gez', a: s[0], b: s[1] || s[0] } : null; };
  };
  const bulutSil = (c) => {
    nesne(c.alan, '', 720, 420, 400, 400, kukla('kodro', 'celebrate')).querySelector('.pf').style.cssText = 'inset:0;width:100%;height:100%';
    const h = [];
    for (let s = 0; s < 5; s++) for (let i = 0; i < 8; i++) { const x = 320 + i * 114 + (s % 2) * 40, y = 190 + s * 112; h.push({ x, y, el: nesne(c.alan, 'bulut', x, y, 176, 130, bulut()) }); }
    const sil = (q) => { q.ok = true; q.el.classList.add('gitti'); };
    c.on(window, 'pointermove', (e) => {
      const p = nokta(e); let n = 0;
      h.forEach((q) => { if (!q.ok && uzak(q, p) < 72) { sil(q); n++; } });
      if (n) { cal('turn'); c.ilerledi(); }
      if (h.filter((q) => !q.ok).length <= 4) { h.forEach(sil); c.bitir(); }
    });
    c.ipucu = () => { const s = h.filter((q) => !q.ok); return s.length ? { tip: 'gez', a: s[0], b: s[Math.min(s.length - 1, 5)] } : null; };
  };

  const RENK = ['#f04d3e', '#35c8ff', '#ffc83d', '#38c463', '#a06be8', '#ff8a3d'];
  const balonlar = (adet, boy, kip) => (c) => {
    const h = [];
    for (let i = 0; i < adet; i++) {
      const x = 290 + (i * 900) / (adet - 1), y = kip === 'uc' ? 780 + (i * 97) % 420 : 330 + (i % 2) * 170;
      const q = { x, y, y0: y, hiz: 0.045 + (i % 3) * 0.014, el: nesne(c.alan, 'tikla', x, y, boy, boy * 1.5, balon(RENK[i % 6])) };
      h.push(q);
      c.on(q.el, 'pointerdown', (e) => {
        if (e.button !== 0 || q.ok) return;
        q.ok = true; q.el.classList.add('pat'); cal('collect'); c.ilerledi();
        if (h.every((s) => s.ok)) c.bitir();
      });
    }
    if (kip) c.kare((t, dt) => h.forEach((q, i) => {
      if (q.ok) return;
      if (kip === 'uc') { q.y -= q.hiz * dt; if (q.y < 60) q.y = 820; } else q.y = q.y0 + Math.sin(t / 900 + i) * 26;
      q.el.style.top = `${q.y}px`;
    }));
    c.ipucu = () => { const s = h.find((q) => !q.ok && q.y > 200 && q.y < 620); return s ? { tip: 'tik', a: { x: s.x, y: s.y - (kip === 'uc' ? 90 : 20) } } : null; };
  };

  const kutular = (adet, boy, ara) => (c) => {
    const od = karis(['kristal', 'gem_ruby', 'gem_sapphire', 'gem_peridot', 'gem_diamond', 'cip']);
    const h = Array.from({ length: adet }, (_, i) => {
      const x = 720 + (i - (adet - 1) / 2) * (960 / adet), y = adet > 3 ? 360 + (i % 2) * 160 : 430;
      const q = { x, y, son: -1e9, el: nesne(c.alan, 'kutu tikla', x, y, boy, boy, `<div class="odul">${resim(od[i])}</div>${kutu(RENK[i])}<div class="ikinokta"><i></i><i></i></div>`) };
      c.on(q.el, 'pointerdown', (e) => {
        if (e.button !== 0 || q.ok) return;
        c.ilerledi();
        if (performance.now() - q.son < ara) {
          q.ok = true; q.el.classList.add('acik'); cal('collect');
          if (h.every((s) => s.ok)) c.sonra(600, c.bitir);
          return;
        }
        q.son = performance.now(); q.el.classList.add('bir', 'salla'); cal('turn');
        c.sonra(360, () => q.el.classList.remove('salla'));
        c.sonra(ara, () => { if (!q.ok && performance.now() - q.son >= ara - 20) q.el.classList.remove('bir'); });
      });
      return q;
    });
    c.ipucu = () => { const s = h.find((q) => !q.ok); return s ? { tip: 'cift', a: s } : null; };
  };

  // Eşini bul: önce bir kart, sonra eşi
  const eslesme = (cift, sutun, boy) => (c) => {
    const ad = karis(['kristal', 'gem_ruby', 'gem_sapphire', 'gem_peridot', 'fan', 'cip', 'kablo_sari']).slice(0, cift);
    const satir = (cift * 2) / sutun, ar = boy + 34;
    const h = karis([...ad, ...ad]).map((n, i) => {
      const x = 720 + ((i % sutun) - (sutun - 1) / 2) * ar, y = 415 + (Math.floor(i / sutun) - (satir - 1) / 2) * ar;
      return { n, x, y, el: nesne(c.alan, 'esk', x, y, boy, boy, `<div class="ic"><div class="sirt">${yildiz()}</div><div class="yuz">${resim(n)}</div></div>`) };
    });
    let acik = [];
    h.forEach((q) => c.on(q.el, 'pointerdown', (e) => {
      if (e.button !== 0 || q.ok || acik.includes(q) || acik.length > 1) return;
      acik.push(q); q.el.classList.add('acik'); cal('turn'); c.ilerledi();
      if (acik.length < 2) return;
      const [a, b] = acik;
      if (a.n === b.n) c.sonra(450, () => { a.ok = b.ok = true; [a, b].forEach((s) => s.el.classList.add('oldu')); acik = []; cal('collect'); if (h.every((s) => s.ok)) c.sonra(500, c.bitir); });
      else c.sonra(1300, () => { [a, b].forEach((s) => s.el.classList.remove('acik')); acik = []; });
    }));
    c.ipucu = () => {
      if (acik.length > 1) return null;
      const s = acik[0] ? h.find((q) => q !== acik[0] && q.n === acik[0].n) : h.find((q) => !q.ok);
      return s ? { tip: 'tik', a: s } : null;
    };
  };

  // Sağ tuş: kırmızı lambalar sağ, sarı lambalar sol tuşla yanar
  const lambalar = (adet, boy, karma) => (c) => {
    const yer = adet === 4 ? [[360, 420], [600, 420], [840, 420], [1080, 420]] : [[340, 290], [640, 290], [940, 290], [460, 560], [760, 560], [1060, 560]];
    const tus = karma ? karis([0, 0, 0, 2, 2, 2]) : yer.map(() => 2);
    const h = yer.map(([x, y], i) => {
      const q = { x, y, t: tus[i], el: nesne(c.alan, `lamba ${tus[i] ? 'kir' : 'sar'}`, x, y, boy, boy * 1.36, lamba(tus[i] ? '#f04d3e' : '#ffc83d')) };
      c.on(q.el, 'pointerdown', (e) => {
        if (q.ok || (e.button !== 0 && e.button !== 2)) return;
        c.ilerledi();
        if (e.button !== q.t) { q.el.classList.remove('salla'); void q.el.offsetWidth; q.el.classList.add('salla'); c.uyar(q.t ? 'Sağ tuşa bas!' : 'Sol tuşa bas!'); return; }
        q.ok = true; q.el.classList.add('yandi'); cal('collect');
        if (h.every((s) => s.ok)) c.sonra(400, c.bitir);
      });
      return q;
    });
    c.ipucu = () => { const s = h.find((q) => !q.ok); return s ? { tip: 'tik', a: s } : null; };
  };

  // Yapboz: resim tek SVG; her parça aynı resmi kendi kenar çizgisiyle kırpıyor
  const tablo = (ic) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480" width="960" height="960"><rect width="480" height="480" fill="#9fdcff"/><circle cx="405" cy="78" r="42" fill="#ffc83d"/><path d="M0 380Q130 300 270 370T480 340V480H0Z" fill="#5fbf52"/><path d="M0 430Q200 370 480 425V480H0Z" fill="#7cd062"/><g fill="#fff"><ellipse cx="95" cy="90" rx="60" ry="24"/><ellipse cx="120" cy="72" rx="34" ry="26"/></g>${ic}</svg>`)}`;
  const yapboz = (sut, sat, ic) => (c) => {
    const B = 480, X0 = 752, Y0 = 170, w = B / sut, hh = B / sat, src = tablo(ic()), r = Math.min(w, hh) * 0.13;
    ekle(c.alan, '', `<svg viewBox="0 0 480 480" width="480" height="480"><rect width="480" height="480" fill="#fff"/><image href="${src}" width="480" height="480" opacity=".22"/><rect width="480" height="480" fill="none" stroke="${O}" stroke-width="8"/></svg>`, `position:absolute;left:${X0}px;top:${Y0}px`);
    const yon = {};
    const s = (ad) => (ad in yon ? yon[ad] : (yon[ad] = Math.random() < 0.5 ? 0 : 1));
    // İki parçanın ortak kenarı aynı yaydır; ters yönden çizilince süpürme de ters
    const kenar = (x1, y1, x2, y2, ad, ters) => {
      if (!ad) return `L${x2} ${y2}`;
      const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, a = L / 2 - r * 0.7, b = L / 2 + r * 0.7;
      return `L${x1 + ux * a} ${y1 + uy * a}A${r} ${r} 0 1 ${ters ? 1 - s(ad) : s(ad)} ${x1 + ux * b} ${y1 + uy * b}L${x2} ${y2}`;
    };
    const yuva = [], parca = [];
    const bos = karis(Array.from({ length: sut * sat }, (_, i) => i));
    for (let j = 0; j < sat; j++) for (let i = 0; i < sut; i++) {
      const n = j * sut + i, x = i * w, y = j * hh, id = `yp${n}`;
      const d = `M${x} ${y}${kenar(x, y, x + w, y, j && `y${j}-${i}`)}${kenar(x + w, y, x + w, y + hh, i < sut - 1 && `d${j}-${i + 1}`)}${kenar(x + w, y + hh, x, y + hh, j < sat - 1 && `y${j + 1}-${i}`, true)}${kenar(x, y + hh, x, y, i && `d${j}-${i}`, true)}Z`;
      const ic2 = `<svg viewBox="${x} ${y} ${w} ${hh}" style="overflow:visible"><clipPath id="${id}"><path d="${d}"/></clipPath><image href="${src}" width="480" height="480" clip-path="url(#${id})"/><path d="${d}" fill="none" stroke="${O}" stroke-width="4" stroke-linejoin="round"/></svg>`;
      yuva.push({ n, x: X0 + x + w / 2, y: Y0 + y + hh / 2, el: ekle(c.alan, '') });
      const k2 = bos[n], si = k2 % sut, sj = Math.floor(k2 / sut);
      parca.push({ n, w, h: hh, ic: ic2, cls: 'yp', x: 226 + w / 2 + si * (500 / sut), y: 158 + hh / 2 + sj * (506 / sat) });
    }
    suru(c, karis(parca), yuva, 85);
  };
  const ICSVG = (kim, poz, x, y, b) => Kodro.puppetSVG(kim, 'front', poz).replace('<svg ', `<svg x="${x}" y="${y}" width="${b}" height="${b}" `);

  const esle = (c) => {
    const ad = ['gem_ruby', 'kristal', 'fan'];
    const yuva = karis(ad).map((n, i) => ({ n, x: 400 + i * 320, y: 570, el: nesne(c.alan, 'yuva', 400 + i * 320, 570, 190, 190, resim(n)) }));
    suru(c, karis(ad).map((n, i) => ({ n, x: 400 + i * 320, y: 260, w: 150, h: 150, ic: resim(n) })), yuva, 130);
  };
  const sepetler = (c) => {
    const s = [['k', '#f04d3e'], ['m', '#3d7bff'], ['y', '#38c463']];
    const yuva = s.map(([n, r], i) => ({ n, cok: 1, x: 400 + i * 320, y: 590, el: nesne(c.alan, 'sepet', 400 + i * 320, 590, 250, 193, sepet(r)) }));
    const od = karis([['gem_ruby', 'k'], ['kablo_kirmizi', 'k'], ['gem_sapphire', 'm'], ['kablo_mavi', 'm'], ['gem_peridot', 'y'], ['kablo_yesil', 'y']]);
    suru(c, od.map(([r, n], i) => ({ n, x: 290 + i * 172, y: 250 + (i % 2) * 110, w: 112, h: 112, ic: resim(r) })), yuva, 140);
  };
  const bloklar = (c) => {
    const b = [['#f04d3e', 0], ['#35a8e8', -90], ['#38c463', 0], ['#a06be8', 90]];
    ekle(c.alan, '', svg(300, 100, `<path d="M8 40Q8 8 60 8T130 28H292V88H72Q68 100 56 100T40 88H8Z" fill="#ffc83d" ${cz}/><path d="M150 40L186 58 150 76Z" fill="#fff" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`), 'position:absolute;left:850px;top:150px;width:300px;height:100px;z-index:3');
    const yuva = b.map(([r, d], i) => ({ n: i, x: 1000, y: 272 + i * 62, el: nesne(c.alan, 'blok blokyuva', 1000, 272 + i * 62, 300, 84, svg(300, 84, `<path d="${BLOKYOL}" fill="${r}" fill-opacity=".28" stroke="${O}" stroke-width="4" stroke-dasharray="11 9"/><g opacity=".45" transform="translate(170 39) rotate(${d})"><path d="M-28 -7H6V-20L30 0 6 20V7H-28Z" fill="${O}"/></g>`)) }));
    const kod = nesne(c.alan, 'asansor', 1000, 600, 170, 170, kukla('kodro'));
    suru(c, karis(b.map(([r, d], i) => ({ n: i, w: 300, h: 84, ic: blok(r, d), cls: 'blok' }))).map((q, i) => ({ ...q, x: 420 + (i % 2) * 90, y: 210 + i * 122 })), yuva, 95,
      () => { kod.innerHTML = kukla('kodro', 'celebrate'); });
  };
  // Nesneleri eşleşen yuvalarına taşıma (n alanı aynı olan yuva kabul eder)
  function suru(c, parcalar, yuvalar, r, sonunda) {
    const ps = parcalar.map((q) => {
      const oge = nesne(c.alan, `tasi ${q.cls || ''}`, q.x, q.y, q.w, q.h, q.ic);
      const p = { n: q.n, x: q.x, y: q.y };
      tasinir(c, oge, (pt) => enYakin(yuvalar.filter((u) => u.n === q.n && (u.cok || !u.dolu)), pt, r), (u) => {
        p.ok = true; u.dolu = (u.dolu || 0) + 1;
        koy(oge, u.x + (u.cok ? (u.dolu === 1 ? -42 : 42) : 0), u.y - (u.cok ? 50 : 0));
        if (u.cok) { oge.style.zIndex = 1; u.el.style.zIndex = 4; }
        if (ps.every((s) => s.ok)) { if (sonunda) sonunda(); c.sonra(450, c.bitir); }
      });
      return p;
    });
    c.ipucu = () => { const p = ps.find((s) => !s.ok); return p ? { tip: 'surukle', a: p, b: yuvalar.find((u) => u.n === p.n && (u.cok || !u.dolu)) } : null; };
  }

  const yolda = (d, en) => (c) => {
    const s = ekle(c.alan, '', `<svg class="yol-svg" viewBox="0 0 1280 720"><path d="${d}" fill="none" stroke="${O}" stroke-width="${en + 12}" stroke-linecap="round" stroke-linejoin="round"/><path class="y" d="${d}" fill="none" stroke="#ffe9a8" stroke-width="${en}" stroke-linecap="round" stroke-linejoin="round"/><path class="g" d="${d}" fill="none" stroke="#38c463" stroke-width="${en - 26}" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><path d="${d}" fill="none" stroke="#e0a526" stroke-width="7" stroke-dasharray="4 26" stroke-linecap="round"/></svg>`);
    const yol = s.querySelector('.y'), iz = s.querySelector('.g'), L = yol.getTotalLength();
    const N = Math.round(L / 6), pt = Array.from({ length: N + 1 }, (_, i) => yol.getPointAtLength((L * i) / N));
    iz.style.strokeDasharray = `0 ${L * 2}`;
    const son = pt[N];
    nesne(c.alan, '', son.x, son.y - 12, 110, 110, resim('kristal'));
    let i = 0, tut = false, yuru = 0;
    const boy = 150, kod = nesne(c.alan, 'gezgin bekle', pt[0].x, pt[0].y - 40, boy, boy, kukla('kodro'));
    c.on(kod, 'pointerdown', (e) => { if (e.button !== 0) return; tut = true; kod.setPointerCapture(e.pointerId); kod.classList.remove('bekle'); c.ilerledi(); });
    c.on(kod, 'pointermove', (e) => {
      if (!tut) return;
      const p = nokta(e); p.y += 20;
      // Yalnız bulunduğu yerin biraz ilerisine bakılır: kıvrımlarda kestirme yok.
      let en2 = i, u = uzak(pt[i], p);
      for (let j = i; j <= Math.min(N, i + 16); j++) { const q = uzak(pt[j], p); if (q < u) { u = q; en2 = j; } }
      if (u > 130 || en2 === i) return; // yoldan çok uzaklaşınca KODRO bekler
      i = en2; yuru = performance.now(); c.ilerledi();
      koy(kod, pt[i].x, pt[i].y - 40); iz.style.strokeDasharray = `${(L * i) / N} ${L * 2}`;
      if (i % 12 === 0) cal('turn');
      if (i >= N - 5) { tut = false; kod.innerHTML = kukla('kodro', 'celebrate'); kod.style.pointerEvents = 'none'; c.bitir(); }
    });
    const birak = () => { if (tut) { tut = false; kod.classList.add('bekle'); } };
    c.on(kod, 'pointerup', birak); c.on(kod, 'pointercancel', birak);
    c.kare((t) => { const w = performance.now() - yuru < 160; kod.style.transform = `translate(-50%,-50%) rotate(${w ? Math.sin(t / 70) * 5 : 0}deg)`; });
    c.ipucu = () => { if (i >= N - 5) return null; const j = Math.min(N, i + 60); const y = [0.25, 0.5, 0.75, 1].map((f) => pt[Math.round(i + (j - i) * f)]); return { tip: 'surukle', a: { x: pt[i].x, y: pt[i].y - 20 }, yol: y, b: y[3] }; };
  };

  // Teker: konum 0 (alt) – 1 (üst)
  function tekerle(c, basla, yerles) {
    let h = basla, g = basla;
    c.on(window, 'wheel', (e) => {
      const d = e.deltaMode ? e.deltaY * 33 : e.deltaY;
      const y = Math.max(0, Math.min(1, h - (Math.sign(d) * Math.min(100, Math.abs(d)) * 0.06) / 100));
      if (y !== h) { h = y; cal('turn'); c.ilerledi(); }
    });
    c.kare((t) => { g += (h - g) * 0.14; yerles(g, t); });
  }
  const roketUc = (c) => {
    nesne(c.alan, '', 720, 222, 170, 170, ay());
    const r = nesne(c.alan, '', 720, 600, 110, 187, roket());
    let ok = false;
    tekerle(c, 0, (g, t) => { r.style.top = `${600 - g * 250}px`; r.style.left = `${720 + Math.sin(t / 240) * 4}px`; if (g > 0.97 && !ok) { ok = true; c.bitir(); } });
  };
  const dal = (c) => {
    nesne(c.alan, '', 720, 640, 170, 125, sandik());
    const o = nesne(c.alan, 'asansor', 720, 210, 140, 140, kukla('orbi'));
    let ok = false;
    tekerle(c, 1, (g) => { o.style.top = `${545 - g * 335}px`; if (g < 0.03 && !ok) { ok = true; o.innerHTML = kukla('orbi', 'celebrate'); c.bitir(); } });
  };
  const asansor = (c) => {
    ekle(c.alan, '', '', 'position:absolute;left:708px;top:140px;width:24px;height:560px;border-radius:12px;background:#fff;opacity:.35');
    const o = nesne(c.alan, 'asansor', 720, 640, 130, 130, kukla('orbi')); o.style.zIndex = 5;
    const y = (g) => 640 - g * 430, sira = [0.82, 0.3, 0.6], oda = [];
    let i = 0, dur = 0;
    sira.forEach((g, j) => oda.push(nesne(c.alan, 'yildiz', 720 + (j ? -150 : 150), y(g), 120, 120, yildiz())));
    const isik = nesne(c.alan, '', 720, y(sira[0]), 430, 150, ''); isik.style.cssText += 'border:8px dashed #ffc83d;border-radius:40px;z-index:1';
    tekerle(c, 0, (g, t) => {
      koy(o, 720, y(g));
      if (i > 2) return;
      if (Math.abs(g - sira[i]) < 0.055) dur = dur || t; else dur = 0;
      isik.style.background = dur ? 'rgba(56,196,99,.4)' : 'transparent';
      if (dur && t - dur > 700) { oda[i].classList.add('yandi'); cal('collect'); dur = 0; i++; if (i > 2) { isik.remove(); c.bitir(); } else koy(isik, 720, y(sira[i])); }
    });
  };

  const birlestir = (c) => {
    const n = [[720, 180], [985, 372], [884, 660], [556, 660], [455, 372]].map(([x, y]) => ({ x, y }));
    const sr = [0, 2, 4, 1, 3, 0].map((q) => n[q]);
    const s = ekle(c.alan, '', '<svg class="yol-svg" viewBox="0 0 1280 720"><polygon points="" fill="#ffc83d" opacity="0"/><polyline fill="none" stroke="#194779" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></svg>').firstChild;
    const cizgi = s.querySelector('polyline');
    n.forEach((q) => { q.el = nesne(c.alan, '', q.x, q.y, 74, 74, svg(74, 74, `<circle cx="37" cy="37" r="31" fill="#fff" ${cz}/>`)); });
    let i = 0, tut = false, p = null;
    const boya = () => {
      cizgi.setAttribute('points', [...sr.slice(0, i + 1), ...(tut && p && i < 5 ? [p] : [])].map((q) => `${q.x},${q.y}`).join(' '));
      n.forEach((q) => { const sonraki = q === sr[i + 1], simdi = q === sr[i] && !tut; q.el.querySelector('circle').setAttribute('fill', sonraki ? '#ffc83d' : simdi ? '#38c463' : '#fff'); q.el.style.animation = sonraki || simdi ? 'noktaat 1s infinite' : ''; });
    };
    boya();
    c.on(window, 'pointerdown', (e) => { if (e.button === 0 && uzak(nokta(e), sr[i]) < 64) { tut = true; p = nokta(e); c.ilerledi(); boya(); } });
    c.on(window, 'pointermove', (e) => {
      if (!tut) return;
      p = nokta(e); c.ilerledi();
      if (uzak(p, sr[i + 1]) < 46) { i++; cal('collect'); if (i === 5) { tut = false; s.querySelector('polygon').setAttribute('points', sr.map((q) => `${q.x},${q.y}`).join(' ')); s.querySelector('polygon').setAttribute('opacity', '.9'); boya(); c.bitir(); return; } }
      boya();
    });
    c.on(window, 'pointerup', () => { tut = false; if (i < 5) boya(); });
    c.ipucu = () => (i < 5 ? { tip: 'surukle', a: sr[i], b: sr[i + 1] } : null);
  };
  function palet(c, degis) {
    const kap = ekle(c.alan, 'renkler');
    const bs = ['#f04d3e', '#ffc83d', '#38c463', '#35a8e8', '#a06be8'].map((r) => {
      const b = ekle(kap, 'renk', '', `background:${r}`, 'button');
      c.on(b, 'pointerdown', () => { bs.forEach((x) => x.classList.toggle('secili', x === b)); degis(r); cal('turn'); c.ilerledi(); });
      return b;
    });
    bs[0].classList.add('secili');
    return bs;
  }
  const evBoya = (c) => {
    const p = 'data-b fill="#fff" stroke="#16223f" stroke-width="6" stroke-linejoin="round"';
    const s = ekle(c.alan, '', `<svg class="boya-svg" viewBox="0 0 780 570"><circle ${p} cx="110" cy="100" r="66"/><path ${p} d="M10 470H770V560H10Z"/><path ${p} d="M230 250H540V470H230Z"/><path ${p} d="M190 250L385 70 580 250Z"/><path ${p} d="M340 340H430V470H340Z"/><path ${p} d="M655 330H695V470H655Z"/><circle ${p} cx="675" cy="260" r="84"/></svg>`);
    let renk = '#f04d3e'; palet(c, (r) => { renk = r; });
    const h = [...s.querySelectorAll('[data-b]')];
    h.forEach((b) => c.on(b, 'pointerdown', (e) => { if (e.button !== 0) return; b.setAttribute('fill', renk); b.dataset.ok = 1; cal('collect'); c.ilerledi(); if (h.every((q) => q.dataset.ok)) c.sonra(500, c.bitir); }));
    c.ipucu = () => { const b = h.find((q) => !q.dataset.ok); if (!b) return null; const r = b.getBBox(); return { tip: 'tik', a: { x: 270 + r.x + r.width / 2, y: 130 + r.y + r.height * 0.62 } }; };
  };
  const serbest = (c) => {
    const cv = ekle(c.alan, 'tuval', '', '', 'canvas'); cv.width = 918; cv.height = 554;
    const x = cv.getContext('2d'); x.lineCap = x.lineJoin = 'round'; x.lineWidth = 20;
    let renk = '#f04d3e', son = null, boy = 0;
    palet(c, (r) => { renk = r; }); c.alan.querySelector('.renkler').style.cssText = 'right:26px;top:132px;gap:11px';
    const kalem = nesne(c.alan, '', 0, 0, 70, 70, firca()); kalem.style.cssText += 'pointer-events:none;z-index:13;display:none';
    const yer = (e) => { const p = nokta(e); return { x: p.x - 206, y: p.y - 140 }; };
    const ciz = (p) => { x.strokeStyle = renk; x.beginPath(); x.moveTo(son.x, son.y); x.lineTo(p.x, p.y + 0.01); x.stroke(); boy += uzak(son, p); son = p; };
    c.on(cv, 'pointerdown', (e) => { if (e.button !== 0) return; cv.setPointerCapture(e.pointerId); son = yer(e); ciz(son); c.ilerledi(); });
    c.on(cv, 'pointermove', (e) => { const p = nokta(e); kalem.style.display = ''; koy(kalem, p.x + 62, p.y - 18); if (son) { ciz(yer(e)); c.ilerledi(); } });
    c.on(cv, 'pointerleave', () => { kalem.style.display = 'none'; });
    c.on(window, 'pointerup', () => { son = null; });
    const t = ekle(c.alan, 'yuvar tamam', TIK, '', 'button'); t.setAttribute('aria-label', 'Resmim bitti');
    c.on(t, 'click', () => { if (boy > 150) c.bitir(); else { soyle('Önce bir resim çiz.'); c.ipucu && c.ilerledi(); } });
    c.ipucu = () => (boy < 150 ? { tip: 'surukle', a: { x: 420, y: 480 }, yol: [{ x: 540, y: 300 }, { x: 680, y: 480 }, { x: 820, y: 300 }], b: { x: 820, y: 300 } } : { tip: 'tik', a: { x: 1200, y: 640 } });
  };

  const ETKINLIKLER = [
    { id: 'gezdir', ad: 'Gezdir', renk: '#26357f', arka: 'gece', fare: 'gez', ikon: () => yildiz(), asamalar: [
      { soz: 'Fareyi gezdir, yıldızları yak!', kur: yildizYak(6, 150) },
      { soz: 'Bu yıldızlar daha küçük. Hepsini yak!', kur: yildizYak(9, 92) },
      { soz: 'Bulutları dağıt, KODRO’yu bul!', arka: 'gun', kur: bulutSil }] },
    { id: 'tikla', ad: 'Tıkla', renk: '#bfe8ff', fare: 'sol', ikon: () => balon('#f04d3e'), asamalar: [
      { soz: 'Balona git, sol tuşa bir kez bas!', kur: balonlar(5, 140) },
      { soz: 'Balonlar sallanıyor. Patlat!', kur: balonlar(6, 112, 'sallan') },
      { soz: 'Uçan balonları yakala!', kur: balonlar(8, 100, 'uc') }] },
    { id: 'es', ad: 'Eşini bul', renk: '#d9ecff', fare: 'sol', ikon: esIkon, asamalar: [
      { soz: 'Kartlara tıkla, aynı ikisini bul!', kur: eslesme(2, 2, 210) },
      { soz: 'Şimdi üç çift var. Eşlerini bul!', kur: eslesme(3, 3, 200) },
      { soz: 'Dört çift! Nerede olduklarını aklında tut!', kur: eslesme(4, 4, 190) }] },
    { id: 'cift', ad: 'Çift tıkla', renk: '#ffe2a6', fare: 'cift', ikon: () => kutu('#35c8ff'), asamalar: [
      { soz: 'Kutuya iki kez bas: tık tık!', kur: kutular(3, 210, 1100) },
      { soz: 'Biraz daha hızlı: tık tık!', kur: kutular(4, 170, 800) },
      { soz: 'Çok hızlı: tıktık!', kur: kutular(5, 140, 600) }] },
    { id: 'sag', ad: 'Sağ tuş', renk: '#e6dcff', arka: 'gece', fare: 'sag', ikon: sagIkon, asamalar: [
      { soz: 'Sağ tuşa bas, kırmızı lambaları yak!', kur: lambalar(4, 150) },
      { soz: 'Bu kez altı lamba var. Sağ tuş!', kur: lambalar(6, 112) },
      { soz: 'Sarıya sol tuş, kırmızıya sağ tuş!', fare: 'iki', kur: lambalar(6, 120, true) }] },
    { id: 'tasi', ad: 'Taşı', renk: '#d8f5cf', fare: 'tut', ikon: () => sepet('#38c463'), asamalar: [
      { soz: 'Basılı tut, gölgesine taşı, bırak!', kur: esle },
      { soz: 'Her rengi kendi sepetine taşı!', kur: sepetler },
      { soz: 'Kod bloklarını yerine tak!', arka: 'kagit', kur: bloklar }] },
    { id: 'yapboz', ad: 'Yapboz', renk: '#ecdfff', fare: 'tut', ikon: parcaIkon, asamalar: [
      { soz: 'Parçaları taşı, KODRO’yu tamamla!', kur: yapboz(2, 2, () => ICSVG('kodro', 'celebrate', 60, 70, 360)) },
      { soz: 'Altı parça! ORBİ’yi tamamla!', kur: yapboz(3, 2, () => ICSVG('orbi', 'celebrate', 60, 70, 360)) },
      { soz: 'Dokuz parça! İki arkadaşı birleştir!', kur: yapboz(3, 3, () => ICSVG('kodro', 'idle', 10, 150, 290) + ICSVG('orbi', 'celebrate', 235, 110, 235)) }] },
    { id: 'yol', ad: 'Yolu izle', renk: '#c9eeb9', fare: 'tut', ikon: yolIkon, asamalar: [
      { soz: 'KODRO’yu tut, yolda yürüt!', kur: yolda('M300 420C520 260 800 560 1140 380', 110) },
      { soz: 'Yol kıvrılıyor. Yavaş yavaş!', kur: yolda('M280 250C480 160 560 640 720 520S900 140 1030 270 1060 560 1180 590', 92) },
      { soz: 'Köşelere dikkat!', kur: yolda('M270 262H620V440H330V630H830V262H1130V590', 78) }] },
    { id: 'teker', ad: 'Teker', renk: '#26357f', arka: 'gece', fare: 'tekerli', ikon: roket, asamalar: [
      { soz: 'Tekeri ileri çevir, roketi Ay’a uçur!', fare: 'tekerli ileri-c', kur: roketUc },
      { soz: 'Tekeri geri çevir, ORBİ dalsın!', fare: 'tekerli geri-c', arka: 'deniz', kur: dal },
      { soz: 'Sarı çerçevede dur, yıldızı yak!', kur: asansor }] },
    { id: 'boya', ad: 'Çiz ve boya', renk: '#ffd9d4', arka: 'kagit', fare: 'tut', ikon: firca, asamalar: [
      { soz: 'Yeşilden sarıya çek, noktaları birleştir!', kur: birlestir },
      { soz: 'Renk seç, resme tıkla, boya!', fare: 'sol', kur: evBoya },
      { soz: 'Şimdi sıra sende. Resim çiz!', kur: serbest }] },
  ];

  const OKULLAR = {
    fare: { id: 'fare', ad: 'Fare Okulu', usta: 'Sen bir fare ustasısın!', belge: 'Fare Ustası', tema: '', liste: ETKINLIKLER },
    klavye: { id: 'klavye', ad: 'Klavye Okulu', usta: 'Sen bir klavye ustasısın!', belge: 'Klavye Ustası', tema: 'defter', liste: Kodro.klavyeEtkinlikleri({ ekle, nesne, koy, karis, kukla, svg, cz, O, cal, soyle, veri, yaz, resim, konfeti, Ses, yildiz, balon, kutu, roket, ay, sepet }) },
  };
  // Oyun Atölyesi: iki oyun (sertifikada birer kart)
  const OYUN_IKON = {
    kosu: '<rect x="4" y="4" width="112" height="82" rx="14" fill="#7fcdfb" stroke="#16223f" stroke-width="5"/><path d="M6 64H114V72Q114 84 102 84H18Q6 84 6 72Z" fill="#c98b4f"/><path d="M6 64H114" stroke="#5fb83e" stroke-width="6"/><rect x="78" y="44" width="18" height="20" rx="4" fill="#a8683a" stroke="#16223f" stroke-width="4"/><path d="M30 56Q52 10 80 34" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="3 8" stroke-linecap="round"/><circle cx="30" cy="50" r="10" fill="#fff" stroke="#16223f" stroke-width="4"/>',
    ucus: '<rect x="4" y="4" width="112" height="82" rx="14" fill="#1b2160" stroke="#16223f" stroke-width="5"/><path d="M72 6H92V30L82 38 72 30ZM72 84H92V62L82 54 72 62Z" fill="#8fe3ff" stroke="#16223f" stroke-width="3"/><path d="M12 60Q30 30 48 46T70 40" fill="none" stroke="#35e0ff" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="44" r="10" fill="#e9f0ff" stroke="#16223f" stroke-width="4"/><circle cx="20" cy="18" r="2" fill="#fff"/><circle cx="100" cy="46" r="2" fill="#fff"/>',
  };
  OKULLAR.oyun = { id: 'oyun', ad: 'Oyun Atölyesi', belge: 'Oyun Atölyesi', tema: '', liste: [['kosu', 'KODRO Koşu'], ['ucus', 'ORBİ Uçuş']].map(([id, ad]) => ({ id, ad, ikon: () => svg(120, 90, OYUN_IKON[id]) })) };
  Object.values(OKULLAR).forEach((o) => o.liste.forEach((e) => { e.okul = o.id; e.klavye = o.id === 'klavye'; }));

  // ---------- Küçük ellerin kazaları ----------
  const yaziMi = (e) => /^(INPUT|TEXTAREA)$/.test(e.target.tagName);
  addEventListener('contextmenu', (e) => { if (!yaziMi(e)) e.preventDefault(); });
  addEventListener('dragstart', (e) => e.preventDefault());
  addEventListener('wheel', (e) => { if (!yaziMi(e) || e.ctrlKey) e.preventDefault(); }, { passive: false });
  addEventListener('mousedown', (e) => { if (e.button === 1) e.preventDefault(); });
  addEventListener('pointerdown', () => Ses.unlock(), { capture: true });

  Kodro.Fare = { OKULLAR, ipucu: () => el && el.ipucu && el.ipucu(), ac: (id, no) => ac(Object.values(OKULLAR).flatMap((o) => o.liste).find((e) => e.id === id), no), anlat: (id) => (id.startsWith('k-') ? anlatK : anlat)(Object.values(OKULLAR).flatMap((o) => o.liste).find((e) => e.id === id), () => {}), menu, sertifika, ETKINLIKLER };
  olcekle();
  if (ogretmenMi) sertifika(true, OKUL); else if (OYUN_BELGESI) sertifika(false, 'oyun'); else if (OKUL) menu(OKUL); else secim();
})();
