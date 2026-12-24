// grid-engine.js
// Kodro'nun ızgara üzerindeki konumunu, yönünü ve çarpışma durumunu yönetir.
// Bu dosya sadece OYUN MANTIĞINI içerir — ekrana çizim yapmaz.
//
// Engel tipleri farklı davranır:
//   'wall' — GEÇİLEMEZ. Kodro o hücreye hiç girmez, olduğu yerde kalır ("sekme").
//   'pit'  — GEÇİLEBİLİR ama tehlikeli. Kodro hücreye girer, sonra düşer.
//            main.js bu durumda programı durdurup Kodro'yu başlangıca resetler.
// Harita sınırı da 'wall' gibi davranır (geçilemez, sekme).

const DIRECTIONS = ['up', 'right', 'down', 'left'];
const VECTORS = {
  up: { dx: 0, dy: -1 },
  right: { dx: 1, dy: 0 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
};
// "Sağında ne var?" sensörü için: dönmeden, o yönün 90° sağındaki komşuyu bulmaya yarar.
const RIGHT_OF = { up: 'right', right: 'down', down: 'left', left: 'up' };
// "Solunda ne var?" sensörü için: dönmeden, o yönün 90° solundaki komşuyu bulmaya yarar.
const LEFT_OF = { up: 'left', left: 'down', down: 'right', right: 'up' };

window.Kodro = window.Kodro || {};

class GridEngine {
  constructor(levelConfig) {
    this.gridSize = levelConfig.gridSize;
    this.obstacles = levelConfig.obstacles || [];
    this.goal = levelConfig.goal;
    this.startState = levelConfig.start;
    // Toplanabilir eşyalar (Ders 4 - Uzay İstasyonu teması): her biri
    // {x, y, id, type} — id benzersiz, type sadece görsel/ses seçimi için.
    // Normalde bunlar KAZANMA koşulunu ETKİLEMEZ (o hep `goal` hücresine
    // bağlı) — sadece görsel/motivasyon amaçlı.
    //
    // respawnMs verilirse (örn. 3000): bir eşya toplandıktan bu kadar
    // GERÇEK milisaniye sonra AYNI noktada yeniden belirir — ve
    // `collectGoal` verilmişse kazanma koşulu artık `goal` hücresine değil,
    // TOPLAM toplama sayısına (this.totalCollected) bağlıdır. Bu, "aynı
    // noktadan birden fazla kez toplama" gerektiren seviyeler için.
    this.items = levelConfig.items || [];
    this.respawnMs = levelConfig.respawnMs ?? null;
    this.collectGoal = levelConfig.collectGoal ?? null;
    // Yığın halinde nesneler (Ders 4 - "N tane topla" seviyeleri): her
    // items girdisi isteğe bağlı bir `count` alanı taşıyabilir (örn. 3).
    // itemCounts[id], o nesnede KAÇ TANE KALDIĞINI tutar — collect(n) ile
    // azalır. `count` verilmeyen eski-tip eşyalar (respawn/tekli toplama)
    // bundan etkilenmiyor, sadece stackedItems=true olan seviyelerde devrede.
    this.stackedItems = levelConfig.stackedItems === true;
    this.tamSayi = levelConfig.yigin === true;
    // 1. sınıf çizim: ORBİ karo karo ilerlerken kalem açıksa iz bırakır.
    // cizim.hedef: [{x1,y1,x2,y2,renk}] — kazanma program bitince, çizilenle
    // hedef karşılaştırılarak belirlenir (sıra ve yön önemli değil).
    this.cizim = levelConfig.cizim || null;
    this.reset();
  }

  reset() {
    this.x = this.startState.x;
    this.y = this.startState.y;
    this.facing = this.startState.facing;
    // status: 'running' | 'won' | 'crashed' (duvar/sınır) | 'fell' (çukur)
    //         | 'incomplete' (program bitti ama nesneler tam toplanmadı)
    this.status = 'running';
    this.crashReason = null; // null | 'edge' | 'wall' | 'pit' | 'not-enough-items'
    this.collectedItems = new Set();
    this.itemCounts = {};
    if (this.stackedItems) {
      this.items.forEach((it) => { this.itemCounts[it.id] = it.count || 0; });
    }
    // itemState[id] = { collectedAt: <Date.now() zaman damgası> | null }
    // — respawnMs ile birlikte kullanılıyor, "ne zaman tekrar hazır olacak"ı belirler.
    this.itemState = {};
    this.totalCollected = 0;
    if (this.cizim) { this.kalem = true; this.renk = this.cizim.ilkRenk; this.cizgiler = []; }
  }

  kalemAyarla(acik) {
    if (this.status !== 'running') return { success: false, reason: 'already-ended' };
    this.kalem = acik;
    return { success: true, kalem: acik };
  }

  renkAyarla(renk) {
    if (this.status !== 'running') return { success: false, reason: 'already-ended' };
    this.renk = renk;
    return { success: true, renk };
  }

  // Çizgi parçasının yönsüz anahtarı: "1,2-2,2"
  static parcaAnahtar(p) { const a = `${p.x1},${p.y1}`, b = `${p.x2},${p.y2}`; return a < b ? `${a}-${b}` : `${b}-${a}`; }

  // Hedefle karşılaştır: eksik, fazla ve rengi yanlış parçalar
  cizimFark() {
    const hedef = new Map(this.cizim.hedef.map((p) => [GridEngine.parcaAnahtar(p), p.renk]));
    const cizilen = new Map(); this.cizgiler.forEach((p) => cizilen.set(GridEngine.parcaAnahtar(p), p.renk));
    const eksik = [...hedef.keys()].filter((k) => !cizilen.has(k));
    const fazla = [...cizilen.keys()].filter((k) => !hedef.has(k));
    const renk = this.cizim.renkli ? [...hedef.keys()].filter((k) => cizilen.has(k) && cizilen.get(k) !== hedef.get(k)) : [];
    return { eksik, fazla, renk };
  }

  getObstacleAt(x, y) {
    return this.obstacles.find((o) => o.x === x && o.y === y) || null;
  }

  isOutOfBounds(x, y) {
    return x < 0 || y < 0 || x >= this.gridSize || y >= this.gridSize;
  }

  checkGoal() {
    return this.x === this.goal.x && this.y === this.goal.y;
  }

  moveForward() {
    if (this.status !== 'running') return { success: false, reason: 'already-ended' };
    const v = VECTORS[this.facing];
    return this._stepInto(this.x + v.dx, this.y + v.dy);
  }

  // Küçük sınıfların yön okları: önce o yöne döner, sonra bir adım gider.
  moveDir(yon) {
    if (this.status !== 'running') return { success: false, reason: 'already-ended' };
    this.facing = yon;
    return this.moveForward();
  }

  // Ders 8 - S6/S7: "geri git" — Kodro'yu DÖNMEDEN, baktığı yönün TAM
  // TERSİNE bir adım hareket ettirir (çizim modundaki "ileri_atla" GERI
  // seçeneğiyle aynı mantık — çizim modunda "yön" hareketi etkiliyor,
  // burada da "facing" DEĞİŞMİYOR, sadece hareket yönü ters). Bu, bir yan
  // kola girip (sağa/sola dönüp + ileri gidip) eşya topladıktan sonra AYNI
  // yoldan geri çıkmayı, ekstra dönüş bloğu yazmadan mümkün kılıyor.
  moveBackward() {
    if (this.status !== 'running') return { success: false, reason: 'already-ended' };
    const v = VECTORS[this.facing];
    return this._stepInto(this.x - v.dx, this.y - v.dy);
  }

  // moveForward/moveBackward'ın PAYLAŞTIĞI "bir hücreye giriş" mantığı:
  // sınır/duvar/çukur kontrolü, eşya otomatik toplama, kazanma kontrolü.
  // Yön (nx,ny) hesaplaması çağırana ait — bu metod sadece hedef hücreye
  // giriş SONRASI ne olacağını yönetiyor.
  _stepInto(nx, ny) {
    if (this.isOutOfBounds(nx, ny)) {
      this.status = 'crashed';
      this.crashReason = 'edge';
      return { success: false, bounced: true, reason: 'edge' };
    }

    const obstacle = this.getObstacleAt(nx, ny);

    if (obstacle && obstacle.type === 'wall') {
      // Duvar geçilemez — Kodro girmeden önceki yerinde kalır.
      this.status = 'crashed';
      this.crashReason = 'wall';
      return { success: false, bounced: true, reason: 'wall' };
    }

    // Boş hücre veya çukur — Kodro hücreye giriyor.
    let cizgi = null;
    if (this.cizim && this.kalem) { cizgi = { x1: this.x, y1: this.y, x2: nx, y2: ny, renk: this.renk }; this.cizgiler.push(cizgi); }
    this.x = nx;
    this.y = ny;

    if (obstacle && obstacle.type === 'pit') {
      this.status = 'fell';
      this.crashReason = 'pit';
      return { success: true, fell: true, reason: 'pit' };
    }

    // Bu hücrede bir eşya varsa ve şu an "hazır"sa topla.
    // respawnMs YOKSA eskisi gibi: her eşya sadece bir kere toplanabilir.
    // respawnMs VARSA: eşya toplandıktan bu kadar gerçek ms sonra AYNI
    // noktada yeniden "hazır" hale gelir — toplam toplama sayısı armaktan
    // gösterir, collectedItems Set'i ise "en az bir kere toplandı mı"yı
    // (görsel/geriye dönük uyumluluk için) tutmaya devam eder.
    // stackedItems modunda BU otomatik toplama devre dışı — orada toplama
    // sadece açıkça çağrılan collect(n) ile oluyor (bkz. aşağıdaki metod).
    let itemCollected = null;
    if (!this.stackedItems) {
      const item = this.items.find((it) => it.x === nx && it.y === ny);
      if (item) {
        const state = this.itemState[item.id] || { collectedAt: null };
        const now = Date.now();
        const isReady = state.collectedAt === null || (this.respawnMs != null && now - state.collectedAt >= this.respawnMs);
        if (isReady) {
          state.collectedAt = now;
          this.itemState[item.id] = state;
          this.collectedItems.add(item.id);
          this.totalCollected++;
          itemCollected = item.id;
        }
      }
    }

    if (this.collectGoal != null) {
      if (!this.tamSayi && this.totalCollected >= this.collectGoal) this.status = 'won';
    } else if (this.checkGoal()) {
      this.status = 'won';
    }
    return { success: true, itemCollected, cizgi };
  }

  // "N tane topla" — KODRO'nun ŞU AN bulunduğu hücredeki yığından N tane
  // toplar (ileriye bakmaz, moveForward gibi önce hareket etmiyor).
  //   - Yeterince yoksa (istenen > kalan): BAŞARISIZ, status='crashed',
  //     crashReason='not-enough-items' — program orada durur.
  //   - Yeterliyse: kalan sayıdan düşer, totalCollected'a ekler.
  // tur: okul öncesi Ünite 8 sepetleri — sepet yalnız kendi nesnesini alır.
  collect(n, tur) {
    if (this.status !== 'running') return { success: false, reason: 'already-ended' };
    const item = this.items.find((it) => it.x === this.x && it.y === this.y);
    const remaining = item ? (this.itemCounts[item.id] ?? 0) : 0;
    if (tur && item && remaining > 0 && item.type !== tur) {
      this.status = 'crashed';
      this.crashReason = 'yanlis-sepet';
      return { success: false, reason: 'yanlis-sepet' };
    }
    if (!item || remaining < n) {
      this.status = 'crashed';
      this.crashReason = 'not-enough-items';
      return { success: false, reason: 'not-enough-items', remaining };
    }
    this.itemCounts[item.id] = remaining - n;
    this.totalCollected += n;
    // Okul öncesi yığınları (yigin): tam sayı istenir — fazla "topla" hata
    // versin diye kazanma program bitince (onProgramComplete) belirlenir.
    if (!this.tamSayi && this.collectGoal != null && this.totalCollected >= this.collectGoal) {
      this.status = 'won';
    }
    return { success: true, itemId: item.id, collected: n, remaining: remaining - n };
  }

  // Program hiç çarpmadan/düşmeden doğal olarak bittiğinde (generator
  // tükendiğinde) Executor bunu çağırıyor — yığınlı nesnesi olan bir
  // seviyede her şey toplanmadıysa 'incomplete' durumuna geçiyoruz, aksi
  // halde 'won'.
  // Ders 6: "Bu hücrede kaç nesne var?" — yığın modunda (stackedItems) şu an
  // KODRO'nun üzerinde durduğu hücredeki kalan nesne sayısını döndürür.
  // stackedItems yoksa (normal mod) sadece 0 veya 1 döner (var/yok).
  currentItemCount() {
    const item = this.items.find((it) => it.x === this.x && it.y === this.y);
    if (!item) return 0;
    if (this.stackedItems) return this.itemCounts[item.id] ?? 0;
    // normal mod: toplanmamışsa 1, toplanmışsa 0
    return this.collectedItems.has(item.id) ? 0 : 1;
  }

  onProgramComplete() {
    if (this.status !== 'running') return;
    if (this.cizim) {
      const f = this.cizimFark();
      if (!f.eksik.length && !f.fazla.length && !f.renk.length) this.status = 'won';
      else { this.status = 'incomplete'; this.crashReason = f.fazla.length ? 'cizim-fazla' : f.renk.length ? 'cizim-renk' : 'cizim-eksik'; }
      return;
    }
    if (!this.stackedItems) return;
    const allCollected = this.items.every((it) => (this.itemCounts[it.id] ?? 0) <= 0);
    this.status = allCollected ? 'won' : 'incomplete';
  }

  turnRight() {
    if (this.status !== 'running') return { success: false, reason: 'already-ended' };
    const i = DIRECTIONS.indexOf(this.facing);
    this.facing = DIRECTIONS[(i + 1) % 4];
    return { success: true };
  }

  turnLeft() {
    if (this.status !== 'running') return { success: false, reason: 'already-ended' };
    const i = DIRECTIONS.indexOf(this.facing);
    this.facing = DIRECTIONS[(i + 3) % 4];
    return { success: true };
  }

  // --- Sensörler (Ders 4) ---
  // Hareket ETMEDEN, sadece baktığı yöndeki bir sonraki hücreyi "algılar".
  // Harita sınırı da bir duvar gibi algılanır.
  // NOT: _pingSensor() artık buradan çağrılmıyor — ping görsel efekti
  // tamamen executor'ın sensor_check cmd'si üzerinden main.js'te yönetiliyor.
  senseAhead() {
    const v = VECTORS[this.facing];
    const nx = this.x + v.dx;
    const ny = this.y + v.dy;
    if (this.isOutOfBounds(nx, ny)) return { type: 'edge', x: nx, y: ny };
    const obstacle = this.getObstacleAt(nx, ny);
    if (obstacle) return { type: obstacle.type, x: nx, y: ny };
    if (nx === this.goal.x && ny === this.goal.y) return { type: 'goal', x: nx, y: ny };
    return { type: 'empty', x: nx, y: ny };
  }

  senseRight() {
    const rightFacing = RIGHT_OF[this.facing];
    const v = VECTORS[rightFacing];
    const nx = this.x + v.dx;
    const ny = this.y + v.dy;
    if (this.isOutOfBounds(nx, ny)) return { type: 'edge', x: nx, y: ny };
    const obstacle = this.getObstacleAt(nx, ny);
    if (obstacle) return { type: obstacle.type, x: nx, y: ny };
    if (nx === this.goal.x && ny === this.goal.y) return { type: 'goal', x: nx, y: ny };
    return { type: 'empty', x: nx, y: ny };
  }

  isWallRight() {
    const s = this.senseRight();
    return s.type === 'wall' || s.type === 'edge';
  }

  senseLeft() {
    const leftFacing = LEFT_OF[this.facing];
    const v = VECTORS[leftFacing];
    const nx = this.x + v.dx;
    const ny = this.y + v.dy;
    if (this.isOutOfBounds(nx, ny)) return { type: 'edge', x: nx, y: ny };
    const obstacle = this.getObstacleAt(nx, ny);
    if (obstacle) return { type: obstacle.type, x: nx, y: ny };
    if (nx === this.goal.x && ny === this.goal.y) return { type: 'goal', x: nx, y: ny };
    return { type: 'empty', x: nx, y: ny };
  }

  isWallLeft() {
    const s = this.senseLeft();
    return s.type === 'wall' || s.type === 'edge';
  }

  // _pingSensor artık kullanılmıyor — ping tamamen sensor_check cmd'siyle
  // main.js'te yönetiliyor, böylece yön (sağ/sol/önü) doğru iletiliyor.
  _pingSensor() {}

  isWallAhead() {
    const s = this.senseAhead();
    return s.type === 'wall' || s.type === 'edge';
  }

  isPitAhead() {
    return this.senseAhead().type === 'pit';
  }

  isGoalAhead() {
    return this.senseAhead().type === 'goal';
  }

  // --- Sayısal mesafe sensörleri (Ders 4) ---
  // Bilerek true/false DÖNMÜYORLAR — bir SAYI dönüyorlar. "Olana kadar
  // tekrarla" bloğuna bunlar doğrudan takılmıyor; önce bir KARŞILAŞTIRMA
  // bloğundan (örn. "mesafe < 1") geçiyorlar. Böylece bu ders if-else'in
  // kullandığı "doğrudan evet/hayır sensörü" mantığından tamamen ayrı kalıyor.

  // Baktığı yönde, ilk engele (duvar/çukur/harita sonu) kadar kaç boş
  // hücre olduğunu sayar. Bitişikse 0 döner.
  distanceAhead() {
    this._pingSensor();
    const v = VECTORS[this.facing];
    let count = 0;
    let cx = this.x;
    let cy = this.y;
    while (true) {
      cx += v.dx;
      cy += v.dy;
      if (this.isOutOfBounds(cx, cy)) return count;
      const obstacle = this.getObstacleAt(cx, cy);
      if (obstacle && (obstacle.type === 'wall' || obstacle.type === 'pit')) return count;
      count++;
    }
  }

  // Baktığı yönde, düz bir çizgide hedefe kaç boş hücre kaldığını sayar.
  // O yönde hedef yoksa (araya duvar giriyorsa ya da harita bitiyorsa)
  // büyük bir sayı (Infinity) döner — yani hep "hâlâ çok uzak" gibi davranır.
  distanceToGoalAhead() {
    this._pingSensor();
    const v = VECTORS[this.facing];
    let count = 0;
    let cx = this.x;
    let cy = this.y;
    while (true) {
      cx += v.dx;
      cy += v.dy;
      if (this.isOutOfBounds(cx, cy)) return Infinity;
      if (cx === this.goal.x && cy === this.goal.y) return count;
      const obstacle = this.getObstacleAt(cx, cy);
      if (obstacle && (obstacle.type === 'wall' || obstacle.type === 'pit')) return Infinity;
      count++;
    }
  }

  getState() {
    return {
      x: this.x,
      y: this.y,
      facing: this.facing,
      status: this.status,
      crashReason: this.crashReason,
      totalCollected: this.totalCollected,
      collectGoal: this.collectGoal,
    };
  }
}

Kodro.GridEngine = GridEngine;
