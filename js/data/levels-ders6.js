// levels-ders6.js
// Ünite 6: Gelişmiş Koşullar — Uzay İstasyonu (Ünite 4 teması)
//
// Bu ders Ünite 5'teki "eğer... ise" mantığını YENİ araçlarla zenginleştiriyor:
//
//   nesne_sayisi     — şu an durduğun hücredeki nesne sayısını döndürür (0, 1, 2…)
//   sayi_degeri      — elle girilen sabit sayı (0, 1, 3 vb.)
//   sayi_karsilastir — iki sayıyı kıyaslar: <, ≤, =, ≥, >
//   mantik_ve        — her iki koşul doğruysa DOĞRU
//   mantik_veya      — en az biri doğruysa DOĞRU
//   mesafe, hedefe_mesafe — Ünite 4'ten tanıdık sayısal sensörler (araç kutusunda
//                            hazır duruyor, bu üç seviyede zorunlu değil)
//
// ÖNEMLİ TASARIM KARARI — DENEYLE BULUNAN DÜZELTME:
// İlk denemede "sürekli tekrarla"yı iç içe kullanmak denendi:
//   sürekli tekrarla { ileri git, sürekli tekrarla { eğer nesne sayısı>0: topla } }
// Bu YANLIŞ — iç "sürekli tekrarla" HİÇBİR ZAMAN kendiliğinden bitmiyor,
// bu yüzden KODRO ilk yığında sonsuza dek takılı kalıp bir sonraki "ileri
// git"e asla ulaşamıyor.
//
// DOĞRU YAKLAŞIM: Her yığın için "olana kadar tekrarla" (BİTEN bir döngü)
// kullanılıyor — "nesne sayısı = 0 olana kadar tekrarla: nesne topla" yığın
// tükenince KENDİLİĞİNDEN çıkıyor, program bir sonraki adıma (ileri git,
// bir sonraki yığın vb.) devam edebiliyor:
//
//     ileri git (yığına ulaş)
//     olana kadar tekrarla (nesne sayısı = 0):
//       nesne topla
//     ileri git (sıradaki yığına)
//     olana kadar tekrarla (nesne sayısı = 0):
//       nesne topla
//
// "sürekli tekrarla" ve "eğer... ise" de araç kutusunda duruyor — öğrenci
// isterse alternatif çözümler deneyebilir, ama önerilen/beklenen çözüm
// "olana kadar tekrarla" ile BİTEN bir döngü kurmak.
//
// MOTOR NOTU: collect() artık (moveForward() gibi) collectGoal'e ulaşılınca
// status='won' yapıyor (bkz. grid-engine.js).
//
// GÜVENLİK NOTU: "nesne sayısı" (ve mesafe/hedefe_mesafe) sensörleri her
// değerlendirildiğinde bir "ping" yield'i üretiyor — böylece bir döngü
// koşulu hep yanlış/doğru kalsa bile her turda en az bir duraklama
// garanti ediliyor (tarayıcı kilitlenmesini önlüyor).
//
// S1: Tek yığın — "nesne sayısı = 0 olana kadar tekrarla: nesne topla"
// S2: İki yığın, sırayla — aynı deseni iki kere kullan
// S3: Dört köşeli kare tur (tekrarla 4 kere) — her köşede kendi biten döngüsü

window.Kodro = window.Kodro || {};

