// anlatimlar.js
// Ders başı animasyonlu anlatımların içeriği. Her sahne: söz (konuşma balonu),
// kod (soldaki bloklar, yukarıdan aşağı 0'dan numaralanır) ve oyna(s): sahnede
// olup biten. s.yan(n) n. bloğu yakar; komutların tamamı js/game/anlatim.js'te.
// Öğrenci kitlesi 3. sınıf: her sahnede tek fikir, kısa cümle.

window.Kodro = window.Kodro || {};

(function () {
  const ileri = { t: 'ileri git', c: 'hareket' };
  const sag = { t: 'sağa dön', c: 'donus' };
  const topla = { t: 'nesne topla', c: 'topla' };
  const ciz = (n) => ({ t: `[${n}] piksel ileri çiz`, c: 'ciz' });
  const don = (n) => ({ t: `derece sağa dön [${n}]`, c: 'donus' });
  const atla = (n) => ({ t: `[${n}] piksel ileri atla`, c: 'ciz' });
  const tekrarla = (n, ic) => ({ t: `tekrarla [${n}] kere`, c: 'tekrar', ic });

  Kodro.anlatimlar = {
    // ------------------------------------------------------------- Ünite 1
    ders1: {
      baslik: 'Algoritma nedir?',
      sahneler: [
        {
          tema: 'cayir', kim: 'kodro', basla: { x: 1, y: 2 }, nesne: [{ x: 3, y: 2, ad: 'kristal' }],
          soz: 'KODRO bir robot. Kendi başına karar vermez; ne yapacağını ona sen söylersin.',
          kod: [ileri, ileri],
          async oyna(s) { await s.bekle(900); s.yan(0); await s.ileri(); s.yan(1); await s.ileri(); s.poz('celebrate'); await s.bekle(1200); },
        },
        {
          tema: 'sonbahar', kim: 'kodro', basla: { x: 1, y: 1 }, nesne: [{ x: 3, y: 3, ad: 'kristal' }],
          soz: 'Bloklar yukarıdan aşağıya, sırayla çalışır. Bu sıralı adımlara ALGORİTMA denir.',
          kod: [ileri, ileri, sag, ileri, ileri],
          async oyna(s) { for (let i = 0; i < 5; i++) { s.yan(i); if (i === 2) await s.sag(); else await s.ileri(); } s.poz('celebrate'); await s.bekle(1200); },
        },
        {
          tema: 'kar', kim: 'kodro', basla: { x: 1, y: 1 }, nesne: [{ x: 3, y: 3, ad: 'kristal' }],
          soz: 'Şimdi aynı blokların sırasını değiştirelim. Bakalım ne olacak?',
          kod: [sag, ileri, ileri, ileri, ileri],
          async oyna(s) {
            s.yan(0); await s.sag(); s.yan(1); await s.ileri(); s.yan(2); await s.ileri(); s.yan(3); await s.ileri();
            s.poz('surprised'); s.soz('Çarptı! Sıra değişince sonuç da değişir. Kodlamada SIRA çok önemlidir.'); await s.bekle(1200);
          },
        },
      ],
    },
    // ------------------------------------------------------------- Ünite 2
    ders2: {
      baslik: 'Döngü nedir?',
      sahneler: [
        {
          tema: 'uzay', kim: 'orbi', basla: { x: 0, y: 2 }, nesne: [{ x: 5, y: 2, ad: 'gem_ruby' }],
          soz: 'ORBİ yakuta gidecek. Aynı bloğu tam 5 kere dizdik. Biraz uzun oldu, değil mi?',
          kod: [ileri, ileri, ileri, ileri, ileri],
          async oyna(s) { for (let i = 0; i < 5; i++) { s.yan(i); s.rozet(`${i + 1}. blok`); await s.ileri(520); } s.poz('celebrate'); await s.bekle(900); },
        },
        {
          tema: 'nebula', kim: 'orbi', basla: { x: 0, y: 2 }, nesne: [{ x: 5, y: 2, ad: 'gem_ruby' }],
          soz: 'İşte DÖNGÜ! "Tekrarla" bloğu, içindekini istediğin sayıda yapar. Aynı yol, sadece 2 blok!',
          kod: [tekrarla(5, [ileri])],
          async oyna(s) { for (let i = 0; i < 5; i++) { s.yan(0); s.rozet(`${i + 1}. tur`); await s.bekle(260); s.yan(1); await s.ileri(520); } s.poz('celebrate'); await s.bekle(900); },
        },
        {
          tema: 'ay', kim: 'orbi', basla: { x: 2, y: 0 }, nesne: [{ x: 5, y: 3, ad: 'gem_diamond' }], duvar: [[4, 0], [5, 1]],
          soz: 'Döngünün içine birden çok blok da koyabilirsin. Hepsi sırayla çalışır, sonra başa döner.',
          kod: [tekrarla(3, [sag, ileri, { t: 'sola dön', c: 'donus' }, ileri])],
          async oyna(s) { for (let i = 0; i < 3; i++) { s.yan(0); s.rozet(`${i + 1}. tur`); await s.bekle(250); s.yan(1); await s.sag(); s.yan(2); await s.ileri(480); s.yan(3); await s.sol(); s.yan(4); await s.ileri(480); } s.poz('celebrate'); await s.bekle(900); },
        },
        {
          tema: 'nebula', kim: 'orbi', basla: { x: 1, y: 0 }, nesne: [{ x: 4, y: 3, ad: 'gem_sapphire' }], duvar: [[5, 1], [2, 1], [3, 2], [5, 3]],
          soz: 'Bak: 3 ileri, 1 dönüş, sonra yine 3 ileri, 1 dönüş. Aynı kalıp iki kere geliyor!',
          kod: [tekrarla(2, [tekrarla(3, [ileri]), sag])],
          async oyna(s) {
            for (let k = 0; k < 2; k++) { s.yan(0); s.rozet(`${k + 1}. tur`); await s.bekle(500); for (let i = 0; i < 3; i++) { s.yan([1, 2]); await s.ileri(480); } if (k < 1) { s.yan(3); await s.sag(); } }
            s.poz('celebrate'); s.soz('Tekrarla bloğunun içine bir tekrarla daha koyduk. Bütün yol 4 blok!'); await s.bekle(1300);
          },
        },
        {
          tema: 'ay', kim: 'orbi', basla: { x: 0, y: 0 }, nesne: [{ x: 4, y: 3, ad: 'gem_peridot' }], duvar: [[5, 1], [2, 1], [1, 2], [3, 3]], cizgi: [],
          soz: 'HAMLE, kullandığın blok sayısıdır. Az blokla bitirmek ustalıktır! Kısa yolu birlikte çizelim.',
          kod: [tekrarla(4, [ileri]), sag, tekrarla(3, [ileri])],
          async oyna(s) {
            await s.renk('#ff5d6c'); for (let i = 0; i < 4; i++) { s.yan([0, 1]); s.rozet('2 hamle'); await s.ileri(460); }
            s.yan(2); s.rozet('3 hamle'); await s.sag();
            await s.renk('#ffb020'); for (let i = 0; i < 3; i++) { s.yan([3, 4]); s.rozet('5 hamle'); await s.ileri(460); }
            s.poz('celebrate'); s.soz('Bölümü çok blokla bitirirsen "Daha kısası var!" düğmesine bas: kısa yol böyle renkli çizilir.'); await s.bekle(1600);
          },
        },
      ],
    },
    // ------------------------------------------------------------- Ünite 3
    ders3: {
      baslik: 'İç içe döngüler',
      sahneler: [
        {
          tema: 'metal', kim: 'orbi', basla: { x: 170, y: 75, heading: 90 },
          soz: 'ORBİ lazeriyle çizer. Bir kare, 4 kere "çiz ve dön" demektir.',
          kod: [tekrarla(4, [ciz(110), don(90)])],
          async oyna(s) { for (let i = 0; i < 4; i++) { s.yan(0); s.rozet(`${i + 1}. kenar`); await s.bekle(220); s.yan(1); await s.ciz(110); s.yan(2); await s.don(90); } s.poz('celebrate'); await s.bekle(900); },
        },
        {
          tema: 'metal', kim: 'orbi', basla: { x: 55, y: 110, heading: 90 },
          soz: 'Peki 3 kare istersek? Döngüyü başka bir döngünün içine koyarız: İÇ İÇE DÖNGÜ!',
          kod: [tekrarla(3, [tekrarla(4, [ciz(70), don(90)]), atla(120)])],
          async oyna(s) {
            for (let k = 0; k < 3; k++) {
              s.yan(0); s.rozet(`${k + 1}. kare`); await s.bekle(450);
              for (let i = 0; i < 4; i++) { s.yan([1, 2]); await s.ciz(70, 260); s.yan([1, 3]); await s.don(90, 180); }
              if (k < 2) { s.yan(4); await s.atla(120); }
            }
            s.poz('celebrate'); s.soz('İçteki döngü kareyi çizdi, dıştaki döngü onu 3 kere yaptırdı.'); await s.bekle(1200);
          },
        },
      ],
    },
    // ------------------------------------------------------------- Ünite 4
    ders4: {
      baslik: 'Tekrarın çeşitleri',
      sahneler: [
        {
          tema: 'guverte', kim: 'kodro', basla: { x: 0, y: 2 }, nesne: [{ x: 5, y: 2, ad: 'cip' }], duvar: [[2, 1], [4, 3], [6, 2]],
          soz: 'Kaç adım gideceğini bilmiyor musun? "Sürekli tekrarla" hedefe varana kadar durmaz.',
          kod: [{ t: 'sürekli tekrarla', c: 'tekrar', ic: [ileri] }],
          async oyna(s) { for (let i = 0; i < 5; i++) { s.yan([0, 1]); s.rozet('yine… ↻'); await s.ileri(560); } s.rozet('Buldu!', 'evet'); s.poz('celebrate'); await s.bekle(1000); },
        },
        {
          tema: 'reaktor', kim: 'kodro', basla: { x: 1, y: 0 }, nesne: [{ x: 4, y: 0, ad: 'fan' }, { x: 4, y: 3, ad: 'kablo_mavi' }, { x: 1, y: 2, ad: 'cip' }], duvar: [[1, 1], [2, 2], [3, 1], [5, 0], [5, 3]],
          soz: 'İstasyonu dolaşalım! Her kenarda 3 adım var. "Sürekli tekrarla"nın içine bir tekrarla daha koyabilirsin.',
          kod: [{ t: 'sürekli tekrarla', c: 'tekrar', ic: [tekrarla(3, [ileri]), sag] }],
          async oyna(s) {
            for (let k = 0; k < 4; k++) { s.yan(0); s.rozet(`${k + 1}. kenar`); await s.bekle(300); for (let i = 0; i < (k < 3 ? 3 : 1); i++) { s.yan([1, 2]); await s.ileri(420); } if (k < 3) { s.yan(3); await s.sag(); } }
            s.rozet('Buldu!', 'evet'); s.poz('celebrate'); await s.bekle(1000);
          },
        },
        {
          tema: 'laboratuvar', kim: 'kodro', basla: { x: 1, y: 2 }, nesne: [{ x: 3, y: 2, ad: 'fan', sayi: 4 }],
          soz: 'Bazen nesneler yığın hâlindedir. Köşedeki sayı kaç tane olduğunu söyler: burada 4 fan var.',
          kod: [ileri, ileri, tekrarla(4, [topla])],
          async oyna(s) { s.yan(0); await s.ileri(); s.yan(1); await s.ileri(); for (let i = 0; i < 4; i++) { s.yan([2, 3]); s.rozet(`${i + 1}. fan`); await s.topla(); } s.poz('celebrate'); s.soz('Sayıyı biliyorsan "tekrarla", bilmiyorsan "sürekli tekrarla" kullan.'); await s.bekle(1100); },
        },
      ],
    },
    // ------------------------------------------------------------- Ünite 5
    ders5: {
      baslik: 'Koşul: Eğer… ise',
      sahneler: [
        {
          kim: 'kodro', anlatan: 'orbi',
          soz: 'Sen de her gün koşul kullanırsın: EĞER yağmur yağıyorsa şemsiye alırsın…',
          async oyna(s) {
            s.buyuk(`<div class="resim">🌧️</div>${s.kuklaHtml('kodro', 'surprised')}<div class="resim">☂️</div>`, 'linear-gradient(160deg,#4d6288,#26365c)'); s.rozet('yağmur var ✓', 'evet'); await s.bekle(3200);
            s.soz('…DEĞİLSE almazsın. Robotlar da aynen böyle karar verir!');
            s.buyuk(`<div class="resim">☀️</div>${s.kuklaHtml('kodro', 'happy')}<div class="resim">🕶️</div>`, 'linear-gradient(160deg,#4db4ee,#2b7fc4)'); s.rozet('yağmur yok ✗', 'hayir'); await s.bekle(2600);
          },
        },
        {
          tema: 'col', kim: 'kodro', basla: { x: 1, y: 1 }, duvar: [[5, 1]], nesne: [{ x: 4, y: 3, ad: 'kristal' }],
          soz: 'KODRO her adımda önüne bakar: engel varsa döner, yoksa ilerler.',
          kod: [{ t: 'sürekli tekrarla', c: 'tekrar', ic: [{ t: 'eğer önünde engel var ise', c: 'kosul', ic: [sag], degilse: [ileri] }] }],
          async oyna(s) {
            for (let i = 0; i < 6; i++) {
              s.yan(1); await s.bekle(420);
              if (s.onuKapali()) { s.rozet('engel var ✓', 'evet'); s.yan([1, 2]); await s.bekle(420); await s.sag(); } else { s.rozet('engel yok ✗', 'hayir'); s.yan([3, 4]); await s.ileri(520); }
            }
            s.poz('celebrate'); await s.bekle(1000);
          },
        },
      ],
    },
    // ------------------------------------------------------------- Ünite 6
    ders6: {
      baslik: 'Akıllı koşullar',
      sahneler: [
        {
          tema: 'reaktor', kim: 'kodro', basla: { x: 0, y: 2 }, nesne: [{ x: 2, y: 2, ad: 'kablo_sari', sayi: 2 }, { x: 5, y: 2, ad: 'kablo_yesil', sayi: 3 }],
          soz: 'Yığınlar farklı sayıda. "Nesne sayısı 0 olana kadar tekrarla: nesne topla" dersen hepsinde işe yarar!',
          kod: [{ t: 'nesne sayısı = [0] olana kadar tekrarla', c: 'tekrar', ic: [topla] }],
          async oyna(s) {
            const yigin = async () => { while (s.sayi() > 0) { s.yan(0); s.rozet(`${s.sayi()} kaldı, devam`, 'evet'); await s.bekle(480); s.yan(1); await s.topla(); } s.yan(0); s.rozet('0 kaldı, bitti!', 'evet'); await s.bekle(800); s.yan([]); };
            await s.ileri(); await s.ileri(); await yigin(); await s.ileri(); await s.ileri(); await s.ileri(); await yigin(); s.poz('celebrate'); await s.bekle(900);
          },
        },
        {
          kim: 'orbi', anlatan: 'kodro',
          soz: 'VE: Lambanın yanması için İKİ anahtar da açık olmalı.',
          async oyna(s) {
            const ciz = (a, b, ad, y) => s.buyuk(`<div class="anlatim-anahtar ${a ? 'acik' : ''}"><i></i>1. koşul</div><div style="font-size:30px">${ad}</div><div class="anlatim-anahtar ${b ? 'acik' : ''}"><i></i>2. koşul</div><div class="anlatim-lamba ${y ? 'yandi' : ''}">💡</div>`);
            ciz(0, 0, 've', 0); await s.bekle(1300); ciz(1, 0, 've', 0); s.rozet('yanmadı', 'hayir'); await s.bekle(1900); ciz(1, 1, 've', 1); s.rozet('yandı!', 'evet'); await s.bekle(2200);
            s.soz('VEYA: Anahtarlardan BİRİNİN açık olması yeter.'); s.rozet('');
            ciz(0, 0, 'veya', 0); await s.bekle(1500); ciz(1, 0, 'veya', 1); s.rozet('yandı!', 'evet'); await s.bekle(1900); ciz(0, 1, 'veya', 1); s.rozet('yine yandı!', 'evet'); await s.bekle(1800);
          },
        },
      ],
    },
    // ------------------------------------------------------------- Ünite 7
    ders7: {
      baslik: 'Değişken nedir?',
      sahneler: [
        {
          tema: 'metal', kim: 'orbi', basla: { x: 230, y: 70, heading: 90 },
          soz: 'DEĞİŞKEN, içine sayı koyduğun etiketli bir kutudur. Kutunun adı "kenar", içinde 4 var.',
          kod: [{ t: 'kenar değerini [4] yap', c: 'degisken' }, tekrarla('kenar', [ciz(110), don('360 ÷ kenar')])],
          async oyna(s) { s.yan(0); s.kutu('kenar', 4); await s.bekle(1700); for (let i = 0; i < 4; i++) { s.yan([1, 2]); await s.ciz(110, 420); s.yan([1, 3]); await s.don(90, 260); } s.rozet('4 kenar = kare', 'evet'); s.poz('celebrate'); await s.bekle(1200); },
        },
        {
          tema: 'metal', kim: 'orbi', basla: { x: 188, y: 62, heading: 90 },
          soz: 'Şimdi SADECE kutunun içini değiştirelim: 6 olsun. Diğer bloklara hiç dokunmuyoruz!',
          kod: [{ t: 'kenar değerini [6] yap', c: 'degisken' }, tekrarla('kenar', [ciz(75), don('360 ÷ kenar')])],
          async oyna(s) { s.kutu('kenar', 4); await s.bekle(900); s.yan(0); s.kutu('kenar', 6); await s.bekle(1500); for (let i = 0; i < 6; i++) { s.yan([1, 2]); await s.ciz(75, 340); s.yan([1, 3]); await s.don(60, 220); } s.rozet('6 kenar = altıgen', 'evet'); s.poz('celebrate'); s.soz('Tek bir sayı değişti, bambaşka bir şekil çıktı. Değişkenin gücü bu!'); await s.bekle(1200); },
        },
      ],
    },
    // ------------------------------------------------------------- Ünite 8
    ders8: {
      baslik: 'Fonksiyon nedir?',
      sahneler: [
        {
          tema: 'kagit', kim: 'orbi', basla: { x: 60, y: 105, heading: 90 },
          soz: 'İki kare çizmek için aynı blokları iki kere yazdık. Ya on kare isteseydik?',
          kod: [tekrarla(4, [ciz(80), don(90)]), atla(170), tekrarla(4, [ciz(80), don(90)])],
          async oyna(s) {
            const kare = async (n) => { for (let i = 0; i < 4; i++) { s.yan([n, n + 1]); await s.ciz(80, 300); s.yan([n, n + 2]); await s.don(90, 200); } };
            await kare(0); s.yan(3); await s.atla(170); await kare(4); s.yan([]); s.rozet('7 blok 😮'); await s.bekle(1400);
          },
        },
        {
          tema: 'kagit', kim: 'orbi', basla: { x: 45, y: 110, heading: 90 },
          soz: 'FONKSİYON, bir işe isim vermektir. "Kare Çiz" işini bir kere öğretiyoruz…',
          kod: [{ t: 'Kare Çiz', c: 'fonksiyon', ic: [tekrarla(4, [ciz(80), don(90)])] }, '-', { t: 'Kare Çiz', c: 'fonksiyon' }, atla(130), { t: 'Kare Çiz', c: 'fonksiyon' }, atla(130), { t: 'Kare Çiz', c: 'fonksiyon' }],
          async oyna(s) {
            s.yan([0, 1, 2, 3]); await s.bekle(2600);
            s.soz('…sonra sadece adını söylüyoruz. ORBİ ne yapacağını biliyor!');
            for (let k = 0; k < 3; k++) {
              const cagri = 4 + k * 2;
              s.yan(cagri); s.rozet(`${k + 1}. çağrı`); await s.bekle(700);
              for (let i = 0; i < 4; i++) { s.yan([cagri, 0, 2]); await s.ciz(80, 240); s.yan([cagri, 0, 3]); await s.don(90, 150); }
              if (k < 2) { s.yan(cagri + 1); await s.atla(130); }
            }
            s.poz('celebrate'); s.soz('Bir kere yaz, istediğin kadar kullan. Fonksiyonun gücü bu!'); await s.bekle(1200);
          },
        },
      ],
    },
  };
})();
