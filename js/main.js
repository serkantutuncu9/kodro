// main.js
// Level ekranının tüm parçalarını birbirine bağlayan giriş noktası.

const gridEl = document.getElementById('game-grid');
const gridWrapperEl = document.querySelector('.grid-wrapper');
const drawCanvasEl = document.getElementById('draw-canvas');
const charImg = document.getElementById('kodro-sprite');

let drawScene = null; // DrawSceneView örneği — sadece çizim modunda kuruluyor
let drawPuppet = null; // çizim derslerinde kanvasın üstünde duran ORBİ kuklası
const puppetGlowEl = document.getElementById('puppet-glow');
const sensorPingEl = document.getElementById('sensor-ping');
const runBtn = document.getElementById('run-btn');
const stepBtn = document.getElementById('step-btn');
const resetBtn = document.getElementById('reset-btn');
const statusEl = document.getElementById('status-text');
const levelButtonsEl = document.getElementById('level-buttons');
const collectProgressEl = document.getElementById('collect-progress');
const collectProgressCountEl = document.getElementById('collect-progress-count');
const collectProgressGoalEl = document.getElementById('collect-progress-goal');
let respawnTimerId = null; // yeniden-beliren eşyaların görsel yenilemesi için
const orbiAvatar = document.getElementById('orbi-avatar');
const orbiThought = document.getElementById('orbi-thought');
const orbiThoughtTextEl = document.getElementById('orbi-thought-text');
const orbiThoughtCloseBtn = document.getElementById('orbi-thought-close');
const missionDescEl = document.getElementById('mission-desc');
const codingToolbarTitleEl = document.getElementById('coding-toolbar-title');
const gorevEl = document.getElementById('gorev');
const gorevEtiketEl = document.getElementById('gorev-etiket');
const gorevKuklaEl = document.getElementById('gorev-kukla');

// Görev kutusu tek yerde iki iş görüyor: normalde görevi yazar; program
// bitince karakterin söylediği kısa süre onun yerinde görünür, sonra görev
// geri gelir (süre dolunca, blok değişince ya da sıfırlayınca).
let geriBildirimTimer = null;
function gorevYaz(etiket, metin, tur) {
  gorevEtiketEl.textContent = etiket;
  missionDescEl.textContent = metin;
  gorevEl.classList.remove('iyi', 'uyari', 'degisti');
  if (tur) gorevEl.classList.add(tur);
  void gorevEl.offsetWidth;
  gorevEl.classList.add('degisti');
  // Uzun görevler kutuya sığana kadar yazı küçülür
  let boy = 27;
  missionDescEl.style.fontSize = `${boy}px`;
  while (boy > 15 && missionDescEl.scrollHeight > missionDescEl.parentElement.clientHeight - gorevEtiketEl.offsetHeight + 1) missionDescEl.style.fontSize = `${--boy}px`;
}
function goreviGoster() {
  clearTimeout(geriBildirimTimer);
  geriBildirimTimer = null;
  gorevYaz(`GÖREV · S${LEVEL_ORDER.indexOf(currentLevel.id) + 1} ${currentLevel.title}`, currentLevel.instruction);
  gorevKukla('guiding');
}
function soyle(metin, iyi) {
  if (currentLevel && currentLevel.mode === 'oyun') Kodro.OyunSahne.bilgi(metin, iyi);
  clearTimeout(geriBildirimTimer);
  gorevYaz(`${narratorDisplayName()} DİYOR Kİ`, metin, iyi ? 'iyi' : 'uyari');
  geriBildirimTimer = setTimeout(goreviGoster, 12000);
  if (kucukMu()) Kodro.sesliOku(metin);
}
// Görev kutusundaki canlı karakter (göz kırpar, sallanır, sevinir)
function gorevKukla(poz) {
  const ad = `${getNarratorKey()}-${poz}`;
  if (gorevKuklaEl.dataset.ad === ad) return;
  gorevKuklaEl.dataset.ad = ad;
  gorevKuklaEl.innerHTML = Kodro.puppetSVG(getNarratorKey(), 'front', poz);
}
const winModalEl = document.getElementById('win-modal');
const winModalTitleEl = document.getElementById('win-modal-title');
const winStatBlocksEl = document.getElementById('win-stat-blocks');
const winStatTimeEl = document.getElementById('win-stat-time');
const codeToggleBtn = document.getElementById('code-toggle-btn');
const codeInlineWrap = document.getElementById('code-inline-wrap');
const codePanelContentEl = document.getElementById('code-panel-content');
const winNextBtn = document.getElementById('win-next-btn');
const winRetryBtn = document.getElementById('win-retry-btn');
const restartLevelBtn = document.getElementById('restart-level-btn');
const viewCodeBtn = document.getElementById('view-code-btn');
const codeViewModalEl = document.getElementById('code-view-modal');
const codeViewContentEl = document.getElementById('code-view-content');
const closeCodeViewBtn = document.getElementById('close-code-view-btn');
const variableWarningModalEl = document.getElementById('variable-warning-modal');
const variableWarningMessageEl = document.getElementById('variable-warning-message');
const variableWarningCloseBtn = document.getElementById('variable-warning-close-btn');
const askModalEl = document.getElementById('ask-modal');
const askModalQuestionEl = document.getElementById('ask-modal-question');
const askModalInputEl = document.getElementById('ask-modal-input');
const askModalErrorEl = document.getElementById('ask-modal-error');
const askModalSubmitBtn = document.getElementById('ask-modal-submit-btn');
const speedControlEl = document.getElementById('speed-control');
const speedSelectEl = document.getElementById('speed-select');
const yapbozEl = document.getElementById('yapboz-sahne');

const uniteBtn = document.getElementById('unite-btn');
const uniteListeEl = document.getElementById('unite-liste');
const tumBtn = document.getElementById('tum-btn');
const tumUnitelerEl = document.getElementById('tum-uniteler');
let LEVEL_ORDER = Kodro.levelOrder;

let engine, executor, character, workspace, currentLevel;
let lastResult = null; // { status, crashReason } — ORBİ bağlamsal ipucu için
let hasActiveRun = false; // geçerli bir program yüklü ve henüz bitmemiş mi?
let hintIndex = -1; // ORBİ'nin sırada hangi ipucunu göstereceği
// Kalıcı ilerleme kaydını (localStorage) okuyup Set/Map'lere dolduruyoruz —
// böylece öğrenci sayfayı kapatıp açtığında, hatta bu sekmeyi hiç kapatmadan
// bile, bu değişkenler hep gerçek kayıtlı veriyle senkron başlıyor.
const storedProgress = Kodro.Progress.get();
const completedLevels = new Set(Object.keys(storedProgress.completedLevels)); // başarıyla geçilen seviyelerin id'leri
const savedSolutions = new Map(Object.entries(storedProgress.savedSolutions)); // levelId -> çözüm bloklarının XML'i
const levelEfficiency = new Map(Object.entries(storedProgress.levelEfficiency)); // levelId -> 'ok' | 'over'
let solveStartTime = null; // ilk Çalıştır/Sonraki adım anında başlar, kazanınca süreyi hesaplamak için

function setControlsState(state) {
  // state: 'idle' | 'running' | 'stepping'
  if (state === 'idle') {
    runBtn.style.display = '';
    stepBtn.style.display = '';
    resetBtn.style.display = 'none';
  } else if (state === 'running') {
    runBtn.style.display = 'none';
    stepBtn.style.display = 'none';
  } else if (state === 'stepping') {
    runBtn.style.display = 'none';
    stepBtn.style.display = '';
  }
}

function getPuppetKey() {
  return currentLevel.character === 'orbi' ? 'orbi' : 'kodro';
}

function getNarratorKey() {
  return getPuppetKey() === 'orbi' ? 'kodro' : 'orbi';
}

function getPuppetName() {
  return getPuppetKey() === 'orbi' ? 'ORBİ' : 'KODRO';
}

function narratorDisplayName() {
  return getNarratorKey() === 'orbi' ? 'ORBİ' : 'KODRO';
}

function sizeGridToFit() {
  const style = getComputedStyle(gridWrapperEl);
  const padX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
  const padY = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
  const availW = gridWrapperEl.clientWidth - padX;
  const availH = gridWrapperEl.clientHeight - padY;
  const side = Math.max(0, Math.min(availW, availH));
  gridEl.style.width = `${side}px`;
  gridEl.style.height = `${side}px`;
}

// Ünite 3 (çizim modu) — kanvasın boyutunu sahnenin gerçek boyutuna göre
// ayarlar. Kanvas, sahne kartı ile aynı oranda (kare) sığıyor.
function sizeCanvasToFit() {
  // Ünite 7 - S9/S10: 360 kenara kadar çıkabilen dinamik şekiller için
  // normal (konteynere göre) boyutlandırma yerine SABİT bir çözünürlük
  // isteniyor. Bu, EKRANDA görünen boyutu değiştirmiyor (CSS zaten
  // max-width/max-height:100% ile küçültüp sığdırıyor) — sadece çizimin
  // İÇ koordinat sistemini büyütüyor, böylece şekil çok küçük kalmıyor.
  if (currentLevel && currentLevel.canvasSize) {
    if (drawScene) drawScene.resize(currentLevel.canvasSize, currentLevel.canvasSize);
    return;
  }
  const style = getComputedStyle(gridWrapperEl);
  const padX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
  const padY = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
  const availW = gridWrapperEl.clientWidth - padX;
  const availH = gridWrapperEl.clientHeight - padY;
  const side = Math.max(0, Math.min(availW, availH));
  if (drawScene) drawScene.resize(side, side);
}

function renderDrawScene(motion) {
  if (!drawScene || !engine) return;
  drawScene.render(engine.getState(), engine.path, motion);
}

// Bir adımın ekranda ne kadar sürede oynayacağı: adım aralığından biraz kısa,
// böylece hareket bir sonraki adıma tam yetişiyor. Çok hızlı modda 0 (anında).
function stepMotionMs() {
  const delay = executor ? executor.stepDelayMs : 450;
  if (delay < 40) return 0;
  // Izgarada: yürü + kısa duruş, ki her "ileri git" bloğu ayrı bir adım olarak
  // görülsün. Çizimde: çizgi kesintisiz aksın.
  return currentLevel.mode === 'draw' ? Math.min(delay * 0.92, 520) : Math.min(delay * 0.66, 900);
}

// Hız seçici iki modda da aynı, ama ızgarada bir adım = iki ayak + duruş
// olduğu için süreler daha uzun.
const GRID_STEP_MS = { 800: 1600, 450: 1050, 200: 600, 80: 300, 2: 110 };
function selectedStepDelay() {
  const v = Number(speedSelectEl.value);
  return currentLevel.mode === 'draw' ? v : GRID_STEP_MS[v] || 1050;
}
function gridStepFactor(cmd) {
  if (!cmd || currentLevel.mode === 'draw') return 1;
  return { sensor_check: 0.55, saga_don: 0.6, sola_don: 0.6, nesne_topla: 0.65 }[cmd.type] || 1;
}

// DrawSceneView her karede çağırıyor: kanvas koordinatını ekrana çevirip
// ORBİ kuklasını kaleminin ucu o noktaya gelecek şekilde yerleştiriyoruz.
function placeDrawPuppet(pose) {
  if (!drawPuppet) return;
  const scale = drawCanvasEl.clientWidth / drawCanvasEl.width;
  drawPuppet.placeAsPen({
    ...pose,
    x: drawCanvasEl.offsetLeft + pose.x * scale,
    y: drawCanvasEl.offsetTop + pose.y * scale,
    alan: {
      x0: drawCanvasEl.offsetLeft,
      y0: drawCanvasEl.offsetTop,
      x1: drawCanvasEl.offsetLeft + drawCanvasEl.clientWidth,
      y1: drawCanvasEl.offsetTop + drawCanvasEl.clientHeight,
    },
  }, Math.round(Math.max(52, drawCanvasEl.clientWidth * 0.19)));
}

function computeGridMetrics() {
  const gridRect = gridEl.getBoundingClientRect();
  const wrapperRect = gridWrapperEl.getBoundingClientRect();
  // Karolar arası boşluk ve kenar payı da hesaba katılıyor: karakter tam
  // olarak karonun kendisine hizalanır. cellPx: bir adımın uzunluğu,
  // karoPx: karonun görünen boyutu.
  const ilk = gridEl.firstElementChild.getBoundingClientRect();
  const son = gridEl.lastElementChild.getBoundingClientRect();
  const adim = (son.left - ilk.left) / (currentLevel.gridSize - 1) || gridRect.width;
  return {
    cellPx: adim,
    karoPx: ilk.width,
    offsetX: ilk.left - wrapperRect.left,
    offsetY: ilk.top - wrapperRect.top,
  };
}

function renderCharacter(state, motion) {
  character.render(state, computeGridMetrics(), motion);
}

// Bir sensör bloğu çalıştığında (mesafe, önünde-duvar-var-mı vb.) GridEngine
// bu fonksiyonu çağırıyor (bkz. grid-engine.js _pingSensor) — motor kendisi
// DOM bilmiyor, sadece bu isteğe bağlı kancayı tetikliyor. Biz de KODRO'nun
// baktığı yöne doğru, tam 1 hücre uzunluğunda neon mavi bir dalga gösteriyoruz.
const PING_ROTATION = { right: 0, down: 90, left: 180, up: 270 };
let pingAnimTimeoutId = null;
Kodro.onSensorPing = function (x, y, facing) {
  if (!currentLevel || currentLevel.mode === 'draw') return;
  const metrics = computeGridMetrics();
  const centerX = metrics.offsetX + x * metrics.cellPx + metrics.karoPx / 2;
  const centerY = metrics.offsetY + y * metrics.cellPx + metrics.karoPx / 2;
  const h = metrics.cellPx * 0.68;
  sensorPingEl.style.width = `${metrics.cellPx}px`;
  sensorPingEl.style.height = `${h}px`;
  sensorPingEl.style.left = `${centerX}px`;
  sensorPingEl.style.top = `${centerY - h / 2}px`;
  sensorPingEl.style.transform = `rotate(${PING_ROTATION[facing] || 0}deg)`;
  sensorPingEl.hidden = false;
  // Animasyonu her seferinde BAŞTAN oynatmak için sınıfı kaldırıp yeniden
  // eklemeden önce bir "reflow" zorluyoruz (aksi halde art arda hızlı
  // tetiklemelerde CSS animasyonu yeniden başlamaz — bump animasyonundaki
  // ile aynı teknik).
  sensorPingEl.classList.remove('playing');
  void sensorPingEl.offsetWidth;
  sensorPingEl.classList.add('playing');
  if (pingAnimTimeoutId) clearTimeout(pingAnimTimeoutId);
  pingAnimTimeoutId = setTimeout(() => { sensorPingEl.hidden = true; }, 700);
};

// "KODRO/ORBİ çalıştığında" bloğuna bağlı olmayan (boşta duran) bloklar hem
// çalışmamalı hem soluk görünmeli. İkisini BİRBİRİNDEN BAĞIMSIZ çözüyoruz:
// - Çalışmama garantisi: blockly-config.js artık sadece "başla" bloğunun bağlı
//   olduğu ağaçtan kod üretiyor (mimari garanti, Blockly'nin "disabled" API'sine
//   bağımlı değil).
// - Sayaç: burada da doğrudan "bağlı blok kümesi"nden hesaplıyoruz, Blockly'nin
//   isEnabled() durumunu OKUMUYORUZ — çünkü o API sürüme göre güvenilmez olabilir.
// - Soluk görünüm: en iyi çaba (best-effort) olarak Blockly'nin disabled
//   API'sini deniyoruz, ama bu başarısız olsa bile yukarıdaki ikisi etkilenmez.
function getStarterBlock() {
  return Kodro.findStarterBlock(workspace);
}

