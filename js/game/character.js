// character.js
// Karakterin (KODRO / ORBİ) ekrandaki hâlini ve HAREKETLERİNİ yönetir.
// Motor (grid-engine / draw-engine) sadece konum-yön-durum verir; çizim
// puppets.js'ten gelir, hareketler burada is-* sınıflarıyla açılıp kapanır.

window.Kodro = window.Kodro || {};

class CharacterView {
  // el: boş bir taşıyıcı <div>, who: 'kodro' | 'orbi', glowEl: yerdeki ışık halkası (opsiyonel)
  constructor(el, who, glowEl = null) {
    this.el = el;
    this.who = who;
    this.glowEl = glowEl;
    this.viewKey = null;
    this.lastState = null;
    this.arriveAt = 0; // şu anki adımın bitiş zamanı — duygu/efektler bunu bekler
    this.timers = new Set();
    this.el.className = 'puppet';
    this.el.removeAttribute('style');
    this.el.innerHTML = '<div class="puppet-flip"></div>';
    this.flipEl = this.el.firstElementChild;
  }

  // Bekleyen tüm efektleri iptal eder (sıfırlama / seviye değişimi).
  cancelTimers() {
    this.timers.forEach((t) => clearTimeout(t));
    this.timers.clear();
    this.el.classList.remove('is-turning', 'is-collecting', 'is-nod', 'kodro-bump');
  }

  later(fn, ms) {
    const t = setTimeout(() => { this.timers.delete(t); fn(); }, Math.max(0, ms));
    this.timers.add(t);
    return t;
  }

  untilArrival() { return Math.max(0, this.arriveAt - performance.now()); }

  // Tek seferlik hareket (dönme, toplama...) — her seferinde baştan oynar.
  pulse(cls, ms) {
    this.el.classList.remove(cls);
    void this.el.offsetWidth;
    this.el.classList.add(cls);
    this.later(() => this.el.classList.remove(cls), ms);
  }

  setLook(facing, pose = 'idle', animate = false) {
    const key = `${facing}|${pose}`;
    if (key === this.viewKey) return;
    const hadView = this.viewKey !== null;
    this.viewKey = key;
    this.flipEl.innerHTML = Kodro.puppetSVG(this.who, facing, pose);
    this.flipEl.style.transform = facing === 'left' ? 'scaleX(-1)' : '';
    this.flipEl.classList.toggle('is-flipped', facing === 'left');
    if (animate && hadView) this.pulse('is-turning', 270);
  }

  // moveMs > 0: yeni hücreye bu sürede YÜRÜYEREK gider. 0: anında yerleşir.
  render(state, metrics, { moveMs = 0, reverse = false } = {}) {
    const prev = this.lastState;
    const moved = !!prev && (prev.x !== state.x || prev.y !== state.y);
    this.lastState = { x: state.x, y: state.y, facing: state.facing };
    this.lastMetrics = metrics;
    this.setLook(state.facing, 'idle', moveMs > 0);

    const ms = moved ? moveMs : 0;
    this.place(metrics, ms ? `left ${ms}ms ease-in-out, top ${ms}ms ease-in-out` : 'none');

    if (ms) {
      this.arriveAt = performance.now() + ms;
      this.el.style.setProperty('--adim', `${ms}ms`);
      this.el.classList.remove('is-walking');
      void this.el.offsetWidth; // her hücrede adım döngüsü baştan başlasın
      this.el.classList.add('is-walking');
      this.el.classList.toggle('is-reverse', reverse);
      clearTimeout(this.walkTimer);
      this.walkTimer = setTimeout(() => this.el.classList.remove('is-walking', 'is-reverse'), ms);
    } else if (!moveMs) {
      this.arriveAt = 0;
      clearTimeout(this.walkTimer);
      this.el.classList.remove('is-walking', 'is-reverse');
    }
  }

  // Sahnenin boyutu değişti (durum yazısı, konuşma balonu, pencere...):
  // pozu ve animasyonu bozmadan karakteri karosuna yeniden oturtur. Adım
  // ortasındaysa kalan sürede yeni yerine doğru yürümeyi sürdürür.
  reposition(metrics) {
    if (!this.lastState) return;
    this.lastMetrics = metrics;
    const kalan = this.untilArrival();
    this.place(metrics, kalan > 0 ? `left ${kalan}ms ease-out, top ${kalan}ms ease-out` : 'none');
  }

