// blockly-config.js
// Level'ın allowedBlocks listesine göre araç kutusu kurar, çalışma alanını
// verilen div'e enjekte eder ve "başla" bloğunu otomatik olarak çalışma
// alanına yerleştirir (Code.org'daki sabit "Çalıştığı zaman" bloğu gibi —
// öğrenci onu sürüklemez, hep orada durur, sadece altına blok ekler).

window.Kodro = window.Kodro || {};

// Üretilen kodu her zaman `new Function('program', code)` ya da
// `new GeneratorFunction('engine', code)` ile sarmalıyoruz — yani 'program'
// ve 'engine' isimleri üretilen kodun İÇİNDE zaten anlamlı birer parametre.
// Ders 7'den itibaren öğrenci kendi değişken ismini YAZABİLDİĞİ için,
// meraklı bir öğrenci değişkenine tam olarak "engine" ya da "program" adını
// verirse, Blockly'nin ürettiği "var engine = ..." satırı bizim enjekte
// ettiğimiz parametreyi GÖLGELER ve motor çağrıları anlamsızlaşır. Blockly'ye
// bu isimleri "rezerve" olarak bildiriyoruz — kullanıcı böyle bir isim
// yazarsa Blockly otomatik olarak "engine2" gibi çakışmayan bir isme çeviriyor.
if (typeof Blockly !== 'undefined') {
  if (Blockly.JavaScript && Blockly.JavaScript.addReservedWords) {
    Blockly.JavaScript.addReservedWords('engine,program');
  }
  if (Blockly.Python && Blockly.Python.addReservedWords) {
    Blockly.Python.addReservedWords('engine,program');
  }
}

// TÜRKÇE KARAKTER DÜZELTMESİ (Ders 8'de bulundu): Blockly'nin isim
// üretici sınıfı (Blockly.Names — hem değişken hem fonksiyon isimleri
// için kullanılıyor) ASCII olmayan karakterleri (ç, ğ, ı, İ, ö, ş, ü)
// tanımıyor ve onları "_C3_87" gibi anlamsız hex kodlarına çeviriyordu
// — örn. "Kare Çiz" fonksiyonu Python'da "Kare__C3_87iz" gibi bozuk bir
// isimle üretiliyordu. Çözüm: isim, Blockly'nin kendi sanitizasyonundan
// GEÇMEDEN ÖNCE Türkçe karakterleri ASCII karşılığına çeviriyoruz. Bu
// SADECE üretilen kod çıktısını etkiliyor — Blockly bloğunun kendisi
// (öğrencinin gördüğü "Kare Çiz" etiketi) Türkçe kalmaya devam ediyor.
// Böylece öğrenci fonksiyonlarına rahatça Türkçe isim verebilir (örn.
// "Çiçek Çiz", "Yıldız Çiz") ve üretilen Python/JS kodu hep temiz ASCII
// olur (örn. "Cicek_Ciz").
const TURKCE_ASCII_HARITASI = {
  'ç': 'c', 'Ç': 'C', 'ğ': 'g', 'Ğ': 'G', 'ı': 'i', 'İ': 'I',
  'ö': 'o', 'Ö': 'O', 'ş': 's', 'Ş': 'S', 'ü': 'u', 'Ü': 'U',
};
function turkceyiAsciiyeCevir(metin) {
  return String(metin).replace(/[çÇğĞıİöÖşŞüÜ]/g, (ch) => TURKCE_ASCII_HARITASI[ch] || ch);
}
if (typeof Blockly !== 'undefined' && Blockly.Names && Blockly.Names.prototype
    && !Blockly.Names.prototype._kodroTurkceYamasiUygulandi) {
  const orijinalGetName = Blockly.Names.prototype.getName;
  // safeName varsa çeviri orada yapılır: adı burada değiştirmek, değişkenin
  // kimlikle ve adla istendiği iki yerde farklı adlar ("hiz", "hiz2") üretiyordu
  const safeNameVar = !!Blockly.Names.prototype.safeName;
  Blockly.Names.prototype.getName = function (name, type) {
    return orijinalGetName.call(this, safeNameVar ? name : turkceyiAsciiyeCevir(name), type);
  };
  // Değişkenler kimlikle (id) istenince ad, yamadan sonra çözülüyor; son
  // temizleme adımında da Türkçe harfleri çevir (ör. "yükseklik" → "yukseklik")
  if (Blockly.Names.prototype.safeName) {
    const orijinalSafe = Blockly.Names.prototype.safeName;
    Blockly.Names.prototype.safeName = function (name) { return orijinalSafe.call(this, turkceyiAsciiyeCevir(name)); };
  }
  Blockly.Names.prototype._kodroTurkceYamasiUygulandi = true;
}

