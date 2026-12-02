// About Bromic: the shared company section for the lunch and learns (owner, 2 Dec 2026: "the about Bromic section in all
// lunch and learns is too weak... learn from attached decks and also the website and create a kickass section of about
// Bromic for overall AIA and for Japanese deck... the partner program should be omitted as that is for builders only").
// Facts from Bromic's own Builder Pitch Deck (10/01/2026: who we are, locations, 50+ countries, awards, architects, where
// Bromic wins, service by project stage), the earlier lunch and learn (Evolution of Outdoor Heating), bromic.com (Lloyd's
// Register, design service) and data/product-facts.json. No partner program, no trade pricing, no builder logos, no wall
// switch, no competitor named. Award and press badges and architects' marks are as Bromic uses them in that deck
// (decks/training/img/bromic-about/).
// [[VERIFY: 45+ years, 50+ countries, HQ and production locations, award years (Red Dot 2019, Good Housekeeping Home Reno
//   Awards 2027) and the architects' marks cleared for external use — Marketing]]
const path = require('path');
const IMG = (f) => path.join(__dirname, 'img', 'bromic-about', f);

const TXT = {
  en: {
    who: { k: 'Who We Are', t: 'Bromic: Australian Design, Built For The Outdoors',
      lead: 'A multinational that designs, manufactures and distributes premium outdoor heating, refrigeration and plumbing and gas products. From humble beginnings in Australia more than 45 years ago, to trade customers and homeowners in more than 50 countries.',
      stats: [['45+', 'Years, from a start in Australia'], ['50+', 'Countries with Bromic heat'], ['3', 'Heating HQs: Irvine, Sydney, Lisbon'], ['1', 'Design and development centre, Sydney']],
      pillars: [['Superior Design', 'Architectural integration, timeless aesthetics, purpose-driven form'], ['Innovation', 'Iconic products, meticulously crafted, smart control systems'], ['Precision', 'Built to last, unrivalled performance, directional heat'], ['Experience', 'Connected convenience, curated environments, effortless ownership']],
      notes: 'Who Bromic is, in one breath: Bromic Group designs, manufactures and distributes premium products in three fields: outdoor heating, refrigeration, and plumbing and gas. It began in Australia more than 45 years ago and now serves trade customers and homeowners in more than 50 countries. Heating is run from three headquarters, Irvine in California for the world, Sydney for Asia Pacific (also the Group headquarters) and Lisbon for Europe, and every product is designed in Bromic\'s design and development centre in Sydney. The four words on the slide are how Bromic describes itself: superior design, innovation, precision and experience. Source: Bromic Builder Pitch Deck, 2026. [[VERIFY: 45+ years and 50+ countries for external use — Marketing]]' },
    map: { k: 'A Global Presence', t: 'Designed In Sydney, Heating 50+ Countries',
      rows: [['Group and APAC HQ', 'Sydney, Australia'], ['Heating Global HQ', 'Irvine, California'], ['Heating Europe HQ', 'Lisbon, Portugal'], ['Design and development', 'Sydney, Australia'], ['Production', 'Italy · Taiwan · Thailand']],
      cap: 'Countries with Bromic heat, from the Builder Pitch Deck, 2026.',
      notes: 'The map shows where Bromic heat is installed: more than 50 countries, with the strongest markets in North America, Australia and Europe. Three heating headquarters keep sales, specification and service local: Irvine for North America and the global heating business, Sydney for Asia Pacific, Lisbon for Europe. Design and development sit in Sydney; production is in Italy, Taiwan and Thailand. For an architect this means one specification travels: the same heater, the same documents and the same controls for a project in California, London or Sydney. [[VERIFY: production locations for external use — Marketing]]' },
    awards: { k: 'Recognised', t: 'Awarded For Design, Chosen By Homeowners',
      list: [['award-red-dot-2019.png', 'Red Dot Design Award', 'Winner, 2019'], ['award-good-design-eclipse.png', 'Good Design Award', 'Eclipse'], ['award-good-housekeeping-2027.png', 'Good Housekeeping', 'Home Reno Awards winner, 2027'], ['award-bbqguys-best.jpg', 'BBQGuys', 'The Best of the Best'], ['press-dwell.png', 'Dwell', 'As seen in']],
      quote: '"Took the guesswork out of it. Having complimentary design services was unexpected and so helpful in selecting our outdoor heater."', by: 'A Bromic homeowner, five-star review',
      notes: 'Recognition from design juries, editors and owners. Red Dot Design Award winner, 2019. Good Design Award for Eclipse. Good Housekeeping Home Reno Awards winner. BBQGuys "Best of the Best". Featured in Dwell. And the owner\'s view: a five-star review that thanks the complimentary design service, which is the point of the next slides. Sources: Bromic Builder Pitch Deck, 2026 (awards and testimonials). [[VERIFY: award names, products and years before external use — Marketing]]' },
    spec: { k: 'Specified By The Best', t: 'Chosen By Leading Practices And Hotels',
      archLabel: 'Specified by architects and designers including',
      projects: [['w-intercontinental-la-downtown-spire-73-sunset', 'InterContinental', 'Los Angeles'], ['w-mandarin-oriental-hotel-london-eclipse-elect', 'Mandarin Oriental', 'London'], ['w-platinum-marine-ritz-carlton-evrima-jack-har-2', 'Ritz-Carlton Evrima', 'At sea, a yacht'], ['w-platinum-gas-sheraton-carlsbad-ca-usa', 'Sheraton Resort', 'Carlsbad'], ['w-23-03-12-bromic-heating-hyatt-dehradun-85', 'Hyatt Regency', 'Dehradun']],
      notes: 'Who specifies Bromic: architecture and interior practices including Gensler, KPF, Perkins&Will, Rockwell Group and Woods Bagot. And where it is installed: five signature projects from Bromic\'s published case studies. The InterContinental in downtown Los Angeles, with Tungsten Electric on its terrace; the Mandarin Oriental in London, with Eclipse pendants; the Ritz-Carlton yacht Evrima, with Platinum Electric Marine on its decks; the Sheraton resort in Carlsbad, California, with Platinum Gas; and the Hyatt Regency in Dehradun, India. Sources: Bromic Builder Pitch Deck, 2026 (architects); bromic.com case studies (projects). [[VERIFY: the architects\' marks are cleared for use in external presentations — Marketing]]' },
    lead: { k: 'Where Bromic Leads', t: 'What Sets Bromic Apart',
      cards: [['design-style', 'Design', 'Platinum and Eclipse are the architectural benchmark. Tungsten Select adds colours and fascias.'], ['recess-kit', 'Low-clearance recessing', 'A dual fan-ventilated kit recesses in a 7.5 in cavity and runs continuously.'], ['coastal', 'Coastal and marine', 'A 316 stainless range: Tungsten Coastal and Platinum Marine, Lloyd\'s Register approved.'], ['gas', 'Gas and electric', 'One family across electric, gas and portable, so one specification covers every space.'], ['app', 'Smart-Heat controls', 'Affinity controllers and the Bromic app: zones, scenes, schedules, 1% dimming.'], ['heater-freestanding', 'Freestanding', 'Eclipse and Tungsten freestanding for spaces with no structure to mount to.']],
      notes: 'Six things that set Bromic apart, each one something the architect can draw. Design: Platinum and Eclipse are the slimmest, most architectural heaters in the category, and Tungsten Select adds colours and fascias. Low-clearance recessing: the dual fan-ventilated low-clearance kit recesses in a 7.5 inch cavity and is made to run continuously; some recessed heaters on the market recommend a cool-down after four hours of use. Coastal and marine: a full 316 stainless range, Tungsten Coastal and Platinum Electric Marine, the first outdoor heater series approved by Lloyd\'s Register for vessels. Gas and electric: one family across electric, gas and portable. Smart-Heat controls: Affinity controllers and the Bromic Smart-Heat app with zones, scenes with on and off times, schedules and dimming in 1% steps. Freestanding: Eclipse and Tungsten freestanding where there is nothing to mount to. Every heater is specified with its controls. Sources: Bromic Builder Pitch Deck, 2026; bromic.com (Lloyd\'s Register); product facts. No competitor is named in this course.' },
    support: { k: 'How We Support You', t: 'From First Sketch To Handover',
      stages: [['Concept', ['Lunch and learns and product training', 'White papers and case studies', 'Material for your client meetings']], ['Specification', ['Complimentary heating design and heat maps', 'Revit, BIM and CAD files', 'Three-part specification and spec guide']], ['Procurement', ['One point of contact for your project', 'Help with lead times, warranty and procurement', 'A vetted network of installers']], ['Handover', ['Project management with your M&E and contractor', 'Commissioning and installation support', 'A dedicated technical support team']]],
      notes: 'How Bromic works with a design team, stage by stage. Concept: lunch and learns like this one, product training, white papers and case studies, and material to take into client meetings. Specification: the complimentary heating design service lays out heaters and coverage from your plans or photos, with Revit, BIM and CAD files and a three-part specification. Procurement: one point of contact, help with lead times, warranty and procurement, and a vetted network of installers. Handover: a project management team that works with your mechanical and electrical engineers and the contractor, installation and commissioning support, and a dedicated technical support team after handover. Source: Bromic Builder Pitch Deck, 2026, and the commercial presentation.' },
  },
  ja: {
    who: { k: 'Bromic について', t: 'オーストラリア生まれ、屋外のためのデザイン',
      lead: '屋外暖房、業務用冷蔵、給排水・ガス機器を設計・製造・販売する多国籍企業。45年以上前にオーストラリアで生まれ、いまでは50か国以上の事業者と住まい手に届いています。',
      stats: [['45+', '年。オーストラリアから始まった歴史'], ['50+', 'か国で Bromic の暖房が稼働'], ['3', '暖房の拠点：米国・豪州・欧州'], ['1', 'デザイン・開発センター（シドニー）']],
      pillars: [['デザイン', '建築に溶け込み、時代を超え、目的から生まれる形'], ['イノベーション', '象徴的な製品、緻密なつくり、スマートな制御'], ['精度', '長く使える品質、確かな性能、狙った方向への熱'], ['体験', 'つながる便利さ、整えられた空間、手間のいらない所有']],
      notes: 'Bromic Group は、屋外暖房、業務用冷蔵、給排水・ガス機器の3つの分野で、高品質な製品を設計・製造・販売しています。45年以上前にオーストラリアで創業し、いまでは50か国以上で使われています。暖房事業は、世界と北米を担うカリフォルニア州アーバイン、アジア太平洋を担うシドニー（グループ本社）、欧州を担うリスボンの3拠点。すべての製品はシドニーのデザイン・開発センターで設計しています。スライドの4つの言葉は、Bromic が自らを表す言葉です。出典：Bromic Builder Pitch Deck（2026年）。[[VERIFY: 45+ years and 50+ countries for external use — Marketing]]' },
    map: { k: '世界での展開', t: 'シドニーで設計し、50か国以上を暖める',
      rows: [['グループ本社・アジア太平洋', 'オーストラリア・シドニー'], ['暖房事業のグローバル本社', '米国カリフォルニア州アーバイン'], ['欧州の暖房拠点', 'ポルトガル・リスボン'], ['製品デザイン・開発', 'オーストラリア・シドニー'], ['生産', 'イタリア、台湾、タイ']],
      cap: 'Bromic の暖房が使われている国（Builder Pitch Deck、2026年）。',
      notes: '地図は Bromic の暖房が設置されている国を示しています。50か国以上で、北米、オーストラリア、欧州が中心です。3つの暖房拠点が、営業、仕様書、サービスを各地域で支えます。設計と開発はシドニー、生産はイタリア、台湾、タイ。設計者にとっては、同じヒーター、同じ資料、同じ制御で、世界中のプロジェクトに同じ仕様を使えるということです。[[VERIFY: production locations for external use — Marketing]]' },
    awards: { k: '受賞と評価', t: 'デザインで評価され、住まい手に選ばれる',
      list: [['award-red-dot-2019.png', 'レッド・ドット・デザイン賞', '2019年 受賞'], ['award-good-design-eclipse.png', 'グッドデザイン・アワード', 'Eclipse'], ['award-good-housekeeping-2027.png', 'Good Housekeeping', 'Home Reno Awards 2027 受賞'], ['award-bbqguys-best.jpg', 'BBQGuys', 'The Best of the Best'], ['press-dwell.png', 'Dwell', '誌面で紹介']],
      quote: '「迷う必要がありませんでした。無料の設計サービスは思いがけず、ヒーター選びにとても役立ちました。」', by: 'Bromic を選んだ住まい手の五つ星レビュー',
      notes: 'デザインの審査員、編集者、そして住まい手からの評価です。レッド・ドット・デザイン賞（2019年）、Eclipse のグッドデザイン・アワード、Good Housekeeping の Home Reno Awards、BBQGuys の「Best of the Best」、Dwell 誌での紹介。そして住まい手の声：無料の設計サービスへの感謝。これが後半でご紹介するサポートの中心です。出典：Bromic Builder Pitch Deck（2026年）。[[VERIFY: award names, products and years before external use — Marketing]]' },
    spec: { k: '採用実績', t: '世界の設計事務所とホテルが選ぶ',
      archLabel: '採用している設計事務所（一部）',
      projects: [['w-platinum-marine-ritz-carlton-evrima-jack-har-2', 'Ritz-Carlton Evrima', '洋上のヨット'], ['w-platinum-electric-javiers-crystal-cove-newpo', 'Javier\'s Crystal Cove', 'ニューポートビーチ'], ['w-lilymu-parramattasquare-sydney-platinumelect-2', 'Lilymu', 'シドニー'], ['w-platinum-electric-del-friscos-century-city-2', 'Del Frisco\'s', 'センチュリーシティ'], ['w-louvered-pergola-with-recessed-platinum-elec', '住宅のパーゴラ', '米国']],
      notes: 'Bromic を採用している設計事務所には、Gensler、KPF、Perkins&Will、Rockwell Group、Woods Bagot などがあります。写真はすべて、日本で展開している Platinum の採用事例です：Ritz-Carlton のヨット Evrima（Platinum Electric Marine）、ニューポートビーチのレストラン Javier\'s、シドニーのレストラン Lilymu、センチュリーシティの Del Frisco\'s、ルーバー屋根の住宅パーゴラ。出典：Bromic Builder Pitch Deck（2026年、設計事務所）、bromic.com の事例。[[VERIFY: the architects\' marks are cleared for use in external presentations; Platinum Marine availability in Japan — Marketing and Japan sales]]' },
    lead: { k: 'Platinum の強み', t: 'Platinum が選ばれる理由',
      cards: [['design-style', '建築的なデザイン', '薄型のガラスセラミックパネル、黒または白。光はほとんど目立たない。'], ['recess-kit', '低天井の埋め込み', '専用キットで天井にフラッシュ埋め込み。上部の空間は180 mmから。'], ['radiant-heat', '中波長の放射熱', '空気ではなく人を暖め、風の影響を受けにくい。むらのない暖かさ。'], ['coastal', '耐食性', '304ステンレスのシャーシ。海辺向けの Marine は316ステンレス。'], ['app', 'Smart-Heat 制御', 'Affinity とアプリ：ゾーン、シーン、スケジュール、1%刻みの調光（2027年第1四半期）。'], ['plan', '設計サービス', '図面や写真からヒートマップ。Revit、BIM、CAD のデータ。']],
      notes: 'Platinum が選ばれる6つの理由。建築的なデザイン：薄型のガラスセラミックパネルで、黒または白、光はほとんど目立ちません。低天井の埋め込み：専用キットで天井にフラッシュで埋め込め、上部の空間は約180 mmから。中波長の放射熱：空気ではなく人を暖め、風に流されにくい。耐食性：304ステンレスのシャーシ、海辺向けの Platinum Electric Marine は316ステンレス（Lloyd\'s Register 認定）。Smart-Heat 制御：Affinity コントローラーと Bromic Smart-Heat アプリでゾーン、オン・オフ時刻付きのシーン、スケジュール、1%刻みの調光（日本導入は2027年第1四半期予定）。設計サービス：図面や写真からヒートマップを作成。ヒーターは必ず制御とセットで計画します。[[VERIFY: Platinum Marine availability in Japan; recess kit details for the Japanese models — Japan sales]]' },
    support: { k: '設計者へのサポート', t: '最初のスケッチから引き渡しまで',
      stages: [['構想', ['勉強会と製品トレーニング', 'ホワイトペーパーと事例集', '施主との打ち合わせ用の資料']], ['設計・仕様', ['無料の暖房設計とヒートマップ', 'Revit、BIM、CAD のデータ', '仕様書と仕様ガイド']], ['調達', ['プロジェクトごとの窓口', '納期、保証、調達のサポート', '施工店のネットワーク（確認中）']], ['引き渡し', ['設備設計者・施工者との調整', '施工と試運転のサポート', '技術サポートチーム']]],
      notes: 'プロジェクトの段階ごとのサポートです。構想：このような勉強会、製品トレーニング、ホワイトペーパーと事例集、施主との打ち合わせ用の資料。設計・仕様：無料の暖房設計サービスが、図面や写真からヒーターの配置と暖房範囲を描きます。Revit、BIM、CAD のデータと仕様書も。調達：プロジェクトごとの窓口、納期・保証・調達のサポート。引き渡し：設備設計者や施工者との調整、施工と試運転のサポート、引き渡し後の技術サポート。日本での体制（窓口、施工店ネットワーク）は担当者にご確認ください。[[VERIFY: what of this support runs in Japan, and the Japanese contact and installer network — Japan sales]]' },
  },
};

