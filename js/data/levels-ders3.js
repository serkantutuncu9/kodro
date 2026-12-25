// levels-ders3.js
// Ünite 3 (Gelişmiş Döngüler) — ORBİ, metal bir levha üzerinde lazerle geometrik
// şekiller çiziyor. Bu ders GridEngine değil, DrawEngine kullanıyor —
// hareket ızgara hücreleri yerine piksel/derece cinsinden serbest bir
// düzlemde. mode:'draw' alanı main.js'e hangi motoru kullanacağını söylüyor.
//
// targetShape: [{length, turn}] — her segment, o segmenti çizmeden ÖNCE
// yapılan dönüşü (turn, sağ:+/sol:-) ve çizilen uzunluğu (length, piksel)
// tutar. Öğrencinin çizdiği segmentlerle bu dizinin eşleşip eşleşmediğine
// bakılarak seviye geçilip geçilmediğine karar verilir (bkz. main.js
// checkShapeMatch).

window.Kodro = window.Kodro || {};

// Renk kategorisindeki tüm blok tipleri — S9 ve S11'de tekrar tekrar
// yazmamak için tek yerden tanımlıyoruz.
const COLOR_BLOCK_TYPES = ['renk_ayarla', 'renk_deger', 'rastgele_renk_deger', 'renk_degistir'];

// Başlangıç konumu artık sabit piksel değil, kanvasın gerçek boyutuna göre
// oranlı hesaplanıyor (bkz. main.js) — bu yüzden burada sadece oran (0-1) veriyoruz.