// "Değişkenler" araç kutusu kategorisi: Blockly'nin kendi HAZIR (custom=
// "VARIABLE" mantığıyla aynı) dinamik kategorisi — workspace'teki her
// değişken için otomatik "değeri al" / "değerini X yap" bloğu ve "Değişken
// oluştur..." butonu üretiyor.
//
// TEK FARKIMIZ: Blockly'nin ürettiği "değerini X yap" (variables_set)
// bloğu VARSAYILAN olarak BOŞ bir sayı soketiyle geliyor — küçük öğrenci
// için "buraya bir sayı sürükle" adımı kafa karıştırıcı oluyordu. Bu
// yüzden flyoutCategory()'nin döndürdüğü hazır blok listesini SADECE
// küçük bir ekleme için düzenliyoruz: her "değerini X yap" bloğuna
// varsayılan bir "0" değerli, AYRILABİLİR (gölge değil, normal) sayı
// bloğu ekliyoruz — böylece öğrenci soketi hiç boş görmüyor, direkt
// üstüne tıklayıp yazabiliyor, isterse sürükleyip çıkarıp yerine bir
// değişken ya da başka bir blok takabiliyor.
//
// ÖNEMLİ: registerToolboxCategoryCallback bir WORKSPACE instance metodu
// (Blockly üzerinde global değil) — her initBlocklyWorkspace() çağrısında
// (her seviye değişiminde YENİ workspace oluştuğu için) yeniden kaydediyoruz.
function registerVariableToolboxCategory(workspace) {
  if (!workspace || typeof workspace.registerToolboxCategoryCallback !== 'function') return;
  workspace.registerToolboxCategoryCallback('KODRO_DEGISKENLER', function (ws) {
    const blockList = Blockly.Variables.flyoutCategory(ws);
    blockList.forEach((el) => {
      // Blockly 13 listeyi JSON olarak veriyor
      if (el && el.kind === 'block' && el.type === 'variables_set') {
        if (!el.inputs) el.inputs = { VALUE: { block: { type: 'math_number', fields: { NUM: 0 } } } };
        return;
      }
      if (!el || el.tagName !== 'block' && el.tagName !== 'BLOCK') return;
      if (el.getAttribute('type') !== 'variables_set') return;
      const alreadyHasValue = Array.from(el.children || []).some((c) => (c.tagName || '').toLowerCase() === 'value');
      if (alreadyHasValue) return;
      const valueDom = Blockly.utils.xml.textToDom(
        '<xml><value name="VALUE"><block type="math_number"><field name="NUM">0</field></block></value></xml>'
      );
      el.appendChild(valueDom.firstChild);
    });
    return blockList;
  });
  // Oyun üniteleri: yalnız "fonksiyon" (dönüşsüz) bloğu ve çağrılar; "dönüş"lü
  // bloklar 3. sınıfta kafa karıştırıyor
  workspace.registerToolboxCategoryCallback('KODRO_FONKSIYONLAR', (ws) => Blockly.Procedures.flyoutCategory(ws)
    .filter((el) => !(el && (el.type === 'procedures_defreturn' || el.type === 'procedures_ifreturn'
      || (el.getAttribute && /procedures_(defreturn|ifreturn)/.test(el.getAttribute('type') || ''))))));
}

