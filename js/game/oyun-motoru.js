// oyun-motoru.js — Oyun Atölyesi (Ünite 9) için saf oyun mantığı.
// Tarayıcıya bağlı değildir: Node'da da çalışır (testler için).
//
// - Sabit adım: her adim() çağrısı 1/60 saniyelik bir karedir.
// - Öğrencinin blokları olay işleyicilerine derlenir (derle()). Her işleyici
//   "o" adlı küçük bir API nesnesiyle konuşur: o.zipla(), o.kaydir(n) ...
// - Rastgelelik tohumludur (seed): aynı tohum, aynı engeller.
// - simule(): oyunu ekransız, senaryolu girdiyle N kare oynatır; seviye
//   kontrolleri bunu kullanır.
(function (root) {
  const W = 960, H = 400, ZEMIN = 330; // mantıksal sahne boyutu, yer çizgisi
  const KX = 150, KW = 44, KH = 78;    // KODRO'nun çarpışma kutusu (sol, genişlik, boy)
  const OLAYLAR = ['baslayinca', 'herKare', 'bosluk', 'asagiOk', 'carpinca', 'gecilince', 'yeniEngel'];
  const EGIK_BOY = 40, EGIK_SURE = 36;       // eğilince KODRO'nun boyu ve kaç kare eğik kalır
  const TEMEL_BOY = 100; // temel modda KODRO'nun ayaktaki boyu (çizimle uyumlu)
  const DRONE = { alt: 80, h: 34, w: 60 };   // havadan gelen engel: yerden yüksekliği
  // ORBİ Uçuş: boşluklar varsayılan olarak bu desende iner çıkar (rastgele değil)
  const DESEN = [200, 140, 250, 170, 235, 130, 265, 190];
  const ISLEM_SINIRI = 2000; // bir karede en çok bu kadar blok çalışır
  const VARSAYILAN = { hiz: 4, yercekimi: 0.45, ziplama: 11, boslukMin: 560, boslukMax: 760 };
  // ORBİ Uçuş: yer çekimi = her karede aşağı inilen piksel; sütunlar arası mesafe
  const UCUS = { hiz: 3, yercekimi: 2, boslukMin: 380, boslukMax: 460, aralik: 170 };
  const OX = 190, OR = 24; // ORBİ'nin yeri ve çarpışma yarıçapı

  // xorshift32: küçük, hızlı, tohumlu üreteç
  function uretec(tohum) {
    let s = (tohum >>> 0) || 1;
    return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
  }

  class OyunHatasi extends Error {}

  // Temel mod (Ünite 9–10): öğrencinin bütün programı tek bir işleve
  // derlenir; değişkenleri (yükseklik, boy, puan, hız) oyunun kendisidir.
  // Program {baslayinca(), herKare(), ..., oku()} döndürür.
  // Diğer mod: blok kodu ({olay: 'js kodu'}) çağrılabilir işleyicilere çevrilir.
  function derle(kodlar) {
    if (kodlar && kodlar._program !== undefined) {
      try {
        // eslint-disable-next-line no-new-func
        return { kur: new Function('o', kodlar._program), bilgi: kodlar.bilgi || {} };
      } catch (e) {
        throw new OyunHatasi('Bloklardan kod üretilemedi. Boş kalan bir soket var mı?');
      }
    }
    const isleyiciler = {};
    Object.entries(kodlar || {}).forEach(([olay, kod]) => {
      if (!OLAYLAR.includes(olay) || !String(kod).trim()) return;
      try {
        // eslint-disable-next-line no-new-func
        isleyiciler[olay] = new Function('o', kod);
      } catch (e) {
        throw new OyunHatasi('Bloklardan kod üretilemedi. Boş kalan bir soket var mı?');
      }
    });
    return isleyiciler;
  }

  class OyunMotoru {
    constructor(isleyiciler = {}, ayar = {}) {
      this.ucus = ayar.tur === 'ucus';
      this.temel = !!(isleyiciler && isleyiciler.kur);
      this.boy = TEMEL_BOY; this.basili = false; this.secili = null; this.carpisti = false; this.oncekiY = null;
      this.ayar = { ...VARSAYILAN, ...(this.ucus ? UCUS : {}), ...ayar };
      this.isleyiciler = isleyiciler;
      this.rastgeleSayi = uretec(this.ayar.tohum ?? 7);
      this.kare = 0;
      this.y = this.ucus ? H / 2 : 0; this.vy = 0; this.yerde = !this.ucus;
      this.altta = false; this.ustte = false; this.egik = 0;
      this.aralik = this.ayar.aralik;      // sütundaki boşluğun boyu
      this.bosluklar = []; this.titreme = false; this.ayarliSay = 0; this.ucanSay = 0;
      this.izAcik = false; this.izRenk = '#35e0ff'; this.iz = [];
      // Ustalık: gece/gündüz, ikili engel, öğrencinin seçtiği engel arası
      this.gece = false; this.geceOran = 0; this.geceDegisim = [];
      this.genisSay = 0; this.ucanAltlar = []; this.mesafeler = []; this.mesafeAyarli = 0;
      this.engeller = [];
      this.hiz = this.ayar.hiz;
      this.yercekimi = this.ayar.yercekimi;
      this.puan = 0;
      this.gecilen = 0; this.olusan = 0; this.carpisma = 0;
      this.bitti = false; this.bitisOlayi = null; this.hata = null;
      this.yol = 0;            // toplam kayan mesafe (arka plan için)
      this.sonAdim = 0;        // önceki karede engellerin kaydığı mesafe
      this.adimMesafe = 0;
      this.olay = null;
      this.islem = 0;
      this.siradakiBosluk = this._bosluk();
      const m = this;
      const sayi = (n) => { const v = Number(n); return Number.isFinite(v) ? v : 0; };
      // Bloklardan çağrılan API (Türkçe adlar blok adlarıyla aynı)
      this.api = {
        say() { if (++m.islem > ISLEM_SINIRI) throw new OyunHatasi('Bir karede çok fazla blok çalıştı. Kodunda bitmeyen bir döngü olabilir.'); },
        zipla() { if (!m.ucus && m.yerde) { m.vy = m.ayar.ziplama; m.yerde = false; m.egik = 0; } },
        egil() { if (!m.ucus && m.yerde) m.egik = EGIK_SURE; },
        ucur() { const e = m.engeller[m.engeller.length - 1]; if (e && !m.ucus && m.olay === 'yeniEngel' && e.tur !== 'drone') { Object.assign(e, { ...DRONE, tur: 'drone' }); m.ucanSay++; } },
        suzul(n) { if (m.ucus) m.vy = -Math.max(0, Math.min(20, sayi(n))) * 1.6; },
        asagi(n) { if (m.ucus) m.y += Math.max(-20, Math.min(20, sayi(n))); },
        boslukYuksekligi(n) { const e = m.engeller[m.engeller.length - 1]; if (e) { e.bosluk = H - sayi(n); e.ayarli = true; } },
        boslukBoyu(n) { m.aralik = Math.max(70, Math.min(320, sayi(n))); },
        iz(acik) { m.izAcik = !!acik; },
        izRengi(r) { m.izRenk = String(r); },
        yercekimi: () => m.yercekimi,
        altta: () => m.altta,
        ustte: () => m.ustte,
        yukseklik(n) { m.y = Math.max(0, Math.min(260, sayi(n))); m.yerde = m.y === 0; if (!m.yerde) m.vy = 0; },
        kaydir(n) { const v = sayi(n); m.engeller.forEach((e) => { e.x -= v; }); m.adimMesafe += v; },
        puanAyarla(n) { m.puan = sayi(n); },
        puanArtir(n) { m.puan += sayi(n); },
        hizAyarla(n) { m.hiz = sayi(n); },
        hizArtir(n) { m.hiz += sayi(n); },
        yercekimiAyarla(n) { m.yercekimi = m.ucus ? Math.max(0, Math.min(8, sayi(n))) : Math.max(0.05, Math.min(3, sayi(n))); },
        bitir() { if (!m.bitti) { m.bitti = true; m.bitisOlayi = m.olay; m.carpisti = m.carpisti || m._degiyor(); } },
        // ----- temel mod
        engeller: () => m.engeller.slice(),
        sec(e) { m.secili = e; },
        engelKaydir(n) {
          if (!m.secili) throw new OyunHatasi('"engelin x’ini azalt" bloğu "her engel için" bloğunun içinde olmalı.');
          const v = sayi(n); m.secili.x -= v; m.adimMesafe = v;
        },
        engelX() { if (!m.secili) throw new OyunHatasi('"engelin x’i" bloğu "her engel için" bloğunun içinde olmalı.'); return m.secili.x; },
        engelKaldir(n) {
          const e = m.engeller[m.engeller.length - 1];
          if (m.olay !== 'yeniEngel') throw new OyunHatasi('"yeni engeli yukarı kaldır" bloğu "yeni engel oluşunca" içinde olmalı.');
          if (!e || m.ucus || e.tur === 'drone') return;
          const a = Math.max(0, Math.min(120, sayi(n)));
          if (a >= 30) { Object.assign(e, DRONE, { alt: a, tur: 'drone' }); m.ucanSay++; }
        },
        degiyor: () => m._degiyor(),
        gokyuzuDegistir() { m.gece = !m.gece; m.geceDegisim.push(m.kare); },
        engelGenislet() {
          if (m.olay !== 'yeniEngel') throw new OyunHatasi('"yeni engeli genişlet" bloğu "yeni engel oluşunca" içinde olmalı.');
          const e = m.engeller[m.engeller.length - 1];
          if (!e || m.ucus || e.tur === 'drone' || e.cift) return;
          e.w = e.w * 2 + 4; e.cift = true; m.genisSay++;
        },
        mesafe(n) {
          if (m.olay !== 'yeniEngel') throw new OyunHatasi('"sonraki engel … uzakta gelsin" bloğu "yeni engel oluşunca" içinde olmalı.');
          // Ne kadar küçük seçilirse seçilsin, KODRO'nun inip yeniden zıplayabileceği kadar ara kalır
          const v = Math.max(m._adilMesafe(), Math.min(1400, sayi(n)));
          m.siradakiBosluk = v; m.mesafeler.push(Math.round(sayi(n))); m.mesafeAyarli++;
        },
        asagiBasili: () => m.basili,
        puan: () => m.puan,
        hiz: () => m.hiz,
        rastgele(a, b) { let x = Math.round(sayi(a)), y = Math.round(sayi(b)); if (x > y) [x, y] = [y, x]; return x + Math.floor(m.rastgeleSayi() * (y - x + 1)); },
      };
    }

    // Temel modda oyuncunun yeri öğrencinin değişkenlerinden okunur
    _oku() {
      if (!this.temel || !this.h || typeof this.h.oku !== 'function') return;
      let v;
      try { v = this.h.oku() || {}; } catch (e) { v = {}; }
      const s = (x, d) => (typeof x === 'number' && Number.isFinite(x) ? x : d);
      this.puan = s(v.puan, 0); this.hiz = s(v.hiz, 0);
      if (this.ucus) {
        this.y = H - s(v.yukseklik, H / 2);
        this.ustte = this.y <= OR; this.altta = this.y >= H - OR;
      } else {
        this.y = s(v.yukseklik, 0);
        this.boy = Math.max(25, Math.min(TEMEL_BOY, s(v.boy, TEMEL_BOY)));
        this.egik = this.boy < 70 ? 1 : 0;
        this.yerde = this.y <= 0.001;
      }
    }
    _degiyor() {
      if (this.temel) this._oku();
      return this.engeller.some((e) => this._carpar(e));
    }
    _carpar(e) {
      if (this.ucus) {
        const yatay = OX + OR - 4 > e.x && OX - OR + 4 < e.x + e.w;
        return yatay && (this.y - OR + 4 < e.bosluk - e.aralik / 2 || this.y + OR - 4 > e.bosluk + e.aralik / 2);
      }
      const boy = this.temel ? this.boy : this.egik ? EGIK_BOY : KH;
      return KX + 8 < e.x + e.w - 6 && e.x + 6 < KX + KW - 8 && this.y + 8 < e.alt + e.h && this.y + boy - 8 > e.alt;
    }

    _bosluk() {
      const { boslukMin: a, boslukMax: b } = this.ayar, v = a + this.rastgeleSayi() * (b - a);
      return this.temel && !this.ucus ? Math.max(v, this._adilMesafe()) : v;
    }
    // Hız arttıkça engel arası da açılır: bir zıplama (≈44 kare) + iniş payı
    _adilMesafe() { return Math.max(0, this.hiz) * 48 + 110; }

    _engelEkle(x) {
      if (this.ucus) {
        // Kristal sütun: üstte ve altta iki parça, arada bosluk (merkez, üstten) kadar açıklık
        this.engeller.push({ x, w: 70, bosluk: DESEN[this.olusan % DESEN.length], aralik: this.aralik, ilkBosluk: null, gecildi: false, carpti: false, no: ++this.olusan });
        this._tetikle('yeniEngel');
        const e = this.engeller[this.engeller.length - 1];
        if (e) { e.ilkBosluk = e.bosluk; this.bosluklar.push(e.bosluk); if (e.ayarli) this.ayarliSay++; }
        return;
      }
      const tur = ['kaya', 'kutuk', 'cali', 'sandik'][Math.floor(this.rastgeleSayi() * 4)];
      const h = Math.round(40 + this.rastgeleSayi() * 22);
      const e = { x, w: Math.round(h * 0.85), h, alt: 0, tur, gecildi: false, carpti: false, no: ++this.olusan };
      // Uçan engel açıksa her üç engelden biri havadan gelir (eğilerek geçilir)
      if (this.ayar.ucan && this.olusan % 3 === 0) Object.assign(e, DRONE, { tur: 'drone' });
      this.engeller.push(e);
      this._tetikle('yeniEngel');
      if (e.tur === 'drone') this.ucanAltlar.push(e.alt);
    }

    _tetikle(olay) {
      if (this.hata) return;
      if (this.temel && !this.h) {
        try { this.h = this.isleyiciler.kur(this.api) || {}; } catch (e) { this._hata(e); return; }
        this._oku();
      }
      const f = this.temel ? this.h[olay] : this.isleyiciler[olay];
      if (typeof f !== 'function') return;
      this.olay = olay;
      try { if (this.temel) f(); else f(this.api); } catch (e) { this._hata(e); }
      this.secili = null;
      this.olay = null;
      if (this.temel) this._oku();
    }
    _hata(e) {
      this.hata = e instanceof OyunHatasi ? e.message
        : e instanceof RangeError ? 'Bir fonksiyon kendini durmadan çağırıyor. Fonksiyonun içinde kendi adını çağırma.'
        : `Kod çalışırken bir sorun çıktı: ${e.message}`;
      this.bitti = true; this.bitisOlayi = 'hata';
    }

    // Bir kare ilerlet. girdi: true/'bosluk' (boşluk ya da tıklama), 'asagi' (aşağı ok)
    // basili: aşağı ok tuşu basılı tutuluyor mu (temel mod sensörü)
    adim(girdi, basili) {
      const bosluk = girdi === true || girdi === 'bosluk';
      if (this.bitti) return;
      this.islem = 0;
      if (this.kare === 0) { if (this.temel) this._tetikle('kur'); this._engelEkle(W + 40); this._tetikle('baslayinca'); }
      this.kare++;
      this.adimMesafe = 0;
      this.basili = girdi === 'asagi' || !!basili;
      if (bosluk) this._tetikle('bosluk');
      if (girdi === 'asagi' && !this.temel) this._tetikle('asagiOk');
      this._tetikle('herKare');
      if (this.bitti) return;
      if (this.temel) { this._temelAdim(); return; }

      if (this.ucus) { this._ucusAdimi(); return; }
      // yer çekimi
      if (!this.yerde) {
        this.vy -= this.yercekimi;
        this.y += this.vy;
        if (this.y <= 0) { this.y = 0; this.vy = 0; this.yerde = true; }
      }
      if (this.egik > 0) this.egik--;
      this.yol += this.adimMesafe;
      this.sonAdim = this.adimMesafe;

      // ekrandan çıkan engel silinir, yeterince boşluk açılınca yenisi gelir
      this.engeller = this.engeller.filter((e) => e.x + e.w > -40);
      const son = this.engeller[this.engeller.length - 1];
      if (!son || son.x < W - this.siradakiBosluk) { this._engelEkle(Math.max(W + 20, son ? son.x + 200 : 0)); this.siradakiBosluk = this._bosluk(); }

      for (const e of this.engeller) {
        if (this.bitti) break;
        const boy = this.egik ? EGIK_BOY : KH;
        const ust = KX + 8 < e.x + e.w - 6 && e.x + 6 < KX + KW - 8 && this.y + 8 < e.alt + e.h && this.y + boy - 8 > e.alt;
        if (ust && !e.carpti) { e.carpti = true; this.carpisma++; this._tetikle('carpinca'); }
        if (!e.gecildi && e.x + e.w < KX) { e.gecildi = true; this.gecilen++; this._tetikle('gecilince'); }
      }
    }

    // Temel mod: fizik ve hareket öğrencinin kodunda; burada yalnız engel
    // gelip gitmesi ve geçilen engelin sayılması var.
    _temelAdim() {
      this.yol += this.adimMesafe; this.sonAdim = this.adimMesafe;
      if (this.ucus) {
        this.vy = this.oncekiY === null ? 0 : this.y - this.oncekiY; this.oncekiY = this.y;
        if (this.izAcik && this.kare % 2 === 0 && this.iz.length < 6000) this.iz.push({ x: this.yol + OX, y: this.y, r: this.izRenk });
      }
      this.engeller = this.engeller.filter((e) => e.x + e.w > -40);
      const son = this.engeller[this.engeller.length - 1];
      if (!son || son.x < W - this.siradakiBosluk) {
        const x = Math.max(W + 20, son ? son.x + (this.ucus ? 160 : 200) : 0);
        this.siradakiBosluk = this._bosluk(); // yeniEngel içindeki "mesafe" bloğu bunu değiştirebilir
        this._engelEkle(x);
      }
      if (!this.ucus) this.geceOran += Math.max(-1 / 90, Math.min(1 / 90, (this.gece ? 1 : 0) - this.geceOran));
      const sinir = this.ucus ? OX - OR : KX;
      for (const e of this.engeller) {
        if (this.bitti) break;
        if (this.ucus && e.ilkBosluk !== null && e.bosluk !== e.ilkBosluk) this.titreme = true;
        if (this._carpar(e) && !e.carpti) { e.carpti = true; this.carpisma++; }
        if (!e.gecildi && e.x + e.w < sinir) { e.gecildi = true; this.gecilen++; this._tetikle('gecilince'); }
      }
    }

    _ucusAdimi() {
      // süzülme hızı yavaşça söner; yer çekimi "aşağı in" bloğuyla gelir
      this.y += this.vy; this.vy *= 0.9;
      this.ustte = this.y <= OR; this.altta = this.y >= H - OR;
      this.y = Math.max(OR, Math.min(H - OR, this.y));
      this.yol += this.adimMesafe; this.sonAdim = this.adimMesafe;
      if (this.izAcik && this.kare % 2 === 0 && this.iz.length < 6000) this.iz.push({ x: this.yol + OX, y: this.y, r: this.izRenk });
      this.engeller = this.engeller.filter((e) => e.x + e.w > -40);
      const son = this.engeller[this.engeller.length - 1];
      if (!son || son.x < W - this.siradakiBosluk) { this._engelEkle(Math.max(W + 20, son ? son.x + 160 : 0)); this.siradakiBosluk = this._bosluk(); }
      for (const e of this.engeller) {
        if (e.ilkBosluk !== null && e.bosluk !== e.ilkBosluk) this.titreme = true;
        if (this.bitti) break;
        const yatay = OX + OR - 4 > e.x && OX - OR + 4 < e.x + e.w;
        const dikey = this.y - OR + 4 < e.bosluk - e.aralik / 2 || this.y + OR - 4 > e.bosluk + e.aralik / 2;
        if (yatay && dikey && !e.carpti) { e.carpti = true; this.carpisma++; this._tetikle('carpinca'); }
        if (!e.gecildi && e.x + e.w < OX - OR) { e.gecildi = true; this.gecilen++; this._tetikle('gecilince'); }
      }
    }

    // Çizim için anlık görüntü
    durum() {
      return { carpisti: this.carpisti || this.bitisOlayi === 'carpinca', temel: this.temel, egik: this.egik > 0, ucus: this.ucus, iz: this.iz, izRenk: this.izRenk, kare: this.kare, y: this.y, yerde: this.yerde, engeller: this.engeller, geceOran: this.geceOran, puan: this.puan, hiz: this.hiz, bitti: this.bitti, bitisOlayi: this.bitisOlayi, hata: this.hata, yol: this.yol };
    }
  }

  // Otomatik oyuncu: engel yaklaşınca tam zamanında zıplar (uçuşta boşluğun hizasında kalır)
  function hedefYukseklik(m) {
    const e = m.engeller.find((s) => s.x + s.w > OX - OR - 10);
    return e ? e.bosluk : H / 2;
  }
  // Temel modda ORBİ'nin düşüşü öğrencinin yer çekimine bağlı: aşağı
  // inerken hedefin altına geçince süzül
  const ucusPilotu = (hedef) => (m) => (m.temel ? m.y > hedef(m) + 14 && m.vy >= 0 : m.y > hedef(m) + 8 && m.vy > -1.5);
  function otomatik(m) {
    if (m.ucus) return ucusPilotu(hedefYukseklik)(m);
    const adim = Math.max(m.sonAdim, 1);
    const e = m.engeller.find((s) => s.x + s.w > KX);
    if (m.temel && e && e.alt > 0) return e.x - (KX + KW) <= adim * 12 ? 'asagi' : false; // havadakinin altından eğik geç
    if (!e || !m.yerde) return false;
    const d = e.x - (KX + KW);
    if (e.alt > 0) return d > 0 && d <= adim * 8 && !m.egik ? 'asagi' : false; // havadakinin altından eğilerek geç
    return d > 0 && d <= adim * 10 ? 'bosluk' : false;
  }

  // Ekransız oynatma. girdi: 'oto' | (kare, motor) => bool. Her karenin
  // özeti kayit'ta tutulur.
  function simule(isleyiciler, { kare = 600, girdi = () => false, ayar = {}, basili } = {}) {
    const m = new OyunMotoru(isleyiciler, ayar);
    const PILOT = { oto: otomatik, duz: ucusPilotu(() => H / 2), yukari: (m2) => m2.kare % 6 === 0, zipla: (m2) => { const r = otomatik(m2); return r === 'asagi' ? false : r; } };
    const sec = PILOT[girdi] || ((m2) => girdi(m2.kare + 1, m2));
    const kayit = [];
    for (let i = 0; i < kare && !m.bitti; i++) {
      m.adim(sec(m), basili ? basili(m.kare + 1) : false);
      kayit.push({ boy: m.boy, carpisti: m.carpisti, egik: m.egik > 0, gecilen: m.gecilen, kare: m.kare, y: m.y, altta: m.altta, ustte: m.ustte, puan: m.puan, hiz: m.hiz, ilkX: m.engeller.length ? m.engeller[0].x : null, ilkNo: m.engeller.length ? m.engeller[0].no : null });
    }
    return { motor: m, kayit };
  }

  const OyunMotoruApi = { OyunMotoru, derle, simule, otomatik, OLAYLAR, OyunHatasi, OLCU: { W, H, ZEMIN, KX, KW, KH, OX, OR } };
  root.Kodro = root.Kodro || {};
  root.Kodro.Oyun = OyunMotoruApi;
  if (typeof module !== 'undefined') module.exports = OyunMotoruApi;
})(typeof window !== 'undefined' ? window : globalThis);
