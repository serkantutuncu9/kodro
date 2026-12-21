// levels-oyun.js — 3. sınıf oyun üniteleri: Ünite 9 KODRO Koşu, Ünite 10 ORBİ Uçuş.
// Oyunu öğrenci, Ünite 1–8'de öğrendikleriyle sıfırdan kurar: hız, yükseklik,
// zıplama gücü, puan gibi şeyler kendi DEĞİŞKENLERİ; engelleri kaydırmak, yer
// çekimi, zıplamak kendi FONKSİYONLARI. Motor yalnız engelleri getirir,
// geçilen engeli sayar ve "engele değiyor mu?" sensörünü sağlar.
// Her bölüm bir öncekinin kodunun üstüne bir parça ekler (main.js taşır).
// Kontrol iki yönlüdür: doğru davranış görülmeli VE kısayollar geçmemeli.
(function (root) {
  const Kodro = (root.Kodro = root.Kodro || {});
  const Oyun = { simule: (...a) => (Kodro.Oyun || require('../game/oyun-motoru.js')).simule(...a) };

  // ---------- Blok parçaları (XML) ----------
  // Komut parçaları kapanış etiketi olmadan yazılır; zincir() alt alta bağlar.
  const VID = { 'hız': 'v_hiz', 'yükseklik': 'v_yuk', 'zıplama gücü': 'v_guc', 'süzülme gücü': 'v_guc', 'puan': 'v_puan', 'boy': 'v_boy', 'zaman': 'v_zaman', 'gün süresi': 'v_gun' };
  const zincir = (ic) => (ic.length ? ic[0] + (ic.length > 1 ? `<next>${zincir(ic.slice(1))}</next>` : '') + '</block>' : '');
  const sayi = (n) => `<block type="math_number"><field name="NUM">${n}</field></block>`;
  const al = (d) => `<block type="variables_get"><field name="VAR" id="${VID[d]}">${d}</field></block>`;
  const ayarla = (d, v) => `<block type="variables_set"><field name="VAR" id="${VID[d]}">${d}</field><value name="VALUE">${typeof v === 'number' ? sayi(v) : v}</value>`;
  const degistir = (d, v) => `<block type="math_change"><field name="VAR" id="${VID[d]}">${d}</field><value name="DELTA">${typeof v === 'number' ? sayi(v) : v}</value>`;
  const kars = (a, op, b) => `<block type="sayi_karsilastir"><field name="OP">${op}</field><value name="A">${a}</value><value name="B">${typeof b === 'number' ? sayi(b) : b}</value></block>`;
  const eger = (k, ic) => `<block type="eger_ise"><value name="COND">${k}</value><statement name="DO">${zincir(ic)}</statement>`;
  const egerD = (k, ic, ic2) => `<block type="eger_ise_degilse"><value name="COND">${k}</value><statement name="DO">${zincir(ic)}</statement><statement name="ELSE">${zincir(ic2)}</statement>`;
  const veya = (a, b) => `<block type="mantik_veya"><value name="A">${a}</value><value name="B">${b}</value></block>`;
  const cagir = (ad) => `<block type="procedures_callnoreturn"><mutation name="${ad}"></mutation>`;
  const herEngel = (ic) => `<block type="oy_her_engel"><statement name="DO">${zincir(ic)}</statement>`;
  const engelAzalt = (v) => `<block type="oy_engel_azalt"><value name="N">${v}</value>`;
  const rastgele = (a, b) => `<block type="oy_rastgele"><value name="A">${sayi(a)}</value><value name="B">${sayi(b)}</value></block>`;
  const P = {
    bitir: '<block type="oy_bitir">', degiyor: '<block type="oy_degiyor"></block>', basili: '<block type="oy_asagi_basili"></block>',
    kaldir: (n) => `<block type="oy_engel_kaldir"><value name="N">${sayi(n)}</value>`,
    boslukYuk: (v) => `<block type="oy_bosluk_yuk"><value name="N">${v}</value>`,
    iz: '<block type="oy_iz"><field name="AC">1</field>',
    gokyuzu: '<block type="oy_gokyuzu">', genislet: '<block type="oy_engel_genislet">',
    kaldirV: (v) => `<block type="oy_engel_kaldir"><value name="N">${v}</value>`,
    mesafe: (v) => `<block type="oy_mesafe"><value name="N">${v}</value>`,
  };

  // Şablon: değişkenler, olay blokları (sırayla) ve fonksiyon tanımları
  const SIRA = ['oy_olay_baslayinca', 'oy_olay_her_karede', 'oy_olay_bosluk', 'oy_olay_gecilince', 'oy_olay_yeni_engel'];
  function sablon({ olaylar, fonk, degisken }) {
    let y = 20;
    const blok = (bas, ic) => { const x = `${bas.replace('>', ` x="20" y="${y}">`)}${ic.length ? `<statement name="${bas.includes('procedures') ? 'STACK' : 'DO'}">${zincir(ic)}</statement>` : ''}`; y += 70 + Math.max(1, ic.length) * 34; return x; };
    const ev = SIRA.filter((t) => olaylar[t]).map((t) => blok(`<block type="${t}">`, olaylar[t] === true ? [] : olaylar[t]) + '</block>');
    const fn = Object.entries(fonk).map(([ad, ic]) => blok('<block type="procedures_defnoreturn">', ic === true ? [] : ic).replace('">', `"><field name="NAME">${ad}</field>`) + '</block>');
    const vars = `<variables>${degisken.map((d) => `<variable id="${VID[d]}">${d}</variable>`).join('')}</variables>`;
    return `<xml xmlns="https://developers.google.com/blockly/xml">${vars}${ev.join('')}${fn.join('')}</xml>`;
  }

  // ---------- Kontroller ----------
  // Her biri: (sim, bilgi) => null (geçti) | 'öğrenciye gösterilecek mesaj'.
  // sim(seçenek) oyunu ekransız oynatır; bilgi: derlenen koddaki fonksiyonlar.
  const OLUM = new Set();
  const olum = (t) => (OLUM.add(t), t); // "oyun bitti" türü: önce eski parçalara bakılır
  const OLAY_ADI = { herKare: 'her karede', bosluk: 'boşluğa basılınca', gecilince: 'engel geçilince', yeniEngel: 'yeni engel oluşunca', baslayinca: 'oyun başlayınca' };
  const sade = (t) => String(t).toLocaleLowerCase('tr').replace(/[çğıöşü]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' })[c]).replace(/[^a-z0-9]/g, '');
  // Fonksiyon tanımlı, dolu ve olayda (ya da oradan çağrılan bir fonksiyonda) çağrılıyor mu?
  function fonk(bilgi, ad, olay, yeni) {
    const f = (bilgi.fonksiyonlar || {})[sade(ad)], c = bilgi.cagrilar || {};
    if (!f) return yeni ? `"${ad}" adında bir fonksiyon oluştur: Fonksiyonlar kategorisindeki "fonksiyon" bloğunu sürükle, adını "${ad}" yap.` : `"${ad}" fonksiyonu kayboldu. "Baştan Başla" ile bölümü yeniden aç.`;
    if (!f.dolu) return `"${ad}" fonksiyonunun içi boş. İçine blokları koy.`;
    const ici = (c[olay] || []).concat(...(c[olay] || []).map((n) => c['fn:' + n] || []));
    if (!ici.includes(sade(ad))) return `"${ad}" fonksiyonunu yazdın ama hiç çağırmadın. Fonksiyonlar kategorisinden "${ad}" bloğunu "${OLAY_ADI[olay]}" içine koy.`;
    return null;
  }
  // Bir kez ayarlanması gereken değişkenler her karede (ya da başka olayda) yeniden ayarlanıyor mu?
  function tekSefer(bilgi) {
    const a = bilgi.ayarlar || {};
    for (const [d, ad] of [['hiz', 'hız'], ['puan', 'puan']]) {
      const olay = ['herKare', 'bosluk', 'gecilince', 'yeniEngel'].find((o) => (a[o] || []).includes(d));
      if (olay) return `"${ad} … ayarla" bloğu "${OLAY_ADI[olay]}" içinde! Orada ${ad} durmadan yeniden ayarlanır${d === 'hiz' ? ', oyun hiç hızlanamaz' : ', puan hep sıfırlanır'}. Bu bloğu "oyun başlayınca" içine taşı.`;
    }
    return null;
  }
  const enYuksek = (k, a, b) => Math.max(0, ...k.filter((s) => s.kare >= a && s.kare <= b).map((s) => s.y));
  const yerde = (k, a, b) => k.filter((s) => s.kare >= a && s.kare <= b).every((s) => Math.abs(s.y) < 0.01);
  const ikinciFark = (ys, a) => ((ys[a + 10] - ys[a + 5]) - (ys[a + 5] - ys[a])) / 25; // kare başına ivme
  // Hız yalnız engel geçilince ve birden çok kez artmalı
  function hizArtisi(sim, kare, ad) {
    const s = sim({ kare, girdi: 'oto' }), k = s.kayit, m = s.motor;
    if (m.hata) return m.hata;
    let artis = 0, bosuna = 0, enBuyuk = 0;
    for (let i = 1; i < k.length; i++) if (k[i].hiz !== k[i - 1].hiz) { enBuyuk = Math.max(enBuyuk, k[i].hiz - k[i - 1].hiz); if (k[i].gecilen !== k[i - 1].gecilen) artis++; else bosuna++; }
    if (bosuna) return `Hız ${ad} geçilmeden de değişiyor. "hızlan" fonksiyonunu yalnız "engel geçilince" içinde çağır.`;
    if (!artis) return 'Hız hiç artmıyor. "hızlan" fonksiyonunun içinde "hız … göre değiştir" bloğu olmalı.';
    if (k[k.length - 1].hiz <= k[0].hiz) return 'Hız artacağına azalıyor. Hızı artı bir sayı kadar değiştir.';
    if (enBuyuk > 1.5) return 'Hız bir anda çok artıyor. Her seferinde az artır (örneğin 0.5).';
    if (artis < 3) return `Hız yalnız bir iki kez arttı. Her ${ad} geçilince biraz artsın (sınırı çok küçük yapma).`;
    return null;
  }
  function hizSiniri(sim, kare, sinir, kim) {
    const s = sim({ kare, girdi: 'oto' }), m = s.motor, enCok = Math.max(...s.kayit.map((x) => x.hiz));
    if (m.hata) return m.hata;
    if (enCok > sinir + 0.6) return `Hız durmadan artıyor! "hızlan" fonksiyonunda hızı yalnız "eğer hız < ${sinir} ise" artır.`;
    const ek = { 5: '’e', 10: '’a', 14: '’e' }[sinir] || '’e';
    if (enCok < sinir - 2) return `Hız ${sinir}${ek} kadar artabilmeli. Karşılaştırmayı "hız < ${sinir}" yap.`;
    if (m.bitti) return olum(`${kim} bu hızda engellere yetişemedi. Hız sınırını biraz düşür.`);
    return null;
  }

  const KONTROL = {
    // ----- KODRO Koşu (yükseklik: yerden, 0 = yerde)
    hiz(sim, bilgi) {
      const t = tekSefer(bilgi);
      if (t) return t;
      const h = sim({ kare: 3 }).kayit.pop().hiz;
      if (!h) return 'Hız hâlâ 0. Değişkenler kategorisinden "hız … ayarla" bloğunu "oyun başlayınca" içine koy ve görevdeki sayıyı yaz.';
      if (h < 2 || h > 7) return `Hız ${h} oldu. Görevdeki sayıyı yaz: çok hızlı ya da çok yavaş olmasın.`;
      return null;
    },
    kaydir(sim, bilgi) {
      const f = fonk(bilgi, 'engelleri kaydır', 'herKare');
      if (f) return f;
      const s = sim({ kare: 900, girdi: 'oto' });
      if (s.motor.hata) return s.motor.hata;
      const k = s.kayit, ilk = k.find((x) => x.kare === 1), son = k.find((x) => x.kare === 15);
      if (!ilk || !son || ilk.ilkNo !== son.ilkNo) return 'Engeller hareket etmiyor.';
      const adim = (ilk.ilkX - son.ilkX) / 14, hiz = son.hiz;
      if (adim < -0.1) return 'Engeller sağa gidiyor. "engelin x’ini azalt" bloğuna artı bir sayı (hız) tak.';
      if (adim < 0.5) return 'Engeller kımıldamıyor. "engelleri kaydır" içinde: "her engel için" → "engelin x’ini (hız) azalt".';
      if (Math.abs(adim - hiz) > 0.6) return 'Engeller hız kadar kaymalı. "engelin x’ini azalt" bloğuna "hız" değişkenini tak.';
      if (s.motor.olusan < 3 && !s.motor.bitti) return 'Engeller ekrandan çıkınca yenisi gelmeli. Engeller sürekli kaymalı.';
      return null;
    },
    kyer(sim, bilgi) {
      const f = fonk(bilgi, 'yer çekimi', 'herKare');
      if (f) return f;
      const k = sim({ kare: 40 }).kayit, ys = k.map((x) => x.y), dus = ys.map((y) => -y);
      if (ys[30] > ys[0] + 1) return 'KODRO yukarı uçuyor! Zıplama gücünü eksi bir sayı kadar değiştir (-0.5).';
      if (ys[30] > ys[0] - 1) return 'KODRO düşmüyor. "yer çekimi" içinde "yükseklik"i "zıplama gücü" kadar değiştir.';
      const a = ikinciFark(dus, 5);
      if (a < 0.1) return 'KODRO hep aynı hızla iniyor. Önce "zıplama gücü"nü -0.5 değiştir, sonra "yükseklik"i "zıplama gücü" kadar değiştir.';
      if (a < 0.3) return 'KODRO çok yavaş düşüyor. Zıplama gücünü -0.5 değiştir.';
      if (a > 0.8) return 'KODRO çok hızlı düşüyor. Zıplama gücünü -0.5 değiştir.';
      return null;
    },
    yer(sim) {
      const k = sim({ kare: 200 }).kayit;
      if (k.slice(1).some((x) => x.y < -0.01)) return 'KODRO yerin içine giriyor! "yer çekimi"nin sonuna ekle: eğer yükseklik < 0 ise "yükseklik 0 ayarla" ve "zıplama gücü 0 ayarla".';
      if (Math.abs(k[k.length - 1].y) > 0.01) return 'KODRO yere inmedi.';
      return null;
    },
    zipla(sim, bilgi) {
      const f = fonk(bilgi, 'zıpla', 'bosluk');
      if (f) return f;
      if (!yerde(sim({ kare: 160 }).kayit, 80, 160)) return 'KODRO sen basmadan zıplıyor. "zıpla" fonksiyonunu yalnız "boşluğa basılınca" içinde çağır.';
      const bir = sim({ kare: 200, girdi: (k) => k === 80 }), tepe = enYuksek(bir.kayit, 81, 200);
      if (tepe < 20) return 'Boşluğa basınca KODRO zıplamadı. "zıpla" içinde "zıplama gücü"nü 11 ayarla.';
      if (tepe < 60) return 'KODRO çok alçak zıplıyor. Zıplama gücünü 11 yap.';
      if (tepe > 250) return 'KODRO ekranın dışına zıplıyor! Zıplama gücünü 11 yap.';
      if (!yerde(bir.kayit, 190, 200)) return 'KODRO zıpladı ama yere inmedi.';
      const iki = enYuksek(sim({ kare: 200, girdi: (k) => k === 80 || k === 95 }).kayit, 81, 200);
      if (iki > tepe + 2) return 'KODRO havadayken de zıplayabiliyor. "zıpla"nın içine "eğer yükseklik = 0 ise" ekle: yalnız yerdeyken zıplasın.';
      return null;
    },
    carpma(sim) {
      const a = sim({ kare: 700 }).motor;
      if (a.hata) return a.hata;
      if (!a.bitti) return 'KODRO engele çarptı ama oyun bitmedi. "her karede" içine: eğer "engele değiyor mu?" ise "oyunu bitir".';
      if (!a.carpisti) return 'Oyun KODRO çarpmadan bitti. "oyunu bitir" yalnız "eğer engele değiyor mu? ise" içinde olmalı.';
      if (sim({ kare: 900, girdi: 'oto' }).motor.bitti) return olum('KODRO engellerin üstünden zıplarken de oyun bitti.');
      return null;
    },
    puan(sim, bilgi) {
      const t = tekSefer(bilgi);
      if (t) return t;
      const m = sim({ kare: 1200, girdi: 'oto' }).motor;
      if (m.hata) return m.hata;
      if (m.puan > m.gecilen) return `KODRO ${m.gecilen} engel geçti ama puan ${m.puan} oldu. "puan 1 göre değiştir" bloğu "engel geçilince" içinde olmalı.`;
      if (m.puan < 3 || m.puan < m.gecilen) return 'Engel geçilince puan artmıyor. "engel geçilince" içine "puan … 1 göre değiştir" koy.';
      return null;
    },
    hizlan: (sim, bilgi) => tekSefer(bilgi) || fonk(bilgi, 'hızlan', 'gecilince', true) || hizArtisi(sim, 2500, 'engel') || hizSiniri(sim, 5000, 10, 'KODRO'),
    egil(sim) {
      if (sim({ kare: 100 }).kayit.some((x) => x.boy < 70)) return 'KODRO sen basmadan eğiliyor. Boyu yalnız "aşağı ok basılı mı?" doğruyken 50 yap.';
      const k = sim({ kare: 90, basili: (n) => n >= 30 && n <= 60 }).kayit, b = (n) => k.find((x) => x.kare === n).boy;
      if (b(45) >= 70) return 'Aşağı ok basılıyken KODRO eğilmedi. "her karede": eğer "aşağı ok basılı mı?" ise "boy 50 ayarla".';
      if (b(80) < 90) return 'KODRO ayağa kalkınca boyu 100 olmalı. "değilse" kısmına "boy 100 ayarla" koy.';
      const o = sim({ kare: 1500, girdi: 'oto' }).motor;
      if (o.hata) return o.hata;
      if (o.bitti) return olum('KODRO havadan gelen engelin altından geçemedi.');
      return null;
    },
    ucur(sim) {
      const m = sim({ kare: 4000, girdi: 'oto' }).motor, oran = m.ucanSay / Math.max(1, m.olusan);
      if (m.hata) return m.hata;
      if (!m.ucanSay) return 'Hiç uçan engel yok. "yeni engel oluşunca" içine "yeni engeli 80 yukarı kaldır" koy.';
      if (oran > 0.75) return 'Bütün engeller uçuyor! "eğer rastgele sayı (1 ile 3 arası) = 1 ise" ile yalnız bazılarını kaldır.';
      if (oran < 0.1) return 'Uçan engel çok az. Rastgele sayının aralığını küçült.';
      if (m.bitti) return olum('KODRO engelleri geçemedi.');
      return null;
    },
    // Hız 8'i geçince her engel 2 puan (1 normal + 1 bonus)
    bonus(sim) {
      const s = sim({ kare: 5000, girdi: 'oto' }), k = s.kayit;
      if (s.motor.hata) return s.motor.hata;
      let yavas2 = 0, hizli1 = 0, hizli2 = 0, bos = 0, fazla = 0, kendi = 0;
      for (let i = 1; i < k.length; i++) {
        const d = k[i].puan - k[i - 1].puan;
        if (k[i].gecilen === k[i - 1].gecilen) { if (d) kendi++; continue; }
        const h = k[i - 1].hiz;
        if (d <= 0) bos++; else if (d > 2) fazla++;
        else if (h <= 7.9 && d === 2) yavas2++;
        else if (h > 8.05 && d === 1) hizli1++;
        else if (h > 8.05 && d === 2) hizli2++;
      }
      if (kendi) return 'Puan engel geçilmeden de artıyor. Puan blokları "engel geçilince" içinde olmalı.';
      if (bos) return 'Bazı engellerde puan artmıyor. "puan 1 göre değiştir" bloğu "engel geçilince" içinde kalmalı.';
      if (fazla) return 'Bir engel için çok fazla puan geliyor. Bonus yalnız 1 puan olmalı.';
      if (yavas2) return 'Hız düşükken de 2 puan geliyor. Bonus "eğer hız > 8 ise" bloğunun içinde olmalı.';
      if (!hizli2 || hizli1) return 'Hız 8’i geçince de puan 1 artıyor. "engel geçilince" içine "eğer hız > 8 ise puan 1 göre değiştir" ekle.';
      return null;
    },
    // ----- KODRO Ustalık
    gece(sim, bilgi) {
      const f = fonk(bilgi, 'gün döngüsü', 'herKare', true);
      if (f) return f;
      const a = sim({ kare: 8000, girdi: 'oto' }).motor, t = a.geceDegisim;
      if (a.hata) return a.hata;
      if (!t.length) return 'Gökyüzü hiç değişmiyor. "gün döngüsü" içinde: eğer zaman > gün süresi ise "gökyüzünü değiştir".';
      const ara = t.map((k, i) => k - (i ? t[i - 1] : 0));
      if (Math.min(...ara) < 200) return 'Gece ile gündüz çok sık değişiyor! Gökyüzünü değiştirdikten sonra "zaman 0 ayarla" ekle.';
      if (Math.max(...ara) > 3000) return 'Gece çok geç geliyor. "gün süresi" 600 ile 1200 arasında olsun.';
      if (t.length < 3 && !a.bitti) return 'Gece bir iki kez geldi, sonra durdu. Gökyüzünü her değiştirdiğinde zamanı 0 yap ki döngü sürsün.';
      const b = sim({ kare: 3000, girdi: 'oto', tohum: 99 }).motor.geceDegisim;
      if (b.length && b[0] === t[0]) return 'Gece her oyunda aynı anda geliyor. "oyun başlayınca" içinde "gün süresi"ni rastgele sayı (600 ile 1200 arası) yap.';
      if (a.bitti) return olum('KODRO engelleri geçemedi.');
      return null;
    },
    uyuk(sim) {
      const m = sim({ kare: 5000, girdi: 'oto' }).motor, A = m.ucanAltlar;
      if (m.hata) return m.hata;
      if (new Set(A.map(Math.round)).size < 3) return 'Uçan engellerin hepsi aynı yükseklikte. "yeni engeli … yukarı kaldır" bloğuna rastgele sayı (80 ile 110 arası) tak.';
      if (Math.min(...A) > 91) return 'Uçanların hepsi çok yüksek, KODRO hiç eğilmeden geçiyor. Rastgele sayı 80’den başlasın.';
      if (Math.max(...A) < 93) return 'Uçanların hepsi alçak. Rastgele sayı 110’a kadar çıksın: bazılarının altından KODRO ayakta geçsin.';
      if (m.bitti) return olum('KODRO uçan engelleri geçemedi.');
      return null;
    },
    cift(sim) {
      const m = sim({ kare: 5000, girdi: 'oto' }).motor, r = m.genisSay / Math.max(1, m.olusan);
      if (m.hata) return m.hata;
      if (!m.genisSay) return 'Hiç ikili engel yok. "yeni engel oluşunca" içine: eğer rastgele sayı (1 ile 4 arası) = 1 ise "yeni engeli iki kat genişlet".';
      if (r > 0.6) return 'Engellerin çoğu ikili! Rastgele sayıyla yalnız bazılarını genişlet.';
      if (m.bitti) return olum('KODRO ikili engelleri aşamadı.');
      return null;
    },
    mesafe(sim) {
      const m = sim({ kare: 6000, girdi: 'oto' }).motor, M = m.mesafeler;
      if (m.hata) return m.hata;
      if (!m.mesafeAyarli) return 'Engel arası hep aynı. "yeni engel oluşunca" içine "sonraki engel (rastgele 400 ile 900 arası) uzakta gelsin" koy.';
      if (m.mesafeAyarli < m.olusan * 0.8) return 'Mesafe bloğu her yeni engelde çalışmalı. Onu "eğer"in içine değil, doğrudan "yeni engel oluşunca" içine koy.';
      if (new Set(M).size < 4) return 'Engeller hep aynı uzaklıkta geliyor. Sayının yerine rastgele sayı (400 ile 900 arası) tak.';
      if (Math.max(...M) > 1400) return 'Engeller çok uzaktan geliyor, oyun sıkıcı olur. En çok 900 yeter.';
      if (m.bitti) return olum('KODRO bu engelleri geçemedi.');
      return null;
    },
    hiz14: (sim, bilgi) => tekSefer(bilgi) || fonk(bilgi, 'hızlan', 'gecilince') || hizArtisi(sim, 2500, 'engel') || hizSiniri(sim, 8000, 14, 'KODRO'),
    // ----- ORBİ Uçuş (y ekranda üstten aşağı; büyüdükçe ORBİ alçalır)
    uyer(sim, bilgi) {
      const f = fonk(bilgi, 'yer çekimi', 'herKare');
      if (f) return f;
      const ys = sim({ kare: 40 }).kayit.map((x) => x.y);
      if (ys[25] < ys[0] - 1) return 'ORBİ yukarı uçuyor! Süzülme gücünü eksi bir sayı kadar değiştir (-0.4).';
      if (ys[25] < ys[0] + 1) return 'ORBİ düşmüyor. "yer çekimi" içinde "yükseklik"i "süzülme gücü" kadar değiştir.';
      const a = ikinciFark(ys, 5);
      if (a < 0.1) return 'ORBİ hep aynı hızla iniyor. Önce "süzülme gücü"nü -0.4 değiştir, sonra "yükseklik"i "süzülme gücü" kadar değiştir.';
      if (a < 0.25 || a > 0.7) return 'ORBİ’nin düşüşü çok yavaş ya da çok hızlı. Süzülme gücünü -0.4 değiştir.';
      return null;
    },
    usuzul(sim, bilgi) {
      const f = fonk(bilgi, 'süzül', 'bosluk', true);
      if (f) return f;
      const bos = sim({ kare: 30 }).kayit;
      if (bos.some((x, i) => i && x.y < bos[i - 1].y - 0.01)) return 'ORBİ sen tıklamadan yükseliyor. "süzül"ü yalnız "boşluğa basılınca" içinde çağır.';
      const k = sim({ kare: 50, girdi: (n) => n === 20 }).kayit, y = (n) => k.find((x) => x.kare === n).y;
      if (y(32) > y(20) - 20) return 'Tıklayınca ORBİ yükselmedi. "süzül" içinde "süzülme gücü 7 ayarla".';
      if (y(32) < y(20) - 160) return 'ORBİ bir tıklamada çok yükseliyor. Süzülme gücünü 7 yap.';
      return null;
    },
    usinir(sim) {
      const a = sim({ kare: 220 }).motor;
      if (a.hata) return a.hata;
      if (!a.bitti) return 'ORBİ en alta düştü ama oyun bitmedi. "her karede": eğer yükseklik < 24 veya yükseklik > 376 ise oyunu bitir.';
      if (a.bitisOlayi !== 'herKare') return 'Sınır kontrolü "her karede" yapılmalı.';
      if (!sim({ kare: 220, girdi: 'yukari' }).motor.bitti) return 'ORBİ en üste çıktı ama oyun bitmedi. "veya" ile "yükseklik > 376" koşulunu da ekle.';
      if (sim({ kare: 1500, girdi: 'oto' }).motor.bitti) return olum('ORBİ güvenle uçarken oyun bitti. Sınırlar: yükseklik < 24 veya yükseklik > 376.');
      return null;
    },
    ucarp(sim) {
      const a = sim({ kare: 3000, girdi: 'duz' }).motor;
      if (a.hata) return a.hata;
      if (!a.bitti) return 'ORBİ kristal sütuna çarptı ama oyun bitmedi. "her karede": eğer "engele değiyor mu?" ise "oyunu bitir".';
      if (!a.carpisti) return 'Oyun ORBİ çarpmadan bitti. "oyunu bitir" yalnız "eğer engele değiyor mu? ise" içinde olmalı.';
      if (sim({ kare: 2400, girdi: 'oto' }).motor.bitti) return olum('ORBİ sütunlara çarpmadan uçarken de oyun bitti.');
      return null;
    },
    upuan(sim, bilgi) {
      const t = tekSefer(bilgi);
      if (t) return t;
      const b = sim({ kare: 2400, girdi: 'oto' }).motor;
      if (b.hata) return b.hata;
      if (b.puan > b.gecilen) return `ORBİ ${b.gecilen} sütun geçti ama puan ${b.puan} oldu. Puan bloğu "engel geçilince" içinde olmalı.`;
      if (b.puan < 3 || b.puan < b.gecilen) return 'Sütun geçilince puan artmıyor. "engel geçilince" içine "puan … 1 göre değiştir" koy.';
      return null;
    },
    urastgele(sim) {
      const m = sim({ kare: 2400, girdi: 'oto' }).motor, b = m.bosluklar;
      if (m.hata) return m.hata;
      if (m.titreme) return 'Boşluk, sütun oluştuktan sonra değişiyor. "boşluk yüksekliğini ayarla" bloğunu "yeni engel oluşunca" içine koy.';
      if (m.ayarliSay < m.olusan * 0.8) return 'Boşluklar hâlâ hazır desende. "yeni engel oluşunca" içinde boşluk yüksekliğini ayarla.';
      if (new Set(b).size < Math.max(3, b.length * 0.6)) return 'Sütunların boşlukları hep aynı yerde. Boşluk yüksekliğini "rastgele sayı" yap.';
      const pay = 170 / 2 + 15;
      if (b.some((y) => y < pay || y > 400 - pay)) return 'Bazı boşluklar ekranın dışına taşıyor. Rastgele sayıyı 140 ile 260 arasında seç.';
      if (m.bitti) return olum('Boşluklar birbirinden çok uzak, ORBİ yetişemiyor. Rastgele sayının aralığını daralt (140 ile 260).');
      return null;
    },
    uhizlan: (sim, bilgi) => tekSefer(bilgi) || fonk(bilgi, 'hızlan', 'gecilince', true) || hizArtisi(sim, 2400, 'sütun') || hizSiniri(sim, 5000, 5, 'ORBİ'),
    uiz(sim) {
      const m = sim({ kare: 1200, girdi: 'oto' }).motor;
      if (m.hata) return m.hata;
      if (!m.iz.length) return 'ORBİ iz bırakmıyor. "lazer izini aç" bloğunu "oyun başlayınca" içine koy.';
      if (m.bitti) return olum('ORBİ bu ayarlarla geçemiyor.');
      return null;
    },
  };

  // Bölümü kontrol et: {tamam, mesaj}
  Kodro.oyunKontrol = function (seviye, isleyiciler) {
    const sim = (o) => Oyun.simule(isleyiciler, { ...o, ayar: { tur: seviye.oyunTuru || 'kosu', ...(seviye.ayar || {}), ...(o.tohum ? { tohum: o.tohum } : {}) } });
    const bilgi = (isleyiciler && isleyiciler.bilgi) || {};
    // Önce bölümün yeni parçası. O parça oyunun bitmesiyle ilgili bir sorun
    // bulursa sebep çoğu zaman bozulan eski bir parçadır; onu söyle.
    const [yeni, ...eski] = seviye.kontroller;
    const ilk = KONTROL[yeni](sim, bilgi);
    let olumlu = null;
    for (const ad of (ilk && !OLUM.has(ilk)) ? [] : eski) {
      const m = KONTROL[ad](sim, bilgi);
      if (m && !OLUM.has(m)) return { tamam: false, mesaj: m, kontrol: ad };
      if (m && !olumlu) olumlu = { tamam: false, mesaj: m, kontrol: ad };
    }
    if (ilk) return { tamam: false, mesaj: ilk, kontrol: yeni };
    return olumlu || { tamam: true };
  };

  // ---------- Adım adım proje ----------
  // Her adım: hazir (bu adımda hazır gelen olay/fonksiyon), degisken (bu
  // adımda eklenen değişkenler), cozum (adımın örnek çözümü: sonraki
  // adımın başlangıcı), bloklar (araç kutusuna eklenenler), yeniKontrol.
  const ORTAK = ['degiskenler', 'math_number'];
  function adimlar(liste, ortak) {
    let kod = { olaylar: {}, fonk: {}, degisken: [] }, bloklar = [...ORTAK], sira = [];
    return liste.map((a, i) => {
      const h = a.hazir || {};
      const bas = { olaylar: { ...kod.olaylar, ...(h.olaylar || {}) }, fonk: { ...kod.fonk, ...(h.fonk || {}) }, degisken: [...new Set([...kod.degisken, ...(a.degisken || [])])] };
      Object.keys(h.olaylar || {}).forEach((o) => { if (kod.olaylar[o]) bas.olaylar[o] = kod.olaylar[o]; });
      bloklar = [...new Set([...bloklar, ...a.bloklar])];
      const eski = sira.filter((k) => !(a.cikar || []).includes(k));
      sira = [...eski, ...a.yeniKontrol];
      kod = { olaylar: { ...bas.olaylar, ...(a.cozum.olaylar || {}) }, fonk: { ...bas.fonk, ...(a.cozum.fonk || {}) }, degisken: bas.degisken };
      return { ...ortak(i + 1), adimAdim: true, temel: true, title: a.title, instruction: a.instruction, hints: a.hints, ayar: a.ayar, blokXml: a.blokXml,
        allowedBlocks: bloklar, sablonXml: sablon(bas), cozumXml: sablon(kod), kontroller: [...a.yeniKontrol, ...eski] };
    });
  }

  // ---------- Ünite 9: KODRO Koşu ----------
  const kaydirFonk = [herEngel([engelAzalt(al('hız'))])];
  const yerCekimi = (g, guc) => [degistir(guc, g), degistir('yükseklik', al(guc))];
  const yereBas = eger(kars(al('yükseklik'), 'LT', 0), [ayarla('yükseklik', 0), ayarla('zıplama gücü', 0)]);
  const hizlanK = [eger(kars(al('hız'), 'LT', 10), [degistir('hız', 0.5)])];
  const carp = eger(P.degiyor, [P.bitir]);
  const egilK = egerD(P.basili, [ayarla('boy', 50)], [ayarla('boy', 100)]);
  const kosuListesi = adimlar([
    { title: 'Hız değişkeni', degisken: ['hız', 'yükseklik'],
      hazir: { olaylar: { oy_olay_baslayinca: [ayarla('yükseklik', 120)], oy_olay_her_karede: true } },
      cozum: { olaylar: { oy_olay_baslayinca: [ayarla('yükseklik', 120), ayarla('hız', 4)] } },
      instruction: 'Kendi koşu oyununu sıfırdan kodlayacaksın! Oyunlar değişkenlerle çalışır. İlk adım: "oyun başlayınca" içine "hız … ayarla" bloğunu koy ve hızı 4 yap.',
      bloklar: [], yeniKontrol: ['hiz'],
      hints: ['Değişkenler kategorisini aç. "hız … ayarla" bloğunu "oyun başlayınca" içine sürükle.', 'Sayıyı 4 yap. Çalıştır’a basınca sol üstte "Hız: 4" yazar.', 'KODRO havada asılı duruyor mu? Merak etme, yer çekimini birazdan sen yazacaksın.'] },
    { title: 'Engelleri kaydır', hazir: { fonk: { 'engelleri kaydır': true } },
      cozum: { fonk: { 'engelleri kaydır': kaydirFonk }, olaylar: { oy_olay_her_karede: [cagir('engelleri kaydır')] } },
      instruction: '"engelleri kaydır" fonksiyonunun içini doldur: her engel için, engelin x’ini hız kadar azalt. Sonra fonksiyonu "her karede" içinde çağır.',
      bloklar: ['fonksiyonlar_sade', 'oy_her_engel', 'oy_engel_azalt'], yeniKontrol: ['kaydir'],
      hints: ['Oyun saniyede 60 kare çizer. Her karede engeller biraz sola kayarsa ileri koşuyormuş gibi görünür.', 'Engeller kategorisinden "her engel için" bloğunu fonksiyona koy, içine "engelin x’ini azalt" tak. Sayının yerine "hız" değişkenini koy.', 'Fonksiyonlar kategorisindeki "engelleri kaydır" bloğunu "her karede" içine koy. Fonksiyon çağrılmazsa hiç çalışmaz!'] },
    { title: 'Yer çekimi', degisken: ['zıplama gücü'], hazir: { fonk: { 'yer çekimi': true } },
      cozum: { fonk: { 'yer çekimi': yerCekimi(-0.5, 'zıplama gücü') }, olaylar: { oy_olay_her_karede: [cagir('engelleri kaydır'), cagir('yer çekimi')] } },
      instruction: 'KODRO havada asılı! "yer çekimi" fonksiyonunu yaz: zıplama gücünü -0.5 değiştir, sonra yüksekliği zıplama gücü kadar değiştir. Fonksiyonu "her karede" çağır.',
      bloklar: [], yeniKontrol: ['kyer'],
      hints: ['Yer çekimi her karede KODRO’yu biraz daha hızlı aşağı çeker. "zıplama gücü" bu hızı tutan değişken.', '1. "zıplama gücü -0.5 göre değiştir"  2. "yükseklik (zıplama gücü) göre değiştir". Sıra önemli!', '"yer çekimi" bloğunu "her karede" içine, "engelleri kaydır"ın altına koy.'] },
    { title: 'Yere bas', cozum: { fonk: { 'yer çekimi': [...yerCekimi(-0.5, 'zıplama gücü'), yereBas] } },
      instruction: 'KODRO yerin içine düşüyor! "yer çekimi"nin sonuna ekle: eğer yükseklik < 0 ise yüksekliği 0 ayarla ve zıplama gücünü 0 ayarla.',
      bloklar: ['eger_ise', 'sayi_karsilastir'], yeniKontrol: ['yer'],
      hints: ['Yükseklik 0 demek KODRO yerde demek. Sıfırın altı yerin içi!', 'Karar kategorisindeki "eğer … ise" bloğunu "yer çekimi"nin en altına koy. Soketine "yükseklik < 0" karşılaştırmasını tak.', '"eğer"in içine: "yükseklik 0 ayarla" ve "zıplama gücü 0 ayarla".'] },
    { title: 'Zıpla', hazir: { olaylar: { oy_olay_bosluk: true }, fonk: { 'zıpla': true } },
      cozum: { fonk: { 'zıpla': [eger(kars(al('yükseklik'), 'EQ', 0), [ayarla('zıplama gücü', 11)])] }, olaylar: { oy_olay_bosluk: [cagir('zıpla')] } },
      instruction: '"zıpla" fonksiyonunu yaz: eğer yükseklik = 0 ise (KODRO yerdeyse) zıplama gücünü 11 ayarla. Fonksiyonu "boşluğa basılınca" içinde çağır.',
      bloklar: [], yeniKontrol: ['zipla'],
      hints: ['Zıplamak = zıplama gücünü büyük bir sayı yapmak. Yer çekimi onu yavaş yavaş azaltır, KODRO önce yükselir sonra iner.', '"eğer yükseklik = 0 ise" olmazsa KODRO havada da zıplar, oyun çok kolaylaşır.', '"zıpla" bloğunu Fonksiyonlar’dan alıp "boşluğa basılınca" içine koy. Çalıştır’dan sonra boşlukla oyna.'] },
    { title: 'Çarpınca bitir', cozum: { olaylar: { oy_olay_her_karede: [cagir('engelleri kaydır'), cagir('yer çekimi'), carp] } },
      instruction: 'KODRO engellerin içinden geçiyor! "her karede" içine ekle: eğer "engele değiyor mu?" ise oyunu bitir.',
      bloklar: ['oy_degiyor', 'oy_bitir'], yeniKontrol: ['carpma'],
      hints: ['"engele değiyor mu?" bir sensör: KODRO bir engele değerse doğru olur.', 'Her karede kontrol etmeliyiz: "eğer … ise" bloğunu "her karede"nin en altına koy.', 'Sensörler’den "engele değiyor mu?" bloğunu sokete tak, içine "oyunu bitir" koy.'] },
    { title: 'Puan', degisken: ['puan'], hazir: { olaylar: { oy_olay_gecilince: true } },
      cozum: { olaylar: { oy_olay_baslayinca: [ayarla('yükseklik', 120), ayarla('hız', 4), ayarla('puan', 0)], oy_olay_gecilince: [degistir('puan', 1)] } },
      instruction: 'Oyunun hedefi olsun: yeni "puan" değişkenini kullan. Oyun başlayınca puan 0 olsun, her engel geçilince puan 1 artsın.',
      bloklar: [], yeniKontrol: ['puan'],
      hints: ['"oyun başlayınca" içine "puan 0 ayarla" koy.', '"engel geçilince" içine "puan 1 göre değiştir" koy.'] },
    { title: 'Hızlan', cozum: { fonk: { 'hızlan': hizlanK }, olaylar: { oy_olay_gecilince: [degistir('puan', 1), cagir('hızlan')] } },
      instruction: 'Bu sefer fonksiyonu sen oluştur! "hızlan" adında bir fonksiyon yap: eğer hız < 10 ise hızı 0.5 değiştir. Sonra onu "engel geçilince" içinde çağır.',
      bloklar: [], yeniKontrol: ['hizlan'],
      hints: ['Fonksiyonlar kategorisinden yeni bir fonksiyon bloğu sürükle, adına tıklayıp "hızlan" yaz.', 'İçine "eğer hız < 10 ise" koy, onun içine "hız 0.5 göre değiştir".', '"engel geçilince" içine, puanın altına "hızlan" bloğunu koy. Hız 10 olunca artmayı bırakır.'] },
    { title: 'Eğil', degisken: ['boy'], ayar: { ucan: true },
      cozum: { olaylar: { oy_olay_her_karede: [cagir('engelleri kaydır'), cagir('yer çekimi'), carp, egilK] } },
      instruction: 'Havadan engeller geliyor! "her karede" içine ekle: eğer "aşağı ok basılı mı?" ise boyu 50 ayarla, değilse boyu 100 ayarla.',
      bloklar: ['eger_ise_degilse', 'oy_asagi_basili'], yeniKontrol: ['egil'],
      hints: ['KODRO’nun boyu 100. Boyu 50 olursa eğilmiş olur ve havadaki engelin altından geçer.', 'Karar kategorisindeki "eğer … ise … değilse" bloğunu kullan. Sensörler’den "aşağı ok basılı mı?" tak.', 'Ok tuşunu bırakınca KODRO kalkmalı: "değilse" kısmına "boy 100 ayarla".'] },
    { title: 'Rastgele uçan engel', hazir: { olaylar: { oy_olay_yeni_engel: true } },
      cozum: { olaylar: { oy_olay_yeni_engel: [eger(kars(rastgele(1, 3), 'EQ', 1), [P.kaldir(80)])] } },
      instruction: 'Uçan engelleri artık sen yap: yeni engel oluşunca, eğer rastgele sayı (1 ile 3 arası) = 1 ise "yeni engeli 80 yukarı kaldır".',
      bloklar: ['oy_rastgele', 'oy_engel_kaldir'], yeniKontrol: ['ucur'],
      hints: ['Her yeni engel için zar at: "rastgele sayı 1 ile 3 arası".', '"eğer rastgele sayı = 1 ise" içine "yeni engeli 80 yukarı kaldır" koy. Engellerin üçte biri havada gelir.'] },
    { title: 'Hız bonusu', cozum: { olaylar: { oy_olay_gecilince: [degistir('puan', 1), eger(kars(al('hız'), 'GT', 8), [degistir('puan', 1)]), cagir('hızlan')] } },
      instruction: 'Oyunun oynanır hâle geldi! Şimdi bir ödül ekle: hız 8’i geçince her engel 2 puan getirsin. "engel geçilince" içine "eğer hız > 8 ise puan 1 göre değiştir" ekle.',
      bloklar: [], yeniKontrol: ['bonus'], cikar: ['puan'],
      hints: ['Bir "eğer" bloğu daha kullan. Karşılaştırmayı "hız > 8" yap.', 'Normal puan 1 + bonus 1 = 2 puan.', 'Bundan sonra Ustalık bölümleri geliyor: gece-gündüz, farklı engeller ve daha yüksek hız.'] },
    // ---- Ustalık: bildiklerini yaratıcı kullan
    { title: 'Gece ve gündüz', degisken: ['zaman', 'gün süresi'],
      cozum: { olaylar: { oy_olay_baslayinca: [ayarla('yükseklik', 120), ayarla('hız', 4), ayarla('puan', 0), ayarla('gün süresi', rastgele(600, 1200)), ayarla('zaman', 0)],
        oy_olay_her_karede: [cagir('engelleri kaydır'), cagir('yer çekimi'), carp, egilK, cagir('gün döngüsü')] },
      fonk: { 'gün döngüsü': [degistir('zaman', 1), eger(kars(al('zaman'), 'GT', al('gün süresi')), [P.gokyuzu, ayarla('zaman', 0)])] } },
      instruction: 'Gece ve gündüz sırayla gelsin, her oyunda farklı zamanda! "gün döngüsü" fonksiyonu yaz: zaman her karede 1 artsın; zaman "gün süresi"ni geçince gökyüzünü değiştir ve zamanı 0 yap.',
      bloklar: ['oy_gokyuzu'], yeniKontrol: ['gece'],
      hints: ['"oyun başlayınca" içine: "gün süresi"ni rastgele sayı (600 ile 1200 arası) ayarla, "zaman"ı 0 ayarla. Saniyede 60 kare var: 600 kare 10 saniye.', '"gün döngüsü" fonksiyonu: "zaman 1 göre değiştir", sonra "eğer zaman > gün süresi ise" içine "gökyüzünü değiştir" ve "zaman 0 ayarla".', '"gün döngüsü" bloğunu "her karede" içine koy. Zamanı 0 yapmazsan gökyüzü her karede değişir!'] },
    { title: 'Farklı yükseklikte uçanlar',
      cozum: { olaylar: { oy_olay_yeni_engel: [eger(kars(rastgele(1, 3), 'EQ', 1), [P.kaldirV(rastgele(80, 110))])] } },
      instruction: 'Uçan engeller hep aynı yükseklikte geliyor. "yeni engeli … yukarı kaldır" bloğuna 80 yerine rastgele sayı (80 ile 110 arası) tak. Bazılarına eğilmek gerekecek, bazılarına gerekmeyecek!',
      bloklar: [], yeniKontrol: ['uyuk'],
      hints: ['Matematik’teki "rastgele sayı" bloğunu 80’in yerine tak.', 'KODRO’nun boyu 100: yüksekten gelenin altından ayakta geçer, alçaktan gelende eğilmelisin. Oynarken iyi bak!'] },
    { title: 'İkili engel',
      cozum: { olaylar: { oy_olay_yeni_engel: [eger(kars(rastgele(1, 3), 'EQ', 1), [P.kaldirV(rastgele(80, 110))]), eger(kars(rastgele(1, 4), 'EQ', 1), [P.genislet])] } },
      instruction: 'Bazen yan yana iki engel gelsin: "yeni engel oluşunca" içine ekle: eğer rastgele sayı (1 ile 4 arası) = 1 ise "yeni engeli iki kat genişlet".',
      bloklar: ['oy_engel_genislet'], yeniKontrol: ['cift'],
      hints: ['Yeni bir "eğer" bloğu kullan; zar bu sefer 1 ile 4 arası.', 'İkili engel daha geniştir: biraz erken zıpla!'] },
    { title: 'Değişken mesafe',
      cozum: { olaylar: { oy_olay_yeni_engel: [eger(kars(rastgele(1, 3), 'EQ', 1), [P.kaldirV(rastgele(80, 110))]), eger(kars(rastgele(1, 4), 'EQ', 1), [P.genislet]), P.mesafe(rastgele(400, 900))] } },
      instruction: 'Engeller hep benzer aralıkla geliyor. "yeni engel oluşunca" içine "sonraki engel … uzakta gelsin" koy ve rastgele sayı (400 ile 900 arası) tak. Bazen art arda gelsinler!',
      bloklar: ['oy_mesafe'], yeniKontrol: ['mesafe'],
      hints: ['Engeller kategorisindeki "sonraki engel … uzakta gelsin" bloğunu "eğer"lerin altına koy (eğerin içine değil).', 'Merak etme: sayı çok küçük olsa da oyun, KODRO’nun inip yeniden zıplayacağı kadar yer bırakır. Ama hızlı tepki vermen gerekir!'] },
    { title: 'Süper hız', cozum: { fonk: { 'hızlan': [eger(kars(al('hız'), 'LT', 14), [degistir('hız', 0.5)])] } },
      instruction: 'Son adım, oyunun tamamlanıyor! Hız 10’da kalmasın: "hızlan" fonksiyonundaki sınırı 14 yap. Engeller hızlandıkça aralarını oyun kendisi açar.',
      bloklar: [], yeniKontrol: ['hiz14'], cikar: ['hizlan'],
      hints: ['"hızlan" fonksiyonundaki "hız < 10" karşılaştırmasında 10’u 14 yap.', 'Tebrikler! Gece-gündüz, uçanlar, ikili engeller ve süper hızıyla oyunun hazır. Rekorunu kır!'] },
  ], (no) => ({ id: `ders9-level${no}`, mode: 'oyun', character: 'kodro' }));

  // ---------- Ünite 10: ORBİ Uçuş ----------
  const sinirK = eger(veya(kars(al('yükseklik'), 'LT', 24), kars(al('yükseklik'), 'GT', 376)), [P.bitir]);
  const ucusListesi = adimlar([
    { title: 'Uzay aksın', degisken: ['hız', 'yükseklik'],
      hazir: { olaylar: { oy_olay_baslayinca: [ayarla('yükseklik', 200)], oy_olay_her_karede: true }, fonk: { 'engelleri kaydır': true } },
      cozum: { olaylar: { oy_olay_baslayinca: [ayarla('yükseklik', 200), ayarla('hız', 3)], oy_olay_her_karede: [cagir('engelleri kaydır')] }, fonk: { 'engelleri kaydır': kaydirFonk } },
      instruction: 'Şimdi uçuş oyununu kodla! KODRO Koşu’dan hatırla: oyun başlayınca hızı 3 ayarla, "engelleri kaydır" fonksiyonunu yaz ve "her karede" çağır.',
      bloklar: ['fonksiyonlar_sade', 'oy_her_engel', 'oy_engel_azalt'], yeniKontrol: ['hiz', 'kaydir'],
      hints: ['"oyun başlayınca" içine "hız 3 ayarla".', '"engelleri kaydır" içine: "her engel için" → "engelin x’ini (hız) azalt".', '"engelleri kaydır" bloğunu Fonksiyonlar’dan alıp "her karede" içine koy.'] },
    { title: 'Yer çekimi', degisken: ['süzülme gücü'], hazir: { fonk: { 'yer çekimi': true } },
      cozum: { fonk: { 'yer çekimi': yerCekimi(-0.4, 'süzülme gücü') }, olaylar: { oy_olay_her_karede: [cagir('engelleri kaydır'), cagir('yer çekimi')] } },
      instruction: 'ORBİ havada asılı. "yer çekimi" fonksiyonunu yaz: süzülme gücünü -0.4 değiştir, yüksekliği süzülme gücü kadar değiştir. "her karede" çağır.',
      bloklar: [], yeniKontrol: ['uyer'],
      hints: ['KODRO’nun yer çekiminin aynısı! Yalnız değişkenin adı "süzülme gücü".', '1. "süzülme gücü -0.4 göre değiştir"  2. "yükseklik (süzülme gücü) göre değiştir".'] },
    { title: 'Süzül', hazir: { olaylar: { oy_olay_bosluk: true } },
      cozum: { fonk: { 'süzül': [ayarla('süzülme gücü', 7)] }, olaylar: { oy_olay_bosluk: [cagir('süzül')] } },
      instruction: 'ORBİ düşüyor ama yükselemiyor. "süzül" adında bir fonksiyon oluştur: süzülme gücünü 7 ayarla. Onu "boşluğa basılınca" içinde çağır.',
      bloklar: [], yeniKontrol: ['usuzul'],
      hints: ['Fonksiyonlar’dan yeni bir fonksiyon sürükle, adını "süzül" yap.', 'İçine "süzülme gücü 7 ayarla" koy. KODRO’nun zıplamasına çok benziyor, ama ORBİ havada da süzülebilir.', '"süzül" bloğunu "boşluğa basılınca" içine koy, sonra tıklayarak uç.'] },
    { title: 'Ekran sınırları', cozum: { olaylar: { oy_olay_her_karede: [cagir('engelleri kaydır'), cagir('yer çekimi'), sinirK] } },
      instruction: 'ORBİ ekrandan kaçmasın: "her karede" içinde, eğer yükseklik < 24 veya yükseklik > 376 ise oyunu bitir.',
      bloklar: ['eger_ise', 'sayi_karsilastir', 'mantik_veya', 'oy_bitir'], yeniKontrol: ['usinir'],
      hints: ['Ekranın yüksekliği 400. ORBİ’nin yarısı 24. Yani 24’ün altı yer, 376’nın üstü tavan.', '"eğer" soketine "veya" tak. Bir yanına "yükseklik < 24", öbür yanına "yükseklik > 376".', '"eğer"in içine "oyunu bitir" koy.'] },
    { title: 'Çarpınca bitir', cozum: { olaylar: { oy_olay_her_karede: [cagir('engelleri kaydır'), cagir('yer çekimi'), sinirK, carp] } },
      instruction: 'ORBİ sütunların içinden geçiyor! "her karede" içine: eğer "engele değiyor mu?" ise oyunu bitir.',
      bloklar: ['oy_degiyor'], yeniKontrol: ['ucarp'],
      hints: ['KODRO’daki gibi: Sensörler’deki "engele değiyor mu?" bloğunu kullan.', '"eğer engele değiyor mu? ise oyunu bitir" bloğunu "her karede"nin en altına koy.'] },
    { title: 'Puan', degisken: ['puan'], hazir: { olaylar: { oy_olay_gecilince: true } },
      cozum: { olaylar: { oy_olay_baslayinca: [ayarla('yükseklik', 200), ayarla('hız', 3), ayarla('puan', 0)], oy_olay_gecilince: [degistir('puan', 1)] } },
      instruction: 'Geçilen her sütun puan getirsin: oyun başlayınca puan 0 olsun, engel geçilince puan 1 artsın.',
      bloklar: [], yeniKontrol: ['upuan'],
      hints: ['"oyun başlayınca" içine "puan 0 ayarla".', '"engel geçilince" içine "puan 1 göre değiştir".'] },
    { title: 'Rastgele boşluk', hazir: { olaylar: { oy_olay_yeni_engel: true } },
      cozum: { olaylar: { oy_olay_yeni_engel: [P.boslukYuk(rastgele(140, 260))] } },
      instruction: 'Boşluklar hep aynı sırayla geliyor. Yeni engel oluşunca boşluk yüksekliğini rastgele sayı (140 ile 260 arası) yap!',
      bloklar: ['oy_bosluk_yuk', 'oy_rastgele'], yeniKontrol: ['urastgele'],
      hints: ['Engeller’deki "boşluk yüksekliğini ayarla" bloğunu "yeni engel oluşunca" içine koy.', 'Sayının yerine Matematik’teki "rastgele sayı" bloğunu tak: 140 ile 260 arası.'] },
    { title: 'Hızlan', cozum: { fonk: { 'hızlan': [eger(kars(al('hız'), 'LT', 5), [degistir('hız', 0.2)])] }, olaylar: { oy_olay_gecilince: [degistir('puan', 1), cagir('hızlan')] } },
      instruction: '"hızlan" fonksiyonunu oluştur: eğer hız < 5 ise hızı 0.2 değiştir. Onu "engel geçilince" içinde çağır.',
      bloklar: [], yeniKontrol: ['uhizlan'],
      hints: ['KODRO’daki "hızlan" fonksiyonunu hatırla. Burada sınır 5, artış 0.2.', 'Fonksiyonu yazdıktan sonra "engel geçilince" içinde çağırmayı unutma.'] },
    { title: 'Lazer izi', cozum: { olaylar: { oy_olay_baslayinca: [ayarla('yükseklik', 200), ayarla('hız', 3), ayarla('puan', 0), P.iz] } },
      instruction: 'Son adım, oyunun tamamlanıyor! ORBİ uçarken lazer izi bıraksın: "lazer izini aç" bloğunu "oyun başlayınca" içine koy. İstersen rengini de seç.',
      bloklar: ['oy_iz', 'oy_iz_renk'], yeniKontrol: ['uiz'],
      hints: ['Lazer kategorisindeki "lazer izini aç" bloğunu "oyun başlayınca" içine koy.', 'Oyun bitince ORBİ’nin bütün uçuş yolu ekranda çizilir.', 'Tebrikler! Uçuş oyununu da sıfırdan kodladın.'] },
  ], (no) => ({ id: `ders10-level${no}`, mode: 'oyun', character: 'orbi', oyunTuru: 'ucus' }));

  const kaydet = (no, liste) => { Kodro[`ders${no}Levels`] = Object.fromEntries(liste.map((l) => [l.id, l])); Kodro[`ders${no}Order`] = liste.map((l) => l.id); };
  kaydet(9, kosuListesi); kaydet(10, ucusListesi);
  const liste = [...kosuListesi, ...ucusListesi];
  if (typeof module !== 'undefined') module.exports = { liste, kosuListesi, ucusListesi, kontrol: Kodro.oyunKontrol, KONTROL };
})(typeof window !== 'undefined' ? window : globalThis);
