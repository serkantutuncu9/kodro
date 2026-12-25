// levels-ders7.js
// Ünite 7: Değişkenler — ORBİ'nin lazer çizim dünyasında (Ünite 3'ün DrawEngine
// motoru, mode:'draw'). Serkan'ın verdiği tam talimat üzerine tasarlandı:
//
//   S1: 200px kare, DEĞİŞKEN gerekmiyor — ORBİ sol üste yakın bir yerden
//       başlıyor, öğrenci alışkın olduğu yöntemle (tekrarla 4 kere, sabit
//       sayılarla) kareyi çiziyor. Bu ders için ısınma turu.
//   S2: 300px kare — ama "tekrarla" bloğunun tekrar sayısı kutusuna sabit
//       "4" yazmak YASAK: öğrenci kendi "kenar sayısı" (istediği isimle)
//       değişkenini oluşturup o soketе TAKMAK zorunda. Denemeden geçmeye
//       çalışırsa (Çalıştır'a basınca) bir uyarı penceresi çıkıyor.
//   S3: Yine 300px kare — ama bu sefer dönüş açısı da sabit "90" olamıyor;
//       öğrenciye "dönüş açısı = 360 / kenar sayısı" formülü açıklanıyor,
//       bu hesaplamayı (kenar sayısı değişkenini kullanarak) "kaç derece
//       dön" bloğunun soketine kendisi kurmak zorunda.
//
// MİMARİ NOT: Bu üç seviye "tekrarla" ve "kaç derece dön" bloklarının artık
// SABİT ALAN değil DEĞER SOKETİ olmasına dayanıyor (bkz. custom-blocks.js) —
// böylece bu soketlere "değişkenler" kategorisinden bir "değişkeni oku"
// bloğu (ya da "360 / kenar_sayisi" gibi bir bölme işlemi) takılabiliyor.
// Zorunluluk kontrolü main.js'teki validateVariableUsage() ile "Çalıştır"a
// basılan anda yapılıyor — currentLevel.requireVariableInRepeat ve
// requireVariableInTurn bayrakları bunu tetikliyor.
//
// GEOMETRİ NOT: ORBİ'nin çizim yönü (heading) DERS 3'teki kareler gibi 0°
// (yukarı) değil, 90° (sağa) olarak başlıyor — böylece kare, başlangıç
// noktasından SAĞA ve AŞAĞIYA doğru büyüyor. Bu, "sol üstte yakın bir
// yerden başlayacak" isteğiyle doğal olarak örtüşüyor (kare tuvalin
// içine doğru çiziliyor, dışına taşmıyor). Şekil eşleştirmesi (bkz.
// main.js checkShapeMatch) mutlak yöne değil GÖRECELİ dönüşlere baktığı
// için startHeading değişikliği targetShape'i etkilemiyor.

window.Kodro = window.Kodro || {};

