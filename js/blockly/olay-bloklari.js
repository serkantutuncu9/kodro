// olay-bloklari.js — 1. sınıf Ünite 9 blokları. Başlıklar yazısızdır: tuş resmi
// ya da "eli görünen kukla" (tıklanınca), yanında işi yapacak kuklanın yüzü.
window.Kodro = window.Kodro || {};
(function () {
  const K = '#16223f', kenar = `stroke="${K}" stroke-opacity=".4" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
  const uri = (s) => `data:image/svg+xml,${encodeURIComponent(s)}`;
  const kutu = (ic, en = 60, boy = 60) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${en} ${boy}" width="${en * 2}" height="${boy * 2}">${ic}</svg>`;
  const EL = (x, y, b) => `<svg x="${x}" y="${y}" width="${b * 0.8}" height="${b}" viewBox="0 0 120 150"><path d="M44 14Q46 2 58 2T72 14V62Q96 60 102 78L108 104Q108 124 98 132V148H40V134Q14 116 8 92 6 78 20 80L44 96Z" fill="#ffc83d" stroke="${K}" stroke-width="8" stroke-linejoin="round"/></svg>`;
  // Kuklanın başı (tam boy çizimden kırpılır)
  const yuz = (kim, x, y, b) => Kodro.puppetSVG(kim, 'front', 'happy', true).replace(/viewBox="[^"]*"/, `viewBox="${kim === 'orbi' ? '18 14 164 164' : '40 2 120 120'}"`).replace(' width="512" height="512"', '').replace('<svg ', `<svg x="${x}" y="${y}" width="${b}" height="${b}" `);

  // ---- Tuşlar: [ad, okunuş, klavye kodu, resim]
  const ok = (a) => `<path transform="rotate(${a} 30 28)" d="M12 22H29V12L47 28 29 44V34H12Z" fill="#2563c9"/>`;
  const harf = (h) => `<text x="30" y="40" font-family="'Baloo 2','Segoe UI',Arial,sans-serif" font-weight="700" font-size="34" text-anchor="middle" fill="#2563c9">${h}</text>`;
  const TUS = {
    tus_sag: ['Sağ ok', 'ArrowRight', ok(0)], tus_sol: ['Sol ok', 'ArrowLeft', ok(180)], tus_yukari: ['Yukarı ok', 'ArrowUp', ok(-90)], tus_asagi: ['Aşağı ok', 'ArrowDown', ok(90)],
    tus_bosluk: ['Boşluk', 'Space', '<path d="M22 24V34H88V24" fill="none" stroke="#2563c9" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>', 110],
    tus_a: ['A', 'KeyA', harf('A')], tus_d: ['D', 'KeyD', harf('D')],
    tus_1: ['1', 'Digit1', harf('1')], tus_2: ['2', 'Digit2', harf('2')], tus_3: ['3', 'Digit3', harf('3')],
  };
  const tusSvg = (id) => { const en = TUS[id][3] || 60; return kutu(`<rect x="2" y="4" width="${en - 4}" height="54" rx="12" fill="#8ea6cf" stroke="${K}" stroke-width="2.6"/><rect x="6" y="4" width="${en - 12}" height="46" rx="10" fill="#fff" stroke="${K}" stroke-opacity=".35" stroke-width="1.6"/>${TUS[id][2]}`, en); };
  const lamba = (yanik) => `<path d="M30 4C18 4 11 13 11 23C11 31 17 35 20 41H40C43 35 49 31 49 23C49 13 42 4 30 4Z" fill="${yanik ? '#ffd84a' : '#dfe7f5'}" stroke="${K}" stroke-width="2.6"/><path d="M20 20Q22 11 30 11" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><rect x="20" y="42" width="20" height="13" rx="4" fill="#8ea6cf" stroke="${K}" stroke-width="2.6"/><path d="M21 48H39" stroke="${K}" stroke-width="2"/>`;
  const tikSvg = (kim) => (kim === 'lamba' ? kutu(`${lamba(true)}${EL(34, 26, 34)}`, 66) : kutu(`${yuz(kim, 0, 0, 56)}${EL(38, 26, 34)}`, 66));

  // ---- Komut simgeleri (kendi çizimlerimiz)
  const KOMUT = {
    olay_zipla: ['zıpla', '#e0559a', `<path d="M12 50Q30 57 48 50" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="8 7"/><path d="M30 5L46 23H37V41H23V23H14Z" fill="#fff" ${kenar}/>`, 'jump()'],
    olay_don: ['dön', '#7d5fd3', `<path d="M47 26A18 18 0 1 0 46 38" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M36 25L55 29 53 11Z" fill="#fff"/><circle cx="30" cy="31" r="5" fill="#fff"/>`, 'spin()'],
    olay_kapi: ['kapıyı aç', '#c2703a', `<path d="M10 54V12Q10 7 15 7H45Q50 7 50 12V54Z" fill="#16223f" opacity=".45"/><path d="M10 54V12Q10 7 15 7L33 14V58Z" fill="#fff" ${kenar}/><circle cx="28" cy="36" r="2.8" fill="${K}"/><path d="M39 33H53M47 26L54 33 47 40" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`, 'openDoor()'],
    olay_isik: ['ışığı değiştir', '#33508f', `<circle cx="20" cy="22" r="10" fill="#ffd84a" ${kenar}/><path d="M20 4V8M20 36V40M2 22H6M7 9L10 12M33 9L30 12M7 35L10 32" stroke="#ffd84a" stroke-width="3.4" stroke-linecap="round"/><path d="M50 50A15 15 0 1 1 41 27A12.500 12.500 0 0 0 50 50Z" fill="#fff" ${kenar}/>`, 'switchLight()'],
    olay_gizlen: ['gizlen', '#5f6f8f', `<path d="M6 30Q30 52 54 30" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M14 38L9 46M30 42V51M46 38L51 46" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`, 'hide()'],
    olay_gorun: ['görün', '#18a0a8', `<path d="M4 30Q30 6 56 30Q30 54 4 30Z" fill="#fff" ${kenar}/><circle cx="30" cy="30" r="10" fill="#2563c9"/><circle cx="30" cy="30" r="5" fill="${K}"/><circle cx="33.500" cy="26.500" r="2.600" fill="#fff"/>`, 'show()'],
    olay_davul: ['davul', '#d6453d', `<path d="M9 24V42Q9 53 30 53T51 42V24" fill="#fff" ${kenar}/><path d="M10 28L20 50L30 30L40 50L50 28" fill="none" stroke="#d6453d" stroke-width="3" stroke-linejoin="round"/><ellipse cx="30" cy="24" rx="21" ry="9" fill="#ffe3a6" ${kenar}/><path d="M22 21L7 5M38 21L53 5" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/><circle cx="22" cy="21" r="4" fill="#fff" ${kenar}/><circle cx="38" cy="21" r="4" fill="#fff" ${kenar}/>`, 'playDrum()'],
    olay_zil: ['zil', '#d99a12', `<path d="M30 8C18 8 16 20 15 30Q14 38 8 43H52Q46 38 45 30C44 20 42 8 30 8Z" fill="#fff" ${kenar}/><circle cx="30" cy="7" r="4" fill="#fff" ${kenar}/><circle cx="30" cy="49" r="5.500" fill="#fff" ${kenar}/><path d="M5 18Q2 25 5 32M55 18Q58 25 55 32" fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round"/>`, 'playBell()'],
    olay_duduk: ['düdük', '#2f9e5b', `<path d="M4 20H32A16 16 0 1 1 17 36L17 32H4Z" fill="#fff" ${kenar}/><circle cx="33" cy="36" r="6.500" fill="${K}" opacity=".75"/><path d="M44 12L50 5M50 18L58 14M36 11L37 3" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`, 'playWhistle()'],
  };
  const KIMLER = ['kodro', 'orbi', 'lamba'], OLAYLAR = [...Object.keys(TUS), 'tik_kodro', 'tik_orbi', 'tik_lamba'];
  const tip = (id, kim) => `olay_${id}__${kim}`;
  OLAYLAR.forEach((id) => KIMLER.forEach((kim) => Kodro.OYUN_OLAY_TIPLERI.add(tip(id, kim)))); // main.js: bu başlıklar da "bağlı" sayılır

  Kodro.Olay = {
    tip, TUS, tusResmi: (id) => uri(tusSvg(id)), yuzResmi: (kim) => uri(kutu(yuz(kim, 0, 0, 60))), lambaResmi: (y) => uri(kutu(lamba(y))),
    tikResmi: (kim) => uri(tikSvg(kim)), komutResmi: (t) => uri(kutu(KOMUT[t][2])), komutRengi: (t) => KOMUT[t][1],
    blokAdi: (id) => (id.startsWith('tik_') ? 'tıklanınca' : `${TUS[id][0]} tuşu`),
    kaydet() {
      const js = Blockly.JavaScript, py = Blockly.Python;
      Object.entries(KOMUT).forEach(([ad, [yazi, renk, resim, pyKod]]) => {
        Blockly.Blocks[ad] = {
          init() {
            this.appendDummyInput().appendField(new Blockly.FieldImage(uri(kutu(resim)), 40, 40, yazi)).appendField(new Blockly.FieldLabel('\u00a0\u00a0\u00a0'));
            this.setPreviousStatement(true, null); this.setNextStatement(true, null); this.setColour(renk); this.setTooltip(yazi);
          },
        };
        js.forBlock[ad] = () => ''; py.forBlock[ad] = () => `${pyKod}\n`;
      });
      OLAYLAR.forEach((id) => KIMLER.forEach((kim) => {
        const t = tip(id, kim), tik = id.startsWith('tik_'), nesne = id.slice(4);
        Blockly.Blocks[t] = {
          init() {
            const g = this.appendDummyInput();
            if (tik) g.appendField(new Blockly.FieldImage(Kodro.Olay.tikResmi(nesne), 57, 52, 'tıklanınca'));
            else g.appendField(new Blockly.FieldImage(Kodro.Olay.tusResmi(id), (TUS[id][3] || 60) * 0.75, 45, `${TUS[id][0]} tuşuna basılınca`));
            if (kim !== nesne && kim !== 'lamba') g.appendField(new Blockly.FieldImage(Kodro.Olay.yuzResmi(kim), 42, 42, kim));
            this.appendStatementInput('DO');
            this.setColour(tik ? '#c9487f' : '#c8862e'); this.hat = 'cap';
            this.setTooltip(tik ? 'Tıklanınca içindeki bloklar çalışır' : `${TUS[id][0]} tuşuna basılınca içindeki bloklar çalışır`);
          },
        };
        js.forBlock[t] = () => '';
        py.forBlock[t] = (b) => `def ${tik ? `${nesne}_tiklaninca` : `${kim}_${id}_basilinca`}():\n${py.statementToCode(b, 'DO') || `${py.INDENT}pass\n`}\n`;
      }));
    },
  };
})();