function getConnectedBlockIds() {
  const starter = getStarterBlock();
  const ids = new Set(starter ? starter.getDescendants(false).map((b) => b.id) : []);
  // Ünite 8: fonksiyon TANIMLARI (procedures_defnoreturn/defreturn) Blockly'nin
  // kendi tasarımı gereği "başla" bloğuna hiç bağlı DEĞİL — bağımsız, üstte
  // duran ayrı bloklar (tıpkı çağrılmayı bekleyen bir alet gibi). Bu yüzden
  // yukarıdaki "bağlı blok" mantığı onları YANLIŞLIKLA "kullanılmıyor/öksüz"
  // sanıp soluklaştırıyor ve devre dışı bırakıyordu — bu da blockToCode'un
  // devre dışı blokları ATLAMASI yüzünden fonksiyonun kod üretiminin TAMAMEN
  // kaybolmasına yol açıyordu ("ReferenceError: fonksiyon tanımlı değil").
  // Fonksiyon tanımlarını (ve İÇLERİNDEKİ her bloğu) her zaman "bağlı" sayarak
  // düzeltiyoruz — onlar zaten kullanılıyor sayılmalı, çağrılıp
  // çağrılmadığına bakılmaksızın.
  workspace.getAllBlocks(false).forEach((b) => {
    if (b.type === 'procedures_defnoreturn' || b.type === 'procedures_defreturn' || Kodro.OYUN_OLAY_TIPLERI.has(b.type)) {
      ids.add(b.id);
      b.getDescendants(false).forEach((d) => ids.add(d.id));
    }
  });
  return ids;
}

function setBlockActiveLook(block, active) {
  try {
    if (typeof block.setEnabled === 'function') block.setEnabled(active);
    else if (typeof block.setDisabled === 'function') block.setDisabled(!active);
  } catch (e) {
    // Blockly sürüm farkı olursa sessizce yut — sayaç ve çalıştırma bundan etkilenmez.
  }
}

function refreshBlockActivation() {
  const connectedIds = getConnectedBlockIds();
  workspace.getAllBlocks(false).forEach((b) => {
    const shouldBeActive = connectedIds.has(b.id);
    // Blok zaten doğru durumdaysa DOKUNMA — her alan değişikliğinde (örn.
    // renk seçiciyle renk seçmek) TÜM bloklarda gereksiz yere setEnabled()
    // çağırmak, o an açık olan bir alan düzenleyicisinin (widget) altındaki
    // bloğu yeniden çizip widget'ın referansını koparabiliyor; bu da renk
    // seçildikten sonra çalışma alanındaki blokların bir daha tıklanamaz
    // hale gelmesine yol açan asıl sebepti.
    if (typeof b.isEnabled === 'function' && b.isEnabled() === shouldBeActive) return;
    setBlockActiveLook(b, shouldBeActive);
  });
}

// Öğrencinin GERÇEKTEN kullandığı komut sayısı. Sayılmayanlar:
//   - "KODRO/ORBİ çalıştığında" başlangıç bloğu (zaten sahnede hazır),
//   - sayı baloncukları: "tekrarla [6] kere" tek bloktur, içindeki 6 ayrı
//     blok değil (Blockly onu teknik olarak ayrı blok tutuyor ve sayaç
//     bu yüzden hep 1 fazla gösteriyordu),
//   - seviyeyle hazır gelen fonksiyonun içi,
//   - boşta duran, hiçbir yere bağlı olmayan bloklar.
const SAYILMAYAN_BLOKLAR = new Set(['math_number', 'kodro_basla', 'orbi_basla', ...Kodro.OYUN_OLAY_TIPLERI]);
function countActiveBlocks() {
  const starter = getStarterBlock();
  const ids = currentLevel.auxiliaryXml
    ? new Set(starter ? starter.getDescendants(false).map((b) => b.id) : [])
    : getConnectedBlockIds();
  return workspace.getAllBlocks(false).filter((b) => ids.has(b.id) && !SAYILMAYAN_BLOKLAR.has(b.type)).length;
}

// Hedef hamle sayısı tanımlı seviyelerde araç çubuğunda "X / Y hamle" gösterir.
// Sert bir sınır değil — sadece verimlilik göstergesi: hedefte ya da altındaysa
// yeşil, üzerindeyse sarı. Sadece "başla" bloğuna bağlı (aktif) bloklar sayılır.
function updateBlockCounter() {
  const kisaDugme = document.getElementById('kisa-yol-dugme');
  kisaDugme.hidden = true;
  if (!currentLevel.targetBlocks) {
    codingToolbarTitleEl.textContent = 'Kodlama Alanı';
    codingToolbarTitleEl.classList.remove('count-ok', 'count-over');
    return;
  }
  const used = countActiveBlocks();
  const target = currentLevel.targetBlocks;
  codingToolbarTitleEl.textContent = `${used} / ${target} hamle`;
  codingToolbarTitleEl.classList.toggle('count-ok', used <= target);
  codingToolbarTitleEl.classList.toggle('count-over', used > target);
  // Bölümü bitirip fazla hamle kullanan öğrenci kısa yolu sahnede görebilir
  kisaDugme.hidden = !(currentLevel.enKisa && used > target && completedLevels.has(currentLevel.id));
}

function kisaYoluGoster() {
  if (!currentLevel.enKisa || !completedLevels.has(currentLevel.id)) return;
  cancelPendingWinModal();
  winModalEl.hidden = true;
  resetBtn.click();
  Kodro.KisaYol.goster({ level: currentLevel, sarici: gridWrapperEl, olcu: computeGridMetrics, pano: document.getElementById('kisa-yol-pano'), oku: (m) => soyle(m, true) });
}
document.getElementById('kisa-yol-dugme').addEventListener('click', kisaYoluGoster);

function setStatus(text) {
  statusEl.textContent = text;
}

function loadLevel(levelKey, useSaved = true) {
  // Önceki seviyeye ait çalışan timer/generator'ı HEMEN durdur.
  // Bu yapılmazsa eski executor aralık zamanlayıcısı yeni seviyenin
  // currentLevel'ına onFinish() üretebilir — yeni seviye yanlışlıkla
  // tamamlanmış sayılır.
  levelKey = acikSeviye(levelKey);
  if (Kodro.KisaYol) Kodro.KisaYol.kapat();
  if (executor) executor.destroy();
  Kodro.Hayalet.sil();
  cancelPendingWinModal();
  gridWrapperEl.querySelectorAll('.collect-pop').forEach((el) => el.remove());

  currentLevel = Kodro.levels[levelKey];
  lastResult = null;
  hasActiveRun = false;
  hintIndex = -1;
  sensorPingEl.hidden = true;
  sensorPingEl.classList.remove('playing');
  Kodro.Progress.setLastPosition(Kodro.activeLessonId, levelKey);

  solveStartTime = null;
  winModalEl.hidden = true;
  codeInlineWrap.classList.remove('expanded');
  codeToggleBtn.classList.remove('expanded');
  codeViewModalEl.hidden = true;
  variableWarningModalEl.hidden = true;
  askModalEl.hidden = true;

  document.title = `Kodro · ${uniteAdi(Kodro.activeLessonId)}`;
  goreviGoster();
  hideOrbiThought();
  updateLevelButtons(levelKey);

  // Toplam-toplama hedefi olan seviyeler (örn. "30 çip topla") için ilerleme
  // rozetini göster/gizle ve sıfırla.
  collectProgressEl.hidden = !currentLevel.collectGoal;
  if (currentLevel.collectGoal) {
    collectProgressCountEl.textContent = '0';
    collectProgressGoalEl.textContent = String(currentLevel.collectGoal);
  }
  // Önceki seviyeden kalan yeniden-belirme zamanlayıcısını temizle — her
  // seviye kendi zamanlayıcısını kurar (respawnMs varsa).
  if (respawnTimerId) { clearInterval(respawnTimerId); respawnTimerId = null; }

  // Kodro'nun görsel HTML öğesi seviyeler arasında yeniden kullanılıyor —
  // önceki seviyeden kalan kaybolma/çarpma/animasyon izlerini temizleyip
  // her yeni seviyeyi tertemiz bir görsel durumla başlatıyoruz.
  if (character) character.destroy();
  if (drawPuppet) drawPuppet.destroy();
  puppetGlowEl.classList.remove('kodro-hidden');

  const yapbozMu = currentLevel.mode === 'yapboz';
  document.body.dataset.sinif = aktifSinif().grade;
  document.body.classList.toggle('yapboz-modu', yapbozMu);
  document.getElementById('anlatim-btn').hidden = !Kodro.anlatimlar[Kodro.activeLessonId];
  yapbozEl.hidden = !yapbozMu;
  if (kucukMu()) { sonHamle = Date.now(); setTimeout(() => { if (currentLevel.id === levelKey) Kodro.sesliOku(currentLevel.instruction); }, 700); }
  const oyunMu = currentLevel.mode === 'oyun';
  document.body.classList.toggle('oyun-modu', oyunMu);
  if (oyunMu) { Kodro.OlayDers.kapat(); document.body.classList.remove('olay-modu'); oyunKur(useSaved); return; }
  Kodro.OyunSahne.gizle();
  Kodro.OlayDers.kapat();
  const olayMi = currentLevel.mode === 'olay'; // 1. sınıf Ünite 9 (js/olay.js)
  document.body.classList.toggle('olay-modu', olayMi);
  if (yapbozMu) { yapbozKur(); return; }
  if (olayMi) { Kodro.OlayDers.kur(useSaved ? savedSolutions.get(levelKey) : null); return; }

  const isDrawMode = currentLevel.mode === 'draw';
  gridEl.hidden = isDrawMode;
  drawCanvasEl.hidden = !isDrawMode;
  puppetGlowEl.hidden = true; // çizim modunda ORBİ'nin parlaklığı kanvasın kendi çiziminde
  speedControlEl.hidden = false;

  if (isDrawMode) {
    if (!drawScene) drawScene = new Kodro.DrawSceneView(drawCanvasEl, placeDrawPuppet);
    sizeCanvasToFit(); // önce gerçek kanvas boyutunu belirliyoruz
    const canvasSize = drawCanvasEl.width;
    const startX = canvasSize * (currentLevel.startXFrac ?? 0.5);
    const startY = canvasSize * (currentLevel.startYFrac ?? 0.6);
    const startHeading = currentLevel.startHeading || 0;
    engine = new Kodro.DrawEngine({ startX, startY, startHeading, defaultColor: currentLevel.defaultColor });
    drawScene.setPaperTileMode(currentLevel.paperTile || null);
    character = null;
    drawPuppet = new Kodro.CharacterView(charImg, 'orbi');
    drawScene.setTarget(currentLevel.ghostProgram, startX, startY, startHeading, currentLevel.showGhost);
    drawScene.setStaticShapes(
      currentLevel.buildStaticShapes ? currentLevel.buildStaticShapes(startX, startY) : []
    );
    renderDrawScene();
    drawScene.startBobbing();
  } else {
    if (drawScene) drawScene.stopBobbing();
    drawPuppet = null;
    engine = new Kodro.GridEngine(currentLevel);
    const isOrbi = getPuppetKey() === 'orbi';
    const showGlow = isOrbi || currentLevel.theme === 'cave'; // mağarada KODRO'nun feneri gibi
    puppetGlowEl.hidden = !showGlow;
    puppetGlowEl.classList.toggle('glow-warm', currentLevel.theme === 'cave');
    character = new Kodro.CharacterView(charImg, getPuppetKey(), showGlow ? puppetGlowEl : null);
    buildGrid(currentLevel);
    sizeGridToFit();
    renderCharacter(engine.getState());
    cizimHazirla();

    // respawnMs olan seviyelerde, toplanan bir eşyanın ekranda ne zaman
    // tekrar belireceği program yürütmesinden BAĞIMSIZ (gerçek saat) —
    // bu yüzden düzenli aralıklarla kontrol edip görünürlüğü güncelliyoruz.
    if (currentLevel.respawnMs) {
      respawnTimerId = setInterval(() => refreshRespawnableItems(), 250);
    }
  }

  if (workspace) workspace.dispose();
  Kodro.blokGorunumu = currentLevel.ikonlu ? 'ikon' : 'yazi';
  Kodro.tekrarVarsayilan = currentLevel.tekrarVarsayilan;
  Kodro.registerCustomBlocks();
  const savedXml = useSaved ? savedSolutions.get(levelKey) : null;
  workspace = Kodro.initBlocklyWorkspace(
    'blockly-div',
    currentLevel.allowedBlocks,
    currentLevel.maxBlocks,
    currentLevel.character || 'kodro',
    savedXml,
    currentLevel.lockedXml,
    currentLevel.auxiliaryXml,
    { olcek: currentLevel.ikonlu ? Math.max(1, Math.min(currentLevel.olcek, document.getElementById('blockly-div').clientHeight / (cozumBoyu(currentLevel.cozum) * 47 + 130))) : currentLevel.olcek, enCok: currentLevel.enCok }
  );
  workspace.addChangeListener((event) => {
    refreshBlockActivation();
    if (event && !event.isUiEvent) Kodro.tekrarlariSigdir(workspace);
    updateBlockCounter();
    runBtn.classList.toggle('hazir', countActiveBlocks() > 0);
    // Öğrenci düzeltmeye başladıysa görev yazısı geri gelsin
    if (geriBildirimTimer && event && (event.type === 'create' || event.type === 'move' || event.type === 'change')) goreviGoster();
    // Öğrenci bir bloğu yerine taktığında karakter başıyla onaylıyor.
    if (event && event.type === 'move' && event.newParentId && !event.oldParentId && !executor.isRunning) {
      const puppet = character || drawPuppet;
      if (puppet) puppet.nod();
    }
  });
  refreshBlockActivation();
  updateBlockCounter();

  executor = new Kodro.Executor(engine, {
    onStep: (state, cmdIndex, result, cmd) => {
      if (isDrawMode) {
        // Ünite 7 - S9/S10: "sor ve bekle" — programı burada DURDURUYORUZ
        // (executor.pause() zamanlayıcıyı hemen durdurur, bir sonraki adım
        // otomatik ilerlemez) ve öğrenciye soru modalını gösteriyoruz.
        // Modal cevaplanınca engine.answer set edilip executor.play() ile
        // KALDIĞI YERDEN devam ediyor — generator instance'ı hiç sıfırlanmıyor.
        if (cmd && cmd.type === 'sor_bekle') {
          executor.pause();
          runBtn.textContent = '▶ Çalıştır';
          showAskModal(cmd.question);
          return;
        }
        const turn = cmd.type === 'saga_don_derece' ? cmd.value : cmd.type === 'sola_don_derece' ? -cmd.value : 0;
        renderDrawScene({ ms: stepMotionMs(), turn, drawing: cmd.type === 'ileri_ciz' });
        // Ultra hızlı modda (çok düşük stepDelayMs) saniyede yüzlerce adım
        // çalışıyor — her birinde ses çalmaya kalkmak hem kulak tırmalayıcı
        // hem de performans açısından gereksiz. Belirli bir hızın altında
        // sesi tamamen atlıyoruz.
        if (cmd.type === 'ileri_ciz' && executor.stepDelayMs >= 15) Kodro.Sound.laser(executor.stepDelayMs / 1000);
        return;
      }

      // Sensör ping: doğru yönde göster (sağ/sol sensör farklı yön)
      if (cmd && cmd.type === 'sensor_check') {
        const rightOf = { up: 'right', right: 'down', down: 'left', left: 'up' };
        const leftOf  = { up: 'left',  left: 'down',  down: 'right', right: 'up' };
        let pingFacing = state.facing;
        if (cmd.sensor === 'sag') pingFacing = rightOf[state.facing];
        if (cmd.sensor === 'sol') pingFacing = leftOf[state.facing];
        Kodro.onSensorPing(state.x, state.y, pingFacing);
        return;
      }

      if (cmd && (cmd.type === 'saga_don' || cmd.type === 'sola_don')) Kodro.Sound.turn();
      if (cmd && (cmd.type === 'kalem' || cmd.type === 'renk')) { Kodro.Sound.turn(); if (character) character.nod(); cizimKalemGoster(); return; }
      renderCharacter(state, { moveMs: stepMotionMs(), reverse: !!cmd && cmd.type === 'geri_git' });
      if (currentLevel.cizim && result && result.cizgi) cizimEkle(result.cizgi, stepMotionMs());
      if (currentLevel.yigin) yiginUstu(state.x, state.y, character ? character.untilArrival() : 0);
      if (result && (result.itemCollected || (cmd && (cmd.type === 'nesne_topla' || cmd.type === 'topla') && result.success))) character.collect();
      if (result && result.itemCollected) {
        const itemCellEl = gridEl.querySelector(`.grid-cell.item[data-item-id="${result.itemCollected}"]`);
        if (itemCellEl && !itemCellEl.classList.contains('collected')) {
          popCollected(itemCellEl, true);
          itemCellEl.classList.add('collected');
          Kodro.Sound.collect(character.untilArrival() / 1000);
        }
        if (currentLevel.collectGoal) {
          collectProgressCountEl.textContent = String(state.totalCollected);
        }
      }
      if (cmd && cmd.type === 'topla' && result.success && currentLevel.yigin) {
        const hucre = gridEl.querySelector(`.grid-cell.item[data-item-id="${result.itemId}"]`);
        if (hucre) { Kodro.Karo.yiginAl(hucre, gridWrapperEl, character ? Math.round(character.untilArrival()) : 0); if (result.remaining <= 0) hucre.classList.add('collected'); }
        Kodro.Sound.collect();
        if (currentLevel.collectGoal) collectProgressCountEl.textContent = String(state.totalCollected);
      } else if (cmd && (cmd.type === 'nesne_topla' || cmd.type === 'topla') && result.success) {
        const itemCellEl = gridEl.querySelector(`.grid-cell.item[data-item-id="${result.itemId}"]`);
        const badge = itemCellEl ? itemCellEl.querySelector('.item-count-badge') : null;
        if (badge) {
          badge.textContent = String(result.remaining);
        }
        if (itemCellEl) popCollected(itemCellEl, true);
        if (itemCellEl && result.remaining <= 0) itemCellEl.classList.add('collected');
        if (currentLevel.collectGoal) {
          collectProgressCountEl.textContent = String(state.totalCollected);
        }
        Kodro.Sound.collect();
      }
      if (!cmd || !['ileri_git', 'geri_git', 'git_yon'].includes(cmd.type)) return;
      if (result.fell) {
        Kodro.Sound.step(getPuppetKey(), stepMotionMs());
      } else if (result.success) {
        Kodro.Sound.step(getPuppetKey(), stepMotionMs());
      } else if (result.bounced) {
        Kodro.Sound.crash();
        character.bump(cmd.type === 'geri_git');
      }
    },
    onFinish: (status, crashReason) => onProgramFinished(status, crashReason),
    stepFactor: gridStepFactor,
  });
  executor.setSpeed(selectedStepDelay());

  setStatus('Blokları dizip "Çalıştır"a bas');
  runBtn.textContent = '▶ Çalıştır';
  setControlsState('idle');
}