// Blok tiplerini mantıksal gruplara ayırıyoruz — bir seviyenin allowedBlocks
// listesi kalabalıklaştığında (örn. Ders 3'ün renkli ileri seviyeleri) düz
// bir liste halinde hepsini aynı flyout'a sıkıştırmak, blokların üst üste
// binmesine / kaydırma alanı olmamasına yol açıyordu. Kategorili araç
// kutusunda her kategori kendi (güvenilir biçimde kaydırılabilen) flyout'unu
// açıyor, bu yüzden blok sayısı arttıkça sorun yaşanmıyor.
const TOOLBOX_CATEGORIES = [
  { name: 'Hareket', colour: '160', types: ['ileri_git', 'geri_git', 'ileri_ciz', 'ileri_atla'] },
  { name: 'Dönüş', colour: '210', types: ['saga_don', 'sola_don', 'saga_don_derece', 'sola_don_derece'] },
  { name: 'Tekrar', colour: '290', types: ['tekrar_ok', 'tekrarla', 'surekli_tekrarla', 'olana_kadar_tekrarla', 'iken_tekrarla'] },
  { name: 'Sensörler', colour: '45', types: ['mesafe', 'hedefe_mesafe', 'nesne_sayisi', 'sensor_duvar', 'sensor_sag_duvar', 'sensor_sol_duvar', 'sensor_cukur', 'sensor_hedef', 'nesne_topla', 'topla_ok'] },
  // "Karşılaştırma" ayrı bir kategori DEĞİL artık — sayi_karsilastir ve
  // sayi_degeri, math_arithmetic/math_number ile birlikte tek bir
  // "Matematik" kategorisinde toplandı (hepsi zaten "sayılarla ilgili
  // bloklar" — ayrı bir bölüm gereksiz kalabalık yaratıyordu).
  // Ünite 9 (Oyun Atölyesi) blokları
  { name: 'Oyuncu', colour: '160', types: ['oy_zipla', 'oy_egil', 'oy_yukseklik', 'oy_suzul', 'oy_asagi'] },
  { name: 'Sahne', colour: '230', types: ['oy_gokyuzu'] },
  { name: 'Engeller', colour: '210', types: ['oy_her_engel', 'oy_engel_azalt', 'oy_engel_kaldir', 'oy_engel_genislet', 'oy_mesafe', 'oy_kaydir', 'oy_ucur', 'oy_bosluk_yuk', 'oy_bosluk_boyu'] },
  { name: 'Sensörler', colour: '45', types: ['oy_degiyor', 'oy_asagi_basili', 'oy_altta', 'oy_ustte'] },
  { name: 'Lazer', colour: '270', types: ['oy_iz', 'oy_iz_renk'] },
  { name: 'Puan ve Hız', colour: '330', types: ['oy_puan_artir', 'oy_puan_ayarla', 'oy_hiz_artir', 'oy_hiz_ayarla', 'oy_yercekimi_ayarla', 'oy_puan', 'oy_hiz', 'oy_yercekimi'] },
  { name: 'Kontrol', colour: '15', types: ['oy_eger', 'oy_veya', 'oy_bitir'] },
  { name: 'Matematik', colour: '75', types: ['math_arithmetic', 'math_number', 'sayi_karsilastir', 'sayi_degeri', 'oy_karsilastir', 'oy_rastgele'] },
  { name: 'Mantık', colour: '120', types: ['mantik_ve', 'mantik_veya'] },
  { name: 'Karar', colour: '15', types: ['eger_ise', 'eger_ise_degilse'] },
  // NOT: "math_change" ("N kadar değiştir") burada AYRI bir kategori
  // olarak YOK — canlı testle doğrulandı ki Blockly'nin kendi
  // flyoutCategory() mekanizması her değişken için bunu zaten otomatik
  // ekliyor (değişken oluşturulduğunda "Değişkenler" kategorisinde
  // "değerini X yap" + "N kadar değiştir" + "değerini oku" üçlüsü birlikte
  // beliriyor) — ayrıca eklemek gereksiz tekrara yol açardı.
  { name: 'Renk', colour: '300', types: ['renk_ayarla', 'renk_deger', 'rastgele_renk_deger', 'renk_degistir'] },
  // Ders 7 - S9/S10: "sor ve bekle" + "cevap" — sadece interpreted modda
  // (bkz. custom-blocks.js) anlamlı, bu yüzden sadece bu iki seviyenin
  // allowedBlocks'unda görünüyor.
  { name: 'Soru', colour: '20', types: ['soru_sor', 'cevap'] },
];

