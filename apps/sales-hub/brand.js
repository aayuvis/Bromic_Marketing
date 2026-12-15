// BD Hub · the look's behaviour (owner, 14 Dec 2026): Day and Evening modes, the phone's bottom tab bar and thumb-reach call button,
// one flame primary a screen, skeletons while a market loads, friendly empty states. Loaded in <head> so the mode is set before the
// first paint. The mode is kept per browser ('bromic-bd-mode'); with none chosen, Home opens in Evening and the rest in Day.
(function () {
  const KEY = 'bromic-bd-mode', root = document.documentElement;
  const stored = () => { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } };
  const isHome = () => { const h = (location.hash || '#/').replace(/^#\/?/, '').split('?')[0]; return h === '' || h === 'calls'; };
  const mode = () => stored() || (isHome() ? 'evening' : 'day');
  const apply = () => { const m = mode(); root.dataset.theme = m === 'evening' ? 'dark' : 'light'; root.dataset.mode = m;
    const b = document.querySelector('[data-mode-toggle]'); if (b) { b.innerHTML = window.BI ? BI.svg(m === 'evening' ? 'moon' : 'sun', 18) : ''; b.setAttribute('aria-label', m === 'evening' ? 'Evening mode: switch to Day' : 'Day mode: switch to Evening'); b.title = b.getAttribute('aria-label'); } };
  apply();
  const set = (m) => { try { localStorage.setItem(KEY, m); } catch (e) { /* this page only */ } apply(); };

  // The top bar's toggle and the phone's bottom tab bar, added once the page is parsed.
  function chrome() {
    const gear = document.getElementById('bz-gear');
    if (gear && !document.querySelector('[data-mode-toggle]')) { gear.insertAdjacentHTML('beforebegin', '<button type="button" class="mdt" data-mode-toggle></button>'); apply(); }
    const sm = document.querySelector('.nmore>summary'); if (sm && !sm.querySelector('.mtx')) sm.innerHTML = `<span class="mtx">${sm.textContent.trim()}</span><span class="mdots" aria-hidden="true">${window.BI ? BI.svg('dots', 20) : ''}</span>`;
    // On a phone, Sync and Settings move into More so the top bar stays one row.
    const nmp = document.querySelector('.nmp'); if (nmp && !nmp.querySelector('.phx')) nmp.insertAdjacentHTML('beforeend', '<button type="button" class="phx" data-proxy=".top .sy">Sync</button><button type="button" class="phx" data-proxy="#bz-gear button, #bz-gear a">Settings</button>');
    if (!document.querySelector('.btab')) {
      const T = [['calls', 'Calls', 'phone', '#/'], ['projects', 'Projects', 'list', '#/pipe/all/projects'], ['firms', 'Firms', 'building', '#/pipe/all/firms'], ['people', 'People', 'users', '#/people']];
      document.body.insertAdjacentHTML('beforeend', `<nav class="btab" aria-label="Main (phone)">${T.map(([k, n, ic, h]) => `<a data-bt="${k}" href="${h}">${window.BI ? BI.svg(ic, 22) : ''}<span>${n}</span></a>`).join('')}</nav>`);
    }
  }
  document.addEventListener('click', (e) => { if (e.target.closest('[data-mode-toggle]')) set(mode() === 'evening' ? 'day' : 'evening'); });
  // A route with no chosen mode follows Home/elsewhere; the hashchange runs before the page renders.
  addEventListener('hashchange', () => { if (!stored()) apply(); });

  const SKEL = () => '<div class="skel" aria-busy="true" aria-label="Loading the market"><i class="h"></i><i></i><i></i><i></i><i></i><i></i></div>';

  // After every render (index.html route() calls this): mirror the top nav into the tab bar, keep one flame primary, the phone's call
  // button and the lead report's collapsed sections, and give a bare empty state somewhere to go.
  function after(view, h) {
    chrome(); sheets(view);
    // The tab bar mirrors the top nav once route() has marked the current tab (it does so after this call), so wait a tick.
    const tabs = () => { const top = [...document.querySelectorAll('.top .nv')];
      document.querySelectorAll('.btab a').forEach((a) => { const t = top.find((x) => x.dataset.nv === a.dataset.bt); if (t) { a.href = t.getAttribute('href'); a.toggleAttribute('aria-current', t.hasAttribute('aria-current')); } }); };
    tabs(); setTimeout(tabs, 0);
    // One flame primary a screen: the first stays, the rest go quiet.
    [...view.querySelectorAll('.btn.pri')].slice(1).forEach((b) => b.classList.remove('pri'));
    // The thumb-reach call button on a lead report: call the first person if there is a number, else open the send.
    document.querySelectorAll('.fab').forEach((f) => f.remove());
    if (h[0] === 'p' && !h[2]) {
      const b1 = view.querySelector('.b1'), tel = b1 && b1.querySelector('a[href^="tel:"]'), snd = view.querySelector('[data-hssend="one"]'), who = view.querySelector('.b1 .wp b');
      const nm = who ? who.textContent.trim().split(/\s+/)[0] : '';
      if (tel) document.body.insertAdjacentHTML('beforeend', `<a class="fab" href="${tel.getAttribute('href')}">${BI.svg('phone', 20)}<span>Call${nm ? ' ' + nm : ''}</span></a>`);
      else if (snd) { document.body.insertAdjacentHTML('beforeend', `<button type="button" class="fab" data-fabsend>${BI.svg('send', 20)}<span>Send${nm ? ' to ' + nm : ''}</span></button>`); }
      // On a phone the report opens on the essentials: who and why now stays open, the rest open on a tap.
      view.querySelectorAll('.spr4 .b2, .spr4 .b3').forEach((s) => s.classList.add('pcol'));
    }
    // Hero numbers get their icon; empty states their line illustration.
    view.querySelectorAll('.hnum').forEach((n) => { if (n.querySelector(':scope>.hic')) return; const t = (n.querySelector('span') || n).textContent;
      n.insertAdjacentHTML('afterbegin', `<i class="hic${n.classList.contains('hot') && heroIcon(t) === 'flame' ? ' urg' : ''}" aria-hidden="true">${BI.svg(heroIcon(t), 20)}</i>`); });
    view.querySelectorAll('.ovnums>div,.kstrip>div,.kstrip>a').forEach((n) => { if (n.querySelector(':scope>.hic')) return; const t = (n.querySelector('span') || n).textContent;
      n.insertAdjacentHTML('afterbegin', `<i class="hic sm" aria-hidden="true">${BI.svg(heroIcon(t), 16)}</i>`); });
    view.querySelectorAll('.empty').forEach((e) => { if (e.querySelector(':scope>.eil')) return; e.insertAdjacentHTML('afterbegin', `<i class="eil" aria-hidden="true">${BI.svg(EMPTY(e.textContent), 48)}</i>`); });
    // A bare empty state on a list gets the next filter to try.
    if (h[0] === 'pipe' || h[0] === 'people') view.querySelectorAll('.empty').forEach((e) => { if (e.querySelector('.eacts')) return; const clr = [...document.querySelectorAll('a.linkb')].find((a) => a.textContent.trim() === 'Clear filters');
      const sc = h[0] === 'pipe' ? (h[1] || 'all') : 'all', tab = h[2] || 'hot';
      e.insertAdjacentHTML('beforeend', `<span class="eacts">${clr && clr.getAttribute('href') ? `<a class="btn" href="${clr.getAttribute('href')}">Clear filters</a>` : ''}${sc !== 'all' ? `<a class="btn" href="#/pipe/all/${tab}">Every market</a>` : ''}${h[0] === 'pipe' && tab !== 'hot' ? `<a class="btn" href="#/pipe/${sc}/hot">Hot list</a>` : ''}</span>`); });
  }
  document.addEventListener('click', (e) => {
    const px = e.target.closest('[data-proxy]'); if (px) { const t = document.querySelector(px.dataset.proxy); const d = px.closest('details'); if (d) d.open = false; if (t) t.click(); return; }
    if (e.target.closest('[data-fabsend]')) { const s = document.querySelector('[data-hssend="one"]'); if (s) s.click(); return; }
    const bh = e.target.closest('.spr4 .blk.pcol .blkh'); if (bh && matchMedia('(max-width:720px)').matches) bh.parentElement.classList.toggle('open');
  });
  // Iconography in place of photographs (owner, 15 Dec 2026: photos "take space and are not authentic"). Symbols, not depictions;
  // text always beside an icon. One colour code: category tints (--cat-*), flame for urgency only, steel for everything else.
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CATN = { H: 'Hotels & hospitality', R: 'Restaurants & bars', P: 'Mixed-use', V: 'Venues & food halls', W: 'Workplace', S: 'Senior living', C: 'Clubs', ski: 'Ski resorts', res: 'Residential', ret: 'Retrofit', marine: 'Marine' };
  // A large tinted tile with the category icon and its name (report headers, the lead report's rail, My patch).
  const catTile = (cat, label, cls = '') => `<figure class="ctile ${cls}" style="--cat:var(--cat-${cat === 'marine' ? 'W' : cat in CATN ? cat : 'P'})"><span class="ci" aria-hidden="true">${cat === 'marine' ? BI.svg('yacht', 40) : BI.cat(cat, 40)}</span><figcaption><span class="lbl">${esc(label || 'Category')}</span><b>${esc(CATN[cat] || 'Mixed-use')}</b></figcaption></figure>`;
  // The phase stepper: Design → Approved → Under construction → Fit-out → Opened, the current step marked.
  const stepper = (ph, cls = '') => { const L = BI.PHASES, i = L.indexOf(ph);
    return `<ol class="pstep${cls ? ' ' + cls : ''}" aria-label="Stage: ${esc(ph || 'not published')}">${L.map((x, j) => `<li class="${j < i ? 'done' : j === i ? 'cur' : ''}" title="${esc(x)}">${BI.phase(x, 14)}<span>${esc(x)}</span></li>`).join('')}</ol>`; };
  // The spec-window flame gauge: a flame that fills and heats as the window closes (lvl 0–3, pct 0–100). Flame colour is urgency only.
  let gid = 0;
  const gauge = (pct, lvl, label) => { const id = 'fg' + (++gid), y = (24 - 24 * Math.max(0, Math.min(100, pct)) / 100).toFixed(1);
    return `<span class="fgauge g${lvl}" role="img" aria-label="${esc(label || 'Spec window')}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><defs><clipPath id="${id}"><rect x="0" y="${y}" width="24" height="24"/></clipPath></defs><path class="fo" d="${FLAME}"/><path class="ff" clip-path="url(#${id})" d="${FLAME}"/></svg></span>`; };
  const FLAME = 'M8.5 14.5A2.5 2.5 0 0011 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 11-14 0c0-1.2.4-2.3 1-3.3.3 1.6 1.3 2.8 2.5 2.8z';
  // A market or city badge: the market's line emblem with the place's name.
  const place = (m, label, cls = '') => `<span class="plb ${cls}">${BI.mkt(m, 18)}<span>${esc(label)}</span></span>`;
  // Initials with a role icon and a confidence ring: solid = Confirmed, outline = Firm lead, dashed = Likely.
  const CONF = { confirmed: 'cf-c', 'firm lead': 'cf-f', likely: 'cf-l' };
  const conf = (st) => CONF[st] || 'cf-l';
  const CONFN = { 'cf-c': 'Confirmed', 'cf-f': 'Firm lead', 'cf-l': 'Likely' };
  // Hero numbers carry an icon chosen by what they count (flame only where the number is about urgency).
  const HIC = [[/closing|window|heat/i, 'flame'], [/firm|account/i, 'briefcase'], [/project/i, 'building'], [/people|person|named|contact/i, 'users'], [/market/i, 'globe'],
    [/cit(y|ies)/i, 'pin'], [/hubspot|sent/i, 'send'], [/yacht|fleet|order/i, 'yacht'], [/deck|module|lesson|training/i, 'file']];
  const heroIcon = (t) => { for (const [re, n] of HIC) if (re.test(t)) return n; return 'target'; };
  const EMPTY = (t) => /person|people|contact|named/i.test(t) ? 'em_people' : /search|found|match/i.test(t) ? 'em_search' : 'em_empty';

  // Quick view (B12): a side panel over a list. Renderers register each row's panel HTML; a [data-qv] control opens it.
  const QV = new Map();
  const qvSet = (k, html) => { QV.set(k, html); return k; };
  function qvOpen(k) { const html = QV.get(k); if (html == null) return; qvClose(); document.body.insertAdjacentHTML('beforeend', `<div class="qvb" data-qvclose></div><aside class="qvp" role="dialog" aria-modal="true" aria-label="Quick view" tabindex="-1"><button type="button" class="qvx" data-qvclose aria-label="Close">${window.BI ? BI.svg('x', 20) : '×'}</button><div class="qvc">${html}</div></aside>`);
    const p = document.querySelector('.qvp'); requestAnimationFrame(() => p.classList.add('on')); p.focus(); }
  function qvClose() { document.querySelectorAll('.qvp,.qvb').forEach((n) => n.remove()); }
  // The secondary filters (B11) open as a slide-over: a heading and a close button, closed by a tap outside or Esc.
  function sheets(view) { view.querySelectorAll('details.more>.morep').forEach((m) => { if (!m.querySelector('.mph')) m.insertAdjacentHTML('afterbegin', `<div class="mph"><b>More filters</b><button type="button" class="qvx" data-moreclose aria-label="Close">${window.BI ? BI.svg('x', 18) : '×'}</button></div>`); }); }
  document.addEventListener('click', (e) => {
    const q = e.target.closest('[data-qv]'); if (q) { e.preventDefault(); qvOpen(q.dataset.qv); return; }
    if (e.target.closest('[data-qvclose]')) { qvClose(); return; }
    if (e.target.closest('.qvp a[href^="#"]')) { qvClose(); return; }
    if (e.target.closest('[data-moreclose]')) { const d = e.target.closest('details'); if (d) d.open = false; return; }
    document.querySelectorAll('details.more[open]').forEach((d) => { if (!d.contains(e.target)) d.open = false; });
  });
  document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (document.querySelector('.qvp')) { qvClose(); return; } document.querySelectorAll('details.more[open]').forEach((d) => { d.open = false; }); });
  addEventListener('hashchange', qvClose);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', chrome); else chrome();
  window.BRAND = { after, mode, set, apply, skel: SKEL, catTile, stepper, gauge, place, conf, CONFN, qvSet, qvOpen, qvClose };
})();
