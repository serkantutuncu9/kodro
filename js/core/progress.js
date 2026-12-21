// progress.js
// Öğrenci ilerlemesini tarayıcının localStorage'ında saklar. Gerçek bir sunucu
// veritabanımız olmadığı için şimdilik bu — ama "kaldığı yerden devam etme"
// gerçekten çalışıyor (aynı tarayıcıda, sayfa kapatılıp açılsa bile kalıcı).
// İleride gerçek bir hesap sistemi kurarsak, sadece bu dosyanın içini
// değiştirmemiz yeterli olacak — main.js ve homepage.js hep aynı arayüzü
// (Kodro.Progress) kullanmaya devam edecek.

window.Kodro = window.Kodro || {};

const STORAGE_KEY = 'kodro_progress_v1';

function loadRaw() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function saveRaw(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    // localStorage kullanılamıyorsa (gizli sekme, izin kapalı vb.) sessizce yut —
    // uygulama yine çalışsın, sadece ilerleme hatırlanmaz.
  }
}

Kodro.Progress = {
  // Tüm kayıtlı ilerlemeyi tek seferde döndürür. Alanlar hep dolu (boş
  // obje/null olarak) geliyor, çağıran taraf hiç undefined kontrolü yapmak
  // zorunda kalmıyor.
  get() {
    const data = loadRaw();
    return {
      completedLevels: data.completedLevels || {},
      savedSolutions: data.savedSolutions || {},
      levelEfficiency: data.levelEfficiency || {},
      lastLessonId: data.lastLessonId || null,
      lastLevelId: data.lastLevelId || null,
      sonlar: data.sonlar || {}, // sınıf -> {ders, seviye}: her sınıfta kalınan yer
    };
  },

  markLevelCompleted(levelId, efficiency, xml) {
    const data = loadRaw();
    data.completedLevels = data.completedLevels || {};
    data.completedLevels[levelId] = true;
    if (xml) {
      data.savedSolutions = data.savedSolutions || {};
      data.savedSolutions[levelId] = xml;
    }
    if (efficiency) {
      data.levelEfficiency = data.levelEfficiency || {};
      data.levelEfficiency[levelId] = efficiency;
    }
    saveRaw(data);
  },

  setLastPosition(lessonId, levelId) {
    const data = loadRaw();
    const sinif = Kodro.sinifi && Kodro.sinifi(lessonId);
    if (sinif) data.sonlar = { ...data.sonlar, [sinif.grade]: { ders: lessonId, seviye: levelId } };
    data.lastLessonId = lessonId;
    data.lastLevelId = levelId;
    saveRaw(data);
  },
};