// Az sayıda blok tipi olan basit seviyelerde (Ders 1/2 ve Ders 3'ün ilk
// seviyeleri gibi) kategoriye gerek yok — tüm bloklar tek bir sürekli açık
// flyout'ta, tıklama gerektirmeden görünür. Bu, küçük yaş grubu için daha
// basit. Blok tipi sayısı bu eşiği geçince kategorili görünüme geçiyoruz.
const TOOLBOX_CATEGORY_THRESHOLD = 6;

// "renk ayarla" bloğu bir DEĞER SOKETİ istiyor (appendValueInput) — araç
// kutusunda boş bir soketle durmasın diye, varsayılan olarak önceden
// SEÇİLİ bir renkle (açık mavi) gelen "renkler" bloğu otomatik takılı
// geliyor. NOT: Bunu bilerek bir "gölge" (shadow) blok DEĞİL, normal bir
// blok yaptık — öğrencinin bu rengi tamamen SİLME (soketi boş bırakma)
// hakkı olsun istendi. Gölge bloklar Blockly'de silinemez/her zaman geri
// gelir; normal bloklar ise sürükleyip çöpe atılabilir.
//
// AYNI PRENSİP tüm "içinde sayı olan" soketler için geçerli: tekrarla'nın
// tekrar sayısı, dönüş bloklarının açısı, math_change'in artış miktarı,
// math_arithmetic'in iki sayısı, sayi_karsilastir'ın sağ tarafı — HİÇBİRİ
// "gölge" (shadow) değil, hepsi NORMAL (ayrılabilir) blok. Gölge bloklar
// soluk görünür ve söküLEMEZ — öğrenci onu tamamen çekip çıkaramaz, sadece
// üzerine başka bir blok bindirip görünmez kılabilir. Bunun yerine normal
// blok kullanınca öğrenci onu gerçekten SÜRÜKLEYİP soketten AYIRABİLİYOR,
// sonra yerine bir değişken ya da başka bir hesaplama takabiliyor.
//
// VARSAYILAN SAYILAR bilerek "doğru cevaba" benzemeyen, nötr değerler —
// örn. "tekrarla" için 4 YERİNE farklı bir sayı kullanıyoruz, çünkü kare
// çiziminde doğru cevap tam olarak 4 kenar; toolbox'ta hazır "4" görmek
// öğrenciye cevabı baştan söylemiş oluyordu. Aynı sebeple math_arithmetic
// varsayılanı "360 ÷ 4" değil, nötr bir "0 + 0" (toplama, ADD) işlemi.
function blockXml(type) {
  if (Kodro.oyunBlokOzel && Kodro.oyunBlokOzel[type]) return Kodro.oyunBlokOzel[type]; // bölüme özel hazır hâl
  if (Kodro.oyunBlokXml && Kodro.oyunBlokXml[type]) return Kodro.oyunBlokXml[type];
  if (type === 'renk_ayarla') {
    return '<block type="renk_ayarla"><value name="COLOR"><block type="renk_deger"><field name="COLOR">#8fe3ff</field></block></value></block>';
  }
  if (type === 'sayi_karsilastir') {
    return '<block type="sayi_karsilastir"><value name="B"><block type="sayi_degeri"><field name="NUM">1</field></block></value></block>';
  }
  if (type === 'math_change') {
    return '<block type="math_change"><value name="DELTA"><block type="math_number"><field name="NUM">1</field></block></value></block>';
  }
  if (type === 'tekrar_ok') return `<block type="tekrar_ok"><field name="N">${Kodro.tekrarVarsayilan || 2}</field></block>`;
  if (type === 'tekrarla') {
    // Bilerek 4 DEĞİL — kare çiziminde doğru cevap 4 olduğu için, araç
    // kutusunda hazır "4" görmek öğrenciye cevabı vermiş olurdu.
    return '<block type="tekrarla"><value name="TIMES"><block type="math_number"><field name="NUM">' + (Kodro.tekrarVarsayilan || 10) + '</field></block></value></block>';
  }
  if (type === 'saga_don_derece' || type === 'sola_don_derece') {
    return `<block type="${type}"><value name="DEG"><block type="math_number"><field name="NUM">90</field></block></value></block>`;
  }
  if (type === 'ileri_ciz') {
    return '<block type="ileri_ciz"><value name="PX"><block type="math_number"><field name="NUM">100</field></block></value></block>';
  }
  if (type === 'math_arithmetic') {
    return '<block type="math_arithmetic"><field name="OP">ADD</field>' +
      '<value name="A"><block type="math_number"><field name="NUM">0</field></block></value>' +
      '<value name="B"><block type="math_number"><field name="NUM">0</field></block></value></block>';
  }
  return `<block type="${type}"></block>`;
}

