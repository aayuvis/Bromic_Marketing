// A1-JA · 屋外暖房の進化 — the A1 lunch and learn for Japan (owner, 2 Dec 2026: "Translate the lunch and Learn to
// Japanese and add more info on Bromic. Only the platinum heater is registered in Japan and affinity controls are coming
// in Q1 2027"). Not a word-for-word copy of the AIA deck: no AIA/CES statements (US only), metric and °C throughout,
// Tokyo for the heat map, and the Bromic pages recommend Platinum Smart-Heat Electric only, with Affinity controls and the
// Bromic Smart-Heat app arriving in Japan in Q1 2027. The CE pages stay generic (methods, not products).
// Faces: Yu Mincho for the Didot headlines, Yu Gothic for body (rendered here with IPA Mincho / IPA Gothic).
// Run: cd decks/training && NODE_PATH=$PWD/node_modules node a1-ja-evolution-of-outdoor-heating.js
//
// [[VERIFY: which Platinum Smart-Heat Electric models (2300 / 3400 / 4500 W) are registered in Japan, their rated output and
//   coverage at 200 V, and the Japanese certification mark — Japan sales]]
// [[VERIFY: Affinity Smart-Heat controllers and the Bromic Smart-Heat app in Japan, Q1 2027: channel ratings at 200 V, which
//   voice and home-system integrations work in Japan, and how a Platinum is controlled before Affinity arrives (never a
//   manual or wall switch) — Japan sales and Product team]]
// [[VERIFY: Bromic company facts: Bromic Group since 1978, outdoor heating since 2008 (bromic.com also says 2007), present in
//   more than 30 countries (bromic.com About page; the site also says 24) — Marketing]]
// [[VERIFY: the Japan contact for the design service (address, phone, hours) — Japan sales]]
const L = require('./lib');
const path = require('path');
const WASH = path.join(__dirname, 'cache', 'a1-white-panel.jpg');
const { pic, T, H1, HEX, W, M } = L;
const CD = (n) => path.join(__dirname, 'img', 'commercial-deck', 'cd-' + n + '.jpg');
const FT2M2 = 0.09290304;
const m2 = (ft2) => (ft2 * FT2M2).toFixed(1);

