// progress.js
// Öğrencinin ilerlemesini tarayıcının kendi depolama alanında (localStorage)
// kalıcı tutan paylaşılan modül. Hem anasayfa (index.html) hem oyun sayfası
// (oyun.html) bunu kullanır — biri kaydeder, diğeri okuyup renklendirir.
//
// ÖNEMLİ SINIR: Bu gerçek bir veritabanı değil, sadece bu tarayıcıya/cihaza
// özel bir kayıt. Öğrenci başka bir bilgisayardan girerse ilerlemesini
// göremez. Gerçek bir hesap sistemi (birden fazla cihazdan erişim) için
// sunucu tarafında bir veritabanı ve gerçek bir giriş sistemi gerekir —
// şu anki "Giriş Yap" butonu bilerek temsili/pasif bırakıldı.

window.Kodro = window.Kodro || {};

const STORAGE_KEY = 'kodro_progress_v1';

function loadRaw() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function saveRaw(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    // localStorage kapalı/dolu olabilir — sessizce yut, uygulama çalışmaya devam etsin.
  }
}

function getDefaultData() {
  return {
    completedLevels: {}, // levelId -> true
    levelEfficiency: {}, // levelId -> 'ok' | 'over'
    savedSolutions: {}, // levelId -> blok XML metni
    lastLessonId: null,
    lastLevelId: null,
  };
}

function getProgress() {
  return loadRaw() || getDefaultData();
}

function markLevelCompleted(levelId, efficiency, solutionXml) {
  const data = getProgress();
  data.completedLevels[levelId] = true;
  if (efficiency) data.levelEfficiency[levelId] = efficiency;
  if (solutionXml) data.savedSolutions[levelId] = solutionXml;
  saveRaw(data);
}

function setLastPosition(lessonId, levelId) {
  const data = getProgress();
  data.lastLessonId = lessonId;
  data.lastLevelId = levelId;
  saveRaw(data);
}

function resetAllProgress() {
  saveRaw(getDefaultData());
}

Kodro.Progress = {
  get: getProgress,
  markLevelCompleted,
  setLastPosition,
  resetAll: resetAllProgress,
};
