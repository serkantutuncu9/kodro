// olay.js — 1. sınıf Ünite 9 (Olaylar) sahnesi: iki kukla, tuşlar, tıklama,
// kapı, lamba, ezgi. Mantık js/game/olay-motoru.js'te, bloklar
// js/blockly/olay-bloklari.js'te. main.js'ten önce yüklenir; onun genel
// değişkenlerini (workspace, currentLevel, gridEl ...) çağrı anında kullanır.
window.Kodro = window.Kodro || {};
(function () {
  const TUS = Kodro.Olay.TUS, ADIM = 400;
  const AD = { kodro: 'KODRO', orbi: 'ORBİ' };
  const YAPTI = { R: 'sağa gitti', L: 'sola gitti', U: 'yukarı gitti', D: 'aşağı gitti', Z: 'zıpladı', N: 'döndü' };
  const NOTA = { 1: 'davul', 2: 'zil', 3: 'duduk' };
  let m = null, gorunum = {}, kuklaEl = {}, canli = false, bitti = false, jeton = 0, kuyruk = {}, calisan = 0, tusBar = null, ezgiEl = null, harf = null, donus = null;
  const acikMi = () => !!m && currentLevel && currentLevel.mode === 'olay';
  const bekle = (ms, j) => new Promise((ok) => setTimeout(() => ok(j === jeton), ms));
  const baslik = (id) => { const o = currentLevel.olaylar.find((q) => q.id === id); return workspace.getTopBlocks(false).find((b) => b.type === Kodro.Olay.tip(id, o.kim)); };
  // Blok zincirini komut harflerine çevirir (tekrar bloğu açılır)
  function oku(b) {
    const l = [];
    for (let q = b; q; q = q.getNextBlock()) {
      if (q.type === 'tekrar_ok') { const ic = oku(q.getInputTargetBlock('DO')); for (let i = 0; i < Number(q.getFieldValue('N')) && l.length < 500; i++) l.push(...ic); } else l.push({ t: harf[q.type], blok: q });
    }
    return l;
  }
  const program = (id) => { const b = baslik(id); return b ? oku(b.getInputTargetBlock('DO')) : []; };
  const dogru = (id) => m.dogruMu(id, program(id).map((q) => q.t));

  // ---------- Kurulum ----------
  function sablon() {
    const zincir = (l) => (l.length ? `<block type="${Kodro.minikBlok[l[0].t]}">${l.length > 1 ? `<next>${zincir(l.slice(1))}</next>` : ''}</block>` : '');
    return `<xml xmlns="https://developers.google.com/blockly/xml">${currentLevel.olaylar.map((o) => `<block type="${Kodro.Olay.tip(o.id, o.kim)}"><statement name="DO">${zincir(o.hazir)}</statement></block>`).join('')}</xml>`;
  }
  function kur(kayitli) {
    kapat();
    m = engine = new Kodro.OlayMotoru(currentLevel);
    character = null; drawPuppet = null; if (drawScene) drawScene.stopBobbing();
    executor = { isRunning: false, destroy() {}, pause() {}, setSpeed() {} };
    harf = Object.fromEntries(Object.entries(Kodro.minikBlok).map(([h, t]) => [t, h]));
    gridEl.hidden = false; drawCanvasEl.hidden = true; puppetGlowEl.hidden = true; speedControlEl.hidden = true; charImg.innerHTML = ''; charImg.removeAttribute('style');
    tusCubugu(); ezgiSeridi();
    buildGrid(currentLevel); sizeGridToFit();
    currentLevel.ozel.forEach((o) => {
      const h = hucre(o.x, o.y), e = document.createElement('div');
      e.className = `olay-${o.tur}`;
      e.innerHTML = o.tur === 'kapi' ? '<i></i><i></i>' : '';
      if (o.tur === 'lamba') { e.setAttribute('role', 'button'); e.setAttribute('aria-label', 'Lamba'); e.addEventListener('pointerdown', (ev) => { ev.preventDefault(); olay('tik_lamba'); }); }
      h.style.overflow = 'visible'; h.appendChild(e);
    });
    Object.keys(currentLevel.kuklalar).forEach((ad) => {
      const el = document.createElement('div'); gridWrapperEl.appendChild(el);
      const v = new Kodro.CharacterView(el, ad); el.classList.add('olay-kukla'); el.dataset.kim = ad;
      el.setAttribute('role', 'button'); el.setAttribute('aria-label', AD[ad]);
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); olay(`tik_${ad}`); });
      gorunum[ad] = v; kuklaEl[ad] = el;
    });
    gridEl.style.setProperty('--lamba-yanik', `url("${Kodro.Olay.lambaResmi(true)}")`); gridEl.style.setProperty('--lamba-sonuk', `url("${Kodro.Olay.lambaResmi(false)}")`);
    blokAlani(kayitli);
    sahneyiSifirla(); cizimHazirla();
    document.body.classList.toggle('olay-kilitli', currentLevel.kilitli);
    codingToolbarTitleEl.textContent = 'Kodlama Alanı'; codingToolbarTitleEl.classList.remove('count-ok', 'count-over');
    runBtn.textContent = '▶ Çalıştır'; setControlsState('idle');
    if (currentLevel.kilitli) canliYap(); else setStatus('Blokları tak, sonra "Çalıştır"a bas');
  }
  function blokAlani(kayitli) {
    if (workspace) workspace.dispose();
    Kodro.blokGorunumu = 'ikon'; Kodro.tekrarVarsayilan = 2;
    Kodro.registerCustomBlocks(); Kodro.Olay.kaydet();
    const uygun = kayitli && currentLevel.olaylar.every((o) => kayitli.includes(`"${Kodro.Olay.tip(o.id, o.kim)}"`));
    const ac = (x) => { workspace = Kodro.initBlocklyWorkspace('blockly-div', currentLevel.allowedBlocks, null, 'kodro', null, null, null, { sablon: x, olcek: 1, enCok: currentLevel.enCok }); };
    try { ac(uygun ? kayitli : sablon()); } catch (e) { if (workspace) workspace.dispose(); document.getElementById('blockly-div').innerHTML = ''; ac(sablon()); }
    const kutu = workspace.getFlyout();
    if (!currentLevel.allowedBlocks.length && kutu) kutu.setVisible(false);
    currentLevel.olaylar.forEach((o) => {
      const b = baslik(o.id); b.setDeletable(false); b.setMovable(false);
      if (currentLevel.kilitli) b.getDescendants(false).forEach((d) => { d.setMovable(false); d.setDeletable(false); d.setEditable(false); });
    });
    diz();
    workspace.addChangeListener((e) => {
      if (e.isUiEvent) return;
      refreshBlockActivation();
      runBtn.classList.toggle('hazir', !canli && currentLevel.olaylar.every((o) => program(o.id).length));
      if (e.type === 'move' || e.type === 'create' || e.type === 'delete') { if (geriBildirimTimer && !canli) goreviGoster(); clearTimeout(diz.z); diz.z = setTimeout(() => { if (workspace && !workspace.isDragging()) yerles(); }, 60); }
    });
    refreshBlockActivation();
  }
  // Başlıklar yan yana sütunlara dizilir; ölçek, çözüm de sığacak şekilde seçilir
  let sutun = 1;
  const EN = 176, boyTahmin = (o) => 92 + Math.max(1, Kodro.OlayMotoru.duz(o.cozum).length, o.hazir.length) * 49;
  function diz() {
    const d = document.getElementById('blockly-div'), f = workspace.getFlyout(), fw = currentLevel.allowedBlocks.length && f ? f.getWidth() / workspace.getScale() : 0, l = currentLevel.olaylar;
    let iyi = 0;
    for (let s = 1; s <= Math.min(3, l.length); s++) {
      const boy = Array(s).fill(16); l.forEach((o) => { const i = boy.indexOf(Math.min(...boy)); boy[i] += boyTahmin(o) + 16; });
      const k = Math.min(1.3, (d.clientWidth - 24) / (fw + 14 + s * EN), (d.clientHeight - 24) / Math.max(...boy));
      if (k > iyi + 0.02) { iyi = k; sutun = s; }
    }
    workspace.setScale(Math.max(0.55, iyi)); yerles(true);
  }
  function yerles(ilk) {
    const l = currentLevel.olaylar, boy = Array(sutun).fill(16);
    if (ilk || l.length > sutun) {
      Blockly.Events.disable();
      l.forEach((o) => {
        const b = baslik(o.id); if (!b) return;
        const i = boy.indexOf(Math.min(...boy)), s = b.getRelativeToSurfaceXY(), t = Math.max(boyTahmin(o), b.getHeightWidth().height);
        const dx = 16 + i * EN - s.x, dy = boy[i] - s.y; if (Math.abs(dx) + Math.abs(dy) > 1) b.moveBy(dx, dy);
        boy[i] += t + 16;
      });
      Blockly.Events.enable();
    }
    if (ilk) workspace.scroll(workspace.getMetrics().absoluteLeft * 0, 0);
  }
  function tusCubugu() {
    const SIRA = ['tus_sol', 'tus_yukari', 'tus_asagi', 'tus_sag', 'tus_a', 'tus_d', 'tus_1', 'tus_2', 'tus_3', 'tus_bosluk'];
    const l = currentLevel.olaylar.filter((o) => o.id.startsWith('tus_')).sort((a, b) => SIRA.indexOf(a.id) - SIRA.indexOf(b.id));
    tusBar = document.createElement('div'); tusBar.className = 'olay-tuslar'; tusBar.hidden = !l.length;
    const kimler = [...new Set(l.map((o) => o.kim))], ayri = l.some((o) => o.id === 'tus_d') && kimler.length > 1;
    const dugme = (o) => `<button type="button" data-id="${o.id}" aria-label="${TUS[o.id][0]} tuşu"><img src="${Kodro.Olay.tusResmi(o.id)}" alt=""></button>`;
    tusBar.innerHTML = ayri ? kimler.map((k) => `<div class="grup"><img class="yuz" src="${Kodro.Olay.yuzResmi(k)}" alt="${AD[k]}">${l.filter((o) => o.kim === k).map(dugme).join('')}</div>`).join('') : `<div class="grup">${l.map(dugme).join('')}</div>`;
    tusBar.addEventListener('pointerdown', (e) => { const b = e.target.closest('button'); if (b) { e.preventDefault(); olay(b.dataset.id); } });
    gridWrapperEl.after(tusBar);
  }
  function ezgiSeridi() {
    if (!currentLevel.ezgi) return;
    ezgiEl = document.createElement('div'); ezgiEl.className = 'olay-ezgi';
    ezgiEl.innerHTML = currentLevel.ezgi.split('').map((n) => `<span style="--c:${Kodro.Olay.komutRengi(Kodro.minikBlok[n])}"><img src="${Kodro.Olay.komutResmi(Kodro.minikBlok[n])}" alt="${NOTA[n]}"></span>`).join('');
    gridWrapperEl.before(ezgiEl);
  }
  function kapat() {
    jeton++; clearTimeout(donus);
    Object.values(gorunum).forEach((v) => v.destroy()); Object.values(kuklaEl).forEach((e) => e.remove());
    if (tusBar) tusBar.remove(); if (ezgiEl) ezgiEl.remove();
    gridWrapperEl.querySelectorAll('.olay-balon, .yigin-ucan').forEach((e) => e.remove());
    gridEl.classList.remove('gece'); document.body.classList.remove('olay-canli', 'olay-kilitli');
    m = null; gorunum = {}; kuklaEl = {}; tusBar = ezgiEl = null; canli = bitti = false; kuyruk = {}; calisan = 0;
  }

  // ---------- Sahne ----------
  const hucre = (x, y) => gridEl.children[y * currentLevel.gridSize + x];
  const kuklaCiz = (ad, ms = 0) => gorunum[ad].render(m.kukla[ad], computeGridMetrics(), { moveMs: ms });
  function taslar() {
    gridEl.querySelectorAll('.grid-cell').forEach((c) => { c.classList.remove('item', 'yigin', 'ustunde', 'gunduz', 'yeni'); c.querySelectorAll('.yigin-tane').forEach((t) => t.remove()); });
    m.nesneler.forEach((q) => {
      if (q.count <= 0) return;
      const c = hucre(q.x, q.y); c.classList.add('yigin'); c.classList.toggle('gunduz', !!q.gece); if (currentLevel.rastgele) c.classList.add('yeni');
      Kodro.Karo.yiginCiz(c, q.type, q.count);
    });
  }
  function sahneyiSifirla() {
    jeton++; clearTimeout(donus); kuyruk = {}; calisan = 0; bitti = false;
    m.reset(); taslar();
    gridEl.classList.remove('gece'); gridEl.querySelectorAll('.olay-kapi').forEach((k) => k.classList.remove('acik'));
    Object.keys(gorunum).forEach((ad) => { gorunum[ad].cancelTimers(); kuklaEl[ad].classList.remove('gizli', 'olay-zip', 'olay-dondur'); gorunum[ad].viewKey = null; kuklaCiz(ad); });
    if (cizimSvg) cizimCiz();
    if (ezgiEl) ezgiGoster();
    if (workspace) workspace.highlightBlock(null);
    sayac();
  }
  const sayac = () => { if (currentLevel.collectGoal) collectProgressCountEl.textContent = String(m.toplanan); };
  const ezgiGoster = () => [...ezgiEl.children].forEach((s, i) => { s.classList.toggle('calindi', i < m.calinan); s.classList.toggle('sira', i === m.calinan); });
  function boyutla() { if (!acikMi() || gridEl.hidden) return; sizeGridToFit(); const o = computeGridMetrics(); Object.values(gorunum).forEach((v) => v.reposition(o)); }
  new ResizeObserver(() => { if (acikMi()) boyutla(); }).observe(document.getElementById('grid-wrapper'));
  addEventListener('resize', () => { if (acikMi() && workspace) requestAnimationFrame(() => { if (acikMi()) { Blockly.svgResize(workspace); diz(); } }); });

  // ---------- Çalıştır / Sıfırla ----------
  function canliYap() {
    canli = true; document.body.classList.add('olay-canli'); runBtn.classList.remove('hazir'); runBtn.blur();
    setControlsState('running'); resetBtn.style.display = '';
    setStatus('Oyun açık: tuşlara bas, kuklalara tıkla');
  }
  function calistir() {
    if (bitti) return;
    if (solveStartTime === null) solveStartTime = Date.now();
    cancelPendingWinModal();
    if (!currentLevel.olaylar.some((o) => program(o.id).length)) { soyle('Önce bir bloğu olayın içine tak!'); gorevKukla('thinking'); yardimEli(); return; }
    sahneyiSifirla(); canliYap();
    soyle(currentLevel.oyna, true); gorevKukla('guiding');
  }
  function sifirla() {
    cancelPendingWinModal(); canli = false; document.body.classList.remove('olay-canli');
    sahneyiSifirla(); setControlsState('idle'); goreviGoster();
    if (currentLevel.kilitli) canliYap(); else setStatus('Başa döndü. Bloklarına bak, yeniden çalıştır');
  }

  // ---------- Olaylar ----------
  function olay(id) {
    if (!acikMi() || bitti || !winModalEl.hidden || document.querySelector('.anlatim')) return;
    Kodro.Sound.unlock(); Kodro.Hayalet.sil(); sonHamle = Date.now();
    const o = currentLevel.olaylar.find((q) => q.id === id), dugme = tusBar && tusBar.querySelector(`[data-id="${id}"]`);
    if (dugme) { dugme.classList.remove('basili'); void dugme.offsetWidth; dugme.classList.add('basili'); setTimeout(() => dugme.classList.remove('basili'), 180); }
    if (!o) { const k = id.slice(4); if (gorunum[k]) gorunum[k].nod(); return; } // bu bölümde kodu olmayan kukla
    if (!canli) { soyle('Önce yeşil Çalıştır düğmesine bas!'); runBtn.classList.add('hazir'); return; }
    if (solveStartTime === null) solveStartTime = Date.now();
    const kim = o.kim, k = (kuyruk[kim] = kuyruk[kim] || []);
    if (k.length >= 2) return; // üst üste basılan tuşlar birikmesin
    k.push(id); if (k.length === 1) sirayiCalistir(kim);
  }
  async function sirayiCalistir(kim) {
    const j = jeton; calisan++;
    while (kuyruk[kim] && kuyruk[kim].length) { await calistirOlay(kuyruk[kim][0], j); if (j !== jeton) return; kuyruk[kim].shift(); }
    calisan--; if (!calisan) kontrol();
  }
  async function calistirOlay(id, j) {
    const o = currentLevel.olaylar.find((q) => q.id === id), p = program(id);
    if (!p.length) { soyle(`Bu olayın içi boş! İçine bir blok tak.`); const b = baslik(id); workspace.highlightBlock(b.id); await bekle(700, j); if (j === jeton) workspace.highlightBlock(null); return; }
    let tamam = true;
    for (const q of p) {
      workspace.highlightBlock(q.blok.id);
      const r = m.uygula(o.kim, q.t);
      await oynat(o.kim, q.t, r, j);
      if (j !== jeton) return;
      if (!r.ok) { tamam = false; if (r.carpti || r.bos) break; }
    }
    workspace.highlightBlock(null);
    const d = dogru(id);
    if (tamam && d) m.olayBitti(id);
    if (!d && !bitti) {
      const y = YAPTI[p[0].t], ne = id.startsWith('tik_') ? `${AD[id.slice(4)] ? `${AD[id.slice(4)]}’ya`.replace('ORBİ’ya', 'ORBİ’ye') : 'Lambaya'} tıkladın` : `${TUS[id][0]} tuşuna bastın`;
      soyle(`${ne}${y ? ` ama ${AD[o.kim] || 'kukla'} ${y}` : ''}! İçindeki bloğa bir daha bak.`); gorevKukla('thinking');
    }
  }
  function balon(ad, resim, renk) {
    const r = kuklaEl[ad].getBoundingClientRect(), w = gridWrapperEl.getBoundingClientRect(), e = document.createElement('img');
    e.className = 'olay-balon'; e.src = resim; e.style.cssText = `left:${r.left - w.left + r.width / 2}px;top:${r.top - w.top}px;width:${r.width * 0.5}px;background:${renk || '#fff'}`;
    gridWrapperEl.appendChild(e); setTimeout(() => e.remove(), 900);
  }
  const hareket = (el, sinif, ms) => { el.classList.remove(sinif); void el.offsetWidth; el.classList.add(sinif); setTimeout(() => el.classList.remove(sinif), ms); };
  async function oynat(ad, t, r, j) {
    const el = kuklaEl[ad], v = gorunum[ad];
    if ('RLUD'.includes(t)) {
      if (r.ok) {
        kuklaCiz(ad, ADIM); Kodro.Sound.step(ad, ADIM);
        if (r.cizgi) { cizimEkle(r.cizgi, ADIM); }
        const uz = m.tas(m.kukla[ad].x, m.kukla[ad].y);
        gridEl.querySelectorAll('.ustunde').forEach((c) => c.classList.remove('ustunde'));
        if (uz && !currentLevel.oto) hucre(uz.x, uz.y).classList.add('ustunde');
        if (!(await bekle(ADIM, j))) return;
        if (r.alindi) { alindi(r.alindi, ad); await bekle(160, j); }
      } else { kuklaCiz(ad); v.bump(); Kodro.Sound.crash(); if (r.carpti === 'kapi') soyle('Kapı kapalı! Önce kapıyı aç.'); await bekle(450, j); }
      return;
    }
    if (t === 'Z') { hareket(el, 'olay-zip', 620); Kodro.Sound.cal('zipla'); await bekle(640, j); return; }
    if (t === 'N') { hareket(el, 'olay-dondur', 760); Kodro.Sound.turn(); await bekle(780, j); return; }
    if (t === 'P') {
      if (r.ok) { alindi(r.alindi, ad); await bekle(330, j); if (r.yeni && j === jeton) taslar(); } else { v.nod(); Kodro.Sound.crash(); soyle('Burada taş yok! Önce taşın üstüne git.'); await bekle(400, j); }
      return;
    }
    if (t === 'Q') { if (kuklaEl[ad]) v.nod(); gridEl.querySelectorAll('.olay-kapi').forEach((k) => k.classList.add('acik')); Kodro.Sound.cal('kapi'); await bekle(650, j); return; }
    if (t === 'I') { gridEl.classList.toggle('gece', m.gece); Kodro.Sound.cal(m.gece ? 'gece' : 'gunduz'); await bekle(650, j); return; }
    if (t === 'G' || t === 'V') { if (el) { el.classList.toggle('gizli', m.kukla[ad].gizli); } Kodro.Sound.cal(t === 'G' ? 'gizlen' : 'gorun'); await bekle(550, j); return; }
    if (NOTA[t]) {
      Kodro.Sound.cal(NOTA[t]); v.nod(); hareket(el, 'olay-ritim', 300); balon(ad, Kodro.Olay.komutResmi(Kodro.minikBlok[t]), Kodro.Olay.komutRengi(Kodro.minikBlok[t]));
      if (r.yanlis) { ezgiEl.classList.remove('salla'); void ezgiEl.offsetWidth; ezgiEl.classList.add('salla'); }
      ezgiGoster(); await bekle(260, j); return;
    }
    if (el) { Kodro.Sound.turn(); v.nod(); balon(ad, Kodro.renkSimgesi(m.renk)); await bekle(260, j); }
  }
  function alindi(q, ad) { Kodro.Karo.yiginAl(hucre(q.x, q.y), gridWrapperEl, 0); Kodro.Sound.collect(); gorunum[ad].collect(); sayac(); }

  // ---------- Bitti mi? ----------
  function yeniden(metin, ms = 1700) {
    soyle(metin); gorevKukla('thinking'); bitti = true;
    donus = setTimeout(() => { if (acikMi()) { sahneyiSifirla(); } }, ms);
  }
  function kontrol() {
    if (bitti || !canli) return;
    const hepsi = currentLevel.olaylar.every((o) => dogru(o.id));
    if (m.tamam()) { if (hepsi) kazan(); else { soyle('Çok iyi! Ama bir olayın bloğu eksik ya da yanlış. Onu da düzelt.'); gorevKukla('thinking'); } return; }
    const h = m.cizimHatasi();
    if (h) { yeniden(h === 'renk' ? 'Bu çizginin rengi başka! Önce doğru renk tuşuna bas.' : 'Kesik çizginin dışına çıktın! Baştan çizelim.'); return; }
    if (!hepsi) return;
    if (m.sonraki() === null) { yeniden(currentLevel.kilitli ? 'Bir kristal geride kaldı! Kodları bir daha oku, sırayı değiştir.' : 'Bir taş geride kaldı! Baştan deneyelim.'); return; }
    if (currentLevel.geriDon) {
      const uzakta = Object.entries(currentLevel.kuklalar).some(([ad, k]) => m.kukla[ad].x !== k.x || m.kukla[ad].y !== k.y);
      if (uzakta) yeniden(currentLevel.items.some((q) => q.gece) ? 'Yıldızlar gündüz görünmez! Önce lambaya tıkla, gece olsun.' : 'Olmadı! Önce kapıyı aç.');
    }
  }
  function kazan() {
    bitti = true;
    Kodro.Sound.win(0.2); Object.values(gorunum).forEach((v) => v.later(() => v.setLook('down', 'celebrate', true), 150));
    const xml = Blockly.Xml.domToText(Blockly.Xml.workspaceToDom(workspace));
    soyle(currentLevel.bitti || 'Harika! Olayların çalışıyor!', true); gorevKukla('celebrate'); setStatus('Bölüm tamam!');
    completedLevels.add(currentLevel.id); savedSolutions.set(currentLevel.id, xml);
    Kodro.Progress.markLevelCompleted(currentLevel.id, undefined, xml);
    updateLevelButtons(currentLevel.id);
    winModalTimerId = setTimeout(showWinModal, WIN_MODAL_DELAY_MS);
  }

  // ---------- Yardım eli ----------
  function hamle() {
    if (!acikMi() || bitti || calisan || !winModalEl.hidden || workspace.isDragging()) return null;
    const orta = (el) => { const r = el.getBoundingClientRect(); return { tip: 'tik', a: { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height } }; };
    for (const o of currentLevel.olaylar) {
      if (dogru(o.id) && program(o.id).length === Kodro.OlayMotoru.duz(o.cozum).length) continue;
      const f = programFarki(o.cozum, baslik(o.id).getInput('DO').connection);
      if (f) return farkHamlesi(f);
    }
    if (!canli) return orta(runBtn);
    const id = m.sonraki();
    if (!id) return null;
    return orta(id === 'tik_lamba' ? gridEl.querySelector('.olay-lamba') : id.startsWith('tik_') ? kuklaEl[id.slice(4)] : tusBar.querySelector(`[data-id="${id}"]`));
  }

  // Klavye: yalnız bu bölümün tuşları dinlenir (sayfa kaymasın, düğmeye basılmasın)
  const TUS_ID = Object.fromEntries(Object.entries(TUS).map(([id, t]) => [t[1], id]));
  addEventListener('keydown', (e) => {
    if (!acikMi() || !winModalEl.hidden || document.querySelector('.anlatim') || e.ctrlKey || e.metaKey || e.altKey) return;
    const h = (e.key || '').toLocaleLowerCase('en'), id = TUS_ID[e.code] && !/^Key/.test(e.code) ? TUS_ID[e.code] : { a: 'tus_a', d: 'tus_d', 1: 'tus_1', 2: 'tus_2', 3: 'tus_3', ' ': 'tus_bosluk' }[h];
    if (!id || !currentLevel.olaylar.some((o) => o.id === id)) return;
    const t = e.target;
    if (t && t.closest && t.closest('input, textarea, select, .blocklyDropDownDiv, .blocklyWidgetDiv')) return;
    e.preventDefault(); e.stopPropagation();
    if (e.repeat && (/tus_(\d|bosluk)/.test(id) || calisan)) return;
    olay(id);
  }, true);
  addEventListener('keyup', (e) => { if (acikMi() && e.code === 'Space' && !e.target.closest('input, textarea, select')) e.preventDefault(); }, true);

  Kodro.OlayDers = { kur, kapat, calistir, sifirla, hamle, olay, motor: () => m, canli: () => canli, mesgul: () => calisan > 0 || bitti };
})();
