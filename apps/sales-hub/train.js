// Sales Hub · Training (moved from the Content Hub, owner 7 Dec 2026). Reads window.TRAIN (training.js, written by the Hub build
// from data/training.json); decks, PDFs, covers and slide images are served from the Hub's /training folder.
(function () {
const R = '../../training/', esc = (s) => window.SHX.esc(s); let X;
const rv = (c) => c && c.reviewed ? '<span class="vchip ok">Reviewed</span>' : '<span class="vchip wat">Not reviewed</span>';
function page() {
  X = window.SHX; const T = window.TRAIN;
  if (!T) return `<div class="crumbs">${X.homeBtn}</div><p class="empty">The training courses load from the published Hub. Open the BD Hub from the live site to see them.</p>`;
  const all = T.tracks.flatMap((t) => t.courses), ready = all.filter((c) => c.ready);
  const course = (c) => `<article class="trc${c.ready ? '' : ' next'}">
    ${c.ready && c.coverReady ? `<a class="trv" href="${R}${esc(c.file)}.pdf" target="_blank" rel="noopener"${c.slides ? ` data-deck="${esc(c.file)}" data-n="${c.slides}" data-title="${esc(c.title)}"` : ''}><img src="${R}${esc(c.file)}-cover.jpg" alt="Cover of ${esc(c.title)}" loading="lazy"></a>` : `<div class="trv ph"><span>${c.ready ? '' : 'Coming next'}</span></div>`}
    <div class="trb"><div class="lbl" style="color:var(--steel)">${esc(c.id)} · ${esc(c.format)} · ${c.minutes} min</div>${rv(c)}<h3>${esc(c.title)}</h3>
     <ul>${(c.objectives || []).map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
     ${(c.exercises || []).length ? `<p class="sub" style="font-size:13px"><b>Exercises</b> ${c.exercises.map(esc).join(' · ')}</p>` : ''}
     ${c.ready ? `<div class="crumbs" style="margin:10px 0 0">${c.slides ? `<button class="btn pri" data-deck="${esc(c.file)}" data-n="${c.slides}" data-title="${esc(c.title)}">View full screen</button>` : ''}<a class="btn" href="${R}${esc(c.file)}.pptx" download>PowerPoint${c.mb ? ' · ' + c.mb + ' MB' : ''}</a>${c.pdfReady ? `<a class="btn" href="${R}${esc(c.file)}.pdf" target="_blank" rel="noopener">PDF</a>` : ''}</div>` : ''}</div></article>`;
  return `<div class="crumbs">${X.homeBtn}</div>
  <div class="head"><div><div class="lbl">Sales training</div><h1 style="font-size:clamp(34px,4.4vw,52px)">Bromic Training</h1><div class="sub">Four tracks, from the AIA lunch-and-learn to installer certification. Every course is a Bromic deck with exercises, knowledge checks and speaker notes. Drafts for review.</div></div><div class="hnum"><b>${ready.length}</b><span>courses ready to teach, of ${all.length}</span></div>
   <div class="stats"><div><b>${T.tracks.length}</b><span>tracks</span></div><div><b>${ready.length}</b><span>courses ready</span></div><div><b>${all.length}</b><span>courses planned</span></div></div></div>
  ${T.tracks.map((t) => `<section class="trt"><div class="trh"><span class="trn">${esc(t.id)}</span><div><h2>${esc(t.name)}</h2><p class="sub" style="margin:4px 0 0"><b>For</b> ${esc(t.who)}. ${esc(t.promise)}</p></div></div>
   <div class="trg">${t.courses.map(course).join('')}</div></section>`).join('')}`;
}
function viewer(file, n, title) {
  const src = (i) => `${R}slides/${file}/${String(i + 1).padStart(2, '0')}.webp`;
  const el = document.createElement('div'); el.className = 'dvx'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', title);
  el.innerHTML = `<div class="dvt"><b>${esc(title)}</b><span class="dvc"></span><button data-dv="fs">Full screen</button><button data-dv="x" aria-label="Close">Close</button></div>
   <div class="dvs"><button class="dva" data-dv="p" aria-label="Previous slide">‹</button><img alt=""><button class="dva" data-dv="n" aria-label="Next slide">›</button></div>`;
  const im = el.querySelector('.dvs img'); let i = 0;
  const show = () => { i = Math.max(0, Math.min(n - 1, i)); im.src = src(i); im.alt = `${title}, slide ${i + 1}`; el.querySelector('.dvc').textContent = `${i + 1} / ${n}`; [i - 1, i + 1].forEach((k) => { if (k >= 0 && k < n) new Image().src = src(k); }); };
  const fs = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); };
  const close = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); document.removeEventListener('keydown', key, true); el.remove(); document.body.style.overflow = ''; };
  const key = (e) => { const k = e.key; if (k === 'Escape' && !document.fullscreenElement) close(); else if (k === 'ArrowRight' || k === 'PageDown' || k === ' ') { i++; show(); } else if (k === 'ArrowLeft' || k === 'PageUp') { i--; show(); } else if (k === 'f' || k === 'F') fs(); else return; e.preventDefault(); e.stopPropagation(); };
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-dv]'); if (!b) { if (e.target.classList.contains('dvs')) close(); return; } const a = b.dataset.dv; if (a === 'x') close(); else if (a === 'fs') fs(); else { i += a === 'n' ? 1 : -1; show(); } });
  let sx = null; el.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  el.addEventListener('touchend', (e) => { if (sx == null) return; const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 40) { i += d < 0 ? 1 : -1; show(); } sx = null; });
  document.addEventListener('keydown', key, true); document.body.appendChild(el); document.body.style.overflow = 'hidden'; show(); el.focus();
}
document.addEventListener('click', (e) => { const d = e.target.closest('[data-deck]'); if (!d) return; e.preventDefault(); viewer(d.dataset.deck, +d.dataset.n, d.dataset.title || ''); });
window.TV = { page };
})();