// respawnMs olan seviylerde: her eşya hücresinin görünürlüğünü, motorun
// gerçek-zaman durumuna (itemState[id].collectedAt) bakarak günceller.
// Program çalışmıyorken (duraklatılmış/bitmiş) bile eşyalar zamanı gelince
// görsel olarak geri gelsin diye düzenli çağrılıyor (bkz. respawnTimerId).
function refreshRespawnableItems() {
  if (!engine || !currentLevel || !currentLevel.respawnMs) return;
  const cells = gridEl.querySelectorAll('.grid-cell.item[data-item-id]');
  cells.forEach((cell) => {
    const id = cell.dataset.itemId;
    const state = engine.itemState[id];
    if (!state || state.collectedAt === null) {
      cell.classList.remove('collected');
      return;
    }
    const elapsed = Date.now() - state.collectedAt;
    const stillHidden = elapsed < currentLevel.respawnMs;
    cell.classList.toggle('collected', stillHidden);
  });
}

// ---------------------------------------------------------------------------
// 1. sınıf çizim (Ünite 5): ızgaranın üstünde bir SVG katmanı. Hedef şekil
// kesik çizgiyle, ORBİ'nin çizdiği çizgiler parlayan renkle görünür. Çizgiler
// karo ortalarından geçer; konumlar her çizimde hücrelerden ölçülür (yeniden
// boyutlanınca da doğru kalsın diye).
let cizimSvg = null;
const SVG_NS = 'http://www.w3.org/2000/svg';
function cizimHazirla() {
  if (cizimSvg) { cizimSvg.remove(); cizimSvg = null; }
  if (!currentLevel || !currentLevel.cizim) return;
  cizimSvg = document.createElementNS(SVG_NS, 'svg');
  cizimSvg.setAttribute('class', 'cizim-katman');
  gridWrapperEl.appendChild(cizimSvg);
  cizimCiz();
}
function cizimMerkez(x, y) {
  const c = gridEl.children[y * currentLevel.gridSize + x], r = c.getBoundingClientRect(), w = gridWrapperEl.getBoundingClientRect();
  return { x: r.left - w.left + r.width / 2, y: r.top - w.top + r.height / 2, k: r.width };
}
function cizimCizgi(p, sinif, renk, gen) {
  const a = cizimMerkez(p.x1, p.y1), b = cizimMerkez(p.x2, p.y2), l = document.createElementNS(SVG_NS, 'line');
  l.setAttribute('x1', a.x); l.setAttribute('y1', a.y); l.setAttribute('x2', b.x); l.setAttribute('y2', b.y);
  l.setAttribute('class', sinif); l.style.stroke = renk; l.style.strokeWidth = `${a.k * gen}px`;
  l.dataset.anahtar = Kodro.GridEngine.parcaAnahtar(p);
  return l;
}
function cizimCiz() {
  if (!cizimSvg) return;
  cizimSvg.innerHTML = '';
  const { hedef, renkli } = currentLevel.cizim, k = cizimMerkez(0, 0).k;
  const g = (ad) => { const e = document.createElementNS(SVG_NS, 'g'); e.setAttribute('class', ad); cizimSvg.appendChild(e); return e; };
  const hg = g('cizim-hedef'), ng = g('cizim-nokta'); g('cizim-cizilen');
  hedef.forEach((p) => {
    hg.appendChild(cizimCizgi(p, 'hedef-alt', 'rgba(12,18,48,.55)', 0.2));
    const l = cizimCizgi(p, 'hedef', renkli ? p.renk : '#ffffff', 0.12);
    l.style.strokeDasharray = `${k * 0.14} ${k * 0.12}`;
    hg.appendChild(l);
  });
  // Köşe ve uç noktaları: çocuk kareleri sayabilsin
  const noktalar = new Set(); hedef.forEach((p) => { noktalar.add(`${p.x1},${p.y1}`); noktalar.add(`${p.x2},${p.y2}`); });
  noktalar.forEach((n) => { const [x, y] = n.split(',').map(Number), m = cizimMerkez(x, y), c = document.createElementNS(SVG_NS, 'circle'); c.setAttribute('cx', m.x); c.setAttribute('cy', m.y); c.setAttribute('r', k * 0.08); ng.appendChild(c); });
  (engine && engine.cizgiler ? engine.cizgiler : []).forEach((p) => cizimEkle(p, 0));
}
function cizimEkle(p, ms) {
  if (!cizimSvg) return;
  const l = cizimCizgi(p, 'cizilen', p.renk, 0.17), uz = Math.hypot(l.x2.baseVal.value - l.x1.baseVal.value, l.y2.baseVal.value - l.y1.baseVal.value);
  l.style.setProperty('--parilti', p.renk);
  if (ms > 0) {
    l.style.strokeDasharray = `${uz} ${uz}`; l.style.strokeDashoffset = `${uz}`;
    l.style.transition = `stroke-dashoffset ${ms}ms linear`;
    requestAnimationFrame(() => requestAnimationFrame(() => { l.style.strokeDashoffset = '0'; }));
  }
  cizimSvg.querySelector('.cizim-cizilen').appendChild(l);
  if (ms > 0 && Kodro.Sound.laser) Kodro.Sound.laser(Math.min(0.4, ms / 1000));
}
// Kalem ya da renk değişince ORBİ'nin üstünde küçük bir simge belirir
function cizimKalemGoster() {
  if (!engine || !engine.cizim) return;
  const m = cizimMerkez(engine.x, engine.y), e = document.createElement('img');
  e.className = 'cizim-kalem-ipucu';
  e.src = engine.kalem ? Kodro.cizSimgesi : Kodro.atlaSimgesi;
  if (engine.kalem && engine.renk) e.style.background = engine.renk;
  e.style.left = `${m.x}px`; e.style.top = `${m.y - m.k * 0.7}px`; e.style.width = e.style.height = `${m.k * 0.5}px`;
  gridWrapperEl.appendChild(e);
  setTimeout(() => e.remove(), 900);
}
function cizimSonucGoster(f) {
  if (!cizimSvg) return;
  f.eksik.forEach((a) => cizimSvg.querySelectorAll(`.hedef[data-anahtar="${a}"]`).forEach((l) => l.classList.add('eksik')));
  f.fazla.forEach((a) => cizimSvg.querySelectorAll(`.cizilen[data-anahtar="${a}"]`).forEach((l) => l.classList.add('hatali')));
  f.renk.forEach((a) => cizimSvg.querySelectorAll(`.cizilen[data-anahtar="${a}"]`).forEach((l) => l.classList.add('renk-hatali')));
}
if (window.ResizeObserver) new ResizeObserver(() => { if (cizimSvg) requestAnimationFrame(cizimCiz); }).observe(gridEl);

// Okul öncesi yığınları: karakterin durduğu karodaki taşlar ayak ucuna dizilir
let yiginZaman = null;
function yiginUstu(x, y, bekle = 0) {
  clearTimeout(yiginZaman);
  yiginZaman = setTimeout(() => {
    gridEl.querySelectorAll('.grid-cell.yigin').forEach((c) => c.classList.remove('ustunde'));
    if (x == null) return;
    const c = gridEl.children[y * currentLevel.gridSize + x];
    if (c && c.classList.contains('yigin')) c.classList.add('ustunde');
  }, Math.max(0, bekle * 0.6));
}

// Sıfırlama noktalarında (Sıfırla / yeniden Çalıştır) hem "collected"
// görselini hem de yığın sayı rozetlerini seviyenin ORİJİNAL değerlerine döndürür.
function resetItemBadges() {
  gridWrapperEl.querySelectorAll('.collect-pop').forEach((el) => el.remove());
  const goalCell = gridEl.querySelector('.grid-cell.goal');
  if (goalCell) goalCell.classList.remove('collected');
  gridEl.querySelectorAll('.grid-cell.item').forEach((cell) => {
    cell.classList.remove('collected');
    if (currentLevel.yigin) { const it = (currentLevel.items || []).find((q) => q.id === cell.dataset.itemId); Kodro.Karo.yiginCiz(cell, cell.dataset.itemType, it ? it.count || 1 : 1); }
    cell.classList.remove('ustunde');
    const badge = cell.querySelector('.item-count-badge');
    if (badge) {
      const item = (currentLevel.items || []).find((it) => it.id === cell.dataset.itemId);
      badge.textContent = String(item ? item.count : 0);
    }
  });
}

// Alınan nesnenin kopyasını karakterin üstünde uçurur — karakter hücreyi
// örttüğü için, nesnenin alındığı ancak böyle net görülüyor.
function popCollected(cellEl, showCount) {
  // Nesne, karakter hücreye vardığı anda havalansın.
  const wait = character ? character.untilArrival() * 0.8 : 0;
  gridWrapperEl.style.setProperty('--varis', `${Math.round(wait)}ms`);
  const image = getComputedStyle(cellEl, '::after').backgroundImage;
  if (!image || image === 'none') return;
  const cell = cellEl.getBoundingClientRect();
  const wrap = gridWrapperEl.getBoundingClientRect();
  const size = cell.width * 0.85;
  const pop = document.createElement('div');
  pop.className = showCount ? 'collect-pop' : 'collect-pop no-count';
  pop.style.backgroundImage = image;
  pop.style.width = `${size}px`;
  pop.style.height = `${size}px`;
  pop.style.left = `${cell.left - wrap.left + (cell.width - size) / 2}px`;
  pop.style.top = `${cell.top - wrap.top + (cell.height - size) / 2}px`;
  gridWrapperEl.appendChild(pop);
  setTimeout(() => pop.remove(), 850 + wait);
}

// Izgara seviyelerinde kazanma penceresi, son nesnenin toplanışı görülsün
// diye kısa bir süre bekler. Seviye değişir/sıfırlanırsa iptal edilir.
let winModalTimerId = null;
const WIN_MODAL_DELAY_MS = 2000;
function cancelPendingWinModal() {
  clearTimeout(winModalTimerId);
  winModalTimerId = null;
}

