// turkiye-oyun.js — Türkiye etkinliği: fotoğraflardan ili bul, otobüsle git, şehri tanı.
// Her ilin üç fotoğraf ipucu vardır (zordan kolaya), dördüncü ipucu plakadır. Az ipucu, çok yıldız.
(function () {
  const Ses = Kodro.EtkinlikSes, IL = Kodro.iller.map((i) => ({ ...i, ipucu: i.ipucu.map(([s, k], n) => [s, k, n + 1]).filter((x) => (Kodro.turkiyeFoto || {})[`${i.plaka}-${x[2]}`]) })), BY = Object.fromEntries(IL.map((i) => [i.plaka, i])), H = Kodro.turkiyeHaritasi.il, $ = (id) => document.getElementById(id);
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches, sahne = $('sahne'), harita = Kodro.TurkiyeHarita($('harita'), $('katman'));
  const karistir = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const bekle = (ms) => new Promise((ok) => setTimeout(ok, sakin ? Math.min(ms, 60) : ms));
  const oku = (m, sira) => !Ses.kapali && Kodro.sesliOku && Kodro.sesliOku(m, sira);
  const foto = (p, n) => `./assets/turkiye/${p}-${n}.jpg`;
  const havuzu = (s) => IL.filter((i) => i.seviye <= s && i.ipucu.length);
  const SEVIYE = { 1: ['Kolay', 'Çok bilinen iller'], 2: ['Orta', 'Bilinen iller'], 3: ['Zor', 'Türkiye’nin bütün illeri'] };
  const AYAR = 'kodro_turkiye_ayar', REKOR = 'kodro_turkiye_rekor', IPUCU = 4;
  const al = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) || v; } catch (_) { return v; } };
  const koy = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* gizli pencere */ } };
  const plaka = (p, s = '') => `<span class="plaka ${s}"><i>TR</i><b>${p}</b></span>`;
  const yildizlar = (n) => `<span class="puan-yildiz" role="img" aria-label="${n} yıldız">${[1, 2, 3, 4].map((i) => `<svg viewBox="0 0 48 48" class="${i <= n ? 'dolu' : ''}"><path d="M24 4l6 13 14 1.700-10.400 9.600L36.500 43 24 35.600 11.500 43l2.900-14.700L4 18.700 18 17Z"/></svg>`).join('')}</span>`;
  let O = null;
  const puanYaz = () => { $('u-puan').lastElementChild.textContent = O.puan; };

  // ---------------------------------------------------------------- giriş
  function giris() {
    O = null; $('u-puan').hidden = $('u-yol').hidden = true; document.body.dataset.ekran = 'giris'; harita.bosluk([0, 0, 0, 0]); harita.temizRota(); harita.turkiye(800);
    const a = { seviye: 1, adet: 5, bicim: 'sik', ...al(AYAR, {}) };
    const sec = (ad, d, ic) => `<label><input type="radio" name="${ad}" value="${d}" ${String(a[ad]) === String(d) ? 'checked' : ''}><span>${ic}</span></label>`;
    const SIK = '<svg viewBox="0 0 60 60" aria-hidden="true"><g stroke="#1b2a4a" stroke-width="3.500"><rect x="5" y="7" width="50" height="19" rx="8" fill="#fff"/><rect x="5" y="34" width="50" height="19" rx="8" fill="#54c98a"/></g><path d="M22 43l6 6 11-11" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const HRT = '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M5 14l16-6 18 7 16-6v36l-16 7-18-7-16 6Z" fill="#8cc28a" stroke="#1b2a4a" stroke-width="3.500" stroke-linejoin="round"/><path d="M21 8v37M39 15v37" stroke="#1b2a4a" stroke-width="2.500"/><path d="M30 40c-6-8-9-11-9-16a9 9 0 0 1 18 0c0 5-3 8-9 16Z" fill="#d62f3a" stroke="#1b2a4a" stroke-width="3"/><circle cx="30" cy="24" r="3.500" fill="#fff"/></svg>';
    const vitrin = [['34', 2], ['20', 3], ['27', 3]];
    sahne.innerHTML = `<form class="giris">
      <div class="giris-ad"><div class="vitrin" aria-hidden="true">${vitrin.map(([p, n]) => `<i><img src="${foto(p, n)}" alt=""></i>`).join('')}</div>
        <h1>Türkiye</h1><p>Fotoğraflara bak, ili bul, otobüsle git.</p></div>
      <fieldset class="s-seviye"><legend>Seviye</legend>${[1, 2, 3].map((s) => sec('seviye', s, `<b>${SEVIYE[s][0]}</b><small>${SEVIYE[s][1]}</small><em>${havuzu(s).length} il</em>`)).join('')}</fieldset>
      <fieldset class="s-adet"><legend>Kaç soru?</legend>${[5, 10, 20].map((n) => sec('adet', n, `<b>${n}</b>`)).join('')}</fieldset>
      <fieldset class="s-bicim"><legend>Nasıl cevaplayalım?</legend>${sec('bicim', 'sik', `${SIK}<b>Şıklarla</b>`)}${sec('bicim', 'harita', `${HRT}<b>Haritadan</b>`)}</fieldset>
      <div class="giris-alt"><p class="rekor"></p><button type="submit" class="buyuk">Yola çık</button></div>
      <a class="kaynak" href="./turkiye-kaynaklar.html">Fotoğrafların sahipleri</a></form>`;
    const f = sahne.firstElementChild, deger = () => { const d = new FormData(f); return { seviye: +d.get('seviye'), adet: +d.get('adet'), bicim: d.get('bicim') }; };
    const rekor = () => { const v = deger(), r = al(REKOR, {})[`${v.seviye}-${v.adet}-${v.bicim}`]; f.querySelector('.rekor').innerHTML = r ? `Bu ayarda en iyi puanın <b>${r}</b> / ${v.adet * IPUCU}` : ''; };
    f.onchange = () => { Ses.baslat(); Ses.kart(1); rekor(); }; rekor();
    f.onsubmit = (e) => { e.preventDefault(); const v = deger(); koy(AYAR, v); Ses.baslat(); Ses.muzikAc('dunya'); basla(v); };
  }
  function basla(v) {
    const h = v.adet; O = { seviye: v.seviye, adet: v.adet, bicim: v.bicim, sira: karistir(havuzu(v.seviye)).slice(0, h), no: 0, simdiki: '06', puan: 0, sonuc: [] };
    harita.temizRota(); harita.basla('06'); $('u-puan').hidden = $('u-yol').hidden = false; puanYaz(); siradaki();
  }
  function yolCiz() {
    $('u-yol').innerHTML = Array.from({ length: O.adet }, (_, i) => { const s = O.sonuc[i]; return `<i class="${s ? (s.yildiz > 2 ? 'dolu' : 'dolu gec') : i === O.no ? 'sira' : ''}">${s ? `<b>${s.plaka}</b>` : ''}</i>`; }).join('');
    $('u-yol').setAttribute('aria-label', `${O.adet} sorudan ${O.sonuc.length} tamam`);
  }
  async function siradaki() {
    const o = O, il = o.sira[o.no]; sahne.innerHTML = ''; yolCiz(); document.body.dataset.ekran = o.bicim === 'harita' ? 'secim' : 'soru';
    const dar = innerWidth < 820 && innerWidth < innerHeight;
    harita.bosluk(o.bicim === 'harita' ? (dar ? [innerHeight * .46, 0, 0, 0] : [66, 10, 10, Math.min(innerWidth * .36, 520)]) : [0, 0, 0, 0]);
    il.ipucu.forEach((x) => { const r = new Image(); r.src = foto(il.plaka, x[2]); });
    harita.turkiye(o.no ? 900 : 700); await bekle(450); if (O === o) soru(il);
  }

  // ---------------------------------------------------------------- soru
  // Çeldiriciler: ikisi aynı bölgeden, aynı ipucunu taşıyan il birlikte çıkmaz
  // Aynı ürünle anılan iller de birlikte çıkmaz (hamsi hem Trabzon hem Rize olabilir)
  const BENZER = ['61 53 28 52 55 57 08 67 81', '28 52 61 54 81', '72 71 02 41', '78 67 71 31', '44 76', '23 45 39', '56 27 63', '79 10 09 48 35 45', '30 64 56', '43 11 50', '59 54', '05 51 32', '75 52 30 73 04', '12 53 48', '07 33 31 01', '12 16 41 25', '66 60 21', '01 63 09', '77 58 03', '20 16 74', '27 63 01 21', '65 06', '26 25 47'].map((s) => s.split(' '));
  const benzer = (a, b) => BENZER.some((g) => g.includes(a.plaka) && g.includes(b.plaka));
  function siklar(il) {
    const ek = (i) => i.ipucu.map((x) => x[0]), uyar = (l, x) => !benzer(il, x) && !l.some((y) => y === x || ek(y).some((e) => ek(x).includes(e))), l = [il], h = karistir(havuzu(O.seviye));
    for (const x of h.filter((i) => i.bolge === il.bolge)) { if (l.length > 2) break; if (uyar(l, x)) l.push(x); }
    for (const x of h) { if (l.length > 3) break; if (uyar(l, x)) l.push(x); }
    return karistir(l);
  }
  const TON = ['a', 'b', 'c']; // kamera hareketi çeşitleri
  const kartpostal = (il, n) => (n < il.ipucu.length
    ? `<figure class="kp" data-n="${n}"><div class="kp-foto"><img class="kp-arka" src="${foto(il.plaka, il.ipucu[n][2])}" alt=""><img class="kp-on ${TON[(n + +il.plaka) % 3]}" src="${foto(il.plaka, il.ipucu[n][2])}" alt="${il.ipucu[n][0]}"><i class="kp-isik"></i></div><figcaption>${il.ipucu[n][0]}</figcaption></figure>`
    : `<figure class="kp kp-plaka" data-n="${n}"><div class="kp-foto">${plaka(il.plaka, 'dev')}</div><figcaption>Son ipucu: plakası</figcaption></figure>`);
  function soru(il) {
    const o = O, haritadan = o.bicim === 'harita', l = haritadan ? [] : siklar(il); const cok = il.ipucu.length; let n = 0, bitti = false, kilit = false; const deger = () => (n >= cok ? 1 : IPUCU - n);
    sahne.innerHTML = `<section class="soru ${haritadan ? 'haritadan' : ''}"><div class="deste"><div class="deste-kart"><span class="alt-kart"></span><span class="alt-kart iki"></span>${kartpostal(il, 0)}</div>
        <div class="deste-alt"><span class="kalan"></span><button type="button" class="ipucu-dugme"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.300L20 9M20 4v5h-5"/></svg>Sonraki ipucu</button></div></div>
      <div class="cevaplar"><h2>${haritadan ? 'Bu il nerede? Haritada dokun.' : 'Bu hangi ilimiz?'}</h2>${l.map((x, i) => `<button type="button" class="cevap" data-k="${x.plaka}" style="--i:${i}"><kbd>${i + 1}</kbd><span class="${x.ad.length > 13 ? 'uzun' : ''}">${x.ad}</span></button>`).join('')}<p class="ipucu" aria-live="assertive"></p></div></section>`;
    const kutu = sahne.firstElementChild, deste = kutu.querySelector('.deste-kart'), dIp = kutu.querySelector('.ipucu-dugme'), mesaj = kutu.querySelector('.ipucu'), dugmeler = [...kutu.querySelectorAll('.cevap')];
    const yazKalan = () => { kutu.querySelector('.kalan').innerHTML = yildizlar(deger()); dIp.disabled = n >= cok; deste.dataset.kalan = cok - n; };
    yazKalan(); dugmeler.forEach((_, i) => setTimeout(() => { if (O === o && !bitti) Ses.kart(i); }, 180 + i * 90));
    async function yeniIpucu() {
      if (bitti || kilit || n >= cok) return;
      kilit = true; const eski = deste.querySelector('.kp'); n++; Ses.vuus(); eski.insertAdjacentHTML('beforebegin', kartpostal(il, n)); yazKalan(); eski.classList.add('ucuyor');
      await bekle(480); eski.remove(); kilit = false;
    }
    dIp.onclick = () => { mesaj.textContent = ''; yeniIpucu(); };
    async function dogru(x, y) {
      bitti = true; const yildiz = deger(); o.puan += yildiz; o.sonuc.push({ plaka: il.plaka, yildiz }); o.no++; puanYaz(); yolCiz(); dIp.disabled = true; mesaj.textContent = ''; Ses.dogru(); konfeti(x, y);
      await bekle(900); if (O !== o) return; kutu.classList.add('gidiyor'); birak(); await bekle(300); if (O === o) yolculuk(il, yildiz);
    }
    function yanlis(k) {
      Ses.yanlis(); const son = n >= cok - 1; mesaj.textContent = `${BY[k].ad} değil. ${son ? 'Plakaya iyi bak!' : 'Yeni ipucuna bak!'}`; yeniIpucu();
    }
    dugmeler.forEach((d) => { d.onclick = () => {
      if (bitti || d.disabled || O !== o || kilit) return;
      if (d.dataset.k !== il.plaka) { d.disabled = true; d.classList.add('yanlis'); yanlis(d.dataset.k); return; }
      d.classList.add('dogru'); dugmeler.forEach((x) => { x.disabled = true; if (x !== d) x.classList.add('sonuk'); }); const r = d.getBoundingClientRect(); dogru(r.left + r.width / 2, r.top + r.height / 2);
    }; });
    // Haritadan seçme
    const tv = $('harita'), denenen = new Set(); let yanlisSay = 0;
    const birak = () => { tv.onpointerdown = tv.onpointermove = tv.onpointerleave = null; tv.style.cursor = ''; harita.ustune(null); };
    if (haritadan) {
      const uy = () => O === o && !bitti && !harita.hareketli();
      tv.onpointermove = (e) => { if (!uy() || e.pointerType === 'touch') return; const k = harita.bul(e.clientX, e.clientY), a = k && !denenen.has(k) ? k : null; harita.ustune(a); tv.style.cursor = a ? 'pointer' : ''; };
      tv.onpointerleave = () => harita.ustune(null);
      tv.onpointerdown = (e) => {
        if (!uy() || kilit) return; const k = harita.bul(e.clientX, e.clientY); if (!k || denenen.has(k)) return; harita.ustune(null);
        if (k === il.plaka) { harita.boya(k, 'dogru'); dogru(e.clientX, e.clientY); return; }
        denenen.add(k); harita.boya(k, 'yanlis'); yanlisSay++; yanlis(k);
        if (n >= 2 || yanlisSay > 2) mesaj.textContent += ` ${il.bolge} Bölgesi’nde ara.`;
      };
    }
    o.birak = birak;
  }

  // ---------------------------------------------------------------- yolculuk ve şehir kartı
  function yolculuk(il, yildiz) {
    const o = O, dar = innerWidth < 820 && innerWidth < innerHeight; document.body.dataset.ekran = 'ucus'; sahne.innerHTML = '';
    harita.bosluk(dar ? [76, 0, Math.min(innerHeight * .56, 500), 0] : [70, Math.min(500, innerWidth * .4) + 20, 0, 0]);
    Ses.vuus(); const onceki = o.simdiki; o.simdiki = il.plaka; harita.git(il.plaka, onceki, () => { if (O === o) { Ses.igne(); kart(il, yildiz); } });
  }
  function kart(il, yildiz) {
    const o = O, son = o.no >= o.adet, kom = H[il.plaka].n.map((k) => BY[k].ad).sort((a, b) => a.localeCompare(b, 'tr')); document.body.dataset.ekran = 'bilgi';
    sahne.innerHTML = `<aside class="kart il-kart"><div class="kart-ust">${plaka(il.plaka)}<div><h2 class="${il.ad.length > 12 ? 'uzun' : ''}">${il.ad}</h2><p>${il.bolge} Bölgesi</p></div>${yildizlar(yildiz)}</div>
      <ul class="unlu">${il.ipucu.map(([, ad, no], n) => `<li style="--i:${n}"><img src="${foto(il.plaka, no)}" alt=""><span>${ad}</span></li>`).join('')}</ul>
      <p class="komsu"><b>Komşuları</b> ${kom.join(', ')}</p><p class="biliyor"><b>Biliyor muydun?</b> ${il.bilgi}</p>
      <button type="button" class="buyuk">${son ? 'Sonucu gör' : 'Sonraki il'}</button></aside>`;
    if (oku(`${il.ad}.`)) oku(il.bilgi, true);
    const b = sahne.querySelector('.buyuk'); b.focus({ preventScroll: true });
    b.onclick = () => { if (O !== o || b.disabled) return; b.disabled = true; if (window.speechSynthesis) speechSynthesis.cancel(); sahne.firstElementChild.classList.add('gidiyor'); setTimeout(() => { if (O === o) (son ? sonuc : siradaki)(); }, sakin ? 20 : 260); };
  }
  function sonuc() {
    const o = O, tam = o.adet * IPUCU, k = `${o.seviye}-${o.adet}-${o.bicim}`, r = al(REKOR, {}), eski = r[k], yeni = !eski || o.puan > eski, y = o.puan >= tam * .8 ? 3 : o.puan >= tam * .5 ? 2 : 1;
    if (yeni) { r[k] = o.puan; koy(REKOR, r); }
    document.body.dataset.ekran = 'sonuc'; const dar = innerWidth < 820 && innerWidth < innerHeight; harita.bosluk(dar ? [70, 0, innerHeight * .6, 0] : [60, Math.min(500, innerWidth * .42) + 20, 0, 0]); harita.tur(); Ses.final();
    sahne.innerHTML = `<aside class="kart sonuc"><div class="yildizlar" role="img" aria-label="3 üzerinden ${y} yıldız">${[1, 2, 3].map((i) => `<svg viewBox="0 0 48 48" class="${i <= y ? 'dolu' : ''}" style="--i:${i}"><path d="M24 4l6 13 14 1.700-10.400 9.600L36.500 43 24 35.600 11.500 43l2.900-14.700L4 18.700 18 17Z"/></svg>`).join('')}</div>
      <h2>${['İyi yolculuktu!', 'Harika bir geziydi!', 'Türkiye’yi tanıyorsun!'][y - 1]}</h2>
      <div class="sayilar"><p><b>${o.puan}/${tam}</b>yıldız topladın</p><p><b>${o.sonuc.filter((s) => s.yildiz === IPUCU).length}/${o.adet}</b>ilk fotoğrafta</p></div>
      ${yeni ? `<p class="rekor-yeni">${eski ? `Yeni rekor! Önceki en iyi puanın ${eski}` : 'İlk puanın kaydedildi'}</p>` : `<p class="rekor-yeni eski">En iyi puanın ${eski}</p>`}
      <ul>${o.sonuc.map((s) => `<li>${plaka(s.plaka, 'mini')}<span>${BY[s.plaka].ad}</span>${yildizlar(s.yildiz)}</li>`).join('')}</ul>
      <div class="ikili"><button type="button" class="buyuk" id="yeniden">Yeniden oyna</button><button type="button" class="ikinci" id="ayarlar">Ayarları değiştir</button></div></aside>`;
    oku(`${sahne.querySelector('h2').textContent} ${tam} yıldızdan ${o.puan} tanesini topladın.`);
    $('yeniden').onclick = () => basla(o); $('ayarlar').onclick = giris; const q = sahne.querySelector('.yildizlar').getBoundingClientRect(); konfeti(q.left + q.width / 2, q.top + q.height / 2, 60);
  }
  function konfeti(x, y, adet = 24) {
    if (sakin) return;
    for (let i = 0; i < adet; i++) {
      const k = document.createElement('i'); k.className = 'kfeti'; k.style.cssText = `left:${x}px;top:${y}px;background:${['#d62f3a', '#f7b733', '#2fa36b', '#fff', '#8fd6e8'][i % 5]}`; document.body.appendChild(k);
      const a = Math.random() * 6.283, d = 90 + Math.random() * 230;
      k.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 50}px) rotate(${Math.random() * 500}deg)`, opacity: 1, offset: .55 }, { transform: `translate(${Math.cos(a) * d * 1.1}px,${Math.sin(a) * d + 130}px) rotate(${Math.random() * 900}deg)`, opacity: 0 }], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.5,1)' }).onfinish = () => k.remove();
    }
  }

  // ---------------------------------------------------------------- düğmeler
  const sesSimge = () => { $('u-ses').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9Z" fill="currentColor"/>${Ses.kapali ? '<path d="M16.500 9.500l5 5M21.500 9.500l-5 5"/>' : '<path d="M16 8.500a5 5 0 0 1 0 7M18.500 6a8.500 8.500 0 0 1 0 12"/>'}</svg>`; $('u-ses').setAttribute('aria-label', Ses.kapali ? 'Sesi aç' : 'Sesi kapat'); };
  $('u-ses').onclick = () => { Ses.baslat(); Ses.sustur(!Ses.kapali); sesSimge(); };
  $('u-tam').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); };
  $('u-geri').onclick = (e) => { if (O) { e.preventDefault(); if (O.birak) O.birak(); if (window.speechSynthesis) speechSynthesis.cancel(); giris(); } };
  addEventListener('keydown', (e) => { const s = document.body.dataset.ekran; if (s !== 'soru' && s !== 'secim') return; if (/^[1-4]$/.test(e.key)) { const d = sahne.querySelectorAll('.cevap')[e.key - 1]; if (d) d.click(); } else if (e.key === 'ArrowRight') { const d = sahne.querySelector('.ipucu-dugme'); if (d && !d.disabled) d.click(); } });
  document.addEventListener('visibilitychange', () => { if (!O) return; if (document.hidden) Ses.muzikKapat(); else Ses.muzikAc('dunya'); });
  addEventListener('pagehide', () => { Ses.muzikKapat(); if (window.speechSynthesis) speechSynthesis.cancel(); });
  Kodro.turkiyeOyun = { harita, durum: () => O, kart: (p) => { O = O || { no: 0, adet: 5, sonuc: [], puan: 0, simdiki: '06' }; kart(BY[p], 4); } };
  sesSimge(); giris();
})();
