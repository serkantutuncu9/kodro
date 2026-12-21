// draw-scene.js
// Ders 3'ün kanvas sahnesi: hayalet (silik) hedef şekli, öğrencinin çizdiği
// lazer çizgisini ve ORBİ'yi çiziyor. GridEngine'in ızgara render mantığından
// tamamen bağımsız.

window.Kodro = window.Kodro || {};

class DrawSceneView {
  // onPose({x,y,heading,drawing,moving,color}): her karede ORBİ'nin kanvas
  // koordinatlarındaki yeri — ORBİ artık kanvasa değil, üstündeki kuklaya çiziliyor.
  constructor(canvasEl, onPose) {
    this.canvas = canvasEl;
    this.ctx = canvasEl.getContext('2d');
    this.onPose = onPose;
    this.shown = null; // ekranda o an görünen {x,y,heading}
    this.tween = null; // süren hareket: {from,to,start,ms,drawing}
    this.ghostSegments = []; // {x1,y1,x2,y2} — hedef şeklin hayalet çizgileri
    this.showGhost = false; // sadece level.showGhost:true olan seviyelerde açılır
    this.staticShapes = []; // sahnede sabit duran, öğrencinin çizmediği şekiller (örn. S10'daki ev gövdesi)
    this._lastState = null;
    this._lastPath = null;
    this._bobRAF = null;
    // Ders 8: metal levha yerine defter kağıdı zemini. 'single' = tek
    // büyük kopya tüm kanvası kaplıyor (bir defter sayfası gibi). 'grid9x9'
    // = doku 9x9 hücreye bölünüp her hücreye birer kopya geliyor (ince
    // çizgilerle ayrılmış küçük kareler — kareli defter hissi). Görsel
    // seviye yüklenmeden önce hazır olmayabileceği için ayrı bir Image
    // nesnesiyle, kendi "yüklendi mi" bayrağıyla takip ediyoruz.
    this.paperTileMode = null; // null | 'single' | 'grid9x9'
    this.paperImg = new Image();
    this.paperImg.src = './assets/tiles/sketchbook_paper.jpg';
  }

  setPaperTileMode(mode) {
    this.paperTileMode = mode || null;
  }

  resize(widthPx, heightPx) {
    this.canvas.width = widthPx;
    this.canvas.height = heightPx;
  }

  // staticShapes: [{type:'rect', x0,y0,x1,y1} | {type:'line', x0,y0,x1,y1}]
  // Öğrencinin çizmediği, sahnede zaten hazır duran dekor parçaları (örn.
  // bir evin duvarları + pencereleri) — ghost'tan farklı olarak KESİKLİ
  // değil, SOLİD çiziliyor, çünkü bunlar zaten "tamamlanmış" kabul ediliyor.
  setStaticShapes(shapes) {
    this.staticShapes = shapes || [];
  }

  // ghostProgram: gerçek Executor komutlarıyla AYNI formatta bir dizi
  // ({type, value, dir}) — "doğru çözüm"ü birebir simüle ederek hayalet
  // şekli üretiyoruz. Bunu, sadece {length,turn} bilgisinden türetmek
  // YETERSİZDİ: "geri" yönü ve "ileri atla" (zıplama) çizim yapmadan yer
  // değiştirdiği için, şekli doğru yeniden oluşturmak için DrawEngine'deki
  // gerçek hareket mantığının birebir aynısını burada da uyguluyoruz.
  // showGhost: bu seviyede hayalet şeklin gösterilip gösterilmeyeceği —
  // seviye tanımındaki level.showGhost alanından geliyor (main.js).
  setTarget(ghostProgram, startX, startY, startHeading, showGhost) {
    this.ghostSegments = [];
    this.showGhost = !!showGhost;
    let x = startX;
    let y = startY;
    let heading = startHeading;
    (ghostProgram || []).forEach((cmd) => {
      if (cmd.type === 'saga_don_derece') {
        heading = (heading + cmd.value) % 360;
        return;
      }
      if (cmd.type === 'sola_don_derece') {
        heading = (heading - cmd.value + 360) % 360;
        return;
      }
      if (cmd.type !== 'ileri_ciz' && cmd.type !== 'ileri_atla') return; // renk_* komutları geometriyi etkilemez
      const sign = cmd.dir === 'GERI' ? -1 : 1;
      const rad = (heading * Math.PI) / 180;
      const nx = x + sign * cmd.value * Math.sin(rad);
      const ny = y - sign * cmd.value * Math.cos(rad);
      if (cmd.type === 'ileri_ciz') this.ghostSegments.push({ x1: x, y1: y, x2: nx, y2: ny });
      x = nx;
      y = ny;
    });
  }

