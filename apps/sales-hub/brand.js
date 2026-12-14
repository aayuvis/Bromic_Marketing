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
    chrome();
    const top = [...document.querySelectorAll('.top .nv')];
    document.querySelectorAll('.btab a').forEach((a) => { const t = top.find((x) => x.dataset.nv === a.dataset.bt); if (t) { a.href = t.getAttribute('href'); a.toggleAttribute('aria-current', t.hasAttribute('aria-current')); } });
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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', chrome); else chrome();
  window.BRAND = { after, mode, set, apply, skel: SKEL };
})();
