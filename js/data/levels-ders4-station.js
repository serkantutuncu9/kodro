// levels-ders4-station.js
// Ünite 4'e EK seviyeler — "Uzay İstasyonu" teması (Karanlık Mağara'nın
// yanına, S4 ve S5 olarak ekleniyor). KODRO, istasyonda dağılmış parçaları
// (çip/fan/kablo) toplayarak "sürekli tekrarla"yı öğreniyor.
//
// ÖNEMLİ: Tüm seviyeler 9x9 ızgara — Ünite 1'deki standart ızgara boyutuyla
// birebir aynı, hiçbir seviyede bu boyuttan sapılmadı.
//
// S4: "sürekli tekrarla: ileri git" ile düz bir hatta 5 adım uzaktaki çipi al.
// S5: "3 adım ileri git, sağ dön" sürekli tekrarlanıyor — bu bir kare
//     döngü çiziyor. Her köşeye bir eşya konuldu (çip, fan), son köşe
//     (üçüncü dönüş) hedefin kendisi — oraya varan kablo bölümü bitiriyor.
//
// NOT: levels-ders4.js'den SONRA yüklenmeli (script sırası HTML'lerde
// ayarlandı) — Kodro.ders4Levels/ders4Order'a EKLEME yapıyor, üzerine yazmıyor.

window.Kodro = window.Kodro || {};

Object.assign(Kodro.ders4Levels, {
  'ders4-level4': {
    id: 'ders4-level4',
    character: 'kodro',
    theme: 'station',
    interpreted: true,
    title: 'Kayıp Çip',
    instruction: 'İstasyonun diğer ucunda bir çip düşmüş — "sürekli tekrarla" ile ona doğru ilerle.',
    hints: [
      "\"Tekrar\" kategorisindeki \"sürekli tekrarla\" bloğunu kullan — hiç sayı ya da koşul yazmana gerek yok.",
      "İçine sadece \"ileri git\" koy.",
      "KODRO çipe ulaştığı an motor kendiliğinden duracak.",
    ],
    gridSize: 9,
    start: { x: 1, y: 4, facing: 'right' },
    goal: { x: 6, y: 4 },
    goalItemType: 'cip',
    obstacles: [],
    items: [],
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'surekli_tekrarla'],
  },

  'ders4-level5': {
    id: 'ders4-level5',
    character: 'kodro',
    theme: 'station',
    interpreted: true,
    title: 'İstasyon Devriyesi',
    instruction: '"3 adım ileri git, sağ dön" fikrini sürekli tekrarla — istasyonu kare çizerek dolaş ve yoldaki parçaları topla.',
    hints: [
      "\"Sürekli tekrarla\" bloğunun içine sırayla \"ileri git\", \"ileri git\", \"ileri git\", \"sağa dön\" koy — 3 adım, sonra dönüş.",
      "Bu döngü seni bir kare çizerek dolaştıracak — yolun üzerindeki çip ve fanı otomatik olarak toplayacaksın.",
      "Üçüncü köşeye vardığında (bir kablo bulacaksın) bölüm bitecek — dördüncü dönüşe hiç gerek yok.",
    ],
    gridSize: 9,
    start: { x: 1, y: 1, facing: 'right' },
    goal: { x: 1, y: 4 },
    goalItemType: 'kablo_yesil',
    obstacles: [],
    items: [
      { x: 4, y: 1, type: 'cip', id: 'item1' },
      { x: 4, y: 4, type: 'fan', id: 'item2' },
    ],
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'surekli_tekrarla'],
  },
});

Kodro.ders4Order.push('ders4-level4', 'ders4-level5');
