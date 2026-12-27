// lessons.js
// Ünite 1 ve Ünite 2'yi tek bir "ders" kaydı altında birleştirir. Aktif dersi
// değiştirmek Kodro.levels / Kodro.levelOrder / Kodro.lessonTitle işaretçilerini
// günceller — main.js bu üç ismi kullanmaya devam eder, değişiklik onun için
// görünmez kalır.

window.Kodro = window.Kodro || {};

Kodro.lessons = {
  ders1: {
    id: 'ders1',
    title: Kodro.ders1Title,
    shortTitle: 'Algoritmaya Giriş',
    description: 'Sıralama mantığı: blokları doğru sırada dizerek Kodro\'yu hedefe ulaştırmayı öğren.',
    levels: Kodro.ders1Levels,
    order: Kodro.ders1Order,
    grade: 3,
  },
  ders2: {
    id: 'ders2',
    title: Kodro.ders2Title,
    shortTitle: 'Döngü Kavramı',
    description: 'Tekrar eden hareketleri "tekrarla" bloğuyla kısaltmayı, ORBİ ile uzayda öğren.',
    levels: Kodro.ders2Levels,
    order: Kodro.ders2Order,
    grade: 3,
  },
  ders3: {
    id: 'ders3',
    title: Kodro.ders3Title,
    shortTitle: 'Gelişmiş Döngüler',
    description: 'ORBİ\'nin lazeriyle metal bir levha üzerinde geometrik şekiller çizerek, çoklu bloklu ve iç içe (nested) tekrarla kullanımıyla döngüleri ileri seviyeye taşı.',
    levels: Kodro.ders3Levels,
    order: Kodro.ders3Order,
    grade: 3,
  },
  ders4: {
    id: 'ders4',
    title: Kodro.ders4Title,
    shortTitle: 'Tekrar Türleri',
    description: 'Uzay istasyonunda dağılmış parçaları toplarken "kaç kere" yerine "ne zamana kadar" ve "kaç tane" tekrar etmeyi öğren.',
    levels: Kodro.ders4Levels,
    order: Kodro.ders4Order,
    grade: 3,
  },
  ders5: {
    id: 'ders5',
    title: Kodro.ders5Title,
    shortTitle: 'Koşullar',
    description: 'Tanıdık çim dünyasında "eğer... ise / değilse" ile KODRO\'nun kendi kararını vermesini öğren.',
    levels: Kodro.ders5Levels,
    order: Kodro.ders5Order,
    grade: 3,
  },
  ders6: {
    id: 'ders6',
    title: Kodro.ders6Title,
    shortTitle: 'Gelişmiş Koşullar',
    description: 'Uzay istasyonunda yığın sayısını okuyup "nesne sayısı = 0 olana kadar topla" gibi koşullar yaz. Mantık (ve/veya) ve sayısal karşılaştırmayı birleştir.',
    levels: Kodro.ders6Levels,
    order: Kodro.ders6Order,
    grade: 3,
  },
  ders7: {
    id: 'ders7',
    title: Kodro.ders7Title,
    shortTitle: 'Değişkenler',
    description: 'ORBİ ile kareler çiz — ama bu sefer kenar sayısını ve dönüş açısını kendi oluşturduğun değişkenlerle kontrol ederek.',
    levels: Kodro.ders7Levels,
    order: Kodro.ders7Order,
    grade: 3,
  },
  ders8: {
    id: 'ders8',
    title: Kodro.ders8Title,
    shortTitle: 'Fonksiyonlar',
    description: 'ORBİ artık bir defter kağıdı üzerinde çiziyor. Aynı kalıbı üç kere elle kopyalamanın yorgunluğunu hisset, sonra hazır bir fonksiyonla aynı işi çok daha kısa yap.',
    levels: Kodro.ders8Levels,
    order: Kodro.ders8Order,
    grade: 3,
  },
  ders9: {
    id: 'ders9',
    title: 'Ünite 9: KODRO Koşu',
    shortTitle: 'KODRO Koşu',
    description: 'Bitirme projesi: koşu oyununu sıfırdan kodla. Değişkenler (hız, yükseklik, puan), fonksiyonlar (engelleri kaydır, yer çekimi, zıpla), olaylar ve kararlar bir araya geliyor. Ustalık bölümlerinde gece-gündüz, ikili engeller ve süper hız!',
    levels: Kodro.ders9Levels,
    order: Kodro.ders9Order,
    grade: 3,
  },
  ders10: {
    id: 'ders10',
    title: 'Ünite 10: ORBİ Uçuş',
    shortTitle: 'ORBİ Uçuş',
    description: 'Uçuş oyununu sıfırdan kodla: kendi yer çekimi ve süzül fonksiyonların, ekran sınırları, puan, rastgele boşluklar, hızlanma ve lazer izi. Son bölümde oyunun hazır!',
    levels: Kodro.ders10Levels,
    order: Kodro.ders10Order,
    grade: 3,
  },
  oo1: {
    id: 'oo1',
    title: Kodro.oo1Title,
    shortTitle: 'Blokları Tak',
    description: 'Resim parçası blokları birbirine takarak hayvanları ve robotları yap. Blok sürüklemeye ve sıraya koymaya alış.',
    levels: Kodro.oo1Levels,
    order: Kodro.oo1Order,
    grade: 0,
  },
  oo2: {
    id: 'oo2',
    title: Kodro.oo2Title,
    shortTitle: 'Blok Ustası',
    description: 'Daha çok parça, karışık resimler: doğru bloğu seçip doğru sıraya koy.',
    levels: Kodro.oo2Levels,
    order: Kodro.oo2Order,
    grade: 0,
  },
  oo3: {
    id: 'oo3',
    title: Kodro.oo3Title,
    shortTitle: 'İlk Oklar',
    description: 'Ok bloklarını dizerek KODRO ve ORBİ’yi kristale götür. Görevler sesli anlatılır.',
    levels: Kodro.oo3Levels,
    order: Kodro.oo3Order,
    grade: 0,
  },
  oo4: {
    id: 'oo4',
    title: Kodro.oo4Title,
    shortTitle: 'Yolu Bul',
    description: 'Kristalleri topla, engellerin etrafından dolaş, uzun yolları oklarla kodla.',
    levels: Kodro.oo4Levels,
    order: Kodro.oo4Order,
    grade: 0,
  },
  oo5: {
    id: 'oo5',
    title: Kodro.oo5Title,
    shortTitle: 'Tekrar Et',
    description: 'Tekrar bloğunun içine ok koy, sayıyı seç. Uzun yolları az blokla kodla.',
    levels: Kodro.oo5Levels,
    order: Kodro.oo5Order,
    grade: 0,
  },
  oo6: {
    id: 'oo6',
    title: Kodro.oo6Title,
    shortTitle: 'Göl Yolu',
    description: 'Gölün üstündeki karolardan yürü. Suya ve kırık karolara basma, uzun yolları kodla.',
    levels: Kodro.oo6Levels,
    order: Kodro.oo6Order,
    grade: 0,
  },
  oo7: {
    id: 'oo7',
    title: Kodro.oo7Title,
    shortTitle: 'Topla',
    description: 'Taşın üstüne git, sepetli topla bloğuyla al. Bir karoda kaç taş varsa tekrar bloğuyla o kadar topla.',
    levels: Kodro.oo7Levels,
    order: Kodro.oo7Order,
    grade: 0,
  },
  oo8: {
    id: 'oo8',
    title: Kodro.oo8Title,
    shortTitle: 'Uzay Yolu',
    description: 'Uzay yolunda kırık panellerden kaç, her taşı kendi sepetiyle topla. Yığınlarda tekrar bloğunu kullan.',
    levels: Kodro.oo8Levels,
    order: Kodro.oo8Order,
    grade: 0,
  },
  b1: {
    id: 'b1',
    title: Kodro.b1Title,
    shortTitle: 'İlk Kodlar',
    description: 'Oklu yön bloklarıyla ilk programlarını yaz, kristalleri topla.',
    levels: Kodro.b1Levels,
    order: Kodro.b1Order,
    grade: 1,
  },
  b2: {
    id: 'b2',
    title: Kodro.b2Title,
    shortTitle: 'Engelli Yollar',
    description: 'Laboratuvarda açık yolu bul, adımlarını önceden planla.',
    levels: Kodro.b2Levels,
    order: Kodro.b2Order,
    grade: 1,
  },
  b3: {
    id: 'b3',
    title: Kodro.b3Title,
    shortTitle: 'Tekrarla',
    description: 'Aynı bloğu defalarca dizmek yerine tekrar bloğuyla kısa programlar yaz: tek yön, uzun yollar, L yolları.',
    levels: Kodro.b3Levels,
    order: Kodro.b3Order,
    grade: 1,
  },
  b4: {
    id: 'b4',
    title: Kodro.b4Title,
    shortTitle: 'Usta Tekrarlar',
    description: 'Birden çok bloğu birlikte tekrarla: merdivenler, engel atlama ve tekrar bloklarını art arda kullanma.',
    levels: Kodro.b4Levels,
    order: Kodro.b4Order,
    grade: 1,
  },
  b5: {
    id: 'b5',
    title: Kodro.b5Title,
    shortTitle: 'ORBİ Çiziyor',
    description: 'ORBİ yürürken çizer: kareleri sayarak çizgi, L, kare ve merdiven çiz; çiz, atla ve boya bloklarıyla şekiller yap.',
    levels: Kodro.b5Levels,
    order: Kodro.b5Order,
    grade: 1,
  },
  b6: {
    id: 'b6',
    title: Kodro.b6Title,
    shortTitle: 'Tekrarla Çiz',
    description: 'Tekrar bloğuyla uzun çizgiler, büyük kareler, merdivenler, kesik çizgiler ve kale duvarı çiz.',
    levels: Kodro.b6Levels,
    order: Kodro.b6Order,
    grade: 1,
  },
  b7: {
    id: 'b7',
    title: Kodro.b7Title,
    shortTitle: 'Topla ve Tekrarla',
    description: 'Taşların üstüne git, sepetli blokla topla. Yığınları tekrar bloğuyla say ve topla.',
    levels: Kodro.b7Levels,
    order: Kodro.b7Order,
    grade: 1,
  },
  b8: {
    id: 'b8',
    title: Kodro.b8Title,
    shortTitle: 'Yol Ustası',
    description: 'Yolda tekrar eden parçayı bul, basamaklarda, dallarda ve dağda taş yığınlarını topla.',
    levels: Kodro.b8Levels,
    order: Kodro.b8Order,
    grade: 1,
  },
  b9: {
    id: 'b9',
    title: Kodro.b9Title,
    shortTitle: 'Olaylar',
    description: 'Tuşa basılınca ya da kuklaya tıklanınca ne olsun? Kumandanı kur, orkestra çal, kendi oyununu yap.',
    levels: Kodro.b9Levels,
    order: Kodro.b9Order,
    grade: 1,
  },
};