function buildGrid(level) {
  gridEl.innerHTML = '';
  gridEl.className = `theme-${level.theme || 'grass'}`;
  const dunya = Kodro.Karo.dunya(level, Kodro.activeLessonId, LEVEL_ORDER.indexOf(level.id), LEVEL_ORDER.length);
  const yogun = (level.obstacles || []).length > 18; // labirent: duvarlar tek tip olsun ki yol okunsun
  const yuzen = Kodro.Karo.yuzen(dunya);
  gridEl.style.background = yuzen ? '' : Kodro.Karo.ara(dunya);
  gridEl.classList.toggle('dunya-yuzen', yuzen);
  gridEl.classList.toggle('dunya-gol', dunya === 'gol');
  gridEl.classList.toggle('dunya-uzayyolu', dunya === 'uzayyolu');
  gridEl.style.gridTemplateColumns = `repeat(${level.gridSize}, 1fr)`;
  gridEl.style.gridTemplateRows = `repeat(${level.gridSize}, 1fr)`;

  for (let y = 0; y < level.gridSize; y++) {
    for (let x = 0; x < level.gridSize; x++) {
      const cell = document.createElement('div');
      cell.className = 'grid-cell';
      const obstacle = (level.obstacles || []).find((o) => o.x === x && o.y === y);
      const isGoal = level.goal.x === x && level.goal.y === y;
      if (obstacle) {
        if (obstacle.type === 'pit' && (obstacle.kind === 'su' || obstacle.kind === 'bosluk')) {
          cell.classList.add('su');
        } else if (obstacle.type === 'pit' && obstacle.kind === 'kirik') {
          cell.classList.add('kirik');
        } else if (obstacle.type === 'pit') {
          cell.classList.add('pit');
          cell.style.setProperty('--resim', Kodro.Karo.cukur(dunya));
        } else {
          const engel = Kodro.Karo.engel(dunya, x, y, yogun);
          cell.classList.add('obstacle');
          cell.classList.toggle('blok', engel.blok);
          cell.style.setProperty('--resim', engel.resim);
        }
      }
      if (isGoal) {
        cell.classList.add('goal');
        if (level.gem) cell.classList.add(`gem-${level.gem}`);
        if (level.goalItemType) cell.dataset.goalType = level.goalItemType;
      }
      const item = (level.items || []).find((it) => it.x === x && it.y === y);
      if (item) {
        cell.classList.add('item');
        cell.dataset.itemType = item.type;
        cell.dataset.itemId = item.id;
        if (level.yigin) { cell.classList.add('yigin'); Kodro.Karo.yiginCiz(cell, item.type, item.count || 1); }
        if (level.stackedItems && item.count) {
          const badge = document.createElement('span');
          badge.className = 'item-count-badge';
          badge.textContent = String(item.count);
          cell.appendChild(badge);
        }
      }
      const baslangic = level.start && level.start.x === x && level.start.y === y;
      const tur = obstacle && obstacle.kind;
      if (yuzen) cell.style.setProperty('--d', `${((x * 7 + y * 13) % 17) * 0.31}s`);
      cell.style.backgroundImage = tur === 'su' ? Kodro.Karo.su(x, y) : tur === 'bosluk' ? Kodro.Karo.bosluk(x, y) : tur === 'kirik' ? Kodro.Karo.kirik(x, y, dunya) : Kodro.Karo.zemin(dunya, x, y, !obstacle && !item && !isGoal && !baslangic);
      gridEl.appendChild(cell);
    }
  }
}

const aktifSinif = () => Kodro.sinifi(Kodro.activeLessonId);
const uniteNo = (id) => Kodro.sinifi(id).lessonIds.indexOf(id) + 1;
const uniteKonu = (id) => Kodro.lessons[id].title.replace(/^Ünite \d+: /, '');
const uniteAdi = (id) => `Ünite ${uniteNo(id)}: ${uniteKonu(id)}`;
const bitenSayisi = (id) => Kodro.lessons[id].order.filter((k) => completedLevels.has(k)).length;

// Bölüm düğmesinin durum rengi: yeşil hedef hamlede, sarı fazla hamleyle,
// mavi hamle hedefi olmayan bölüm.
function durumSinifi(key) {
  if (!completedLevels.has(key)) return '';
  return { ok: 'completed-ok', over: 'completed-over' }[levelEfficiency.get(key)] || 'completed';
}

function buildLessonTabs() {
  document.getElementById('unite-no').textContent = `Ünite ${uniteNo(Kodro.activeLessonId)}`;
  document.getElementById('unite-ad').textContent = uniteKonu(Kodro.activeLessonId);
}

// Logonun yanındaki menü: yalnız ünite adları ve ne kadarının bittiği
function uniteListesiKur() {
  uniteListeEl.innerHTML = '';
  const bas = document.createElement('a');
  bas.className = 'unite-sinif';
  bas.href = `./sinif.html?sinif=${aktifSinif().grade}`;
  bas.innerHTML = `<b>${aktifSinif().label}</b><span>Sınıf sayfası →</span>`;
  uniteListeEl.appendChild(bas);
  aktifSinif().lessonIds.forEach((id) => {
    const n = bitenSayisi(id), t = Kodro.lessons[id].order.length;
    const btn = document.createElement('button');
    btn.className = `unite-satir${id === Kodro.activeLessonId ? ' active' : ''}`;
    btn.innerHTML = `<b>${uniteNo(id)}</b><span>${uniteKonu(id)}</span><em>${n === t ? '✓' : `${n}/${t}`}</em><i style="--oran:${n / t}"></i>`;
    btn.addEventListener('click', () => { menuleriKapat(); switchLesson(id); });
    uniteListeEl.appendChild(btn);
  });
}

// En sağdaki üçgen: bütün üniteler ve bölümleri, durum renkleriyle
function tumUniteleriKur() {
  tumUnitelerEl.innerHTML = '';
  aktifSinif().lessonIds.forEach((id) => {
    const kart = document.createElement('div');
    kart.className = `unite-kart${id === Kodro.activeLessonId ? ' active' : ''}`;
    kart.innerHTML = `<h3><b>Ünite ${uniteNo(id)}</b> ${uniteKonu(id)}</h3><div></div>`;
    Kodro.lessons[id].order.forEach((key, i) => {
      const btn = document.createElement('button');
      const kilit = kilitliMi(key, Kodro.lessons[id].order, Kodro.lessons[id].levels);
      btn.textContent = kilit ? `🔒 S${i + 1}` : `S${i + 1}`;
      btn.title = kilit ? `Önce S${i} bölümünü bitir` : Kodro.lessons[id].levels[key].title;
      btn.className = key === currentLevel.id ? 'active' : kilit ? 'kilitli' : durumSinifi(key);
      btn.disabled = kilit;
      btn.addEventListener('click', () => {
        menuleriKapat();
        if (id === Kodro.activeLessonId) goToLevel(key);
        else Kodro.logoGecisi(() => openLesson(id, key), maybeShowAnlatim);
      });
      kart.lastElementChild.appendChild(btn);
    });
    tumUnitelerEl.appendChild(kart);
  });
}

const MENULER = [[uniteBtn, uniteListeEl, uniteListesiKur], [tumBtn, tumUnitelerEl, tumUniteleriKur]];
function menuleriKapat() {
  MENULER.forEach(([btn, el]) => { el.hidden = true; btn.setAttribute('aria-expanded', 'false'); });
}
MENULER.forEach(([btn, el, kur]) => btn.addEventListener('click', () => {
  const ac = el.hidden;
  menuleriKapat();
  if (!ac) return;
  kur();
  el.hidden = false;
  btn.setAttribute('aria-expanded', 'true');
}));
// Blockly alanı olayı yuttuğu için yakalama evresinde dinliyoruz
document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.acilir, .unite-btn, .tum-btn')) menuleriKapat();
}, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') menuleriKapat(); });

function switchLesson(lessonId) {
  if (lessonId === Kodro.activeLessonId) return;
  Kodro.logoGecisi(() => openLesson(lessonId), maybeShowAnlatim);
}

// Bölüm değiştirirken araya logo geçişi girer; yeni bölüm perde kapalıyken yüklenir.
function goToLevel(levelKey) {
  if (levelKey === currentLevel.id) { loadLevel(levelKey); return; }
  Kodro.logoGecisi(() => loadLevel(levelKey), maybeShowAnlatim);
}

// Dersin ilk bölümü ilk kez açılıyorsa kısa animasyonlu anlatım başlar.
function maybeShowAnlatim() {
  if (currentLevel.id === LEVEL_ORDER[0] && !Kodro.Anlatim.izlendi(Kodro.activeLessonId)) Kodro.Anlatim.ac(Kodro.activeLessonId);
}

function openLesson(lessonId, levelKey) {
  Kodro.setActiveLesson(lessonId);
  LEVEL_ORDER = Kodro.levelOrder;
  buildLessonTabs();
  buildLevelButtons();
  loadLevel(levelKey || LEVEL_ORDER[0]);
}

// Adım adım kurulan oyun ünitelerinde (Ünite 9–10) bir bölüm, öncekisi
// bitmeden açılmaz.
function kilitliMi(key, sira = LEVEL_ORDER, seviyeler = Kodro.levels) {
  const i = sira.indexOf(key);
  return !!(seviyeler[key] && seviyeler[key].adimAdim && i > 0 && !completedLevels.has(sira[i - 1]));
}
const acikSeviye = (key) => (kilitliMi(key) ? LEVEL_ORDER.find((k) => !kilitliMi(k) && !completedLevels.has(k)) || LEVEL_ORDER[0] : key);

function buildLevelButtons() {
  levelButtonsEl.innerHTML = '';
  LEVEL_ORDER.forEach((key, i) => {
    const btn = document.createElement('button');
    btn.textContent = `S${i + 1}`;
    btn.title = Kodro.levels[key].title;
    btn.id = `level-btn-${key}`;
    btn.addEventListener('click', () => goToLevel(key));
    levelButtonsEl.appendChild(btn);
  });
}

function updateLevelButtons(activeKey) {
  LEVEL_ORDER.forEach((key) => {
    const btn = document.getElementById(`level-btn-${key}`);
    if (!btn) return;
    btn.classList.remove('active', 'completed', 'completed-ok', 'completed-over', 'kilitli');
    const sinif = key === activeKey ? 'active' : durumSinifi(key);
    if (sinif) btn.classList.add(sinif);
    const kilit = kilitliMi(key), i = LEVEL_ORDER.indexOf(key);
    btn.disabled = kilit;
    btn.classList.toggle('kilitli', kilit);
    btn.textContent = kilit ? `🔒 S${i + 1}` : `S${i + 1}`;
    btn.title = kilit ? `Önce S${i} bölümünü bitir` : Kodro.levels[key].title;
  });
}

// ---------- Küçük sınıflar (okul öncesi, 1. sınıf) ----------
// Görev sesli okunur; takılan çocuğa sarı el sıradaki hamleyi gösterir.
const cozumBoyu = (l) => l.reduce((n, b) => n + 1 + (b.ic ? cozumBoyu(b.ic) : 0), 0);
const kucukMu = () => (aktifSinif() || {}).grade <= 1;
let sonHamle = Date.now();
// Blok üst şeridinden tutulur ("C" biçimli tekrar bloğunun ortası boştur); dy: tutma noktasının bloğun tepesine uzaklığı
const kutuOrta = (el) => { const r = el.getBoundingClientRect(), dy = Math.min(r.height / 2, 22); return { x: r.left + 26, y: r.top + dy, h: r.height, dy }; };
const blokKutu = (b) => { if (workspace && b.workspace === workspace && workspace.scrollBoundsIntoView) workspace.scrollBoundsIntoView(b.getBoundingRectangle()); return kutuOrta(b.pathObject.svgPath); };
const ekranda = (conn) => Blockly.utils.svgMath.wsToScreenCoordinates(workspace, new Blockly.utils.Coordinate(conn.x, conn.y));

// Öğrencinin programını çözümle karşılaştırır, ilk farkı döndürür
function programFarki(hedef, giris) {
  let conn = giris, b = giris.targetBlock();
  for (const h of hedef) {
    if (!b) return { ekle: Kodro.minikBlok[h.t], conn };
    if (b.type !== Kodro.minikBlok[h.t]) return { sil: b };
    if (h.ic) {
      const r = programFarki(h.ic, b.getInput('DO').connection);
      if (r) return r;
      if (b.type === 'tekrar_ok') { if (Number(b.getFieldValue('N')) !== h.n) return { say: b }; } else {
        const s = b.getInputTargetBlock('TIMES');
        if (!s || Number(s.getFieldValue('NUM')) !== h.n) return { say: s || b };
      }
    }
    conn = b.nextConnection; b = conn.targetBlock();
  }
  return b ? { sil: b } : null;
}
function programKazanirMi() {
  try {
    const m = new Kodro.GridEngine(currentLevel), e = new Kodro.Executor(m, { onStep() {}, onFinish() {} });
    Kodro.generateProgram(workspace).some((k) => { e.runCommand(k); return m.status !== 'running'; });
    return m.status === 'won';
  } catch (_) { return false; }
}
function siradakiHamle() {
  if (currentLevel.mode === 'olay') return Kodro.OlayDers.hamle();
  if (!workspace || (executor && executor.isRunning) || workspace.isDragging() || !winModalEl.hidden || runBtn.style.display === 'none') return null;
  const calistir = { tip: 'tik', a: { x: runBtn.getBoundingClientRect().left + runBtn.offsetWidth / 2, y: runBtn.getBoundingClientRect().top + 24 } };
  if (currentLevel.mode === 'yapboz') {
    if (yapbozTamamMi()) return null; // resim tamam: bölüm kendiliğinden biter
    for (const [ad, n] of currentLevel.resimler) {
      const p = yapbozParcalari.filter((q) => q.ad === ad && !q.fazla).sort((a, b) => a.i - b.i);
      for (let i = 1; i < n; i++) if (p[i - 1].blok.getNextBlock() !== p[i].blok) {
        // Üstteki parça ötekinin altına takılmışsa önce onu ayır (yoksa bütün kule birlikte sürüklenir)
        const ust = p[i - 1].blok;
        if (p[i].blok.getDescendants(false).includes(ust)) { const a = blokKutu(ust), s = ekranda(yapbozBosYer(ust)); return { tip: 'surukle', a, b: { x: s.x + 26, y: s.y + a.dy } }; }
        const a = blokKutu(p[i].blok), s = ekranda(p[i - 1].blok.nextConnection); return { tip: 'surukle', a, b: { x: s.x + 26, y: s.y + a.dy } }; }
      const yabanci = p[0].blok.getPreviousBlock() ? p[0].blok : p[n - 1].blok.getNextBlock();
      if (yabanci) { const a = blokKutu(yabanci); const y = yapbozBosYer(yabanci), s = ekranda(y); return { tip: 'surukle', a, b: { x: s.x + 26, y: s.y + a.dy } }; }
    }
    return null;
  }
  if (!currentLevel.cozum) return null;
  const starter = getStarterBlock();
  if (starter.getInputTargetBlock('DO') && programKazanirMi()) return calistir;
  const f = programFarki(currentLevel.cozum, starter.getInput('DO').connection);
  return f ? farkHamlesi(f) : calistir;
}
// Programdaki ilk farkı düzelten hamle: sayıyı seç, fazla bloğu geri at ya da eksik bloğu tak
function farkHamlesi(f) {
  if (f.say && f.say.type === 'tekrar_ok') { blokKutu(f.say); const r = f.say.getField('N').getSvgRoot().getBoundingClientRect(); return { tip: 'tik', a: { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height }, sayi: true }; }
  if (f.say) return { tip: 'tik', a: blokKutu(f.say) };
  const kutu = workspace.getFlyout().getWorkspace().getTopBlocks(false);
  if (f.sil) return { tip: 'surukle', a: blokKutu(f.sil), b: blokKutu(kutu[0]) };
  const kaynak = workspace.getTopBlocks(false).find((b) => b.type === f.ekle) || kutu.find((b) => b.type === f.ekle);
  // Bırakma yeri: kaynağın üst bağlantısı (çentik, sol kenardan biraz içeride) hedef bağlantıya otursun
  const a = blokKutu(kaynak), pc = Blockly.utils.svgMath.wsToScreenCoordinates(kaynak.workspace, new Blockly.utils.Coordinate(kaynak.previousConnection.x, kaynak.previousConnection.y)), s = ekranda(f.conn);
  return { tip: 'surukle', a, b: { x: s.x + (a.x - pc.x), y: s.y + (a.y - pc.y) } };
}
function yardimEli() { const h = siradakiHamle(); if (h) Kodro.Hayalet.goster(h); }
['pointerdown', 'keydown'].forEach((ad) => document.addEventListener(ad, (e) => { sonHamle = Date.now(); if (!e.target.closest || !e.target.closest('#orbi-avatar')) Kodro.Hayalet.sil(); }, true));
setInterval(() => {
  if (!kucukMu() || Kodro.Hayalet.acik() || document.hidden || document.querySelector('.gecis')) return;
  // Ünitenin ilk bölümünde hemen, diğerlerinde çocuk duraklayınca
  const sabir = LEVEL_ORDER[0] === currentLevel.id && !completedLevels.has(currentLevel.id) ? 3500 : 12000;
  if (Date.now() - sonHamle > sabir) { sonHamle = Date.now(); yardimEli(); }
}, 500);