  place(metrics, transition) {
    const state = this.lastState;
    // Karakter karonun İÇİNDE kalır: boyut, halka/anten/zıplama paylarıyla
    // birlikte karoya sığacak şekilde seçildi (is-grid: küçük hareketler).
    this.el.classList.add('is-grid');
    const karo = metrics.karoPx || metrics.cellPx;
    const size = karo * (this.who === 'orbi' ? 0.88 : 0.91);
    const left = metrics.offsetX + state.x * metrics.cellPx + (karo - size) / 2;
    const top = metrics.offsetY + state.y * metrics.cellPx + karo - size - karo * 0.03;
    this.el.style.transition = transition;
    this.el.style.width = `${size}px`;
    this.el.style.height = `${size}px`;
    this.el.style.left = `${left}px`;
    this.el.style.top = `${top}px`;

    if (this.glowEl) {
      const glowW = size * 0.8;
      const glowH = glowW * 0.32;
      this.glowEl.style.transition = transition;
      this.glowEl.style.width = `${glowW}px`;
      this.glowEl.style.height = `${glowH}px`;
      this.glowEl.style.left = `${left + (size - glowW) / 2}px`;
      this.glowEl.style.top = `${top + size - glowH * 0.75}px`;
    }
  }

  // Çizim dersleri: ORBİ hep DİK durur ve elindeki lazer kalemle çizer. Öğe
  // kalem ucunun olduğu noktaya yerleşir; "kol" bu uçtan ORBİ'ye uzanan
  // eksendir: kalem ve gövde üzerindedir. Dönüş açısını gövde değil, kalem
  // ucundaki sarı ok gösterir (öğrencinin açıyı görmesi gerekiyor).
  // pose.alan: {x0,y0,x1,y1} — ORBİ bu alanın içinde kalacak tarafa geçer.
  placeAsPen(pose, sizePx) {
    this.setLook('down', this.penPose || 'idle');
    if (!this.kolEl || this.penSize !== sizePx) this.buildPen(sizePx);
    const s = this.el.style;
    s.left = `${pose.x}px`;
    s.top = `${pose.y}px`;
    s.setProperty('--beam', pose.color || '#35c8ff');
    this.okEl.style.transform = `rotate(${pose.heading}deg)`;

    const aci = this.pickSide(pose, sizePx);
    if (aci !== this.kolAci) {
      // En kısa yoldan dön ki ORBİ noktanın etrafında boşuna tur atmasın.
      const once = this.kolAci ?? aci;
      this.kolAci = once + ((((aci - once) % 360) + 540) % 360) - 180;
      const r = (aci * Math.PI) / 180;
      const solda = Math.cos(r) > 0; // kalem ORBİ'nin solunda mı
      this.kolEl.style.transform = `rotate(${this.kolAci}deg)`;
      this.govdeEl.style.transform = `rotate(${-this.kolAci + (solda ? -7 : 7)}deg)`;
      this.el.classList.toggle('kalem-solda', solda);
      this.el.classList.toggle('kalem-sagda', !solda);
      // Gözleri çizdiği noktada
      s.setProperty('--bakx', `${(-Math.cos(r) * 6).toFixed(1)}px`);
      s.setProperty('--baky', `${(-Math.sin(r) * 5).toFixed(1)}px`);
    }
    this.el.classList.toggle('is-lasering', !!pose.drawing);
    this.el.classList.toggle('is-walking', !!pose.moving && !pose.drawing);
  }

  buildPen(sizePx) {
    this.penSize = sizePx;
    this.el.classList.add('is-pen');
    this.el.style.width = this.el.style.height = `${sizePx}px`;
    this.flipEl.remove();
    this.el.innerHTML = `<div class="kalem-kol"><div class="kalem-govde"></div>${Kodro.penSVG(sizePx)}</div>${Kodro.yonOkuSVG(sizePx)}`;
    this.okEl = this.el.querySelector('.kalem-ok');
    this.kolEl = this.el.querySelector('.kalem-kol');
    this.govdeEl = this.el.querySelector('.kalem-govde');
    const g = this.govdeEl.style;
    g.width = g.height = `${sizePx}px`;
    g.left = `${sizePx * (CharacterView.KOL - 0.5)}px`;
    g.top = `${sizePx * -0.52}px`;
    this.govdeEl.appendChild(this.flipEl);
    this.kolAci = undefined;
  }

