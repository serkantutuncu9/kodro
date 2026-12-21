// levels.js
// Ünite 1 (Algoritmaya Giriş / Sıralama) seviyeleri, kolaydan zora doğru sıralı.
// Her seviye tam olarak tek bir yeni zorluk ekler — bu bilinçli bir tasarım kuralı.
//
// obstacles[].type:
//   'wall' — Kodro çarpar, durur ("çarpma" tepkisi)
//   'pit'  — Kodro düşer, durur ("düşme" tepkisi)
// İkisi de hareketi engeller, sadece görsel/mesaj farklı — bkz. grid-engine.js
//
// hints[]: ORBİ'nin bu seviyede sırayla vereceği kademeli ipuçları.
// character: bu levelde kontrol edilen kukla ('kodro' varsayılan, ya da 'orbi').

window.Kodro = window.Kodro || {};

Kodro.ders1Levels = {
  'faz1-level1': {
    id: 'faz1-level1',
    theme: 'grass',
    groundColor: '#2d4a1f', // çim zemin — ileride farklı zeminlerde bu değişecek
    title: 'İlk adım',
    instruction: "Kodro'yu hedefe ulaştırmak için tek bir \"ileri git\" bloğu yeter!",
    hints: [
      "Tek bir \"ileri git\" bloğunu \"KODRO çalıştığında\" bloğunun altına tak.",
      "Blok yerine oturunca doğru bağlandığını göreceksin.",
      "Hazır olunca \"Çalıştır\"a bas, KODRO otomatik ilerleyecek.",
    ],
    gridSize: 9,
    start: { x: 3, y: 4, facing: 'right' },
    goal: { x: 4, y: 4 },
    obstacles: [],
    maxBlocks: null, // Ünite 1 giriş aşaması — sınır yok. Sınırlı bölümlere gelince: sınır+altı=yeşil, üstü=sarı olacak
    allowedBlocks: ['ileri_git'],
  },
  'faz1-level2': {
    id: 'faz1-level2',
    theme: 'grass',
    groundColor: '#2d4a1f', // çim zemin — ileride farklı zeminlerde bu değişecek
    title: 'Düz yol',
    instruction: "Bu sefer daha uzun bir yol var — birkaç \"ileri git\" bloğunu art arda dizmen gerekiyor.",
    hints: [
      "Bu sefer birden fazla \"ileri git\" bloğuna ihtiyacın var, art arda dizebilirsin.",
      "Her blok bir adım demek — hedefe kaç adım olduğunu sayarsan kaç blok gerektiğini bulursun.",
      "Fazla blok eklersen KODRO ızgaranın dışına çıkmaya çalışabilir, dikkatli say.",
    ],
    gridSize: 9,
    start: { x: 1, y: 4, facing: 'right' },
    goal: { x: 6, y: 4 },
    obstacles: [],
    maxBlocks: null, // Ünite 1 giriş aşaması — sınır yok. Sınırlı bölümlere gelince: sınır+altı=yeşil, üstü=sarı olacak
    allowedBlocks: ['ileri_git'],
  },
  'faz1-level3': {
    id: 'faz1-level3',
    theme: 'grass',
    groundColor: '#2d4a1f', // çim zemin — ileride farklı zeminlerde bu değişecek
    title: 'İlk dönüş',
    instruction: "Hedefe ulaşmak için bir kere yön değiştirmen gerekecek — \"sağa dön\" veya \"sola dön\" bloğunu dene.",
    hints: [
      "Önce ilerle, sonra \"sağa dön\" ya da \"sola dön\" bloklarından birini dene.",
      "Dönüş bloğu KODRO'nun konumunu değiştirmez, sadece baktığı yönü değiştirir.",
      "Döndükten sonra bir \"ileri git\" bloğu daha eklemeyi unutma.",
    ],
    gridSize: 9,
    start: { x: 1, y: 6, facing: 'right' },
    goal: { x: 4, y: 5 },
    obstacles: [],
    maxBlocks: null, // Ünite 1 giriş aşaması — sınır yok. Sınırlı bölümlere gelince: sınır+altı=yeşil, üstü=sarı olacak
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don'],
  },
  'faz1-level4': {
    id: 'faz1-level4',
    theme: 'grass',
    groundColor: '#2d4a1f', // çim zemin — ileride farklı zeminlerde bu değişecek
    title: 'Uzun rota',
    instruction: 'Şimdi dönüşten sonra da uzun bir yol var — bloklarını dikkatli say.',
    hints: [
      "Dönüşten önceki ve sonraki adım sayılarını ayrı ayrı say.",
      "Uzun bir yol var, blokları eklerken hedefe göz atmayı unutma.",
      "Bir blok fazla ya da eksik olursa KODRO hedefi ıskalar, sayıyı iki kere kontrol et.",
    ],
    gridSize: 9,
    start: { x: 1, y: 7, facing: 'right' },
    goal: { x: 5, y: 4 },
    obstacles: [],
    maxBlocks: null, // Ünite 1 giriş aşaması — sınır yok. Sınırlı bölümlere gelince: sınır+altı=yeşil, üstü=sarı olacak
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don'],
  },
  'faz1-level5': {
    id: 'faz1-level5',
    theme: 'grass',
    groundColor: '#2d4a1f', // çim zemin — ileride farklı zeminlerde bu değişecek
    title: 'Duvardan kaçın',
    instruction: 'Yolun üzerinde bir duvar var! Etrafından dolaşman gerekecek.',
    hints: [
      "Duvara doğru gitme! Ona çarpmadan önce yön değiştirmen gerekiyor.",
      "Duvarın önünde dur, dön, yanından geç, sonra tekrar eski yöne dön.",
      "Dönüşleri unutursan KODRO duvara çarpıp olduğu yerde kalır — sorun değil, tekrar dene.",
    ],
    gridSize: 9,
    start: { x: 1, y: 4, facing: 'right' },
    goal: { x: 5, y: 4 },
    obstacles: [{ x: 3, y: 4, type: 'wall' }],
    maxBlocks: null, // Ünite 1 giriş aşaması — sınır yok. Sınırlı bölümlere gelince: sınır+altı=yeşil, üstü=sarı olacak
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don'],
  },
  'faz1-level6': {
    id: 'faz1-level6',
    theme: 'grass',
    groundColor: '#2d4a1f', // çim zemin — ileride farklı zeminlerde bu değişecek
    title: 'Duvar ustalığı',
    instruction: 'Direkt yollar duvarlarla kesilmiş — hangi rotayı deneyeceksin?',
    hints: [
      "Düz gidersen kesin bir duvara çarparsın — en az bir dönüş şart.",
      "Hangi rotanın açık olduğunu bulmak için ızgarayı dikkatlice incele.",
      "Birden fazla dönüş gerekebilir, blokları eklerken sırayı bozma.",
    ],
    gridSize: 9,
    start: { x: 0, y: 0, facing: 'right' },
    goal: { x: 7, y: 7 },
    obstacles: [
      { x: 7, y: 3, type: 'wall' },
      { x: 3, y: 7, type: 'wall' },
      { x: 4, y: 4, type: 'wall' },
    ],
    maxBlocks: null, // Ünite 1 giriş aşaması — sınır yok. Sınırlı bölümlere gelince: sınır+altı=yeşil, üstü=sarı olacak
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don'],
  },
  'faz1-level7': {
    id: 'faz1-level7',
    theme: 'grass',
    groundColor: '#2d4a1f', // çim zemin — ileride farklı zeminlerde bu değişecek
    title: 'Çukura dikkat',
    instruction: "Bu sefer engel bir duvar değil — bir çukur! İçine düşersen baştan başlaman gerekir.",
    hints: [
      "Bu sefer engel bir duvar değil, bir çukur — üzerine basarsan düşersin.",
      "Çukura girersen KODRO otomatik olarak başa döner, blokların silinmez.",
      "Çukurun etrafından dolaşmak için tıpkı duvarda olduğu gibi dönüş bloklarını kullan.",
    ],
    gridSize: 9,
    start: { x: 1, y: 4, facing: 'right' },
    goal: { x: 6, y: 4 },
    obstacles: [{ x: 3, y: 4, type: 'pit' }],
    maxBlocks: null, // Ünite 1 giriş aşaması — sınır yok. Sınırlı bölümlere gelince: sınır+altı=yeşil, üstü=sarı olacak
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don'],
  },
  'faz1-level8': {
    id: 'faz1-level8',
    theme: 'grass',
    groundColor: '#2d4a1f', // çim zemin — ileride farklı zeminlerde bu değişecek
    title: 'Karma engeller',
    instruction: 'Yolda hem duvar hem çukur var — ikisini de fark edip dolaşman gerekiyor.',
    hints: [
      "Yolda hem duvar hem çukur var — ikisi de farklı görünüyor, iyi ayırt et.",
      "Koyu, çukur gibi görünen kareye basma; çizgili kareye çarpma.",
      "İki engeli de aşman gerekebilir, blok sayını buna göre planla.",
    ],
    gridSize: 9,
    start: { x: 0, y: 4, facing: 'right' },
    goal: { x: 8, y: 4 },
    obstacles: [
      { x: 3, y: 4, type: 'wall' },
      { x: 5, y: 4, type: 'pit' },
      { x: 7, y: 3, type: 'pit' },
      { x: 8, y: 3, type: 'wall' },
      { x: 7, y: 5, type: 'pit' },
      { x: 8, y: 5, type: 'wall' },
    ],
    maxBlocks: null, // Ünite 1 giriş aşaması — sınır yok. Sınırlı bölümlere gelince: sınır+altı=yeşil, üstü=sarı olacak
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don'],
  },
  'faz1-level9': {
    id: 'faz1-level9',
    theme: 'grass',
    groundColor: '#2d4a1f', // çim zemin — ileride farklı zeminlerde bu değişecek
    title: 'Son sınav',
    instruction: "Ünite 1'in son seviyesi! Duvarlar ve çukurlar birlikte — dikkatli planla.",
    hints: [
      "En zor seviye burası — acele etme, rotanı önce kafanda çiz.",
      "Birden fazla duvar ve çukur var, hepsini tek tek işaretleyip düşün.",
      "Bloklarını ekledikten sonra \"Sonraki adım\" ile tek tek test edersen hatanı kolay bulursun.",
    ],
    gridSize: 9,
    start: { x: 0, y: 0, facing: 'right' },
    goal: { x: 8, y: 8 },
    obstacles: [
      { x: 8, y: 3, type: 'wall' },
      { x: 3, y: 8, type: 'pit' },
      { x: 4, y: 4, type: 'wall' },
      { x: 6, y: 6, type: 'pit' },
      { x: 7, y: 7, type: 'pit' },
    ],
    maxBlocks: null, // Ünite 1 giriş aşaması — sınır yok. Sınırlı bölümlere gelince: sınır+altı=yeşil, üstü=sarı olacak
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don'],
  },
};

Kodro.ders1Title = 'Ünite 1: Algoritmaya Giriş';

Kodro.ders1Order = [
  'faz1-level1',
  'faz1-level2',
  'faz1-level3',
  'faz1-level4',
  'faz1-level5',
  'faz1-level6',
  'faz1-level7',
  'faz1-level8',
  'faz1-level9',
];
