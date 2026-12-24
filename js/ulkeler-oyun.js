// ulkeler-oyun.js — Ülkeler etkinliği: bayrağı tanı, uçakla git, ülkeyi öğren.
// İki oyun biçimi: "sirayla" (düz) ve "cark". Süre yalnız soru ekrandayken işler.
(function () {
  const Ses = Kodro.EtkinlikSes, U = Kodro.ulkeler, BY = Object.fromEntries(U.map((u) => [u.kod, u])), $ = (id) => document.getElementById(id);
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sahne = $('sahne'), harita = Kodro.DunyaHarita($('harita'), $('katman'));
  const karistir = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const bekle = (ms) => new Promise((ok) => setTimeout(ok, sakin ? Math.min(ms, 60) : ms));
  const onbellek = {}, bayrak = (k) => onbellek[k] || (onbellek[k] = `data:image/svg+xml,${encodeURIComponent(Kodro.bayraklar[k].replace(/^<svg([^>]*)>/, (_, o) => `<svg${o.replace(/ (width|height)="[^"]*"/g, '')} width="${k === 'ch' || k === 'va' ? 960 : 1280}" height="960">`)).replace(/[()']/g, escape)}`);
  const oran = (k) => (k === 'ch' || k === 'va' ? 1 : 4 / 3); // kare bayraklar
  const oku = (m, sira) => !Ses.kapali && Kodro.sesliOku(m, sira);
  const havuzu = (s) => U.filter((u) => u.seviye <= s);
  const SEVIYE = { 1: ['Kolay', 'Çok bilinen ülkeler'], 2: ['Orta', 'Bilinen ülkeler'], 3: ['Zor', 'Dünyanın bütün ülkeleri'] };
  const AYAR = 'kodro_ulkeler_ayar', REKOR = 'kodro_ulkeler_rekor';
  const al = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) || v; } catch (_) { return v; } };
  const koy = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* gizli pencere */ } };
  const sureYaz = (ms, ince) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}${ince ? `,${Math.floor(ms % 1000 / 100)}` : ''}`; };
  const sureOku = (ms) => { const s = Math.round(ms / 1000), d = Math.floor(s / 60); return `${d ? `${d} dakika ` : ''}${s % 60} saniye`; };
  function nufusYaz(m) {
    const n = Number(m.replace('.', '').replace(',', '.'));
    if (n < .002) return '1.000 kişiden az';
    if (n < 1) return `Yaklaşık ${Math.round(n * 1000)} bin`;
    if (n >= 1000) return `Yaklaşık ${Math.floor(n / 1000)} milyar ${n % 1000} milyon`;
    return `Yaklaşık ${m} milyon`;
  }
  // Dalgalanan bayrak: resim ekran çözünürlüğünde hazırlanır, sonra piksel piksel
  // sütunlar hâlinde yumuşak bir dalga boyunca kaydırılır; ışık da dalgayı izler.
  const dalgali = (k, sinif = '') => `<div class="bayrak ${sinif}" style="--oran:${oran(k)}" data-b="${k}"><canvas></canvas></div>`;
  const kumas = new Map(); // canvas → { resim, en, boy }
  function kumasHazirla(cv) {
    const kutu = cv.parentNode, dpr = Math.min(2, devicePixelRatio || 1), en = Math.round(kutu.clientWidth * dpr), boy = Math.round(kutu.clientHeight * dpr);
    if (!en || !boy) return null;
    let h = kumas.get(cv);
    if (h && h.en === en) return h.hazir ? h : null;
    h = { en, boy, pay: Math.ceil(en * .05), hazir: false }; kumas.set(cv, h);
    const im = new Image(); im.onload = () => {
      const t = document.createElement('canvas'); t.width = en; t.height = boy + 4; // üst ve altta saydam pay: kenarlar yumuşak kalsın
      const x = t.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 2, en, boy); h.resim = t; h.hazir = true; cv.width = en; cv.height = boy + 2 * h.pay; ciz(cv, h, 0);
    }; im.src = bayrak(kutu.dataset.b);
    return null;
  }
  function ciz(cv, h, t) {
    const x = cv.getContext('2d'), { en, boy, pay } = h, dalga = (u) => Math.sin(u * 7.2 - t * 2.6) * .72 + Math.sin(u * 12.5 - t * 3.7) * .28;
    x.clearRect(0, 0, cv.width, cv.height); x.globalCompositeOperation = 'source-over';
    const adim = 2;
    for (let i = 0; i < en; i += adim) { const u = i / en, g = Math.min(1, u * 2.2); x.drawImage(h.resim, i, 0, adim, boy + 4, i, pay - 2 + dalga(u) * g * en * .021, adim, boy + 4); }
    // Işık ve gölge: dalganın eğimi
    const gr = x.createLinearGradient(0, 0, en, 0);
    for (let i = 0; i <= 24; i++) { const u = i / 24, e = (dalga(u + .02) - dalga(u - .02)) * 3.2 * Math.min(1, u * 2.2); gr.addColorStop(u, e > 0 ? `rgba(255,255,255,${Math.min(.2, e * .16)})` : `rgba(8,25,45,${Math.min(.26, -e * .2)})`); }
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = gr; x.fillRect(0, 0, cv.width, cv.height);
  }
  (function dalgalandir(t) {
    const l = document.querySelectorAll('.bayrak canvas');
    l.forEach((cv) => { const h = kumasHazirla(cv); if (h && !sakin) ciz(cv, h, t / 1000); });
    if (kumas.size > l.length + 8) kumas.forEach((_, cv) => { if (!cv.isConnected) kumas.delete(cv); });
    requestAnimationFrame(dalgalandir);
  })(0);
  // Ülke her gelişinde sıradaki bilgiyi verir (önce ünlü bilgisi, sonra komşular, büyüklük, internet)
  const BILGI = 'kodro_ulkeler_bilgi';
  function siradakiBilgi(u) {
    const l = [u.bilgi, ...(Kodro.ulkeEkBilgi[u.kod] || [])], s = al(BILGI, {}), i = (s[u.kod] || 0) % l.length;
    s[u.kod] = i + 1; koy(BILGI, s); return l[i];
  }

  // ---------------------------------------------------------------- süre
  const Sure = {
    toplam: 0, t0: null, id: 0,
    sifirla() { this.toplam = 0; this.t0 = null; this.yaz(); },
    basla() { if (this.t0 === null) { this.t0 = performance.now(); $('u-sure').classList.add('isliyor'); this.id = setInterval(() => this.yaz(), 100); } },
    dur() { if (this.t0 !== null) { this.toplam += performance.now() - this.t0; this.t0 = null; clearInterval(this.id); $('u-sure').classList.remove('isliyor'); this.yaz(); } return this.toplam; },
    simdi() { return this.toplam + (this.t0 === null ? 0 : performance.now() - this.t0); },
    yaz() { $('u-sure').lastElementChild.textContent = sureYaz(this.simdi()); },
  };

  let O = null; // süren oyun

  // ---------------------------------------------------------------- giriş
  function giris() {
    O = null; Sure.dur(); $('u-sure').hidden = $('u-yol').hidden = true; document.body.dataset.ekran = 'giris';
    harita.bosluk([0, 0, 0, 0]); harita.temizRota(); harita.dunya(900);
    const a = { seviye: 1, adet: 5, bicim: 'sirayla', ...al(AYAR, {}) };
    const secenek = (ad, deger, ic) => `<label><input type="radio" name="${ad}" value="${deger}" ${String(a[ad]) === String(deger) ? 'checked' : ''}><span>${ic}</span></label>`;
    const CARK = `<svg viewBox="-50 -50 100 100" aria-hidden="true">${['#ff5a3c', '#ffd23f', '#2fa36b', '#2189c4', '#8f6fd8', '#f49ac1'].map((r, i) => `<path transform="rotate(${i * 60})" d="M0 0L-23 -39.800A46 46 0 0 1 23 -39.800Z" fill="${r}" stroke="#fff" stroke-width="2.500"/>`).join('')}<circle r="11" fill="#fff" stroke="#0d2b45" stroke-width="4"/></svg>`;
    const DUZ = '<svg viewBox="-50 -50 100 100" aria-hidden="true"><path d="M-40 26Q-16 -30 4 4T40 -24" fill="none" stroke="#0d2b45" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 11"/><circle cx="-40" cy="26" r="9" fill="#ffd23f" stroke="#0d2b45" stroke-width="4"/><circle cx="4" cy="4" r="9" fill="#2fa36b" stroke="#0d2b45" stroke-width="4"/><circle cx="40" cy="-24" r="9" fill="#ff5a3c" stroke="#0d2b45" stroke-width="4"/></svg>';
    sahne.innerHTML = `<form class="giris">
      <div class="giris-ad"><div class="giris-bayraklar" aria-hidden="true">${karistir(havuzu(1)).slice(0, 3).map((u) => dalgali(u.kod)).join('')}</div>
        <h1>Ülkeler</h1><p>Bayrağı tanı, uçakla oraya git, ülkeyi öğren.</p></div>
      <fieldset class="s-seviye"><legend>Seviye</legend>${[1, 2, 3].map((s) => secenek('seviye', s, `<b>${SEVIYE[s][0]}</b><small>${SEVIYE[s][1]}</small><em>${havuzu(s).length} ülke</em>`)).join('')}</fieldset>
      <fieldset class="s-adet"><legend>Kaç soru?</legend>${[5, 10, 20].map((n) => secenek('adet', n, `<b>${n}</b>`)).join('')}</fieldset>
      <fieldset class="s-bicim"><legend>Bayrak nasıl gelsin?</legend>${secenek('bicim', 'sirayla', `${DUZ}<b>Sırayla</b>`)}${secenek('bicim', 'cark', `${CARK}<b>Çarkla</b>`)}</fieldset>
      <div class="giris-alt"><p class="rekor"></p><button type="submit" class="buyuk">Yola çık</button></div>
    </form>`;
    const f = sahne.firstElementChild, oku2 = () => { const d = new FormData(f); return { seviye: +d.get('seviye'), adet: +d.get('adet'), bicim: d.get('bicim') }; };
    const rekor = () => { const v = oku2(), r = al(REKOR, {})[`${v.seviye}-${v.adet}`]; f.querySelector('.rekor').innerHTML = r ? `Bu ayarda en iyi süren <b>${sureYaz(r)}</b>` : ''; };
    f.onchange = () => { Ses.baslat(); Ses.kart(1); rekor(); }; rekor();
    f.onsubmit = (e) => { e.preventDefault(); const v = oku2(); koy(AYAR, v); Ses.baslat(); Ses.muzikAc('dunya'); basla(v); };
  }

  function basla(v) {
    const h = karistir(havuzu(v.seviye));
    O = { ...v, sira: h, no: 0, simdiki: 'tr', ilkte: 0, sonuc: [], cark: v.bicim === 'cark' ? h.splice(0, 10) : null, aci: 0 };
    harita.temizRota(); harita.basla('tr'); Sure.sifirla();
    $('u-sure').hidden = $('u-yol').hidden = false; yolCiz(); siradaki();
  }
  function yolCiz() {
    $('u-yol').innerHTML = Array.from({ length: O.adet }, (_, i) => { const s = O.sonuc[i]; return `<i class="${s ? (s.ilk ? 'dolu' : 'dolu gec') : i === O.no ? 'sira' : ''}">${s ? `<img src="${bayrak(s.kod)}" alt="">` : ''}</i>`; }).join('');
    $('u-yol').setAttribute('aria-label', `${O.adet} sorudan ${O.sonuc.length} tamam`);
  }
  async function siradaki() {
    const o = O; document.body.dataset.ekran = 'soru'; harita.bosluk([0, 0, 0, 0]); sahne.innerHTML = '';
    harita.dunya(o.no ? 1000 : 700); yolCiz();
    if (o.cark) { await bekle(350); if (O === o) carkAc(); } else { const u = o.sira.shift(); await bekle(450); if (O === o) soru(u); }
  }

  // ---------------------------------------------------------------- çark
  function carkAc() {
    const o = O, n = o.cark.length, a = 360 / n, r = 100, P = (q, d) => `${(Math.sin(d * Math.PI / 180) * q).toFixed(2)} ${(-Math.cos(d * Math.PI / 180) * q).toFixed(2)}`;
    const RENK = ['#ffd23f', '#5bb8e6', '#ff8a66', '#7ccf9a', '#b9a0ea'];
    sahne.innerHTML = `<div class="cark-alan"><div class="cark" role="button" tabindex="0" aria-label="Çarkı döndür">
      <div class="cark-don"><svg viewBox="-112 -112 224 224"><circle r="110" fill="#0d2b45"/><circle r="105" fill="#ff5a3c"/>${o.cark.map((u, i) => {
        const y = 15.5; // yuvarlak bayrak: dilimin rengi ve çark görünür kalsın
        return `<g class="dilim" data-i="${i}"><path d="M0 0L${P(r, (i - .5) * a)}A${r} ${r} 0 0 1 ${P(r, (i + .5) * a)}Z" fill="${RENK[i % 5]}" stroke="#0d2b45" stroke-width="1.600"/><g transform="rotate(${i * a}) translate(0 -76)"><clipPath id="yb${i}"><circle r="${y}"/></clipPath><circle r="${y + 2.6}" fill="#0d2b45"/><circle r="${y + 1.5}" fill="#fff"/><image href="${bayrak(u.kod)}" x="${-y}" y="${-y}" width="${2 * y}" height="${2 * y}" preserveAspectRatio="${u.kod === 'np' ? 'xMin' : 'xMid'}YMid slice" clip-path="url(#yb${i})"/></g></g>`;
      }).join('')}${o.cark.map((_, i) => { const [x, y] = P(105, (i + .5) * a).split(' '); return `<circle cx="${x}" cy="${y}" r="2.600" fill="#ffd23f" stroke="#0d2b45" stroke-width=".9"/>`; }).join('')}</svg></div>
      <div class="cark-orta">${Kodro.puppetSVG('kodro', 'front', 'happy')}</div>
      <svg class="cark-ok" viewBox="0 0 48 62"><path d="M24 60C13 44 4 35 4 22a20 20 0 0 1 40 0C44 35 35 44 24 60Z" fill="#ffd23f" stroke="#0d2b45" stroke-width="3.500" stroke-linejoin="round"/><circle cx="24" cy="22" r="8.500" fill="#fff" stroke="#0d2b45" stroke-width="3"/></svg>
    </div><button type="button" class="buyuk" id="dondur">Döndür</button></div>`;
    const don = sahne.querySelector('.cark-don'), ok = sahne.querySelector('.cark-ok'), kutu = sahne.querySelector('.cark'), dugme = $('dondur');
    const cevir = () => { don.style.transform = `rotate(${o.aci}deg)`; }; cevir();
    let donuyor = false;
    const dondur = () => {
      if (donuyor || O !== o) return;
      donuyor = true; dugme.disabled = true; Ses.baslat(); Ses.vuus();
      const i = Math.floor(Math.random() * n), bas = o.aci, hedef = bas + 360 * (sakin ? 1 : 4) + ((((-i * a + (Math.random() - .5) * a * .6) - bas) % 360) + 360) % 360, sure = sakin ? 500 : 3600, t0 = performance.now();
      let son = Math.floor((bas + a / 2) / a);
      const kare = (t) => {
        if (O !== o) return;
        const u = Math.min(1, (t - t0) / sure); o.aci = bas + (hedef - bas) * (1 - (1 - u) ** 3.4); cevir();
        const d = Math.floor((o.aci + a / 2) / a); if (d !== son) { son = d; Ses.tik(u < .5); ok.animate([{ rotate: '0deg' }, { rotate: '-14deg' }, { rotate: '0deg' }], { duration: 110 }); }
        if (u < 1) { requestAnimationFrame(kare); return; }
        o.aci = ((hedef % 360) + 360) % 360; cevir(); Ses.dur();
        const g = don.querySelector(`[data-i="${i}"]`); g.parentNode.appendChild(g); g.classList.add('secili');
        setTimeout(() => { if (O !== o) return; sahne.firstElementChild.classList.add('gidiyor'); setTimeout(() => { if (O !== o) return; const u2 = o.cark[i]; o.cark[i] = o.sira.shift(); soru(u2); }, sakin ? 30 : 320); }, sakin ? 200 : 850);
      };
      requestAnimationFrame(kare);
    };
    dugme.onclick = dondur; kutu.onpointerup = dondur; kutu.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dondur(); } };
    dugme.focus({ preventScroll: true });
  }

  // ---------------------------------------------------------------- soru
  // Çeldiriciler: aynı kıtadan ve yakın seviyeden; neredeyse aynı bayraklar birlikte çıkmaz
  function siklar(u) {
    const h = havuzu(O.seviye), grup = (k) => Kodro.benzerBayraklar.filter((g) => g.includes(k)), kita = u.kita.split(' ')[0], l = [u];
    const uyar = (x) => !l.some((y) => y.kod === x.kod || grup(x.kod).some((g) => g.includes(y.kod)));
    const puan = new Map(h.map((x) => [x, (x.kita.startsWith(kita) ? 0 : 3) + (x.seviye === u.seviye ? 0 : 1) + Math.random() * 1.5])), sirali = [...h].sort((a, b) => puan.get(a) - puan.get(b));
    const yakin = O.seviye === 1 ? 1 : 2; // kaç şık aynı kıtadan gelsin
    for (const x of sirali) { if (l.length > yakin) break; if (uyar(x)) l.push(x); }
    for (const x of karistir(h).sort((a, b) => (a.seviye === u.seviye ? 0 : 1) - (b.seviye === u.seviye ? 0 : 1))) { if (l.length > 3) break; if (uyar(x)) l.push(x); }
    return karistir(l);
  }
  async function soru(u) {
    const o = O, l = siklar(u); let yanlis = 0, bitti = false;
    const resim = new Image(); resim.src = bayrak(u.kod); try { await resim.decode(); } catch (_) { /* yine de göster */ }
    if (O !== o) return;
    sahne.innerHTML = `<section class="soru"><div class="direk"><span class="topuz"></span>${dalgali(u.kod, 'buyuk-bayrak')}</div>
      <div class="cevaplar"><h2>Hangi ülkenin bayrağı?</h2>${l.map((x, i) => `<button type="button" class="cevap" data-k="${x.kod}" style="--i:${i}"><kbd>${i + 1}</kbd><span class="${x.ad.length > 21 ? 'uzun' : ''}">${x.ad}</span></button>`).join('')}<p class="ipucu" aria-live="assertive"></p></div></section>`;
    const kutu = sahne.firstElementChild, dugmeler = [...kutu.querySelectorAll('.cevap')];
    dugmeler.forEach((_, i) => setTimeout(() => { if (O === o && !bitti) Ses.kart(i); }, 180 + i * 90));
    setTimeout(() => { if (O === o && !bitti) Sure.basla(); }, sakin ? 0 : 420);
    dugmeler.forEach((d) => { d.onclick = async () => {
      if (bitti || d.disabled || O !== o) return;
      if (d.dataset.k !== u.kod) {
        Sure.basla(); yanlis++; d.disabled = true; d.classList.add('yanlis'); Ses.yanlis();
        kutu.querySelector('.ipucu').textContent = yanlis === 1 ? 'Bu değil. Bir daha dene!' : `İpucu: ${u.kita} kıtasında.`.replace('Asya ve Avrupa kıtasında', 'iki kıtada birden').replace('Avrupa ve Asya kıtasında', 'iki kıtada birden');
        return;
      }
      bitti = true; const once = Sure.toplam, sure = Sure.dur() - once; if (!yanlis) o.ilkte++;
      o.sonuc.push({ kod: u.kod, ilk: !yanlis, sure }); o.no++; yolCiz();
      d.classList.add('dogru'); dugmeler.forEach((x) => { x.disabled = true; if (x !== d) x.classList.add('sonuk'); });
      kutu.querySelector('.ipucu').textContent = ''; Ses.dogru(); konfeti(d);
      await bekle(900); if (O !== o) return;
      kutu.classList.add('gidiyor'); await bekle(300); if (O !== o) return;
      ucus(u, sure);
    }; });
  }

  // ---------------------------------------------------------------- uçuş ve ülke bilgileri
  const SIMGE = {
    baskent: '<path d="M12 21C8 15.500 5 12.500 5 9a7 7 0 0 1 14 0c0 3.500-3 6.500-7 12Z"/><circle cx="12" cy="9" r="2.600"/>',
    kita: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3.500 6 3.500 9S15 18 12 21c-3-3-3.500-6-3.500-9S9 6 12 3Z"/>',
    dil: '<path d="M4 5h16v11h-9l-4 4v-4H4Z"/><path d="M8 9h8M8 12h5"/>',
    para: '<circle cx="12" cy="12" r="9"/><path d="M14.500 9c-.7-1-4.800-1.300-4.800 1s4.800 1.500 4.800 3.900-4.200 2.200-5.200.9M12 6.500v11"/>',
    nufus: '<circle cx="9" cy="8" r="3.300"/><path d="M3 20c0-4 2.500-6.500 6-6.500s6 2.500 6 6.500"/><path d="M15.500 5.200a3 3 0 0 1 0 5.600M17.500 14c2.200.8 3.500 3 3.500 6"/>',
  };
  async function ucus(u, sure) {
    const o = O, dar = innerWidth < 820 && innerWidth < innerHeight; document.body.dataset.ekran = 'ucus'; sahne.innerHTML = '';
    harita.bosluk(dar ? [76, 0, Math.min(innerHeight * .54, 470), 0] : [70, Math.min(480, innerWidth * .4) + 20, 0, 0]);
    Ses.ucak();
    const yer = u.kod === 'nr' ? 'Yaren' : u.baskent.replace(/ \(.*/, '');
    const vardi = () => { if (O === o) { Ses.igne(); kart(u, sure); } };
    const onceki = o.simdiki; o.simdiki = u.kod;
    harita.git(u.kod, onceki, yer, { vardi });
  }
  function kart(u, sure) {
    const bilgi = siradakiBilgi(u), o = O, son = o.no >= o.adet; document.body.dataset.ekran = 'bilgi';
    const satir = [['baskent', 'Başkent', u.baskent], ['kita', 'Kıta', u.kita], ['dil', 'Dil', u.dil], ['para', 'Para birimi', u.para], ['nufus', 'Nüfus', nufusYaz(u.nufus)]];
    sahne.innerHTML = `<aside class="kart"><div class="kart-ust"><img src="${bayrak(u.kod)}" alt="" style="aspect-ratio:${oran(u.kod)}"><div><h2 class="${u.ad.length > 16 ? 'uzun' : ''}">${u.ad}</h2><p>${sureYaz(sure, true)} saniyede buldun</p></div></div>
      <dl>${satir.map(([k, ad, d], i) => `<div style="--i:${i}"><svg viewBox="0 0 24 24" aria-hidden="true">${SIMGE[k]}</svg><dt>${ad}</dt><dd>${d}</dd></div>`).join('')}</dl>
      <p class="biliyor"><b>Biliyor muydun?</b> ${bilgi}</p>
      <button type="button" class="buyuk">${son ? 'Sonucu gör' : 'Sonraki ülke'}</button></aside>`;
    sahne.querySelector('.kart-ust p').textContent = `${(sure / 1000).toFixed(1).replace('.', ',')} saniyede buldun`;
    if (oku(`${u.ad}.`)) { if (u.kod !== 'nr') oku(`Başkenti ${u.baskent.replace(/ \(.*/, '')}.`, true); oku(bilgi.replace(/km²/g, 'kilometrekare'), true); }
    const b = sahne.querySelector('.buyuk'); b.focus({ preventScroll: true });
    b.onclick = () => { if (O !== o || b.disabled) return; b.disabled = true; if (window.speechSynthesis) speechSynthesis.cancel(); sahne.firstElementChild.classList.add('gidiyor'); setTimeout(() => { if (O === o) (son ? sonuc : siradaki)(); }, sakin ? 20 : 260); };
  }

  // ---------------------------------------------------------------- sonuç
  function sonuc() {
    const o = O, ms = Sure.toplam, k = `${o.seviye}-${o.adet}`, r = al(REKOR, {}), eski = r[k], yeni = !eski || ms < eski, yildiz = o.ilkte >= o.adet * .9 ? 3 : o.ilkte >= o.adet * .6 ? 2 : 1;
    if (yeni) { r[k] = Math.round(ms); koy(REKOR, r); }
    document.body.dataset.ekran = 'sonuc'; const dar = innerWidth < 820 && innerWidth < innerHeight;
    harita.bosluk(dar ? [70, 0, innerHeight * .6, 0] : [60, Math.min(500, innerWidth * .42) + 20, 0, 0]); harita.tur(); Ses.final();
    sahne.innerHTML = `<aside class="kart sonuc"><div class="yildizlar" role="img" aria-label="3 üzerinden ${yildiz} yıldız">${[1, 2, 3].map((i) => `<svg viewBox="0 0 48 48" class="${i <= yildiz ? 'dolu' : ''}" style="--i:${i}"><path d="M24 4l6 13 14 1.700-10.400 9.600L36.500 43 24 35.600 11.500 43l2.900-14.700L4 18.700 18 17Z"/></svg>`).join('')}</div>
      <h2>${['İyi yolculuktu!', 'Harika bir geziydi!', 'Dünyayı tanıyorsun!'][yildiz - 1]}</h2>
      <div class="sayilar"><p><b>${sureYaz(ms)}</b>toplam süre</p><p><b>${o.ilkte}/${o.adet}</b>ilk denemede</p><p><b>${(ms / o.adet / 1000).toFixed(1).replace('.', ',')} sn</b>soru başına</p></div>
      ${yeni ? `<p class="rekor-yeni">${eski ? `Yeni rekor! Önceki en iyi süren ${sureYaz(eski)}` : `${SEVIYE[o.seviye][0]} seviyede ${o.adet} soru için ilk süren kaydedildi`}</p>` : `<p class="rekor-yeni eski">En iyi süren ${sureYaz(eski)}</p>`}
      <ul>${o.sonuc.map((s) => `<li class="${s.ilk ? '' : 'gec'}"><img src="${bayrak(s.kod)}" alt="" style="aspect-ratio:${oran(s.kod)}"><span>${BY[s.kod].ad}</span><em>${s.ilk ? `${(s.sure / 1000).toFixed(1).replace('.', ',')} sn` : 'Bir daha bak'}</em></li>`).join('')}</ul>
      <div class="ikili"><button type="button" class="buyuk" id="yeniden">Yeniden oyna</button><button type="button" class="ikinci" id="ayarlar">Ayarları değiştir</button></div></aside>`;
    oku(`${sahne.querySelector('h2').textContent} ${o.adet} ülkeden ${o.ilkte} tanesini ilk denemede bildin. Süren ${sureOku(ms)}.`);
    $('yeniden').onclick = () => basla(o); $('ayarlar').onclick = giris;
    konfeti(sahne.querySelector('.yildizlar'), 60);
  }
  function konfeti(hedef, adet = 24) {
    if (sakin) return;
    const r = hedef.getBoundingClientRect();
    for (let i = 0; i < adet; i++) {
      const k = document.createElement('i'); k.className = 'kfeti'; k.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${['#ff5a3c', '#ffd23f', '#2fa36b', '#fff', '#7cc8ea'][i % 5]}`; document.body.appendChild(k);
      const a = Math.random() * 6.283, d = 90 + Math.random() * 230;
      k.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 50}px) rotate(${Math.random() * 500}deg)`, opacity: 1, offset: .55 }, { transform: `translate(${Math.cos(a) * d * 1.1}px,${Math.sin(a) * d + 130}px) rotate(${Math.random() * 900}deg)`, opacity: 0 }], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.5,1)' }).onfinish = () => k.remove();
    }
  }

  // ---------------------------------------------------------------- düğmeler
  const sesSimge = () => { $('u-ses').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9Z" fill="currentColor"/>${Ses.kapali ? '<path d="M16.500 9.500l5 5M21.500 9.500l-5 5"/>' : '<path d="M16 8.500a5 5 0 0 1 0 7M18.500 6a8.500 8.500 0 0 1 0 12"/>'}</svg>`; $('u-ses').setAttribute('aria-label', Ses.kapali ? 'Sesi aç' : 'Sesi kapat'); };
  $('u-ses').onclick = () => { Ses.baslat(); Ses.sustur(!Ses.kapali); sesSimge(); };
  $('u-tam').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); };
  $('u-geri').onclick = (e) => { if (O) { e.preventDefault(); if (window.speechSynthesis) speechSynthesis.cancel(); giris(); } };
  addEventListener('keydown', (e) => { if (document.body.dataset.ekran !== 'soru' || !/^[1-4]$/.test(e.key)) return; const d = sahne.querySelectorAll('.cevap')[e.key - 1]; if (d) d.click(); });
  document.addEventListener('visibilitychange', () => { if (!O) return; if (document.hidden) { Ses.muzikKapat(); O.durdu = Sure.t0 !== null; Sure.dur(); } else { Ses.muzikAc('dunya'); if (O.durdu) Sure.basla(); O.durdu = false; } });
  addEventListener('pagehide', () => { Ses.muzikKapat(); if (window.speechSynthesis) speechSynthesis.cancel(); });
  Kodro.ulkelerOyun = { harita, durum: () => O, sure: Sure, ucus };
  sesSimge(); giris();
})();