(async () => {
  require('fs').mkdirSync(path.dirname(WASH), { recursive: true });
  await require('sharp')({ create: { width: 1076, height: 980, channels: 3, background: '#FFFFFF' } }).jpeg().toFile(WASH);
  const APP_PHOTO = path.join(__dirname, 'cache', 'app-photo-cropped.jpg');
  await require('sharp')(path.join(__dirname, '..', '..', 'images', 'library', 'w-bromic-heating-app-blog-image.webp')).extract({ left: 0, top: 0, width: 600, height: 574 }).jpeg({ quality: 90 }).toFile(APP_PHOTO);
  const { pres } = L.start({ title: '屋外暖房の進化', footer: '屋外暖房の進化  ·  設計者のための勉強会  ·  Bromic Heating', providerLogoOnContent: false,
    fonts: { head: 'Yu Mincho', body: 'Yu Gothic', noItalic: true }, lang: 'ja' });
  await L.prepIcons();
  const HF = L.HF, BF = L.BF;
  const S = pres.shapes;
  const rect = (s, x, y, w, h, color, o = {}) => s.addShape(S.RECTANGLE, { x, y, w, h, fill: { color, ...(o.t != null ? { transparency: o.t } : {}) }, line: o.line ? { color: o.line, width: o.lw || 1, dashType: o.dash || 'solid' } : { color, width: 0 }, objectName: o.name || 'shape' });
  const oval = (s, x, y, w, h, color, t = 0, line) => s.addShape(S.OVAL, { x, y, w, h, fill: { color, transparency: t }, line: line ? { color: line, width: 1 } : { color, width: 0 }, objectName: 'shape' });
  const ln = (s, x, y, w, h, color = HEX.INK, width = 1.5, o = {}) => s.addShape(S.LINE, { x, y, w, h, line: { color, width, dashType: o.dash || 'solid' }, flipV: !!o.flipV, objectName: 'line' });
  const cap = (s, text, x, y, w, o = {}) => T(s, text, { x, y, w, h: 0.3, fontSize: 11, color: HEX.STEEL, ...o });
  const { rule, num, stat, icon, rich } = L;
  const PH = 7.5, FR = { x: 7.35, y: 1.85, w: 5.38, h: 4.9 };
  const bleed = (s, img, x = 7.6) => pic(s, img, x, 0, W - x, PH, 'cover', 'photo');
  const tag = (s, ch, x, y) => { rect(s, x, y, 0.52, 0.6, HEX.INK, { t: 15, name: 'letter-plate' }); H1(s, ch, { x, y: y - 0.02, w: 0.52, h: 0.6, fontSize: 28, color: HEX.WHITE, align: 'center', valign: 'middle' }); };
  const block = (s, x, y, w, lead, body, o = {}) => {
    rule(s, x, y, w, o.rc || HEX.INK, 0.75);
    H1(s, lead, { x, y: y + 0.12, w, h: o.lh || 0.45, fontSize: o.ls || 18, color: o.dark ? HEX.WHITE : HEX.INK });
    if (body) T(s, body, { x, y: y + 0.14 + (o.lh || 0.45), w, h: o.bh || 0.8, fontSize: o.bs || 13, color: o.dark ? 'D9D6D2' : HEX.BODY });
  };
  const seg = (s, x1, y1, x2, y2, color = HEX.INK, width = 1.25, o = {}) => {
    const flip = (x2 - x1) * (y2 - y1) < 0, ex = Math.max(x1, x2), ey = flip ? Math.min(y1, y2) : Math.max(y1, y2);
    const atEnd = x2 === ex && y2 === ey && !(x1 === ex && y1 === ey);
    s.addShape(S.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), flipV: flip,
      line: { color, width, dashType: o.dash || 'solid', ...(o.arrow ? (atEnd ? { endArrowType: 'triangle' } : { beginArrowType: 'triangle' }) : {}), ...(o.both ? { beginArrowType: 'triangle', endArrowType: 'triangle' } : {}) }, objectName: o.name || 'line' });
  };
  const hatch = (s, x, y, w, h, color = HEX.INK) => { rect(s, x, y, w, h, HEX.WHITE, { line: color, lw: 1, name: 'structure' });
    for (let k = x + 0.12; k + h <= x + w; k += 0.16) seg(s, k, y + h, k + h, y, color, 0.5); };
  const fbar = (s, x, y, h) => rect(s, x, y, 0.05, h, HEX.FLAME, { name: 'flame-bar' });
  const ftable = (s, rows, o) => s.addTable(rows.map((r, i) => r.map((c, j) => ({ text: c, options: {
    bold: i === 0 || (j === 0 && o.boldFirst), color: i === 0 ? HEX.WHITE : (j === 0 && o.steelFirst ? HEX.STEEL : HEX.INK),
    fill: { color: i === 0 ? (o.head && o.head[j]) || HEX.INK : HEX.WHITE },
    border: i === 0 ? [{ type: 'none' }, { type: 'none' }, { type: 'none' }, { type: 'none' }] : [{ type: 'none' }, { type: 'none' }, { pt: 0.75, color: 'C9C9C6' }, { type: 'none' }] } }))),
  { x: o.x, y: o.y, w: o.w, colW: o.colW, fontFace: BF, fontSize: o.size || 13, rowH: o.rowH || 0.5, valign: 'middle', margin: [0.04, 0.12, 0.04, 0.12] });
  const SHADE_UP = path.join(__dirname, 'cache', 'shade-up.png');
  const plainDivider = ({ section, kicker, big, title, line, img, notes }) => {
    const s = L.statement({ section, kicker: 'x', line: 'x', img });
    s._slideObjects.splice(-3);
    s.addImage({ path: SHADE_UP, x: 0, y: 0, w: W, h: PH, objectName: 'shade' });
    T(s, kicker, { x: M, y: 3.25, w: 9, h: 0.3, fontSize: 11, bold: true, color: HEX.FLAME, charSpacing: 3 });
    if (big) H1(s, big, { x: M - 0.04, y: 3.5, w: 6, h: 1.4, fontSize: 96, color: HEX.FLAME });
    H1(s, rich(title), { x: M, y: 4.95, w: 10, h: 0.9, fontSize: 38, color: HEX.WHITE });
    if (line) T(s, line, { x: M, y: 5.9, w: 9, h: 0.7, fontSize: 15, color: 'E6E2DE' });
    if (notes) s.addNotes(notes);
    return s;
  };
  const seat = (s, x, y, c = HEX.STEEL) => {
    seg(s, x, y, x + 0.62, y, c, 1.75); seg(s, x + 0.08, y, x + 0.08, y + 0.47, c, 1.25); seg(s, x + 0.54, y, x + 0.54, y + 0.47, c, 1.25);
    seg(s, x + 0.72, y + 0.22, x + 0.94, y + 0.22, c, 1.5); seg(s, x + 0.94, y - 0.1, x + 0.94, y + 0.47, c, 1.25); seg(s, x + 0.74, y + 0.22, x + 0.74, y + 0.47, c, 1.25); };
  const kick = (s, t, x, y, w, o = {}) => T(s, t, { x, y, w, h: 0.28, fontSize: 10, bold: true, color: HEX.FLAME, charSpacing: 2, ...o });

  // ---------- 1 表紙 ----------
  L.cover({
    kicker: '設計者のためのランチ＆ラーン', title: '屋外暖房の*進化*',
    sub: '放射暖房、エネルギー源、配置計画で、屋外空間を一年中使える「部屋」に変える方法。',
    meta: '約60分  ·  演習6つ、確認テスト2つ  ·  Bromic Heating', img: 'w-kion-sui-madrid-spain-tungsten-electric-4',
    notes: 'ご参加ありがとうございます。これから約1時間で、屋外暖房がなぜ大切なのか、暖房方式の違い、エネルギー源の選び方、ヒーターの選定と配置、そして今後の動向を見ていきます。短い演習が6つと確認テストが2つあるので、筆記用具をご用意ください。前半は特定の製品ではなく考え方の話です。Bromic と日本で展開している Platinum については、冒頭で少しご紹介し、最後にまとめてお話しします。米国 AIA/CES の単位認定はこの日本版には付きません。' });

  // ---------- 2 講師 ----------
  {
    const s = L.content('はじめに', '講師紹介', '本日の講師');
    s.addNotes('スライドの3つの線に、お名前、役職、連絡先を事前に書き込んでください。担当している案件の種類を一言で伝え、会場に「いま屋外空間のある案件を担当している方は？」と聞いてみましょう。その案件を演習で思い浮かべてもらいます。');
    bleed(s, 'w-p1021414-hdr-denoiseai-low-light', 7.6);
    [['氏名', 2.15], ['役職', 3.2], ['連絡先', 4.25]].forEach(([k, y]) => {
      kick(s, k, M, y, 6, { fontSize: 11 });
      rule(s, M, y + 0.85, 6.3, HEX.INK, 0.75);
    });
    fbar(s, M, 5.55, 0.95);
    T(s, 'ご質問はいつでもどうぞ。製品に関するご質問は最後にまとめてお受けします。', { x: M + 0.25, y: 5.55, w: 6.2, h: 0.95, fontSize: 18, fontFace: HF, color: HEX.INK, valign: 'middle' });
  }

  // ---------- 3 Bromic とは (new for Japan) ----------
  {
    const s = L.content('はじめに', 'Bromic について', '屋外暖房に特化したオーストラリア発のブランド');
    s.addNotes('Bromic の紹介は1分程度で。Bromic はオーストラリアで生まれた屋外暖房のブランドで、母体の Bromic Group の歴史は1978年にさかのぼります。屋外暖房は2008年から手がけ、現在は30か国以上で展開しています（bromic.com の会社紹介より）。住宅のテラスやパーゴラから、ホテル、レストラン、ルーフトップまで、設計者と一緒に「使われる屋外空間」をつくってきました。日本では Platinum Smart-Heat Electric が登録済みで、制御機器の Affinity Smart-Heat コントローラーと Bromic Smart-Heat アプリは2027年第1四半期に日本導入予定です。[[VERIFY: founding years (Bromic Group 1978; outdoor heating 2008, the site also says 2007) and the country count (30+; the site also says 24) — Marketing]]');
    const F = [['1978', 'Bromic Group の創業。オーストラリア・シドニーを拠点とする。'], ['2008', '屋外暖房の事業を開始。デザインと技術の両面で開発を続ける。'], ['30+', '世界30か国以上で展開。住宅、ホスピタリティ、商業施設で採用。']];
    F.forEach(([f, t], i) => stat(s, f, t, M, 1.95 + i * 1.6, 5.3, { size: 44, h: 0.72, lh: 0.7, ls: 13 }));
    pic(s, 'w-lilymu-parramattasquare-sydney-platinumelect-2', 6.4, 1.95, W - M - 6.4, 2.85);
    pic(s, 'w-23-03-12-bromic-heating-hyatt-dehradun-85', 6.4, 4.95, (W - M - 6.4 - 0.15) / 2, 1.75);
    pic(s, 'w-platinum-electric-javiers-crystal-cove-newpo', 6.4 + (W - M - 6.4 - 0.15) / 2 + 0.15, 4.95, (W - M - 6.4 - 0.15) / 2, 1.75);
    cap(s, 'シドニー、デラドゥン（インド）、ニューポートビーチ（米国）の Bromic 採用事例。', 6.4, 6.73, W - M - 6.4, { fontSize: 10, h: 0.22 });
  }

  // ---------- 4 Bromic と日本 (new for Japan) ----------
  {
    const s = L.content('はじめに', 'Bromic と日本', '日本で展開する製品と、これから届くもの');
    s.addNotes('日本での展開状況です。現在、日本で登録されている Bromic のヒーターは Platinum Smart-Heat Electric のみです。本日の後半で米国やオーストラリアの写真に Tungsten や Eclipse が写っていますが、これらは日本では販売していません。ガス式も日本では扱っていません。制御は Affinity Smart-Heat コントローラーと Bromic Smart-Heat アプリが2027年第1四半期に日本導入予定です。ヒーターは必ず制御機器とセットで計画します。手元スイッチや壁スイッチだけで運用する計画はおすすめしません。導入までの制御方法は担当者にご確認ください。[[VERIFY: registered Platinum models, ratings and coverage at 200 V; certification mark; how Platinum is controlled before Affinity arrives — Japan sales]]');
    pic(s, 'w-bromic-shoot-may-11-2023-54', M, 1.95, 5.4, 4.75);
    const rx = 6.4, rw = W - M - rx;
    const R = [['現在、日本で登録済み', 'Platinum Smart-Heat Electric', '薄型のガラスセラミックパネル、黒または白。天井・壁付け、または専用キットで天井に埋め込み。'],
      ['2027年第1四半期 導入予定', 'Affinity Smart-Heat コントローラー', 'オン・オフ、調光、ゾーン、スケジュール。Bromic Smart-Heat アプリで操作。'],
      ['日本では取り扱いなし', 'Tungsten、Eclipse、ガス式', '本日の写真に写っていても、日本では販売していません。']];
    R.forEach(([k, h, b], i) => {
      const y = 1.95 + i * 1.6;
      rule(s, rx, y, rw, i === 0 ? HEX.FLAME : HEX.INK, i === 0 ? 1.5 : 0.75);
      kick(s, k, rx, y + 0.12, rw, { color: i === 2 ? HEX.STEEL : HEX.FLAME });
      H1(s, h, { x: rx, y: y + 0.42, w: rw, h: 0.45, fontSize: 19 });
      T(s, b, { x: rx, y: y + 0.88, w: rw, h: 0.65, fontSize: 13 });
    });
  }

  // ---------- 5 学習目標 ----------
  {
    const s = L.content('はじめに', '学習目標', 'この1時間で身につくこと');
    s.addNotes('5つの目標を読み上げます。本日の4つのパートに対応しています。なぜ屋外を暖めるのか、熱とエネルギー源、選定と配置、そして暖房の今後。演習で各目標を確認し、前半の最後に「来週の図面に描き込む3つのこと」をお渡しします。');
    ['屋外暖房の価値を施主と利用者に説明できる', '屋外暖房の方式の違いを見分けられる', '都市ガス、プロパン、電気の特徴を比較できる', 'ヒーターの選定と配置のポイントを実践できる', '屋外暖房のこれからの動向を見通せる'].forEach((t, i) => {
      const y = 1.95 + i * 0.95;
      rule(s, M, y, 7.0, HEX.INK, 0.75);
      num(s, i + 1, M, y + 0.12, { size: 28, h: 0.65, w: 0.9 });
      H1(s, t, { x: M + 1.0, y: y + 0.18, w: 6.2, h: 0.7, fontSize: 18 });
    });
    bleed(s, 'l-007-041', 8.45);
  }

  // ---------- Part 1 ----------
  L.divider({ n: '01', title: 'なぜ屋外を暖めるのか', section: 'なぜ屋外を暖めるのか', img: 'w-tungsten-electric-wall-mount-canada',
    line: '快適さが、屋外空間を「使われる部屋」に変える。',
    notes: 'パート1、約10分。「一年の半分、使われずに空いている屋外空間を設計したことがある方は？」と挙手を求めてください。その空いている半年を埋めるのが今日のテーマです。外を夏にするのではなく、夜や春秋の肌寒さを取り除くことで、空いていたはずの時間に使われる空間にします。' });

  {
    const s = L.content('なぜ屋外を暖めるのか', '施主の要望', '施主は屋外の「部屋」を求めている');
    s.addNotes('出典：米国建築家協会（AIA）Home Design Trends Survey、2026年第2四半期（図1）。米国の住宅設計事務所のうち、施主の関心が「増えた」と答えた割合から「減った」と答えた割合を引いた数字です。屋外リビングは特殊用途の部屋の中でトップの正味51%（前年40%）、暖房付きの屋外スペースも12%から16%に伸びました。米国のデータですが、屋外を暮らしの一部にする流れは日本の住宅やホテルでも同じです。屋外空間が「部屋」になるのは、肌寒い夜にも快適なときだけです。');
    stat(s, '51%', '屋外リビングへの施主の関心が増えたとする米国の住宅設計事務所の割合（正味）。前年は40%。', M, 1.95, 5.75, { size: 66, h: 1.05, lh: 1.0, ls: 13 });
    stat(s, '16%', '暖房付きの屋外スペースへの関心も、12%から16%に増加。', 6.98, 1.95, 5.75, { size: 66, h: 1.05, lh: 1.0, ls: 13 });
    pic(s, 'l-009-061', M, 4.3, W - 2 * M, 2.25);
    cap(s, '出典：AIA Home Design Trends Survey、2026年第2四半期（米国）。正味＝関心が増えた事務所の割合－減った事務所の割合。', M, 6.6, 12.1, { fontSize: 10, h: 0.25 });
  }

  {
    const s = L.content('なぜ屋外を暖めるのか', '快適さは収益になる', '快適さが席と時間と季節を埋める');
    s.addNotes('商業施設の施主にとって、屋外暖房は装飾ではなく売上の一部です。4点を順に。1、営業日と営業時間が増える：春は早く開け、秋は遅くまで、日没後も営業できる。2、壁を建てずに席が増える：屋内の床面積をつくるコストをかけずに客席を足せる。3、滞在が長くなる：快適な客は長く滞在し、使う金額が増え、また来る。飲食業では席・時間あたりの売上（RevPASH）で測ります。寒い席はどの時間も売上を生みません。4、天候によるキャンセルが減る：数か月前から予約される宴会やウェディングで特に効きます。ホテルでは屋外の付帯施設が客室単価を支えます。写真はラスベガスのガーデンレストランとロンドンのテラスレストラン。数字は挙げていません。施主の数字を聞いてみてください。出典：Bromic 商業施設向け資料（Outdoor Heating, Commercial Deck v.1）。');
    [['営業日と時間が増える', '春は早く、秋は遅くまで、日没後も営業できる。'], ['壁なしで席が増える', '屋内の床面積をつくらずに客席を足せる。'],
      ['滞在が長くなる', '快適な客は長く滞在し、また来る。席・時間あたりの売上が上がる。'], ['天候に左右されにくい', '宴会やウェディングを予定どおり実施できる。']].forEach(([h, b], i) => {
      const y = 1.95 + i * 1.18;
      rule(s, M, y, 5.6, HEX.INK);
      num(s, i + 1, M, y + 0.1, { size: 24, h: 0.5, w: 0.7 });
      H1(s, h, { x: M + 0.8, y: y + 0.12, w: 4.8, h: 0.42, fontSize: 19 });
      T(s, b, { x: M + 0.8, y: y + 0.55, w: 4.8, h: 0.55, fontSize: 13 });
    });
    pic(s, CD('006-010'), 6.55, 1.95, W - M - 6.55, 2.3);
    pic(s, CD('011-019'), 6.55, 4.35, W - M - 6.55, 2.3);
    cap(s, 'ラスベガス（上）とロンドンのホスピタリティ・テラス。', 6.55, 6.68, 6.1, { fontSize: 10, h: 0.22 });
  }

  // the heating heatmap for Tokyo: months across, hours up, each hour from the month's JMA normal low and high (A21 climate.json)
  {
    const CL = require(path.join(__dirname, '..', '..', 'tools', 'A21-roi', 'climate.json'));
    const CF = require(path.join(__dirname, '..', '..', 'tools', 'A21-roi', 'config.json')).climate;
    const city = CL.cities.find((c) => c.id === 'tokyo');
    const hourF = (lo, hi, h) => (h >= 6 && h <= 15) ? lo + (hi - lo) * (1 - Math.cos(Math.PI * (h - 6) / 9)) / 2
      : hi - (hi - lo) * (1 - Math.cos(Math.PI * ((h > 15 ? h : h + 24) - 15) / 15)) / 2;
    const band = (t) => t >= CF.hot_f.value ? 'warm' : t >= CF.comfortable_f.value ? 'ok' : t >= CF.heat_f.value ? 'heat' : t >= CF.cold_f.value ? 'chilly' : 'cold';
    const C = (f) => Math.round((f - 32) * 5 / 9);
    const FILL = { warm: 'F2CC8F', ok: 'D6D0C8', heat: HEX.FLAME, chilly: 'F5A58E', cold: '6F8BA6' };
    const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], MON = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    const HOURS = [...Array(16)].map((_, k) => 8 + k);
    const EVE = [17, 18, 19, 20, 21, 22];
    let added = 0; const on = [];
    MON.forEach((_, m) => { const n = EVE.filter((h) => band(hourF(city.min_f[m], city.max_f[m], h)) === 'heat').length; added += n * DAYS[m]; on.push(n >= 3); });
    const runs = []; // every run of months where heat adds at least half the dining hours
    for (let m = 0; m < 12; m++) if (on[m] && !on[(m + 11) % 12]) { let e = m; while (on[(e + 1) % 12] && (e + 1) % 12 !== m) e = (e + 1) % 12; runs.push(e === m ? MON[m] : `${MON[m]}〜${MON[e]}`); }
    const SEASON = runs.join('と');
    const ADDED = Math.round(added / 10) * 10;
    const s = L.content('なぜ屋外を暖めるのか', '東京の例', '暖房が一年に「使える時間」を足す');
    s.addNotes(`商業施設向け資料の「Take off the Chill」の図を東京で描き直したものです。横が月、縦が一日の時間（午前8時から深夜0時）。各マスは、その月の平均的な一日の、その時刻の推定気温です。色は寒い方から暖かい方へ。青灰色は${C(CF.cold_f.value)}℃未満で、暖房があっても寒すぎる時間。薄い炎色は${C(CF.cold_f.value)}〜${C(CF.heat_f.value)}℃で、暖房が助けになる肌寒い時間。濃い炎色は${C(CF.heat_f.value)}〜${C(CF.comfortable_f.value)}℃で、暖房のないテラスは空き、暖房のあるテラスは埋まる、ヒーターがいちばん効く時間帯です。薄いグレーは${C(CF.comfortable_f.value)}〜${C(CF.hot_f.value)}℃で暖房なしでも快適、砂色は${C(CF.hot_f.value)}℃以上。読み方：夏の夜は暖房がいりません。冬の夜は寒すぎる時間が多い一方、${SEASON}の夕食の時間帯は炎色のゾーンに入ります。暖房がなければ日没とともにテラスは閉まりますが、暖房があればその夜を営業に使えます。夕食時間帯（17〜23時）の炎色のマスを数え、各月の日数をかけると、年間約${ADDED}時間（計算値${added}）。方法：気象庁の平年値（1991〜2020年、${city.station}）の月平均最低・最高気温。各時刻は標準的な日変化曲線で推定（午前6時に最低、午後3時に最高、その間を余弦曲線で結ぶ）。実際の日は平均の前後にばらつくので、予報ではなく典型的な一日の姿です。快適さの区分は Bromic が回収期間計算ツールで使っている作業上の仮定です。「皆さんの街ではこの図はどう見えますか？」と聞いてみてください。`);
    const gx = 1.45, gy = 1.9, cwid = 0.6, ch = 0.27, gw = cwid * 12, gh = ch * HOURS.length;
    MON.forEach((mn, m) => {
      HOURS.forEach((h, k) => { const b = band(hourF(city.min_f[m], city.max_f[m], h)); rect(s, gx + m * cwid, gy + gh - (k + 1) * ch, cwid, ch, FILL[b], { name: 'cell-' + b }); });
      T(s, mn, { x: gx + m * cwid, y: gy + gh + 0.06, w: cwid, h: 0.25, fontSize: 10, color: HEX.STEEL, align: 'center' });
    });
    [8, 12, 16, 20, 24].forEach((h) => T(s, h === 24 ? '0時' : h + '時', { x: gx - 0.95, y: gy + gh - (h - 8) * ch - 0.11, w: 0.85, h: 0.22, fontSize: 10, color: HEX.STEEL, align: 'right', valign: 'middle' }));
    const ey0 = gy + gh - (23 - 8) * ch, ey1 = gy + gh - (17 - 8) * ch;
    seg(s, gx + gw + 0.12, ey0, gx + gw + 0.12, ey1, HEX.INK, 1);
    seg(s, gx + gw + 0.06, ey0, gx + gw + 0.12, ey0, HEX.INK, 1); seg(s, gx + gw + 0.06, ey1, gx + gw + 0.12, ey1, HEX.INK, 1);
    T(s, '夕食の\n時間帯\n17〜23時', { x: gx + gw + 0.2, y: (ey0 + ey1) / 2 - 0.4, w: 0.9, h: 0.8, fontSize: 9, bold: true, color: HEX.INK, valign: 'middle' });
    const rx = 9.55, rw = W - M - rx;
    stat(s, String(ADDED), `暖房で使えるようになる夜の時間（17〜23時）、年間。主に${SEASON}。`, rx, 1.9, rw, { size: 60, h: 0.95, lh: 0.85, ls: 12.5 });
    [['warm', `${C(CF.hot_f.value)}℃以上：暖かい`], ['ok', `${C(CF.comfortable_f.value)}〜${C(CF.hot_f.value)}℃：暖房なしで快適`], ['heat', `${C(CF.heat_f.value)}〜${C(CF.comfortable_f.value)}℃：暖房で快適`], ['chilly', `${C(CF.cold_f.value)}〜${C(CF.heat_f.value)}℃：肌寒い、暖房が助けに`], ['cold', `${C(CF.cold_f.value)}℃未満：暖房があっても寒い`]].forEach(([b, t], i) => {
      const y = 4.1 + i * 0.36;
      rect(s, rx, y + 0.03, 0.3, 0.2, FILL[b], { name: 'key-' + b });
      T(s, t, { x: rx + 0.42, y, w: rw - 0.42, h: 0.26, fontSize: 11, color: HEX.INK, valign: 'middle' });
    });
    cap(s, `東京（${city.station}）、気象庁 平年値 1991〜2020年。各時刻は月平均の最低・最高気温から推定：午前6時に最低、午後3時に最高。快適さの区分は作業上の仮定。`, gx - 0.95, 6.55, W - M - gx + 0.95, { fontSize: 9.5, h: 0.3 });
  }

  {
    const s = L.content('なぜ屋外を暖めるのか', '用途', '今ある空間を、暖房で開く');
    s.addNotes('屋外空間は、屋内の床をつくるコストをかけずに使える面積を増やします。ただし快適であることが条件です。6つの用途を順に。住宅：もてなしのシーズンが延びる。ルーフトップと共用部：入居者が一年中使える空間に。レストランとホテル：滞在が長くなり客単価が上がる。エントランスと車寄せ：通り過ぎる場所が快適に待てる場所に。オフィス：屋外の執務・会議スペース。スタジアム、ゴルフ、劇場、デッキ、ヨットなど。「この中で、いま図面に載っているものは？」');
    const G = [['l-010-071', '住宅'], ['w-eclipse-1200pole-industrial-1', 'ルーフトップと共用部'], ['w-platinum-electric-javiers-crystal-cove-newpo', 'レストランとホテル'],
      ['w-bromic-ambiente-sedona-17', 'エントランスと車寄せ'], ['w-boardwalk-edits-49', 'オフィス'], ['w-tungsten-500-top-golf-monterrey', '施設とマリン']];
    const lab = (t, x, y, w, i) => { num(s, i + 1, x, y, { size: 13, h: 0.3, w: 0.4 }); H1(s, t, { x: x + 0.42, y: y - 0.02, w: w - 0.42, h: 0.34, fontSize: 14 }); };
    pic(s, G[0][0], M, 1.85, 4.6, 4.15); lab(G[0][1], M, 6.08, 4.6, 0);
    const sw = (W - M - 5.5 - 0.5) / 3, sh = 1.85;
    G.slice(1).forEach(([img, t], k) => {
      const col = k < 2 ? k : k - 2, row = k < 2 ? 0 : 1;
      const w2 = row === 0 ? (sw * 3 + 0.5 - 0.25) / 2 : sw, x = 5.5 + col * (w2 + 0.25), y = 1.85 + row * 2.3;
      pic(s, img, x, y, w2, sh); lab(t, x, y + sh + 0.08, w2, k + 1);
    });
  }

  {
    const s = L.content('なぜ屋外を暖めるのか', '失敗例', '仮設のはずが、常設の部屋になった');
    s.addNotes('ニューヨークの歩道の写真2枚。商業施設向け資料の「Design Fail」のページからです。急ごしらえの客席の囲い。ビニールシートと木の枠で、暖房、照明、電源、換気の計画がありません。1シーズンのつもりが何年も残りました。その後、屋外の客席やテラスはレストラン、ホテル、住宅の常設の一部になり、施主はパーゴラ、ルーバー屋根、オーニング、間仕切り、家具、スタッフに投資しています。その投資の目的は「天候に左右されずに使えること」です。暖房はそれを支える要素ですが、構造、電源、制御、（ガスなら）換気と一緒に計画したときに限ります。「あなたなら代わりに何を描きますか？」');
    pic(s, CD('005-009'), M, 1.95, 3.55, 4.15);
    pic(s, CD('005-008'), M + 3.7, 1.95, 3.55, 4.15);
    cap(s, 'ニューヨークの歩道の客席：暖房、照明、電源、換気の計画なし。', M, 6.18, 7.25, { fontSize: 10, h: 0.25 });
    const rx = 8.25, rw = W - M - rx;
    rule(s, rx, 1.95, rw, HEX.FLAME, 1.5);
    H1(s, '屋外の部屋は、いまや常設。部屋として設計する。', { x: rx, y: 2.1, w: rw, h: 1.0, fontSize: 20 });
    [['投資', 'パーゴラ、ルーバー、オーニング、間仕切り、家具、スタッフ。'], ['目的', '天候に左右されずに使えること。'], ['要となるもの', '構造、電源、制御、換気と一緒に計画した暖房。']].forEach(([h, b], i) => {
      const y = 3.35 + i * 1.08;
      rule(s, rx, y, rw, HEX.INK);
      kick(s, h, rx, y + 0.12, rw);
      T(s, b, { x: rx, y: y + 0.42, w: rw, h: 0.6, fontSize: 13, color: HEX.INK });
    });
  }

  L.statement({ section: 'なぜ屋外を暖めるのか', kicker: '計画のすき間', line: '屋外空間を計画するとき、暖房を最優先に挙げる住宅所有者は*23%*だけ',
    img: 'l-001-000',
    notes: '出典：Atomik Research による米国の住宅所有者2,000人超への調査、Bromic Heating 委託、2026年2月発表。暖房を計画の最優先に挙げたのは23%ですが、67%は「屋外を使う時間を延ばすのにいちばん効くのは暖房」と答えています。このすき間が設計者の出番です。暖房は図面の上なら簡単に計画できますが、天井を閉じた後に足すと高くつきます。' });

  // ---------- Part 2 ----------
  L.divider({ n: '02', title: '熱とエネルギー源', section: '熱とエネルギー源', img: 'w-p1021449-hdr-denoiseai-low-light',
    line: '熱の伝わり方、屋外で赤外線が選ばれる理由、敷地に合うエネルギー源。',
    notes: 'パート2、約17分。熱の伝わり方、ヒーターの種類、赤外線の波長、エネルギー源。演習2つと確認テスト1つ。' });

  {
    const s = L.content('熱とエネルギー源', '物理の基本', '熱の伝わり方は3つ');
    s.addNotes('写真3枚で3つの伝わり方。対流は空気を暖めます。ファイヤーボウルの上の空気が暖まって上昇し、屋外では最初の風で流れてしまう。温風式やファイヤー設備が近くでしか暖かく感じないのはそのためです。伝導は接触で熱が伝わります。熱いカップを包む手、暖かいベンチ、床暖房。触れている所だけなので屋外ではまれです。放射（赤外線）は人や物の表面を直接暖めます。寒い日の日差しと同じです。3枚目の写真の人たちは、空気ではなく頭上のヒーターに暖められています。すぐに暖かく、音もなく、空気の動きに左右されません。だから屋外では赤外線が標準です。');
    const cols = [[CD('030-107-fire'), '対流', '空気を暖め、暖気は上昇して流れる。囲まれた部屋が必要で、人が暖まるまで時間がかかる。', '屋外では風に流される'],
      [CD('024-066'), '伝導', '直接触れて熱が伝わる。熱いカップ、暖かいベンチ、床暖房。', '屋外では局所的でまれ'],
      ['w-gno-2', '放射（赤外線）', '空気ではなく人と物を暖める。すぐに、まっすぐ、静かに。寒い日の日差しのように。', '屋外の標準']];
    const cw = (W - 2 * M - 2 * 0.3) / 3;
    cols.forEach(([img, h, b, v], i) => {
      const x = M + i * (cw + 0.3), last = i === 2;
      pic(s, img, x, 1.85, cw, 2.35);
      rule(s, x, 4.35, cw, last ? HEX.FLAME : HEX.INK, last ? 1.5 : 0.75);
      H1(s, h, { x, y: 4.45, w: cw, h: 0.55, fontSize: 22 });
      T(s, b, { x, y: 5.05, w: cw - 0.1, h: 1.0, fontSize: 13 });
      T(s, v, { x, y: 6.15, w: cw, h: 0.4, fontSize: 14, bold: true, color: HEX.FLAME });
    });
  }

  {
    const s = L.content('熱とエネルギー源', 'ヒーターの種類', '屋外を暖める4つの方法');
    s.addNotes('選択肢を並べます。パティオヒーター（キノコ型）：量販店で売られている自立式のガスタワー。倒れやすく、ボンベは肝心なときに切れ、保管も必要。後付けになりがちで、熱の多くは上から逃げます。ファイヤータワー、暖炉やファイヤーテーブル：性能より雰囲気。間接的な熱で近くの人しか暖まらず、安全と保管の課題、運転コスト、点火と見守りのスタッフが必要です。赤外線ヒーター（構造に取り付け、またはスタンド）：席に向けた直接の熱。すぐに暖かく、静かで、制御できます。ファイヤー設備にも役割はあります。雰囲気のために火を、快適さのために放射暖房を。星は Bromic の評価で、スライドと資料の長所・短所から1〜5で付けたもの。試験データではないことを伝えてください。暖房効果：パティオタワー2、ファイヤータワー1、暖炉・ファイヤーテーブル2、赤外線5。見た目：パティオタワー1、ファイヤータワー4、暖炉・ファイヤーテーブル5、赤外線4（構造に組み込めば天井や梁に溶け込む）。結論：雰囲気は火、席を暖めて建築に収まるのは赤外線だけ。');
    const G = [[CD('029-104'), 'パティオタワー', 'ボンベの交換と保管、倒れやすい。熱は上から逃げる。', 2, 1],
      [CD('030-108'), 'ファイヤータワー', '性能より雰囲気。間接的な熱、運転コスト、スタッフが必要。', 1, 4],
      [CD('028-102'), '暖炉、ファイヤーテーブル', '暖まるのは近くの人だけ。離隔と安全の計画が必要。', 2, 5],
      ['w-boardwalk-edits-49', '赤外線ヒーター', '席に向けた直接の熱。すぐに、静かに、制御できる。', 5, 4]];
    const cw = (W - 2 * M - 3 * 0.25) / 4;
    const stars = (n, x, y) => { for (let k = 0; k < 5; k++) s.addShape(S.STAR_5_POINT, { x: x + k * 0.27, y, w: 0.21, h: 0.2,
      fill: { color: k < n ? HEX.FLAME : HEX.WHITE }, line: { color: k < n ? HEX.FLAME : 'B4B8BC', width: 0.75 }, objectName: k < n ? 'star' : 'star-empty' }); };
    G.forEach(([img, h, b, heat, look], i) => {
      const x = M + i * (cw + 0.25), last = i === 3;
      pic(s, img, x, 1.85, cw, 1.95);
      rule(s, x, 3.92, cw, last ? HEX.FLAME : HEX.INK, last ? 1.5 : 0.75);
      H1(s, h, { x, y: 3.99, w: cw, h: 0.4, fontSize: 16 });
      T(s, b, { x, y: 4.42, w: cw - 0.05, h: 0.62, fontSize: 11.5 });
      [['暖房効果', heat], ['見た目', look]].forEach(([k, n], r) => {
        const y = 5.14 + r * 0.53;
        T(s, k, { x, y, w: cw, h: 0.2, fontSize: 9, bold: true, color: HEX.STEEL, valign: 'middle' });
        stars(n, x, y + 0.24);
      });
    });
    fbar(s, M, 6.2, 0.6);
    T(s, '雰囲気は火。席を暖めて建築に収まるのは、赤外線だけ。', { x: M + 0.25, y: 6.2, w: 8.6, h: 0.6, fontSize: 18, fontFace: HF, color: HEX.INK, valign: 'middle' });
    T(s, 'Bromic の評価（1〜5）。試験データではありません。', { x: 9.4, y: 6.2, w: W - M - 9.4, h: 0.6, fontSize: 10, color: HEX.STEEL, valign: 'middle', align: 'right' });
  }

  {
    const s = L.content('熱とエネルギー源', '赤外線の波長', '赤外線はすべて同じではない');
    s.addNotes('赤外線ヒーターは出す波長で違います。長波長は低温でほとんど光らず、暖まるまで約5分、効率はいちばん低い。中波長は鈍い赤に光り、約30秒で暖まる。短波長はいちばん高温で強い赤に光り、すぐ暖まり、電力を放射熱に変える効率が最も高い。炎は熱の多くを対流で空気に逃がすので、近くでは暖かくてもすぐ冷めます。効率の数字はこの講座で使う比較値で、製品によって異なります。熱がどこまで届くか：テラスの数メートルの距離では、どの波長も空気にほとんど吸収されません。届く範囲を決めるのは距離による逆二乗の減衰、発熱体の温度、反射板の形です。短波長は強いが集中していて、近くでは強すぎ、まぶしさの原因にもなります。長波長は穏やかで、ヒーターから離れるとすぐ弱まります。中波長は、実用的な距離で客席全体をむらなく暖めます。中波長が暖房範囲、温度上昇、熱の届く距離で優れるというのは Bromic の試験結果で、データは製品チームが確認中です。測定値ではなく3つのバランスとして説明してください。写真：左はレストランのパラソルに付けた短波長ランプ（Bromic 製品ではありません）の強い赤いまぶしさ、右は夜のテラスの中波長ヒーターの柔らかな光。図面への結論：屋外では中波長がいちばんバランスが良い。');
    const TB = [['', '長波長', '中波長', '短波長'], ['温度', '低', '中', '高'], ['光り方', 'ほとんど光らない', '鈍い赤', '強い赤'],
      ['暖まるまで', '約5分', '約30秒', 'すぐ'], ['熱の届き方', '近くだけ、穏やか', 'いちばん遠くまで、むらなく', '強いが狭い、近くでは強すぎる'], ['効率', '40%', '60%', '80%']];
    const tx = M, ty = 2.25, colW = [1.85, 1.95, 1.95, 1.95];
    ftable(s, TB, { x: tx, y: ty, w: 7.7, colW, rowH: [0.5, 0.48, 0.48, 0.48, 0.7, 0.48], size: 13, head: [HEX.INK, HEX.STEEL, HEX.FLAME, HEX.STEEL], steelFirst: true, boldFirst: true });
    const mx = tx + colW[0] + colW[1];
    rect(s, mx, ty, colW[2], 0.5 + 0.48 * 4 + 0.7, HEX.WHITE, { t: 100, line: HEX.FLAME, lw: 1.5, name: 'best-column' });
    T(s, '屋外でいちばんバランスが良い', { x: mx - 0.2, y: ty - 0.34, w: colW[2] + 0.4, h: 0.28, fontSize: 9.5, bold: true, color: HEX.FLAME, align: 'center', valign: 'middle' });
    fbar(s, M, 5.55, 0.95);
    T(s, '中波長：広く快適に、遠くまで、まぶしさは少なく。', { x: M + 0.25, y: 5.55, w: 7.3, h: 0.95, fontSize: 19, fontFace: HF, color: HEX.INK, valign: 'middle' });
    const pw = (W - M - 8.95 - 0.2) / 2;
    [[CD('026-005'), '短波長：強く、まぶしい赤。'], ['w-23-03-12-bromic-heating-hyatt-dehradun-85', '中波長：柔らかく、むらのない光。']].forEach(([img, c], i) => {
      const x = 8.95 + i * (pw + 0.2);
      pic(s, img, x, 1.85, pw, 4.45);
      rule(s, x, 6.4, pw, i ? HEX.FLAME : HEX.INK, i ? 1.5 : 0.75);
      cap(s, c, x, 6.47, pw, { fontSize: 10.5, h: 0.42, color: HEX.INK });
    });
  }

  const ex1 = L.exercise({ section: '熱とエネルギー源', n: 1, minutes: 4, title: '波長を選ぶ',
    task: '長波長、中波長、短波長を3つの空間に当てはめてください。それぞれにいちばん合うものがあります。',
    steps: ['空間の使われ方を見る：通り過ぎる、何時間も座る、その両方。', '表の、暖まるまでの時間、光り方、効率を比べる。', '2人1組で答えを決め、理由を言えるように。'],
    img: WASH,
    notes: '進め方：2人1組で2分、振り返り2分。解答例。A、ホテルの車寄せ：短波長。到着して数分待つので、すぐ暖まることがいちばん大切で、光も歓迎の演出になる。B、屋根付きのダイニングポーチ：中波長。30秒で暖まり、食卓でまぶしくない柔らかい光、長い夜をむらなく快適に。C、ガラス張りのアトリウム：長波長。空気が静かで囲まれ、何時間も滞在し、ほとんど光らないので室内的な空間に合う。振り返り：波長は、滞在時間と、デザインがどれだけ光を許せるかで決まる。' });
  [['w-bromic-ambiente-sedona-17', 'ホテルの車寄せ'], ['w-connecticut-privateresidence-tungstenelectri-2', '屋根付きのダイニングポーチ'], ['w-lilymu-parramattasquare-sydney-platinumelect-2', 'ガラス張りのアトリウム']].forEach(([id, t], i) => {
    const w = (FR.w - 0.3) / 3, x = FR.x + i * (w + 0.15);
    pic(ex1, id, x, FR.y, w, 4.35); tag(ex1, String.fromCharCode(65 + i), x, FR.y);
    rule(ex1, x, FR.y + 4.45, w, HEX.INK); H1(ex1, t, { x, y: FR.y + 4.5, w, h: 0.4, fontSize: 12 });
  });

  L.quiz({ section: '熱とエネルギー源', n: 1, q: 'テラスを風が吹き抜けます。それでも客に届く熱は？',
    options: ['温風ヒーターの暖かい空気', 'テーブル上の放射ヒーターの赤外線', 'ファイヤーピットから上る暖かい空気', '2卓先の床暖房'],
    imgs: [CD('023-151'), 'd-eclipse-pendant-dining', CD('030-107-fire'), 'w-tungsten-electric-marylebone-hotel-london'],
    answer: 1, why: '放射熱は赤外線として伝わり、人と物の表面を直接暖めるので、空気が動いても流されません。温風やファイヤーピットの対流熱は風下に流れ、床暖房は触れているものしか暖めません。写真は答えがわからないように選んでいます。A 温風ヒーター、B テラスのテーブル上の放射ヒーター（消灯時）、C ファイヤーボウル、D タイル張りのテラスの床（暖房の有無は見た目でわからない）。' });

  {
    const s = L.content('熱とエネルギー源', 'エネルギー源', '3つのエネルギー源、3つの敷地');
    s.addNotes('ガスは出力が大きく、少ない台数で広い空間をまかなえ、都市ガスは配管すれば運転コストがいちばん安い。ただし離隔と換気が大きく必要で、天井に埋め込めず、調光できず、制御はシンプル。プロパンはガス管がいらず構造のない敷地に向きますが、ボンベの交換と安全な保管が必要で、運転コストはいちばん高く、地域によって制限があります。電気は囲まれた空間や半屋外に向き、その場で燃焼ガスを出さず、埋め込み、調光、幅広い制御ができ、可動部が少ない。課題は分電盤の容量で、ヒーターごとに専用回路が必要、広い開放空間では台数が増えます。なお Bromic が日本で展開しているのは電気式の Platinum のみです。');
    const cols = [[CD('034-125'), '都市ガス', '広い空間、高い天井。建物に配管、出力が大きく、運転コストが最も低い。', '各位置へのガス配管、大きな離隔、換気。埋め込みと調光は不可。'],
      [CD('035-134'), 'プロパン', '構造やガス管のない敷地。自立式で自由に置ける。', 'ボンベの交換、最も高い運転コスト、地域による規制。'],
      ['w-connecticut-privateresidence-tungstenelectri', '電気', '囲まれた空間や半屋外、低い天井、埋め込み。燃焼ガスが出ず、調光できる。', '分電盤の容量とヒーターごとの専用回路。広い開放空間では台数が増える。']];
    const lw = 1.7, cw = (W - 2 * M - lw) / 3;
    cols.forEach(([img], i) => { const x = M + lw + i * cw; pic(s, img, x + 0.08, 1.8, cw - 0.16, 1.55); });
    ftable(s, [['', ...cols.map((c) => c[1])], ['向いている', ...cols.map((c) => c[2])], ['注意点', ...cols.map((c) => c[3])]],
      { x: M, y: 3.5, w: W - 2 * M, colW: [lw, cw, cw, cw], rowH: [0.5, 1.3, 1.3], size: 13, steelFirst: true, boldFirst: true });
  }

  const ex2 = L.exercise({ section: '熱とエネルギー源', n: 2, minutes: 5, title: 'エネルギー源を選ぶ',
    task: '各プロジェクトのエネルギー源を選び、最初に確認することを1つ挙げてください。',
    steps: ['A：都心のルーフトップバー。B：海辺の住宅のポーチ。C：山の宿のテラス。', 'それぞれ都市ガス、プロパン、電気から選ぶ。', '最初の確認：構造、供給、法規、気候のどれか。'],
    img: WASH,
    notes: '進め方：テーブルで3分、振り返り2分。正解は1つではなく、理由が大切です。A、ルーフトップバー：多くの場合は電気。屋上にボンベを運び上げて保管する必要がなく、排気も不要。最初に分電盤の容量と取り付ける構造を確認。B、海辺のポーチ：電気、ポーチの天井に埋め込みか直付け。海辺では耐食性の仕上げと金物を。最初に塩害と離隔を確認。C、山の宿：ガス管があれば高い天井と冷たい空気に対して出力の大きい都市ガス、または高出力の電気。最初に外気温、風の当たり方、テラスの開放度を確認。プロパンを選んだ人には理由を聞いてみてください。構造も供給もない場所ならプロパンが正解です。' });
  [['w-eclipse-1200pole-industrial-1', '都心のルーフトップバー'], ['l-002-006', '海辺の住宅のポーチ'], ['l-007-037', '山の宿のテラス']].forEach(([id, t], i) => {
    const h = (FR.h - 0.3) / 3, y = FR.y + i * (h + 0.15);
    pic(ex2, id, FR.x, y, 3.3, h);
    rule(ex2, FR.x + 3.5, y, FR.w - 3.5, HEX.INK);
    H1(ex2, String.fromCharCode(65 + i), { x: FR.x + 3.5, y: y + 0.08, w: 0.8, h: 0.75, fontSize: 40, color: HEX.FLAME });
    H1(ex2, t, { x: FR.x + 3.5, y: y + 0.82, w: FR.w - 3.5, h: 0.6, fontSize: 14 });
  });

  // ---------- Part 3 ----------
  L.divider({ n: '03', title: '選定と配置', section: '選定と配置', img: 'w-tungsten-electric-ceiling-mounted-chile',
    line: '敷地、快適ゾーン、高さ、取り付け、離隔、そしてデザイン演習。',
    notes: 'パート3、約25分。本日の中心です。演習3つ、確認テスト1つ、10分のチームデザイン演習。' });

  {
    const s = L.content('選定と配置', '環境の要因', '敷地が熱を奪う');
    s.addNotes('熱の感じ方は人それぞれですが、敷地によって人に届く熱の量が変わります。外気が冷たいほど、各ヒーターの快適な範囲は狭くなる。風は人や表面から熱を奪い、効率を下げる。屋根、壁、スクリーンは暖かさを保ち、開放的なテラスは逃がす。だから台数の目安は敷地の係数で割ります。メーカーが公表する暖房面積に、肌寒い夜の半屋外なら0.85をかけ、客席の面積をその値で割る。客席の面積は1席あたり約1.8 m²（米国の目安 20 ft²）。写真：アラスカ州ジュノーのデッキ（冷たい空気）、サンディエゴの桟橋の開放的なテラス（海風）、ルーバー屋根とガラスの側面を持つデッキ（暖かさを保つ空間）。');
    const rows = [['w-juneau-showhome-1', '外気温', '空気が冷たいほど、快適な範囲は狭くなる。'],
      [CD('043-180'), '風', '動く空気が人と表面から熱を奪う。'],
      ['w-mom-design-build-2-web', '開放の度合い', '屋根、壁、スクリーンは暖かさを保ち、開いた面は逃がす。']];
    const cw = (W - 2 * M - 2 * 0.3) / 3;
    rows.forEach(([img, h, b], i) => {
      const x = M + i * (cw + 0.3);
      pic(s, img, x, 1.85, cw, 2.2);
      block(s, x, 4.18, cw, h, b, { ls: 18, lh: 0.42, bh: 0.5, bs: 12.5 });
    });
    rect(s, M, 5.65, W - 2 * M, 1.1, HEX.INK, { name: 'ink-panel' });
    T(s, '台数の目安', { x: M + 0.35, y: 5.78, w: 3.0, h: 0.3, fontSize: 11, bold: true, color: HEX.FLAME, charSpacing: 2 });
    H1(s, '台数 ＝ 面積 ÷（暖房面積 × 0.85）', { x: M + 0.35, y: 6.1, w: 6.8, h: 0.55, fontSize: 22, color: HEX.WHITE });
    T(s, '面積：1席あたり約1.8 m²\n0.85：半屋外、肌寒い夜', { x: 7.8, y: 5.88, w: 4.8, h: 0.7, fontSize: 13, color: 'D9D6D2', valign: 'middle' });
  }

  L.exercise({ section: '選定と配置', n: 3, minutes: 3, title: 'どの席に座りますか？',
    task: '寒い夜のこのテラス。あなたならどのテーブルを頼みますか。',
    steps: ['写真の中のヒーターをすべて探す。', 'テーブルを選ぶ：ヒーターの下、2台の間、手すり際。', 'それぞれ挙手して、理由を見ていきます。'],
    img: 'w-tungsten-electric-kansas-bar-grill-buenos-ai-3',
    notes: '進め方：1分で選び、各ゾーンに挙手。多くの人はヒーターの届く範囲のテーブルを選び、手すり際を避けます。手すり際を選んだ人に何をあきらめたか聞いてみてください。ポイント：人はいちばん快適な場所を選ぶので、熱の届かない席は空いたままになり、施主は客席を失います。次のスライドで、いま感じた3つのゾーンに名前を付けます。' });

  {
    const s = L.content('選定と配置', '快適ゾーン', 'デッドゾーン、シングル、オプティマル');
    s.addNotes('いま選んだテラスを、写真と平面図で。2台のヒーターが重なる所では、客は四方から暖かく感じます：オプティマルゾーン。1台の下では片側だけ暖かい：シングルゾーン、短い滞在なら十分。どのヒーターも届かない所はデッドゾーンで、その席は空いたまま。良い配置は、長く座る席をオプティマルゾーンに置き、デッドゾーンにテーブルを置かないこと。ヒーターに近いほど暖かく感じます。');
    const zones = [['オプティマル', '2台が重なり四方から暖かい。長く座る席をここに。', HEX.FLAME], ['シングル', '1台だけ、片側が暖かい。短い滞在なら十分。', HEX.WASH], ['デッドゾーン', 'どのヒーターも届かない。この席は空いたまま。', 'C9C9C6']];
    pic(s, 'w-tungsten-electric-kansas-bar-grill-buenos-ai-3', M, 1.95, 5.4, 1.9);
    cap(s, '演習のテラス：手すり際のテーブルはデッドゾーン。', M, 3.88, 5.4, { fontSize: 10, h: 0.22 });
    zones.forEach(([h, b, f], i) => {
      const y = 4.3 + i * 0.8;
      rect(s, M, y, 5.4, 0.07, f, { name: 'zone-key' });
      H1(s, h, { x: M, y: y + 0.12, w: 1.9, h: 0.6, fontSize: 15 });
      T(s, b, { x: M + 1.95, y: y + 0.15, w: 3.45, h: 0.6, fontSize: 12 });
    });
    const px = 6.55, py = 1.95, pw = 6.15, ph = 4.5;
    rect(s, px, py, pw, ph, HEX.WHITE, { line: HEX.INK, lw: 0.75 });
    rect(s, px, py, pw, 0.35, HEX.INK, { name: 'building' });
    T(s, '建物', { x: px + 0.2, y: py, w: 3, h: 0.35, fontSize: 11, bold: true, color: HEX.WHITE, valign: 'middle' });
    const hx = [px + 1.75, px + 3.6];
    hx.forEach((x) => oval(s, x - 1.45, py + 0.55, 2.9, 2.6, HEX.FLAME, 55));
    hx.forEach((x) => { rect(s, x - 0.45, py + 1.75, 0.9, 0.14, HEX.INK, { name: 'heater' }); });
    [[px + 1.0, py + 1.4], [px + 2.67, py + 1.25], [px + 2.67, py + 2.35], [px + 4.4, py + 1.5], [px + 1.4, py + 3.6], [px + 3.4, py + 3.65], [px + 5.3, py + 2.8], [px + 5.35, py + 3.85]].forEach(([x, y]) => oval(s, x - 0.2, y - 0.2, 0.4, 0.4, HEX.WHITE, 0, HEX.STEEL));
    T(s, 'オプティマル', { x: px + 2.05, y: py + 0.62, w: 1.3, h: 0.3, fontSize: 11, bold: true, color: HEX.INK, align: 'center' });
    T(s, 'シングル', { x: px + 0.3, y: py + 2.45, w: 1.1, h: 0.3, fontSize: 11, bold: true, color: HEX.INK });
    T(s, 'デッドゾーン', { x: px + 4.3, y: py + 4.12, w: 1.65, h: 0.3, fontSize: 11, bold: true, color: HEX.STEEL, align: 'right' });
    T(s, '手すり', { x: px + 0.2, y: py + ph - 0.32, w: 2, h: 0.28, fontSize: 11, bold: true, color: HEX.STEEL });
    ln(s, px, py + ph, pw, 0, HEX.STEEL, 2.5, { dash: 'dash' });
    cap(s, '平面図、縮尺なし。ヒーターは黒い帯で表示。', px, 6.5, pw, { fontSize: 10.5, h: 0.25 });
  }

  {
    const s = L.content('選定と配置', '出力と高さ', '出力と高さを、使い方に合わせる');
    s.addNotes('メーカーの商業施設向け資料からの目安を2つ。1つ目、出力が熱の届く距離を決める。2,300 W、3,400 W、4,500 W の電気式赤外線ヒーターを高さ3 mに付けると、有効な熱はそれぞれヒーターから約1.5 m、1.8 m、2.1 m下まで届きます。無風、外気温18℃の理想条件です。2つ目、使い方が高さを決める。暖かい範囲が人のいる位置に届くように：座ってテーブルにつく人には高さ約2.4 mのヒーター（約1.2 m下）、バースツールなら約3 m（約1.2 m下）、立っている人なら約3.7 m（約1.8 m下）。天井が高ければ、出力の大きいヒーターか、ポールやペンダントで下げる。小さいヒーターを増やすのではありません。写真は高い勾配天井から長いポールで吊ったヒーター。数値は1つの製品ファミリーの例です。必ず選ぶ製品の公表値を使ってください。');
    kick(s, '出力が届く距離を決める  ·  取り付け高さ3 m', M, 1.95, 6.9, { color: HEX.STEEL });
    ftable(s, [['ヒーター出力', '有効な熱が届く範囲'], ['2,300 W', '約1.5 m下まで'], ['3,400 W', '約1.8 m下まで'], ['4,500 W', '約2.1 m下まで']],
      { x: M, y: 2.3, w: 6.9, colW: [3.0, 3.9], rowH: 0.42, size: 13, boldFirst: true });
    kick(s, '使い方が高さを決める', M, 4.25, 6.9, { color: HEX.STEEL });
    ftable(s, [['人の状態', '取り付け高さ', '熱を届ける位置'], ['テーブルに座る', '約2.4 m', '1.2 m下'], ['バースツール', '約3.0 m', '1.2 m下'], ['立っている', '約3.7 m', '1.8 m下']],
      { x: M, y: 4.6, w: 6.9, colW: [3.0, 1.95, 1.95], rowH: 0.42, size: 13, boldFirst: true });
    cap(s, '理想条件、外気温18℃。選ぶ製品のメーカー公表の暖房面積を使うこと。', M, 6.45, 6.9, { fontSize: 10, h: 0.25 });
    pic(s, 'w-eclipse-electric-bromic-pinkhill-553-1', 7.9, 1.95, W - M - 7.9, 4.45);
    cap(s, '高い勾配天井：ポールで下げて席に熱を届ける。', 7.9, 6.45, W - M - 7.9, { fontSize: 10, h: 0.25 });
  }

  {
    const s = L.content('選定と配置', '逆二乗の法則', '高さが2倍なら、熱は4分の1');
    s.addNotes('逆二乗の法則：光と同じく、熱の強さは発熱源からの距離の2乗に反比例して弱まります。推奨高さ2.4 mのヒーターを2.7 mに上げると席に届く熱は約21%減り、3.0 mで36%減、3.6 mで56%減、4.5 mで72%減。（2.4 ÷ 高さ）の2乗による理論値で、風と気温は含みません。教訓：メーカーの推奨高さの範囲に取り付け、天井が高ければ同じものを増やすのではなく出力の大きいヒーターを選ぶ。');
    T(s, '席に届く熱は、ヒーターからの距離の2乗に反比例して弱まる。', { x: M, y: 1.95, w: 4.9, h: 1.0, fontSize: 19, color: HEX.INK, fontFace: HF });
    s.addText([{ text: '席に届く熱', options: { bold: true, color: HEX.INK, breakLine: true } }, { text: '＝（推奨高さ ÷ 実際の高さ）²', options: { color: HEX.BODY } }], { x: M, y: 3.05, w: 4.9, h: 0.7, fontSize: 15, fontFace: BF, margin: 0, valign: 'top', isTextBox: true });
    stat(s, '28%', '推奨高さ2.4 mのヒーターを4.5 mに付けると、席に届く熱は約28%。', M, 4.05, 4.9, { size: 64, h: 1.05, lh: 0.8, ls: 13 });
    cap(s, '理論値。風と気温は含まない。', M, 6.45, 4.9, { fontSize: 10, h: 0.25 });
    const bx = 6.2, base = 6.25, top = 2.35, bw = 0.62, gap = (W - M - bx - 5 * bw) / 4;
    kick(s, '席に届く熱（推奨高さ2.4 mのヒーター）', bx, 1.95, 6.5, { color: HEX.STEEL });
    [['2.4 m', 100], ['2.7 m', 79], ['3.0 m', 64], ['3.6 m', 44], ['4.5 m', 28]].forEach(([h, v], i) => {
      const x = bx + i * (bw + gap), bh = (base - top - 0.55) * v / 100;
      rect(s, x, base - bh, bw, bh, i === 0 ? 'C9C9C6' : HEX.FLAME, { name: 'bar' });
      H1(s, v + '%', { x: x - 0.3, y: base - bh - 0.55, w: bw + 0.6, h: 0.5, fontSize: 22, align: 'center' });
      T(s, h, { x: x - 0.3, y: base + 0.1, w: bw + 0.6, h: 0.3, fontSize: 13, align: 'center', color: HEX.INK, bold: true });
    });
    rule(s, bx - 0.1, base, W - M - bx + 0.1, HEX.INK, 1);
  }

  L.quiz({ section: '選定と配置', n: 2, q: 'ヒーターを2.4 mから3.6 mに上げました。席に届く熱は？',
    options: ['約90%', '約3分の2', '半分以下', '約4分の1'],
    answer: 2, why: '（2.4 ÷ 3.6）² ＝ 0.44。席に届くのは約44%で、56%の損失です。「約4分の1」は4.5 mの場合（28%）。対策：推奨範囲に取り付けるか、高い位置に対応した出力の大きいヒーターを選ぶ。' });

  const ex4 = L.exercise({ section: '選定と配置', n: 4, minutes: 3, title: 'ヒーターを探せ',
    task: '各写真の取り付け方を答えてください。そのデザインが何を得ているかも。',
    steps: ['選択肢：埋め込み、直付け（壁・天井）、吊り下げ・ペンダント、自立式。', 'A〜Dをできるだけ早く答える。', '1枚選んで、設計者がそれを選んだ理由を言う。'],
    img: WASH,
    notes: 'テンポよく。答え：A 埋め込み。天井に組み込み、熱は感じても目立たない。低い天井には専用の埋め込みキット。新築にも改修にも。B 壁付け。シンプルで、テーブルに熱を向けられ、天井がない所でも使える。C 吊り下げ（ポール）。高い天井や勾配天井でヒーターを適切な高さまで下げ、照明も兼ねられる。D 自立式。構造も配線もいらず、家具と一緒に動かせる。振り返り：適切な取り付け方は、空間をいちばん良く使い、デザインを損なわない。' });
  [['w-platinum-electric-black-taol-2020'], ['w-tungsten-electric-studio-city-4'], ['w-eclipse-electric-24twin-pole-residential-sce'], ['w-strx-230222-bromic-dc-3']].forEach(([id], i) => {
    const w = (FR.w - 0.15) / 2, h = (FR.h - 0.15) / 2, x = FR.x + (i % 2) * (w + 0.15), y = FR.y + Math.floor(i / 2) * (h + 0.15);
    pic(ex4, id, x, y, w, h); tag(ex4, String.fromCharCode(65 + i), x, y);
  });

  {
    const s = L.exercise({ section: '選定と配置', n: 5, minutes: 4, title: '施工の間違いを直す',
      task: '4つの施工、4つの間違い。それぞれ何が問題で、どう直すか答えてください。',
      steps: ['2人1組：1人が問題を見つけ、1人が直し方を提案。', '高さ、離隔、間隔、向きを考える。', '2分後に答え合わせ。'],
      img: WASH,
      notes: '進め方：2人1組で2分、振り返り2分、次のスライドでルールを示します。A：席の上4.5 mに設置。高すぎて、逆二乗の法則で熱の約72%が失われる。ポールやペンダントで推奨範囲まで下げるか、出力の大きいヒーターに。B：木の軒天にぴったり付けている。上方の可燃物との離隔がない。メーカーの上部離隔を取るか、その天井に対応した埋め込みキットを。C：長いテーブルの片端に2台を並べている。固まっていて反対の端がデッドゾーン。テーブルに沿って最小間隔以上あけて配置し、席の上で範囲を重ねる。D：奥の壁にヒーター、席は4.3 m先の手すり際。席がデッドゾーン。天井付けやポールで席の上に熱を移すか、2列目を追加。どれも実際にある施工ミスで、施主にとっては改修費になります。' });
    const g = 0.15, w = (FR.w - g) / 2, h = (FR.h - g) / 2;
    const P = (i) => ({ x: FR.x + (i % 2) * (w + g), y: FR.y + Math.floor(i / 2) * (h + g) });
    const heater = (x, y, ww = 0.7) => { rect(s, x, y, ww, 0.13, HEX.INK, { name: 'heater' }); rect(s, x + 0.08, y + 0.13, ww - 0.16, 0.04, HEX.FLAME, { name: 'heater-glow' }); };
    for (let i = 0; i < 4; i++) { const p = P(i); rect(s, p.x, p.y, w, h, HEX.WHITE, { line: HEX.INK, lw: 0.75, name: 'detail-frame' }); H1(s, 'ABCD'[i], { x: p.x + 0.12, y: p.y + 0.04, w: 0.5, h: 0.5, fontSize: 24, color: HEX.FLAME }); }
    const floor = (p) => ln(s, p.x + 0.2, p.y + h - 0.35, w - 0.4, 0, HEX.INK, 1.5);
    { const p = P(0); hatch(s, p.x + 0.7, p.y + 0.25, w - 0.9, 0.12); heater(p.x + 0.95, p.y + 0.42); floor(p); seat(s, p.x + 0.75, p.y + h - 0.82, HEX.STEEL);
      seg(s, p.x + 2.1, p.y + 0.6, p.x + 2.1, p.y + h - 0.38, HEX.FLAME, 1.25, { both: true }); T(s, '4.5 m', { x: p.x + 2.15, y: p.y + 1.0, w: 0.5, h: 0.3, fontSize: 12, bold: true, color: HEX.FLAME }); }
    { const p = P(1); hatch(s, p.x + 0.6, p.y + 0.25, w - 0.8, 0.22, 'B08A5E'); heater(p.x + 0.9, p.y + 0.47); floor(p); seat(s, p.x + 0.85, p.y + h - 0.82, HEX.STEEL);
      T(s, '木の軒天', { x: p.x + 0.6, y: p.y + 0.65, w: 1.4, h: 0.25, fontSize: 10, color: HEX.STEEL }); }
    { const p = P(2); rect(s, p.x + 0.3, p.y + 0.95, w - 0.6, 0.45, HEX.WHITE, { line: HEX.STEEL, lw: 1, name: 'table' });
      for (let k = 0; k < 6; k++) { rect(s, p.x + 0.42 + k * 0.33, p.y + 0.68, 0.2, 0.16, HEX.WHITE, { line: HEX.STEEL, lw: 0.75, name: 'chair' }); rect(s, p.x + 0.42 + k * 0.33, p.y + 1.51, 0.2, 0.16, HEX.WHITE, { line: HEX.STEEL, lw: 0.75, name: 'chair' }); }
      heater(p.x + 0.36, p.y + 1.1, 0.42); heater(p.x + 0.82, p.y + 1.1, 0.42); T(s, '平面', { x: p.x + w - 0.8, y: p.y + 0.12, w: 0.65, h: 0.25, fontSize: 10, bold: true, color: HEX.STEEL, align: 'right' }); }
    { const p = P(3); rect(s, p.x + 0.2, p.y + 0.55, 0.1, h - 0.9, HEX.INK, { name: 'wall' }); heater(p.x + 0.3, p.y + 0.62, 0.5); floor(p);
      seat(s, p.x + w - 1.5, p.y + h - 0.82, HEX.STEEL); ln(s, p.x + w - 0.32, p.y + h - 1.15, 0, 0.8, HEX.INK, 1.5); T(s, '手すり', { x: p.x + w - 0.85, y: p.y + h - 1.42, w: 0.6, h: 0.25, fontSize: 10, color: HEX.STEEL, align: 'right' });
      seg(s, p.x + 0.35, p.y + h - 0.22, p.x + w - 0.35, p.y + h - 0.22, HEX.FLAME, 1.25, { both: true });
      T(s, '4.3 m', { x: p.x + 0.45, y: p.y + h - 0.6, w: 0.7, h: 0.25, fontSize: 11, bold: true, color: HEX.FLAME, align: 'center' }); }
  }

  {
    const s = L.content('選定と配置', '離隔', '離隔が、熱を狙った場所にとどめる');
    s.addNotes('メーカーの離隔を守ることで建物を守り、ヒーターが本来の範囲を暖めます。図の数値は電気式赤外線ヒーターの一般的な例です。必ず選ぶ製品の取扱説明書の数値を使い、所轄の行政に確認してください。右のチェックリストはメーカーの商業施設向け資料（法規・安全・責任）から：設置場所と用途に適合した認証の製品であること（日本では国内の法令への適合を確認）、雨、水洗い、海風に合った防水等級（IP）、可燃物との離隔を所轄で確認、手の届かない位置に設置し制御機器で運転（熱すぎるのは危険）、移動式より固定式（移動式は動かされ、倒され、置き場所を間違え、保管が悪くなりがちで、清掃と手入れも必要）。ガスには別のルールがあります（次のスライド）。電気工事は有資格の電気工事士が、国内の電気設備の基準に従って行います。');
    const dx = M, dy = 1.95, dw = 6.6, dh = 4.75;
    hatch(s, dx + 0.3, dy + 0.3, dw - 0.6, 0.2);
    T(s, '天井', { x: dx + 0.3, y: dy + 0.02, w: 1.5, h: 0.25, fontSize: 10, bold: true, color: HEX.STEEL });
    const hy = dy + 0.95;
    const heater = (x) => { ln(s, x + 0.7, dy + 0.5, 0, 0.45, HEX.INK, 1.5); rect(s, x, hy, 1.4, 0.18, HEX.INK, { name: 'heater' }); rect(s, x + 0.12, hy + 0.18, 1.16, 0.05, HEX.FLAME, { name: 'heater-glow' }); };
    heater(dx + 0.7); heater(dx + 3.1);
    seg(s, dx + 2.12, hy + 0.09, dx + 3.08, hy + 0.09, HEX.FLAME, 1.25, { both: true });
    T(s, '間隔 500 mm', { x: dx + 1.9, y: hy - 0.32, w: 1.4, h: 0.28, fontSize: 12, bold: true, color: HEX.FLAME, align: 'center' });
    seg(s, dx + 4.75, dy + 0.52, dx + 4.75, hy - 0.02, HEX.FLAME, 1.25, { both: true });
    ln(s, dx + 4.5, hy, 0.4, 0, HEX.STEEL, 0.5);
    T(s, '天井まで 300 mm', { x: dx + 4.85, y: dy + 0.58, w: 1.7, h: 0.28, fontSize: 12, bold: true, color: HEX.FLAME });
    seg(s, dx + 1.4, hy + 0.25, dx + 1.4, hy + 1.35, HEX.FLAME, 1.25, { both: true });
    T(s, '前面から可燃物まで 900 mm', { x: dx + 1.5, y: hy + 0.65, w: 2.8, h: 0.28, fontSize: 12, bold: true, color: HEX.FLAME });
    ln(s, dx + 0.3, dy + dh - 0.4, dw - 0.6, 0, HEX.INK, 1.5);
    T(s, '床', { x: dx + 0.3, y: dy + dh - 0.33, w: 1.5, h: 0.25, fontSize: 10, bold: true, color: HEX.STEEL });
    seg(s, dx + 5.9, hy + 0.2, dx + 5.9, dy + dh - 0.42, HEX.INK, 1.25, { both: true });
    ln(s, dx + 4.55, hy + 0.18, 1.5, 0, HEX.STEEL, 0.5, { dash: 'dash' });
    T(s, '天井付け 2.4 m 以上', { x: dx + 3.55, y: dy + 3.0, w: 2.25, h: 0.3, fontSize: 12, bold: true, color: HEX.INK, align: 'right' });
    T(s, '壁付け 1.8 m 以上', { x: dx + 3.55, y: dy + 3.32, w: 2.25, h: 0.3, fontSize: 12, color: HEX.BODY, align: 'right' });
    seat(s, dx + 1.0, dy + dh - 0.87, HEX.STEEL);
    const rx = 7.75;
    rule(s, rx, 1.95, W - M - rx, HEX.FLAME, 1.5);
    H1(s, '電気式赤外線ヒーターの一般的な数値。実際の数値は取扱説明書から。', { x: rx, y: 2.1, w: W - M - rx, h: 0.9, fontSize: 17 });
    rect(s, rx, 3.15, W - M - rx, 3.55, HEX.INK, { name: 'ink-panel' });
    H1(s, '法規、安全、責任', { x: rx + 0.35, y: 3.3, w: W - M - rx - 0.7, h: 0.5, fontSize: 20, color: HEX.WHITE, valign: 'middle' });
    ['設置場所と用途に適合した認証の製品', '雨、水洗い、海風に合った防水等級', '可燃物との離隔は所轄に確認', '手の届かない位置に、制御機器で運転', '移動式より固定式：動かされ、倒され、保管も悪くなる'].forEach((t, i) => {
      const y = 3.95 + i * 0.52; rule(s, rx + 0.35, y, W - M - rx - 0.7, '5A5556', 0.5);
      T(s, t, { x: rx + 0.35, y: y + 0.08, w: W - M - rx - 0.7, h: 0.45, fontSize: 12, color: 'E6E2DE' });
    });
  }

  {
    const s = L.content('選定と配置', '屋外か、囲まれた空間か', 'ガスは外気が必要。電気は部屋も暖められる');
    s.addNotes('描ける範囲を変える区別です。ガスヒーターはその場で燃料を燃やすので新鮮な空気が必要です。ガスヒーターの取扱説明書によくある規定の例：屋根があり壁が2面を超える空間では、壁面積の合計の25%以上を完全に開放し、さらに残りの30%を開放する。これはガスの換気の規定で、電気式には当てはまりません。ガスヒーターは天井に埋め込めず、上方の可燃物との離隔も大きく必要です。電気式の放射ヒーターは燃焼ガスを出さないので、閉じられる空間も暖められます。サンルームやガラス張りの部屋、網戸付きのポーチ、ガレージ、作業場、家畜小屋など。ただし選ぶ機種が屋内での使用に対応していることが条件で、機種ごとに取扱説明書で確認してください。日本では、ガス機器は国内の法令とメーカーの説明書に、電気工事は電気設備の基準に従い、所轄に確認します。');
    const rx = M, rw = 5.5;
    rule(s, rx, 1.95, rw, HEX.INK);
    kick(s, 'ガス', rx, 2.08, rw);
    H1(s, '新鮮な空気が必要：屋根と2面を超える壁があれば、壁面積の25%以上を完全に開放し、残りの30%も開放（説明書の規定の例）。', { x: rx, y: 2.4, w: rw, h: 1.35, fontSize: 16 });
    T(s, '埋め込みは不可。上方の可燃物との離隔が大きい。', { x: rx, y: 3.85, w: rw, h: 0.4, fontSize: 13 });
    rect(s, rx, 4.45, rw, 2.25, HEX.WASH, { name: 'action-box' });
    kick(s, '電気式の放射暖房', rx + 0.3, 4.6, rw - 0.6);
    H1(s, '燃焼がないので、閉じられる部屋も暖められる：サンルーム、網戸付きのポーチ、ガレージ、作業場、家畜小屋。', { x: rx + 0.3, y: 4.92, w: rw - 0.6, h: 1.1, fontSize: 16 });
    T(s, '屋内使用に対応した機種に限る：機種ごとに確認。', { x: rx + 0.3, y: 6.08, w: rw - 0.6, h: 0.45, fontSize: 12, bold: true, color: HEX.INK });
    const px = 6.55, pw = W - M - px;
    [['w-tungsten-3', '冬のガラス張りのルーフトップ'], ['w-dsc05715-courtney-saib', '網戸付きのポーチ']].forEach(([img, t], i) => {
      const y = 1.95 + i * 2.42;
      pic(s, img, px, y, pw, 1.95);
      T(s, t, { x: px, y: y + 1.98, w: pw, h: 0.3, fontSize: 10.5, color: HEX.STEEL });
    });
  }

  // Heat-map design challenge: a 12 × 6 m terrace, 40 seats (the US course's 40 × 20 ft, in metric)
  const PLAN = { m: 0.4167 }; // inches of slide per metre: 12 m = 5.0 in
  const drawPlan = (s, x, y, withHeat) => {
    const f = PLAN.m, pw = 12 * f, ph = 6 * f;
    rect(s, x, y - 0.4, pw, 0.4, HEX.INK, { name: 'building' });
    T(s, '建物  ·  出入口', { x: x + 0.15, y: y - 0.4, w: 3.5, h: 0.4, fontSize: 11, bold: true, color: HEX.WHITE, valign: 'middle' });
    rect(s, x, y, pw, ph, HEX.WHITE, { line: HEX.INK, lw: 1, name: 'terrace' });
    for (let b = 1; b <= 3; b++) ln(s, x, y + (ph * b) / 4, pw, 0, 'D9D6D2', 0.75, { dash: 'dash' });
    if (withHeat) [2, 6, 10].forEach((cx) => [1.5, 4.5].forEach((cy) => oval(s, x + (cx - 2.3) * f, y + (cy - 1.8) * f, 4.6 * f, 3.6 * f, HEX.FLAME, 62)));
    [1.2, 3.6, 6, 8.4, 10.8].forEach((cx) => [1.5, 4.5].forEach((cy) => {
      const X = x + cx * f, Y = y + cy * f;
      [[-0.58, 0], [0.58, 0], [0, -0.58], [0, 0.58]].forEach(([ox, oy]) => oval(s, X + ox * f - 0.06, Y + oy * f - 0.06, 0.12, 0.12, HEX.STEEL));
      oval(s, X - 0.17, Y - 0.17, 0.34, 0.34, HEX.WHITE, 0, HEX.STEEL);
    }));
    if (withHeat) {
      [2, 6, 10].forEach((cx, zi) => {
        [1.5, 4.5].forEach((cy) => rect(s, x + cx * f - 0.3, y + (cy + (cy === 1.5 ? -0.8 : 0.8)) * f - 0.05, 0.6, 0.11, HEX.INK, { name: 'heater' }));
        T(s, `ゾーン ${zi + 1}`, { x: x + cx * f - 0.6, y: y + ph + 0.08, w: 1.2, h: 0.25, fontSize: 11, bold: true, color: HEX.FLAME, align: 'center' });
      });
    } else T(s, '12 m', { x, y: y + ph + 0.05, w: pw, h: 0.28, fontSize: 12, bold: true, color: HEX.INK, align: 'center' });
    T(s, '6 m', { x: x + pw + 0.05, y: y + ph / 2 - 0.15, w: 0.5, h: 0.3, fontSize: 12, bold: true, color: HEX.INK });
    T(s, '3方向が開放', { x, y: y + ph + 0.35, w: pw, h: 0.28, fontSize: 11, color: HEX.STEEL, align: 'center' });
  };
  const COVER = 15; // m², a 6 kW heater rated for 160 ft² (14.9 m²), rounded as the challenge's given

  {
    const s = L.exercise({ section: '選定と配置', n: 6, minutes: 10, title: 'この平面に暖房を描く',
      task: '4人1組：40席のテラスを、肌寒い夜にどの席も快適になるように暖めてください。',
      steps: ['客席の面積を出す：1席あたり1.8 m²。', `台数を出す：面積 ÷（暖房面積 × 0.85）。メーカーが暖房面積 ${COVER} m² とする 6 kW の電気式赤外線ヒーター、取り付け高さ 2.4〜3.7 m。`, 'ヒーターの位置と範囲を描く。デッドゾーンに席を置かない。', 'ヒーターをゾーンに分け、制御機器の位置を書く。'],
      img: WASH,
      notes: `メインの演習です。印刷した平面図を配るか、紙にスケッチしてもらいます。10分：台数2分、配置5分、ゾーン3分。会場を回って声をかけます：デッドゾーンはどこ？長く座るテーブルは？電気工事士はどこに回路を通す？条件：レストランに面した12 m × 6 mのテラス、4人掛け10卓、梁下3 mのパーゴラ屋根、3方向が開放。前提：1席1.8 m²、6 kW ヒーター1台あたり暖房面積 ${COVER} m²、半屋外の肌寒い夜は0.85。正解を見せる前に2チームに発表してもらいましょう。` });
    kick(s, '平面  ·  パーゴラ、梁下 3 m', 7.6, 1.95, 5.0, { color: HEX.STEEL });
    drawPlan(s, 7.6, 2.85, false);
    rule(s, 7.6, 6.15, 5.0, HEX.INK);
    H1(s, '4人掛け10卓  ·  40席', { x: 7.6, y: 6.22, w: 5.0, h: 0.4, fontSize: 16 });
  }

  {
    const area = 40 * 1.8, n = area / (COVER * 0.85);
    const s = L.content('選定と配置', '解答例', '6台、3ゾーン');
    s.addNotes(`計算を順に。40席 × 1.8 m² ＝ ${area} m²。1台の暖房面積は ${COVER} m²、半屋外の肌寒い夜はその85%で ${(COVER * 0.85).toFixed(2)} m²。${area} ÷ ${(COVER * 0.85).toFixed(2)} ＝ ${n.toFixed(1)}、切り上げて6台。3 mの梁に3台ずつ2列、2.4〜3.7 mの範囲内で、テーブルに向けて角度を付け、すべての席の上で範囲が重なるように。デッドゾーンのテーブルはなし。2台ずつ3ゾーンに分け、使っている所だけ暖められるように。6 kW ヒーターは200 Vで30 A（6,000 W ÷ 200 V）なので、1台ごとに専用回路。制御機器は出入口のそばに。出力の小さいヒーターなら同じ計算で台数が増えます（暖房面積13.3 m²なら7台）。各チームの答えとの違いを聞いてみてください。`);
    [[`40席 × 1.8 m²`, `＝ ${area} m²`], [`${area} ÷（${COVER} × 0.85）`, `＝ ${n.toFixed(1)}`], ['切り上げ', '＝ 6台']].forEach(([a, b], i) => {
      const y = 1.95 + i * 0.7;
      rule(s, M, y, 6.0, i === 0 ? HEX.INK : HEX.LINE, 0.75);
      T(s, a, { x: M, y: y + 0.05, w: 3.4, h: 0.6, fontSize: 17, color: HEX.INK, valign: 'middle' });
      H1(s, b, { x: M + 3.4, y: y + 0.03, w: 2.6, h: 0.6, fontSize: i === 2 ? 28 : 24, color: HEX.FLAME, valign: 'middle', align: 'right' });
    });
    rule(s, M, 4.05, 6.0, HEX.INK, 0.75);
    ['梁下3 mに3台ずつ2列、テーブルに向けて角度を付ける', 'すべての席の上で範囲が重なる：デッドゾーンなし', '2台ずつ3ゾーン、制御機器は出入口のそば', '1台ごとに専用回路：200 Vで30 A'].forEach((t, i) => {
      const y = 4.3 + i * 0.6; num(s, i + 1, M, y - 0.02, { size: 16, h: 0.35, w: 0.5 });
      T(s, t, { x: M + 0.55, y, w: 5.45, h: 0.5, fontSize: 13.5, color: HEX.INK });
    });
    kick(s, '平面  ·  解答例', 7.35, 1.95, 5.0, { color: HEX.STEEL });
    drawPlan(s, 7.35, 2.85, true);
  }

  // ---------- Part 4 ----------
  L.divider({ n: '04', title: '暖房のこれから', section: '暖房のこれから', img: 'w-slc-bromic-heater-1-cropped',
    line: '電化、ゾーン、スマート制御、そして熱と光をひとつの器具に。',
    notes: 'パート4、約5分。これから数年で設計に影響する動向です。' });

  {
    const s = L.content('暖房のこれから', '今後の動向', '電気、ゾーン、つながる制御');
    s.addNotes('4つの動向。電化：各国の大都市で、新しい建物でのその場の燃焼を減らす政策や規制が進んでいます。分電盤の容量は早めに計画を。ゾーン：住宅でも商業施設でも、使っている所だけを暖める。方向性のある放射暖房をゾーンで運転すると省エネになります。スマート制御：スケジュール、タイマー、アプリ、複数ユーザーの管理、建物やホームシステムとの連携。熱と光をひとつに：ヒーターと照明を一体にした器具なら、天井の1か所で2つの役割を果たせます。');
    [['electric', '電化', '燃焼から電気へ。分電盤の容量は早めに計画する。'], ['zones', 'ゾーン', '使っている所だけを暖める。方向性のある熱は省エネ。'],
      ['app', 'スマート制御', 'スケジュール、アプリ、複数ユーザー、建物システム。'], ['heater-eclipse', '熱と光をひとつに', '1つの器具、天井の1か所で、2つの役割。']].forEach(([icn, h, b], i) => {
      const cw = 3.2, chh = 2.45, x = M + (i % 2) * (cw + 0.35), y = 1.95 + Math.floor(i / 2) * chh;
      rule(s, x, y, cw, HEX.INK);
      icon(s, icn, x, y + 0.2, 0.6);
      H1(s, h, { x, y: y + 0.9, w: cw, h: 0.45, fontSize: 19 });
      T(s, b, { x, y: y + 1.38, w: cw - 0.1, h: 0.85, fontSize: 13 });
    });
    bleed(s, 'w-e57caf05-21e4-4f53-9114-170c5861aec4', 7.85);
  }

  {
    const s = L.content('暖房のこれから', '早い段階で計画する', '暖房は建物と一緒に計画する');
    s.addNotes('メーカーの商業施設向け資料から、実際の暖房計画を2つ。A：円形パーゴラの下のレストランバー。リング状の梁に沿って範囲を配置し、リングの内外のすべてのラウンジとテーブルが重なる熱の中に入るように。中央のファイヤーボウルは雰囲気のため。B：米国ニュージャージー州の網戸付きポーチ。勾配のある木の天井と暖炉。施主の最初の案は3つの壁に1台ずつ3台でしたが、暖房計画で床面積に対して熱が多すぎることがわかり、2台で客席とダイニングの両方をまかなえました。台数が減り、暑すぎず、網戸と天井もすっきり。教訓は2つの例に共通です：まずヒートマップ、適切な取り付け方、仕上げをデザインに合わせる、出力と配置のバランス、そして早い段階で計画する。早く計画すれば、ヒーターは天井、梁、照明計画が想定する位置に収まり、埋め込みの空間や下地も最初からつくれ、仕上げの前に回路を通せます。後付けは天井を開け、露出配管になり、妥協が生まれます。メーカーの設計サービスも活用を。図面や写真からヒーターの選定、配置、範囲を描いてくれます。');
    const pw = 3.4, mw = 2.2, gap = 0.12, colW = pw + gap + mw;
    [['w-bromic-centrico-photos-8', CD('054-224'), 'A', '円形パーゴラのバー', 'リング状の梁に沿って配置：すべての席が重なる熱の中に。'],
      ['w-dsc05737-courtney-saib', CD('053-217'), 'B', '網戸付きのポーチ', '3台の計画が、暖房計画で2台で足りるとわかった。']].forEach(([ph, mp, k, h, b], i) => {
      const x = M + i * (colW + 0.45);
      pic(s, ph, x, 1.95, pw, 2.35);
      pic(s, mp, x + pw + gap, 1.95, mw, 2.35, 'contain');
      rule(s, x, 4.45, colW, HEX.INK);
      H1(s, k, { x, y: 4.52, w: 0.5, h: 0.55, fontSize: 26, color: HEX.FLAME });
      H1(s, h, { x: x + 0.5, y: 4.58, w: colW - 0.5, h: 0.45, fontSize: 17 });
      T(s, b, { x: x + 0.5, y: 5.05, w: colW - 0.5, h: 0.6, fontSize: 12.5 });
    });
    const steps = ['まずヒートマップ', '取り付け方を選ぶ', '仕上げを合わせる', '出力と配置のバランス', '早い段階で計画する'];
    const sw = (W - 2 * M - 4 * 0.2) / 5;
    steps.forEach((t, i) => {
      const x = M + i * (sw + 0.2), last = i === 4;
      rule(s, x, 5.85, sw, last ? HEX.FLAME : HEX.INK, last ? 1.5 : 0.75);
      num(s, i + 1, x, 5.92, { size: 16, h: 0.35, w: 0.5 });
      T(s, t, { x: x + 0.5, y: 5.97, w: sw - 0.5, h: 0.6, fontSize: 12.5, color: HEX.INK, bold: last });
    });
  }

  {
    const s = L.closing({ section: 'まとめ', title: '早い段階で*計画*する',
      points: ['天井伏図にヒーターの位置、取り付け高さ、暖房範囲', 'ゾーンごとの専用回路（またはガス管）と制御機器', '断面と詳細図に下地、埋め込みの空間、離隔'],
      img: 'w-bromicatria23',
      notes: '前半のまとめです。次の図面に描き込む3つのこと。1、天井伏図にヒーターの位置、取り付け高さ、暖房範囲。2、電灯・動力図にゾーンごとの専用回路（またはガス管）と制御機器の位置。3、断面と詳細図に下地、埋め込みの空間、離隔。目標を一息で振り返り：価値、方式、エネルギー源、配置、動向。',
      next: '基本設計がまとまる前に、暖房計画を依頼してください。' });
    T(s, '来週の図面に描き込む3つのこと。', { x: M, y: 2.6, w: 6.2, h: 0.4, fontSize: 15, color: 'B9B5B0' });
  }

  // ---------- Bromic Platinum in Japan (after the hour) ----------
  plainDivider({ kicker: '日本で展開する Bromic', big: 'B', title: 'Bromic Platinum', section: 'Bromic と Platinum', img: 'w-mountain-view-retreat-platinum-electric-rece',
    line: '日本で登録済みのヒーターと、2027年に届く制御。',
    notes: 'ここからは製品のご紹介です。日本で登録済みの Platinum Smart-Heat Electric と、2027年第1四半期に導入予定の Affinity 制御についてお話しします。' });

  {
    const P = [[2300, 65], [3400, 108], [4500, 143]];
    const s = L.content('Bromic と Platinum', 'Platinum Smart-Heat Electric', '建築に溶け込む、薄型の中波長ヒーター');
    s.addNotes(`Platinum Smart-Heat Electric は、日本で登録されている唯一の Bromic ヒーターです。薄型のガラスセラミックパネルで、色は黒または白。光はほとんど目立たず、中波長の赤外線で客席をむらなく暖めます。取り付けは天井付け、壁付け、または低天井用の専用キットで天井に埋め込み（フラッシュ）。ステンレスのポールで下げることもできます。本体は304ステンレスのシャーシ。出力は2,300、3,400、4,500 W で、暖房面積は約${m2(65)}、${m2(108)}、${m2(143)} m²（米国の公表値、240 V）。最低取り付け高さは天井2.4 m、壁1.8 m。日本の電源（200 V）での定格と暖房面積、登録されている機種は担当者にご確認ください。ヒーターは必ず制御機器とセットで計画します（次のスライド）。[[VERIFY: models registered in Japan and their rating and coverage at 200 V; Japanese certification; the Marine version's availability in Japan — Japan sales]]`);
    pic(s, 'w-louvered-pergola-with-recessed-platinum-elec', M, 1.95, 6.2, 3.3);
    pic(s, 'w-platinumelectricflushmountedw-lowclearancere', M, 5.35, 3.05, 1.4);
    pic(s, 'w-bromic-patio-heater-platinum-electric', M + 3.15, 5.35, 3.05, 1.4);
    const rx = 7.25, rw = W - M - rx;
    ftable(s, [['出力', '暖房面積（目安）'], ...P.map(([w, f]) => [`${w.toLocaleString()} W`, `約 ${m2(f)} m²`])], { x: rx, y: 1.95, w: rw, colW: [2.2, rw - 2.2], rowH: 0.42, size: 13, boldFirst: true });
    cap(s, '米国の公表値（240 V）。日本仕様（200 V）の定格と暖房面積は確認中。', rx, 3.68, rw, { fontSize: 9.5, h: 0.4 });
    [['仕上げ', '黒または白のガラスセラミック。光はほとんど目立たない。'], ['取り付け', '天井付け、壁付け、ポール、または専用キットで天井にフラッシュ埋め込み。'], ['高さ', '天井付け2.4 m以上、壁付け1.8 m以上。']].forEach(([h, b], i) => {
      const y = 4.2 + i * 0.85;
      rule(s, rx, y, rw, HEX.INK);
      kick(s, h, rx, y + 0.1, rw);
      T(s, b, { x: rx, y: y + 0.38, w: rw, h: 0.45, fontSize: 12.5, color: HEX.INK });
    });
  }

  {
    const s = L.content('Bromic と Platinum', 'スタイルで選ぶ', 'ひとつのヒーターで、さまざまな建築に');
    s.addNotes('日本で展開するのは Platinum のみですが、仕上げと取り付け方で多くのスタイルに合わせられます。モダン、ミニマル：黒いガラスを天井にフラッシュで埋め込み、ほとんど見えない熱に。白い天井：白の Platinum を白い天井に。木の天井、和モダン：板張りの天井に専用キットで埋め込み、天井そのものを主役に。高い天井、ホスピタリティ：ポールで下げて席に熱を届ける。どの場合も、Affinity 制御と Bromic Smart-Heat アプリとセットで計画します（日本導入は2027年第1四半期予定）。');
    const cols = [['l-010-071', 'モダン、ミニマル', '黒をフラッシュで', '天井に埋め込み、ほとんど見えない熱に。', 1],
      ['w-bromic-patio-heater-platinum-electric', '白い天井', '白い Platinum', '白い天井に白いパネル。', 0],
      ['w-platinumelectricflushmountedw-lowclearancere', '木の天井、和モダン', '板張りに埋め込み', '専用キットで、天井を主役のままに。', 0],
      ['w-platinum-electric-del-friscos-century-city-2', '高い天井、ホスピタリティ', 'ポールで下げる', '高い天井から席の高さへ熱を届ける。', 0]];
    const cw = (W - 2 * M - 3 * 0.25) / 4;
    cols.forEach(([im, k, h, d, hot], i) => {
      const x = M + i * (cw + 0.25);
      pic(s, im, x, 1.85, cw, 2.45);
      rule(s, x, 4.45, cw, hot ? HEX.FLAME : HEX.INK, hot ? 1.5 : 0.75);
      kick(s, k, x, 4.55, cw, { color: hot ? HEX.FLAME : HEX.STEEL });
      H1(s, h, { x, y: 4.9, w: cw, h: 0.5, fontSize: 18 });
      T(s, d, { x, y: 5.45, w: cw, h: 0.7, fontSize: 12.5 });
    });
    rect(s, M, 6.3, 12.1, 0.45, HEX.WASH, { name: 'controls-note' });
    T(s, 'ヒーターは必ず制御とセットで：Affinity Smart-Heat コントローラーと Bromic Smart-Heat アプリ（日本導入は2027年第1四半期予定）。', { x: M + 0.2, y: 6.3, w: 11.8, h: 0.45, fontSize: 12, bold: true, color: HEX.INK, valign: 'middle' });
  }

  {
    const s = L.content('Bromic と Platinum', '制御', '制御は2027年第1四半期に日本へ');
    s.addNotes('Bromic のヒーターは必ず制御機器とセットで計画します。Affinity Smart-Heat コントローラーと Bromic Smart-Heat アプリは2027年第1四半期に日本導入予定です。オン・オフまたは調光のコントローラーで、1、2、5チャンネル。1台のヒーターに1チャンネルが基本で、チャンネルごとに専用回路。アプリでゾーン、スケジュール、タイマーを設定できます。音声アシスタントやホームシステムとの連携は、日本での対応を導入時にご案内します。Wi-Fi とアプリの機能には対応する Affinity コントローラーが必要です（別売）。電気設備の基準で手元開閉器が求められる場合は、電気工事士が設けます。手元スイッチや壁スイッチだけで運用する計画はおすすめしません。導入前に設計する案件は、制御機器の位置と回路を図面に確保しておいてください。[[VERIFY: Affinity channel ratings at 200 V in Japan, integrations available in Japan, and the control for any Platinum installed before Affinity arrives — Japan sales and Product team]]');
    pic(s, 'w-affinity-dimmer-5ch', M, 1.9, 2.9, 4.0, 'contain');
    cap(s, 'Affinity Dimmer、5チャンネル', M, 5.95, 2.9, { fontSize: 10, h: 0.25 });
    [['controller-dimmer', 'オン・オフ、または調光', '1、2、5チャンネル。1台に1チャンネル、チャンネルごとに専用回路。'], ['zones', 'ゾーン', '使っている所だけを暖める。'],
      ['app', 'Bromic Smart-Heat アプリ', 'ゾーン、スケジュール、タイマー。'], ['schedule', '2027年第1四半期', '日本導入予定。それまでの案件は制御の位置と回路を図面に確保。']].forEach(([ic, h, b], i) => {
      const x = 3.85, y = 1.9 + i * 1.02;
      icon(s, ic, x, y + 0.14, 0.5);
      block(s, x + 0.7, y, 4.2, h, b, { ls: 17, lh: 0.4, bh: 0.55, bs: 12 });
    });
    cap(s, 'Wi-Fi とアプリの機能には対応する Affinity コントローラーが必要（別売）。', 3.85, 6.1, 4.9, { h: 0.5, fontSize: 10 });
    bleed(s, APP_PHOTO, 8.95);
  }

  {
    const s = L.content('Bromic と Platinum', '設計サービス', '図面を送ってください。ヒートマップをお返しします');
    s.addNotes(`Bromic の設計サービスでは、写真、平面図、図面からヒーターを選び、配置し、暖房範囲を描きます。Revit と CAD のデータも用意しています。演習のテラスを Platinum で計画すると、同じ計算で Platinum 4,500 W（暖房面積 約${m2(143)} m²）が7台。2〜3台ずつのゾーンに分け、Affinity 調光コントローラーと Bromic Smart-Heat アプリで運転します。日本仕様の定格で台数が変わる場合があるので、最終的な台数は設計サービスで確認します。お問い合わせは講師（2枚目のスライドの連絡先）まで。[[VERIFY: the Japan contact for the design service, and the Platinum count at the Japanese rating — Japan sales]]`);
    H1(s, '写真や図面からヒーター計画を作成。Revit と CAD のデータ、技術チームによるサポート。', { x: M, y: 1.95, w: 6.4, h: 1.3, fontSize: 17 });
    rect(s, M, 3.4, 6.4, 2.35, HEX.WASH, { name: 'action-box' });
    kick(s, '演習のテラスを Platinum で', M + 0.35, 3.6, 5.8);
    H1(s, 'Platinum 4,500 W × 7台', { x: M + 0.35, y: 4.0, w: 5.8, h: 0.55, fontSize: 22 });
    T(s, `1台あたり暖房面積 約${m2(143)} m²（米国の公表値）。日本仕様の定格で最終確認。`, { x: M + 0.35, y: 4.6, w: 5.8, h: 0.6, fontSize: 12.5, color: HEX.INK });
    T(s, 'Affinity 調光コントローラーと Bromic Smart-Heat アプリで運転', { x: M + 0.35, y: 5.25, w: 5.8, h: 0.35, fontSize: 12.5, bold: true, color: HEX.INK });
    rule(s, M, 6.1, 6.4, HEX.INK);
    T(s, 'bromic.com  ·  お問い合わせは講師まで', { x: M, y: 6.2, w: 6.4, h: 0.4, fontSize: 14, bold: true, color: HEX.INK, valign: 'middle' });
    pic(s, 'w-platinum-electric-javiers-crystal-cove-newpo', 7.4, 1.95, W - M - 7.4, 4.75);
  }

  L.statement({ section: 'まとめ', kicker: 'ありがとうございました', line: '質疑応答', img: 'w-platinum-electric-del-friscos-century-city-2',
    notes: '質疑応答です。方法に関する質問、製品に関する質問、どちらでもどうぞ。日本での登録機種、定格、制御の導入時期など、確認が必要な点は持ち帰って回答してください。' });

  await L.finish('Bromic-JA-Evolution-Of-Outdoor-Heating');
})().catch((e) => { console.error(e); process.exit(1); });
