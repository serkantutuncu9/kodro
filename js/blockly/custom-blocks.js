// custom-blocks.js
// Tüm derslerde ortak kullanılan bloklar + karakter bazlı "başla" (hat) bloğu.
// "Başla" bloğu, algoritmanın her zaman bir başlangıç noktası olduğu fikrini
// somutlaştırıyor — Blockly'de bu tarz bloklara "hat block" denir (üstte
// bağlantı çentiği yok, yuvarlak kapak şeklinde, en tepede durur).

window.Kodro = window.Kodro || {};

// Okul öncesi ve 1. sınıfın yön blokları. Kodro.blokGorunumu 'ikon' ise
// (okul öncesi) bloklarda ve başlangıçta yazı olmaz, yalnız simge görünür.
const YON_BLOKLARI = {
  git_sag: ['right', 'sağa git', '#3f9fd8', 0],
  git_sol: ['left', 'sola git', '#9a6fd6', 180],
  git_yukari: ['up', 'yukarı git', '#3fae68', -90],
  git_asagi: ['down', 'aşağı git', '#ef8a3c', 90],
};
const simge = (ic) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60" width="120" height="120">${ic}</svg>`)}`;
const okSimgesi = (aci) => simge(`<path transform="rotate(${aci} 30 30)" d="M7 23H30V10L53 30 30 50V37H7Z" fill="#fff" stroke="#16223f" stroke-opacity=".35" stroke-width="3" stroke-linejoin="round"/>`);
// Küçükler için tekrar simgesi: birbirini kovalayan iki ok (dönen çember)
const tekrarSimgesi = simge('<g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M14 27A17 17 0 0 1 44 20"/><path d="M46 33A17 17 0 0 1 16 40"/></g><path d="M38 9L50 21 35 25Z" fill="#fff"/><path d="M22 51L10 39 25 35Z" fill="#fff"/>');
// Küçükler için "topla" sepeti: KODRO'nun yüzünü taşıyan toplama kapsülü
// (vizör, mavi gözler, parlayan ağız şeridi). tur verilirse sağ üstte o
// nesnenin resmi rozet olarak durur: hangi sepetin neyi topladığı görünür.
const sepetCiz = (tur) => {
  const K = '#16223f';
  const govde = `<ellipse cx="32" cy="60" rx="21" ry="3.2" fill="#000" opacity=".22"/>`
    + `<path d="M9 27H55L50.5 52Q49.5 58 43.5 58H20.5Q14.5 58 13.5 52Z" fill="url(#sg)" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>`
    + `<path d="M13 31H51L49.6 38H14.4Z" fill="#ffffff" opacity=".55"/>`
    + `<path d="M8 31Q1.5 33.5 4 40.5Q5.5 44 10.5 44" fill="none" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/>`
    + `<path d="M56 31Q62.5 33.5 60 40.5Q58.5 44 53.5 44" fill="none" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/>`
    + `<rect x="21" y="39" width="22" height="11" rx="5.5" fill="${K}"/>`
    + `<ellipse cx="27.5" cy="44.5" rx="2.6" ry="3" fill="#5fe3ff"/><ellipse cx="36.5" cy="44.5" rx="2.6" ry="3" fill="#5fe3ff"/>`
    + `<circle cx="28.3" cy="43.4" r=".9" fill="#fff"/><circle cx="37.3" cy="43.4" r=".9" fill="#fff"/>`
    + `<rect x="6" y="20" width="52" height="10" rx="5" fill="#f4f8fe" stroke="${K}" stroke-width="2.6"/>`
    + `<rect x="11" y="23.2" width="42" height="3.6" rx="1.8" fill="#35c8ff"/><rect x="11" y="23.2" width="16" height="3.6" rx="1.8" fill="#bff3ff"/>`
    + `<circle cx="50" cy="53" r="1.7" fill="#ff9a3c"/>`;
  const rozet = tur && Kodro.nesneSvg && Kodro.nesneSvg[tur]
    ? `<circle cx="64" cy="17" r="15.5" fill="#fff" stroke="${K}" stroke-width="2.4"/>`
      + Kodro.nesneSvg[tur].replace('<svg ', '<svg x="52" y="5" width="24" height="24" ')
    : `<path d="M32 3L34.6 9.4 41 12 34.6 14.6 32 21 29.4 14.6 23 12 29.4 9.4Z" fill="#fff" stroke="${K}" stroke-opacity=".4" stroke-width="1.4"/>`;
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${tur ? 80 : 64} 64" width="${tur ? 160 : 128}" height="128"><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9d8ee"/></linearGradient></defs>${govde}${rozet}</svg>`)}`;
};
const toplaSimgesi = sepetCiz();
Kodro.toplaSimgesi = toplaSimgesi;
Kodro.sepetSimgesi = (tur) => sepetCiz(tur);
// Ünite 8: her nesnenin kendi sepeti (blok adı: topla_<nesne>)
const SEPET_TURLERI = ['kristal', 'gem_ruby', 'gem_sapphire', 'gem_peridot', 'gem_diamond', 'cip'];
Kodro.sepetTurleri = SEPET_TURLERI;
const NESNE_ADI = { kristal: 'kristal', gem_ruby: 'kırmızı taş', gem_sapphire: 'mavi taş', gem_peridot: 'yeşil taş', gem_diamond: 'elmas', cip: 'çip' };
Kodro.nesneAdi = NESNE_ADI;
// 1. sınıf çizim (ORBİ): çiz = kalem ve arkasında düz çizgi, atla = kesik
// çizgili zıplama yayı, renk = yalnız renkli bir boya damlası. Yazı yok.
const cizSimgesi = simge('<path d="M7 51H38" stroke="#fff" stroke-width="7" stroke-linecap="round"/><g transform="rotate(-42 38 30)"><rect x="25" y="23" width="27" height="13" rx="3" fill="#fff" stroke="#16223f" stroke-opacity=".4" stroke-width="2.4"/><rect x="45" y="23" width="7" height="13" rx="2" fill="#ff9ab8"/><path d="M25 23L13 29.5 25 36Z" fill="#ffd9a0" stroke="#16223f" stroke-opacity=".4" stroke-width="2.4" stroke-linejoin="round"/><path d="M13 29.5L18 26.8V32.2Z" fill="#16223f"/></g>');
const atlaSimgesi = simge('<path d="M8 50Q29 0 49 42" fill="none" stroke="#fff" stroke-width="5.5" stroke-dasharray="7 6" stroke-linecap="round"/><path d="M40 39L52 47 54 33Z" fill="#fff"/><circle cx="8" cy="51" r="4" fill="#fff"/>');
const RENKLER = { kirmizi: ['#ff4d4f', 'kırmızı'], mavi: ['#2f8cff', 'mavi'], yesil: ['#22c55e', 'yeşil'], sari: ['#ffc400', 'sarı'] };
Kodro.cizimRenkleri = RENKLER;
const renkSimgesi = (r) => simge(`<path d="M30 5C30 5 11 28 11 38a19 19 0 0 0 38 0C49 28 30 5 30 5Z" fill="${r}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M20 37a10 10 0 0 0 6 10" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".75"/>`);
Kodro.cizSimgesi = cizSimgesi; Kodro.atlaSimgesi = atlaSimgesi; Kodro.renkSimgesi = renkSimgesi;
const baslaSimgesi = simge('<path d="M18 10L48 30 18 50Z" fill="#fff" stroke="#16223f" stroke-opacity=".35" stroke-width="3" stroke-linejoin="round"/>');

