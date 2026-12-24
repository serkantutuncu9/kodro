// sinif.js — sinif.html?sinif=N: bütün sınıflar için tek ve aynı sayfa düzeni.
// Üstte sınıf sekmeleri, başlık bandı (ilerleme + devam et), altta ünite kartları.

const ilerleme = Kodro.Progress.get();
const no = Number(new URLSearchParams(window.location.search).get('sinif') || 0);
const sinif = Kodro.grades.find((g) => g.grade === no) || Kodro.grades[0];
const bolumYolu = (ders, seviye) => `./app.html?ders=${ders}&seviye=${seviye}`;
const bitenler = (ders) => ders.order.filter((id) => ilerleme.completedLevels[id]).length;
const cubuk = (n, toplam) => `<div class="cubuk" role="img" aria-label="${toplam} bölümden ${n} tamam"><i style="width:${(n / toplam) * 100}%"></i></div>`;

// Kart resimleri: oyunun kendi karoları, kuklaları ve nesneleri
const KRISTAL = 'items/kristal.svg';
const SAHNE = {
  oo1: { resim: ['kedi', 'tavsan'] }, oo2: { resim: ['robot', 'penguen'] },
  oo3: { d: 'nebula', k: 'orbi/guiding', n: KRISTAL }, oo4: { d: 'sonbahar', k: 'kodro/yuruyor', n: KRISTAL }, oo5: { d: 'reaktor', k: 'orbi/guiding', n: KRISTAL }, oo6: { d: 'gol', k: 'kodro/yuruyor', n: KRISTAL }, oo7: { d: 'guverte', k: 'orbi/guiding', n: KRISTAL }, oo8: { d: 'uzayyolu', k: 'kodro/yuruyor', n: KRISTAL },
  b1: { d: 'cayir', k: 'kodro/yuruyor', n: KRISTAL }, b2: { d: 'laboratuvar', k: 'kodro/idle_front', n: KRISTAL }, b3: { d: 'col', k: 'orbi/guiding', n: KRISTAL }, b4: { d: 'reaktor', k: 'kodro/yuruyor', n: KRISTAL }, b5: { d: 'nebula', k: 'orbi/guiding', n: KRISTAL }, b6: { d: 'uzay', k: 'orbi/guiding', n: KRISTAL }, b7: { d: 'sonbahar', k: 'kodro/yuruyor', n: KRISTAL }, b8: { d: 'reaktor', k: 'orbi/guiding', n: KRISTAL }, b9: { d: 'uzay', k: 'kodro/emotion_celebrate', n: KRISTAL },
  ders1: { d: 'cayir', k: 'kodro/yuruyor', n: KRISTAL }, ders2: { d: 'uzay', k: 'orbi/guiding', n: 'items/gem_sapphire.svg' },
  ders3: { cizgi: '30,82 30,36 72,36 72,66 116,66 116,24', k: 'orbi/idle_front' }, ders4: { d: 'guverte', k: 'kodro/yuruyor', n: 'items/cip.svg' },
  ders5: { d: 'col', k: 'kodro/idle_front', n: 'items/gem_ruby.svg' }, ders6: { d: 'reaktor', k: 'kodro/yuruyor', n: 'items/fan.svg' },
  ders9: { d: 'cayir', k: 'kodro/emotion_happy', n: 'items/kristal.svg', oyun: true },
  ders10: { k: 'orbi/emotion_happy', uzay: true },
  ders7: { cizgi: '104,18 139,43 126,84 82,84 69,43 104,18', k: 'orbi/idle_front' }, ders8: { cizgi: '70,16 108,16 108,54 146,54 146,92 108,92 108,54 70,54 70,16', k: 'orbi/guiding' },
};
function sahneCiz(id) {
  const s = SAHNE[id];
  if (s.resim) return `<div class="u-sahne u-resimli">${s.resim.map((ad) => `<span>${Kodro.Resimler.tam(ad)}</span>`).join('')}</div>`;
  const kukla = `<img class="u-kukla" src="./assets/${s.k}.svg" alt="" />`;
  if (s.cizgi) return `<div class="u-sahne u-cizimli"><svg viewBox="0 0 160 110"><polyline points="${s.cizgi}"/></svg>${kukla}</div>`;
  if (s.uzay) return `<div class="u-sahne u-uzay"><svg viewBox="0 0 160 160" aria-hidden="true"><rect x="92" y="0" width="26" height="50" fill="#8fe3ff" stroke="#16223f" stroke-width="4"/><rect x="92" y="110" width="26" height="50" fill="#8fe3ff" stroke="#16223f" stroke-width="4"/><path d="M8 110Q40 60 70 84T140 70" fill="none" stroke="#35e0ff" stroke-width="5" stroke-linecap="round"/><circle cx="30" cy="24" r="2" fill="#fff"/><circle cx="140" cy="130" r="2" fill="#fff"/><circle cx="66" cy="140" r="1.6" fill="#fff"/></svg>${kukla}</div>`;
  if (s.oyun) return `<div class="u-sahne u-oyun"><svg viewBox="0 0 160 160" aria-hidden="true"><path d="M0 112Q50 92 90 106T160 100V160H0Z" fill="#8fd26f"/><path d="M0 126H160V160H0Z" fill="#c98b4f"/><path d="M0 126H160" stroke="#5fb83e" stroke-width="8"/><rect x="108" y="98" width="26" height="28" rx="5" fill="#a8683a" stroke="#16223f" stroke-width="4"/><path d="M30 104Q70 30 110 70" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/><rect x="106" y="10" width="44" height="20" rx="6" fill="#16223f" opacity=".8"/><text x="128" y="25" font-size="13" font-weight="700" fill="#ffd24a" text-anchor="middle" font-family="Arial">10</text></svg>${kukla}</div>`;
  return `<div class="u-sahne" data-dunya="${s.d}">${kukla}<img class="u-nesne" src="./assets/${s.n}" alt="" /></div>`;
}