Kodro.ders6Levels = {

  // -----------------------------------------------------------------------
  // S1 — "Kaç Tane Var?" (nesne_sayisi + sayi_karsilastir + olana_kadar_tekrarla)
  // KODRO yığına gidip "nesne sayısı = 0 olana kadar tekrarla: nesne topla"
  // diyor — kaç tane olduğunu hiç bilmeden hepsini topluyor, döngü kendisi
  // yığın bitince duruyor.
  // -----------------------------------------------------------------------
  'ders6-level1': {
    id: 'ders6-level1',
    character: 'kodro',
    theme: 'station',
    interpreted: true,
    title: 'Kaç Tane Var?',
    instruction: 'Yığında kaç çip olduğunu bilmiyoruz — ama bunu sormanın yolu var! "Nesne sayısı" bloğuyla şu an durduğun hücredeki miktarı öğrenebilirsin.',
    hints: [
      '"Sensörler" kategorisinde "nesne sayısı" bloğu var — şu an durduğun hücredeki yığın sayısını döndürüyor.',
      '"Tekrar" kategorisinden "olana kadar tekrarla" bloğunu al. Koşul soketine "sayi_karsilastir" koy: sol tarafa "nesne sayısı"nı, sağ kutuya 0 yaz, işareti "=" yap. Bu, "nesne sayısı = 0 olana kadar tekrarla" demek.',
      'Döngünün içine "nesne topla" koy. Önce 4 adım ileri gidip yığına ulaşmayı unutma — yığın bitince döngü kendiliğinden duracak.',
    ],
    gridSize: 9,
    start: { x: 0, y: 4, facing: 'right' },
    goal: { x: -1, y: -1 },
    collectGoal: 5,
    stackedItems: true,
    items: [
      { x: 4, y: 4, id: 'yigin1', type: 'cip', count: 5 },
    ],
    obstacles: [{ x: 5, y: 4, type: 'wall' }, { x: 2, y: 3, type: 'wall' }, { x: 3, y: 5, type: 'pit' }, { x: 6, y: 2, type: 'pit' }, { x: 1, y: 6, type: 'wall' }],
    allowedBlocks: [
      'ileri_git', 'saga_don', 'sola_don', 'tekrarla', 'surekli_tekrarla',
      'olana_kadar_tekrarla', 'nesne_topla', 'nesne_sayisi', 'sayi_degeri',
      'sayi_karsilastir', 'eger_ise', 'mesafe', 'hedefe_mesafe',
    ],
  },

  // -----------------------------------------------------------------------
  // S2 — "Bilinmeyen İki Yığın"
  // İki farklı hücrede farklı sayıda nesne var. Her yığında AYNI desen
  // tekrarlanıyor: git, "nesne sayısı = 0 olana kadar tekrarla: nesne topla".
  // Döngü kendiliğinden bittiği için ikinci yığına geçmek sorunsuz.
  // -----------------------------------------------------------------------
  'ders6-level2': {
    id: 'ders6-level2',
    character: 'kodro',
    theme: 'station',
    interpreted: true,
    title: 'İki Yığın, Tek Kural',
    instruction: 'İki yığında farklı sayıda çip var — ama senin kodun değişmeyecek! Her yığında aynı deseni kullan: git, "nesne sayısı = 0 olana kadar tekrarla: nesne topla".',
    hints: [
      'İlk yığına git (3 adım ileri). "Olana kadar tekrarla" bloğunu koşulu "nesne sayısı = 0" olacak şekilde kur, içine "nesne topla" koy.',
      'Döngü yığın bitince KENDİLİĞİNDEN duruyor — hemen ardından ikinci yığına git (4 adım daha ileri) ve AYNI döngü desenini bir daha kullan.',
      'İki yığın da bitince motor kendiliğinden durur — hiçbirinde kaç nesne olduğunu bilmene gerek kalmadan!',
    ],
    gridSize: 9,
    start: { x: 0, y: 4, facing: 'right' },
    goal: { x: -1, y: -1 },
    collectGoal: 9,
    stackedItems: true,
    items: [
      { x: 3, y: 4, id: 'yigin1', type: 'cip', count: 3 },
      { x: 7, y: 4, id: 'yigin2', type: 'fan', count: 6 },
    ],
    obstacles: [{ x: 8, y: 4, type: 'wall' }, { x: 2, y: 3, type: 'pit' }, { x: 5, y: 3, type: 'wall' }, { x: 4, y: 5, type: 'wall' }, { x: 6, y: 5, type: 'pit' }, { x: 1, y: 6, type: 'wall' }],
    allowedBlocks: [
      'ileri_git', 'saga_don', 'sola_don', 'tekrarla', 'surekli_tekrarla',
      'olana_kadar_tekrarla', 'nesne_topla', 'nesne_sayisi', 'sayi_degeri',
      'sayi_karsilastir', 'eger_ise', 'mesafe', 'hedefe_mesafe',
    ],
  },

  // -----------------------------------------------------------------------
  // S3 — "Akıllı Depo Turu"
  // Dört köşede farklı sayıda yığın var. KODRO kare çizerek dolaşıyor —
  // her köşede kendi "nesne sayısı = 0 olana kadar tekrarla" döngüsüyle o
  // köşeyi TAMAMEN bitirip sıradaki köşeye geçiyor. Tek bir "tekrarla 4
  // kere" turu yeterli — her köşe kendi içinde tam boşalıyor.
  // -----------------------------------------------------------------------
  'ders6-level3': {
    id: 'ders6-level3',
    character: 'kodro',
    theme: 'station',
    interpreted: true,
    title: 'Akıllı Depo Turu',
    instruction: 'Deponun dört köşesinde farklı yığınlar var. KODRO kare çizerek dolaşacak — her köşeye gelince o köşeyi TAMAMEN bitirene kadar toplayacak, sonra sıradaki köşeye geçecek.',
    hints: [
      'Kare turu: "tekrarla 4 kere { tekrarla 4 kere: ileri git, olana kadar tekrarla (nesne sayısı = 0): nesne topla, sağa dön }".',
      'Her köşede "olana kadar tekrarla" o köşedeki TÜM yığını bitirip kendiliğinden duruyor — bu yüzden tek bir kare turu (4 kere) yeterli, hiç tekrar dönmene gerek yok.',
      'Dördüncü köşe de bitince motor kendiliğinden durur — dört yığında da kaç nesne olduğunu hiç bilmeden!',
    ],
    gridSize: 9,
    start: { x: 1, y: 1, facing: 'right' },
    goal: { x: -1, y: -1 },
    collectGoal: 14,
    stackedItems: true,
    items: [
      { x: 5, y: 1, id: 'k1', type: 'cip',         count: 2 },
      { x: 5, y: 5, id: 'k2', type: 'fan',         count: 4 },
      { x: 1, y: 5, id: 'k3', type: 'kablo_yesil', count: 3 },
      { x: 1, y: 1, id: 'k4', type: 'kablo_sari',  count: 5 },
    ],
    obstacles: [{ x: 3, y: 3, type: 'wall' }, { x: 2, y: 2, type: 'pit' }, { x: 4, y: 4, type: 'wall' }, { x: 6, y: 1, type: 'wall' }, { x: 5, y: 6, type: 'pit' }, { x: 1, y: 7, type: 'wall' }],
    allowedBlocks: [
      'ileri_git', 'saga_don', 'sola_don', 'tekrarla', 'surekli_tekrarla',
      'olana_kadar_tekrarla', 'nesne_topla', 'nesne_sayisi', 'sayi_degeri',
      'sayi_karsilastir', 'eger_ise', 'eger_ise_degilse', 'sensor_duvar',
      'mantik_ve', 'mantik_veya', 'mesafe', 'hedefe_mesafe',
    ],
  },
};

