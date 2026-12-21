// levels-ders5.js
// Ünite 5: Koşullar (Eğer... İse / Değilse) — Çim Dünyası (Ünite 1 ile aynı tema)
//
// Bilerek Ünite 1'in tanıdık çim dünyasına dönüyoruz — yeni bir dünya öğrenmek
// yerine, öğrenci zaten bildiği bir yere YENİ bir beceri (karar verme)
// getiriyor. Sensörler (Ünite 4'te tanıtıldı: "önünde engel var/yok") artık
// bir DALLANMA ile birleşiyor.
//
// S1: Hiç sensör YOK — sadece "tekrarla"/"sürekli tekrarla" ile 5 adım.
//     (Ünite 4'ün tekrar bilgisini tazeleyen, sensörsüz bir başlangıç.)
// S2: "eğer ... ise" (else YOK) — "önünde engel yoksa ilerle" mantığıyla
//     aynı 5 adımı, hiç saymadan, güvenli şekilde kat etmeyi öğretiyor.
// S3: "eğer ... ise / değilse" — klasik "duvar takip etme" algoritması:
//     önünde engel varsa dön, yoksa ilerle. Bu, kaç segment olursa olsun
//     (öğrenci kaç kere döneceğini hiç bilmeden) çalışan tek çözüm.
//
// Sensör blokları artık "var/yok" açılır menüsü taşıyor (Blockly'de NOT
// bloğuna gerek kalmadan "önünde engel yoksa" gibi doğal cümleler kurulabiliyor).

window.Kodro = window.Kodro || {};

Kodro.ders5Levels = {
  'ders5-level1': {
    id: 'ders5-level1',
    character: 'kodro',
    theme: 'grass',
    interpreted: true,
    title: 'Beş Adım',
    instruction: 'Önündeki kristale kadar tam 5 adım var. Sonrasında bir duvar olduğunu unutma!',
    hints: [
      "\"Tekrarla 5 kere: ileri git\" en güvenli çözüm — tam kristale kadar gidip duruyor.",
      "\"Sürekli tekrarla: ileri git\" de işe yarar — çünkü KODRO kristale (hedefe) ulaşır ulaşmaz motor zaten duruyor, duvara hiç varmıyor.",
      "Bu seviyede hiç sensöre gerek yok — sadece kaç adım gittiğini say.",
    ],
    gridSize: 9,
    start: { x: 0, y: 4, facing: 'right' },
    goal: { x: 5, y: 4 },
    obstacles: [{ x: 6, y: 4, type: 'wall' }],
    items: [],
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'tekrarla', 'surekli_tekrarla'],
  },

  'ders5-level2': {
    id: 'ders5-level2',
    character: 'kodro',
    theme: 'grass',
    interpreted: true,
    title: 'Saymadan Git',
    instruction: 'Bu sefer adımları SAYMAK yerine, her adımdan önce önünü kontrol et.',
    hints: [
      "\"Sensörler\" kategorisindeki \"önünde engel [var/yok]\" bloğunu \"yok\" olarak ayarla.",
      "\"Sürekli tekrarla\" içine \"eğer önünde engel yok ise: ileri git\" koy — hiç sayı yazmadan!",
      "KODRO kristale ulaştığı an motor duracak — bu sefer kaç adım olduğunu hiç bilmene gerek kalmadı.",
    ],
    gridSize: 9,
    start: { x: 0, y: 4, facing: 'right' },
    goal: { x: 5, y: 4 },
    obstacles: [{ x: 6, y: 4, type: 'wall' }],
    items: [],
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'surekli_tekrarla', 'sensor_duvar', 'eger_ise'],
  },

  'ders5-level3': {
    id: 'ders5-level3',
    character: 'kodro',
    theme: 'grass',
    interpreted: true,
    title: 'Duvarı Takip Et',
    instruction: 'Bu yolda birden fazla dönemeç var. Önünde engel varsa dön, yoksa ilerle — aynı kural her dönemeçte işe yarayacak.',
    hints: [
      "\"Eğer önünde engel [var] ise: sağa dön, değilse: ileri git\" — bu TEK bloğu \"sürekli tekrarla\"nın içine koy.",
      "Bu kural her duvarda otomatik olarak doğru kararı verecek — kaç dönemeç olduğunu hiç bilmene gerek yok.",
      "KODRO yol boyunca kristalleri kendiliğinden toplayacak, son kristale (hedefe) ulaştığında duracak.",
    ],
    gridSize: 9,
    start: { x: 0, y: 1, facing: 'right' },
    goal: { x: 5, y: 6 },
    obstacles: [
      { x: 6, y: 1, type: 'wall' },
      { x: 5, y: 7, type: 'wall' },
    ],
    items: [{ x: 5, y: 1, type: 'crystal', id: 'deco1' }],
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'surekli_tekrarla', 'sensor_duvar', 'eger_ise_degilse'],
  },
};

