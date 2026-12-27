// levels-ders8.js
// Ünite 8: Fonksiyonlar — ORBİ artık koyu, sci-fi metal levha yerine bir
// DEFTER KAĞIDI üzerinde çiziyor (assets/tiles/sketchbook_paper.jpg).
// Bu ders, Ünite 7'nin "aynı kalıbı tekrar tekrar yazmak" yorgunluğunu
// doğrudan hedef alıyor: S1'de öğrenci ÜÇ kareyi baştan sona TEK TEK,
// hiçbir kısayol olmadan çizmek zorunda kalıyor (bilinçli olarak sıkıcı) —
// S2'de AYNI sonucu, hazır bir "Kare Çiz" fonksiyonunu üç kere çağırarak
// çok daha kısa şekilde elde ediyor. S3'te öğrenci TEK bir kare için
// kendi fonksiyonunu sıfırdan kuruyor (en küçük/en net adım — "fonksiyon
// kurmak" ile "fonksiyon çağırmak" ayrı ayrı öğreniliyor). S4'te bu
// beceriyi S1/S2'nin üç-kare deseniyle birleştiriyor. S5'te ise TEK bir
// fonksiyonun parametreyle boyut değiştirmesi yerine — bu, öğrenciye
// gerçek bir "kısalık" hissi vermediği için kaldırıldı — öğrenci İKİ
// AYRI (sabit boyutlu) fonksiyon kuruyor ve her birini birden fazla
// yerde çağırarak fonksiyonun asıl faydasını (tekrar eden deseni bir
// kere yazıp birden çok kez kullanmak) hissediyor.
//
// MİMARİ NOT — ÖNEMLİ BİR KEŞİF: Bu dersin çoğu seviyesini tasarlarken
// mevcut şekil doğrulama sistemi (checkShapeMatch) SADECE göreceli
// (uzunluk, dönüş açısı) diziliminie bakıyor, MUTLAK konuma hiç bakmıyor
// olduğu ortaya çıktı. Örneğin üç kareyi üst üste (araya zıplama hiç
// koymadan) çizen YANLIŞ bir çözüm de BİREBİR AYNI (uzunluk,dönüş)
// imzasını üretebiliyor. Bu yüzden main.js'e checkPathMatch() eklendi —
// MUTLAK koordinatları (engine.path) karşılaştırıyor. Konumun önemli
// olduğu seviyeler (S1/S2/S4/S5) targetPath kullanıyor (targetShape
// değil); tek şekilli, konum-bağımsız S3 ise targetShape kullanıyor.
//
// MİMARİ NOT 2 — FONKSİYON KULLANIMI ZORUNLULUĞU: Şekil doğru çizilse
// bile öğrenci hiç fonksiyon kullanmadan (S1'deki gibi elle kopyalayarak)
// "doğru" şekli üretebilir — bu, dersin amacını atlamak demek. S3/S4/S5
// main.js'teki checkFunctionUsage() ile ek olarak workspace'te en az
// level.minFunctionDefinitions kadar fonksiyon TANIMI ve en az
// level.minFunctionCalls kadar fonksiyon ÇAĞRISI olduğunu doğruluyor.
//
// MİMARİ NOT 3 — HAYALET ÇİZGİLER: Serkan'ın isteğiyle bu dersin tüm
// seviyelerinde artık showGhost:true + ghostProgram var — öğrenci neyi
// hedeflediğini soluk kesikli çizgilerle görebiliyor (Ünite 3'teki gibi).
// Bu dersin odağı "geometriyi bulmak" değil "fonksiyon organizasyonu"
// olduğu için hedefi önceden göstermek öğrenmeyi baltalamıyor, tam
// tersine öğrencinin kod/fonksiyon tarafına odaklanmasını sağlıyor.
// ghostProgram, DrawSceneView.setTarget() içindeki simülasyonla aynı
// matematiği kullanan bir Node script'iyle üretilip targetPath/targetShape
// ile birebir örtüştüğü doğrulandı.

window.Kodro = window.Kodro || {};