Kodro.ders7Levels = {

  // -----------------------------------------------------------------------
  // S1 — "200'lük Kare" (ısınma turu, değişken gerekmiyor)
  // -----------------------------------------------------------------------
  'ders7-level1': {
    id: 'ders7-level1',
    mode: 'draw',
    character: 'orbi',
    title: "200'lük Kare",
    instruction: 'Kenar uzunluğu 200 piksel olan bir kare çiz. Bu ünitede değişkenleri öğreneceğiz — ama önce alıştığın yöntemle bir ısınalım!',
    hints: [
      '"Tekrarla" bloğunun içine "200 piksel ileri çiz" ve "90 derece sağa dön" koy.',
      'Tekrar sayısını 4 yap — bir kenar + bir dönüş, dört kere, tam bir kare oluşturur.',
      'Bu seviyede henüz bir değişkene ihtiyacın yok — sıradaki seviyede işler değişecek!',
    ],
    startXFrac: 0.18,
    startYFrac: 0.18,
    startHeading: 90,
    targetShape: [
      { length: 200, turn: 0 },
      { length: 200, turn: 90 },
      { length: 200, turn: 90 },
      { length: 200, turn: 90 },
    ],
    allowedBlocks: [
      'ileri_ciz', 'saga_don_derece', 'sola_don_derece', 'tekrarla',
      'surekli_tekrarla', 'olana_kadar_tekrarla',
      'renk_ayarla', 'renk_deger', 'rastgele_renk_deger', 'renk_degistir',
    ],
  },

  // -----------------------------------------------------------------------
  // S2 — "300'lük Kare, Değişkenli" — tekrar sayısında ZORUNLU değişken
  // -----------------------------------------------------------------------
  'ders7-level2': {
    id: 'ders7-level2',
    mode: 'draw',
    character: 'orbi',
    title: "300'lük Kare — Değişkenli",
    instruction: 'Yine bir kare çiz, bu sefer 300 piksel — ama "tekrarla" kutusuna sabit bir sayı YAZAMAZSIN! Önce kendi "kenar sayısı" değişkenini oluşturup ona 4 değerini ver, sonra "tekrarla" bloğunun tekrar sayısı kutusuna o değişkeni tak.',
    hints: [
      '"Değişkenler" kategorisinden "Değişken oluştur..." ile yeni bir değişken yap — istediğin ismi verebilirsin (örn. "kenar_sayisi", "n", ne istersen).',
      'O değişkene "değerini X yap" bloğuyla 4 değerini ver. Sonra "tekrarla" bloğunun tekrar sayısı kutusuna, sabit sayı yerine "değerini oku" bloğunu tak.',
      'İçine "300 piksel ileri çiz" ve "90 derece sağa dön" koy. Değişken kullanmadan Çalıştır\'a basarsan bir uyarı göreceksin — bu bilerek böyle, değişkeni gerçekten kullanmanı istiyoruz!',
    ],
    startXFrac: 0.15,
    startYFrac: 0.15,
    startHeading: 90,
    targetShape: [
      { length: 300, turn: 0 },
      { length: 300, turn: 90 },
      { length: 300, turn: 90 },
      { length: 300, turn: 90 },
    ],
    allowedBlocks: [
      'ileri_ciz', 'saga_don_derece', 'sola_don_derece', 'tekrarla', 'surekli_tekrarla', 'olana_kadar_tekrarla', 'degiskenler',
      'math_arithmetic', 'sayi_karsilastir', 'sayi_degeri', 'mantik_ve', 'mantik_veya',
      'renk_ayarla', 'renk_deger', 'rastgele_renk_deger', 'renk_degistir',
    ],
    requireVariableInRepeat: true,
  },

  // -----------------------------------------------------------------------
  // S3 — "300'lük Kare, Dönüş Açısı da Değişkenli"
  // -----------------------------------------------------------------------
  'ders7-level3': {
    id: 'ders7-level3',
    mode: 'draw',
    character: 'orbi',
    title: "300'lük Kare — Açı da Değişkenli",
    instruction: 'Aynı kare, ama bu sefer dönüş açısını da SEN hesaplayacaksın! Bir şeklin köşelerinde toplam 360 derece dönülür — bu yüzden dönüş açısı her zaman "360 ÷ kenar sayısı"dır. Kare için: 360 ÷ 4 = 90.',
    hints: [
      'Yine bir "kenar_sayisi" değişkeni oluştur, 4 yap. "tekrarla" bloğunun tekrar sayısına bu değişkeni tak (S2\'deki gibi).',
      '"Matematik" ya da "Karşılaştırma" kategorisindeki bölme işlemini kullanarak "360 ÷ kenar_sayisi" hesabını kur, bunu "derece dön" bloğunun açı kutusuna tak — sabit "90" yazmak yerine!',
      'Böylece kodun sadece "kenar_sayisi" değerini değiştirerek herhangi bir düzgün çokgen çizebilecek hale geliyor — 90 sabit bir sayı değil, kareye ÖZEL bir sonuç artık.',
    ],
    startXFrac: 0.15,
    startYFrac: 0.15,
    startHeading: 90,
    targetShape: [
      { length: 300, turn: 0 },
      { length: 300, turn: 90 },
      { length: 300, turn: 90 },
      { length: 300, turn: 90 },
    ],
    allowedBlocks: [
      'ileri_ciz', 'saga_don_derece', 'sola_don_derece', 'tekrarla', 'surekli_tekrarla', 'olana_kadar_tekrarla', 'degiskenler',
      'math_arithmetic', 'sayi_karsilastir', 'sayi_degeri', 'mantik_ve', 'mantik_veya',
      'renk_ayarla', 'renk_deger', 'rastgele_renk_deger', 'renk_degistir',
    ],
    requireVariableInRepeat: true,
    requireVariableInTurn: true,
  },

  // -----------------------------------------------------------------------
  // S4 — "Eşkenar Üçgen"
  // -----------------------------------------------------------------------
  'ders7-level4': {
    id: 'ders7-level4',
    mode: 'draw',
    character: 'orbi',
    title: 'Eşkenar Üçgen',
    instruction: 'Şimdi öğrendiklerini FARKLI bir şekle uygula: kenar uzunluğu 300 piksel olan bir eşkenar üçgen çiz. Aynı formül, farklı kenar sayısı!',
    hints: [
      '"kenar_sayisi" değişkenini bu sefer 3 yap — üçgenin 3 kenarı var.',
      'Dönüş açısı yine "360 ÷ kenar_sayisi" — ama artık 90 değil, 120 derece çıkacak. Hesabı SEN kurmana gerek yok, aynı bloğu (360 ÷ kenar_sayisi) tekrar kullan, sayı otomatik değişecek.',
      'Kodun neredeyse S3\'teki ile birebir aynı — sadece "kenar_sayisi"nin değeri değişti. Bu, değişkenlerin gerçek gücü: aynı kod, farklı şekiller!',
    ],
    startXFrac: 0.15,
    startYFrac: 0.15,
    startHeading: 90,
    targetShape: [
      { length: 300, turn: 0 },
      { length: 300, turn: 120 },
      { length: 300, turn: 120 },
    ],
    allowedBlocks: [
      'ileri_ciz', 'saga_don_derece', 'sola_don_derece', 'tekrarla', 'surekli_tekrarla', 'olana_kadar_tekrarla', 'degiskenler',
      'math_arithmetic', 'sayi_karsilastir', 'sayi_degeri', 'mantik_ve', 'mantik_veya',
      'renk_ayarla', 'renk_deger', 'rastgele_renk_deger', 'renk_degistir',
    ],
    requireVariableInRepeat: true,
    requireVariableInTurn: true,
  },

  // -----------------------------------------------------------------------
  // S5 — "Düzgün Beşgen"
  // -----------------------------------------------------------------------
  'ders7-level5': {
    id: 'ders7-level5',
    mode: 'draw',
    character: 'orbi',
    title: 'Düzgün Beşgen',
    instruction: 'Kenar uzunluğu 200 piksel olan düzgün bir beşgen (5 kenarlı şekil) çiz.',
    hints: [
      '"kenar_sayisi"ni 5 yap. Geri kalan her şey aynı — "tekrarla kenar_sayisi kere: 200 piksel ileri çiz, (360 ÷ kenar_sayisi) derece sağa dön".',
      '360 ÷ 5 = 72 derece — hesabı sen yapmana gerek yok, bloğun kendisi hesaplıyor.',
      'Bu noktada fark ettin mi: TEK bir kod kalıbı sonsuz sayıda düzgün çokgen çizebiliyor, sadece kenar_sayisi\'ni değiştirerek!',
    ],
    startXFrac: 0.3,
    startYFrac: 0.15,
    startHeading: 90,
    targetShape: [
      { length: 200, turn: 0 },
      { length: 200, turn: 72 },
      { length: 200, turn: 72 },
      { length: 200, turn: 72 },
      { length: 200, turn: 72 },
    ],
    allowedBlocks: [
      'ileri_ciz', 'saga_don_derece', 'sola_don_derece', 'tekrarla', 'surekli_tekrarla', 'olana_kadar_tekrarla', 'degiskenler',
      'math_arithmetic', 'sayi_karsilastir', 'sayi_degeri', 'mantik_ve', 'mantik_veya',
      'renk_ayarla', 'renk_deger', 'rastgele_renk_deger', 'renk_degistir',
    ],
    requireVariableInRepeat: true,
    requireVariableInTurn: true,
  },

  // -----------------------------------------------------------------------
  // S6 — "Düzgün Altıgen"
  // -----------------------------------------------------------------------
  'ders7-level6': {
    id: 'ders7-level6',
    mode: 'draw',
    character: 'orbi',
    title: 'Düzgün Altıgen',
    instruction: 'Kenar uzunluğu 200 piksel olan düzgün bir altıgen (6 kenarlı şekil) çiz.',
    hints: [
      '"kenar_sayisi"ni 6 yap. Kod kalıbı yine aynı.',
      '360 ÷ 6 = 60 derece.',
      'Bal peteklerindeki şekli hatırlıyor musun? O da düzgün bir altıgen!',
    ],
    startXFrac: 0.3,
    startYFrac: 0.15,
    startHeading: 90,
    targetShape: [
      { length: 200, turn: 0 },
      { length: 200, turn: 60 },
      { length: 200, turn: 60 },
      { length: 200, turn: 60 },
      { length: 200, turn: 60 },
      { length: 200, turn: 60 },
    ],
    allowedBlocks: [
      'ileri_ciz', 'saga_don_derece', 'sola_don_derece', 'tekrarla', 'surekli_tekrarla', 'olana_kadar_tekrarla', 'degiskenler',
      'math_arithmetic', 'sayi_karsilastir', 'sayi_degeri', 'mantik_ve', 'mantik_veya',
      'renk_ayarla', 'renk_deger', 'rastgele_renk_deger', 'renk_degistir',
    ],
    requireVariableInRepeat: true,
    requireVariableInTurn: true,
  },

  // -----------------------------------------------------------------------
  // S7 — "360 Kenarlı Şekil" (neredeyse bir çember!)
  // -----------------------------------------------------------------------
  'ders7-level7': {
    id: 'ders7-level7',
    tekrarSinir: 360, // çember/360 kenar: üç basamak gerekli
    mode: 'draw',
    character: 'orbi',
    title: '360 Kenarlı Şekil',
    instruction: 'Kenar uzunluğu SADECE 2 piksel olan, 360 kenarlı bir şekil çiz. Her köşede 360 ÷ 360 = 1 derece dönülecek. Sonucu görünce şaşıracaksın!',
    hints: [
      '"kenar_sayisi"ni 360 yap. Kenar uzunluğu bu sefer 2 piksel — kısacık bir çizgi.',
      'Kod kalıbı YİNE aynı: "tekrarla kenar_sayisi kere: 2 piksel ileri çiz, (360 ÷ kenar_sayisi) derece sağa dön".',
      '360 tane kısacık kenar ve 1\'er derecelik 360 dönüş... bu sana neyi hatırlatıyor? Bir üçgenden, kareden, beşgenden çok daha "yuvarlak" bir şey çıkacak!',
    ],
    startXFrac: 0.5,
    startYFrac: 0.3,
    startHeading: 90,
    targetShape: Array.from({ length: 360 }, (_, i) => ({ length: 2, turn: i === 0 ? 0 : 1 })),
    allowedBlocks: [
      'ileri_ciz', 'saga_don_derece', 'sola_don_derece', 'tekrarla', 'surekli_tekrarla', 'olana_kadar_tekrarla', 'degiskenler',
      'math_arithmetic', 'sayi_karsilastir', 'sayi_degeri', 'mantik_ve', 'mantik_veya',
      'renk_ayarla', 'renk_deger', 'rastgele_renk_deger', 'renk_degistir',
    ],
    requireVariableInRepeat: true,
    requireVariableInTurn: true,
  },

  // -----------------------------------------------------------------------
  // S8 — "Güneş Patlaması" (360 kenarlı, ileri-geri deseni)
  // -----------------------------------------------------------------------
  'ders7-level8': {
    id: 'ders7-level8',
    tekrarSinir: 360, // çember/360 kenar: üç basamak gerekli
    mode: 'draw',
    character: 'orbi',
    title: 'Güneş Patlaması',
    instruction: 'ORBİ bu sefer merkeze her seferinde geri dönecek: 150 piksel ileri git, 150 piksel geri gel, 1 derece dön — bunu 360 kere tekrarla. Değişkeni yine kullan, sonucu göreceksin!',
    hints: [
      '"kenar_sayisi"ni 360 yap. Döngünün içine SIRAYLA üç blok koy: "150 piksel ileri çiz", "150 piksel GERİ çiz" ("çiz" bloğunun yön kısmını "geri" yap), "(360 ÷ kenar_sayisi) derece sağa dön".',
      'ORBİ her turda merkeze geri dönüyor, birazcık dönüyor, tekrar dışarı çiziyor — 360 kere. Kısa çizgiler değil, merkezden çıkan UZUN ışınlar bu sefer!',
      'Sonuç bir güneş ya da çiçek gibi görünecek — tam bir "patlama" deseni. Aynı "kenar_sayisi kere tekrarla + 360/kenar_sayisi derece dön" kalıbı, çok farklı bir görsel sonuç!',
    ],
    startXFrac: 0.5,
    startYFrac: 0.5,
    startHeading: 90,
    targetShape: Array.from({ length: 720 }, (_, i) => ({ length: 150, turn: i === 0 ? 0 : (i % 2 === 0 ? 1 : 0) })),
    allowedBlocks: [
      'ileri_ciz', 'saga_don_derece', 'sola_don_derece', 'tekrarla', 'surekli_tekrarla', 'olana_kadar_tekrarla', 'degiskenler',
      'math_arithmetic', 'sayi_karsilastir', 'sayi_degeri', 'mantik_ve', 'mantik_veya',
      'renk_ayarla', 'renk_deger', 'rastgele_renk_deger', 'renk_degistir',
    ],
    requireVariableInRepeat: true,
    requireVariableInTurn: true,
  },
};

