// hayalet.js — küçük sınıflar için yardım eli: sıradaki hamleyi sahnede gösterir
// (sesli ve resimli). Koordinatlar ekran pikseli. tip: 'surukle' | 'tik'.
// Kodro.sesliOku(metin): bilgisayarda Türkçe ses varsa metni okur.
window.Kodro = window.Kodro || {};
(function () {
  const EL = '<svg viewBox="0 0 120 150" width="72" height="90"><path d="M44 14Q46 2 58 2T72 14V62Q96 60 102 78L108 104Q108 124 98 132V148H40V134Q14 116 8 92 6 78 20 80L44 96Z" fill="#ffc83d" stroke="#16223f" stroke-width="6" stroke-linejoin="round"/><path d="M72 64V88M86 66V90" stroke="#16223f" stroke-width="5" stroke-linecap="round"/></svg>';
  let el = null, anim = null;
  function sil() { if (anim) { anim.onfinish = null; anim.cancel(); } if (el) el.remove(); el = anim = null; }
  Kodro.Hayalet = {
    sil,
    acik: () => !!el,
    goster({ tip, a, b }) {
      sil();
      el = document.createElement('div');
      el.className = 'hayalet-el';
      el.innerHTML = `<i></i>${EL}`;
      document.body.appendChild(el);
      const T = (p, s = 1) => `translate(${p.x - 34}px,${p.y - 4}px) scale(${s})`, bas = { x: a.x + 130, y: a.y + 150 };
      const kf = tip === 'surukle'
        ? [{ transform: T(bas), opacity: 0 }, { transform: T(a), opacity: 1, offset: 0.25 }, { transform: T(a, 0.85), offset: 0.34 }, { transform: T(b, 0.85), offset: 0.76 }, { transform: T(b), opacity: 1, offset: 0.86 }, { transform: T(b), opacity: 0 }]
        : [{ transform: T(bas), opacity: 0 }, { transform: T(a), opacity: 1, offset: 0.35 }, { transform: T(a, 0.8), offset: 0.48 }, { transform: T(a), offset: 0.6 }, { transform: T(a, 0.8), offset: 0.72 }, { transform: T(a), opacity: 1, offset: 0.86 }, { transform: T(a), opacity: 0 }];
      anim = el.animate(kf, { duration: tip === 'surukle' ? 2900 : 2200, easing: 'ease-in-out', iterations: 2 });
      anim.onfinish = sil;
    },
  };
  // Çocuklara uygun ses: varsa kadın sesi ya da doğal (Natural) ses, biraz
  // ince ve yavaş. sira: önceki konuşmayı kesmeden arkasına ekle.
  const sesSec = (s) => s.find((v) => /emel|seda|filiz|yelda|female|kad[ıi]n/i.test(v.name)) || s.find((v) => /natural|online/i.test(v.name)) || s.find((v) => v.localService) || s[0];
  Kodro.sesliOku = function (metin, sira, olay) { // olay: { basla, bitti }
    if (!window.speechSynthesis) return false;
    if (!sira) speechSynthesis.cancel();
    const s = speechSynthesis.getVoices().filter((v) => /^tr/i.test(v.lang));
    if (!s.length) return false;
    const u = new SpeechSynthesisUtterance(metin), ses = sesSec(s);
    u.voice = ses; u.lang = 'tr-TR'; u.rate = 0.9;
    u.pitch = /emel|seda|filiz|yelda|female|kad[ıi]n/i.test(ses.name) ? 1.1 : 1.3; // erkek sesi daha sıcak dursun
    if (olay) { u.onstart = olay.basla || null; u.onend = olay.bitti || null; }
    speechSynthesis.speak(u);
    return true;
  };
  if (window.speechSynthesis) speechSynthesis.getVoices();
})();
