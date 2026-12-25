// sayi-siniri.js — Çok büyük sayılar tarayıcıyı kilitlemesin diye üç katlı koruma:
//  1) Sayı kutusuna sınırdan büyük sayı YAZILAMAZ (tekrar sayısı en fazla 99; çember
//     gibi 360 tekrar isteyen bölümlerde 360).
//  2) Tekrar sayısı bir değişkenden ya da işlemden gelirse çalışırken aynı sınıra kırpılır.
//  3) İç içe döngüler toplamda DONGU_SINIRI turu geçerse program durdurulur.
(function () {
  const OLAGAN = 99, DONGU_SINIRI = 5000;
  const bolum = () => (typeof currentLevel !== 'undefined' && currentLevel) || {};
  Kodro.tekrarSiniri = () => bolum().tekrarSinir || OLAGAN;
  const uyar = (m) => { if (typeof soyle === 'function' && bolum().id) soyle(m); };
  const tekrarUyarisi = () => uyar(`Burada en fazla ${Kodro.tekrarSiniri()} kere tekrar edebilirsin.`);

  // ---- 1) sayı kutusu
  const F = Blockly.FieldNumber.prototype, eskiDogrula = F.doClassValidation_, eskiKutu = F.widgetCreate_;
  const tekrarda = (b) => { const p = b && b.getParent(); return !!p && p.type === 'tekrarla' && p.getInputTargetBlock('TIMES') === b; };
  function aralik(alan) {
    const b = alan.getSourceBlock();
    if (tekrarda(b)) return [0, Kodro.tekrarSiniri(), true];
    const g = bolum().mode === 'oyun' ? 9999 : 999;
    return [Math.max(alan.getMin(), -g), Math.min(alan.getMax(), g), false];
  }
  const sigdir = (n, [a, u]) => Math.max(a, Math.min(u, n));
  F.doClassValidation_ = function (d) {
    const n = eskiDogrula.call(this, d);
    return typeof n === 'number' && this.getSourceBlock() ? sigdir(n, aralik(this)) : n;
  };
  F.widgetCreate_ = function () {
    const k = eskiKutu.call(this), [alt, ust, tekrar] = aralik(this); let son = k.value;
    k.setAttribute('inputmode', 'decimal');
    k.addEventListener('input', () => {
      if (k.value.includes(',')) { const y = k.selectionStart; k.value = k.value.replace(',', '.'); k.setSelectionRange(y, y); }
      const v = k.value, n = Number(v);
      const olur = (tekrar ? /^\d*$/ : /^-?\d*\.?\d{0,3}$/).test(v) && v.replace(/\D.*$/, '').length <= String(ust).length && !(v.startsWith('-') && alt >= 0) && !(n > ust || n < Math.min(alt, 0));
      if (olur) { son = k.value; return; }
      const buyuk = n > ust; k.value = son;
      if (buyuk) { if (tekrar) tekrarUyarisi(); else uyar(`Buraya en fazla ${ust} yazabilirsin.`); }
    }, true);
    return k;
  };
  // Başka yerden sürüklenen ya da eski kayıttan gelen büyük sayı da sınıra iner
  Kodro.tekrarlariSigdir = (ws) => {
    if (ws.isDragging && ws.isDragging()) return;
    ws.getBlocksByType('tekrarla', false).forEach((t) => {
      const b = t.getInputTargetBlock('TIMES'); if (!b || b.type !== 'math_number') return;
      const n = Number(b.getFieldValue('NUM')), s = sigdir(n, [0, Kodro.tekrarSiniri()]);
      if (s !== n) { b.setFieldValue(s, 'NUM'); if (n > s) tekrarUyarisi(); }
    });
  };

  // ---- 2 ve 3) çalışırken (üretilen kod bunları çağırır)
  let tur = 0, soylendi = false;
  Kodro.donguSifirla = () => { tur = 0; soylendi = false; };
  Kodro.tekrarSay = (n) => {
    n = Number(n) || 0; const s = Kodro.tekrarSiniri(); if (n <= s) return n;
    if (!soylendi) { soylendi = true; setTimeout(tekrarUyarisi, 0); }
    return s;
  };
  Kodro.donguTuru = () => { if (++tur > DONGU_SINIRI) { const h = new Error('Program çok fazla tekrar ediyor'); h.cokTekrar = true; throw h; } };
  ['Kodro', 'engine', 'program'].forEach((k) => Blockly.JavaScript.addReservedWords(k));
})();
