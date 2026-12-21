// oyun-bloklari.js — Oyun Atölyesi blokları ve kod üreticileri.
// Olay blokları (oy_olay_*) birer başlıktır: içindeki bloklar o olay olunca
// çalışır. Kodro.oyunDerle(workspace) blokları Kodro.Oyun motorunun
// anlayacağı işleyicilere çevirir.
window.Kodro = window.Kodro || {};
(function () {
  const OLAY = {
    oy_olay_baslayinca: ['oyun başlayınca', 'baslayinca', 'oyun_baslayinca'],
    oy_olay_her_karede: ['her karede', 'herKare', 'her_karede'],
    oy_olay_bosluk: ['boşluğa basılınca / ekrana tıklanınca', 'bosluk', 'bosluga_basilinca'],
    oy_olay_asagi: ['aşağı oka basılınca', 'asagiOk', 'asagi_oka_basilinca'],
    oy_olay_carpinca: ['engele çarpınca', 'carpinca', 'engele_carpinca'],
    oy_olay_gecilince: ['engel geçilince', 'gecilince', 'engel_gecilince'],
    oy_olay_yeni_engel: ['yeni engel oluşunca', 'yeniEngel', 'yeni_engel_olusunca'],
  };
  const RENK = { olay: '#c8862e', hareket: 160, engel: '#3f8fd8', degisken: 330, kontrol: 15, mat: 75 };
  // [tip, yazı (N = sayı soketi), renk, JS çağrısı, Python adı]
  const KOMUT = [
    ['oy_zipla', 'zıpla', RENK.hareket, 'zipla', 'zipla'],
    ['oy_egil', 'eğil', RENK.hareket, 'egil', 'egil'],
    ['oy_ucur', 'bu engeli uçur', RENK.engel, 'ucur', 'engeli_ucur'],
    ['oy_yukseklik', 'yüksekliği ayarla N', RENK.hareket, 'yukseklik', 'yukseklik_ayarla'],
    ['oy_kaydir', 'engelleri sola kaydır N', RENK.engel, 'kaydir', 'engelleri_kaydir'],
    ['oy_puan_ayarla', 'puanı ayarla N', RENK.degisken, 'puanAyarla', 'puan ='],
    ['oy_puan_artir', 'puanı artır N', RENK.degisken, 'puanArtir', 'puan +='],
    ['oy_hiz_ayarla', 'hızı ayarla N', RENK.degisken, 'hizAyarla', 'hiz ='],
    ['oy_hiz_artir', 'hızı artır N', RENK.degisken, 'hizArtir', 'hiz +='],
    ['oy_yercekimi_ayarla', 'yer çekimini ayarla N', RENK.degisken, 'yercekimiAyarla', 'yer_cekimi ='],
    ['oy_bitir', 'oyunu bitir', RENK.kontrol, 'bitir', 'oyunu_bitir'],
    ['oy_suzul', 'yukarı süzül N', RENK.hareket, 'suzul', 'yukari_suzul'],
    ['oy_asagi', 'aşağı in N', RENK.hareket, 'asagi', 'asagi_in'],
    ['oy_bosluk_yuk', 'boşluk yüksekliğini ayarla N', RENK.engel, 'boslukYuksekligi', 'bosluk_yuksekligi ='],
    ['oy_bosluk_boyu', 'boşluk boyunu ayarla N', RENK.engel, 'boslukBoyu', 'bosluk_boyu ='],
  ];
  Kodro.OYUN_OLAY_TIPLERI = new Set(Object.keys(OLAY));

  Kodro.registerOyunBloklari = function () {
    const js = Blockly.JavaScript, py = Blockly.Python;
    Object.entries(OLAY).forEach(([tip, [yazi, , pyAd]]) => {
      Blockly.Blocks[tip] = {
        init() {
          this.appendDummyInput().appendField(yazi);
          this.appendStatementInput('DO');
          this.setColour(RENK.olay);
          this.hat = 'cap';
          this.setTooltip('İçindeki bloklar bu olay olunca çalışır');
        },
      };
      js.forBlock[tip] = () => ''; // derleme Kodro.oyunDerle'de
      py.forBlock[tip] = (b) => {
        const vm = b.workspace.getVariableMap ? b.workspace.getVariableMap().getAllVariables() : [];
        const glb = vm.length ? `${py.INDENT}global ${vm.map((v) => py.getVariableName(v.getId())).join(', ')}\n` : '';
        return `def ${pyAd}():\n${glb}${py.statementToCode(b, 'DO') || py.INDENT + 'pass\n'}\n`;
      };
    });
    KOMUT.forEach(([tip, yazi, renk, fn, pyAd]) => {
      const sayili = yazi.endsWith(' N');
      Blockly.Blocks[tip] = {
        init() {
          if (sayili) this.appendValueInput('N').setCheck('Number').appendField(yazi.slice(0, -2));
          else this.appendDummyInput().appendField(yazi);
          this.setInputsInline(true);
          this.setPreviousStatement(true, null);
          this.setNextStatement(true, null);
          this.setColour(renk);
        },
      };
      js.forBlock[tip] = (b) => `o.say();o.${fn}(${sayili ? js.valueToCode(b, 'N', js.ORDER_NONE) || '0' : ''});\n`;
      py.forBlock[tip] = (b) => {
        if (!sayili) return `${pyAd}()\n`;
        const v = py.valueToCode(b, 'N', py.ORDER_NONE) || '0';
        return pyAd.endsWith('=') ? `${pyAd} ${v}\n` : `${pyAd}(${v})\n`;
      };
    });
    // Değer blokları: puan, hız
    [['oy_puan', 'puan', 'puan'], ['oy_hiz', 'hız', 'hiz'], ['oy_yercekimi', 'yer çekimi', 'yercekimi']].forEach(([tip, yazi, ad]) => {
      Blockly.Blocks[tip] = { init() { this.appendDummyInput().appendField(yazi); this.setOutput(true, 'Number'); this.setColour(RENK.degisken); } };
      js.forBlock[tip] = () => [`o.${ad}()`, js.ORDER_FUNCTION_CALL];
      py.forBlock[tip] = () => [ad, py.ORDER_ATOMIC];
    });
    // ORBİ Uçuş: sınır sensörleri, "veya", lazer izi
    [['oy_altta', 'ORBİ en alta değdi', 'altta', 'en_altta'], ['oy_ustte', 'ORBİ en üste değdi', 'ustte', 'en_ustte']].forEach(([tip, yazi, ad, pyAd]) => {
      Blockly.Blocks[tip] = { init() { this.appendDummyInput().appendField(yazi); this.setOutput(true, 'Boolean'); this.setColour(45); } };
      js.forBlock[tip] = () => [`o.${ad}()`, js.ORDER_FUNCTION_CALL];
      py.forBlock[tip] = () => [`${pyAd}()`, py.ORDER_FUNCTION_CALL];
    });
    Blockly.Blocks.oy_veya = {
      init() {
        this.appendValueInput('A').setCheck('Boolean');
        this.appendValueInput('B').setCheck('Boolean').appendField('veya');
        this.setInputsInline(true); this.setOutput(true, 'Boolean'); this.setColour(120);
      },
    };
    js.forBlock.oy_veya = (b) => [`(${js.valueToCode(b, 'A', js.ORDER_LOGICAL_OR) || 'false'} || ${js.valueToCode(b, 'B', js.ORDER_LOGICAL_OR) || 'false'})`, js.ORDER_LOGICAL_OR];
    py.forBlock.oy_veya = (b) => [`${py.valueToCode(b, 'A', py.ORDER_LOGICAL_OR) || 'False'} or ${py.valueToCode(b, 'B', py.ORDER_LOGICAL_OR) || 'False'}`, py.ORDER_LOGICAL_OR];
    Blockly.Blocks.oy_iz = {
      init() {
        this.appendDummyInput().appendField('lazer izini').appendField(new Blockly.FieldDropdown([['aç', '1'], ['kapat', '0']]), 'AC');
        this.setPreviousStatement(true, null); this.setNextStatement(true, null); this.setColour('#7d4fc4');
      },
    };
    js.forBlock.oy_iz = (b) => `o.say();o.iz(${b.getFieldValue('AC')});\n`;
    py.forBlock.oy_iz = (b) => `lazer_izi(${b.getFieldValue('AC') === '1' ? 'True' : 'False'})\n`;
    const RENKLER = [['turkuaz', '#35e0ff'], ['sarı', '#ffd24a'], ['pembe', '#ff7ad0'], ['yeşil', '#5ff08a'], ['turuncu', '#ff9a3d']];
    Blockly.Blocks.oy_iz_renk = {
      init() {
        this.appendDummyInput().appendField('iz rengini ayarla').appendField(new Blockly.FieldDropdown(RENKLER), 'RENK');
        this.setPreviousStatement(true, null); this.setNextStatement(true, null); this.setColour('#7d4fc4');
      },
    };
    js.forBlock.oy_iz_renk = (b) => `o.say();o.izRengi('${b.getFieldValue('RENK')}');\n`;
    py.forBlock.oy_iz_renk = (b) => `iz_rengi("${RENKLER.find((r) => r[1] === b.getFieldValue('RENK'))[0]}")\n`;
    Blockly.Blocks.oy_rastgele = {
      init() {
        this.appendValueInput('A').setCheck('Number').appendField('rastgele sayı');
        this.appendValueInput('B').setCheck('Number').appendField('ile');
        this.appendDummyInput().appendField('arası');
        this.setInputsInline(true); this.setOutput(true, 'Number'); this.setColour(RENK.mat);
      },
    };
    js.forBlock.oy_rastgele = (b) => [`o.rastgele(${js.valueToCode(b, 'A', js.ORDER_COMMA) || 0}, ${js.valueToCode(b, 'B', js.ORDER_COMMA) || 0})`, js.ORDER_FUNCTION_CALL];
    py.forBlock.oy_rastgele = (b) => [`random.randint(${py.valueToCode(b, 'A', py.ORDER_NONE) || 0}, ${py.valueToCode(b, 'B', py.ORDER_NONE) || 0})`, py.ORDER_FUNCTION_CALL];
    Blockly.Blocks.oy_karsilastir = {
      init() {
        this.appendValueInput('A').setCheck('Number');
        this.appendValueInput('B').setCheck('Number').appendField(new Blockly.FieldDropdown([['=', 'EQ'], ['>', 'GT'], ['<', 'LT']]), 'OP');
        this.setInputsInline(true); this.setOutput(true, 'Boolean'); this.setColour(RENK.mat);
      },
    };
    const OP = { EQ: ['==', '=='], GT: ['>', '>'], LT: ['<', '<'] };
    js.forBlock.oy_karsilastir = (b) => [`(${js.valueToCode(b, 'A', js.ORDER_RELATIONAL) || 0} ${OP[b.getFieldValue('OP')][0]} ${js.valueToCode(b, 'B', js.ORDER_RELATIONAL) || 0})`, js.ORDER_RELATIONAL];
    py.forBlock.oy_karsilastir = (b) => [`${py.valueToCode(b, 'A', py.ORDER_RELATIONAL) || 0} ${OP[b.getFieldValue('OP')][1]} ${py.valueToCode(b, 'B', py.ORDER_RELATIONAL) || 0}`, py.ORDER_RELATIONAL];
    // ----- Temel mod (Ünite 9–10): engeller ve sensörler
    Blockly.Blocks.oy_her_engel = {
      init() {
        this.appendDummyInput().appendField('her engel için');
        this.appendStatementInput('DO');
        this.setPreviousStatement(true, null); this.setNextStatement(true, null); this.setColour(RENK.engel);
        this.setTooltip('İçindeki bloklar ekrandaki her engel için bir kez çalışır');
      },
    };
    js.forBlock.oy_her_engel = (b) => `o.say();for (const _e of o.engeller()) {\no.sec(_e);\n${js.statementToCode(b, 'DO')}}\no.sec(null);\n`;
    py.forBlock.oy_her_engel = (b) => `for engel in engeller:\n${py.statementToCode(b, 'DO') || py.INDENT + 'pass\n'}`;
    Blockly.Blocks.oy_engel_azalt = {
      init() {
        this.appendValueInput('N').setCheck('Number').appendField('engelin x’ini');
        this.appendDummyInput().appendField('azalt');
        this.setInputsInline(true); this.setPreviousStatement(true, null); this.setNextStatement(true, null); this.setColour(RENK.engel);
        this.setTooltip('Engel bu kadar sola kayar');
      },
    };
    js.forBlock.oy_engel_azalt = (b) => `o.say();o.engelKaydir(${js.valueToCode(b, 'N', js.ORDER_NONE) || '0'});\n`;
    py.forBlock.oy_engel_azalt = (b) => `engel.x -= ${py.valueToCode(b, 'N', py.ORDER_NONE) || '0'}\n`;
    Blockly.Blocks.oy_engel_kaldir = {
      init() {
        this.appendValueInput('N').setCheck('Number').appendField('yeni engeli');
        this.appendDummyInput().appendField('yukarı kaldır');
        this.setInputsInline(true); this.setPreviousStatement(true, null); this.setNextStatement(true, null); this.setColour(RENK.engel);
        this.setTooltip('Engel yerden bu kadar yükselir, uçan engel olur');
      },
    };
    js.forBlock.oy_engel_kaldir = (b) => `o.say();o.engelKaldir(${js.valueToCode(b, 'N', js.ORDER_NONE) || '0'});\n`;
    py.forBlock.oy_engel_kaldir = (b) => `yeni_engel.yukseklik = ${py.valueToCode(b, 'N', py.ORDER_NONE) || '0'}\n`;
    // Ustalık blokları
    [['oy_gokyuzu', 'gökyüzünü değiştir (gündüz ↔ gece)', 'gokyuzuDegistir', 'gokyuzunu_degistir', 230, 'Gündüzse gece, geceyse gündüz yapar'],
      ['oy_engel_genislet', 'yeni engeli iki kat genişlet', 'engelGenislet', 'yeni_engel.genislet', RENK.engel, 'Yan yana iki engel gelir: daha uzun zıplamak gerekir']].forEach(([tip, yazi, ad, pyAd, renk, ipucu]) => {
      Blockly.Blocks[tip] = { init() { this.appendDummyInput().appendField(yazi); this.setPreviousStatement(true, null); this.setNextStatement(true, null); this.setColour(renk); this.setTooltip(ipucu); } };
      js.forBlock[tip] = () => `o.say();o.${ad}();\n`;
      py.forBlock[tip] = () => `${pyAd}()\n`;
    });
    Blockly.Blocks.oy_mesafe = {
      init() {
        this.appendValueInput('N').setCheck('Number').appendField('sonraki engel');
        this.appendDummyInput().appendField('uzakta gelsin');
        this.setInputsInline(true); this.setPreviousStatement(true, null); this.setNextStatement(true, null); this.setColour(RENK.engel);
        this.setTooltip('Bir sonraki engelin bu engelden ne kadar uzakta geleceği');
      },
    };
    js.forBlock.oy_mesafe = (b) => `o.say();o.mesafe(${js.valueToCode(b, 'N', js.ORDER_NONE) || '0'});\n`;
    py.forBlock.oy_mesafe = (b) => `sonraki_engel_mesafesi = ${py.valueToCode(b, 'N', py.ORDER_NONE) || '0'}\n`;

    [['oy_degiyor', 'engele değiyor mu?', 'degiyor', 'engele_degiyor'], ['oy_asagi_basili', 'aşağı ok basılı mı?', 'asagiBasili', 'asagi_ok_basili']].forEach(([tip, yazi, ad, pyAd]) => {
      Blockly.Blocks[tip] = { init() { this.appendDummyInput().appendField(yazi); this.setOutput(true, 'Boolean'); this.setColour(45); } };
      js.forBlock[tip] = () => [`o.${ad}()`, js.ORDER_FUNCTION_CALL];
      py.forBlock[tip] = () => [`${pyAd}()`, py.ORDER_FUNCTION_CALL];
    });

    Blockly.Blocks.oy_eger = {
      init() {
        this.appendValueInput('KOSUL').setCheck('Boolean').appendField('eğer');
        this.appendDummyInput().appendField('ise');
        this.appendStatementInput('DO');
        this.setPreviousStatement(true, null); this.setNextStatement(true, null); this.setColour(RENK.kontrol);
      },
    };
    js.forBlock.oy_eger = (b) => `o.say();if (${js.valueToCode(b, 'KOSUL', js.ORDER_NONE) || 'false'}) {\n${js.statementToCode(b, 'DO')}}\n`;
    py.forBlock.oy_eger = (b) => `if ${py.valueToCode(b, 'KOSUL', py.ORDER_NONE) || 'False'}:\n${py.statementToCode(b, 'DO') || py.INDENT + 'pass\n'}`;
  };

  // Değişken ve fonksiyon adlarını karşılaştırmak için sadeleştirir: "Hız" → "hiz"
  const sade = (t) => String(t).toLocaleLowerCase('tr').replace(/[çğıöşü]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' })[c]).replace(/[^a-z0-9]/g, '');
  Kodro.oyunSade = sade;
  // Temel mod: değişkenler, fonksiyonlar ve olaylar tek bir programa derlenir.
  // bilgi: hangi fonksiyonlar tanımlı/dolu, hangi olayda hangileri çağrılıyor
  function temelDerle(workspace) {
    const js = Blockly.JavaScript, govde = {}, bilgi = { fonksiyonlar: {}, cagrilar: {}, degiskenler: [] };
    const eski = Kodro._interpretedMode; Kodro._interpretedMode = false;
    try {
      js.init(workspace);
      workspace.getTopBlocks(true).forEach((b) => {
        const olay = OLAY[b.type];
        if (olay) {
          govde[olay[1]] = (govde[olay[1]] || '') + js.statementToCode(b, 'DO');
          bilgi.cagrilar[olay[1]] = b.getDescendants(false).filter((d) => d.type === 'procedures_callnoreturn' && d.isEnabled()).map((d) => sade(d.getFieldValue('NAME')));
          // Olayın içinde doğrudan "… ayarla" yapılan değişkenler (ör. "her karede hız 4 ayarla" hatası)
          (bilgi.ayarlar = bilgi.ayarlar || {})[olay[1]] = b.getDescendants(false).filter((d) => d.type === 'variables_set' && d.isEnabled()).map((d) => sade(d.getField('VAR').getText()));
        } else if (b.type === 'procedures_defnoreturn') {
          bilgi.fonksiyonlar[sade(b.getFieldValue('NAME'))] = { dolu: !!b.getInputTargetBlock('STACK') };
          js.blockToCode(b);
        }
      });
      // Fonksiyondan fonksiyona çağrılar da sayılsın
      workspace.getTopBlocks(true).filter((b) => b.type === 'procedures_defnoreturn').forEach((b) => {
        bilgi.cagrilar['fn:' + sade(b.getFieldValue('NAME'))] = b.getDescendants(false).filter((d) => d.type === 'procedures_callnoreturn').map((d) => sade(d.getFieldValue('NAME')));
      });
      const ad = {};
      const tum = workspace.getVariableMap ? workspace.getVariableMap().getAllVariables() : workspace.getAllVariables();
      tum.forEach((v) => { const n = v.getName ? v.getName() : v.name; ad[sade(n)] = js.nameDB_.getName(v.getId(), Blockly.Names.NameType.VARIABLE); bilgi.degiskenler.push(sade(n)); });
      const oku = ['yukseklik', 'boy', 'puan', 'hiz'].map((k) => `${k}: ${ad[k] ? `(typeof ${ad[k]} === 'number' ? ${ad[k]} : undefined)` : 'undefined'}`).join(', ');
      const olaylar = Object.entries(govde).map(([o, k]) => `${o}: function () {\n${k}}`);
      const program = js.finish(`return {${[...olaylar, `oku: function () { return { ${oku} }; }`].join(',\n')}};`);
      return Kodro.Oyun.derle({ _program: program, bilgi });
    } finally { Kodro._interpretedMode = eski; }
  }

  // Çalışma alanındaki olay bloklarını motor işleyicilerine çevirir
  Kodro.oyunDerle = function (workspace, temel) {
    if (temel) return temelDerle(workspace);
    const js = Blockly.JavaScript, kod = {};
    js.init(workspace);
    workspace.getTopBlocks(true).forEach((b) => {
      const olay = OLAY[b.type];
      if (!olay) return;
      kod[olay[1]] = (kod[olay[1]] || '') + js.statementToCode(b, 'DO');
    });
    return Kodro.Oyun.derle(kod);
  };

  // Araç kutusundaki hazır hâlleri (sayı soketleri dolu gelir)
  const sayi = (n) => `<block type="math_number"><field name="NUM">${n}</field></block>`;
  Kodro.oyunBlokXml = {
    oy_kaydir: '<block type="oy_kaydir"><value name="N"><block type="oy_hiz"></block></value></block>',
    oy_yukseklik: `<block type="oy_yukseklik"><value name="N">${sayi(0)}</value></block>`,
    oy_puan_ayarla: `<block type="oy_puan_ayarla"><value name="N">${sayi(0)}</value></block>`,
    oy_puan_artir: `<block type="oy_puan_artir"><value name="N">${sayi(1)}</value></block>`,
    oy_hiz_ayarla: `<block type="oy_hiz_ayarla"><value name="N">${sayi(4)}</value></block>`,
    oy_hiz_artir: `<block type="oy_hiz_artir"><value name="N">${sayi(1)}</value></block>`,
    oy_yercekimi_ayarla: `<block type="oy_yercekimi_ayarla"><value name="N">${sayi(1)}</value></block>`,
    oy_suzul: `<block type="oy_suzul"><value name="N">${sayi(5)}</value></block>`,
    oy_asagi: '<block type="oy_asagi"><value name="N"><block type="oy_yercekimi"></block></value></block>',
    oy_bosluk_yuk: `<block type="oy_bosluk_yuk"><value name="N">${sayi(200)}</value></block>`,
    oy_bosluk_boyu: `<block type="oy_bosluk_boyu"><value name="N">${sayi(170)}</value></block>`,
    oy_karsilastir: `<block type="oy_karsilastir"><value name="B">${sayi(0)}</value></block>`,
    oy_engel_azalt: `<block type="oy_engel_azalt"><value name="N">${sayi(1)}</value></block>`,
    oy_engel_kaldir: `<block type="oy_engel_kaldir"><value name="N">${sayi(80)}</value></block>`,
    oy_mesafe: `<block type="oy_mesafe"><value name="N">${sayi(600)}</value></block>`,
    oy_rastgele: `<block type="oy_rastgele"><value name="A">${sayi(1)}</value><value name="B">${sayi(10)}</value></block>`,
  };
})();