Kodro.ders7Title = 'Ünite 7: Değişkenler';
Kodro.ders7Order = [
  'ders7-level1', 'ders7-level2', 'ders7-level3', 'ders7-level4',
  'ders7-level5', 'ders7-level6', 'ders7-level7', 'ders7-level8',
  'ders7-level9', 'ders7-level10',
];

// -----------------------------------------------------------------------
// S9 — "ORBİ Soruyor" (hazır/kilitli kod — öğrenci sadece izleyip cevap veriyor)
// S10 — Aynı davranışı öğrenci KENDİSİ kuruyor (yeni bloklar: "sor ve
// bekle" + "cevap"). Bu ikisi Ünite 7'nin ilk kez INTERPRETED modda
// çalışan çizim seviyeleri — çünkü program ORTASINDA durup öğrencinin
// cevabını bekleyebilmesi gerekiyor (flat/"program.push" modda bu mümkün
// değil, tüm program TEK SEFERDE, senkron olarak inşa ediliyor).
//
// Uzunluk formülü (Serkan'ın talimatıyla): 720 ÷ kenar sayısı piksel.
// Dönüş açısı her zamanki gibi: 360 ÷ kenar sayısı derece.
// Bu ikisi birlikte, kenar sayısı 3'ten 360'a ne olursa olsun şeklin
// EKRANDA HEP BENZER BÜYÜKLÜKTE kalmasını sağlıyor (n arttıkça kenar
// küçülüyor ama kenar sayısı artıyor — toplam "yarıçap" hep ~230px
// civarında kalıyor, 1000×1000'lik sahneye bolca sığıyor).
// -----------------------------------------------------------------------

