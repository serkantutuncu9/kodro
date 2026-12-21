// draw-engine.js
// Ders 3 için: ızgara yerine serbest bir düzlemde, piksel ve derece
// cinsinden hareket eden "kaplumbağa grafiği" tarzı motor. GridEngine'e hiç
// dokunmuyoruz — bu tamamen ayrı, paralel bir motor.
//
// Açı kuralı: 0° = yukarı (kuzey), saat yönünde artar (sağa dönmek = açı artar).

window.Kodro = window.Kodro || {};

const DRAW_ENGINE_DEFAULT_COLOR = '#8fe3ff';

// --- Renk yardımcıları (harici kütüphane yok, file:// kısıtlaması yüzünden
// hepsi bu dosyada, sade JS ile) -------------------------------------------
function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return '#' + [r, g, b].map((v) => clamp(v).toString(16).padStart(2, '0')).join('');
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s;
  const l = (max + min) / 2;
  if (max === min) { h = 0; s = 0; } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      default: h = (r - g) / d + 4; break;
    }
    h *= 60;
  }
  return { h, s, l };
}

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360;
  let r, g, b;
  if (s === 0) { r = g = b = l; } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return { r: r * 255, g: g * 255, b: b * 255 };
}

class DrawEngine {
  constructor(levelConfig) {
    this.startX = levelConfig.startX;
    this.startY = levelConfig.startY;
    this.startHeading = levelConfig.startHeading || 0;
    // Ders 8: defter kağıdı zemininde neon camgöbeği (#8fe3ff) neredeyse
    // görünmez kalıyor — kalem/mürekkep hissi veren koyu bir renk
    // kullanılabilsin diye seviyeye özel bir varsayılan renk destekleniyor.
    this.defaultColor = levelConfig.defaultColor || DRAW_ENGINE_DEFAULT_COLOR;
    this.reset();
  }

  reset() {
    this.x = this.startX;
    this.y = this.startY;
    this.heading = this.startHeading;
    this.status = 'running';
    this.path = [];      // {x1,y1,x2,y2,color} — çizilen lazer çizgileri (görsel için)
    this.segments = [];  // {length, turn} — hedef şekille karşılaştırma için (renk kıyaslamaya dahil değil)
    this.pendingTurn = 0; // son çizimden beri biriken dönüş (sağ:+, sol:-)
    this.currentColor = this.defaultColor;
    // Ders 7 - S9/S10: "sor ve bekle" bloğundan gelen en son sayısal cevap.
    // main.js, öğrenci sor-modalına cevap verince bunu set ediyor;
    // "cevap" bloğu bunu okuyor.
    this.answer = null;
  }

  turnRightDeg(deg) {
    this.heading = (this.heading + deg) % 360;
    this.pendingTurn += deg;
    return { success: true };
  }

  turnLeftDeg(deg) {
    this.heading = (this.heading - deg + 360) % 360;
    this.pendingTurn -= deg;
    return { success: true };
  }

  // dir: 'ILERI' (varsayılan) ya da 'GERI'. Geri gitmek, tıpkı insanın geri
  // geri yürümesi gibi, baktığı yönü (heading) DEĞİŞTİRMEZ — sadece hareketin
  // yönünü tersine çevirir. Bu yüzden "turn" (kayıtlı dönüş) değeri etkilenmez.
  draw(px, dir) {
    const sign = dir === 'GERI' ? -1 : 1;
    const rad = (this.heading * Math.PI) / 180;
    const nx = this.x + sign * px * Math.sin(rad);
    const ny = this.y - sign * px * Math.cos(rad);
    this.path.push({ x1: this.x, y1: this.y, x2: nx, y2: ny, color: this.currentColor });
    this.segments.push({ length: px, turn: this.pendingTurn });
    this.pendingTurn = 0;
    this.x = nx;
    this.y = ny;
    return { success: true, drew: true };
  }

  jump(px, dir) {
    const sign = dir === 'GERI' ? -1 : 1;
    const rad = (this.heading * Math.PI) / 180;
    this.x = this.x + sign * px * Math.sin(rad);
    this.y = this.y - sign * px * Math.cos(rad);
    return { success: true, drew: false };
  }

  // Belirli bir renge ayarlar (Blockly renk seçiciden gelen hex kod, örn. "#ff0088").
  setColor(hex) {
    if (typeof hex === 'string' && /^#[0-9a-fA-F]{6}$/.test(hex)) this.currentColor = hex;
    return { success: true };
  }

  // Rastgele parlak bir renk seçer (kids-friendly: doygunluk/parlaklık sabit
  // tutulur, sadece ton (hue) rastgele — hep canlı, göz yormayan tonlar çıkar).
  setRandomColor() {
    const hue = Math.floor(Math.random() * 360);
    const { r, g, b } = hslToRgb(hue, 0.85, 0.6);
    this.currentColor = rgbToHex(r, g, b);
    return { success: true, color: this.currentColor };
  }

  // Mevcut rengin tonunu (hue) belirtilen miktar kadar kaydırır — art arda
  // çağrılınca gökkuşağı gibi kayan bir renk geçişi oluşturur.
  changeColor(amount) {
    const { r, g, b } = hexToRgb(this.currentColor);
    const hsl = rgbToHsl(r, g, b);
    const shifted = hslToRgb(hsl.h + amount, hsl.s || 0.85, hsl.l || 0.6);
    this.currentColor = rgbToHex(shifted.r, shifted.g, shifted.b);
    return { success: true, color: this.currentColor };
  }

  getState() {
    return { x: this.x, y: this.y, heading: this.heading, status: this.status, color: this.currentColor };
  }
}

Kodro.DrawEngine = DrawEngine;

// "rastgele renk" değer bloğu, üretilen Blockly kodundan (new Function ile
// çalıştırılan program üreticisinden) çağırabilsin diye bu fonksiyonu
// global Kodro nesnesine bağlıyoruz. DrawEngine.setRandomColor() ile aynı
// mantığı kullanıyor (canlı, doygun rastgele tonlar) ama bir DrawEngine
// örneğine ihtiyaç duymadan, saf bir hex string döndürüyor.
Kodro.randomColorHex = function () {
  const hue = Math.floor(Math.random() * 360);
  const { r, g, b } = hslToRgb(hue, 0.85, 0.6);
  return rgbToHex(r, g, b);
};