Kodro.ders5Title = 'Ünite 5: Koşullar';
Kodro.ders5Order = ['ders5-level1', 'ders5-level2', 'ders5-level3', 'ders5-level4', 'ders5-level5'];

Object.assign(Kodro.ders5Levels, {
  'ders5-level4': {
    id: 'ders5-level4',
    character: 'kodro',
    theme: 'grass',
    interpreted: true,
    title: 'İçe Doğru Spiral',
    instruction: 'Bu yol içe doğru daralıyor: 6 adım, 5 adım, 4 adım, 3 adım — her seferinde farklı uzunlukta. Aynı basit kural hepsinde işe yarayacak.',
    hints: [
      "S3'teki AYNI bloğu kullan: \"sürekli tekrarla: eğer önünde engel varsa sağa dön, değilse ileri git\".",
      "Segmentlerin farklı uzunlukta olması hiç önemli değil — kod hiç değişmiyor, çünkü her seferinde SADECE bir adım önüne bakıyor.",
      "KODRO spiralin içine doğru dönerek ilerleyecek ve son düz yolun ortasındaki hedefte duracak.",
    ],
    gridSize: 9,
    start: { x: 0, y: 0, facing: 'right' },
    goal: { x: 4, y: 2 },
    obstacles: [
      { x: 7, y: 0, type: 'wall' },
      { x: 6, y: 6, type: 'wall' },
      { x: 1, y: 5, type: 'wall' },
      { x: 2, y: 1, type: 'wall' },
    ],
    // Öğrencinin kısayol kullanamaması için dönüş noktalarına kristal koyuyoruz.
    // Algoritma doğruysa KODRO bu 4 noktadan otomatik geçiyor.
    items: [
      { x: 6, y: 0, id: 'cp1', type: 'crystal' },
      { x: 6, y: 5, id: 'cp2', type: 'crystal' },
      { x: 2, y: 5, id: 'cp3', type: 'crystal' },
      { x: 2, y: 2, id: 'cp4', type: 'crystal' },
    ],
    collectGoal: 4,
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'surekli_tekrarla', 'sensor_duvar', 'eger_ise_degilse'],
  },

  'ders5-level5': {
    id: 'ders5-level5',
    character: 'kodro',
    theme: 'grass',
    interpreted: true,
    title: 'Sola Dönen Kare',
    instruction: 'Bu sefer duvara çarpınca SAĞA değil SOLA dön. KODRO fark etmeden bir kare çizecek.',
    hints: [
      "Aynı kural, tek bir fark: \"sürekli tekrarla: eğer önünde engel varsa SOLA dön, değilse ileri git\".",
      "Kenarlar 5'er adım — ama sen bunu hiç saymadın, sadece kuralı yazdın.",
      "KODRO'nun izlediği yolu seyret: kare şeklinde bir rota çiziyor, hem de bunu hiç 'bilmeden'. Kısayol yok — hedefe ancak tüm dönüşleri doğru yaparak ulaşabilirsin.",
    ],
    gridSize: 9,
    start: { x: 1, y: 6, facing: 'right' },
    goal: { x: 3, y: 4 },
    obstacles: [
      { x: 7, y: 6, type: 'wall' },
      { x: 6, y: 0, type: 'wall' },
      { x: 0, y: 1, type: 'wall' },
      { x: 1, y: 5, type: 'wall' },
    ],
    items: [
      { x: 6, y: 6, id: 'cp1', type: 'crystal' },
      { x: 6, y: 1, id: 'cp2', type: 'crystal' },
      { x: 1, y: 1, id: 'cp3', type: 'crystal' },
      { x: 1, y: 4, id: 'cp4', type: 'crystal' },
    ],
    collectGoal: 4,
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'surekli_tekrarla', 'sensor_duvar', 'eger_ise_degilse'],
  },
});