Kodro.activeLessonId = null;

Kodro.setActiveLesson = function (lessonId) {
  const lesson = Kodro.lessons[lessonId];
  if (!lesson) return;
  Kodro.activeLessonId = lessonId;
  Kodro.lessonTitle = lesson.title;
  Kodro.levels = lesson.levels;
  Kodro.levelOrder = lesson.order;
};

Kodro.setActiveLesson('ders1'); // varsayılan başlangıç ünitesi

// Ana sayfadaki sınıf seçimi için — hangi sınıfların içeriği hazır, hangileri
// henüz yok. Yeni bir sınıfa içerik eklendiğinde sadece "lessonIds" ve
// "ready" alanlarını güncellemek yeterli.
Kodro.grades = [
  { grade: 0, sembol: '★', label: 'Okul Öncesi', yas: '5-6 yaş', tanit: 'Blokları takmayı öğren, oklarla yolunu kodla, tekrar bloğuyla kısalt. Görevler sesli ve resimli.', ready: true, lessonIds: ['oo1', 'oo2', 'oo3', 'oo4', 'oo5', 'oo6', 'oo7', 'oo8'] },
  { grade: 1, label: '1. Sınıf', yas: '6-7 yaş', tanit: 'Büyük oklu bloklarla ilk programlarını yaz, engelleri aş, tekrar bloğunu keşfet, ORBİ ile şekiller çiz, taşları say ve topla, tuşlarla kendi oyununu yap. Yönergeler sesli.', ready: true, lessonIds: ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'b9'] },
  { grade: 2, label: '2. Sınıf', yas: '7-8 yaş', tanit: '', ready: false, lessonIds: [] },
  { grade: 3, label: '3. Sınıf', yas: '8-9 yaş', tanit: 'Algoritmadan fonksiyonlara: KODRO ve ORBİ ile on ünitelik kodlama yolculuğu: sonunda iki oyunu kendin kodlarsın.', ready: true, lessonIds: ['ders1', 'ders2', 'ders3', 'ders4', 'ders5', 'ders6', 'ders7', 'ders8', 'ders9', 'ders10'] },
  { grade: 4, label: '4. Sınıf', yas: '9-10 yaş', tanit: '', ready: false, lessonIds: [] },
];

// Bir ünitenin ait olduğu sınıf ve o sınıfın bütün üniteleri
Kodro.sinifi = (lessonId) => Kodro.grades.find((g) => g.lessonIds.includes(lessonId));
