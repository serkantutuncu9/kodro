// executor.js
// Blockly'den üretilen komut dizisini GridEngine üzerinde çalıştırır.
// İki çalışma modu destekler:
//   - play(): "Çalıştır" tuşu — otomatik, adım adım, aralarda animasyon süresi bırakarak
//   - stepOnce(): "Sonraki adım" tuşu — kullanıcı her tıkladığında tek adım ilerler
// play() sırasında tekrar çağrılırsa duraklatma (pause) görevi görür — bu yüzden
// main.js'te "Çalıştır" butonu play/pause arasında toggle yapacak.

const STEP_DELAY_MS = 500;

window.Kodro = window.Kodro || {};

class Executor {
  constructor(engine, { onStep, onFinish, stepFactor }) {
    this.engine = engine;
    this.onStep = onStep;     // her adımdan sonra çağrılır: (state, cmdIndex) => void
    this.onFinish = onFinish; // program bitince ya da robot durunca çağrılır: (status) => void
    // stepFactor(cmd): o komutun normal adıma göre ne kadar beklemesi gerektiği
    // (örn. sensör bakışı yürümekten kısa). Verilmezse hepsi eşit.
    this.stepFactor = stepFactor || (() => 1);
    this.lastCmd = null;
    this.commands = [];
    this.index = 0;
    this.timer = null;
    this.isRunning = false;
    this.stepDelayMs = STEP_DELAY_MS; // dışarıdan setSpeed() ile değiştirilebilir
  }

  // Adımlar arası bekleme süresini değiştirir. Çalışma sırasında çağrılırsa
  // (isRunning true iken) mevcut zamanlayıcıyı yeni süreyle yeniden kurar —
  // öğrenci "Çalıştır" ortasındayken hızı değiştirebilsin diye.
  setSpeed(delayMs) {
    this.stepDelayMs = delayMs;
    if (this.isRunning) {
      this._clearTimer();
      this._startTimer();
    }
  }

  // Tarayıcılar setInterval'i pratikte ~16ms altına indirmiyor (daha küçük
  // değerler verilse bile tıklamalar bu aralığa yuvarlanıyor). "Ultra Hızlı"
  // gibi çok düşük gecikme istendiğinde, gerçekten hız kazanmak için her
  // tik'te BİRDEN FAZLA adımı art arda çalıştırıyoruz (batch), tek tek
  // zamanlayıcı çağrısı biriktirmek yerine.
  _startTimer() {
    if (this.stepDelayMs >= 40) {
      // Normal hızlar: her adım, biten komutun süresi kadar bekler.
      const tick = () => {
        if (!this.stepOnce()) { this.pause(); return; }
        if (this.isRunning) this.timer = setTimeout(tick, this.stepDelayMs * this.stepFactor(this.lastCmd));
      };
      this.timer = setTimeout(tick, Math.min(this.stepDelayMs, 250));
      return;
    }
    const tickDelay = Math.max(this.stepDelayMs, 16);
    const stepsPerTick = Math.max(1, Math.round(tickDelay / this.stepDelayMs));
    this.timer = setInterval(() => {
      let shouldContinue = true;
      for (let i = 0; i < stepsPerTick && shouldContinue && this.isRunning; i++) { // soru sorulunca (pause) aynı tikte devam etme
        shouldContinue = this.stepOnce();
      }
      if (!shouldContinue) this.pause();
    }, tickDelay);
  }

  _clearTimer() {
    clearInterval(this.timer);
    clearTimeout(this.timer);
    this.timer = null;
  }

  load(programSource) {
    this.pause();
    this.engine.reset();
    // Ders 4+ (sensörler/if-else): generateProgram() bir GENERATOR
    // FONKSİYONU döndürür (henüz çağrılmamış). Çünkü sensör sonuçları
    // (örn. "önümde duvar var mı?") KODRO'nun O ANKİ konumuna bağlı —
    // önceden, animasyon başlamadan bir diziye "düzleştirilemez". Bunun
    // yerine programı adım adım, her yield'de duraklatarak YORUMLUYORUZ.
    //
    // Ders 1/2/3: generateProgram() düz bir komut dizisi döndürür (eskisi
    // gibi) — bu satırlar hiç değişmedi, geriye dönük tam uyumlu.
    if (typeof programSource === 'function') {
      this.generatorInstance = programSource(this.engine);
      this.commands = null;
    } else {
      this.commands = programSource;
      this.generatorInstance = null;
    }
    this.index = 0;
  }

