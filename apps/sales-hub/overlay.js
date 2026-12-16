// BD Hub overlay (owner, 11 Dec 2026): what the Content Hub's Claude Prompter saves, merged into window.PIPE before the first render.
//   state/imports.json        → { version, imports: [{ id, source, file, at, by, projects: [<pipeline project>] }] }  (Prompter → Import leads)
//   state/lead-feedback.json  → { version, items: [{ id, project_id, kind, field, value, source_url?, by, date }] }   (Prompter → Lead feedback)
// index.html loads it after the pipeline loader and waits for window.PIPE_OVERLAY (settles within 3 s) before pipe.js, so imported leads
// and feedback are in PIPE.projects before the first render; it calls window.PIPE_OVERLAY_APPLY(PIPE) after each market part it loads.
// Imported leads carry src_kind "import:<source>" and an "Imported · <source>" tag. Feedback shows on the lead as notes; a lead marked
// duplicate or not relevant leaves every list and waits on #/fbh ("Hidden by feedback"), where it can be opened.
// Fold-in (TODO, CLAUDE.md "Connectors, Settings and the prompter"): a later pipeline build should read the same two files and the
// overlay then skips what the build already holds (same id, or the same name in the same city).
(function () {
  const SRC = { zoominfo: 'ZoomInfo', constructconnect: 'ConstructConnect', bci: 'BCI Central', glenigan: 'Glenigan', other: 'an import' };
  const CATW = { H: /hotel|resort|hospitality|motel|inn\b/i, R: /restaurant|dining|bar\b|brewery|cafe|eatery/i, M: /apartment|multifamily|multi-family|residences|condo|flats/i, S: /senior|aged care|retirement|assisted living/i,
    W: /office|workplace|headquarters|campus/i, C: /club|golf|country club/i, V: /venue|food hall|stadium|arena|market hall/i, L: /house|dwelling|home\b|villa/i };
  const PH = ['Design', 'Approved', 'Under construction', 'Fit-out', 'Opened'];
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const get = (u) => fetch(u, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const city = (id) => (window.SH && SH.cities ? SH.cities.find((c) => c.id === id) : null);
  const yearOf = (s) => { const m = String(s || '').match(/(20[2-3]\d)/); return m ? +m[1] + 0.5 : null; };
  const key = (p) => norm(p.n) + '|' + (p.city || '');
  const FB = {}, HIDDEN = [], IMPORTED = []; let DATA = null;

  // A pipeline project needs every field pipe.js reads; an import has only some, so the rest are empty, never made up.
  function fromImport(x, b) {
    const c = city(x.city), text = [x.n, x.d, x.o].join(' ');
    const cat = Object.keys(CATW).find((k) => CATW[k].test(text)) || 'P';
    const src = (Array.isArray(x.src) ? x.src : [x.src]).filter((u) => /^https?:\/\//.test(u || ''));
    return { id: x.id, city: x.city || '', m: x.m || (c && c.m) || '', t: (c && c.t) || '', n: String(x.n || '').slice(0, 200), a: x.a || '', z: '', c: cat, ph: PH.includes(x.ph) ? x.ph : '', open: x.open || '', yr: yearOf(x.open), s: 'B', wc: false, hot: 0, rv: false,
      d: x.d || '', o: x.o || '', zones: [], team: x.team && typeof x.team === 'object' ? x.team : {}, firms: [], facts: x.value ? [{ k: 'Value', v: String(x.value) + ' (per ' + (SRC[b.source] || b.source) + ')', src: src[0] || '' }] : [], timeline: [],
      why: '', angle: '', first: '', verify: x.ph_raw ? 'Stage in the export: ' + x.ph_raw : '', src, plans: [], da: x.imported || (b.at || '').slice(0, 10),
      contacts: (x.contacts || []).map((p) => ({ name: p.name, title: p.title || '', firm: p.firm || '', role: p.role || '', status: p.status || 'firm lead', phone: p.phone || '', email: p.email || '', emails: p.email ? [p.email] : [], linkedin: '', src: p.src || src[0] || '', note: 'From ' + (SRC[b.source] || b.source) + ' export' })),
      hf: 0, hfw: [], src_kind: x.src_kind || 'import:' + b.source, imp: { source: b.source, name: SRC[b.source] || b.source, at: b.at, by: b.by || '', file: b.file || '', ai: x.ai || [] }, cat_guess: !Object.keys(CATW).some((k) => CATW[k].test(text)) };
  }
  // Idempotent: the BD Hub calls it after every market part it loads (window.PIPE_OVERLAY_APPLY), and it runs once when the files arrive.
  function applyTo(P) {
    if (!DATA || !P || !Array.isArray(P.projects)) return;
    const arr = P.projects, ids = new Set(arr.map((p) => p.id)), own = new Map(arr.filter((p) => !p.imp).map((p) => [key(p), p]));
    // An import the research already holds (a part loaded later, or a build that folded it in) gives way to the research.
    for (let i = arr.length - 1; i >= 0; i--) if (arr[i].imp && own.has(key(arr[i]))) { ids.delete(arr[i].id); arr.splice(i, 1); }
    const add = [];
    for (const b of DATA.imp) for (const x of b.projects || []) {
      if (!x || !x.id || !x.n || ids.has(x.id) || own.has(norm(x.n) + '|' + (x.city || '')) || HIDDEN.some((h) => h.id === x.id)) continue;
      const p = fromImport(x, b); ids.add(p.id); add.push(p); if (!IMPORTED.some((q) => q.id === p.id)) IMPORTED.push(p);
    }
    if (add.length) { if (window.PV && PV.addPart && P.projects === PV.ALL) PV.addPart({ projects: add }); else arr.push(...add); }
    for (let i = arr.length - 1; i >= 0; i--) {
      const p = arr[i], items = FB[p.id]; if (!items) continue; p.fb = items;
      if (items.some((x) => x.kind === 'duplicate' || x.kind === 'not-relevant')) { p.fbh = 1; if (!HIDDEN.includes(p)) HIDDEN.push(p); arr.splice(i, 1); }
    }
    P.hidden = HIDDEN; wire();
  }
  window.PIPE_OVERLAY_APPLY = applyTo;
  window.PIPE_OVERLAY = Promise.race([Promise.all([get('state/imports.json'), get('state/lead-feedback.json')]).then(([imp, fb]) => {
    DATA = { imp: (imp && imp.imports) || [], fb: (fb && fb.items) || [] };
    for (const it of DATA.fb) { if (!it || !it.project_id) continue; (FB[it.project_id] = FB[it.project_id] || []).push(it); }
    applyTo(window.PIPE);
  }), new Promise((r) => setTimeout(r, 3000))]).catch(() => {});

  // ---------- on screen ----------
  const KIND = { 'wrong-phase': 'Wrong phase', 'wrong-person': 'Wrong person', duplicate: 'Duplicate', 'not-relevant': 'Not relevant', 'new-contact': 'New contact', note: 'Note' };
  const tagHTML = (p) => `${p.imp ? `<span class="t-imp" title="${esc('Imported from ' + p.imp.name + (p.imp.at ? ' on ' + p.imp.at.slice(0, 10) : '') + (p.imp.by ? ' by ' + p.imp.by : ''))}">Imported · ${esc(p.imp.name)}</span>` : ''}${p.fb ? `<span class="t-fb" title="Feedback from the sales leaders">Feedback ${p.fb.length}</span>` : ''}`;
  const lnk = (u) => (u ? ` <a href="${esc(u)}" target="_blank" rel="noopener">source</a>` : '');
  const fbHTML = (p) => !p.fb && !p.imp ? '' : `<section class="sg ov-fb"><h3>${p.fb ? 'Feedback from the sales leaders' : 'Imported lead'} <span class="l">${p.fb ? p.fb.length : esc(p.imp.name)}</span></h3>
    ${p.fbh ? '<p class="spec"><b>Hidden by feedback.</b> This lead was marked a duplicate or not relevant; it is left out of every list until the research is rebuilt.</p>' : ''}
    ${p.imp ? `<p class="t">Imported from ${esc(p.imp.name)}${p.imp.file ? ' (' + esc(p.imp.file) + ')' : ''}${p.imp.at ? ' on ' + esc(p.imp.at.slice(0, 10)) : ''}${p.imp.by ? ' by ' + esc(p.imp.by) : ''}. The vendor's export is the source; check before use.${(p.imp.ai || []).length ? ' Claude filled: ' + p.imp.ai.map((a) => (a === 'd' ? 'the summary' : a)).join(', ') + '.' : ''}${p.cat_guess ? ' Category not stated in the export.' : ''}</p>` : ''}
    ${p.fb ? `<ul class="actl">${p.fb.map((i) => `<li><b>${esc(KIND[i.kind] || i.kind)}</b> ${i.field && i.field !== 'note' ? esc(i.field) + ': ' : ''}${esc(i.value)}${lnk(i.source_url)} <span class="t">${esc(i.by || '')}${i.date ? ', ' + esc(i.date) : ''}</span></li>`).join('')}</ul>` : ''}</section>`;
  const CSS = '.t-imp,.t-fb{display:inline-block;font:600 10px/1 var(--sans);letter-spacing:.1em;text-transform:uppercase;padding:4px 6px;border:1px solid var(--line-2);color:var(--steel);margin-left:6px;white-space:nowrap}.t-fb{border-color:var(--flame);color:var(--flame-ink)}.ov-fb .spec{margin:6px 0}';
  // Wire into pipe.js's hooks once they exist (bd2.js sets the tag hook after pipe.js loads, so wait for the hub to be bound).
  let wired = false;
  function wire() {
    if (wired) return; wired = true;
    if (!document.getElementById('ov-css')) { const s = document.createElement('style'); s.id = 'ov-css'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); }
    let n = 0; const t = setInterval(() => {
      const PV = window.PV; n++;
      if (n > 100) { clearInterval(t); return; }
      if (!PV || !PV.hooks || (!PV.hooks.tag && n < 30)) return; // wait for bd2.js to set its hooks, then wrap them
      clearInterval(t); const H = PV.hooks;
      const t0 = H.tag; H.tag = (p, c) => tagHTML(p) + (t0 ? t0(p, c) : '');
      if (Array.isArray(H.spr)) H.spr.push((p) => ({ who: fbHTML(p), callTop: fbHTML(p) })); // 'who' in the lighter report; 'callTop' in the phase-2 one
      if (Array.isArray(H.filters) && (IMPORTED.length || Object.keys(FB).length)) H.filters.push({ key: 'ov', label: 'From the team', more: true, chips: [['imp', 'Imported'], ['fb', 'Has feedback']], test: (p, v) => (v === 'imp' ? !!p.imp : !!p.fb) });
      if (Array.isArray(H.more) && HIDDEN.length) H.more.push(() => `<div class="mrw"><span class="fgl">Feedback</span><a class="btn" href="#/fbh">Hidden by feedback (${HIDDEN.length})</a></div>`);
      if (/^#\/(p|pipe|fbh)\b/.test(location.hash)) dispatchEvent(new HashChangeEvent('hashchange'));
    }, 100);
  }
  // #/fbh lists the hidden leads (pipe.js has no such route); a hidden lead's own report still opens at #/p/<id>.
  addEventListener('hashchange', () => setTimeout(paintFbh, 0));
  function paintFbh() {
    const v = document.getElementById('view'); if (!v) return;
    const h = location.hash;
    if (h.startsWith('#/fbh')) v.innerHTML = `<div class="crumbs"><a href="#/pipe/all/hot">Pipeline</a></div><div class="head"><div><p class="lbl">Feedback</p><h1>Hidden By Feedback</h1><p class="sub">Leads a sales leader marked as a duplicate or not relevant. They stay out of every list until the research is rebuilt.</p></div></div>
      ${HIDDEN.length ? HIDDEN.map((p) => `<div class="cell" style="margin:0 0 10px"><a href="#/p/${esc(p.id)}"><b>${esc(p.n)}</b></a> ${tagHTML(p)}<div class="t">${esc((city(p.city) || {}).city || p.city)} · ${esc(p.ph || '')}</div>${fbHTML(p)}</div>`).join('') : '<p class="note">Nothing is hidden.</p>'}`;
  }
  window.BZO = { tagHTML, fbHTML, hidden: () => HIDDEN.slice(), imported: () => IMPORTED.slice(), feedback: (id) => FB[id] || [] };
  if (document.readyState !== 'loading') setTimeout(paintFbh, 0); else addEventListener('DOMContentLoaded', () => setTimeout(paintFbh, 3200));
})();
