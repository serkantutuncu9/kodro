// levels-minik.js — okul öncesi (oo*) ve 1. sınıf (b*) üniteleri. 3. sınıfla aynı
// ekranda, aynı blok motoruyla çalışır; yalnız bölümler daha kısa:
//   oo1–oo2  Blok yapbozu: resim parçası blokları sırayla tak (mode: 'yapboz')
//   oo3–oo4  Ok blokları: yazı yok, yalnız yön okları
//   b9       Olaylar: tuşa basılınca / kuklaya tıklanınca (mode: 'olay', js/olay.js)
//   b1–b8    Büyük oklu yön blokları ve oklu tekrar bloğu ("🔁 [3 ▾] kez")
// Harita: K başlangıç, * kristal, # engel, . boş, ~ su, x kırık karo (ikisi de düşürür). Çözüm: R/L/U/D ya da
// ['T', kaç, içi]; yardım eli ve hamle hedefi bu çözümden hesaplanır.
window.Kodro = window.Kodro || {};
(function () {
  const BLOK = { R: 'git_sag', L: 'git_sol', U: 'git_yukari', D: 'git_asagi', T: 'tekrar_ok', P: 'topla_ok' };
  // Ünite 8: küçük harf = o nesnenin sepeti (haritada da o nesnenin yeri)
  const TUR = { a: 'kristal', b: 'gem_ruby', c: 'gem_sapphire', d: 'gem_peridot', e: 'gem_diamond', f: 'cip' };
  Object.entries(TUR).forEach(([h, t]) => { BLOK[h] = `topla_${t}`; });
  // 1. sınıf Ünite 5 (çizim): C çiz, A atla; k m y s = kırmızı, mavi, yeşil, sarı kalem
  const CIZ_RENK = { k: ['kirmizi', '#ff4d4f'], m: ['mavi', '#2f8cff'], y: ['yesil', '#22c55e'], s: ['sari', '#ffc400'] };
  Object.assign(BLOK, { C: 'ciz_ok', A: 'atla_ok' });
  // 1. sınıf Ünite 9 (olaylar): olay-bloklari.js
  Object.assign(BLOK, { Z: 'olay_zipla', N: 'olay_don', Q: 'olay_kapi', I: 'olay_isik', G: 'olay_gizlen', V: 'olay_gorun', 1: 'olay_davul', 2: 'olay_zil', 3: 'olay_duduk' });
  Object.entries(CIZ_RENK).forEach(([h, [ad]]) => { BLOK[h] = `renk_${ad}`; });
  const ac = (d) => (typeof d === 'string' ? d.split('').map((t) => ({ t })) : d.flatMap((q) => (typeof q === 'string' ? ac(q) : [{ t: 'T', n: q[1], ic: ac(q[2]) }])));
  const say = (l) => l.reduce((n, b) => n + 1 + (b.ic ? say(b.ic) : 0), 0);

  const yapboz = (title, instruction, resimler, fazla = []) => ({ mode: 'yapboz', title, instruction, resimler, fazla, character: 'kodro', allowedBlocks: [], hints: [instruction, 'Önce başı bul. Sonra altına gövdeyi tak.'] });

  function yol(boy, metinli, title, instruction, kim, dunya, palet, harita, coz, stok, sayac) {
    const n = harita.length, w = Math.max(...harita.map((r) => r.length)), kx = Math.floor(Math.max(0, boy - w) / 2), ky = Math.floor(Math.max(0, boy - n) / 2), obstacles = [], items = []; let start;
    harita.forEach((s, y) => s.split('').forEach((q, x) => {
      const k = { x: x + kx, y: y + ky };
      if (q === '#') obstacles.push({ ...k, type: 'wall' });
      if (q === '~') obstacles.push({ ...k, type: 'pit', kind: dunya === 'gol' ? 'su' : 'bosluk' });
      if (TUR[q]) items.push({ ...k, id: `k${items.length}`, type: TUR[q], tur: TUR[q], count: 1, hx: x, hy: y });
      if (q === 'x') obstacles.push({ ...k, type: 'pit', kind: 'kirik' });
      if (q === '*' || /[1-9]/.test(q)) items.push({ ...k, id: `k${items.length}`, type: 'crystal', count: q === '*' ? 1 : Number(q) });
      if (q === 'K') start = { ...k, facing: 'down' };
    }));
    // Göl: haritanın dışında kalan hücreler de su
    if (dunya === 'gol' || dunya === 'uzayyolu') { const g = Math.max(boy, n, w); for (let y = 0; y < g; y++) for (let x = 0; x < g; x++) if (y < ky || y >= ky + n || x < kx || x >= kx + (harita[y - ky] || '').length) obstacles.push({ x, y, type: 'pit', kind: dunya === 'gol' ? 'su' : 'bosluk' }); }
    const cozum = ac(coz), tek = items.length === 1, ilk = { R: 'sağ ok', L: 'sol ok', U: 'yukarı ok', D: 'aşağı ok', T: 'tekrar bloğu', P: 'topla bloğu', C: 'çiz bloğu', A: 'atla bloğu' }[cozum[0].t];
    return {
      title, instruction, character: kim, dunya, theme: 'grass', gridSize: Math.max(boy, n, w), start, obstacles, cozum, tumNesne: items,
      goal: tek ? { x: items[0].x, y: items[0].y } : { x: -1, y: -1 }, items: tek ? [] : items, collectGoal: tek ? undefined : items.length,
      allowedBlocks: palet.split('').map((t) => BLOK[t]),
      enCok: stok ? Object.fromEntries(Object.entries(stok).map(([t, k]) => [BLOK[t], k])) : undefined,
      targetBlocks: sayac ? say(cozum) : undefined,
      // 1. sınıf da okuma gerektirmeyen oklu blokları kullanır (metinli: yalnız ipucu dili)
      ikonlu: true, olcek: metinli ? 1.3 : 1.45, tekrarVarsayilan: 2,
      hints: dunya === 'gol' ? ['Eli izle! Bloğu tut, sürükle, tak.', 'Suya ve kırık karolara basma.', 'Tekrar bloğu uzun yolu kısaltır.'] : metinli ? ['Yolu önce parmağınla takip et: hangi yöne, kaç adım?', `İlk blok ${ilk} olabilir.`, 'Takılırsan sarı eli izle, sıradaki bloğu gösterir.'] : ['Eli izle! Bloğu tut, sürükle, tak.'],
    };
  }
  const O = (...a) => yol(5, false, ...a), B = (...a) => yol(6, true, ...a);
  // 1. sınıf Ünite 3: tekrarla ile kısa program yazmak hedef, hamle sayacı burada başlar
  const BT = (t, i, k, d, p, h, c, s) => yol(6, true, t, i, k, d, p, h, c, s, true);

  function unite(id, title, liste) {
    const levels = {}, order = liste.map((l, i) => { const k = `${id}-level${i + 1}`; levels[k] = { id: k, ...l }; return k; });
    Kodro[`${id}Levels`] = levels; Kodro[`${id}Order`] = order; Kodro[`${id}Title`] = title;
  }

  unite('oo1', 'Ünite 1: Blokları Tak', [
    yapboz('Kedi', 'Blokları birbirine tak, kediyi yap!', [['kedi', 2]]),
    yapboz('Köpek', 'Köpeği yap!', [['kopek', 3]]),
    yapboz('Tavşan', 'Tavşanı yap!', [['tavsan', 3]]),
    yapboz('Aslan', 'Aslanı yap!', [['aslan', 3]]),
    yapboz('Fil', 'Fili yap!', [['fil', 3]]),
    yapboz('Kurbağa', 'Kurbağayı yap!', [['kurbaga', 3]]),
    yapboz('KODRO', 'KODRO’yu yap!', [['kodro', 3]]),
    yapboz('ORBİ', 'ORBİ’yi yap!', [['orbi', 3]]),
    yapboz('Civciv', 'Civcivi yap!', [['civciv', 2]]),
    yapboz('Ayı', 'Ayıyı yap!', [['ayi', 3]]),
    yapboz('Balık', 'Balığı yap!', [['balik', 3]]),
    yapboz('Zürafa', 'Uzun boylu zürafayı yap!', [['zurafa', 3]]),
  ]);
  unite('oo2', 'Ünite 2: Blok Ustası', [
    yapboz('Baykuş', 'Dört blok var. Baykuşu yap!', [['baykus', 4]]),
    yapboz('Robot', 'Yeni robotu yap!', [['robot', 4]]),
    yapboz('Penguen', 'Pengueni yap!', [['penguen', 4]]),
    yapboz('Ahtapot', 'Ahtapotu yap!', [['ahtapot', 4]]),
    yapboz('Panda ve yabancı blok', 'Pandayı yap! Bir blok başkasının.', [['panda', 3]], [['kedi', 3, 1]]),
    yapboz('Kedi ile kurbağa', 'İki dost karıştı. İkisini de yap!', [['kedi', 2], ['kurbaga', 2]]),
    yapboz('Aslan ile penguen', 'Aslanı ve pengueni yap!', [['aslan', 3], ['penguen', 3]]),
    yapboz('Kaplumbağa', 'Kaplumbağayı yap!', [['kaplumbaga', 4]]),
    yapboz('Beş parça inek', 'Beş blok var! İneği yap!', [['inek', 5]]),
    yapboz('Kirpi ve iki yabancı', 'Kirpiyi yap! İki blok başkasının.', [['kirpi', 3]], [['ayi', 3, 1], ['tilki', 3, 2]]),
    yapboz('Üç dost', 'Üç dost karıştı. Hepsini yap!', [['civciv', 2], ['tilki', 2], ['kirpi', 2]]),
    yapboz('KODRO ile ORBİ', 'Son görev! KODRO’yu ve ORBİ’yi yap!', [['kodro', 3], ['orbi', 3]]),
  ]);
  unite('oo3', 'Ünite 3: İlk Oklar', [
    O('İlk ok', 'Oku sürükle, KODRO’yu kristale götür!', 'kodro', 'cayir', 'R', ['...', 'K*.', '...'], 'R'),
    O('İki adım', 'Kristal biraz uzakta!', 'kodro', 'cayir', 'R', ['...', 'K.*', '...'], 'RR'),
    O('Üç adım', 'Daha da uzakta!', 'kodro', 'cayir', 'R', ['....', 'K..*', '....', '....'], 'RRR'),
    O('Sola', 'Bu kez sola!', 'kodro', 'cayir', 'RL', ['...', '*.K', '...'], 'LL'),
    O('Aşağı', 'Bu kez aşağı!', 'orbi', 'nebula', 'RD', ['.K.', '...', '.*.'], 'DD'),
    O('Yukarı', 'Şimdi yukarı!', 'orbi', 'nebula', 'UD', ['.*.', '...', '.K.'], 'UU'),
    O('Yana ve aşağı', 'Önce yana, sonra aşağı!', 'orbi', 'nebula', 'RD', ['...', 'K..', '.*.'], 'RD'),
    O('Yana ve yukarı', 'Yana ve yukarı!', 'orbi', 'nebula', 'RUD', ['....', '..*.', '....', 'K...'], 'RRUU'),
    O('Aşağı ve sola', 'Aşağı in, sonra sola git!', 'kodro', 'col', 'LD', ['.K.', '*..', '...'], 'DL'),
    O('Yukarı ve sola', 'Yukarı çık, sonra sola!', 'kodro', 'col', 'LU', ['*..', '..K', '...'], 'ULL'),
    O('Merdiven', 'Merdivenden in!', 'orbi', 'laboratuvar', 'RD', ['K..', '...', '.*.'], 'DRD'),
    O('Dört ok', 'Dört ok var. Doğru olanları seç!', 'orbi', 'laboratuvar', 'RLUD', ['..K', '...', '*..'], 'LLDD'),
  ]);
  unite('oo4', 'Ünite 4: Yolu Bul', [
    O('Kristal topla', 'Kristallerin hepsini topla!', 'kodro', 'sonbahar', 'R', ['....', 'K*.*', '....', '....'], 'RRR'),
    O('Sola topla', 'Sola git, hepsini topla!', 'kodro', 'sonbahar', 'RL', ['*.*.K'], 'LLLL'),
    O('Köşeyi dön', 'Köşeyi dön, hepsini topla!', 'kodro', 'sonbahar', 'RD', ['K.*.', '....', '..*.', '....'], 'RRDD'),
    O('Üç kristal', 'Üç kristal var!', 'kodro', 'sonbahar', 'RDL', ['K.*.', '....', '*.*.', '....'], 'RRDDLL'),
    O('Engel', 'Önünde engel var. Etrafından dolaş!', 'orbi', 'uzay', 'RUD', ['....', 'K#*.', '....', '....'], 'URRD'),
    O('Yol nerede?', 'Yol nerede? Bul!', 'orbi', 'uzay', 'RUD', ['K#..', '.#..', '..*.', '....'], 'DDRR'),
    O('Kıvrık yol', 'Aşağı in, yürü, yukarı çık!', 'orbi', 'uzay', 'RUD', ['K#..', '.#*.', '....'], 'DDRRU'),
    O('Uzun yol', 'Uzun yol! Başarırsın!', 'orbi', 'uzay', 'RDU', ['K.#..', '#.#..', '#...*', '.....', '.....'], 'RDDRRR'),
    O('İki yana', 'Kristaller iki yanda! İkisini de topla!', 'kodro', 'cayir', 'RL', ['*..K.*'], 'RRLLLLL'),
    O('U dönüşü', 'Duvarın altından dolaş!', 'kodro', 'cayir', 'RUD', ['K#*', '.#.', '...'], 'DDRRUU'),
    O('Kristal merdiveni', 'Merdivendeki kristalleri topla!', 'orbi', 'nebula', 'RD', ['K*..', '.**.', '..*.'], 'RDRD'),
    O('Arkadaki kristal', 'Kristal duvarın arkasında!', 'orbi', 'nebula', 'LUD', ['*#K', '...'], 'DLLU'),
  ]);
  unite('oo5', 'Ünite 5: Tekrar Et', [
    O('İlk tekrar', 'Sağ oku tekrar bloğunun içine koy!', 'kodro', 'col', 'TR', ['.....', 'K..*.', '.....'], [['T', 3, 'R']], { R: 1 }),
    O('Kristal yolu', 'Aşağı oku tekrarla, hepsini topla!', 'kodro', 'col', 'TD', ['K', '*', '.', '*', '*'], [['T', 4, 'D']], { D: 1 }),
    O('Beş kere', 'Kristal çok uzakta! Kaç kere?', 'kodro', 'col', 'TRL', ['*....K'], [['T', 5, 'L']], { L: 1, R: 1 }),
    O('Önce yukarı', 'Önce yukarı çık, sonra tekrarla!', 'orbi', 'reaktor', 'TRU', ['....*', 'K....', '.....'], ['U', ['T', 4, 'R']], { R: 1, U: 1 }),
    O('Sonra sola', 'Tekrarla in, sonra sola dön!', 'orbi', 'reaktor', 'TLD', ['.K', '..', '..', '*.'], [['T', 3, 'D'], 'L'], { D: 1, L: 1 }),
    O('İki tekrar', 'İki tekrar bloğu kullan!', 'orbi', 'reaktor', 'TRD', ['K..', '##.', '##.', '##*'], [['T', 2, 'R'], ['T', 3, 'D']], { R: 1, D: 1 }),
    O('Tekrar merdiveni', 'İki oku birlikte tekrarla!', 'kodro', 'laboratuvar', 'TRD', ['K.##', '#..#', '##..', '###*'], [['T', 3, 'RD']], { R: 1, D: 1 }),
    O('Git ve dön', 'Sağa git, sonra geri dön!', 'kodro', 'laboratuvar', 'TRL', ['*....K..*'], [['T', 3, 'R'], ['T', 8, 'L']], { R: 1, L: 1 }),
    O('Arada tekrar', 'Bir ok, bir tekrar, bir ok!', 'kodro', 'laboratuvar', 'TRD', ['K.#', '#.#', '#.#', '#.*'], ['R', ['T', 3, 'D'], 'R'], { R: 2, D: 1 }),
    O('Engelleri atla', 'Engelleri atla! Dört oku tekrarla.', 'orbi', 'uzay', 'TRUD', ['.....', 'K#.#*'], [['T', 2, 'URRD']], { U: 1, R: 2, D: 1 }),
    O('Kare tur', 'Üç tekrar ile kare çiz!', 'orbi', 'uzay', 'TRDL', ['K.*', '.#.', '*.*'], [['T', 2, 'R'], ['T', 2, 'D'], ['T', 2, 'L']], { R: 1, D: 1, L: 1 }),
    O('Son görev', 'Son görev! Merdivenden in, sonra sola git!', 'orbi', 'uzay', 'TRDL', ['K...', '.*..', '....', '*..*'], [['T', 3, 'RD'], ['T', 3, 'L']], { R: 1, D: 1, L: 1 }),
  ]);
  // Göl: yalnız karoların üstünde yürünür; su (~) ve kırık karo (x) düşürür
  const G = (t, i, k, p, h, c) => O(t, i, k, 'gol', p, h, c);
  unite('oo6', 'Ünite 6: Göl Yolu', [
    G('Göle hoş geldin', 'Karoların üstünden yürü, kristale git!', 'kodro', 'R', ['~~~~~~', 'K....*', '~~~~~~'], 'RRRRR'),
    G('Kırık karo', 'Kırık karoya basma! Etrafından dolaş.', 'orbi', 'RUD', ['~~~~~~', '~...~~', 'K.x..*', '~~~~~~'], 'RURRDRR'),
    G('Uzun köprü', 'Uzun köprü! Aşağı in, sonra sağa git.', 'kodro', 'TRD', ['K~~~~~', '.~~~~~', '.~~~~~', '.~~~~~', '.....*'], [['T', 4, 'D'], ['T', 5, 'R']]),
    G('Alttan ve üstten', 'Bir kırık karoyu alttan, birini üstten dolaş!', 'orbi', 'TRUD', ['~~~...~', 'K.x.x.*', '~...~~~'], ['R', 'D', 'R', 'R', 'U', 'U', 'R', 'R', 'D', 'R']),
    G('İki kristal', 'İki kristali de topla! Kırık karonun yanından dolaş.', 'kodro', 'TRDL', ['K.*.~~', '~~~..~', '~~~x.~', '~~~*.~'], [['T', 3, 'R'], 'D', 'R', 'D', 'D', 'L']),
    G('Yılan yol', 'Suya düşme! Kıvrılan yolu izle.', 'orbi', 'TRUD', ['K.~...', '~.~.~.', '~...~*'], 'RDDRRUURRDD'),
    G('Gölün etrafı', 'Gölün etrafından dolaş!', 'kodro', 'TRDL', ['K....~', '~x~~.~', '*....~'], [['T', 4, 'R'], 'D', 'D', ['T', 4, 'L']]),
    G('Su merdiveni', 'Merdiven gibi in!', 'orbi', 'TRD', ['K.~~~~', '~..~~~', '~~..~~', '~~~..~', '~~~~.*'], [['T', 4, 'RD'], 'R']),
    G('Çıkmaz yol', 'Kristali al, geri dön! Sonra kırık karoyu dolaş.', 'kodro', 'TRUD', ['~~*~~~~', '~~.~~~~', 'K...x.*', '~~~...~'], ['R', 'R', 'U', 'U', 'D', 'D', 'R', 'D', 'R', 'R', 'U', 'R']),
    G('Kırık tarla', 'Kırık karolar her yerde! Sağlam yolu bul.', 'orbi', 'TRUD', ['K.x...', '..x...', '..x.x.', '....x*'], ['R', ['T', 3, 'D'], 'R', 'R', 'U', 'U', 'R', 'R', 'D', 'D']),
    G('Salyangoz yolu', 'Dönerek ortaya git!', 'kodro', 'TRUDL', ['K....', 'x~~~.', '..*~.', '.~~~.', '.....'], [['T', 4, 'R'], ['T', 4, 'D'], ['T', 4, 'L'], 'U', 'U', 'R', 'R']),
    G('Büyük göl', 'Büyük göl! Kırık karoları dolaş, üç kristali de topla.', 'orbi', 'TRUDL', ['K.x*~~~', '~...~~~', '~~~..~~', '~~~x.~~', '*x.*.~~', '...~~~~'], 'RDRRUDDRDDLLDLLU'),
  ]);
  // Topla: taşın üstüne gelmek yetmez, topla bloğu gerekir. Rakam (2–5) o
  // karoda kaç taş olduğunu söyler; karoda taşlar tek tek çizilir.
  const Y = (t, i, k, d, nesne, p, h, c, s) => {
    const l = yol(5, false, t, i, k, d, p, h, c, s);
    return Object.assign(l, {
      stackedItems: true, yigin: true, goal: { x: -1, y: -1 },
      items: l.tumNesne.map((q) => ({ ...q, type: nesne })), collectGoal: l.tumNesne.reduce((a, q) => a + q.count, 0),
      hints: ['Eli izle! Bloğu tut, sürükle, tak.', 'Taşın üstüne gelince sepetli topla bloğunu tak.', 'Karoda kaç taş var? Say. O kadar topla.'],
    });
  };
  unite('oo7', 'Ünite 7: Topla', [
    Y('İlk toplama', 'Kristalin üstüne git. Sonra sepetli bloğu tak, topla!', 'kodro', 'guverte', 'kristal', 'RP', ['K.*'], 'RRP'),
    Y('Aşağıdaki taş', 'Aşağı in, mavi taşı topla!', 'orbi', 'laboratuvar', 'gem_sapphire', 'DP', ['K', '.', '*'], 'DDP'),
    Y('Yolda iki taş', 'Yolda iki taş var. İkisini de topla!', 'kodro', 'reaktor', 'gem_ruby', 'RP', ['K*.*'], 'RPRRP'),
    Y('Köşedeki taşlar', 'Köşeyi dön, iki kristali de topla!', 'orbi', 'uzay', 'kristal', 'RDP', ['K.*', '...', '..*'], 'RRPDDP'),
    Y('İki taş bir karoda', 'Bu karoda iki taş var. İki kere topla!', 'kodro', 'nebula', 'gem_peridot', 'RP', ['K.2'], 'RRPP'),
    Y('Tekrarla topla', 'Üç taş var! Topla bloğunu tekrar bloğunun içine koy.', 'orbi', 'ay', 'gem_diamond', 'TRP', ['K.3'], ['R', 'R', ['T', 3, 'P']], { P: 1 }),
    Y('Dört çip', 'Aşağı in, dört çipi tekrar ile topla!', 'kodro', 'guverte', 'cip', 'TDP', ['K', '.', '.', '4'], [['T', 3, 'D'], ['T', 4, 'P']], { D: 1, P: 1 }),
    Y('İki yığın', 'İki karoda taş var. Say, hepsini topla!', 'orbi', 'laboratuvar', 'kristal', 'TRP', ['K2.3'], ['R', ['T', 2, 'P'], 'R', 'R', ['T', 3, 'P']], { P: 2 }),
    Y('Yürü ve topla', 'Her karoda bir taş! Yürü ve topla, birlikte tekrarla.', 'kodro', 'reaktor', 'gem_ruby', 'TRP', ['K****'], [['T', 4, 'RP']], { R: 1, P: 1 }),
    Y('Merdivendeki taşlar', 'Merdivenden in, her basamakta topla!', 'orbi', 'uzay', 'gem_sapphire', 'TRDP', ['K...', '.*..', '..*.', '...*'], [['T', 3, 'RDP']], { R: 1, D: 1, P: 1 }),
    Y('Engel ve yığınlar', 'Engelin etrafından dolaş, iki yığını da topla!', 'kodro', 'nebula', 'gem_peridot', 'TRUDP', ['K#3', '...', '#.2'], ['D', 'R', 'R', 'U', ['T', 3, 'P'], 'D', 'D', ['T', 2, 'P']]),
    Y('Büyük görev', 'Son görev! Üç yığını da topla.', 'orbi', 'ay', 'gem_diamond', 'TRDLP', ['K..3', '#...', '5..2'], [['T', 3, 'R'], ['T', 3, 'P'], 'D', 'D', ['T', 2, 'P'], ['T', 3, 'L'], ['T', 5, 'P']]),
  ]);
  // Uzay yolu: boşluk (~) ve kırık panel (x) düşürür. Harfler nesne ve
  // sepetidir (a kristal, b kırmızı, c mavi, d yeşil taş, e elmas, f çip);
  // adet haritasındaki rakam o karoda kaç tane olduğunu söyler (yoksa 1).
  const Z = (t, i, k, p, h, c, adet, s) => {
    const l = yol(5, false, t, i, k, 'uzayyolu', p, h, c, s);
    const items = l.tumNesne.map((q) => ({ x: q.x, y: q.y, id: q.id, type: q.tur, count: Number(((adet || [])[q.hy] || '')[q.hx]) || 1 }));
    return Object.assign(l, {
      stackedItems: true, yigin: true, goal: { x: -1, y: -1 }, items, collectGoal: items.reduce((a, q) => a + q.count, 0),
      hints: ['Eli izle! Bloğu tut, sürükle, tak.', 'Her taşın kendi sepeti var. Sepetin köşesindeki resme bak.', 'Kırık panellere ve boşluğa basma.'],
    });
  };
  unite('oo8', 'Ünite 8: Uzay Yolu', [
    Z('İki sepet', 'Her taşın kendi sepeti var! Kırık panelin üstünden dolaş.', 'kodro', 'RUDab', ['~~...~', 'Ka.x.b', '~~~~~~'], 'RaRURRDRb'),
    Z('Kırık panel', 'Aşağıda kırık panel var! Yanından in, iki taşı topla.', 'orbi', 'RLDac', ['K.~', 'x.~', 'a.c'], 'RDDLaRRc'),
    Z('Doğru sepeti seç', 'Üç sepet var. Hangisi lazım? Kırık panelin yanından geç!', 'kodro', 'RLDabc', ['K.~', 'b.~', 'x.~', 'c.~'], 'DbRDDLc'),
    Z('Kırmızı yığın', 'Kırık paneli dolaş, üç kırmızı taşı tekrar ile topla!', 'orbi', 'TRUDb', ['~...~', 'K.x.b'], ['R', 'U', 'R', 'R', 'D', 'R', ['T', 3, 'b']], ['', '....3']),
    Z('İki yığın iki sepet', 'Bir kez aşağıdan, bir kez yukarıdan dolaş!', 'kodro', 'TRUDac', ['~~~...', 'Kxa.xc', '...~~~'], ['D', 'R', 'R', 'U', ['T', 2, 'a'], 'R', 'U', 'R', 'R', 'D', ['T', 3, 'c']], ['', '..2..3']),
    Z('Köşedeki taşlar', 'Kırık paneli aşağıdan dolaş, köşeden aşağı in!', 'orbi', 'TRUDde', ['K.xd', '~...', '~~~.', '~~~e'], ['R', 'D', 'R', 'R', 'U', ['T', 2, 'd'], ['T', 3, 'D'], ['T', 2, 'e']], ['...2', '', '', '...2']),
    Z('Sola doğru', 'Bu kez sola git! Kırık paneli aşağıdan dolaş.', 'kodro', 'LUDaf', ['f.a.fxK', '~~~~...'], 'DLLUfLLaLLf'),
    Z('Zikzak iniş', 'Kırık paneller sırayla! Bir sola, bir sağa dolaşarak in.', 'orbi', 'RLDbce', ['.K~', '.x~', '.b.', '~x.', '~c.', '~e~'], 'LDDRbRDDLcDe'),
    Z('Kırık köprü', 'Köprüde iki kırık panel var! İkisinin de altından geç.', 'kodro', 'RUDabc', ['K.xa.xc', '~......'], 'RDRRUaRDRRUc'),
    Z('Çıkmaz kol', 'Yukarı çık, çipleri al, geri dön! Kırık paneli de dolaş.', 'orbi', 'TRUDaf', ['~~f~~~~', '~~.~~~~', 'K...x.a', '~~~...~'], ['R', 'R', 'U', 'U', ['T', 2, 'f'], 'D', 'D', 'R', 'D', 'R', 'R', 'U', 'R', 'a'], ['..2']),
    Z('Büyük toplama', 'Üç yığın! Bir yukarıdan, bir aşağıdan dolaş.', 'kodro', 'TRUDbc', ['~~...~~', 'K.bxcxb', '~~~~...'], ['R', 'R', ['T', 2, 'b'], 'U', 'R', 'R', 'D', ['T', 3, 'c'], 'D', 'R', 'R', 'U', ['T', 2, 'b']], ['', '..2.3.2']),
    Z('Son görev', 'Son görev! Kırık panellerin üstünden atla, elmasları topla, çiplere in.', 'orbi', 'TRUDef', ['.......', 'Kxexexe', '~~~~~~.', '~~~~~~f'], [['T', 3, 'URRDe'], 'D', 'D', ['T', 4, 'f']], ['', '', '', '......4']),
  ]);
  unite('b1', 'Ünite 1: İlk Kodlar', [
    B('Soldan sağa', 'Blokları diz, KODRO’yu kristale götür!', 'kodro', 'cayir', 'RL', ['K.*'], 'RR'),
    B('Sağdan sola', 'Kristal solda! Sola git.', 'kodro', 'cayir', 'RL', ['*..K'], 'LLL'),
    B('Uzun yol', 'Uzun bir yol! Kaç kere sağa gitmeli?', 'kodro', 'cayir', 'RL', ['K....*'], 'RRRRR'),
    B('Yukarıdan aşağıya', 'Bu kez aşağı in!', 'orbi', 'nebula', 'UD', ['K', '.', '.', '*'], 'DDD'),
    B('Aşağıdan yukarıya', 'Şimdi yukarı çık!', 'orbi', 'nebula', 'UD', ['*', '.', '.', 'K'], 'UUU'),
    B('L yolu', 'Önce aşağı, sonra sağa: L harfi gibi!', 'kodro', 'col', 'RLUD', ['K###', '.###', '.###', '...*'], 'DDDRRR'),
    B('Ters L', 'Önce sağa, sonra aşağı!', 'kodro', 'col', 'RLUD', ['K...', '###.', '###.', '###*'], 'RRRDDD'),
    B('Yukarı ve sola', 'Yukarı çık, sonra sola git!', 'orbi', 'col', 'RLUD', ['*...', '###.', '###.', '###K'], 'UUULLL'),
    B('S yolu', 'Yol kıvrılıyor: S harfi gibi!', 'orbi', 'uzay', 'RLUD', ['K.', '#.', '..', '.#', '.*'], 'RDDLDDR'),
    B('Engeli dolaş', 'Önünde engel var. Üstünden dolaş!', 'kodro', 'cayir', 'RLUD', ['....', 'K#*.', '....', '....'], 'URRD'),
  ]);
  unite('b2', 'Ünite 2: Engelli Yollar', [
    B('İki kristal', 'İki kristali de topla!', 'orbi', 'col', 'RDL', ['K.*.', '....', '.*..', '....'], 'RRDDL'),
    B('İn ve çık', 'Aşağı in, sonra yukarı çık!', 'orbi', 'col', 'RUD', ['K#*.', '.*..', '....', '....'], 'DRRU'),
    B('Açık yol', 'Açık yolu bul!', 'kodro', 'laboratuvar', 'RDL', ['K.#.', '#.#.', '#.*.', '....'], 'RDDR'),
    B('Aşağı yukarı', 'Dolapların arasından geç!', 'kodro', 'laboratuvar', 'RUD', ['K.#*', '#...', '....', '....'], 'RDRRU'),
    B('Üç kristal', 'Üç kristal seni bekliyor!', 'orbi', 'col', 'RUD', ['K#*.', '.#..', '*.*.', '....'], 'DDRRUU'),
    B('Geri dönen yol', 'Yol geri dönüyor!', 'kodro', 'laboratuvar', 'RDL', ['K..#.', '##.#.', '*..#.', '.....', '.....'], 'RRDDLL'),
    B('Altı adım', 'Altı adımlık yolu kodla!', 'kodro', 'laboratuvar', 'RUD', ['...#.', 'K#.#.', '##.*.', '.....', '.....'], 'URRDDR'),
    B('Büyük tur', 'İki kristal için büyük bir tur at!', 'kodro', 'laboratuvar', 'RUDL', ['K#*.', '..#.', '#.*.', '....'], 'DRDRRUUL'),
  ]);
  unite('b3', 'Ünite 3: Tekrarla', [
    BT('İlk tekrar', 'Tek bir sağ ok bloğun var. Onu tekrar bloğunun içine koy!', 'kodro', 'cayir', 'TR', ['K...*'], [['T', 4, 'R']], { R: 1 }),
    BT('Sola tekrarla', 'Kristal solda! Hangi oku tekrarlamalı?', 'kodro', 'cayir', 'TRL', ['*...K'], [['T', 4, 'L']], { R: 1, L: 1 }),
    BT('Aşağı tekrarla', 'Aşağı in! Aşağı oku tekrar bloğuna koy.', 'orbi', 'nebula', 'TUD', ['K', '.', '.', '*'], [['T', 3, 'D']], { U: 1, D: 1 }),
    BT('Yukarı tekrarla', 'Şimdi yukarı çık! Kaç kere tekrarlamalı?', 'orbi', 'nebula', 'TUD', ['*', '.', '.', '.', 'K'], [['T', 4, 'U']], { U: 1, D: 1 }),
    BT('Uzun yol', 'Çok uzun bir yol! Sayıyı doğru seç.', 'kodro', 'cayir', 'TR', ['K......*'], [['T', 7, 'R']], { R: 1 }),
    BT('Yoldaki kristaller', 'Yolda üç kristal var. Tekrar ederken hepsini topla!', 'orbi', 'uzay', 'TR', ['K.*.*.*'], [['T', 6, 'R']], { R: 1 }),
    BT('Önce ok, sonra tekrar', 'Önce yukarı çık, sonra tekrar ile sağa git!', 'kodro', 'col', 'TRU', ['....*', 'K####'], ['U', ['T', 4, 'R']], { R: 1, U: 1 }),
    BT('Önce tekrar, sonra ok', 'Önce tekrar ile aşağı in, sonra sağa dön!', 'kodro', 'col', 'TRD', ['K#', '.#', '.#', '.*'], [['T', 3, 'D'], 'R'], { R: 1, D: 1 }),
    BT('L yolu', 'L harfi gibi! İki tekrar bloğu kullan.', 'orbi', 'uzay', 'TRD', ['K###', '.###', '.###', '...*'], [['T', 3, 'D'], ['T', 3, 'R']], { R: 1, D: 1 }),
    BT('Yukarı ve sola', 'Yukarı çık, sonra sola git! İki tekrar bloğu kullan.', 'orbi', 'uzay', 'TLU', ['*...', '###.', '###.', '###K'], [['T', 3, 'U'], ['T', 3, 'L']], { L: 1, U: 1 }),
  ]);
  unite('b4', 'Ünite 4: Usta Tekrarlar', [
    BT('Merdiven', 'Merdiven! İki bloğu birlikte tekrarla.', 'kodro', 'reaktor', 'TRD', ['K.##', '#..#', '##..', '###*'], [['T', 3, 'RD']], { R: 1, D: 1 }),
    BT('Yukarı merdiven', 'Bu merdiven yukarı çıkıyor! Hangi iki blok?', 'kodro', 'reaktor', 'TRUD', ['###*', '##..', '#..#', 'K.##'], [['T', 3, 'RU']], { R: 1, U: 1, D: 1 }),
    BT('İn, yürü, çık', 'Aşağı in, tekrarlayarak yürü, yukarı çık!', 'orbi', 'laboratuvar', 'TRDU', ['K##*', '....'], ['D', ['T', 3, 'R'], 'U'], { R: 1, D: 1, U: 1 }),
    BT('Tekrar, ok, tekrar', 'Tekrar, sonra bir ok, sonra yine tekrar!', 'orbi', 'laboratuvar', 'TRD', ['K...##', '###..*'], [['T', 3, 'R'], 'D', ['T', 2, 'R']], { R: 2, D: 1 }),
    BT('Üç blok birlikte', 'Üç bloğu birlikte tekrarla!', 'kodro', 'col', 'TRD', ['K..##', '##...', '####*'], [['T', 2, 'RRD']], { R: 2, D: 1 }),
    BT('Engelleri atla', 'Engellerin üstünden atla! Dört bloğu tekrarla.', 'kodro', 'col', 'TRUD', ['.....', 'K#.#*'], [['T', 2, 'URRD']], { U: 1, R: 2, D: 1 }),
    BT('Git ve dön', 'Sağa git, aşağı in, geri dön! Üç tekrar bloğu.', 'orbi', 'uzay', 'TRDL', ['K....', '####.', '*....'], [['T', 4, 'R'], ['T', 2, 'D'], ['T', 4, 'L']], { R: 1, D: 1, L: 1 }),
    BT('Son görev', 'Son görev! Dönerek kristale ulaş. Dört tekrar bloğu.', 'orbi', 'uzay', 'TRUDL', ['K...', '*##.', '.##.', '....'], [['T', 3, 'R'], ['T', 3, 'D'], ['T', 3, 'L'], ['T', 2, 'U']], { R: 1, D: 1, L: 1, U: 1 }),
  ]);
  // ORBİ çiziyor: hedef şekil örnek çözümden üretilir (kesik çizgiyle görünür).
  // ORBİ karo karo yürür, kalem açıksa iz bırakır; ölçü hep "bir ok = bir kare".
  const ILK_RENK = '#2f8cff';
  function cizimHedefi(l) {
    const V = { R: [1, 0], L: [-1, 0], U: [0, -1], D: [0, 1] }, hedef = [];
    let { x, y } = l.start, kalem = true, renk = ILK_RENK;
    const yuru = (bl) => bl.forEach((b) => {
      if (b.t === 'T') { for (let i = 0; i < b.n; i++) yuru(b.ic); return; }
      if (b.t === 'C') kalem = true; else if (b.t === 'A') kalem = false;
      else if (CIZ_RENK[b.t]) renk = CIZ_RENK[b.t][1];
      else if (V[b.t]) { const nx = x + V[b.t][0], ny = y + V[b.t][1]; if (kalem) hedef.push({ x1: x, y1: y, x2: nx, y2: ny, renk }); x = nx; y = ny; }
    });
    yuru(l.cozum);
    return hedef;
  }
  const CZ = (t, i, d, p, h, c, s) => {
    const l = yol(6, true, t, i, 'orbi', d, p, h, c, s, true);
    const renkli = /[kmys]/.test(p);
    return Object.assign(l, {
      items: [], goal: { x: -1, y: -1 }, collectGoal: undefined,
      cizim: { hedef: cizimHedefi(l), renkli, ilkRenk: ILK_RENK },
      hints: ['Kesik çizgileri say: her ok bir kare çizer.', 'Çizmeden gitmek için zıplayan bloğu, yeniden çizmek için kalemli bloğu kullan.', renkli ? 'Çizgilerin rengine bak, boya damlasıyla rengi değiştir.' : 'Bitince fazladan çizgi kalmasın.'],
    });
  };
  unite('b5', 'Ünite 5: ORBİ Çiziyor', [
    CZ('İlk çizgi', 'ORBİ yürürken çizer! Kesik çizginin üstünden geç.', 'nebula', 'RL', ['K...'], 'RRR'),
    CZ('Dik çizgi', 'Bu çizgi aşağı iniyor. Kaç kare?', 'nebula', 'UD', ['K', '.', '.', '.'], 'DDD'),
    CZ('L harfi', 'L harfini çiz!', 'laboratuvar', 'RLUD', ['K..', '...', '...', '...'], 'DDDRR'),
    CZ('Kare', 'Bir kare çiz! Başladığın yere geri dön.', 'laboratuvar', 'RLUD', ['K..', '...', '...'], 'RRDDLLUU'),
    CZ('Merdiven', 'Merdiven çiz! Bir sağa, bir aşağı.', 'uzay', 'RD', ['K...', '....', '....', '....'], 'RDRDRD'),
    CZ('Atla', 'İki ayrı çizgi! Aradaki boşlukta zıplayan atla bloğunu kullan.', 'col', 'RLDCA', ['K...', '....', '....'], 'RRRADDCLLL'),
    CZ('Kesik çizgi', 'Bir çiz, bir atla! Kesik çizgi yap.', 'col', 'RCA', ['K.....'], 'RARCRARCR'),
    CZ('İki renk', 'Üst çizgi kırmızı, yan çizgi mavi! Boya damlasıyla rengi seç.', 'nebula', 'RDkmy', ['K...', '....', '....', '....'], 'kRRRmDDD'),
    CZ('Artı', 'Artı işareti çiz! Önce aşağı çiz, sonra atla, sonra yana çiz.', 'uzay', 'RLUDCA', ['.K.', '...', '...'], 'DDAULCRR'),
    CZ('İki renkli kare', 'Son görev! Karenin üstü ve sağı kırmızı, altı ve solu mavi.', 'uzay', 'RLUDkm', ['K..', '...', '...'], 'kRRDDmLLUU'),
  ]);
  unite('b6', 'Ünite 6: Tekrarla Çiz', [
    CZ('Uzun çizgi', 'Çok uzun bir çizgi! Sağ oku tekrar bloğuna koy.', 'nebula', 'TR', ['K.....'], [['T', 5, 'R']], { R: 1 }),
    CZ('Büyük kare', 'Büyük bir kare! Dört tekrar bloğu kullan.', 'laboratuvar', 'TRLUD', ['K...', '....', '....', '....'], [['T', 3, 'R'], ['T', 3, 'D'], ['T', 3, 'L'], ['T', 3, 'U']], { R: 1, L: 1, U: 1, D: 1 }),
    CZ('Merdiven', 'Merdiven çiz! İki oku birlikte tekrarla.', 'uzay', 'TRD', ['K...', '....', '....', '....'], [['T', 3, 'RD']], { R: 1, D: 1 }),
    CZ('İki renkli L', 'Kırmızı tekrar, sonra mavi tekrar!', 'nebula', 'TRDkm', ['K...', '....', '....', '....'], ['k', ['T', 3, 'R'], 'm', ['T', 3, 'D']], { R: 1, D: 1 }),
    CZ('Kesik çizgi', 'Bir çiz, bir atla! Dört bloğu birlikte tekrarla.', 'col', 'TRCA', ['K......'], [['T', 3, 'CRAR']], { R: 2, C: 1, A: 1 }),
    CZ('Çift çizgi', 'İki uzun çizgi! Tekrar, atla, tekrar.', 'col', 'TRLDCA', ['K...', '....', '....'], [['T', 3, 'R'], 'A', ['T', 2, 'D'], 'C', ['T', 3, 'L']], { R: 1, L: 1, D: 1 }),
    CZ('Yukarı merdiven', 'Bu merdiven yukarı çıkıyor! Hangi iki ok?', 'uzay', 'TRUD', ['....', '....', '....', 'K...'], [['T', 3, 'RU']], { R: 1, U: 1, D: 1 }),
    CZ('Kale duvarı', 'Son görev! Kale duvarını tekrar bloğuyla çiz.', 'uzay', 'TRUD', ['.......', 'K......'], [['T', 3, 'URDR']], { R: 2, U: 1, D: 1 }),
  ]);
  // Topla ve tekrar (1. sınıf): rakam, o karodaki taş sayısı; tam o kadar toplanır
  const YB = (t, i, k, d, nesne, p, h, c, s) => {
    const l = yol(6, true, t, i, k, d, p, h, c, s, true);
    return Object.assign(l, {
      stackedItems: true, yigin: true, goal: { x: -1, y: -1 },
      items: l.tumNesne.map((q) => ({ ...q, type: nesne })), collectGoal: l.tumNesne.reduce((a, q) => a + q.count, 0),
      hints: ['Önce yolu say, sonra karodaki taşları say.', 'Topla bloğunu tekrar bloğunun içine koy, taş sayısını seç.', 'Ne eksik ne fazla: tam taş sayısı kadar topla.'],
    });
  };
  unite('b7', 'Ünite 7: Topla ve Tekrarla', [
    YB('Git ve topla', 'Tekrarla sola git. Taşın üstüne gelince sepetli bloğu tak!', 'kodro', 'sonbahar', 'gem_ruby', 'TRLP', ['*...K'], [['T', 4, 'L'], 'P'], { L: 1, R: 1 }),
    YB('Dört taş', 'Bu karoda dört taş var! Topla bloğunu tekrar bloğuna koy.', 'kodro', 'sonbahar', 'gem_peridot', 'TRP', ['K4'], ['R', ['T', 4, 'P']], { P: 1 }),
    YB('Yukarıdaki yığın', 'Yukarı çık, yığını topla! İki tekrar bloğu kullan.', 'orbi', 'ay', 'kristal', 'TUDP', ['3', '.', '.', '.', 'K'], [['T', 4, 'U'], ['T', 3, 'P']], { U: 1, D: 1, P: 1 }),
    YB('Köşedeki yığın', 'Köşeyi dön! Yolu da taşları da tekrarla.', 'orbi', 'ay', 'gem_diamond', 'TRDP', ['K..', '##.', '##.', '##4'], [['T', 2, 'R'], ['T', 3, 'D'], ['T', 4, 'P']], { R: 1, D: 1, P: 1 }),
    YB('Yolda iki yığın', 'Yolda iki yığın var. İkisini de say!', 'kodro', 'guverte', 'cip', 'TRP', ['K..2..5'], [['T', 3, 'R'], ['T', 2, 'P'], ['T', 3, 'R'], ['T', 5, 'P']], { R: 2, P: 2 }),
    YB('Bir ok, bir tekrar', 'Hangi blok tek başına, hangisi tekrarla? Sen karar ver!', 'kodro', 'guverte', 'gem_sapphire', 'TRDP', ['K#', '3#', '.#', '.#', '.2'], ['D', ['T', 3, 'P'], ['T', 3, 'D'], 'R', ['T', 2, 'P']], { D: 2, R: 1, P: 2 }),
    YB('İkişer ikişer', 'Her karoda iki taş var! Üç bloğu birlikte tekrarla.', 'orbi', 'cayir', 'gem_ruby', 'TRP', ['K2222'], [['T', 4, 'RPP']], { R: 1, P: 2 }),
    YB('Sağda ve solda', 'Bir yığın sağda, bir yığın solda! Önce sağa git.', 'orbi', 'cayir', 'gem_peridot', 'TRLP', ['2...K..4'], [['T', 3, 'R'], ['T', 4, 'P'], ['T', 7, 'L'], ['T', 2, 'P']], { R: 1, L: 1, P: 2 }),
    YB('Aralıklı taşlar', 'Taşlar aralıklı duruyor. Yürü, yürü, topla!', 'kodro', 'laboratuvar', 'gem_diamond', 'TDP', ['K', '.', '*', '.', '*', '.', '*'], [['T', 3, 'DDP']], { D: 2, P: 1 }),
    YB('Son görev', 'Son görev! Üç yığını sırayla topla.', 'orbi', 'laboratuvar', 'kristal', 'TURDP', ['3..2', '.##.', 'K##5'], [['T', 2, 'U'], ['T', 3, 'P'], ['T', 3, 'R'], ['T', 2, 'P'], ['T', 2, 'D'], ['T', 5, 'P']], { U: 1, R: 1, D: 1, P: 3 }),
  ]);
  // Ünite 8: zor yollar; yol da yığınlar da tekrar ister
  unite('b8', 'Ünite 8: Yol Ustası', [
    YB('Büyük basamaklar', 'Basamaklar büyük! İn, sonra yığını topla.', 'kodro', 'reaktor', 'gem_ruby', 'TRDP', ['K..##', '##.##', '##...', '####.', '####3'], [['T', 2, 'RRDD'], ['T', 3, 'P']], { R: 2, D: 2, P: 1 }),
    YB('Sola tırman', 'Her basamakta iki taş var! Tırman ve topla, hepsini tekrarla.', 'kodro', 'reaktor', 'gem_sapphire', 'TRLUP', ['2######', '..2####', '##..2##', '####..K'], [['T', 3, 'LLUPP']], { L: 2, R: 1, U: 1, P: 2 }),
    YB('İn ve tırman', 'Aşağıdaki yığını al, sonra basamakları tırman!', 'orbi', 'nebula', 'kristal', 'TRUDP', ['K##2', '.#..', '...#', '4.##'], [['T', 3, 'D'], ['T', 4, 'P'], ['T', 3, 'RU'], ['T', 2, 'P']], { D: 1, R: 1, U: 1, P: 2 }),
    BT('Uzun kıvrım', 'Yol dört parça! Her parçaya bir tekrar bloğu.', 'orbi', 'nebula', 'TRDL', ['K...##', '###..#', '####..', '#####.', '#*....'], [['T', 3, 'R'], ['T', 2, 'DR'], ['T', 2, 'D'], ['T', 4, 'L']], { R: 2, D: 2, L: 1 }),
    YB('Dallardaki taşlar', 'Dala çık, iki taşı al, geri in! Aynı hareketi tekrarla.', 'kodro', 'sonbahar', 'gem_peridot', 'TRUDP', ['##2#2#2', 'K......'], [['T', 3, 'RRUPPD']], { R: 2, U: 1, D: 1, P: 2 }),
    YB('Git, dön, in', 'Uçtaki yığını al, geri dön, aşağı in!', 'kodro', 'sonbahar', 'gem_ruby', 'TRLDP', ['K.....4', '###.###', '###.###', '###3###'], [['T', 6, 'R'], ['T', 4, 'P'], ['T', 3, 'L'], ['T', 3, 'D'], ['T', 3, 'P']], { R: 1, L: 1, D: 1, P: 2 }),
    YB('Ok ucu', 'Sağa doğru in, yığını al, sonra sola doğru in!', 'orbi', 'uzay', 'gem_diamond', 'TRLDP', ['K###', '..##', '#..#', '##.5', '##..', '#..#', '2.##'], [['T', 3, 'DR'], ['T', 5, 'P'], ['T', 3, 'DL'], ['T', 2, 'P']], { R: 1, L: 1, D: 2, P: 2 }),
    YB('Dağı aş', 'Dağın her basamağında bir taş var! Çıkarken de inerken de topla.', 'orbi', 'uzay', 'kristal', 'TRUDP', ['##.*.##', '#.*#*.#', '.*###*.', 'K#####*'], [['T', 3, 'URP'], ['T', 3, 'RDP']], { R: 2, U: 1, D: 1, P: 2 }),
    YB('Vadiden geç', 'Vadiye in, yürürken topla, sonra yukarı çık!', 'kodro', 'col', 'cip', 'TRUDP', ['K#####.*', '.#####.#', '..###..#', '#.###.##', '#..***##'], [['T', 2, 'DDR'], ['T', 3, 'RP'], ['T', 2, 'UUR'], 'P'], { R: 3, D: 2, U: 2, P: 2 }),
    YB('Son görev', 'Son görev! Tırman, topla, in, sola dön, yine topla!', 'orbi', 'col', 'gem_peridot', 'TRLUDP', ['##..3', '##.#.', '...#.', '.###.', 'K#5..'], [['T', 2, 'UURR'], ['T', 3, 'P'], ['T', 4, 'D'], ['T', 2, 'L'], ['T', 5, 'P']], { R: 2, U: 2, D: 1, L: 1, P: 2 }),
  ]);
  // Olaylar: başlık bloğu (tuş ya da tıklama) olunca içindeki bloklar çalışır.
  // kod: [olay, işi yapan, çözüm, hazır gelen blok]. Haritada K KODRO, O ORBİ,
  // | kapı, l lamba, rakam ve * KODRO'nun, + ORBİ'nin taşı.
  const ON_RENK = Object.fromEntries(Object.entries(CIZ_RENK).map(([h, [, r]]) => [h, r]));
  const OL = (title, instruction, o) => {
    const n = Math.max(o.boy || 5, o.harita.length, ...o.harita.map((r) => r.length)), kx = Math.floor((n - Math.max(...o.harita.map((r) => r.length))) / 2), ky = Math.floor((n - o.harita.length) / 2);
    const kuklalar = {}, obstacles = [], items = [], ozel = [];
    o.harita.forEach((s, y0) => s.split('').forEach((q, x0) => {
      const p = { x: x0 + kx, y: y0 + ky };
      if (q === 'K') kuklalar.kodro = p;
      if (q === 'O') kuklalar.orbi = p;
      if (q === '#') obstacles.push({ ...p, type: 'wall' });
      if (q === '|') ozel.push({ ...p, tur: 'kapi' });
      if (q === 'l') ozel.push({ ...p, tur: 'lamba' });
      if (/[*+1-9]/.test(q)) items.push({ ...p, id: `k${items.length}`, type: q === '+' && o.nesne2 ? o.nesne2 : o.nesne || 'kristal', count: /[1-9]/.test(q) ? Number(q) : 1, kim: q === '+' ? 'orbi' : 'kodro', gece: !!o.gece });
    }));
    const l = {
      mode: 'olay', title, instruction, character: o.kim || 'kodro', dunya: o.dunya, theme: 'grass', gridSize: n, kuklalar, obstacles, ozel, items, start: kuklalar[o.kim || 'kodro'],
      goal: { x: -1, y: -1 }, stackedItems: true, yigin: true, collectGoal: o.rastgele || items.reduce((a, q) => a + q.count, 0) || undefined,
      olaylar: o.kod.map(([id, kim, coz, hazir]) => ({ id, kim, cozum: ac(coz), hazir: hazir ? ac(hazir) : [] })),
      allowedBlocks: (o.palet || '').split('').filter(Boolean).map((t) => BLOK[t]), enCok: o.stok ? Object.fromEntries(Object.entries(o.stok).map(([t, k]) => [BLOK[t], k])) : undefined,
      kilitli: !!o.kilitli, oto: !!o.oto, geriDon: !!o.geriDon, sirali: o.sirali, ezgi: o.ezgi, rastgele: o.rastgele, nesne: o.nesne, renkler: ON_RENK, oyna: o.oyna, bitti: o.bitti,
      ikonlu: true, hints: o.ipucu || ['Sarı eli izle!', 'Üstteki resme bak: hangi tuş, hangi kukla? İçine doğru bloğu tak.'],
    };
    if (o.ciz) l.cizim = { hedef: cizimHedefi({ start: kuklalar.orbi, cozum: ac(o.ciz) }), renkli: true, ilkRenk: ILK_RENK };
    return l;
  };
  unite('b9', 'Ünite 9: Olaylar', [
    OL('Dokun, zıplasın', 'KODRO’ya tıklayınca zıplasın! Zıpla bloğunu içine tak.', { dunya: 'cayir', harita: ['K'], palet: 'ZN', kod: [['tik_kodro', 'kodro', 'Z']], sirali: ['tik_kodro'], oyna: 'Şimdi KODRO’ya tıkla!' }),
    OL('Kim ne yapsın?', 'KODRO’ya tıklayınca zıplasın, ORBİ’ye tıklayınca dönsün!', { dunya: 'laboratuvar', harita: ['K..O'], palet: 'ZN', kod: [['tik_kodro', 'kodro', 'Z'], ['tik_orbi', 'orbi', 'N']], sirali: ['tik_kodro', 'tik_orbi'], oyna: 'Önce KODRO’ya, sonra ORBİ’ye tıkla!' }),
    OL('Gece gündüz', 'Yıldızlar gece çıkar! Lambaya tıklayınca gece olsun, ORBİ’ye tıklayınca üç adım yukarı çıksın.', { kim: 'orbi', dunya: 'nebula', harita: ['...+', '.l.+', '....', '...O'], nesne: 'yildiz', gece: true, oto: true, geriDon: true, palet: 'IUZ', kod: [['tik_lamba', 'lamba', 'I'], ['tik_orbi', 'orbi', 'UUU']], oyna: 'Lambaya tıkla, sonra ORBİ’ye tıkla!' }),
    OL('Kapıyı aç', 'Kapı kapalı! KODRO’ya tıklayınca kapı açılsın, ORBİ’ye tıklayınca kristale gitsin.', { kim: 'orbi', dunya: 'guverte', harita: ['O.|.+', '.....', '..K..'], nesne: 'kristal', oto: true, geriDon: true, palet: 'QRD', kod: [['tik_kodro', 'kodro', 'Q'], ['tik_orbi', 'orbi', 'RRRR']], oyna: 'Önce KODRO kapıyı açsın, sonra ORBİ’ye tıkla!' }),
    OL('Saklambaç', 'ORBİ’ye tıklayınca gizlensin. Boşluk tuşuna basınca görünsün!', { kim: 'orbi', dunya: 'sonbahar', harita: ['#.O.#', '.....', '..K..'], palet: 'GVZ', kod: [['tik_orbi', 'orbi', 'G'], ['tus_bosluk', 'orbi', 'V']], sirali: ['tik_orbi', 'tus_bosluk'], oyna: 'ORBİ’ye tıkla! Kaybolunca boşluk tuşuna bas.' }),
    OL('Olay dedektifi', 'Kodlar hazır! Onları oku. KODRO iki kristali de alsın diye önce hangi tuş?', { dunya: 'uzay', harita: ['K.*', '...', '..*'], boy: 4, oto: true, kilitli: true, kod: [['tus_a', 'kodro', 'DD', 'DD'], ['tik_kodro', 'kodro', 'Z', 'Z'], ['tus_bosluk', 'kodro', 'RR', 'RR'], ['tus_d', 'kodro', 'LL', 'LL']], ipucu: ['Kristal hangi yönde? O okları taşıyan bloğu bul.', 'Bloğun üstündeki tuşa bas.'], oyna: 'Kodları oku, doğru tuşa bas!' }),
    OL('Kendi kumandan', 'Klavyeyi kumanda yap! Her ok tuşuna doğru yönü tak.', { dunya: 'col', harita: ['..*..', '.....', '*.K.*', '.....', '..*..'], oto: true, palet: 'RLUD', kod: [['tus_sag', 'kodro', 'R'], ['tus_sol', 'kodro', 'L'], ['tus_yukari', 'kodro', 'U'], ['tus_asagi', 'kodro', 'D']], oyna: 'Kumandan hazır! Ok tuşlarıyla dört kristali de topla.' }),
    OL('Ters kumanda', 'Bu kumanda karışmış! Yanlış blokları bul, yerlerini düzelt.', { kim: 'orbi', dunya: 'reaktor', harita: ['O.#..', '#.#.+', '#...#', '+.#..'], nesne: 'gem_ruby', oto: true, palet: 'RLUD', kod: [['tus_sag', 'orbi', 'R', 'L'], ['tus_sol', 'orbi', 'L', 'R'], ['tus_yukari', 'orbi', 'U', 'U'], ['tus_asagi', 'orbi', 'D', 'D']], oyna: 'Dene bakalım: ok tuşlarıyla iki taşı da topla!', ipucu: ['Tuştaki ok ile bloktaki ok aynı yöne bakmalı.', 'Sağ ve sol tuşlara dikkat et!'] }),
    OL('Topla tuşu', 'Oklarla yürü, boşluk tuşuyla topla! Karoda kaç taş varsa o kadar bas.', { dunya: 'ay', harita: ['K.2..', '.#.#.', '..3.1'], nesne: 'gem_sapphire', palet: 'RDP', kod: [['tus_sag', 'kodro', 'R'], ['tus_asagi', 'kodro', 'D'], ['tus_bosluk', 'kodro', 'P']], oyna: 'Taşın üstüne git, boşluk tuşuna taş sayısı kadar bas!' }),
    OL('Çizim tableti', 'Ok tuşları hazır. 1 tuşu kırmızı, 2 tuşu mavi yapsın! Sonra renkli merdiveni çiz.', { kim: 'orbi', dunya: 'laboratuvar', harita: ['O..', '...', '...'], boy: 4, ciz: 'kRmDkRmD', palet: 'kmy', kod: [['tus_sag', 'orbi', 'R', 'R'], ['tus_asagi', 'orbi', 'D', 'D'], ['tus_1', 'orbi', 'k'], ['tus_2', 'orbi', 'm']], oyna: 'Rengi seç, çiz! Kırmızı çizgiye kırmızı, mavi çizgiye mavi.', ipucu: ['1 tuşuna kırmızı damlayı, 2 tuşuna mavi damlayı tak.', 'Önce renk tuşuna bas, sonra ok tuşuna.'] }),
    OL('Robot orkestrası', '1 davul, 2 zil, 3 düdük çalsın! Sonra üstteki ezgiyi çal.', { dunya: 'guverte', harita: ['K.O'], palet: '123', ezgi: '11231', kod: [['tus_1', 'kodro', '1'], ['tus_2', 'orbi', '2'], ['tus_3', 'kodro', '3']], oyna: 'Üstteki resimleri sırayla çal!' }),
    OL('İki kişilik oyun', 'Arkadaşınla oyna! KODRO ok tuşlarıyla, ORBİ A ve D tuşlarıyla yürüsün.', { dunya: 'cayir', harita: ['*.K.*', '.....', '.....', '+.O.+'], nesne: 'gem_ruby', nesne2: 'gem_sapphire', oto: true, palet: 'RL', kod: [['tus_sol', 'kodro', 'L'], ['tus_sag', 'kodro', 'R'], ['tus_a', 'orbi', 'L'], ['tus_d', 'orbi', 'R']], oyna: 'Kırmızı taşlar KODRO’nun, mavi taşlar ORBİ’nin. Topla!' }),
    OL('Kendi oyunum', 'Son görev! Kendi oyununu yap: dört yön tuşu, bir topla tuşu.', { dunya: 'uzay', harita: ['......', '.#..#.', '......', '..K...', '.#..#.', '......'], nesne: 'yildiz', rastgele: 5, palet: 'RLUDP', kod: [['tus_yukari', 'kodro', 'U'], ['tus_asagi', 'kodro', 'D'], ['tus_sol', 'kodro', 'L'], ['tus_sag', 'kodro', 'R'], ['tus_bosluk', 'kodro', 'P']], oyna: 'Oyunun hazır! Yıldızın üstüne git, boşluk tuşuyla topla. Beş yıldız!', bitti: 'Bu oyunu sen yaptın!' }),
  ]);
  Kodro.minikBlok = BLOK;
})();
