// levels-ders4.js
// Ünite 4: Tekrar Türleri — "Uzay İstasyonu"
//
// ÖNEMLİ TASARIM KARARI: Bu derste if / eğer-değilse YOK, hatta doğrudan
// evet/hayır (true/false) sensörü de kullanılmıyor — dallanma kavramı Ders
// 5'e bırakıldı. Bu ders sadece "sürekli tekrarla" kavramını öğretiyor.
//
// (Not: Bu dersin ilk taslağında "Karanlık Mağara" temalı, mesafe sensörü +
// "olana kadar tekrarla" kullanan 3 seviye vardı. Uzay İstasyonu temasına
// geçince o seviyeler kaldırıldı — karışıklık olmasın diye eski planlama
// burada tutulmuyor.)
//
// KODRO, istasyonda dağılmış parçaları (çip/fan/kablo) toplayarak
// "sürekli tekrarla"yı öğreniyor — hiç koşul yazmadan, sadece "bu adımları
// sürekli tekrarla" diyerek. GridEngine'in "interpreted" (yorumlanan)
// çalışma modunu kullanır — main.js bunu görünce Executor'ı generator
// (üreteç) modunda çalıştırır; sonsuz döngülere karşı bir güvenlik sınırı
// da devrede (bkz. executor.js MAX_GENERATOR_STEPS), KODRO hedefe ulaşınca/
// bir şeye çarpınca motor zaten durduğu için normal kullanımda hiç devreye
// girmez.
//
// Tüm seviyeler 9x9 ızgara — Ünite 1'deki standart ızgara boyutuyla birebir
// aynı.

window.Kodro = window.Kodro || {};