  // Sahneyi sürekli yenileyen döngü — ORBİ'nin kayması ve çizginin uzaması burada ilerliyor.
  startBobbing() {
    if (this._bobRAF) return;
    const tick = () => {
      this._renderFrame();
      this._bobRAF = requestAnimationFrame(tick);
    };
    this._bobRAF = requestAnimationFrame(tick);
  }

  stopBobbing() {
    if (this._bobRAF) {
      cancelAnimationFrame(this._bobRAF);
      this._bobRAF = null;
    }
  }

  // ms > 0: ORBİ yeni duruma bu sürede KAYARAK gider, yeni çizgi de onunla
  // birlikte uzar. turn: işaretli dönüş açısı (sağ +, sol -) — 270° sağa
  // dönüş gerçekten sağdan dönsün diye motorun 0-360 açısı yerine kullanılıyor.
  render(state, drawnPath, { ms = 0, turn = 0, drawing = false } = {}) {
    const to = { x: state.x, y: state.y, heading: state.heading };
    if (ms > 0 && this.shown) {
      const from = this.shown;
      const base = this.tween ? this.tween.to.heading : from.heading;
      to.heading = base + turn;
      this.tween = { from: { ...from }, to, start: performance.now(), ms, drawing };
    } else {
      this.tween = null;
      this.shown = to;
    }
    this._lastState = state;
    this._lastPath = drawnPath;
    this._renderFrame();
  }

  _advance() {
    const tw = this.tween;
    if (!tw) return { t: 1, drawing: false, moving: false };
    const t = Math.min(1, (performance.now() - tw.start) / tw.ms);
    const mix = (a, b) => a + (b - a) * t;
    this.shown = { x: mix(tw.from.x, tw.to.x), y: mix(tw.from.y, tw.to.y), heading: mix(tw.from.heading, tw.to.heading) };
    const moving = tw.from.x !== tw.to.x || tw.from.y !== tw.to.y;
    if (t >= 1) this.tween = null;
    return { t, drawing: tw.drawing && t < 1, moving: moving && t < 1 };
  }

