// klavye-yarisi.js — Klavye Yarışı: doğru yazılan her harf yarışçıyı bir metre ilerletir.
// Tek başına (rekora ve arkadaş robota karşı), sırayla (aynı bilgisayarda 2–6 kişi)
// ya da bütün sınıf (yarış kodu aynı kelimeleri getirir) oynanır.
(function () {
  const Ses = Kodro.EtkinlikSes, K = Kodro.kelimeler, $ = (id) => document.getElementById(id), sahne = $('sahne'), govde = document.body;
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kacis = (m) => m.replace(/[&<>"']/g, (h) => `&#${h.charCodeAt(0)};`);
  const kucult = (m) => m.toLocaleLowerCase('tr').normalize('NFC');
  const al = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) || v; } catch (_) { return v; } };
  const koy = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* gizli pencere */ } };
  const AYAR = 'kodro_klavyeyarisi_ayar', REKOR = 'kodro_klavyeyarisi_rekor';
  // [kod, ad, örnek, grup] — sıra yarış kodunun içine girer, değiştirme
  const SEVIYE = [['gkolay', 'Kolay', 'amaç, evren, konum', 'genel'], ['gorta', 'Orta', 'strateji, okyanus', 'genel'], ['gzor', 'Zor', 'sürdürülebilir', 'genel'], ['teknoloji', 'Teknoloji', 'yazılım, sunucu', 'genel'],
    ['kolay', 'Kolay', 'kedi, top, uçak', 'ilkokul'], ['orta', 'Orta', 'kitap, bulut', 'ilkokul'], ['zor', 'Zor', 'öğretmen, bisiklet', 'ilkokul'], ['kodlama', 'Kodlama', 'döngü, komut, robot', 'ilkokul']];
  const grup = (s) => SEVIYE.find((x) => x[0] === s)[3];
  const SURE = [30, 60, 120], SURE_AD = ['30 saniye', '1 dakika', '2 dakika'];
  const TEMPO = { gkolay: 110, gorta: 125, gzor: 125, teknoloji: 115, kolay: 45, orta: 60, zor: 70, kodlama: 60 }; // arkadaş robotun dakikadaki metresi
  const RENK = ['#f0503c', '#2f8fe0', '#ffc22e', '#8c5be0', '#2fae5e', '#f0823c'];
  const ayar = Object.assign({ mod: 'tek', seviye: 'gkolay', sure: 60, adlar: ['', ''], ad: '', robot: 'kodro', klavye: 'Q', goster: true }, al(AYAR, {}));
  if (!SEVIYE.some((x) => x[0] === ayar.seviye)) ayar.seviye = 'gkolay';
  const sakla = () => koy(AYAR, ayar);
  let Y = null, kod = 0; // Y: süren yarış

  // ---------------------------------------------------------------- kelime üretimi
  const rasgele = (t) => () => { t = (t + 0x6d2b79f5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const karistir = (l, r) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Sırayla yarışta herkese farklı kelimeler, ama aynı uzunluk sırasıyla gelir:
  // sonra oynayan kelimeleri önceden görmüş olmaz, yarış da eşit kalır.
  function uret(torba, tohum, kisi, adet = 420) {
    const r = rasgele(tohum), r2 = rasgele(tohum + 7919 * (kisi + 1)), boylar = [], kutu = {}, cikan = [];
    while (boylar.length < adet) boylar.push(...karistir(torba, r).map((k) => k.length));
    for (let i = 0; i < adet; i++) {
      const n = boylar[i]; if (!kutu[n] || !kutu[n].length) kutu[n] = karistir(torba.filter((k) => k.length === n), r2);
      let k = kutu[n].pop(); if (k === cikan[i - 1] && kutu[n].length) { const y = kutu[n].pop(); kutu[n].push(k); k = y; }
      cikan.push(k);
    }
    return cikan;
  }
  // Dört haneli yarış kodu seviyeyi, süreyi ve kelimeleri birlikte taşır
  const kodYap = (n, s, d) => (42 + ((n % 374) + 374) % 374) * 24 + SEVIYE.findIndex((x) => x[0] === s) * 3 + SURE.indexOf(d);
  const kodCoz = (k) => ({ n: Math.floor(k / 24) - 42, seviye: SEVIYE[Math.floor((k % 24) / 3)][0], sure: SURE[k % 3] });
  const kodGecer = (k) => k >= 1008 && k <= 9983;
  const yeniKod = () => { kod = kodYap(Math.floor(Math.random() * 374), ayar.seviye, ayar.sure); };

  // ---------------------------------------------------------------- küçük parçalar
  const resim = (r, p) => `./assets/${r}/${p}.svg`;
  const sureYaz = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const tus = (h, s = '') => `<kbd class="kap ${s}">${h}</kbd>`;
  const duyur = (m) => { $('duyuru').textContent = m; };
  const rekorAnahtar = (s, d) => `${s}-${d}`;
  const rekorlar = (s = ayar.seviye, d = ayar.sure) => al(REKOR, {})[rekorAnahtar(s, d)] || [];
  function rekorEkle(o) {
    if (o.metre < 1) return false;
    const h = al(REKOR, {}), a = rekorAnahtar(ayar.seviye, ayar.sure), once = h[a] || [];
    const ilk = !once.length || o.metre > once[0].metre;
    h[a] = [...once, { ad: o.ad, robot: o.robot, metre: o.metre, izler: o.izler.map(Math.round) }].sort((x, y) => y.metre - x.metre).slice(0, 5);
    h[a].forEach((x, i) => { if (i) delete x.izler; });
    koy(REKOR, h); return ilk;
  }
  const PALET = ['#f0503c', '#ffc22e', '#2f8fe0', '#fff', '#8c5be0'];
  function konfeti(adet = 70) {
    if (sakin) return;
    for (let i = 0; i < adet; i++) {
      const k = document.createElement('i'); k.className = 'kfeti'; k.style.cssText = `left:${innerWidth * (.2 + Math.random() * .6)}px;top:${innerHeight * .3}px;background:${PALET[i % 5]}`; govde.appendChild(k);
      const x = (Math.random() - .5) * innerWidth * .8, y = -120 - Math.random() * 260;
      k.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x * .6}px,${y}px) rotate(260deg)`, opacity: 1, offset: .35, easing: 'ease-in' }, { transform: `translate(${x}px,${innerHeight * .75}px) rotate(900deg)`, opacity: 0 }], { duration: 1900 + Math.random() * 900, easing: 'ease-out' }).onfinish = () => k.remove();
    }
  }

  // ---------------------------------------------------------------- giriş
  function giris() {
    dur(); document.querySelectorAll('.kfeti').forEach((k) => k.remove()); govde.dataset.ekran = 'giris'; $('ky-sure').hidden = $('ky-klavye').hidden = true;
    const sec = (ad, deger, secili, ic) => `<label><input type="radio" name="${ad}" value="${deger}" ${String(secili) === String(deger) ? 'checked' : ''}><span>${ic}</span></label>`;
    sahne.innerHTML = `<form class="giris" autocomplete="off">
      <div class="giris-ad"><h1 aria-label="Klavye Yarışı">${[...'KLAVYE'].map((h) => tus(h)).join('')}<span>Yarışı</span></h1><p>Kelimeleri yaz, robotunu koştur. Her doğru harf bir metre!</p>
        <div class="katil"><label for="kod">Yarış kodunu buraya yaz</label><input id="kod" type="text" inputmode="numeric" maxlength="4" placeholder="0000" value="${ayar.mod === 'sinif' && kod ? kod : ''}" aria-describedby="kod-not"><small id="kod-not"></small></div></div>
      <fieldset class="modlar"><legend>Kiminle yarışacaksın?</legend>
        ${sec('mod', 'tek', ayar.mod, '<b>Tek başıma</b>Rekorunu geç')}${sec('mod', 'sira', ayar.mod, '<b>Sırayla</b>Aynı bilgisayarda, 2–6 kişi')}${sec('mod', 'sinif', ayar.mod, '<b>Bütün sınıf</b>Herkes kendi bilgisayarında')}</fieldset>
      <div class="kim"></div>
      <fieldset class="seviyeler"><legend>Kelimeler</legend></fieldset>
      <fieldset class="sureler"><legend>Süre</legend>${SURE.map((s, i) => sec('sure', s, ayar.sure, `<b>${SURE_AD[i]}</b>`)).join('')}</fieldset>
      <div class="giris-alt"><div class="rekor"></div><button type="submit" class="buyuk">Yarışa başla</button></div>
    </form>`;
    const form = sahne.firstElementChild, kim = form.querySelector('.kim');
    const robotSec = () => `<span class="robotlar" role="group" aria-label="Robotun">${['kodro', 'orbi'].map((r) => `<label><input type="radio" name="robot" value="${r}" ${ayar.robot === r ? 'checked' : ''}><img src="${resim(r, 'idle_front')}" alt="${r === 'kodro' ? 'KODRO' : 'ORBİ'}"></label>`).join('')}</span>`;
    const adKutu = (d, i, yer) => `<input class="ad" type="text" maxlength="12" value="${kacis(d)}" data-i="${i}" placeholder="${yer}" aria-label="${yer}" spellcheck="false">`;
    function kimCiz() {
      if (ayar.mod === 'sira') kim.innerHTML = `<div class="adlar">${ayar.adlar.map((a, i) => `<span class="yarisci" style="--r:${RENK[i]}"><img src="${resim(i % 2 ? 'orbi' : 'kodro', 'idle_front')}" alt="">${adKutu(a, i, `Yarışçı ${i + 1}`)}${ayar.adlar.length > 2 ? `<button type="button" data-sil="${i}" aria-label="${i + 1}. yarışçıyı çıkar">×</button>` : ''}</span>`).join('')}${ayar.adlar.length < 6 ? '<button type="button" class="ekle">+ Yarışçı ekle</button>' : ''}</div>`;
      else kim.innerHTML = `<div class="tekli">${robotSec()}${adKutu(ayar.ad, -1, 'Adın')}${ayar.mod === 'sinif' ? '<button type="button" class="ikinci" id="kod-ver">Öğretmen: yeni kod ver</button><small>Aynı kodu yazan herkese aynı kelimeler gelir.</small>' : ''}</div>`;
    }
    const rekorCiz = () => { const r = rekorlar(); form.querySelector('.rekor').innerHTML = r.length ? `<b>Bu bilgisayarın en iyileri</b><ol>${r.slice(0, 3).map((x) => `<li><span>${kacis(x.ad)}</span> ${x.metre} m</li>`).join('')}</ol><button type="button" class="temizle">Temizle</button>` : '<b>Bu seviyede henüz rekor yok.</b>'; };
    const seviyeCiz = () => {
      const g = grup(ayar.seviye);
      form.querySelector('.seviyeler').innerHTML = `<legend>Kelimeler</legend><div class="gruplar">${[['genel', 'Genel'], ['ilkokul', 'İlkokul']].map(([k, ad]) => `<label><input type="radio" name="grup" value="${k}" ${k === g ? 'checked' : ''}><span>${ad}</span></label>`).join('')}</div>${SEVIYE.filter((x) => x[3] === g).map(([k, ad, o]) => sec('seviye', k, ayar.seviye, `<b>${ad}</b>${o}`)).join('')}`;
    };
    const kodNot = (m) => { const q = $('kod'), v = q.value.length === 4; form.querySelector('.katil').classList.toggle('tamam', v && kodGecer(+q.value)); $('kod-not').textContent = m || (v && kodGecer(+q.value) ? 'Kod tamam! Adını yaz, yarışa başla.' : ayar.mod === 'sinif' ? 'Tahtadaki dört rakam' : 'Öğretmenin verdiyse'); };
    const kodYaz = () => { $('kod').value = kod || ''; $('kod').classList.remove('hatali'); kodNot(); };
    seviyeCiz(); kimCiz(); rekorCiz(); kodNot();
    form.addEventListener('input', (e) => {
      const t = e.target;
      if (t.classList.contains('ad')) { if (+t.dataset.i < 0) ayar.ad = t.value; else ayar.adlar[t.dataset.i] = t.value; }
      else if (t.id === 'kod') {
        t.value = t.value.replace(/\D/g, ''); const k = +t.value, tamam = kodGecer(k); t.classList.toggle('hatali', t.value.length === 4 && !tamam);
        kod = tamam ? k : 0; kodNot(t.value.length === 4 && !tamam ? 'Bu kod yok. Tahtaya yeniden bak.' : '');
        if (tamam) { ayar.mod = 'sinif'; form.mod.value = 'sinif'; kimCiz(); const c = kodCoz(k); ayar.seviye = c.seviye; ayar.sure = c.sure; seviyeCiz(); form.sure.value = String(c.sure); rekorCiz(); }
      } else if (t.name === 'mod') { ayar.mod = t.value; kod = 0; kimCiz(); kodYaz(); }
      else if (t.name === 'robot') ayar.robot = t.value;
      else {
        if (t.name === 'grup') { const i = SEVIYE.findIndex((x) => x[0] === ayar.seviye); ayar.seviye = SEVIYE[(i + 4) % 8][0]; seviyeCiz(); form.querySelector('[name=grup]:checked').focus(); } else ayar.seviye = form.seviye.value;
        ayar.sure = +form.sure.value; if (kod) { yeniKod(); kodYaz(); kodNot('Kod değişti, yenisini tahtaya yaz.'); } rekorCiz(); }
      sakla();
    });
    form.addEventListener('click', (e) => {
      const s = e.target.closest('[data-sil]');
      if (s) { ayar.adlar.splice(+s.dataset.sil, 1); kimCiz(); sakla(); }
      else if (e.target.closest('.ekle')) { ayar.adlar.push(''); kimCiz(); sakla(); [...kim.querySelectorAll('.ad')].pop().focus(); }
      else if (e.target.closest('#kod-ver')) { yeniKod(); kodYaz(); kodNot('Bu kodu tahtaya yaz.'); }
      else if (e.target.closest('.temizle')) { const h = al(REKOR, {}); delete h[rekorAnahtar(ayar.seviye, ayar.sure)]; koy(REKOR, h); rekorCiz(); }
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault(); const q = $('kod');
      if (ayar.mod === 'sinif' && !kodGecer(+q.value)) { q.classList.add('hatali'); q.focus(); kodNot('Önce dört rakamlı kodu yaz.'); return; }
      Ses.baslat(); yarisKur();
    });
  }

  // ---------------------------------------------------------------- yarış kurulumu
  function yarisKur(harfler) {
    const m = ayar.mod, tohum = m === 'sinif' ? kod : Math.floor(Math.random() * 1e9);
    let torba = K[ayar.seviye];
    if (harfler) { const hepsi = [...new Set(SEVIYE.filter((x) => x[3] === grup(ayar.seviye)).flatMap((x) => K[x[0]]))], u = hepsi.filter((k) => harfler.some((h) => k.includes(h))); if (u.length >= 12) torba = u; }
    const kisiler = m === 'sira' ? ayar.adlar.map((a, i) => ({ ad: a.trim() || `Yarışçı ${i + 1}`, robot: i % 2 ? 'orbi' : 'kodro', renk: RENK[i] }))
      : [{ ad: ayar.ad.trim() || 'Sen', robot: ayar.robot, renk: RENK[0] }];
    const rakip = [];
    if (m === 'tek') {
      const r = rekorlar()[0];
      if (r && r.izler && !harfler) rakip.push({ ad: `Rekor: ${r.ad}`, robot: r.robot || 'kodro', renk: RENK[2], izler: r.izler, bitti: true });
      const es = ayar.robot === 'kodro' ? 'orbi' : 'kodro', ara = 60000 / TEMPO[ayar.seviye];
      rakip.push({ ad: es === 'orbi' ? 'ORBİ' : 'KODRO', robot: es, renk: RENK[1], izler: Array.from({ length: Math.floor(ayar.sure * 1000 / ara) }, (_, i) => (i + 1) * ara + Math.sin(i * 1.7) * ara * .3), bitti: true, es: true });
    }
    kisiler.forEach((k, i) => Object.assign(k, { kelimeler: uret(torba, tohum, m === 'sira' ? i : 0), izler: [], metre: 0, dogru: 0, vurus: 0, yanlis: 0, harf: {}, bitti: false }));
    Y = { kisiler, rakip, no: 0, sure: ayar.sure, harfler, sonHal: 'hazir' };
    pist();
  }

  // ---------------------------------------------------------------- pist ekranı
  const SIRA = {
    Q: [['q w e r t y u ı o p ğ ü', '0 1 2 3 3 4 4 5 6 7 7 7'], ['a s d f g h j k l ş i', '0 1 2 3 3 4 4 5 6 7 7'], ['z x c v b n m ö ç .', '0 1 2 3 3 4 4 5 6 7']],
    F: [['f g ğ ı o d r n h p q w', '0 1 2 3 3 4 4 5 6 7 7 7'], ['u i e a ü t k m l y ş x', '0 1 2 3 3 4 4 5 6 7 7 7'], ['j ö v c ç z s b . ,', '0 1 2 3 3 4 4 5 6 7']],
  };
  function klavyeCiz() {
    const q = sahne.querySelector('.klavye'); if (!q) return;
    q.hidden = !ayar.goster; $('ky-klavye').setAttribute('aria-label', ayar.goster ? 'Ekrandaki klavyeyi gizle' : 'Klavyeyi ekranda göster'); $('ky-klavye').classList.toggle('kapali', !ayar.goster);
    q.innerHTML = SIRA[ayar.klavye].map(([h, p], i) => { const f = p.split(' '); return `<div class="ks ks${i}">${h.split(' ').map((x, j) => `<i data-h="${x}" class="p${f[j]}${(i === 1 && (j === 3 || j === 6)) ? ' yuva' : ''}">${x === 'i' ? 'İ' : x.toLocaleUpperCase('tr')}</i>`).join('')}${i === 0 ? '<i data-h="sil" class="genis">Sil</i>' : ''}</div>`; }).join('')
      + `<div class="ks"><span class="qf" role="group" aria-label="Klavye türü">${['Q', 'F'].map((t) => `<button type="button" data-qf="${t}" aria-pressed="${t === ayar.klavye}">${t}</button>`).join('')}</span><i data-h=" " class="bosluk">Boşluk</i></div>`;
    if (Y && Y.sonHal === 'yaris') isaretle();
  }
  function isaretle() {
    const k = Y.kisi, w = k.kelimeler[k.dogru], y = Y.yazi, h = y && !w.startsWith(y) ? 'sil' : y.length === w.length ? ' ' : w[y.length];
    sahne.querySelectorAll('.klavye .sira').forEach((e) => e.classList.remove('sira'));
    const t = sahne.querySelector(`.klavye [data-h="${h}"]`); if (t) t.classList.add('sira');
  }
  const kulvarlar = () => [...Y.kisiler.slice(0, Y.no + 1), ...Y.rakip];

  function pist() {
    const k = Y.kisi = Y.kisiler[Y.no], L = kulvarlar(); Y.yazi = ''; Y.sonHal = 'hazir'; Y.olcek = 60;
    govde.dataset.ekran = 'yaris'; $('ky-klavye').hidden = false; const s = $('ky-sure'); s.hidden = false; s.classList.remove('son'); s.querySelector('b').textContent = sureYaz(Y.sure); s.querySelector('i').style.width = '100%';
    sahne.innerHTML = `<div class="yaris" style="--n:${L.length}">
      <section class="pist" aria-label="Pist"><canvas aria-hidden="true"></canvas>${L.map((x, i) => `<div class="kulvar${x === k ? ' ben' : ''}" style="--i:${i};--r:${x.renk}"><span class="etiket"><b>${kacis(x.ad)}</b><em>0 m</em></span><img src="${resim(x.robot, 'idle_side')}" alt=""></div>`).join('')}</section>
      <section class="yazi"><div class="serit"></div><p class="uyari" aria-live="polite"></p>
        <label class="giz"><span>Kelimeyi buraya yaz</span><input id="yaz" type="text" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="next"></label></section>
      <section class="klavye" aria-label="Klavye"></section>
      <div class="perde"><div class="hazir"><img src="${resim(k.robot, 'emotion_happy')}" alt=""><div><h2>${Y.kisiler.length > 1 ? `Sıra sende, ${kacis(k.ad)}!` : `Hazır mısın${ayar.ad.trim() ? `, ${kacis(k.ad)}` : ''}?`}</h2><p>Kelimeyi yaz, sonra <kbd>Boşluk</kbd> tuşuna bas. Yanlış olursa <kbd>Sil</kbd> ile düzelt.</p>${ayar.mod === 'sinif' ? `<p class="kod-buyuk">Yarış kodu <b>${kod}</b></p>` : ''}<button type="button" class="buyuk" id="basla">Hazırım</button></div></div></div>
    </div>`;
    Y.cv = sahne.querySelector('canvas'); Y.kEl = [...sahne.querySelectorAll('.kulvar')].map((el, i) => ({ el, img: el.querySelector('img'), m: el.querySelector('em'), x: L[i], yer: 0 }));
    klavyeCiz(); seritKur(); olcu(); ciz(0);
    $('basla').onclick = say; $('basla').focus({ preventScroll: true });
    const y = $('yaz'); y.addEventListener('input', yazildi); y.addEventListener('paste', (e) => e.preventDefault()); y.addEventListener('drop', (e) => e.preventDefault());
    y.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (Y.sonHal === 'yaris') { y.value += ' '; yazildi(); } } });
    y.addEventListener('blur', () => { if (Y && Y.sonHal === 'yaris') uyar('Yazmaya devam etmek için buraya tıkla.'); });
    sahne.querySelector('.yazi').addEventListener('click', () => { if (Y.sonHal === 'yaris') { y.focus(); uyar(''); } });
  }
  function uyar(m) { const u = sahne.querySelector('.uyari'); if (u && u.textContent !== m) u.textContent = m; }

  async function say() {
    if (!Y || Y.sonHal !== 'hazir') return; Y.sonHal = 'say'; const bu = Y;
    Ses.baslat(); const y = $('yaz'); y.value = ''; y.focus({ preventScroll: true });
    const p = sahne.querySelector('.perde'); p.classList.add('sayim');
    for (const n of [3, 2, 1]) { p.innerHTML = `<b>${n}</b>`; duyur(String(n)); Ses.geriSay(n); await new Promise((ok) => setTimeout(ok, 750)); if (Y !== bu || Y.sonHal !== 'say') return; }
    Ses.geriSay(0); p.innerHTML = '<b class="basla">Başla!</b>'; p.classList.add('cik'); setTimeout(() => p.remove(), 480);
    y.value = ''; y.focus({ preventScroll: true }); Y.kisi.izler = []; Y.t0 = performance.now(); Y.sonHal = 'yaris'; Y.saniye = Y.sure; kosu(true); isaretle(); Ses.muzikAc('yaris'); Y.kare = requestAnimationFrame(tik);
  }
  function kosu(b) { Y.kEl.forEach((q) => { q.img.src = resim(q.x.robot, b ? 'yuruyor' : 'idle_side'); q.el.classList.toggle('kosuyor', b); }); }

  // ---------------------------------------------------------------- yazı
  const kapaklar = (w) => [...w].map((h) => tus(h)).join('');
  function seritKur() {
    const k = Y.kisi, s = sahne.querySelector('.serit');
    s.innerHTML = k.kelimeler.slice(0, 9).map((w, i) => `<span class="kelime${i ? '' : ' simdi'}" style="--u:${w.length}">${kapaklar(w)}</span>`).join('');
  }
  function kelimeGec() {
    const s = sahne.querySelector('.serit'), k = Y.kisi, eski = s.querySelector('.simdi'), yeni = eski.nextElementSibling;
    const once = yeni.getBoundingClientRect().left; const onceki = s.querySelector('.gecti'); if (onceki) onceki.remove();
    eski.className = 'kelime gecti'; yeni.classList.add('simdi');
    s.insertAdjacentHTML('beforeend', `<span class="kelime" style="--u:${k.kelimeler[k.dogru + 8].length}">${kapaklar(k.kelimeler[k.dogru + 8])}</span>`);
    if (!sakin) { const d = once - yeni.getBoundingClientRect().left; s.getAnimations().forEach((a) => a.cancel()); s.animate([{ transform: `translateX(${d}px)` }, { transform: 'none' }], { duration: 170, easing: 'cubic-bezier(.2,.8,.3,1)' }); }
  }
  function yazildi() {
    const y = $('yaz'), k = Y.kisi; if (Y.sonHal !== 'yaris') { y.value = ''; return; }
    if (performance.now() - Y.t0 >= Y.sure * 1000) { bitir(); return; }
    const w = k.kelimeler[k.dogru], onceki = Y.yazi; let v = kucult(y.value), bos = /\s/.test(v); v = v.replace(/\s/g, '').slice(0, w.length);
    // yeni basılan harfleri say
    if (v.length > onceki.length) for (let i = onceki.length; i < v.length; i++) { k.vurus++; const h = w[i], o = k.harf[h] || (k.harf[h] = [0, 0]); o[0]++; if (v[i] !== h) { k.yanlis++; o[1]++; Ses.takildi(); } else Ses.tus(); }
    if (bos && v === w) {
      k.vurus++; k.dogru++; k.metre0 = (k.metre0 || 0) + w.length + 1; ilerle(k.metre0); Y.yazi = ''; y.value = ''; Ses.kelime(k.dogru); kelimeGec(); uyar(''); isaretle(); return;
    }
    if (bos) { const s = sahne.querySelector('.simdi'); if (v && !sakin) s.animate([{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'none' }], { duration: 200 }); if (v) { Ses.takildi(); if (w.startsWith(v)) uyar('Kelime daha bitmedi.'); } }
    Y.yazi = v; y.value = v;
    let d = 0; while (d < v.length && v[d] === w[d]) d++;
    ilerle((k.metre0 || 0) + d);
    [...sahne.querySelector('.simdi').children].forEach((t, i) => { t.className = `kap${i < v.length ? (v[i] === w[i] && i < d ? ' oldu' : ' olmadi') : i === v.length && d === v.length ? ' sirada' : ''}`; });
    uyar(d < v.length ? 'Yanlış harf. Sil tuşuna bas.' : d === w.length ? 'Şimdi Boşluk!' : ''); isaretle();
  }
  function ilerle(m) { const k = Y.kisi, t = performance.now() - Y.t0; while (k.izler.length < m) k.izler.push(t); k.metre = k.izler.length; }

  // ---------------------------------------------------------------- pist çizimi: her metre bir tuş
  function olcu() {
    if (!Y || !Y.cv) return; const r = Y.cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    Y.cv.width = Math.round(r.width * d); Y.cv.height = Math.round(r.height * d); Y.w = r.width; Y.h = r.height; Y.dpr = d; ciz(Y.sonT || 0);
  }
  const metreT = (x, t) => { if (x === Y.kisi) return x.metre; const a = x.izler; let i = 0, j = a.length; while (i < j) { const o = (i + j) >> 1; if (a[o] <= t) i = o + 1; else j = o; } return i; };
  function ciz(t) {
    const c = Y.cv.getContext('2d'), n = Y.kEl.length, h = Y.h / n, sol = Y.w < 821 ? 92 : 150, sag = 26, en = Y.w - sol - sag; let onde = 0; Y.sonT = t;
    Y.kEl.forEach((q) => { q.hedef = metreT(q.x, t); q.yer += (q.hedef - q.yer) * (sakin ? 1 : .16); onde = Math.max(onde, q.yer); });
    const ist = Math.max(60, onde / .84); Y.olcek += (ist - Y.olcek) * (sakin ? 1 : .08); const m = en / Y.olcek;
    c.setTransform(Y.dpr, 0, 0, Y.dpr, 0, 0); c.clearRect(0, 0, Y.w, Y.h);
    const adim = m >= 7 ? 1 : m >= 3.5 ? 2 : 5, b = adim * m, th = Math.min(26, h * .4);
    Y.kEl.forEach((q, i) => {
      const y = h * (i + 1) - th - Math.max(5, h * .1);
      for (let a = 0; a * adim < Y.olcek; a++) {
        const x = sol + a * b, dolu = (a + 1) * adim <= q.yer + .3, ara = Math.min(2, b * .16), g = Math.min(b - ara, Y.w - sag - x); if (g < 1) break;
        c.fillStyle = dolu ? 'rgba(3,40,44,.35)' : '#c9bea4'; c.beginPath(); c.roundRect(x, y + 4, g, th - 1, Math.min(5, g / 3)); c.fill();
        c.fillStyle = dolu ? q.x.renk : '#fffaf0'; c.beginPath(); c.roundRect(x, y + (dolu ? 3 : 0), g, th - 2, Math.min(5, g / 3)); c.fill();
      }
      const bx = sol + q.yer * m; q.img.style.transform = `translate(${bx}px, ${y - h * i + 7}px) translate(-50%, -100%)`; const mt = `${Math.round(q.hedef)} m`; if (q.m.textContent !== mt) q.m.textContent = mt;
    });
    // uzaklık işaretleri
    const isr = Y.olcek > 260 ? 100 : Y.olcek > 130 ? 50 : 25; c.font = "600 14px 'Baloo 2', sans-serif"; c.textAlign = 'center';
    for (let a = isr; a < Y.olcek * .98; a += isr) { const x = sol + a * m; c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x - 1, 16, 2, Y.h - 20); c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText(`${a} m`, x, 12); }
  }
  function tik() {
    if (!Y || Y.sonHal !== 'yaris') return; const t = performance.now() - Y.t0, kalan = Math.max(0, Math.ceil(Y.sure - t / 1000)), s = $('ky-sure');
    if (kalan !== Y.saniye) { Y.saniye = kalan; s.querySelector('b').textContent = sureYaz(kalan); if (kalan <= 5 && kalan > 0) Ses.geriSay(1); s.classList.toggle('son', kalan <= 10); }
    s.querySelector('i').style.width = `${Math.max(0, 100 - t / Y.sure / 10)}%`; ciz(t);
    if (t >= Y.sure * 1000) bitir(); else Y.kare = requestAnimationFrame(tik);
  }
  function dur() { if (Y) { cancelAnimationFrame(Y.kare); cancelAnimationFrame(Y.son); clearTimeout(Y.gec); Y.sonHal = 'dur'; } Y = null; Ses.muzikKapat(); }
  function bitir() {
    if (Y.sonHal !== 'yaris') return; const bu = Y; Y.sonHal = 'bitti'; Y.kisi.bitti = true; cancelAnimationFrame(Y.kare); $('ky-sure').querySelector('b').textContent = '0:00'; Ses.muzikKapat(); Ses.dur(); kosu(false); $('yaz').blur(); $('yaz').disabled = true; uyar('');
    const son = () => { if (Y !== bu || !Y.cv.isConnected) return; ciz(Y.sure * 1000); Y.son = requestAnimationFrame(son); }; son();
    sahne.querySelector('.yaris').insertAdjacentHTML('beforeend', '<div class="perde sayim"><b class="basla">Süre bitti!</b></div>'); duyur('Süre bitti');
    Y.gec = setTimeout(() => { if (Y !== bu) return; cancelAnimationFrame(Y.son); if (Y.no + 1 < Y.kisiler.length) ara(); else sonuc(); }, 1300);
  }

  // ---------------------------------------------------------------- sonuçlar
  const dogruluk = (k) => (k.vurus ? Math.round(100 * (k.vurus - k.yanlis) / k.vurus) : 0);
  const kelimeDk = (k) => Math.round(k.dogru * 60 / Y.sure);
  const siralama = (l) => [...l].sort((a, b) => b.metre - a.metre || a.yanlis - b.yanlis);
  function ara() {
    const k = Y.kisi, s = Y.kisiler[Y.no + 1], p = sahne.querySelector('.perde'); p.className = 'perde';
    p.innerHTML = `<div class="hazir"><img src="${resim(k.robot, 'emotion_celebrate')}" alt=""><div><h2>${kacis(k.ad)}: ${k.metre} metre!</h2><p>${k.dogru} kelime, yüzde ${dogruluk(k)} doğru vuruş. Sıradaki yarışçı <b>${kacis(s.ad)}</b>.</p><button type="button" class="buyuk" id="sonraki">Sırayı ver</button></div></div>`;
    $('sonraki').onclick = () => { Y.no++; pist(); }; $('sonraki').focus(); Ses.dogru();
  }
  function sonuc() {
    const cok = Y.kisiler.length > 1, k = Y.kisiler[0], l = siralama(Y.kisiler); let rekor = false;
    if (!Y.harfler) Y.kisiler.forEach((x) => { if (rekorEkle(x)) rekor = true; });
    govde.dataset.ekran = 'sonuc'; $('ky-klavye').hidden = $('ky-sure').hidden = true;
    const yer = (x) => 1 + l.filter((z) => z.metre > x.metre).length; // berabere kalanlar aynı basamakta
    const zor = Object.entries(k.harf).filter(([, [, y]]) => y).sort((a, b) => b[1][1] - a[1][1] || b[1][1] / b[1][0] - a[1][1] / a[1][0]).slice(0, 4).map(([h]) => h);
    const es = Y.rakip.find((x) => x.es), eskiRekor = Y.rakip.find((x) => !x.es);
    const soz = !k.metre ? 'Bu tur boş geçti. Bir daha dene!' : rekor ? 'Yeni rekor!' : eskiRekor ? `Rekora ${eskiRekor.izler.length - k.metre + 1} metre kaldı.` : es ? (k.metre >= es.izler.length ? `${es.ad} geride kaldı!` : `${es.ad} ile arada ${es.izler.length - k.metre} metre var.`) : 'Güzel yarıştın!';
    const sayi = (d, a) => `<div><b>${d}</b><span>${a}</span></div>`;
    if (cok) {
      const kursu = [l[1], l[0], l[2]].filter(Boolean);
      sahne.innerHTML = `<div class="sonuc coklu"><h1>${l[0].metre && l[1].metre === l[0].metre ? 'Berabere!' : l[0].metre ? `Kazanan: ${kacis(l[0].ad)}` : 'Kimse yola çıkmadı'}</h1>
        <div class="kursu">${kursu.map((x) => `<div class="basamak y${yer(x)}" style="--r:${x.renk}"><img src="${resim(x.robot, yer(x) === 1 ? 'emotion_celebrate' : 'emotion_happy')}" alt=""><b>${kacis(x.ad)}</b><span>${yer(x)}</span></div>`).join('')}</div>
        <div class="tablo"><table><thead><tr><th>Yarışçı</th><th>Metre</th><th>Kelime</th><th>Doğru vuruş</th></tr></thead><tbody>${l.map((x) => `<tr><td><i style="background:${x.renk}"></i>${yer(x)}. ${kacis(x.ad)}</td><td>${x.metre}</td><td>${x.dogru}</td><td>%${dogruluk(x)}</td></tr>`).join('')}</tbody></table></div>
        <div class="dugmeler"><button type="button" class="buyuk" id="yine">Yeniden yarış</button><button type="button" class="ikinci" id="ayarlar">Ayarları değiştir</button></div></div>`;
    } else {
      sahne.innerHTML = `<div class="sonuc tek"><div class="kutla"><img src="${resim(k.robot, k.metre ? 'emotion_celebrate' : 'emotion_thinking')}" alt=""></div><div>
        ${ayar.mod === 'sinif' ? `<p class="kod-buyuk">${kacis(k.ad)}, yarış kodu <b>${kod}</b></p>` : ''}<h1><b>${k.metre}</b> metre</h1><p class="soz">${soz}</p>
        <div class="sayilar">${sayi(k.dogru, 'kelime')}${sayi(kelimeDk(k), 'kelime, dakikada')}${sayi(`%${dogruluk(k)}`, 'doğru vuruş')}</div>
        ${zor.length ? `<div class="zorlar"><span>Seni en çok zorlayan harfler</span>${zor.map((h) => tus(h)).join('')}${ayar.mod === 'tek' ? '<button type="button" class="ikinci" id="calis">Bu harflerle yarış</button>' : ''}</div>` : k.metre ? '<p class="soz2">Hiç yanlış harfe basmadın. Harika!</p>' : ''}
        <div class="dugmeler"><button type="button" class="buyuk" id="yine">${ayar.mod === 'sinif' ? 'Sonraki yarış' : 'Yeniden yarış'}</button><button type="button" class="ikinci" id="ayarlar">Ayarları değiştir</button></div></div></div>`;
      if ($('calis')) $('calis').onclick = () => yarisKur(zor);
    }
    // Sınıfta herkes "Sonraki yarış"a basınca bütün bilgisayarlar aynı yeni koda geçer
    $('yine').onclick = () => { if (ayar.mod === 'sinif') { const c = kodCoz(kod); kod = kodYap(c.n + 137, c.seviye, c.sure); } yarisKur(); };
    $('ayarlar').onclick = giris; $('yine').focus({ preventScroll: true });
    duyur(cok ? `Kazanan ${l[0].ad}, ${l[0].metre} metre` : `${k.metre} metre. ${soz}`);
    if (l[0].metre) { Ses.final(); if (cok || rekor || (es && k.metre >= es.izler.length)) konfeti(); }
  }

  // ---------------------------------------------------------------- üst düğmeler
  const SES = { a: '<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>', k: '<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/></svg>' };
  const sesCiz = () => { $('ky-ses').innerHTML = Ses.kapali ? SES.k : SES.a; $('ky-ses').setAttribute('aria-label', Ses.kapali ? 'Sesi aç' : 'Sesi kapat'); };
  const odakla = () => { if (Y && Y.sonHal === 'yaris') $('yaz').focus({ preventScroll: true }); };
  $('ky-ses').onclick = () => { Ses.sustur(!Ses.kapali); sesCiz(); odakla(); }; sesCiz();
  $('ky-tam').onclick = () => { const e = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (e.requestFullscreen) e.requestFullscreen().catch(() => {}); odakla(); };
  $('ky-klavye').onclick = () => { ayar.goster = !ayar.goster; sakla(); klavyeCiz(); olcu(); odakla(); };
  $('ky-geri').onclick = (e) => { if (govde.dataset.ekran !== 'giris') { e.preventDefault(); giris(); } };
  sahne.addEventListener('mousedown', (e) => { if (Y && Y.sonHal === 'yaris' && e.target.closest('.yaris')) e.preventDefault(); });
  sahne.addEventListener('click', (e) => { const q = e.target.closest('[data-qf]'); if (q) { ayar.klavye = q.dataset.qf; sakla(); klavyeCiz(); odakla(); } });
  document.addEventListener('keydown', (e) => { if (Y && Y.sonHal === 'yaris' && document.activeElement !== $('yaz') && e.key.length === 1 && !e.ctrlKey && !e.metaKey) { $('yaz').focus({ preventScroll: true }); uyar(''); } });
  addEventListener('resize', olcu); if (document.fonts) document.fonts.ready.then(olcu);
  Kodro.klavyeYarisi = { durum: () => Y, uret, kodYap, kodCoz };
  giris();
})();