function buildToolboxXml(allowedBlocks) {
  // "degiskenler" / "fonksiyonlar" özel işaretler — sabit bir blok tipi
  // DEĞİL, dinamik (workspace'e göre değişen) bir kategori isteği. Bu
  // yüzden her zaman kategorili görünüme geçiyoruz.
  const wantsVariables = allowedBlocks.includes('degiskenler');
  const sadeFonk = allowedBlocks.includes('fonksiyonlar_sade');
  const wantsProcedures = allowedBlocks.includes('fonksiyonlar') || sadeFonk;

  // Okul öncesi / 1. sınıf: hep düz liste (kategori yazısını okuyamazlar)
  const minikMi = Kodro.minikBlok && allowedBlocks.every((b) => Object.values(Kodro.minikBlok).includes(b));
  if ((minikMi || allowedBlocks.length <= TOOLBOX_CATEGORY_THRESHOLD) && !wantsVariables && !wantsProcedures) {
    const blocks = allowedBlocks.map(blockXml).join('');
    return `<xml xmlns="https://developers.google.com/blockly/xml">${blocks}</xml>`;
  }

  const allowedSet = new Set(allowedBlocks);
  const categories = TOOLBOX_CATEGORIES.map((cat) => {
    const typesInLevel = cat.types.filter((t) => allowedSet.has(t));
    if (typesInLevel.length === 0) return '';
    const blocks = typesInLevel.map(blockXml).join('');
    return `<category name="${cat.name}" colour="${cat.colour}">${blocks}</category>`;
  }).join('');
  const variablesCategory = wantsVariables
    ? '<category name="Değişkenler" colour="330" custom="KODRO_DEGISKENLER"></category>'
    : '';
  // "Fonksiyonlar" kategorisi Blockly'nin kendi hazır custom="PROCEDURE"
  // mekanizması — workspace'te tanımlı her fonksiyon için otomatik bir
  // "çağır" bloğu üretiyor (Değişkenler'in get/set'i otomatik üretmesi
  // gibi). Ders 8 - S2'de "Kare Çiz" fonksiyonu workspace'e önceden
  // yüklendiği için bu kategori açılınca doğrudan "Kare Çiz" çağırma
  // bloğunu gösteriyor — öğrencinin fonksiyonu SIFIRDAN tanımlamasına
  // gerek yok, sadece kullanması yeterli.
  const proceduresCategory = wantsProcedures
    ? `<category name="Fonksiyonlar" colour="290" custom="${sadeFonk ? 'KODRO_FONKSIYONLAR' : 'PROCEDURE'}"></category>`
    : '';
  return `<xml xmlns="https://developers.google.com/blockly/xml">${categories}${variablesCategory}${proceduresCategory}</xml>`;
}

