// blockly-theme.js
// Kodro marka paletine (lacivert + kırmızı + açık gri) uygun Blockly teması.
// Blok renkleri custom-blocks.js içinde ayrıca tanımlı (setColour); burada
// çalışma alanının, araç kutusunun ve kaydırma çubuğunun genel görünümünü belirliyoruz.

window.Kodro = window.Kodro || {};

Kodro.blocklyTheme = Blockly.Theme.defineTheme('kodroTheme', {
  base: Blockly.Themes.Classic,
  componentStyles: {
    workspaceBackgroundColour: '#eef1f7',
    toolboxBackgroundColour: '#194779',
    toolboxForegroundColour: '#ffffff',
    flyoutBackgroundColour: '#215286',
    flyoutForegroundColour: '#ffffff',
    flyoutOpacity: 1,
    scrollbarColour: '#a9b2c9',
    insertionMarkerColour: '#d84a3a',
    insertionMarkerOpacity: 0.4,
    cursorColour: '#d84a3a',
  },
});