Kodro.ders4Levels = {
  'ders4-level1': {
    id: 'ders4-level1',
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
    obstacles: [{ x: 3, y: 3, type: 'wall' }, { x: 5, y: 5, type: 'pit' }, { x: 7, y: 3, type: 'pit' }, { x: 2, y: 6, type: 'wall' }, { x: 6, y: 2, type: 'wall' }],
    items: [],
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'surekli_tekrarla'],
  },

  'ders4-level2': {
    id: 'ders4-level2',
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
    obstacles: [{ x: 1, y: 3, type: 'wall' }, { x: 2, y: 2, type: 'pit' }, { x: 3, y: 3, type: 'wall' }, { x: 5, y: 1, type: 'pit' }, { x: 4, y: 5, type: 'wall' }, { x: 6, y: 6, type: 'pit' }],
    items: [
      { x: 4, y: 1, type: 'cip', id: 'item1' },
      { x: 4, y: 4, type: 'fan', id: 'item2' },
    ],
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'surekli_tekrarla'],
  },

  'ders4-level3': {
    id: 'ders4-level3',
    character: 'kodro',
    theme: 'station',
    interpreted: true,
    title: 'Büyük Tur',
    instruction: 'Bu istasyon bir öncekinden daha büyük — her kenarda 4 adım var. "ileri git"i 4 kere art arda koymak yerine, içine bir "tekrarla" bloğu daha koyabilirsin.',
    hints: [
      "\"Sürekli tekrarla\"nın içine bir \"tekrarla 4 kere\" bloğu koy, onun içine de \"ileri git\" koy. Ardından (sürekli tekrarlanın içinde, tekrarla bloğundan SONRA) \"sağa dön\" ekle.",
      "Yani: sürekli tekrarla { tekrarla 4 kere { ileri git }, sağa dön }.",
      "Bu, aynı 'ileri git'i 4 kere elle art arda koymaktan daha az blok kullanır — döngü içinde döngü!",
    ],
    gridSize: 9,
    start: { x: 1, y: 1, facing: 'right' },
    goal: { x: 1, y: 5 },
    goalItemType: 'kablo_sari',
    obstacles: [{ x: 1, y: 3, type: 'wall' }, { x: 3, y: 3, type: 'wall' }, { x: 2, y: 2, type: 'pit' }, { x: 4, y: 3, type: 'pit' }, { x: 6, y: 1, type: 'wall' }, { x: 5, y: 6, type: 'pit' }, { x: 2, y: 7, type: 'wall' }],
    items: [
      { x: 5, y: 1, type: 'cip', id: 'item1' },
      { x: 5, y: 5, type: 'fan', id: 'item2' },
    ],
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'tekrarla', 'surekli_tekrarla'],
  },

  'ders4-level4': {
    id: 'ders4-level4',
    character: 'kodro',
    theme: 'station',
    interpreted: true,
    title: 'Dikdörtgen Rota',
    instruction: 'Bu sefer istasyon kare değil, dikdörtgen — uzun kenarlarda 5 adım, kısa kenarlarda 2 adım var.',
    hints: [
      "Sürekli tekrarlanın içine SIRAYLA iki ayrı \"tekrarla\" bloğu koyabilirsin: tekrarla 5 kere { ileri git }, sağa dön, tekrarla 2 kere { ileri git }, sağa dön.",
      "Bu dört parçayı (5'li tekrarla + dönüş + 2'li tekrarla + dönüş) sürekli tekrarlanın içine koy.",
      "KODRO dikdörtgeni tur atarken yoldaki çipi toplayacak, üçüncü kenarın sonunda (bir kablo bulacaksın) bölüm bitecek.",
    ],
    gridSize: 9,
    start: { x: 1, y: 1, facing: 'right' },
    goal: { x: 1, y: 3 },
    goalItemType: 'kablo_mavi',
    obstacles: [{ x: 1, y: 2, type: 'wall' }, { x: 3, y: 2, type: 'pit' }, { x: 5, y: 2, type: 'wall' }, { x: 7, y: 1, type: 'pit' }, { x: 6, y: 4, type: 'wall' }, { x: 3, y: 5, type: 'pit' }],
    items: [
      { x: 6, y: 1, type: 'cip', id: 'item1' },
    ],
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'tekrarla', 'surekli_tekrarla'],
  },

  'ders4-level5': {
    id: 'ders4-level5',
    character: 'kodro',
    theme: 'station',
    interpreted: true,
    title: 'Uzun İstasyon Turu',
    instruction: 'En büyük istasyon turu — her kenarda 5 adım var ve yol boyunca üç ayrı parça dağılmış.',
    hints: [
      "Aynı fikir: sürekli tekrarla { tekrarla 5 kere { ileri git }, sağa dön }.",
      "Bu sefer yolun üzerinde üç eşya var (çip, fan, kablo) — hepsini otomatik olarak toplayacaksın.",
      "Üçüncü köşeye (dördüncü eşyaya, yani hedefe) vardığında bölüm bitecek.",
    ],
    gridSize: 9,
    start: { x: 1, y: 1, facing: 'right' },
    goal: { x: 1, y: 6 },
    goalItemType: 'kablo_kirmizi',
    obstacles: [{ x: 1, y: 3, type: 'wall' }, { x: 3, y: 3, type: 'wall' }, { x: 4, y: 4, type: 'pit' }, { x: 2, y: 5, type: 'pit' }, { x: 5, y: 2, type: 'wall' }, { x: 7, y: 1, type: 'pit' }, { x: 6, y: 7, type: 'wall' }],
    items: [
      { x: 3, y: 1, type: 'cip', id: 'item1' },
      { x: 6, y: 3, type: 'fan', id: 'item2' },
      { x: 6, y: 6, type: 'kablo_mavi', id: 'item3' },
    ],
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'tekrarla', 'surekli_tekrarla'],
  },
  'ders4-level6': {
    id: 'ders4-level6',
    character: 'kodro',
    theme: 'station',
    interpreted: true,
    title: 'Çip Fabrikası',
    instruction: 'Bu odada 15 çip var ama görevin 30 tane toplamak! Bir çipi aldıktan 3 saniye sonra aynı yerde bir tane daha beliriyor — en az kodla ikişer kere topla.',
    hints: [
      "Önce tüm odayı TEK bir turda dolaşacak bir yol tasarla (sütun sütun yukarı-aşağı gidip yan hücreye geçerek) — bu, 15 çipin hepsini bir kere toplar.",
      "Bu turu \"sürekli tekrarla\"nın içine koy. KODRO aynı turu tekrar tekrar atacak — ilk turda 15, ikinci turda (o zamana kadar 3 saniye geçtiği için) 15 daha toplayıp 30'a ulaşacak, motor kendiliğinden duracak.",
      "İpucu: tur sırasında \"tekrarla N kere\" bloklarını kullanarak (ör. bir sütunda 3 kere ileri git) blok sayısını azaltabilirsin — \"en az kodla\" bunu kastediyor.",
    ],
    gridSize: 9,
    start: { x: 3, y: 5, facing: 'up' },
    goal: { x: -1, y: -1 },
    obstacles: [{ x: 1, y: 1, type: 'wall' }, { x: 7, y: 3, type: 'pit' }, { x: 5, y: 7, type: 'wall' }, { x: 1, y: 6, type: 'pit' }, { x: 7, y: 7, type: 'wall' }],
    respawnMs: 3000,
    collectGoal: 30,
    items: [
      { x: 3, y: 2, type: 'cip', id: 'chip0' },
      { x: 4, y: 2, type: 'cip', id: 'chip1' },
      { x: 5, y: 2, type: 'cip', id: 'chip2' },
      { x: 6, y: 2, type: 'cip', id: 'chip3' },
      { x: 3, y: 3, type: 'cip', id: 'chip4' },
      { x: 4, y: 3, type: 'cip', id: 'chip5' },
      { x: 5, y: 3, type: 'cip', id: 'chip6' },
      { x: 6, y: 3, type: 'cip', id: 'chip7' },
      { x: 3, y: 4, type: 'cip', id: 'chip8' },
      { x: 4, y: 4, type: 'cip', id: 'chip9' },
      { x: 5, y: 4, type: 'cip', id: 'chip10' },
      { x: 6, y: 4, type: 'cip', id: 'chip11' },
      { x: 4, y: 5, type: 'cip', id: 'chip12' },
      { x: 5, y: 5, type: 'cip', id: 'chip13' },
      { x: 6, y: 5, type: 'cip', id: 'chip14' },
    ],
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'tekrarla', 'surekli_tekrarla'],
  },
};

