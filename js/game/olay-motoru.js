// olay-motoru.js — 1. sınıf Ünite 9 (Olaylar) için saf mantık; ekrana çizmez,
// Node'da da çalışır. İki kukla, taşlar, kapı, lamba, çizim ve ezgi burada.
// Komutlar tek harftir (levels-minik.js BLOK): R L U D yön, Z zıpla, N dön,
// P topla, Q kapı aç, I ışık, G gizlen, V görün, 1 davul 2 zil 3 düdük, k m y s renk.
(function (root) {
  const YON = { R: [1, 0, 'right'], L: [-1, 0, 'left'], U: [0, -1, 'up'], D: [0, 1, 'down'] };
  const duz = (l) => l.flatMap((b) => (b.t === 'T' ? Array(b.n).fill(0).flatMap(() => duz(b.ic)) : [b.t]));
  const kume = (l) => [...new Set(l)].sort().join('');

  class OlayMotoru {
    constructor(l, rastgele = Math.random) { this.l = l; this.rnd = rastgele; this.cizim = l.cizim || null; this.reset(); }
    reset() {
      const l = this.l;
      this.kukla = {};
      Object.entries(l.kuklalar).forEach(([ad, k]) => { this.kukla[ad] = { x: k.x, y: k.y, facing: 'down', gizli: false }; });
      this.kapi = false; this.gece = false; this.toplanan = 0; this.calinan = 0; this.yapilan = new Set();
      this.nesneler = (l.items || []).map((q) => ({ ...q }));
      this.kalem = true; this.renk = l.cizim ? l.cizim.ilkRenk : null; this.cizgiler = [];
      if (l.rastgele) this._yeniTas();
    }
    // main.js'in çizim katmanı motoru tek kukla gibi okur
    get _ana() { return this.kukla[this.l.character] || Object.values(this.kukla)[0]; }
    get x() { return this._ana.x; }
    get y() { return this._ana.y; }
    kod(id) { const k = this.l.olaylar.find((o) => o.id === id); return k ? k.cozum : []; }
    kim(id) { return this.l.olaylar.find((o) => o.id === id).kim; }
    dogruMu(id, harfler) { return harfler.length > 0 && kume(harfler) === kume(duz(this.kod(id))); }
    engelMi(x, y) {
      const l = this.l;
      if (x < 0 || y < 0 || x >= l.gridSize || y >= l.gridSize) return 'edge';
      if (l.obstacles.some((o) => o.x === x && o.y === y)) return 'wall';
      const o = (l.ozel || []).find((q) => q.x === x && q.y === y);
      return o && !(o.tur === 'kapi' && this.kapi) ? o.tur : null;
    }
    tas(x, y) { return this.nesneler.find((q) => q.x === x && q.y === y && q.count > 0); }
    _yeniTas() {
      const n = this.l.gridSize, bos = [], dolu = Object.values(this.kukla);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!this.engelMi(x, y) && dolu.every((k) => Math.abs(k.x - x) + Math.abs(k.y - y) > 1)) bos.push({ x, y });
      const c = bos[Math.floor(this.rnd() * bos.length)];
      this.nesneler = [{ ...c, id: `r${this.toplanan}`, type: this.l.nesne, count: 1, kim: this.l.character }];
    }
    uygula(ad, t) {
      const k = this.kukla[ad], v = YON[t];
      if (v) {
        k.facing = v[2];
        const nx = k.x + v[0], ny = k.y + v[1], e = this.engelMi(nx, ny);
        if (e) return { ok: false, carpti: e };
        const r = { ok: true, yurudu: true };
        if (this.cizim) { r.cizgi = { x1: k.x, y1: k.y, x2: nx, y2: ny, renk: this.renk }; this.cizgiler.push(r.cizgi); }
        k.x = nx; k.y = ny;
        const q = this.l.oto && this.tas(nx, ny);
        if (q && q.kim === ad && (!q.gece || this.gece)) { q.count--; this.toplanan++; r.alindi = q; }
        return r;
      }
      if (t === 'P') {
        const q = this.tas(k.x, k.y);
        if (!q) return { ok: false, bos: true };
        q.count--; this.toplanan++;
        if (this.l.rastgele && this.toplanan < this.l.rastgele) { const r = { ok: true, alindi: q, yeni: true }; this._yeniTas(); return r; }
        return { ok: true, alindi: q };
      }
      if (t === 'Q') { const once = this.kapi; this.kapi = true; return { ok: !once }; }
      if (t === 'I') { this.gece = !this.gece; return { ok: true }; }
      if (t === 'G') { const once = k.gizli; k.gizli = true; return { ok: !once }; }
      if (t === 'V') { const once = k.gizli; k.gizli = false; return { ok: once }; }
      if (/[kmys]/.test(t)) { this.renk = this.l.renkler[t]; return { ok: true }; }
      if (/[123]/.test(t)) {
        const e = this.l.ezgi || '';
        if (e[this.calinan] === t) { this.calinan++; return { ok: true, nota: this.calinan }; }
        this.calinan = e[0] === t ? 1 : 0;
        return { ok: true, nota: this.calinan, yanlis: true };
      }
      return { ok: true }; // zıpla, dön
    }
    olayBitti(id) { this.yapilan.add(id); }
    cizimHatasi() {
      if (!this.cizim) return null;
      const a = (p) => [`${p.x1},${p.y1}`, `${p.x2},${p.y2}`].sort().join('-'), h = new Map(this.cizim.hedef.map((p) => [a(p), p.renk]));
      for (const p of this.cizgiler) { if (!h.has(a(p))) return 'fazla'; if (h.get(a(p)) !== p.renk) return 'renk'; }
      return null;
    }
    tamam() {
      const l = this.l;
      if (l.rastgele) return this.toplanan >= l.rastgele;
      if (this.nesneler.some((q) => q.count > 0)) return false;
      if (l.ezgi && this.calinan < l.ezgi.length) return false;
      if (this.cizim && (this.cizimHatasi() || this.cizgiler.length < this.cizim.hedef.length)) return false;
      return (l.sirali || []).every((id) => this.yapilan.has(id));
    }
    // Sıradaki doğru olay (yardım eli ve testler için). null: buradan bitirilemez.
    sonraki() {
      const l = this.l, bul = (t) => (l.olaylar.find((o) => duz(o.cozum).includes(t)) || {}).id || null;
      if (this.tamam()) return null;
      if ((l.ozel || []).some((o) => o.tur === 'kapi') && !this.kapi) return bul('Q');
      if (this.nesneler.some((q) => q.gece) && !this.gece) return bul('I');
      if (l.ezgi) return bul(l.ezgi[this.calinan]);
      if (this.cizim) {
        if (this.cizimHatasi()) return null;
        const p = this.cizim.hedef[this.cizgiler.length];
        if (p.renk !== this.renk) return bul(Object.keys(l.renkler).find((h) => l.renkler[h] === p.renk && bul(h)));
        return bul(p.x2 > p.x1 ? 'R' : p.x2 < p.x1 ? 'L' : p.y2 > p.y1 ? 'D' : 'U');
      }
      if (l.sirali) return l.sirali.find((id) => !this.yapilan.has(id)) || null;
      let ilk = null;
      for (const ad of Object.keys(this.kukla)) {
        const hedef = this.nesneler.filter((q) => q.count > 0 && q.kim === ad);
        if (!hedef.length) continue;
        const a = this._ara(ad, hedef);
        if (!a) return null;
        ilk = ilk || a;
      }
      return ilk;
    }
    _ara(ad, hedef) {
      const k = this.kukla[ad], tum = (1 << hedef.length) - 1, makro = this.l.olaylar.filter((o) => o.kim === ad).map((o) => [o.id, duz(o.cozum)]);
      const bas = [k.x, k.y, 0, null], gor = new Set([`${k.x},${k.y},0`]), sira = [bas];
      while (sira.length) {
        const [x0, y0, m0, ilk] = sira.shift();
        for (const [id, kod] of makro) {
          let x = x0, y = y0, m = m0;
          for (const t of kod) {
            if (YON[t]) { const nx = x + YON[t][0], ny = y + YON[t][1]; if (this.engelMi(nx, ny)) break; x = nx; y = ny; }
            if (t === 'P' || (this.l.oto && YON[t])) { const i = hedef.findIndex((q) => q.x === x && q.y === y); if (i >= 0) m |= 1 << i; }
          }
          if (m === tum) return ilk || id;
          const a = `${x},${y},${m}`;
          if (!gor.has(a)) { gor.add(a); sira.push([x, y, m, ilk || id]); }
        }
      }
      return null;
    }
  }
  OlayMotoru.duz = duz;
  root.Kodro = root.Kodro || {};
  root.Kodro.OlayMotoru = OlayMotoru;
})(typeof window !== 'undefined' ? window : globalThis);
