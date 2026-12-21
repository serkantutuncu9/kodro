// gecis.js
// Bölümler arası logo geçişi — maçlarda tekrar pozisyonuna girerken geçen
// lig logosu gibi: eğik renk bantları ekranı süpürür, KODRO rozeti dönerek
// ortaya oturur, perde kapalıyken yeni bölüm yüklenir, bantlar çıkar gider.
// Hareketlerin tamamı transform/opacity: yükleme sırasında ana iş parçacığı
// meşgul olsa bile tarayıcı akıtmaya devam edebiliyor.

window.Kodro = window.Kodro || {};

(function () {
  const KAPANMA = 520; // bu anda ekran tamamen kapalı
  const BEKLEME = 560; // logonun ekranda durduğu süre
  const ACILMA = 520;
  let calisiyor = false;

  const onYukle = new Image();
  onYukle.src = './assets/branding/logo-rozet.png';

  Kodro.logoGecisi = function (ortada, bitince) {
    if (calisiyor) return;
    const azHareket = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (azHareket) { ortada(); if (bitince) bitince(); return; }
    calisiyor = true;
    const el = document.createElement('div');
    el.className = 'gecis';
    el.innerHTML = '<i class="gecis-bant b1"></i><i class="gecis-bant b2"></i><i class="gecis-bant b3"></i><i class="gecis-bant b4"></i>'
      + '<div class="gecis-logo"><div class="gecis-isik"></div><div class="gecis-rozet"><img src="./assets/branding/logo-rozet.png" alt="Kodro" /><span class="gecis-parlama"></span></div></div>';
    document.body.appendChild(el);
    Kodro.Sound.unlock();
    Kodro.Sound.logoSting();
    setTimeout(() => {
      try { ortada(); } finally {
        setTimeout(() => {
          el.classList.add('cik');
          setTimeout(() => { el.remove(); calisiyor = false; if (bitince) bitince(); }, ACILMA);
        }, BEKLEME);
      }
    }, KAPANMA);
  };
})();