function registerCustomBlocks() {
  const ikonlu = Kodro.blokGorunumu === 'ikon';
  Object.entries(YON_BLOKLARI).forEach(([ad, [, yazi, renk, aci]]) => {
    Blockly.Blocks[ad] = {
      init: function () {
        const g = this.appendDummyInput(), b = ikonlu ? 40 : 20;
        g.appendField(new Blockly.FieldImage(okSimgesi(aci), b, b, yazi));
        if (ikonlu) g.appendField(new Blockly.FieldLabel('\u00a0\u00a0\u00a0')); else g.appendField(yazi);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(renk);
        this.setTooltip(yazi);
      },
    };
  });

  // 1. sınıf çizim blokları: çiz / atla (sonraki oklar çizer ya da çizmez) ve renkler
  const ikonBlok = (ad, resim, yazi, renk, ipucu) => {
    Blockly.Blocks[ad] = {
      init: function () {
        const g = this.appendDummyInput(), b = ikonlu ? 40 : 22;
        g.appendField(new Blockly.FieldImage(resim, b, b, yazi));
        if (ikonlu) g.appendField(new Blockly.FieldLabel('\u00a0\u00a0\u00a0')); else g.appendField(yazi);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(renk);
        this.setTooltip(ipucu);
      },
    };
  };
  ikonBlok('ciz_ok', cizSimgesi, 'çiz', '#13a88f', 'Bundan sonraki oklar çizgi çizer');
  ikonBlok('atla_ok', atlaSimgesi, 'atla', '#5f6f8f', 'Bundan sonraki oklar çizmeden gider');
  Object.entries(RENKLER).forEach(([k, [r, ad]]) => ikonBlok(`renk_${k}`, renkSimgesi(r), ad, '#3a4262', `Kalemin rengi ${ad} olur`));

  // Okul öncesi "topla": karakterin durduğu karodaki nesnelerden BİRİNİ alır
  Blockly.Blocks['topla_ok'] = {
    init: function () {
      const g = this.appendDummyInput(), b = ikonlu ? 40 : 22;
      g.appendField(new Blockly.FieldImage(toplaSimgesi, b, b, 'topla'));
      if (ikonlu) g.appendField(new Blockly.FieldLabel('\u00a0\u00a0\u00a0')); else g.appendField('topla');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#e8a020');
      this.setTooltip('Üstünde durduğun karodaki nesnelerden birini toplar');
    },
  };

  SEPET_TURLERI.forEach((tur) => {
    Blockly.Blocks[`topla_${tur}`] = {
      init: function () {
        const g = this.appendDummyInput(), b = ikonlu ? 48 : 24;
        g.appendField(new Blockly.FieldImage(sepetCiz(tur), b * 1.25, b, `${NESNE_ADI[tur]} topla`));
        if (ikonlu) g.appendField(new Blockly.FieldLabel('\u00a0')); else g.appendField(`${NESNE_ADI[tur]} topla`);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour('#e8a020');
        this.setTooltip(`Üstünde durduğun karodan bir ${NESNE_ADI[tur]} toplar`);
      },
    };
  });

  Blockly.Blocks['ileri_git'] = {
    init: function () {
      this.appendDummyInput().appendField('ileri git');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(160);
      this.setTooltip('Kodro\'yu baktığı yöne bir adım ilerletir');
    },
  };

  // Ders 8 - S6/S7: "geri git" — bir yan kola girip eşya topladıktan sonra
  // dönmeden AYNI yoldan geri çıkmak için (bkz. grid-engine.js moveBackward).
  Blockly.Blocks['geri_git'] = {
    init: function () {
      this.appendDummyInput().appendField('geri git');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(160);
      this.setTooltip('Kodro\'yu DÖNMEDEN, baktığı yönün tersine bir adım hareket ettirir');
    },
  };

  Blockly.Blocks['saga_don'] = {
    init: function () {
      this.appendDummyInput().appendField('sağa dön');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(210);
      this.setTooltip('Kodro\'yu saat yönünde 90 derece döndürür');
    },
  };

  Blockly.Blocks['sola_don'] = {
    init: function () {
      this.appendDummyInput().appendField('sola dön');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(210);
      this.setTooltip('Kodro\'yu saat yönünün tersine 90 derece döndürür');
    },
  };

  // Ders 2: Döngüler — içine konan blokları belirtilen sayı kadar tekrarlar.
  // ÖNEMLİ (Ders 7): TIMES eskiden sabit bir FieldNumber'dı — artık bir
  // DEĞER SOKETİ. Varsayılan olarak toolbox'ta bir "gölge" (shadow)
  // math_number(3) bloğuyla dolu geliyor — eski "sabit sayı yaz" kullanımı
  // GÖRSEL OLARAK birebir aynı görünüyor (bkz. blockly-config.js blockXml).
  // Fark: artık bu soketin içine bir DEĞİŞKEN de sürükleyip bırakılabiliyor
  // ("tekrarla [kenar_sayisi] kere") — Ders 7'nin kare-çizim seviyeleri
  // tam olarak bunu istiyor.
  // 1. sınıf tekrar bloğu: okuma gerektirmez; dönen ok simgesi ve açılır
  // listeden seçilen sayı ("🔁 [3 ▾] kez"). Sayı yazmak yerine seçilir.
  Blockly.Blocks['tekrar_ok'] = {
    init: function () {
      const sayilar = [2, 3, 4, 5, 6, 7, 8].map((n) => [String(n), String(n)]);
      this.appendDummyInput()
        .appendField(new Blockly.FieldImage(tekrarSimgesi, 32, 32, 'tekrar'))
        .appendField(new Blockly.FieldDropdown(sayilar), 'N')
        .appendField('kez');
      this.appendStatementInput('DO');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(290);
      this.setTooltip('İçindeki blokları seçtiğin sayı kadar tekrar eder');
    },
  };

  Blockly.Blocks['tekrarla'] = {
    init: function () {
      this.appendValueInput('TIMES').setCheck('Number')
        .appendField('tekrarla');
      this.appendDummyInput().appendField('kere');
      this.appendStatementInput('DO');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(290);
      this.setTooltip('İçindeki blokları belirtilen sayı kadar tekrar eder — sabit bir sayı ya da bir DEĞİŞKEN kullanabilirsin');
    },
  };

  // Ders 4: Sensörler ve Koşullar — KODRO'nun karanlıkta "önünü görmesini"
  // sağlayan üç mantıksal (true/false) sorgu bloğu. Bunlar DEĞER bloğu
  // (çıktısı var, kendi başına bir satır oluşturmaz) — "eğer" bloğunun
  // soketine takılıyor.
  Blockly.Blocks['sensor_duvar'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('önünde engel')
        .appendField(new Blockly.FieldDropdown([
          ['var', 'VAR'],
          ['yok', 'YOK'],
        ]), 'STATE');
      this.setOutput(true, 'Boolean');
      this.setColour(45);
      this.setTooltip('Işığın önündeki hücrede duvar (ya da haritanın sonu) olup olmadığını "var/yok" olarak sorar');
    },
  };

  Blockly.Blocks['sensor_sag_duvar'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('sağında engel')
        .appendField(new Blockly.FieldDropdown([
          ['var', 'VAR'],
          ['yok', 'YOK'],
        ]), 'STATE');
      this.setOutput(true, 'Boolean');
      this.setColour(45);
      this.setTooltip('KODRO dönmeden, baktığı yönün SAĞINDAKİ hücrede duvar olup olmadığını "var/yok" olarak sorar');
    },
  };

  Blockly.Blocks['sensor_sol_duvar'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('solunda engel')
        .appendField(new Blockly.FieldDropdown([
          ['var', 'VAR'],
          ['yok', 'YOK'],
        ]), 'STATE');
      this.setOutput(true, 'Boolean');
      this.setColour(45);
      this.setTooltip('KODRO dönmeden, baktığı yönün SOLUNDAKİ hücrede duvar olup olmadığını "var/yok" olarak sorar');
    },
  };

  Blockly.Blocks['sensor_cukur'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('önünde çukur')
        .appendField(new Blockly.FieldDropdown([
          ['var', 'VAR'],
          ['yok', 'YOK'],
        ]), 'STATE');
      this.setOutput(true, 'Boolean');
      this.setColour(45);
      this.setTooltip('Işığın önündeki hücrede çukur olup olmadığını "var/yok" olarak sorar');
    },
  };

  Blockly.Blocks['sensor_hedef'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('önünde hedef')
        .appendField(new Blockly.FieldDropdown([
          ['var', 'VAR'],
          ['yok', 'YOK'],
        ]), 'STATE');
      this.setOutput(true, 'Boolean');
      this.setColour(45);
      this.setTooltip('Işığın önündeki hücrenin hedef olup olmadığını "var/yok" olarak sorar');
    },
  };

  // "N tane topla" — KODRO'nun ŞU AN bulunduğu hücredeki yığından N tane
  // toplar. İstenen sayı kalan sayıdan fazlaysa program hata verip durur.
  Blockly.Blocks['nesne_topla'] = {
    init: function () {
      this.appendDummyInput().appendField('nesne topla');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(45);
      this.setTooltip('Bulunduğun hücredeki yığından TEK bir nesne toplar — birden fazla toplamak için bu bloğu art arda koy ya da bir tekrarla bloğunun içine koy. Hiç nesne kalmadıysa program durur.');
    },
  };

  // "eğer ... ise" — koşul yanlışsa hiçbir şey yapmadan devam eder.
  Blockly.Blocks['eger_ise'] = {
    init: function () {
      this.appendValueInput('COND').setCheck('Boolean').appendField('eğer');
      this.appendDummyInput().appendField('ise');
      this.appendStatementInput('DO');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(15);
      this.setTooltip('Soket doğruysa içindeki blokları çalıştırır, yanlışsa atlar');
    },
  };

  // "eğer ... ise / değilse" — iki yoldan biri MUTLAKA çalışır.
  Blockly.Blocks['eger_ise_degilse'] = {
    init: function () {
      this.appendValueInput('COND').setCheck('Boolean').appendField('eğer');
      this.appendDummyInput().appendField('ise');
      this.appendStatementInput('DO');
      this.appendDummyInput().appendField('değilse');
      this.appendStatementInput('ELSE');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(15);
      this.setTooltip('Soket doğruysa ilk grubu, yanlışsa ikinci grubu çalıştırır');
    },
  };

  // Ders 4: Tekrar Türleri — "sürekli tekrarla" hiç koşul istemez, sonsuza
  // kadar döner. KODRO hedefe ulaşınca/bir şeye çarpınca motor zaten
  // durduğu için (engine.status !== 'running'), Executor bunu görüp
  // programı kendiliğinden sonlandırıyor — öğrenci "ne zaman duracağını"
  // hiç yazmak zorunda kalmıyor.
  Blockly.Blocks['surekli_tekrarla'] = {
    init: function () {
      this.appendDummyInput().appendField('sürekli tekrarla');
      this.appendStatementInput('DO');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(290);
      this.setTooltip('İçindeki blokları KODRO duruncaya kadar (hedefe ulaşana/bir şeye çarpana kadar) sonsuza kadar tekrar eder');
    },
  };

  // Ders 4: Sayısal mesafe sensörleri — SAYI döndürürler (true/false değil).
  // "Olana kadar tekrarla"nın soketine DOĞRUDAN takılmazlar; önce bir
  // karşılaştırma bloğundan (örn. "mesafe < 1") geçmeleri gerekir. Bu,
  // if-else'in kullandığı "doğrudan evet/hayır" sensör mantığından bilerek
  // farklı — burada "ölçüp karşılaştırma" var.
  Blockly.Blocks['mesafe'] = {
    init: function () {
      this.appendDummyInput().appendField('mesafe (önümdeki engele)');
      this.setOutput(true, 'Number');
      this.setColour(45);
      this.setTooltip('Işığın baktığı yönde, en yakın engele kaç boş hücre olduğunu ölçer');
    },
  };

  Blockly.Blocks['hedefe_mesafe'] = {
    init: function () {
      this.appendDummyInput().appendField('mesafe (hedefe)');
      this.setOutput(true, 'Number');
      this.setColour(45);
      this.setTooltip('Işığın baktığı yönde, düz bir çizgide hedefe kaç boş hücre kaldığını ölçer');
    },
  };

  // Karşılaştırma — iki sayıyı kıyaslayıp DOĞRU/YANLIŞ üretir. "Olana kadar
  // tekrarla" bloğunun soketine bu takılıyor, sensör değil.
  //
  // ÖNEMLİ: HEM A HEM B birer DEĞER SOKETİ (önceden B sabit bir yazı
  // kutusuydu — sadece "nesne sayısı > 3" gibi bir SAYIYA karşı kıyaslama
  // yapılabiliyordu). Ders 7'den itibaren öğrenci "nesne sayısı > en_buyuk"
  // gibi bir DEĞİŞKENe karşı da kıyaslama yapabilmeli — bu yüzden B artık
  // "değişkenler" kategorisindeki bir bloğu (ya da sayi_degeri'ni) kabul
  // eden bir sokete dönüştürüldü. Geriye dönük uyumluluk için B varsayılan
  // olarak bir "gölge" (shadow) sayi_degeri(1) bloğuyla dolu geliyor — eski
  // "sabit sayıya karşı kıyasla" kullanımı hâlâ aynı görünüyor, sadece artık
  // o sayı yerine başka bir blok da SÜRÜKLENİP TAKILABİLİYOR.
  Blockly.Blocks['sayi_karsilastir'] = {
    init: function () {
      this.appendValueInput('A').setCheck('Number');
      this.appendDummyInput()
        .appendField(new Blockly.FieldDropdown([
          ['<', 'LT'],
          ['≤', 'LTE'],
          ['=', 'EQ'],
          ['≥', 'GTE'],
          ['>', 'GT'],
        ]), 'OP');
      this.appendValueInput('B').setCheck('Number');
      this.setInputsInline(true);
      this.setOutput(true, 'Boolean');
      this.setColour(60);
      this.setTooltip('İki sayıyı karşılaştırır — bir sensörü sabit bir sayıya (mesafe < 1) ya da bir DEĞİŞKENE (nesne sayısı > en_buyuk) karşı kıyaslayabilirsin.');
    },
  };

  // Ders 4: Tekrar Türleri — "kaç kere" yerine "ne zamana kadar". Öğrenci
  // artık adım saymıyor, KODRO sensörüyle kendi karar veriyor.

  // --- Ders 6: Gelişmiş Koşullar ---

  // Şu an durduğu hücredeki nesne sayısını döndürür (0, 1, 2, …).
  // "sayi_karsilastir" bloğuna sol soketten takılarak "nesne sayısı > 0 ise"
  // gibi koşullar kurulabiliyor.
  Blockly.Blocks['nesne_sayisi'] = {
    init: function () {
      this.appendDummyInput().appendField('nesne sayısı');
      this.setOutput(true, 'Number');
      this.setColour(45);
      this.setTooltip('KODRO\'nun şu an durduğu hücredeki nesne sayısını döndürür (0 = boş)');
    },
  };

  // Kullanıcının elle girdiği sabit sayı — karşılaştırma bloğunun sol ya da
  // sağ soketine takılabilen serbest değer bloğu.
  Blockly.Blocks['sayi_degeri'] = {
    init: function () {
      this.appendDummyInput()
        .appendField(new Blockly.FieldNumber(0, -999, 999, 1), 'NUM');
      this.setOutput(true, 'Number');
      this.setColour(60);
      this.setTooltip('Bir sayı değeri — karşılaştırma bloğuna takılır');
    },
  };

  // Mantık bloğu: VE — iki koşulun ikisi de doğruysa DOĞRU döner.
  Blockly.Blocks['mantik_ve'] = {
    init: function () {
      this.appendValueInput('A').setCheck('Boolean');
      this.appendDummyInput().appendField('ve');
      this.appendValueInput('B').setCheck('Boolean');
      this.setInputsInline(true);
      this.setOutput(true, 'Boolean');
      this.setColour(120);
      this.setTooltip('Her iki koşul da DOĞRU ise DOĞRU döner');
    },
  };

  // Mantık bloğu: VEYA — koşullardan en az biri doğruysa DOĞRU döner.
  Blockly.Blocks['mantik_veya'] = {
    init: function () {
      this.appendValueInput('A').setCheck('Boolean');
      this.appendDummyInput().appendField('veya');
      this.appendValueInput('B').setCheck('Boolean');
      this.setInputsInline(true);
      this.setOutput(true, 'Boolean');
      this.setColour(120);
      this.setTooltip('Koşullardan en az biri DOĞRU ise DOĞRU döner');
    },
  };

  Blockly.Blocks['olana_kadar_tekrarla'] = {
    init: function () {
      this.appendValueInput('COND').setCheck('Boolean').appendField('olana kadar tekrarla:');
      this.appendStatementInput('DO');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(290);
      this.setTooltip('Soket DOĞRU olana kadar içindeki blokları tekrar eder (koşul doğruysa hiç çalışmayabilir)');
    },
  };

  Blockly.Blocks['iken_tekrarla'] = {
    init: function () {
      this.appendValueInput('COND').setCheck('Boolean').appendField('iken tekrarla:');
      this.appendStatementInput('DO');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(290);
      this.setTooltip('Soket DOĞRU olduğu sürece içindeki blokları tekrar eder, yanlış olunca durur');
    },
  };

  Blockly.Blocks['kodro_basla'] = {
    init: function () {
      this.appendDummyInput().appendField(ikonlu ? new Blockly.FieldImage(baslaSimgesi, 30, 30, 'başla') : 'KODRO çalıştığında');
      this.appendStatementInput('DO');
      this.setColour(25);
      this.setPreviousStatement(false);
      this.setNextStatement(false);
      this.setOutput(false);
      this.hat = 'cap';
      this.setTooltip('Programın başlangıç noktası — bloklar buraya bağlanır');
    },
  };

  Blockly.Blocks['orbi_basla'] = {
    init: function () {
      this.appendDummyInput().appendField(ikonlu ? new Blockly.FieldImage(baslaSimgesi, 30, 30, 'başla') : 'ORBİ çalıştığında');
      this.appendStatementInput('DO');
      this.setColour(260);
      this.setPreviousStatement(false);
      this.setNextStatement(false);
      this.setOutput(false);
      this.hat = 'cap';
      this.setTooltip('Programın başlangıç noktası — bloklar buraya bağlanır');
    },
  };

  // Ders 3: Lazer çizim — sayısal (piksel/derece) girdi alan bloklar.
  // "YON" alanı tıklanınca açılan bir açılır menü — öğrenci "ileri" yazan
  // kısmına tıklayıp "geri" seçebilir. Geri seçilince ORBİ yönünü (heading)
  // DEĞİŞTİRMEDEN, baktığı yönün tersine hareket eder (gerçek yürüyüşte
  // geri geri gitmek gibi) — 180 derece döndürmeye hiç gerek kalmıyor.
  Blockly.Blocks['ileri_ciz'] = {
    init: function () {
      this.appendValueInput('PX').setCheck('Number');
      this.appendDummyInput()
        .appendField('piksel')
        .appendField(new Blockly.FieldDropdown([
          ['ileri', 'ILERI'],
          ['geri', 'GERI'],
        ]), 'YON')
        .appendField('çiz');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(160);
      this.setTooltip('ORBİ\'yi belirtilen mesafe kadar ileri (ya da geri) götürüp lazerle çizer — sabit bir sayı ya da bir DEĞİŞKEN/hesaplama kullanabilirsin');
    },
  };

  Blockly.Blocks['ileri_atla'] = {
    init: function () {
      this.appendDummyInput()
        .appendField(new Blockly.FieldNumber(100, 1, 500, 1), 'PX')
        .appendField('piksel')
        .appendField(new Blockly.FieldDropdown([
          ['ileri', 'ILERI'],
          ['geri', 'GERI'],
        ]), 'YON')
        .appendField('atla');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(200);
      this.setTooltip('ORBİ\'yi çizim yapmadan ileri (ya da geri) taşır (lazer kapalı)');
    },
  };

  // Ders 7 - S9/S10: "___ diye sor ve bekle" — Scratch'teki "ask and wait"
  // bloğuyla aynı fikir. ORBİ ekranda bir soru gösterir, öğrenci bir sayı
  // yazana kadar program DURUR — "cevap" bloğu bu sayıyı okumaya yarar.
  // Bu blok sadece interpreted modda (bkz. generator) anlam taşıyor.
  Blockly.Blocks['soru_sor'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('"')
        .appendField(new Blockly.FieldTextInput('Kaç kenarlı bir şekil çizmemi istiyorsun? (3-360)'), 'SORU')
        .appendField('" diye sor ve bekle');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(20);
      this.setTooltip('Ekranda bir soru gösterir ve öğrenci bir sayı girene kadar programı durdurur');
    },
  };

  Blockly.Blocks['cevap'] = {
    init: function () {
      this.appendDummyInput().appendField('cevap');
      this.setOutput(true, 'Number');
      this.setColour(20);
      this.setTooltip('En son "sor ve bekle" sorusuna verilen sayısal cevabı döndürür');
    },
  };

  // ÖNEMLİ (Ders 7): DEG eskiden sabit bir FieldNumber'dı — artık bir DEĞER
  // SOKETİ (gölge math_number(90) ile dolu geliyor, görsel varsayılan
  // davranış aynı). Ders 7 - S3'te öğrenci buraya "360 / kenar_sayisi"
  // gibi bir hesaplama takabiliyor.
  Blockly.Blocks['saga_don_derece'] = {
    init: function () {
      this.appendValueInput('DEG').setCheck('Number')
        .appendField('derece sağa dön');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(210);
      this.setTooltip('ORBİ\'yi belirtilen açı kadar saat yönünde döndürür — sabit bir sayı ya da bir hesaplama/DEĞİŞKEN kullanabilirsin');
    },
  };

  Blockly.Blocks['sola_don_derece'] = {
    init: function () {
      this.appendValueInput('DEG').setCheck('Number')
        .appendField('derece sola dön');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(210);
      this.setTooltip('ORBİ\'yi belirtilen açı kadar saat yönünün tersine döndürür — sabit bir sayı ya da bir hesaplama/DEĞİŞKEN kullanabilirsin');
    },
  };

  // Ders 3 (Gelişmiş Döngüler) — renk blokları. Sadece lazerin rengini
  // değiştirir, hareketi etkilemez; hedef şekil kontrolü renge bakmaz,
  // sadece uzunluk/açıya bakar — öğrenci istediği renkleri seçmekte özgür.
  //
  // Mimari (Scratch'teki "kalem rengini ayarla" bloğuyla aynı desen):
  // "renk ayarla" bir DEĞER SOKETİ alıyor. Bu sokete İKİ türden blok
  // takılabiliyor: "renkler" (açılır menüden seçilen tek bir renk değer
  // bloğu) ya da "rastgele renk" (her çalıştığında rastgele bir renk
  // üreten blok). İkisi de "renk ayarla"dan bağımsız, ayrı ayrı
  // sürüklenip sokete takılan/çıkarılan parçalar.
  //
  // NOT: İlk denemede burada Blockly.FieldColour kullanılmıştı. Kök nedeni
  // sonradan bulduk: FieldColour artık Blockly çekirdeğinde değil, ayrı bir
  // eklenti paketinde (@blockly/field-colour) — CDN'den yüklediğimiz
  // çekirdek pakette bulunmuyor, bu yüzden blok tanımı sessizce patlayıp
  // tüm "Renk" kategorisini bozuyordu. Bu yüzden renk seçimi bir FieldColour
  // yerine, her sürümde garanti bulunan FieldDropdown ile yapılıyor.
  Blockly.Blocks['renk_ayarla'] = {
    init: function () {
      this.appendValueInput('COLOR').setCheck('Renk').appendField('renk ayarla');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(300);
      this.setTooltip('Lazerin rengini, sokete taktığın renge ayarlar');
    },
  };

  const COLOR_PALETTE = [
    { id: 'acikmavi', label: 'açık mavi', hex: '#8fe3ff' }, // varsayılan/önceden seçili renk — listenin ilk elemanı
    { id: 'kirmizi', label: 'kırmızı', hex: '#ff4757' },
    { id: 'turuncu', label: 'turuncu', hex: '#ffa502' },
    { id: 'sari', label: 'sarı', hex: '#eccc68' },
    { id: 'yesil', label: 'yeşil', hex: '#2ed573' },
    { id: 'mavi', label: 'mavi', hex: '#5352ed' },
    { id: 'mor', label: 'mor', hex: '#a55eea' },
    { id: 'pembe', label: 'pembe', hex: '#ff6b9d' },
    { id: 'beyaz', label: 'beyaz', hex: '#ffffff' },
  ];
  Kodro.colorPalette = COLOR_PALETTE; // blockly-config.js araç kutusu XML'i için de kullanıyor

  // Açılır menüde "açık mavi", "kırmızı" gibi YAZI yerine rengin kendisini
  // gösteren küçük bir kutu (kare) görünsün istendi. Blockly.FieldColour
  // burada kullanılamıyor (bkz. alttaki not), ama FieldDropdown'ın ÇEKİRDEK
  // özelliği olan "resim seçenekleri" ile aynı sonucu, hiçbir ek modül
  // gerektirmeden elde ediyoruz: her renk için küçük, o renkte dolgulu bir
  // SVG kare üretip data-URI olarak seçeneğe resim diye veriyoruz.
  function colorSwatchDataUri(hex) {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'>`
      + `<rect x='1' y='1' width='22' height='22' rx='5' fill='${hex}' stroke='#1c1f26' stroke-width='2'/></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  // Tek bir "renkler" bloğu — üzerindeki açılır menüye tıklayıp 9 renkten
  // birini seçiyorsun (yazı değil, doğrudan renk kutusu görünüyor).
  // "renk ayarla" soketine takılabiliyor, ayrıca Bloklar panelinde kendi
  // başına duran, bağımsız bir parça.
  Blockly.Blocks['renk_deger'] = {
    init: function () {
      this.appendDummyInput().appendField(new Blockly.FieldDropdown(
        COLOR_PALETTE.map((c) => [
          { src: colorSwatchDataUri(c.hex), width: 24, height: 24, alt: c.label },
          c.hex,
        ])
      ), 'COLOR');
      this.setOutput(true, 'Renk');
      this.setColour(300);
      this.setTooltip('Tıklayıp açılan menüden bir renk seç');
    },
  };

  Blockly.Blocks['rastgele_renk_deger'] = {
    init: function () {
      this.appendDummyInput().appendField('rastgele renk');
      this.setOutput(true, 'Renk');
      this.setColour(300);
      this.setTooltip('Her kullanıldığında rastgele, canlı bir renk üretir');
    },
  };

  Blockly.Blocks['renk_degistir'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('renk etkisini')
        .appendField(new Blockly.FieldNumber(30, 0, 255, 1), 'AMOUNT')
        .appendField('kadar değiştir');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(300);
      this.setTooltip('Mevcut rengi kaydırır (0-255 arası) — art arda kullanınca gökkuşağı gibi renk geçişi oluşturur');
    },
  };

  const gen = Blockly.JavaScript;

  // FONKSİYONLAR + INTERPRETED MOD UYUMU (Ders 8 - S6/S7'de bulundu, SONRA
  // BİR KEZ DAHA DÜZELTİLDİ — Serkan'ın "Kodro hareket etmiyor" raporuyla):
  // Blockly'nin YERLEŞİK procedures_defnoreturn/callnoreturn üreticileri
  // normal "function isim() {...}" / "isim();" kodu üretiyor. Bu, Ders 8'in
  // ÇİZİM seviyelerinde (S1-S5, interpreted:false, düz "program.push"
  // modeli) sorunsuz çalışıyor. AMA Ders 4/6/8-S6/S7 gibi IZGARA
  // seviyelerinde (interpreted:true) yukarıdaki "ileri_git" vb. bloklar
  // KENDİ İÇLERİNDE "yield {...}" üretiyor — ve JS kuralı gereği "yield"
  // SADECE doğrudan bir GENERATOR fonksiyonunun (function*) gövdesinde
  // geçerli.
  //
  // İLK DENEME (HATALI): procedures_defnoreturn'ün forBlock fonksiyonunu
  // sarmalayıp DÖNÜŞ DEĞERİNİ "function"->"function*" diye değiştirmeyi
  // denedik. Bu SESSİZCE İŞE YARAMADI — gerçek Blockly kaynağını (ve
  // headless bir testte GERÇEK workspaceToCode çıktısını) inceleyince
  // anlaşıldı ki procedures_defnoreturn kodu DÖNÜŞ DEĞERİ olarak vermiyor;
  // onun yerine generator'ın kendi `definitions_` haritasına yazıp `null`
  // DÖNÜYOR (Blockly'nin `finish()` adımı bu haritayı sonradan kodun
  // BAŞINA ekliyor). Yani wrapper'ımız hep `code === null` görüyordu, hiç
  // dönüşüm uygulanmıyordu — üretilen kod hep "function KareTopla(){
  // yield ...; }" (yıldızsız) kalıyordu, bu da GeneratorFunction
  // constructor'ında SENTAKS HATASI veriyordu — programın TAMAMI hiç
  // çalışmıyordu (Kodro'nun hiç hareket etmemesinin sebebi buydu).
  //
  // DOĞRU ÇÖZÜM: procedures_callnoreturn/callreturn için forBlock
  // sarmalaması DOĞRU çalışıyor (bunlar kodu gerçekten DÖNÜŞ DEĞERİYLE
  // veriyor, definitions_ üzerinden gitmiyor) — bu yüzden AŞAĞIDA
  // duruyorlar. Ama "function" -> "function*" dönüşümünü artık TEK TEK
  // blok bazında değil, workspaceToCode() TÜM kodu (tanımlar dahil)
  // birleştirip döndürdükten SONRA, DÜZ METİN üzerinde yapıyoruz — bkz.
  // blockly-config.js generateProgram(): interpreted modda üretilen kodun
  // tamamında satır başındaki HER "function " (Blockly'nin ürettiği TÜM
  // fonksiyon tanımları) "function* " ile değiştiriliyor. Bu yöntem
  // Blockly'nin iç depolama mekanizmasından bağımsız olduğu için kırılgan
  // değil — gerçek workspaceToCode() çıktısıyla test edilip doğrulandı.
  if (!gen._kodroFonksiyonYamasiUygulandi) {
    const orijinalCallNoReturn = gen.forBlock['procedures_callnoreturn'];
    const orijinalCallReturn = gen.forBlock['procedures_callreturn'];

    if (orijinalCallNoReturn) {
      gen.forBlock['procedures_callnoreturn'] = function (block, generator) {
        const code = orijinalCallNoReturn.call(this, block, generator);
        if (!Kodro._interpretedMode || typeof code !== 'string') return code;
        // Blockly'nin callnoreturn üreticisi kendi içinde callreturn'ü çağırıyor —
        // o da aşağıda sarmalandığı için "yield*" ÇOKTAN eklenmiş olabiliyor.
        // İkinci kez eklemek "yield* (yield* X())" üretip ilk çağrıdan sonra
        // programı çökertiyordu (Ders 8 - S6/S7 hiç kazanılamıyordu).
        if (code.includes('yield*')) return code;
        return `yield* ${code}`;
      };
    }
    if (orijinalCallReturn) {
      gen.forBlock['procedures_callreturn'] = function (block, generator) {
        const result = orijinalCallReturn.call(this, block, generator);
        if (!Kodro._interpretedMode || !Array.isArray(result)) return result;
        const [exprCode, order] = result;
        return [`(yield* ${exprCode})`, order];
      };
    }
    gen._kodroFonksiyonYamasiUygulandi = true;
  }

  // Bu üç blok Ders 1/2 (düz komut dizisi) VE Ders 4 (sensörlü, yorumlanan
  // program) arasında PAYLAŞILIYOR. Hangi kodun üretileceği main.js'in
  // seviye yüklerken ayarladığı Kodro._interpretedMode bayrağına bağlı:
  //   false (Ders 1/2) -> eskisi gibi, düz diziye "program.push(...)"
  //   true  (Ders 4+)  -> "yield {result, cmd}" — çünkü sensör sonuçları
  //                       ancak KODRO o hücreye geldiğinde bilinebiliyor,
  //                       önceden bir diziye düzleştirilemiyor.
  gen.forBlock['ileri_git'] = () => Kodro._interpretedMode
    ? "yield {result: engine.moveForward(), cmd: {type:'ileri_git'}};\n"
    : "program.push({type:'ileri_git'});\n";
  Object.entries(YON_BLOKLARI).forEach(([ad, [yon]]) => {
    gen.forBlock[ad] = () => `program.push({type:'git_yon', value:'${yon}'});\n`;
    Blockly.Python.forBlock[ad] = () => `move${yon[0].toUpperCase()}${yon.slice(1)}()\n`;
  });
  gen.forBlock['ciz_ok'] = () => "program.push({type:'kalem', acik:true});\n";
  gen.forBlock['atla_ok'] = () => "program.push({type:'kalem', acik:false});\n";
  Blockly.Python.forBlock['ciz_ok'] = () => 'penDown()\n';
  Blockly.Python.forBlock['atla_ok'] = () => 'penUp()\n';
  Object.entries(RENKLER).forEach(([k, [r]]) => {
    gen.forBlock[`renk_${k}`] = () => `program.push({type:'renk', renk:'${r}'});\n`;
    Blockly.Python.forBlock[`renk_${k}`] = () => `setColor('${k}')\n`;
  });
  gen.forBlock['geri_git'] = () => Kodro._interpretedMode
    ? "yield {result: engine.moveBackward(), cmd: {type:'geri_git'}};\n"
    : "program.push({type:'geri_git'});\n";
  gen.forBlock['saga_don'] = () => Kodro._interpretedMode
    ? "yield {result: engine.turnRight(), cmd: {type:'saga_don'}};\n"
    : "program.push({type:'saga_don'});\n";
  gen.forBlock['sola_don'] = () => Kodro._interpretedMode
    ? "yield {result: engine.turnLeft(), cmd: {type:'sola_don'}};\n"
    : "program.push({type:'sola_don'});\n";
  gen.forBlock['kodro_basla'] = (block) => gen.statementToCode(block, 'DO');
  gen.forBlock['orbi_basla'] = (block) => gen.statementToCode(block, 'DO');
  gen.forBlock['topla_ok'] = () => Kodro._interpretedMode
    ? "yield {result: engine.collect(1), cmd: {type:'topla'}};\n"
    : "program.push({type:'topla'});\n";
  Blockly.Python.forBlock['topla_ok'] = () => 'collect()\n';
  SEPET_TURLERI.forEach((tur) => {
    gen.forBlock[`topla_${tur}`] = () => Kodro._interpretedMode
      ? `yield {result: engine.collect(1, '${tur}'), cmd: {type:'topla', tur:'${tur}'}};\n`
      : `program.push({type:'topla', tur:'${tur}'});\n`;
    Blockly.Python.forBlock[`topla_${tur}`] = () => `collect('${tur}')\n`;
  });
  gen.forBlock['tekrar_ok'] = (block) => `for (let i = 0; i < ${Number(block.getFieldValue('N')) || 0}; i++) {\nKodro.donguTuru();\n${gen.statementToCode(block, 'DO')}}\n`;
  gen.forBlock['tekrarla'] = (block) => {
    const times = gen.valueToCode(block, 'TIMES', gen.ORDER_NONE) || '0';
    const statements = gen.statementToCode(block, 'DO');
    return `for (let i = 0, son = Kodro.tekrarSay(${times}); i < son; i++) {\nKodro.donguTuru();\n${statements}}\n`;
  };

  // Ders 4 — sensörler her zaman doğrudan engine'i sorguluyor (canlı durum).
  // Sensör bloğu kendisi hem değeri hesaplayıp hem de yield üretiyor:
  // kullanıcı "ping" efektini KOŞUL DEĞERLENDİRİLDİĞİNDE görüyor —
  // eğer/iken bloğunun kendi yield'i kaldırıldı, böylece:
  //   • sağa dön → ileri git yapısında dönüş SONRASI tekrar sensör çalışmıyor
  //   • iç içe if-else-if'te her dal sadece kendi sensörünü ping'liyor
  gen.forBlock['sensor_duvar'] = (block) => {
    const isYok = block.getFieldValue('STATE') === 'YOK';
    const expr = isYok
      ? `(yield {result:{success:true},cmd:{type:'sensor_check',sensor:'duvar'}}, !engine.isWallAhead())`
      : `(yield {result:{success:true},cmd:{type:'sensor_check',sensor:'duvar'}}, engine.isWallAhead())`;
    return [expr, gen.ORDER_COMMA];
  };
  gen.forBlock['sensor_sag_duvar'] = (block) => {
    const isYok = block.getFieldValue('STATE') === 'YOK';
    const expr = isYok
      ? `(yield {result:{success:true},cmd:{type:'sensor_check',sensor:'sag'}}, !engine.isWallRight())`
      : `(yield {result:{success:true},cmd:{type:'sensor_check',sensor:'sag'}}, engine.isWallRight())`;
    return [expr, gen.ORDER_COMMA];
  };
  gen.forBlock['sensor_sol_duvar'] = (block) => {
    const isYok = block.getFieldValue('STATE') === 'YOK';
    const expr = isYok
      ? `(yield {result:{success:true},cmd:{type:'sensor_check',sensor:'sol'}}, !engine.isWallLeft())`
      : `(yield {result:{success:true},cmd:{type:'sensor_check',sensor:'sol'}}, engine.isWallLeft())`;
    return [expr, gen.ORDER_COMMA];
  };
  gen.forBlock['sensor_cukur'] = (block) => {
    const isYok = block.getFieldValue('STATE') === 'YOK';
    const expr = isYok
      ? `(yield {result:{success:true},cmd:{type:'sensor_check',sensor:'cukur'}}, !engine.isPitAhead())`
      : `(yield {result:{success:true},cmd:{type:'sensor_check',sensor:'cukur'}}, engine.isPitAhead())`;
    return [expr, gen.ORDER_COMMA];
  };
  gen.forBlock['sensor_hedef'] = (block) => {
    const isYok = block.getFieldValue('STATE') === 'YOK';
    const expr = isYok
      ? `(yield {result:{success:true},cmd:{type:'sensor_check',sensor:'hedef'}}, !engine.isGoalAhead())`
      : `(yield {result:{success:true},cmd:{type:'sensor_check',sensor:'hedef'}}, engine.isGoalAhead())`;
    return [expr, gen.ORDER_COMMA];
  };

  gen.forBlock['nesne_topla'] = () => "yield {result: engine.collect(1), cmd: {type:'nesne_topla', count:1}};\n";

  // ÖNEMLİ: yield artık sensör bloğunun KENDİSİNDE üretiliyor (yukarıda).
  // eğer/değilse ve döngü blokları sadece dallanma/döngü mantığını içeriyor.
  // Sensör ifadesi (yield ..., engine.isWall..()) virgül operatörüyle hem
  // duraklatıyor hem boolean değeri döndürüyor — koşul DEĞERLENDİRİLDİĞİNDE
  // ping görünüyor, dönüş/hareket gerçekleşmeden önce.
  gen.forBlock['eger_ise'] = (block) => {
    const cond = gen.valueToCode(block, 'COND', gen.ORDER_NONE) || 'false';
    const doCode = gen.statementToCode(block, 'DO');
    return `if (${cond}) {\n${doCode}}\n`;
  };

  gen.forBlock['eger_ise_degilse'] = (block) => {
    const cond = gen.valueToCode(block, 'COND', gen.ORDER_NONE) || 'false';
    const doCode = gen.statementToCode(block, 'DO');
    const elseCode = gen.statementToCode(block, 'ELSE');
    return `if (${cond}) {\n${doCode}} else {\n${elseCode}}\n`;
  };

  // "olana kadar tekrarla" ve "iken tekrarla": sensör bloğu kendi yield'ini
  // ürettiği için döngü başında ayrı yield'e gerek yok.
  gen.forBlock['olana_kadar_tekrarla'] = (block) => {
    const cond = gen.valueToCode(block, 'COND', gen.ORDER_NONE) || 'true';
    const doCode = gen.statementToCode(block, 'DO');
    return `while (!(${cond})) {\nKodro.donguTuru();\n${doCode}}\n`;
  };

  gen.forBlock['iken_tekrarla'] = (block) => {
    const cond = gen.valueToCode(block, 'COND', gen.ORDER_NONE) || 'false';
    const doCode = gen.statementToCode(block, 'DO');
    return `while (${cond}) {\nKodro.donguTuru();\n${doCode}}\n`;
  };

  // "sürekli tekrarla" — koşulsuz sonsuz döngü. Executor, engine.status
  // 'running' olmaktan çıkınca (won/crashed/fell) generator'ı sürmeyi
  // bırakıyor, bu yüzden burada ayrıca bir çıkış koşulu YOK.
  gen.forBlock['surekli_tekrarla'] = (block) => {
    const doCode = gen.statementToCode(block, 'DO');
    return `while (true) {\nKodro.donguTuru();\n${doCode}}\n`;
  };

  gen.forBlock['mesafe'] = () => [`(yield {result:{success:true},cmd:{type:'sensor_check',sensor:'mesafe'}}, engine.distanceAhead())`, gen.ORDER_COMMA];
  gen.forBlock['hedefe_mesafe'] = () => [`(yield {result:{success:true},cmd:{type:'sensor_check',sensor:'hedef_mesafe'}}, engine.distanceToGoalAhead())`, gen.ORDER_COMMA];
  gen.forBlock['nesne_sayisi'] = () => [`(yield {result:{success:true},cmd:{type:'sensor_check',sensor:'sayisi'}}, engine.currentItemCount())`, gen.ORDER_COMMA];
  gen.forBlock['sayi_degeri'] = (block) => [String(Number(block.getFieldValue('NUM')) || 0), gen.ORDER_ATOMIC];
  gen.forBlock['mantik_ve'] = (block) => {
    const a = gen.valueToCode(block, 'A', gen.ORDER_LOGICAL_AND) || 'false';
    const b = gen.valueToCode(block, 'B', gen.ORDER_LOGICAL_AND) || 'false';
    return [`(${a} && ${b})`, gen.ORDER_LOGICAL_AND];
  };
  gen.forBlock['mantik_veya'] = (block) => {
    const a = gen.valueToCode(block, 'A', gen.ORDER_LOGICAL_OR) || 'false';
    const b = gen.valueToCode(block, 'B', gen.ORDER_LOGICAL_OR) || 'false';
    return [`(${a} || ${b})`, gen.ORDER_LOGICAL_OR];
  };

  gen.forBlock['sayi_karsilastir'] = (block) => {
    const a = gen.valueToCode(block, 'A', gen.ORDER_RELATIONAL) || '0';
    const b = gen.valueToCode(block, 'B', gen.ORDER_RELATIONAL) || '0';
    const opMap = { LT: '<', LTE: '<=', EQ: '===', GTE: '>=', GT: '>' };
    const op = opMap[block.getFieldValue('OP')] || '<';
    return [`(${a} ${op} ${b})`, gen.ORDER_RELATIONAL];
  };
  // Ders 7 - S9/S10: çizim komutları artık İKİ modda da çalışabiliyor.
  // Flat (S1-S8): "program.push({...})" — tüm program ÖNCEDEN, tek seferde
  // inşa edilir, sonra oynatılır. Interpreted (S9/S10, "sor ve bekle"
  // gerektiği için gerekli): "yield {result: engine.X(), cmd:{...}}" —
  // her komut TEK TEK, canlı olarak engine üzerinde çalışır ve duraklar.
  // "sor ve bekle" bloğu programı YARIDA durdurup öğrencinin cevabını
  // bekleyebilsin diye interpreted mod ŞART — flat modda program baştan
  // sona TEK BİR senkron JS çağrısında inşa edildiği için araya kullanıcı
  // girdisi sokmak mümkün değil.
  gen.forBlock['ileri_ciz'] = (block) => {
    const px = gen.valueToCode(block, 'PX', gen.ORDER_NONE) || '0';
    const yon = block.getFieldValue('YON');
    return Kodro._interpretedMode
      ? `yield {result: engine.draw((${px}), '${yon}'), cmd:{type:'ileri_ciz', value:(${px}), dir:'${yon}'}};\n`
      : `program.push({type:'ileri_ciz', value:(${px}), dir:'${yon}'});\n`;
  };
  gen.forBlock['ileri_atla'] = (block) => {
    const px = Number(block.getFieldValue('PX'));
    const yon = block.getFieldValue('YON');
    return Kodro._interpretedMode
      ? `yield {result: engine.jump(${px}, '${yon}'), cmd:{type:'ileri_atla', value:${px}, dir:'${yon}'}};\n`
      : `program.push({type:'ileri_atla', value:${px}, dir:'${yon}'});\n`;
  };
  gen.forBlock['saga_don_derece'] = (block) => {
    const deg = gen.valueToCode(block, 'DEG', gen.ORDER_NONE) || '0';
    return Kodro._interpretedMode
      ? `yield {result: engine.turnRightDeg((${deg})), cmd:{type:'saga_don_derece', value:(${deg})}};\n`
      : `program.push({type:'saga_don_derece', value:(${deg})});\n`;
  };
  gen.forBlock['sola_don_derece'] = (block) => {
    const deg = gen.valueToCode(block, 'DEG', gen.ORDER_NONE) || '0';
    return Kodro._interpretedMode
      ? `yield {result: engine.turnLeftDeg((${deg})), cmd:{type:'sola_don_derece', value:(${deg})}};\n`
      : `program.push({type:'sola_don_derece', value:(${deg})});\n`;
  };
  gen.forBlock['renk_ayarla'] = (block) => {
    const colorCode = gen.valueToCode(block, 'COLOR', gen.ORDER_NONE) || "'#8fe3ff'";
    return Kodro._interpretedMode
      ? `yield {result: engine.setColor(${colorCode}), cmd:{type:'renk_ayarla', value:${colorCode}}};\n`
      : `program.push({type:'renk_ayarla', value:${colorCode}});\n`;
  };
  gen.forBlock['renk_deger'] = (block) => [`'${block.getFieldValue('COLOR')}'`, gen.ORDER_ATOMIC];
  gen.forBlock['rastgele_renk_deger'] = () => ['Kodro.randomColorHex()', gen.ORDER_FUNCTION_CALL];
  gen.forBlock['renk_degistir'] = (block) => {
    const amount = Number(block.getFieldValue('AMOUNT'));
    return Kodro._interpretedMode
      ? `yield {result: engine.changeColor(${amount}), cmd:{type:'renk_degistir', value:${amount}}};\n`
      : `program.push({type:'renk_degistir', value:${amount}});\n`;
  };

  // "___ diye sor ve bekle" — programı DURDURUP öğrencinin cevabını bekler.
  // Sadece interpreted modda anlamlı (flat modda "durdurmak" diye bir şey
  // yok, tüm program zaten anında inşa ediliyor).
  gen.forBlock['soru_sor'] = (block) => {
    const question = block.getFieldValue('SORU') || '';
    return `yield {result:{success:true}, cmd:{type:'sor_bekle', question:${JSON.stringify(question)}}};\n`;
  };
  // "cevap" — en son "sor ve bekle"den gelen sayıyı döndürür.
  gen.forBlock['cevap'] = () => ['(engine.answer ?? 0)', gen.ORDER_ATOMIC];

  // Python üreteci sadece "Kodu Göster" için — gerçek çalıştırma bu koddan
  // bağımsız, JavaScript üreteci kullanıyor. Bu sadece öğrenciye görsel
  // blokların gerçek bir programlama dilinde nasıl durduğunu göstermek için.
  const py = Blockly.Python;
  py.forBlock['ileri_git'] = () => 'moveForward()\n';
  py.forBlock['geri_git'] = () => 'moveBackward()\n';
  py.forBlock['saga_don'] = () => 'turnRight()\n';
  py.forBlock['sola_don'] = () => 'turnLeft()\n';
  py.forBlock['kodro_basla'] = (block) => {
    const body = py.statementToCode(block, 'DO') || `${py.INDENT}pass\n`;
    return `def main():\n${body}\nmain()\n`;
  };
  py.forBlock['orbi_basla'] = (block) => {
    const body = py.statementToCode(block, 'DO') || `${py.INDENT}pass\n`;
    return `def main():\n${body}\nmain()\n`;
  };
  py.forBlock['tekrar_ok'] = (block) => `for i in range(${Number(block.getFieldValue('N')) || 0}):\n${py.statementToCode(block, 'DO') || `${py.INDENT}pass\n`}`;
  py.forBlock['tekrarla'] = (block) => {
    const times = py.valueToCode(block, 'TIMES', py.ORDER_NONE) || '0';
    const body = py.statementToCode(block, 'DO') || `${py.INDENT}pass\n`;
    return `for i in range(${times}):\n${body}`;
  };

  py.forBlock['sensor_duvar'] = (block) => {
    const expr = 'isWallAhead()';
    return [block.getFieldValue('STATE') === 'YOK' ? `not ${expr}` : expr, py.ORDER_LOGICAL_NOT];
  };
  py.forBlock['sensor_sag_duvar'] = (block) => {
    const expr = 'isWallRight()';
    return [block.getFieldValue('STATE') === 'YOK' ? `not ${expr}` : expr, py.ORDER_LOGICAL_NOT];
  };
  py.forBlock['sensor_sol_duvar'] = (block) => {
    const expr = 'isWallLeft()';
    return [block.getFieldValue('STATE') === 'YOK' ? `not ${expr}` : expr, py.ORDER_LOGICAL_NOT];
  };
  py.forBlock['sensor_cukur'] = (block) => {
    const expr = 'isPitAhead()';
    return [block.getFieldValue('STATE') === 'YOK' ? `not ${expr}` : expr, py.ORDER_LOGICAL_NOT];
  };
  py.forBlock['sensor_hedef'] = (block) => {
    const expr = 'isGoalAhead()';
    return [block.getFieldValue('STATE') === 'YOK' ? `not ${expr}` : expr, py.ORDER_LOGICAL_NOT];
  };

  py.forBlock['nesne_topla'] = () => 'collect(1)\n';

  py.forBlock['eger_ise'] = (block) => {
    const cond = py.valueToCode(block, 'COND', py.ORDER_NONE) || 'False';
    const body = py.statementToCode(block, 'DO') || `${py.INDENT}pass\n`;
    return `if ${cond}:\n${body}`;
  };

  py.forBlock['eger_ise_degilse'] = (block) => {
    const cond = py.valueToCode(block, 'COND', py.ORDER_NONE) || 'False';
    const doBody = py.statementToCode(block, 'DO') || `${py.INDENT}pass\n`;
    const elseBody = py.statementToCode(block, 'ELSE') || `${py.INDENT}pass\n`;
    return `if ${cond}:\n${doBody}else:\n${elseBody}`;
  };

  py.forBlock['olana_kadar_tekrarla'] = (block) => {
    const cond = py.valueToCode(block, 'COND', py.ORDER_NONE) || 'True';
    const body = py.statementToCode(block, 'DO') || `${py.INDENT}pass\n`;
    return `while not (${cond}):\n${body}`;
  };

  py.forBlock['iken_tekrarla'] = (block) => {
    const cond = py.valueToCode(block, 'COND', py.ORDER_NONE) || 'False';
    const body = py.statementToCode(block, 'DO') || `${py.INDENT}pass\n`;
    return `while ${cond}:\n${body}`;
  };

  py.forBlock['surekli_tekrarla'] = (block) => {
    const body = py.statementToCode(block, 'DO') || `${py.INDENT}pass\n`;
    return `while True:\n${body}`;
  };

  py.forBlock['mesafe'] = () => ['distanceAhead()', py.ORDER_FUNCTION_CALL];
  py.forBlock['hedefe_mesafe'] = () => ['distanceToGoal()', py.ORDER_FUNCTION_CALL];
  py.forBlock['nesne_sayisi'] = () => ['itemCount()', py.ORDER_FUNCTION_CALL];
  py.forBlock['sayi_degeri'] = (block) => [String(Number(block.getFieldValue('NUM')) || 0), py.ORDER_ATOMIC];
  py.forBlock['mantik_ve'] = (block) => {
    const a = py.valueToCode(block, 'A', py.ORDER_LOGICAL_AND) || 'False';
    const b = py.valueToCode(block, 'B', py.ORDER_LOGICAL_AND) || 'False';
    return [`(${a} and ${b})`, py.ORDER_LOGICAL_AND];
  };
  py.forBlock['mantik_veya'] = (block) => {
    const a = py.valueToCode(block, 'A', py.ORDER_LOGICAL_OR) || 'False';
    const b = py.valueToCode(block, 'B', py.ORDER_LOGICAL_OR) || 'False';
    return [`(${a} or ${b})`, py.ORDER_LOGICAL_OR];
  };

  py.forBlock['sayi_karsilastir'] = (block) => {
    const a = py.valueToCode(block, 'A', py.ORDER_RELATIONAL) || '0';
    const b = py.valueToCode(block, 'B', py.ORDER_RELATIONAL) || '0';
    const opMap = { LT: '<', LTE: '<=', EQ: '==', GTE: '>=', GT: '>' };
    const op = opMap[block.getFieldValue('OP')] || '<';
    return [`(${a} ${op} ${b})`, py.ORDER_RELATIONAL];
  };
  py.forBlock['ileri_ciz'] = (block) => {
    const px = py.valueToCode(block, 'PX', py.ORDER_NONE) || '0';
    return `drawForward(${px}, direction="${block.getFieldValue('YON') === 'GERI' ? 'backward' : 'forward'}")\n`;
  };
  py.forBlock['ileri_atla'] = (block) => `jumpForward(${Number(block.getFieldValue('PX'))}, direction="${block.getFieldValue('YON') === 'GERI' ? 'backward' : 'forward'}")\n`;
  py.forBlock['soru_sor'] = (block) => `answer = ask("${block.getFieldValue('SORU') || ''}")\n`;
  py.forBlock['cevap'] = () => ['answer', py.ORDER_ATOMIC];
  py.forBlock['saga_don_derece'] = (block) => {
    const deg = py.valueToCode(block, 'DEG', py.ORDER_NONE) || '0';
    return `turnRight(${deg})\n`;
  };
  py.forBlock['sola_don_derece'] = (block) => {
    const deg = py.valueToCode(block, 'DEG', py.ORDER_NONE) || '0';
    return `turnLeft(${deg})\n`;
  };
  py.forBlock['renk_ayarla'] = (block) => {
    const colorCode = py.valueToCode(block, 'COLOR', py.ORDER_NONE) || '"#8fe3ff"';
    return `setColor(${colorCode})\n`;
  };
  py.forBlock['renk_deger'] = (block) => [`"${block.getFieldValue('COLOR')}"`, py.ORDER_ATOMIC];
  py.forBlock['rastgele_renk_deger'] = () => ['randomColor()', py.ORDER_FUNCTION_CALL];
  py.forBlock['renk_degistir'] = (block) => `changeColor(${Number(block.getFieldValue('AMOUNT'))})\n`;
}

Kodro.registerCustomBlocks = registerCustomBlocks;