function initBlocklyWorkspace(divId, allowedBlocks, maxBlocks, character, savedXml, lockedXml, auxiliaryXml, ops = {}) {
  // ops: {olcek, enCok: {blokTipi: adet}, yapboz} — küçük sınıfların ayarları
  const toolboxXml = ops.yapboz ? undefined : buildToolboxXml(allowedBlocks);
  const workspace = Blockly.inject(divId, {
    toolbox: toolboxXml,
    media: './js/vendor/blockly/media/', // internet gerekmesin diye yerel kopya
    sounds: false, // sesleri aşağıda gömülü veriden yüklüyoruz (file:// uyumlu)
    scrollbars: true,
    move: { scrollbars: true, drag: true, wheel: true }, // tekerlek kod alanını aşağı yukarı kaydırır
    trashcan: !ops.yapboz,
    maxInstances: ops.enCok,
    zoom: {
      controls: true,
      wheel: false, // fare tekerleğiyle YANLIŞLIKLA büyütme/küçültmeyi engelliyoruz
      startScale: ops.olcek || 1,
      maxScale: 2.5,
      minScale: 0.4,
      scaleSpeed: 1.2,
    },
    theme: Kodro.blocklyTheme,
    maxBlocks: maxBlocks ? maxBlocks + 1 : Infinity, // +1: başla bloğu da sayılıyor
  });

  const blocklySounds = Kodro.blocklySounds || {};
  const audio = workspace.getAudioManager();
  Object.keys(blocklySounds).forEach((ad) => audio.load([blocklySounds[ad]], ad === 'delete_' ? 'delete' : ad));

  registerVariableToolboxCategory(workspace);

  // Ders 7 - S9: "hazır kod" — SEVİYENİN KENDİSİNDE tanımlı, öğrencinin
  // kaydettiği bir çözüm DEĞİL (savedXml'den farkı bu — o öğrencinin
  // KENDİ ilerlemesi, bu ise seviyeyle birlikte HER ZAMAN aynı gelen bir
  // referans/demo kodu). Yüklenince tüm bloklar ALTIN renge boyanıp
  // silinemez/taşınamaz hale getiriliyor — öğrenci okuyup inceleyebiliyor
  // ama bozamıyor.
  if (ops.yapboz) {
    // Yapbozda başlangıç bloğu yok; parçaları main.js yerleştiriyor
  } else if (ops.sablon) {
    // Oyun Atölyesi: hazır olay blokları (başlıkları main.js silinemez yapıyor)
    Blockly.Xml.domToWorkspace(Blockly.utils.xml.textToDom(ops.sablon), workspace);
  } else if (lockedXml) {
    const dom = Blockly.utils.xml.textToDom(lockedXml);
    Blockly.Xml.domToWorkspace(dom, workspace);
    const LOCKED_COLOUR = '#D4A017'; // altın
    workspace.getAllBlocks(false).forEach((b) => {
      b.setDeletable(false);
      b.setMovable(false);
      b.setColour(LOCKED_COLOUR);
    });
  } else if (savedXml) {
    // Bu seviye daha önce başarıyla çözülmüş — o çözümü olduğu gibi geri getiriyoruz.
    const dom = Blockly.utils.xml.textToDom(savedXml);
    Blockly.Xml.domToWorkspace(dom, workspace);
  } else {
    const starterType = character === 'orbi' ? 'orbi_basla' : 'kodro_basla';
    const starter = workspace.newBlock(starterType);
    starter.initSvg();
    starter.render();
    starter.moveBy(24, 24);
    starter.setDeletable(false);
    starter.setMovable(false);

    // Ders 8 - S2: "Kare Çiz" gibi ÖNCEDEN HAZIRLANMIŞ ama ALTIN/kilitli
    // OLMAYAN bir fonksiyon tanımı — Ders 7 - S9'daki "hazır kod"dan farkı
    // bu: öğrenci bu fonksiyonu SİLEMEZ (yanlışlıkla bozmasın diye) ama
    // TAŞIYABİLİR — bu bir "izle ve öğren" demosu değil, gerçekten
    // KULLANACAĞI bir araç — bu yüzden doğal Blockly rengini koruyor,
    // altına boyanmıyor.
    if (auxiliaryXml) {
      const dom = Blockly.utils.xml.textToDom(auxiliaryXml);
      const existingIds = new Set(workspace.getAllBlocks(false).map((b) => b.id));
      Blockly.Xml.domToWorkspace(dom, workspace);
      workspace.getAllBlocks(false).forEach((b) => {
        if (existingIds.has(b.id)) return; // başla bloğuna dokunma
        // NOT (güncelleme): İlk tasarımda bu bloklar setMovable(false) ile
        // TAŞINAMAZ yapılmıştı ("yanlışlıkla bozmasın" mantığıyla) — ama bu,
        // "başla" bloğuyla üst üste geldiğinde öğrencinin/öğretmenin bloğu
        // fareyle tutup uzaklaştıramaması gibi gerçek bir kullanılabilirlik
        // sorunu yarattı. Artık sadece SİLİNEMEZ (yanlışlıkla silinip
        // kaybolmasın diye) ama TAŞINABİLİR — konumu serbestçe değiştirilebilir.
        b.setDeletable(false);
      });
      // "başla" bloğu ile hazır yardımcı fonksiyon bloğu (örn. Ders 8 - S2'deki
      // "Kare Çiz") uzaktaki koordinatlara yerleştiriliyor ki üst üste
      // binmesinler (bkz. levels-ders8.js'deki yorum) — ama bu yüzden ikisi
      // varsayılan görünümde AYNI ANDA görünmeyebilir. scrollCenter() ikisini
      // de kapsayan görünümü ortalıyor, öğrenci fonksiyonu bulmak için
      // manuel kaydırmak zorunda kalmasın diye.
      workspace.scrollCenter();
    }
  }

  // Tekerlek tek başına kaydırır, Ctrl (veya Cmd) ile kod alanını büyütüp
  // küçültür. Olay Blockly'ye gitmeden yakalanıyor ki aynı anda kaydırmasın.
  const blocklyDiv = document.getElementById(divId);
  blocklyDiv.addEventListener(
    'wheel',
    (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      e.stopPropagation();
      workspace.zoomCenter(e.deltaY > 0 ? -1 : 1);
    },
    { passive: false, capture: true }
  );

  return workspace;
}