// ---------- Oyun Atölyesi (3. sınıf Ünite 9) ----------
// Bloklar olay işleyicilerine derlenir; Çalıştır'a basınca oyun sahnede
// oynanır, aynı anda görünmez senaryolarla bölüm kontrol edilir.
Kodro.OyunSahne.kur(gridWrapperEl, { calistir: () => runBtn.click() });
let oyunGecti = false, oyunPencereGosterildi = false;
function oyunKur(useSaved) {
  engine = null; character = null; drawPuppet = null; oyunGecti = false;
  if (drawScene) drawScene.stopBobbing();
  executor = { isRunning: false, destroy() {}, pause() {}, setSpeed() {} };
  gridEl.hidden = true; drawCanvasEl.hidden = true; puppetGlowEl.hidden = true; speedControlEl.hidden = true;
  charImg.innerHTML = '';
  if (workspace) workspace.dispose();
  Kodro._interpretedMode = false; // fonksiyon çağrıları düz JS olsun (generator değil)
  Kodro.registerCustomBlocks();
  Kodro.registerOyunBloklari();
  Kodro.oyunBlokOzel = currentLevel.blokXml || null;
  // Eski sürümün (hazır "zıpla" bloklu) kayıtları yeni ünitelere uymaz
  const uygun = (x) => x && (!currentLevel.temel || x.includes('v_yuk'));
  const kayitli = useSaved && uygun(savedSolutions.get(currentLevel.id)) ? savedSolutions.get(currentLevel.id) : null;
  let tasinan = null;
  try { tasinan = oncekiKod(); } catch (e) { tasinan = null; }
  try {
    workspace = Kodro.initBlocklyWorkspace('blockly-div', currentLevel.allowedBlocks, null, 'kodro', null, null, null, { sablon: kayitli || tasinan || currentLevel.sablonXml, olcek: oyunOlcek() });
  } catch (e) {
    // Kayıtlı çözüm bozulduysa hazır şablonla başla
    if (workspace) workspace.dispose();
    document.getElementById('blockly-div').innerHTML = '';
    workspace = Kodro.initBlocklyWorkspace('blockly-div', currentLevel.allowedBlocks, null, 'kodro', null, null, null, { sablon: currentLevel.sablonXml, olcek: oyunOlcek() });
  }
  // Yalnız olay başlıkları silinemez; içlerindeki her blok serbestçe taşınır
  // Bölümle hazır gelen fonksiyonlar da silinemez (içi serbestçe düzenlenir)
  const hazirFonk = new Set((currentLevel.sablonXml.match(/<field name="NAME">([^<]+)<\/field>/g) || []).map((x) => x.replace(/<[^>]+>/g, '')));
  workspace.getAllBlocks(false).forEach((b) => { if (Kodro.OYUN_OLAY_TIPLERI.has(b.type) || (b.type === 'procedures_defnoreturn' && hazirFonk.has(b.getFieldValue('NAME')))) b.setDeletable(false); });
  // Olay blokları alt alta dizilir; bir blok büyüyüp ötekinin üstüne binerse yeniden dizilir
  const oyunDiz = () => { const k = workspace.getTopBlocks(true).map((b) => b.getBoundingRectangle()); if (k.some((a, i) => k.slice(i + 1).some((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom))) workspace.cleanUp(); };
  workspace.cleanUp();
  workspace.scrollCenter();
  workspace.addChangeListener((e) => {
    if (e.type === 'drag' && !e.isStart) setTimeout(oyunDiz, 0);
    if (e.isUiEvent) return;
    refreshBlockActivation();
    if (geriBildirimTimer && (e.type === 'create' || e.type === 'move' || e.type === 'change')) goreviGoster();
  });
  refreshBlockActivation();
  codingToolbarTitleEl.textContent = 'Kodlama Alanı';
  codingToolbarTitleEl.classList.remove('count-ok', 'count-over');
  Kodro.OyunSahne.goster(currentLevel.oyunTuru);
  setStatus('Blokları yerleştir, sonra "Çalıştır"a bas');
  runBtn.textContent = '▶ Çalıştır';
  setControlsState('idle');
}
// Adım adım ünitede öğrencinin önceki bölümde yazdığı kod bu bölüme taşınır;
// bu bölümde yeni gelen olay blokları (ör. "aşağı oka basılınca") eklenir.
function oncekiKod() {
  const i = LEVEL_ORDER.indexOf(currentLevel.id);
  if (!currentLevel.adimAdim || i < 1) return null;
  const onceki = savedSolutions.get(LEVEL_ORDER[i - 1]);
  if (!onceki || (currentLevel.temel && !onceki.includes('v_yuk'))) return null;
  const dom = Blockly.utils.xml.textToDom(onceki), yeni = Blockly.utils.xml.textToDom(currentLevel.sablonXml);
  const ust = (d) => [...d.children].filter((c) => c.tagName.toLowerCase() === 'block');
  // Olay blokları tipine, fonksiyonlar adına göre eşlenir; değişkenler adına göre
  const anahtar = (b) => { const ad = [...b.children].find((c) => c.tagName.toLowerCase() === 'field' && c.getAttribute('name') === 'NAME'); return b.getAttribute('type') + (ad ? `:${ad.textContent}` : ''); };
  const var_ = new Set(ust(dom).map(anahtar));
  ust(yeni).forEach((b) => { if (!var_.has(anahtar(b))) dom.appendChild(dom.ownerDocument.importNode(b, true)); });
  const degiskenler = (d) => [...d.children].find((c) => c.tagName.toLowerCase() === 'variables');
  const yv = degiskenler(yeni);
  if (yv) {
    let ev = degiskenler(dom);
    if (!ev) { ev = dom.ownerDocument.createElementNS(dom.namespaceURI, 'variables'); dom.insertBefore(ev, dom.firstChild); }
    const adlar = new Set([...ev.children].map((v) => v.textContent));
    [...yv.children].forEach((v) => { if (!adlar.has(v.textContent)) ev.appendChild(dom.ownerDocument.importNode(v, true)); });
  }
  return Blockly.Xml.domToText(dom);
}
// Hazır olay blokları kodlama alanına sığsın (küçük ekranda biraz küçülür)
const oyunOlcek = () => { const d = document.getElementById('blockly-div'); return Math.max(0.6, Math.min(1, (d.clientHeight - 30) / 520, d.clientWidth / 640)); };
function oyunPencere() {
  winModalTimerId = null;
  Kodro.OyunSahne.tamEkranKapat();
  Kodro.OyunSahne.durdur();
  showWinModal();
}
function oyunCalistir() {
  if (solveStartTime === null) solveStartTime = Date.now();
  cancelPendingWinModal();
  let isleyiciler, sonuc;
  try {
    isleyiciler = Kodro.oyunDerle(workspace, currentLevel.temel);
  } catch (e) {
    soyle(e.message || 'Bloklar çalıştırılamadı.'); gorevKukla('thinking');
    return;
  }
  try { sonuc = Kodro.oyunKontrol(currentLevel, isleyiciler); } catch (e) { sonuc = { tamam: false, mesaj: `Kontrol sırasında bir sorun çıktı: ${e.message}` }; }
  try {
    Kodro.OyunSahne.baslat(isleyiciler, {
      tur: currentLevel.oyunTuru,
      ayar: currentLevel.ayar,
      bitince(m) {
        if (m.hata) { soyle(m.hata); gorevKukla('thinking'); return; }
        // Bölüm geçildiyse oyun bitince tebrik penceresi gelsin
        if (oyunGecti && !oyunPencereGosterildi && winModalEl.hidden) { oyunPencereGosterildi = true; winModalTimerId = setTimeout(oyunPencere, 1500); }
      },
    });
  } catch (e) {
    soyle(`Oyun başlatılamadı: ${e.message}`);
    return;
  }
  if (!sonuc.tamam) {
    oyunGecti = false;
    soyle(sonuc.mesaj); gorevKukla('thinking');
    setStatus('Oyun çalışıyor ama bir parça eksik');
    return;
  }
  oyunGecti = true; oyunPencereGosterildi = false;
  const xml = Blockly.Xml.domToText(Blockly.Xml.workspaceToDom(workspace));
  savedSolutions.set(currentLevel.id, xml);
  completedLevels.add(currentLevel.id);
  Kodro.Progress.markLevelCompleted(currentLevel.id, undefined, xml);
  updateLevelButtons(currentLevel.id);
  Kodro.Sound.win();
  const sonAdim = currentLevel.adimAdim && LEVEL_ORDER[LEVEL_ORDER.length - 1] === currentLevel.id;
  soyle(sonAdim ? 'Tebrikler, oyunun tamamen hazır! Şimdi oyna ve rekorunu kır.' : 'Harika, bu parça çalışıyor! Biraz oyna, sonra sıradaki adıma geç.', true); gorevKukla('celebrate');
  setStatus('Bölüm tamam! Oynamaya devam edebilirsin');
}

// ---------- Blok yapbozu (okul öncesi Ünite 1–2) ----------
// Parçalar gerçek Blockly blokları: dolguları resmin kendi dilimi. Resim
// doğru sırada takılınca bölüm kendiliğinden biter (Çalıştır düğmesi yok).
let yapbozParcalari = [];
let yapbozBitti = false, yapbozZaman = null;
function yapbozKur() {
  yapbozBitti = false; clearTimeout(yapbozZaman);
  engine = null; character = null; drawPuppet = null;
  if (drawScene) drawScene.stopBobbing();
  executor = { isRunning: false, destroy() {}, pause() {}, setSpeed() {} };
  gridEl.hidden = true; drawCanvasEl.hidden = true; puppetGlowEl.hidden = true; speedControlEl.hidden = true;
  charImg.innerHTML = '';
  yapbozEl.innerHTML = currentLevel.resimler.map(([ad]) => `<div class="yapboz-ornek" data-ad="${ad}">${Kodro.Resimler.tam(ad)}</div>`).join('');
  yapbozEl.classList.toggle('cift', currentLevel.resimler.length > 1);
  if (workspace) workspace.dispose();
  const EN = 300, parcalar = [];
  currentLevel.resimler.forEach(([ad, n]) => { for (let i = 0; i < n; i++) parcalar.push({ ad, n, i }); });
  (currentLevel.fazla || []).forEach(([ad, n, i]) => parcalar.push({ ad, n, i, fazla: true }));
  parcalar.forEach((p, k) => {
    p.tip = `yapboz_${k}`;
    Blockly.Blocks[p.tip] = {
      init: function () {
        this.appendDummyInput().appendField(new Blockly.FieldImage('data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==', EN - 20, EN / p.n - 11, ''));
        this.setPreviousStatement(true, null); this.setNextStatement(true, null);
        this.setColour(Kodro.Resimler.zemin(p.ad)); this.setDeletable(false);
      },
    };
  });
  const alan = document.getElementById('blockly-div');
  workspace = Kodro.initBlocklyWorkspace('blockly-div', [], null, 'kodro', null, null, null, { yapboz: true, olcek: Math.max(0.7, Math.min(1.35, alan.clientHeight / (parcalar.length > 4 ? 560 : 470), alan.clientWidth / 740)) });
  // Başta hiçbir parça doğru komşusunun altında durmasın
  const karis = (l) => { const d = l.slice(); for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; };
  let sira; do { sira = karis(parcalar); } while (sira.some((p, k) => k > 1 && sira[k - 2].ad === p.ad && sira[k - 2].i === p.i - 1));
  const ns = 'http://www.w3.org/2000/svg', defs = document.createElementNS(ns, 'defs'), satir = Math.ceil(sira.length / 2);
  workspace.getParentSvg().appendChild(defs);
  Blockly.Events.disable();
  sira.forEach((p, k) => {
    const b = p.blok = workspace.newBlock(p.tip); b.initSvg(); b.render();
    b.moveBy(34 + (k % 2) * 350, 34 + Math.floor(k / 2) * Math.max(EN / p.n + 40, 440 / satir) + (k % 2) * 16);
    const { width: w } = b.getHeightWidth(), h = b.nextConnection.getOffsetInBlock().y, id = `ypd${k}`;
    defs.insertAdjacentHTML('beforeend', `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${w}" height="${h * p.n}" patternTransform="translate(0 ${-p.i * h})"><image href="${Kodro.Resimler.uri(p.ad)}" width="${w}" height="${h * p.n}" preserveAspectRatio="none"/></pattern>`);
    b.getSvgRoot().classList.add('yapboz-blok');
    b.pathObject.svgPath.style.fill = `url(#${id})`;
  });
  Blockly.Events.enable();
  yapbozParcalari = sira;
  workspace.addChangeListener((e) => {
    if (geriBildirimTimer && e.type === 'move') goreviGoster();
    if (e.type !== 'drag') return;
    if (e.isStart) { clearTimeout(yapbozZaman); if (solveStartTime === null) solveStartTime = Date.now(); return; }
    yapbozAyir(workspace.getBlockById(e.blockId));
    // Parça yerine otursun, sonra bak: tamamsa kutla, hepsi yanlış takıldıysa uyar
    clearTimeout(yapbozZaman);
    yapbozZaman = setTimeout(yapbozBak, 350);
  });
  codingToolbarTitleEl.textContent = 'Kodlama Alanı';
  codingToolbarTitleEl.classList.remove('count-ok', 'count-over');
  setStatus('Blokları tak, resmi tamamla');
  runBtn.classList.remove('hazir');
  setControlsState('idle');
}
// Bir yığın ötekinin üstüne binmesin: sığdığı ilk boş yere kayar
const cakisir = (a, b) => a.left < b.right + 14 && b.left < a.right + 14 && a.top < b.bottom + 14 && b.top < a.bottom + 14;
function yapbozBosYer(blok) {
  const boy = blok.getHeightWidth(), digerleri = workspace.getTopBlocks(false).filter((b) => b !== blok).map((b) => b.getBoundingRectangle());
  for (let y = 20; y < 3000; y += 20) for (const x of [34, 384]) {
    const k = { left: x, right: x + boy.width, top: y, bottom: y + boy.height };
    if (!digerleri.some((d) => cakisir(k, d))) return new Blockly.utils.Coordinate(x, y);
  }
}
function yapbozAyir(blok) {
  const kok = blok && blok.getRootBlock();
  if (!kok) return;
  workspace.getTopBlocks(false).filter((b) => b !== kok).forEach((b) => {
    if (!cakisir(b.getBoundingRectangle(), kok.getBoundingRectangle())) return;
    const y = yapbozBosYer(b), s = b.getRelativeToSurfaceXY();
    b.moveBy(y.x - s.x, y.y - s.y);
  });
}
function yapbozResimTamam([ad, n]) {
  return yapbozParcalari.some((p) => {
    if (p.ad !== ad || p.i !== 0 || p.fazla || p.blok.getPreviousBlock()) return false;
    let b = p.blok;
    for (let i = 0; i < n; i++) { const q = b && yapbozParcalari.find((s) => s.blok === b); if (!q || q.ad !== ad || q.i !== i || q.fazla) return false; b = b.getNextBlock(); }
    return !b;
  });
}
const yapbozTamamMi = () => currentLevel.resimler.every(yapbozResimTamam);
function yapbozBak() {
  if (currentLevel.mode !== 'yapboz' || !workspace || workspace.isDragging()) return;
  // Birden çok resim varsa biten resim hemen canlanır
  currentLevel.resimler.forEach((r) => {
    const o = yapbozEl.querySelector(`[data-ad="${r[0]}"]`), tamam = yapbozResimTamam(r);
    if (tamam && !o.classList.contains('canli') && !yapbozTamamMi()) Kodro.Sound.collect();
    o.classList.toggle('canli', tamam);
  });
  if (yapbozTamamMi()) { if (!yapbozBitti) { yapbozBitti = true; yapbozKontrol(); } return; }
  yapbozBitti = false;
  const tekYabanci = (b) => !b.getNextBlock() && yapbozParcalari.some((p) => p.blok === b && p.fazla);
  if (workspace.getTopBlocks(false).filter((b) => !tekYabanci(b)).length <= currentLevel.resimler.length) yapbozKontrol();
}
function yapbozKontrol() {
  if (winModalTimerId || !winModalEl.hidden) return;
  if (solveStartTime === null) solveStartTime = Date.now();
  if (!yapbozTamamMi()) {
    Kodro.Sound.crash();
    yapbozEl.classList.remove('salla'); void yapbozEl.offsetWidth; yapbozEl.classList.add('salla');
    soyle('Daha bitmedi. Resme bak, blokları aynı sıraya diz!'); gorevKukla('thinking');
    setTimeout(yardimEli, 1600);
    return;
  }
  yapbozEl.querySelectorAll('.yapboz-ornek').forEach((o) => o.classList.add('canli'));
  Kodro.Sound.win();
  soyle(`Harika! ${currentLevel.resimler.map(([ad]) => Kodro.Resimler.ADLAR[ad]).join(' ve ')} tamam!`, true); gorevKukla('celebrate');
  setStatus('Resim tamamlandı!');
  completedLevels.add(currentLevel.id);
  Kodro.Progress.markLevelCompleted(currentLevel.id, undefined, undefined);
  updateLevelButtons(currentLevel.id);
  winModalTimerId = setTimeout(showWinModal, WIN_MODAL_DELAY_MS);
}

document.getElementById('dinle-btn').addEventListener('click', () => {
  if (!Kodro.sesliOku(missionDescEl.textContent)) setStatus('Bu bilgisayarda Türkçe ses yüklü değil');
});

// Kazanınca pencerenin arkasından dökülen konfeti
function konfeti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const renk = ['#ffd66b', '#f7a79d', '#9ed0ff', '#a5e3bd', '#cdbcf7'];
  for (let i = 0; i < 70; i++) {
    const c = document.createElement('i');
    c.className = 'konfeti-parca';
    c.style.cssText = `left:${Math.random() * 100}vw;background:${renk[i % 5]}`;
    document.body.appendChild(c);
    c.animate([{ transform: 'translateY(-5vh)' }, { transform: `translate(${Math.random() * 160 - 80}px,108vh) rotate(${Math.random() * 1400 - 700}deg)` }], { duration: 1700 + Math.random() * 1500, delay: Math.random() * 350, easing: 'ease-in', fill: 'both' }).onfinish = () => c.remove();
  }
}

