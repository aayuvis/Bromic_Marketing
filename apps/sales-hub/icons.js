// BD Hub · one line-icon set (owner, 14 Dec 2026: "one line-icon set… no emoji"). Paths drawn after Lucide (ISC licence,
// lucide.dev), inlined so nothing loads at run time: 24 × 24, 1.75 stroke, round caps. BI.svg(name, size) returns the markup;
// BI.cat(code), BI.role(key), BI.phase(name) map the hub's own codes to an icon; BI.product, BI.space and BI.mkt (phase 4) add Bromic's
// products, outdoor spaces and a line emblem per market (never a flag or a map).
(function () {
  const P = {
    // Bromic products (phase 4): symbols, not drawings of the heaters
    tungsten: '<rect x="2" y="8" width="20" height="4" rx="1"/><path d="M6 15v1.5M10 15v3M14 15v3M18 15v1.5"/>',
    platinum: '<rect x="4" y="5" width="16" height="9" rx="1.5"/><path d="M7 9h10"/><path d="M8 17v2M12 17v3M16 17v2"/>',
    eclipse: '<circle cx="12" cy="10" r="7"/><circle cx="12" cy="10" r="3"/><path d="M12 17v5M8 22h8"/>',
    gasff: '<path d="M6 6a6 3 0 0112 0z"/><path d="M12 6v14M8 21h8"/><rect x="10" y="12" width="4" height="4" rx=".5"/>',
    affinity: '<rect x="6" y="2" width="12" height="20" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M12 7v1.5M10 17h4"/>',
    smartapp: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/><path d="M12 6.5c1.4 1.2 2.2 2.4 2.2 3.6a2.2 2.2 0 01-4.4 0c0-.8.4-1.4.9-2"/>',
    // outdoor spaces
    terrace: '<path d="M2 20h20M4 20v-6h16v6"/><path d="M7 14V9M17 14V9M5 9h14"/>',
    rooftop: '<path d="M3 21V9l5-3v15M8 21V4h8v17M16 21v-9h5v9M2 21h20"/><path d="M11 8h2M11 12h2"/>',
    pool: '<path d="M2 18c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0M2 14c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0"/><path d="M8 12V5a2 2 0 014 0M16 12V5a2 2 0 00-4 0"/>',
    courtyard: '<rect x="3" y="3" width="18" height="18" rx="1"/><rect x="8" y="8" width="8" height="8"/><path d="M12 10.5v3M10.5 12h3"/>',
    pergola: '<path d="M3 7h18M5 4v3M9 4v3M15 4v3M19 4v3"/><path d="M5 7v14M19 7v14M3 21h18"/>',
    dining: '<circle cx="12" cy="12" r="5"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/>',
    bar: '<path d="M8 3h8l-1 7a3 3 0 01-6 0z"/><path d="M12 13v7M9 21h6"/>',
    yacht: '<path d="M2 17h20l-3 4H5z"/><path d="M11 3v12M11 3l7 10h-7"/><path d="M11 6L6 13h5"/>',
    lawn: '<path d="M2 20h20"/><path d="M5 20c0-3 1-5 2-6M8 20c0-4 1-7 3-9M13 20c0-3 1-6 3-7M17 20c0-2 1-4 2-5"/>',
    balcony: '<path d="M4 3h16v10H4z"/><path d="M2 13h20M5 13v8M9 13v8M15 13v8M19 13v8M2 21h20"/>',
    // market emblems: simple line symbols, never a flag or a map
    em_us: '<circle cx="12" cy="12" r="10"/><path d="M12 6.5l1.6 3.4 3.7.4-2.8 2.5.8 3.7L12 14.6l-3.3 1.9.8-3.7-2.8-2.5 3.7-.4z"/>',
    em_ca: '<path d="M12 3l1.5 3 2-1-.5 4 3-1.5-1 3 3 1-4 3 .5 2-4.5-1V21h-1v-4.5L7.5 17.5l.5-2-4-3 3-1-1-3 3 1.5-.5-4 2 1z"/>',
    em_au: '<circle cx="12" cy="5" r="1.4"/><circle cx="7" cy="11" r="1.4"/><circle cx="17" cy="10" r="1.4"/><circle cx="12" cy="19" r="1.6"/><circle cx="14.5" cy="13.5" r=".8"/>',
    em_nz: '<path d="M12 22V4"/><path d="M12 6c-2 0-4 1-5 3M12 10c-2.5 0-5 1-6 3.5M12 14c-2 0-4 1-5 3M12 6c2 0 4 1 5 3M12 10c2.5 0 5 1 6 3.5M12 14c2 0 4 1 5 3"/>',
    em_jp: '<path d="M3 5c3 1 15 1 18 0M5 9h14M7 9v12M17 9v12M5 5v4M19 5v4"/>',
    em_uk: '<path d="M3 18L5 7l4 4 3-6 3 6 4-4 2 11z"/><path d="M3 21h18"/>',
    em_bnl: '<path d="M10 21l1-10h2l1 10M8 21h8"/><path d="M12 11L6 5M12 11l6-6M12 11L6 17M12 11l6 6"/>',
    em_de: '<path d="M2 20l6-11 4 6 3-4 7 9z"/><path d="M6.5 11.8L8 9l1.5 2.4"/>',
    em_it: '<path d="M5 4h14M6 7h12M5 21h14M6 18h12"/><path d="M8 7v11M12 7v11M16 7v11"/>',
    em_ne: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M10 4l2 2 2-2M10 20l2-2 2 2"/>',
    em_fr: '<path d="M4 21V11a8 8 0 0116 0v10M8 21v-9a4 4 0 018 0v9M2 21h20"/>',
    em_cee: '<path d="M4 21V9l2-2 2 2v4h3V5l1-2 1 2v8h3V9l2-2 2 2v12M2 21h20"/><path d="M11 21v-3h2v3"/>',
    em_marine: '<path d="M12 22V8M5 12H2a10 10 0 0020 0h-3"/><circle cx="12" cy="5" r="3"/>',
    // empty states (drawn at 64 px)
    em_empty: '<path d="M2 21h20"/><path d="M5 21v-8h14v8"/><rect x="7" y="4" width="10" height="2.5" rx=".8"/><path d="M9 8.5v1.5M12 8.5v2M15 8.5v1.5"/><path d="M9 16h6"/>',
    em_search: '<circle cx="10" cy="10" r="6"/><path d="M21 21l-6.5-6.5"/><path d="M7.5 10h5"/>',
    em_people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><path d="M17 8v6M14 11h6"/>',
    // flame badges: six emblems
    bd_spark: '<path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.5 2.5M16.5 16.5L19 19M5 19l2.5-2.5M16.5 7.5L19 5"/><circle cx="12" cy="12" r="2.5"/>',
    bd_five: '<path d="M12 21a6 6 0 01-6-6c0-3 2-5 3.5-7 .5 2 1.5 3 2.5 3 0-3 1.5-6 4-8 0 4 2 6 2 10a6 6 0 01-6 8z"/><path d="M10 15h4"/>',
    bd_twenty: '<path d="M7 21a5 5 0 01-5-5c0-2.5 2-4 3-6 .3 1.6 1 2.4 2 2.4M17 21a5 5 0 005-5c0-2.5-2-4-3-6-.3 1.6-1 2.4-2 2.4"/><path d="M12 21a5 5 0 01-5-5c0-3 2.5-5 5-9 2.5 4 5 6 5 9a5 5 0 01-5 5z"/>',
    bd_window: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
    bd_projects: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><path d="M6.5 6.5h.01"/>',
    bd_watch: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    // project types (commercial sub-segments, residential, retrofit)
    bed: '<path d="M2 20v-8a2 2 0 012-2h16a2 2 0 012 2v8"/><path d="M4 10V6a2 2 0 012-2h12a2 2 0 012 2v4"/><path d="M12 4v6"/><path d="M2 18h20"/>',
    utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 002-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 00-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/>',
    building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
    ticket: '<path d="M2 9a3 3 0 010 6v2a2 2 0 002 2h16a2 2 0 002-2v-2a3 3 0 010-6V7a2 2 0 00-2-2H4a2 2 0 00-2 2z"/><path d="M13 5v2M13 17v2M13 11v2"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/>',
    heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0016.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 002 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
    mountain: '<path d="M8 3l4 8 5-5 5 15H2z"/><path d="M4.1 15.1L8 11l2 2"/>',
    home: '<path d="M3 10l9-7 9 7v10a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><path d="M9 22V12h6v10"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.8-3.8a6 6 0 01-7.9 7.9l-6.9 6.9a2.1 2.1 0 01-3-3l6.9-6.9a6 6 0 017.9-7.9z"/>',
    // roles
    ruler: '<path d="M21.3 15.3a2.4 2.4 0 010 3.4l-2.6 2.6a2.4 2.4 0 01-3.4 0L2.7 8.7a2.4 2.4 0 010-3.4l2.6-2.6a2.4 2.4 0 013.4 0z"/><path d="M14.5 12.5l2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2"/>',
    sofa: '<path d="M20 9V6a2 2 0 00-2-2H6a2 2 0 00-2 2v3"/><path d="M2 16a2 2 0 002 2h16a2 2 0 002-2v-5a2 2 0 00-4 0v2H6v-2a2 2 0 00-4 0z"/><path d="M4 18v2M20 18v2"/>',
    trees: '<path d="M10 10v.2A3 3 0 018.9 16H5a3 3 0 01-1-5.8V10a3 3 0 016 0z"/><path d="M7 16v6M13 19v3"/><path d="M12 19h8.3a1 1 0 00.7-1.7L18 14h.3a1 1 0 00.7-1.7L16 9h.2a1 1 0 00.8-1.7L13 3l-1.4 1.5"/>',
    landmark: '<path d="M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7"/><path d="M12 2l8 5H4z"/>',
    key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="M21 2l-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
    hardhat: '<path d="M2 18a1 1 0 001 1h18a1 1 0 001-1v-2a1 1 0 00-1-1H3a1 1 0 00-1 1z"/><path d="M10 10V5a1 1 0 011-1h2a1 1 0 011 1v5"/><path d="M4 15v-3a6 6 0 016-6M14 6a6 6 0 016 6v3"/>',
    zap: '<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>',
    user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 00-16 0"/>',
    users: '<path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8"/>',
    // phases
    pen: '<path d="M12 19l7-7 3 3-7 7z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18z"/><path d="M2 2l7.6 7.6"/><circle cx="11" cy="11" r="2"/>',
    stamp: '<path d="M5 22h14"/><path d="M19.3 14.3A2.4 2.4 0 0017.6 14H6.4a2.4 2.4 0 00-2.4 2.4V18h16v-1.6c0-.8-.3-1.5-.7-2.1z"/><path d="M14 14V9.5a4.5 4.5 0 10-4 0V14"/>',
    hammer: '<path d="M15 12l-8.4 8.4a2.1 2.1 0 01-3-3L12 9"/><path d="M17.6 15L22 10.6M20.9 11.7l-1.3-1.3c-.6-.6-.9-1.3-.9-2.1v-.9l-2.3-2.3a5.9 5.9 0 00-4.1-1.7H9l.9.9A6.2 6.2 0 0111.7 9v1.6l2 2h.9c.8 0 1.6.3 2.1.9l1.3 1.3"/>',
    roller: '<rect x="2" y="2" width="16" height="6" rx="2"/><path d="M10 16v-2a2 2 0 012-2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="8" y="16" width="4" height="6" rx="1"/>',
    door: '<path d="M13 4h3a2 2 0 012 2v14M2 20h3M13 20h9M10 12v.01"/><path d="M13 4.6v16a1 1 0 01-1.2 1L5 19.8V5.6a2 2 0 011.5-1.9l4-1.1A2 2 0 0113 4.6z"/>',
    // actions and chrome
    phone: '<path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L8 9.8a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.7.7a2 2 0 011.7 2z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/>',
    send: '<path d="M14.5 21.7a.5.5 0 00.9 0L22 2.7a.5.5 0 00-.6-.6L2.3 8.6a.5.5 0 000 .9l7.9 3.2a2 2 0 011.1 1.1z"/><path d="M21.9 2.1L11 13"/>',
    arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/>',
    moon: '<path d="M12 3a6 6 0 009 9 9 9 0 11-9-9z"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0011 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 11-14 0c0-1.2.4-2.3 1-3.3.3 1.6 1.3 2.8 2.5 2.8z"/>',
    pin: '<path d="M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 01-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0116 0"/><circle cx="12" cy="10" r="3"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    file: '<path d="M15 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V7z"/><path d="M14 2v4a2 2 0 002 2h4M10 9H8M16 13H8M16 17H8"/>',
    list: '<path d="M3 12h.01M3 18h.01M3 6h.01M8 12h13M8 18h13M8 6h13"/>',
    network: '<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 011-1h12a1 1 0 011 1v3M12 12V8"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    sparkle: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>',
    bookmark: '<path d="M19 21l-7-4-7 4V5a2 2 0 012-2h10a2 2 0 012 2z"/>',
    filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-3.1-3.1a2 2 0 00-2.8 0L6 21"/>',
    plan: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 10h7v11M14 3v7h7"/><rect x="13.5" y="14" width="5" height="2.2" rx="1"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 000 20 14.5 14.5 0 000-20M2 12h20"/>',
    anchor: '<path d="M12 22V8M5 12H2a10 10 0 0020 0h-3"/><circle cx="12" cy="5" r="3"/>',
    dots: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
    trend: '<path d="M22 7l-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>'
  };
  const svg = (n, s = 18, cls = '') => P[n] ? `<svg class="bi${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>` : '';
  const CAT = { H: 'bed', R: 'utensils', P: 'building', V: 'ticket', W: 'briefcase', S: 'heart', C: 'flag', ski: 'mountain', res: 'home', L: 'home', M: 'home', ret: 'wrench' };
  const ROLE = { arch: 'ruler', local: 'ruler', architect: 'ruler', interiors: 'sofa', interior: 'sofa', landscape: 'trees', developer: 'landmark', operator: 'key', gc: 'hardhat', builder: 'hardhat', mep: 'zap' };
  const PHASE = { Design: 'pen', Approved: 'stamp', 'Under construction': 'hammer', 'Fit-out': 'roller', Opened: 'door' };
  // Phase 4: products, spaces (zone type or label → a space icon) and market emblems.
  const PROD = { tungsten: 'tungsten', platinum: 'platinum', eclipse: 'eclipse', gas: 'gasff', freestanding: 'gasff', affinity: 'affinity', app: 'smartapp' };
  const SPACE = [[/pool/i, 'pool'], [/roof/i, 'rooftop'], [/courtyard|plaza/i, 'courtyard'], [/pergola|pavilion|enclos/i, 'pergola'], [/bar|beer|lounge/i, 'bar'],
    [/dining|restaurant|patio|caf|seating|venue/i, 'dining'], [/marina|yacht|deck|bay|boat/i, 'yacht'], [/lawn|garden|event/i, 'lawn'], [/balcon/i, 'balcony'], [/terrace/i, 'terrace']];
  const spaceOf = (z) => { const t = [z && z.type, z && z.label].filter(Boolean).join(' '); for (const [re, n] of SPACE) if (re.test(t)) return n; return 'terrace'; };
  const prodOf = (m) => { const s = String(m || '').toLowerCase(); for (const k of Object.keys(PROD)) if (s.includes(k)) return PROD[k]; return 'tungsten'; };
  window.BI = { P, svg, cat: (c, s) => svg(CAT[c] || 'building', s), role: (r, s) => svg(ROLE[r] || 'user', s), phase: (p, s) => svg(PHASE[p] || 'calendar', s),
    roleName: (r) => ROLE[r] || 'user', catName: (c) => CAT[c] || 'building', space: (z, s) => svg(spaceOf(z), s), spaceName: spaceOf, product: (m, s) => svg(prodOf(m), s), productName: prodOf,
    mkt: (m, s) => svg(P['em_' + m] ? 'em_' + m : 'globe', s), PHASES: Object.keys(PHASE) };
})();