const S9_LOCKED_XML = `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="orbi_basla" x="20" y="20">
    <statement name="DO">
      <block type="soru_sor">
        <field name="SORU">Kaç kenarlı bir şekil çizmemi istiyorsun? (3-360)</field>
        <next>
          <block type="variables_set">
            <field name="VAR">kenar_sayisi</field>
            <value name="VALUE"><block type="cevap"></block></value>
            <next>
              <block type="tekrarla">
                <value name="TIMES"><block type="variables_get"><field name="VAR">kenar_sayisi</field></block></value>
                <statement name="DO">
                  <block type="ileri_ciz">
                    <value name="PX">
                      <block type="math_arithmetic">
                        <field name="OP">DIVIDE</field>
                        <value name="A"><block type="math_number"><field name="NUM">720</field></block></value>
                        <value name="B"><block type="variables_get"><field name="VAR">kenar_sayisi</field></block></value>
                      </block>
                    </value>
                    <field name="YON">ILERI</field>
                    <next>
                      <block type="saga_don_derece">
                        <value name="DEG">
                          <block type="math_arithmetic">
                            <field name="OP">DIVIDE</field>
                            <value name="A"><block type="math_number"><field name="NUM">360</field></block></value>
                            <value name="B"><block type="variables_get"><field name="VAR">kenar_sayisi</field></block></value>
                          </block>
                        </value>
                      </block>
                    </next>
                  </block>
                </statement>
              </block>
            </next>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`;

