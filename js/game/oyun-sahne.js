// oyun-sahne.js — Oyun Atölyesi sahnesi: tuval çizimi, oyun döngüsü,
// boşluk/tıklama girdisi ve tam ekran. Oyun mantığı oyun-motoru.js'te.
window.Kodro = window.Kodro || {};
(function () {
  const { W, H, ZEMIN, KX, KW, OX } = Kodro.Oyun.OLCU;
  const ADIM_MS = 1000 / 60;
  const OR_GORUN = 20; // ORBİ ekran dışına çıksa da kenarda görünür kalır
  const resim = (src) => { const i = new Image(); i.src = src; return i; };
  const urlden = (css) => css.replace(/^url\("?/, '').replace(/"?\)$/, '');
  const svgUri = (s) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`;

  let kutu, tuval, c, mesajEl, tamBtn, cikBtn, calBtn, calistir, gorseller, kuklaEl, kuklaPoz = '';
  let motor = null, isleyiciler = null, raf = 0, birikim = 0, onceki = 0, bekleyenGirdi = false, asagiTutulu = false;
  let aktif = false, oynuyor = false, yenidenZamani = 0, secenek = {}, tur = 'kosu';
  // Uzay sahnesinin yıldızları (her açılışta aynı)
  const YILDIZ = Array.from({ length: 90 }, (_, i) => ({ x: (i * 977) % 1900, y: (i * 613) % H, r: 0.8 + (i % 3) * 0.7, k: [0.08, 0.2, 0.4][i % 3] }));

  function gorselleriHazirla() {
    if (gorseller) return;
    const kukla = (poz) => resim(svgUri(Kodro.puppetSVG('kodro', 'side', poz, true)));
    gorseller = {
      kodro: kukla('idle'), ucan: kukla('happy'), carpti: kukla('surprised'),
      orbi: resim(svgUri(Kodro.puppetSVG('orbi', 'side', 'idle', true))), orbiMutlu: resim(svgUri(Kodro.puppetSVG('orbi', 'side', 'happy', true))), orbiCarpti: resim(svgUri(Kodro.puppetSVG('orbi', 'side', 'surprised', true))),
      engel: Object.fromEntries(['kaya', 'kutuk', 'cali', 'sandik'].map((t) => [t, resim(urlden(Kodro.Karo.engelAd(t, 'cayir')))])),
    };
  }

  // ---------- Kurulum ----------
  // ops.calistir: tam ekrandaki "Çalıştır" düğmesi ve başlamamış oyunda boşluk/tık bunu çağırır
  function kur(kapsayici, ops = {}) {
    if (kutu) return;
    calistir = ops.calistir || null;
    kutu = document.createElement('div');
    kutu.className = 'oyun-sahne';
    kutu.hidden = true;
    kutu.innerHTML = `<canvas width="${W * 2}" height="${H * 2}" aria-label="Oyun sahnesi"></canvas>
      <div class="oyun-kukla" aria-hidden="true"></div>
      <div class="oyun-mesaj" aria-live="polite"></div>
      <button type="button" class="oyun-tam" title="Tam ekran" aria-label="Tam ekran"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></button>
      <div class="oyun-bilgi" hidden></div>
      <button type="button" class="oyun-calistir" hidden>▶ Çalıştır</button>
      <button type="button" class="oyun-cik" hidden>✕ Çık</button>`;
    kapsayici.appendChild(kutu);
    tuval = kutu.querySelector('canvas'); c = tuval.getContext('2d');
    kuklaEl = kutu.querySelector('.oyun-kukla');
    mesajEl = kutu.querySelector('.oyun-mesaj'); tamBtn = kutu.querySelector('.oyun-tam'); cikBtn = kutu.querySelector('.oyun-cik');
    tamBtn.addEventListener('click', tamEkranAc);
    cikBtn.addEventListener('click', tamEkranKapat);
    calBtn = kutu.querySelector('.oyun-calistir');
    calBtn.addEventListener('click', () => { if (calistir) calistir(); });
    document.addEventListener('fullscreenchange', tamEkranDegisti);
    tuval.addEventListener('pointerdown', (e) => { e.preventDefault(); girdi(); });
    mesajEl.addEventListener('pointerdown', (e) => { e.preventDefault(); girdi(); });
    // Boşluk: oyun görünürken sayfayı kaydırmasın, oyuna gitsin
    window.addEventListener('keydown', (e) => {
      if (!aktif) return;
      if (e.key === 'Escape' && kutu.classList.contains('buyuk')) { tamEkranKapat(); return; }
      const bosluk = e.code === 'Space' || e.key === ' ', asagi = e.key === 'ArrowDown';
      if (!bosluk && !asagi) return;
      const t = e.target;
      if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable || (t.closest && t.closest('.blocklyWidgetDiv, .blocklyDropDownDiv')))) return;
      if (asagi && !oynuyor) return;
      e.preventDefault();
      // Aşağı ok basılı tutulursa KODRO eğik kalır (tekrarlanan tuş)
      if (asagi) { asagiTutulu = true; if (!motor || !motor.temel) girdi('asagi'); } else if (!e.repeat) girdi();
    }, true);
    // "aşağı ok basılı mı?" sensörü için tuşun basılı durduğu bilinir
    window.addEventListener('keyup', (e) => { if (e.key === 'ArrowDown') asagiTutulu = false; }, true);
    window.addEventListener('blur', () => { asagiTutulu = false; });
    new ResizeObserver(sigdir).observe(kutu);
  }

  function sigdir() {
    if (!kutu || kutu.hidden) return;
    const r = kutu.getBoundingClientRect(), pay = 16;
    const en = Math.max(100, Math.min(r.width - pay, (r.height - pay) * (W / H)));
    tuval.style.width = `${en}px`; tuval.style.height = `${en * (H / W)}px`;
    if (!raf && gorseller) requestAnimationFrame(ciz); // kukla yeni boyuta otursun
  }

  function girdi(tur = 'bosluk') {
    if (!oynuyor) {
      if (tur !== 'bosluk') return;
      // Henüz hiç çalıştırılmadıysa boşluk/tık programı çalıştırır (tam ekranda Çalıştır düğmesi yok)
      if (!motor && calistir) { calistir(); return; }
      // Oyun bittiyse kısa bir bekleyişten sonra yeniden başlat
      if (motor && motor.bitti && isleyiciler && !motor.hata && performance.now() > yenidenZamani) baslat(isleyiciler, secenek);
      return;
    }
    // Aynı karede ikisi de gelirse boşluk (zıplama) öncelikli
    if (bekleyenGirdi !== 'bosluk') bekleyenGirdi = tur;
  }

  // ---------- Döngü ----------
  function dongu(t) {
    raf = requestAnimationFrame(dongu);
    birikim += Math.min(100, t - onceki); onceki = t;
    let n = 0;
    while (birikim >= ADIM_MS && n < 5) {
      motor.adim(bekleyenGirdi, asagiTutulu); bekleyenGirdi = false;
      birikim -= ADIM_MS; n++;
      if (motor.bitti) break;
    }
    ciz();
    if (motor.bitti) bitti();
  }

  function bitti() {
    cancelAnimationFrame(raf); raf = 0; oynuyor = false;
    yenidenZamani = performance.now() + 700;
    if (motor.hata) mesaj('Kodda bir sorun var', motor.hata, 'hata');
    else mesaj(`Oyun bitti! Puan: ${motor.puan}`, 'Yeniden oynamak için boşluğa bas ya da tıkla', motor.iz.length > 1 ? 'ust' : '');
    if (secenek.bitince) secenek.bitince(motor);
  }

  function mesaj(baslik, alt, tur = '') {
    mesajEl.className = `oyun-mesaj ${tur}`;
    mesajEl.innerHTML = baslik ? `<b>${baslik}</b>${alt ? `<span>${alt}</span>` : ''}` : '';
    mesajEl.hidden = !baslik;
  }

  // ---------- Çizim ----------
  function tepe(yol, hiz, y0, genlik, renk, dalga) {
    c.fillStyle = renk; c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) c.lineTo(x, y0 - genlik * (0.5 + 0.5 * Math.sin((x + yol * hiz) / dalga)) - genlik * 0.35 * Math.sin((x + yol * hiz) / (dalga * 0.43)));
    c.lineTo(W, H); c.fill();
  }
  function bulut(x, y, k) {
    c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath();
    [[0, 0, 26], [28, -12, 32], [60, 0, 24], [30, 8, 26]].forEach(([a, b, r]) => { c.moveTo(x + a * k + r * k, y + b * k); c.arc(x + a * k, y + b * k, r * k, 0, 7); });
    c.fill();
  }
  function ciz() {
    const d = motor ? motor.durum() : { ucus: tur === 'ucus', iz: [], y: tur === 'ucus' ? H / 2 : 0, engeller: [], puan: 0, hiz: tur === 'ucus' ? 3 : 4, yol: 0, kare: 0, yerde: true };
    c.setTransform(tuval.width / W, 0, 0, tuval.height / H, 0, 0);
    if (d.ucus) { kuklaEl.hidden = true; d.y = Math.max(OR_GORUN, Math.min(H - OR_GORUN, d.y)); cizUcus(d); gosterge(d); return; }
    const gece = d.geceOran || 0; // 0 gündüz, 1 gece (geçiş yumuşak)
    const g = c.createLinearGradient(0, 0, 0, ZEMIN); g.addColorStop(0, '#7fcdfb'); g.addColorStop(1, '#e4f6ff');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (gece > 0) {
      const n = c.createLinearGradient(0, 0, 0, ZEMIN); n.addColorStop(0, '#0b1533'); n.addColorStop(1, '#2b3f73');
      c.globalAlpha = gece; c.fillStyle = n; c.fillRect(0, 0, W, ZEMIN);
      c.fillStyle = '#fff';
      for (let i = 0; i < 46; i++) { const x = (((i * 211 - d.yol * 0.03) % W) + W) % W, y = (i * 97) % (ZEMIN - 90); c.globalAlpha = gece * (0.45 + 0.55 * Math.abs(Math.sin(i + d.kare * 0.03))); c.fillRect(x, y, 2.4, 2.4); }
      c.globalAlpha = gece; c.fillStyle = '#f4f1d6'; c.beginPath(); c.arc(830, 70 + (1 - gece) * 60, 30, 0, 7); c.fill();
      c.fillStyle = '#0b1533'; c.beginPath(); c.arc(843, 62 + (1 - gece) * 60, 26, 0, 7); c.fill();
      c.globalAlpha = 1;
    }
    if (gece < 1) { c.globalAlpha = 1 - gece; c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(830, 70 + gece * 80, 36, 0, 7); c.fill(); c.globalAlpha = 1; }
    c.globalAlpha = 1 - gece * 0.75;
    [[120, 70, 1], [470, 50, 0.8], [760, 110, 0.65], [1100, 60, 0.9]].forEach(([x, y, k]) => bulut((((x - d.yol * 0.12) % 1180) + 1180) % 1180 - 110, y, k));
    c.globalAlpha = 1;
    tepe(d.yol, 0.18, ZEMIN - 40, 60, '#b8e6a0', 140);
    tepe(d.yol, 0.4, ZEMIN - 6, 36, '#8fd26f', 90);
    // zemin: toprak, çakıllar ve çim (yola göre kayar)
    const tg = c.createLinearGradient(0, ZEMIN, 0, H); tg.addColorStop(0, '#d39a5c'); tg.addColorStop(1, '#a86d3a');
    c.fillStyle = tg; c.fillRect(0, ZEMIN, W, H - ZEMIN);
    const kay = (x, p) => ((((x - d.yol) % p) + p) % p) - 40;
    c.fillStyle = '#e8bf8a';
    for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(kay(i * 137 + 40, 1240), ZEMIN + 34 + (i * 23) % 34, 9 - (i % 3) * 2, 5, 0, 0, 7); c.fill(); }
    c.fillStyle = '#5fb83e'; c.fillRect(0, ZEMIN, W, 14);
    c.fillStyle = '#4a9a30';
    c.beginPath(); for (let x = -((d.yol % 24) + 24) % 24; x < W + 24; x += 24) { c.moveTo(x, ZEMIN + 14); c.quadraticCurveTo(x + 12, ZEMIN + 26, x + 24, ZEMIN + 14); } c.fill();
    c.strokeStyle = '#3f8a28'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const x = kay(i * 89 + 10, 1246); c.beginPath(); c.moveTo(x, ZEMIN + 2); c.lineTo(x - 4, ZEMIN - 8); c.moveTo(x + 5, ZEMIN + 2); c.lineTo(x + 7, ZEMIN - 9); c.stroke(); }
    if (gece > 0) { c.fillStyle = `rgba(8,16,52,${0.42 * gece})`; c.fillRect(0, ZEMIN - 130, W, H - ZEMIN + 130); } // tepeler ve zemin kararır
    // engeller
    d.engeller.forEach((e) => {
      if (e.tur === 'drone') { droneCiz(e, d.kare); return; }
      const s = e.h * 1.3, im = gorseller.engel[e.tur];
      const ortalar = e.cift ? [e.x + e.w / 4, e.x + (e.w * 3) / 4] : [e.x + e.w / 2]; // ikili engel: yan yana iki tane
      ortalar.forEach((m) => {
        if (im && im.complete) c.drawImage(im, m - s / 2, ZEMIN - s * 0.9, s, s);
        else { c.fillStyle = '#7a5230'; c.fillRect(m - e.w / (e.cift ? 4 : 2), ZEMIN - e.h, e.w / (e.cift ? 2 : 1), e.h); }
      });
    });
    // KODRO ve gölgesi
    d.y = Math.max(-60, Math.min(300, d.y)); // öğrencinin yer çekimi henüz yoksa KODRO yere gömülebilir
    const boy = 160, kosu = d.yerde && motor && !motor.bitti && motor.sonAdim > 0 ? Math.abs(Math.sin(d.kare * 0.32)) * 5 : 0;
    c.fillStyle = 'rgba(10,30,20,.25)'; c.beginPath(); c.ellipse(KX + KW / 2, ZEMIN + 4, 30 / (1 + Math.max(0, d.y) / 120), 7 / (1 + Math.max(0, d.y) / 120), 0, 0, 7); c.fill();
    // KODRO tuvalin üstünde gerçek (eklemli) kukla: koşarken bacakları sallanır
    const carpti = motor && motor.bitti && d.carpisti, kosuyor = motor && !motor.bitti && oynuyor && d.yerde && motor.sonAdim > 0;
    kuklaGuncelle(carpti ? 'surprised' : !d.yerde ? 'happy' : 'idle', kosuyor, d.egik, KX + KW / 2 - boy / 2, ZEMIN - d.y - boy * 0.95 - kosu * 0.3, boy, motor ? motor.hiz : 4);
    gosterge(d);
  }
  function kuklaGuncelle(poz, kosuyor, egik, x, y, boy, hiz) {
    if (poz !== kuklaPoz) { kuklaEl.innerHTML = Kodro.puppetSVG('kodro', 'side', poz); kuklaPoz = poz; }
    kuklaEl.hidden = false;
    kuklaEl.classList.toggle('is-walking', kosuyor);
    kuklaEl.classList.toggle('is-loop', kosuyor);
    // hız arttıkça adımlar sıklaşır
    kuklaEl.style.setProperty('--adim', `${Math.max(0.2, 0.5 - hiz * 0.03).toFixed(2)}s`);
    const k = tuval.clientWidth / W;
    Object.assign(kuklaEl.style, { left: `${tuval.offsetLeft + x * k}px`, top: `${tuval.offsetTop + y * k}px`, width: `${boy * k}px`, height: `${boy * k}px` });
    kuklaEl.classList.toggle('egik', !!egik);
  }
  // Havadan gelen engel: pervaneli küçük bir kargo dronu (kendi çizimimiz)
  function droneCiz(e, kare) {
    const x = e.x, y = ZEMIN - e.alt - e.h, w = e.w, h = e.h, p = Math.sin(kare * 1.3) * 10;
    c.save(); c.lineWidth = 3; c.strokeStyle = '#16223f';
    c.fillStyle = 'rgba(10,30,20,.18)'; c.beginPath(); c.ellipse(x + w / 2, ZEMIN + 4, w * 0.4, 5, 0, 0, 7); c.fill();
    [x + 10, x + w - 10].forEach((px) => { c.beginPath(); c.moveTo(px, y + 6); c.lineTo(px, y - 4); c.stroke(); c.fillStyle = 'rgba(190,220,255,.85)'; c.beginPath(); c.ellipse(px, y - 6, 16 + p * 0.4, 3.5, 0, 0, 7); c.fill(); c.stroke(); });
    c.fillStyle = '#ff9a3d'; c.beginPath(); c.roundRect ? c.roundRect(x + 2, y + 4, w - 4, h - 8, 10) : c.rect(x + 2, y + 4, w - 4, h - 8); c.fill(); c.stroke();
    c.fillStyle = '#16223f'; c.beginPath(); c.arc(x + w - 16, y + h / 2, 7, 0, 7); c.fill();
    c.fillStyle = '#ff5a4e'; c.beginPath(); c.arc(x + w - 16, y + h / 2, 3.5, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(x + 10, y + 11); c.lineTo(x + w - 30, y + 11); c.stroke();
    c.restore();
  }
  function gosterge(d) {
    c.font = '600 30px "Baloo 2", "Segoe UI", sans-serif'; c.textBaseline = 'middle';
    const pt = `Puan: ${d.puan}`, pw = c.measureText(pt).width + 36;
    c.fillStyle = 'rgba(22,34,63,.82)'; yuvarlak(W - pw - 16, 14, pw, 48, 16); c.fill();
    c.fillStyle = '#ffd24a'; c.fillText(pt, W - pw + 2, 39);
    c.font = '600 20px "Baloo 2", "Segoe UI", sans-serif';
    c.fillStyle = 'rgba(22,34,63,.6)'; yuvarlak(16, 16, 112, 36, 12); c.fill();
    c.fillStyle = '#fff'; c.fillText(`Hız: ${Math.round(d.hiz * 10) / 10}`, 30, 35);
  }
  // ---------- ORBİ Uçuş: uzay, kristal sütunlar, lazer izi ----------
  function sutun(x, y0, y1, w, uc) {
    if (y1 - y0 < 2) return;
    const g = c.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, '#5b3fd0'); g.addColorStop(0.45, '#a8f3ff'); g.addColorStop(0.6, '#7fd8ff'); g.addColorStop(1, '#4a2fb0');
    c.fillStyle = g; c.strokeStyle = '#16223f'; c.lineWidth = 3;
    const t = uc === 'alt' ? y1 : y0, yon = uc === 'alt' ? 1 : -1; // kristal uçları boşluğa bakar
    c.beginPath();
    if (uc === 'alt') { c.moveTo(x, y0 - 4); c.lineTo(x, t - 14); c.lineTo(x + w * 0.25, t); c.lineTo(x + w * 0.5, t - 10); c.lineTo(x + w * 0.75, t + 2); c.lineTo(x + w, t - 14); c.lineTo(x + w, y0 - 4); }
    else { c.moveTo(x, y1 + 4); c.lineTo(x, t + 14); c.lineTo(x + w * 0.25, t); c.lineTo(x + w * 0.5, t + 10); c.lineTo(x + w * 0.75, t - 2); c.lineTo(x + w, t + 14); c.lineTo(x + w, y1 + 4); }
    c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x + w * 0.3, Math.min(y0, y1) + 10); c.lineTo(x + w * 0.3, Math.max(y0, y1) - 10); c.stroke();
    void yon;
  }
  function izCiz(noktalar, kx, olcek = 1, kalin = 5) {
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = kalin; c.shadowBlur = 12;
    for (let i = 1; i < noktalar.length; i++) {
      const a = noktalar[i - 1], b = noktalar[i];
      c.strokeStyle = b.r; c.shadowColor = b.r;
      c.beginPath(); c.moveTo(kx(a.x), a.y * olcek); c.lineTo(kx(b.x), b.y * olcek); c.stroke();
    }
    c.restore();
  }
  function cizUcus(d) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1236'); g.addColorStop(1, '#2d2a7e');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    [[260, 120, 200, 'rgba(255,122,208,.16)'], [760, 300, 240, 'rgba(95,200,255,.14)']].forEach(([x, y, r, renk]) => {
      const xx = ((((x - d.yol * 0.05) % 1400) + 1400) % 1400) - 200;
      const rg = c.createRadialGradient(xx, y, 0, xx, y, r); rg.addColorStop(0, renk); rg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = rg; c.fillRect(xx - r, y - r, r * 2, r * 2);
    });
    c.fillStyle = '#fff';
    YILDIZ.forEach((s) => { c.globalAlpha = 0.4 + s.k; c.beginPath(); c.arc((((s.x - d.yol * s.k) % 1900) + 1900) % 1900 - 40, s.y, s.r, 0, 7); c.fill(); });
    c.globalAlpha = 1;
    d.engeller.forEach((e) => { sutun(e.x, 0, e.bosluk - e.aralik / 2, e.w, 'alt'); sutun(e.x, e.bosluk + e.aralik / 2, H, e.w, 'ust'); });
    if (d.iz.length > 1) izCiz(d.iz.filter((p) => p.x - d.yol > -20), (x) => x - d.yol);
    const bitti = motor && motor.bitti;
    const im = bitti && d.carpisti ? gorseller.orbiCarpti : motor && motor.vy < -1 ? gorseller.orbiMutlu : gorseller.orbi;
    const boy = 120, egim = motor ? Math.max(-20, Math.min(25, motor.vy * 3)) : 0;
    const parla = c.createRadialGradient(OX, d.y, 0, OX, d.y, 60); parla.addColorStop(0, 'rgba(53,224,255,.35)'); parla.addColorStop(1, 'rgba(53,224,255,0)');
    c.fillStyle = parla; c.fillRect(OX - 60, d.y - 60, 120, 120);
    c.save(); c.translate(OX, d.y); c.rotate((egim * Math.PI) / 180);
    if (im.complete) c.drawImage(im, -boy / 2, -boy * 0.55, boy, boy);
    c.restore();
    // Oyun bitince bütün uçuş yolu ekrana sığdırılıp gösterilir
    if (bitti && !motor.hata && d.iz.length > 1) {
      c.fillStyle = 'rgba(8,12,36,.78)'; c.fillRect(0, 0, W, H);
      const x0 = d.iz[0].x, x1 = d.iz[d.iz.length - 1].x, k = (W - 80) / Math.max(1, x1 - x0);
      izCiz(d.iz, (x) => 40 + (x - x0) * Math.min(1, k), 1, 4);
      c.font = '600 24px "Baloo 2", "Segoe UI", sans-serif'; c.fillStyle = '#ffd24a'; c.textBaseline = 'middle';
      c.fillText('ORBİ’nin uçuş yolu', 24, H - 26);
    }
  }

  function yuvarlak(x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }

  // ---------- Dış arayüz ----------
  function goster(t = 'kosu') {
    tur = t;
    gorselleriHazirla();
    durdur();
    aktif = true; kutu.hidden = false; motor = null; isleyiciler = null;
    sigdir();
    mesaj('Bloklarını yerleştir', '▶ Çalıştır’a bas ya da burada boşluk tuşuna bas');
    const ilk = () => { if (!motor) ciz(); };
    ilk();
    Object.values(gorseller).flatMap((g) => (g instanceof Image ? [g] : Object.values(g))).forEach((g) => { if (!g.complete) g.addEventListener('load', ilk, { once: true }); });
  }
  function baslat(h, ops = {}) {
    durdur();
    isleyiciler = h; secenek = ops;
    tur = ops.tur || tur;
    motor = new Kodro.Oyun.OyunMotoru(h, { ...(ops.ayar || {}), tur, tohum: (Date.now() % 100000) + 1 });
    mesaj('');
    oynuyor = true; bekleyenGirdi = false; birikim = 0; onceki = performance.now();
    raf = requestAnimationFrame(dongu);
  }
  function durdur() { if (raf) cancelAnimationFrame(raf); raf = 0; oynuyor = false; }
  function gizle() { durdur(); aktif = false; if (kutu) kutu.hidden = true; tamEkranKapat(); }

  // ---------- Tam ekran ----------
  // Tarayıcı izin vermezse sahne pencereyi kaplayacak şekilde büyütülür.
  function tamEkranAc() {
    const iste = kutu.requestFullscreen || kutu.webkitRequestFullscreen;
    const yedek = () => { kutu.classList.add('buyuk'); tamEkranDegisti(); };
    try {
      const p = iste && document.fullscreenEnabled !== false ? iste.call(kutu) : null;
      if (p && p.catch) p.catch(yedek); else if (!p && !document.fullscreenElement) yedek();
    } catch (e) { yedek(); }
  }
  function tamEkranKapat() {
    if (!kutu) return;
    kutu.classList.remove('buyuk');
    if (document.fullscreenElement === kutu && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    tamEkranDegisti();
  }
  function tamEkranDegisti() {
    const tam = document.fullscreenElement === kutu || kutu.classList.contains('buyuk');
    kutu.classList.toggle('tam', tam);
    cikBtn.hidden = !tam; tamBtn.hidden = tam; calBtn.hidden = !tam || !calistir;
    requestAnimationFrame(sigdir);
  }

  // Tam ekranda görev kutusu görünmez; ORBİ'nin mesajı sahnenin altında gösterilir
  let bilgiZamani = 0;
  function bilgi(metin, iyi) {
    if (!kutu) return;
    const el = kutu.querySelector('.oyun-bilgi');
    el.textContent = metin; el.classList.toggle('iyi', !!iyi); el.hidden = !metin;
    clearTimeout(bilgiZamani); bilgiZamani = setTimeout(() => { el.hidden = true; }, 12000);
  }
  Kodro.OyunSahne = { bilgi, kur, goster, baslat, durdur, gizle, tamEkranAc, tamEkranKapat, motor: () => motor, oynuyor: () => oynuyor };
})();
