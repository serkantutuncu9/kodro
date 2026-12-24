// sound.js
// Dışarıdan ses dosyası yüklemeden, tarayıcının Web Audio API'siyle anlık ton üretir.
// Bu tercih bilinçli: hem file:// üzerinden sorunsuz çalışır hem de proje ağırlığını artırmaz.
// İleride gerçek ses tasarımı istersek, bu dosyadaki fonksiyonların içini <audio> ile değiştirmek yeterli
// olacak — main.js tarafında hiçbir şeyin değişmesi gerekmez.

window.Kodro = window.Kodro || {};

Kodro.Sound = (function () {
  let ctx = null;
  let unlocked = false; // ilk tıklamadan önceki sesler birikip sonradan topluca çalmasın

  function getCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    return ctx;
  }

  // Tarayıcılar, kullanıcı bir şeye tıklamadan sesin çalmasına izin vermez.
  // Bu yüzden ilk buton tıklamasında bir kere çağrılması gerekiyor.
  function unlock() {
    const c = getCtx();
    unlocked = true;
    if (c.state === 'suspended') c.resume();
  }

  function tone(freq, duration, type, delay, gainLevel) {
    if (!unlocked) return;
    const c = getCtx();
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.value = gainLevel || 0.18;
    osc.connect(gain);
    gain.connect(c.destination);
    const start = c.currentTime + (delay || 0);
    gain.gain.setValueAtTime(gainLevel || 0.18, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  // Bir hücrelik hareketin sesi. KODRO her hücrede İKİ ayak basıyor; sesler
  // ayağın yere değdiği ana (animasyonun %25'i ve %75'i, bkz. puppets.js pp-sal)
  // denk geliyor. ORBİ'nin ayağı yok: hareket boyunca süren yumuşak bir itki sesi.
  function step(who, moveMs) {
    const s = Math.max(0.08, (moveMs || 300) / 1000);
    if (who === 'orbi') { whoosh(s * 0.95, 320, 760, 0.35); return; }
    [0.25, 0.75].forEach((t, i) => {
      tone(i ? 165 : 190, 0.09, 'triangle', s * t, 0.3);
      tone(i ? 620 : 700, 0.035, 'square', s * t, 0.035);
    });
  }

  function turn() {
    tone(420, 0.07, 'sine', 0, 0.1);
    tone(560, 0.09, 'sine', 0.08, 0.1);
  }

  // Filtrelenmiş gürültü: itki ve logo geçişi için "vuuş".
  function whoosh(sec, from, to, level) {
    if (!unlocked) return;
    const c = getCtx();
    const n = Math.floor(c.sampleRate * sec);
    const buf = c.createBuffer(1, n, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / n);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 1.1;
    f.frequency.setValueAtTime(from, c.currentTime);
    f.frequency.exponentialRampToValueAtTime(to, c.currentTime + sec);
    const g = c.createGain();
    g.gain.value = level;
    src.connect(f); f.connect(g); g.connect(c.destination);
    src.start();
  }

  // Bölümler arası logo geçişi: vuuş + logo oturunca tok bir vuruş + parıltı.
  function logoSting() {
    whoosh(0.55, 300, 3200, 0.6);
    tone(98, 0.35, 'sine', 0.36, 0.4);
    tone(784, 0.4, 'triangle', 0.4, 0.1);
    tone(1175, 0.5, 'triangle', 0.48, 0.08);
  }

  // Ders 3 (çizim seviyeleri) için — ORBİ gerçekten bir şey "kesiyormuş" gibi
  // sürekli, hafif titreşen bir lazer sesi. move()'dan farklı olarak süresi
  // dışarıdan verilebiliyor (Executor'ın adım hızıyla eşleşsin diye).
  function laser(durationSec) {
    if (!unlocked) return;
    const c = getCtx();
    const d = Math.max(0.06, Math.min(0.5, durationSec || 0.15));
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sawtooth';
    gain.gain.value = 0.1;
    osc.connect(gain);
    gain.connect(c.destination);
    const now = c.currentTime;
    osc.frequency.setValueAtTime(950, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + d);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + d);
    osc.start(now);
    osc.stop(now + d + 0.02);
  }

  function crash() {
    tone(140, 0.18, 'square', 0.1, 0.22); // engele değdiği an
  }

  function fall() {
    if (!unlocked) return;
    const c = getCtx();
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sawtooth';
    gain.gain.value = 0.2;
    osc.connect(gain);
    gain.connect(c.destination);
    const now = c.currentTime;
    osc.frequency.setValueAtTime(500, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.5);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc.start(now);
    osc.stop(now + 0.6);
  }

  function win(delaySec = 0) {
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5-E5-G5-C6
    notes.forEach((f, i) => tone(f, 0.2, 'triangle', delaySec + i * 0.12, 0.18));
  }

  // Uzay istasyonunda bir eşya (çip/fan/kablo) toplandığında — kısa, tok bir
  // "pling" (win()'den daha kısa, tek adımda toplanan küçük bir ödül gibi).
  function collect(delaySec = 0) {
    tone(880, 0.09, 'triangle', delaySec, 0.16);
    tone(1318.5, 0.12, 'triangle', delaySec + 0.06, 0.14);
  }

  // 1. sınıf Ünite 9 (olaylar): çalgılar ve sahne sesleri
  const SES = {
    davul: () => { tone(150, 0.16, 'sine', 0, 0.55); tone(82, 0.3, 'sine', 0.02, 0.55); whoosh(0.07, 900, 300, 0.5); },
    zil: () => { tone(1568, 0.7, 'sine', 0, 0.2); tone(2350, 0.5, 'sine', 0, 0.1); tone(3136, 0.3, 'sine', 0, 0.06); },
    duduk: () => { [0, 0.07, 0.14, 0.21].forEach((g, i) => tone(i % 2 ? 1175 : 1047, 0.1, 'square', g, 0.07)); },
    zipla: () => { tone(330, 0.1, 'triangle', 0, 0.2); tone(520, 0.12, 'triangle', 0.08, 0.2); tone(180, 0.08, 'triangle', 0.5, 0.25); },
    kapi: () => { whoosh(0.5, 260, 900, 0.5); tone(880, 0.12, 'triangle', 0.48, 0.12); },
    gece: () => { tone(660, 0.3, 'sine', 0, 0.12); tone(494, 0.45, 'sine', 0.18, 0.12); },
    gunduz: () => { tone(494, 0.2, 'sine', 0, 0.12); tone(740, 0.4, 'sine', 0.15, 0.12); },
    gizlen: () => { whoosh(0.4, 1800, 300, 0.5); }, gorun: () => { whoosh(0.35, 300, 1800, 0.45); tone(988, 0.25, 'triangle', 0.3, 0.13); },
  };
  function cal(ad) { if (SES[ad]) SES[ad](); }

  return { cal, unlock, step, turn, logoSting, laser, crash, fall, win, collect };
})();