function onProgramFinished(status, crashReason) {
  runBtn.textContent = '▶ Çalıştır';
  lastResult = { status, crashReason };
  hasActiveRun = false;
  const name = getPuppetName();

  if (status === 'error') {
    setStatus('Kod çalışırken bir hata oluştu');
    soyle('Programı çalıştırırken beklenmeyen bir hata oluştu — lütfen bunu öğretmenine söyle.');
    gorevKukla('surprised');
    return;
  }

  if (currentLevel.mode === 'draw') {
    handleDrawProgramFinished();
    return;
  }

  if (status === 'won') {
    // Ünite 8 - S6/S7: çizim modundaki aynı kural burada da geçerli —
    // hedefe ulaşmak TEK BAŞINA yeterli değil, öğrencinin gerçekten
    // fonksiyon tanımlayıp çağırdığından emin olmalıyız (bkz.
    // checkFunctionUsage ve handleDrawProgramFinished'daki eşdeğer kontrol).
    if (currentLevel.requiresFunctionUse) {
      const fnCheck = checkFunctionUsage(workspace, currentLevel);
      if (!fnCheck.ok) {
        setStatus('Hedefe ulaştı ama fonksiyon eksik');
        soyle(fnCheck.reason === 'defs'
          ? `Tüm çipleri topladın ama bu bölümde istenen sayıda FONKSİYON tanımlamadın — "Fonksiyonlar" kategorisinden "fonksiyon oluştur" bloğunu kullanmayı dene.`
          : `Tüm çipleri topladın ama fonksiyonu yeterince ÇAĞIRMADIN — aynı fonksiyonu birden fazla kez kullanmayı dene.`);
        gorevKukla('surprised');
        return;
      }
    }
    Kodro.Sound.win(character.untilArrival() / 1000);
    character.showEmotion(status, crashReason);
    const goalCellEl = gridEl.querySelector('.grid-cell.goal');
    if (goalCellEl) {
      popCollected(goalCellEl, false);
      goalCellEl.classList.add('collected');
    }
    setStatus('Hedefe ulaştı!');
    soyle(`Harika iş çıkardın, ${name} hedefe ulaştı!`, true);
    gorevKukla('celebrate');
    completedLevels.add(currentLevel.id);
    savedSolutions.set(currentLevel.id, Blockly.Xml.domToText(Blockly.Xml.workspaceToDom(workspace)));
    if (currentLevel.targetBlocks) {
      levelEfficiency.set(currentLevel.id, countActiveBlocks() <= currentLevel.targetBlocks ? 'ok' : 'over');
    }
    Kodro.Progress.markLevelCompleted(
      currentLevel.id,
      levelEfficiency.get(currentLevel.id),
      savedSolutions.get(currentLevel.id)
    );
    updateLevelButtons(currentLevel.id);
    updateBlockCounter();
    cancelPendingWinModal();
    winModalTimerId = setTimeout(showWinModal, WIN_MODAL_DELAY_MS);
    return;
  }

  if (status === 'fell') {
    character.showEmotion(status, crashReason);
    const dus = engine && engine.getObstacleAt ? engine.getObstacleAt(engine.x, engine.y) : null, tur = dus && dus.kind;
    if (tur === 'su') { setStatus('Suya düştü!'); soyle(`${name} suya düştü! Karoların üstünden yürümeli.`); }
    else if (tur === 'bosluk') { setStatus('Uzay boşluğuna düştü!'); soyle(`${name} uzay boşluğuna düştü! Yalnız yol panellerinin üstünden git.`); }
    else if (tur === 'kirik' && currentLevel.dunya === 'uzayyolu') { setStatus('Kırık panel!'); soyle(`${name} kırık panele bastı! Kırık panellerden geçme.`); }
    else if (tur === 'kirik') { setStatus('Kırık karo!'); soyle(`${name} kırık karoya bastı! Kırık karolardan geçme.`); }
    else { setStatus('Bir çukura düştü!'); soyle(`${name} bir çukura düştü! Rotanı değiştirmen gerekebilir.`); }
    gorevKukla('sad');
    const hucre = tur && gridEl.children[engine.y * currentLevel.gridSize + engine.x];
    character.later(() => {
      Kodro.Sound.fall(); character.playFallAnimation();
      if (hucre) { hucre.classList.add('dusuldu'); const s = document.createElement('span'); s.className = 'su-halka'; hucre.appendChild(s); }
    }, character.untilArrival() + 450);
    return;
  }

  if (status === 'running') {
    // Program hiçbir engele çarpmadan/düşmeden bitti ama hedefe de ulaşmadı.
    setStatus('Program bitti, hedefe ulaşamadı');
    soyle(`${name} programı bitirdi ama hedefe ulaşamadı. Birkaç blok daha gerekebilir.`);
    gorevKukla('thinking');
    return;
  }

  if (status === 'stuck') {
    // "olana kadar/iken tekrarla" hiç bitmeyen bir koşulla yazılmış olabilir
    // — güvenlik sınırına takıldı, sonsuz döngüde sıkışmış gibi durdurduk.
    setStatus('Döngü hiç bitmedi gibi görünüyor');
    soyle(`${name} çok uzun süre aynı şeyi tekrarladı — döngünün koşulunu kontrol edelim mi?`);
    gorevKukla('surprised');
    return;
  }

  if (status === 'incomplete' && currentLevel.cizim) {
    const f = engine.cizimFark();
    if (crashReason === 'cizim-fazla') { setStatus('Şeklin dışına çizdin!'); soyle(`${name} kesik çizgi olmayan yere de çizdi. Orada zıplayan atla bloğunu kullan, ya da fazla oku çıkar.`); }
    else if (crashReason === 'cizim-renk') { setStatus('Renk yanlış!'); soyle('Şekil tamam ama bazı çizgilerin rengi farklı. Kesik çizgilerin rengine bak, boya damlasıyla doğru rengi seç.'); }
    else { setStatus('Şekil eksik!'); soyle(`Bazı kesik çizgiler hâlâ boş. Kareleri say: ${name} hepsinin üstünden geçmeli.`); }
    cizimSonucGoster(f);
    gorevKukla('sad');
    return;
  }
  if (status === 'incomplete') {
    // Yığınlı-nesne seviyesi: program çarpmadan bitti ama bazı nesneler
    // hâlâ orada duruyor — kazanmak için hepsinin toplanması gerekiyor.
    if (currentLevel.yigin) { setStatus('Hepsini toplamadın!'); soyle(`Geride taş kaldı! Karodaki taşları say, hepsini topla.`); }
    else {
    setStatus('Tüm nesneleri toplamadın!');
    soyle(`${name} durdu ama geride hâlâ toplanmamış nesneler var — hepsini toplaman gerekiyor.`);
    }
    gorevKukla('sad');
    return;
  }

  character.showEmotion(status, crashReason);
  if (crashReason === 'edge') {
    setStatus('Izgara dışına çıkmaya çalıştı!');
    soyle(`${name} ızgaranın dışına çıkmaya çalıştı! Bloklarını tekrar kontrol edelim mi?`);
  } else if (crashReason === 'yanlis-sepet') {
    const it = engine && (engine.items || []).find((q) => q.x === engine.x && q.y === engine.y);
    setStatus('Yanlış sepet!');
    soyle(`Bu sepet o nesneyi almaz! Sepetin köşesindeki resme bak, ${it ? (Kodro.nesneAdi[it.type] || 'nesne') : 'nesne'} için doğru sepeti seç.`);
  } else if (crashReason === 'not-enough-items' && currentLevel.yigin) {
    const burada = engine && (engine.items || []).some((it) => it.x === engine.x && it.y === engine.y);
    setStatus(burada ? 'Burada taş kalmadı!' : 'Burada taş yok!');
    soyle(burada ? `${name} fazla topladı! Karoda kaç taş var, say. O kadar topla.` : `${name} boş karoda topla dedi! Önce taşın üstüne git.`);
  } else if (crashReason === 'not-enough-items') {
    setStatus('Yeterince nesne yok!');
    soyle(`${name} orada olduğundan fazlasını toplamaya çalıştı — kaç tane kaldığını kontrol edelim mi?`);
  } else {
    setStatus('Bir duvara çarptı!');
    soyle(`${name} bir duvara çarptı! Başka bir yol denemen gerekebilir.`);
  }
  gorevKukla('surprised');
  character.later(() => character.fadeOut(), 1500);
}

// Hız seçici — sadece çizim modunda görünür, ama çalışan bir "Çalıştır"
// varsa bile anında etkili olsun diye Executor.setSpeed() zamanlayıcıyı
// yeniden kuruyor (bkz. executor.js).
speedSelectEl.addEventListener('change', () => {
  if (executor) executor.setSpeed(selectedStepDelay());
});

resetBtn.addEventListener('click', () => {
  if (currentLevel.mode === 'oyun') { Kodro.OyunSahne.goster(currentLevel.oyunTuru); return; }
  if (currentLevel.mode === 'olay') { Kodro.OlayDers.sifirla(); return; }
  if (currentLevel.mode === 'yapboz') { loadLevel(currentLevel.id, false); return; }
  Kodro.KisaYol.kapat();
  executor.pause();
  cancelPendingWinModal();
  if (drawPuppet) { drawPuppet.cancelTimers(); drawPuppet.setPenPose('idle'); }
  engine.reset();
  hasActiveRun = false;
  runBtn.textContent = '▶ Çalıştır';
  setControlsState('idle');
  setStatus('Başlangıç noktasına döndü');
  goreviGoster();
  // Metin/görünürlük değişiklikleri yukarıda tamamlandı (bunlar sahnenin
  // boyutunu etkileyebilir) — konum hesaplamasını ancak şimdi, düzen
  // oturduktan sonra yapıyoruz.
  if (currentLevel.mode === 'draw') {
    sizeCanvasToFit();
    renderDrawScene();
  } else {
    character.fadeIn();
    sizeGridToFit();
    renderCharacter(engine.getState());
    cizimCiz();
  }
  const goalCellEl = gridEl.querySelector('.grid-cell.goal');
  if (goalCellEl) goalCellEl.classList.remove('collected');
  resetItemBadges();
  if (currentLevel.collectGoal) collectProgressCountEl.textContent = '0';
});

// Çalıştır her zaman baştan başlar; Sonraki adım ise ancak henüz bitmemiş bir
// koşu yoksa (ya da hiç başlamamışsa) programı yeniden üretip Kodro'yu başa
// döndürür; aksi halde kaldığı yerden devam eder. İkisi de kayıp kuklayı geri getirir.
function ensureFreshRun() {
  cancelPendingWinModal();
  if (drawPuppet) { drawPuppet.cancelTimers(); drawPuppet.setPenPose('idle'); }
  if (solveStartTime === null) solveStartTime = Date.now();
  Kodro.setInterpretedMode(currentLevel.interpreted === true);
  const program = Kodro.generateProgram(workspace);
  executor.load(program);
  if (currentLevel.mode === 'draw') {
    renderDrawScene();
  } else {
    character.fadeIn();
    renderCharacter(engine.getState());
    cizimCiz();
    resetItemBadges();
    if (currentLevel.collectGoal) collectProgressCountEl.textContent = '0';
  }
  hasActiveRun = true;
}