  // ORBİ kalem ucunun hangi yanında dursun? Tercih: sağ üst / sol üst. Kenarda
  // yer yoksa diğer yana ya da aşağı geçer; gideceği yolu kapatmamaya çalışır;
  // gereksiz yere yer değiştirmesin diye bulunduğu yana öncelik tanınır.
  pickSide(pose, sizePx) {
    const a = pose.alan;
    const simdi = this.kolAci === undefined ? null : (((this.kolAci % 360) + 540) % 360) - 180;
    let iyi = -42, enAz = Infinity;
    [[-42, 0], [-138, 1], [-8, 32], [-172, 33], [42, 45], [138, 46]].forEach(([aci, bedel]) => {
      const r = (aci * Math.PI) / 180;
      const x = pose.x + Math.cos(r) * sizePx * CharacterView.KOL;
      const y = pose.y + Math.sin(r) * sizePx * CharacterView.KOL;
      let puan = bedel + Math.max(0, Math.cos(r - ((pose.heading - 90) * Math.PI) / 180)) * 42;
      if (a) puan += 5 * (Math.max(0, a.x0 + sizePx * 0.46 - x) + Math.max(0, x - a.x1 + sizePx * 0.46) + Math.max(0, a.y0 + sizePx * 0.5 - y) + Math.max(0, y - a.y1 + sizePx * 0.36));
      if (simdi !== null && Math.abs(simdi - aci) < 1) puan -= 20;
      if (puan < enAz) { enAz = puan; iyi = aci; }
    });
    return simdi !== null && Math.abs(simdi - iyi) < 1 ? this.kolAci : iyi;
  }

  setPenPose(pose) {
    this.penPose = pose;
    this.setLook('down', pose || 'idle');
    // Sevinirken iki eli de havada: kalemi bırakır.
    this.el.classList.toggle('kalemsiz', pose === 'celebrate');
  }

  collect() { this.later(() => this.pulse('is-collecting', 430), this.untilArrival()); }

  nod() {
    if (this.el.classList.contains('is-walking')) return;
    this.pulse('is-nod', 410);
  }

  showEmotion(status) {
    const pose = { won: 'celebrate', fell: 'surprised', crashed: 'surprised' }[status];
    if (!pose) return;
    // Önce adımını/çarpışını bitirsin, sonra bize dönüp tepki versin.
    const wait = status === 'crashed' ? 330 : this.untilArrival() + 40;
    this.later(() => this.setLook('down', pose, true), wait);
  }

  // Çarpma: engele doğru atılıp geri sekiyor.
  bump(reverse = false) {
    const dir = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[this.lastState.facing] || [0, 0];
    const k = (reverse ? -1 : 1) * this.lastMetrics.cellPx * 0.14; // komşu karoya girmeden
    this.el.style.setProperty('--bx', `${dir[0] * k}px`);
    this.el.style.setProperty('--by', `${dir[1] * k}px`);
    this.pulse('kodro-bump', 420);
  }

  fadeOut() {
    this.el.classList.add('kodro-hidden');
    if (this.glowEl) this.glowEl.classList.add('kodro-hidden');
  }

  fadeIn() {
    this.cancelTimers();
    this.el.classList.remove('kodro-hidden', 'kodro-falling');
    if (this.glowEl) this.glowEl.classList.remove('kodro-hidden');
  }

  playFallAnimation() {
    this.el.classList.add('kodro-falling');
    if (this.glowEl) this.glowEl.classList.add('kodro-hidden');
  }

  destroy() {
    this.cancelTimers();
    clearTimeout(this.walkTimer);
  }
}

// Kalem ucundan ORBİ'nin merkezine uzaklık (karakter boyunun oranı)
CharacterView.KOL = 0.6;

Kodro.CharacterView = CharacterView;
