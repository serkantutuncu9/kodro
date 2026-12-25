// etkinlik-ses.js — etkinliklerin sesleri: hafif müzik, kuş sesleri ve efektler.
// Hepsi Web Audio ile anlık üretilir, ses dosyası yüklenmez. Sesli okuma sırasında
// müzik kendiliğinden kısılır.
window.Kodro = window.Kodro || {};
Kodro.EtkinlikSes = (function () {
  let c = null, ana, muzik, kapali = false, zaman = null, vurus = 0, sonraki = 0;
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  function baslat() {
    if (!c) {
      c = new (window.AudioContext || window.webkitAudioContext)();
      ana = c.createGain(); ana.gain.value = kapali ? 0 : 1; ana.connect(c.destination);
      muzik = c.createGain(); muzik.gain.value = .5; muzik.connect(ana);
    }
    if (c.state === 'suspended') c.resume();
  }
  function ton(f, sure, tip = 'sine', gec = 0, g = .16, hedef = ana, f2) {
    if (!c) return;
    const o = c.createOscillator(), k = c.createGain(), t = Math.max(c.currentTime, 0) + gec;
    o.type = tip; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + sure);
    k.gain.setValueAtTime(.0001, t); k.gain.linearRampToValueAtTime(g, t + .008); k.gain.exponentialRampToValueAtTime(.0008, t + sure);
    o.connect(k); k.connect(hedef); o.start(t); o.stop(t + sure + .03);
  }
  function gurultu(sure, a, b, g = .3, gec = 0, hedef = ana) {
    if (!c) return;
    const n = Math.floor(c.sampleRate * sure), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), k = c.createGain(), t = c.currentTime + gec;
    s.buffer = buf; f.type = 'bandpass'; f.Q.value = 1; f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + sure); k.gain.value = g;
    s.connect(f); f.connect(k); k.connect(hedef); s.start(t);
  }
  const marimba = (m, gec, g, hedef) => { ton(hz(m), .42, 'sine', gec, g, hedef); ton(hz(m) * 4, .09, 'sine', gec, g * .22, hedef); };

  // ---- müzik: 96 vuruş/dk, dört ölçülük marimba ezgisi; arada kuş cıvıltısı
  const AKOR = [[48, 55, 64], [45, 52, 60], [41, 53, 57], [43, 55, 59]];
  const EZGI = [[76, 0, 79, 0, 72, 74, 76, 0], [72, 0, 76, 0, 69, 0, 72, 0], [69, 72, 77, 0, 76, 0, 72, 0], [74, 0, 71, 74, 79, 0, 0, 0], [79, 0, 76, 0, 72, 0, 74, 76], [76, 74, 72, 0, 69, 0, 0, 0], [72, 0, 69, 72, 77, 0, 81, 0], [79, 0, 74, 0, 71, 0, 0, 0]];
  // Kutup teması: ağır bir vals, çelesta/çan tınısı, arada rüzgâr ve buz şıngırtısı
  const VALS_AKOR = [[53, 60, 69], [50, 57, 65], [58, 62, 65], [48, 55, 64]];
  const VALS = [[81, 0, 84, 0, 89, 0], [86, 0, 84, 81, 77, 0], [82, 0, 86, 0, 89, 0], [88, 86, 84, 0, 79, 0], [81, 0, 77, 0, 84, 0], [81, 77, 74, 0, 77, 0], [82, 81, 79, 0, 77, 0], [79, 0, 76, 0, 72, 0]];
  const can = (m, gec, g) => { ton(hz(m), 1, 'sine', gec, g, muzik); ton(hz(m) * 3, .22, 'sine', gec, g * .16, muzik); };
  function planlaKutup() {
    const sek = 60 / 108 / 2;
    while (sonraki < c.currentTime + .4) {
      const g = Math.max(0, sonraki - c.currentTime), o = Math.floor(vurus / 6) % 8, v = vurus % 6, a = VALS_AKOR[o % 4];
      if (v === 0) ton(hz(a[0]), .8, 'triangle', g, .1, muzik);
      if (v === 2 || v === 4) { ton(hz(a[1] + 12), .22, 'sine', g, .034, muzik); ton(hz(a[2] + 12), .22, 'sine', g, .034, muzik); }
      if (VALS[o][v]) can(VALS[o][v], g, .06);
      if (v === 5 && Math.random() < .2) [96, 101, 105].forEach((m, i) => ton(hz(m), .5, 'sine', g + i * .07, .014, muzik));
      if (v === 0 && o % 4 === 0) gurultu(3.2, 260, 620, .07, g, muzik);
      vurus++; sonraki += sek;
    }
  }
  // Genel çalıcı: bas (iki nota), akor vuruşları ve ezgi; salla: ikinci sekizliği geciktirir (swing)
  const EZGILER = {
    // Ev: yumuşak, sallanan bir caz yürüyüşü
    ev: { hiz: 104, salla: .33, bas: [[48, 52], [45, 48], [50, 53], [43, 47]], akor: [[64, 67], [60, 64], [65, 69], [62, 65]], tip: 'triangle', ses: .07,
      ezgi: [[0, 76, 0, 79, 81, 0, 79, 0], [76, 0, 72, 0, 74, 76, 0, 0], [0, 77, 0, 81, 84, 0, 81, 0], [79, 0, 74, 0, 77, 74, 0, 0], [84, 0, 83, 84, 0, 79, 0, 76], [0, 72, 0, 76, 81, 0, 0, 0], [77, 0, 81, 0, 77, 74, 0, 77], [79, 77, 74, 71, 72, 0, 0, 0]] },
    // Park: ıslıkla çalınan neşeli bir yürüyüş
    park: { hiz: 118, salla: 0, bas: [[43, 50], [48, 55], [50, 57], [43, 50]], akor: [[59, 62], [60, 64], [60, 66], [59, 62]], tip: 'sine', ses: .06, islik: 1,
      ezgi: [[79, 0, 83, 0, 86, 0, 83, 0], [84, 0, 88, 86, 84, 0, 0, 0], [81, 0, 84, 0, 86, 0, 84, 81], [83, 0, 79, 0, 79, 0, 0, 0], [86, 86, 0, 83, 86, 0, 91, 0], [88, 0, 84, 0, 88, 0, 0, 0], [86, 84, 81, 0, 78, 0, 81, 0], [79, 0, 83, 79, 79, 0, 0, 0]] },
    // Klavye Yarışı: tuş tıkırtısına yer bırakan, koşturan bir ezgi
    yaris: { hiz: 138, salla: 0, bas: [[45, 52], [41, 48], [48, 55], [43, 50]], akor: [[60, 64], [60, 65], [64, 67], [59, 62]], tip: 'triangle', ses: .04,
      ezgi: [[69, 0, 0, 72, 0, 0, 76, 0], [0, 0, 77, 0, 76, 0, 72, 0], [79, 0, 0, 76, 0, 0, 72, 0], [0, 0, 74, 0, 71, 0, 67, 0], [81, 0, 0, 79, 0, 0, 76, 0], [0, 0, 77, 0, 81, 0, 0, 0], [79, 0, 76, 0, 79, 0, 84, 0], [83, 0, 79, 0, 74, 0, 0, 0]] },
    // Dünya turu (Ülkeler): yola çıkaran, açık havada bir gezi ezgisi
    dunya: { hiz: 112, salla: 0, bas: [[48, 55], [43, 50], [45, 52], [41, 48]], akor: [[64, 67], [62, 67], [60, 64], [60, 65]], tip: 'triangle', ses: .055,
      ezgi: [[72, 0, 76, 79, 0, 76, 0, 0], [74, 0, 79, 0, 83, 0, 79, 0], [76, 0, 81, 0, 79, 76, 72, 0], [77, 0, 76, 0, 72, 0, 0, 0], [84, 0, 0, 79, 0, 76, 79, 0], [83, 0, 79, 0, 74, 0, 0, 0], [81, 79, 76, 0, 72, 0, 76, 0], [77, 0, 74, 76, 72, 0, 0, 0]] },
  };
  function planlaEzgi(E) {
    const sek = 60 / E.hiz / 2;
    while (sonraki < c.currentTime + .4) {
      const o = Math.floor(vurus / 8) % 8, v = vurus % 8, g = Math.max(0, sonraki - c.currentTime) + (v % 2 ? sek * E.salla : 0), n = E.ezgi[o][v];
      if (v === 0 || v === 4) ton(hz(E.bas[o % 4][v / 4]), .34, 'triangle', g, .11, muzik);
      if (v === 2 || v === 6) E.akor[o % 4].forEach((m) => ton(hz(m), .12, 'sine', g, .04, muzik));
      if (n) { if (E.islik) ton(hz(n), .24, 'sine', g, E.ses, muzik, hz(n) * 1.012); else marimba(n, g, E.ses, muzik); }
      if (v % 2 === 1 && !n) gurultu(.03, 5200, 7000, .05, g, muzik);
      vurus++; sonraki += sek;
    }
  }
  let tema = 'orman';
  function planla() {
    const konusuyor = window.speechSynthesis && speechSynthesis.speaking;
    muzik.gain.setTargetAtTime(konusuyor ? .12 : .5, c.currentTime, .15);
    if (EZGILER[tema]) planlaEzgi(EZGILER[tema]); else if (tema === 'kutup') planlaKutup(); else planlaOrman();
  }
  function planlaOrman() {
    const sek = 60 / 96 / 2; // sekizlik
    while (sonraki < c.currentTime + .4) {
      const g = Math.max(0, sonraki - c.currentTime), o = Math.floor(vurus / 8) % 8, v = vurus % 8, a = AKOR[o % 4];
      if (v === 0) ton(hz(a[0]), .7, 'triangle', g, .1, muzik);
      if (v === 4) ton(hz(a[0] + 7), .5, 'triangle', g, .07, muzik);
      if (v % 2 === 1) { ton(hz(a[1] + 12), .16, 'sine', g, .035, muzik); ton(hz(a[2] + 12), .16, 'sine', g, .035, muzik); }
      if (EZGI[o][v]) marimba(EZGI[o][v], g, .075, muzik);
      if (v === 6 && Math.random() < .28) kus(g);
      vurus++; sonraki += sek;
    }
  }
  function kus(gec) { const f = 2300 + Math.random() * 900; for (let i = 0; i < 3; i++) ton(f, .08, 'sine', gec + i * .13, .022, muzik, f * (i % 2 ? .8 : 1.35)); }

  return {
    baslat,
    muzikAc(ad) { baslat(); if (ad) tema = ad; if (!zaman) { vurus = 0; sonraki = c.currentTime + .1; zaman = setInterval(planla, 120); } },
    muzikKapat() { clearInterval(zaman); zaman = null; },
    sustur(k) { kapali = k; if (ana) ana.gain.setTargetAtTime(k ? 0 : 1, c.currentTime, .02); if (k && window.speechSynthesis) speechSynthesis.cancel(); },
    get kapali() { return kapali; },
    tik(hizli) { ton(hizli ? 1250 : 980, .035, 'square', 0, .045); ton(420, .03, 'triangle', 0, .12); },
    vuus() { gurultu(.7, 300, 2600, .5); },
    dur() { ton(hz(72), .18, 'triangle', 0, .16); ton(hz(79), .4, 'triangle', .12, .16); gurultu(.35, 2200, 5200, .12, .1); },
    kart(i) { ton(hz(67 + i * 5), .16, 'sine', 0, .14, ana, hz(74 + i * 5)); },
    dogru() { [72, 76, 79, 84].forEach((m, i) => marimba(m, i * .1, .2, ana)); gurultu(.6, 3000, 7000, .14, .3); [91, 96].forEach((m, i) => ton(hz(m), .5, 'sine', .42 + i * .1, .06)); },
    yanlis() { ton(hz(62), .2, 'sine', 0, .16, ana, hz(59)); ton(hz(57), .32, 'sine', .2, .16, ana, hz(53)); },
    bal() { ton(520, .14, 'sine', 0, .14, ana, 1100); ton(1400, .1, 'sine', .1, .06); },
    ucak() { gurultu(2.2, 180, 900, .3); gurultu(1.4, 900, 240, .2, 1.4); },
    igne() { ton(900, .16, 'sine', 0, .14, ana, 320); marimba(79, .15, .2, ana); marimba(86, .24, .16, ana); },
    tus() { gurultu(.03, 1800 + Math.random() * 900, 3200, .22); ton(190 + Math.random() * 40, .04, 'triangle', 0, .07); },
    takildi() { ton(170, .12, 'square', 0, .045, ana, 120); },
    kelime(i) { marimba([72, 74, 76, 79, 81, 84][i % 6], 0, .13, ana); },
    geriSay(n) { ton(hz(n ? 67 : 79), n ? .2 : .55, 'triangle', 0, .22); if (!n) ton(hz(84), .5, 'triangle', .02, .14); },
    birak() { ton(330, .1, 'sine', 0, .16, ana, 620); },
    alkis() { for (let i = 0; i < 46; i++) gurultu(.045, 1100 + Math.random() * 900, 2200 + Math.random() * 1600, .28 * (1 - i / 70), i * .05 + Math.random() * .04); },
    final() { [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => marimba(m, i * .11, .18, ana)); [72, 76, 79, 84].forEach((m) => ton(hz(m), 1.4, 'triangle', .85, .07)); this.alkis(); },
  };
})();
