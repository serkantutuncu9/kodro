// levels-minik.js — okul öncesi (oo*) ve 1. sınıf (b*) üniteleri. 3. sınıfla aynı
// ekranda, aynı blok motoruyla çalışır; yalnız bölümler daha kısa:
//   oo1–oo2  Blok yapbozu: resim parçası blokları sırayla tak (mode: 'yapboz')
//   oo3–oo4  Ok blokları: yazı yok, yalnız yön okları
//   b1–b3    Büyük oklu yön blokları ve oklu tekrar bloğu ("🔁 [3 ▾] kez")
// Harita: K başlangıç, * kristal, # engel, . boş. Çözüm: R/L/U/D ya da
// ['T', kaç, içi]; yardım eli ve hamle hedefi bu çözümden hesaplanır.
window.Kodro = window.Kodro || {};
(function () {
  const BLOK = { R: 'git_sag', L: 'git_sol', U: 'git_yukari', D: 'git_asagi', T: 'tekrar_ok' };
  const ac = (d) => (typeof d === 'string' ? d.split('').map((t) => ({ t })) : d.flatMap((q) => (typeof q === 'string' ? ac(q) : [{ t: 'T', n: q[1], ic: ac(q[2]) }])));
  const say = (l) => l.reduce((n, b) => n + 1 + (b.ic ? say(b.ic) : 0), 0);

  const yapboz = (title, instruction, resimler, fazla = []) => ({ mode: 'yapboz', title, instruction, resimler, fazla, character: 'kodro', allowedBlocks: [], hints: [instruction, 'Önce başı bul. Sonra altına gövdeyi tak.'] });

  function yol(boy, metinli, title, instruction, kim, dunya, palet, harita, coz, stok, sayac) {
    const n = harita.length, w = Math.max(...harita.map((r) => r.length)), kx = Math.floor(Math.max(0, boy - w) / 2), ky = Math.floor(Math.max(0, boy - n) / 2), obstacles = [], items = []; let start;
    harita.forEach((s, y) => s.split('').forEach((q, x) => {
      const k = { x: x + kx, y: y + ky };
      if (q === '#') obstacles.push({ ...k, type: 'wall' });
      if (q === '*') items.push({ ...k, id: `k${items.length}`, type: 'crystal' });
      if (q === 'K') start = { ...k, facing: 'down' };
    }));
    const cozum = ac(coz), tek = items.length === 1, ilk = { R: 'sağ ok', L: 'sol ok', U: 'yukarı ok', D: 'aşağı ok', T: 'tekrar bloğu' }[cozum[0].t];
    return {
      title, instruction, character: kim, dunya, theme: 'grass', gridSize: Math.max(boy, n, w), start, obstacles, cozum,
      goal: tek ? { x: items[0].x, y: items[0].y } : { x: -1, y: -1 }, items: tek ? [] : items, collectGoal: tek ? undefined : items.length,
      allowedBlocks: palet.split('').map((t) => BLOK[t]),
      enCok: stok ? Object.fromEntries(Object.entries(stok).map(([t, k]) => [BLOK[t], k])) : undefined,
      targetBlocks: sayac ? say(cozum) : undefined,
      // 1. sınıf da okuma gerektirmeyen oklu blokları kullanır (metinli: yalnız ipucu dili)
      ikonlu: true, olcek: metinli ? 1.3 : 1.45, tekrarVarsayilan: 2,
      hints: metinli ? ['Yolu önce parmağınla takip et: hangi yöne, kaç adım?', `İlk blok ${ilk} olabilir.`, 'Takılırsan sarı eli izle, sıradaki bloğu gösterir.'] : ['Eli izle! Bloğu tut, sürükle, tak.'],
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
  ]);
  unite('oo2', 'Ünite 2: Blok Ustası', [
    yapboz('Baykuş', 'Dört blok var. Baykuşu yap!', [['baykus', 4]]),
    yapboz('Robot', 'Yeni robotu yap!', [['robot', 4]]),
    yapboz('Penguen', 'Pengueni yap!', [['penguen', 4]]),
    yapboz('Ahtapot', 'Ahtapotu yap!', [['ahtapot', 4]]),
    yapboz('Panda ve yabancı blok', 'Pandayı yap! Bir blok başkasının.', [['panda', 3]], [['kedi', 3, 1]]),
    yapboz('Kedi ile kurbağa', 'İki dost karıştı. İkisini de yap!', [['kedi', 2], ['kurbaga', 2]]),
    yapboz('Aslan ile penguen', 'Aslanı ve pengueni yap!', [['aslan', 3], ['penguen', 3]]),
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
    BT('Dört kere', 'Tek bir sağ ok bloğun var. Onu tekrar bloğunun içine koy!', 'orbi', 'uzay', 'TR', ['.....', 'K...*', '.....', '.....', '.....'], [['T', 4, 'R']], { R: 1 }),
    BT('Aşağı tekrarla', 'Aşağı oku tekrar bloğunun içine koy!', 'orbi', 'uzay', 'TD', ['K', '.', '.', '.', '*'], [['T', 4, 'D']], { D: 1 }),
    BT('Sola tekrarla', 'Kristal solda. Kaç kere tekrarlamalı?', 'orbi', 'uzay', 'TRL', ['*....K'], [['T', 5, 'L']], { L: 1, R: 1 }),
    BT('İki tekrarla', 'Bu yol için iki tekrar bloğu kullan!', 'orbi', 'uzay', 'TRD', ['K...', '###.', '###.', '###*'], [['T', 3, 'R'], ['T', 3, 'D']], { R: 1, D: 1 }),
    BT('Merdiven', 'Merdiven! İki bloğu birlikte tekrarla!', 'orbi', 'uzay', 'TRD', ['K.##', '#..#', '##..', '###*'], [['T', 3, 'RD']], { R: 1, D: 1 }),
    BT('İn, yürü, çık', 'Aşağı in, tekrarlayarak yürü, yukarı çık!', 'kodro', 'reaktor', 'TRDU', ['K##*', '....', '....', '....'], ['D', ['T', 3, 'R'], 'U'], { R: 1, D: 1, U: 1 }),
    BT('Üç blok birlikte', 'Üç bloğu birlikte tekrarla!', 'kodro', 'reaktor', 'TRD', ['K..##', '##...', '####*', '.....', '.....'], [['T', 2, 'RRD']], { R: 2, D: 1 }),
    BT('Son görev', 'Son görev! Üç tekrar bloğu ile yolu bitir!', 'kodro', 'reaktor', 'TRDL', ['K....', '####.', '*....', '.....', '.....'], [['T', 4, 'R'], ['T', 2, 'D'], ['T', 4, 'L']], { R: 1, D: 1, L: 1 }),
  ]);
  Kodro.minikBlok = BLOK;
})();