Kodro.ders6Title = 'Ünite 6: Gelişmiş Koşullar';
Kodro.ders6Order = ['ders6-level1', 'ders6-level2', 'ders6-level3', 'ders6-level4', 'ders6-level5', 'ders6-level6', 'ders6-level7', 'ders6-level8'];

// -----------------------------------------------------------------------
// S6-S7-S8 — "Büyük Sentez": Ünite 4 (yığın sayma) + Ünite 5 (labirent
// navigasyonu) + Ünite 6'nın kendi konuları (nesne_sayisi, olana kadar
// tekrarla) TEK bir algoritmada birleşiyor.
//
// S6 ve S7, Ünite 5 - S9/S10'un AYNI labirent haritalarını (engelleri)
// kullanıyor — ama tek-seferlik kristal (hedef) yerine artık YIĞIN
// (Ünite 4'teki gibi sayılı nesne) var. S8 ise Ünite 4 - S9'un zikzak
// merdiven deseninin üstüne DUVARLAR eklenmiş hâli — artık zikzak
// otomatik değil, gerçek bir koridor labirenti.
//
// TEK ALGORİTMA, ÜÇ SEVİYE: KODRO her adımda önce "burada nesne var mı?"
// diye soruyor — varsa "nesne sayısı = 0 olana kadar tekrarla: nesne
// topla" ile tam boşaltıyor. Yoksa Ünite 5'teki sağ-elle-duvar-takibi
// algoritmasıyla (sağ → ön → sol → geri dön) bir sonraki hücreye geçiyor.
//
//   sürekli tekrarla:
//     eğer nesne sayısı > 0 ise:
//       nesne sayısı = 0 olana kadar tekrarla: nesne topla
//     değilse eğer sağında engel yoksa: sağa dön, ileri git
//     değilse eğer önünde engel yoksa: ileri git
//     değilse eğer solunda engel yoksa: sola dön, ileri git
//     değilse: sağa dön, sağa dön
//
// Bu algoritma haritayı hiç bilmeden HER üç labirenti de çözüyor — aynı
// kod, üç farklı harita. Gerçek GeneratorFunction ile doğrulandı:
//   S6: won, 14/14 toplandı (149 yield-adımı)
//   S7: won, 15/15 toplandı (201 yield-adımı)
//   S8: won, 56/56 toplandı (223 yield-adımı)
// -----------------------------------------------------------------------
Object.assign(Kodro.ders6Levels, {

  // S6 — Ünite 5 - S9'un labirent haritası, artık yığınlı nesnelerle.
  'ders6-level6': {
    id: 'ders6-level6',
    character: 'kodro',
    theme: 'station',
    interpreted: true,
    title: 'İstasyon Labirenti I',
    instruction: 'Bu labirenti Ünite 5\'ten hatırlıyorsun — ama artık hedefler tek parça değil, YIĞIN! Her durakta "nesne sayısı > 0" kontrolünü ekleyip labirent algoritmanı güçlendir.',
    hints: [
      'Ana döngünün EN BAŞINA yeni bir kontrol ekle: "eğer nesne sayısı > 0 ise: nesne sayısı = 0 olana kadar tekrarla: nesne topla". Bu, labirent hareketinden ÖNCE gelmeli.',
      'Nesne yoksa (sayı = 0), Ünite 5\'teki AYNI labirent kuralını kullan: sağında engel yoksa sağa dön + ileri git, değilse önünde engel yoksa ileri git, değilse solunda engel yoksa sola dön + ileri git, değilse geri dön.',
      'Tüm bunu "sürekli tekrarla"nın içine koy. KODRO her hücrede önce "toplayacak bir şey var mı?" diye soracak, sonra hareket edecek — beş yığının hepsi bitince motor kendiliğinden durur.',
    ],
    gridSize: 9,
    start: { x: 0, y: 1, facing: 'right' },
    goal: { x: -1, y: -1 },
    collectGoal: 14,
    stackedItems: true,
    items: [
      { x: 2, y: 3, id: 'g0', type: 'cip',         count: 2 },
      { x: 6, y: 4, id: 'g1', type: 'fan',         count: 3 },
      { x: 5, y: 7, id: 'g2', type: 'kablo_yesil', count: 2 },
      { x: 2, y: 8, id: 'g3', type: 'kablo_sari',  count: 4 },
      { x: 7, y: 8, id: 'g4', type: 'kablo_mavi',  count: 3 },
    ],
    obstacles: [
      { x: 0, y: 0, type: 'wall' },
      { x: 1, y: 0, type: 'wall' },
      { x: 2, y: 0, type: 'wall' },
      { x: 3, y: 0, type: 'wall' },
      { x: 4, y: 0, type: 'wall' },
      { x: 5, y: 0, type: 'wall' },
      { x: 6, y: 0, type: 'wall' },
      { x: 7, y: 0, type: 'wall' },
      { x: 8, y: 0, type: 'wall' },
      { x: 2, y: 1, type: 'wall' },
      { x: 3, y: 1, type: 'wall' },
      { x: 4, y: 1, type: 'wall' },
      { x: 5, y: 1, type: 'wall' },
      { x: 6, y: 1, type: 'wall' },
      { x: 7, y: 1, type: 'wall' },
      { x: 8, y: 1, type: 'wall' },
      { x: 0, y: 2, type: 'wall' },
      { x: 2, y: 2, type: 'wall' },
      { x: 3, y: 2, type: 'wall' },
      { x: 5, y: 2, type: 'wall' },
      { x: 6, y: 2, type: 'wall' },
      { x: 7, y: 2, type: 'wall' },
      { x: 8, y: 2, type: 'wall' },
      { x: 0, y: 3, type: 'wall' },
      { x: 3, y: 3, type: 'wall' },
      { x: 6, y: 3, type: 'wall' },
      { x: 8, y: 3, type: 'wall' },
      { x: 0, y: 4, type: 'wall' },
      { x: 1, y: 4, type: 'wall' },
      { x: 3, y: 4, type: 'wall' },
      { x: 7, y: 4, type: 'wall' },
      { x: 8, y: 4, type: 'wall' },
      { x: 0, y: 5, type: 'wall' },
      { x: 1, y: 5, type: 'wall' },
      { x: 3, y: 5, type: 'wall' },
      { x: 5, y: 5, type: 'wall' },
      { x: 7, y: 5, type: 'wall' },
      { x: 0, y: 6, type: 'wall' },
      { x: 1, y: 6, type: 'wall' },
      { x: 3, y: 6, type: 'wall' },
      { x: 5, y: 6, type: 'wall' },
      { x: 8, y: 6, type: 'wall' },
      { x: 0, y: 7, type: 'wall' },
      { x: 1, y: 7, type: 'wall' },
      { x: 6, y: 7, type: 'wall' },
      { x: 8, y: 7, type: 'wall' },
      { x: 0, y: 8, type: 'wall' },
      { x: 1, y: 8, type: 'wall' },
      { x: 3, y: 8, type: 'wall' },
      { x: 4, y: 8, type: 'wall' },
      { x: 5, y: 8, type: 'wall' },
      { x: 6, y: 8, type: 'wall' },
      { x: 8, y: 8, type: 'wall' },
    ],
    allowedBlocks: [
      'ileri_git', 'saga_don', 'sola_don', 'surekli_tekrarla', 'tekrarla',
      'olana_kadar_tekrarla', 'nesne_topla', 'nesne_sayisi', 'sayi_degeri',
      'sayi_karsilastir', 'eger_ise', 'eger_ise_degilse',
      'sensor_duvar', 'sensor_sag_duvar', 'sensor_sol_duvar',
      'mantik_ve', 'mantik_veya', 'mesafe', 'hedefe_mesafe',
    ],
  },

  // S7 — Ünite 5 - S10'un labirent haritası, artık yığınlı nesnelerle.
  'ders6-level7': {
    id: 'ders6-level7',
    character: 'kodro',
    theme: 'station',
    interpreted: true,
    title: 'İstasyon Labirenti II',
    instruction: 'Ünite 5\'in son labirenti, bu sefer yığınlarla! Aynı algoritmayı kullan — S6\'da yazdığın kod burada da çalışacak, harita farklı olsa bile.',
    hints: [
      'S6\'da yazdığın koda bak: aynı yapı burada da çalışıyor. Sadece "ileri git" adımlarının sayısı değil, TÜM kod aynı kalıyor — çünkü sensörler haritayı senin yerine "okuyor".',
      'Hatırlatma: "eğer nesne sayısı > 0 ise: nesne sayısı = 0 olana kadar tekrarla: nesne topla" — bu, labirent hareketinden ÖNCE kontrol edilmeli.',
      'Beş yığın da bitince motor kendiliğinden durur.',
    ],
    gridSize: 9,
    start: { x: 2, y: 6, facing: 'right' },
    goal: { x: -1, y: -1 },
    collectGoal: 15,
    stackedItems: true,
    items: [
      { x: 0, y: 1, id: 'g0', type: 'cip',         count: 3 },
      { x: 4, y: 0, id: 'g1', type: 'fan',         count: 2 },
      { x: 7, y: 0, id: 'g2', type: 'kablo_yesil', count: 4 },
      { x: 7, y: 6, id: 'g3', type: 'kablo_sari',  count: 3 },
      { x: 5, y: 8, id: 'g4', type: 'kablo_mavi',  count: 3 },
    ],
    obstacles: [
      { x: 0, y: 0, type: 'wall' },
      { x: 1, y: 0, type: 'wall' },
      { x: 2, y: 0, type: 'wall' },
      { x: 3, y: 0, type: 'wall' },
      { x: 8, y: 0, type: 'wall' },
      { x: 5, y: 1, type: 'wall' },
      { x: 6, y: 1, type: 'wall' },
      { x: 8, y: 1, type: 'wall' },
      { x: 5, y: 2, type: 'wall' },
      { x: 5, y: 3, type: 'wall' },
      { x: 0, y: 4, type: 'wall' },
      { x: 1, y: 4, type: 'wall' },
      { x: 2, y: 4, type: 'wall' },
      { x: 5, y: 4, type: 'wall' },
      { x: 0, y: 5, type: 'wall' },
      { x: 2, y: 5, type: 'wall' },
      { x: 3, y: 5, type: 'wall' },
      { x: 4, y: 5, type: 'wall' },
      { x: 5, y: 5, type: 'wall' },
      { x: 8, y: 5, type: 'wall' },
      { x: 0, y: 6, type: 'wall' },
      { x: 3, y: 6, type: 'wall' },
      { x: 4, y: 6, type: 'wall' },
      { x: 8, y: 6, type: 'wall' },
      { x: 0, y: 7, type: 'wall' },
      { x: 2, y: 7, type: 'wall' },
      { x: 4, y: 7, type: 'wall' },
      { x: 6, y: 7, type: 'wall' },
      { x: 8, y: 7, type: 'wall' },
      { x: 0, y: 8, type: 'wall' },
      { x: 6, y: 8, type: 'wall' },
      { x: 8, y: 8, type: 'wall' },
    ],
    allowedBlocks: [
      'ileri_git', 'saga_don', 'sola_don', 'surekli_tekrarla', 'tekrarla',
      'olana_kadar_tekrarla', 'nesne_topla', 'nesne_sayisi', 'sayi_degeri',
      'sayi_karsilastir', 'eger_ise', 'eger_ise_degilse',
      'sensor_duvar', 'sensor_sag_duvar', 'sensor_sol_duvar',
      'mantik_ve', 'mantik_veya', 'mesafe', 'hedefe_mesafe',
    ],
  },

  // S8 — Ünite 4 - S9'un zikzak merdiven deseni, ama artık her yanı
  // duvarlarla çevrili GERÇEK bir koridor (1 hücre genişliğinde). Zikzak
  // otomatik değil — KODRO her dönüşü kendi sensörleriyle keşfediyor.
  'ders6-level8': {
    id: 'ders6-level8',
    character: 'kodro',
    theme: 'station',
    interpreted: true,
    title: 'Merdiven Koridoru',
    instruction: 'Ünite 4\'teki zikzak depoyu hatırlıyor musun? Bu sefer yollar dar bir koridor — KODRO dönüşleri artık ezbere değil, sensörleriyle kendi keşfedecek. Aynı algoritma, en büyük labirent!',
    hints: [
      'S6 ve S7\'de yazdığın algoritma burada da AYNEN çalışıyor — hiçbir şey değiştirmene gerek yok.',
      'Koridor tek hücre genişliğinde bir merdiven gibi yukarı-sağa doğru kıvrılıyor. "Sağında engel yoksa sağa dön" kuralı seni doğru yöne çevirecek.',
      '16 durakta da yığın var — hepsi bitince (56 nesne) motor kendiliğinden durur. Bu Ünite 6\'nın en uzun seviyesi, sabırlı ol!',
    ],
    gridSize: 9,
    start: { x: 0, y: 8, facing: 'up' },
    goal: { x: -1, y: -1 },
    collectGoal: 56,
    stackedItems: true,
    items: [
      { x: 1, y: 8, id: 's0',  type: 'kablo_yesil', count: 4 },
      { x: 1, y: 7, id: 's1',  type: 'kablo_sari',  count: 3 },
      { x: 2, y: 7, id: 's2',  type: 'kablo_yesil', count: 4 },
      { x: 2, y: 6, id: 's3',  type: 'kablo_sari',  count: 3 },
      { x: 3, y: 6, id: 's4',  type: 'kablo_yesil', count: 4 },
      { x: 3, y: 5, id: 's5',  type: 'kablo_sari',  count: 3 },
      { x: 4, y: 5, id: 's6',  type: 'kablo_yesil', count: 4 },
      { x: 4, y: 4, id: 's7',  type: 'kablo_sari',  count: 3 },
      { x: 5, y: 4, id: 's8',  type: 'kablo_yesil', count: 4 },
      { x: 5, y: 3, id: 's9',  type: 'kablo_sari',  count: 3 },
      { x: 6, y: 3, id: 's10', type: 'kablo_yesil', count: 4 },
      { x: 6, y: 2, id: 's11', type: 'kablo_sari',  count: 3 },
      { x: 7, y: 2, id: 's12', type: 'kablo_yesil', count: 4 },
      { x: 7, y: 1, id: 's13', type: 'kablo_sari',  count: 3 },
      { x: 8, y: 1, id: 's14', type: 'kablo_yesil', count: 4 },
      { x: 8, y: 0, id: 's15', type: 'kablo_sari',  count: 3 },
    ],
    obstacles: [
      { x: 0, y: 0, type: 'wall' },
      { x: 1, y: 0, type: 'wall' },
      { x: 2, y: 0, type: 'wall' },
      { x: 3, y: 0, type: 'wall' },
      { x: 4, y: 0, type: 'wall' },
      { x: 5, y: 0, type: 'wall' },
      { x: 6, y: 0, type: 'wall' },
      { x: 7, y: 0, type: 'wall' },
      { x: 0, y: 1, type: 'wall' },
      { x: 1, y: 1, type: 'wall' },
      { x: 2, y: 1, type: 'wall' },
      { x: 3, y: 1, type: 'wall' },
      { x: 4, y: 1, type: 'wall' },
      { x: 5, y: 1, type: 'wall' },
      { x: 6, y: 1, type: 'wall' },
      { x: 0, y: 2, type: 'wall' },
      { x: 1, y: 2, type: 'wall' },
      { x: 2, y: 2, type: 'wall' },
      { x: 3, y: 2, type: 'wall' },
      { x: 4, y: 2, type: 'wall' },
      { x: 5, y: 2, type: 'wall' },
      { x: 8, y: 2, type: 'wall' },
      { x: 0, y: 3, type: 'wall' },
      { x: 1, y: 3, type: 'wall' },
      { x: 2, y: 3, type: 'wall' },
      { x: 3, y: 3, type: 'wall' },
      { x: 4, y: 3, type: 'wall' },
      { x: 7, y: 3, type: 'wall' },
      { x: 8, y: 3, type: 'wall' },
      { x: 0, y: 4, type: 'wall' },
      { x: 1, y: 4, type: 'wall' },
      { x: 2, y: 4, type: 'wall' },
      { x: 3, y: 4, type: 'wall' },
      { x: 6, y: 4, type: 'wall' },
      { x: 7, y: 4, type: 'wall' },
      { x: 8, y: 4, type: 'wall' },
      { x: 0, y: 5, type: 'wall' },
      { x: 1, y: 5, type: 'wall' },
      { x: 2, y: 5, type: 'wall' },
      { x: 5, y: 5, type: 'wall' },
      { x: 6, y: 5, type: 'wall' },
      { x: 7, y: 5, type: 'wall' },
      { x: 8, y: 5, type: 'wall' },
      { x: 0, y: 6, type: 'wall' },
      { x: 1, y: 6, type: 'wall' },
      { x: 4, y: 6, type: 'wall' },
      { x: 5, y: 6, type: 'wall' },
      { x: 6, y: 6, type: 'wall' },
      { x: 7, y: 6, type: 'wall' },
      { x: 8, y: 6, type: 'wall' },
      { x: 0, y: 7, type: 'wall' },
      { x: 3, y: 7, type: 'wall' },
      { x: 4, y: 7, type: 'wall' },
      { x: 5, y: 7, type: 'wall' },
      { x: 6, y: 7, type: 'wall' },
      { x: 7, y: 7, type: 'wall' },
      { x: 8, y: 7, type: 'wall' },
      { x: 2, y: 8, type: 'wall' },
      { x: 3, y: 8, type: 'wall' },
      { x: 4, y: 8, type: 'wall' },
      { x: 5, y: 8, type: 'wall' },
      { x: 6, y: 8, type: 'wall' },
      { x: 7, y: 8, type: 'wall' },
      { x: 8, y: 8, type: 'wall' },
    ],
    allowedBlocks: [
      'ileri_git', 'saga_don', 'sola_don', 'surekli_tekrarla', 'tekrarla',
      'olana_kadar_tekrarla', 'nesne_topla', 'nesne_sayisi', 'sayi_degeri',
      'sayi_karsilastir', 'eger_ise', 'eger_ise_degilse',
      'sensor_duvar', 'sensor_sag_duvar', 'sensor_sol_duvar',
      'mantik_ve', 'mantik_veya', 'mesafe', 'hedefe_mesafe',
    ],
  },
});

