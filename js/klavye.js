// klavye.js — Klavye Okulu: 1. sınıf için klavye alıştırmaları (yalnız ?sinif=1).
// Çatıyı (aşama, yıldız, kutlama) fare.js sağlar; burası yalnızca oyunları tanımlar.
//   1–3  Klavye kullanımı ve tuşların yeri: Harf Avı, Sayı Avı, Özel Tuşlar
//   4–7  Kelime yazma, klavye oyunları, hız testi
//   8    Klavye Partisi (eğlence)
// Yanlış tuşta ceza yok; takılan çocuğa doğru tuş ekrandaki klavyede yanar.
window.Kodro = window.Kodro || {};
Kodro.klavyeEtkinlikleri = function (A) {
  const { ekle, nesne, koy, karis, kukla, svg, cz, O, cal, soyle, veri, yaz, resim } = A;
  const RENK = ['#f04d3e', '#35a8e8', '#ffc83d', '#38c463', '#a06be8', '#ff8a3d'];
  const BUYUK = (s) => s.toLocaleUpperCase('tr-TR');
  const kucuk = (s) => s.toLocaleLowerCase('tr-TR');

  // ---------- Tuş çözümü ----------
  // Harfi tuşun YERİNDEN okuyoruz: Windows dili İngilizce kalmış bir Türkçe Q
  // klavyede de ş, ı, ğ doğru çalışsın. F klavye ilk harfte kendini belli eder.
  const KOD = ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote', 'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash'];
  const DUZEN = { q: 'qwertyuıopğüasdfghjklşizxcvbnmöç.', f: 'fgğıodrnhpqwuieaütkmlyşjövcçzsb.,' };
  const esle = (d) => Object.fromEntries(KOD.map((k, i) => [k, DUZEN[d][i]]));
  const HARITA = { q: esle('q'), f: esle('f') };
  let duzen = veri.duzen === 'f' ? 'f' : 'q', duzenDegisti = null;

  function coz(e) {
    if (e.key === 'Enter' || e.key === 'Backspace') return e.key;
    if (e.key === ' ' || e.code === 'Space') return ' ';
    if (/^(Digit|Numpad)\d$/.test(e.code) && !e.shiftKey) return e.code.slice(-1);
    if (e.key === 'Tab') return 'Tab';
    if (e.key.length !== 1) return undefined;
    const k = kucuk(e.key);
    if (HARITA.q[e.code]) {
      const oteki = duzen === 'q' ? 'f' : 'q';
      if (/[a-zçğıöşü]/.test(k) && k !== HARITA[duzen][e.code] && k === HARITA[oteki][e.code]) {
        duzen = veri.duzen = oteki; yaz(); if (duzenDegisti) duzenDegisti();
      }
      return HARITA[duzen][e.code];
    }
    return k;
  }

  // ---------- Ekrandaki klavye ----------
  const SOL = new Set([0, 1, 2, 3, 4, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27]);
  function klavye(c, ust = 428) {
    const B = 56, Y = 54, kap = ekle(c.alan, 'klavye', '', `left:212px;top:${ust}px`);
    let t = {}, isik = null, zaman = 0;
    const ciz = () => {
      kap.innerHTML = ''; t = {};
      const tus = (yz, ch, x, y, en = 1, cls = '', boy = 1) => {
        const d = ekle(kap, `tus ${cls}`, yz, `left:${x * B + 8}px;top:${y * Y + 8}px;width:${en * B - 6}px;height:${boy * Y - 6}px`);
        if (ch) t[ch] = d;
      };
      tus('"', '', 0, 0, 1, 'bos');
      '1234567890'.split('').forEach((r, i) => tus(r, r, 1 + i, 0, 1, 'sayi'));
      tus('*', '', 11, 0, 1, 'bos'); tus('-', '', 12, 0, 1, 'bos');
      tus('← Sil', 'Backspace', 13, 0, 2, 'ozel');
      tus('', '', 0, 1, 1.5, 'bos'); tus('', '', 0, 2, 1.75, 'bos'); tus('', '', 0, 3, 2.25, 'bos'); tus('', '', 0, 4, 4, 'bos');
      DUZEN[duzen].split('').forEach((h, i) => {
        const [x, y] = i < 12 ? [1.5 + i, 1] : i < 23 ? [1.75 + i - 12, 2] : [2.25 + i - 23, 3];
        const harf = /[a-zçğıöşü]/.test(h);
        tus(harf ? BUYUK(h) : h, h, x, y, 1, harf ? (SOL.has(i) ? 'sol' : 'sag') : 'bos');
      });
      tus('', '', 12.75, 2, 1, 'bos'); tus('Enter ↵', 'Enter', 13.75, 1, 1.25, 'ozel giris', 2); tus('', '', 12.25, 3, 2.75, 'bos');
      tus('Boşluk', ' ', 4, 4, 6.5, 'ozel'); tus('', '', 10.5, 4, 4.5, 'bos');
      if (isik) t[isik] && t[isik].classList.add('yan');
    };
    ciz(); duzenDegisti = ciz;
    ekle(c.alan, 'el-ad sol', 'Sol el', `top:${ust + 150}px;left:84px`); ekle(c.alan, 'el-ad sag', 'Sağ el', `top:${ust + 150}px;right:84px`);
    const kb = {
      sondur() { clearTimeout(zaman); if (isik && t[isik]) t[isik].classList.remove('yan'); isik = null; },
      yak(ch) { kb.sondur(); isik = ch; if (t[ch]) t[ch].classList.add('yan'); },
      // ms sonra doğru tuşu göster (0: hemen)
      hedef(ch, ms = 0) { kb.sondur(); if (ms) { zaman = setTimeout(() => kb.yak(ch), ms); } else kb.yak(ch); },
      merkez(ch) { const d = t[ch]; return d ? { x: 212 + parseFloat(d.style.left) + parseFloat(d.style.width) / 2, y: ust + parseFloat(d.style.top) } : null; },
      vur(ch, iyi) { const d = t[ch]; if (!d) return; d.classList.remove('iyi', 'kotu'); void d.offsetWidth; d.classList.add(iyi ? 'iyi' : 'kotu'); },
    };
    c.kapat(() => { clearTimeout(zaman); duzenDegisti = null; });
    // fn(ch) → doğru mu (true/false); undefined: renklendirme
    kb.dinle = (fn) => c.on(window, 'keydown', (e) => {
      if (document.querySelector('.perde')) return; // kutlama ekranında Enter "devam" demek
      if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || (e.altKey && !e.getModifierState('AltGraph'))) return;
      const ch = coz(e);
      if (ch === undefined) return;
      e.preventDefault(); e.stopPropagation();
      if (e.repeat || ch === 'Tab') return;
      A.Ses.unlock(); c.ilerledi();
      kb.vur(ch, fn(ch) !== false);
    }, { capture: true });
    return kb;
  }

  // ---------- Çizimler ----------
  const canavar = (r) => svg(200, 200, `<path d="M62 34Q50 8 34 12M138 34Q150 8 166 12" fill="none" ${cz}/><circle cx="32" cy="13" r="9" fill="#ffc83d" ${cz}/><circle cx="168" cy="13" r="9" fill="#ffc83d" ${cz}/><path d="M100 26C158 26 180 70 180 118 180 168 168 190 148 178 132 168 124 190 100 190S68 168 52 178C32 190 20 168 20 118 20 70 42 26 100 26Z" fill="${r}" ${cz}/><path d="M42 88Q50 52 80 44" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".6"/><circle cx="74" cy="66" r="15" fill="#fff" ${cz}/><circle cx="126" cy="66" r="15" fill="#fff" ${cz}/><circle cx="77" cy="68" r="6" fill="${O}"/><circle cx="123" cy="68" r="6" fill="${O}"/><rect x="50" y="92" width="100" height="80" rx="26" fill="#fff" ${cz}/>`);
  const cali = () => svg(420, 130, `<path d="M8 128C-4 92 26 66 58 74 62 34 120 24 142 54 168 14 238 18 252 58 284 32 342 46 344 80 384 68 420 94 410 128Z" fill="#5fbf52" ${cz}/><path d="M86 100q10-16 26-12M196 78q12-16 30-8M300 102q10-14 24-10" fill="none" stroke="#3c8f3a" stroke-width="7" stroke-linecap="round"/>`);
  const top = (r = '#f04d3e') => svg(120, 120, `<circle cx="60" cy="60" r="52" fill="${r}" ${cz}/><path d="M16 34Q60 62 104 34M16 86Q60 58 104 86" fill="none" stroke="#fff" stroke-width="10"/><circle cx="60" cy="60" r="52" fill="none" ${cz}/>`);
  const elma = () => svg(120, 120, `<path d="M60 34C84 18 112 34 108 66 104 98 84 116 60 106 36 116 16 98 12 66 8 34 36 18 60 34Z" fill="#f04d3e" ${cz}/><path d="M60 34Q58 16 68 6" fill="none" ${cz}/><path d="M66 20Q84 2 100 12 90 30 66 20Z" fill="#38c463" ${cz}/><path d="M28 60q2-16 14-20" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>`);
  const muz = () => svg(130, 120, `<path d="M26 14Q18 84 112 94 122 104 108 110 14 116 12 22Z" fill="#ffd75e" ${cz}/><path d="M12 22L16 8 28 8 26 18Z" fill="#8a5a2b" ${cz}/><path d="M26 44Q40 90 94 98" fill="none" stroke="#e0a526" stroke-width="5" stroke-linecap="round"/>`);
  const ev = () => svg(120, 120, `<path d="M22 56H98V112H22Z" fill="#ffe9a8" ${cz}/><path d="M8 60L60 12 112 60Z" fill="#f04d3e" ${cz}/><path d="M50 112V78H70V112Z" fill="#35a8e8" ${cz}/><rect x="78" y="70" width="14" height="16" fill="#fff" ${cz}/>`);
  const gunes = () => svg(120, 120, `<path d="M60 4V20M60 100V116M4 60H20M100 60H116M20 20L32 32M88 88L100 100M100 20L88 32M32 88L20 100" ${cz} style="stroke-width:8"/><circle cx="60" cy="60" r="32" fill="#ffc83d" ${cz}/><path d="M48 66Q60 78 72 66" fill="none" ${cz}/><circle cx="50" cy="54" r="4" fill="${O}"/><circle cx="70" cy="54" r="4" fill="${O}"/>`);
  const kutuk = () => svg(110, 100, `<path d="M16 30H88V92H16Z" fill="#a85f25" ${cz}/><ellipse cx="52" cy="30" rx="36" ry="17" fill="#f0c98d" ${cz}/><ellipse cx="52" cy="30" rx="17" ry="7" fill="none" stroke="#a85f25" stroke-width="4"/><path d="M32 56V80M66 60V84" stroke="#7a4218" stroke-width="5" stroke-linecap="round"/>`);
  const bayrak = () => svg(110, 180, `<path d="M18 176V10" ${cz} style="stroke-width:9"/><path d="M20 12H100V72H20Z" fill="#fff" ${cz}/><path d="M20 12H40V32H20ZM60 12H80V32H60ZM40 32H60V52H40ZM80 32H100V52H80ZM20 52H40V72H20ZM60 52H80V72H60Z" fill="${O}"/>`);
  const tusIkon = (yz, r, en = 110) => svg(en + 20, 120, `<rect x="8" y="16" width="${en}" height="96" rx="20" fill="#a9bcdd" ${cz}/><rect x="8" y="8" width="${en}" height="90" rx="20" fill="${r}" ${cz}/><text x="${8 + en / 2}" y="72" text-anchor="middle" font-family="Baloo 2, Segoe UI, sans-serif" font-weight="800" font-size="54" fill="${O}">${yz}</text>`);
  const ucTus = () => svg(190, 120, `<rect x="8" y="8" width="84" height="46" rx="12" fill="#ffc83d" ${cz}/><path d="M66 31H32M44 19L32 31 44 43" fill="none" ${cz}/><rect x="104" y="8" width="78" height="46" rx="12" fill="#38c463" ${cz}/><path d="M158 18V34H126M136 24L126 34 136 44" fill="none" ${cz}/><rect x="8" y="66" width="174" height="46" rx="12" fill="#7fd3ff" ${cz}/><path d="M58 84V96H132V84" fill="none" ${cz}/>`);
  const saat = () => svg(120, 130, `<path d="M48 6H72V22H48Z" fill="#f04d3e" ${cz}/><circle cx="60" cy="74" r="48" fill="#fff" ${cz}/><path d="M60 74V42M60 74L82 86" ${cz} style="stroke-width:7"/><path d="M60 34V40M100 74H94M60 114V108M20 74H26" ${cz}/>`);
  const notaIkon = () => svg(130, 120, `<path d="M44 92V22L108 10V80" fill="none" ${cz} style="stroke-width:9"/><path d="M44 40L108 28" ${cz} style="stroke-width:9"/><ellipse cx="30" cy="94" rx="20" ry="15" fill="#f04d3e" ${cz}/><ellipse cx="94" cy="82" rx="20" ry="15" fill="#35a8e8" ${cz}/>`);
  const yarisIkon = () => bayrak();

  // ---------- 1. Harf Avı / 2. Sayı Avı ----------
  const av = (liste, gecikme, adet) => (c) => {
    const kb = klavye(c), sira = (adet ? karis(liste).slice(0, adet) : liste);
    const sepetX = 1010;
    nesne(c.alan, '', sepetX, 322, 230, 178, A.sepet('#ff8a3d')).style.zIndex = 4;
    const ca = nesne(c.alan, '', 470, 366, 440, 130, cali()); ca.style.zIndex = 5;
    const sayac = ekle(c.alan, 'sayac', '', 'left:1140px;top:296px');
    let i = -1, can = null, yanlis = 0, kilit = true;
    const gel = () => {
      i++;
      sayac.textContent = `${i} / ${sira.length}`;
      if (i >= sira.length) { kb.sondur(); c.bitir(); return; }
      const h = sira[i], rakam = /\d/.test(h);
      can = nesne(c.alan, 'canavar', 470, 400, 220, 220, `${canavar(RENK[i % 6])}<b>${rakam ? h : BUYUK(h)}</b>${rakam || BUYUK(h) === h ? '' : `<i>${h}</i>`}`);
      can.style.zIndex = 3; void can.offsetWidth; koy(can, 470, 252);
      yanlis = 0; kilit = false; kb.hedef(h, gecikme); soyle(h);
    };
    kb.dinle((ch) => {
      if (kilit) return undefined;
      if (ch !== sira[i]) {
        can.classList.remove('salla'); void can.offsetWidth; can.classList.add('salla'); cal('turn');
        if (++yanlis >= 2) kb.yak(sira[i]);
        return false;
      }
      kilit = true; cal('collect'); kb.sondur();
      const q = can; q.style.zIndex = 6; q.classList.add('zipla'); koy(q, sepetX, 170);
      c.sonra(380, () => { q.style.zIndex = 3; koy(q, sepetX, 300); q.style.scale = 0.45; });
      c.sonra(620, () => { if (q.parentNode) q.remove(); });
      c.sonra(640, gel);
      return true;
    });
    gel();
  };
  const say = (alt, ust, adet) => (c) => {
    const kb = klavye(c), R = ['kristal', 'gem_ruby', 'gem_sapphire', 'gem_peridot', 'gem_diamond', 'fan'];
    const hepsi = []; for (let n = alt; n <= ust; n++) hepsi.push(n);
    const sira = karis([...hepsi, ...karis(hepsi)]).slice(0, adet).filter((n, i, d) => n !== d[i - 1]);
    let i = -1, kap = null, kilit = true, yanlis = 0;
    const gel = () => {
      i++; if (kap) kap.remove();
      if (i >= sira.length) { kb.sondur(); c.bitir(); return; }
      const n = sira[i], s = Math.min(5, n);
      kap = ekle(c.alan, 'sayma', '', 'left:250px;top:136px');
      for (let j = 0; j < n; j++) { const st = Math.floor(j / 5), bu = Math.min(5, n - st * 5); nesne(kap, 'belir', 290 + (j % 5 - (bu - 1) / 2) * 104, n > 5 ? 76 + st * 122 : 135, 98, 98, resim(R[i % 6])).style.animationDelay = `${j * 0.07}s`; }
      ekle(kap, 'cevap', '?', '');
      kilit = false; yanlis = 0; kb.hedef(String(n), 9000); void s;
    };
    kb.dinle((ch) => {
      if (kilit) return undefined;
      if (ch !== String(sira[i])) { cal('turn'); if (++yanlis >= 2) kb.yak(String(sira[i])); return false; }
      kilit = true; kb.sondur(); cal('collect'); soyle(ch);
      const q = kap.querySelector('.cevap'); q.textContent = ch; q.classList.add('tamam');
      c.sonra(1100, gel); return true;
    });
    gel();
  };

  // ---------- 3. Özel tuşlar ----------
  const bosluk = (c) => {
    const kb = klavye(c), N = 6, yer = Array.from({ length: N }, (_, i) => 620 + i * 430), bit = yer[N - 1] + 420;
    const pist = ekle(c.alan, 'pist', '', 'left:40px;top:134px;width:1200px;height:282px');
    const dunya = ekle(pist, '', '', 'position:absolute;inset:0');
    yer.forEach((x, i) => nesne(dunya, '', x, 206, 92, 84, i % 2 ? A.kutu(RENK[i]) : kutuk()));
    nesne(dunya, '', bit + 60, 166, 100, 164, bayrak());
    const kod = nesne(pist, 'asansor', 250, 176, 150, 150, kukla('kodro')); let x = 0, zip = 0, i = 0, bitti = false;
    kb.dinle((ch) => { if (ch !== ' ') return false; if (!zip && !bitti) { zip = 1; cal('turn'); kb.sondur(); } return true; });
    c.kare((t, dt) => {
      if (bitti) return;
      const engel = yer[i], uzak = engel === undefined ? 1e9 : engel - (x + 250);
      const bekle = uzak < 118 && !zip;
      if (!bekle) x += dt * (zip ? 0.34 : 0.2);
      if (zip) { zip += dt; if (zip > 760) { zip = 0; if (uzak < -40) { i++; cal('collect'); } } }
      if (i < N && x + 250 > yer[i] + 60 && !zip) i++;
      if (bekle && !kod.dataset.b) { kod.dataset.b = 1; kb.yak(' '); } else if (!bekle) delete kod.dataset.b;
      const u = zip ? Math.sin((Math.PI * zip) / 760) : 0;
      kod.style.top = `${176 - u * 118}px`; kod.style.rotate = `${zip ? 0 : bekle ? 0 : Math.sin(t / 80) * 4}deg`;
      dunya.style.transform = `translateX(${-x}px)`; pist.style.setProperty('--kay', `${-x}px`);
      if (x + 250 > bit) { bitti = true; kod.innerHTML = kukla('kodro', 'celebrate'); kb.sondur(); c.bitir(); }
    });
  };
  const enter = (c) => {
    const kb = klavye(c), is = [null, null, 3, 5, 8].map((s, i) => ({ s, x: 300 + i * 170 }));
    is.forEach((q, i) => { q.el = nesne(c.alan, 'roketcik', q.x, 320, 96, 163, A.roket()); if (q.s) q.no = ekle(q.el, 'rno', String(q.s)); q.el.style.opacity = i ? 0.45 : 1; });
    const kod = nesne(c.alan, 'asansor', 1150, 330, 160, 160, kukla('orbi')); void kod;
    let i = 0, yazdi = false;
    const bak = () => { const q = is[i]; q.el.style.opacity = 1; q.el.classList.add('sirada'); if (q.s) { kb.hedef(String(q.s), 2500); c.soz(`Önce ${q.s}, sonra Enter!`); } else kb.hedef('Enter'); };
    bak();
    kb.dinle((ch) => {
      const q = is[i]; if (!q) return undefined;
      if (q.s && !yazdi) { if (ch !== String(q.s)) { cal('turn'); return false; } yazdi = true; q.no.classList.add('tamam'); cal('turn'); kb.yak('Enter'); return true; }
      if (ch !== 'Enter') return false;
      yazdi = false; q.el.classList.remove('sirada'); q.el.classList.add('uctu'); cal('collect'); kb.sondur(); i++;
      if (i < is.length) c.sonra(500, bak); else c.sonra(900, c.bitir);
      return true;
    });
  };
  const silgi = (c) => {
    const kb = klavye(c), is = [['kodro', 'xx'], ['orbi', 'zzz'], ['elma', 'kkk'], ['top', 'sssss']];
    const kap = ekle(c.alan, 'harfler', '', 'left:140px;top:262px'); nesne(c.alan, 'asansor', 160, 290, 150, 150, kukla('kodro'));
    let i = 0, s = '', kilit = false;
    const ciz = () => { const d = is[i][0].length; kap.innerHTML = s.split('').map((h, j) => `<span class="${j >= d ? 'fazla' : 'dolu'}">${h}</span>`).join('') + '<u></u>'; kap.classList.toggle('bitti', s === is[i][0]); };
    const kur = () => { s = is[i].join(''); kilit = false; ciz(); kb.hedef('Backspace', i ? 2500 : 0); };
    kur();
    kb.dinle((ch) => {
      if (kilit) return undefined;
      if (ch !== 'Backspace') return false;
      s = s.slice(0, -1); ciz(); cal('turn');
      if (s === is[i][0]) { kilit = true; kb.sondur(); cal('collect'); soyle(s); i++; c.sonra(1100, () => (i < is.length ? kur() : c.bitir())); }
      return true;
    });
  };

  // ---------- 4. Kelime yazma ----------
  // silgi: yanlış harf kırmızı yazılır, Sil tuşuyla düzeltilir. enter: sonda Enter.
  const kelime = (liste, { gecikme = 2500, silgi: sil = false, enter: son = false } = {}) => (c) => {
    const kb = klavye(c), sira = karis(liste), kap = ekle(c.alan, 'harfler', '', 'left:140px;top:326px');
    const res = ekle(c.alan, 'kresim', '', 'left:540px;top:126px;width:200px;height:186px');
    const sayac = ekle(c.alan, 'sayac', '', 'left:1120px;top:150px');
    let i = 0, n = 0, yanlis = '', kilit = false;
    const m = () => sira[i][0];
    const ciz = () => {
      kap.innerHTML = m().split('').map((h, j) => { const yz = j < n ? h : j === n && yanlis ? yanlis : h; return `<span class="${j < n ? 'dolu' : j === n ? (yanlis ? 'yanlis' : 'simdi') : ''}${h === ' ' ? ' ara' : ''}">${yz === ' ' ? '' : yz}</span>`; }).join('') + (son ? `<span class="enterli ${n === m().length ? 'simdi' : ''}">↵</span>` : '');
      kap.classList.toggle('uzun', m().length > 8);
    };
    const bekle = () => kb.hedef(yanlis ? 'Backspace' : n < m().length ? m()[n] : 'Enter', yanlis ? 600 : gecikme);
    const kur = () => { n = 0; yanlis = ''; kilit = false; res.innerHTML = sira[i][1]; res.classList.remove('sevin'); sayac.textContent = `${i + 1} / ${sira.length}`; kap.classList.remove('bitti'); ciz(); bekle(); soyle(m()); };
    const tamam = () => { kilit = true; kb.sondur(); kap.classList.add('bitti'); res.classList.add('sevin'); cal('collect'); soyle(m()); i++; c.sonra(1500, () => (i < sira.length ? kur() : c.bitir())); };
    kur();
    kb.dinle((ch) => {
      if (kilit) return undefined;
      if (yanlis) { if (ch !== 'Backspace') return false; yanlis = ''; ciz(); bekle(); cal('turn'); return true; }
      if (n === m().length) { if (ch !== 'Enter') return false; tamam(); return true; }
      if (ch !== m()[n]) { cal('turn'); if (sil && ch.length === 1 && ch !== ' ') { yanlis = ch; ciz(); bekle(); } else kb.yak(m()[n]); return false; }
      n++; ciz(); cal('turn');
      if (n === m().length && !son) tamam(); else bekle();
      return true;
    });
  };

  // ---------- 5. Harf Yağmuru ----------
  const yagmur = (harfler, adet, ayni, hiz) => (c) => {
    const kb = klavye(c), sayac = ekle(c.alan, 'sayac', '', 'left:1140px;top:150px'); let n = 0, son = '', d = [], bitti = false, torba = [];
    const yeni = (ilk) => {
      let x; do { x = 170 + Math.floor(Math.random() * 9) * 110; } while (d.some((q) => Math.abs(q.x - x) < 120));
      if (!torba.length) torba = karis(harfler);
      let ix = torba.findIndex((h) => h !== son && !d.some((q) => q.h === h)); if (ix < 0) { torba = karis(harfler); ix = torba.findIndex((h) => !d.some((q) => q.h === h)); }
      const h = torba.splice(ix, 1)[0]; son = h;
      d.push({ h, x, y: 130 - ilk * 120, el: nesne(c.alan, 'damla', x, 60, 96, 144, `${A.balon(RENK[Math.floor(Math.random() * 6)])}<b>${BUYUK(h)}</b>`) });
    };
    for (let i = 0; i < ayni; i++) yeni(i);
    const yaz2 = () => { sayac.textContent = `${n} / ${adet}`; }; yaz2();
    kb.dinle((ch) => {
      const q = d.filter((s) => s.h === ch && s.y > 90).sort((a, b) => b.y - a.y)[0];
      if (!q || bitti) { cal('turn'); return false; }
      d = d.filter((s) => s !== q); q.el.classList.add('pat'); c.sonra(300, () => q.el.remove()); cal('collect'); n++; yaz2();
      if (n >= adet) { bitti = true; kb.sondur(); c.sonra(300, c.bitir); } else if (d.length + n < adet) yeni(0);
      return true;
    });
    let en = null;
    c.kare((t, dt) => {
      if (bitti) return;
      d.forEach((q) => { q.y += hiz * dt; if (q.y > 372) { q.y = 110; } q.el.style.opacity = Math.max(0, Math.min(1, (q.y - 90) / 40, (372 - q.y) / 30)); koy(q.el, q.x + Math.sin(t / 700 + q.x) * 8, q.y); });
      const a = d.slice().sort((x, y) => y.y - x.y)[0]; // en alttaki yaklaşınca tuşu yanar
      const h = a && a.y > 250 ? a.h : null;
      if (h !== en) { en = h; if (h) kb.yak(h); else kb.sondur(); }
    });
  };

  // ---------- 6. KODRO Koşusu ----------
  const kosu = (metin, sure) => (c) => {
    const kb = klavye(c), s = typeof metin === 'function' ? metin() : metin, N = s.length, X0 = 150, X1 = 1090;
    const pist = ekle(c.alan, 'pist kosu', '', 'left:40px;top:134px;width:1200px;height:196px');
    nesne(pist, '', X1 + 66, 88, 92, 150, bayrak());
    const orb = nesne(pist, 'asansor', X0, 52, 96, 96, kukla('orbi')), kod = nesne(pist, 'asansor', X0, 138, 108, 108, kukla('kodro'));
    const ser = ekle(c.alan, 'serit', '', 'left:140px;top:340px'); let n = 0, g = 0, o = 0, bas = false, vur = 0, bitti = false;
    const ciz = () => { ser.innerHTML = s.split('').slice(n, n + 9).map((h, j) => `<span class="${j ? '' : 'simdi'}">${h === ' ' ? '␣' : BUYUK(h)}</span>`).join(''); if (n < N) kb.hedef(s[n], 3000); };
    ciz();
    kb.dinle((ch) => {
      if (bitti) return undefined;
      if (ch !== s[n]) { cal('turn'); kb.yak(s[n]); return false; }
      bas = true; n++; vur = 220; cal(n % 5 ? 'turn' : 'collect'); ciz();
      if (n >= N) { bitti = true; kb.sondur(); c.sonra(350, () => { kod.innerHTML = kukla('kodro', 'celebrate'); c.bitir(); }); }
      return true;
    });
    c.kare((t, dt) => {
      g += (n / N - g) * 0.14; vur = Math.max(0, vur - dt);
      if (bas && !bitti) o = Math.min(0.94, o + dt / (sure * 1000)); // ORBİ bayraktan önce durup bekler
      koy(kod, X0 + (X1 - X0) * g, 138 - (vur ? Math.sin((vur / 220) * Math.PI) * 14 : 0)); koy(orb, X0 + (X1 - X0) * o, 52 + Math.sin(t / 200) * 4);
    });
  };

  // ---------- 7. Hız Testi ----------
  const hiz = (no, sure, uret) => (c) => {
    const kb = klavye(c), rek = (veri.rekor = veri.rekor || {});
    const gok = ekle(c.alan, 'gokyuzu', '<em></em>', 'left:60px;top:134px;width:300px;height:282px');
    nesne(gok, '', 226, 52, 84, 84, A.ay()); const rk = nesne(gok, '', 110, 240, 62, 105, A.roket());
    const cub = ekle(c.alan, 'sure', '<i></i>', 'left:400px;top:150px'), ic = cub.firstChild;
    const ser = ekle(c.alan, 'serit buyuk', '', 'left:400px;top:214px;width:780px');
    const yz = ekle(c.alan, 'hizyazi', '', 'left:400px;top:350px;width:780px');
    let s = uret(), n = 0, bas = 0, bitti = false;
    const rekor = () => (rek[no] ? `Rekorun: ${rek[no]}` : '');
    const ciz = () => { while (s.length < n + 12) s += (s.includes(' ') ? ' ' : '') + uret(); ser.innerHTML = s.split('').slice(n, n + 7).map((h, j) => `<span class="${j ? '' : 'simdi'}">${h === ' ' ? '␣' : BUYUK(h)}</span>`).join(''); yz.innerHTML = `<b>${n}</b> tuş <small>${rekor()}</small>`; kb.hedef(s[n], 2500); };
    ciz();
    kb.dinle((ch) => {
      if (bitti) return undefined;
      if (ch !== s[n]) { cal('turn'); kb.yak(s[n]); return false; }
      if (!bas) bas = performance.now();
      n++; cal(n % 10 ? 'turn' : 'collect'); ciz(); return true;
    });
    let g = 0;
    c.kare(() => {
      g += (Math.min(1, n / (sure * 0.9)) - g) * 0.1; rk.style.top = `${226 - g * 160}px`;
      if (!bas || bitti) return;
      const k = Math.max(0, 1 - (performance.now() - bas) / (sure * 1000)); ic.style.width = `${k * 100}%`;
      if (k > 0) return;
      bitti = true; kb.sondur(); const yeni = n > (rek[no] || 0); if (yeni) { rek[no] = n; yaz(); }
      ser.innerHTML = ''; ser.classList.add('sonuc'); ser.innerHTML = `<b>${n} tuş!</b><em>${yeni ? 'Yeni rekor!' : `Rekorun: ${rek[no]}`}</em>`; yz.innerHTML = '';
      cal('collect'); c.sonra(1800, c.bitir);
    });
  };

  // ---------- 8. Klavye Partisi ----------
  let ac = null;
  const nota = (i) => {
    if (veri.sessiz) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime, m = [0, 2, 4, 7, 9][i % 5] + 12 * Math.floor(i / 5);
      o.type = 'triangle'; o.frequency.value = 262 * 2 ** (m / 12); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.62);
    } catch (e) { /* ses yoksa sessiz oynar */ }
  };
  const adYaz = (c) => {
    const kb = klavye(c); nesne(c.alan, 'asansor', 330, 296, 210, 210, kukla('kodro', 'happy'));
    const t = ekle(c.alan, 'pankart', '', 'left:470px;top:170px'); let s = '', bitti = false;
    const bas = (m) => m.split(' ').map((k) => BUYUK(k.slice(0, 1)) + k.slice(1)).join(' ');
    const ciz = () => { t.innerHTML = `${bas(s)}<u></u>`; t.style.fontSize = `${s.length > 9 ? 58 : 84}px`; if (s.trim().length > 1) kb.hedef('Enter', 3500); else kb.sondur(); };
    ciz();
    kb.dinle((ch) => {
      if (bitti) return undefined;
      if (ch === 'Enter') { if (s.trim().length < 2) return false; bitti = true; veri.ad = bas(s.trim()); yaz(); t.textContent = veri.ad; t.classList.add('sevin'); soyle(`Merhaba ${veri.ad}!`); cal('collect'); c.sonra(1600, c.bitir); return true; }
      if (ch === 'Backspace') s = s.slice(0, -1); else if (s.length < 16 && !/\d/.test(ch) && !(ch === ' ' && (!s || s.endsWith(' ')))) s += ch; else return false;
      ciz(); cal('turn'); return true;
    });
  };
  const piyano = (c) => {
    const kb = klavye(c), N = 30, cub = ekle(c.alan, 'sure yesil', '<i style="width:0"></i>', 'left:400px;top:140px;width:480px'); let n = 0;
    nesne(c.alan, 'asansor dans', 170, 300, 150, 150, kukla('kodro', 'celebrate')); nesne(c.alan, 'asansor dans', 1110, 290, 140, 140, kukla('orbi', 'celebrate'));
    const sekil = [() => A.yildiz(), () => top(RENK[n % 6]), () => svg(100, 100, `<path d="M50 88C4 58 10 16 34 16 46 16 50 28 50 28S54 16 66 16C90 16 96 58 50 88Z" fill="${RENK[n % 6]}" ${cz}/>`), () => A.balon(RENK[n % 6])];
    kb.dinle((ch) => {
      const p = kb.merkez(ch) || { x: 640, y: 430 }; nota(Math.round(Math.max(0, p.x - 220) / 56)); n++;
      const s = nesne(c.alan, '', p.x, p.y, 84, 84, (ch.length > 1 ? '' : /[a-zçğıöşü]/.test(ch) && n % 3 === 0 ? `<b class="ucan" style="color:${RENK[n % 6]}">${BUYUK(ch)}</b>` : sekil[n % 4]()) || sekil[0]());
      s.animate([{ transform: 'translate(-50%,-50%) scale(.3)' }, { transform: `translate(-50%,${-190 - (n % 3) * 50}px) scale(1.25) rotate(${(n % 5 - 2) * 14}deg)`, opacity: 1, offset: 0.7 }, { transform: `translate(-50%,${-250 - (n % 3) * 50}px) scale(1.5)`, opacity: 0 }], { duration: 1300, easing: 'ease-out' }).onfinish = () => s.remove();
      cub.firstChild.style.width = `${Math.min(100, (n / N) * 100)}%`;
      if (n === N) c.sonra(700, c.bitir);
      return undefined;
    });
  };
  const sihir = (c) => {
    const kb = klavye(c), yer = { kodro: () => nesne(c.alan, 'asansor gelen', 200, 270, 190, 190, kukla('kodro', 'celebrate')), orbi: () => nesne(c.alan, 'asansor gelen', 1080, 260, 180, 180, kukla('orbi', 'celebrate')), balon: () => [330, 420, 860, 950].forEach((x, i) => nesne(c.alan, 'gelen', x, 220 + (i % 2) * 40, 84, 126, A.balon(RENK[i]))), pasta: () => nesne(c.alan, 'gelen', 640, 214, 170, 170, svg(170, 170, `<path d="M20 80H150V152Q85 170 20 152Z" fill="#ffd9e4" ${cz}/><path d="M20 80Q20 62 85 62T150 80Q146 104 130 92 118 112 102 94 86 114 70 94 54 112 42 92 26 104 20 80Z" fill="#f04d3e" ${cz}/><path d="M52 62V30M85 60V24M118 62V30" stroke="#35a8e8" stroke-width="9" stroke-linecap="round"/><path d="M52 22q-8-8 0-16 8 8 0 16M85 16q-8-8 0-16 8 8 0 16M118 22q-8-8 0-16 8 8 0 16" fill="#ffc83d" ${cz}/>`)) };
    const sira = ['kodro', 'orbi', 'balon', 'pasta'], kap = ekle(c.alan, 'harfler', '', 'left:140px;top:334px'); let i = 0, n = 0, kilit = false;
    const ciz = () => { const m = sira[i]; kap.innerHTML = m.split('').map((h, j) => `<span class="${j < n ? 'dolu' : j === n ? 'simdi' : ''}">${h}</span>`).join('') + `<span class="enterli ${n === m.length ? 'simdi' : ''}">↵</span>`; kb.hedef(n < m.length ? m[n] : 'Enter', 3500); };
    ciz();
    kb.dinle((ch) => {
      if (kilit) return undefined; const m = sira[i];
      if (ch !== (n < m.length ? m[n] : 'Enter')) { cal('turn'); kb.yak(n < m.length ? m[n] : 'Enter'); return false; }
      if (n < m.length) { n++; cal('turn'); ciz(); return true; }
      kilit = true; kb.sondur(); cal('collect'); A.konfeti(30); yer[m](); i++; n = 0;
      c.sonra(900, () => { kilit = false; if (i < sira.length) ciz(); else { kap.remove(); kilit = true; c.sonra(500, c.bitir); } });
      return true;
    });
  };

  const ilk = 'anetil'.split(''), hepsi = 'abcçdefgğhıijklmnoöprsştuüvyz'.split('');
  const rasgele = (h, n) => () => { let s = ''; while (s.length < n) { const x = h[Math.floor(Math.random() * h.length)]; if (x !== s.slice(-1)) s += x; } return s; };
  const KEL = ['anne', 'okul', 'elma', 'top', 'kedi', 'kitap', 'kalem', 'süt', 'bal', 'oyun', 'ev', 'arı'];
  const kelimeler = (n) => () => karis(KEL).slice(0, n).join(' ');

  // ---------- "Nasıl yapılır" sahneleri (fare.js anlatK() oynatır; kap 760×256) ----------
  const harfKutu = (k, m, ust = 150) => { const d = ekle(k, 'harfler', m.split('').map((h) => `<span>${h === ' ' ? '' : h}</span>`).join(''), `left:0;top:${ust}px;width:744px`); return (n) => [...d.children].forEach((q, j) => { q.className = j < n ? 'dolu' : j === n ? 'simdi' : ''; }); };
  const seritKutu = (k, m) => { const d = ekle(k, 'serit', '', 'left:60px;top:172px;width:624px;justify-content:center'); let son = -1; return (n) => { if (n === son) return; son = n; d.innerHTML = m.split('').slice(n).map((h, j) => `<span class="${j ? '' : 'simdi'}">${BUYUK(h)}</span>`).join(''); }; };
  const anlatim = {
    'k-harf': { soz: 'Harfe bak. Aynı harfi klavyede bul ve bas!', tus: [[0.5, 'a']], sahne(k) { nesne(k, '', 570, 150, 190, 146, A.sepet('#ff8a3d')).style.zIndex = 4; const c = nesne(k, 'canavar', 220, 132, 200, 200, `${canavar('#a06be8')}<b>A</b><i>a</i>`); return (t, i) => { koy(c, i < 0 ? 220 : 570, i < 0 ? 132 : 110); c.style.scale = i < 0 ? 1 : 0.5; }; } },
    'k-sayi': { soz: 'Say bakalım: bir, iki, üç. Üç tuşuna bas!', tus: [[0.62, '3']], sahne(k) { const s = [130, 250, 370].map((x) => nesne(k, '', x, 126, 108, 108, resim('kristal'))), c = ekle(k, 'cevap', '?', 'left:540px;top:54px'); return (t, i) => { s.forEach((q, j) => { q.style.scale = t > 0.1 + j * 0.13 && t < 0.2 + j * 0.13 ? 1.3 : 1; }); c.textContent = i < 0 ? '?' : '3'; c.classList.toggle('tamam', i >= 0); }; } },
    'k-ozel': { soz: 'En uzun tuş Boşluk. Engel gelince bas, KODRO zıplasın!', tus: [[0.46, ' ']], sahne(k) { k.style.background = 'linear-gradient(#bfe8ff 80%,#7cd062 80%)'; const o = nesne(k, '', 600, 178, 84, 76, kutuk()), d = nesne(k, 'asansor', 210, 150, 130, 130, kukla('kodro')); return (t) => { o.style.left = `${330 + Math.max(0, 0.44 - t) * 700 - Math.max(0, t - 0.46) * 640}px`; const u = Math.max(0, Math.min(1, (t - 0.46) / 0.26)); d.style.top = `${150 - Math.sin(u * Math.PI) * 96}px`; }; } },
    'k-kelime': { soz: 'Resme bak. Adını harf harf yaz!', tus: [[0.32, 'e'], [0.64, 'v']], sahne(k) { const r = nesne(k, '', 372, 74, 124, 124, ev()), h = harfKutu(k, 'ev'); return (t, i) => { h(i + 1); r.style.scale = i > 0 ? 1.12 : 1; }; } },
    'k-yagmur': { soz: 'Balondaki harfe bas. Balon patlasın!', tus: [[0.36, 'n'], [0.74, 't']], sahne(k) { const b = [['n', 240, '#f04d3e'], ['t', 500, '#35a8e8']].map(([h, x, r]) => nesne(k, 'damla', x, 60, 96, 144, `${A.balon(r)}<b>${BUYUK(h)}</b>`)); return (t, i) => b.forEach((q, j) => { q.style.top = `${60 + Math.min(t, j ? 0.74 : 0.36) * 120}px`; q.style.opacity = i >= j ? 0 : 1; q.style.scale = i >= j ? 1.6 : 1; q.style.transition = 'opacity .2s, scale .2s'; }); } },
    'k-kosu': { soz: 'Sarı harfe bas. Her doğru harfte KODRO koşar!', tus: [[0.24, 'a'], [0.46, 't'], [0.68, 'e']], sahne(k) { k.style.background = 'linear-gradient(#f3a06b 62%,#fff 62%)'; nesne(k, '', 690, 78, 76, 124, bayrak()); const d = nesne(k, 'asansor', 80, 86, 120, 120, kukla('kodro')), s = seritKutu(k, 'ate'); d.style.transition = 'left .4s'; return (t, i) => { d.style.left = `${80 + (i + 1) * 180}px`; s(Math.min(3, i + 1)); }; } },
    'k-hiz': { soz: 'Süre ilk tuşla başlar. Ne kadar yazarsan roket o kadar yükselir!', tus: [[0.2, 'o'], [0.4, 'k'], [0.58, 'u'], [0.76, 'l']], sahne(k) { k.style.background = '#26357f'; const c = ekle(k, 'sure', '<i></i>', 'left:60px;top:28px;width:500px'), r = nesne(k, '', 670, 180, 62, 105, A.roket()), s = seritKutu(k, 'okul'); r.style.transition = 'top .3s'; ekle(k, '', '', ''); return (t, i) => { c.firstChild.style.width = `${t < 0.2 ? 100 : 100 - (t - 0.2) * 90}%`; r.style.top = `${190 - (i + 1) * 30}px`; s(Math.min(4, i + 1)); }; } },
    'k-parti': { soz: 'Önce adını yaz, bitince Enter’a bas!', tus: [[0.2, 'a'], [0.38, 'l'], [0.56, 'i'], [0.8, 'Enter']], sahne(k) { nesne(k, 'asansor', 110, 126, 180, 180, kukla('kodro', 'happy')); const p = ekle(k, 'pankart', '', 'left:220px;top:40px;width:480px;height:160px;font-size:84px'); let s = -2; return (t, i) => { if (i === s) return; s = i; p.innerHTML = `${'Ali'.slice(0, i + 1)}${i < 3 ? '<u></u>' : ''}`; p.classList.toggle('sevin', i === 3); }; } },
  };

  const liste = [
    { id: 'k-harf', ad: 'Harf Avı', renk: '#d8f5cf', ikon: () => canavar('#a06be8').replace('</svg>', `<text x="100" y="156" text-anchor="middle" font-family="Baloo 2, Segoe UI, sans-serif" font-weight="800" font-size="72" fill="${O}">A</text></svg>`), asamalar: [
      { soz: 'Yanan tuşa bas, harfi yakala!', kur: av(ilk, 0) },
      { soz: 'Harfi klavyede sen bul!', kur: av('okurımsdyb'.split(''), 4000, 8) },
      { soz: 'Usta avcı! Bütün harflerden yakala!', kur: av(hepsi, 7000, 10) }] },
    { id: 'k-sayi', ad: 'Sayı Avı', renk: '#ffe2a6', ikon: () => tusIkon('7', '#ffc83d'), asamalar: [
      { soz: 'Sayılar en üst sırada. Yakala!', kur: av('12345'.split(''), 0) },
      { soz: 'Say bakalım, kaç tane? Sayısına bas!', kur: say(1, 5, 6) },
      { soz: 'Daha çok var! Dikkatle say!', kur: say(4, 9, 6) }] },
    { id: 'k-ozel', ad: 'Özel Tuşlar', renk: '#d9ecff', ikon: ucTus, asamalar: [
      { soz: 'Boşluk tuşuna bas, KODRO zıplasın!', kur: bosluk },
      { soz: 'Enter’a bas, roketi uçur!', arka: 'gece', kur: enter },
      { soz: 'Fazla harfleri Sil tuşuyla sil!', kur: silgi }] },
    { id: 'k-kelime', ad: 'Kelime Yaz', renk: '#ffd9d4', ikon: () => tusIkon('abc', '#fff', 130), asamalar: [
      { soz: 'Resmin adını harf harf yaz!', kur: kelime([['ev', ev()], ['ay', A.ay()], ['top', top()], ['muz', muz()]]) },
      { soz: 'Yanlış yazarsan Sil ile düzelt!', kur: kelime([['elma', elma()], ['kutu', A.kutu('#35a8e8')], ['balon', A.balon('#f04d3e')], ['güneş', gunes()]], { silgi: true, gecikme: 3500 }) },
      { soz: 'İki kelime! Araya Boşluk, sona Enter!', kur: kelime([['sarı top', top('#ffc83d')], ['mavi balon', A.balon('#35a8e8')], ['yeşil kutu', A.kutu('#38c463')]], { silgi: true, enter: true, gecikme: 3500 }) }] },
    { id: 'k-yagmur', ad: 'Harf Yağmuru', renk: '#bfe8ff', ikon: () => A.balon('#35a8e8').replace('</svg>', `<text x="50" y="76" text-anchor="middle" font-family="Baloo 2, Segoe UI, sans-serif" font-weight="800" font-size="54" fill="#fff">E</text></svg>`), arka: 'gun', asamalar: [
      { soz: 'Balondaki harfe bas, balonu patlat!', kur: yagmur([...ilk, 'o', 'k', 'm', 's'], 10, 2, 0.026) },
      { soz: 'Şimdi bütün harfler yağıyor!', kur: yagmur(hepsi, 14, 3, 0.03) },
      { soz: 'Sağanak! Hepsini patlat!', kur: yagmur(hepsi, 18, 4, 0.038) }] },
    { id: 'k-kosu', ad: 'KODRO Koşusu', renk: '#c9eeb9', ikon: yarisIkon, asamalar: [
      { soz: 'Her doğru harf KODRO’yu koşturur!', kur: kosu(rasgele([...ilk, 'o', 'k', 'u', 'r'], 18), 70) },
      { soz: 'Kelimeleri yaz, ORBİ ile yarış!', kur: kosu('kodro elma okul kedi', 75) },
      { soz: 'Büyük yarış! Bayrağa kadar yaz!', kur: kosu('ali topu at ayşe topu tut', 80) }] },
    { id: 'k-hiz', ad: 'Hız Testi', renk: '#26357f', arka: 'gece', ikon: saat, asamalar: [
      { soz: '30 saniyede kaç harf bulursun?', kur: hiz('a', 30, rasgele([...ilk, 'o', 'k', 'm', 's', 'r', 'u'], 14)) },
      { soz: '45 saniye: kelimeleri yaz!', kur: hiz('b', 45, kelimeler(4)) },
      { soz: '60 saniye: kendi rekorunu kır!', kur: hiz('c', 60, kelimeler(5)) }] },
    { id: 'k-parti', ad: 'Klavye Partisi', renk: '#e6dcff', ikon: notaIkon, asamalar: [
      { soz: 'Adını yaz, Enter’a bas!', kur: adYaz },
      { soz: 'Tuşlara bas, müzik yap!', arka: 'gece', kur: piyano },
      { soz: 'Sihirli kelimeleri yaz, parti başlasın!', kur: sihir }] },
  ];
  return Object.assign(liste, { anlatim, klavye });
};
// Sertifikadaki ve haritadaki klavye çizimi
Kodro.klavyeSVG = function () {
  const O = '#16223f', R = ['#ffc83d', '#fff', '#7fd3ff', '#fff', '#fff', '#f79a90', '#fff', '#9fe0b2'];
  let s = '';
  for (let y = 0; y < 3; y++) for (let x = 0; x < 9 - (y === 2 ? 1 : 0); x++) s += `<rect x="${20 + x * 29 + y * 6}" y="${22 + y * 27}" width="24" height="22" rx="6" fill="${R[(x * 3 + y * 5) % 8]}" stroke="${O}" stroke-width="3"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 150"><rect x="5" y="14" width="290" height="132" rx="22" fill="#a9bcdd" stroke="${O}" stroke-width="5"/><rect x="5" y="5" width="290" height="132" rx="22" fill="#dfe8f8" stroke="${O}" stroke-width="5"/>${s}<rect x="78" y="104" width="140" height="22" rx="7" fill="#ffc83d" stroke="${O}" stroke-width="3"/><rect x="226" y="104" width="50" height="22" rx="7" fill="#38c463" stroke="${O}" stroke-width="3"/><rect x="22" y="104" width="48" height="22" rx="7" fill="#fff" stroke="${O}" stroke-width="3"/></svg>`;
};
