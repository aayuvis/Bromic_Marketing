/* Bromic Content Hub — vanilla JS, hash routing, state → HTML string. Data: window.HUB (built by scripts/build.mjs). */
(() => {
  'use strict';
  const H = window.HUB;
  const $ = (s, el = document) => el.querySelector(s);
  const view = $('#view');
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const AUD = H.matrix.audiences, STG = H.matrix.stages;
  const AK = Object.keys(AUD), SK = Object.keys(STG);
  const TYPES = H.types;
  const IMG = Object.fromEntries(H.images.map((i) => [i.id, i]));
  const ITEM = Object.fromEntries(H.items.map((i) => [i.id, i]));
  // ---------- decisions lock (owner, 21 Nov 2026: "it should lock in where it is unless moved") ----------
  // An approve or reject is kept in this browser the moment it is clicked and shown everywhere, until the published data carries
  // it (then the entry is dropped). Keys: item:<id> -> { s }, img:<id> -> { s, n, sent }.
  const DEC_K = 'bromic-hub-decisions-v1';
  const dec = (() => { try { return JSON.parse(localStorage.getItem(DEC_K) || '{}') || {}; } catch { return {}; } })();
  const decSave = () => { try { localStorage.setItem(DEC_K, JSON.stringify(dec)); } catch {} };
  const imgOf = (id) => (H.review || []).find((r) => r.id === id);
  for (const [k, d] of Object.entries(dec)) {
    const i = k.indexOf(':'), kind = k.slice(0, i), id = k.slice(i + 1), t = kind === 'item' ? ITEM[id] : kind === 'img' ? imgOf(id) : null;
    if (!t || !d) { delete dec[k]; continue; }
    if (t.status === d.s && (kind !== 'img' || d.n == null || (t.note || '') === d.n)) { delete dec[k]; continue; }  // live now
    if (kind === 'item' || d.sent) { t.status = d.s; if (kind === 'img' && d.n != null) t.note = d.n; }
  }
  decSave();
  const ASSET = Object.fromEntries(H.assets.map((a) => [a.id, a]));
  const CELL = Object.fromEntries(H.matrix.cells.map((c) => [c.id, c]));
  const STATUSES = ['draft', 'in-review', 'approved', 'rejected', 'published'];
  const GATED_TYPES = ['gated-guide', 'spec-kit', 'sales-kit'];

  const ic = {
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v10H9l-5 4z"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12"/><path d="M16 8V4H4v12h4"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="M12 4v12M6 10l6 6 6-6M4 20h16"/></svg>',
    print: '<svg viewBox="0 0 24 24"><path d="M7 9V3h10v6M7 17H4v-8h16v8h-3M7 14h10v7H7z"/></svg>',
    ext: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>',
    pen: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/></svg>',
  };

  const img = (id, cls = '', thumb = true) => {
    const im = IMG[id];
    if (!im) return `<div class="${cls}" aria-hidden="true"></div>`;
    return `<img src="${thumb ? im.thumb : im.file}" alt="${esc(im.alt)}" loading="lazy" class="${cls}">`;
  };
  const audChips = (it) => it.audience.map((a) => `<span class="chip">${esc(a)}</span>`).join('');
  const stgChips = (it) => it.stage.map((s) => `<span class="chip">${esc(STG[s]?.name || s)}</span>`).join('');
  const isGated = (it) => it.gated || GATED_TYPES.includes(it.type);
  // Reviewed vs not reviewed (owner, 29 Nov 2026): computed by scripts/build.mjs on every record (`reviewed`, `review_basis`).
  const rvBadge = (o, cls = '') => !o || typeof o.reviewed !== 'boolean' ? '' : `<span class="rvb ${o.reviewed ? 'rvb-ok' : 'rvb-no'}${cls ? ' ' + cls : ''}" title="${esc(o.review_basis || '')}">${o.reviewed ? 'Reviewed' : 'Not Reviewed'}</span>`;
  const rvOf = (k, id) => (((H.rv || {})[k]) || {})[id];
  const rvMatch = (o, want) => !want || (want === 'yes') === !!(o && o.reviewed);
  const rvCount = (list) => list.filter((o) => o && o.reviewed === false).length;
  const itemsFor = (pred) => H.items.filter(pred);
  const unverified = (it) => it.sources.filter((s) => !s.verified).length;

  // ---------- regions and languages (data/regions.json, templates/regionalisation.md) ----------
  const RG = H.regions || { regions: [], default: 'us', languages: { en: 'English' } };
  const REGION = Object.fromEntries(RG.regions.map((r) => [r.id, r]));
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const qp = new URLSearchParams(location.search);
  // The Hub is US English, imperial, everywhere (owner, 29 Nov 2026: "we just need translation capability to select a piece of
  // content and translate into a language or into metric units"). The interface never changes language; one piece of content
  // can be read in Dutch or German (content/i18n, already metric) or in metric English, from its own control and its own URL
  // (#/item/<id>?lang=de, #/item/<id>?units=metric). Nothing is remembered between pages.
  const region = 'us', lang = 'en';
  let cLang = 'en', cMetric = false;          // the content shown on this page only
  const LANG_REGION = { de: 'de', nl: 'benelux' };
  const R = () => REGION[LANG_REGION[cLang] || region];
  // Keep each item's English, then lay a translation over it in place so every view shows the chosen language.
  const EN_KEYS = ['title', 'summary', 'dek', 'meta_description', 'cta', 'html', 'blocks', 'markdown', 'file', 'verifies', 'faq', 'words'];
  for (const it of H.items) { it._en = Object.fromEntries(EN_KEYS.map((k) => [k, it[k]])); it.lang = 'en'; }
  // Lay one item's translation over its English; every other item stays English.
  function applyLang(id, l) {
    const T = (window.HUB_TR || {})[l] || {};
    for (const it of H.items) {
      if (it.lang !== 'en' || it.tr) { Object.assign(it, it._en); it.lang = 'en'; it.tr = null; }
      const t = l !== 'en' && it.id === id && T[it.id];
      if (t) { for (const k of EN_KEYS) if (t[k] != null && t[k] !== '') it[k] = t[k]; it.lang = l; it.tr = { status: t.status, reviewer: t.native_reviewer }; }
    }
  }
  function loadLang(l) {
    if (l === 'en' || (window.HUB_TR || {})[l]) return Promise.resolve();
    return new Promise((res) => { const sc = document.createElement('script'); sc.src = `data-${l}.js?v=${encodeURIComponent((H.commit || 'dev') + '-' + Date.parse(H.built).toString(36))}`; sc.onload = res; sc.onerror = res; document.head.appendChild(sc); });
  }
  // The content's own control: Language (English and each translation it has) and, for English, Units.
  const LANG_NAME = { en: 'English', nl: 'Nederlands', de: 'Deutsch' };
  const hasUnits = (it) => { const t = (it._en.html || '').replace(/<[^>]+>/g, ' '); return UNIT_RULES.some(([re]) => { re.lastIndex = 0; const m = re.test(t); re.lastIndex = 0; return m; }); };
  function contentBar(base, langs, units) {
    const q = (l, u) => base + (l !== 'en' ? '?lang=' + l : u ? '?units=metric' : '');
    const seg = (label, opts) => `<span class="cx-g" role="group" aria-label="${label}"><span class="cx-l">${label}</span>${opts.map(([t, h, on]) => `<a href="${h}" class="cx-o" aria-current="${on ? 'true' : 'false'}" ${on ? '' : 'rel="alternate"'}>${esc(t)}</a>`).join('')}</span>`;
    return `<div class="cx" data-noconv>${langs.length > 1 ? seg('Language', langs.map((l) => [LANG_NAME[l] || l.toUpperCase(), q(l, cLang === 'en' && cMetric), cLang === l])) : ''}
      ${cLang === 'en' && units ? seg('Units', [['Imperial', q('en', false), !cMetric], ['Metric', q('en', true), cMetric]]) : cLang !== 'en' ? `<span class="cx-g"><span class="cx-l">Units</span><span class="cx-o" aria-current="true">Metric</span></span>` : ''}</div>`;
  }
  // English pages outside the US: units converted on the page (US imperial master). Canada shows both.
  const CV = RG.conversions || {};
  const nf = (x, d) => Number(x).toLocaleString(cLang === 'de' ? 'de-DE' : cLang === 'nl' ? 'nl-NL' : 'en-US', { maximumFractionDigits: d, minimumFractionDigits: 0 });
  const rnd = (x) => (Math.abs(x) >= 10 ? nf(Math.round(x), 0) : nf(Math.round(x * 10) / 10, 1));
  const N = (t) => Number(String(t).replace(/,/g, ''));
  const UNIT_RULES = [
    [/(\d[\d,]*(?:\.\d+)?)\s?[–-]\s?(\d[\d,]*(?:\.\d+)?)\s?(?:ft²|sq\.?\s?ft\.?|square feet)/g, (m, a, b) => `${rnd(N(a) * CV.ft2_to_m2)}–${rnd(N(b) * CV.ft2_to_m2)} m²`],
    [/(\d[\d,]*(?:\.\d+)?)\s?(?:ft²|sq\.?\s?ft\.?|square feet|square foot)/g, (m, a) => `${rnd(N(a) * CV.ft2_to_m2)} m²`],
    [/(\d+(?:\.\d+)?)\s?(?:'|ft|feet)?\s?[×x]\s?(\d+(?:\.\d+)?)\s?(?:ft|feet|')(?![²\w])/g, (m, a, b) => `${rnd(N(a) * CV.ft_to_m)} × ${rnd(N(b) * CV.ft_to_m)} m`],
    [/(\d+(?:\.\d+)?)\s?(?:ft|feet|foot)\b(?!²)/g, (m, a) => `${rnd(N(a) * CV.ft_to_m)} m`],
    [/(\d+(?:\.\d+)?)\s?(?:in\.|inches|inch)(?!\w)/g, (m, a) => `${nf(Math.round(N(a) * CV.in_to_mm), 0)} mm`],
    [/(-?\d+)\s?[–-]\s?(-?\d+)\s?°F/g, (m, a, b) => `${nf(Math.round((N(a) - 32) * 5 / 9), 0)}–${nf(Math.round((N(b) - 32) * 5 / 9), 0)}°C`],
    [/(-?\d+(?:\.\d+)?)\s?°F/g, (m, a) => `${nf(Math.round((N(a) - 32) * 5 / 9), 0)}°C`],
    [/(\d[\d,]*(?:\.\d+)?)\s?(?:BTU\/hr|BTU\/h|Btu\/h|Btu\/hr|BTUs?|Btu)(?!\w)/g, (m, a) => `${rnd(N(a) * CV.btu_h_to_kw)} kW`],
    [/(\d[\d,]*(?:\.\d+)?)\s?(?:US gal|gallons?|gal)(?!\w)/g, (m, a) => `${rnd(N(a) * CV.gal_us_to_l)} L`],
    [/(\d[\d,]*(?:\.\d+)?)\s?(?:lb|lbs|pounds?)(?!\w)/g, (m, a) => `${rnd(N(a) * CV.lb_to_kg)} kg`],
  ];
  function convertText(t) {
    // Each match is parked behind a token so a later rule never converts it again (ranges, Canada's brackets).
    const parked = []; let out = t;
    for (const [re, fn] of UNIT_RULES) out = out.replace(re, (...a) => { const v = fn(...a); parked.push(R().dual ? `${v} (${a[0]})` : v); return `\u0000${parked.length - 1}\u0000`; });
    return out.replace(/\u0000(\d+)\u0000/g, (m, i) => parked[+i]);
  }
  function regionalise(root) {
    if (!root || !cMetric) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.parentElement.closest('script,style,textarea,input,code,.ed-ta,[data-noconv]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    for (const n of nodes) { const v = convertText(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
  }
  function regionPanel(it) {
    const r = R(), site = (r.sites && r.sites[lang]) || r.site;
    if (cLang === 'en') return '';   // only beside a translation: its local codes, mains, installer and Bromic site
    const tr = it.lang !== 'en', lang = cLang;
    return `<div class="panel region-panel"><h4>${esc(STR('For'))} ${esc(STR(r.name))}</h4>
      ${tr ? `<p class="rp-note">${esc(STR('Machine translation, native review pending.'))}</p>` : lang !== 'en' ? `<p class="rp-note">${esc(STR('Not translated yet: shown in English.'))}</p>` : ''}
      <dl class="kv">
        <dt>${esc(STR('Units'))}</dt><dd>${r.units === 'metric' ? (tr ? esc(STR('Metric')) : esc(STR('Metric, converted from the US original'))) + (r.dual ? ' ' + esc(STR('(imperial in brackets)')) : '') : 'Imperial'}</dd>
        <dt>${esc(STR('Mains'))}</dt><dd>${esc(r.voltage)}</dd>
        <dt>${esc(STR('Electrical'))}</dt><dd>${esc(r.electrical_code)}</dd>
        <dt>${esc(STR('Gas'))}</dt><dd>${esc(r.gas_code)}</dd>
        <dt>${esc(STR('Installer'))}</dt><dd>${esc(r.installer)}; ${esc(r.authority)}</dd>
        <dt>${esc(STR('Bromic'))}</dt><dd><a href="${esc(site)}" target="_blank" rel="noopener">${esc(site.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a></dd>
      </dl>
      ${!tr ? `<p class="rp-note">${esc(STR('Prices, statistics and code references in the text are US figures unless stated. Use local prices and codes.'))}</p>` : ''}
      ${r.verify ? `<p class="rp-note vcount">${esc(r.verify.replace(/^\[\[VERIFY:\s*|\]\]$/g, ''))}</p>` : ''}</div>`;
  }


  // Interface words. English is the key; German and Dutch are drafts for native review like the content.
  const UI = {
    de: {
      'Overview': 'Übersicht', 'Library': 'Bibliothek', 'Blog': 'Blog', 'Downloads': 'Downloads', 'Journey': 'Customer Journey', 'Backlog': 'Backlog', 'Tools': 'Tools',
      'Case studies': 'Referenzen', 'Images': 'Bilder', 'Sources': 'Quellen', 'bromic.com': 'bromic.com', 'Review': 'Review',
      'Search content, keywords, sources': 'Inhalte, Stichwörter, Quellen suchen',
      'Bromic Content Hub': 'Bromic Content Hub', 'Extend The Moment': 'Den Moment verlängern',
      'HERO': 'Alle Bromic-Inhalte, die Terrassenheizung früher ins Projekt bringen: in die Planung des Architekten, die Vorverkabelung des Bauunternehmers und das erste Budget des Bauherrn. Finden Sie sie nach Zielgruppe, nach Phase der Entscheidung oder nach Bedarf.',
      'Start': 'Start', 'Assets': 'Inhalte', 'To do': 'Aufgaben', 'Find something to share': 'Inhalte zum Teilen finden', 'Approve and chase': 'Freigeben und nachfassen', 'Get a case study': 'Fallstudie finden', 'Find an image': 'Bild finden', 'This week': 'Diese Woche', 'Ready For Your Review': 'Bereit zur Prüfung', 'ready to read and approve': 'bereit zum Lesen und Freigeben', 'waiting on a fact or a call': 'warten auf eine Angabe oder einen Anruf', 'approved, ready for 454 Creative': 'freigegeben, bereit für 454 Creative', 'PDFs ready to share': 'PDFs zum Teilen',
      'Who it is for': 'Für wen', 'Where they are': 'Wo sie stehen', 'What you need': 'Was Sie brauchen',
      '01 · Who it is for': '01 · Für wen', 'Made For Everyone Who Shapes The Outdoors': 'Für alle, die Außenräume gestalten',
      'Homeowners, architects, builders and hospitality operators each find stories and guides written for the way they work.': 'Hausbesitzer, Architekten, Bauunternehmen und Gastronomen finden Geschichten und Ratgeber, die zu ihrer Arbeit passen.',
      '02 · Where they are': '02 · Wo sie stehen', 'From First Sketch To First Warm Evening': 'Von der ersten Skizze bis zum ersten warmen Abend',
      'Inspiration when the space is still an idea, and precise guidance as it comes to life.': 'Inspiration, solange der Raum noch eine Idee ist, und präzise Beratung, wenn er Gestalt annimmt.',
      '03 · What you need': '03 · Was Sie brauchen', 'Everything You Need To Tell The Story': 'Alles, um die Geschichte zu erzählen',
      'Start here': 'Hier beginnen', 'Signature Pieces': 'Unsere Highlights', 'For the content team': 'Für das Content-Team',
      'See the full map: every audience at every stage, with the question each piece answers': 'Die ganze Übersicht: jede Zielgruppe in jeder Phase, mit der Frage, die jeder Inhalt beantwortet',
      'Read and answer': 'Lesen und Antworten', 'Download': 'Herunterladen', 'Try a tool': 'Tool nutzen', 'Prove it': 'Belegen',
      'NEED_READ': 'Artikel, Antworten und Blogbeiträge, die gefunden und von KI-Suchen zitiert werden.',
      'NEED_DL': 'Reports, Planungshandbücher und Spec Kits, jeweils als fertiges PDF hinter einem Formular.',
      'NEED_TOOL': 'Rechner, die aus einem Besuch einen Kontakt machen: Dimensionierung, Fünfjahreskosten, Umsatz.',
      'NEED_PROVE': 'Referenzprojekte nach Projekttyp und die Bromic-Bildbibliothek.',
      'pieces': 'Inhalte', 'All': 'Alle', 'for': 'für',
      'For': 'Für', 'Machine translation, native review pending.': 'Maschinelle Übersetzung, muttersprachliche Prüfung ausstehend.',
      'Not translated yet: shown in English.': 'Noch nicht übersetzt: auf Englisch angezeigt.',
      'Units': 'Einheiten', 'Metric': 'Metrisch', 'Metric, converted from the US original': 'Metrisch, aus dem US-Original umgerechnet', '(imperial in brackets)': '(imperial in Klammern)',
      'Mains': 'Netz', 'Electrical': 'Elektro', 'Gas': 'Gas', 'Installer': 'Installation', 'Bromic': 'Bromic',
      'Prices, statistics and code references in the text are US figures unless stated. Use local prices and codes.': 'Preise, Statistiken und Normen im Text sind US-Angaben, sofern nicht anders vermerkt. Verwenden Sie lokale Preise und Normen.',
      'Edit this page': 'Seite bearbeiten', 'Download the PDF': 'PDF herunterladen', 'Open the tool': 'Tool öffnen', 'Details': 'Details', 'Related': 'Verwandte Inhalte', 'Give feedback': 'Feedback geben',
      'Homeowners': 'Bauherren und Hausbesitzer', 'Architects and designers': 'Architekten und Planer', 'Builders and installers': 'Bauunternehmer und Installateure', 'Restaurant and hotel operators': 'Gastronomie und Hotellerie',
      'JOB_RES': 'Wollen einen warmen, schönen Außenraum und eine klare Antwort: wie viele Heizstrahler, was sie kosten, wie sie aussehen.',
      'JOB_ARC': 'Brauchen Datenblätter, Abstände, Heizflächen und Details, die direkt in die Planung passen.',
      'JOB_BLD': 'Brauchen die richtige Vorverkabelung im Rohbau, Preisstufen zum Upselling und Montagen, die die Abnahme beim ersten Mal bestehen.',
      'JOB_COM': 'Brauchen volle Terrassen in der Übergangszeit und eine Amortisationsrechnung, die der Eigentümer unterschreibt.',
      'STG_AW': 'Terrassenheizung auf den Plan bringen, bevor der Entwurf steht.', 'STG_CO': 'Elektrisch oder Gas, wie viele, was es kostet, beantworten und den Kontakt gewinnen.',
      'STG_IN': 'Die Details für die Entscheidung liefern: Datenblätter, Layouts, Budgets.', 'STG_PP': 'Die letzten Risiken ausräumen: Normen, Vorverkabelung, Lieferzeiten, Genehmigungen.',
      'STG_BY': 'Gut einrichten und Käufer zu Referenzen machen.',
      'Germany': 'Deutschland', 'United Kingdom': 'Vereinigtes Königreich', 'United States': 'USA', 'Australia': 'Australien', 'New Zealand': 'Neuseeland', 'Canada': 'Kanada', 'Belgium, Netherlands, Luxembourg': 'Benelux',
    },
    nl: {
      'Overview': 'Overzicht', 'Library': 'Bibliotheek', 'Blog': 'Blog', 'Downloads': 'Downloads', 'Journey': 'Klantreis', 'Backlog': 'Backlog', 'Tools': 'Tools',
      'Case studies': 'Referenties', 'Images': 'Beelden', 'Sources': 'Bronnen', 'bromic.com': 'bromic.com', 'Review': 'Review',
      'Search content, keywords, sources': 'Zoek content, trefwoorden, bronnen',
      'Bromic Content Hub': 'Bromic Content Hub', 'Extend The Moment': 'Verleng het moment',
      'HERO': 'Alle Bromic-content die buitenverwarming eerder in het project brengt: in de tekening van de architect, de voorbekabeling van de aannemer en het eerste budget van de huiseigenaar. Zoek op doelgroep, op fase van de beslissing of op wat je nodig hebt.',
      'Start': 'Start', 'Assets': 'Content', 'To do': 'Te doen', 'Find something to share': 'Iets vinden om te delen', 'Approve and chase': 'Goedkeuren en navragen', 'Get a case study': 'Een case study vinden', 'Find an image': 'Een beeld vinden', 'This week': 'Deze week', 'Ready For Your Review': 'Klaar voor uw beoordeling', 'ready to read and approve': 'klaar om te lezen en goed te keuren', 'waiting on a fact or a call': 'wacht op een gegeven of een telefoontje', 'approved, ready for 454 Creative': 'goedgekeurd, klaar voor 454 Creative', 'PDFs ready to share': "pdf's klaar om te delen",
      'Who it is for': 'Voor wie', 'Where they are': 'Waar ze staan', 'What you need': 'Wat je nodig hebt',
      '01 · Who it is for': '01 · Voor wie', 'Made For Everyone Who Shapes The Outdoors': 'Voor iedereen die buitenruimtes vormgeeft',
      'Homeowners, architects, builders and hospitality operators each find stories and guides written for the way they work.': 'Huiseigenaren, architecten, bouwers en horecaondernemers vinden verhalen en gidsen die passen bij hun werk.',
      '02 · Where they are': '02 · Waar ze staan', 'From First Sketch To First Warm Evening': 'Van eerste schets tot eerste warme avond',
      'Inspiration when the space is still an idea, and precise guidance as it comes to life.': 'Inspiratie zolang de ruimte nog een idee is, en heldere begeleiding wanneer ze vorm krijgt.',
      '03 · What you need': '03 · Wat je nodig hebt', 'Everything You Need To Tell The Story': 'Alles om het verhaal te vertellen',
      'Start here': 'Begin hier', 'Signature Pieces': 'Onze hoogtepunten', 'For the content team': 'Voor het contentteam',
      'See the full map: every audience at every stage, with the question each piece answers': 'Bekijk het volledige overzicht: elke doelgroep in elke fase, met de vraag die elk stuk beantwoordt',
      'Read and answer': 'Lezen en antwoorden', 'Download': 'Downloaden', 'Try a tool': 'Probeer een tool', 'Prove it': 'Bewijs het',
      'NEED_READ': 'Artikelen, antwoorden en blogs die gevonden en door AI-zoekmachines geciteerd worden.',
      'NEED_DL': 'Rapporten, planningsgidsen en spec kits, elk als afgewerkte pdf achter een formulier.',
      'NEED_TOOL': 'Rekentools die van een bezoek een lead maken: dimensionering, vijfjaarskosten, omzet.',
      'NEED_PROVE': 'Referentieprojecten per projecttype en de Bromic-beeldbibliotheek.',
      'pieces': 'stukken', 'All': 'Alle', 'for': 'voor',
      'For': 'Voor', 'Machine translation, native review pending.': 'Machinevertaling, controle door moedertaalspreker volgt.',
      'Not translated yet: shown in English.': 'Nog niet vertaald: in het Engels getoond.',
      'Units': 'Eenheden', 'Metric': 'Metrisch', 'Metric, converted from the US original': 'Metrisch, omgerekend uit het Amerikaanse origineel', '(imperial in brackets)': '(imperiaal tussen haakjes)',
      'Mains': 'Net', 'Electrical': 'Elektra', 'Gas': 'Gas', 'Installer': 'Installatie', 'Bromic': 'Bromic',
      'Prices, statistics and code references in the text are US figures unless stated. Use local prices and codes.': 'Prijzen, statistieken en normen in de tekst zijn Amerikaanse gegevens, tenzij anders vermeld. Gebruik lokale prijzen en normen.',
      'Edit this page': 'Pagina bewerken', 'Download the PDF': 'Pdf downloaden', 'Open the tool': 'Tool openen', 'Details': 'Details', 'Related': 'Gerelateerd', 'Give feedback': 'Feedback geven',
      'Homeowners': 'Huiseigenaren', 'Architects and designers': 'Architecten en ontwerpers', 'Builders and installers': 'Aannemers en installateurs', 'Restaurant and hotel operators': 'Horeca en hotels',
      'JOB_RES': 'Willen een warme, mooie buitenruimte en een helder antwoord: hoeveel verwarmers, wat ze kosten en hoe ze eruitzien.',
      'JOB_ARC': 'Hebben specificaties, afstanden, verwarmd oppervlak en details nodig die direct in de tekening passen.',
      'JOB_BLD': 'Hebben de juiste voorbekabeling in de ruwbouw nodig, prijsniveaus om op te verkopen en installaties die in één keer worden goedgekeurd.',
      'JOB_COM': 'Willen volle terrassen in het tussenseizoen en een terugverdienberekening die de eigenaar tekent.',
      'STG_AW': 'Buitenverwarming op de tekening krijgen voordat het ontwerp vastligt.', 'STG_CO': 'Elektrisch of gas, hoeveel en wat het kost beantwoorden, en de lead winnen.',
      'STG_IN': 'De details voor de keuze leveren: specificaties, indelingen, budgetten.', 'STG_PP': 'De laatste risico’s wegnemen: normen, voorbekabeling, levertijden, vergunningen.',
      'STG_BY': 'Goed instellen, en kopers referenties maken.',
      'Belgium, Netherlands, Luxembourg': 'Nederland', 'Germany': 'Duitsland', 'United Kingdom': 'Verenigd Koninkrijk', 'United States': 'Verenigde Staten', 'Australia': 'Australië', 'New Zealand': 'Nieuw-Zeeland', 'Canada': 'Canada',
    },
  };
  const STR = (k) => (UI[lang] && UI[lang][k]) || ({ HERO: '', NEED_READ: '', NEED_DL: '', NEED_TOOL: '', NEED_PROVE: '' }[k] ?? k);
  function chromeText() {
    document.querySelectorAll('.tabs a[data-tab]').forEach((a) => { const n = a.querySelector('.tab-n'); a.dataset.en ||= a.firstChild.textContent; a.firstChild.textContent = STR(a.dataset.en); if (n) a.append(n); });
    document.querySelectorAll('.tabs .mega > summary').forEach((s) => { const a = s.querySelector('.mh-link') || s; a.dataset.en ||= a.textContent; a.textContent = STR(a.dataset.en); });
    const q = $('#q'); if (q) { q.dataset.en ||= q.placeholder; q.placeholder = STR(q.dataset.en); }
  }

  // A translated page downloads its translated PDF (pdf/<lang>/<id>.pdf, built by scripts/pdf.mjs from data-<lang>.js).
  const VG = Object.fromEntries((HUB.vguides || []).map((g) => [g.item, g]));  // items whose PDF is the designed guide
  const DZ = (HUB.designed || {}).items || {}, DZC = (HUB.designed || {}).cases || {};  // designed editions in the agreed themes
  const pdfHref = (it) => (VG[it.id] && !(it.tr && it.lang !== 'en') ? `${VG[it.id].dir}/${VG[it.id].file}.pdf` : DZ[it.id] && !(it.tr && it.lang !== 'en') ? DZ[it.id].href : it.tr && it.lang !== 'en' ? `pdf/${it.lang}/${encodeURIComponent(it.id)}.pdf` : `pdf/${encodeURIComponent(it.id)}.pdf`);

  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1800); }
  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); toast(msg); }
    catch { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast(msg); }
  }
  const FRAMED = !!window.HUB_FRAME;  // inside an embedded preview: downloads and print are blocked, so copy instead
  if (FRAMED) document.documentElement.classList.add('framed');
  function download(name, text, type = 'text/html') {
    if (FRAMED) { copy(text, 'Copied (downloads are blocked here)'); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 500);
  }

  function card(it) {
    const hero = it.hero || (it.type === 'tool' ? 't-009-025' : '');
    const v = it.verifies.length;
    return `<a class="card" href="#/item/${esc(it.id)}">
      <div class="ph-img">${img(hero)}${isGated(it) ? `<span class="lock">${ic.lock}GATED${hasPdf(it) ? ' · PDF' : ''}</span>` : ''}</div>
      <div class="body">
        <span class="label">${esc(TYPES[it.type] || it.type)} · ${esc(it.id)}</span>${it.origin === 'web-search' ? `<span class="prov prov-web-search" style="margin-left:6px">Web find${it.completeness === 'partial' ? ' · partial' : ''}</span>` : ''}
        <h3>${esc(it.title)}</h3>
        ${it.summary ? `<p>${esc(it.summary)}</p>` : ''}
        <div class="chips">${audChips(it)}${stgChips(it)}</div>
        <div class="meta"><span class="status ${esc(it.status)}">${esc(it.status.replace('-', ' '))}${rvBadge(it)}</span>
          <span>${it.words ? it.words.toLocaleString() + ' words' : ''}${v ? ` · <span class="vcount">${v} to verify</span>` : ''}</span></div>
      </div></a>`;
  }

  // ---------- matrix ----------
  function matrixGrid(active) {
    let h = `<div class="mx-wrap"><div class="matrix" role="grid" aria-label="Content by audience and lifecycle stage"><div class="mx-h"><span class="label">Audience</span></div>`;
    for (const s of SK) h += `<div class="mx-h"><span class="label">${esc(STG[s].name)}</span><small>${esc(STG[s].funnel)}</small></div>`;
    for (const a of AK) {
      h += `<div class="mx-h mx-a"><b>${esc(AUD[a].name.split(' (')[0])}</b><small>${esc(AUD[a].persona)}</small></div>`;
      for (const s of SK) {
        const id = `${a}-${s}`, c = CELL[id];
        const its = itemsFor((i) => i.audience.includes(a) && i.stage.includes(s));
        const dots = its.slice(0, 14).map((i) => `<i class="dot ${i.type === 'article' ? 'article' : i.type === 'kb' ? 'kb' : i.type === 'tool' ? 'tool' : isGated(i) ? 'gated' : 'other'}" title="${esc(i.title)}"></i>`).join('');
        h += `<a class="mx-c heat-${Math.min(its.length, 3)}${active === id ? ' on' : ''}" href="#/journey/${id}" role="gridcell" aria-label="${esc(AUD[a].name)}, ${esc(STG[s].name)}: ${its.length} items">
          <span class="n">${its.length}<small>items</small></span>
          <span class="dots">${dots}</span>
          ${c ? `<span class="pain">${esc(c.pain_point)}</span>` : ''}</a>`;
      }
    }
    return h + `</div></div><div class="legend"><span><i class="dot article"></i>Article</span><span><i class="dot kb"></i>Knowledge base</span><span><i class="dot gated"></i>Gated asset</span><span><i class="dot tool"></i>Tool</span><span><i class="dot other"></i>Other</span></div>`;
  }

  // ---------- views ----------
  // ---------- front page: purpose, then three ways in (who, where, what), then the flagships; the team's numbers last ----------
  const AUD_FRONT = {
    RES: { img: 'l-010-071', short: 'Homeowners', job: 'Want a warm, good-looking outdoor room, and a straight answer on how many heaters, what they cost and how they look.' },
    ARC: { img: 'l-010-075', short: 'Architects and designers', job: 'Need specs, clearances, coverage and details that drop into a drawing set, so heating is designed in from the start.' },
    BLD: { img: 'g-rough-in', short: 'Builders and installers', job: 'Need the pre-wire right at rough-in, pricing tiers to sell up, and installs that pass inspection first time.' },
    COM: { img: 'p-003-006', short: 'Restaurant and hotel operators', job: 'Need full patios in the shoulder season and a payback case the owner will sign.' },
  };
  const STG_FRONT = {
    AW: 'Put outdoor heating on the plan before the design is fixed.',
    CO: 'Answer electric or gas, how many and what it costs, and earn the lead.',
    IN: 'Give the specifics to choose: specs, layouts, budgets.',
    PP: 'Remove the last risks: codes, pre-wire, lead times, approvals.',
    BY: 'Set it up well, and turn buyers into references.',
  };
  const SUPERSEDED = new Set((HUB.trends && HUB.trends.supersedes) || []);  // retired 2026 trend report ids (deleted 10 Dec 2026): old links redirect to #/trends
  const FLAGSHIP = ['A02-homeowner', 'A02-pro', 'A03', 'A21', 'A11'];
  const rankFront = (i) => (i.type === 'tool' ? 0 : isGated(i) ? 1 : i.type === 'article' ? 2 : i.type === 'kb' ? 3 : 4);
  const shortTitle = (t) => t.split(/[:—]/)[0].trim();

  // ---------- home: the command centre (owner, 29 Nov 2026: "make the UI cool as the Bizzing apps … for adults") ----------
  // A bento of live modules, each with one job: today and the next thing to do, the review pipeline, the workspaces,
  // what changed this week, a fact of the day with its source, and the Outdoor Room explorer. Every number is counted here.
  const icon = (name, cls = 'bi') => (HUB.iconSvg && HUB.iconSvg[name] ? `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke-linecap="square" stroke-linejoin="miter">${HUB.iconSvg[name]}</svg>` : '');
  function tabIcons() { document.querySelectorAll('.tab-ic[data-ic]').forEach((el) => { el.innerHTML = icon(el.dataset.ic, 'ti'); }); }
  const dayOfYear = (d = new Date()) => Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
    // The Outdoor Room: Bromic's portfolio-by-space (data/product-marketing/*.json `portfolio`) on one real Bromic installation.
  const ROOM_IMG = 'w-240619-yorba-linda-ca-dc-64';
  const SPACES = [
    { id: 'pergola', name: 'Pergola', ic: 'pergola', x: 60, y: 13, pf: [['tungsten-electric-series-ii', 'Pergola'], ['eclipse', 'Pergola or large covered patio needing more output']], re: /pergola|louv/i },
    { id: 'porch', name: 'Porch And Soffit', ic: 'mount-ceiling', x: 21, y: 27, pf: [['platinum-electric', 'Porch or soffit with a shallow ceiling'], ['platinum-gas', 'Shallow ceiling where the heater should disappear']], re: /recess|soffit|flush|porch|clearance|ceiling/i },
    { id: 'kitchen', name: 'Outdoor Kitchen', ic: 'gas', x: 56, y: 50, pf: [['platinum-gas', 'Covered residential courtyard or outdoor kitchen with a gas line'], ['tungsten-gas', 'Residential covered patio with a gas line']], re: /kitchen|gas|covered patio/i },
    { id: 'bar', name: 'Bar', ic: 'restaurant', x: 68, y: 64, pf: [['tungsten-gas', 'Covered restaurant terrace or bar'], ['platinum-gas', 'Front-of-house restaurant terrace or rooftop bar']], re: /\bbar\b|restaurant|hospitality|roi|revenue/i },
    { id: 'lounge', name: 'Lounge', ic: 'lounge', x: 47, y: 81, pf: [['eclipse', 'Lounge with no roof'], ['tungsten-electric-series-ii', 'Lounging']], re: /lounge|freestanding|fire/i },
    { id: 'lawn', name: 'Pool Deck And Lawn', ic: 'pool', x: 88, y: 83, pf: [['tungsten-gas', 'Pool deck, lawn and open-air lounge'], ['platinum-electric', 'Open seating away from walls']], re: /pool|open|propane|freestanding|wind/i },
    { id: 'dining', name: 'Dining', ic: 'dining', pf: [['eclipse', 'Dining under a covered terrace'], ['platinum-electric', 'Design-forward covered terrace']], re: /dining|table|seat|restaurant/i },
    { id: 'rooftop', name: 'Rooftop And Café', ic: 'rooftop', pf: [['platinum-gas', 'Front-of-house restaurant terrace or rooftop bar'], ['eclipse', 'Sidewalk café under an awning']], re: /rooftop|café|cafe|wind|commercial/i },
  ];
  const PF = () => Object.fromEntries((H.pm || []).map((x) => [x.id, x.portfolio || []]));
  // Every heater is shown with its controls (hard rule 4); words as the articles have them.
  const ctrlFor = (p) => /Freestanding \(|Freestanding Gas/.test(p) && /Tungsten/.test(p) ? 'Controlled at the heater.'
    : /Eclipse/.test(p) ? 'Affinity Smart-Heat® Eclipse controller and the Bromic Smart-Heat app.'
    : /Gas/.test(p) ? 'Affinity Smart-Heat® On/Off controller and the Bromic Smart-Heat app.'
    : 'Affinity Smart-Heat® On/Off or Dimmer controller and the Bromic Smart-Heat app.';
  let roomSel = 'pergola';
  function roomPanel(id) {
    const s = SPACES.find((x) => x.id === id) || SPACES[0], pf = PF();
    const recs = s.pf.map(([pm, sp]) => (pf[pm] || []).find((e) => e.space === sp)).filter(Boolean)
      .filter((e, i, a) => a.findIndex((x) => x.product === e.product) === i);
    const clean = (t) => String(t || '').replace(/\s*\[\[VERIFY:[^\]]*\]\]/g, '');
    const prod = (t) => clean(t).split(/, Affinity/)[0];   // the controls get their own line
    const arts = H.items.filter((i) => ['article', 'kb'].includes(i.type) && s.re.test(i.title)).slice(0, 3);
    const papers = [...pdfList().filter((i) => s.re.test(i.title)).map((i) => [shortTitle(i.title), `#/item/${i.id}`]),
      ...(HUB.wpapers || []).filter((w) => s.re.test(w.title)).map((w) => [w.title, `${w.dir}/letter.html`])].slice(0, 2);
    const courses = ((HUB.training || {}).tracks || []).flatMap((t) => t.courses).filter((c) => c.ready && s.re.test(c.title + ' ' + (c.objectives || []).join(' '))).slice(0, 2);
    const cases = (CS.records || []).filter((r) => s.re.test((r.title || '') + ' ' + (r.summary || ''))).slice(0, 2);
    const li = (t, h, attrs = '') => `<li><a href="${h}"${attrs}>${esc(t)}</a></li>`;
    const group = (k, rows) => rows.length ? `<div class="rm-g"><span class="label">${k}</span><ul>${rows.join('')}</ul></div>` : '';
    const e = recs[0];
    const links = [...arts.slice(0, 2).map((i) => ['Article', shortTitle(i.title), `#/item/${i.id}`, '']), ...papers.slice(0, 1).map(([t, h]) => ['White paper', t, h, /\.html$/.test(h) ? ' target="_blank" rel="noopener"' : '']),
      ...courses.slice(0, 1).map((c) => ['Training', c.title, '#/training', c.slides ? ` data-deck="${esc(c.file)}" data-n="${c.slides}" data-title="${esc(c.title)}"` : '']), ...cases.slice(0, 1).map((r) => ['Case study', String(r.title).replace(/\s*[-–|]\s*Bromic.*$/i, ''), `#/cases/${encodeURIComponent(r.id)}`, ''])];
    return `<div class="rm-p-h">${icon(s.ic, 'bi lg')}<div><span class="bx-k">Space</span><h3 id="rm-h">${esc(s.name)}</h3></div></div>
      ${e ? `<div class="rm-rec">${IMG[e.image] ? `<span class="rm-rec-pic">${img(e.image)}</span>` : ''}<div><span class="label">Recommended</span><b>${esc(prod(e.product))}</b><p>${esc(clean(e.why))}</p></div></div>
      <p class="rm-ctrl">${icon('controller-dimmer', 'bi sm')}<span><b>Controls</b> ${esc(ctrlFor(e.product))} Wi-Fi and app control need compatible Affinity Smart-Heat® controls, sold separately.</span></p>` : ''}
      ${links.length ? `<div class="rm-g"><span class="label">In The Hub</span><ul>${links.map(([k, t, h, at]) => `<li><a href="${h}"${at}><small>${k}</small>${esc(t)}</a></li>`).join('')}</ul></div>` : ''}`;
  }
  function outdoorRoom() {
    const im = IMG[ROOM_IMG]; if (!im) return '';
    const pins = SPACES.filter((s) => s.x != null);
    const tab = (s) => `id="rm-t-${s.id}" role="tab" aria-selected="${roomSel === s.id}" aria-controls="rm-panel" data-room="${s.id}" tabindex="${roomSel === s.id ? 0 : -1}"`;
    return `<section class="fp-sec rm" aria-labelledby="rm-title">
      <div class="fp-h"><span class="fp-k">Explore</span><h2 id="rm-title">The Outdoor Room</h2>
        <p>Choose a space to see the heater Bromic recommends for it, its controls, and everything in the Hub that helps you sell it.</p></div>
      <div class="rm-grid">
        <div class="rm-stage"><div class="rm-pic"><img src="${im.file}" alt="${esc(im.alt)}" loading="lazy" width="${im.w}" height="${im.h}">
          <div class="rm-pins" role="tablist" aria-label="Spaces">${pins.map((s) => `<button type="button" class="rm-pin" style="left:${s.x}%;top:${s.y}%" ${tab(s)}><span class="rm-dot" aria-hidden="true"></span><span class="rm-lab">${esc(s.name)}</span></button>`).join('')}</div></div>
          <p class="rm-cap">Photo: a Bromic installation, Yorba Linda, California.</p></div>
        <div class="rm-p" id="rm-panel" role="tabpanel" aria-labelledby="rm-t-${roomSel}" aria-live="polite">${roomPanel(roomSel)}</div>
      </div></section>`;
  }
  function roomPick(id, focus) {
    roomSel = id;
    document.querySelectorAll('[role=tab][data-room]').forEach((b) => { const on = b.dataset.room === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    const p = $('#rm-panel'); if (p) { p.setAttribute('aria-labelledby', 'rm-t-' + id); p.innerHTML = roomPanel(id); p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); }
  }
  document.addEventListener('click', (e) => {
    const r = e.target.closest('[data-room]'); if (r) { roomPick(r.dataset.room); return; }
  });
  document.addEventListener('keydown', (e) => {
    const b = e.target.closest && e.target.closest('[data-room]'); if (!b || !['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault(); const ids = SPACES.filter((s) => s.x != null).map((s) => s.id), i = ids.indexOf(b.dataset.room);
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? ids.length - 1 : (i + (['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : -1) + ids.length) % ids.length;
    roomPick(ids[n], true);
  });

  function bento() {
    const live = H.items.filter((i) => shelfOf(i) !== 'internal');
    const ready = live.filter((i) => nextStep(i).k === 'approve' && i.status === 'draft');
    const chase = live.filter((i) => nextStep(i).k === 'chase');
    const go = live.filter((i) => nextStep(i).k === 'go');
    const imgPending = (HUB.review || []).filter((r) => r.status === 'pending');
    const now = new Date(), hr = now.getHours();
    const hello = hr < 12 ? 'Good Morning' : hr < 18 ? 'Good Afternoon' : 'Good Evening';
    const next = go.length ? { n: go.length, t: go.length === 1 ? 'Approved Piece Ready For 454 Creative' : 'Approved Pieces Ready For 454 Creative', h: '#/todo#go', b: 'Send To 454 Creative' }
      : ready.length ? { n: ready.length, t: ready.length === 1 ? 'Piece Ready To Read And Approve' : 'Pieces Ready To Read And Approve', h: '#/todo#approve', b: 'Start Reviewing' }
      : imgPending.length ? { n: imgPending.length, t: 'Images Waiting For Sign-Off', h: '#/approvals', b: 'Review Images' }
      : { n: chase.length, t: 'Pieces Waiting On A Fact', h: '#/todo#chase', b: 'See Open Facts' };
    const steps = [['Draft', live.filter((i) => i.status === 'draft').length, '#/todo'], ['Facts answered', ready.length, '#/todo#approve'], ['Approved', live.filter((i) => i.status === 'approved').length, '#/todo#go'], ['454 Creative', 0, '#/todo#go'], ['Live', live.filter((i) => i.status === 'published').length, '#/library?status=published']];
    const maxS = Math.max(1, ...steps.map((s) => s[1]));
    const done = live.filter((i) => ['approved', 'published'].includes(i.status)).length, pct = live.length ? done / live.length : 0;
    const C = 2 * Math.PI * 34;
    // five sections: a photo, a count, a progress line and one way in
    const arts = H.items.filter((i) => ['article', 'kb'].includes(i.type));
    const ok = (its) => its.filter((i) => ['approved', 'published'].includes(i.status)).length;
    const csItems = H.items.filter((i) => i.type === 'case-study');
    const papersN = pdfList().length + (HUB.wpapers || []).length + ((HUB.trends || {}).reports || []).length + (HUB.vguides || []).length;
    const trade = H.items.filter((i) => ['sales-kit', 'spec-kit'].includes(i.type));
    const awaitN = H.items.filter(awaiting).length;
    const ws = [
      { t: 'Knowledge', ic: 'idea', h: '#/knowledge', pic: img('l-010-070'), n: arts.length, u: 'articles and answers', p: [ok(arts), arts.length, 'approved'], nr: rvCount(arts) },
      { t: 'Downloads', ic: 'plan', h: '#/whitepapers', pic: img('t-001-000'), n: papersN, u: 'finished PDFs', p: null, nr: rvCount([...pdfList(), ...(HUB.wpapers || []), ...((HUB.trends || {}).reports || []), ...(HUB.vguides || [])]) },
      { t: 'Case Studies', ic: 'covered-patio', h: '#/cases', pic: img('l-016-131'), n: (CS.records || []).length, u: 'projects', p: [ok(csItems), csItems.length, 'drafts approved'], nr: rvCount(CS.records || []) },
      { t: 'Sales & Retail', ic: 'dealer', h: '#/retail', pic: img('l-001-000'), n: ((HUB.retail || {}).pages || []).length + trade.length, u: 'one-pagers and trade kits', p: null, extra: (HUB.retailKit || []).length ? `${HUB.retailKit.length} print-ready PDFs` : '', nr: rvCount([...((HUB.retail || {}).pages || []), ...(HUB.retailKit || []), ...trade]) },
      { t: 'Review', ic: 'check', h: '#/todo', pic: img('t2-select-black'), n: awaitN + imgPending.length, u: 'waiting for sign-off', p: null, extra: `${awaitN} pieces · ${imgPending.length} images` },
    ];
    const bar = (a, b) => `<span class="pbar" aria-hidden="true"><i style="--w:${b ? Math.round(100 * a / b) : 0}%"></i></span>`;
    const wsCard = (w) => `<a class="pc ws" href="${w.h}"><span class="pc-pic">${w.pic}</span>
      <span class="pc-b"><span class="pc-k">${icon(w.ic, 'bi sm')}${esc(w.t)}</span>
        <span class="pc-n"><b data-count="${w.n}">${w.n}</b> ${esc(w.u)}</span>
        ${w.p ? `${bar(w.p[0], w.p[1])}<span class="pc-s">${w.p[0]} of ${w.p[1]} ${esc(w.p[2])}</span>` : `<span class="pc-s">${esc(w.extra || '')}</span>`}
        ${w.nr ? `<span class="rvb rvb-no rvb-lt" title="AI-generated, not yet through the review process">${w.nr} Not Reviewed</span>` : ''}<span class="pc-go">Continue ${ic.arrow}</span></span></a>`;
    return `<section class="bento" aria-label="Needs you">
      <div class="bx bx-hello"><span class="bx-k">${esc(now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }))}</span>
        <h2>${hello}</h2>
        <a class="nx-big" href="${next.h}"><b data-count="${next.n}">${next.n}</b><span>${esc(next.t)}</span></a>
        <div class="bx-row"><a class="btn primary flame" href="${next.h}">${esc(next.b)} ${ic.arrow}</a></div>
        ${(H.reviewSummary || {}).notReviewedPieces ? `<a class="rv-line" href="#/library?review=no" title="Everything made with AI is marked Not Reviewed until it goes through the review process${H.reviewSummary.notReviewedImages ? `; ${H.reviewSummary.notReviewedImages} images too` : ''}"><span class="rvb rvb-no">Not Reviewed</span><span><b>${H.reviewSummary.notReviewedPieces}</b> pieces not yet reviewed</span></a>` : ''}</div>
      <div class="bx bx-pipe"><div class="bx-pipe-h"><div><span class="bx-k">Review Pipeline</span><h3>From Draft To bromic.com</h3></div>
        <svg class="ring" viewBox="0 0 80 80" role="img" aria-label="${Math.round(pct * 100)}% approved or live"><circle cx="40" cy="40" r="34" class="ring-bg"/><circle cx="40" cy="40" r="34" class="ring-fg" style="--c:${C.toFixed(1)};--o:${(C * (1 - pct)).toFixed(1)}"/><text x="40" y="45" text-anchor="middle">${Math.round(pct * 100)}%</text></svg></div>
        <ol class="pipe">${steps.map(([t, n, h]) => `<li><a href="${h}"><span class="pipe-t">${esc(t)}</span><span class="pbar" aria-hidden="true"><i style="--w:${Math.max(n ? 3 : 0, Math.round(100 * n / maxS))}%"></i></span><b data-count="${n}">${n}</b></a></li>`).join('')}</ol>
        <p class="bx-foot">${done} of ${live.length} pieces approved or live</p></div>
      </section>
      <section class="fp-sec ws-sec" aria-labelledby="ws-h"><div class="fp-h"><span class="fp-k">Sections</span><h2 id="ws-h">Pick Up Where You Left Off</h2></div>
        <div class="ws-grid ws5">${ws.map(wsCard).join('')}</div></section>`;
  }
  // Counters rise once, cards ease in as they arrive; nothing moves under reduced motion.
  function homeLife() {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || homeLife.done) return; homeLife.done = true;
    view.querySelectorAll('[data-count]').forEach((el) => {
      const to = +el.dataset.count; if (!(to > 1)) return; const t0 = performance.now(), dur = 900;
      const tick = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e); if (k < 1) requestAnimationFrame(tick); };
      el.textContent = '0'; requestAnimationFrame(tick);
    });
  }

  function home() {
    return `
    <div class="home-glow" aria-hidden="true"></div>
    <section class="hero fp-hero">${img('l-022-201', '', false)}
      <div class="hero-in"><span class="flame-rule"></span><span class="label">Bromic Content Hub</span>
        <h1>${esc(STR('Extend The Moment'))}</h1>
        <p>Every Bromic article, guide, calculator and case study in one place, with a clear next step for each.</p>
      </div>
    </section>
    ${bento()}

    <section class="fp-sec">
      <div class="fp-h"><span class="fp-k">${esc(STR('Start here'))}</span><h2>${esc(STR('Signature Pieces'))}</h2></div>
      <div class="wp-grid sig-grid">${signature()}</div>
      <p class="fp-note"><a href="#/whitepapers">All downloads ${ic.arrow}</a></p>
    </section>
    ${outdoorRoom()}`;
  }

  function linked(assetId) { return H.items.filter((i) => i.asset === assetId || i.id === assetId || i.id.startsWith(assetId + '-')); }

  // library state lives in the hash query
  // ---------- shelves, next steps and people: the brand manager's view of the library ----------
  // Every item sits on one shelf named for where it goes, and carries one next step in plain words.
  const INTERNAL = new Set(['R-BLOG-AUDIT', 'R-SEO-AEO', 'CS-TEMPLATE']);
  const SHELVES = [
    { id: 'web', name: 'Articles And Answers', use: 'Helpful, beautifully written answers to the questions people ask before they warm their outdoor space.', how: 'Publish on bromic.com', types: ['article', 'kb'] },
    { id: 'lead', name: 'Guides And Reports', use: 'Trend reports and planning guides worth signing up for, each ready as a finished PDF.', how: 'Put behind a form; share the PDF', types: ['report', 'gated-guide', 'stats-page'] },
    { id: 'trade', name: 'For Our Trade Partners', use: 'Everything our partners need, from builder programs and contractor guides to specification kits.', how: 'Hand to sales and the trade', types: ['sales-kit', 'spec-kit'] },
    { id: 'tools', name: 'Design Tools', use: 'Interactive tools that size a space, compare running costs and show what a warmer patio is worth.', how: 'Embed on bromic.com', types: ['tool'] },
    { id: 'proof', name: 'Project Stories', use: 'Real places, warmed by Bromic, told as stories your clients will recognise.', how: 'Complete, get consent, publish', types: ['case-study'] },
    { id: 'blog', name: 'The Bromic Blog', use: 'Fresh versions of the stories already on bromic.com/blog, each staying at its familiar address.', how: 'Replace the live post', types: ['blog'] },
    { id: 'internal', name: 'Behind The Scenes', use: 'Audits, outlines, corrections and templates for the content team. Not for sharing.', how: 'Read for context', types: [] },
  ];
  const SHELF = Object.fromEntries(SHELVES.map((x) => [x.id, x]));
  const shelfOf = (it) => (INTERNAL.has(it.id) || it.status === 'template' ? 'internal' : (SHELVES.find((x) => x.types.includes(it.type)) || SHELVES[0]).id);
  const PLAIN = { draft: 'Draft', 'in-review': 'With reviewer', approved: 'Approved', rejected: 'Rejected', published: 'Live', template: 'Template' };
  const personOf = (v) => {
    const seg = String(v).split(/ — /).pop().split(/\[\[|;/)[0];
    const n = seg.split(/[\/+]/).map((x) => x.trim()).find((x) => ROLES.has(x) || /^Bromic (AU|UK|EU|Benelux)/.test(x));
    return n || '';
  };
  const ROLES = new Set(Object.keys((H.roles && H.roles.roles) || {}).concat('454 Creative'));
  const people = (it) => [...new Set(it.verifies.map(personOf).filter(Boolean))];
  // One next step per item, from its status and what is still open.
  function nextStep(it) {
    const v = it.verifies.length, who = it.owner_review || 'the reviewer';
    if (shelfOf(it) === 'internal') return { k: 'info', t: 'For the content team', d: 'Working document; nothing to publish.', who: '' };
    if (it.status === 'published') return { k: 'done', t: 'Live', d: 'Keep it up to date.', who: '' };
    if (it.status === 'rejected') return { k: 'done', t: 'Rejected', d: 'Not going ahead. Move it back to review to reopen it.', who: '' };
    if (it.status === 'approved') return { k: 'go', t: 'Send to 454 Creative', d: 'Approved: lay out and publish.', who: '454 Creative' };
    if (it.completeness === 'partial') return { k: 'chase', t: 'Call the venue or installer', d: 'Partial case study: controls, photos and consent are missing.', who: who };
    if (v) { const ps = people(it); return { k: 'chase', t: `Answer ${v} open ${v === 1 ? 'fact' : 'facts'}`, d: ps.length ? 'Waiting on ' + ps.slice(0, 3).join(', ') + (ps.length > 3 ? ` and ${ps.length - 3} more` : '') : 'Facts marked to verify.', who: ps[0] || who }; }
    if (it.status === 'in-review') return { k: 'approve', t: 'Waiting for sign-off', d: `With ${who}.`, who };
    return { k: 'approve', t: 'Read and approve', d: `No open facts. ${who} signs off.`, who };
  }
  const NEXT_IC = { approve: '●', chase: '◐', go: '→', done: '✓', info: '·' };
  const nextBadge = (it) => { const n = nextStep(it); return `<span class="nx nx-${n.k}"><b>${esc(n.t)}</b>${n.d ? `<small>${esc(n.d)}</small>` : ''}</span>`; };
  function row(it) {
    const hero = it.hero || (it.type === 'tool' ? 't-009-025' : '');
    return `<a class="arow" href="#/item/${esc(it.id)}">
      <span class="arow-pic">${img(hero)}</span>
      <span class="arow-main"><span class="label">${esc(TYPES[it.type] || it.type)}${hasPdf(it) ? ' · PDF' : ''}${it.origin === 'web-search' ? ' · Web find' : ''}</span>${rvBadge(it)}
        <span class="arow-t">${esc(it.title)}</span>
        <span class="arow-for">For ${esc(it.audience.map((a) => (AUD_FRONT[a]?.short || AUD[a]?.name || a).toLowerCase()).join(', '))}</span></span>
      <span class="arow-st"><span class="status ${esc(it.status)}">${esc(PLAIN[it.status] || it.status)}</span></span>
      ${nextBadge(it)}</a>`;
  }
  // Where an item lives in the Hub's sections (owner, 10 Dec 2026: the shelves page is retired; each piece sits under its tab).
  const homeOf = (it) => shelfOf(it) === 'internal' ? ['Team', '#/team'] : it.type === 'blog' ? ['Knowledge · Blog', '#/knowledge/blog'] : it.type === 'tool' ? ['Knowledge · Design tools', '#/knowledge/tools']
    : ['article', 'kb'].includes(it.type) ? ['Knowledge', '#/knowledge'] : it.type === 'case-study' ? ['Case Studies', '#/cases'] : ['sales-kit', 'spec-kit'].includes(it.type) ? ['Sales & Retail', '#/retail'] : ['Downloads', '#/whitepapers'];

  // ---------- my to-do: what needs a person, grouped by what to do ----------
  function todo() {
    const me = store.get('bromic-hub-me') || '';
    const live = H.items.filter((i) => shelfOf(i) !== 'internal');
    const mine = (i) => !me || i.owner_review === me || people(i).includes(me) || (me === '454 Creative' && nextStep(i).k === 'go');
    const approve = live.filter((i) => nextStep(i).k === 'approve' && mine(i));
    const go = live.filter((i) => nextStep(i).k === 'go' && mine(i));
    const partial = live.filter((i) => i.completeness === 'partial' && mine(i));
    const chaseItems = live.filter((i) => i.verifies.length && i.completeness !== 'partial');
    const byPerson = {};
    for (const it of chaseItems) for (const v of it.verifies) { const p = personOf(v) || 'Not assigned'; if (me && p !== me && it.owner_review !== me) continue; ((byPerson[p] ||= {})[it.id] ||= []).push(v); }
    const everyone = [...new Set([...H.items.map((i) => i.owner_review).filter(Boolean).flatMap((o) => o.split(/ \+ /)), ...H.items.flatMap(people), '454 Creative'])].filter((x) => ROLES.has(x) || /^Bromic /.test(x)).filter((x) => !/VERIFY/.test(x)).sort();
    const steps = [['Draft', live.filter((i) => i.status === 'draft').length], ['Facts answered', live.filter((i) => i.status === 'draft' && nextStep(i).k === 'approve').length], ['Approved', live.filter((i) => i.status === 'approved').length], ['Laid out by 454 Creative', 0], ['Live on bromic.com', live.filter((i) => i.status === 'published').length]];
    const list = (its, empty) => (its.length ? `<div class="arows">${its.map(row).join('')}</div>` : `<div class="empty">${empty}</div>`);
    return `<div class="ph"><div><span class="label">Review</span><h1>${me ? 'Review: ' + esc(me) : 'Ready For Your Review'}</h1>
      <p>Once the open facts are answered and a draft is approved, 454 Creative brings it to life on bromic.com.</p></div>
      <label class="who-pick"><span class="label">Show the to-do for</span><select id="me"><option value="">Every team</option>${everyone.map((p) => `<option ${p === me ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></label></div>
      <div class="rv-clusters">${[['cs', 'Case Studies Awaiting Approval', live.filter((i) => i.type === 'case-study' && awaiting(i))], ['kb', 'Knowledge Articles Awaiting Approval', live.filter((i) => ['article', 'kb'].includes(i.type) && awaiting(i))]].map(([k, t, its]) => {
        const groups = k === 'cs' ? [['Ready to read', its.filter((i) => i.completeness !== 'partial' && !i.verifies.length)], ['Facts to confirm', its.filter((i) => i.completeness !== 'partial' && i.verifies.length)], ['Partial: call the venue', its.filter((i) => i.completeness === 'partial')]]
          : [['Ready to read', its.filter((i) => !i.verifies.length)], ['Facts to confirm', its.filter((i) => i.verifies.length)]];
        return `<section class="rv" id="rv-${k}"><div class="rv-h"><h2>${t}</h2><b>${its.length}</b></div>
          ${groups.filter(([, g]) => g.length).map(([g, gi], n) => `<details class="rv-g" ${n === 0 ? 'open' : ''}><summary>${esc(g)} <span>${gi.length}</span></summary><ul>${gi.map((i) => `<li><a href="#/item/${esc(i.id)}"><span>${esc(shortTitle(i.title))}</span><small>${esc(nextStep(i).t)}</small></a></li>`).join('')}</ul></details>`).join('') || '<p class="muted">Nothing waiting.</p>'}</section>`;
      }).join('')}</div>
      <ol class="flow">${steps.map(([t, n], k) => `<li><span class="flow-n">${k + 1}</span><b>${esc(t)}</b><span>${n}</span></li>`).join('')}</ol>
      <section class="todo-sec" id="approve"><div class="todo-h"><h2>Read and approve</h2><p>${approve.length} with no open facts. Open one, read it, and press <b>Approve</b> on the page.</p></div>${list(approve.slice(0, 40), 'Nothing waiting for approval.')}</section>
      <section class="todo-sec" id="go"><div class="todo-h"><h2>Approved: send to 454 Creative</h2><p>Approved drafts go to 454 Creative for layout, then WordPress.</p></div>${list(go, 'Nothing approved yet. Approve a draft above and it moves here.')}</section>
      <section class="todo-sec" id="chase"><div class="todo-h"><h2>Facts to answer</h2><p>Each draft stays a draft until these are answered. Grouped by the team that can answer them; send each team its list.</p></div>
        ${Object.entries(byPerson).sort((a, b) => Object.values(b[1]).flat().length - Object.values(a[1]).flat().length).map(([p, its]) => {
          const n = Object.values(its).flat().length;
          return `<details class="chase"><summary><b>${esc(p)}</b><span class="muted">${n} ${n === 1 ? 'question' : 'questions'} across ${Object.keys(its).length} ${Object.keys(its).length === 1 ? 'asset' : 'assets'}</span></summary>
            ${Object.entries(its).map(([id, vs]) => `<div class="chase-it"><a href="#/item/${esc(id)}">${esc(ITEM[id].title)}</a><ol>${vs.map((v) => `<li>${esc(v)}</li>`).join('')}</ol></div>`).join('')}
            <button class="btn" data-copy-chase="${esc(p)}">${ic.copy}Copy as an email</button></details>`;
        }).join('') || '<div class="empty">No open facts.</div>'}</section>
      <section class="todo-sec" id="partial"><div class="todo-h"><h2>Case studies to finish</h2><p>Found on the web; each needs a call to the venue or installer for controls, photos and consent.</p></div>${list(partial, 'None.')}</section>
      <section class="todo-sec" id="feedback"><div class="todo-h"><h2>Feedback</h2><p>Comments sent from any page. <a href="https://github.com/${REPO}/issues?q=%5BFeedback%5D" target="_blank" rel="noopener">All on GitHub ${ic.arrow}</a></p></div>
        <div class="panel" id="fb-all"><p class="muted" style="margin:0">Loading…</p></div></section>
      <section class="todo-sec" id="questions"><div class="todo-h"><h2>Open questions</h2><p>Facts and decisions logged for each team, from reviews/open-questions.</p></div>
        ${H.openQuestions.map((q) => `<details class="oq"><summary>${esc(q.name.replace(/-/g, ' '))}</summary>${q.html}</details>`).join('') || '<div class="empty">No open questions logged.</div>'}</section>`;
  }

  function parseQ() { const q = new URLSearchParams((location.hash.split('?')[1]) || ''); return { stage: q.get('stage') || '', aud: q.get('aud') || '', type: q.get('type') || '', status: q.get('status') || '', gated: q.get('gated') || '', shelf: q.get('shelf') || '', review: q.get('review') || '', view: q.get('view') || '', sort: q.get('sort') || 'journey' }; }
  function libHref(st) { const q = new URLSearchParams(); for (const [k, v] of Object.entries(st)) if (v && !(k === 'sort' && v === 'journey')) q.set(k, v); const s = q.toString(); return '#/library' + (s ? '?' + s : ''); }
  function match(it, st, skip) {
    return (skip === 'stage' || !st.stage || it.stage.includes(st.stage)) && (skip === 'aud' || !st.aud || it.audience.includes(st.aud))
      && (skip === 'type' || !st.type || it.type === st.type) && (skip === 'status' || !st.status || it.status === st.status)
      && (skip === 'gated' || !st.gated || (st.gated === 'yes') === isGated(it)) && (skip === 'shelf' || !st.shelf || st.shelf === 'all' || shelfOf(it) === st.shelf) && (skip === 'review' || rvMatch(it, st.review)) && (!searchTerm || hay(it).includes(searchTerm));
  }
  const hay = (it) => (hay.c ||= {})[it.id] ||= [it.id, it.title, it.summary, it.primary_keyword, ...it.secondary_keywords, it.ai_prompt, it.markdown, ...it.sources.map((s) => s.publisher + ' ' + s.title)].join(' ').toLowerCase();
  let searchTerm = '';

  function library() {
    const st = parseQ();
    const groups = [
      ['shelf', 'Where it goes', SHELVES.map((x) => [x.id, x.name])],
      ['stage', 'Buyer stage', SK.map((k) => [k, STG[k].name])],
      ['aud', 'Audience', AK.map((k) => [k, AUD[k].name.split(' (')[0]])],
      ['type', 'Type', Object.keys(TYPES).map((k) => [k, TYPES[k]])],
      ['gated', 'Access', [['yes', 'Behind a form'], ['no', 'Open to all']]],
      ['status', 'Status', STATUSES.concat('template').map((k) => [k, PLAIN[k] || k])],
      ['review', 'Review', [['yes', 'Reviewed'], ['no', 'Not reviewed']]],
    ];
    const f = groups.map(([key, label, opts]) => `<div class="fgroup"><span class="label">${label}</span>${opts.map(([v, l]) => {
      const n = H.items.filter((i) => match(i, { ...st, [key]: v }, '')).length;
      const on = st[key] === v;
      return `<button class="fopt" aria-pressed="${on}" data-href="${libHref({ ...st, [key]: on ? '' : v })}" ${!n && !on ? 'disabled' : ''}><span style="text-transform:capitalize">${esc(l)}</span><span class="c">${n}</span></button>`;
    }).join('')}</div>`).join('');
    let list = H.items.filter((i) => match(i, st));
    const ord = (i) => AK.indexOf(i.audience[0]) * 10 + SK.indexOf(i.stage[0]);
    list.sort(st.sort === 'title' ? (a, b) => a.title.localeCompare(b.title) : st.sort === 'verify' ? (a, b) => b.verifies.length - a.verifies.length
      : st.sort === 'words' ? (a, b) => b.words - a.words : (a, b) => ord(a) - ord(b) || (a.type === 'article' ? -1 : 1));
    const active = Object.entries(st).filter(([k, v]) => v && k !== 'sort' && k !== 'view').length || searchTerm;
    const sh = SHELF[st.shelf];
    return `<div class="ph"><div><span class="label">All content</span><h1>${esc(sh ? sh.name : 'Every Piece Of Content')}</h1>${sh ? `<p>${esc(sh.use)} <b>${esc(sh.how)}.</b></p>` : ''}</div>
      <span class="btns"><a class="btn${st.view === 'cards' ? '' : ' primary'}" href="${libHref({ ...st, view: '' })}">List</a><a class="btn${st.view === 'cards' ? ' primary' : ''}" href="${libHref({ ...st, view: 'cards' })}">Pictures</a></span></div>
    <div class="lib"><aside class="filters" aria-label="Filters">${f}</aside>
      <section><div class="toolbar"><span class="muted">${list.length} of ${H.items.length}${searchTerm ? ` matching “${esc(searchTerm)}”` : ''}${active ? ` · <button class="clear" data-clear>Clear filters</button>` : ''}</span>
        <label class="muted" style="font-size:13px">Sort <select id="sort">${[['journey', 'Journey order'], ['title', 'Title'], ['verify', 'Most to verify'], ['words', 'Longest']].map(([v, l]) => `<option value="${v}" ${st.sort === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
        ${list.length ? (st.view === 'cards' ? `<div class="grid">${list.map(card).join('')}</div>` : `<div class="arows">${list.map(row).join('')}</div>`) : '<div class="empty">Nothing matches. Clear a filter.</div>'}</section></div>`;
  }

  // Gated documents get a PDF at deploy (app/scripts/pdf.mjs uses the same rule).
  const PDF_TYPES = ['report', 'gated-guide', 'spec-kit', 'sales-kit', 'stats-page'];
  const hasPdf = (it) => ((it.gated === true && PDF_TYPES.includes(it.type)) || (!!DZ[it.id] && it.type !== 'case-study')) && !FRAMED;  // case studies carry a Project File, under Case Studies
  function item(id) {
    if (SUPERSEDED.has(id)) { location.replace('#/trends'); return ''; }
    const it = ITEM[id];
    if (!it) return `<div class="empty">No item “${esc(id)}”. <a href="#/library">See all content</a></div>`;
    const cell = CELL[it.cell];
    const cta = it.cta;
    const ctaAsset = cta && ASSET[cta.asset];
    const rel = it.related.map((r) => ITEM[r]).filter(Boolean);
    const md = it.meta_description || '';
    const tool = it.type === 'tool' && H.tools.find((t) => t.startsWith(it.asset || it.id));
    const ED = window.HubEditor, hero = ED ? ED.heroId(it) : it.hero;
    return `<nav class="crumbs"><a href="${homeOf(it)[1]}">${esc(homeOf(it)[0])}</a>${it.cell ? `<span>/</span><a href="#/journey/${esc(it.cell)}">${esc(it.cell)}</a>` : ''}</nav>
    ${!VG[it.id] && DZ[it.id] ? `<div class="vg-band">${DZ[it.id].thumbHref ? `<img src="${esc(DZ[it.id].thumbHref)}" alt="Cover of the designed edition" loading="lazy">` : ''}<div><span class="label">The designed edition${DZ[it.id].theme ? ' · ' + esc(DZ[it.id].theme) : ''}</span><h3>${esc(DZ[it.id].title || it.title)}</h3><p>${DZ[it.id].pages ? DZ[it.id].pages + ' pages, ' : ''}laid out for print and screen, from this page's own copy and sources.</p><div class="btns"><a class="btn primary" href="${esc(DZ[it.id].href)}" download>${ic.down}PDF · ${DZ[it.id].mb} MB</a><a class="btn" href="${esc(DZ[it.id].href)}" target="_blank" rel="noopener">${ic.ext}View</a></div></div></div>` : ''}
    ${VG[it.id] ? `<div class="vg-band"><img src="${esc(VG[it.id].dir)}/${esc(VG[it.id].cover)}" alt="Cover of ${esc(VG[it.id].title)}" loading="lazy"><div><span class="label">The designed guide · 2027</span><h3>${esc(VG[it.id].title)}</h3><p>The visual edition of this guide: first principles, outdoor layouts and real Bromic installations, in landscape for screens and US Letter for print.</p><div class="btns"><a class="btn primary" href="${esc(VG[it.id].dir)}/${esc(VG[it.id].file)}.pdf" download>${ic.down}Landscape PDF</a><a class="btn" href="${esc(VG[it.id].dir)}/${esc(VG[it.id].file)}-Letter.pdf" download>${ic.down}Letter PDF</a><a class="btn" href="${esc(VG[it.id].dir)}/index.html" target="_blank" rel="noopener">${ic.ext}View</a><a class="btn" href="${esc(VG[it.id].dir)}/letter.html" target="_blank" rel="noopener">${ic.ext}View Letter</a></div></div></div>` : ''}
    <div class="ed-start">${(it.langs || []).length || hasUnits(it) ? contentBar('#/item/' + encodeURIComponent(it.id), ['en', ...(it.langs || [])], hasUnits(it)) : ''}${it.tr ? `<span class="cx-draft">${it.tr.status === 'machine-draft' ? 'Machine draft · native review pending' : esc(String(it.tr.status).replace(/-/g, ' '))}</span>` : ''}<button type="button" class="btn" data-edit-page>${ic.pen}${esc(STR('Edit this page'))}</button></div>
    ${hero ? `<div class="reader-hero">${img(hero, '', false)}${ED ? ED.heroButton(it) : ''}${it.hero_caption && hero === it.hero ? `<p class="hero-cap">${esc(it.hero_caption)}</p>` : ''}</div>` : ED && ED.active(it.id) ? `<div class="reader-hero ed-nohero">${ED.heroButton(it)}</div>` : ''}
    <div class="reader"><article>
      <span class="label">${esc(TYPES[it.type] || it.type)} · ${esc(it.id)}${isGated(it) ? ' · Gated' : ''}</span>${rvBadge(it, 'rvb-head')}
      <h1>${ED ? ED.title(it) : esc(it.title)}</h1>
      ${it.summary || (ED && ED.active(it.id)) ? `<p class="dek">${ED ? ED.summary(it) : esc(it.summary)}</p>` : ''}
      ${tool ? `<p><a class="btn primary" href="#/tool/${esc(tool)}">${ic.arrow} ${esc(STR('Open the tool'))}</a></p>` : ''}
      ${hasPdf(it) ? `<p><a class="btn primary" href="${pdfHref(it)}" download="Bromic-${esc(it.id)}${it.tr && it.lang !== 'en' ? '-' + it.lang : ''}.pdf">${ic.down}${esc(STR('Download the PDF'))}</a> <span class="muted" style="font-size:13px">${it.status === 'approved' || it.status === 'published' ? 'Ready to share' : 'Review draft'}</span></p>` : ''}
      ${(() => { // the designed edition, shown as it reads in print (owner, 22 Nov 2026: pages must match the PDFs' content and style)
        if (it.tr && it.lang !== 'en') return '';
        const v = VG[it.id], z = !v && DZ[it.id];
        if (!v && !z) return '';
        const src = v ? `${v.dir}/index.html` : `${z.href}#view=FitH&toolbar=1`;
        return `<section class="dz-view"><div class="dz-bar"><span class="label">The designed edition${z && z.theme ? ' · ' + esc(z.theme) : ''}</span><a class="btn" href="${esc(src.split('#')[0])}" target="_blank" rel="noopener">${ic.ext}Open full screen</a></div><iframe class="dz-frame${v ? ' land' : ''}" src="${esc(src)}" title="${esc(it.title)}, designed edition" loading="lazy"></iframe></section>
        <h2 class="dz-web">Web Article</h2><p class="muted" style="margin-top:0">The same content written for bromic.com.</p>`;
      })()}
      <div class="prose">${ED ? ED.prose(it) : it.html}</div>
      ${it.sources.length ? `<hr class="rule"><h2 style="font-size:24px;margin-bottom:6px">Sources</h2><p class="muted" style="margin-top:0;font-size:13px">${it.sources.length} mapped · ${it.sources.length - unverified(it)} verified</p>
      <ol class="srcs">${it.sources.map((s, i) => `<li id="src-${esc(it.id)}-${esc(s.id)}"><span class="n">${i + 1}</span><span><b>${esc(s.publisher || '')}</b>${s.title ? ` — ${esc(s.title)}` : ''}${s.year ? ` (${esc(s.year)})` : ''} ${s.verified ? '<span class="chip ok">Verified</span>' : '<span class="chip warn">Verify</span>'}
        ${s.supports ? `<div class="s-sup">Supports: ${esc(s.supports)}</div>` : ''}${s.url ? `<div><a href="${esc(/^https?:/.test(s.url) ? s.url : '#')}" target="_blank" rel="noopener">${esc(s.url)}</a></div>` : ''}</span></li>`).join('')}</ol>` : ''}
    </article>
    <aside class="side">
      <div class="panel todo-panel"><h4>What to do with this</h4>${nextBadge(it)}
        <p class="muted" style="font-size:13px;margin:10px 0 0">${esc(SHELF[shelfOf(it)].name)}: ${esc(SHELF[shelfOf(it)].how.toLowerCase())}.${it.owner_review ? ` Owner: ${esc(it.owner_review)}.` : ''}</p>
        <div class="btns" style="margin-top:12px">${shelfOf(it) === 'internal' ? '' : ['approved', 'rejected'].includes(it.status) ? `<span class="status ${esc(it.status)}">${esc(PLAIN[it.status])}</span><button class="btn" type="button" data-decide="${esc(it.id)}|draft">Move back to review</button>` : ['draft', 'in-review'].includes(it.status) ? `${!it.verifies.length && it.completeness !== 'partial' ? `<button class="btn primary" type="button" data-decide="${esc(it.id)}|approved">${ic.arrow}Approve</button>` : ''}<button class="btn" type="button" data-decide="${esc(it.id)}|rejected">Reject</button>` : ''}${it.verifies.length ? `<a class="btn" href="#verify-list" data-scroll="verify-list">See the ${it.verifies.length} open ${it.verifies.length === 1 ? 'fact' : 'facts'}</a>` : ''}<button class="btn" data-fb>${ic.chat}Comment</button></div></div>
      ${regionPanel(it)}
      ${cta ? `<a class="cta" href="${ctaAsset ? '#/assets/' + esc(cta.asset) : '#'}"><span><span class="label" style="color:inherit;opacity:.7">Call to action${cta.asset ? ' → ' + esc(cta.asset) : ''}</span><br>${esc(cta.label || '')}</span>${ic.arrow}</a>` : ''}
      <div class="panel"><h4>Details</h4><dl class="kv">
        <dt>Status</dt><dd><span class="status ${esc(it.status)}">${esc(it.status)}</span></dd>
        <dt>Review</dt><dd>${rvBadge(it)}<br><span class="muted" style="font-size:13px">${esc(it.review_basis || '')}</span></dd>
        <dt>Audience</dt><dd>${it.audience.map((a) => esc(AUD[a]?.name || a)).join(', ')}</dd>
        <dt>Lifecycle</dt><dd>${it.stage.map((s) => esc(STG[s]?.name || s)).join(', ')}</dd>
        ${it.asset ? `<dt>Asset</dt><dd><a href="#/assets/${esc(it.asset)}">${esc(it.asset)} · ${esc(ASSET[it.asset]?.name || '')}</a></dd>` : ''}
        <dt>Reviewer</dt><dd>${esc(it.owner_review || '—')}</dd>
        ${it.origin ? `<dt>Source</dt><dd>${['origin', 'evidence', 'completeness'].filter((g) => it[g]).map((g) => `<span class="prov prov-${esc(it[g])}">${esc(TG(g, it[g]))}</span>`).join(' ')}</dd>` : ''}
        ${it.publish ? `<dt>Publish as</dt><dd><b>${esc(it.publish.publish_as)}</b>${it.publish.target_url ? ` → <a href="${esc(it.publish.target_url)}" target="_blank" rel="noopener">${esc(it.publish.target_url.replace('https://www.bromic.com', ''))}</a>` : ''}<br><span class="muted" style="font-size:13px">${esc(it.publish.reason || '')}</span></dd>
        ${it.publish.owner_link ? `<dt>Must link to</dt><dd><a href="${esc(it.publish.owner_link)}" target="_blank" rel="noopener">${esc(it.publish.owner_link.replace('https://www.bromic.com', '') || '/')}</a> (owner of the purchase intent)</dd>` : ''}
        ${it.publish.cannibalisation_risk && !/^none/i.test(it.publish.cannibalisation_risk) ? `<dt>Cannibalisation</dt><dd class="vcount" style="font-size:13px">${esc(it.publish.cannibalisation_risk)}</dd>` : ''}` : ''}
        ${it.needs_approval ? `<dt>Approval</dt><dd>${esc(it.needs_approval)}</dd>` : ''}
        <dt>Length</dt><dd>${it.words.toLocaleString()} words</dd>
        ${it.updated ? `<dt>Updated</dt><dd>${esc(it.updated)}</dd>` : ''}
        <dt>File</dt><dd style="font-size:12px">${esc(it.file)}</dd>
      </dl></div>
      ${it.primary_keyword || it.ai_prompt ? `<div class="panel"><h4>Search & AI</h4><dl class="kv">
        ${it.primary_keyword ? `<dt>Keyword</dt><dd>${esc(it.primary_keyword)}</dd>` : ''}
        ${it.secondary_keywords.length ? `<dt>Secondary</dt><dd>${it.secondary_keywords.map(esc).join(', ')}</dd>` : ''}
        ${it.ai_prompt ? `<dt>AI prompt</dt><dd><i>${esc(it.ai_prompt)}</i></dd>` : ''}
        ${md ? `<dt>Meta</dt><dd>${esc(md)} <span class="charcount ${md.length > 155 ? 'bad' : 'muted'}">${md.length}/155</span></dd>` : ''}
        ${it.faq.length ? `<dt>FAQ schema</dt><dd>${it.faq.length} questions</dd>` : ''}
      </dl></div>` : ''}
      ${it.verifies.length ? `<div class="panel" id="verify-list"><h4>To verify · ${it.verifies.length}</h4><ol class="vlist">${it.verifies.map((v) => `<li>${esc(v)}</li>`).join('')}</ol></div>` : ''}
      ${cell ? `<div class="panel"><h4>Journey cell · ${esc(cell.id)}</h4><p style="margin:0 0 8px;font-size:13.5px">${esc(cell.pain_point)}</p><a href="#/journey/${esc(cell.id)}" style="font-size:13px">Open cell →</a></div>` : ''}
      <div class="panel"><h4>Feedback</h4><div id="fb-panel"><p class="muted" style="font-size:13px;margin:0">Loading…</p></div><button class="btn" style="margin-top:10px" data-fb>${ic.chat}Give feedback</button></div>
      ${rel.length ? `<div class="panel"><h4>Related</h4><ul class="list">${rel.map((r) => `<li><a href="#/item/${esc(r.id)}"><span class="t" style="font-size:15px">${esc(r.title)}</span></a></li>`).join('')}</ul></div>` : ''}
      <div class="btns">
        ${hasPdf(it) ? `<a class="btn primary" href="${pdfHref(it)}" download="Bromic-${esc(it.id)}${it.tr && it.lang !== 'en' ? '-' + it.lang : ''}.pdf">${ic.down}Download PDF</a>` : ''}
        <button class="btn" data-act="md" data-id="${esc(it.id)}">${ic.copy}Copy Markdown</button>
        <button class="btn" data-act="html" data-id="${esc(it.id)}">${FRAMED ? ic.copy + 'Copy HTML' : ic.down + 'Export HTML'}</button>
        <button class="btn no-frame" data-act="print">${ic.print}Print / PDF</button>
      </div>
    </aside></div>`;
  }

  function journey(cellId) {
    const c = CELL[cellId];
    let detail = '';
    if (c) {
      const its = itemsFor((i) => i.audience.includes(c.audience) && i.stage.includes(c.stage));
      const a = ASSET[c.mql_asset];
      detail = `<section class="cell-detail" id="cell"><div>
        <span class="label">${esc(AUD[c.audience].name)} · ${esc(STG[c.stage].name)} · ${esc(STG[c.stage].funnel)}</span>
        <h2>${esc(c.anchor_article)}</h2>
        <div class="qa">
          <div><span class="label">Pain point</span><p>${esc(c.pain_point)}</p></div>
          <div><span class="label">Opportunity</span><p>${esc(c.opportunity)}</p></div>
          <div><span class="label">Problem to solve</span><p>${esc(c.problem_to_solve)}</p></div>
          <div><span class="label">The question people ask AI</span><p class="prompt">${esc(c.ai_prompt)}</p></div>
          <div><span class="label">Keywords · ${esc(c.intent)}</span><div class="chips" style="margin-top:6px"><span class="chip solid">${esc(c.primary_keyword)}</span>${c.secondary_keywords.map((k) => `<span class="chip">${esc(k)}</span>`).join('')}</div></div>
          <div><span class="label">KPI</span><p>${esc(c.kpi)}</p></div>
        </div></div>
        <div><span class="label">MQL asset</span>
          <p style="margin:6px 0 18px"><a href="#/assets/${esc(c.mql_asset)}" class="t" style="font:400 19px var(--serif)">${esc(c.mql_asset)} · ${esc(a?.name || '')}</a></p>
          <span class="label">Content in this cell · ${its.length}</span>
          <ul class="list" style="margin-top:6px">${its.map((i) => `<li><a href="#/item/${esc(i.id)}"><span class="t" style="font-size:15px">${esc(i.title)}</span><span class="chip">${esc(TYPES[i.type])}</span></a></li>`).join('') || '<li><span class="row gap">No content yet. The anchor article is the gap.</span></li>'}</ul>
        </div></section>`;
    }
    return `<div class="ph"><div><span class="label">Journey map</span><h1>The Journey To A Warmer Evening</h1>
      <p>Each cell is a buyer moment: what hurts, what we can own, the question they ask an AI, and the asset that converts it. Select a cell.</p></div></div>
      ${matrixGrid(cellId)}${detail}
      ${H.matrix.source === 'reconstructed' ? `<p class="muted" style="font-size:12px;margin-top:16px">Cells reconstructed from the handover brief. Replace <code>data/journey-matrix.json</code> with the original when available. Keywords are directional, pending validation.</p>` : ''}`;
  }

  function assets(id) {
    const rows = H.assets.map((a) => {
      const its = linked(a.id);
      return `<tr id="a-${a.id}" ${id === a.id ? 'style="background:var(--flame-wash)"' : ''}><td><b>${a.id}</b></td><td><span class="pri ${a.priority}">${a.priority}</span></td>
        <td><b style="font:400 16px var(--serif)">${esc(a.name)}</b>${a.provenance === 'proposed' ? '<div class="prov">Proposed, not in the brief</div>' : ''}</td>
        <td>${esc(TYPES[a.type] || a.type)}</td><td>${a.audiences.join(' ')}</td><td>${a.stages.map((s) => STG[s]?.name || s).join(', ')}</td>
        <td>${a.gated ? 'Gated' : 'Open'}</td><td style="text-transform:capitalize">${esc(a.status)}</td><td>${esc(a.owner)}</td>
        <td>${its.length ? its.map((i) => `<a href="#/item/${esc(i.id)}">${esc(i.id)}</a>${hasPdf(i) ? ` · <a href="pdf/${esc(i.id)}.pdf" download="Bromic-${esc(i.id)}.pdf">PDF</a>` : ''}`).join('<br>') : '<span class="gap" style="color:var(--flame-ink)">—</span>'}</td></tr>`;
    }).join('');
    setTimeout(() => id && document.getElementById('a-' + id)?.scrollIntoView({ block: 'center' }), 30);
    return `<div class="ph"><div><span class="label">Build backlog</span><h1>The Asset Plan</h1><p>Priority 1 first. Draft content is linked; a dash is a gap.</p></div></div>
      <div class="tbl-wrap"><table class="data"><thead><tr><th>ID</th><th>Pri</th><th>Asset</th><th>Type</th><th>Audience</th><th>Lifecycle</th><th>Access</th><th>Status</th><th>Reviewer</th><th>Content</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  function tools() {
    const cards = H.items.filter((i) => i.type === 'tool');
    return `<div class="grid">${H.tools.map((t) => { const c = cards.find((i) => t.startsWith(i.asset || '#')) || {}; return `<a class="card" href="#/tool/${esc(t)}"><div class="ph-img">${img(c.hero || 't-009-025')}</div><div class="body"><span class="label">Tool · ${esc(t.split('-')[0])}</span><h3>${esc(c.title || t)}</h3>${c.summary ? `<p>${esc(c.summary)}</p>` : ''}<div class="meta">${rvBadge(rvOf('tool', t))}<span>Open ${ic.arrow.replace('<svg', '<svg width="12" height="12" style="fill:none;stroke:currentColor;stroke-width:1.8;vertical-align:-1px"')}</span></div></div></a>`; }).join('') || '<div class="empty">No tools built yet.</div>'}</div>`;
  }
  function tool(t) {
    const c = H.items.find((i) => i.type === 'tool' && t.startsWith(i.asset || '#'));
    // Compact bar (owner, 29 Nov 2026): the tool carries its own title, so nothing here pushes it below the fold.
    return `<div class="tool-bar"><nav class="crumbs"><a href="#/knowledge/tools">Design tools</a><span>/</span><span>${esc(c?.title || t)}</span></nav>${rvBadge(rvOf('tool', t), 'rvb-head')}
      <div class="tool-bar-r">${contentBar('#/tool/' + encodeURIComponent(t), ['en'], true)}<a class="btn sm" href="tools/${esc(t)}/index.html?region=us&lang=en${cMetric ? '&units=metric' : ''}${FRAMED ? '&framed=1' : ''}" target="_blank" rel="noopener">${ic.ext}Full page</a>${c ? `<a class="btn sm" href="#/item/${esc(c.id)}">About</a>` : ''}</div></div>
      <iframe class="tool-frame" src="tools/${esc(t)}/index.html?embed=1&region=us&lang=en${cMetric ? '&units=metric' : ''}${FRAMED ? '&framed=1' : ''}" title="${esc(c?.title || t)}"></iframe>`;
  }

  let imgFilter = { product: '', aud: '', src: '', rv: '' };
  function images() {
    const prods = [...new Set(H.images.map((i) => i.product.replace(/ \(.*\)$/, '')))].sort();
    const srcs = [...new Set(H.images.map((i) => i.source))];
    const list = H.images.filter((i) => (!imgFilter.product || i.product.startsWith(imgFilter.product)) && (!imgFilter.aud || i.audiences.includes(imgFilter.aud) || i.audiences.includes('ALL')) && (!imgFilter.src || i.source === imgFilter.src) && rvMatch(i, imgFilter.rv === 'Reviewed' ? 'yes' : imgFilter.rv === 'Not reviewed' ? 'no' : ''));
    const sel = (k, opts, label) => `<label class="muted" style="font-size:13px">${label} <select data-imgf="${k}"><option value="">All</option>${opts.map((o) => `<option ${imgFilter[k] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
    return `<div class="ph"><div><span class="label">Image library</span><h1>The Bromic Image Library</h1><p>bromic.com photography (case studies, gallery, product pages), the Lookbook 2026, Trends 2026 and the 2021 Planning Guide. Order of preference: bromic.com → Bromic asset library → Bromic publications → generated, labelled.</p></div></div>
      <div class="callout"><b>bromic.com:</b> <code>python3 scripts/bromic_site_images.py fetch</code> pulls every image the site inventory names; <code>sheets</code> makes contact sheets to look at; <code>ingest</code> adds the kept ones with their page link. Rights stay [[VERIFY]] until Marketing confirms.</div>
      <div class="callout"><b>Add images:</b> drop files into <code>images/inbox/</code> in the Bromic_Marketing repo, then run <code>python3 scripts/ingest_images.py</code> — they are resized, tagged and appear here on the next build.</div>
      <div class="toolbar"><span class="muted">${list.length} images</span><span class="btns img-f">${sel('product', prods, 'Product')}${sel('aud', AK, 'Audience')}${sel('src', srcs, 'Source')}${sel('rv', ['Reviewed', 'Not reviewed'], 'Review')}</span></div>
      <div class="masonry">${list.map((i) => `<button class="tile" data-img="${i.id}"><img src="${i.thumb}" alt="${esc(i.alt)}" loading="lazy" width="${i.w}" height="${i.h}"><span class="cap"><span><b>${esc(i.product)}</b><br>${esc(i.setting)}<br>${rvBadge(i)}</span><span>${(H.usage[i.id] || []).length ? (H.usage[i.id].length + '×') : ''}</span></span></button>`).join('')}</div>`;
  }
  function lightbox(id) {
    const i = IMG[id]; if (!i) return;
    const used = H.usage[id] || [];
    const el = document.createElement('div');
    el.className = 'lightbox'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', i.alt);
    el.innerHTML = `<div class="pic"><img src="${i.file}" alt="${esc(i.alt)}"></div><button class="x" aria-label="Close">×</button>
      <aside><span class="label">${esc(i.id)}</span>${rvBadge(i, 'rvb-head')}<h3 style="font-size:22px;margin:8px 0 12px">${esc(i.product)}</h3><p style="margin:0 0 16px">${esc(i.alt)}</p>
      <dl class="kv"><dt>Setting</dt><dd>${esc(i.setting)}</dd><dt>Audience</dt><dd>${i.audiences.join(', ')}</dd><dt>Source</dt><dd>${i.page_url ? `<a href="${esc(i.page_url)}" target="_blank" rel="noopener">${esc(i.source)}</a>${i.used_on && i.used_on.length > 1 ? ` (+${i.used_on.length - 1} pages)` : ''}` : `${esc(i.source)}, p.${i.page}`}</dd>${i.notes ? `<dt>Note</dt><dd>${esc(i.notes)}</dd>` : ''}<dt>Size</dt><dd>${i.w}×${i.h}, ${i.orientation}</dd><dt>Rights</dt><dd>${esc(i.rights)}</dd><dt>Review</dt><dd>${esc(i.review_basis || '')}</dd>
      <dt>Used in</dt><dd>${used.length ? used.map((u) => `<a href="#/item/${esc(u)}">${esc(u)}</a>`).join(', ') : 'Not yet'}</dd></dl>
      <div class="btns" style="margin-top:18px"><button class="btn" data-copyid="${esc(i.id)}">${ic.copy}Copy id</button><button class="btn" data-fbel="image:${esc(i.id)}" data-fblabel="Image ${esc(i.id)}">${ic.chat}Feedback</button><a class="btn no-frame" href="${i.file}" download>${ic.down}Download</a></div></aside>`;
    const close = () => { el.remove(); document.removeEventListener('keydown', k); };
    const k = (e) => { if (e.key === 'Escape') close(); };
    el.addEventListener('click', (e) => { if (e.target === el || e.target.classList.contains('x') || e.target.closest('.pic') && e.target.tagName !== 'IMG' || e.target.closest('a[href^="#/item"]')) close(); const c = e.target.closest('[data-copyid]'); if (c) copy(c.dataset.copyid, 'Image id copied'); });
    document.addEventListener('keydown', k);
    document.body.appendChild(el); el.querySelector('.x').focus();
  }

  function sources() {
    const map = new Map();
    for (const it of H.items) for (const s of it.sources) {
      const key = (s.url || s.publisher + s.title).replace(/[#?].*$/, '').toLowerCase();
      const e = map.get(key) || { ...s, by: [] }; e.by.push(it.id); e.verified = e.verified || s.verified; map.set(key, e);
    }
    const list = [...map.values()].filter((s) => !searchTerm || (s.publisher + s.title + s.supports).toLowerCase().includes(searchTerm)).sort((a, b) => b.by.length - a.by.length || String(a.publisher).localeCompare(b.publisher));
    const v = list.filter((s) => s.verified).length;
    return `<div class="ph"><div><span class="label">Sources</span><h1>Our Sources</h1><p>${list.length} distinct sources · ${v} verified · ${list.length - v} awaiting a reviewer. A statistic without a verified source does not ship.</p></div></div>
      <div class="tbl-wrap"><table class="data"><thead><tr><th>Publisher</th><th>Source</th><th>Year</th><th>Supports</th><th>Status</th><th>Cited by</th></tr></thead><tbody>
      ${list.map((s) => `<tr><td><b>${esc(s.publisher)}</b></td><td>${s.url && /^https?:/.test(s.url) ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url)}</a>` : esc(s.title || s.url || '')}</td><td>${esc(s.year || '')}</td><td style="max-width:320px">${esc(s.supports || '')}</td><td>${s.verified ? '<span class="chip ok">Verified</span>' : '<span class="chip warn">Verify</span>'}</td><td>${[...new Set(s.by)].map((b) => `<a href="#/item/${esc(b)}">${esc(b)}</a>`).join(' ')}</td></tr>`).join('')}
      </tbody></table></div>`;
  }

  // ---------- downloads: every gated document as a PDF ----------
  const pdfList = () => H.items.filter((i) => hasPdf(i) && !VG[i.id]).sort((a, b) => (a.id.startsWith('A01') ? 0 : 1) - (b.id.startsWith('A01') ? 0 : 1) || a.id.localeCompare(b.id));
  const pdfBtn = (it, label = 'Download PDF') => `<a class="btn primary" href="${pdfHref(it)}" download="Bromic-${esc(it.id)}${it.tr && it.lang !== 'en' ? '-' + it.lang : ''}.pdf">${ic.down}${label}</a>`;
  // One page, every white paper as a cover tile (owner, 23 Nov 2026: "white paper should be a button with all white paper").
  function whitepapersPage() {
    const TRS = (HUB.trends && HUB.trends.reports) || [], VGL = HUB.vguides || [];
    const seen = new Set(), uniq = (t) => { const k = String(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); if (seen.has(k)) return false; seen.add(k); return true; };
    const tile = (href, cover, label, title, pdf, open, rv) => `<article class="wp-tile"><a class="wp-cover" href="${href}">${cover}</a><div class="wp-body"><span class="label">${esc(label)}</span>${rvBadge(rv)}<h3><a href="${href}">${esc(title)}</a></h3>
      <div class="wp-btns">${pdf ? `<a class="btn primary" href="${esc(pdf)}" download>${ic.down}PDF</a>` : ''}${open ? `<a class="btn" href="${esc(open)}" target="_blank" rel="noopener">${ic.ext}Open</a>` : ''}</div></div></article>`;
    const pic = (src, alt) => `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">`;
    const trends = TRS.filter((r) => uniq(r.title + ' ' + r.region)).map((r) => tile('#/trends', pic(`trends-2027/${r.id}/cover-letter.webp`, 'Cover of ' + r.title + ', ' + r.region), 'Trend report · ' + r.region, r.title + ' · ' + r.region, `trends-2027/${r.id}/${r.file}-Letter.pdf`, `trends-2027/${r.id}/index.html`, r));
    const guides = VGL.filter((g) => uniq(g.title)).map((g) => tile('#/guides', pic(`${g.dir}/${g.cover}`, 'Cover of ' + g.title), 'Planning guide', g.title.split('·').pop().trim(), `${g.dir}/${g.file}.pdf`, '', g));
    const L = pdfList().filter((it) => uniq(it.title));
    const twin = (it) => L.filter((x) => shortTitle(x.title) === shortTitle(it.title)).length > 1;  // three statistics pages share a short title: name each by its subtitle
    const rest = L.map((it) => tile(`#/item/${esc(it.id)}`, DZ[it.id] && DZ[it.id].thumbHref ? pic(DZ[it.id].thumbHref, 'Cover of ' + it.title) : img(it.hero), (TYPES[it.type] || it.type) + (twin(it) ? ' · ' + shortTitle(it.title) : ''), twin(it) ? it.title.split(/[:—]/).slice(1).join(':').trim() || it.title : shortTitle(it.title), FRAMED ? '' : pdfHref(it), FRAMED ? '' : pdfHref(it), it));
    const papers = (HUB.wpapers || []).filter((w) => uniq(w.title)).map((w) => tile(`${w.dir}/letter.html`, pic(`${w.dir}/${w.cover}`, 'Cover of ' + w.title), w.label || 'White paper', w.title, `${w.dir}/${w.file}.pdf`, `${w.dir}/letter.html`, w));
    const total = papers.length + trends.length + guides.length + rest.length;
    const sec = (h, a) => a.length ? `<h2 class="dl-h">${h} <span class="wp-n">${a.length}</span></h2><div class="wp-grid">${a.join('')}</div>` : '';
    return `<div class="wp-head"><span class="label">Downloads</span><h1>Downloads</h1><span class="muted">${total} documents, each a finished PDF</span></div>
      ${sec('New: White Papers 2027', papers)}${sec('Outdoor Living Trends 2027', trends)}${sec('Plan Your Outdoor Heat 2027', guides)}${sec('Guides, Kits And Statistics', rest)}`;
  }

  // Signature Pieces on Home: the 2027 flagship editions as cover tiles (owner, 22 Nov 2026), the same tiles as the White Papers page.
  function signature() {
    const TRS = (HUB.trends && HUB.trends.reports) || [], VGL = HUB.vguides || [];
    const pic = (src, alt) => `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">`;
    const tile = (href, cover, label, title, pdf, rv) => `<article class="wp-tile"><a class="wp-cover" href="${href}">${cover}</a><div class="wp-body"><span class="label">${esc(label)}</span>${rvBadge(rv)}<h3><a href="${href}">${esc(title)}</a></h3><div class="wp-btns">${pdf && !FRAMED ? `<a class="btn primary" href="${esc(pdf)}" download>${ic.down}PDF</a>` : ''}<a class="btn" href="${href}">${ic.arrow}Open</a></div></div></article>`;
    const out = [];
    for (const w of HUB.wpapers || []) out.push(tile(`${w.dir}/letter.html`, pic(`${w.dir}/${w.cover}`, 'Cover of ' + w.title), w.label || 'White paper', w.title, `${w.dir}/${w.file}.pdf`, w));
    const tr = TRS.find((r) => /north america/i.test(r.region)) || TRS[0];
    if (tr) out.push(tile('#/trends', pic(`trends-2027/${tr.id}/cover-letter.webp`, 'Cover of ' + tr.title), 'Trend report · ' + tr.region, tr.title + ' · ' + tr.region, `trends-2027/${tr.id}/${tr.file}-Letter.pdf`, tr));
    const g = VGL.find((x) => /pro/i.test(x.title)) || VGL[0];
    if (g) out.push(tile('#/guides', pic(`${g.dir}/${g.cover}`, 'Cover of ' + g.title), 'Planning guide', g.title, `${g.dir}/${g.file}.pdf`, g));
    for (const id of ['A11', 'A01-stats', 'A01-stats-au', 'A01-stats-eu']) {
      const it = ITEM[id], z = DZ[id]; if (!it || !z) continue;
      const sub = it.title.split(/[:—]/).slice(1).join(':').trim();
      out.push(tile(`#/item/${esc(id)}`, z.thumbHref ? pic(z.thumbHref, 'Cover of ' + it.title) : img(it.hero), TYPES[it.type] || it.type, /stats/.test(id) && sub ? sub : (z.title || shortTitle(it.title)), pdfHref(it), it));
    }
    return out.join('');
  }

  // ---------- blog: the live bromic.com/blog, post by post, and what replaces each ----------
  let blogF = '';
  function blogPage() {
    const P = H.blogPlan || [];
    const kind = (r) => r.post ? 'post' : r.into ? 'merged' : r.article ? 'article' : /retire|unpublish/i.test(r.call) ? 'retired' : 'todo';
    const posts = H.items.filter((i) => i.type === 'blog');
    const n = (k) => P.filter((r) => kind(r) === k).length;
    const after = P.length - n('merged') - n('retired');
    const list = P.filter((r) => !blogF || kind(r) === blogF || (blogF === 'post' && kind(r) === 'post'));
    const pill = { post: '<span class="chip solid">New post</span>', merged: '<span class="chip">Merged, 301</span>', article: '<span class="chip ok">Hub article</span>', retired: '<span class="chip warn">Retire / unpublish</span>', todo: '<span class="chip warn">Not yet written</span>' };
    const tgt = (r) => { const id = r.post || r.into || r.article; const it = id && ITEM[id]; return it ? `<a href="#/item/${esc(id)}">${esc(id)} · ${esc(it.title)}</a>${r.into ? ' <span class="muted">(merged into)</span>' : ''} ${rvBadge(it)}<br><span class="muted" style="font-size:12.5px">${esc(it.status)} · ${it.words.toLocaleString()} words${it.verifies.length ? ` · <span class="vcount">${it.verifies.length} to verify</span>` : ''}</span>` : `<span class="muted">${esc(r.why).slice(0, 140)}</span>`; };
    const words = posts.reduce((a, i) => a + i.words, 0);
    return `${teamNav('site')}${siteTabs('blog')}<div class="ph"><div><span class="label">Blog plan</span><h1>The Bromic Blog, Renewed</h1><p>${P.length} live posts become ${after}: each keeps its URL (the SEO plan recovers existing pages rather than adding new ones), merged posts redirect into the strongest one, and every rewrite follows the answer-first template with its controls, sources and one next step.</p></div></div>
      <div class="stats"><div class="stat"><span class="label">Live today</span><b>${P.length}</b><span class="sub">posts on bromic.com/blog</span></div>
        <div class="stat"><span class="label">New posts written</span><b>${n('post')}</b><span class="sub">${words.toLocaleString()} words, drafts for review</span></div>
        <div class="stat"><span class="label">Merged</span><b>${n('merged')}</b><span class="sub">301 into a stronger post</span></div>
        <div class="stat"><span class="label">Hub articles</span><b>${n('article')}</b><span class="sub">replace the post body</span></div>
        <div class="stat"><span class="label">Retire</span><b>${n('retired')}</b><span class="sub">${n('todo') ? n('todo') + ' still to write' : 'nothing left to write'}</span></div></div>
      <div class="toolbar" style="margin-top:22px"><span class="muted">${list.length} of ${P.length} live posts</span><span class="btns"><label class="muted" style="font-size:13px">Show <select data-blogf><option value="">All</option>${['post', 'merged', 'article', 'retired', 'todo'].map((k) => `<option value="${k}" ${blogF === k ? 'selected' : ''}>${{ post: 'New posts', merged: 'Merged', article: 'Hub articles', retired: 'Retire', todo: 'Not yet written' }[k]}</option>`).join('')}</select></label></span></div>
      <div class="tbl-wrap"><table class="data"><thead><tr><th>Live post</th><th>Cell</th><th>Call</th><th>Replaced by</th></tr></thead><tbody>
      ${list.map((r) => `<tr><td style="min-width:220px"><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a><br>${rvBadge({ reviewed: true, review_basis: 'Bromic published blog post' })}</td><td><a href="#/journey/${esc(r.cell)}">${esc(r.cell)}</a></td><td style="min-width:150px">${pill[kind(r)]}<br><span class="muted" style="font-size:12.5px">${esc(r.call)}</span></td><td style="min-width:260px">${tgt(r)}</td></tr>`).join('')}
      </tbody></table></div>
      <p class="muted" style="font-size:13px;margin-top:14px">The redirect plan and the reasons behind each call: <a href="#/item/R-BLOG-AUDIT">Blog audit</a> · ownership of each search intent: <a href="#/item/R-SEO-AEO">SEO and AEO gap analysis</a>.</p>`;
  }

  // ---------- case studies: library, whitespace, capture ----------
  const CS = H.cs || { records: [], tax: null, collections: [], targets: [] };
  const TG = (g, id) => CS.tax?.groups[g]?.tags.find((t) => t.id === id)?.label || id;
  let csF = {}; let csKind = 'all'; let csRev = ''; let csColl = ''; let wsF = { product: '', space: '', install: '' };
  const matchQ = (r, q) => Object.entries(q).every(([g, ids]) => !ids.length || ids.some((id) => (r.tags[g] || []).includes(id)));
  function csList() {
    const coll = CS.collections.find((c) => c.id === csColl);
    return CS.records.filter((r) => rvMatch(r, csRev) && (csKind === 'all' || (csKind === 'written' ? r.kind === 'case-study' : csKind === 'web' ? r.kind === 'web-find' : r.kind === 'project' && !r.written_as))
      && matchQ(r, csF) && (!coll || matchQ(r, coll.query) || (coll.named || []).includes(r.id))
      && (!searchTerm || [r.title, r.customer, r.location, r.summary].join(' ').toLowerCase().includes(searchTerm)));
  }
  const csTabs = (cur) => `<div class="btns" role="tablist" style="margin:0 0 18px">${[['', 'Library'], ['whitespace', 'Whitespace'], ['capture', 'Capture a project']].map(([k, l]) => `<a class="btn ${cur === k ? 'primary' : ''}" role="tab" aria-selected="${cur === k}" href="#/cases${k ? '/' + k : ''}">${l}</a>`).join('')}</div>`;
  // A tile is the photo, the name and the place, every tile the same size; the whole story opens over the grid (owner, 23 Nov 2026).
  const CSR = Object.fromEntries(CS.records.map((r) => [r.id, r]));
  const csThumb = (r) => { const im = r.images?.length ? IMG[r.images[0]] : null; return im ? `<img src="${im.thumb}" alt="${esc(im.alt)}" loading="lazy">` : '<span class="cs-noimg">No photo yet</span>'; };
  function csTile(r) {
    // One source tag, top right (owner, 23 Nov 2026): the site the story comes from, e.g. bromic.com, patioheatandshade.com.
    let host = ''; try { host = r.url ? new URL(r.url).hostname.replace(/^www\./, '') : ''; } catch (e) { host = ''; }
    return `<a class="cs-tile" href="#/cases/${encodeURIComponent(r.id)}" data-cstile="${esc(r.id)}"><span class="cs-tile-img">${csThumb(r)}${host ? `<span class="cs-src">${esc(host)}</span>` : ''}</span><span class="cs-tile-b"><b class="cs-tile-t">${esc(r.title || r.customer || r.id)}</b><span class="cs-tile-l">${esc(r.location || '')}</span>${rvBadge(r)}</span></a>`;
  }
  function csDetail(r) {
    const img = r.images?.length ? IMG[r.images[0]] : null;
    const chips = ['segment', 'space', 'install', 'product', 'theme'].flatMap((g) => (r.tags[g] || []).map((id) => `<span class="chip">${esc(TG(g, id))}</span>`)).join('');
    const badge = r.kind === 'web-find' ? (r.case_study_item ? `<a class="chip solid" href="#/item/${esc(r.case_study_item)}">Case-study draft ${esc(r.case_study_item)}</a><span class="chip">Found on the web</span>` : '<span class="chip warn">Web lead: confirm</span>') : r.kind === 'case-study' ? (r.read === 'search-snippet-only' ? '<span class="chip warn">Search listing only</span>' : '<span class="chip solid">Case study</span>') : r.written_as ? '<span class="chip">Photos of a written study</span>' : '<span class="chip">Photos only, not written up</span>';
    const z = DZC[r.id] || (r.case_study_item && DZ[r.case_study_item]);
    return `<article class="cs-detail">${img ? `<figure class="cs-d-img"><img src="${img.file || img.thumb}" alt="${esc(img.alt)}"></figure>` : '<div class="cs-d-img none">No photo in the library yet</div>'}
      <div class="cs-d-body"><div class="row gap">${rvBadge(r)}${badge}${(r.tags.market || []).map((m) => `<span class="chip">${esc(m)}</span>`).join('')}${r.year ? `<span class="muted" style="font-size:13px">${r.year}</span>` : ''}</div>
      <h2 id="cs-d-title">${esc(r.title || r.customer || r.id)}</h2>
      <p class="muted cs-d-loc">${esc(r.location || '')}</p>${r.summary ? `<p>${esc(r.summary)}</p>` : ''}
      ${chips ? `<div class="chips">${chips}</div>` : ''}
      ${['origin', 'evidence', 'completeness'].some((g) => (r.tags[g] || []).length) ? `<p class="cs-prov">${['origin', 'evidence', 'completeness'].flatMap((g) => (r.tags[g] || []).map((id) => `<span class="prov prov-${esc(id)}">${esc(TG(g, id))}</span>`)).join('')}</p>` : ''}
      ${(r.tags.proof || []).length ? `<p class="muted" style="font-size:13px;margin-top:8px">Proof: ${r.tags.proof.map((id) => esc(TG('proof', id))).join(', ')}</p>` : ''}
      ${(r.tags.controls || []).includes('controls-not-stated') && r.kind === 'case-study' ? '<p class="vcount" style="font-size:13px">Controls not stated: add them when this is upgraded</p>' : ''}
      <div class="btns cs-d-btns">${z ? `<a class="btn primary" href="${esc(z.href)}" download>${ic.down}Project File PDF</a>` : ''}${r.url ? `<a class="btn" href="${esc(r.url)}" target="_blank" rel="noopener">${ic.ext}Open the published page</a>` : ''}</div>
      <button class="fb-link" data-fbel="case:${esc(r.id)}" data-fblabel="${esc(r.title || r.id)}">${ic.chat}Feedback on this</button></div></article>`;
  }
  let csFromGrid = false, csLastTile = '';
  function csModal(r) {
    document.querySelector('.cs-modal')?.remove();
    document.body.classList.toggle('cs-locked', !!r);
    if (!r) { const t = csLastTile && document.querySelector(`[data-cstile="${CSS.escape(csLastTile)}"]`); if (t) t.focus({ preventScroll: true }); return; }
    csLastTile = r.id;
    const el = document.createElement('div'); el.className = 'cs-modal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'cs-d-title');
    el.innerHTML = `<div class="cs-modal-box"><button type="button" class="cs-x" data-csclose aria-label="Close">×</button>${csDetail(r)}</div>`;
    document.body.appendChild(el); el.querySelector('.cs-x').focus();
  }
  function csClose() {
    if (!document.querySelector('.cs-modal')) return;
    if (csFromGrid) { csFromGrid = false; history.back(); } else location.hash = '#/cases';
  }
  const CS_SIDE_KEY = 'bromic-hub-cs-side';
  const csPhone = () => matchMedia('(max-width: 900px)').matches;
  let csSide = (() => { if (csPhone()) return false; try { const v = localStorage.getItem(CS_SIDE_KEY); return v == null ? true : v === '1'; } catch { return true; } })();
  function csSideSet(open) {
    csSide = open; const l = document.querySelector('.cs-layout'); if (l) l.classList.toggle('side-open', open);
    const b = document.querySelector('[data-csside]'); if (b) b.setAttribute('aria-expanded', String(open));
    if (!csPhone()) { try { localStorage.setItem(CS_SIDE_KEY, open ? '1' : '0'); } catch {} }
  }
  function csLibrary() {
    if (!CS.tax) return '<div class="empty">No case-study data. Run <code>python3 scripts/build_case_studies.py</code>.</div>';
    const list = csList();
    const groupSel = (g) => `<label class="cs-f"><span class="label">${esc(CS.tax.groups[g].label)}</span><select data-csf="${g}"><option value="">All</option>${CS.tax.groups[g].tags.filter((t) => CS.records.some((r) => (r.tags[g] || []).includes(t.id))).map((t) => `<option value="${t.id}" ${(csF[g] || [])[0] === t.id ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}</select></label>`;
    const nOn = Object.values(csF).filter((x) => x.length).length + (csKind !== 'all' ? 1 : 0) + (csRev ? 1 : 0);
    const pills = CS.collections.map((c) => { const n = CS.records.filter((r) => matchQ(r, c.query) || (c.named || []).includes(r.id)).length; const r0 = CS.records.find((r) => ((c.named || []).includes(r.id) || matchQ(r, c.query)) && r.images?.length); const im = r0 && IMG[r0.images[0]];
      return `<button class="cs-pill ${csColl === c.id ? 'on' : ''}" data-cscoll="${c.id}" aria-pressed="${csColl === c.id}" title="${esc(c.place || '')}">${im ? `<img src="${im.thumb}" alt="" loading="lazy">` : '<span class="cs-pill-none"></span>'}<span>${esc(c.title)}</span><small>${n}</small></button>`; }).join('');
    const deck = csColl ? (() => { const c = CS.collections.find((x) => x.id === csColl); return (c.deck_only || []).length ? `<p class="cs-deck"><b>${esc(c.title)}: in the sales deck, not on any Bromic site.</b> ${c.deck_only.map((d) => `${esc(d.place)} <a href="#/cases/capture?segment=${esc((c.query.segment || [''])[0])}&market=${esc(d.market)}">Capture it</a>`).join(' · ')}</p>` : ''; })() : '';
    const open = csSide;
    return `<div class="cs-head"><h1>Case Studies</h1>${csTabs('')}</div>
      <div class="cs-pills" role="group" aria-label="Collections">${pills}</div>${deck}
      <div class="cs-layout ${open ? 'side-open' : ''}">
        <aside class="cs-side" id="cs-side" aria-label="Filters">
          <div class="cs-side-h"><span class="label">Filters</span><button type="button" class="cs-side-x" data-csside-x aria-label="Close filters">×</button></div>
          <label class="cs-f"><span class="label">Show</span><select data-cskind><option value="all" ${csKind === 'all' ? 'selected' : ''}>All</option><option value="written" ${csKind === 'written' ? 'selected' : ''}>Written case studies</option><option value="photos" ${csKind === 'photos' ? 'selected' : ''}>Photo-only projects</option><option value="web" ${csKind === 'web' ? 'selected' : ''}>Found on the web</option></select></label>
          <label class="cs-f"><span class="label">Review</span><select data-csrev><option value="">All</option><option value="yes" ${csRev === 'yes' ? 'selected' : ''}>Reviewed</option><option value="no" ${csRev === 'no' ? 'selected' : ''}>Not reviewed</option></select></label>
          ${['segment', 'market', 'space', 'install', 'product', 'theme', 'proof', 'origin', 'evidence', 'completeness'].filter((g) => CS.tax.groups[g]).map(groupSel).join('')}
          ${csColl || nOn ? '<button class="btn cs-clear" data-csclear>Clear all</button>' : ''}
        </aside>
        <div class="cs-scrim" data-csside-x aria-hidden="true"></div>
        <div class="cs-main">
          <div class="cs-bar"><button type="button" class="btn cs-ftoggle" data-csside aria-controls="cs-side" aria-expanded="${open}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>Filters${nOn ? ` <span class="tab-n">${nOn}</span>` : ''}</button><span class="muted">${list.length} shown${searchTerm ? ` matching “${esc(searchTerm)}”` : ''}</span></div>
          <div class="cs-grid">${list.slice(0, 120).map(csTile).join('') || '<div class="empty">Nothing matches. That may be whitespace: <a href="#/cases/whitespace">see the grid</a>.</div>'}</div>${list.length > 120 ? `<p class="muted">Showing 120 of ${list.length}; narrow the filters.</p>` : ''}
        </div>
      </div>`;
  }
  function wsCell(seg, mkt) {
    const recs = CS.records.filter((r) => (r.tags.segment || []).includes(seg) && (r.tags.market || []).includes(mkt) && matchQ(r, Object.fromEntries(Object.entries(wsF).filter(([, v]) => v).map(([g, v]) => [g, [v]]))));
    const written = recs.filter((r) => r.kind === 'case-study' && r.read !== 'search-snippet-only');
    const photos = recs.filter((r) => (r.kind === 'project' && !r.written_as) || r.kind === 'web-find');
    const target = CS.targets.find((t) => t.segment === seg && t.market === mkt);
    return { written, photos, target, unread: recs.filter((r) => r.read === 'search-snippet-only') };
  }
  function csWhitespace() {
    if (!CS.tax) return '';
    const mk = CS.tax.grid.markets.concat(['MARINE']);
    const segs = CS.tax.groups.segment.tags;
    let covered = 0, total = 0;
    const rows = segs.map((sg) => `<tr><th scope="row">${esc(sg.label)}</th>${mk.map((m) => {
      const marine = sg.id.startsWith('marine'); if (marine !== (m === 'MARINE')) return '<td class="ws na" aria-label="not applicable"></td>';
      const c = wsCell(sg.id, m); total++; if (c.written.length) covered++;
      const cls = c.written.length ? 'w' : c.photos.length ? 'p' : 'e';
      const lab = c.written.length ? `${c.written.length}` : c.photos.length ? `${c.photos.length} ph` : c.target ? (c.target.priority === 'owner' ? 'Priority' : 'Suggested') : '';
      return `<td class="ws ${cls} ${c.target ? 't-' + c.target.priority : ''}"><button data-ws="${sg.id}|${m}" aria-label="${esc(sg.label)}, ${esc(m)}: ${c.written.length} written, ${c.photos.length} photo-only${c.target ? ', ' + c.target.priority + ' target' : ''}">${lab}</button></td>`; }).join('')}</tr>`).join('');
    const fsel = (g) => `<label class="muted" style="font-size:13px">${esc(CS.tax.groups[g].label)} <select data-wsf="${g}"><option value="">Any</option>${CS.tax.groups[g].tags.map((t) => `<option value="${t.id}" ${wsF[g] === t.id ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}</select></label>`;
    const owner = CS.targets.filter((t) => t.priority === 'owner'), sugg = CS.targets.filter((t) => t.priority !== 'owner');
    return `<div class="ph"><div><span class="label">Case-study whitespace</span><h1>Stories Still To Tell</h1><p>${covered} of ${total} segment × market cells have a written case study. Dark: written · mid: photos only, never written up · outlined: priority to fill. Filter by product, space or install to find narrower gaps ("no pergola story in Australia").</p></div>
      <div class="btns"><button class="btn" data-wscsv>${FRAMED ? ic.copy + 'Copy CSV' : ic.down + 'Download CSV'}</button></div></div>
      ${csTabs('whitespace')}
      <div class="toolbar"><span class="muted">Click a cell for what exists or the outreach brief.</span><span class="btns">${fsel('product')}${fsel('space')}${fsel('install')}</span></div>
      <div class="tbl-wrap"><table class="data wsgrid"><thead><tr><th></th>${mk.map((m) => `<th>${esc(m === 'MARINE' ? 'At sea' : m)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
      <div id="wsdetail"></div>
      <div class="two"><div><div class="sec-h"><h2>Owner priorities</h2></div><ul class="list">${owner.map((t) => `<li><button class="row linkish" data-ws="${t.segment}|${t.market}"><span class="t" style="font-size:16px">${esc(TG('segment', t.segment))} · ${esc(t.market)}</span><span class="muted">${esc(t.angle)}</span></button></li>`).join('')}</ul></div>
      <div><div class="sec-h"><h2>Suggested next</h2></div><ul class="list">${sugg.map((t) => `<li><button class="row linkish" data-ws="${t.segment}|${t.market}"><span class="t" style="font-size:16px">${esc(TG('segment', t.segment))} · ${esc(t.market)}</span><span class="muted">${esc(t.angle)}</span></button></li>`).join('')}</ul></div></div>`;
  }
  function wsDetail(seg, m) {
    const c = wsCell(seg, m), sg = TG('segment', seg), t = c.target;
    const recLink = (r) => `<li>${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title || r.id)}</a>` : esc(r.title || r.id)} <span class="muted">${esc(r.location || '')}</span></li>`;
    const cap = `#/cases/capture?segment=${encodeURIComponent(seg)}&market=${encodeURIComponent(m)}`;
    return `<section class="card" style="margin-top:18px"><span class="label">${esc(m === 'MARINE' ? 'At sea' : m)}</span><h2 style="margin-top:4px">${esc(sg)}</h2>
      ${c.written.length ? `<p><b>Written case studies</b></p><ul>${c.written.map(recLink).join('')}</ul>` : '<p class="vcount">No written case study.</p>'}
      ${c.photos.length ? `<p><b>Photographed, never written up</b>: the fastest win is to write one of these.</p><ul>${c.photos.map(recLink).join('')}</ul>` : ''}
      ${c.unread.length ? `<p><b>Known from a search listing only</b></p><ul>${c.unread.map(recLink).join('')}</ul>` : ''}
      ${t ? `<div class="callout"><b>${t.priority === 'owner' ? 'Owner priority' : 'Suggested target'}: ${esc(t.angle)}</b><dl class="kv" style="margin-top:10px"><dt>Why</dt><dd>${esc(t.why)}</dd><dt>Who to approach</dt><dd>${esc(t.prospects)}</dd>
        <dt>Lead with</dt><dd>${t.lead_with.map((x) => esc(TG('product', x))).join(', ')}, with ${esc(t.controls)}</dd><dt>Capture</dt><dd>${esc(t.capture)}</dd><dt>Owner</dt><dd>${esc(t.owner)}</dd></dl></div>`
        : (!c.written.length ? `<p class="muted">Not prioritised yet. Add it to <code>data/case-study-targets.json</code> with an owner, or capture a project now.</p>` : '')}
      <div class="btns"><a class="btn primary" href="${cap}">Capture a ${esc(sg.toLowerCase())} project</a></div></section>`;
  }
  function csCSV() {
    const mk = CS.tax.grid.markets.concat(['MARINE']); const lines = [['segment', 'market', 'written', 'photo_only', 'target', 'angle', 'owner'].join(',')];
    for (const sg of CS.tax.groups.segment.tags) for (const m of mk) { if (sg.id.startsWith('marine') !== (m === 'MARINE')) continue; const c = wsCell(sg.id, m);
      lines.push([sg.label, m, c.written.length, c.photos.length, c.target?.priority || '', c.target?.angle || '', c.target?.owner || ''].map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')); }
    return lines.join('\n');
  }
  function casesPage(sub) {
    const [k, qs] = (location.hash.split('/cases/')[1] || '').split('?');
    if (k === 'whitespace') return csWhitespace();
    if (k === 'capture') return `<div class="ph"><div><span class="label">Case studies</span><h1>Share A Project With Us</h1><p>Standing in a space that Bromic warms? Capture the place, the people, the heaters and controls, the photographs and the approvals while it is all in front of you. It saves as you go, until you download the record.</p></div>
      <div class="btns"><a class="btn" href="tools/CS-capture/index.html?${FRAMED ? 'framed=1&' : ''}${qs || ''}" target="_blank" rel="noopener">${ic.ext}Open full page</a></div></div>${csTabs('capture')}
      <iframe class="tool-frame" style="min-height:1400px" src="tools/CS-capture/index.html?embed=1${FRAMED ? '&framed=1' : ''}${qs ? '&' + qs : ''}" title="Case-study capture"></iframe>`;
    return csLibrary();
  }

  // ---------- bromic.com inventory ----------
  let siteF = { kind: '', aud: '', stg: '', issues: '', market: '' };
  const KINDS = { page: 'Page', landing: 'Landing page', product: 'Product', 'case-study': 'Case study', press: 'Press', blog: 'Blog post', podcast: 'Podcast', gallery: 'Gallery photo' };
  function sitePage() {
    const S = H.site || [];
    if (!S.length) return '<div class="empty">No bromic.com inventory yet. Run <code>python3 scripts/merge_site_inventory.py</code>.</div>';
    const words = S.filter((r) => r.kind !== 'gallery');
    const list = words.filter((r) => (!siteF.kind || r.kind === siteF.kind) && (!siteF.aud || r.audience.includes(siteF.aud)) && (!siteF.stg || r.stage.includes(siteF.stg))
      && (!siteF.issues || r.issues.length) && (!siteF.market || r.market === siteF.market) && (!searchTerm || (r.title + ' ' + r.summary + ' ' + r.q + ' ' + r.products.join(' ')).toLowerCase().includes(searchTerm)));
    const cnt = (a, s) => words.filter((r) => r.audience.includes(a) && r.stage.includes(s)).length;
    const max = Math.max(1, ...AK.flatMap((a) => SK.map((s) => cnt(a, s))));
    const kinds = Object.keys(KINDS).filter((k) => S.some((r) => r.kind === k));
    const sel = (k, opts, label, names = {}) => `<label class="muted" style="font-size:13px">${label} <select data-sitef="${k}"><option value="">All</option>${opts.map((o) => `<option value="${esc(o)}" ${siteF[k] === o ? 'selected' : ''}>${esc(names[o] || o)}</option>`).join('')}</select></label>`;
    const nIssues = words.reduce((n, r) => n + r.issues.length, 0);
    return `<div class="ph"><div><span class="label">bromic.com</span><h1>bromic.com Today</h1><p>${words.length} pages and ${S.length - words.length} gallery photos read on 29 Oct 2026, summarised in our words, mapped to audience and stage. ${nIssues} issues logged. Figures quoted here are leads to check on the live page, not sources.</p></div></div>
      <div class="two"><div><div class="sec-h"><h2>Coverage by journey cell</h2></div>
      <div class="tbl-wrap"><table class="data heat"><thead><tr><th></th>${SK.map((s) => `<th>${esc(STG[s].name)}</th>`).join('')}</tr></thead><tbody>
      ${AK.map((a) => `<tr><th>${esc(AUD[a].name)}</th>${SK.map((s) => { const n = cnt(a, s); return `<td><button class="cellbtn" data-sitecell="${a}|${s}" style="background:rgba(239,65,35,${(n / max * 0.55).toFixed(2)})">${n}</button></td>`; }).join('')}</tr>`).join('')}
      </tbody></table></div><p class="muted" style="font-size:13px">Pages per cell (a page can sit in several). Pale cells are where bromic.com has least to offer that reader.</p></div>
      <div><div class="sec-h"><h2>By type</h2></div><ul class="list">${kinds.map((k) => `<li><button class="row linkish" data-sitef-kind="${k}"><span class="t" style="font-size:16px">${esc(KINDS[k])}</span><span class="muted">${S.filter((r) => r.kind === k).length}</span></button></li>`).join('')}</ul></div></div>
      <div class="toolbar"><span class="muted">${list.length} of ${words.length} pages${searchTerm ? ` matching “${esc(searchTerm)}”` : ''}</span><span class="btns">${sel('kind', kinds.filter((k) => k !== 'gallery'), 'Type', KINDS)}${sel('market', [...new Set(words.map((r) => r.market).filter(Boolean))].sort(), 'Market')}${sel('aud', AK, 'Audience')}${sel('stg', SK, 'Stage', Object.fromEntries(SK.map((s) => [s, STG[s].name])))}<label class="muted" style="font-size:13px"><input type="checkbox" data-sitef="issues" ${siteF.issues ? 'checked' : ''}> With issues</label></span></div>
      <div class="sitelist">${list.map((r) => `<details class="oq"><summary><span class="chip">${esc(KINDS[r.kind] || r.kind)}</span>${rvBadge(r)} <b>${esc(r.title || r.url)}</b>${r.market ? ` <span class="chip">${esc(r.market)}</span>` : ''}${r.read === 'search-snippet-only' ? ' <span class="chip warn">Search listing only</span>' : ''} <span class="muted" style="font-size:13px">${r.audience.join(' ')} · ${r.stage.join(' ')}${r.issues.length ? ` · <span class="vcount">${r.issues.length} issue${r.issues.length > 1 ? 's' : ''}</span>` : ''}</span></summary>
        <p>${esc(r.summary)}</p>${r.q ? `<p class="muted">Answers: “${esc(r.q)}”</p>` : ''}
        <dl class="kv"><dt>URL</dt><dd>${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.url.replace(/^https:\/\/www\./, ''))}</a>` : 'No URL found'}${r.also && r.also.length ? ` · also on <a href="${esc(r.also[0])}" target="_blank" rel="noopener">bromic.com.au</a>` : ''}</dd>
        ${r.customer ? `<dt>Customer</dt><dd>${esc(r.customer)}${r.location ? ', ' + esc(r.location) : ''}${r.segment ? ' · ' + esc(r.segment) : ''}</dd>` : ''}
        ${r.products.length ? `<dt>Products</dt><dd>${esc(r.products.join(', '))}</dd>` : ''}<dt>Controls named</dt><dd>${r.controls ? 'Yes' : '<span class="vcount">No</span>'}</dd>
        ${r.cta.length ? `<dt>Calls to action</dt><dd>${r.cta.map((c) => esc(c.label)).join(' · ')}${r.gated ? ' (gated)' : ''}</dd>` : ''}
        ${r.downloads.length ? `<dt>Downloads</dt><dd>${esc(r.downloads.join(', '))}</dd>` : ''}${r.people.length ? `<dt>People quoted</dt><dd>${esc(r.people.join('; '))}</dd>` : ''}
        <dt>Images</dt><dd>${r.images}</dd>${r.facts ? `<dt>Spec values</dt><dd>${r.facts} (in data/site-inventory.json)</dd>` : ''}</dl>
        ${r.stats.length ? `<p class="label" style="margin-top:12px">Statistics on the page</p><ul>${r.stats.map((x) => `<li>${esc(x.claim)} <span class="muted">— ${x.source_named ? esc(x.source_named) : '<span class="vcount">no source named</span>'}</span></li>`).join('')}</ul>` : ''}
        ${r.issues.length ? `<p class="label" style="margin-top:12px">Issues</p><ul>${r.issues.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</details>`).join('')}</div>`;
  }

  // ---------- feedback: every element → a GitHub issue the content team works through and closes ----------
  // The Hub is static, so feedback becomes an issue in the repo, marked "[Feedback]" with a machine-readable block naming the
  // element. The project notes say to read open feedback first, implement it, commit "Fixes #N" and redeploy.
  const REPO = 'aayuvis/Bromic_Marketing';
  const FB_TYPES = ['Correction', 'Content', 'Design', 'Data or source', 'Idea'];
  let fbIssues = null; let fbLoading = false;
  const fbCtx = () => {
    const raw = location.hash.replace(/^#\/?/, ''), h = raw.split(/[?#]/)[0], anc = raw.split('#')[1]; const [p, a] = h.split('/');
    if (p === 'item' && ITEM[a]) return { element: `item:${a}`, label: `${a} · ${ITEM[a].title}` };
    if (p === 'tool') return { element: `tool:${a}`, label: `Tool ${a}` };
    if (p === 'journey' && a) return { element: `cell:${a}`, label: `Journey cell ${a}` };
    if (p === 'assets' && a) return { element: `asset:${a}`, label: `Backlog ${a}` };
    if (p === 'cases' && CSR[a]) return { element: `case:${a}`, label: CSR[a].title || a };
    if (p === 'cases') return { element: `cases:${a || 'library'}`, label: `Case studies${a ? ' · ' + a : ''}` };
    return { element: `page:${p || 'home'}`, label: `${(p || 'overview').replace(/^./, (c) => c.toUpperCase())} page` };
  };
  function fbParse(body) { const m = /<!-- bromic-(?:feedback|edit) v1 -->([\s\S]*?)\n---/.exec(body || ''); const o = {}; if (m) for (const l of m[1].split('\n')) { const i = l.indexOf(':'); if (i > 0) o[l.slice(0, i).trim()] = l.slice(i + 1).trim(); } return o; }
  async function fbLoad(force) {
    if (fbLoading || (fbIssues && !force)) return fbIssues;
    try { const c = JSON.parse(sessionStorage.getItem('fb-cache') || 'null'); if (!force && c && Date.now() - c.t < 5 * 60e3) { fbIssues = c.d; return fbIssues; } } catch {}
    fbLoading = true;
    try {
      const r = await fetch(`https://api.github.com/repos/${REPO}/issues?state=all&per_page=100&sort=updated`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!r.ok) throw new Error(r.status);
      fbIssues = (await r.json()).filter((i) => !i.pull_request && /^\[(Feedback|Edit)\]/i.test(i.title)).map((i) => ({ n: i.number, title: i.title, state: i.state, url: i.html_url, at: i.updated_at, comments: i.comments, ...fbParse(i.body) }));
      try { sessionStorage.setItem('fb-cache', JSON.stringify({ t: Date.now(), d: fbIssues })); } catch {}
    } catch { fbIssues = fbIssues || []; fbIssues.failed = true; }
    fbLoading = false; return fbIssues;
  }
  const fbFor = (el) => (fbIssues || []).filter((i) => i.element === el || (el.startsWith('item:') && i.element === el));
  function fbList(list) {
    if (!list.length) return '<p class="muted" style="font-size:13px;margin:0">No feedback yet.</p>';
    return `<ul class="fb-list">${list.map((i) => `<li><span class="chip ${i.state === 'closed' ? 'ok' : 'warn'}">${i.state === 'closed' ? 'Done' : 'Open'}</span> <a href="${esc(i.url)}" target="_blank" rel="noopener">#${i.n} ${esc(i.title.replace(/^\[Feedback\]\s*/i, ''))}</a>${i.section ? `<span class="muted"> · ${esc(i.section)}</span>` : ''}</li>`).join('')}</ul>`;
  }
  function fbOpen(extra = {}) {
    const ctx = { ...fbCtx(), ...extra };
    document.querySelector('.fb-dialog')?.remove();
    const el = document.createElement('div'); el.className = 'fb-dialog'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Give feedback');
    el.innerHTML = `<form class="fb-card"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:12px"><div><span class="label">Feedback</span><h3 style="font-size:20px;margin:4px 0 0">${esc(ctx.label)}</h3>${ctx.section ? `<p class="muted" style="margin:2px 0 0;font-size:13px">Section: ${esc(ctx.section)}</p>` : ''}</div><button type="button" class="x" aria-label="Close">×</button></div>
      ${ctx.quote ? `<blockquote class="fb-quote">${esc(ctx.quote.slice(0, 400))}</blockquote>` : ''}
      <fieldset class="fb-types"><legend class="label">Kind</legend>${FB_TYPES.map((t, i) => `<label><input type="radio" name="fbt" value="${esc(t)}" ${i === (ctx.quote ? 0 : 1) ? 'checked' : ''}> ${esc(t)}</label>`).join('')}</fieldset>
      <label class="label" for="fb-text">What should change</label>
      <textarea id="fb-text" required placeholder="Be specific: what is wrong or missing, and what it should say or do instead."></textarea>
      <label class="label" for="fb-who">Your name (optional)</label><input id="fb-who" type="text" placeholder="So the content team can follow up">
      <div class="btns" style="margin-top:14px"><button class="btn primary" type="submit">${ic.ext}Send via GitHub</button><button class="btn" type="button" data-fbcopy>${ic.copy}Copy instead</button></div>
      <p class="muted" style="font-size:12.5px;margin:10px 0 0">This opens a pre-filled issue on GitHub (sign in once). The content team works through open feedback, makes the change and closes the issue with a note of what changed. No GitHub account? Copy it and send it to marketing.</p></form>`;
    const body = () => {
      const t = el.querySelector('input[name=fbt]:checked')?.value || 'Content';
      return `<!-- bromic-feedback v1 -->\nelement: ${ctx.element}\n${ctx.section ? `section: ${ctx.section}\n` : ''}type: ${t}\npage: ${location.href}\n${H.commit ? `commit: ${H.commit}\n` : ''}${el.querySelector('#fb-who').value ? `from: ${el.querySelector('#fb-who').value}\n` : ''}---\n\n${ctx.quote ? `> ${ctx.quote.replace(/\n+/g, ' ').slice(0, 600)}\n\n` : ''}${el.querySelector('#fb-text').value}\n`;
    };
    const title = () => `[Feedback] ${ctx.element.replace(/^item:/, '')}${ctx.section ? ' · ' + ctx.section.slice(0, 40) : ''}: ${el.querySelector('#fb-text').value.trim().split(/\s+/).slice(0, 8).join(' ')}`;
    const close = () => { el.remove(); document.removeEventListener('keydown', k); };
    const k = (e) => { if (e.key === 'Escape') close(); };
    el.addEventListener('click', (e) => { if (e.target === el || e.target.classList.contains('x')) close(); if (e.target.closest('[data-fbcopy]')) { if (!el.querySelector('#fb-text').value.trim()) { el.querySelector('#fb-text').focus(); return; } copy(title() + '\n\n' + body(), 'Feedback copied'); } });
    el.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault(); if (!el.querySelector('#fb-text').value.trim()) return;
      const u = `https://github.com/${REPO}/issues/new?labels=feedback&title=${encodeURIComponent(title())}&body=${encodeURIComponent(body())}`;
      const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
      sessionStorage.removeItem('fb-cache'); toast('GitHub opened in a new tab: press "Submit new issue" there'); close();
    });
    document.addEventListener('keydown', k); document.body.appendChild(el); el.querySelector('#fb-text').focus();
  }
  // Section comment buttons on headings, and "Comment on this" for selected text, inside any readable page.
  function fbDecorate() {
    const prose = $('.prose'); if (prose && !prose.dataset.fb && !document.body.classList.contains('ed-editing')) {
      prose.dataset.fb = '1';
      prose.querySelectorAll('h2, h3').forEach((h) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'fb-h'; b.dataset.fbsection = h.textContent.trim(); b.title = 'Comment on this section'; b.setAttribute('aria-label', 'Comment on the section ' + h.textContent.trim()); b.innerHTML = ic.chat; h.appendChild(b); });
    }
    const slot = $('#fb-panel'); if (slot) fbLoad().then((l) => { const c = fbCtx(); slot.innerHTML = l?.failed ? `<p class="muted" style="font-size:13px;margin:0">Feedback could not be loaded. <a href="https://github.com/${REPO}/issues?q=%5BFeedback%5D" target="_blank" rel="noopener">See it on GitHub</a>.</p>` : fbList(fbFor(c.element)); });
    const all = $('#fb-all'); if (all) fbLoad(true).then((l) => { all.innerHTML = l?.failed ? `<p class="muted">Could not reach GitHub just now. <a href="https://github.com/${REPO}/issues?q=%5BFeedback%5D" target="_blank" rel="noopener">Open the feedback list on GitHub</a>.</p>` : `<p class="muted" style="font-size:13px">${l.filter((i) => i.state === 'open').length} open · ${l.filter((i) => i.state === 'closed').length} done</p>${fbList(l)}`; });
  }
  let fbSel = null;
  document.addEventListener('selectionchange', () => {
    clearTimeout(fbSel); fbSel = setTimeout(() => {
      const s = window.getSelection(); const chip = $('#fb-sel');
      const txt = s && String(s).trim(); const inProse = s && s.rangeCount && s.anchorNode && s.anchorNode.parentElement?.closest('.prose, .cs-card, .cs-detail, .cell-detail, .tbl-wrap');
      if (!txt || txt.length < 3 || !inProse || document.body.classList.contains('ed-editing')) { if (chip) chip.hidden = true; return; }
      const r = s.getRangeAt(0).getBoundingClientRect(); const c = chip || Object.assign(document.createElement('button'), { id: 'fb-sel', type: 'button', className: 'btn primary fb-sel', innerHTML: ic.chat + 'Comment on this' });
      if (!chip) document.body.appendChild(c);
      c.hidden = false; c.style.top = Math.max(8, window.scrollY + r.top - 44) + 'px'; c.style.left = Math.max(8, Math.min(window.scrollX + r.left, window.scrollX + innerWidth - 190)) + 'px'; c.dataset.quote = txt;
      const h = [...document.querySelectorAll('.prose h2, .prose h3')].filter((x) => x.compareDocumentPosition(s.anchorNode) & Node.DOCUMENT_POSITION_FOLLOWING).pop(); c.dataset.section = h ? h.textContent.trim() : '';
    }, 180);
  });

  // ---------- export ----------
  function exportHTML(it) {
    const faq = it.faq.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: it.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) })}<\/script>` : '';
    const art = it.type === 'article' || it.type === 'kb' ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: it.title, description: it.meta_description || it.summary, publisher: { '@type': 'Organization', name: 'Bromic Heating' }, dateModified: it.updated })}<\/script>` : '';
    const body = it.html.replace(/src="images\//g, 'src="https://REPLACE-WITH-MEDIA-LIBRARY/');
    const srcs = it.sources.length ? `<h2>Sources</h2><ol>${it.sources.map((s) => `<li id="src-${esc(it.id)}-${esc(s.id)}">${esc(s.publisher)}${s.title ? ', ' + esc(s.title) : ''}${s.year ? ' (' + esc(s.year) + ')' : ''}${/^https?:/.test(s.url || '') ? `. <a href="${esc(s.url)}">${esc(s.url)}</a>` : ''}</li>`).join('')}</ol>` : '';
    return `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>${esc(it.title)}</title><meta name="description" content="${esc(it.meta_description || it.summary)}">\n${art}\n${faq}\n</head><body>\n<!-- ${esc(it.id)} · ${esc(it.status)} · reviewer: ${esc(it.owner_review)} · VERIFY flags: ${it.verifies.length}. Draft — do not publish before sign-off. -->\n<h1>${esc(it.title)}</h1>\n${body}\n${srcs}\n${it.cta ? `<p><a class="bromic-cta" data-asset="${esc(it.cta.asset)}" href="#">${esc(it.cta.label)}</a></p>` : ''}\n</body></html>`;
  }


  // ---------- product marketing: one framework per launch (data/product-marketing/*.json) ----------
  let pmTab = 'm1', pmUser = '', pmClaims = true;
  const WLAB = { 3: 'Matters most', 2: 'Matters', 1: 'Nice to have' };
  function pmPage(id) {
    const all = H.pm || [];
    const P = all.find((x) => x.id === id) || all[0];
    if (P && pmTab === 'm2' && !(P.m2 || []).length) pmTab = 'm1';
    if (P && pmTab === 'm5' && !(P.training || P.emails || P.one_pagers)) pmTab = 'm1';
    if (!P) return '<div class="empty">No product frameworks yet.</div>';
    const U = P.user_types, B = P.benefits;
    const users = pmUser ? U.filter((u) => u.id === pmUser) : U;
    const vf = (t) => esc(t).replace(/\[\[VERIFY:([^\]]*)\]\]/g, '<mark class="verify">To verify:$1</mark>');
    const tierCards = (P.tiers || []).map((t) => `<article class="pm-tier"><div class="pm-tier-pic">${img(t.image)}</div>
      <span class="label">${esc(t.tier)}</span><h3>${esc(t.name)}</h3><p class="pm-win">Wins on ${esc(t.win_on.toLowerCase())}</p>
      <dl class="kv"><dt>Colours</dt><dd>${esc(t.colours)}</dd><dt>Fascia</dt><dd>${esc(t.fascia)}</dd><dt>Recessing</dt><dd>${esc(t.recessing)}</dd><dt>List price</dt><dd>${esc(t.price)}</dd></dl>
      <ul>${t.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></article>`).join('');
    const top = (u) => B.filter((b) => !b.proposed).map((b) => ({ b, c: P.m1[u.id][b.id] })).filter((x) => x.c && x.c.w === 3);
    const bRow = (b) => `<th scope="row" class="pm-b${b.proposed ? ' prop' : ''}"><b>${esc(b.name)}</b><small>${esc(b.what)}</small>${b.proposed ? '<span class="pm-prop">Proposed</span>' : ''}</th>`;
    const userHead = users.map((u) => `<th scope="col"><button type="button" class="pm-u${pmUser === u.id ? ' on' : ''}" data-pmuser="${u.id}" title="${esc(u.who)}">${esc(u.name)}</button></th>`).join('');
    let body = '';
    if (pmTab === 'm1') {
      body = `<div class="pm-intro"><p>What matters most to each buyer, and the claim that lands with them. Colour shows weight; read across a row to see one benefit through every pair of eyes, or down a column for one buyer's story.</p>
        <label class="pm-toggle"><input type="checkbox" data-pmclaims ${pmClaims ? 'checked' : ''}> Show claims</label></div>
        ${P.spec_verify && ['INS', 'BLD', 'ARC'].includes(pmUser) ? `<p class="muted" style="font-size:13px;margin:0 0 10px">Trade claims quote figures; where a figure is Series I's it says so. ${vf(P.spec_verify)}</p>` : ''}
        ${pmUser ? `<div class="pm-focus"><span class="label">Lead with, for ${esc(U.find((u) => u.id === pmUser).name.toLowerCase())}</span><ol>${top(U.find((u) => u.id === pmUser)).map((x) => `<li><b>${esc(x.b.name)}.</b> ${esc(x.c.claim)}</li>`).join('')}</ol></div>` : ''}
        <div class="pm-wrap"><table class="pm-grid${pmClaims ? '' : ' compact'}"><thead><tr><th class="pm-corner">Benefit field</th>${userHead}</tr></thead><tbody>
        ${B.map((b) => `<tr>${bRow(b)}${users.map((u) => { const c = P.m1[u.id][b.id] || { w: 0, claim: '' }; return `<td class="w${c.w}"><span class="pm-w">${esc(WLAB[c.w] || '')}</span>${pmClaims ? `<p>${esc(c.claim)}</p>` : ''}</td>`; }).join('')}</tr>`).join('')}
        </tbody></table></div>
        <div class="legend"><span><i class="pm-sw w3"></i>Matters most</span><span><i class="pm-sw w2"></i>Matters</span><span><i class="pm-sw w1"></i>Nice to have</span></div>`;
    } else if (pmTab === 'm2') {
      const BADGE = { new: 'New', better: 'Improved', same: 'Carried over', changed: 'Changed' };
      const M2 = P.m2_label || { left: 'Tungsten Series I', right: 'Tungsten Series II', intro: "Series II against today's Tungsten (Series I), benefit by benefit: what changed, and the line that sells the change." };
      body = `<div class="pm-intro"><p>${esc(M2.intro || '')}</p></div>
        ${P.m2.length ? `<div class="pm-wrap"><table class="pm-grid pm-cmp"><thead><tr><th class="pm-corner">Benefit field</th><th>${esc(M2.left)}</th><th>${esc(M2.right)}</th><th>What it means</th></tr></thead><tbody>
        ${P.m2.map((r) => { const b = B.find((x) => x.id === r.benefit) || { name: r.benefit, what: '' }; return `<tr>${bRow(b)}<td>${vf(r.s1)}</td><td><span class="pm-badge ${esc(r.change)}">${esc(BADGE[r.change] || r.change)}</span> ${vf(r.s2)}</td><td><p>${vf(r.so_what)}</p></td></tr>`; }).join('')}
        </tbody></table></div>` : '<div class="empty">Research in progress.</div>'}`;
    } else if (pmTab === 'm4') {
      const segs = [...new Set((P.ad_briefs || []).map((a) => a.segment))];
      const adCard = (a) => `<article class="pm-ad"><div class="pm-phone"><div class="pm-ph-top"><span class="pm-ph-av">B</span><b>bromicheating</b><span class="muted">Sponsored</span></div>
          <div class="pm-ph-img">${img(a.images[0], '', false)}</div><div class="pm-ph-cta"><span>${esc(a.cta)}</span><span>›</span></div>
          <div class="pm-ph-txt"><b>${esc(a.headline)}</b><p>${esc(a.primary_text)}</p></div></div>
        <div class="pm-ad-b"><span class="label">${esc(a.segment)} · ${esc(a.format)}</span><h3>${esc(a.name)}</h3>
          <dl class="kv"><dt>Objective</dt><dd>${esc(a.objective)}</dd><dt>Hook</dt><dd>${esc(a.hook)}</dd><dt>Visual</dt><dd>${esc(a.visual)}</dd>
          ${a.cards ? `<dt>Cards</dt><dd><ol>${a.cards.map((c) => `<li>${esc(c)}</li>`).join('')}</ol></dd>` : ''}
          <dt>Claims used</dt><dd><ul>${a.claims.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></dd>
          <dt>Must carry</dt><dd><ul>${a.mandatory.map((c) => `<li>${vf(c)}</li>`).join('')}</ul></dd><dt>Measure</dt><dd>${esc(a.kpi)}</dd></dl>
          <div class="pm-ad-imgs">${a.images.map((i) => img(i)).join('')}</div></div></article>`;
      body = `<div class="pm-intro"><p>The assets this launch needs, each with the claims it carries, and creative briefs for Instagram: one set for homeowners, one for builders and installers. Copy follows the Bromic voice; numbers lead for the trade.</p></div>
        ${segs.map((sg) => `<section class="pm-adsec"><div class="pm-sec-h"><span class="label">Instagram</span><h2>${esc(sg)}</h2></div>${(P.ad_briefs || []).filter((a) => a.segment === sg).map(adCard).join('')}</section>`).join('')}
        ${(P.carousels || []).map((c) => `<section class="pm-adsec"><div class="pm-sec-h"><span class="label">Instagram carousel · ${esc(c.segment)}</span><h2>${esc(c.name)}</h2></div>
          <p class="muted">${esc(c.format)} · ${esc(c.objective)} · Measure: ${esc(c.kpi)}</p>
          <div class="pm-car">${c.cards.map((k, i) => `<figure><img loading="lazy" src="decks/carousels/${esc(c.id)}-${i + 1}.jpg" alt="${esc(k.headline)}"><figcaption><b>${esc(k.headline)}</b> ${esc(k.body)}</figcaption></figure>`).join('')}</div>
          <p class="pm-must"><b>Must carry:</b> ${c.mandatory.map(esc).join(' ')}</p></section>`).join('')}
        ${(P.storyboards || []).map((b) => `<section class="pm-adsec"><div class="pm-sec-h"><span class="label">Storyboard · ${esc(b.segment)}</span><h2>${esc(b.name)}</h2></div>
          <p class="muted">${esc(b.format)} · Objective: ${esc(b.objective)} · Measure: ${esc(b.kpi)}</p>
          <a href="${esc(b.board)}" target="_blank" rel="noopener"><img class="pm-sb" loading="lazy" src="${esc(b.board)}" alt="${esc(b.name)}: four-frame storyboard"></a>
          <ol class="pm-frames">${b.frames.map((f) => `<li>${esc(f)}</li>`).join('')}</ol>
          <p class="pm-must"><b>Must carry:</b> ${b.mandatory.map(esc).join(' ')}</p></section>`).join('')}
        ${P.visuals_note ? `<p class="muted" style="font-size:13px">${esc(P.visuals_note)}</p>` : ''}
        <div class="pm-sec-h"><span class="label">Launch kit</span><h2>Assets To Create</h2></div>
        <div class="pm-wrap"><table class="pm-grid"><thead><tr><th>Asset</th><th>Channel</th><th>For</th><th>Claims it carries</th><th>Brief</th><th>Owner</th></tr></thead><tbody>
        ${(P.assets_to_create || []).map((a) => `<tr><th scope="row" class="pm-b"><b>${esc(a.name)}</b></th><td>${esc(a.channel)}</td><td>${esc(a.audience)}</td><td><ul>${a.claims.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></td><td>${esc(a.brief)}</td><td>${esc(a.owner)}</td></tr>`).join('')}
        </tbody></table></div>`;
    } else if (pmTab === 'm5') {
      const Tr = P.training || {}, E = P.emails || [], O = P.one_pagers || [], N = P.next_steps;
      const pts = (a) => `<ul>${(a || []).map((x) => `<li>${typeof x === 'string' ? vf(x) : x.q ? `<b>${esc(x.q)}</b> ${vf(x.a || '')}` : `<b>${esc(x.lead || '')}</b> ${vf(x.rest || '')}`}</li>`).join('')}</ul>`;
      body = `${(Tr.plan || []).length ? `<div class="pm-sec-h"><span class="label">Training</span><h2>Who Learns What, And How</h2></div><div class="pm-wrap"><table class="pm-grid"><thead><tr><th>Audience</th><th>Modules</th><th>Format</th><th>Time</th><th>Outcome</th></tr></thead><tbody>${Tr.plan.map((r) => `<tr><th scope="row" class="pm-b"><b>${esc(r.audience)}</b></th><td>${esc(r.modules)}</td><td>${esc(r.format)}</td><td>${esc(r.time)}</td><td>${esc(r.outcome)}</td></tr>`).join('')}</tbody></table></div>` : ''}
        ${(Tr.modules || []).length ? `<div class="pm-mods">${Tr.modules.map((m) => `<article class="pm-mod"><span class="pm-pn">${esc(m.no)}</span><h3>${esc(m.title)}</h3>${pts(m.points)}${(m.check || []).filter(Boolean).length ? `<p class="label">Knowledge check</p>${pts(m.check)}` : ''}</article>`).join('')}</div>` : ''}
        ${O.length ? `<div class="pm-sec-h"><span class="label">One-pagers</span><h2>One Page For Every Audience</h2></div><div class="pm-ops">${O.map((o) => `<article class="pm-op">${o.image ? `<div class="pm-op-pic">${img(o.image)}</div>` : ''}<div><span class="label">${esc(o.audience)}</span><h3>${esc(o.title)}</h3><p>${vf(o.intro || '')}</p>${pts(o.points)}<p class="pm-cta">${esc(o.cta || '')}</p>${o.footnote ? `<p class="muted" style="font-size:12px">${vf(o.footnote)}</p>` : ''}</div></article>`).join('')}</div>` : ''}
        ${E.length ? `<div class="pm-sec-h"><span class="label">Launch emails</span><h2>Four Emails, Four Audiences</h2></div><div class="pm-mails">${E.map((m) => `<article class="pm-mail"><span class="label">${esc(m.audience)}</span><h3>${esc(m.subject)}</h3><p class="muted">${esc(m.preview || '')}</p><p>${esc(m.intro || '')}</p>${pts(m.points)}<p class="muted" style="font-size:13px">${vf(m.close || '')}</p><p class="pm-cta">${esc(m.cta || '')}</p>${(m.assets || []).length ? `<p class="muted" style="font-size:12px">Assets: ${m.assets.map(esc).join(' · ')}</p>` : ''}</article>`).join('')}</div>` : ''}
        ${N ? `<div class="pm-sec-h"><span class="label">Next steps</span><h2>Clear Asks, Clear Owners</h2></div><p class="cm-test">${esc(N.note || '')}</p><div class="pm-mails">${(N.owners || []).map((o) => `<article class="pm-mail"><h3>${esc(o.role)}</h3>${pts(o.asks)}</article>`).join('')}</div>` : ''}`;
    } else {
      const M3 = P.m3 || {};
      const comps = M3.competitors || (M3.competitor ? [{ id: 'infratech', name: M3.competitor, owner: M3.owner }] : []);
      const vsOf = (r, c) => (r.vs && r.vs[c.id]) || r[c.id] || '';
      const EDGE = { bromic: 'Bromic stronger', parity: 'Parity', competitor: 'Competitor stronger', infratech: 'Infratech stronger', mixed: 'Mixed', unknown: 'To confirm' };
      const cs = P.competitive_summary;
      body = `<div class="pm-intro"><p>${esc(M3.intro || `Where ${P.short || P.name} stands against ${comps.map((c) => c.name).join(', ')}, benefit by benefit and buyer by buyer.`)} Every comparison is factual and sourced, and needs sign-off from ${esc(P.needs_approval || 'Specification and compliance')} before it is used outside Bromic.</p>
        <label class="pm-toggle"><input type="checkbox" data-pmclaims ${pmClaims ? 'checked' : ''}> Show claims</label></div>
        ${comps.some((c) => c.why_closest) ? `<div class="pm-comps">${comps.map((c) => `<article><span class="label">${esc(c.markets || '')}</span><h3>${esc(c.name)}</h3>${c.owner ? `<p class="muted" style="font-size:12px">${vf(c.owner)}</p>` : ''}<p>${vf(c.why_closest || '')}</p></article>`).join('')}</div>` : ''}
        ${cs ? `<div class="pm-cs"><div><span class="label">Where we win</span>${(cs.wins || []).length ? `<ul>${cs.wins.map((x) => `<li>${vf(x)}</li>`).join('')}</ul>` : ''}</div><div><span class="label">Parity</span><ul>${(cs.parity || []).map((x) => `<li>${vf(x)}</li>`).join('')}</ul></div><div><span class="label">Watch</span><ul>${(cs.watch || []).map((x) => `<li>${vf(x)}</li>`).join('')}</ul></div></div>
          ${(cs.battlecard || []).length ? `<div class="pm-sec-h"><span class="label">Battlecard</span><h2>When A Buyer Says…</h2></div><div class="pm-bc">${cs.battlecard.map((b) => `<article><p class="q">"${esc(b.objection)}"</p><p>${vf(b.answer)}</p></article>`).join('')}</div>` : ''}` : ''}
        ${M3.rows ? `<div class="pm-wrap"><table class="pm-grid pm-vs${pmClaims ? '' : ' compact'}"><thead><tr><th class="pm-corner">Benefit field</th><th class="pm-inf">${esc(P.short || 'Bromic')}</th>${comps.map((c) => `<th class="pm-inf">${esc(c.name)}</th>`).join('')}${userHead}</tr></thead><tbody>
        ${M3.rows.map((r) => { const b = B.find((x) => x.id === r.benefit) || { name: r.benefit, what: '' }; return `<tr>${bRow(b)}<td class="pm-inf"><span class="pm-edge ${esc(r.edge === 'competitor' ? 'infratech' : r.edge)}">${esc(EDGE[r.edge] || r.edge)}</span><p>${vf(r.bromic)}</p></td>${comps.map((c) => `<td class="pm-inf"><p>${vf(vsOf(r, c))}</p></td>`).join('')}${users.map((u) => { const c = (r.users || {})[u.id] || {}; return `<td class="w${c.w || 0}">${pmClaims ? `<p>${vf(c.claim || '')}</p>` : `<span class="pm-w">${esc(WLAB[c.w] || '')}</span>`}</td>`; }).join('')}</tr>`; }).join('')}
        </tbody></table></div>` : '<div class="empty">Research in progress.</div>'}`;
    }
    const srcs = P.sources || [];
    return `<div class="ph"><div><span class="label">Product marketing</span>${rvBadge(P, 'rvb-head')}<h1>${esc(P.name)}</h1><p>${esc(P.launch.summary)}</p></div>
      ${all.length > 1 ? `<label class="who-pick"><span class="label">Product</span><select id="pmprod">${all.map((x) => `<option value="${esc(x.id)}" ${x.id === P.id ? 'selected' : ''}>${esc(x.short || x.name)}</option>`).join('')}</select></label>` : ''}</div>
      ${P.deck ? `<p><a class="btn primary" href="${esc(P.deck)}" download>${ic.down}Download the launch playbook (PowerPoint)</a></p>` : ''}
      ${(P.tiers || []).length ? `<div class="pm-tiers">${tierCards}</div>` : ''}
      <div class="pm-ups"><span class="label">${esc(P.upgrades_label || "What's new in Series II")}</span><ul>${(P.upgrades || []).map((u) => `<li>${esc(u)}</li>`).join('')}</ul><p class="muted" style="font-size:13px">${vf(P.price_verify || '')}</p></div>
      ${(P.pillars || []).length ? `<section class="pm-pillars"><div class="pm-sec-h"><span class="label">What we lead with</span><h2>The ${esc(P.short || 'Series II')} Story In ${P.pillars.length} Messages</h2></div>
        <div class="pm-pgrid">${P.pillars.map((x, i) => `<article class="pm-pillar"><span class="pm-pn">${String(i + 1).padStart(2, '0')}</span><h3>${esc(x.title)}</h3><p>${esc(x.line)}</p>
          <ul>${x.proof.map((q) => `<li>${esc(q)}</li>`).join('')}</ul>${x.verify ? `<p class="pm-pv">${vf(x.verify)}</p>` : ''}
          <span class="pm-pb">${(x.benefits || []).map((b) => esc((B.find((y) => y.id === b) || {}).name || b)).join(' · ')}</span></article>`).join('')}</div></section>` : ''}
      ${(P.claim_checks || []).length ? `<section class="pm-checks"><div class="pm-sec-h"><span class="label">Claim checks</span><h2>Tested Before We Say It</h2></div>${P.claim_checks.map((c) => `<article class="pm-check"><div><span class="pm-edge ${/false/.test(c.verdict) ? 'infratech' : 'bromic'}">${esc(c.verdict)}</span> <b>"${esc(c.claim)}"</b> <span class="muted" style="font-size:12px">checked ${esc(c.checked)}</span></div><p>${esc(c.why)}</p><p><b>Say instead:</b> ${esc(c.use_instead)}</p><p><b>Safest:</b> ${esc(c.safest)}</p><p class="muted" style="font-size:13px">Avoid: ${(c.avoid || []).map(esc).join(' · ')}. Still open: ${(c.open || []).map(esc).join('; ')}.</p></article>`).join('')}</section>` : ''}
      ${(P.portfolio || []).length ? `<section class="pm-port"><div class="pm-sec-h"><span class="label">One family for every outdoor room</span><h2>The Right Heater For Every Space</h2></div>
        <div class="pm-pf">${P.portfolio.map((x) => `<article><div class="pm-pf-pic">${img(x.image)}</div><span class="label">${esc(x.space)}</span><h3>${esc(x.product)}</h3><p>${esc(x.why)}</p></article>`).join('')}</div></section>` : ''}
      <nav class="pm-tabs" role="tablist">${[['m1', 'What matters to whom'], ...((P.m2 || []).length ? [['m2', (P.m2_label && P.m2_label.tab) || 'Series II against Series I']] : []), ['m3', 'Against the competition'], ['m4', 'Assets to create'], ...(P.training || P.emails || P.one_pagers ? [['m5', 'Training, one-pagers and emails']] : [])].map((x, n) => [x[0], `${n + 1} · ${x[1]}`]).map(([k, l]) => `<button type="button" role="tab" aria-selected="${pmTab === k}" data-pmtab="${k}">${l}</button>`).join('')}
      <span class="pm-filter"><span class="label">Buyer</span> <button type="button" class="pm-u${pmUser ? '' : ' on'}" data-pmuser="">All</button>${U.map((u) => `<button type="button" class="pm-u${pmUser === u.id ? ' on' : ''}" data-pmuser="${u.id}">${esc(u.name)}</button>`).join('')}</span></nav>
      ${body}
      ${srcs.length ? `<details class="pm-src"><summary>Sources (${srcs.length})</summary><ol class="srcs">${srcs.map((s, i) => `<li><span class="n">${i + 1}</span><span><b>${esc(s.publisher)}</b>, ${esc(s.title)}${s.year ? ` (${esc(s.year)})` : ''}${/^https?:/.test(s.url || '') ? ` <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.url)}</a>` : ''}</span></li>`).join('')}</ol></details>` : ''}
      <p class="muted" style="font-size:13px">Draft for internal use. Owner: ${esc(P.owner_review)}. Competitive claims need approval from ${esc(P.needs_approval)}.</p>`;
  }

  // ---------- campaigns (data/campaigns/*.json) ----------
  let cmTab = 'platform', cmF = { market: '', axis: '', group: '' }, cmOpen = '';
  const cmTone = {}, cmWarm = new Set();
  const TONE_NAMES = ['Deadpan', 'Dry', 'Absurd', 'Dark'];
  function portfolioStrip() {
    const P = HUB.portfolio || []; if (!P.length) return '';
    return `<section class="pf" aria-label="The Bromic portfolio"><a href="images/portfolio/portfolio-banner.jpg" target="_blank" rel="noopener"><img class="pf-banner" src="images/portfolio/portfolio-banner.webp" alt="Bromic heaters, close up" loading="lazy"></a>
      <p class="muted pf-src">Bromic product photography. <a href="images/portfolio/portfolio-banner.jpg" download>Download the banner</a> (4583 × 1000).</p></section>`;
  }
  function campaignsPage(id) {
    const all = HUB.campaigns || [];
    if (!all.length) return '<div class="empty">No campaigns yet.</div>';
    const C = all.find((c) => c.id === id) || all[0], S = C.sections || {}, K = C.tag_key || {};
    const pic = (k, cls = '') => `<img class="${cls}" loading="lazy" src="images/campaigns/${esc(C.id)}/${esc(k)}.webp" alt="">`;
    const chips = (arr) => (arr || []).filter(Boolean).map((t) => `<span class="cm-chip c-${esc(String(t).replace(/[^A-Za-z0-9]/g, ''))}" title="${esc(K[t] || '')}">${esc(t)}</span>`).join('');
    const tones = (item) => { const t = item.tones || []; if (!t.length) return ''; const i = cmTone[item.id] || 0;
      return `<div class="cm-tones" role="group" aria-label="Register">${t.map((_, k) => `<button type="button" data-cmtone="${esc(item.id)}|${k}" aria-pressed="${k === i}">${TONE_NAMES[k] || k + 1}</button>`).join('')}</div><p class="cm-line">${esc(t[i])}</p>`; };
    const sec = (s, inner = '') => s ? `<div class="pm-sec-h"><span class="label">${esc(s.kicker || '')}</span><h2>${esc(s.headline || '')}</h2></div>${s.body ? (Array.isArray(s.body) ? s.body : [s.body]).map((p) => `<p class="cm-p">${esc(p)}</p>`).join('') : ''}${inner}` : inner;
    const kv = (rows) => `<dl class="kv">${rows.filter(([, v]) => v).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
    let body = '';
    if (cmTab === 'platform') {
      const f = S.filter || {}, fm = S.format || {}, ar = S.argument || {};
      body = `${sec(ar)}${ar.pull_quote ? `<blockquote class="cm-quote">${esc(ar.pull_quote)}</blockquote>` : ''}
        ${sec(f, `<div class="cm-pf"><article class="pass"><span class="label">Passes</span><h3>${esc(f.pass?.title)}</h3><p>${esc(f.pass?.body)}</p></article><article class="fail"><span class="label">Fails</span><h3>${esc(f.fail?.title)}</h3><p>${esc(f.fail?.body)}</p></article></div>${f.test ? `<p class="cm-test"><b>The test.</b> ${esc(f.test)}</p>` : ''}`)}
        ${sec(fm, `${fm.beats ? `<div class="pm-wrap"><table class="pm-grid"><thead><tr><th>Time</th><th>Beat</th><th>What the craft must do</th></tr></thead><tbody>${fm.beats.map(([a, b, c]) => `<tr><td>${esc(a)}</td><th scope="row" class="pm-b"><b>${esc(b)}</b></th><td>${esc(c)}</td></tr>`).join('')}</tbody></table></div>` : ''}${fm.rule ? `<p class="cm-test">${esc(fm.rule)}</p>` : ''}`)}`;
    } else if (cmTab === 'films') {
      body = sec(S.films_intro, `<div class="cm-films">${(C.films || []).map((p) => { const w = cmWarm.has(p.id); return `<article class="cm-film">
        <div class="cm-pic">${pic(w ? p.img_warm : p.img_cold)}<button type="button" class="cm-turn" data-cmwarm="${esc(p.id)}" aria-pressed="${w}">${w ? 'Before' : esc(C.endline || 'Turn it on')}</button></div>
        <div class="cm-b"><span class="label">Film ${esc(p.no)}</span><h3>${esc(p.title)}</h3><div class="cm-chips">${chips([p.market, p.axis, ...(p.tags || [])])}</div>
        ${tones(p) || `<p class="cm-line">${esc(p.line)}</p>`}<p>${esc(p.story)}</p>
        ${kv([['Why it works', p.why], ['At the turn', p.turn], ['Product truth', p.proof]])}</div></article>`; }).join('')}</div>`);
    } else if (cmTab === 'receipts') {
      const ri = S.receipts_intro || {};
      body = sec(ri, `${ri.legal ? `<p class="cm-legal"><b>Legal.</b> ${esc(ri.legal)}</p>` : ''}<div class="cm-receipts">${(C.receipts || []).map((r) => `<article class="cm-rc"><span class="label">${esc(r.tier)}</span><h3>${esc(r.title)}</h3>
        <ol class="cm-rows">${(r.rows || []).map(([a, b]) => `<li><span>${esc(a)}</span><b>${esc(b)}</b></li>`).join('')}<li class="tot"><span>${esc(r.total?.[0])}</span><b>${esc(r.total?.[1])}</b></li><li class="punch"><span>${esc(r.punch?.[0])}</span><b>${esc(r.punch?.[1])}</b></li></ol>
        ${r.illustrative ? '<p class="cm-ill">Figures are illustrative. Replace with verified local pricing before it runs.</p>' : ''}
        ${tones(r)}${kv([['Insight', r.insight], ['Why it sells', r.argument], ['Where it runs', r.channels], ['Call to action', r.cta], ['Formats', r.format], ['For', r.audience], ['Production', r.production], ['Measure', r.kpi]])}</article>`).join('')}</div>`)
        + sec(S.scenes_intro, (C.scenes || []).map((s) => { const w = cmWarm.has(s.id); return `<article class="cm-scene"><div class="cm-sc-h"><span class="label">${esc(s.tier)}</span><h3>${esc(s.title)}</h3></div>
        <div class="cm-pic cm-priced">${pic(w ? s.img_warm : s.img_cold)}${(s.tags || []).map((t) => `<span class="cm-tag a-${esc(t.a || 'c')}" style="left:${+t.x}%;top:${+t.y}%"><small>${esc(t.l)}</small>$${Number(t.v).toLocaleString('en-US')}</span>`).join('')}
        ${w && s.punch ? `<span class="cm-tag punch a-${esc(s.punch.a || 'c')}" style="left:${+s.punch.x}%;top:${+s.punch.y}%"><small>${esc(s.punch.l)}</small>$${Number(s.punch.v).toLocaleString('en-US')}</span>` : ''}
        <button type="button" class="cm-turn" data-cmwarm="${esc(s.id)}" aria-pressed="${w}">${w ? 'Before' : esc(C.endline || 'Turn it on')}</button></div>
        <p class="cm-p">${esc(s.note)}</p>${s.illustrative ? '<p class="cm-ill">Prices are illustrative and set as live type over the photograph, never baked into the image.</p>' : ''}${tones(s)}</article>`; }).join(''));
    } else if (cmTab === 'concepts') {
      const list = (C.concepts || []).filter((c) => (!cmF.market || c.market === cmF.market) && (!cmF.axis || c.axis === cmF.axis));
      const opt = (k, vals) => `<div class="cm-filt"><span class="label">${k === 'market' ? 'Market' : 'Angle'}</span>${['', ...vals].map((v) => `<button type="button" data-cmf="${k}|${esc(v)}" aria-pressed="${cmF[k] === v}" title="${esc(K[v] || '')}">${v ? esc(v) : 'All'}</button>`).join('')}</div>`;
      const uniq = (k) => [...new Set((C.concepts || []).map((c) => c[k]))];
      body = sec(S.concepts_intro, `${opt('market', uniq('market'))}${opt('axis', uniq('axis'))}<p class="muted">${list.length} of ${(C.concepts || []).length} concepts</p>
        <div class="cm-grid">${list.map((c) => `<article class="cm-card${cmOpen === c.id ? ' open' : ''}"><button type="button" class="cm-cpic" data-cmopen="${esc(c.id)}" aria-expanded="${cmOpen === c.id}">${pic(c.img)}</button>
        <div class="cm-b"><span class="label">${String(c.n).padStart(2, '0')}</span><h3>${esc(c.title)}</h3><div class="cm-chips">${chips([c.market, c.axis, ...(c.tags || [])])}</div>
        ${tones(c) || `<p class="cm-line">${esc(c.caption)}</p>`}
        ${cmOpen === c.id ? `<p>${esc(c.story)}</p>${kv([['Formats', c.format], ['For', c.audience], ['Production', c.production], ['US and AUS', c.local]])}` : `<button type="button" class="linkish" data-cmopen="${esc(c.id)}">The idea and the brief</button>`}</div></article>`).join('')}</div>`);
    } else if (cmTab === 'trade') {
      const grp = (g, h) => { const l = (C.trade || []).filter((t) => t.group === g); return l.length ? `<h3 class="cm-gh">${h}</h3><div class="cm-films">${l.map((t) => `<article class="cm-film"><div class="cm-pic">${pic(t.img)}</div>
        <div class="cm-b"><span class="label">${esc(t.id)}</span><h3>${esc(t.title)}</h3><div class="cm-chips">${chips([t.market, t.axis, ...(t.tags || [])])}</div>${tones({ ...t, id: 'T' + t.id }) || `<p class="cm-line">${esc(t.caption)}</p>`}${t.tone_note ? `<p class="cm-ill">${esc(t.tone_note)}</p>` : ''}<p>${esc(t.story)}</p>
        ${kv([['Insight', t.insight], ['Why it sells', t.argument], ['Where it runs', t.channels], ['Call to action', t.cta], ['Formats', t.format], ['For', t.audience], ['Production', t.production], ['Measure', t.kpi]])}</div></article>`).join('')}</div>` : ''; };
      body = sec(S.trade_intro, grp('builders', 'Builders, Architects And Remodelers') + grp('commercial', 'Restaurants, Hotels, Bars And Venues'));
    } else if (cmTab === 'plan') {
      const m = S.measurement || {}, rt = S.red_team || {};
      body = `<div class="pm-sec-h"><span class="label">Who it is for</span><h2>Two Tiers, Two Campaigns</h2></div><div class="cm-tiers">${(S.tiers || []).map((t) => `<article><span class="label">${esc(t.tier)}</span><h3>${esc(t.headline)}</h3>${kv(t.rows || [])}</article>`).join('')}</div>
        ${S.dealer ? `<p class="cm-test">${esc(S.dealer)}</p>` : ''}
        ${sec(m, `${m.rows ? `<div class="pm-wrap"><table class="pm-grid"><tbody>${m.rows.map(([a, b]) => `<tr><th scope="row" class="pm-b"><b>${esc(a)}</b></th><td>${esc(b)}</td></tr>`).join('')}</tbody></table></div>` : ''}${m.warning ? `<p class="cm-legal">${esc(m.warning)}</p>` : ''}`)}
        ${sec(rt, `<div class="pm-wrap"><table class="pm-grid"><tbody>${(rt.rows || []).map((r) => `<tr><td><span class="cm-sev s-${esc(String(r.level).toLowerCase())}">${esc(r.level)}</span></td><th scope="row" class="pm-b"><b>${esc(r.title)}</b></th><td>${esc(r.text)}</td></tr>`).join('')}</tbody></table></div>`)}
        ${(S.next || []).length ? `<div class="pm-sec-h"><span class="label">Before the client meeting</span><h2>What To Open First</h2></div><ol class="pm-frames">${S.next.map((n) => `<li>${esc(n)}</li>`).join('')}</ol>` : ''}`;
    } else {
      const A = C.audit || [], cnt = (k, v) => A.filter((a) => a[k] === v).length;
      body = `<div class="pm-sec-h"><span class="label">Audit</span><h2>What We Changed, And What Is Still Open</h2></div>
        <div class="cm-stats">${['high', 'medium', 'low'].map((s) => `<div><b>${cnt('severity', s)}</b><span>${s}</span></div>`).join('')}<div><b>${cnt('status', 'fixed')}</b><span>fixed</span></div><div><b>${cnt('status', 'open')}</b><span>open</span></div></div>
        <div class="pm-wrap"><table class="pm-grid"><thead><tr><th>Severity</th><th>Area</th><th>Issue</th><th>Rule</th><th>Fix</th><th>Status</th><th>Owner</th></tr></thead><tbody>
        ${A.map((a) => `<tr><td><span class="cm-sev s-${esc(a.severity)}">${esc(a.severity)}</span></td><th scope="row" class="pm-b"><b>${esc(a.area)}</b><small>${esc(a.where || '')}</small></th><td>${esc(a.issue)}</td><td>${esc(a.rule)}</td><td>${esc(a.fix)}</td><td><span class="pm-badge ${a.status === 'fixed' ? 'better' : 'same'}">${esc(a.status)}</span></td><td>${esc(a.owner)}</td></tr>`).join('')}</tbody></table></div>
        ${(C.voice_examples || []).length ? `<div class="pm-sec-h"><span class="label">The Bromic voice</span><h2>Before And After</h2></div><div class="cm-voice">${C.voice_examples.map((v) => `<article><p class="was">${esc(v.was)}</p><p class="now">${esc(v.now)}</p></article>`).join('')}</div>` : ''}`;
    }
    const I = S.intro || {};
    const tabs = [['platform', 'The platform'], ['films', 'Six films'], ['receipts', 'The receipt'], ['concepts', 'Concept bank'], ['trade', 'Trade'], ['plan', 'Plan and measure'], ['audit', 'Audit']];
    return `<section class="cm">
      <div class="cm-logo"><img class="lg-dark" src="images/portfolio/bromic-logo.png" alt="Bromic Heating"><img class="lg-light" src="images/portfolio/bromic-logo-white.png" alt="" aria-hidden="true"></div>
      <header class="cm-hero${cmTab === 'platform' ? '' : ' slim'}"><div><span class="label">${esc(I.kicker || 'Campaign')}</span><h1>${esc(cmTab === 'platform' ? (I.headline || C.name) : C.name)}</h1>${cmTab === 'platform' ? (I.lines || []).map((l) => `<p>${esc(l)}</p>`).join('') : ''}
        <div class="cm-meta"><span><b>Promise</b> ${esc(C.promise)}</span><span><b>Endline</b> ${esc(C.endline)}</span><span><b>Markets</b> ${esc((C.markets || []).join(' and '))}</span><span><b>Status</b> ${esc(C.status)}</span>${rvBadge(C)}</div></div>
        ${C.films?.[0] && cmTab === 'platform' ? `<div class="cm-hero-pic">${pic(C.films[0].img_warm)}</div>` : ''}</header>
      ${all.length > 1 ? `<select id="cmsel">${all.map((c) => `<option value="${esc(c.id)}"${c.id === C.id ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select>` : ''}
      <nav class="pm-tabs" role="tablist">${tabs.map(([k, l]) => `<button type="button" role="tab" aria-selected="${cmTab === k}" data-cmtab="${k}">${l}</button>`).join('')}</nav>
      ${body}
      ${portfolioStrip()}
      <p class="muted cm-foot">Images in the campaign views are AI-generated mood references for lighting, staging, casting and comic register only. They depict no real Bromic product; production shows real Bromic heaters, installed correctly, with their Affinity Smart-Heat® Controls. ${esc(C.source || '')}. Needs approval: ${esc(C.needs_approval || '')}.</p>
    </section>`;
  }

  // ---------- knowledge hub: every article and quick answer, by topic, with tiles ----------
  const KH_TOPICS = [
    { id: 'plan', name: 'Plan And Place', line: 'Height, spacing, clearance and how many heaters a space needs.', img: 'l-010-070', re: /placement|height|clearance|how many|spacing|size|covered patio|recess|flush|soffit|seat/i },
    { id: 'choose', name: 'Choose And Compare', line: 'Electric or gas, running costs and what each choice is worth.', img: 'l-019-164', re: /electric vs|gas|propane|cost|roi|pay ?back|compare|worth|choos/i },
    { id: 'install', name: 'Install And Wire', line: 'Rough-in, breakers, circuits and getting it right first time.', img: 'g-rough-in', re: /install|wire|wiring|pre.?wire|rough|breaker|circuit|gfci|mistake|commission/i },
    { id: 'codes', name: 'Codes And Safety', line: 'Permits, fire codes, all-electric rules and peace of mind.', img: 'l-016-131', re: /code|permit|fire|safe|nyc|allowed|electrific|wind/i },
    { id: 'spec', name: 'Design And Specify', line: 'Trends, specification and the details architects ask for.', img: 'l-010-075', re: /specif|csi|submittal|design|trend|infrared|radiant|wave|package|upgrade/i },
    { id: 'live', name: 'Live With It', line: 'Controls, schedules, maintenance and more evenings outside.', img: 't-009-025', re: /app|control|zone|schedule|voice|maintenance|year.?round|season|evening/i },
  ];
  const khTopic = (it) => (KH_TOPICS.find((t) => t.re.test(it.title)) || KH_TOPICS[4]).id;
  let khT = '', khA = '', khR = '';
  const khTabs = (cur) => { const nB = H.items.filter((i) => i.type === 'blog').length, nT = (H.tools || []).length, nA = H.items.filter((i) => ['article', 'kb'].includes(i.type)).length;
    return `<nav class="wb-sub kh-kind" aria-label="Knowledge sections"><a href="#/knowledge" aria-current="${cur === ''}">Articles And Answers <span>${nA}</span></a><a href="#/knowledge/blog" aria-current="${cur === 'blog'}">Blog <span>${nB}</span></a><a href="#/knowledge/tools" aria-current="${cur === 'tools'}">Design Tools <span>${nT}</span></a></nav>`; };
  function knowledgeBlog() {
    const posts = H.items.filter((i) => i.type === 'blog').sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
    const tile = (it) => `<a class="kh-tile" href="#/item/${esc(it.id)}"><span class="kh-pic">${img(it.hero)}</span>
        <span class="kh-b"><span class="kh-meta"><span class="kh-type blog">Blog rewrite</span>${it.live_url ? `<span>${esc(it.live_url.replace(/^https?:\/\/(www\.)?bromic\.com/, ''))}</span>` : ''}</span>
        <b>${esc(shortTitle(it.title))}</b><span class="kh-st"><span class="dot ${esc(it.status)}"></span>${esc(PLAIN[it.status] || it.status)}${rvBadge(it)}</span></span></a>`;
    return `<section class="kh"><header class="kh-hero"><div><span class="label">Knowledge hub</span><h1>The Bromic Blog, Renewed</h1>
      <p>${posts.length} rewrites of live bromic.com posts. Each keeps its address; the plan for every live post is on the <a href="#/blog">team page</a>.</p></div></header>
      ${khTabs('blog')}<div class="kh-grid">${posts.map(tile).join('')}</div></section>`;
  }
  function knowledgePage(sub) {
    if (sub === 'blog') return knowledgeBlog();
    if (sub === 'tools') return `<section class="kh"><header class="kh-hero"><div><span class="label">Knowledge hub</span><h1>Design Tools</h1><p>Size a space, compare running costs and show what a warmer patio is worth. The result shows on screen; the full report sits behind the lead form.</p></div></header>${khTabs('tools')}${tools()}</section>`;
    if (sub && KH_TOPICS.some((t) => t.id === sub)) khT = sub;
    const all = H.items.filter((i) => ['article', 'kb'].includes(i.type));
    // one picture per tile: a repeated hero gets the next unused Bromic photo for its audience
    const used = new Set(), pic = {};
    const pool = H.images.filter((m) => /^(l|w|t)-/.test(m.id) && !/generated|rejected/.test(m.status || '') && !/cutout|diagram|render/.test(m.kind || '') && m.w >= 900);
    for (const it of all) {
      let id = it.hero && !used.has(it.hero) ? it.hero : '';
      if (!id) { const alt = pool.find((m) => !used.has(m.id) && (m.audiences || []).some((a) => it.audience.includes(a) || a === 'ALL')) || pool.find((m) => !used.has(m.id)); id = alt ? alt.id : it.hero; }
      used.add(id); pic[it.id] = id;
    }
    const list = all.filter((i) => (!khT || khTopic(i) === khT) && (!khA || i.audience.includes(khA)) && rvMatch(i, khR));
    const audName = (a) => AUD_FRONT[a]?.short || AUD[a]?.name || a;
    const tile = (it, big) => `<a class="kh-tile${big ? ' big' : ''}" href="#/item/${esc(it.id)}">
        <span class="kh-pic">${img(pic[it.id], '', !big)}</span>
        <span class="kh-b"><span class="kh-meta"><span class="kh-type ${it.type}">${it.type === 'kb' ? 'Quick answer' : 'Article'}</span><span>${esc(it.audience.map(audName).join(' · '))}</span></span>
        <b>${esc((() => { const t = it.type === 'kb' ? it.title : shortTitle(it.title); return t.length > 70 ? t.split('?')[0] + (t.includes('?') ? '?' : '') : t; })())}</b>
        ${big && (it.summary || it.meta_description) ? `<small>${esc(it.summary || it.meta_description)}</small>` : ''}
        <span class="kh-st"><span class="dot ${esc(it.status)}"></span>${esc(PLAIN[it.status] || it.status)}${rvBadge(it)}</span></span></a>`;
    const T = KH_TOPICS.find((t) => t.id === khT);
    const feat = !khT && !khA && !khR ? all.filter((i) => i.type === 'article').sort((a, b) => (FLAGSHIP.includes(b.id) - FLAGSHIP.includes(a.id)) || a.id.localeCompare(b.id))[0] : null;
    const rest = list.filter((i) => i !== feat);
    const arts = rest.filter((i) => i.type === 'article'), kbs = rest.filter((i) => i.type === 'kb');
    return `<section class="kh">
      <header class="kh-hero"><div><span class="label">Knowledge hub</span><h1>${T ? esc(T.name) : 'Everything Worth Knowing About Outdoor Heat'}</h1>
        <p>${T ? esc(T.line) : `${all.filter((i) => i.type === 'article').length} articles and ${all.filter((i) => i.type === 'kb').length} quick answers, from the first sketch to the last warm evening.`}</p></div></header>
      ${khTabs('')}
      <nav class="kh-nav" aria-label="Topics"><a href="#/knowledge" data-kht="" aria-current="${!khT}">All topics <span>${all.length}</span></a>${KH_TOPICS.map((t) => `<a href="#/knowledge/${t.id}" data-kht="${t.id}" aria-current="${khT === t.id}">${esc(t.name)} <span>${all.filter((i) => khTopic(i) === t.id).length}</span></a>`).join('')}</nav>
      <div class="kh-aud"><span class="label">For</span>${['', 'RES', 'ARC', 'BLD', 'COM'].map((a) => `<button type="button" data-kha="${a}" aria-pressed="${khA === a}">${a ? esc(audName(a)) : 'Everyone'}</button>`).join('')}<span class="label kh-rl">Review</span>${[['', 'All'], ['yes', 'Reviewed'], ['no', 'Not reviewed']].map(([v, l]) => `<button type="button" data-khr="${v}" aria-pressed="${khR === v}">${l}</button>`).join('')}</div>
      ${!khT && !khA && !khR ? `<div class="kh-topics">${KH_TOPICS.map((t) => `<a class="kh-topic" href="#/knowledge/${t.id}" data-kht="${t.id}"><span class="kh-pic">${img(t.img)}</span><span class="kh-tb"><b>${esc(t.name)}</b><small>${esc(t.line)}</small><span class="kh-n">${all.filter((i) => khTopic(i) === t.id).length} pieces ${ic.arrow}</span></span></a>`).join('')}</div>` : ''}
      ${feat ? `<div class="kh-feat">${tile(feat, true)}</div>` : ''}
      ${arts.length ? `<div class="kh-sec"><h2>Articles <span>${arts.length}</span></h2></div><div class="kh-grid">${arts.map((i) => tile(i)).join('')}</div>` : ''}
      ${kbs.length ? `<div class="kh-sec"><h2>Quick Answers <span>${kbs.length}</span></h2></div><div class="kh-grid kb">${kbs.map((i) => tile(i)).join('')}</div>` : ''}
      ${!list.length ? '<div class="empty">Nothing here yet for this audience.</div>' : ''}
    </section>`;
  }

  // ---------- navigation: Brand ▾ and Review ▾ ----------
  const awaiting = (i) => !['approved', 'rejected', 'published', 'template'].includes(i.status) && shelfOf(i) !== 'internal';


  // ---------- image approvals (data/image-review.json) ----------
  let apF = 'pending';
  const apSet = {}; // local decisions not yet saved (kept in the decisions lock, so a refresh keeps them)
  const apNote = {}; // local comments not yet saved
  const apDl = {}; // local 'mark for download' ticks not yet saved
  for (const [k, d] of Object.entries(dec)) if (k.startsWith('dl:') && !d.sent) apDl[k.slice(3)] = !!d.v;
  for (const [k, d] of Object.entries(dec)) if (k.startsWith('img:') && !d.sent) { const id = k.slice(4); if (d.s && d.s !== imgOf(id)?.status) apSet[id] = d.s; if (d.n != null) apNote[id] = d.n; }
  const apKeep = (id) => { if (apSet[id] == null && apNote[id] == null) delete dec['img:' + id]; else dec['img:' + id] = { s: apSet[id] || imgOf(id)?.status, n: apNote[id] ?? null, sent: false }; decSave(); };
  const apDlKeep = (id) => { const o = !!imgOf(id)?.download; if (apDl[id] == null || apDl[id] === o) { delete apDl[id]; delete dec['dl:' + id]; } else dec['dl:' + id] = { v: apDl[id], sent: false }; decSave(); };
  const apDlOn = (r) => (apDl[r.id] ?? !!r.download) && r.status === 'approved';
  const apSent = (ids) => { for (const id of ids) if (apDl[id] != null) { const r = imgOf(id); if (r) r.download = apDl[id]; dec['dl:' + id] = { v: apDl[id], sent: true }; delete apDl[id]; }
    for (const id of ids) { const r = imgOf(id); dec['img:' + id] = { s: apSet[id] || r?.status, n: apNote[id] ?? null, sent: true }; if (r) { if (apSet[id]) r.status = apSet[id]; if (apNote[id] != null) r.note = apNote[id]; } delete apSet[id]; delete apNote[id]; } decSave(); };
  function approvalsPage() {
    const all = (HUB.review || []).map((r) => ({ ...r, status: apSet[r.id] || r.status })).reverse();  // newest first
    if (!all.length) return '<div class="empty">No generated images waiting.</div>';
    const isRedo = (r) => r.status === 'pending' && !!r.redo, n = (s) => s === 'download' ? all.filter(apDlOn).length : s === 'redo' ? all.filter(isRedo).length : all.filter((r) => r.status === s && !(s === 'pending' && isRedo(r))).length, show = apF === 'all' ? all : apF === 'download' ? all.filter(apDlOn) : apF === 'redo' ? all.filter(isRedo) : all.filter((r) => r.status === apF && !(apF === 'pending' && isRedo(r)));
    apShown = show.map((r) => r.id);
    const dirty = new Set([...Object.keys(apSet), ...Object.keys(apNote), ...Object.keys(apDl)]).size, okSaved = (HUB.review || []).filter((r) => r.status === 'approved' && r.download).length;
    return `<div class="rt-head"><span class="label">Image Approvals</span><h1>Generated Images and Videos Awaiting Approval</h1>
      <p class="muted">Tungsten Series II images made for the content team: the heater is rendered from the Series II CAD; backgrounds are either Bromic installation photos or generated scenes, as each card says. Approve or reject each one, then save. Approved images can be downloaded as one zip.</p></div>
      <div class="ap-bar"><div class="ap-f">${[['pending', 'Waiting'], ['redo', 'Redone for your notes'], ['approved', 'Approved'], ['download', 'Marked for download'], ['rejected', 'Rejected'], ['all', 'All']].map(([k, t]) => `<button class="${apF === k ? 'on' : ''}" data-apf="${k}">${t} <span>${k === 'all' ? all.length : n(k)}</span></button>`).join('')}</div>
        <div class="ap-act"><button class="btn primary" data-apcopy title="Copies every approve, reject and comment so you can paste it to the content team">Send decisions to the content team</button>${dirty ? `<button class="btn primary" data-apsave>Save ${dirty} ${dirty === 1 ? 'decision' : 'decisions'}</button>` : ''}${okSaved ? ((HUB.approvedZips || []).length > 1 ? `<span class="muted">Download marked (${okSaved}):</span> ${(HUB.approvedZips || []).map((z, i) => `<a class="btn" href="${esc(z.href)}" download>Part ${i + 1} (${z.n})</a>`).join(' ')}` : `<a class="btn" href="${esc(((HUB.approvedZips || [])[0] || {}).href || 'review/approved-1.zip')}" download>Download marked (${okSaved}) as zip</a>`) : '<span class="muted">Nothing marked for download yet: approve an image, tick Mark for download, then save.</span>'}</div></div>
      <div class="ap-grid">${show.map((r) => `<figure class="ap-card st-${r.status}">${r.video ? `<video controls preload="none" playsinline poster="${esc(r.thumb)}" src="${esc(r.file)}"></video>` : `<a href="${esc(r.file)}" data-aplb="${esc(r.id)}" title="Open full screen: arrows to move, A approve, R reject"><img loading="lazy" src="${esc(r.thumb)}" alt="${esc(r.title)}"></a>`}
        <figcaption><span class="ap-rv">${rvBadge(r)}${r.status === 'approved' ? '<small>Owner-approved image</small>' : ''}</span><b>${esc(r.title)}</b><small>${esc(r.kind)} · ${esc(r.finish)} · ${r.w}×${r.h}</small>${r.redo && r.status === 'pending' ? `<small class="ap-note">Redone: ${esc(r.redo)}</small>` : ''}${r.note ? `<small class="ap-note">${esc(r.note)}</small>` : ''}
        <textarea class="ap-c" data-apnote="${esc(r.id)}" rows="2" placeholder="${r.status === 'rejected' ? 'Why not? (required)' : 'Comment (optional): what works, what to change'}">${esc(apNote[r.id] ?? r.note ?? '')}</textarea>
        <span class="ap-btns"><button data-apset="${esc(r.id)}|approved" aria-pressed="${r.status === 'approved'}">Approve</button><button data-apset="${esc(r.id)}|rejected" aria-pressed="${r.status === 'rejected'}">Reject</button><a href="${esc(r.file)}" download>Full size</a></span>${r.status === 'approved' ? `<label class="ap-dl"><input type="checkbox" data-apdl="${esc(r.id)}"${(apDl[r.id] ?? !!r.download) ? ' checked' : ''}> Mark for download</label>` : ''}</figcaption></figure>`).join('') || '<p class="muted">Nothing here.</p>'}</div>`;
  }
  // ---------- full-screen viewer: ← → to move, A approve, R reject (a reason is asked for), Esc to close ----------
  let apShown = [];
  const apStatus = (id) => apSet[id] || imgOf(id)?.status;
  function apDecide(id, st) { const orig = imgOf(id); if (orig && orig.status === st) delete apSet[id]; else apSet[id] = st; apKeep(id); }
  function apLightbox(startId) {
    const ids = apShown.slice(); let i = Math.max(0, ids.indexOf(startId));
    const el = document.createElement('div'); el.className = 'aplb'; el.tabIndex = -1;
    el.innerHTML = `<div class="aplb-top"><span class="aplb-n"></span><b class="aplb-t"></b><span class="aplb-st"></span><span class="aplb-sp"></span>
      <button data-lb="fs" title="Full screen (F)">Full screen</button><button data-lb="x" title="Close (Esc)">Close</button></div>
      <div class="aplb-stage"><button class="aplb-nav prev" data-lb="prev" aria-label="Previous (left arrow)">&#8249;</button><div class="aplb-media"></div><button class="aplb-nav next" data-lb="next" aria-label="Next (right arrow)">&#8250;</button></div>
      <div class="aplb-bot"><textarea class="aplb-c" rows="1" placeholder="Comment (a reason is needed to reject)"></textarea>
      <button class="aplb-ok" data-lb="approved">Approve <kbd>A</kbd></button><button class="aplb-no" data-lb="rejected">Reject <kbd>R</kbd></button><span class="aplb-hint">&larr; &rarr; to move</span></div>`;
    const media = el.querySelector('.aplb-media'), ta = el.querySelector('.aplb-c');
    const show = () => {
      const id = ids[i], r = imgOf(id); if (!r) return;
      el.querySelector('.aplb-n').textContent = `${i + 1} / ${ids.length}`; el.querySelector('.aplb-t').textContent = r.title;
      const st = apStatus(id); const sp = el.querySelector('.aplb-st'); sp.textContent = st === 'pending' ? 'Waiting' : st[0].toUpperCase() + st.slice(1); sp.className = 'aplb-st s-' + st;
      el.querySelector('.aplb-ok').setAttribute('aria-pressed', st === 'approved'); el.querySelector('.aplb-no').setAttribute('aria-pressed', st === 'rejected');
      media.innerHTML = r.video ? `<video controls autoplay playsinline src="${esc(r.file)}" poster="${esc(r.thumb)}"></video>` : `<img src="${esc(r.file)}" alt="${esc(r.title)}">`;
      ta.value = apNote[id] ?? r.note ?? '';
      const nx = imgOf(ids[i + 1]); if (nx && !nx.video) { const im = new Image(); im.src = nx.file; }
    };
    const go = (d) => { const j = i + d; if (j < 0 || j >= ids.length) return; i = j; show(); };
    const decide = (st) => {
      const id = ids[i];
      if (st === 'rejected' && !ta.value.trim() && !(imgOf(id)?.note || '').trim()) { ta.focus(); ta.classList.add('need'); toast('Add a reason, then press R again.'); return; }
      ta.classList.remove('need'); apDecide(id, st); show();
      if (i < ids.length - 1) setTimeout(() => go(1), 280); else toast('That was the last one. Close to save your decisions.');
    };
    const close = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); el.remove(); document.removeEventListener('keydown', key, true); route.keepScroll = true; route(); };
    const key = (e) => {
      if (e.target === ta) { if (e.key === 'Escape') { ta.blur(); e.preventDefault(); } else if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ta.blur(); } return; }
      const k = e.key.toLowerCase();
      if (k === 'arrowright') go(1); else if (k === 'arrowleft') go(-1); else if (k === 'a') decide('approved'); else if (k === 'r') decide('rejected');
      else if (k === 'escape') close(); else if (k === 'f') el.requestFullscreen?.().catch(() => {}); else return;
      e.preventDefault(); e.stopPropagation();
    };
    ta.addEventListener('input', () => { apNote[ids[i]] = ta.value; apKeep(ids[i]); });
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-lb]'); if (!b) { if (e.target === el.querySelector('.aplb-stage')) close(); return; } const a = b.dataset.lb;
      if (a === 'prev') go(-1); else if (a === 'next') go(1); else if (a === 'x') close(); else if (a === 'fs') (document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen?.())?.catch?.(() => {}); else decide(a); });
    let sx = null; el.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); sx = null; });
    document.addEventListener('keydown', key, true); document.body.appendChild(el); show(); el.focus();
    el.requestFullscreen?.().catch(() => {});
  }
  function apDecisionsText() {  // every decision made in this browser that the published data does not carry yet, as plain text to paste
    const rows = (HUB.review || []).map((r) => { const d = dec['img:' + r.id]; const st = apSet[r.id] || (d && d.s); const n = apNote[r.id] ?? (d && d.n); const dl = apDl[r.id]; return st && st !== 'pending' || n || dl != null ? `${r.id} (${r.title}): ${st || r.status}${dl != null ? (dl ? ' [download]' : ' [no download]') : ''}${n ? ' – ' + String(n).replace(/\n/g, ' ') : ''}` : null; }).filter(Boolean);
    return rows.length ? 'Image Approvals decisions\n' + rows.join('\n') : '';
  }
  async function apSave() {
    const R = HUB.repo, tokRaw = (() => { try { return localStorage.getItem('bromic-hub-gh') || sessionStorage.getItem('bromic-hub-gh'); } catch { return null; } })();
    const tok = tokRaw ? JSON.parse(tokRaw) : null, ids = [...new Set([...Object.keys(apSet), ...Object.keys(apNote), ...Object.keys(apDl)])];
    const stOf = (id) => apSet[id] || ((HUB.review || []).find((r) => r.id === id) || {}).status;
    const missing = ids.filter((id) => stOf(id) === 'rejected' && !(apNote[id] ?? ((HUB.review || []).find((r) => r.id === id) || {}).note ?? '').trim());
    if (missing.length) { toast('Add a reason for each rejected image before saving.'); return; }
    const list = ids.map((id) => [id, stOf(id), apNote[id], apDl[id]]);
    if (tok) {
      try {
        const api = `https://api.github.com/repos/${R.owner}/${R.name}/contents/data/image-review.json`, h = { Authorization: `Bearer ${tok}`, Accept: 'application/vnd.github+json' };
        const g = await fetch(`${api}?ref=${encodeURIComponent(R.branch)}`, { headers: h }); if (!g.ok) throw new Error('GitHub said ' + g.status);
        const cur = await g.json(), doc = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(cur.content.replace(/\n/g, '')), (c) => c.charCodeAt(0))));
        doc.items.forEach((it) => { if (apDl[it.id] != null) it.download = apDl[it.id]; if (apSet[it.id]) it.status = apSet[it.id]; if (apNote[it.id] != null) { it.note = apNote[it.id]; it.decided = new Date().toISOString().slice(0, 10); } });
        const txt = JSON.stringify(doc, null, 1) + '\n', u = new TextEncoder().encode(txt); let bin = ''; for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode(...u.subarray(i, i + 0x8000));
        const p = await fetch(api, { method: 'PUT', headers: { ...h, 'Content-Type': 'application/json' }, body: JSON.stringify({ message: `Hub edit: image approvals (${list.length})`, content: btoa(bin), sha: cur.sha, branch: R.branch }) });
        if (!p.ok) throw new Error('GitHub said ' + p.status);
        apSent(ids);
        toast('Saved. The download zip updates in about three minutes.'); route.keepScroll = true; route(); return;
      } catch (err) { toast(String(err.message || err) + ' Opening an issue instead.'); }
    }
    const body = `<!-- bromic-image-approval v1 -->\n` + list.map(([id, s, n, dl]) => `${id}: ${s}${dl != null ? (dl ? ' [download]' : ' [no download]') : ''}${n ? ' — ' + n.replace(/\n/g, ' ') : ''}`).join('\n') + `\n\nApply to data/image-review.json.`;
    let url = `https://github.com/${R.owner}/${R.name}/issues/new?labels=edit&title=${encodeURIComponent('[Image approval] ' + list.length + ' decisions')}&body=${encodeURIComponent(body)}`;
    if (url.length > 6000) {  // GitHub refuses long links ("Whoops, something went wrong"): open a short form and put the full list on the clipboard
      try { navigator.clipboard && navigator.clipboard.writeText(body); } catch {}
      url = `https://github.com/${R.owner}/${R.name}/issues/new?labels=edit&title=${encodeURIComponent('[Image approval] ' + list.length + ' decisions')}&body=${encodeURIComponent('Paste the decisions (they are on your clipboard) below this line.\n\n')}`;
    }
    window.open(url, '_blank', 'noopener');
    apSent(ids); try { navigator.clipboard && navigator.clipboard.writeText(apDecisionsText()); } catch {} toast('Kept here and copied. Submit the GitHub issue that opened, or paste the decisions to the content team.'); route.keepScroll = true; route();
  }

  // ---------- retail hub (data/retail/retail.json) ----------
  const RT_HERO = { 'why-bromic': 'l-001-000', 'range-selector': 'l-007-039', 'tungsten-series-ii': 'l-007-035', 'platinum-electric': 'l-010-066', eclipse: 'l-012-093', gas: 'w-bromic-tungsten-gas-4', controls: 'w-bromic-heating-app-blog-image', sizing: 'l-002-004', selling: 'l-005-024', 'install-warranty': 'w-bromic-shoot-may-11-2023-42', merchandising: 't2-select-white', ordering: 'l-006-028' };
  const rtText = (t) => esc(t).replace(/\[\[VERIFY:([^\]]*)\]\]/g, '<mark class="rt-verify" title="To confirm">To confirm:$1</mark>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  function guidesPage() {
    const G = HUB.vguides || []; if (!G.length) return '<div class="empty">No planning guides yet.</div>';
    const pdf = (g, s, lab) => `<a class="btn${s ? '' : ' primary'}" href="${esc(g.dir)}/${esc(g.file)}${s}.pdf" download>${ic.down}${lab}</a>`;
    const who = { 'A02-homeowner': 'For homeowners: six simple questions, outdoor layouts and real Bromic installations.', 'A02-pro': 'For architects, builders and electricians: mounts, recess details, circuits, controls and code.', 'A02-commercial': 'For restaurants, bars, hotels and venues: what a heated seat is worth, venue layouts and rollout.' };
    return `<div class="ph"><div><span class="label">Planning guides</span><h1>Plan Your Outdoor Heat 2027</h1><p>Three editions of the designed planning guide, each as a landscape PDF for screens and a US Letter PDF for print. Draft for review.</p></div></div>
      <div class="tr-grid">${G.map((g) => `<article class="tr-card">
        <a class="tr-cover" href="${esc(g.dir)}/letter.html" target="_blank" rel="noopener" style="background:var(--paper-2);display:flex;justify-content:center"><img src="${esc(g.dir)}/${esc(g.cover)}" alt="Cover of ${esc(g.title)}" loading="lazy" style="width:auto;height:340px;aspect-ratio:auto;object-fit:contain"></a>
        <div class="tr-body"><span class="label">${esc(g.title.split('·').pop().trim())}</span>${rvBadge(g)}<h3>${esc(g.title.split('·')[0].trim())}</h3><p>${esc(who[g.item] || '')}</p>
        <div class="btns">${pdf(g, '', 'Landscape PDF')}${pdf(g, '-Letter', 'Letter PDF')}<a class="btn" href="${esc(g.dir)}/index.html" target="_blank" rel="noopener">${ic.ext}View</a><a class="btn" href="#/item/${esc(g.item)}">Guide page</a></div></div></article>`).join('')}</div>`;
  }


  // Training Hub (owner, 28 Nov 2026): the curriculum by track, each course a Bromic deck to download.
  // Spec Rep Desk (owner, 7 Dec 2026): a spec rep's account one-pagers and deep dives; sample accounts, AI concepts.
  function trainingPage() {
    const T = HUB.training; if (!T) return '<div class="empty">No training yet.</div>';
    const course = (c) => `<article class="tr-c${c.ready ? '' : ' next'}">
      ${c.ready && c.coverReady ? `<a class="tr-cv" href="training/${esc(c.file)}.pdf" target="_blank" rel="noopener"${c.slides ? ` data-deck="${esc(c.file)}" data-n="${c.slides}" data-title="${esc(c.title)}"` : ''}><img src="training/${esc(c.file)}-cover.jpg" alt="Cover of ${esc(c.title)}" loading="lazy"></a>` : `<div class="tr-cv ph"><span>${c.ready ? '' : 'Coming next'}</span></div>`}
      <div class="tr-cb"><span class="label">${esc(c.id)} · ${esc(c.format)} · ${c.minutes} min</span>${rvBadge(c)}<h3>${esc(c.title)}</h3>
      <ul>${(c.objectives || []).map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
      ${(c.exercises || []).length ? `<p class="tr-ex"><b>Exercises</b> ${c.exercises.map(esc).join(' · ')}</p>` : ''}
      ${c.ready ? `<div class="btns">${c.slides ? `<button class="btn primary" data-deck="${esc(c.file)}" data-n="${c.slides}" data-title="${esc(c.title)}">${ic.ext}View full screen</button>` : ''}<a class="btn" href="training/${esc(c.file)}.pptx" download>${ic.down}PowerPoint${c.mb ? ' · ' + c.mb + ' MB' : ''}</a>${c.pdfReady ? `<a class="btn" href="training/${esc(c.file)}.pdf" target="_blank" rel="noopener">${ic.ext}PDF</a>` : ''}</div>` : ''}</div></article>`;
    return `<div class="ph"><div><span class="label">Training Hub</span><h1>Bromic Training</h1><p>Four tracks, from the AIA lunch and learn to installer certification. Every course is a Bromic deck with exercises, knowledge checks and speaker notes. Draft for review.</p></div></div>
      ${T.tracks.map((t) => `<section class="tr-t"><div class="tr-th"><span class="tr-n">${esc(t.id)}</span><div><h2>${esc(t.name)}</h2><p><b>For</b> ${esc(t.who)}. ${esc(t.promise)}</p></div></div>
      <div class="tr-g">${t.courses.map(course).join('')}</div></section>`).join('')}`;
  }

  // Full-screen deck viewer (owner, 28 Nov 2026: "a full screen viewer without having to download"): slide images from
  // decks/training/slides.py; arrows, keys, swipe, a slide strip, and the browser's own full screen.
  function deckViewer(file, n, title, at = 0) {
    const src = (i) => `training/slides/${file}/${String(i + 1).padStart(2, '0')}.webp`;
    const el = document.createElement('div'); el.className = 'dv-x'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', title);
    const crs = ((HUB.training || {}).tracks || []).flatMap((t) => t.courses).find((c) => c.file === file);
    el.innerHTML = `<div class="dv-top"><b>${esc(title)}</b>${rvBadge(crs, 'rvb-lt')}<span class="dv-c"></span><button data-dv="fs" title="Full screen (F)">Full screen</button><button data-dv="x" title="Close (Esc)" aria-label="Close">✕</button></div>
      <div class="dv-stage"><button class="dv-a l" data-dv="p" aria-label="Previous slide">‹</button><img alt=""><button class="dv-a r" data-dv="n" aria-label="Next slide">›</button></div>
      <div class="dv-strip">${Array.from({ length: n }, (_, i) => `<button data-dv-i="${i}"><img loading="lazy" src="${src(i)}" alt="Slide ${i + 1}"></button>`).join('')}</div>`;
    const im = el.querySelector('.dv-stage img'); let i = at;
    const show = () => { i = Math.max(0, Math.min(n - 1, i)); im.src = src(i); im.alt = `${title}, slide ${i + 1}`; el.querySelector('.dv-c').textContent = `${i + 1} / ${n}`;
      el.querySelectorAll('.dv-strip button').forEach((b, k) => b.classList.toggle('on', k === i)); const on = el.querySelector('.dv-strip .on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
      [i - 1, i + 1].forEach((k) => { if (k >= 0 && k < n) new Image().src = src(k); }); };
    const fs = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); };
    const close = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); document.removeEventListener('keydown', key, true); el.remove(); document.body.style.overflow = ''; };
    const key = (e) => { const k = e.key; if (k === 'Escape' && !document.fullscreenElement) close(); else if (k === 'ArrowRight' || k === 'PageDown' || k === ' ') { i++; show(); } else if (k === 'ArrowLeft' || k === 'PageUp') { i--; show(); }
      else if (k === 'Home') { i = 0; show(); } else if (k === 'End') { i = n - 1; show(); } else if (k === 'f' || k === 'F') fs(); else return; e.preventDefault(); e.stopPropagation(); };
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-dv],[data-dv-i]'); if (!b) { if (e.target.classList.contains('dv-stage')) close(); return; }
      if (b.dataset.dvI) { i = +b.dataset.dvI; show(); return; } const a = b.dataset.dv; if (a === 'x') close(); else if (a === 'fs') fs(); else { i += a === 'n' ? 1 : -1; show(); } });
    let sx = null; el.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', (e) => { if (sx == null) return; const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 40) { i += d < 0 ? 1 : -1; show(); } sx = null; });
    document.addEventListener('keydown', key, true); document.body.appendChild(el); document.body.style.overflow = 'hidden'; show(); el.focus();
  }
  document.addEventListener('click', (e) => { const d = e.target.closest('[data-deck]'); if (!d) return; e.preventDefault(); deckViewer(d.dataset.deck, +d.dataset.n, d.dataset.title || ''); });

  // Bromic icon library (owner, 28 Nov 2026): the deck iconography as downloadable SVG and PNG, by group.
  function iconsPage() {
    const I = HUB.icons || []; if (!I.length) return '<div class="empty">The icon set is being drawn.</div>';
    const groups = [...new Set(I.map((i) => i.group))];
    const tile = (i) => `<figure class="ic-t"><div class="ic-p"><img src="icons/svg/${esc(i.name)}.svg" alt="${esc(i.label)}" loading="lazy"></div><div class="ic-p dk"><img src="icons/png/white/${esc(i.name)}.png" alt="" loading="lazy"></div>
      <figcaption><b>${esc(i.label)}</b><small>${esc(i.name)}</small><span><a href="icons/svg/${esc(i.name)}.svg" download>SVG</a><a href="icons/png/ink/${esc(i.name)}.png" download>PNG</a><a href="icons/png/white/${esc(i.name)}.png" download>PNG white</a></span></figcaption></figure>`;
    return `<div class="ph"><div><span class="label">Brand Assets</span>${rvBadge((H.rv || {}).icons, 'rvb-head')}<h1>Bromic Icons</h1><p>${I.length} line icons drawn for Bromic: ink lines with one flame detail, the glow. Use them in decks, documents and the website. On dark or photo backgrounds, use the white version.</p>
      <div class="btns"><a class="btn primary" href="icons/Bromic-Icons.zip" download>${ic.down}Download all (SVG and PNG)</a></div></div></div>
      ${groups.map((g) => `<section class="ic-g"><h2>${esc(g)}</h2><div class="ic-grid">${I.filter((i) => i.group === g).map(tile).join('')}</div></section>`).join('')}`;
  }

  function trendsPage() {
    const T = HUB.trends; if (!T) return '<div class="empty">No trend reports yet.</div>';
    const pdf = (r, s, lab) => `<a class="btn${s ? '' : ' primary'}" href="trends-2027/${esc(r.id)}/${esc(r.file)}${s}.pdf" download>${ic.down}${lab}</a>`;
    return `<div class="ph"><div><span class="label">Trend reports</span><h1>${esc(T.title)}</h1><p>Four visual reports: North America, Australia, the United Kingdom and global hospitality. Each comes as a landscape report for screens and a US Letter portrait version for print. ${esc(T.note)}</p></div></div>
      <div class="tr-grid">${T.reports.map((r) => `<article class="tr-card">
        <a class="tr-cover" href="trends-2027/${esc(r.id)}/index.html" target="_blank" rel="noopener"><img src="trends-2027/${esc(r.id)}/cover.webp" alt="Cover of ${esc(r.title)}, ${esc(r.region)}" loading="lazy"></a>
        <div class="tr-body"><span class="label">${esc(r.region)}</span>${rvBadge(r)}<h3>${esc(r.title)}</h3><p>${esc(r.summary)}</p>
        <div class="btns">${pdf(r, '', 'Landscape PDF')}${pdf(r, '-Letter', 'Letter PDF')}<a class="btn" href="trends-2027/${esc(r.id)}/index.html" target="_blank" rel="noopener">${ic.ext}View</a><a class="btn" href="trends-2027/${esc(r.id)}/letter.html" target="_blank" rel="noopener">${ic.ext}View Letter</a></div></div></article>`).join('')}</div>
`;
  }

  // Trade partners (owner, 10 Dec 2026: Sales & Retail holds the builder program, contractor guide and spec kit, and points to Training).
  function tradeKits() {
    const its = H.items.filter((i) => ['sales-kit', 'spec-kit'].includes(i.type) && shelfOf(i) !== 'internal');
    return `<section class="rk"><div class="rk-h"><span class="label">For Trade Partners</span><h2>Builder, Contractor And Specifier Kits</h2><p class="muted">Hand these to builders, electricians and architects. Sales training lives in the BD Hub: <a href="apps/sales-hub/index.html#/training">open Training ${ic.arrow}</a></p></div>
      ${its.length ? `<div class="arows">${its.map(row).join('')}</div>` : '<div class="empty">No trade kits yet.</div>'}</section>`;
  }
  function retailPage(id) {
    const R = HUB.retail; if (!R || !(R.pages || []).length) return '<div class="empty">The retail one-pagers are being written.</div>';
    const pages = R.pages, P = pages.find((p) => p.id === id);
    const heroOf = (p) => p.hero || RT_HERO[p.id] || 'l-001-000';
    const open = (p) => ((JSON.stringify(p).match(/\[\[VERIFY/g) || []).length);
    if (!P) return `<div class="rt-head"><span class="label">Sales &amp; Retail</span><h1>Everything A Retailer Needs To Sell Bromic</h1>
        <p class="muted">${pages.length} one-pagers to print, send or keep on the shop floor. Each fits one page; facts come from Bromic's product data, and anything not yet confirmed is marked.</p></div>
      ${(HUB.retailKit || []).length ? `<section class="rk"><div class="rk-h"><span class="label">Print-Ready Retail Kit</span><h2>Brochures And Sell Sheets</h2><p class="muted">Designed PDFs to print, email or hand over on the floor. Drafts for review until signed off.</p></div>
        <div class="rk-grid">${HUB.retailKit.map((k) => `<figure class="rk-card"><a href="${esc(k.href)}" target="_blank" rel="noopener"><img loading="lazy" src="${esc(k.thumbHref)}" alt="${esc(k.title)}"></a><figcaption><span class="label">${esc(k.kicker)}</span>${rvBadge(k)}<b>${esc(k.title)}</b><small>${esc(k.desc)}</small><span class="rk-dl"><a class="btn" href="${esc(k.href)}" download>${ic.down}PDF · ${k.mb} MB</a>${k.alt ? `<a href="${esc(k.alt.href)}" download>${esc(k.alt.label)}</a>` : ''}</span></figcaption></figure>`).join('')}</div></section>
        <div class="rk-h"><span class="label">Retail Notes</span><h2>The Twelve One-Pagers</h2></div>` : ''}
      ${tradeKits()}
      <div class="rt-grid">${pages.map((p, i) => `<a class="rt-card" href="#/retail/${esc(p.id)}"><span class="rt-pic">${img(heroOf(p))}</span><span class="rt-cb"><span class="label">${String(i + 1).padStart(2, '0')} · ${esc(p.kicker || 'One-pager')}</span>${rvBadge(p)}<b>${esc(p.title)}</b><small>${esc(p.summary || '')}</small>${open(p) ? `<em class="rt-open">${open(p)} to confirm</em>` : ''}</span></a>`).join('')}</div>`;
    const i = pages.indexOf(P), prev = pages[i - 1], next = pages[i + 1];
    const sec = (x) => `<section class="rt-sec"><h3>${esc(x.h || '')}</h3>${(x.body || []).map((t) => `<p>${rtText(t)}</p>`).join('')}${x.bullets ? `<ul>${x.bullets.map((t) => `<li>${rtText(t)}</li>`).join('')}</ul>` : ''}${x.table ? `<table class="rt-t"><thead><tr>${x.table.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${x.table.rows.map((r) => `<tr>${r.map((c) => `<td>${rtText(String(c))}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}</section>`;
    return `<div class="rt-bar"><a href="#/retail">‹ All one-pagers</a>${rvBadge(P)}<span class="rt-nav">${prev ? `<a href="#/retail/${esc(prev.id)}">‹ ${esc(prev.title)}</a>` : ''}${next ? `<a href="#/retail/${esc(next.id)}">${esc(next.title)} ›</a>` : ''}</span><button class="btn" data-rtprint>Print or save as PDF</button></div>
      ${(P.needs_approval || []).length ? `<p class="rt-note">Needs sign-off: ${P.needs_approval.map(esc).join(', ')}.</p>` : ''}
      <article class="rt-sheet${R.status === 'draft' ? ' rt-draft' : ''}">
        <header class="rt-sh"><span class="rt-logo"><img src="images/portfolio/bromic-logo.png" alt="Bromic Heating"></span><span class="label">${esc(P.kicker || 'Retail one-pager')}</span></header>
        <div class="rt-hero">${img(heroOf(P), '', false)}<div class="rt-ht"><h1>${esc(P.title)}</h1>${P.summary ? `<p>${esc(P.summary)}</p>` : ''}</div></div>
        <div class="rt-body">${(P.sections || []).map(sec).join('')}</div>
        ${P.cta ? `<div class="rt-cta">${rtText(P.cta)}</div>` : ''}
        <footer class="rt-src"><span class="rt-srcs">${(P.sources || []).length ? 'Sources: ' + P.sources.map(esc).join(' · ') : ''}</span><span>bromic.com${R.status === 'draft' ? ' · Draft for review' : ''}</span></footer>
      </article>`;
  }

  // Website (owner, 3 Dec 2026): the redesigned bromic.com against the old site (bromic.com.au, and our 29 Oct read of the
  // old bromic.com), for SEO, AEO and the US buyer; errors and conflicting facts; what to fix and what to add.
  // Data: data/website-benchmark.json.
  let wbF = { pri: '', area: '', topic: '', st: '', kind: '' };
  // Ticked findings (owner, 3 Dec 2026: "check mark your findings one by one and then export selected issues for web team to fix").
  // Kept in this browser only; the export is what reaches the web team.
  let wbSel = new Set(); try { wbSel = new Set(JSON.parse(localStorage.getItem('bromic-hub-web-sel-v1') || '[]')); } catch {}
  const wbKeep = () => { try { localStorage.setItem('bromic-hub-web-sel-v1', JSON.stringify([...wbSel])); } catch {} };
  const wbRows = () => { const B = HUB.webBench || {}; return [...(B.priorities || []).map((r) => ({ id: r.id, kind: 'Priority', severity: r.impact, area: r.owner, finding: r.title, evidence: r.why, fix: r.fix, url: (r.urls || []).join(' ') })), ...((B.staging || {}).pages || []).map((r) => ({ id: r.id, kind: 'Staging host (' + (B.staging.checked_on || '') + ')', severity: 'high', area: r.type, finding: 'Points at the staging host: ' + [r.schema ? 'schema (' + r.schema_n + ' values)' : '', r.staging_files ? r.staging_files + ' staging files' : '', r.pim_dead ? r.pim_dead + ' pim.bromic.com links' : '', r.imgs ? r.imgs + ' staging images' : ''].filter(Boolean).join(', '), evidence: r.links.join(' '), fix: 'Point schema at www.bromic.com; move files and images to bromic.com and 301 the staging URLs; replace pim.bromic.com links.', url: r.url })), ...((B.phase2 || {}).items || []).map((x) => ({ id: x.id, kind: 'Phase 2 · ' + x.wave + x.rank, severity: 'Score ' + x.score, area: x.owner, finding: x.title, evidence: x.why, fix: x.what.join(' '), url: x.families.join('; ') })), ...(((B.recheck || {}).new) || []).map((e) => ({ id: e.id, kind: 'New ' + (B.recheck.checked_on || ''), severity: e.severity, area: e.area, finding: e.finding, evidence: e.evidence, fix: e.fix, url: [].concat(e.url || '').join(' ') })), ...(B.more_tasks || []).map((t) => ({ id: t.id, kind: t.kind, severity: t.severity, area: t.area, finding: t.finding, evidence: t.evidence, fix: t.fix, url: t.url })), ...(B.errors || []).map((e) => ({ id: e.id, kind: 'Finding', severity: e.severity, area: e.area, finding: e.finding, evidence: e.evidence, fix: e.fix, url: [].concat(e.url || '').join(' ') }))]; };
  // Assignment (owner, 10 Dec 2026: "add assignment to 454, mike clifford, brian or ignore on the issues"). Published in
  // data/website-assignments.json; a choice made here is kept in this browser until saved (GitHub token) or sent as an issue.
  const WB_WHO = () => ((HUB.webAsg || {}).people || []).length ? HUB.webAsg.people : ['454 Creative', 'Mike Clifford', 'Brian', 'Ignore'];
  let wbAsg = {}; try { wbAsg = JSON.parse(localStorage.getItem('bromic-hub-web-asg-v1') || '{}'); } catch {}
  let wbAF = '';
  let wbNote = {}; try { wbNote = JSON.parse(localStorage.getItem('bromic-hub-web-note-v1') || '{}'); } catch {}
  const wbNoteKeep = () => { try { localStorage.setItem('bromic-hub-web-note-v1', JSON.stringify(wbNote)); } catch {} };
  const wbNoteOf = (id) => (id in wbNote ? wbNote[id] : ((HUB.webAsg || {}).notes || {})[id]) || '';
  const wbAsgKeep = () => { try { localStorage.setItem('bromic-hub-web-asg-v1', JSON.stringify(wbAsg)); } catch {} };
  const wbWho = (id) => (id in wbAsg ? wbAsg[id] : ((HUB.webAsg || {}).assign || {})[id]) || '';
  // Priority and due date per task, set by hand (owner, 10 Dec 2026: "a manual priority high, medium, low, ignore… add due date").
  const WB_PRI = ['High', 'Medium', 'Low', 'Ignore'], WB_PRK = { High: 0, Medium: 1, Low: 2, '': 3, Ignore: 4 };
  let wbPri = {}; try { wbPri = JSON.parse(localStorage.getItem('bromic-hub-web-pri-v1') || '{}'); } catch {}
  let wbDue = {}; try { wbDue = JSON.parse(localStorage.getItem('bromic-hub-web-due-v1') || '{}'); } catch {}
  const wbPDKeep = () => { try { localStorage.setItem('bromic-hub-web-pri-v1', JSON.stringify(wbPri)); localStorage.setItem('bromic-hub-web-due-v1', JSON.stringify(wbDue)); } catch {} };
  const wbPub = (k, id) => (((HUB.webAsg || {})[k] || {})[id]) || '';
  const wbDefPri = (sev) => ({ high: 'High', medium: 'Medium', low: 'Low' })[String(sev || '').toLowerCase()] || '';
  const wbPriSet = (id) => (id in wbPri ? wbPri[id] : wbPub('priority', id)) || '';
  const wbPriOf = (id, def) => wbPriSet(id) || def || '';
  const wbDueOf = (id) => (id in wbDue ? wbDue[id] : wbPub('due', id)) || '';
  const wbToday = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function wbPriSel(id, def) { const v = wbPriOf(id, def), set = !!wbPriSet(id); return `<select class="wb-pr wb-pr-${(v || 'none').toLowerCase()}${set ? ' set' : ''}" data-wbpri="${esc(id)}" data-def="${esc(def || '')}" aria-label="Priority for ${esc(id)}" title="${set ? 'Priority set by hand' : 'From the audit; change it by hand'}"><option value="">Priority</option>${WB_PRI.map((x) => `<option ${v === x ? 'selected' : ''}>${x}</option>`).join('')}</select>`; }
  function wbDueIn(id) { const d = wbDueOf(id); return `<input type="date" class="wb-du${d && d < wbToday() ? ' over' : ''}" data-wbdue="${esc(id)}" value="${esc(d)}" aria-label="Due date for ${esc(id)}" title="${d && d < wbToday() ? 'Overdue' : 'Due date'}">`; }
  const wbChanged = (map, k) => Object.keys(map).filter((id) => (map[id] || '') !== wbPub(k, id));
  const wbUnsaved = () => [...new Set([...wbChanged(wbAsg, 'assign'), ...wbChanged(wbNote, 'notes'), ...wbChanged(wbPri, 'priority'), ...wbChanged(wbDue, 'due')])];
  function wbAsgSel(id, def) { return wbAsgOnly(id) + wbPriSel(id, def) + wbDueIn(id); }
  function wbAsgOnly(id) { const w = wbWho(id); return `<select class="wb-as${w ? ' on' : ''}${w === 'Ignore' ? ' ig' : ''}" data-wbasg="${esc(id)}" aria-label="Assign ${esc(id)}"><option value="">Assign to</option>${WB_WHO().map((p) => `<option ${w === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select><textarea class="wb-nt" data-wbnote="${esc(id)}" rows="1" placeholder="Notes" aria-label="Notes on ${esc(id)}">${esc(wbNoteOf(id))}</textarea>`; }
  // The same task can show in two places (the task list and a detail table): keep every copy of its controls in step.
  function wbSync(k, el) { view.querySelectorAll(`[data-${k}="${CSS.escape(el.dataset[k])}"]`).forEach((x) => { if (x !== el) x.value = el.value; }); }
  function wbApply() {
    view.querySelectorAll('[data-wbasg]').forEach((s) => { const w = s.value, r = s.closest('tr, .wb-g, li'); s.className = 'wb-as' + (w ? ' on' : '') + (w === 'Ignore' ? ' ig' : ''); if (!r) return; const pr = r.querySelector('[data-wbpri]'); r.classList.toggle('wb-ig', w === 'Ignore' || (!!pr && pr.value === 'Ignore')); r.hidden = !!wbAF && (wbAF === 'none' ? !!w : w !== wbAF); });
    const c = view.querySelector('.wb-asc'); if (c) c.innerHTML = wbAsgCounts();
  }
  function wbAsgCounts() {
    const ids = wbRows().map((r) => r.id), n = (p) => ids.filter((id) => wbWho(id) === p).length, un = wbUnsaved().length;
    return `<label>Show <select data-wbaf><option value="">All</option><option value="none" ${wbAF === 'none' ? 'selected' : ''}>Unassigned (${ids.filter((id) => !wbWho(id)).length})</option>${WB_WHO().map((p) => `<option value="${esc(p)}" ${wbAF === p ? 'selected' : ''}>${esc(p)} (${n(p)})</option>`).join('')}</select></label>${un ? `<button type="button" class="btn primary" data-wbasave>Save ${un} change${un > 1 ? 's' : ''}</button>` : '<span class="muted">Assignments saved</span>'}`;
  }
  async function wbAsgSave() {
    const R = HUB.repo, ids = wbUnsaved(); if (!ids.length) return;
    const tokRaw = (() => { try { return localStorage.getItem('bromic-hub-gh') || sessionStorage.getItem('bromic-hub-gh'); } catch { return null; } })(), tok = tokRaw ? JSON.parse(tokRaw) : null;
    const apply = (doc) => { [['assign', wbAsg], ['notes', wbNote], ['priority', wbPri], ['due', wbDue]].forEach(([k, m]) => { doc[k] = doc[k] || {}; ids.forEach((id) => { if (id in m) { if (String(m[id] || '').trim()) doc[k][id] = m[id]; else delete doc[k][id]; } }); }); return doc; };
    if (tok) {
      try {
        const api = `https://api.github.com/repos/${R.owner}/${R.name}/contents/data/website-assignments.json`, h = { Authorization: `Bearer ${tok}`, Accept: 'application/vnd.github+json' };
        const g = await fetch(`${api}?ref=${encodeURIComponent(R.branch)}`, { headers: h }); if (!g.ok) throw new Error('GitHub said ' + g.status);
        const cur = await g.json(), doc = apply(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(cur.content.replace(/\n/g, '')), (c) => c.charCodeAt(0)))));
        const u = new TextEncoder().encode(JSON.stringify(doc, null, 1) + '\n'); let bin = ''; for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode(...u.subarray(i, i + 0x8000));
        const p = await fetch(api, { method: 'PUT', headers: { ...h, 'Content-Type': 'application/json' }, body: JSON.stringify({ message: `Hub edit: website assignments (${ids.length})`, content: btoa(bin), sha: cur.sha, branch: R.branch }) });
        if (!p.ok) throw new Error('GitHub said ' + p.status);
        HUB.webAsg = apply(HUB.webAsg || { people: WB_WHO(), assign: {} }); toast('Saved. Everyone sees them after the next publish, in about three minutes.'); wbApply(); return;
      } catch (err) { toast(String(err.message || err) + ' Opening an issue instead.'); }
    }
    const body = '<!-- bromic-website-assign v1 -->\n' + ids.map((id) => `${id}: ${wbWho(id) || '(unassigned)'}${wbPriSet(id) ? ' · priority ' + wbPriSet(id) : ''}${wbDueOf(id) ? ' · due ' + wbDueOf(id) : ''}${wbNoteOf(id) ? ' — ' + wbNoteOf(id).replace(/\n/g, ' ') : ''}`).join('\n') + '\n\nApply to data/website-assignments.json.';
    window.open(`https://github.com/${R.owner}/${R.name}/issues/new?labels=edit&title=${encodeURIComponent('[Website assign] ' + ids.length + ' findings')}&body=${encodeURIComponent(body)}`, '_blank', 'noopener');
  }
  function wbExport(how) {
    const rows = wbRows().filter((r) => wbSel.has(r.id) || (wbAF && wbAF !== 'Ignore' && wbAF !== 'none' && wbWho(r.id) === wbAF)).map((r) => ({ ...r, who: wbWho(r.id), note: wbNoteOf(r.id), pri: wbPriOf(r.id, wbDefPri(r.severity)), due: wbDueOf(r.id) })).filter((r) => r.who !== 'Ignore' && r.pri !== 'Ignore').sort((a, b) => WB_PRK[a.pri] - WB_PRK[b.pri] || (a.due || '9').localeCompare(b.due || '9')); if (!rows.length) { toast('Tick the findings, or show one person\'s list, first.'); return; }
    if (how === 'csv') {
      const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
      const csv = [['ID', 'Priority', 'Due', 'Assigned to', 'Notes', 'Type', 'Severity or impact', 'Area or owner', 'Finding', 'Evidence', 'Fix', 'Page'].map(q).join(','), ...rows.map((r) => [r.id, r.pri, r.due, r.who, r.note, r.kind, r.severity, r.area, r.finding, r.evidence, r.fix, r.url].map(q).join(','))].join('\r\n');
      const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }), u = URL.createObjectURL(blob), l = document.createElement('a');
      l.href = u; l.download = 'bromic-website-fixes-' + new Date().toISOString().slice(0, 10) + '.csv'; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000);
      toast(rows.length + ' findings exported.'); return;
    }
    const txt = 'bromic.com: fixes for the web team (' + rows.length + ')\n\n' + rows.map((r, i) => `${i + 1}. [${String(r.pri || r.severity).toUpperCase()}]${r.who ? ' (' + r.who + ')' : ''}${r.due ? ' due ' + r.due : ''} ${r.finding}\n   Page: ${r.url || 'sitewide'}\n   Seen: ${r.evidence}\n   Fix: ${r.fix}${r.note ? '\n   Note: ' + r.note : ''}`).join('\n\n');
    try { navigator.clipboard.writeText(txt); toast(rows.length + ' findings copied. Paste them into an email or ticket.'); } catch { toast('Copy failed: use Export CSV.'); }
  }
  function websitePage(sub) {
    const B = HUB.webBench; if (!B) return '<div class="empty">The website benchmark is being written.</div>';
    const P2 = B.phase2, isP2 = sub === 'phase2' && P2, RC = B.recheck, isRC = sub === 'recheck' && RC;
    const subnav = `<nav class="wb-sub" aria-label="Website sections"><a href="#/website" aria-current="${!isP2 && !isRC}">Phase 1 · Fix <span>${(B.errors || []).length + (B.priorities || []).length}</span></a>${RC ? `<a href="#/website/recheck" aria-current="${!!isRC}">Re-check · ${esc(wbDay(RC.checked_on))} <span>${(RC.new || []).length} new</span></a>` : ''}${P2 ? `<a href="#/website/phase2" aria-current="${!!isP2}">Phase 2 · Grow <span>${P2.items.length}</span></a>` : ''}</nav>`;
    if (isP2) return websiteP2(B, P2, subnav);
    if (isRC) return websiteRC(B, RC, subnav);
    const SEV = { high: 'High', medium: 'Medium', low: 'Low' };
    const pill = (t, c) => `<span class="wb-pill wb-${c}">${esc(t)}</span>`;
    const dots = (n) => `<span class="wb-dots" aria-label="${n} of 5">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span>`;
    const links = (u) => (u || []).flatMap((x) => String(x).split(/\s*;\s*|,\s+(?=\/|https?:)/)).filter(Boolean).map((x) => /^(https?:)?\//.test(x) ? `<a href="${esc(x.startsWith('/') ? 'https://www.bromic.com' + x : x)}" target="_blank" rel="noopener">${esc(x.replace(/^https?:\/\/(www\.)?/, ''))}</a>` : `<span>${esc(x)}</span>`).join(' ');
    const areasE = [...new Set([...(B.errors || []), ...((RC || {}).new || []), ...(B.more_tasks || [])].map((e) => e.area))].sort();
    const cnt = (sv) => (B.errors || []).filter((e) => e.severity === sv).length;
    const tick = (id, def) => `<input type="checkbox" class="wb-ck" data-wbck="${id}" ${wbSel.has(id) ? 'checked' : ''} aria-label="Select ${id} for the web team">${wbAsgSel(id, def)}`;
    const bar = wbBar();
    // Every detailed task in one list at the top (owner, 10 Dec 2026: "ensure all detailed tasks are captured in What Is Wrong Or
    // Contradicts Itself and this block moves to the top"). Priority starts at the audit's severity; the owner sets it by hand.
    const PT = new Map((B.priorities || []).map((r, k) => [r.id, { n: k + 1, t: r.title }]));
    const stOf = (t) => t.isNew ? 'new' : ((wbStOf(RC, t.id) || {}).status || 'unchecked');
    const G = B.staging || {};
    const tasks = [
      ...(B.errors || []).map((e) => ({ ...e, kind: e.first_seen ? 'Found ' + wbDay(e.first_seen) : 'Finding' })),
      ...(((RC || {}).new) || []).map((e) => ({ ...e, kind: 'Found ' + wbDay(RC.checked_on), isNew: true })),
      ...(G.pages || []).map((r) => ({ id: r.id, kind: 'Staging host', severity: 'high', area: 'staging host', topic: G.item || 'p01', finding: 'This page points at the staging host: ' + [r.schema ? 'schema (' + r.schema_n + ' values)' : '', r.staging_files ? r.staging_files + ' staging files' : '', r.pim_dead ? r.pim_dead + ' dead pim.bromic.com links' : '', r.imgs ? r.imgs + ' staging images' : ''].filter(Boolean).join(', '), evidence: r.links.slice(0, 3).join(' ') + (r.links.length > 3 ? ` (+${r.links.length - 3} more)` : ''), fix: 'Point the schema at www.bromic.com; move each file and image to www.bromic.com and 301 the staging URL; replace pim.bromic.com links.', url: r.url, stDate: G.checked_on })),
      ...(B.more_tasks || []).map((t) => ({ ...t })),
    ].map((t) => ({ ...t, def: wbDefPri(t.severity), pri: wbPriOf(t.id, wbDefPri(t.severity)), due: wbDueOf(t.id) }));
    const KINDS = [...new Set(tasks.map((t) => t.kind.startsWith('Found') ? 'Found on a re-check' : t.kind))];
    const kindOf = (t) => t.kind.startsWith('Found') ? 'Found on a re-check' : t.kind;
    const shown = tasks.filter((t) => (!wbF.pri || (wbF.pri === 'none' ? !wbPriSet(t.id) : t.pri === wbF.pri)) && (!wbF.area || t.area === wbF.area) && (!wbF.topic || t.topic === wbF.topic) && (!wbF.kind || kindOf(t) === wbF.kind) && (!wbF.st || (wbF.st === 'overdue' ? t.due && t.due < wbToday() && stOf(t) !== 'fixed' : wbF.st === 'nodue' ? !t.due : stOf(t) === wbF.st)))
      .sort((a, b) => WB_PRK[a.pri] - WB_PRK[b.pri] || (a.due || '9').localeCompare(b.due || '9') || String(a.topic).localeCompare(String(b.topic)) || a.id.localeCompare(b.id, 'en', { numeric: true }));
    const nP = (x) => tasks.filter((t) => t.pri === x).length, over = tasks.filter((t) => t.due && t.due < wbToday() && stOf(t) !== 'fixed').length;
    const stCell = (t) => t.isNew ? pill('New ' + wbDay(RC.checked_on), 'high') : wbStOf(RC, t.id) ? wbSt(RC, t.id) : t.stDate ? `<span class="wb-was">Checked ${esc(t.stDate)}</span>` : '<span class="wb-was">Not re-checked</span>';
    const sel = (k, label, opts) => `<label>${label} <select data-wbf="${k}"><option value="">All</option>${opts.map(([v, t]) => `<option value="${esc(v)}" ${wbF[k] === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
    const taskList = `<section id="wb-tasks"><div class="wb-head"><span class="label">Errors And Conflicts · Every Task · ${tasks.length}</span><h2>What Is Wrong Or Contradicts Itself</h2>
        <p class="muted">${nP('High')} high · ${nP('Medium')} medium · ${nP('Low')} low · ${nP('Ignore')} ignored${over ? ` · <b class="wb-over">${over} overdue</b>` : ''}. Priority starts at the audit's severity: change it, assign it, give it a due date and a note, then Save.</p></div>
      <div class="wb-f">${sel('pri', 'Priority', [...WB_PRI.map((x) => [x, x + ' (' + nP(x) + ')']), ['none', 'Not set by hand']])}
        ${sel('topic', 'Topic', (B.priorities || []).map((r, k) => [r.id, (k + 1) + '. ' + r.title]))}
        ${sel('st', 'Status', [['still', 'Still open'], ['partly', 'Partly fixed'], ['fixed', 'Fixed'], ['new', 'New'], ['unchecked', 'Not re-checked'], ['overdue', 'Overdue'], ['nodue', 'No due date']])}
        ${sel('kind', 'Type', KINDS.map((k) => [k, k]))}
        ${sel('area', 'Area', areasE.map((a) => [a, a]))}
        <span class="muted">${shown.length} of ${tasks.length} shown, highest priority first, then due date</span></div>
      <div class="wb-tw"><table class="wb-t wb-err wb-tasks"><colgroup><col class="c-f"><col class="c-e"><col class="c-x"><col class="c-m"></colgroup><thead><tr><th>What is wrong</th><th>Evidence</th><th>Fix</th><th>Priority · owner · due</th></tr></thead><tbody>
      ${shown.map((t) => { const pt = PT.get(t.topic); return `<tr class="${wbSel.has(t.id) ? 'wb-on' : ''}${t.pri === 'Ignore' ? ' wb-ig' : ''}"><td><div class="wb-meta"><input type="checkbox" class="wb-ck" data-wbck="${t.id}" ${wbSel.has(t.id) ? 'checked' : ''} aria-label="Select ${t.id} for the web team"><span class="wb-id">${esc(t.id)}</span><span class="wb-kind">${esc(t.kind)} · ${esc(t.area || '')}</span>${stCell(t)}</div><b class="wb-fd">${esc(t.finding)}</b>${t.url ? `<div class="wb-u">${links([].concat(t.url))}</div>` : ''}${pt ? `<a class="wb-tp" href="#/website" data-wbtopic="${t.topic}">${pt.n}. ${esc(pt.t)}</a>` : ''}</td><td>${esc(t.evidence || '')}</td><td>${esc(t.fix || '')}</td><td class="wb-mg"><div class="wb-mr">${wbPriSel(t.id, t.def)}${wbDueIn(t.id)}</div><span class="wb-was">Audit: ${esc(SEV[t.severity] || t.severity || '–')}</span>${wbAsgOnly(t.id)}</td></tr>`; }).join('')}</tbody></table></div></section>`;
    const topicT = (pid) => { const l = tasks.filter((t) => t.topic === pid); if (!l.length) return '';
      const c = (f) => l.filter(f).length;
      return `<p class="wb-tc">${l.length} tasks · ${c((t) => t.pri === 'High')} high · ${c((t) => stOf(t) === 'still')} still open · ${c((t) => stOf(t) === 'fixed')} fixed · <a href="#/website" data-wbtopic="${pid}">Show them in the task list</a></p>`; };
    return `<div class="wb">
      <div class="ph"><div><span class="label">bromic.com · Website Benchmark</span><h1>${esc(B.title || 'The New bromic.com, Old Against New')}</h1>
        <p>${esc(B.intro || '')}</p></div>${rvBadge(B)}</div>
      ${subnav}
      ${bar}
      ${taskList}
      ${RC ? wbStatus(B, RC) : ''}
      <section class="wb-sum"><div class="wb-head"><span class="label">The Short Version</span><h2>${esc((B.summary || {}).headline || '')}</h2></div>
        <ul class="wb-bul">${((B.summary || {}).bullets || []).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <div class="wb-kpi">${[['high', 'High'], ['medium', 'Medium'], ['low', 'Low']].map(([k, t]) => `<a href="#/website" data-wbsev="${k}" class="wb-k wb-${k}"><b>${cnt(k)}</b><span>${t}-severity errors and issues</span></a>`).join('')}<div class="wb-k"><b>${(B.priorities || []).length}</b><span>Priority fixes</span></div><div class="wb-k"><b>${(B.enhancements || []).length}</b><span>Further enhancements</span></div></div>
      </section>
      <section><div class="wb-head"><span class="label">Scorecard</span><h2>Old Site Against New, Area By Area</h2><p class="muted">${esc(B.score_note || 'Scored 1 to 5 by the content team from what each site shows; a read, not a measurement.')}</p></div>
        <div class="wb-tw"><table class="wb-t"><thead><tr><th>Area</th><th>Old site</th><th>New bromic.com</th><th>What changed</th></tr></thead><tbody>
        ${(B.scorecard || []).map((r) => `<tr><th scope="row">${esc(r.area)}</th><td>${dots(r.old)}</td><td>${dots(r.new)}</td><td>${esc(r.note || '')}</td></tr>`).join('')}</tbody></table></div></section>
      <section><div class="wb-head"><span class="label">Fix First · Top 10 Topics</span><h2>Priority Improvements</h2></div>
        <ol class="wb-pri">${(B.priorities || []).map((r) => `<li><div class="wb-pt">${tick(r.id, wbDefPri(r.impact))}<b>${esc(r.title)}</b>${wbSt(RC, r.id)}${B.staging && B.staging.item === r.id ? `<a class="wb-pill wb-high" href="#/website" data-wbjump2="wb-staging">Re-checked ${esc(B.staging.checked_on)}: still live</a>` : ''}${pill(r.impact + ' impact', r.impact === 'High' ? 'high' : r.impact === 'Medium' ? 'medium' : 'low')}${pill(r.effort + ' effort', 'n')}${r.owner ? pill(r.owner, 'n') : ''}</div><p>${esc(r.why || '')}</p><p><b>Do:</b> ${esc(r.fix || '')}</p>${(r.urls || []).length ? `<p class="wb-u">${links(r.urls)}</p>` : ''}${topicT(r.id)}</li>`).join('')}</ol></section>
      ${B.staging ? (() => { const G = B.staging; return `<section id="wb-staging"><div class="wb-head"><span class="label">Re-Checked ${esc(G.checked_on)} · Priority 1</span><h2>${esc(G.headline)}</h2></div>
        <ul class="wb-bul">${G.summary.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <div class="wb-cols wb-cols2"><div class="wb-do"><h3>Fix, in order</h3><ol>${G.fix.map((t) => `<li>${esc(t)}</li>`).join('')}</ol></div><div><h3>The staging hosts today</h3><ul>${G.hosts.map((h) => `<li><span class="wb-u">${esc(h.url)}</span><br>${esc(h.status_or_result)}</li>`).join('')}</ul></div></div>
        <div class="wb-tw"><table class="wb-t wb-err"><thead><tr><th><span class="sr-only">Select</span></th><th>Page</th><th>Type</th><th>Schema</th><th>Staging files</th><th>pim.bromic.com (dead)</th><th>Staging images</th><th>Links found</th></tr></thead><tbody>
        ${G.pages.map((r) => `<tr class="${wbSel.has(r.id) ? 'wb-on' : ''}"><td>${tick(r.id, 'High')}</td><td class="wb-u">${links([r.url])}</td><td>${esc(r.type)}</td><td>${r.schema ? pill(r.schema_n + ' values', 'high') : ''}</td><td>${r.staging_files || ''}</td><td>${r.pim_dead || ''}</td><td>${r.imgs || ''}</td><td>${r.links.length ? `<details><summary>${r.links.length} link${r.links.length > 1 ? 's' : ''}</summary><div class="wb-u">${r.links.map((x) => `<div>${esc(x)}</div>`).join('')}</div></details>` : ''}</td></tr>`).join('')}</tbody></table></div>
        <p class="muted" style="font-size:13px">${esc(G.not_checked)}</p></section>`; })() : ''}
      ${(B.areas || []).map((a) => `<section class="wb-area"><div class="wb-head"><span class="label">${esc(a.kicker || 'Deep Dive')}</span><h2>${esc(a.name)}</h2>${a.lede ? `<p class="muted">${esc(a.lede)}</p>` : ''}</div>
        <div class="wb-cols"><div><h3>Old site</h3><ul>${(a.old || []).map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div><div><h3>New bromic.com</h3><ul>${(a.new || []).map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div><div class="wb-do"><h3>Improve</h3><ul>${(a.improve || []).map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div></div></section>`).join('')}
      <section><div class="wb-head"><span class="label">Beyond The Fixes</span><h2>Further Enhancements</h2></div>
        <div class="wb-enh">${(B.enhancements || []).map((r) => `<div class="wb-e"><span class="label">${esc(r.area || '')}</span><h3>${esc(r.title)}</h3><p>${esc(r.detail || '')}</p></div>`).join('')}</div></section>
      ${(B.pages || []).length ? `<section><div class="wb-head"><span class="label">Pages Read</span><h2>Page By Page</h2></div><div class="wb-tw"><table class="wb-t"><thead><tr><th>Page</th><th>Title</th><th>H1</th><th>Notes</th></tr></thead><tbody>
        ${B.pages.map((r) => `<tr><td class="wb-u">${links([r.url])}</td><td>${esc(r.title || '')}</td><td>${esc(r.h1 || '')}</td><td>${esc(r.notes || '')}</td></tr>`).join('')}</tbody></table></div></section>` : ''}
      <section class="wb-m"><span class="label">Method And Limits</span><ul>${(B.method || []).map((t) => `<li>${esc(t)}</li>`).join('')}</ul><p class="muted">Read on ${esc(B.read_on || '')}.</p></section>
    </div>`;
  }

  // Re-check (owner, 8 Dec 2026: "redo it… a separate sub tab and a status update on current tab which showcases fixes made from
  // the old analysis and new issues. Compare now bromic.com to the bromic.com earlier and to current bromic.com.au").
  const WB_ST = { fixed: ['Fixed', 'ok'], partly: ['Partly fixed', 'medium'], still: ['Still open', 'high'], changed: ['Page changed', 'n'], cannot_check: ['Could not check', 'n'] };
  const wbDay = (d) => { const t = new Date(String(d || '') + 'T12:00:00'); return isNaN(t) ? String(d || '') : t.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }); };
  const wbStOf = (RC, id) => RC && ((RC.items || {})[id] || (RC.priorities || {})[id]);
  const wbSt = (RC, id) => { const r = wbStOf(RC, id); if (!r) return ''; const [t, c] = WB_ST[r.status] || [r.status, 'n'];
    const pv = wbPrev(RC, r);
    return ` <span class="wb-pill wb-${c}" title="${esc((r.now || '') + (r.evidence ? ' · Seen: ' + r.evidence : '') + (pv ? ' · ' + pv : ''))}">${esc(wbDay(RC.checked_on))}: ${esc(t)}</span>${pv ? ` <span class="wb-was">${esc(pv)}</span>` : ''}`; };
  // The status at the re-check before (owner, 10 Dec 2026: "keep the issues and see if they have been fixed").
  const wbPrev = (RC, r) => !r || !r.prev || !RC.previous ? '' : wbDay(RC.previous) + ': ' + (r.prev === 'new' ? 'found' : (WB_ST[r.prev] || [r.prev])[0]);
  const wbCount = (RC) => { const c = { fixed: 0, partly: 0, still: 0, changed: 0, cannot_check: 0 }; [...Object.values(RC.items || {}), ...Object.values(RC.priorities || {})].forEach((r) => { c[r.status] = (c[r.status] || 0) + 1; }); return c; };
  function wbStatus(B, RC) {
    const c = wbCount(RC), nw = RC.new || [];
    return `<section class="wb-status"><div class="wb-head"><span class="label">Status Update · Re-Checked ${esc(wbDay(RC.checked_on))}</span><h2>${esc(RC.headline || 'What Has Been Fixed Since ' + wbDay(B.read_on))}</h2></div>
      <div class="wb-kpi">${[['fixed', c.fixed], ['partly', c.partly], ['still', c.still], ['changed', c.changed]].map(([k, n]) => `<a class="wb-k wb-${WB_ST[k][1]}" href="#/website/recheck" data-wbgo="wbr-${k}"><b>${n}</b><span>${WB_ST[k][0]}</span></a>`).join('')}<a class="wb-k wb-high" href="#/website/recheck" data-wbgo="wbr-new"><b>${nw.length}</b><span>New issues</span></a></div>
      <p class="muted" style="font-size:13px">Every finding below carries its ${esc(wbDay(RC.checked_on))} status (hover for what the page shows now). <a href="#/website/recheck">Open the re-check</a> for the fixes, the new issues and the comparison with bromic.com.au.</p></section>`;
  }
  function websiteRC(B, RC, subnav) {
    const pill = (t, c) => `<span class="wb-pill wb-${c}">${esc(t)}</span>`, SEV = { high: 'High', medium: 'Medium', low: 'Low' };
    const tick = (id, def) => `<input type="checkbox" class="wb-ck" data-wbck="${id}" ${wbSel.has(id) ? 'checked' : ''} aria-label="Select ${id} for the web team">${wbAsgSel(id, def)}`;
    const dots = (n) => n == null || n === '' ? '<span class="muted">not read</span>' : `<span class="wb-dots" aria-label="${n} of 5">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span>`;
    const lk = (u) => [].concat(u || []).flatMap((x) => String(x).split(/\s+/)).filter(Boolean).map((x) => /^(https?:)?\//.test(x) ? `<a href="${esc(x.startsWith('/') ? 'https://www.bromic.com' + x : x)}" target="_blank" rel="noopener">${esc(x.replace(/^https?:\/\/(www\.)?/, ''))}</a>` : esc(x)).join(' ');
    const old = new Map([...(B.errors || []).map((e) => [e.id, { title: e.finding, sev: e.severity, url: e.url, fix: e.fix }]), ...(B.priorities || []).map((r) => [r.id, { title: r.title, sev: r.impact === 'High' ? 'high' : r.impact === 'Medium' ? 'medium' : 'low', url: (r.urls || [])[0], fix: r.fix, pri: true }])]);
    const all = [...Object.entries(RC.priorities || {}), ...Object.entries(RC.items || {})].map(([id, r]) => ({ id, ...r, ...(old.get(id) || { title: id }) }));
    const grp = (k) => all.filter((x) => x.status === k);
    const c = wbCount(RC), X = RC.compare || {};
    const list = (k, h) => { const l = grp(k); return l.length ? `<section id="wbr-${k}"><div class="wb-head"><span class="label">${esc(WB_ST[k][0])} · ${l.length}</span><h2>${h}</h2></div>
      <div class="wb-tw"><table class="wb-t wb-err"><thead><tr><th><span class="sr-only">Select</span></th><th>Finding</th><th>What the page shows ${esc(wbDay(RC.checked_on))}</th><th>Seen</th></tr></thead><tbody>
      ${l.map((x) => `<tr class="${wbSel.has(x.id) ? 'wb-on' : ''}"><td>${tick(x.id, wbDefPri(x.sev))}</td><td>${x.pri ? pill('Priority', 'high') + ' ' : pill(SEV[x.sev] || x.sev || '', x.sev || 'n') + ' '}<b>${esc(x.title)}</b>${x.url ? `<br><span class="wb-u">${lk(x.url)}</span>` : ''}</td><td>${esc(x.now || '')}${wbPrev(RC, x) ? `<br><span class="wb-was">${esc(wbPrev(RC, x))}</span>` : ''}</td><td>${esc(x.evidence || '')}</td></tr>`).join('')}</tbody></table></div></section>` : ''; };
    const nw = RC.new || [], sevN = (k) => nw.filter((e) => e.severity === k).length;
    return `<div class="wb">
      <div class="ph"><div><span class="label">bromic.com · Website Re-Check</span><h1>${esc(RC.title || 'bromic.com Re-Checked')}</h1><p>${esc(RC.intro || '')}</p></div>${rvBadge(B)}</div>
      ${subnav}
      ${wbBar()}
      <section class="wb-sum"><div class="wb-head"><span class="label">The Short Version</span><h2>${esc(RC.headline || '')}</h2></div>
        <ul class="wb-bul">${(RC.summary || []).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <div class="wb-kpi">${[['fixed', c.fixed], ['partly', c.partly], ['still', c.still], ['changed', c.changed], ['cannot_check', c.cannot_check]].map(([k, n]) => `<a class="wb-k wb-${WB_ST[k][1]}" href="#/website/recheck" data-wbgo="wbr-${k}"><b>${n}</b><span>${WB_ST[k][0]}</span></a>`).join('')}<a class="wb-k wb-high" href="#/website/recheck" data-wbgo="wbr-new"><b>${nw.length}</b><span>New issues (${sevN('high')} high)</span></a></div></section>
      ${(X.scorecard || []).length ? `<section id="wbr-compare"><div class="wb-head"><span class="label">Three Sites, Area By Area</span><h2>bromic.com Then, bromic.com Now, bromic.com.au Now</h2><p class="muted">${esc(X.note || 'Scored 1 to 5 by the content team from what each site shows to a reader and a crawler; a judgement, not a measurement.')}</p></div>
        <div class="wb-tw"><table class="wb-t"><thead><tr><th>Area</th><th>bromic.com ${esc(wbDay(B.read_on))}</th><th>bromic.com ${esc(wbDay(RC.checked_on))}</th><th>bromic.com.au ${esc(wbDay(RC.checked_on))}</th><th>What it shows</th></tr></thead><tbody>
        ${X.scorecard.map((r) => `<tr><th scope="row">${esc(r.area)}</th><td>${dots(r.com_dec3)}</td><td>${dots(r.com_now)}</td><td>${dots(r.au_now)}</td><td>${esc(r.note || '')}</td></tr>`).join('')}</tbody></table></div>
        ${(X.summary || []).length ? `<ul class="wb-bul">${X.summary.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</section>` : ''}
      ${list('fixed', 'Fixed Since ' + esc(wbDay(RC.previous || B.read_on)))}
      ${list('partly', 'Partly Fixed')}
      <section id="wbr-new"><div class="wb-head"><span class="label">New Issues · ${nw.length}</span><h2>Found On ${esc(wbDay(RC.checked_on))}</h2></div>
        ${nw.length ? `<div class="wb-tw"><table class="wb-t wb-err"><thead><tr><th><span class="sr-only">Select</span></th><th>Severity</th><th>Area</th><th>Finding</th><th>Evidence</th><th>Fix</th></tr></thead><tbody>
        ${nw.map((e) => `<tr class="${wbSel.has(e.id) ? 'wb-on' : ''}"><td>${tick(e.id, wbDefPri(e.severity))}</td><td>${pill(SEV[e.severity] || e.severity, e.severity)}</td><td>${esc(e.area || '')}</td><td><b>${esc(e.finding)}</b>${e.url ? `<br><span class="wb-u">${lk(e.url)}</span>` : ''}</td><td>${esc(e.evidence || '')}</td><td>${esc(e.fix || '')}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">None found.</p>'}</section>
      ${list('still', 'Still Open')}
      ${list('changed', 'The Page Changed')}
      ${(X.au_findings || []).length ? `<section id="wbr-au"><div class="wb-head"><span class="label">bromic.com.au · ${esc(X.au_build === 'new' ? 'On the new build' : X.au_build === 'old' ? 'Still on the old build' : 'Build not confirmed')}</span><h2>The Australian Site Today</h2></div>
        <div class="wb-tw"><table class="wb-t wb-err"><thead><tr><th>Severity</th><th>Area</th><th>Finding</th><th>Evidence</th><th>Fix</th></tr></thead><tbody>
        ${X.au_findings.map((e) => `<tr><td>${pill(SEV[e.severity] || e.severity, e.severity)}</td><td>${esc(e.area || '')}</td><td><b>${esc(e.finding)}</b>${e.url ? `<br><span class="wb-u">${lk(e.url)}</span>` : ''}</td><td>${esc(e.evidence || '')}</td><td>${esc(e.fix || '')}</td></tr>`).join('')}</tbody></table></div></section>` : ''}
      ${(X.com_changes || []).length || (RC.new_pages || []).length ? `<section><div class="wb-head"><span class="label">What Moved On bromic.com</span><h2>Changes Since ${esc(wbDay(B.read_on))}</h2></div>
        <ul class="wb-bul">${(X.com_changes || []).map((r) => `<li>${esc(r.change)} <span class="wb-u">${lk(r.url)}</span></li>`).join('')}${(RC.new_pages || []).length ? `<li>New in the sitemap: <span class="wb-u">${lk(RC.new_pages)}</span></li>` : ''}</ul></section>` : ''}
      ${list('cannot_check', 'Could Not Check')}
      <section class="wb-m"><span class="label">Method And Limits</span><ul>${(RC.method || []).map((t) => `<li>${esc(t)}</li>`).join('')}</ul></section>
    </div>`;
  }
  function wbBar() { return `<div class="wb-bar"><b>${wbSel.size}</b> selected<span class="wb-sp"></span><button type="button" class="btn" data-wbsel="shown">Select all shown</button><button type="button" class="btn" data-wbsel="clear">Clear</button><button type="button" class="btn primary" data-wbexp="csv">Export CSV</button><button type="button" class="btn" data-wbexp="copy">Copy for email</button><span class="wb-asc">${wbAsgCounts()}</span></div>`; }
  function websiteP2(B, P, subnav) {
    const tick = (id, def) => `<input type="checkbox" class="wb-ck" data-wbck="${id}" ${wbSel.has(id) ? 'checked' : ''} aria-label="Select ${id} for the web team">${wbAsgSel(id, def)}`;
    const dots = (n, l) => `<span class="wb-sc"><small>${l}</small><span class="wb-dots" aria-label="${l} ${n} of 5">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span></span>`;
    const card = (x) => `<article class="wb-g${wbSel.has(x.id) ? ' wb-on' : ''}">
        <header class="wb-gh">${tick(x.id)}<span class="wb-gr">${x.wave}${x.rank}</span><div class="wb-gt"><span class="label">${esc(x.type)} · ${esc(x.owner)}</span><h3>${esc(x.title)}</h3></div>
          <div class="wb-gs"><b title="Impact × confidence ÷ effort">${x.score}</b>${dots(x.impact, 'Impact')}${dots(x.confidence, 'Confidence')}${dots(x.effort, 'Effort')}</div></header>
        <ul class="wb-gw">${x.what.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <p class="wb-why"><b>Why:</b> ${esc(x.why)}</p>
        <dl class="wb-gd"><dt>Search families</dt><dd>${x.families.map(esc).join(' · ')}</dd><dt>Ready in the Hub</dt><dd>${x.assets.map(esc).join(' · ') || 'To write'}</dd><dt>Measure</dt><dd>${esc(x.kpi)}</dd>${x.depends ? `<dt>Needs first</dt><dd>${esc(x.depends)}</dd>` : ''}</dl>
      </article>`;
    return `<div class="wb">
      <div class="ph"><div><span class="label">bromic.com · Website Benchmark</span><h1>${esc(P.title)}</h1><p>${esc(P.intro)}</p></div>${rvBadge(B)}</div>
      ${subnav}${wbBar()}
      <section class="wb-sum"><div class="wb-head"><span class="label">The Premise</span><h2>Rebuild Breadth, Then Compound</h2></div><p class="wb-prem">${esc(P.premise)}</p>
        <div class="wb-waves">${P.waves.map((w) => `<a class="wb-wv" href="#/website/phase2" data-wbjump="${w.id}"><span class="label">${esc(w.window)}</span><b>${esc(w.name)}</b><span>${esc(w.goal)}</span><i>${P.items.filter((x) => x.wave === w.id).length} moves</i></a>`).join('')}</div></section>
      ${P.waves.map((w) => `<section id="wb-wave-${w.id}"><div class="wb-head"><span class="label">${esc(w.window)}</span><h2>${esc(w.name)}</h2><p class="muted">${esc(w.goal)}</p></div>
        <div class="wb-gl">${P.items.filter((x) => x.wave === w.id).map(card).join('')}</div></section>`).join('')}
      <section class="wb-area"><div class="wb-cols wb-cols2"><div><h3>How We Will Know</h3><ul>${P.kpis.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div><div class="wb-do"><h3>Guardrails</h3><ul>${P.guardrails.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div></div></section>
      <section class="wb-m"><span class="label">Method</span><p class="muted">${esc(P.score_note)}</p></section>
    </div>`;
  }

  // ---------- team: the internal working pages (owner, 10 Dec 2026: off the main menu, one place for the content team) ----------
  const TEAM = [['team', 'Overview', '#/team'], ['journey', 'Journey map', '#/journey'], ['assets', 'Asset backlog', '#/assets'], ['sources', 'Sources', '#/sources'], ['site', 'bromic.com', '#/site']];
  const teamNav = (cur) => `<nav class="crumbs"><a href="#/todo">Review</a><span>/</span><a href="#/team">Team</a></nav><nav class="wb-sub team-sub" aria-label="Team pages">${TEAM.map(([k, t, h]) => `<a href="${h}" aria-current="${k === cur}">${esc(t)}</a>`).join('')}</nav>`;
  const teamWrap = (p, html) => p === 'site' ? teamNav('site') + siteTabs('site') + html : ['journey', 'assets', 'sources'].includes(p) ? teamNav(p) + html : html;
  const siteTabs = (cur) => `<nav class="wb-sub" aria-label="bromic.com"><a href="#/site" aria-current="${cur === 'site'}">Inventory</a><a href="#/website" aria-current="${cur === 'web'}">Benchmark</a><a href="#/blog" aria-current="${cur === 'blog'}">Blog plan</a></nav>`;
  function teamPage() {
    const docs = H.items.filter((i) => shelfOf(i) === 'internal');
    const card = (h, t, d) => `<a class="mg-l team-c" href="${h}"><b>${esc(t)}</b><small>${esc(d)}</small></a>`;
    return `${teamNav('team')}<div class="ph"><div><span class="label">Team</span><h1>Working Pages</h1><p>For the content team: how the plan is built, where each fact comes from and what bromic.com says today. Not for sharing.</p></div></div>
      <div class="team-grid">${card('#/journey', 'Buyer Journey Map', 'Each audience by stage: the pain, the question and the asset that converts it')}${card('#/assets', 'Asset Backlog', 'Every planned asset by priority, with its drafts')}${card('#/sources', 'Sources', 'Every source cited, and which are verified')}${card('#/site', 'bromic.com', 'The site inventory, the new-site benchmark and the blog plan')}${card('#/library', 'All Content', 'Every piece, filtered by audience, stage, type and status')}</div>
      <div class="sec-h"><h2>Working Documents</h2></div><div class="arows">${docs.map(row).join('')}</div>`;
  }

  function megaMenus() {
    const B = $('#mega-brand'); if (!B) return;
    const lk = (href, t, d, k, rv) => `<a class="mg-l" href="${href}"><b>${esc(t)}${k != null ? ` <span>${k}</span>` : ''}</b>${d ? `<small>${esc(d)}</small>` : ''}${rv ? rvBadge(rv) : ''}</a>`;
    const vid = (f) => rvOf('video', f) || { reviewed: false, review_basis: 'AI-made film' };
    B.innerHTML = `<div class="mg-col"><span class="label">Product marketing</span>${(H.pm || []).map((x) => lk('#/pm/' + x.id, x.short || x.name, (x.m3 && x.m3.competitors ? 'Against ' + x.m3.competitors.map((c) => c.name.split(/[ (]/)[0]).join(', ') : 'Benefits, claims, matrices and the launch playbook'))).join('')}</div>
      <div class="mg-col"><span class="label">Brand</span>${lk('#/campaigns', 'Campaigns', 'Get Bromic: films, receipts, concept bank, trade and the audit')}${lk('#/images', 'Image Library', 'Every Bromic photograph and render', H.images.length)}${(HUB.icons || []).length ? lk('#/icons', 'Icon Library', 'The Bromic icon set, SVG and PNG', HUB.icons.length) : ''}</div>
      <div class="mg-col"><span class="label">Films</span>${lk('decks/video/Tungsten-Series-II-Recess-Airflow-3D-Reels.mp4', 'Recess Kit Reels', '32 s, 9:16, US voice', null, vid('Tungsten-Series-II-Recess-Airflow-3D-Reels.mp4'))}${lk('decks/video/Tungsten-Series-II-Recess-Airflow-3D-Reels-AU.mp4', 'Recess Kit Reels · Australia', '32 s, 9:16, Australian voice', null, vid('Tungsten-Series-II-Recess-Airflow-3D-Reels-AU.mp4'))}</div>`;
    const nItems = H.items.filter(awaiting).length, nImg = (HUB.review || []).filter((r) => r.status === 'pending').length;
    const R = $('#mega-review'); if (R) R.innerHTML = `<div class="mg-col"><span class="label">Review</span>${lk('#/todo', 'Content To Review', 'Case studies and articles awaiting approval, facts to confirm, feedback', nItems)}${lk('#/approvals', 'Image Approvals', 'Generated images and videos for sign-off', nImg || null)}${lk('#/prompter', 'Claude Prompter', 'Draft new content, give feedback on a lead, import leads')}</div>
      <div class="mg-col mg-minor"><span class="label">Team</span><a href="#/team">Working pages</a><a href="#/journey">Buyer journey map</a><a href="#/assets">Asset backlog</a><a href="#/sources">Sources</a><a href="#/site">bromic.com</a><a href="#/library">All content</a></div>`;
    const rn = $('#review-n'); if (rn) rn.textContent = nItems + nImg;
  }
  document.addEventListener('click', (e) => { if (!e.target.closest('.tabs .mega')) document.querySelectorAll('.tabs .mega[open]').forEach((m) => (m.open = false)); });
  document.addEventListener('toggle', (e) => { const m = e.target; if (m.classList && m.classList.contains('mega') && m.open) document.querySelectorAll('.tabs .mega[open]').forEach((x) => x !== m && (x.open = false)); }, true);

  // ---------- router ----------
  function route() {
    const raw = location.hash.replace(/^#\/?/, ''), h = raw.split(/[?#]/)[0], anc = raw.split('#')[1];
    const [p0, a] = h.split('/');
    // This piece of content only: ?lang=de|nl (a translation it has) or ?units=metric (English, converted on the page).
    { const cq = new URLSearchParams((raw.split('?')[1] || '').split('#')[0]), it0 = p0 === 'item' && ITEM[decodeURIComponent(a || '')];
      const want = it0 && (it0.langs || []).includes(cq.get('lang')) ? cq.get('lang') : 'en';
      if (want !== 'en' && !(window.HUB_TR || {})[want]) { loadLang(want).then(route); return; }
      cLang = want; cMetric = want !== 'en' || ((p0 === 'item' || p0 === 'tool') && cq.get('units') === 'metric');
      applyLang(it0 ? it0.id : '', cLang); }
    // Old routes keep working (owner, 10 Dec 2026 restructure): white papers → Downloads, the review numbers → Review, tools → Knowledge.
    if (['downloads', 'white-papers', 'papers', 'pdfs'].includes(p0)) { location.replace('#/whitepapers'); return; }
    if (p0 === 'review') { location.replace('#/todo'); return; }
    if (p0 === 'tools') { location.replace('#/knowledge/tools'); return; }
    if (p0 === 'team' && a) { location.replace(a === 'bromic-com' || a === 'site' ? '#/site' : a === 'blog' ? '#/blog' : a === 'website' ? '#/website' : '#/' + a); return; }
    const p = p0 === 'home' ? '' : p0;
    // A case study opens over the grid: moving between #/cases and #/cases/<id> only opens or closes the panel.
    if (p === 'cases' && view.querySelector('.cs-layout') && (!a || CSR[a]) && !raw.includes('?')) { csModal(a ? CSR[a] : null); return; }
    // Which tab is lit: Home · Knowledge · Downloads · Case Studies · Sales & Retail · Brand ▾ · Review ▾ (the team pages sit under Review).
    const itR = p === 'item' && ITEM[decodeURIComponent(a || '')];
    const itTab = !itR ? '' : shelfOf(itR) === 'internal' ? 'todo' : ['article', 'kb', 'blog', 'tool'].includes(itR.type) ? 'knowledge' : itR.type === 'case-study' ? 'cases' : ['sales-kit', 'spec-kit'].includes(itR.type) ? 'retail' : hasPdf(itR) ? 'papers' : '';
    const tab = { '': 'home', item: itTab, library: '', tool: 'knowledge', whitepapers: 'papers', trends: 'papers', guides: 'papers', icons: 'brand', images: 'brand', pm: 'brand', campaigns: 'brand', approvals: 'todo', prompter: 'todo', team: 'todo', journey: 'todo', assets: 'todo', sources: 'todo', site: 'todo', website: 'website', blog: 'todo' }[p] ?? p;
    document.querySelectorAll('.tabs a').forEach((x) => x.toggleAttribute('aria-current', false) || (x.dataset.tab === tab && x.setAttribute('aria-current', 'page')));
    document.querySelectorAll('.tabs .mega').forEach((m) => { m.open = false; m.toggleAttribute('data-on', m.dataset.tab === tab); });
    const html = teamWrap(p, p === '' ? home() : p === 'library' ? library() : p === 'item' ? item(decodeURIComponent(a || '')) : p === 'journey' ? journey(a) : p === 'assets' ? assets(a)
      : p === 'team' ? teamPage() : p === 'tool' ? tool(a) : p === 'images' ? images() : p === 'sources' ? sources() : p === 'site' ? sitePage() : p === 'cases' ? casesPage(a) : p === 'blog' ? blogPage() : p === 'whitepapers' ? whitepapersPage() : p === 'todo' ? todo() : p === 'pm' ? pmPage(a) : p === 'campaigns' ? campaignsPage(a) : p === 'knowledge' ? knowledgePage(a) : p === 'retail' ? retailPage(a) : p === 'training' ? (location.replace('apps/sales-hub/index.html#/training'), '') : p === 'trends' ? trendsPage() : p === 'guides' ? guidesPage() : p === 'approvals' ? approvalsPage() : p === 'prompter' ? prompterPage(a) : p === 'icons' ? iconsPage() : p === 'website' ? websitePage(a) : p === 'specdesk' ? (location.replace('apps/sales-hub/index.html#/desk' + (a ? '/' + a : '')), '') : p === 'sales' ? (location.replace('apps/sales-hub/index.html' + (a ? '#/' + a : '')), '') : '<div class="empty">Not found. <a href="#/home">Overview</a></div>');
    view.innerHTML = html;
    if (view.querySelector('[data-wbasg]')) wbApply();
    document.querySelector('.cs-modal')?.remove(); document.body.classList.remove('cs-locked');
    if (p === 'cases' && a && CSR[a]) csModal(CSR[a]);
    const it = p === 'item' && ITEM[a];
    document.title = it ? `${it.title} · Bromic Content Hub` : 'Bromic Content Hub';
    if (p === 'journey' && a) setTimeout(() => $('#cell')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 20);
    else if (anc) setTimeout(() => document.getElementById(anc)?.scrollIntoView({ block: 'start' }), 20);
    else if (p !== 'assets' && !route.keepScroll) window.scrollTo(0, 0);
    route.keepScroll = false;
    setTimeout(fbDecorate, 0);
    if (window.HubEditor) window.HubEditor.bar(it || null);
    const art = view.querySelector('.reader article'); if (art) art.lang = cLang;
    regionalise(art);
    if (p === '') homeLife();
  }

  // ---------- the Claude prompter (prompter.js, loaded on demand; owner, 11 Dec 2026) ----------
  function prompterPage(tab) {
    const go = () => { const el = document.getElementById('prompter'); if (el && window.HubPrompter) window.HubPrompter.render(el, tab || ''); };
    if (window.HubPrompter) setTimeout(go, 0);
    else if (!document.getElementById('prompter-js')) { const s = document.createElement('script'); s.id = 'prompter-js'; s.src = 'prompter.js?v=' + encodeURIComponent((H.commit || 'dev') + '-' + Date.parse(H.built).toString(36)); s.onload = () => { window.HubPrompter.init({ H, esc, toast }); go(); }; s.onerror = () => toast('Could not load the prompter'); document.head.appendChild(s); }
    return '<div id="prompter"><p class="muted">Loading the prompter…</p></div>';
  }

  // ---------- reviewer editor (editor.js, loaded on demand) ----------
  const currentId = () => { const h = location.hash.replace(/^#\/?/, '').split('?')[0].split('/'); return h[0] === 'item' ? decodeURIComponent(h[1] || '') : ''; };
  function loadEditor() {
    if (window.HubEditor) return Promise.resolve(window.HubEditor);
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'editor.js?v=' + encodeURIComponent((H.commit || 'dev') + '-' + Date.parse(H.built).toString(36));
      s.onload = () => { window.HubEditor.init({ H, ITEM, IMG, esc, toast, currentId, rerender: () => { const y = window.scrollY; route.keepScroll = true; route(); window.scrollTo(0, y); } }); res(window.HubEditor); };
      s.onerror = rej; document.head.appendChild(s);
    });
  }
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-edit-page]')) return;
    const id = currentId();
    loadEditor().then((ED) => ED.start(id)).catch(() => toast('Could not load the editor'));
  });
  try { if (localStorage.getItem('bromic-hub-edits-v1') || localStorage.getItem('bromic-hub-saved-v1')) { const v = JSON.parse(localStorage.getItem('bromic-hub-edits-v1') || '{}'), w = JSON.parse(localStorage.getItem('bromic-hub-saved-v1') || '{}'); if (Object.keys(v).length || Object.keys(w).length) loadEditor().then(() => { route.keepScroll = true; route(); }); } } catch {}

  document.addEventListener('click', (e) => {
    const apf = e.target.closest('[data-apf]'); if (apf) { apF = apf.dataset.apf; route.keepScroll = true; route(); return; }
    const aps = e.target.closest('[data-apset]'); if (aps) { const [id, st] = aps.dataset.apset.split('|'); const orig = (HUB.review || []).find((r) => r.id === id); if (apSet[id] === st || (!apSet[id] && orig && orig.status === st)) delete apSet[id]; else apSet[id] = st; if (orig && apSet[id] === orig.status) delete apSet[id]; apKeep(id); route.keepScroll = true; route(); return; }
    if (e.target.closest('[data-apsave]')) { apSave(); return; }
    const apd = e.target.closest('[data-apdl]'); if (apd) { apDl[apd.dataset.apdl] = apd.checked; apDlKeep(apd.dataset.apdl); route.keepScroll = true; route(); return; }
    if (e.target.closest('[data-apcopy]')) {
      const t = apDecisionsText();
      if (!t) { toast('No decisions yet: approve or reject an image first.'); return; }
      try { navigator.clipboard && navigator.clipboard.writeText(t); } catch {}
      const el = document.createElement('div'); el.className = 'ap-send';
      el.innerHTML = `<div class="ap-send-box" role="dialog" aria-label="Send decisions"><h3>Your Decisions Are Copied</h3><p>Paste them into your chat with the content team. Every rejection and comment becomes a rule for the next images.</p><textarea readonly rows="12">${esc(t)}</textarea><div class="btns"><button class="btn primary" data-apsend-copy>Copy again</button><button class="btn" data-apsend-x>Close</button></div></div>`;
      el.addEventListener('click', (ev) => { if (ev.target.closest('[data-apsend-x]') || ev.target === el) el.remove(); if (ev.target.closest('[data-apsend-copy]')) { const ta = el.querySelector('textarea'); ta.select(); try { navigator.clipboard ? navigator.clipboard.writeText(t) : document.execCommand('copy'); } catch {} toast('Copied'); } });
      document.body.appendChild(el); el.querySelector('textarea').select(); return;
    }
    const lb = e.target.closest('[data-aplb]'); if (lb && !e.metaKey && !e.ctrlKey) { e.preventDefault(); apLightbox(lb.dataset.aplb); return; }
    if (e.target.closest('[data-rtprint]')) { document.body.classList.add('rt-print'); window.print(); setTimeout(() => document.body.classList.remove('rt-print'), 500); return; }
    const wbj2 = e.target.closest('[data-wbjump2]'); if (wbj2) { e.preventDefault(); const t = document.getElementById(wbj2.dataset.wbjump2); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 170, behavior: 'smooth' }); return; }
    const wbg = e.target.closest('[data-wbgo]'); if (wbg) { e.preventDefault(); const go = () => { const t = document.getElementById(wbg.dataset.wbgo); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 170, behavior: 'smooth' }); }; if (location.hash !== '#/website/recheck') { location.hash = '#/website/recheck'; setTimeout(go, 250); } else go(); return; }
    const wbj = e.target.closest('[data-wbjump]'); if (wbj) { e.preventDefault(); const t = document.getElementById('wb-wave-' + wbj.dataset.wbjump); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 170, behavior: 'smooth' }); return; }
    if (e.target.closest('[data-wbasave]')) { wbAsgSave(); return; }
    const wbx = e.target.closest('[data-wbexp]'); if (wbx) { wbExport(wbx.dataset.wbexp); return; }
    const wbl = e.target.closest('[data-wbsel]'); if (wbl) { if (wbl.dataset.wbsel === 'clear') wbSel.clear(); else view.querySelectorAll('[data-wbck]').forEach((c) => wbSel.add(c.dataset.wbck)); wbKeep(); route.keepScroll = true; route(); return; }
    const wbs = e.target.closest('[data-wbsev]'); if (wbs) { e.preventDefault(); const v = wbDefPri(wbs.dataset.wbsev); wbF.pri = wbF.pri === v ? '' : v; route.keepScroll = true; route(); return; }
    const wbt = e.target.closest('[data-wbtopic]'); if (wbt) { e.preventDefault(); wbF = { pri: '', area: '', topic: wbt.dataset.wbtopic, st: '', kind: '' }; route.keepScroll = true; route(); setTimeout(() => { const t = document.getElementById('wb-tasks'); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 150, behavior: 'auto' }); }, 250); return; }
    const pt = e.target.closest('[data-pmtab]'); if (pt) { pmTab = pt.dataset.pmtab; route.keepScroll = true; route(); return; }
    const kt = e.target.closest('[data-kht]'); if (kt) { e.preventDefault(); khT = kt.dataset.kht; location.hash = khT ? '#/knowledge/' + khT : '#/knowledge'; route(); return; }
    const ka = e.target.closest('[data-kha]'); if (ka) { khA = ka.dataset.kha; route.keepScroll = true; route(); return; }
    const kr = e.target.closest('[data-khr]'); if (kr) { khR = kr.dataset.khr; route.keepScroll = true; route(); return; }
    const ct = e.target.closest('[data-cmtab]'); if (ct) { cmTab = ct.dataset.cmtab; route.keepScroll = true; route(); return; }
    const cw = e.target.closest('[data-cmwarm]'); if (cw) { const k = cw.dataset.cmwarm; cmWarm.has(k) ? cmWarm.delete(k) : cmWarm.add(k); route.keepScroll = true; route(); return; }
    const cto = e.target.closest('[data-cmtone]'); if (cto) { const [k, i] = cto.dataset.cmtone.split('|'); cmTone[k] = +i; route.keepScroll = true; route(); return; }
    const cf = e.target.closest('[data-cmf]'); if (cf) { const [k, v] = cf.dataset.cmf.split('|'); cmF[k] = v; route.keepScroll = true; route(); return; }
    const co = e.target.closest('[data-cmopen]'); if (co) { cmOpen = cmOpen === co.dataset.cmopen ? '' : co.dataset.cmopen; route.keepScroll = true; route(); return; }
    const pu = e.target.closest('[data-pmuser]'); if (pu) { pmUser = pmUser === pu.dataset.pmuser ? '' : pu.dataset.pmuser; route.keepScroll = true; route(); return; }
    const dc = e.target.closest('[data-decide]'); if (dc) {
      const [id, st] = dc.dataset.decide.split('|'), it = ITEM[id]; if (!it) return;
      it.status = st; dec['item:' + id] = { s: st, at: new Date().toISOString() }; decSave();
      route.keepScroll = true; route();
      toast(st === 'draft' ? 'Moved back to review.' : `${PLAIN[st]}. It stays ${st} here; save it to the Hub so everyone sees it.`);
      loadEditor().then((E) => E.decide(id, st)); return;
    }
    const sc0 = e.target.closest('[data-scroll]'); if (sc0) { e.preventDefault(); document.getElementById(sc0.dataset.scroll)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const cc0 = e.target.closest('[data-copy-chase]'); if (cc0) {
      const d = cc0.closest('details'), p = cc0.dataset.copyChase;
      const body = `For ${p}: a few facts to confirm before these Bromic drafts can be approved.\n\n` + [...d.querySelectorAll('.chase-it')].map((x) => `${x.querySelector('a').textContent}\n${[...x.querySelectorAll('li')].map((l, n) => `  ${n + 1}. ${l.textContent}`).join('\n')}`).join('\n\n') + `\n\nEach one is open in the Content Hub: ${location.origin}${location.pathname}#/todo`;
      navigator.clipboard?.writeText(body).then(() => toast('Copied: paste it into an email'), () => toast('Copy failed'));
      return;
    }
    const b = e.target.closest('[data-href]'); if (b) { route.keepScroll = true; location.hash = b.dataset.href; return; }
    if (e.target.closest('[data-clear]')) { $('#q').value = ''; searchTerm = ''; location.hash = '#/library'; route(); return; }
    const act = e.target.closest('[data-act]');
    if (act) {
      const it = ITEM[act.dataset.id];
      if (act.dataset.act === 'md') copy(it.markdown, 'Markdown copied');
      if (act.dataset.act === 'html') download(`${it.id}-${it.slug || 'export'}.html`, exportHTML(it));
      if (act.dataset.act === 'print' && !FRAMED) window.print();
      return;
    }
    const t = e.target.closest('[data-img]'); if (t) lightbox(t.dataset.img);
    const fb = e.target.closest('[data-fb], [data-fbsection], #fb-sel, [data-fbel]');
    if (fb) { e.preventDefault(); e.stopPropagation(); const extra = {}; if (fb.dataset.fbsection) extra.section = fb.dataset.fbsection; if (fb.id === 'fb-sel') { extra.quote = fb.dataset.quote; if (fb.dataset.section) extra.section = fb.dataset.section; fb.hidden = true; } if (fb.dataset.fbel) { extra.element = fb.dataset.fbel; extra.label = fb.dataset.fblabel || fb.dataset.fbel; } fbOpen(extra); return; }
    const cst = e.target.closest('[data-cstile]'); if (cst && !e.metaKey && !e.ctrlKey && !e.shiftKey) { csFromGrid = true; csLastTile = cst.dataset.cstile; return; }
    if (e.target.closest('[data-csclose]') || e.target.classList.contains('cs-modal')) { e.preventDefault(); csClose(); return; }
    if (e.target.closest('[data-csside]')) { csSideSet(!csSide); return; }
    if (e.target.closest('[data-csside-x]')) { csSideSet(false); return; }
    const cc = e.target.closest('[data-cscoll]'); if (cc) { csColl = csColl === cc.dataset.cscoll ? '' : cc.dataset.cscoll; route.keepScroll = true; view.innerHTML = casesPage(); return; }
    if (e.target.closest('[data-csclear]')) { csF = {}; csColl = ''; csKind = 'all'; csRev = ''; view.innerHTML = casesPage(); return; }
    const wc = e.target.closest('[data-ws]'); if (wc) { const [sg, m] = wc.dataset.ws.split('|'); const d = $('#wsdetail'); if (d) { d.innerHTML = wsDetail(sg, m); d.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } return; }
    if (e.target.closest('[data-wscsv]')) { download('case-study-whitespace.csv', csCSV()); return; }
    const sc = e.target.closest('[data-sitecell]'); if (sc) { const [a, s] = sc.dataset.sitecell.split('|'); siteF = { ...siteF, aud: a, stg: s }; route.keepScroll = true; view.innerHTML = teamWrap('site', sitePage()); return; }
    const sk = e.target.closest('[data-sitef-kind]'); if (sk) { siteF = { ...siteF, kind: sk.dataset.sitefKind === 'gallery' ? '' : sk.dataset.sitefKind }; if (sk.dataset.sitefKind === 'gallery') { imgFilter.src = 'bromic.com'; location.hash = '#/images'; return; } view.innerHTML = teamWrap('site', sitePage()); return; }
    const cite = e.target.closest('sup.cite a');
    if (cite) { e.preventDefault(); const el = document.getElementById(cite.getAttribute('href').slice(1)); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.style.background = 'var(--flame-wash)'; setTimeout(() => (el.style.background = ''), 1600); } }
  });
  document.addEventListener('input', (e) => { const f = e.target.dataset && e.target.dataset.apnote; if (f !== undefined) { apNote[f] = e.target.value; apKeep(f); } });  // a comment survives a refresh
  document.addEventListener('change', (e) => {
    if (e.target.dataset && e.target.dataset.pmclaims !== undefined) { pmClaims = e.target.checked; route.keepScroll = true; route(); return; }
    if (e.target.id === 'pmprod') { location.hash = '#/pm/' + e.target.value; return; }
    if (e.target.id === 'cmsel') { location.hash = '#/campaigns/' + e.target.value; return; }
    if (e.target.dataset && e.target.dataset.apnote !== undefined) { apNote[e.target.dataset.apnote] = e.target.value; apKeep(e.target.dataset.apnote); const b = document.querySelector('[data-apsave]'), n = new Set([...Object.keys(apSet), ...Object.keys(apNote)]).size; if (b) b.textContent = `Save ${n} ${n === 1 ? 'decision' : 'decisions'}`; else { route.keepScroll = true; const f = e.target.dataset.apnote, pos = e.target.selectionStart; route(); const t = document.querySelector(`[data-apnote="${f}"]`); if (t) { t.focus(); t.setSelectionRange(pos, pos); } } return; }
    if (e.target.id === 'me') { store.set('bromic-hub-me', e.target.value); route.keepScroll = true; route(); return; }
    if (e.target.id === 'sort') { route.keepScroll = true; location.hash = libHref({ ...parseQ(), sort: e.target.value }); }
    if (e.target.dataset.imgf) { imgFilter[e.target.dataset.imgf] = e.target.value; view.innerHTML = images(); }
    if (e.target.dataset.blogf !== undefined) { blogF = e.target.value; view.innerHTML = blogPage(); return; }
    if (e.target.dataset.csf) { const g = e.target.dataset.csf; csF[g] = e.target.value ? [e.target.value] : []; view.innerHTML = casesPage(); return; }
    if (e.target.dataset.cskind !== undefined) { csKind = e.target.value; view.innerHTML = casesPage(); return; }
    if (e.target.dataset.csrev !== undefined) { csRev = e.target.value; view.innerHTML = casesPage(); return; }
    if (e.target.dataset.wsf) { wsF[e.target.dataset.wsf] = e.target.value; view.innerHTML = casesPage(); return; }
    if (e.target.dataset.wbnote) { wbNote[e.target.dataset.wbnote] = e.target.value; wbNoteKeep(); wbSync('wbnote', e.target); const c = view.querySelector('.wb-asc'); if (c) c.innerHTML = wbAsgCounts(); return; }
    if (e.target.dataset.wbasg) { wbAsg[e.target.dataset.wbasg] = e.target.value; wbAsgKeep(); wbSync('wbasg', e.target); wbApply(); return; }
    if (e.target.dataset.wbpri !== undefined && e.target.matches('[data-wbpri]')) { const id = e.target.dataset.wbpri, v = e.target.value; if (v === (e.target.dataset.def || '') && !wbPub('priority', id)) delete wbPri[id]; else wbPri[id] = v; wbPDKeep(); wbSync('wbpri', e.target); view.querySelectorAll(`[data-wbpri="${CSS.escape(id)}"]`).forEach((x) => { x.className = 'wb-pr wb-pr-' + (v || 'none').toLowerCase() + (wbPriSet(id) ? ' set' : ''); }); wbApply(); return; }
    if (e.target.matches('[data-wbdue]')) { const id = e.target.dataset.wbdue; wbDue[id] = e.target.value; wbPDKeep(); wbSync('wbdue', e.target); view.querySelectorAll(`[data-wbdue="${CSS.escape(id)}"]`).forEach((x) => x.classList.toggle('over', !!x.value && x.value < wbToday())); wbApply(); return; }
    if (e.target.matches('[data-wbaf]')) { wbAF = e.target.value; wbApply(); return; }
    if (e.target.dataset.wbck) { const id = e.target.dataset.wbck; e.target.checked ? wbSel.add(id) : wbSel.delete(id); wbKeep(); const b = view.querySelector('.wb-bar b'); if (b) b.textContent = wbSel.size; const tr = e.target.closest('tr, .wb-g'); if (tr) tr.classList.toggle('wb-on', e.target.checked); return; }
    if (e.target.dataset.wbf) { wbF[e.target.dataset.wbf] = e.target.value; route.keepScroll = true; route(); return; }
    if (e.target.dataset.sitef) { const k = e.target.dataset.sitef; siteF[k] = e.target.type === 'checkbox' ? (e.target.checked ? '1' : '') : e.target.value; view.innerHTML = teamWrap('site', sitePage()); }
  });
  $('#q').addEventListener('input', (e) => {
    searchTerm = e.target.value.trim().toLowerCase();
    const p = location.hash.replace(/^#\/?/, '').split(/[/?]/)[0];
    if (p === 'sources') { view.innerHTML = teamWrap('sources', sources()); return; }
    if (p === 'site') { view.innerHTML = teamWrap('site', sitePage()); return; }
    if (p === 'cases') { view.innerHTML = casesPage(); return; }
    if (p !== 'library') { location.hash = '#/library'; return; }
    route.keepScroll = true; route();
    $('#q').focus();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !document.querySelector('.fb-dialog, .lb, .lightbox')) { if (document.querySelector('.cs-modal')) { csClose(); return; } if (csPhone() && document.querySelector('.cs-layout.side-open')) csSideSet(false); } });
  document.addEventListener('keydown', (e) => { if (e.key === '/' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); $('#q').focus(); } });
  const root = document.documentElement;
  try { const t = localStorage.getItem('bch-theme'); if (t) root.dataset.theme = t; } catch {}
  $('#theme').addEventListener('click', () => {
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('bch-theme', root.dataset.theme); } catch {}
  });
  $('#built').textContent = 'Built ' + new Date(H.built).toLocaleString() + (H.commit ? ' from commit ' + H.commit : '');
  window.addEventListener('hashchange', route);
  // ---------- quick find (⌘K / Ctrl+K): items, case studies, white papers, training, tools and pages ----------
  let CMDK = null, cmdkSel = 0, cmdkRows = [], cmdkBack = null;
  function cmdkIndex() {
    if (CMDK) return CMDK;
    const r = (kind, t, h, sub, extra = '', rv = null) => ({ kind, t, h, sub, rv, s: (t + ' ' + sub + ' ' + extra).toLowerCase() });
    const pages = [['Home', '#/home'], ['Knowledge', '#/knowledge'], ['Downloads', '#/whitepapers'], ['Case Studies', '#/cases'], ['Sales & Retail', '#/retail'], ['Training (BD Hub)', '#/training'], ['Content To Review', '#/todo'], ['Image Approvals', '#/approvals'], ['Image Library', '#/images'], ['Icon Library', '#/icons'], ['Campaigns', '#/campaigns'], ['Blog Rewrites', '#/knowledge/blog'], ['Design Tools', '#/knowledge/tools'], ['Outdoor Living Trends 2027', '#/trends'], ['Planning Guides 2027', '#/guides'], ['Team: Working Pages', '#/team'], ['Team: Blog Plan', '#/blog'], ['Team: bromic.com', '#/site'], ['Team: Website Benchmark', '#/website'], ['All Content', '#/library']]
      .map(([t, h]) => r('Page', t, h, ''));
    const items = H.items.filter((i) => shelfOf(i) !== 'internal').map((i) => r(i.type === 'tool' ? 'Tool' : TYPES[i.type] || i.type, i.title, `#/item/${encodeURIComponent(i.id)}`, i.id, (i.primary_keyword || '') + ' ' + (i.summary || ''), i));
    const tools = (H.tools || []).map((t) => { const c = H.items.find((i) => i.type === 'tool' && t.startsWith(i.asset || '#')); return r('Tool', (c ? shortTitle(c.title) : t) + ' · open', `#/tool/${t}`, t, '', rvOf('tool', t)); });
    const cases = (CS.records || []).map((c) => r('Case study', String(c.title || c.customer || c.id).replace(/\s*[-–|]\s*Bromic.*$/i, ''), `#/cases/${encodeURIComponent(c.id)}`, [c.location, c.year].filter(Boolean).join(' · '), c.customer || '', c));
    const papers = [...(HUB.wpapers || []).map((w) => r('White paper', w.title, `${w.dir}/letter.html`, w.label || '', '', w)),
      ...((HUB.trends || {}).reports || []).map((t) => r('Trend report', t.title + ' · ' + t.region, '#/trends', t.region || '', '', t)),
      ...(HUB.vguides || []).map((g) => r('Planning guide', g.title, '#/guides', '', '', g))];
    const courses = ((HUB.training || {}).tracks || []).flatMap((t) => t.courses.map((c) => r('Training', c.title, '#/training', `${c.id} · ${t.name}`, (c.objectives || []).join(' '), c)));
    const pm = (H.pm || []).map((x) => r('Product marketing', x.name, `#/pm/${x.id}`, x.short || '', '', x));
    return (CMDK = [...pages, ...papers, ...courses, ...tools, ...pm, ...items, ...cases]);
  }
  function cmdkFind(q) {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean), all = cmdkIndex();
    if (!words.length) return all.filter((x) => x.kind === 'Page').slice(0, 9).concat(all.filter((x) => x.kind === 'White paper' || x.kind === 'Trend report').slice(0, 3));
    const score = (x) => words.every((w) => x.s.includes(w)) ? words.reduce((n, w) => n + (x.t.toLowerCase().includes(w) ? 3 : 1) + (x.t.toLowerCase().startsWith(w) ? 2 : 0), 0) : 0;
    return all.map((x) => [score(x), x]).filter(([n]) => n).sort((a, b) => b[0] - a[0]).slice(0, 14).map(([, x]) => x);
  }
  function cmdkDraw() {
    const q = $('#cmdk-q').value; cmdkRows = cmdkFind(q); cmdkSel = Math.min(cmdkSel, Math.max(0, cmdkRows.length - 1));
    $('#cmdk-list').innerHTML = cmdkRows.length ? cmdkRows.map((x, n) => `<li role="option" id="cmdk-o${n}" aria-selected="${n === cmdkSel}"><a href="${esc(x.h)}" tabindex="-1"${/\.html$/.test(x.h) ? ' target="_blank" rel="noopener"' : ''}><span class="ck-k">${esc(x.kind)}</span><span class="ck-t">${esc(x.t)}${rvBadge(x.rv)}</span>${x.sub ? `<span class="ck-s">${esc(x.sub)}</span>` : ''}</a></li>`).join('')
      : `<li class="ck-none">Nothing found for “${esc(q)}”. Try fewer words.</li>`;
    $('#cmdk-q').setAttribute('aria-activedescendant', cmdkRows.length ? 'cmdk-o' + cmdkSel : '');
    document.getElementById('cmdk-o' + cmdkSel)?.scrollIntoView({ block: 'nearest' });
  }
  function cmdkOpen() { const d = $('#cmdk'); if (!d) return; cmdkBack = document.activeElement; d.hidden = false; document.body.classList.add('cmdk-on'); const q = $('#cmdk-q'); q.value = ''; cmdkSel = 0; cmdkDraw(); q.focus(); }
  function cmdkClose() { const d = $('#cmdk'); if (!d || d.hidden) return; d.hidden = true; document.body.classList.remove('cmdk-on'); if (cmdkBack && cmdkBack.focus) cmdkBack.focus(); }
  function cmdkGo(x) { if (!x) return; cmdkClose(); if (/\.html$/.test(x.h)) window.open(x.h, '_blank', 'noopener'); else location.hash = x.h; }
  $('#cmdk-q')?.addEventListener('input', () => { cmdkSel = 0; cmdkDraw(); });
  $('#cmdk-q')?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); cmdkSel = Math.min(cmdkRows.length - 1, cmdkSel + 1); cmdkDraw(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); cmdkSel = Math.max(0, cmdkSel - 1); cmdkDraw(); }
    else if (e.key === 'Enter') { e.preventDefault(); cmdkGo(cmdkRows[cmdkSel]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cmdkClose(); }
    else if (e.key === 'Tab') e.preventDefault();   // the dialog keeps focus in its one field
  });
  $('#cmdk-list')?.addEventListener('click', (e) => { const a = e.target.closest('li[role=option]'); if (!a) return; e.preventDefault(); cmdkGo(cmdkRows[+a.id.slice(6)]); });
  $('#cmdk')?.addEventListener('click', (e) => { if (e.target.closest('[data-cmdk-close]')) cmdkClose(); });
  $('#cmdk-open')?.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); cmdkOpen(); });
  document.addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); if ($('#cmdk').hidden) cmdkOpen(); else cmdkClose(); } });
  if (!/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) { const k = $('#cmdk-open kbd'); if (k) k.textContent = 'Ctrl K'; }

  megaMenus(); tabIcons(); route();
})();