// ---------- Sınıf sekmeleri ----------
document.getElementById('sinif-sekmeler').innerHTML = Kodro.grades.map((g) => `<a href="./sinif.html?sinif=${g.grade}" class="${g === sinif ? 'secili' : ''}${g.ready ? '' : ' yakinda'}"${g === sinif ? ' aria-current="page"' : ''}>${g.label}</a>`).join('');
document.title = `Kodro — ${sinif.label}`;

// ---------- Başlık bandı ----------
const dersler = sinif.lessonIds.map((id) => Kodro.lessons[id]);
const toplam = dersler.reduce((t, d) => t + d.order.length, 0);
const biten = dersler.reduce((t, d) => t + bitenler(d), 0);

function nereden() {
  // Son kalınan bölüm bitmediyse o; bittiyse sıradaki bitmemiş bölüm
  const son = ilerleme.sonlar[sinif.grade] || (sinif.lessonIds.includes(ilerleme.lastLessonId) ? { ders: ilerleme.lastLessonId, seviye: ilerleme.lastLevelId } : null);
  const hepsi = dersler.flatMap((d) => d.order.map((seviye) => ({ ders: d.id, seviye })));
  const i = son ? hepsi.findIndex((b) => b.seviye === son.seviye) : -1;
  return [...hepsi.slice(Math.max(i, 0)), ...hepsi].find((b) => !ilerleme.completedLevels[b.seviye]) || hepsi[0];
}

const bant = document.getElementById('sinif-bant');
if (sinif.ready) {
  const h = nereden(), hd = Kodro.lessons[h.ders], hn = sinif.lessonIds.indexOf(h.ders) + 1, hb = hd.order.indexOf(h.seviye) + 1;
  const basladi = biten > 0 || ilerleme.sonlar[sinif.grade];
  bant.innerHTML = `
    <div class="bant-yazi">
      <h1>${sinif.label}</h1>
      <p>${sinif.tanit}</p>
      <div class="bant-ilerleme">${cubuk(biten, toplam)}<span>${biten} / ${toplam} bölüm</span></div>
      <a class="devam" href="${bolumYolu(h.ders, h.seviye)}" id="devam-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l12-7.500z"/></svg>
        <span><b>${biten === toplam ? 'Yeniden oyna' : basladi ? 'Devam et' : 'Başla'}</b><small>Ünite ${hn} · S${hb} ${hd.levels[h.seviye].title}</small></span>
      </a>
    </div>
    <div class="bant-kukla" aria-hidden="true"><img src="./assets/kodro/emotion_happy.svg" alt="" /><img src="./assets/orbi/guiding.svg" alt="" /></div>`;
} else {
  bant.innerHTML = `
    <div class="bant-yazi">
      <h1>${sinif.label}</h1>
      <p>Bu sınıfın üniteleri hazırlanıyor. Bu arada komşu sınıfın üniteleriyle çalışabilirsin.</p>
      <div class="bant-komsu">${Kodro.grades.filter((g) => g.ready && Math.abs(g.grade - sinif.grade) === 1).map((g) => `<a class="devam" href="./sinif.html?sinif=${g.grade}"><span><b>${g.label}</b></span></a>`).join('')}</div>
    </div>
    <div class="bant-kukla" aria-hidden="true"><img src="./assets/kodro/emotion_thinking.svg" alt="" /><img src="./assets/orbi/emotion_happy.svg" alt="" /></div>`;
}

// ---------- Ünite kartları ----------
document.getElementById('unite-izgara').innerHTML = dersler.map((d, i) => {
  const n = bitenler(d), t = d.order.length;
  const pullar = d.order.map((id, k) => {
    const v = ilerleme.levelEfficiency[id], durum = !ilerleme.completedLevels[id] ? '' : v === 'ok' ? 'iyi' : v === 'over' ? 'uzun' : 'bitti';
    return `<a class="${durum}" href="${bolumYolu(d.id, id)}" title="${d.levels[id].title.replace(/"/g, '&quot;')}">S${k + 1}</a>`;
  }).join('');
  return `<article class="u-kart${n === t ? ' tamam' : ''}">
    ${sahneCiz(d.id)}
    <div class="u-ic">
      <div class="u-bas"><span class="u-no">Ünite ${i + 1}</span><h2>${d.shortTitle}</h2></div>
      <p>${d.description}</p>
      <div class="u-ilerleme">${cubuk(n, t)}<span>${n}/${t}</span></div>
      <div class="u-pullar">${pullar}</div>${['ders9', 'ders10'].includes(d.id) && [...Kodro.ders9Order, ...Kodro.ders10Order].every((id) => ilerleme.completedLevels[id]) ? '<a class="u-belge" href="./fare.html?okul=oyun">🏅 Sertifikam</a>' : ''}
    </div>
  </article>`;
}).join('');
document.querySelectorAll('[data-dunya]').forEach((el) => { el.style.backgroundImage = Kodro.Karo.doku(el.dataset.dunya); });