// Kare 1: (0,0)-(100,100) · Kare 2 (kare 1'in merkezinden, 50 sağ 50 aşağı):
// (50,50)-(150,150) · Kare 3 (kare 2'nin başlangıcından 50 sağ 50 yukarı):
// (100,0)-(200,100). Üç kare de saat yönünde (sağa dönerek) çiziliyor.
const DERS8_S1_S2_TARGET_PATH = [
  { x1: 0, y1: 0, x2: 100, y2: 0 },
  { x1: 100, y1: 0, x2: 100, y2: 100 },
  { x1: 100, y1: 100, x2: 0, y2: 100 },
  { x1: 0, y1: 100, x2: 0, y2: 0 },
  { x1: 50, y1: 50, x2: 150, y2: 50 },
  { x1: 150, y1: 50, x2: 150, y2: 150 },
  { x1: 150, y1: 150, x2: 50, y2: 150 },
  { x1: 50, y1: 150, x2: 50, y2: 50 },
  { x1: 100, y1: 0, x2: 200, y2: 0 },
  { x1: 200, y1: 0, x2: 200, y2: 100 },
  { x1: 200, y1: 100, x2: 100, y2: 100 },
  { x1: 100, y1: 100, x2: 100, y2: 0 },
];

// Yukarıdaki path'i üreten komut dizisi — aynı zamanda hayalet çizgi
// (ghostProgram) olarak da kullanılıyor, böylece hedef ile hayalet HER
// ZAMAN birebir tutarlı kalıyor (elle iki kere yazıp yanlışlıkla
// birbirinden sapmalarının önüne geçiliyor).
const DERS8_UC_KARE_GHOST_PROGRAM = [
  { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
  { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
  { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
  { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
  { type: 'ileri_atla', value: 50, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
  { type: 'ileri_atla', value: 50, dir: 'ILERI' }, { type: 'sola_don_derece', value: 90 },
  { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
  { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
  { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
  { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
  { type: 'ileri_atla', value: 50, dir: 'ILERI' }, { type: 'sola_don_derece', value: 90 },
  { type: 'ileri_atla', value: 50, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
  { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
  { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
  { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
  { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
];

// Ünite 8 - S2: hazır ("Kare Çiz") fonksiyon tanımı — öğrenci bunu SIFIRDAN
// kurmuyor, workspace'e önceden yüklenmiş geliyor (silinemez ama artık
// TAŞINABİLİR — bkz. blockly-config.js'deki güncelleme). Ünite 7 - S9'un
// altın renkli "sadece izle" bloklarından farklı olarak doğal Blockly
// rengini koruyor — çünkü bu bir demo değil, öğrencinin GERÇEKTEN
// kullanacağı bir araç. "başla" bloğuyla üst üste binmesin diye sağda,
// uzak bir koordinata (x=420) yerleştiriliyor.
const DERS8_KARE_CIZ_XML = `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="procedures_defnoreturn" x="420" y="24">
    <field name="NAME">Kare Çiz</field>
    <statement name="STACK">
      <block type="tekrarla">
        <value name="TIMES"><block type="math_number"><field name="NUM">4</field></block></value>
        <statement name="DO">
          <block type="ileri_ciz">
            <value name="PX"><block type="math_number"><field name="NUM">100</field></block></value>
            <field name="YON">ILERI</field>
            <next>
              <block type="saga_don_derece">
                <value name="DEG"><block type="math_number"><field name="NUM">90</field></block></value>
              </block>
            </next>
          </block>
        </statement>
      </block>
    </statement>
  </block>
</xml>`;

// Ünite 8 - S6: hazır ("Çipleri Topla") fonksiyon tanımı — Uzay
// İstasyonu'ndaki (Ünite 4/6 teması) bir yan depoya girip çip yığınını
// toplayıp AYNI yoldan geri dönmeyi tek bir fonksiyonda topluyor:
//   sağa dön → 2 adım ileri git → tekrarla 3 kere: nesne topla →
//   2 adım geri git (bkz. grid-engine.js moveBackward — DÖNMEDEN geri
//   gider) → sola dön (başlangıç yönüne geri döner).
// S2'deki gibi silinemez ama taşınabilir; "başla" bloğuyla üst üste
// binmesin diye sağda uzak bir koordinata yerleşiyor.
const DERS8_CIPLERI_TOPLA_XML = `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="procedures_defnoreturn" x="420" y="24">
    <field name="NAME">Çipleri Topla</field>
    <statement name="STACK">
      <block type="saga_don">
        <next>
          <block type="ileri_git">
            <next>
              <block type="ileri_git">
                <next>
                  <block type="tekrarla">
                    <value name="TIMES"><block type="math_number"><field name="NUM">3</field></block></value>
                    <statement name="DO">
                      <block type="nesne_topla"></block>
                    </statement>
                    <next>
                      <block type="geri_git">
                        <next>
                          <block type="geri_git">
                            <next>
                              <block type="sola_don"></block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`;

Kodro.ders8Levels = {

  // -----------------------------------------------------------------------
  // S1 — "Üç Kare" (fonksiyon YOK — bilinçli olarak tekrar tekrar)
  // -----------------------------------------------------------------------
  'ders8-level1': {
    id: 'ders8-level1',
    mode: 'draw',
    character: 'orbi',
    title: 'Üç Kare',
    paperTile: 'single',
    defaultColor: '#194779',
    instruction: '100 piksellik bir kare çiz. Sonra 50 piksel sağa, 50 piksel aşağı git (bu, ilk karenin TAM ORTASI!) ve 100 piksellik bir kare daha çiz. Son olarak 50 piksel sağa, 50 piksel yukarı git ve 100 piksellik SON bir kare çiz.',
    hints: [
      'İlk kare: "tekrarla 4 kere: 100 piksel ileri çiz, 90 derece sağa dön".',
      'Karenin bittiği yerden (başladığın noktaya geri dönmüş olacaksın): "50 piksel ileri atla" (ÇİZMEDEN gider), "90 derece sağa dön", "50 piksel ileri atla", "90 derece sola dön" — bu seni tam kare 1\'in ortasına götürür. Şimdi ikinci kareyi çiz (aynı "tekrarla 4 kere" bloğu).',
      'İkinci karenin bittiği yerden: "50 piksel ileri atla", "90 derece sola dön", "50 piksel ileri atla", "90 derece sağa dön" — üçüncü kareyi çiz. Evet, bu seviyede aynı kare-çizme bloklarını ÜÇ KERE elle kopyalayacaksın — biraz sıkıcı olacak, ama bunun neden böyle olduğunu bir sonraki seviyede çözeceğiz!',
    ],
    startXFrac: 0.15,
    startYFrac: 0.2,
    startHeading: 90,
    targetPath: DERS8_S1_S2_TARGET_PATH,
    showGhost: true,
    ghostProgram: DERS8_UC_KARE_GHOST_PROGRAM,
    allowedBlocks: [
      'ileri_ciz', 'ileri_atla', 'saga_don_derece', 'sola_don_derece', 'tekrarla',
      'renk_ayarla', 'renk_deger', 'rastgele_renk_deger', 'renk_degistir',
    ],
  },

  // -----------------------------------------------------------------------
  // S2 — "Kare Çiz Fonksiyonuyla" — aynı sonuç, hazır fonksiyonla
  // -----------------------------------------------------------------------
  'ders8-level2': {
    id: 'ders8-level2',
    mode: 'draw',
    character: 'orbi',
    title: 'Kare Çiz Fonksiyonuyla',
    paperTile: 'single',
    defaultColor: '#194779',
    instruction: 'Az önce üç kareyi tek tek, tüm blokları kopyalayarak çizdin — yorucuydu değil mi? Bu sefer kodlama alanında hazır bir "Kare Çiz" fonksiyonu var (istersen fareyle tutup başka bir yere de taşıyabilirsin). Aynı üç kareyi bu fonksiyonu ÇAĞIRARAK çiz — çok daha kısa olacak!',
    hints: [
      '"Fonksiyonlar" kategorisine bak — orada "Kare Çiz" adında, çağırmaya hazır bir blok duruyor. Bunu "başladığında" bloğunun altına koy.',
      '"Kare Çiz" bloğundan sonra: "50 piksel ileri atla", "90 derece sağa dön", "50 piksel ileri atla", "90 derece sola dön" — sonra bir "Kare Çiz" daha.',
      'Son olarak: "50 piksel ileri atla", "90 derece sola dön", "50 piksel ileri atla", "90 derece sağa dön" — sonra üçüncü "Kare Çiz". Fark ettin mi: "tekrarla 4 kere..." bloklarını bir daha HİÇ yazmadın — hepsi "Kare Çiz"in içinde saklı!',
    ],
    startXFrac: 0.15,
    startYFrac: 0.2,
    startHeading: 90,
    targetPath: DERS8_S1_S2_TARGET_PATH,
    showGhost: true,
    ghostProgram: DERS8_UC_KARE_GHOST_PROGRAM,
    auxiliaryXml: DERS8_KARE_CIZ_XML,
    allowedBlocks: [
      'ileri_atla', 'saga_don_derece', 'sola_don_derece', 'fonksiyonlar',
      'renk_ayarla', 'renk_deger', 'rastgele_renk_deger', 'renk_degistir',
    ],
  },

  // -----------------------------------------------------------------------
  // S3 — "Fonksiyonu Sen Kur" (TASLAK) — TEK bir hedef: öğrenciden SADECE
  // bir "Kare Çiz" fonksiyonu kurup çağırması isteniyor (tek kare — S1/S2'nin
  // üç-kare hedefinden BİLEREK daha basit/net). Eskiden bu seviye de üç kare
  // hedefliyordu ama bu, "fonksiyon kurmak" ile "üç kareyi doğru
  // konumlandırmak" iki farklı zorluğu aynı anda öğrenciye yüklüyor ve
  // isteneni belirsizleştiriyordu. Artık istek çok net: "bir kare çizen bir
  // FONKSİYON yaz". Tek şekil olduğu için konum önemsiz — targetShape
  // (göreceli) yeterli, targetPath'e gerek yok.
  // -----------------------------------------------------------------------
  'ders8-level3': {
    id: 'ders8-level3',
    mode: 'draw',
    character: 'orbi',
    title: 'Fonksiyonu Sen Kur',
    paperTile: 'single',
    defaultColor: '#194779',
    instruction: 'Bu sefer hazır bir fonksiyon YOK — SEN bir "Kare Çiz" fonksiyonu kuracaksın. "Fonksiyonlar" kategorisinden "fonksiyon oluştur" bloğunu çalışma alanına sürükle, ismini "Kare Çiz" yap, içine 100 piksellik bir kare çizen kodu koy. Sonra bu fonksiyonu ÇAĞIRARAK kareyi çiz.',
    hints: [
      '"Fonksiyonlar" kategorisini aç — en üstte "fonksiyon oluştur" bloğu var. Onu çalışma alanına ("başladığında" bloğunun üstüne değmeyecek boş bir yere) sürükle.',
      'Fonksiyonun üstündeki ismine tıkla ve "Kare Çiz" yaz. İçine kare kodunu koy: "tekrarla 4 kere: 100 piksel ileri çiz, 90 derece sağa dön".',
      'Fonksiyonu kurduktan sonra "Fonksiyonlar" kategorisini tekrar aç — artık orada çağırmaya hazır bir "Kare Çiz" bloğu göreceksin. Onu "başladığında" bloğunun altına koy — kare çizilecek!',
    ],
    startXFrac: 0.25,
    startYFrac: 0.25,
    startHeading: 90,
    targetShape: [
      { length: 100, turn: 0 },
      { length: 100, turn: 90 },
      { length: 100, turn: 90 },
      { length: 100, turn: 90 },
    ],
    showGhost: true,
    ghostProgram: [
      { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
      { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
      { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
      { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
    ],
    requiresFunctionUse: true,
    minFunctionDefinitions: 1,
    minFunctionCalls: 1,
    allowedBlocks: [
      'ileri_ciz', 'ileri_atla', 'saga_don_derece', 'sola_don_derece', 'tekrarla', 'fonksiyonlar',
      'renk_ayarla', 'renk_deger', 'rastgele_renk_deger', 'renk_degistir',
    ],
  },

  // -----------------------------------------------------------------------
  // S4 — (S3'ten taşındı) "Üç Kare, Kendi Fonksiyonunla" — S3'te öğrenilen
  // "fonksiyon kur" becerisi, şimdi S1/S2'nin üç-kare desenine uygulanıyor:
  // fonksiyonu SEN kuruyorsun VE üç kere farklı konumlarda ÇAĞIRIYORSUN.
  // Hedef S1/S2 ile birebir aynı olduğu için aynı DERS8_S1_S2_TARGET_PATH
  // ve aynı ghost program kullanılıyor; konum önemli olduğundan (üst üste
  // binmeden çizilmeli) checkPathMatch (targetPath) burada da zorunlu.
  // -----------------------------------------------------------------------
  'ders8-level4': {
    id: 'ders8-level4',
    mode: 'draw',
    character: 'orbi',
    title: 'Üç Kare, Kendi Fonksiyonunla',
    paperTile: 'single',
    defaultColor: '#194779',
    instruction: 'S3\'te tek bir kare için "Kare Çiz" fonksiyonu kurmuştun. Şimdi aynı beceriyi kullan: yine kendi "Kare Çiz" fonksiyonunu kur, ama bu sefer S1/S2\'deki gibi ÜÇ kareyi bu fonksiyonu üç kere çağırarak çiz.',
    hints: [
      'Önce S3\'teki gibi bir "Kare Çiz" fonksiyonu kur: "Fonksiyonlar" kategorisinden "fonksiyon oluştur"u sürükle, adını "Kare Çiz" yap, içine "tekrarla 4 kere: 100 piksel ileri çiz, 90 derece sağa dön" koy.',
      '"başladığında" altına bir "Kare Çiz" çağrısı koy. Sonra S2\'deki gibi: "50 piksel ileri atla", "90 derece sağa dön", "50 piksel ileri atla", "90 derece sola dön", bir "Kare Çiz" daha.',
      'Son olarak: "50 piksel ileri atla", "90 derece sola dön", "50 piksel ileri atla", "90 derece sağa dön", üçüncü "Kare Çiz" çağrısı.',
    ],
    startXFrac: 0.15,
    startYFrac: 0.2,
    startHeading: 90,
    targetPath: DERS8_S1_S2_TARGET_PATH,
    showGhost: true,
    ghostProgram: DERS8_UC_KARE_GHOST_PROGRAM,
    requiresFunctionUse: true,
    minFunctionDefinitions: 1,
    minFunctionCalls: 3,
    allowedBlocks: [
      'ileri_ciz', 'ileri_atla', 'saga_don_derece', 'sola_don_derece', 'tekrarla', 'fonksiyonlar',
      'renk_ayarla', 'renk_deger', 'rastgele_renk_deger', 'renk_degistir',
    ],
  },

  // -----------------------------------------------------------------------
  // S5 — (S4'ten taşındı ve YENİDEN TASARLANDI) "İki Kare Ailesi" — eski
  // tasarım TEK bir parametreli fonksiyonu iki farklı sayıyla çağırıyordu;
  // Serkan'ın notu: bu, öğrenciye somut bir "kısalık" faydası hissettirmiyor
  // (parametre kavramı, tek kullanımlık bir fonksiyon için gereksiz bir
  // karmaşıklık gibi duruyor). Yeni tasarımda parametre YOK: öğrenci İKİ
  // AYRI sabit-boyutlu fonksiyon kuruyor ("Küçük Kare Çiz" — 50px,
  // "Büyük Kare Çiz" — 100px) ve HER BİRİNİ İKİ KERE, farklı alanlarda
  // çağırıyor (toplam 4 kare, 2 küçük + 2 büyük). Böylece her fonksiyon
  // GERÇEKTEN birden fazla kez kullanılıyor — fonksiyonun "bir kere yaz,
  // çok kere kullan" faydası somutlaşıyor. Dört kare de aynı taban
  // çizgisinde (y=0), sadece yatayda kaydırılarak yerleştirildiği için
  // hiçbir çapraz zıplama/dönüş manevrası gerekmiyor (S1/S2/S4'ten daha
  // basit bir zıplama deseni) — bu da "fonksiyon" kavramına odaklanmayı
  // kolaylaştırıyor. Konumlar (x aralıkları) [0,50] [70,120] [180,280]
  // [300,400] — hiçbiri çakışmıyor, checkPathMatch ile doğrulandı.
  // -----------------------------------------------------------------------
  // -----------------------------------------------------------------------
  // S5 — YENİDEN TASARLANDI (2. tur) — Serkan'ın notu: önceki "İki Kare
  // Ailesi" tasarımı (4 kare, hepsi aynı taban çizgisinde) hem kanvasa
  // sığmıyordu (400px genişlik) hem de fonksiyonların neden işe yaradığını
  // yeterince hissettirmiyordu. Yeni desen: küçük kare çiz, 30px atla,
  // büyük kare çiz, 60px atla, SAĞA 90 DERECE DÖN, küçük kare çiz, 60px
  // atla, büyük kare çiz — bir zikzak. Dönüş olduğu için desen çok daha
  // KOMPAKT bir alana sığıyor (140x160), VE her iki fonksiyon da gerçekten
  // 2'şer kez, birbirinden bağımsız noktalarda çağrılıyor — "bir kere yaz,
  // istediğin yerde kullan" faydası çok daha net.
  // Path Node ile simüle edilip doğrulandı (bkz. konuşma geçmişi).
  // -----------------------------------------------------------------------
  'ders8-level5': {
    id: 'ders8-level5',
    mode: 'draw',
    character: 'orbi',
    title: 'Zikzak Kareler',
    paperTile: 'single',
    defaultColor: '#194779',
    instruction: 'İki fonksiyon kur: "Küçük Kare Çiz" (50px) ve "Büyük Kare Çiz" (100px). Şu sırayla kullan: Küçük Kare Çiz → 30 piksel ileri atla → Büyük Kare Çiz → 60 piksel ileri atla → 90 derece SAĞA dön → Küçük Kare Çiz → 60 piksel ileri atla → Büyük Kare Çiz.',
    hints: [
      'İki fonksiyonu kur: "Küçük Kare Çiz" içi "tekrarla 4 kere: 50 piksel ileri çiz, 90 derece sağa dön"; "Büyük Kare Çiz" içi aynısı ama 100 piksel.',
      '"başladığında" altına sırayla: "Küçük Kare Çiz", "30 piksel ileri atla", "Büyük Kare Çiz", "60 piksel ileri atla".',
      'Sonra: "90 derece sağa dön" (yön değişiyor!), "Küçük Kare Çiz", "60 piksel ileri atla", "Büyük Kare Çiz". Fark ettin mi: iki fonksiyonu da İKİŞER kere, TAMAMEN FARKLI yerlerde kullandın.',
    ],
    startXFrac: 0.35,
    startYFrac: 0.12,
    startHeading: 90,
    targetPath: [
      { x1: 0, y1: 0, x2: 50, y2: 0 },
      { x1: 50, y1: 0, x2: 50, y2: 50 },
      { x1: 50, y1: 50, x2: 0, y2: 50 },
      { x1: 0, y1: 50, x2: 0, y2: 0 },
      { x1: 30, y1: 0, x2: 130, y2: 0 },
      { x1: 130, y1: 0, x2: 130, y2: 100 },
      { x1: 130, y1: 100, x2: 30, y2: 100 },
      { x1: 30, y1: 100, x2: 30, y2: 0 },
      { x1: 90, y1: 0, x2: 90, y2: 50 },
      { x1: 90, y1: 50, x2: 40, y2: 50 },
      { x1: 40, y1: 50, x2: 40, y2: 0 },
      { x1: 40, y1: 0, x2: 90, y2: 0 },
      { x1: 90, y1: 60, x2: 90, y2: 160 },
      { x1: 90, y1: 160, x2: -10, y2: 160 },
      { x1: -10, y1: 160, x2: -10, y2: 60 },
      { x1: -10, y1: 60, x2: 90, y2: 60 },
    ],
    showGhost: true,
    ghostProgram: [
      { type: 'ileri_ciz', value: 50, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
      { type: 'ileri_ciz', value: 50, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
      { type: 'ileri_ciz', value: 50, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
      { type: 'ileri_ciz', value: 50, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
      { type: 'ileri_atla', value: 30, dir: 'ILERI' },
      { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
      { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
      { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
      { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
      { type: 'ileri_atla', value: 60, dir: 'ILERI' },
      { type: 'saga_don_derece', value: 90 },
      { type: 'ileri_ciz', value: 50, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
      { type: 'ileri_ciz', value: 50, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
      { type: 'ileri_ciz', value: 50, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
      { type: 'ileri_ciz', value: 50, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
      { type: 'ileri_atla', value: 60, dir: 'ILERI' },
      { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
      { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
      { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
      { type: 'ileri_ciz', value: 100, dir: 'ILERI' }, { type: 'saga_don_derece', value: 90 },
    ],
    requiresFunctionUse: true,
    minFunctionDefinitions: 2,
    minFunctionCalls: 4,
    allowedBlocks: [
      'ileri_ciz', 'ileri_atla', 'saga_don_derece', 'sola_don_derece', 'tekrarla', 'fonksiyonlar',
      'renk_ayarla', 'renk_deger', 'rastgele_renk_deger', 'renk_degistir',
    ],
  },
};

// -----------------------------------------------------------------------
// S6 — "Çip Depoları" — Ünite 8 ÇİZİM bölümünden çıkıp Ünite 4/6'nın Uzay
// İstasyonu (theme:'station') karosuna dönüyoruz. Izgara + interpreted:true
// modunda İLK KEZ fonksiyon kullanılıyor — bu yüzden custom-blocks.js'e
// procedures_defnoreturn/callnoreturn'ü interpreted modda "function*"/
// "yield*" üretecek şekilde yamalayan bir düzeltme eklendi (bkz. konuşma
// geçmişi — aksi halde fonksiyon içindeki "yield" SyntaxError verirdi).
// Ayrıca YENİ bir blok eklendi: "geri git" (moveBackward — DÖNMEDEN
// tersine bir adım), çünkü fonksiyonun "aynı yoldan geri dön" kısmı bunu
// gerektiriyor (bkz. grid-engine.js).
//
// Harita: yatay bir koridor (y=4), KODRO x=1'den başlıyor, sağa bakıyor.
// Koridorun ALTINDA (sağa dönünce karşılaşılan yönde), 3 farklı x'te,
// her biri 2 adım içeride birer 3'lü çip yığını var. Hazır "Çipleri
// Topla" fonksiyonu tam bu deseni uyguluyor. Beklenen çözüm: 3 adım ileri
// git → Çipleri Topla → 2 adım ileri git → Çipleri Topla → 1 adım ileri
// git → Çipleri Topla (x: 1→4→6→7, yığınlar x=4,6,7'de).
// -----------------------------------------------------------------------
Kodro.ders8Levels['ders8-level6'] = {
  id: 'ders8-level6',
  character: 'kodro',
  theme: 'station',
  interpreted: true,
  title: 'Çip Depoları',
  instruction: 'Uzay istasyonuna geri döndük! Koridor boyunca üç ayrı yan depo var, her birinde 3\'lük bir çip yığını. Hazır "Çipleri Topla" fonksiyonu (sağa dön, depoya gir, 3 çip topla, geri dön, sola dön) senin için hazır — sen sadece doğru noktada çağır.',
  hints: [
    '"Fonksiyonlar" kategorisinde çağırmaya hazır bir "Çipleri Topla" bloğu duruyor (istersen fareyle taşıyabilirsin) — o, bir depoya girip 3 çip toplayıp aynı yoldan geri dönüyor.',
    '3 adım ileri git, sonra "Çipleri Topla"yı çağır — ilk depo tam orada.',
    '2 adım daha ileri git, "Çipleri Topla". Son olarak 1 adım daha ileri git, "Çipleri Topla" — üç depo da bitince bölüm tamamlanacak.',
  ],
  gridSize: 9,
  start: { x: 1, y: 4, facing: 'right' },
  goal: { x: -1, y: -1 },
  collectGoal: 9,
  stackedItems: true,
  items: [
    { x: 4, y: 6, id: 'yigin1', type: 'cip', count: 3 },
    { x: 6, y: 6, id: 'yigin2', type: 'cip', count: 3 },
    { x: 7, y: 6, id: 'yigin3', type: 'cip', count: 3 },
  ],
  obstacles: [{ x: 8, y: 4, type: 'wall' }, { x: 3, y: 6, type: 'wall' }, { x: 5, y: 6, type: 'pit' }, { x: 5, y: 5, type: 'wall' }, { x: 2, y: 3, type: 'pit' }, { x: 6, y: 3, type: 'wall' }],
  auxiliaryXml: DERS8_CIPLERI_TOPLA_XML,
  requiresFunctionUse: true,
  minFunctionDefinitions: 1,
  minFunctionCalls: 3,
  allowedBlocks: [
    'ileri_git', 'geri_git', 'saga_don', 'sola_don', 'tekrarla', 'nesne_topla', 'fonksiyonlar',
  ],
};

// -----------------------------------------------------------------------
// S7 — "Çip Depoları Sen Kur" — S6 ile AYNI mekanik ama hazır fonksiyon
// YOK, öğrenci "Çipleri Topla"yı S3'teki gibi sıfırdan kuruyor. Farklı bir
// harita kullanılıyor (depo konumları farklı) ki öğrenci S6'nın çözümünü
// ezbere tekrar edip geçemesin. Beklenen çözüm: 2 adım ileri git →
// Çipleri Topla → 1 adım ileri git → Çipleri Topla → 2 adım ileri git →
// Çipleri Topla (x: 1→3→4→6, yığınlar x=3,4,6'da).
// -----------------------------------------------------------------------
Kodro.ders8Levels['ders8-level7'] = {
  id: 'ders8-level7',
  character: 'kodro',
  theme: 'station',
  interpreted: true,
  title: 'Çip Depoları: Sen Kur',
  instruction: 'Bu sefer hazır fonksiyon YOK — "Çipleri Topla" fonksiyonunu SIFIRDAN sen kuracaksın: sağa dön, 2 adım ileri git, 3 kere tekrarla (nesne topla), 2 adım geri git, sola dön. Sonra koridor boyunca üç depoyu bu fonksiyonu çağırarak topla.',
  hints: [
    '"Fonksiyonlar" kategorisinden "fonksiyon oluştur" bloğunu sürükle, adını "Çipleri Topla" yap. İçine sırayla koy: "sağa dön", "ileri git", "ileri git", "tekrarla 3 kere: nesne topla", "geri git", "geri git", "sola dön".',
    'Fonksiyonu kurduktan sonra "Fonksiyonlar" kategorisinde çağırmaya hazır bir "Çipleri Topla" bloğu göreceksin. "başladığında" altına: 2 adım ileri git, "Çipleri Topla".',
    'Sonra: 1 adım ileri git, "Çipleri Topla". Son olarak: 2 adım daha ileri git, "Çipleri Topla" — üç depo da bitince bölüm tamamlanacak.',
  ],
  gridSize: 9,
  start: { x: 1, y: 4, facing: 'right' },
  goal: { x: -1, y: -1 },
  collectGoal: 9,
  stackedItems: true,
  items: [
    { x: 3, y: 6, id: 'yigin1', type: 'cip', count: 3 },
    { x: 4, y: 6, id: 'yigin2', type: 'cip', count: 3 },
    { x: 6, y: 6, id: 'yigin3', type: 'cip', count: 3 },
  ],
  obstacles: [{ x: 8, y: 4, type: 'wall' }, { x: 5, y: 6, type: 'wall' }, { x: 5, y: 5, type: 'pit' }, { x: 2, y: 6, type: 'pit' }, { x: 1, y: 2, type: 'wall' }, { x: 6, y: 3, type: 'wall' }],
  requiresFunctionUse: true,
  minFunctionDefinitions: 1,
  minFunctionCalls: 3,
  allowedBlocks: [
    'ileri_git', 'geri_git', 'saga_don', 'sola_don', 'tekrarla', 'nesne_topla', 'fonksiyonlar',
  ],
};

Kodro.ders8Title = 'Ünite 8: Fonksiyonlar';
Kodro.ders8Order = [
  'ders8-level1', 'ders8-level2', 'ders8-level3', 'ders8-level4', 'ders8-level5',
  'ders8-level6', 'ders8-level7',
];