runBtn.addEventListener('click', () => {
  Kodro.Sound.unlock();
  Kodro.Hayalet.sil();
  if (currentLevel.mode === 'yapboz') { yapbozKontrol(); return; }
  if (currentLevel.mode === 'oyun') { oyunCalistir(); return; }
  if (currentLevel.mode === 'olay') { Kodro.OlayDers.calistir(); return; }
  if (executor.isRunning) {
    executor.pause();
    runBtn.textContent = '▶ Çalıştır';
    setStatus('Duraklatıldı');
    return;
  }
  const warning = validateVariableUsage();
  if (warning) {
    variableWarningMessageEl.textContent = warning;
    variableWarningModalEl.hidden = false;
    return;
  }
  setControlsState('running');
  resetBtn.style.display = '';
  // ÖNEMLİ (Serkan'ın "Kodro hiç hareket etmiyor" raporuyla bulundu):
  // ensureFreshRun() -> Kodro.generateProgram() üretilen kodu
  // `new GeneratorFunction(...)` ile DERLERKEN bir SyntaxError atarsa
  // (örn. Blockly'nin ürettiği kodda beklenmeyen bir kalıp varsa), bu
  // hata eskiden buraya kadar YAKALANMADAN geliyordu — "▶ Çalıştır"
  // metni hiç değişmiyordu, hiçbir hata mesajı gösterilmiyordu, Kodro da
  // hiç hareket etmiyordu. Öğrenci/öğretmen için bu tamamen SESSİZ bir
  // arızaydı (hata sadece tarayıcı konsolunda görünüyordu). Artık
  // yakalayıp hem konsola (geliştirici teşhisi için tam hata + üretilen
  // kod) hem de ekrana (kullanıcıya) açık bir mesaj basıyoruz.
  try {
    ensureFreshRun();
  } catch (err) {
    setControlsState('idle');
    if (err.cokTekrar || err instanceof RangeError) { // iç içe dev döngü ya da kendini çağıran fonksiyon
      setStatus('Program çok uzun'); soyle('Bu program çok fazla tekrar ediyor, o yüzden durdurdum. Tekrar sayılarını küçült ya da iç içe döngüleri azalt.'); gorevKukla('surprised'); return;
    }
    console.error('Program üretilirken/derlenirken hata:', err);
    setStatus('Kod çalıştırılamadı — bir hata oluştu');
    soyle('Programı çalıştırırken beklenmeyen bir hata oluştu. Bu genelde bir blok kombinasyonunun desteklenmediği anlamına gelir — lütfen bunu bildir.');
    gorevKukla('surprised');
    return;
  }
  executor.play();
  runBtn.textContent = '⏸ Durdur';
  setStatus('Çalışıyor...');
});

variableWarningCloseBtn.addEventListener('click', () => {
  variableWarningModalEl.hidden = true;
});

// Ünite 7 - S9/S10: ORBİ'nin "sor ve bekle" sorusunu gösterir. Modal
// kapanınca (Çiz!'e basınca) engine.answer set edilip executor KALDIĞI
// YERDEN devam ediyor — generator instance sıfırlanmıyor, sadece
// duraklatılan zamanlayıcı yeniden başlıyor.
function showAskModal(question) {
  askModalQuestionEl.textContent = question || 'Bir sayı gir:';
  askModalInputEl.value = '';
  askModalErrorEl.hidden = true;
  askModalEl.hidden = false;
  askModalInputEl.focus();
}

function submitAskModal() {
  const raw = askModalInputEl.value.trim();
  const n = Number(raw);
  const min = currentLevel.askMin ?? 3;
  const max = currentLevel.askMax ?? 360;
  if (!raw || !Number.isInteger(n) || n < min || n > max) {
    askModalErrorEl.hidden = false;
    return;
  }
  askModalErrorEl.hidden = true;
  askModalEl.hidden = true;
  engine.answer = n;

  // Kaç kenarlı olursa olsun şekli tuvalin TAM ORTASINA hizalıyoruz.
  // Şeklin geometrik merkezi (tüm köşelerden eşit uzaklıktaki nokta),
  // başlangıç noktasına göre R kadar uzakta, (yön + 90° - yarım dış açı)
  // yönünde duruyor (R = kenar / (2×sin(π/kenar sayısı)) — düzgün çokgen
  // çevrel yarıçapı). Bunu tuval merkezinden GERİYE doğru çözüp
  // başlangıç noktasını buna göre kaydırıyoruz.
  if (currentLevel.dynamicTargetShape) {
    const canvasCenter = (currentLevel.canvasSize || 600) / 2;
    const sideLength = 720 / n;
    const circumRadius = sideLength / (2 * Math.sin(Math.PI / n));
    const headingDeg = currentLevel.startHeading || 0;
    const angleDeg = headingDeg + 90 - 180 / n;
    const angleRad = (angleDeg * Math.PI) / 180;
    const centerOffsetX = circumRadius * Math.sin(angleRad);
    const centerOffsetY = -circumRadius * Math.cos(angleRad);
    engine.x = canvasCenter - centerOffsetX;
    engine.y = canvasCenter - centerOffsetY;
    engine.path = [];
    engine.segments = [];
    renderDrawScene();
  }

  runBtn.textContent = '⏸ Durdur';
  setStatus('Çiziyor...');
  executor.play();
}

askModalSubmitBtn.addEventListener('click', submitAskModal);
askModalInputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitAskModal();
});

stepBtn.addEventListener('click', () => {
  Kodro.Sound.unlock();
  if (executor.isRunning) {
    executor.pause();
    runBtn.textContent = '▶ Çalıştır';
  }
  setControlsState('stepping');
  resetBtn.style.display = '';
  if (!hasActiveRun) {
    ensureFreshRun();
  }
  executor.stepOnce();
  setStatus('Adım adım ilerliyor');
});

// ORBİ — sahnede duran karaktere tıklayınca düşünce baloncuğunda sırayla
// kademeli ipuçları gösteriyor (her tıklama bir sonraki ipucuna geçer).
// Baloncuk alanı çok yer kapladığı için 5 saniye sonra otomatik kapanıyor;
// X butonuyla da hemen kapatılabiliyor.
let orbiThoughtTimer = null;

function showOrbiThought(text) {
  orbiThoughtTextEl.textContent = text;
  orbiThought.removeAttribute('hidden');
  if (orbiThoughtTimer) clearTimeout(orbiThoughtTimer);
  orbiThoughtTimer = setTimeout(hideOrbiThought, 15000);
}

function hideOrbiThought() {
  orbiThought.setAttribute('hidden', '');
  if (orbiThoughtTimer) {
    clearTimeout(orbiThoughtTimer);
    orbiThoughtTimer = null;
  }
}

orbiAvatar.addEventListener('click', () => {
  const hints = currentLevel.hints || [currentLevel.instruction];
  hintIndex = (hintIndex + 1) % hints.length;
  showOrbiThought(buildOrbiMessage(hints[hintIndex]));
  if (kucukMu()) { Kodro.sesliOku(hints[hintIndex]); yardimEli(); }
});

orbiThoughtCloseBtn.addEventListener('click', () => {
  hideOrbiThought();
});

function buildOrbiMessage(hintText) {
  let statusNote = '';
  if (lastResult) {
    if (lastResult.status === 'crashed' && lastResult.crashReason === 'wall') {
      statusNote = 'Bir duvara çarptığını gördüm. ';
    } else if (lastResult.status === 'crashed' && lastResult.crashReason === 'edge') {
      statusNote = 'Izgaranın dışına çıkmaya çalıştın. ';
    } else if (lastResult.status === 'fell') {
      statusNote = currentLevel && currentLevel.dunya === 'gol' ? 'Suya ya da kırık karoya bastın. ' : currentLevel && currentLevel.dunya === 'uzayyolu' ? 'Boşluğa ya da kırık panele bastın. ' : 'Bir çukura düştün. ';
    } else if (lastResult.status === 'won') {
      statusNote = 'Bu seviyeyi zaten çözdün, harikaydı! ';
    }
  }
  return `${statusNote}${hintText}`;
}