Kodro.ders5Order.push('ders5-level6', 'ders5-level7', 'ders5-level8', 'ders5-level9', 'ders5-level10');

Object.assign(Kodro.ders5Levels, {
  'ders5-level6': {
    id: 'ders5-level6',
    character: 'kodro',
    theme: 'grass',
    interpreted: true,
    title: 'Sola Dönen Spiral',
    instruction: 'S4\'teki içe daralan spiralin aynısı — ama bu sefer her dönüşte SOLA dön.',
    hints: [
      "S4'teki AYNI fikir, tek fark: \"sürekli tekrarla: eğer önünde engel varsa SOLA dön, değilse ileri git\".",
      "Segment uzunlukları yine farklı (6, 5, 4, 3 adım) — ama kod hiç bunu bilmiyor, her seferinde sadece bir adım önüne bakıyor.",
      "Kısayol yok — hedefe ancak dört dönüşü de doğru yaparak ulaşırsın.",
    ],
    gridSize: 9,
    start: { x: 2, y: 7, facing: 'right' },
    goal: { x: 6, y: 5 },
    obstacles: [
      { x: 8, y: 7, type: 'wall' },
      { x: 7, y: 2, type: 'wall' },
      { x: 3, y: 3, type: 'wall' },
      { x: 4, y: 6, type: 'wall' },
    ],
    items: [
      { x: 7, y: 7, id: 'cp1', type: 'crystal' },
      { x: 7, y: 3, id: 'cp2', type: 'crystal' },
      { x: 4, y: 3, id: 'cp3', type: 'crystal' },
      { x: 4, y: 5, id: 'cp4', type: 'crystal' },
    ],
    collectGoal: 4,
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'surekli_tekrarla', 'sensor_duvar', 'eger_ise_degilse'],
  },

  'ders5-level7': {
    id: 'ders5-level7',
    character: 'kodro',
    theme: 'grass',
    interpreted: true,
    title: 'Koridor Ustası',
    instruction: 'Bu koridor önceden bilinmiyor. Önce düz git; önünde engel varsa sağını kontrol et — boşsa sağa, doluysa sola dön; sonra ilerlemeye devam et.',
    hints: [
      "İçte içe iki \"eğer\" gerekiyor: \"eğer önünde engel varsa: { eğer sağında engel yoksa: sağa dön, değilse: sola dön }\" — bunu \"sürekli tekrarla\"nın içine, \"ileri git\"ten ÖNCE koy.",
      "\"Sensörler\" kategorisinde artık \"sağında engel [var/yok]\" bloğu da var — KODRO dönmeden sağ tarafına bakabiliyor.",
      "Bu koridorda bir yerde sağa, bir yerde sola dönmen gerekecek — kodun ikisini de doğru yönetmeli.",
    ],
    gridSize: 9,
    start: { x: 0, y: 4, facing: 'right' },
    goal: { x: 6, y: 6 },
    obstacles: [
      { x: 4, y: 4, type: 'wall' },
      { x: 3, y: 7, type: 'wall' },
      { x: 2, y: 6, type: 'wall' },
    ],
    items: [],
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'surekli_tekrarla', 'sensor_duvar', 'sensor_sag_duvar', 'eger_ise_degilse'],
  },

  // -----------------------------------------------------------------------
  // S8 — Labirent: Önce ileri, sağa bak, sol bak
  // Excel görselinden birebir alınan 9×9 ızgara.
  // Algoritma: sürekli tekrarla: eğer önünde engel yoksa ileri git,
  //            değilse eğer sağında engel yoksa sağa dön, değilse sola dön.
  // 5 kristal (yeşil) tüm doğru rotanın üzerinde — kısayol imkânsız.
  // -----------------------------------------------------------------------
  'ders5-level8': {
    id: 'ders5-level8',
    character: 'kodro',
    theme: 'grass',
    interpreted: true,
    title: 'Labirent — Sağ Önce',
    instruction: 'Bu labirentin haritası yok. Önünde engel varsa sağına bak — boşsa sağa dön, doluysa sola dön. Beş kristali toplayarak çıkışı bul!',
    hints: [
      "\"Sürekli tekrarla\" içine şunu yaz: eğer önünde engel yok ise ileri git, değilse eğer sağında engel yok ise sağa dön, değilse sola dön.",
      "\"Sensörler\" kategorisinde \"sağında engel [var/yok]\" bloğu var — KODRO dönmeden sağ tarafına bakabiliyor.",
      "Beş kristale sırayla uğraman gerekiyor — doğru algoritmayı yazarsan KODRO onları zaten yolunun üzerinde bulacak.",
    ],
    gridSize: 9,
    start: { x: 0, y: 1, facing: 'right' },
    goal: { x: -1, y: -1 },    // collectGoal ile kazanılıyor — hedefe ulaşma değil
    collectGoal: 5,
    items: [
      { x: 2, y: 3, id: 'g1', type: 'crystal' },
      { x: 6, y: 4, id: 'g2', type: 'crystal' },
      { x: 8, y: 4, id: 'g3', type: 'crystal' },
      { x: 2, y: 8, id: 'g4', type: 'crystal' },
      { x: 7, y: 8, id: 'g5', type: 'crystal' },
    ],
    obstacles: [
      { x: 0, y: 0, type: 'wall' }, { x: 1, y: 0, type: 'wall' }, { x: 2, y: 0, type: 'wall' },
      { x: 3, y: 0, type: 'wall' }, { x: 4, y: 0, type: 'wall' }, { x: 5, y: 0, type: 'wall' },
      { x: 6, y: 0, type: 'wall' }, { x: 7, y: 0, type: 'wall' }, { x: 8, y: 0, type: 'wall' },
      { x: 2, y: 1, type: 'wall' }, { x: 3, y: 1, type: 'wall' }, { x: 4, y: 1, type: 'wall' },
      { x: 5, y: 1, type: 'wall' }, { x: 6, y: 1, type: 'wall' }, { x: 7, y: 1, type: 'wall' },
      { x: 8, y: 1, type: 'wall' },
      { x: 0, y: 2, type: 'wall' }, { x: 2, y: 2, type: 'wall' }, { x: 3, y: 2, type: 'wall' },
      { x: 4, y: 2, type: 'wall' }, { x: 5, y: 2, type: 'wall' }, { x: 6, y: 2, type: 'wall' },
      { x: 7, y: 2, type: 'wall' }, { x: 8, y: 2, type: 'wall' },
      { x: 0, y: 3, type: 'wall' }, { x: 3, y: 3, type: 'wall' }, { x: 4, y: 3, type: 'wall' },
      { x: 6, y: 3, type: 'wall' }, { x: 8, y: 3, type: 'wall' },
      { x: 0, y: 4, type: 'wall' }, { x: 1, y: 4, type: 'wall' }, { x: 3, y: 4, type: 'wall' },
      { x: 4, y: 4, type: 'wall' },
      { x: 0, y: 5, type: 'wall' }, { x: 1, y: 5, type: 'wall' }, { x: 3, y: 5, type: 'wall' },
      { x: 4, y: 5, type: 'wall' }, { x: 7, y: 5, type: 'wall' },
      { x: 0, y: 6, type: 'wall' }, { x: 1, y: 6, type: 'wall' }, { x: 3, y: 6, type: 'wall' },
      { x: 4, y: 6, type: 'wall' }, { x: 5, y: 6, type: 'wall' }, { x: 8, y: 6, type: 'wall' },
      { x: 0, y: 7, type: 'wall' }, { x: 1, y: 7, type: 'wall' }, { x: 3, y: 7, type: 'wall' },
      { x: 4, y: 7, type: 'wall' }, { x: 5, y: 7, type: 'wall' }, { x: 6, y: 7, type: 'wall' },
      { x: 8, y: 7, type: 'wall' },
      { x: 0, y: 8, type: 'wall' }, { x: 1, y: 8, type: 'wall' }, { x: 8, y: 8, type: 'wall' },
    ],
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'surekli_tekrarla',
                    'sensor_duvar', 'sensor_sag_duvar', 'eger_ise', 'eger_ise_degilse'],
  },

  // -----------------------------------------------------------------------
  // S9 — Labirent: Sağ → Ön → Sol önceliği
  // Excel görselinden birebir alınan 9×9 ızgara.
  // Algoritma: sürekli tekrarla:
  //   eğer sağında engel yoksa sağa dön ve ileri git,
  //   değilse eğer önünde engel yoksa ileri git,
  //   değilse eğer solunda engel yoksa sola dön ve ileri git,
  //   değilse sağa sağa dön (180°).
  // -----------------------------------------------------------------------
  'ders5-level9': {
    id: 'ders5-level9',
    character: 'kodro',
    theme: 'grass',
    interpreted: true,
    title: 'Labirent — Sağ, Ön, Sol',
    instruction: 'Bu labirentin çözümü daha önce öğrendiklerinin tam tersi: önce SAĞINI kontrol et — boşsa oraya git. Doluysa önüne bak, o da doluysa soluna. Her yön doluysa geri dön!',
    hints: [
      "Öncelik sırası: sağ → ön → sol → geri. \"Eğer sağında engel yok ise sağa dön + ileri git, değilse eğer önünde engel yok ise ileri git, değilse eğer solunda engel yok ise sola dön + ileri git, değilse sağa dön sağa dön.\"",
      "\"Sensörler\" kategorisinde \"solunda engel [var/yok]\" bloğu da var — KODRO artık üç yönünü de dönmeden görebiliyor.",
      "Beş kristale sırayla uğraman gerekiyor — doğru algoritmayı yazarsan hepsini otomatik bulacaksın.",
    ],
    gridSize: 9,
    start: { x: 0, y: 1, facing: 'right' },
    goal: { x: -1, y: -1 },
    collectGoal: 5,
    items: [
      { x: 2, y: 3, id: 'g1', type: 'crystal' },
      { x: 6, y: 4, id: 'g2', type: 'crystal' },
      { x: 5, y: 7, id: 'g3', type: 'crystal' },
      { x: 2, y: 8, id: 'g4', type: 'crystal' },
      { x: 7, y: 8, id: 'g5', type: 'crystal' },
    ],
    obstacles: [
      { x: 0, y: 0, type: 'wall' }, { x: 1, y: 0, type: 'wall' }, { x: 2, y: 0, type: 'wall' },
      { x: 3, y: 0, type: 'wall' }, { x: 4, y: 0, type: 'wall' }, { x: 5, y: 0, type: 'wall' },
      { x: 6, y: 0, type: 'wall' }, { x: 7, y: 0, type: 'wall' }, { x: 8, y: 0, type: 'wall' },
      { x: 2, y: 1, type: 'wall' }, { x: 3, y: 1, type: 'wall' }, { x: 4, y: 1, type: 'wall' },
      { x: 5, y: 1, type: 'wall' }, { x: 6, y: 1, type: 'wall' }, { x: 7, y: 1, type: 'wall' },
      { x: 8, y: 1, type: 'wall' },
      { x: 0, y: 2, type: 'wall' }, { x: 2, y: 2, type: 'wall' }, { x: 3, y: 2, type: 'wall' },
      { x: 5, y: 2, type: 'wall' }, { x: 6, y: 2, type: 'wall' }, { x: 7, y: 2, type: 'wall' },
      { x: 8, y: 2, type: 'wall' },
      { x: 0, y: 3, type: 'wall' }, { x: 3, y: 3, type: 'wall' }, { x: 6, y: 3, type: 'wall' },
      { x: 8, y: 3, type: 'wall' },
      { x: 0, y: 4, type: 'wall' }, { x: 1, y: 4, type: 'wall' }, { x: 3, y: 4, type: 'wall' },
      { x: 7, y: 4, type: 'wall' }, { x: 8, y: 4, type: 'wall' },
      { x: 0, y: 5, type: 'wall' }, { x: 1, y: 5, type: 'wall' }, { x: 3, y: 5, type: 'wall' },
      { x: 5, y: 5, type: 'wall' }, { x: 7, y: 5, type: 'wall' },
      { x: 0, y: 6, type: 'wall' }, { x: 1, y: 6, type: 'wall' }, { x: 3, y: 6, type: 'wall' },
      { x: 5, y: 6, type: 'wall' }, { x: 8, y: 6, type: 'wall' },
      { x: 0, y: 7, type: 'wall' }, { x: 1, y: 7, type: 'wall' }, { x: 6, y: 7, type: 'wall' },
      { x: 8, y: 7, type: 'wall' },
      { x: 0, y: 8, type: 'wall' }, { x: 1, y: 8, type: 'wall' }, { x: 3, y: 8, type: 'wall' },
      { x: 4, y: 8, type: 'wall' }, { x: 5, y: 8, type: 'wall' }, { x: 6, y: 8, type: 'wall' },
      { x: 8, y: 8, type: 'wall' },
    ],
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'surekli_tekrarla',
                    'sensor_duvar', 'sensor_sag_duvar', 'sensor_sol_duvar',
                    'eger_ise', 'eger_ise_degilse'],
  },
});