const ARCH = ['arch-gensler.png', 'arch-kpf.jpg', 'arch-perkins-will.png', 'arch-rockwell.jpg', 'arch-woods-bagot.png'];

// ctx: { L, pres, section } ; returns builders so each deck can place slides where it wants
module.exports = function about(ctx, lang = 'en') {
  const { L, section } = ctx; const { T, H1, HEX, W, M, rule, num, icon, pic } = L; const S = L.pres.shapes; const X = TXT[lang];
  const ja = lang === 'ja';
  const rect = (s, x, y, w, h, color, name = 'shape') => s.addShape(S.RECTANGLE, { x, y, w, h, fill: { color }, line: { color, width: 0 }, objectName: name });
  const kick = (s, t, x, y, w, o = {}) => T(s, ja ? t : t.toUpperCase(), { x, y, w, h: 0.28, fontSize: ja ? 10 : 9.5, bold: true, color: HEX.FLAME, charSpacing: ja ? 2 : 3, ...o });

  const who = () => {
    const s = L.content(section, X.who.k, X.who.t, X.who.notes);
    pic(s, ja ? 'w-mountain-view-retreat-platinum-electric-rece' : 'w-kion-sui-madrid-spain-tungsten-electric-5', 7.85, 1.85, W - M - 7.85, 3.15, 'cover', 'photo');
    T(s, X.who.lead, { x: M, y: 1.9, w: 6.8, h: 1.35, fontSize: ja ? 14 : 15, color: HEX.INK });
    X.who.stats.forEach(([f, l], i) => {
      const x = M + i * 1.75;
      rule(s, x, 3.4, 1.6, HEX.INK);
      H1(s, f, { x, y: 3.48, w: 1.6, h: 0.75, fontSize: 40, color: HEX.FLAME });
      T(s, l, { x, y: 4.25, w: 1.6, h: 0.75, fontSize: ja ? 10.5 : 11 });
    });
    rect(s, 0, 5.2, W, 1.65, HEX.INK, 'ink-band');
    const pw = (W - 2 * M - 3 * 0.3) / 4;
    X.who.pillars.forEach(([h, b], i) => {
      const x = M + i * (pw + 0.3);
      rule(s, x, 5.42, pw, HEX.FLAME, 1.5);
      H1(s, h, { x, y: 5.52, w: pw, h: 0.45, fontSize: 19, color: HEX.WHITE });
      T(s, b, { x, y: 6.0, w: pw, h: 0.7, fontSize: ja ? 11 : 12, color: 'D9D6D2' });
    });
    return s;
  };

  const map = () => {
    const s = L.content(section, X.map.k, X.map.t, X.map.notes);
    pic(s, IMG('map-50-countries.jpg'), M, 1.85, 8.1, 4.6, 'contain', 'map');
    T(s, X.map.cap, { x: M, y: 6.5, w: 8.1, h: 0.25, fontSize: 9.5, color: HEX.STEEL });
    const rx = 9.0, rw = W - M - rx;
    X.map.rows.forEach(([k, v], i) => {
      const y = 1.95 + i * 0.95;
      rule(s, rx, y, rw, i === 0 ? HEX.FLAME : HEX.INK, i === 0 ? 1.5 : 0.75);
      kick(s, k, rx, y + 0.1, rw, { color: i === 4 ? HEX.STEEL : HEX.FLAME, h: 0.3 });
      H1(s, v, { x: rx, y: y + 0.42, w: rw, h: 0.45, fontSize: ja ? 15 : 17 });
    });
    return s;
  };

  const awards = () => {
    const s = L.content(section, X.awards.k, X.awards.t, X.awards.notes);
    const cw = (W - 2 * M - 4 * 0.25) / 5;
    X.awards.list.forEach(([f, h, b], i) => {
      const x = M + i * (cw + 0.25);
      rect(s, x, 1.9, cw, 2.2, 'F5F5F4', 'badge-panel');
      pic(s, IMG(f), x + 0.15, 2.0, cw - 0.3, 2.0, 'contain', 'badge');
      rule(s, x, 4.25, cw, HEX.INK);
      H1(s, h, { x, y: 4.33, w: cw, h: 0.62, fontSize: ja ? 12.5 : 15.5 });
      T(s, b, { x, y: 4.98, w: cw, h: 0.45, fontSize: 11.5 });
    });
    rect(s, M, 5.55, 0.05, 1.15, HEX.FLAME, 'flame-bar');
    T(s, X.awards.quote, { x: M + 0.3, y: 5.5, w: 9.4, h: 0.95, fontSize: ja ? 16 : 19, fontFace: L.HF, color: HEX.INK, valign: 'middle' });
    T(s, X.awards.by, { x: M + 0.3, y: 6.42, w: 9.4, h: 0.3, fontSize: 11, color: HEX.STEEL });
    s.addText('★★★★★', { x: 10.6, y: 5.6, w: 2.1, h: 0.5, fontSize: 22, color: HEX.FLAME, align: 'right', margin: 0, isTextBox: true, fontFace: L.BF });
    return s;
  };

  const spec = () => {
    const s = L.content(section, X.spec.k, X.spec.t, X.spec.notes);
    kick(s, X.spec.archLabel, M, 1.9, 12, { color: HEX.STEEL });
    const lw = (W - 2 * M - 4 * 0.35) / 5;
    ARCH.forEach((f, i) => pic(s, IMG(f), M + i * (lw + 0.35), 2.25, lw, 0.75, 'contain', 'architect-mark'));
    rule(s, M, 3.2, W - 2 * M, HEX.INK);
    const pw = (W - 2 * M - 4 * 0.2) / 5;
    X.spec.projects.forEach(([img, h, c], i) => {
      const x = M + i * (pw + 0.2);
      pic(s, img, x, 3.4, pw, 2.5);
      H1(s, h, { x, y: 5.98, w: pw, h: 0.42, fontSize: ja ? 13 : 15 });
      T(s, c, { x, y: 6.4, w: pw, h: 0.3, fontSize: 11, color: HEX.STEEL });
    });
    return s;
  };

  const lead = () => {
    const s = L.content(section, X.lead.k, X.lead.t, X.lead.notes);
    const cw = (W - 2 * M - 2 * 0.35) / 3, ch = 2.35;
    X.lead.cards.forEach(([ic, h, b], i) => {
      const x = M + (i % 3) * (cw + 0.35), y = 1.9 + Math.floor(i / 3) * ch;
      rule(s, x, y, cw, i === 1 ? HEX.FLAME : HEX.INK, i === 1 ? 1.5 : 0.75);
      icon(s, ic, x, y + 0.18, 0.55);
      num(s, i + 1, x + cw - 0.6, y + 0.12, { size: 16, h: 0.35, w: 0.6, t: { align: 'right' } });
      H1(s, h, { x, y: y + 0.85, w: cw, h: 0.45, fontSize: 19 });
      T(s, b, { x, y: y + 1.32, w: cw - 0.1, h: 0.85, fontSize: ja ? 12.5 : 13.5 });
    });
    return s;
  };

  const support = () => {
    const s = L.content(section, X.support.k, X.support.t, X.support.notes);
    const cw = (W - 2 * M - 3 * 0.25) / 4;
    // a flame line through the four stages, a dot at each
    s.addShape(S.LINE, { x: M, y: 2.25, w: W - 2 * M, h: 0, line: { color: HEX.FLAME, width: 1.5 }, objectName: 'stage-line' });
    X.support.stages.forEach(([h, items], i) => {
      const x = M + i * (cw + 0.25);
      s.addShape(S.OVAL, { x: x, y: 2.13, w: 0.24, h: 0.24, fill: { color: HEX.FLAME }, line: { color: HEX.WHITE, width: 2 }, objectName: 'stage-dot' });
      num(s, i + 1, x, 2.55, { size: 30, h: 0.6, w: 1 });
      H1(s, h, { x, y: 3.15, w: cw, h: 0.5, fontSize: 22 });
      items.forEach((t, k) => {
        const y = 3.85 + k * 0.82;
        rule(s, x, y, cw, 'C9C9C6', 0.5);
        T(s, t, { x, y: y + 0.1, w: cw - 0.05, h: 0.68, fontSize: ja ? 12.5 : 13.5, color: HEX.INK });
      });
    });
    return s;
  };

  return { who, map, awards, spec, lead, support };
};