Object.assign(Kodro.ders7Levels, {
  'ders7-level9': {
    id: 'ders7-level9',
    tekrarSinir: 360, // çember/360 kenar: üç basamak gerekli
    mode: 'draw',
    character: 'orbi',
    interpreted: true,
    title: 'ORBİ Soruyor',
    instruction: 'Bu sefer kod yazmayacaksın — ORBİ\'nin kodu hazır (altın renkli bloklar, dokunulamaz). "Çalıştır"a bas, ORBİ sana kaç kenarlı bir şekil istediğini soracak. Cevabını yaz, ORBİ çizsin!',
    hints: [
      'Soldaki altın renkli bloklara bak — bunlar "kilitli", silinemez ya da taşınamaz ama okuyup nasıl çalıştığını inceleyebilirsin.',
      '"sor ve bekle" bloğu bir soru gösterip programı DURDURUYOR. Sen cevap verince "kenar_sayisi" değişkenine o sayı kaydediliyor.',
      'Aynı formülü tanıyor musun? "720 ÷ kenar_sayisi" piksel, "360 ÷ kenar_sayisi" derece — S4-S8\'de defalarca kullandığın kalıbın ta kendisi, ama artık SEN sabit bir sayı yazmıyorsun, ORBİ senin cevabını kullanıyor!',
    ],
    canvasSize: 600,
    startXFrac: 0.0333,
    startYFrac: 0.5,
    startHeading: 0,
    askMin: 3,
    askMax: 360,
    dynamicTargetShape: true,
    lockedXml: S9_LOCKED_XML,
    allowedBlocks: [
      'ileri_ciz', 'saga_don_derece', 'sola_don_derece', 'tekrarla', 'degiskenler',
      'math_arithmetic', 'sayi_karsilastir', 'sayi_degeri', 'soru_sor', 'cevap',
    ],
  },

  // -----------------------------------------------------------------------
  // S10 — S9'daki hazır kodu öğrenci KENDİSİ kuruyor.
  // -----------------------------------------------------------------------
  'ders7-level10': {
    id: 'ders7-level10',
    tekrarSinir: 360, // çember/360 kenar: üç basamak gerekli
    mode: 'draw',
    character: 'orbi',
    interpreted: true,
    title: 'ORBİ Soruyor — Sıra Sende!',
    instruction: 'Az önce ORBİ\'nin hazır kodunu inceledin — şimdi AYNI davranışı SEN kur! "Sor ve bekle" ile soruyu sor, cevabı bir değişkende sakla, sonra o değişkeni kullanarak şekli çiz.',
    hints: [
      '"Soru" kategorisinden "___ diye sor ve bekle" bloğunu al, soru metnini yaz (örn. "Kaç kenarlı bir şekil çizmemi istiyorsun? (3-360)").',
      'Bir "kenar_sayisi" değişkeni oluştur, değerini "cevap" bloğuyla ayarla ("Soru" kategorisinde, cevabı okuyan blok bu).',
      '"tekrarla kenar_sayisi kere: (720 ÷ kenar_sayisi) piksel ileri çiz, (360 ÷ kenar_sayisi) derece sağa dön" — S9\'da gördüğün AYNI kalıp, bu sefer kendi ellerinle kuruyorsun.',
      'ORBİ\'nin nereden başlayacağını SEN ayarlamıyorsun — cevabını verince ORBİ şekli tam sahnenin ortasına gelecek şekilde kendiliğinden konumlanıyor. Sen sadece "kaç kenar + ne kadar dönülecek" mantığına odaklan.',
    ],
    canvasSize: 600,
    startXFrac: 0.0333,
    startYFrac: 0.5,
    startHeading: 0,
    askMin: 3,
    askMax: 360,
    dynamicTargetShape: true,
    allowedBlocks: [
      'ileri_ciz', 'saga_don_derece', 'sola_don_derece', 'tekrarla', 'surekli_tekrarla', 'olana_kadar_tekrarla', 'degiskenler',
      'math_arithmetic', 'sayi_karsilastir', 'sayi_degeri', 'mantik_ve', 'mantik_veya', 'soru_sor', 'cevap',
      'renk_ayarla', 'renk_deger', 'rastgele_renk_deger', 'renk_degistir',
    ],
    requireVariableInRepeat: true,
    requireVariableInTurn: true,
  },
});