  _renderFrame() {
    const state = this._lastState;
    if (!state) return;
    const step = this._advance();
    const drawnPath = this._lastPath || [];
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Ders 8: defter kağıdı zemini (görsel henüz yüklenmediyse metal
    // levhaya sessizce geri düşüyoruz — ilk karede bir kere olabilir).
    if (this.paperTileMode && this.paperImg.complete && this.paperImg.naturalWidth > 0) {
      if (this.paperTileMode === 'single') {
        // Tek büyük kopya — tüm kanvası tek bir defter sayfası gibi kaplıyor.
        ctx.drawImage(this.paperImg, 0, 0, w, h);
      } else if (this.paperTileMode === 'grid9x9') {
        // Doku 9x9 hücreye bölünüyor, her hücreye birer kopya + ince
        // ayırıcı çizgiler — kareli defter hissi.
        const cell = w / 9;
        for (let row = 0; row < 9; row++) {
          for (let col = 0; col < 9; col++) {
            ctx.drawImage(this.paperImg, col * cell, row * cell, cell, cell);
          }
        }
        ctx.save();
        ctx.strokeStyle = 'rgba(25,71,121,0.12)';
        ctx.lineWidth = 1;
        for (let i = 1; i < 9; i++) {
          ctx.beginPath(); ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, h); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, i * cell); ctx.lineTo(w, i * cell); ctx.stroke();
        }
        ctx.restore();
      }
    } else {
      // Metal levha zemini (Ders 3/7 — varsayılan)
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#3a3f4a');
      grad.addColorStop(1, '#23262e');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Sahnede sabit duran, öğrencinin çizmediği dekor parçaları (örn. bir
    // evin duvarları + pencereleri) — solid çiziliyor, hayalet gibi kesikli
    // değil, çünkü bunlar zaten "tamamlanmış" kabul ediliyor.
    if (this.staticShapes.length) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      this.staticShapes.forEach((s) => {
        if (s.type === 'rect') {
          ctx.strokeRect(s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0);
        } else if (s.type === 'line') {
          ctx.beginPath();
          ctx.moveTo(s.x0, s.y0);
          ctx.lineTo(s.x1, s.y1);
          ctx.stroke();
        } else if (s.type === 'circle') {
          ctx.beginPath();
          ctx.arc(s.cx, s.cy, s.r, 0, Math.PI * 2);
          if (s.fill) {
            ctx.fillStyle = 'rgba(255,255,255,0.65)';
            ctx.fill();
          } else {
            ctx.stroke();
          }
        }
      });
      ctx.restore();
    }

    // Hayalet (silik) hedef şekil — sadece level.showGhost:true olan
    // seviyelerde (Ders 3'ün ileri seviyeleri, Ders 8'in tamamı gibi)
    // gösteriliyor. Diğer seviyelerde öğrenci ne çizeceğini önceden
    // görmesin diye kapalı kalıyor.
    // NOT: beyaz/açık renk metal-levha zemininde (Ders 3) görünüyordu ama
    // Ders 8'in AÇIK RENKLİ defter kağıdı zemininde neredeyse hiç
    // görünmüyordu (beyaz üstüne %28 opaklıkta beyaz çizgi) — kağıt
    // modunda koyu, mürekkep-tonu bir hayalet renk kullanıyoruz.
    if (this.showGhost) {
      ctx.save();
      ctx.strokeStyle = this.paperTileMode
        ? 'rgba(25,71,121,0.35)' // koyu lacivert (Kodro marka rengi), kağıtta net görünür
        : 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.lineCap = 'round';
      this.ghostSegments.forEach((s) => {
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();
      });
      ctx.restore();
    }

    // Öğrencinin lazerle kestiği gerçek çizgi — bu, sabit zemine "kazınmış"
    // sayılır, bobbing efektinden ETKİLENMEZ. Her segment kendi çizildiği
    // andaki renkle saklanıyor (bkz. DrawEngine.path) — renk blokları
    // kullanılmışsa çok renkli bir çizim ortaya çıkabilir.
    ctx.save();
    ctx.setLineDash([]);
    ctx.lineCap = 'round';
    ctx.lineWidth = 4;
    const isPaper = !!this.paperTileMode;
    drawnPath.forEach((s, i) => {
      // Şu an çizilen son çizgi, lazerin ucuna kadar görünür.
      const isGrowing = step.drawing && i === drawnPath.length - 1;
      const color = s.color || '#8fe3ff';
      if (isPaper) {
        // Kağıt üzerinde neon parlama yerine temiz bir kalem/keçeli kalem
        // çizgisi — glow, beyaz zeminde bulanık/tuhaf duruyordu.
        ctx.shadowBlur = 0;
      } else {
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;
      }
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(isGrowing ? this.shown.x : s.x2, isGrowing ? this.shown.y : s.y2);
      ctx.stroke();
    });
    ctx.restore();

    const { x, y, heading } = this.shown;
    if (step.drawing) {
      // Lazerin değdiği noktada kıvılcım
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const a = Math.random() * Math.PI * 2;
        const r0 = 3 + Math.random() * 3;
        const r1 = r0 + 4 + Math.random() * 9;
        ctx.strokeStyle = i % 2 ? (isPaper ? '#f04d3e' : '#ffffff') : (state.color || '#8fe3ff');
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0);
        ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (this.onPose) this.onPose({ x, y, heading, drawing: step.drawing, moving: step.moving, color: state.color });
  }
}

Kodro.DrawSceneView = DrawSceneView;