Kodro.ders4Title = 'Ünite 4: Tekrar Türleri';

Kodro.ders4Order = ['ders4-level1', 'ders4-level2', 'ders4-level3', 'ders4-level4', 'ders4-level5', 'ders4-level6'];

// --- S7-S9: "N tane topla" — yığın halinde nesneler ---
// Bu üç seviye YENİ bir mekanik tanıtıyor: nesneler artık tek tek otomatik
// toplanmıyor, hücrede bir SAYI (yığın) var ve KODRO'nun üzerine gelip
// "N tane topla" demesi gerekiyor.
//   - İstenen sayı kalan sayıdan FAZLAYSA: program hata verip durur
//     ("yeterince nesne yok").
//   - Program (çarpmadan) bitip de geride toplanmamış nesne kalırsa:
//     "tüm nesneleri toplamadın" uyarısı.
// S8 özellikle "sürekli tekrarla" ile "tekrarla 4 kere" arasındaki farkı
// öğretiyor — kaynak sınırlıyken sonsuz döngü YANLIŞ bir seçim, 5. turda çakar.

Object.assign(Kodro.ders4Levels, {
  'ders4-level7': {
    id: 'ders4-level7',
    character: 'kodro',
    theme: 'station',
    interpreted: true,
    title: 'İlk Yığın',
    instruction: 'Bu sefer nesneler tek tek değil, YIĞIN halinde. "Nesne topla" bloğu her seferinde SADECE BİR TANE toplar — birden fazlası için art arda koy ya da bir tekrarlanın içine koy.',
    hints: [
      "Her yığının sağ alt köşesindeki sayı, orada KAÇ TANE olduğunu gösterir.",
      "3 kere ileri git, sonra \"nesne topla\" bloğunu ARKA ARKAYA ÜÇ KERE koy — ya da \"tekrarla 3 kere: nesne topla\" kullan, ikisi de aynı işi yapar.",
      "Fazla toplamaya çalışırsan (\"yeterince nesne yok\"), eksik bırakırsan (\"tüm nesneleri toplamadın\") uyarısı alırsın — tam sayısını toplamalısın.",
    ],
    gridSize: 9,
    start: { x: 0, y: 4, facing: 'right' },
    goal: { x: -1, y: -1 },
    obstacles: [{ x: 2, y: 3, type: 'wall' }, { x: 4, y: 5, type: 'pit' }, { x: 5, y: 3, type: 'wall' }, { x: 7, y: 4, type: 'wall' }, { x: 1, y: 6, type: 'pit' }],
    stackedItems: true,
    items: [
      { x: 3, y: 4, type: 'cip', id: 'stack1', count: 3 },
      { x: 6, y: 4, type: 'cip', id: 'stack2', count: 3 },
    ],
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'tekrarla', 'nesne_topla'],
  },

  'ders4-level8': {
    id: 'ders4-level8',
    character: 'kodro',
    theme: 'station',
    interpreted: true,
    title: 'Sınırlı Kaynak',
    instruction: 'Dört köşede 5\'er nesne var. "Sürekli tekrarla" mı, yoksa "4 kere tekrarla" mı kullanmalısın? İkisini de deneyip farkı gör.',
    hints: [
      "Kare tur: \"4 kere ileri git\", sonra \"nesne topla\"yı ARKA ARKAYA BEŞ KERE (ya da \"tekrarla 5 kere: nesne topla\"), sonra \"sağa dön\" — bunu bir döngünün içine koy.",
      "\"Sürekli tekrarla\" ile dene: dördüncü köşeden sonra BEŞİNCİ bir tur daha atmaya çalışacak — ama artık hiç nesne kalmadı, \"yeterince nesne yok\" hatası alırsın!",
      "Doğrusu: tam \"4 kere tekrarla\" kullanmak — kaynak sınırlıyken sonsuz döngü her zaman doğru seçim değildir.",
    ],
    gridSize: 9,
    start: { x: 1, y: 1, facing: 'right' },
    goal: { x: -1, y: -1 },
    obstacles: [{ x: 3, y: 3, type: 'wall' }, { x: 2, y: 2, type: 'pit' }, { x: 4, y: 4, type: 'pit' }, { x: 6, y: 1, type: 'wall' }, { x: 5, y: 6, type: 'wall' }, { x: 1, y: 7, type: 'pit' }, { x: 7, y: 6, type: 'pit' }],
    stackedItems: true,
    items: [
      { x: 5, y: 1, type: 'fan', id: 'c1', count: 5 },
      { x: 5, y: 5, type: 'fan', id: 'c2', count: 5 },
      { x: 1, y: 5, type: 'fan', id: 'c3', count: 5 },
      { x: 1, y: 1, type: 'fan', id: 'c4', count: 5 },
    ],
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'tekrarla', 'surekli_tekrarla', 'nesne_topla'],
  },

  'ders4-level9': {
    id: 'ders4-level9',
    character: 'kodro',
    theme: 'station',
    interpreted: true,
    title: 'Zikzak Depo',
    instruction: 'Bu depo zikzak diziliyor — her adımda farklı sayıda nesne var. Aynı deseni 8 kere tekrarlayarak hepsini topla.',
    hints: [
      "Tek bir \"adım\" şöyle: sağa dön, ileri git, \"nesne topla\"yı 4 kere art arda (ya da \"tekrarla 4 kere: nesne topla\"), sola dön, ileri git, \"nesne topla\"yı 3 kere art arda — bu seni bir sonraki zikzak noktasına taşıyor.",
      "Bu adımı bir \"tekrarla 8 kere\" bloğunun içine koy.",
      "\"Sürekli tekrarla\" da burada işe yarar (8. turdan sonra toplanacak nesne kalmayınca motor kendiliğinden duracak) — ama \"8 kere\" ile aynı sonucu almak daha öngörülebilir.",
    ],
    gridSize: 9,
    start: { x: 0, y: 8, facing: 'up' },
    goal: { x: -1, y: -1 },
    obstacles: [{ x: 0, y: 6, type: 'wall' }, { x: 2, y: 4, type: 'wall' }, { x: 4, y: 2, type: 'wall' }, { x: 6, y: 0, type: 'wall' }, { x: 3, y: 8, type: 'wall' }, { x: 5, y: 6, type: 'wall' }, { x: 7, y: 4, type: 'wall' }],
    stackedItems: true,
    items: [
      { x: 1, y: 8, type: 'kablo_yesil', id: 's0', count: 4 },
      { x: 1, y: 7, type: 'kablo_sari', id: 's1', count: 3 },
      { x: 2, y: 7, type: 'kablo_yesil', id: 's2', count: 4 },
      { x: 2, y: 6, type: 'kablo_sari', id: 's3', count: 3 },
      { x: 3, y: 6, type: 'kablo_yesil', id: 's4', count: 4 },
      { x: 3, y: 5, type: 'kablo_sari', id: 's5', count: 3 },
      { x: 4, y: 5, type: 'kablo_yesil', id: 's6', count: 4 },
      { x: 4, y: 4, type: 'kablo_sari', id: 's7', count: 3 },
      { x: 5, y: 4, type: 'kablo_yesil', id: 's8', count: 4 },
      { x: 5, y: 3, type: 'kablo_sari', id: 's9', count: 3 },
      { x: 6, y: 3, type: 'kablo_yesil', id: 's10', count: 4 },
      { x: 6, y: 2, type: 'kablo_sari', id: 's11', count: 3 },
      { x: 7, y: 2, type: 'kablo_yesil', id: 's12', count: 4 },
      { x: 7, y: 1, type: 'kablo_sari', id: 's13', count: 3 },
      { x: 8, y: 1, type: 'kablo_yesil', id: 's14', count: 4 },
      { x: 8, y: 0, type: 'kablo_sari', id: 's15', count: 3 },
    ],
    allowedBlocks: ['ileri_git', 'saga_don', 'sola_don', 'tekrarla', 'surekli_tekrarla', 'nesne_topla'],
  },
});

Kodro.ders4Order.push('ders4-level7', 'ders4-level8', 'ders4-level9');