function formatElapsed(ms) {
  const totalSeconds = Math.max(1, Math.round(ms / 1000));
  if (totalSeconds < 60) return `${totalSeconds} saniyede`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes} dakika ${seconds} saniyede`;
}

// Ünite 3 (çizim modu) — ızgara hedefi yerine, çizilen segmentlerin (uzunluk +
// dönüş açısı dizisi) hedef şekille yeterince örtüşüp örtüşmediğine bakılır.
// Piksel piksel eşleşme aranmıyor — küçük tolerans payları var, çünkü asıl
// öğrenilmesi gereken "doğru algoritma", "doğru pikselde bitirme" değil.
const SHAPE_LENGTH_TOLERANCE = 15; // piksel
const SHAPE_ANGLE_TOLERANCE = 8; // derece

function normalizeAngle(deg) {
  let a = deg % 360;
  if (a > 180) a -= 360;
  if (a < -180) a += 360;
  return a;
}

// Ünite 7 - S2/S3: "tekrarla" ve/ya da "kaç derece dön" bloklarının belirli
// bir soketinde ÖĞRENCİNİN KENDİ OLUŞTURDUĞU bir DEĞİŞKEN kullanılmasını
// zorunlu kılan seviyeler için. Sabit bir sayı (ya da gölge/varsayılan
// math_number bloğu) bırakılırsa "Çalıştır"a basınca bir uyarı gösteriyoruz
// — kod yine de teknik olarak çalışırdı (200/300 piksel bir kare çizerdi),
// ama pedagojik hedef "değişken kullanmayı öğrenmek" olduğu için bunu
// atlamasına izin vermiyoruz.
function findConnectedBlocksOfType(startBlock, type, found) {
  found = found || [];
  let block = startBlock;
  while (block) {
    if (block.type === type) found.push(block);
    block.inputList.forEach((input) => {
      if (input.connection) {
        const target = input.connection.targetBlock();
        if (target) findConnectedBlocksOfType(target, type, found);
      }
    });
    block = block.getNextBlock();
  }
  return found;
}

// null = geçerli (çalıştırmaya devam et). String dönerse, o mesajı
// gösterip çalıştırmayı DURDURUYORUZ.
// Bir bloğun (ve soketlerine takılı her şeyin) İÇİNDE herhangi bir yerde
// "değişkeni oku" (variables_get) bloğu var mı diye DERİNLEMESİNE bakar —
// örn. "sayac = 4" koşulunun A tarafında bir "değişkeni oku" varsa bunu
// da geçerli sayıyoruz (sadece doğrudan taktığı bloğa değil).
function subtreeContainsVariableGet(block) {
  if (!block) return false;
  if (block.type === 'variables_get') return true;
  return block.inputList.some((input) => input.connection && subtreeContainsVariableGet(input.connection.targetBlock()));
}

function validateVariableUsage() {
  if (!currentLevel.requireVariableInRepeat && !currentLevel.requireVariableInTurn) return null;
  const starterType = currentLevel.character === 'orbi' ? 'orbi_basla' : 'kodro_basla';
  const starterBlock = workspace.getBlocksByType(starterType, false)[0];
  const firstInner = starterBlock ? starterBlock.getInputTargetBlock('DO') : null;
  if (!firstInner) return null; // boş program — başka bir kontrol zaten uyaracak

  if (currentLevel.requireVariableInRepeat) {
    // İki farklı geçerli yöntem kabul ediyoruz:
    //  1) "tekrarla [değişken] kere" — tekrar sayısı soketine doğrudan bir değişken takılı
    //  2) "[değişken] X olana kadar tekrarla" — döngü koşulunda bir değişken kullanılıyor
    const repeats = findConnectedBlocksOfType(firstInner, 'tekrarla');
    const okRepeat = repeats.some((b) => subtreeContainsVariableGet(b.getInputTargetBlock('TIMES')));
    const untilLoops = findConnectedBlocksOfType(firstInner, 'olana_kadar_tekrarla');
    const okUntil = untilLoops.some((b) => subtreeContainsVariableGet(b.getInputTargetBlock('COND')));
    if (!okRepeat && !okUntil) {
      return '"tekrarla" bloğunun tekrar sayısı kutusuna (ya da "olana kadar tekrarla" bloğunun koşuluna) sabit bir sayı yerine kendi oluşturduğun bir DEĞİŞKENİ takmalısın!';
    }
  }
  if (currentLevel.requireVariableInTurn) {
    const turns = findConnectedBlocksOfType(firstInner, 'saga_don_derece')
      .concat(findConnectedBlocksOfType(firstInner, 'sola_don_derece'));
    const ok = turns.some((b) => subtreeContainsVariableGet(b.getInputTargetBlock('DEG')));
    if (!ok) {
      return '"dön" bloğunun açı kutusuna da bir DEĞİŞKEN (ya da değişkenle yapılan bir hesaplama) takmalısın — sabit bir sayı yeterli değil!';
    }
  }
  return null;
}

function checkShapeMatch(drawnSegments, targetShape) {
  if (!targetShape || drawnSegments.length !== targetShape.length) return false;
  for (let i = 0; i < targetShape.length; i++) {
    const lenDiff = Math.abs(drawnSegments[i].length - targetShape[i].length);
    const turnDiff = Math.abs(normalizeAngle(drawnSegments[i].turn - targetShape[i].turn));
    if (lenDiff > SHAPE_LENGTH_TOLERANCE || turnDiff > SHAPE_ANGLE_TOLERANCE) return false;
  }
  return true;
}

// checkShapeMatch SADECE göreceli (uzunluk, dönüş açısı) diziliminie bakıyor
// — MUTLAK konumu hiç bilmiyor. Bu, "aynı şekli farklı bir yerden çizsen de
// olur" seviyeleri için doğru davranış (Ünite 3/7'nin çoğu). Ama Ünite 8 - S1
// gibi "şekiller BİRBİRİNE GÖRE belirli bir konumda olmalı" (üst üste binen
// kareler) seviyelerinde bu YETERSİZ — öğrenci araya "zıplama" koymadan üç
// kareyi tam üst üste çizse bile (uzunluk,dönüş) imzası BİREBİR AYNI çıkıyor
// (turnRight90'ların toplamı her iki durumda da eşit). Bu yüzden bu tarz
// seviyelerde MUTLAK koordinatları (engine.path) karşılaştıran bu ek
// fonksiyonu kullanıyoruz — level.targetPath, startX/startY'ye göre
// GÖRECELİ tanımlanıyor (offset olarak ekleniyor), böylece startXFrac
// değişse bile hedef hâlâ doğru hesaplanıyor.
function checkPathMatch(drawnPath, targetPathRelative, startX, startY) {
  if (!targetPathRelative || drawnPath.length !== targetPathRelative.length) return false;
  const tol = SHAPE_LENGTH_TOLERANCE;
  for (let i = 0; i < targetPathRelative.length; i++) {
    const d = drawnPath[i];
    const t = targetPathRelative[i];
    if (
      Math.abs(d.x1 - (t.x1 + startX)) > tol ||
      Math.abs(d.y1 - (t.y1 + startY)) > tol ||
      Math.abs(d.x2 - (t.x2 + startX)) > tol ||
      Math.abs(d.y2 - (t.y2 + startY)) > tol
    ) return false;
  }
  return true;
}

// Ünite 8'in fonksiyon seviyeleri (S3/S4/S5): şekil eşleşmesi TEK BAŞINA
// yeterli değil — öğrencinin GERÇEKTEN bir fonksiyon tanımlayıp
// çağırdığından emin olmamız gerekiyor, yoksa öğrenci S1'deki gibi tüm
// kodu elle kopyalayıp yine "doğru" şekli çizebilir ama dersin amacı olan
// fonksiyon kullanımını hiç öğrenmemiş olur. level.requiresFunctionUse:true
// olduğunda bu kontrol devreye giriyor; level.minFunctionDefinitions /
// level.minFunctionCalls ile (S5'teki "2 farklı fonksiyon, en az 4 çağrı"
// gibi) eşikler özelleştirilebiliyor.
function checkFunctionUsage(ws, level) {
  if (!level.requiresFunctionUse) return { ok: true };
  const blocks = ws.getAllBlocks(false);
  const defCount = blocks.filter(
    (b) => b.type === 'procedures_defnoreturn' || b.type === 'procedures_defreturn'
  ).length;
  const callCount = blocks.filter(
    (b) => b.type === 'procedures_callnoreturn' || b.type === 'procedures_callreturn'
  ).length;
  const minDefs = level.minFunctionDefinitions || 1;
  const minCalls = level.minFunctionCalls || 1;
  if (defCount < minDefs) return { ok: false, reason: 'defs' };
  if (callCount < minCalls) return { ok: false, reason: 'calls' };
  return { ok: true };
}

// Son çizgi tamamlansın, ORBİ sevinsin, sonra kazanma penceresi gelsin.
function celebrateDrawing() {
  drawPuppet.later(() => drawPuppet.setPenPose('celebrate'), stepMotionMs());
  cancelPendingWinModal();
  winModalTimerId = setTimeout(showWinModal, WIN_MODAL_DELAY_MS);
}

function handleDrawProgramFinished() {
  const name = getPuppetName();

  // Serbest çizim seviyeleri (level.freeform:true) — hedef şekil yok,
  // öğrenci ne çizerse çizsin bu bir "hata" değil. Şekil kontrolü hiç
  // yapılmadan doğrudan kutlama gösteriliyor.
  if (currentLevel.freeform) {
    Kodro.Sound.win();
    setStatus('Harika bir çizim!');
    soyle(`${name} istediği gibi çizdi — harika bir eser çıktı!`, true);
    gorevKukla('celebrate');
    completedLevels.add(currentLevel.id);
    savedSolutions.set(currentLevel.id, Blockly.Xml.domToText(Blockly.Xml.workspaceToDom(workspace)));
    Kodro.Progress.markLevelCompleted(currentLevel.id, levelEfficiency.get(currentLevel.id), savedSolutions.get(currentLevel.id));
    updateLevelButtons(currentLevel.id);
    celebrateDrawing();
    return;
  }

  // Ünite 7 - S9/S10: hedef şekil sabit değil — öğrencinin ORBİ'ye verdiği
  // cevaba (kaç kenarlı) göre ÇALIŞMA ANINDA hesaplanıyor. "720/kenar
  // sayısı piksel, 360/kenar sayısı derece" formülü burada da aynen
  // uygulanıyor ki karşılaştırma doğru sonuç versin.
  let targetShape = currentLevel.targetShape;
  if (currentLevel.dynamicTargetShape) {
    const n = engine.answer;
    targetShape = n
      ? Array.from({ length: n }, (_, i) => ({ length: 720 / n, turn: i === 0 ? 0 : 360 / n }))
      : null;
  }

  // Ünite 8 - S1/S2: şekiller birbirine göre BELİRLİ bir konumda olmalı
  // (üst üste binen kareler) — sadece göreceli (uzunluk,dönüş) kontrolü bu
  // seviyede yeterli değil (bkz. checkPathMatch tanımı). targetPath
  // tanımlıysa, mutlak konum kontrolünü otoriter kabul ediyoruz.
  const matched = currentLevel.targetPath
    ? checkPathMatch(engine.path, currentLevel.targetPath, engine.startX, engine.startY)
    : checkShapeMatch(engine.segments, targetShape);

  if (matched) {
    const fnCheck = checkFunctionUsage(workspace, currentLevel);
    if (!fnCheck.ok) {
      setStatus('Şekil doğru ama fonksiyon eksik');
      soyle(fnCheck.reason === 'defs'
        ? `Şekli doğru çizdin ama bu seviyede istenen sayıda FONKSİYON tanımlamadın — "Fonksiyonlar" kategorisinden "fonksiyon oluştur" bloğunu kullanmayı dene.`
        : `Şekli doğru çizdin ama fonksiyonu yeterince ÇAĞIRMADIN — aynı fonksiyonu birden fazla kez kullanmayı dene.`);
      gorevKukla('surprised');
      return;
    }
    Kodro.Sound.win();
    setStatus('Şekil tamamlandı!');
    soyle(`Harika iş çıkardın, ${name} şekli tam olarak çizdi!`, true);
    gorevKukla('celebrate');
    completedLevels.add(currentLevel.id);
    savedSolutions.set(currentLevel.id, Blockly.Xml.domToText(Blockly.Xml.workspaceToDom(workspace)));
    if (currentLevel.targetBlocks) {
      levelEfficiency.set(currentLevel.id, countActiveBlocks() <= currentLevel.targetBlocks ? 'ok' : 'over');
    }
    Kodro.Progress.markLevelCompleted(
      currentLevel.id,
      levelEfficiency.get(currentLevel.id),
      savedSolutions.get(currentLevel.id)
    );
    updateLevelButtons(currentLevel.id);
    celebrateDrawing();
    return;
  }

  setStatus('Şekil hedefle tam örtüşmedi');
  soyle(`${name} çizimi bitirdi ama hayalet şekille tam örtüşmedi — uzunlukları ve açıları kontrol et.`);
  drawPuppet.later(() => drawPuppet.setPenPose('surprised'), stepMotionMs());
  gorevKukla('surprised');
}

function showWinModal() {
  // Küçük sınıflarda konuşma bitmeden pencere açılmasın (en çok ~8 sn bekler)
  if (kucukMu() && window.speechSynthesis && speechSynthesis.speaking && (showWinModal.bekle = (showWinModal.bekle || 0) + 1) < 27) { winModalTimerId = setTimeout(showWinModal, 300); return; }
  showWinModal.bekle = 0;
  const blocksUsed = countActiveBlocks();
  const elapsedText = solveStartTime ? formatElapsed(Date.now() - solveStartTime - WIN_MODAL_DELAY_MS) : 'bilinmiyor';
  const idx = LEVEL_ORDER.indexOf(currentLevel.id);
  const hasNext = idx < LEVEL_ORDER.length - 1;

  winModalEl.querySelector('#win-modal-avatar').src = `./assets/${getPuppetKey()}/emotion_celebrate.svg`;
  winModalTitleEl.textContent = currentLevel.mode === 'oyun' ? 'Harika! Oyunun çalışıyor!' : currentLevel.mode === 'yapboz' ? 'Aferin! Resmi tamamladın!' : currentLevel.mode === 'olay' ? currentLevel.bitti || 'Tebrikler! Olayların çalışıyor!' : `Tebrikler! ${getPuppetName()} hedefe ulaştı!`;
  if (kucukMu()) Kodro.sesliOku(winModalTitleEl.textContent, true);
  winStatBlocksEl.textContent = blocksUsed;
  winStatTimeEl.textContent = elapsedText.replace(/ saniyede$/, ' sn').replace(' dakika ', ' dk ');
  // Yıldızlar: en kısa çözüm (ya da hedef yoksa) 3, fazla blokla 2
  const fazla = levelEfficiency.get(currentLevel.id) === 'over' && currentLevel.targetBlocks;
  document.querySelectorAll('#win-yildizlar span').forEach((y, i) => { y.className = i < (fazla ? 2 : 3) ? 'dolu' : ''; });
  const rozet = document.getElementById('win-rozet');
  rozet.hidden = !currentLevel.targetBlocks;
  if (currentLevel.targetBlocks) { const acilir = fazla && currentLevel.enKisa; rozet.textContent = acilir ? 'Daha kısası var! Göster ›' : fazla ? `Hedef ${currentLevel.targetBlocks}: daha kısası var!` : blocksUsed < currentLevel.targetBlocks ? 'Süper! Hedeften de kısa' : 'Tam hedef!'; rozet.className = `win-rozet ${fazla ? 'fazla' : 'tam'}`; rozet.disabled = !acilir; rozet.onclick = acilir ? kisaYoluGoster : null; }
  // Ünitedeki yer: bölüm noktaları
  document.getElementById('win-alt').textContent = `S${idx + 1} · ${currentLevel.title}`;
  const bitti = LEVEL_ORDER.filter((k) => completedLevels.has(k)).length;
  document.getElementById('win-noktalar').innerHTML = LEVEL_ORDER.map((k, i) => `<i class="${i === idx ? 'simdi' : completedLevels.has(k) ? 'bitti' : ''}" style="animation-delay:${0.5 + i * 0.04}s"></i>`).join('');
  document.getElementById('win-ilerleme-yazi').textContent = bitti === LEVEL_ORDER.length ? 'Ünite tamam! 🎉' : `${bitti} / ${LEVEL_ORDER.length} bölüm`;
  // Animasyonlar her açılışta baştan oynasın
  const kutu = winModalEl.querySelector('.win-yeni'); kutu.classList.remove('oynat'); void kutu.offsetWidth; kutu.classList.add('oynat');
  // Oyun Atölyesi'nin bütün bölümleri bitince sertifika düğmesi
  // İki oyun ünitesi (9 ve 10) bitince Oyun Atölyesi sertifikası
  document.getElementById('win-belge-btn').hidden = !(['ders9', 'ders10'].includes(Kodro.activeLessonId) && [...Kodro.ders9Order, ...Kodro.ders10Order].every((id) => completedLevels.has(id)));
  const sonrakiUnite = aktifSinif().lessonIds[uniteNo(Kodro.activeLessonId)];
  winNextBtn.style.display = hasNext || sonrakiUnite ? '' : 'none';
  winNextBtn.textContent = hasNext ? 'Sonraki Seviye ›' : 'Sonraki Ünite ›';
  codeInlineWrap.classList.remove('expanded');
  codeToggleBtn.classList.remove('expanded');
  winModalEl.hidden = false;
  konfeti();
}

winNextBtn.addEventListener('click', () => {
  winModalEl.hidden = true;
  const idx = LEVEL_ORDER.indexOf(currentLevel.id);
  const nextKey = LEVEL_ORDER[idx + 1];
  if (nextKey) goToLevel(nextKey);
  else { const u = aktifSinif().lessonIds[uniteNo(Kodro.activeLessonId)]; if (u) switchLesson(u); }
});

codeToggleBtn.addEventListener('click', () => {
  const isExpanded = codeInlineWrap.classList.contains('expanded');
  if (isExpanded) {
    codeInlineWrap.classList.remove('expanded');
    codeToggleBtn.classList.remove('expanded');
    return;
  }
  const pythonCode = Kodro.generatePythonCode(workspace);
  codePanelContentEl.textContent = pythonCode && pythonCode.trim() ? pythonCode : '# henüz blok eklenmedi';
  codeInlineWrap.classList.add('expanded');
  codeToggleBtn.classList.add('expanded');
});

winRetryBtn.addEventListener('click', () => {
  winModalEl.hidden = true;
  resetBtn.click();
});

restartLevelBtn.addEventListener('click', () => {
  loadLevel(currentLevel.id, false);
});

viewCodeBtn.addEventListener('click', () => {
  const pythonCode = Kodro.generatePythonCode(workspace);
  codeViewContentEl.textContent = pythonCode && pythonCode.trim() ? pythonCode : '# henüz blok eklenmedi';
  codeViewModalEl.hidden = false;
});

closeCodeViewBtn.addEventListener('click', () => {
  codeViewModalEl.hidden = true;
});

window.addEventListener('resize', () => {
  if (!engine) return;
  if (currentLevel.mode === 'draw') {
    sizeCanvasToFit();
    renderDrawScene();
  } else {
    refitGrid();
  }
  if (workspace) Blockly.svgResize(workspace);
});

// Sahne alanı pencere dışında da boyut değiştirebiliyor: konuşma balonu
// uzayınca, durum yazısı satır atlayınca, yazı tipi geç yüklenince... Izgara
// küçülürken karakter eski yerinde kalıyordu; artık alan her değiştiğinde
// ızgara ve karakter birlikte yeniden hizalanıyor.
function refitGrid() {
  if (!character || !currentLevel || currentLevel.mode === 'draw') return;
  sizeGridToFit();
  character.reposition(computeGridMetrics());
}
new ResizeObserver(() => {
  if (currentLevel && currentLevel.mode === 'draw') { sizeCanvasToFit(); renderDrawScene(); } else refitGrid();
}).observe(gridWrapperEl);

// Kodlama alanı / sahne sınırını fareyle sürükleyerek yeniden boyutlandırma
const colResizer = document.getElementById('col-resizer');
const codingColumnEl = document.querySelector('.coding-column');
const sceneColumnEl = document.querySelector('.scene-column');
const pageEl = document.querySelector('.page');
let isDraggingCol = false;

colResizer.addEventListener('mousedown', () => {
  isDraggingCol = true;
  colResizer.classList.add('dragging');
  document.body.style.userSelect = 'none';
});

window.addEventListener('mousemove', (e) => {
  if (!isDraggingCol) return;
  const rect = pageEl.getBoundingClientRect();
  const minWidth = 280;
  const maxWidth = rect.width - minWidth - 8;
  let codingWidth = e.clientX - rect.left;
  codingWidth = Math.max(minWidth, Math.min(codingWidth, maxWidth));
  codingColumnEl.style.flex = `0 0 ${codingWidth}px`;
  sceneColumnEl.style.flex = '1 1 auto';
  if (currentLevel && currentLevel.mode === 'draw') {
    sizeCanvasToFit();
    renderDrawScene();
  } else {
    refitGrid();
  }
  if (workspace) Blockly.svgResize(workspace);
});

window.addEventListener('mouseup', () => {
  if (!isDraggingCol) return;
  isDraggingCol = false;
  colResizer.classList.remove('dragging');
  document.body.style.userSelect = '';
});

// Başlangıç noktasını belirle: önce URL'den (anasayfadan gelen bağlantı),
// yoksa kayıtlı "kaldığı yer"den, o da yoksa Ünite 1'in ilk seviyesinden başla.
(function chooseStartingPoint() {
  const params = new URLSearchParams(window.location.search);
  const urlLesson = params.get('ders');
  const urlLevel = params.get('seviye');

  let startLessonId = 'ders1';
  if (urlLesson && Kodro.lessons[urlLesson]) {
    startLessonId = urlLesson;
  } else if (storedProgress.lastLessonId && Kodro.lessons[storedProgress.lastLessonId]) {
    startLessonId = storedProgress.lastLessonId;
  }
  Kodro.setActiveLesson(startLessonId);
  LEVEL_ORDER = Kodro.levelOrder;

  buildLessonTabs();
  buildLevelButtons();

  let startLevelId = LEVEL_ORDER[0];
  if (urlLevel && LEVEL_ORDER.includes(urlLevel)) {
    startLevelId = urlLevel;
  } else if (
    !urlLesson &&
    storedProgress.lastLevelId &&
    LEVEL_ORDER.includes(storedProgress.lastLevelId)
  ) {
    startLevelId = storedProgress.lastLevelId;
  }
  loadLevel(startLevelId);
  maybeShowAnlatim();
})();

document.getElementById('anlatim-btn').addEventListener('click', () => {
  Kodro.Sound.unlock();
  if (executor && executor.isRunning) { executor.pause(); runBtn.textContent = '▶ Çalıştır'; }
  Kodro.Anlatim.ac(Kodro.activeLessonId);
});

// Yardım düğmesindeki ORBİ; öğrenci bir süre takılırsa el sallayıp kendini hatırlatır
document.getElementById('yardim-kukla').innerHTML = Kodro.puppetSVG('orbi', 'front', 'happy');
let sonIslem = Date.now();
['pointerdown', 'keydown'].forEach((ad) => document.addEventListener(ad, () => { sonIslem = Date.now(); orbiAvatar.classList.remove('salla'); }, true));
setInterval(() => {
  if (Date.now() - sonIslem < 30000 || (executor && executor.isRunning) || !orbiThought.hidden) return;
  orbiAvatar.classList.remove('salla'); void orbiAvatar.offsetWidth; orbiAvatar.classList.add('salla');
}, 8000);
addEventListener('resize', () => { if (currentLevel && !geriBildirimTimer) goreviGoster(); });
if (document.fonts) document.fonts.ready.then(() => { if (currentLevel && !geriBildirimTimer) goreviGoster(); });
