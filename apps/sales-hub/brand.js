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
  // Photography (owner, 14 Dec 2026): Bromic-sourced photographs only (photos.js, from the image library), picked per category with a
  // stable seed so a page keeps its picture. Shown as an example of the kind of space, never as the project itself.
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  function photo(cat, seed) {
    const P = window.BPH; if (!P) return null;
    let k = cat, l = P.cat[k] || [], guard = 0; while (l.length < 3 && P.fb[k] && guard++ < 4) { k = P.fb[k]; l = P.cat[k] || []; }
    if (!l.length) l = P.cat.res || []; if (!l.length) return null;
    const id = l[hash(seed || cat) % l.length], x = P.img[id]; return { id, src: P.base + x[0], th: P.base + x[1], alt: x[2] };
  }
  const CAP = 'Example Bromic installation';
  const band = (cat, seed, cls = '') => { const f = photo(cat, seed); return f ? `<figure class="phb ${cls}"><img src="${f.src}" alt="${f.alt.replace(/"/g, '&quot;')}" loading="lazy" decoding="async"><figcaption>${CAP}</figcaption></figure>` : ''; };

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
  window.BRAND = { after, mode, set, apply, skel: SKEL, photo, band, CAP, qvSet, qvOpen, qvClose };
})();
