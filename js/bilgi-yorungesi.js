// bilgi-yorungesi.js — Bilgi Yörüngesi: A'dan Z'ye 28 harf, 28 soru, 300 saniye.
// Soru okunurken süre durur; okuma bitince yazma alanı açılır ve süre akar.
// Cevap doğru Türkçe harflerle, eksiksiz yazılır. Yeşil doğru, sarı pas, kırmızı yanlış.
(function () {
  const Ses = Kodro.EtkinlikSes, $ = (id) => document.getElementById(id), sahne = $('sahne'), govde = document.body;
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HARF = [...'ABCÇDEFGHIİJKLMNOÖPRSŞTUÜVYZ'], SURE = 300, PAS = 3, SURUM = document.currentScript.src.split('?')[1] || '';
  // Kod sırası sınıf yarışında kodun içine gireceği için değişmemeli
  const KATEGORI = [['cografya', 'Coğrafya'], ['tarih', 'Tarih'], ['bilim', 'Bilim ve Doğa'], ['dil', 'Dil ve Edebiyat'], ['sanat', 'Sanat, Müzik ve Sinema'], ['spor', 'Spor ve Oyunlar'], ['teknoloji', 'Teknoloji ve İcatlar'], ['yasam', 'Yaşam ve Kültür']];
  const SEVIYE = ['Kolay', 'Orta', 'Zor', 'Çok zor'];
  const SIMGE = {
    cografya: '<circle cx="24" cy="24" r="17"/><path d="M7 24h34M24 7c-11 11-11 23 0 34M24 7c11 11 11 23 0 34"/>',
    tarih: '<path d="M8 18 24 8l16 10zM8 40h32M13 18v18M24 18v18M35 18v18"/>',
    bilim: '<path d="M24 41V22M24 28C12 29 8 21 8 13c10 0 16 5 16 15zM24 24c0-9 6-14 16-14 0 9-5 15-16 14z"/>',
    dil: '<path d="M24 13C19 9 13 8 7 9v28c6-1 12 0 17 4 5-4 11-5 17-4V9c-6-1-12 0-17 4zM24 13v28"/>',
    sanat: '<path d="M18 35V11l20-4v24"/><circle cx="13" cy="35" r="5"/><circle cx="33" cy="31" r="5"/>',
    spor: '<path d="M15 8h18v12a9 9 0 0 1-18 0zM15 12H8c0 8 3 11 8 11M33 12h7c0 8-3 11-8 11M24 29v8M16 40h16"/>',
    teknoloji: '<path d="M24 6c8 5 10 13 8 22H16C14 19 16 11 24 6zM16 21l-7 8v7l7-5M32 21l7 8v7l-7-5M21 34l3 8 3-8"/><circle cx="24" cy="18" r="3.500"/>',
    yasam: '<path d="M10 20h24v10a10 10 0 0 1-10 10h-4a10 10 0 0 1-10-10zM34 23h3a5 5 0 0 1 0 10h-3M17 14c-3-3 3-4 0-8M26 14c-3-3 3-4 0-8"/>',
    tumu: '<circle cx="24" cy="24" r="7"/><ellipse cx="24" cy="24" rx="20" ry="9"/><ellipse cx="24" cy="24" rx="20" ry="9" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="20" ry="9" transform="rotate(120 24 24)"/>',
    ozel: '<path d="M8 14h18M36 14h4M8 24h4M22 24h18M8 34h14M32 34h8"/><circle cx="31" cy="14" r="5"/><circle cx="17" cy="24" r="5"/><circle cx="27" cy="34" r="5"/>',
  };
  const simge = (k) => `<svg viewBox="0 0 48 48" aria-hidden="true">${SIMGE[k]}</svg>`;
  const buyut = (m) => m.normalize('NFC').toLocaleUpperCase('tr').replace(/\s+/g, ' ').trim();
  const kacis = (m) => m.replace(/[&<>"']/g, (h) => `&#${h.charCodeAt(0)};`);
  const al = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) || v; } catch (_) { return v; } };
  const koy = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* gizli pencere */ } };
  const ayar = Object.assign({ kat: 'tumu', ozel: ['cografya', 'bilim'], seviye: 0 }, al('kodro_bilgi_ayar', {}));
  const duyur = (m) => { $('duyuru').textContent = m; };
  let O = null; // süren oyun
  // Puan: doğru 100 (seviyeyle çarpılır), yanlış −25, X −15, pas 0. Tur bitince süre payı:
  // kalan saniye × 10 × (doğru / soru sayısı). Oran olmasa bütün sorulara X basan en çok puanı alırdı.
  const KAT = [1, 1.25, 1.5, 2], DOGRU = 100, YANLIS = -25, GEC = -15, SANIYE = 10, TAM = 200;
  // Seri: üst üste doğrular. Şu basamaklarda seri × 10 puan gelir; yanlış, X ve pas seriyi bozar.
  // Sorular bitince hepsi doğruysa TAM puanı eklenir (paslanıp sonra bilinen de doğru sayılır).
  const SERI = [3, 5, 7, 10, 14, 18, 23, 28];
  const surePuani = (sn, dogru, n) => Math.round(sn * SANIYE * (n ? dogru / n : 0));

  // ---------------------------------------------------------------- soru bankası
  // Satır: seviye|soru|cevap/başka doğru cevap|harf (harf yalnız "içinde geçen" sorularda yazılır)
  const banka = {};
  Kodro.bilgi = (kat, metin) => {
    const l = banka[kat] || (banka[kat] = {});
    metin.trim().split('\n').forEach((s) => {
      const [sv, soru, cev, h] = s.split('|'); if (!cev) return;
      const cevap = cev.split('/'), harf = h || ({ Â: 'A', Î: 'İ', Û: 'U' }[buyut(cevap[0])[0]] || buyut(cevap[0])[0]), a = harf + sv;
      (l[a] || (l[a] = [])).push({ soru, cevap, harf, icinde: !!h, kat, sv: +sv });
    });
  };
  const yukle = (kat) => (banka[kat] ? Promise.resolve() : new Promise((tamam, hata) => {
    const s = document.createElement('script'); s.src = `./js/data/bilgi/${kat}.js?${SURUM}`; s.onload = tamam; s.onerror = hata; document.head.appendChild(s);
  }));
  const karistir = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const iz = (m) => { let h = 5381; for (let i = 0; i < m.length; i++) h = ((h * 33) ^ m.charCodeAt(i)) >>> 0; return h.toString(36); };
  // Son çıkan sorular hatırlanır ve en sona atılır. Kategoriler sırayla gelir;
  // sıradaki kategoride o harf yoksa öbürüne, hiçbirinde yoksa en yakın seviyeye bakılır.
  function sec(katlar, sv) {
    const son = al('kodro_bilgi_son', []), yer = new Map(son.map((x, i) => [x, i])), cevaplar = new Set(); let sira = [];
    const liste = HARF.map((harf) => {
      if (!sira.length) sira = karistir(katlar);
      for (const s of [0, -1, 1, -2, 2, -3, 3].map((d) => sv + d).filter((x) => x >= 0 && x < 4)) {
        const dolu = [...sira, ...karistir(katlar.filter((k) => !sira.includes(k)))].filter((k) => (banka[k][harf + s] || []).length);
        for (const k of dolu) {
          const aday = karistir(banka[k][harf + s]).filter((q) => !cevaplar.has(q.cevap[0])).sort((a, b) => (yer.has(iz(a.soru)) ? yer.get(iz(a.soru)) : -1) - (yer.has(iz(b.soru)) ? yer.get(iz(b.soru)) : -1));
          const q = aday[0]; if (!q || (yer.has(iz(q.soru)) && dolu.indexOf(k) < dolu.length - 1)) continue;
          sira = sira.filter((x) => x !== k); cevaplar.add(q.cevap[0]); return q;
        }
      }
      return null;
    });
    const yeni = liste.filter(Boolean).map((q) => iz(q.soru)), kume = new Set(yeni);
    koy('kodro_bilgi_son', [...son.filter((x) => !kume.has(x)), ...yeni].slice(-4000));
    return liste;
  }

  // ---------------------------------------------------------------- giriş
  function giris() {
    dur(); govde.dataset.ekran = 'giris';
    const ozel = ayar.kat === 'ozel';
    sahne.innerHTML = `<form class="giris" autocomplete="off">
      <div class="giris-ad"><h1>Bilgi Yörüngesi</h1><p>A’dan Z’ye 28 harf, 28 soru. Cevabı yaz, yörüngeyi yeşile boya!</p><img src="./assets/orbi/emotion_happy.svg" alt="" /></div>
      <fieldset class="katlar ${ozel ? 'ozel' : ''}"><legend>Kategori</legend><div>
        ${KATEGORI.map(([k, ad]) => `<label data-k="${k}"><input type="${ozel ? 'checkbox' : 'radio'}" name="kat" value="${k}" ${(ozel ? ayar.ozel.includes(k) : ayar.kat === k) ? 'checked' : ''}><span>${simge(k)}<b>${ad}</b></span></label>`).join('')}
      </div><div class="genis">
        <label data-k="tumu"><input type="radio" name="genel" value="tumu" ${ayar.kat === 'tumu' ? 'checked' : ''}><span>${simge('tumu')}<b>Tümü</b><i>8 kategori karışık</i></span></label>
        <label data-k="ozel"><input type="radio" name="genel" value="ozel" ${ozel ? 'checked' : ''}><span>${simge('ozel')}<b>Özel</b><i>${ozel ? 'Yukarıdan istediklerini seç' : 'Kendi karışımını yap'}</i></span></label>
      </div></fieldset>
      <fieldset class="seviyeler"><legend>Seviye</legend><div>${SEVIYE.map((s, i) => `<label><input type="radio" name="seviye" value="${i}" ${ayar.seviye === i ? 'checked' : ''}><span><u aria-hidden="true">${'<s></s>'.repeat(i + 1)}</u>${s}</span></label>`).join('')}</div></fieldset>
      <div class="giris-alt"><p id="ozet"></p><button class="buyuk" type="submit">Yörüngeye çık</button></div>
    </form>`;
    const f = sahne.querySelector('form'), ozet = () => {
      const n = ayar.kat === 'ozel' ? ayar.ozel.length : 1;
      $('ozet').textContent = n ? `${ayar.kat === 'tumu' ? 'Tümü' : ayar.kat === 'ozel' ? ayar.ozel.map((k) => KATEGORI.find((x) => x[0] === k)[1]).join(' + ') : KATEGORI.find((x) => x[0] === ayar.kat)[1]}. ${SURE} saniye, ${PAS} pas hakkı.` : 'En az bir kategori seç.';
      f.querySelector('.buyuk').disabled = !n;
    };
    f.onchange = (e) => {
      const { name, value } = e.target;
      if (name === 'genel') { ayar.kat = value; koy('kodro_bilgi_ayar', ayar); giris(); sahne.querySelector(`[value=${value}]`).focus(); return; }
      if (name === 'seviye') ayar.seviye = +value;
      if (name === 'kat') { if (ayar.kat === 'ozel') ayar.ozel = [...f.querySelectorAll('[name=kat]:checked')].map((x) => x.value); else { ayar.kat = value; f.querySelectorAll('[name=genel]').forEach((x) => { x.checked = false; }); } }
      koy('kodro_bilgi_ayar', ayar); ozet();
    };
    f.onsubmit = (e) => { e.preventDefault(); basla(); };
    ozet();
  }

  // ---------------------------------------------------------------- oyun
  const katlar = () => (ayar.kat === 'tumu' ? KATEGORI.map((x) => x[0]) : ayar.kat === 'ozel' ? ayar.ozel : [ayar.kat]);
  async function basla() {
    Ses.baslat();
    const l = katlar(); sahne.querySelector('.buyuk').disabled = true;
    try { await Promise.all(l.map(yukle)); } catch (_) { $('ozet').textContent = 'Sorular yüklenemedi. Sayfayı yenileyip tekrar dene.'; sahne.querySelector('.buyuk').disabled = false; return; }
    const sorular = sec(l, ayar.seviye);
    O = { sorular, durum: sorular.map((q) => (q ? '' : 'yok')), cevap: [], i: -1, tur: 1, pas: PAS, kalan: SURE * 1000, puan: 0, seri: 0, seriP: 0, arti: 0, eksiY: 0, eksiX: 0, seviye: ayar.seviye, akiyor: false, son: 0, no: 0 };
    govde.dataset.ekran = 'oyun'; ciz(); siradaki(); O.kare = requestAnimationFrame(akis);
  }
  const aci = (i) => (i / HARF.length) * Math.PI * 2 - Math.PI / 2;
  const halka = () => `<svg class="yol" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42"/><circle class="s0" cx="50" cy="50" r="28.500"/><circle class="s1" cx="50" cy="50" r="28.500" pathLength="100"/></svg>
    ${HARF.map((h, i) => `<b class="harf ${O.durum[i]}" data-i="${i}" style="left:${50 + 42 * Math.cos(aci(i))}%;top:${50 + 42 * Math.sin(aci(i))}%">${h}</b>`).join('')}`;
  function ciz() {
    sahne.innerHTML = `<div class="oyun"><div class="halka">${halka()}<div class="orta"><img class="orbi" id="orbi" src="./assets/orbi/emotion_happy.svg" alt="" /><strong id="sure" role="timer">${SURE}</strong><span id="sure-alt">saniye</span></div></div>
      <section class="soru" id="soru"><p class="kat"></p>
      <div class="ne"><b></b><span>ile başlıyor</span></div>
      <h2></h2>
      <form class="yaz" autocomplete="off"><div class="bekle"><i></i><i></i><i></i><span>Soruyu dinle</span></div><input id="cevap" type="text" aria-label="Cevabını yaz" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="send" maxlength="40" /><button type="submit" class="gonder" aria-label="Cevabı gönder"><svg viewBox="0 0 24 24"><path d="M5 12h13M12 5l7 7-7 7"/></svg></button></form>
      <div class="alt"><div class="tus"><span class="hak" aria-hidden="true"><i></i><i></i><i></i></span><button type="button" id="pas">Pas</button></div><div class="tus"><button type="button" id="bilmem" aria-label="Bilmiyorum" title="Bilmiyorum"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><p class="not"></p></div></section></div>`;
    sahne.querySelector('.alt').onpointerdown = sahne.querySelector('.gonder').onpointerdown = (e) => e.preventDefault(); // odak kutuda kalsın
    sahne.querySelector('.alt').onmousedown = sahne.querySelector('.gonder').onmousedown = (e) => e.preventDefault();
    $('cevap').focus(); boyut();
  }
  // Görünen alan: telefonda adres çubuğu ve klavye çıkınca kalan yüksekliğe göre düzen seçilir
  function boyut() {
    const v = window.visualViewport, yakin = v && v.scale > 1.05, w = innerWidth, h = Math.round(v && !yakin ? v.height : innerHeight), k = document.documentElement.style;
    k.setProperty('--yuk', `${h}px`); k.setProperty('--ust', `${Math.round(v && !yakin ? v.offsetTop : 0)}px`);
    const dik = w <= h || w < 700, dar = w < 1000 && h < (dik ? 590 : 330);
    govde.classList.toggle('dik', dik && !dar); govde.classList.toggle('dar', dar); govde.classList.toggle('tek', dar && h < 335); govde.classList.toggle('basik', dar && h < 245); govde.classList.toggle('yatik', !dik && !dar && h < 520);
    if (dar) harfeKay();
  }
  function harfeKay() { const b = sahne.querySelector('.harf.simdi'), s = b && b.parentElement; if (b && govde.classList.contains('dar')) s.scrollTo({ left: b.offsetLeft - s.clientWidth / 2 + b.offsetWidth / 2, behavior: sakin ? 'auto' : 'smooth' }); }
  const boya = (i) => { const b = sahne.querySelector(`.harf[data-i="${i}"]`); if (b) b.className = `harf ${O.durum[i]}${i === O.i ? ' simdi' : ''}`; };
  // ORBİ saniyenin üstünde durur: beklerken hafif sallanır, doğruda dans eder, yanlışta üzülür
  function orbi(hal) { const o = $('orbi'); if (!o) return; o.src = `./assets/orbi/emotion_${hal}.svg`; o.className = 'orbi'; void o.offsetWidth; o.classList.add(hal); }
  function siradaki() {
    const o = O, eski = o.i; o.akiyor = false; o.no++;
    let i = o.i + 1; const uygun = (x) => (o.tur === 1 ? o.durum[x] === '' : o.durum[x] === 'pas');
    while (i < HARF.length && !uygun(i)) i++;
    if (i >= HARF.length) { if (o.tur === 1 && o.durum.includes('pas')) { o.tur = 2; o.i = -1; if (eski >= 0) boya(eski); return siradaki(); } return bitir(); }
    o.i = i; if (eski >= 0) boya(eski); boya(i);
    const q = o.sorular[i], no = o.no, h = HARF[i];
    const s = $('soru'); s.className = 'soru okunuyor';
    s.querySelector('.kat').innerHTML = `${simge(q.kat)}${KATEGORI.find((x) => x[0] === q.kat)[1]}<span class="puan"><b id="puan">${Math.max(0, o.puan)}</b> puan</span>`;
    s.querySelector('.ne b').textContent = h; s.querySelector('h2').textContent = q.soru; s.querySelector('h2').classList.toggle('uzun', q.soru.length > 60);
    s.querySelectorAll('.hak i').forEach((x, n) => { x.className = n < o.pas ? 'var' : ''; });
    $('pas').setAttribute('aria-label', `Pas, ${o.pas} hak kaldı`); $('pas').disabled = o.tur === 2 || !o.pas; $('cevap').value = ''; harfeKay();
    const g = $('cevap'), ac = () => { if (O !== o || o.no !== no || o.akiyor) return; if (window.speechSynthesis) speechSynthesis.cancel(); clearTimeout(o.bekle); $('soru').classList.remove('okunuyor'); o.akiyor = true; o.son = performance.now(); g.focus(); };
    o.ac = ac;
    g.oninput = () => { if (o.kilit) { g.value = buyut(q.cevap[0]); return; } if (!o.akiyor && g.value) ac(); const y = g.selectionStart, b = g.value.toLocaleUpperCase('tr'); if (b !== g.value) { g.value = b; g.setSelectionRange(y, y); } if (dogruMu(q, g.value)) sonuc(true); };
    sahne.querySelector('.yaz').onsubmit = (e) => { e.preventDefault(); if (o.akiyor && !o.kilit && g.value.trim()) sonuc(dogruMu(q, g.value), true); };
    $('pas').onclick = () => { if (o.no !== no || o.tur === 2 || !o.pas || o.kilit) return; o.pas--; o.seri = 0; o.durum[i] = 'pas'; Ses.birak(); duyur('Pas'); siradaki(); };
    $('bilmem').onclick = () => { if (!o.kilit) sonuc(false); };
    // Okuma: Türkçe ses varsa bitince, yoksa sorunun uzunluğu kadar bekleyip alan açılır
    const okuma = `${h}. ${q.soru}`, yedek = 1100 + q.soru.length * 55;
    const okundu = !Ses.kapali && Kodro.sesliOku && Kodro.sesliOku(okuma, false, { bitti: ac });
    o.bekle = setTimeout(ac, okundu ? 3500 + q.soru.length * 130 : yedek);
  }
  // Harfler tam aranır; yalnız şapka (â, î, û), yabancı aksan, kesme ve kısa çizgi gözetilmez, klavyede yazılması zor.
  const sade = (m) => buyut(m).replace(/[ÂÁÀÃÅÄ]/g, 'A').replace(/Î|Í/g, 'İ').replace(/Û|Ú/g, 'U').replace(/[ÉÈÊË]/g, 'E').replace(/[ÓÒÔÕ]/g, 'O').replace(/Ñ/g, 'N').replace(/['’‘`.,]/g, '').replace(/[-–]/g, ' ').replace(/\s+/g, ' ').trim();
  const dogruMu = (q, y) => q.cevap.some((c) => sade(c) === sade(y));
  function seriGoster(n, puan) {
    const e = document.createElement('div'); e.className = 'seri'; e.setAttribute('aria-hidden', 'true');
    e.innerHTML = `<b>${n}</b><span>doğru üst üste</span><strong>+${puan}</strong>`; sahne.querySelector('.halka').appendChild(e); setTimeout(() => e.remove(), 1700);
  }
  function sonuc(dogru, denedi) { // denedi: cevap yazıp gönderdi
    const o = O, q = o.sorular[o.i], i = o.i; if (o.kilit) return; o.kilit = true; o.akiyor = false; clearTimeout(o.bekle); if (window.speechSynthesis) speechSynthesis.cancel();
    const kazanc = dogru ? DOGRU * KAT[o.seviye] : denedi ? YANLIS : GEC; o.puan += kazanc; if (dogru) o.arti += kazanc; else o[denedi ? 'eksiY' : 'eksiX'] += kazanc; o.seri = dogru ? o.seri + 1 : 0;
    const bonus = SERI.includes(o.seri) ? o.seri * 10 : 0; if (bonus) { o.puan += bonus; o.seriP += bonus; seriGoster(o.seri, bonus); } $('puan').textContent = Math.max(0, o.puan);
    o.cevap[i] = $('cevap').value.trim(); o.durum[i] = dogru ? 'dogru' : 'yanlis'; boya(i);
    const s = $('soru'); s.classList.remove('okunuyor'); s.classList.add(dogru ? 'dogru' : 'yanlis'); $('cevap').value = buyut(q.cevap[0]);
    s.querySelector('.not').innerHTML = `${dogru ? `<b>+${kazanc}</b> Doğru!` : `<b class="eksi">−${-kazanc}</b> Doğru cevap bu.`}`;
    orbi(dogru ? 'celebrate' : 'sad'); duyur(dogru ? `Doğru${bonus ? `. ${o.seri} doğru üst üste, seri bonusu ${bonus} puan` : ''}` : `Yanlış. Doğru cevap: ${q.cevap[0]}`);
    if (bonus) Ses.dogru(); else if (dogru) Ses.kelime(o.durum.filter((x) => x === 'dogru').length); else Ses.yanlis();
    setTimeout(() => { if (O !== o) return; o.kilit = false; orbi(o.kalan <= 30000 ? 'surprised' : 'happy'); siradaki(); }, bonus ? 1600 : dogru ? 900 : 2200);
  }
  function akis(t) {
    const o = O; if (!o) return;
    if (o.akiyor) { const s = Math.min(250, t - o.son); if (s > 0) o.kalan -= s; o.son = t; }
    const sn = Math.max(0, Math.ceil(o.kalan / 1000)), e = $('sure');
    if (e && e.textContent !== String(sn)) { e.textContent = sn; sahne.querySelector('.halka').classList.toggle('az', sn <= 30); }
    const y = sahne.querySelector('.s1'); if (y) y.style.strokeDashoffset = 100 - (o.kalan / SURE / 10);
    sahne.querySelector('.halka')?.classList.toggle('durdu', !o.akiyor);
    if (o.kalan <= 0) return bitir();
    o.kare = requestAnimationFrame(akis);
  }
  function dur() { if (O) { cancelAnimationFrame(O.kare); clearTimeout(O.bekle); O = null; } if (window.speechSynthesis) speechSynthesis.cancel(); }

  // ---------------------------------------------------------------- sonuç
  function bitir() {
    const o = O; o.akiyor = false; o.i = -1; cancelAnimationFrame(o.kare); clearTimeout(o.bekle); if (window.speechSynthesis) speechSynthesis.cancel();
    const say = (d) => o.durum.filter((x) => x === d).length, d = say('dogru'), kalan = Math.max(0, Math.ceil(o.kalan / 1000)), n = o.sorular.filter(Boolean).length, sure = surePuani(kalan, d, n), tam = n > 0 && d === n ? TAM : 0, toplam = Math.max(0, o.puan + sure + tam);
    const kacan = HARF.map((h, i) => [h, i]).filter(([, i]) => o.sorular[i] && o.durum[i] !== 'dogru');
    govde.dataset.ekran = 'sonuc'; Ses[d >= n * .7 ? 'final' : 'dogru']();
    sahne.innerHTML = `<div class="oyun sonuc"><div class="halka">${halka()}<div class="orta"><strong>${toplam}</strong><span>puan</span></div></div>
      <section class="karne"><h2>${d === n ? 'Bütün yörünge yeşil!' : d >= n * .7 ? 'Harika bir tur!' : d >= n * .4 ? 'Güzel gidiyorsun!' : 'Her tur yeni bilgi!'}</h2>
      <p class="sayi"><span class="dogru">${d} doğru</span><span class="yanlis">${o.eksiY / YANLIS} yanlış</span><span class="yanlis">${o.eksiX / GEC} X</span><span class="pas">${say('pas')} pas</span><span>${kalan} sn kaldı</span></p>
      <dl class="hesap"><div><dt>Doğrular</dt><dd>+${o.arti}</dd></div><div><dt>Seri</dt><dd>+${o.seriP}</dd></div><div><dt>Yanlışlar</dt><dd>${o.eksiY ? '−' + -o.eksiY : 0}</dd></div><div><dt>X</dt><dd>${o.eksiX ? '−' + -o.eksiX : 0}</dd></div><div><dt>Süre payı</dt><dd>+${sure}</dd></div>${tam ? `<div class="tam"><dt>Hepsi doğru</dt><dd>+${tam}</dd></div>` : ''}</dl>
      ${kacan.length ? `<h3>Bir dahaki sefere bilirsin</h3><ul>${kacan.map(([h, i]) => `<li><b class="${o.durum[i]}">${h}</b><span>${kacis(o.sorular[i].soru)}</span><strong>${kacis(o.sorular[i].cevap[0])}</strong></li>`).join('')}</ul>` : ''}
      <div class="son-alt"><button type="button" class="buyuk" id="yine">Yeni tur</button><button type="button" class="ikinci" id="degis">Kategoriyi değiştir</button></div></section></div>`;
    O = null; if (document.activeElement) document.activeElement.blur(); $('yine').onclick = basla2; $('degis').onclick = giris;
  }
  function basla2() { giris(); basla(); }

  // ---------------------------------------------------------------- üst düğmeler
  addEventListener('resize', boyut); if (window.visualViewport) { visualViewport.addEventListener('resize', boyut); visualViewport.addEventListener('scroll', boyut); }
  addEventListener('keydown', (e) => {
    if (!O || O.kilit || O.akiyor || !O.ac) return; // bilen, okuma bitmeden yazmaya başlayabilir
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && /\p{L}/u.test(e.key)) O.ac(); // telefonda aynı işi oninput yapar
  });
  $('by-geri').onclick = (e) => { if (govde.dataset.ekran !== 'giris') { e.preventDefault(); giris(); } };
  const sesYaz = () => { const k = Ses.kapali; $('by-ses').classList.toggle('kapali', k); $('by-ses').setAttribute('aria-label', k ? 'Sesi aç' : 'Sesi kapat'); $('by-ses').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM17 9c1.500 2 1.500 4 0 6${k ? '' : 'M19.500 6.500c3 3.500 3 7.500 0 11'}"/></svg>`; };
  $('by-ses').onclick = () => { Ses.sustur(!Ses.kapali); sesYaz(); };
  $('by-tam').onclick = () => { const e = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (e.requestFullscreen) e.requestFullscreen().catch(() => {}); };
  addEventListener('pagehide', () => { if (window.speechSynthesis) speechSynthesis.cancel(); });
  sesYaz(); boyut(); giris();
  Kodro.bilgiYarisi = { surePuani, durum: () => O, siradaki, banka, sec, HARF, KATEGORI };
})();
