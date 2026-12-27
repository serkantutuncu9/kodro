// kisa-yol.js — bölümü fazla hamleyle bitiren öğrenciye en kısa çözümü sahnede çizer.
// level.enKisa: 'R 2(I) L 5(I)' → I ileri, R sağa, L sola, sayı(...) tekrarla.
// Her blok grubu kendi renginde çizilir; aynı renkler altta blok olarak görünür.
window.Kodro = window.Kodro || {};
(function () {
  const RENK = ['#ff5d6c', '#ffb020', '#35d07f', '#3fb8ff', '#b47bff', '#ff7ac8'], NS = 'http://www.w3.org/2000/svg';
  const YON = { up: 0, right: 1, down: 2, left: 3 }, D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const AD = { I: 'ileri git', R: 'sağa dön', L: 'sola dön' };
  const sakin = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let acik = null;

  function coz(metin) { // iç içe ağaç: harf ya da { k, ic }
    const p = metin.match(/\d+\(|\)|[IRL]/g); let i = 0;
    const oku = () => { const o = []; while (i < p.length && p[i] !== ')') { const a = p[i++]; if (a.endsWith('(')) { const ic = oku(); i++; o.push({ k: parseInt(a, 10), ic }); } else o.push(a); } return o; };
    return oku();
  }
  const say = (ic) => ic.reduce((n, x) => n + (x.k ? 1 + say(x.ic) : 1), 0);
  // Üst düzey parçaları gruplar: art arda aynı tek blok bir gruptur
  function grupla(ic) {
    const g = [];
    ic.forEach((x) => { const s = g[g.length - 1]; if (typeof x === 'string' && s && s.tek === x) s.adet++; else g.push(typeof x === 'string' ? { tek: x, adet: 1 } : { blok: x }); });
    return g;
  }
  function yuru(level, gruplar) { // her grup için gezdiği kareler
    let { x, y } = level.start, d = YON[level.start.facing], bitti = false;
    const parca = [];
    gruplar.forEach((g, no) => {
      let tur = 0;
      const adim = (h) => { if (bitti) return; if (h === 'R') d = (d + 1) % 4; else if (h === 'L') d = (d + 3) % 4; else { const a = [x, y]; x += D[d][0]; y += D[d][1]; parca.push({ no, tur, a, b: [x, y] }); if (x === level.goal.x && y === level.goal.y) bitti = true; } };
      const don = (ic) => ic.forEach((h) => { if (h.k) for (let i = 0; i < h.k; i++) don(h.ic); else adim(h); });
      if (g.blok) for (; tur < g.blok.k; tur++) don(g.blok.ic); else for (let i = 0; i < g.adet; i++) adim(g.tek);
    });
    return parca;
  }
  const blokHtml = (x) => (x.k ? `<span class="ky-tekrar"><b>${x.k} kere tekrarla</b><span>${x.ic.map(blokHtml).join('')}</span></span>` : `<span class="ky-blok ky-${x}">${AD[x]}</span>`);

  function ciz(bastan) {
    const { level, sarici, olcu, parca } = acik, m = olcu(), P = ([x, y]) => [m.offsetX + x * m.cellPx + m.karoPx / 2, m.offsetY + y * m.cellPx + m.karoPx / 2];
    if (acik.svg) acik.svg.remove(); acik.anim.forEach((a) => a.cancel()); acik.anim = [];
    const svg = document.createElementNS(NS, 'svg'), ek = (ad, o, ic) => { const e = document.createElementNS(NS, ad); Object.entries(o).forEach(([k, v]) => e.setAttribute(k, v)); if (ic) e.textContent = ic; svg.appendChild(e); return e; };
    svg.setAttribute('class', 'kisa-yol-svg'); svg.setAttribute('width', sarici.clientWidth); svg.setAttribute('height', sarici.clientHeight); svg.setAttribute('aria-hidden', 'true');
    const kal = Math.max(7, m.karoPx * 0.17), HIZ = bastan && !sakin() ? 190 : 0; let t = 250;
    // Önce bütün yolun açık renkli tabanı, sonra üstüne renkli çizgi adım adım
    const yol = [parca[0].a, ...parca.map((p) => p.b)].map(P);
    ek('polyline', { points: yol.map((p) => p.join(',')).join(' '), fill: 'none', stroke: 'rgba(255,255,255,.92)', 'stroke-width': kal * 1.7, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    parca.forEach((p) => {
      const [x1, y1] = P(p.a), [x2, y2] = P(p.b), u = Math.hypot(x2 - x1, y2 - y1), c = ek('line', { x1, y1, x2, y2, stroke: p.renk, 'stroke-width': kal, 'stroke-linecap': 'round', 'stroke-dasharray': `${u} ${u + kal * 2}` });
      if (HIZ) acik.anim.push(c.animate([{ strokeDashoffset: u, opacity: 0 }, { strokeDashoffset: u * 0.95, opacity: 1, offset: 0.05 }, { strokeDashoffset: 0, opacity: 1 }], { duration: HIZ, delay: t, fill: 'backwards' }));
      t += HIZ;
    });
    yol.forEach(([cx, cy], i) => { const n = ek('circle', { cx, cy, r: kal * 0.32, fill: '#fff' }); if (HIZ) acik.anim.push(n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay: 250 + i * HIZ, fill: 'backwards' })); });
    if (HIZ) { // çizginin ucunda ilerleyen yıldız
      const y = ek('path', { d: 'M0-13 3.600-4.400 13-4 5.600 2 8.200 11 0 5.800-8.200 11-5.600 2-13-4-3.600-4.400Z', fill: '#ffd23f', stroke: '#16223f', 'stroke-width': 2, 'stroke-linejoin': 'round' });
      const s = Math.max(1, kal / 9), a = y.animate(yol.map(([a1, b1]) => ({ transform: `translate(${a1}px,${b1}px) scale(${s})` })), { duration: parca.length * HIZ, delay: 250, fill: 'both' }); acik.anim.push(a); a.onfinish = () => y.remove();
    }
    sarici.appendChild(svg); acik.svg = svg;
  }
  const yenile = () => { if (acik) ciz(false); };
  function kapat() {
    if (!acik) return;
    acik.anim.forEach((a) => a.cancel()); if (acik.svg) acik.svg.remove(); if (acik.gozcu) acik.gozcu.disconnect();
    acik.pano.hidden = true; acik.pano.innerHTML = ''; acik.pano.parentElement.classList.remove('kisa-yol-acik'); acik = null;
  }
  function goster({ level, sarici, olcu, pano, oku }) {
    kapat();
    const ic = coz(level.enKisa), gruplar = grupla(ic), parca = yuru(level, gruplar); let r = 0;
    // Dönüşler çizgi bırakmaz; renk yalnız ilerleyen gruplara verilir. İçinde dönüş
    // olan tekrarlarda (merdiven gibi) her tur ayrı renktir, kalıp gözle görülür.
    const turlu = gruplar.map((g) => !!g.blok && g.blok.ic.some((x) => x !== 'I')), renkler = gruplar.map(() => []);
    parca.forEach((p, i) => { const o = parca[i - 1]; if (o && (o.no !== p.no || (turlu[p.no] && o.tur !== p.tur))) r++; p.renk = RENK[r % RENK.length]; if (!renkler[p.no].includes(p.renk)) renkler[p.no].push(p.renk); });
    const cerceve = (c) => (!c.length ? '' : ` style="--r:${c.length > 1 ? `linear-gradient(90deg,${c.map((x, i) => `${x} ${(i * 100) / c.length}% ${((i + 1) * 100) / c.length}%`).join(',')})` : c[0]}"`);
    pano.innerHTML = `<div class="ky-ust"><b>Kısa yol: ${say(ic)} hamle</b><span class="ky-tuslar"><button type="button" data-y="tekrar">Tekrar göster</button><button type="button" class="ana" data-y="kapat">Ben de deneyeyim</button></span></div>
      <div class="ky-bloklar">${gruplar.map((g, i) => `<span class="ky-grup"${cerceve(renkler[i])}>${g.blok ? blokHtml(g.blok) : blokHtml(g.tek).repeat(g.adet)}</span>`).join('')}${turlu.some(Boolean) ? '<span class="ky-not">Her renk bir tur</span>' : ''}</div>`;
    pano.hidden = false; pano.parentElement.classList.add('kisa-yol-acik');
    acik = { level, sarici, olcu, pano, parca, anim: [], svg: null };
    const benim = acik;
    pano.querySelector('[data-y=tekrar]').onclick = () => ciz(true);
    pano.querySelector('[data-y=kapat]').onclick = kapat;
    // Pano açılınca ızgara yeniden boyutlanır; çizim ölçü oturunca başlar
    setTimeout(() => { if (acik !== benim) return; ciz(true); let ilk = true; acik.gozcu = new ResizeObserver(() => { if (ilk) { ilk = false; return; } requestAnimationFrame(() => requestAnimationFrame(yenile)); }); acik.gozcu.observe(sarici); }, 260);
    if (oku) oku(`Kısa yol ${say(ic)} hamle. Renkli çizgiyi izle, sonra sen de dene!`);
  }
  Kodro.KisaYol = { goster, kapat, acik: () => !!acik, _coz: coz, _say: say, _yuru: (l) => yuru(l, grupla(coz(l.enKisa))) };
})();
