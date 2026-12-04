// One slide, Japanese: "the proof, four numbers that carry the campaign" against Heatstrip (owner, 4 Dec 2026), from the
// English slide the owner supplied. Faces: Yu Mincho (headlines) and Yu Gothic (body). Run from decks/training:
// NODE_PATH=$PWD/node_modules node ../ja/proof-heatstrip-ja.js
// [[VERIFY: test source, date and conditions for every figure, and that they hold for the Platinum model registered in Japan
//   at 200 V — Product team; competitor slide sign-off — Specification and compliance]]
const pptxgen = require('pptxgenjs'); const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const pres = new pptxgen(); pres.layout = 'LAYOUT_16x9'; // 10 × 5.625 in, as the English slide
pres.theme = { headFontFace: 'Yu Mincho', bodyFontFace: 'Yu Gothic' };
const INK = '231F20', DARK = '383838', FLAME = 'EF4123', CARD = 'F6F2EE', BODY = '3A3A3A', STEEL = '8A8A8A';
const s = pres.addSlide(); s.background = { color: 'FFFFFF' };
const T = (t, o) => s.addText(t, { isTextBox: true, margin: 0, valign: 'top', fontFace: 'Yu Gothic', color: BODY, ...o });
T('Bromic Platinum 対 Heatstrip', { x: 0.5, y: 0.38, w: 9, h: 0.6, fontSize: 26, fontFace: 'Yu Mincho', color: INK });
const C = [
  ['+33%', '暖房面積が広い', 'Platinum 3.4 kW と Heatstrip Enhance・Classic 3.2 kW の比較（外気温＋2℃の範囲）', true],
  ['2倍', '立ち上がりが速い', '5分後の温度上昇：7.96℃（Heatstrip Classic 3.2 kW は 3.85℃）'],
  ['+85%', '理想的な快適ゾーンの熱が多い', '外気温＋6℃となる面積：5.24 m²（Heatstrip Classic 3.2 kW は 2.84 m²）'],
  ['少ない電力で、', 'より広い範囲を', 'Platinum 2.3 kW は、どの温度基準でも Heatstrip の 2.4 kW 2機種を上回る範囲を暖める', false, true],
];
const cw = 2.1, gap = 0.2, x0 = 0.5, y0 = 1.15, ch = 2.95;
C.forEach(([big, lead, body, dark, words], i) => {
  const x = x0 + i * (cw + gap);
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: y0, w: cw, h: ch, rectRadius: 0.08, fill: { color: dark ? DARK : CARD }, line: { color: dark ? DARK : CARD, width: 0 }, objectName: 'card' });
  T(big, { x: x + 0.18, y: y0 + 0.3, w: cw - 0.3, h: 0.6, fontSize: words ? 19 : 34, fontFace: 'Yu Mincho', color: dark ? 'FFFFFF' : FLAME, valign: 'bottom' });
  T(lead, { x: x + 0.18, y: y0 + 0.95, w: cw - 0.3, h: 0.62, fontSize: 13.5, fontFace: 'Yu Mincho', color: dark ? 'FFFFFF' : INK });
  T(body, { x: x + 0.18, y: y0 + 1.68, w: cw - 0.32, h: 1.15, fontSize: 10.5, color: dark ? 'F2F2F2' : BODY });
});
T('比較対象：Heatstrip（Enhance・Classic）。数値は Bromic の比較試験による。', { x: 0.5, y: 4.3, w: 9, h: 0.3, fontSize: 8.5, color: STEEL });
s.addImage({ path: path.join(ROOT, 'decks', 'img', 'logo.png'), x: 0.5, y: 5.05, w: 0.9, h: 0.28 });
T('2', { x: 9.0, y: 5.08, w: 0.5, h: 0.25, fontSize: 9, color: STEEL, align: 'right' });
s.addNotes('Bromic Platinum と Heatstrip の比較試験の結果です。+33%：Platinum 3.4 kW は Heatstrip Enhance と Classic 3.2 kW より、外気温＋2℃となる暖房面積が33%広い。2倍：5分後の温度上昇は Platinum が 7.96℃、Heatstrip Classic 3.2 kW が 3.85℃。+85%：外気温＋6℃となる面積は 5.24 m² 対 2.84 m²（Heatstrip Classic 3.2 kW）。Platinum 2.3 kW は、どの温度基準でも Heatstrip の 2.4 kW 2機種より広い範囲を暖める。[[VERIFY: test source, date and conditions; results for the Platinum model registered in Japan at 200 V — Product team. Competitor claim sign-off — Specification and compliance]]');
pres.writeFile({ fileName: path.join(__dirname, 'Bromic-Proof-vs-Heatstrip-JA.pptx') }).then((f) => console.log('wrote', f));
