// certificate.js
// Sertifika sayfasının tüm mantığı: şablon görselinin üzerine kanvasla metin
// çizip (gerçek Cinzel + Cormorant Garamond fontlarıyla), tek ya da toplu
// olarak jsPDF ile PDF'e aktarma.
//
// ÖNEMLİ: Sertifikanın tasarımı (çerçeve, köşelikler, KODRO logosu, başlık,
// süsleme) hiç DOKUNULMADAN kullanıcının onayladığı son PPTX'ten birebir
// çıkarılmış bir zemin görseli (assets/certificate/template.png). Bu script
// SADECE üç değişken metni (öğrenci adı, öğretmen adı, branş) o görselin
// üzerine, tasarımdaki TAM konum/font/renk bilgileriyle çiziyor.

(function () {
  // Şablondaki üç metin kutusunun PPTX'ten çıkarılan TAM konumları — slayt
  // genişliği/yüksekliğine oranlı (0-1) olarak saklanıyor, böylece kanvas
  // hangi boyutta olursa olsun aynı göreli konuma denk geliyor.
  const LAYOUT = {
    student: { cx: 0.4992, cy: 0.4757, fontFrac: 0.07563, color: '#194779', font: 'Cinzel', upper: true },
    teacher: { cx: 0.7129, cy: 0.7297 + 0.0406 / 2, fontFrac: 0.03025, color: '#000000', font: 'Cinzel', upper: true },
    branch:  { cx: 0.7129, cy: 0.7919 + 0.02924 / 2, fontFrac: 0.02521, color: '#000000', font: 'Cormorant Garamond', upper: false },
  };

  const PLACEHOLDER = {
    student: 'ÖĞRENCİ ADI SOYADI',
    teacher: 'ÖĞRETMEN ADI SOYADI',
    branch: 'Bilişim Teknolojileri Öğretmeni',
  };

  const TEMPLATE_SRC = window.KODRO_CERT_TEMPLATE; // certificate-template-data.js içinde gömülü
  const RENDER_W = 2400;
  const RENDER_H = 1697; // şablon görseliyle aynı oran (A4 yatay, 297x210mm)

  let templateImg = null;
  let fontsReady = false;

  function loadTemplate() {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => { templateImg = img; resolve(img); };
      img.onerror = reject;
      img.src = TEMPLATE_SRC;
    });
  }

  function loadFonts() {
    return Promise.all([
      document.fonts.load('400 60px Cinzel'),
      document.fonts.load('400 40px "Cormorant Garamond"'),
    ]).then(() => { fontsReady = true; });
  }

  // Türkçe büyük harfe çevirme — JS'in varsayılan toUpperCase()'i 'i' harfini
  // 'İ' yerine 'I' yapıyor, bu da Türkçe isimlerde yanlış görünüyor.
  // 'tr-TR' locale'i doğru çeviriyor (i→İ, ı→I).
  function turkishUpper(str) {
    return (str || '').toLocaleUpperCase('tr-TR');
  }

  function drawField(ctx, w, h, key, rawValue) {
    const cfg = LAYOUT[key];
    const value = (rawValue || '').trim();
    const displayText = value ? (cfg.upper ? turkishUpper(value) : value) : PLACEHOLDER[key];
    const isPlaceholder = !value;

    const fontPx = Math.round(cfg.fontFrac * h);
    ctx.font = `400 ${fontPx}px "${cfg.font}"`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isPlaceholder ? 'rgba(0,0,0,0.22)' : cfg.color;
    ctx.fillText(displayText, cfg.cx * w, cfg.cy * h);
  }

  function renderCertificate(ctx, w, h, data) {
    ctx.clearRect(0, 0, w, h);
    if (templateImg) ctx.drawImage(templateImg, 0, 0, w, h);
    drawField(ctx, w, h, 'student', data.student);
    drawField(ctx, w, h, 'teacher', data.teacher);
    drawField(ctx, w, h, 'branch', data.branch);
  }

  // Yüksek çözünürlüklü, ekranda görünmeyen bir kanvasta çizip PNG data-URL
  // döndürür — PDF'e bu ekleniyor (önizleme kanvası ekran çözünürlüğü
  // yeterince yüksek olmayabilir).
  function renderToDataUrl(data) {
    const canvas = document.createElement('canvas');
    canvas.width = RENDER_W;
    canvas.height = RENDER_H;
    const ctx = canvas.getContext('2d');
    renderCertificate(ctx, RENDER_W, RENDER_H, data);
    // JPEG kullanıyoruz: PNG, ince çizgili/desenli zeminlerde (sertifikanın
    // arka planındaki ince çizgi dokusu gibi) çok kötü sıkışıyor — tek bir
    // sertifika 10+ MB'a çıkabiliyor. JPEG %92 kalite, gözle fark edilmez
    // ama toplu üretimde dosya boyutunu makul tutuyor.
    return canvas.toDataURL('image/jpeg', 0.92);
  }

  function safeFileName(str, fallback) {
    const clean = (str || '').trim().replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '_');
    return clean || fallback;
  }

  // ----- Sayfa hazır olduğunda -----
  document.addEventListener('DOMContentLoaded', () => {
    const previewCanvas = document.getElementById('preview-canvas');
    const previewCtx = previewCanvas.getContext('2d');

    const modeTabs = document.querySelectorAll('.cert-mode-tab');
    const panelSingle = document.getElementById('panel-single');
    const panelBulk = document.getElementById('panel-bulk');
    let currentMode = 'single';

    const singleTeacher = document.getElementById('single-teacher');
    const singleBranch = document.getElementById('single-branch');
    const singleStudent = document.getElementById('single-student');
    const singleDownloadBtn = document.getElementById('single-download-btn');

    const bulkTeacher = document.getElementById('bulk-teacher');
    const bulkBranch = document.getElementById('bulk-branch');
    const bulkStudents = document.getElementById('bulk-students');
    const bulkCountEl = document.getElementById('bulk-count');
    const bulkDownloadBtn = document.getElementById('bulk-download-btn');
    const bulkProgressEl = document.getElementById('bulk-progress');

    function currentPreviewData() {
      if (currentMode === 'single') {
        return { student: singleStudent.value, teacher: singleTeacher.value, branch: singleBranch.value };
      }
      const names = parseStudentList(bulkStudents.value);
      return { student: names[0] || '', teacher: bulkTeacher.value, branch: bulkBranch.value };
    }

    function updatePreview() {
      previewCanvas.width = RENDER_W;
      previewCanvas.height = RENDER_H;
      renderCertificate(previewCtx, RENDER_W, RENDER_H, currentPreviewData());
    }

    // Excel/Word'den yapıştırılan listeleri ayrıştırır: satır satır böler,
    // her satırda birden fazla hücre (sekme ile ayrılmış) varsa ilk dolu
    // hücreyi öğrenci adı olarak alır.
    function parseStudentList(raw) {
      return (raw || '')
        .split(/\r?\n/)
        .map((line) => {
          const cell = line.split('\t').map((c) => c.trim()).find((c) => c.length > 0);
          return (cell || '').trim();
        })
        .filter((name) => name.length > 0);
    }

    function updateBulkCount() {
      const n = parseStudentList(bulkStudents.value).length;
      bulkCountEl.textContent = n === 0 ? '0 öğrenci' : n === 1 ? '1 öğrenci' : `${n} öğrenci`;
    }

    // ----- Mod sekmeleri -----
    modeTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        modeTabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        currentMode = tab.dataset.mode;
        panelSingle.hidden = currentMode !== 'single';
        panelBulk.hidden = currentMode !== 'bulk';
        updatePreview();
      });
    });

    // ----- Tekli mod -----
    [singleTeacher, singleBranch, singleStudent].forEach((el) => {
      el.addEventListener('input', updatePreview);
    });

    singleDownloadBtn.addEventListener('click', () => {
      const data = { student: singleStudent.value, teacher: singleTeacher.value, branch: singleBranch.value };
      const dataUrl = renderToDataUrl(data);
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      doc.addImage(dataUrl, 'JPEG', 0, 0, 297, 210);
      const fname = safeFileName(data.student, 'Ogrenci') + '_Sertifika.pdf';
      doc.save(fname);
    });

    // ----- Toplu mod -----
    bulkStudents.addEventListener('input', () => { updateBulkCount(); updatePreview(); });
    [bulkTeacher, bulkBranch].forEach((el) => el.addEventListener('input', updatePreview));

    bulkDownloadBtn.addEventListener('click', async () => {
      const names = parseStudentList(bulkStudents.value);
      if (names.length === 0) {
        bulkProgressEl.hidden = false;
        bulkProgressEl.textContent = 'Önce en az bir öğrenci adı girmelisin.';
        return;
      }
      bulkDownloadBtn.disabled = true;
      bulkProgressEl.hidden = false;

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const teacher = bulkTeacher.value;
      const branch = bulkBranch.value;

      for (let i = 0; i < names.length; i++) {
        bulkProgressEl.textContent = `Oluşturuluyor... (${i + 1}/${names.length}) — ${names[i]}`;
        // Arayüzün metni güncelleyebilmesi için bir sonraki kareye kadar bekle
        // (yoksa sıkı döngü boyunca ekran hiç yenilenmez).
        await new Promise((r) => setTimeout(r, 0));

        const dataUrl = renderToDataUrl({ student: names[i], teacher, branch });
        if (i > 0) doc.addPage();
        doc.addImage(dataUrl, 'JPEG', 0, 0, 297, 210);
      }

      bulkProgressEl.textContent = 'PDF indiriliyor...';
      await new Promise((r) => setTimeout(r, 0));
      doc.save('Kodro_Sertifikalar.pdf');

      bulkProgressEl.textContent = `${names.length} sertifika oluşturuldu.`;
      bulkDownloadBtn.disabled = false;
    });

    // ----- Başlangıç -----
    Promise.all([loadTemplate(), loadFonts()]).then(updatePreview);
    updateBulkCount();
  });
})();