function findStarterBlock(workspace) {
  return workspace.getTopBlocks(false).find(
    (b) => b.type === 'kodro_basla' || b.type === 'orbi_basla'
  ) || null;
}

// ÖNEMLİ: workspaceToCode() TÜM üst-seviye blokları işler — "başla" bloğuna
// bağlı olsun ya da olmasın. Bu yüzden burada bilerek sadece "başla" bloğunun
// kendisinden kod üretiyoruz (blockToCode), böylece bağlı olmayan bloklar
// hiçbir zaman çalışamaz — Blockly'nin "devre dışı blok" mekanizmasının
// düzgün çalışıp çalışmadığına bağımlı olmayan, mimari düzeyde bir garanti.
// Ders 1/2/3: düz komut dizisi (eskisi gibi, hiç değişmedi).
// Ders 4+: sensör sonuçları çalışma anındaki konuma bağlı olduğu için
// önceden bir diziye "düzleştirilemez" — bunun yerine bir GENERATOR
// FONKSİYONU üretiyoruz, Executor bunu adım adım (her yield'de durarak)
// yorumluyor. Hangi modun kullanılacağını main.js, seviye yüklenmeden hemen
// önce Kodro.setInterpretedMode(true/false) ile belirliyor.
Kodro._interpretedMode = false;
function setInterpretedMode(on) {
  Kodro._interpretedMode = !!on;
}