Object.assign(Kodro.ders6Levels, {
  // -----------------------------------------------------------------------
  // S4 — "Üç İstasyonlu Koridor"
  // S2'nin doğal devamı: aynı düz koridor deseni, ama üç durak. Öğrenci
  // "git + olana kadar tekrarla" desenini üçüncü kez tekrarlayarak
  // deseni PEKİŞTİRİYOR — yeni kavram yok, sadece ölçek büyüyor.
  // -----------------------------------------------------------------------
  'ders6-level4': {
    id: 'ders6-level4',
    character: 'kodro',
    theme: 'station',
    interpreted: true,
    title: 'Üç İstasyonlu Koridor',
    instruction: 'Bu koridorda üç yığın var. Aynı deseni bir kez daha kullan: git, "nesne sayısı = 0 olana kadar tekrarla: nesne topla" — üç kez.',
    hints: [
      'İlk yığına git (2 adım), döngüyü çalıştır. İkinci yığına git (3 adım daha), aynı döngü. Üçüncü yığına git (3 adım daha), aynı döngü.',
      'Kodun üç kez neredeyse birebir tekrar edecek — sadece "kaç adım ileri" değişiyor. Bu normal, ileride bunu daha kısa yazmayı da öğreneceksin.',
      'Üç yığın da bitince motor kendiliğinden durur.',
    ],
    gridSize: 9,
    start: { x: 0, y: 4, facing: 'right' },
    goal: { x: -1, y: -1 },
    collectGoal: 12,
    stackedItems: true,
    items: [
      { x: 2, y: 4, id: 's1', type: 'cip',        count: 3 },
      { x: 5, y: 4, id: 's2', type: 'fan',        count: 5 },
      { x: 8, y: 4, id: 's3', type: 'kablo_mavi', count: 4 },
    ],
    obstacles: [{ x: 1, y: 3, type: 'wall' }, { x: 3, y: 5, type: 'pit' }, { x: 4, y: 3, type: 'pit' }, { x: 6, y: 3, type: 'wall' }, { x: 7, y: 5, type: 'wall' }],
    allowedBlocks: [
      'ileri_git', 'saga_don', 'sola_don', 'tekrarla', 'surekli_tekrarla',
      'olana_kadar_tekrarla', 'nesne_topla', 'nesne_sayisi', 'sayi_degeri',
      'sayi_karsilastir', 'eger_ise', 'mesafe', 'hedefe_mesafe',
    ],
  },

  // -----------------------------------------------------------------------
  // S5 — "L Biçimli Depo"
  // S3'ün kare turuna benzer ama bu sefer L şeklinde (3 kenar, 3 durak) —
  // her durakta bir dönüş var. Aynı "git + dön + olana kadar tekrarla"
  // deseni, ama artık öğrenci rotayı KENDİSİ tasarlıyor (dört köşe değil,
  // üç köşe — kopyala-yapıştır değil, biraz düşünmesi gerekiyor).
  // -----------------------------------------------------------------------
  'ders6-level5': {
    id: 'ders6-level5',
    character: 'kodro',
    theme: 'station',
    interpreted: true,
    title: 'L Biçimli Depo',
    instruction: 'Depo bu sefer L şeklinde: sağa git, aşağı in, sola git. Üç durakta da aynı "olana kadar tekrarla" deseniyle topla.',
    hints: [
      'Rota: 5 adım ileri (1. yığın, topla), sağa dön, 5 adım ileri (2. yığın, topla), sağa dön, 5 adım ileri (3. yığın, topla).',
      'Her durakta aynı döngü: "nesne sayısı = 0 olana kadar tekrarla: nesne topla".',
      'Bu sefer 4 değil 3 köşe var — kare turu birebir kopyalamak yerine rotayı kendin kurman gerekiyor.',
    ],
    gridSize: 9,
    start: { x: 1, y: 1, facing: 'right' },
    goal: { x: -1, y: -1 },
    collectGoal: 13,
    stackedItems: true,
    items: [
      { x: 6, y: 1, id: 's1', type: 'cip',         count: 4 },
      { x: 6, y: 6, id: 's2', type: 'fan',         count: 6 },
      { x: 1, y: 6, id: 's3', type: 'kablo_yesil', count: 3 },
    ],
    obstacles: [{ x: 7, y: 1, type: 'wall' }, { x: 6, y: 7, type: 'wall' }, { x: 3, y: 3, type: 'pit' }, { x: 4, y: 4, type: 'wall' }, { x: 2, y: 5, type: 'wall' }, { x: 1, y: 3, type: 'pit' }],
    allowedBlocks: [
      'ileri_git', 'saga_don', 'sola_don', 'tekrarla', 'surekli_tekrarla',
      'olana_kadar_tekrarla', 'nesne_topla', 'nesne_sayisi', 'sayi_degeri',
      'sayi_karsilastir', 'eger_ise', 'eger_ise_degilse', 'sensor_duvar',
      'mantik_ve', 'mantik_veya', 'mesafe', 'hedefe_mesafe',
    ],
  },
});