  runCommand(cmd) {
    switch (cmd.type) {
      case 'ileri_git':
        return this.engine.moveForward();
      case 'kalem':
        return this.engine.kalemAyarla(cmd.acik);
      case 'renk':
        return this.engine.renkAyarla(cmd.renk);
      case 'topla':
        return this.engine.collect(1, cmd.tur);
      case 'git_yon':
        return this.engine.moveDir(cmd.value);
      case 'geri_git':
        return this.engine.moveBackward();
      case 'saga_don':
        return this.engine.turnRight();
      case 'sola_don':
        return this.engine.turnLeft();
      case 'ileri_ciz':
        return this.engine.draw(cmd.value, cmd.dir);
      case 'ileri_atla':
        return this.engine.jump(cmd.value, cmd.dir);
      case 'saga_don_derece':
        return this.engine.turnRightDeg(cmd.value);
      case 'sola_don_derece':
        return this.engine.turnLeftDeg(cmd.value);
      case 'renk_ayarla':
        return this.engine.setColor(cmd.value);
      case 'renk_ayarla_rastgele':
        return this.engine.setRandomColor();
      case 'renk_degistir':
        return this.engine.changeColor(cmd.value);
      default:
        return { success: false, reason: 'unknown-command' };
    }
  }

  stepOnce() {
    if (this.generatorInstance) return this._stepGenerator();

    if (this.index >= this.commands.length || this.engine.status !== 'running') {
      if (this.engine.status === 'running' && typeof this.engine.onProgramComplete === 'function') this.engine.onProgramComplete();
      this.finish();
      return false;
    }
    const cmd = this.commands[this.index];
    const result = this.runCommand(cmd);
    const currentIndex = this.index;
    this.index++;
    this.lastCmd = cmd;
    this.onStep(this.engine.getState(), currentIndex, result, cmd);
    if (this.engine.status !== 'running' || this.index >= this.commands.length) {
      if (this.engine.status === 'running' && typeof this.engine.onProgramComplete === 'function') this.engine.onProgramComplete();
      this.finish();
      return false;
    }
    return true;
  }

  // Generator tabanlı (Ders 4+) tek adım — her yield, ekranda görünür TEK bir
  // hareket/dönüşe denk geliyor (sensör kontrolleri anlık, yield üretmiyor).
  // MAX_GENERATOR_STEPS: "olana kadar/iken tekrarla" sınırsız olabildiği için
  // (öğrenci yanlışlıkla hiç bitmeyen bir koşul yazabilir) bir güvenlik sınırı.
  _stepGenerator() {
    if (this.engine.status !== 'running') {
      this.finish();
      return false;
    }
    if (this.index >= Executor.MAX_GENERATOR_STEPS) {
      this.engine.status = 'stuck'; // "kayboldu" gibi düşün — sonsuz döngü şüphesi
      this.finish();
      return false;
    }
    let step;
    try {
      step = this.generatorInstance.next();
    } catch (e) {
      // Sessizce yutma: hem konsola yaz hem de ekrana hata olarak yansıt.
      if (e && e.cokTekrar) this.engine.status = 'stuck'; // döngü koruması durdurdu
      else { console.error('Program çalışırken hata:', e); this.engine.status = 'error'; }
      // Üretilen kodda beklenmeyen bir hata olursa (örn. sonsuz döngü
      // koruması) programı düzgünce sonlandır, sayfayı kilitlemesin.
      this.finish();
      return false;
    }
    if (step.done) {
      if (typeof this.engine.onProgramComplete === 'function') this.engine.onProgramComplete();
      this.finish();
      return false;
    }
    const yielded = step.value || {};
    const result = yielded.result || { success: true };
    const cmd = yielded.cmd || null;
    const currentIndex = this.index;
    this.index++;
    this.lastCmd = cmd;
    this.onStep(this.engine.getState(), currentIndex, result, cmd);
    if (this.engine.status !== 'running') {
      this.finish();
      return false;
    }
    return true;
  }

  play() {
    if (this.isRunning) {
      this.pause();
      return;
    }
    this.isRunning = true;
    this._startTimer();
  }

  pause() {
    this.isRunning = false;
    this._clearTimer();
  }

  // Seviye geçişlerinde çağrılır: timer'ı durdurur VE onFinish/onStep
  // callback'lerini susturur. Böylece eski executor'un son adımları yeni
  // seviyenin currentLevel'ını kirletemez.
  destroy() {
    this.pause();
    this.onFinish = () => {};
    this.onStep = () => {};
    if (this.generatorInstance) {
      try { this.generatorInstance.return(); } catch (_) {}
      this.generatorInstance = null;
    }
  }

  finish() {
    this.pause();
    this.onFinish(this.engine.status, this.engine.crashReason);
  }
}

Kodro.Executor = Executor;
Executor.MAX_GENERATOR_STEPS = 3000; // "olana kadar/iken tekrarla" için sonsuz döngü güvenlik sınırı