// ÖNEMLİ BUG DÜZELTMESİ (Ders 7'de bulundu): Blockly.JavaScript.blockToCode()
// DOĞRUDAN çağrılıyordu — ama bir workspace'teki DEĞİŞKEN TANIMLAMALARI
// ("var kenarsayisi;") sadece generator'ın init()/finish() adımlarında
// ekleniyor (bkz. Blockly'nin resmi Generator sınıfı: workspaceToCode()
// önce init(workspace) çağırır, blockToCode() ile kod üretir, sonra
// finish(code) ile tanımlamaları başa ekler). Bu adımlar atlanınca "değeri
// oku"/"değerini ayarla" blokları ÇALIŞIYORMUŞ GİBİ görünüyordu (hata
// vermiyordu) ama üretilen kodda "kenarsayisi = 4;" satırı hiçbir zaman
// "var kenarsayisi;" ile önce TANIMLANMIYORDU — bazı tarayıcı/çalıştırma
// bağlamlarında bu sessizce global bir değişken oluşturuyor, throw
// etmiyor ama name-database'in (getVariableName'ın kullandığı) düzgün
// init edilmemiş olması yüzünden üretilen kod hiç çalışmıyor ya da yanlış
// çalışıyordu. init()/finish() eklenmeden önce Ders 1-6 bu hatayı hiç
// göstermedi çünkü hiçbiri gerçek Blockly "değişken" bloklarını
// kullanmıyordu (Ders 7 ilk kullanan ders).
function generateProgram(workspace) {
  // ÖNEMLİ (Ders 8'de bulundu): Blockly.JavaScript.blockToCode(starter)
  // SADECE "başla" bloğunu (ve onun altına bağlı olanları) işliyordu.
  // Fonksiyon TANIMLARI (procedures_defnoreturn) "başla" bloğuna bağlı
  // DEĞİL — workspace'te BAĞIMSIZ, üstte duran ayrı bir blok. blockToCode
  // sadece verilen bloğu işlediği için bu tanım hiç işlenmiyor, fonksiyonun
  // "function KareÇiz() {...}" kod satırı hiç üretilmiyordu — sonuçta
  // "Kare Çiz" çağrıldığında ReferenceError: fonksiyon tanımlı değil.
  // workspaceToCode(), workspace'teki TÜM üst seviye blokları (başla +
  // her fonksiyon tanımı) sırayla işliyor — bu, Blockly'nin resmi/önerilen
  // yöntemi (init + tüm üst blokları gez + finish, hepsini otomatik yapıyor).
  // workspaceToCode() init/finish adımlarını KENDİSİ hallediyor.
  const code = Blockly.JavaScript.workspaceToCode(workspace);
  Kodro.donguSifirla(); // döngü koruması (sayi-siniri.js)

  if (Kodro._interpretedMode) {
    // FONKSİYON TANIMLARINI GENERATOR'A ÇEVİRME (bkz. custom-blocks.js'teki
    // uzun not — "Kodro hareket etmiyor" hatasının GERÇEK kök nedeni ve
    // düzeltmesi burada): Blockly'nin procedures_defnoreturn/defreturn
    // üreticileri kodu blok bazında DÖNÜŞ DEĞERİYLE vermiyor (generator'ın
    // kendi definitions_ haritasına yazıp null dönüyor), bu yüzden blok
    // seviyesinde bir sarmalama işe yaramıyordu. Onun yerine, workspaceToCode
    // TÜM kodu (tanımlar + çağrılar) tek bir metin olarak DÖNDÜRDÜKTEN
    // SONRA, bu düz metin üzerinde satır başındaki HER "function " ifadesini
    // "function* " ile değiştiriyoruz. Bu kod tabanında satır başında
    // "function " üreten TEK kaynak Blockly'nin fonksiyon tanımları olduğu
    // için (özel bloklarımızın hiçbiri ham "function" bildirimi üretmiyor)
    // bu genel değişim güvenli. Çağrı tarafı ("KareTopla();" -> "yield*
    // KareTopla();") zaten custom-blocks.js'teki procedures_callnoreturn/
    // callreturn sarmalamasıyla doğru üretiliyor (bkz. oradaki not) —
    // burada sadece TANIM tarafını düzeltiyoruz.
    const interpretedCode = code.replace(/^function\s+/gm, 'function* ');
    // eslint-disable-next-line no-new-func
    const GeneratorFunction = Object.getPrototypeOf(function* () {}).constructor;
    try {
      return new GeneratorFunction('engine', interpretedCode || '');
    } catch (err) {
      // Derleme başarısız oldu — üretilen kodu konsola basıyoruz ki hatanın
      // TAM OLARAK nerede olduğu (regex dönüşümünden önceki/sonraki hal)
      // görülebilsin, sonra hatayı yeniden fırlatıyoruz (main.js'teki
      // runBtn handler'ı bunu yakalayıp kullanıcıya mesaj gösteriyor).
      console.error('Interpreted mod kod derleme hatası:', err);
      console.error('Ham (dönüşümden önce) kod:\n', code);
      console.error('Dönüştürülmüş (function* uygulanmış) kod:\n', interpretedCode);
      throw err;
    }
  }

  const program = [];
  // eslint-disable-next-line no-new-func
  const run = new Function('program', code || '');
  run(program);
  return program;
}

function generatePythonCode(workspace) {
  // Aynı düzeltme (bkz. generateProgram) — fonksiyon tanımları da Python
  // önizlemesine dahil olsun diye workspaceToCode kullanıyoruz.
  return Blockly.Python.workspaceToCode(workspace);
}

Kodro.findStarterBlock = findStarterBlock;
Kodro.initBlocklyWorkspace = initBlocklyWorkspace;
Kodro.generateProgram = generateProgram;
Kodro.generatePythonCode = generatePythonCode;
Kodro.setInterpretedMode = setInterpretedMode;