// -----------------------------------------------------------------------
// S10 — Ünite 5 final: Yeni labirent, aynı algoritma (Sağ → Ön → Sol)
// Görselden birebir alınan 9×9 ızgara. KODRO (2,6)'dan başlıyor (görüntüde
// "KODRO" yazan yeşil hücre). 5 yeşil checkpoint var — doğru algoritmayı
// yazan öğrenci hepsini otomatik toplar.
// -----------------------------------------------------------------------
Object.assign(Kodro.ders5Levels, {
  'ders5-level10': {
    id: 'ders5-level10',
    character: 'kodro',
    theme: 'grass',
    interpreted: true,
    title: 'Son Labirent',
    instruction: 'Ünite 5\'in son labirenti! Önceki seviyede öğrendiğin algoritmayı hatırlıyor musun? Sağ → Ön → Sol → Geri. Beş kristali toplayarak çık!',
    hints: [
      "S9'daki AYNI algoritmayı kullan: \"sürekli tekrarla: eğer sağında engel yoksa sağa dön ve ileri git, değilse eğer önünde engel yoksa ileri git, değilse eğer solunda engel yoksa sola dön ve ileri git, değilse sağa dön sağa dön.\"",
      "Üç sensörü de kullanıyorsun: \"sağında engel\", \"önünde engel\", \"solunda engel\" — hepsi Sensörler kategorisinde.",
      "Doğru algoritmayı yazarsan 5 kristale sırayla otomatik ulaşacaksın — labirentin haritasını bilmene gerek yok.",
    ],
    gridSize: 9,
    start: { x: 2, y: 6, facing: 'right' },
    goal: { x: -1, y: -1 },
    collectGoal: 5,
    items: [
      { x: 0, y: 1, id: 'g1', type: 'crystal' },
      { x: 4, y: 0, id: 'g2', type: 'crystal' },
      { x: 7, y: 0, id: 'g3', type: 'crystal' },
      { x: 7, y: 6, id: 'g4', type: 'crystal' },
      { x: 5, y: 8, id: 'g5', type: 'crystal' },
    ],
    obstacles: [
      { x: 0, y: 0, type: 'wall' }, { x: 1, y: 0, type: 'wall' },
      { x: 2, y: 0, type: 'wall' }, { x: 3, y: 0, type: 'wall' },
      { x: 8, y: 0, type: 'wall' },
      { x: 5, y: 1, type: 'wall' }, { x: 6, y: 1, type: 'wall' },
      { x: 8, y: 1, type: 'wall' },
      { x: 5, y: 2, type: 'wall' },
      { x: 5, y: 3, type: 'wall' },
      { x: 0, y: 4, type: 'wall' }, { x: 1, y: 4, type: 'wall' },
      { x: 2, y: 4, type: 'wall' }, { x: 5, y: 4, type: 'wall' },
      { x: 0, y: 5, type: 'wall' }, { x: 2, y: 5, type: 'wall' },
      { x: 3, y: 5, type: 'wall' }, { x: 4, y: 5, type: 'wall' },
      { x: 5, y: 5, type: 'wall' }, { x: 8, y: 5, type: 'wall' },
      { x: 0, y: 6, type: 'wall' }, { x: 3, y: 6, type: 'wall' },
      { x: 4, y: 6, type: 'wall' }, { x: 8, y: 6, type: 'wall' },
      { x: 0, y: 7, type: 'wall' }, { x: 2, y: 7, type: 'wall' },
      { x: 4, y: 7, type: 'wall' }, { x: 6, y: 7, type: 'wall' },
      { x: 8, y: 7, type: 'wall' },
      { x: 0, y: 8, type: 'wall' }, { x: 6, y: 8, type: 'wall' },
      { x: 8, y: 8, type: 'wall' },
    ],
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'surekli_tekrarla',
                    'sensor_duvar', 'sensor_sag_duvar', 'sensor_sol_duvar',
                    'eger_ise', 'eger_ise_degilse'],
  },
});