Kodro.ders3Levels = {
  'ders3-level1': {
    id: 'ders3-level1',
    mode: 'draw',
    character: 'orbi',
    title: 'İlk çizgi',
    instruction: '100 piksel uzunluğunda düz bir çizgi çiz.',
    hints: [
      "\"100 piksel ileri çiz\" bloğunu \"ORBİ çalıştığında\" bloğunun altına tak.",
      "Sayıyı değiştirmek istersen bloğun üzerindeki kutucuğa tıklayıp yazabilirsin.",
      "Çalıştırınca lazerin gerçekten 100 piksel çizdiğini göreceksin.",
    ],
    startXFrac: 0.5,
    startYFrac: 0.62,
    startHeading: 0,
    targetShape: [{ length: 100, turn: 0 }],
    allowedBlocks: ['ileri_ciz'],
  },
  'ders3-level2': {
    id: 'ders3-level2',
    mode: 'draw',
    character: 'orbi',
    title: 'Kare (tek tek)',
    instruction: 'Kenar uzunluğu 100 piksel, köşeleri 90 derece olan bir kare çiz.',
    hints: [
      "Henüz tekrar bloğu yok — blokları tek tek diz.",
      "Bir kenar = \"100 piksel ileri çiz\" + \"90 derece sağa dön\". Bunu 4 kere yap.",
      "Her kenardan sonra dönmeyi unutma, yoksa kare değil düz bir çizgi çıkar.",
    ],
    startXFrac: 0.5,
    startYFrac: 0.62,
    startHeading: 0,
    targetShape: [
      { length: 100, turn: 0 },
      { length: 100, turn: 90 },
      { length: 100, turn: 90 },
      { length: 100, turn: 90 },
    ],
    allowedBlocks: ['ileri_ciz', 'saga_don_derece', 'sola_don_derece'],
  },
  'ders3-level3': {
    id: 'ders3-level3',
    mode: 'draw',
    character: 'orbi',
    title: 'Kare (tekrarla)',
    instruction: 'Aynı kareyi bu kez "tekrarla" bloğuyla, daha az blokla çiz.',
    hints: [
      "\"Tekrarla\" bloğunun içine \"100 piksel ileri çiz\" ve \"90 derece sağa dön\" koy.",
      "Tekrar sayısını 4 yap — bir kenar + bir dönüş, dört kere.",
      "Bir önceki seviyede 8 blok kullanmıştın, şimdi sadece 3 blokla aynı şekli çiziyorsun!",
    ],
    startXFrac: 0.5,
    startYFrac: 0.62,
    startHeading: 0,
    targetShape: [
      { length: 100, turn: 0 },
      { length: 100, turn: 90 },
      { length: 100, turn: 90 },
      { length: 100, turn: 90 },
    ],
    allowedBlocks: ['ileri_ciz', 'saga_don_derece', 'sola_don_derece', 'tekrarla'],
  },
  'ders3-level4': {
    id: 'ders3-level4',
    mode: 'draw',
    character: 'orbi',
    title: 'Üçgen (tekrarla)',
    instruction: 'Kenar uzunluğu 120 piksel olan eşkenar bir üçgen çiz.',
    hints: [
      "Üçgenin 3 kenarı var, o yüzden tekrar sayısı 3.",
      "\"Tekrarla\" bloğunun içine \"120 piksel ileri çiz\" ve \"120 derece sağa dön\" koy.",
      "Kare için 90 derece dönüyorduk, üçgen için neden 120? Çünkü 360 ÷ kenar sayısı: 360 ÷ 4 = 90, 360 ÷ 3 = 120.",
    ],
    startXFrac: 0.5,
    startYFrac: 0.66,
    startHeading: 0,
    targetShape: [
      { length: 120, turn: 0 },
      { length: 120, turn: 120 },
      { length: 120, turn: 120 },
    ],
    allowedBlocks: ['ileri_ciz', 'saga_don_derece', 'sola_don_derece', 'tekrarla'],
  },
  'ders3-level5': {
    id: 'ders3-level5',
    mode: 'draw',
    character: 'orbi',
    title: 'Merdiven deseni',
    instruction: 'Bir merdiven deseni çiz: her basamak 60 piksel yukarı, 60 piksel sağa gidiyor.',
    hints: [
      "Bir basamak = \"60 piksel ileri çiz\" + \"90 derece sağa dön\" + \"60 piksel ileri çiz\" + \"90 derece sola dön\".",
      "Bu 4 bloğu \"tekrarla\" bloğunun içine sırayla koy, tekrar sayısını 4 yap (4 basamak için).",
      "Sağa dönüp çizince yana gidiyorsun, sola dönünce tekrar yukarı bakar hale geliyorsun — böylece merdiven basamak basamak yükseliyor.",
    ],
    startXFrac: 0.3,
    startYFrac: 0.85,
    startHeading: 0,
    targetShape: [
      { length: 60, turn: 0 },
      { length: 60, turn: 90 },
      { length: 60, turn: -90 },
      { length: 60, turn: 90 },
      { length: 60, turn: -90 },
      { length: 60, turn: 90 },
      { length: 60, turn: -90 },
      { length: 60, turn: 90 },
    ],
    allowedBlocks: ['ileri_ciz', 'saga_don_derece', 'sola_don_derece', 'tekrarla'],
  },
  'ders3-level6': {
    id: 'ders3-level6',
    mode: 'draw',
    character: 'orbi',
    title: 'İç içe tekrarla',
    instruction: 'Kenarı 40 piksel olan 3 ayrı kare çiz, aralarında 50 piksel boşluk bırakarak sırala.',
    hints: [
      "Bunun için bir \"tekrarla\" bloğunun İÇİNE başka bir \"tekrarla\" bloğu koyman gerekiyor — buna iç içe (nested) döngü denir.",
      "Önce tek bir kareyi tekrarla ile çiz: içte \"tekrarla 4 kere\" → \"40 piksel ileri çiz\" + \"90 derece sağa dön\".",
      "Bu iç döngüyü, dıştaki başka bir \"tekrarla 3 kere\" bloğunun içine koy.",
      "Her kareden sonra bir sonraki kareye geçmek için dış döngünün içine, iç döngüden SONRA \"50 piksel ileri atla\" ekle (atlama çizim yapmaz, sadece taşır).",
    ],
    startXFrac: 0.4,
    startYFrac: 0.8,
    startHeading: 0,
    targetShape: [
      { length: 40, turn: 0 },
      { length: 40, turn: 90 },
      { length: 40, turn: 90 },
      { length: 40, turn: 90 },
      { length: 40, turn: 90 },
      { length: 40, turn: 90 },
      { length: 40, turn: 90 },
      { length: 40, turn: 90 },
      { length: 40, turn: 90 },
      { length: 40, turn: 90 },
      { length: 40, turn: 90 },
      { length: 40, turn: 90 },
    ],
    allowedBlocks: ['ileri_ciz', 'ileri_atla', 'saga_don_derece', 'sola_don_derece', 'tekrarla'],
  },
  'ders3-level7': {
    id: 'ders3-level7',
    mode: 'draw',
    character: 'orbi',
    title: '30-60-90 üçgeni',
    instruction: 'Açıları 30°, 60° ve 90° olan bir dik üçgen çiz: kenarlar sırasıyla 80, 139, 160 piksel.',
    hints: [
      "Bu üçgende kenarlar birbirine eşit DEĞİL — her biri farklı uzunlukta.",
      "Sıralama: \"80 piksel ileri çiz\" → \"90 derece sağa dön\" → \"139 piksel ileri çiz\" → \"150 derece sağa dön\" → \"160 piksel ileri çiz\".",
      "Bu seviyede tekrarla bloğuna gerek yok çünkü hiçbir adım aynı değil.",
    ],
    startXFrac: 0.45,
    startYFrac: 0.75,
    startHeading: 0,
    showGhost: true,
    ghostProgram: [
      { type: 'ileri_ciz', value: 80, dir: 'ILERI' },
      { type: 'saga_don_derece', value: 90 },
      { type: 'ileri_ciz', value: 139, dir: 'ILERI' },
      { type: 'saga_don_derece', value: 150 },
      { type: 'ileri_ciz', value: 160, dir: 'ILERI' },
    ],
    targetShape: [
      { length: 80, turn: 0 },
      { length: 139, turn: 90 },
      { length: 160, turn: 150 },
    ],
    allowedBlocks: ['ileri_ciz', 'saga_don_derece', 'sola_don_derece'],
  },
  'ders3-level8': {
    id: 'ders3-level8',
    mode: 'draw',
    character: 'orbi',
    title: 'Tarak deseni',
    instruction: 'Bir tarak deseni çiz: 300 piksel uzunluğunda, aralarında 15 piksel boşluk olan 10 paralel çizgi.',
    hints: [
      "\"300 piksel ileri çiz\" ile sağa doğru çiz. Geri dönerken çizmene gerek yok — \"300 piksel ileri atla\" bloğundaki \"ileri\" yazan kısma tıklayıp \"geri\" seç.",
      "Yukarı geçmek için önce \"90 derece sola dön\", \"15 piksel ileri atla\", sonra \"90 derece sağa dön\" (tekrar sağa bakar).",
      "Bir tekrar bloğu: 300 piksel ileri çiz + 300 piksel geri atla + 90 derece sola dön + 15 piksel ileri atla + 90 derece sağa dön. Bunu \"tekrarla\" içine koy, 10 kere çalıştır.",
    ],
    startXFrac: 0.12,
    startYFrac: 0.93,
    startHeading: 90,
    showGhost: true,
    ghostProgram: Array.from({ length: 10 }, () => ([
      { type: 'ileri_ciz', value: 300, dir: 'ILERI' },
      { type: 'ileri_atla', value: 300, dir: 'GERI' },
      { type: 'sola_don_derece', value: 90 },
      { type: 'ileri_atla', value: 15, dir: 'ILERI' },
      { type: 'saga_don_derece', value: 90 },
    ])).flat(),
    targetShape: Array.from({ length: 10 }, () => ({ length: 300, turn: 0 })),
    allowedBlocks: ['ileri_ciz', 'ileri_atla', 'saga_don_derece', 'sola_don_derece', 'tekrarla'],
  },
  'ders3-level9': {
    id: 'ders3-level9',
    tekrarSinir: 360, // çember/360 kenar: üç basamak gerekli
    mode: 'draw',
    character: 'orbi',
    title: 'Renkli güneş patlaması',
    instruction: 'Merkezden dışarı 360 ışın çizerek renkli bir güneş patlaması oluştur: her ışın 100 piksel.',
    hints: [
      "Bir ışın: \"renk ayarla\" (soketine \"rastgele renk\" bloğunu tak) + \"100 piksel ileri çiz\" + \"100 piksel GERİ atla\" (merkeze döner) + \"1 derece sağa dön\".",
      "\"Renk\" kategorisinden \"rastgele renk\" bloğunu sürükleyip \"renk ayarla\" bloğunun sağındaki sokete tak — bir yapboz parçası gibi oturur.",
      "Bu 4 bloğu \"tekrarla\" bloğunun içine koy, tekrar sayısını 360 yap.",
      "İstersen \"rastgele renk\" yerine paletteki belirli bir renk bloğunu da takabilir, ya da \"renk etkisini ... kadar değiştir\" ile renkler arasında geçiş yapabilirsin.",
      "Bu seviyede 1440 adım var — sağ alttaki hız seçiciden \"⚡⚡ Ultra Hızlı\"yı seçmen çok işine yarayacak!",
    ],
    startXFrac: 0.5,
    startYFrac: 0.5,
    startHeading: 0,
    showGhost: true,
    ghostProgram: Array.from({ length: 360 }, () => ([
      { type: 'ileri_ciz', value: 100, dir: 'ILERI' },
      { type: 'ileri_atla', value: 100, dir: 'GERI' },
      { type: 'saga_don_derece', value: 1 },
    ])).flat(),
    targetShape: Array.from({ length: 360 }, (_, i) => ({ length: 100, turn: i === 0 ? 0 : 1 })),
    allowedBlocks: ['ileri_ciz', 'ileri_atla', 'saga_don_derece', 'sola_don_derece', 'tekrarla', ...COLOR_BLOCK_TYPES],
  },
  'ders3-level10': {
    id: 'ders3-level10',
    mode: 'draw',
    character: 'orbi',
    title: 'Ev çiz',
    instruction: 'Hayalet üçgeni tamamlayarak bir ev çiz: çatının kenarları 200 piksel, eşkenar üçgen.',
    hints: [
      "Karenin içinde iki pencere ve altında bir çizgi zaten hazır duruyor — sen sadece çatıyı çiziyorsun.",
      "İlk kenar zaten yukarı-sağa doğru meyilli (ORBİ öyle başlıyor) — sadece \"200 piksel ileri çiz\" yap.",
      "Tepe noktasından sonra \"120 derece sağa dön\", sonra tekrar \"200 piksel ileri çiz\" — bu seni tam karenin sağ üst köşesine indirecek.",
      "Toplamda sadece 3 blok yeterli: ileri çiz, sağa dön, ileri çiz.",
    ],
    startXFrac: 0.3,
    startYFrac: 0.5,
    startHeading: 30,
    showGhost: true,
    ghostProgram: [
      { type: 'ileri_ciz', value: 200, dir: 'ILERI' },
      { type: 'saga_don_derece', value: 120 },
      { type: 'ileri_ciz', value: 200, dir: 'ILERI' },
    ],
    targetShape: [
      { length: 200, turn: 0 },
      { length: 200, turn: 120 },
    ],
    buildStaticShapes: (startX, startY) => ([
      { type: 'rect', x0: startX, y0: startY, x1: startX + 200, y1: startY + 200 },       // ev gövdesi (duvarlar)
      { type: 'rect', x0: startX + 30, y0: startY + 40, x1: startX + 70, y1: startY + 80 },  // pencere 1
      { type: 'rect', x0: startX + 130, y0: startY + 40, x1: startX + 170, y1: startY + 80 }, // pencere 2
      { type: 'line', x0: startX - 20, y0: startY + 215, x1: startX + 220, y1: startY + 215 }, // altındaki çizgi (zemin)
    ]),
    allowedBlocks: ['ileri_ciz', 'saga_don_derece', 'sola_don_derece'],
  },
  'ders3-level11': {
    id: 'ders3-level11',
    tekrarSinir: 360, // çember/360 kenar: üç basamak gerekli
    mode: 'draw',
    character: 'orbi',
    title: 'Çember',
    instruction: 'Sadece kenarlarını çizerek güzel bir çember oluştur: 2 piksel ileri çiz, 1 derece dön, 360 kere tekrarla.',
    hints: [
      "S9'da merkezden dışarı ışınlar çizmiştik; bu sefer merkeze hiç dönmüyorsun, sadece küçük küçük ileri gidip biraz dönerek çemberin ÇEVRESİNİ çiziyorsun.",
      "Bir adım: \"2 piksel ileri çiz\" + \"1 derece sağa dön\". Bunu \"tekrarla\" bloğunun içine koy, tekrar sayısını 360 yap.",
      "360 tane küçük adım + küçük dönüş, tam bir daireyi (360°) tamamlıyor ve başladığın noktaya geri dönüyorsun.",
      "İstersen \"Renk\" kategorisindeki bloklarla çemberi rengarenk de yapabilirsin — tamamen sana kalmış.",
    ],
    startXFrac: 0.3,
    startYFrac: 0.5,
    startHeading: 0,
    showGhost: true,
    ghostProgram: Array.from({ length: 360 }, () => ([
      { type: 'ileri_ciz', value: 2, dir: 'ILERI' },
      { type: 'saga_don_derece', value: 1 },
    ])).flat(),
    targetShape: Array.from({ length: 360 }, (_, i) => ({ length: 2, turn: i === 0 ? 0 : 1 })),
    allowedBlocks: ['ileri_ciz', 'saga_don_derece', 'sola_don_derece', 'tekrarla', ...COLOR_BLOCK_TYPES],
  },
  'ders3-level12': {
    id: 'ders3-level12',
    tekrarSinir: 360, // çember/360 kenar: üç basamak gerekli
    mode: 'draw',
    character: 'orbi',
    title: 'Bisiklet',
    instruction: 'Büyük bir bisikletin iki hayalet tekerini sırasıyla tamamla: her teker 1 piksel kenarlı, 360 kere tekrarlanan bir çember.',
    hints: [
      "Kadro, koltuk, gidon ve teker göbekleri zaten hazır duruyor — sen sadece iki tekerin dış çemberini çiziyorsun.",
      "Bir teker: \"tekrarla 360 kere\" → \"1 piksel ileri çiz\" + \"1 derece sağa dön\" (S11'deki çemberle aynı mantık, sadece daha küçük).",
      "İlk tekeri bitirince ikinci tekere geçmen çok kolay: sadece \"180 piksel ileri atla\" — hiç dönmene gerek yok, ORBİ zaten doğru yöne bakıyor.",
      "Toplamda iki tane \"tekrarla 360 kere\" bloğu + aralarında TEK bir \"ileri atla\" bloğu kullanacaksın.",
      "Dikkat: \"180 piksel ileri atla\" bloğunu, ilk \"tekrarla\" bloğunun İÇİNE değil, ALTINA (dışına) bağlamalısın — yoksa 360 kere art arda zıplar ve şekil bozulur.",
    ],
    startXFrac: 0.15,
    startYFrac: 0.5,
    startHeading: 90,
    showGhost: true,
    ghostProgram: [
      ...Array.from({ length: 360 }, () => ([
        { type: 'ileri_ciz', value: 1, dir: 'ILERI' },
        { type: 'saga_don_derece', value: 1 },
      ])).flat(),
      { type: 'ileri_atla', value: 180, dir: 'ILERI' },
      ...Array.from({ length: 360 }, () => ([
        { type: 'ileri_ciz', value: 1, dir: 'ILERI' },
        { type: 'saga_don_derece', value: 1 },
      ])).flat(),
    ],
    targetShape: Array.from({ length: 720 }, (_, i) => ({ length: 1, turn: i === 0 ? 0 : 1 })),
    buildStaticShapes: (startX, startY) => {
      const rearAxle = { x: startX, y: startY + 57 };
      const frontAxle = { x: startX + 180, y: startY + 57 };
      const bb = { x: startX + 65, y: startY + 57 };       // pedal mili (bottom bracket)
      const seatTop = { x: startX + 45, y: startY - 30 };
      const headTop = { x: startX + 145, y: startY + 10 }; // ön çatal başlangıcı
      const handlebar = { x: startX + 145, y: startY - 30 };
      return [
        // Kadro (diamond frame) — gerçek bisikletlerdeki gibi üçgenler
        { type: 'line', x0: rearAxle.x, y0: rearAxle.y, x1: seatTop.x, y1: seatTop.y },   // arka amortisör/koltuk borusu desteği
        { type: 'line', x0: seatTop.x, y0: seatTop.y, x1: bb.x, y1: bb.y },               // koltuk borusu
        { type: 'line', x0: bb.x, y0: bb.y, x1: rearAxle.x, y1: rearAxle.y },             // zincir borusu
        { type: 'line', x0: bb.x, y0: bb.y, x1: headTop.x, y1: headTop.y },               // alt boru
        { type: 'line', x0: seatTop.x, y0: seatTop.y, x1: headTop.x, y1: headTop.y },     // üst boru
        { type: 'line', x0: headTop.x, y0: headTop.y, x1: frontAxle.x, y1: frontAxle.y }, // ön çatal
        { type: 'line', x0: handlebar.x, y0: handlebar.y, x1: headTop.x, y1: headTop.y }, // gidon borusu (gövde)
        // Koltuk ve gidon (yatay çubuklar)
        { type: 'line', x0: seatTop.x - 18, y0: seatTop.y, x1: seatTop.x + 18, y1: seatTop.y },
        { type: 'line', x0: handlebar.x - 20, y0: handlebar.y - 5, x1: handlebar.x + 20, y1: handlebar.y - 5 },
        // Teker göbekleri (öğrencinin çizeceği çemberlerin tam ortasında küçük noktalar)
        { type: 'circle', cx: rearAxle.x, cy: rearAxle.y, r: 6, fill: true },
        { type: 'circle', cx: frontAxle.x, cy: frontAxle.y, r: 6, fill: true },
        // Pedal mili (küçük bir daire)
        { type: 'circle', cx: bb.x, cy: bb.y, r: 9 },
      ];
    },
    allowedBlocks: ['ileri_ciz', 'ileri_atla', 'saga_don_derece', 'sola_don_derece', 'tekrarla'],
  },
  'ders3-level13': {
    id: 'ders3-level13',
    tekrarSinir: 360, // çember/360 kenar: üç basamak gerekli
    mode: 'draw',
    character: 'orbi',
    title: 'Serbest çizim',
    instruction: 'Burada hedef şekil yok — istediğin her şeyi çizebilirsin!',
    hints: [
      "Bir kare, üçgen, yıldız, ya da tamamen kendi hayalindeki bir desen çizmeyi deneyebilirsin.",
      "\"Tekrarla\" bloğuyla desenler tekrar ettirebilir, renk bloklarıyla çizimini renklendirebilirsin.",
      "Burada \"doğru\" ya da \"yanlış\" bir şekil yok — \"Çalıştır\"a bastığında ne çizersen çiz, tamamlanmış sayılacak.",
    ],
    startXFrac: 0.5,
    startYFrac: 0.55,
    startHeading: 0,
    showGhost: false,
    freeform: true,
    allowedBlocks: ['ileri_ciz', 'ileri_atla', 'saga_don_derece', 'sola_don_derece', 'tekrarla', ...COLOR_BLOCK_TYPES],
  },
};

Kodro.ders3Title = 'Ünite 3: Gelişmiş Döngüler';

Kodro.ders3Order = [
  'ders3-level1', 'ders3-level2', 'ders3-level3', 'ders3-level4',
  'ders3-level5', 'ders3-level6', 'ders3-level7', 'ders3-level8', 'ders3-level9',
  'ders3-level10', 'ders3-level11', 'ders3-level12', 'ders3-level13',
];
