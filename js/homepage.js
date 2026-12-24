// homepage.js
// Ana sayfanın mantığı: sadece sınıf kartlarını çizer (tıklanınca sinif.html'e
// yönlendirir) ve temsili "Giriş Yap" penceresini yönetir. Ders/seviye
// haritası artık kendi sayfasında (sinif.html) — burada açılan bir menü yok.

const RENK = ['#ffb4a2', '#ffd166', '#a0c4ff', '#8ee3b0', '#cdb4ff'];
const gradeGridEl = document.getElementById('grade-grid');

function buildGradeCards() {
  gradeGridEl.innerHTML = '';
  Kodro.grades.forEach((g) => {
    const card = document.createElement('a');
    card.className = 'hp-grade-card' + (g.ready ? '' : ' disabled');
    card.style.setProperty('--renk', RENK[g.grade]);
    card.innerHTML = `
      <div class="hp-grade-num">${g.sembol || g.grade}</div>
      <div class="hp-grade-label">${g.label}</div>
      <div class="hp-grade-not">${g.ready ? `${g.lessonIds.length} ünite · ${g.lessonIds.reduce((t, id) => t + Kodro.lessons[id].order.length, 0)} bölüm` : g.yas}</div>
      ${g.ready ? '' : '<span class="hp-grade-badge">Yakında</span>'}
    `;
    card.href = `./sinif.html?sinif=${g.grade}`;
    gradeGridEl.appendChild(card);
  });
}

// Giriş yap — şimdilik sadece temsili, gerçek bir kimlik doğrulama yapmıyor.
const loginBtn = document.getElementById('login-btn');
const loginModal = document.getElementById('login-modal');
const loginClose = document.getElementById('login-close');
const loginOk = document.getElementById('login-ok');

loginBtn.addEventListener('click', () => { loginModal.hidden = false; });
loginClose.addEventListener('click', () => { loginModal.hidden = true; });
loginOk.addEventListener('click', () => { loginModal.hidden = true; });

buildGradeCards();
[['ayilar', 'AyiResim'], ['penguenler', 'PenguenResim'], ['kediler', 'KediResim'], ['kopekler', 'KopekResim']].forEach(([k, r]) => {
  document.querySelector(`[data-etk="${k}"]`).innerHTML = Kodro[r].tema.giris.map(Kodro[r].portre).join('');
});

// Görünüme giren [data-reveal] öğelerine yumuşak beliren animasyon ekle.
// prefers-reduced-motion'ı CSS tarafında zaten karşılıyoruz; burada sadece
// class ekliyoruz, gerçek animasyon tamamen CSS transition'da.
const revealEls = document.querySelectorAll('[data-reveal]');
if (revealEls.length && 'IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach((el) => revealObserver.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}

// Tanıtım videosu: sayfa açılınca açılır pencerede kendiliğinden başlar
// (oturum başına bir kez). Kapatınca sayfadaki video kartından yeniden izlenir.
// Tarayıcı sesli başlatmaya izin vermezse sessiz başlar, "Sesi aç" düğmesi çıkar.
const videoModalEl = document.getElementById('video-modal');
const introVideoEl = document.getElementById('intro-video');
const sesAcBtn = document.getElementById('ses-ac');

function openVideoModal(otomatik) {
  videoModalEl.hidden = false;
  introVideoEl.currentTime = 0;
  introVideoEl.muted = false;
  sesAcBtn.hidden = true;
  introVideoEl.play().catch(() => {
    if (!otomatik) return;
    introVideoEl.muted = true;
    sesAcBtn.hidden = false;
    introVideoEl.play().catch(() => {});
  });
}
function closeVideoModal() {
  videoModalEl.hidden = true;
  introVideoEl.pause();
  document.getElementById('tanitim').scrollIntoView({ behavior: 'smooth', block: 'center' });
}
sesAcBtn.addEventListener('click', () => { introVideoEl.muted = false; sesAcBtn.hidden = true; });
introVideoEl.addEventListener('volumechange', () => { if (!introVideoEl.muted) sesAcBtn.hidden = true; });
document.getElementById('watch-intro-btn').addEventListener('click', () => openVideoModal());
document.getElementById('video-kart').addEventListener('click', () => openVideoModal());
document.getElementById('video-modal-close').addEventListener('click', closeVideoModal);
document.getElementById('video-modal-backdrop').addEventListener('click', closeVideoModal);
introVideoEl.addEventListener('ended', () => setTimeout(closeVideoModal, 800));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !videoModalEl.hidden) closeVideoModal(); });
try {
  if (!sessionStorage.getItem('kodro_tanitim') && !location.hash) {
    sessionStorage.setItem('kodro_tanitim', '1');
    setTimeout(() => openVideoModal(true), 500);
  }
} catch (e) { /* depolama kapalıysa açılışta göstermeyiz */ }

// Kahraman bölümündeki sayılar, hazır sınıflardan hesaplanır
const hazir = Kodro.grades.filter((g) => g.ready);
// Sayılar sürekli değiştiği için rakam yerine kapsayıcı başlıklar
document.getElementById('hp-sayilar').innerHTML = [['🎒', 'Her yaşa kendi yolu'], ['🧩', 'Adım adım üniteler'], ['🔊', 'Sesli yönergeler'], ['🖱️', 'Fare ve Klavye Okulu'], ['🏅', 'Öğrenciye sertifika']].map(([i, a]) => `<span><b>${i}</b>${a}</span>`).join('');

// Ders kartlarındaki sahneler oyunla aynı karoları kullanıyor (js/game/tiles.js).
const karoUrl = (css) => css.slice(5, -2); // url("…") → …
document.querySelectorAll('[data-zemin]').forEach((el) => {
  el.style.backgroundImage = Kodro.Karo.doku(el.dataset.zemin);
});
document.querySelectorAll('[data-engel]').forEach((el) => { el.src = karoUrl(Kodro.Karo.engelAd(...el.dataset.engel.split('|'))); });
document.querySelectorAll('[data-cukur]').forEach((el) => { el.src = karoUrl(Kodro.Karo.cukur(el.dataset.cukur)); });

// 3. sınıf ünite kartları: bölüm sayısı ve (varsa) öğrencinin ilerlemesi
(function () {
  let bitenler = {};
  try { bitenler = (JSON.parse(localStorage.getItem('kodro_progress_v1')) || {}).completedLevels || {}; } catch (e) { bitenler = {}; }
  document.querySelectorAll('[data-say]').forEach((el) => {
    const ders = Kodro.lessons[el.dataset.say];
    if (!ders) return;
    const toplam = ders.order.length, biten = ders.order.filter((k) => bitenler[k]).length;
    el.innerHTML = biten ? `<i style="--oran:${Math.round((biten / toplam) * 100)}%"></i>${biten}/${toplam} bölüm` : `${toplam} bölüm`;
    if (biten === toplam) el.closest('a').classList.add('tamam');
    if (biten && biten < toplam) el.closest('a').querySelector('.hp-git').textContent = 'Devam et →';
  });
})();
