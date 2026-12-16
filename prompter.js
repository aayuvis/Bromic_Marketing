/* The Claude prompter (owner, 11 Dec 2026: "a Claude prompter in the content hub for marketing team to create new content within token
   limits and for sales leaders to provide feedback on leads and import new leads"). Loaded on demand by app.js at #/prompter.
   Three tabs: Create content (#/prompter), Lead feedback (#/prompter/feedback), Import leads (#/prompter/import).
   Claude runs through window.BZC (apps/shared/connectors.js): the key, the model (from the Models API, chosen in Settings and kept in
   the browser), the monthly token budget, the count before sending, streaming, the cached system prompt and the stop_reason checks.
   What Claude writes is a draft: status draft, reviewed false, origin prompter. It never invents a fact; unknowns are [[VERIFY]].
   Saves go through the GitHub token the reviewer editor already keeps (bromic-hub-gh), or an issue, or a download. */
(function () {
  let C = null;
  const TOK = 'bromic-hub-gh', WHO = 'bromic-hub-who', MAPS = 'bromic-prompter-maps-v1';
  const AUD = [['RES', 'Homeowners'], ['ARC', 'Architects and designers'], ['BLD', 'Builders and installers'], ['COM', 'Commercial']];
  const STG = [['AW', 'Awareness'], ['CO', 'Consideration'], ['IN', 'Intent'], ['PP', 'Planning and purchase'], ['BY', 'Buy and beyond']];
  // type in the form → the schema type and folder (templates/content-schema.md). Emails and social posts are trade copy: sales-kit with a format.
  const TYPES = [
    { k: 'article', t: 'Article', type: 'article', dir: 'articles', note: '900–1,600 words, a table, an FAQ, one CTA' },
    { k: 'kb', t: 'Knowledge-base answer', type: 'kb', dir: 'kb', note: 'One question, 200–450 words, a table or checklist' },
    { k: 'blog', t: 'Blog post', type: 'blog', dir: 'blog', note: 'Rewrites a live bromic.com/blog post on its URL' },
    { k: 'one-pager', t: 'One-pager', type: 'sales-kit', dir: 'sales', note: 'One printed page for trade', format: 'one-pager' },
    { k: 'email', t: 'Email', type: 'sales-kit', dir: 'sales', note: 'Subject, preview line, body, one CTA', format: 'email' },
    { k: 'social', t: 'Social post', type: 'sales-kit', dir: 'sales', note: 'Hook, primary text, headline, CTA, visual brief', format: 'social' },
    { k: 'case-study', t: 'Case study draft', type: 'case-study', dir: 'case-studies', note: 'Only facts from the sources you give; consent checklist at the end' },
  ];
  const TY = Object.fromEntries(TYPES.map((x) => [x.k, x]));
  // The same rule as EXEC in apps/sales-hub/tools/build-pipeline.mjs (owner, 10 Dec 2026: no top executives). Keep the two in step.
  const EXEC = /\b(ceo|c\.e\.o|co-ceo|chief\b[\w ,&-]*?\b(officer|executive)|chief executive|coo|cfo|cmo|cto|cio|cdo|(?<!vice[ -])president|co-president|chair(man|woman|person)?|board member|vorstand|representative director|managing director|geschäftsführer(in)?|executive director|executive vice president|evp)\b/i;
  const PERSONAL = /@(gmail|googlemail|hotmail|outlook|live|yahoo|icloud|me|aol|proton|protonmail|gmx|web)\.[a-z.]+$/i;
  const PH = ['Design', 'Approved', 'Under construction', 'Fit-out', 'Opened'];
  const SOURCES = [['zoominfo', 'ZoomInfo'], ['constructconnect', 'ConstructConnect'], ['bci', 'BCI Central'], ['glenigan', 'Glenigan'], ['other', 'Other']];
  const FIELDS = [['n', 'Project name', 1], ['a', 'Address'], ['city', 'City'], ['ph', 'Stage or phase'], ['open', 'Opening or completion'], ['value', 'Value'], ['d', 'Description'], ['o', 'Outdoor areas'], ['src', 'Source URL'], ['ref', 'Record ID'],
    ['cname', 'Contact name'], ['ctitle', 'Contact title'], ['cfirm', 'Contact company'], ['crole', 'Contact role'], ['cemail', 'Contact email'], ['cphone', 'Contact phone']];
  // Column names each export uses, matched without case or punctuation; editable on the page and remembered per source.
  const SYN = { n: ['project name', 'project title', 'project', 'name', 'title', 'scheme'], a: ['address', 'project address', 'site address', 'street', 'location', 'site'],
    city: ['city', 'town', 'project city', 'suburb', 'locality'], ph: ['stage', 'project stage', 'phase', 'status', 'project status', 'construction stage'],
    open: ['completion', 'completion date', 'end date', 'estimated completion', 'opening', 'finish date', 'target completion'], value: ['value', 'project value', 'estimated value', 'contract value', 'cost'],
    d: ['description', 'project description', 'details', 'scope', 'summary'], o: ['outdoor', 'outdoor areas', 'amenities'], src: ['url', 'link', 'source', 'project url', 'web link'],
    ref: ['id', 'project id', 'record id', 'reference', 'ref', 'bci id', 'glenigan id', 'zoominfo id'], cname: ['contact name', 'contact', 'full name', 'person'], ctitle: ['job title', 'title', 'contact title', 'position', 'role title'],
    cfirm: ['company', 'company name', 'firm', 'organisation', 'organization', 'account name'], crole: ['role', 'company role', 'contact role', 'party role'], cemail: ['email', 'email address', 'contact email', 'work email'], cphone: ['phone', 'direct phone', 'telephone', 'company phone', 'work phone'] };

  const S = { tab: '', ctx: null, idx: null, create: { kind: 'article', aud: ['RES'], stg: ['IN'], topic: '', notes: '', srcs: '', live: '', out: '', busy: false, est: null, msg: '', problems: [], id: '', truncated: false },
    fb: { q: '', lead: null, text: '', items: [], busy: false, msg: '' }, im: { source: 'zoominfo', head: [], rows: [], map: {}, out: [], file: '', busy: false, msg: '', path: '' } };
  const esc = (s) => (C ? C.esc(s) : String(s ?? ''));
  const today = () => new Date().toISOString().slice(0, 10);
  const jget = (k) => { try { return JSON.parse(localStorage.getItem(k) || sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const who = () => jget(WHO) || '';
  const fmt = (n) => Number(n || 0).toLocaleString('en-US');
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const slug = (s) => norm(s).split(' ').slice(0, 8).join('-') || 'draft';
  const rid = () => Math.random().toString(36).slice(2, 6).toUpperCase();
  const ready = () => !!(window.BZC && window.BZC.ready('claude'));
  const loadCtx = () => S.ctx ? Promise.resolve(S.ctx) : fetch('prompter/context.json').then((r) => r.json()).then((j) => (S.ctx = j));
  const loadIdx = () => S.idx ? Promise.resolve(S.idx) : fetch('apps/sales-hub/lead-index.json').then((r) => (r.ok ? r.json() : { leads: [], cities: [] })).catch(() => ({ leads: [], cities: [] })).then((j) => (S.idx = j));

  // ---------- styles ----------
  const CSS = `
.pr-tabs{margin-bottom:22px}.pr-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:28px;align-items:start}
@media (max-width:900px){.pr-grid{grid-template-columns:minmax(0,1fr)}}
.pr-f{display:block;margin:0 0 14px}.pr-f>span{display:block;margin-bottom:6px}.pr-f input[type=text],.pr-f input[type=url],.pr-f input[type=search],.pr-f select,.pr-f textarea{width:100%;border:1px solid var(--line-2);background:var(--paper);padding:9px 10px;font:400 14.5px/1.45 var(--sans);border-radius:var(--r)}
.pr-f textarea{min-height:110px;resize:vertical}.pr-out{width:100%;min-height:460px;border:1px solid var(--line-2);background:var(--paper-2);padding:12px;font:400 13px/1.5 ui-monospace,Menlo,Consolas,monospace;border-radius:var(--r);resize:vertical}
.pr-cks{display:flex;flex-wrap:wrap;gap:6px 14px}.pr-cks label{display:flex;gap:6px;align-items:center;font-size:14px}
.pr-st{font-size:13.5px;color:var(--steel);margin:10px 0}.pr-st.bad{color:var(--flame-ink)}.pr-st.good{color:var(--ok)}
.pr-probs{margin:10px 0;padding:10px 14px;border-left:2px solid var(--flame);background:var(--flame-wash);font-size:13.5px}.pr-probs ul{margin:4px 0 0;padding-left:18px}
.pr-res{list-style:none;margin:0;padding:0;border:1px solid var(--line);max-height:320px;overflow-y:auto}.pr-res li{border-bottom:1px solid var(--line)}.pr-res button{all:unset;display:block;width:100%;box-sizing:border-box;padding:9px 12px;cursor:pointer;font-size:14px}
.pr-res button:hover,.pr-res button:focus-visible{background:var(--paper-2)}.pr-res small{display:block;color:var(--steel);font-size:12.5px}
.pr-lead{border:1px solid var(--line);padding:12px 14px;margin:0 0 14px;background:var(--card)}.pr-lead h3{font-size:20px;margin-bottom:4px}
.pr-tw{overflow-x:auto;border:1px solid var(--line);margin:10px 0}.pr-t{border-collapse:collapse;width:100%;font-size:13px}.pr-t th,.pr-t td{border-bottom:1px solid var(--line);padding:7px 8px;text-align:left;vertical-align:top}.pr-t th{font:600 10.5px/1.2 var(--sans);letter-spacing:.1em;text-transform:uppercase;color:var(--steel);background:var(--paper-2)}
.pr-t input[type=text],.pr-t input[type=url],.pr-t select{width:100%;min-width:110px;border:1px solid var(--line-2);background:var(--paper);padding:5px 6px;font:400 13px/1.3 var(--sans)}
.pr-map{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:4px 14px}.pr-map label{font-size:13px}.pr-map select{width:100%;border:1px solid var(--line-2);background:var(--paper);padding:6px;font-size:13px}
.pr-ai{font:600 10px/1 var(--sans);letter-spacing:.1em;text-transform:uppercase;color:var(--warn);background:var(--warn-wash);padding:3px 5px;margin-left:4px}
.pr-btns{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.pr-btns .btn[disabled]{opacity:.5;cursor:default}
.pr-meter{height:5px;background:var(--line);margin:6px 0 2px;max-width:420px}.pr-meter i{display:block;height:100%;background:var(--ink)}`;
  const style = () => { if (document.getElementById('pr-css')) return; const s = document.createElement('style'); s.id = 'pr-css'; s.textContent = CSS; document.head.appendChild(s); };

  // ---------- page ----------
  let EL = null;
  function render(el, tab) {
    EL = el || EL; if (!EL) return; style();
    S.tab = ['feedback', 'import'].includes(tab) ? tab : (tab === undefined ? S.tab : '');
    const t = S.tab, nav = `<nav class="wb-sub pr-tabs" aria-label="Prompter"><a href="#/prompter" aria-current="${t === ''}">Create Content</a><a href="#/prompter/feedback" aria-current="${t === 'feedback'}">Lead Feedback</a><a href="#/prompter/import" aria-current="${t === 'import'}">Import Leads</a></nav>`;
    const b = window.BZC && window.BZC.budget ? window.BZC.budget() : null;
    const conn = !window.BZC ? '<p class="pr-st bad">Settings did not load. Reload the page.</p>'
      : !ready() ? window.BZC.connectLine('claude')
      : `<p class="pr-st">Claude is connected. Used this month in this browser: ${fmt(b.used)} of ${fmt(b.limit)} tokens.</p><div class="pr-meter" aria-hidden="true"><i style="width:${b.limit ? Math.min(100, (100 * b.used) / b.limit).toFixed(1) : 0}%"></i></div>`;
    EL.innerHTML = `<div class="rt-head"><span class="label">Review · Claude Prompter</span><h1>${t === 'feedback' ? 'Feedback On A Lead' : t === 'import' ? 'Import Leads' : 'Create New Content'}</h1>
      <p class="muted">${t === 'feedback' ? 'Say what is wrong or new about a lead in plain words. Claude turns it into items a leader confirms; anything claimed as fact needs a source, or it stays a note.' : t === 'import' ? 'Bring in an export from ZoomInfo, ConstructConnect, BCI Central or Glenigan. Columns map by rule first; Claude only fills gaps, and says so.' : 'Claude drafts from the Hub\'s rules, voice, schema, calculation model and product facts. Every draft is marked Not reviewed and goes through review like any other piece.'}</p></div>
      ${nav}${conn}<div id="pr-body"></div>`;
    const body = EL.querySelector('#pr-body');
    body.innerHTML = t === 'feedback' ? fbView() : t === 'import' ? imView() : createView();
    if (t === 'feedback' && !S.idx) loadIdx().then(() => { if (S.tab === 'feedback') paint(); });
    if (t === 'import' && !S.idx) loadIdx();
  }
  const paint = () => { const body = EL && EL.querySelector('#pr-body'); if (!body) return; const y = window.scrollY; body.innerHTML = S.tab === 'feedback' ? fbView() : S.tab === 'import' ? imView() : createView(); window.scrollTo(0, y); };
  const st = (m, cls) => (m ? `<p class="pr-st ${cls || ''}" role="status">${m}</p>` : '<p class="pr-st" role="status"></p>');

  // ---------- A · create content ----------
  function createView() {
    const c = S.create, ty = TY[c.kind], dis = !ready() || c.busy ? 'disabled' : '';
    return `<div class="pr-grid"><form data-pr-create>
      <label class="pr-f"><span class="label">What To Make</span><select name="kind">${TYPES.map((x) => `<option value="${x.k}" ${x.k === c.kind ? 'selected' : ''}>${esc(x.t)}</option>`).join('')}</select><small class="muted">${esc(ty.note)}</small></label>
      <div class="pr-f"><span class="label">Audience</span><div class="pr-cks">${AUD.map(([k, t]) => `<label><input type="checkbox" name="aud" value="${k}" ${c.aud.includes(k) ? 'checked' : ''}>${esc(t)}</label>`).join('')}</div></div>
      <div class="pr-f"><span class="label">Stage</span><div class="pr-cks">${STG.map(([k, t]) => `<label><input type="checkbox" name="stg" value="${k}" ${c.stg.includes(k) ? 'checked' : ''}>${esc(t)}</label>`).join('')}</div></div>
      <label class="pr-f"><span class="label">Topic</span><input type="text" name="topic" value="${esc(c.topic)}" placeholder="e.g. Heating a pergola with a louvred roof" required></label>
      ${c.kind === 'blog' ? `<label class="pr-f"><span class="label">The bromic.com/blog URL it replaces</span><input type="url" name="live" value="${esc(c.live)}" placeholder="https://www.bromic.com/blog/…"></label>` : ''}
      <label class="pr-f"><span class="label">Notes</span><textarea name="notes" placeholder="Angle, products, what the reader should do next">${esc(c.notes)}</textarea></label>
      <label class="pr-f"><span class="label">Sources and facts (optional)</span><textarea name="srcs" placeholder="One URL or one fact per line. Claude cites only these, the product facts file and Bromic's own pages; anything else becomes [[VERIFY]].">${esc(c.srcs)}</textarea></label>
      <div class="pr-btns"><button class="btn" type="button" data-pr-est ${dis}>Count Tokens</button><button class="btn primary" type="submit" ${dis}>${c.busy ? 'Drafting…' : 'Draft It'}</button></div>
      ${c.est ? `<p class="pr-st ${c.est.ok ? '' : 'bad'}">This request: ${fmt(c.est.input)} tokens in, up to ${fmt(c.est.maxOut)} out. ${fmt(c.est.remaining)} left this month.${c.est.ok ? '' : ' Over the budget: it will not be sent.'}</p>` : ''}
      ${st(c.msg, c.msgCls)}
    </form>
    <div><span class="label">Draft${c.id ? ' · ' + esc(c.id) : ''}</span>
      <textarea class="pr-out" data-pr-out aria-label="The draft, in Markdown" placeholder="The draft appears here as Claude writes it. Edit it here before saving.">${esc(c.out)}</textarea>
      ${c.truncated ? '<div class="pr-probs"><b>The draft stopped at the output limit.</b> Raise "Max output tokens a request" in Settings, or ask for a shorter piece.</div>' : ''}
      ${c.problems.length ? `<div class="pr-probs"><b>Fix before saving</b><ul>${c.problems.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>` : ''}
      <div class="pr-btns"><button class="btn primary" type="button" data-pr-save ${c.out && !c.busy ? '' : 'disabled'}>Save As Draft</button><button class="btn" type="button" data-pr-issue ${c.out && !c.busy ? '' : 'disabled'}>Send To The Content Team</button><button class="btn" type="button" data-pr-dl ${c.out && !c.busy ? '' : 'disabled'}>Download .md</button><button class="btn" type="button" data-pr-check ${c.out && !c.busy ? '' : 'disabled'}>Check Again</button></div>
      <p class="muted" style="font-size:13px">Save As Draft commits the file with your GitHub token (the one the page editor uses). The publish workflow then runs the content tests: a draft that breaks a rule is not published until it is fixed. Without a token, Send To The Content Team opens an issue.</p>
    </div></div>`;
  }
  const readCreate = (f) => { const c = S.create; c.kind = f.kind.value; c.aud = [...f.querySelectorAll('[name=aud]:checked')].map((x) => x.value); c.stg = [...f.querySelectorAll('[name=stg]:checked')].map((x) => x.value); c.topic = f.topic.value.trim(); c.notes = f.notes.value; c.srcs = f.srcs.value; if (f.live) c.live = f.live.value.trim(); };
  // The system prompt is the big stable part (rules, voice, schema, calculation model, product facts) and is cached; nothing in it
  // changes between requests, so the request varies only in the user turn.
  function createSystem(ctx) {
    return ['You write draft content for the Bromic Content Hub (Bromic Heating, outdoor heaters). Every draft goes to human review. Follow the rules below exactly.',
      'OUTPUT: one Markdown file and nothing else: YAML front matter between --- lines, then the body. No commentary before or after, no code fences around the file.',
      'NEVER INVENT a spec, price, statistic, customer, quote, code requirement, date or keyword volume. A product fact comes only from PRODUCT FACTS below. Any other figure needs a source the user gave, cited as [^sN] with a matching entry under sources:. Anything you cannot source is written as [[VERIFY: what is needed — team]]. Never name a person who is not in a source the user gave; homeowners are never named.',
      'Every heater recommendation names its controls (an Affinity Smart-Heat controller and the Bromic Smart-Heat app; Eclipse uses the Affinity Eclipse controller or Eclipse Dimmer). Never recommend a manual or wall switch. One CTA.',
      'Front matter must include: id, type, title, slug, audience, stage, summary, status: draft, reviewed: false, origin: prompter, gated, updated, sources (a list; empty list if none), owner_review (a team, never a person), and cta {label, asset?} where the type needs one. Leave hero out unless the user named an image id.',
      '# HUB RULES\n' + ctx.rules, '# VOICE\n' + ctx.voice, '# CONTENT SCHEMA\n' + ctx.schema, '# CALCULATION MODEL\n' + ctx.calc, '# PRODUCT FACTS (data/product-facts.json)\n' + JSON.stringify(ctx.facts)].join('\n\n');
  }
  function createUser(c, id) {
    const ty = TY[c.kind];
    return [`Make a ${ty.t.toLowerCase()} (${ty.note}).`, `Front matter: id: ${id}; type: ${ty.type}${ty.format ? '; format: ' + ty.format : ''}; audience: [${c.aud.join(', ')}]; stage: [${c.stg.join(', ')}]; updated: ${today()}; status: draft; reviewed: false; origin: prompter${c.kind === 'blog' ? '; live_url: ' + (c.live || '[[VERIFY: the bromic.com/blog URL — content team]]') : ''}.`,
      'Topic: ' + c.topic, c.notes ? 'Notes from the marketing team:\n' + c.notes : '', c.srcs ? 'Sources and facts the user gave (cite only these, plus product facts):\n' + c.srcs : 'The user gave no sources: cite only product facts; every other figure is [[VERIFY]].'].filter(Boolean).join('\n\n');
  }
  // The same checks the build makes (app/scripts/build.mjs), so a draft that would fail is fixed before it is saved.
  function check(md, kind) {
    const out = [], m = md.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!m) return ['No front matter: the file must start with --- and the fields.'];
    const fm = m[1], body = m[2], f = (k) => { const x = fm.match(new RegExp('^' + k + ':\\s*(.*)$', 'm')); return x ? x[1].trim() : ''; };
    const ty = TY[kind], list = (k) => (f(k).match(/[A-Z]{2,3}/g) || []);
    if (f('type') !== ty.type) out.push(`type should be ${ty.type}`);
    if (!list('audience').length || list('audience').some((a) => !AUD.some(([k]) => k === a))) out.push('audience must be from RES, ARC, BLD, COM');
    if (!list('stage').length || list('stage').some((a) => !STG.some(([k]) => k === a))) out.push('stage must be from AW, CO, IN, PP, BY');
    if (f('status') !== 'draft') out.push('status must be draft');
    if (f('reviewed') !== 'false') out.push('reviewed must be false');
    if (!f('title')) out.push('a title is needed');
    const hero = f('hero'); if (hero && !(C.H.images || []).some((i) => i.id === hero)) out.push(`hero "${hero}" is not in the image library`);
    const ids = new Set([...fm.matchAll(/^\s*-\s*id:\s*(\w+)/gm)].map((x) => x[1]));
    for (const c of new Set([...body.matchAll(/\[\^(\w+)\]/g)].map((x) => x[1]))) if (!ids.has(c)) out.push(`[^${c}] is cited with no source entry`);
    if (ty.type === 'article') { if (!/^cta:/m.test(fm)) out.push('an article needs a cta'); if (!/^## FAQ/m.test(body)) out.push('an article needs an FAQ'); if (!/^\|.*\|\s*\n\|\s*:?-{3,}/m.test(body)) out.push('an article needs a table'); }
    if (ty.type === 'blog') { if (!/^cta:/m.test(fm)) out.push('a blog post needs a cta'); if (!/^https:\/\/www\.bromic\.com\/blog\//.test(f('live_url'))) out.push('a blog post needs live_url: the bromic.com/blog URL it replaces'); }
    if (/500 series/i.test(body)) out.push('legacy "500 series" naming');
    if (/(Coastal|Select)[^.\n]{0,60}coming soon|coming soon[^.\n]{0,40}(Coastal|Select)/i.test(body)) out.push('Tungsten Select and Coastal have launched: never "coming soon"');
    if (/\b(wall|manual) switch/i.test(body)) out.push('a manual or wall switch is never recommended: use the Affinity controls and the app');
    if (/[a-z]!\s/.test(body)) out.push('no exclamation marks (Bromic voice)');
    return out;
  }
  async function draft(f) {
    readCreate(f); const c = S.create;
    if (!c.topic) { c.msg = 'Give a topic.'; c.msgCls = 'bad'; return paint(); }
    if (!c.aud.length || !c.stg.length) { c.msg = 'Pick at least one audience and one stage.'; c.msgCls = 'bad'; return paint(); }
    c.busy = true; c.msg = 'Counting tokens…'; c.msgCls = ''; c.out = ''; c.problems = []; c.truncated = false; c.id = 'PR-' + today().slice(2).replace(/-/g, '') + '-' + rid(); paint();
    try {
      const ctx = await loadCtx(), out = EL.querySelector('[data-pr-out]');
      const r = await window.BZC.ask({ system: createSystem(ctx), user: createUser(c, c.id), effort: 'high',
        onEstimate: (e) => { c.est = e; c.msg = e.ok ? 'Writing…' : ''; paint(); },
        onText: (d, all) => { c.out = all; const o = EL.querySelector('[data-pr-out]'); if (o) { o.value = all; o.scrollTop = o.scrollHeight; } } });
      void out;
      c.out = r.text.replace(/^```(?:markdown|md)?\n([\s\S]*?)\n```\s*$/, '$1').trim() + '\n'; c.truncated = r.truncated;
      c.problems = check(c.out, c.kind); c.msg = `Done. ${fmt(r.usage.input_tokens + (r.usage.cache_read_input_tokens || 0) + (r.usage.cache_creation_input_tokens || 0))} tokens in, ${fmt(r.usage.output_tokens)} out.`; c.msgCls = 'good';
    } catch (e) { c.msg = errText(e); c.msgCls = 'bad'; }
    c.busy = false; paint();
  }
  const errText = (e) => e.code === 'budget' || e.code === 'refusal' ? e.message : e.code === 'not-ready' ? 'Connect Claude in Settings first.' : e.status === 401 ? 'The Claude key was refused. Check it in Settings.' : e.status === 429 ? 'Claude is busy or the key hit its rate limit. Try again in a minute.' : e.status ? 'Claude said ' + e.status + '.' : e instanceof TypeError ? 'Could not reach Claude (network).' : String(e.message || e);
  const fileOf = () => { const c = S.create, ty = TY[c.kind], t = (c.out.match(/^title:\s*"?(.*?)"?\s*$/m) || [])[1] || c.topic; return `content/${ty.dir}/${c.id}-${slug(t)}.md`; };

  // ---------- GitHub (the editor's token) ----------
  const repo = () => C.H.repo;
  const b64 = (txt) => { const u = new TextEncoder().encode(txt); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = (c) => new TextDecoder().decode(Uint8Array.from(atob(String(c).replace(/\n/g, '')), (ch) => ch.charCodeAt(0)));
  async function ghPut(path, mergeFn, message) {
    const tok = jget(TOK); if (!tok) { const e = new Error('token'); e.code = 'token'; throw e; }
    const R = repo(), api = `https://api.github.com/repos/${R.owner}/${R.name}/contents/${path.split('/').map(encodeURIComponent).join('/')}`, h = { Authorization: `Bearer ${tok}`, Accept: 'application/vnd.github+json' };
    for (let tries = 0; tries < 4; tries++) {
      const g = await fetch(`${api}?ref=${encodeURIComponent(R.branch)}&t=${Date.now()}`, { headers: h, cache: 'no-store' });
      let sha, cur = null;
      if (g.ok) { const j = await g.json(); sha = j.sha; cur = j.content ? unb64(j.content) : ''; } else if (g.status !== 404) throw new Error('GitHub said ' + g.status);
      const text = mergeFn(cur);
      const p = await fetch(api, { method: 'PUT', headers: { ...h, 'Content-Type': 'application/json' }, body: JSON.stringify({ message, content: b64(text), branch: R.branch, ...(sha ? { sha } : {}) }) });
      if (p.ok) return true;
      if (p.status !== 409 && p.status !== 422) throw new Error('GitHub said ' + p.status);
      await new Promise((r) => setTimeout(r, 400 + tries * 600)); // someone saved in between: read again and merge
    }
    throw new Error('the file kept changing; try again');
  }
  function issue(title, body) {
    const R = repo(); let b = body;
    if (b.length > 6000) { try { navigator.clipboard && navigator.clipboard.writeText(body); } catch (e) { /* no clipboard */ } b = 'The full text is on your clipboard: paste it below this line.\n\n'; }
    window.open(`https://github.com/${R.owner}/${R.name}/issues/new?labels=edit&title=${encodeURIComponent(title)}&body=${encodeURIComponent(b)}`, '_blank', 'noopener');
  }
  function download(name, text, type) { const u = URL.createObjectURL(new Blob([text], { type })), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1500); }
  async function saveDraft() {
    const c = S.create, o = EL.querySelector('[data-pr-out]'); if (o) c.out = o.value;
    c.problems = check(c.out, c.kind); if (c.problems.length) { c.msg = 'Fix the points listed before saving, or send it to the content team.'; c.msgCls = 'bad'; return paint(); }
    const path = fileOf();
    try {
      await ghPut(path, (cur) => { if (cur !== null) { const e = new Error('exists'); e.code = 'exists'; throw e; } return c.out; }, `Prompter draft: ${c.id}${who() ? ' by ' + who() : ''}`);
      c.msg = `Saved as ${path}. The Hub rebuilds in a few minutes; if the content tests fail, the draft is not published until it is fixed.`; c.msgCls = 'good'; C.toast('Draft saved');
    } catch (e) { c.msg = e.code === 'token' ? 'No GitHub token in this browser. Use Send To The Content Team, or add a token with Edit this page on any item.' : e.code === 'exists' ? 'A file with that name exists. Draft again for a new id.' : 'Not saved: ' + e.message; c.msgCls = 'bad'; }
    paint();
  }

  // ---------- B · lead feedback ----------
  const KINDS = [['wrong-phase', 'Wrong phase'], ['wrong-person', 'Wrong person'], ['duplicate', 'Duplicate'], ['not-relevant', 'Not relevant'], ['new-contact', 'New contact'], ['note', 'Note']];
  function fbView() {
    const f = S.fb, idx = S.idx;
    const res = f.q.length > 1 && idx ? search(f.q) : [];
    const lead = f.lead;
    return `<div class="pr-grid"><div>
      <label class="pr-f"><span class="label">Find The Lead</span><input type="search" data-pr-q value="${esc(f.q)}" placeholder="Project name, city or id" autocomplete="off"></label>
      ${!idx ? '<p class="pr-st">Loading the leads…</p>' : !idx.leads.length ? '<p class="pr-st bad">The lead index is not in this build.</p>' : res.length ? `<ul class="pr-res">${res.map((l) => `<li><button type="button" data-pr-pick="${esc(l[0])}">${esc(l[1])}<small>${esc(cityName(l[2]))} · ${esc(l[3] || 'phase not published')} · ${esc(l[0])}</small></button></li>`).join('')}</ul>` : f.q.length > 1 ? '<p class="pr-st">No lead matches.</p>' : ''}
    </div><div>
      ${lead ? `<div class="pr-lead"><span class="label">Lead</span><h3>${esc(lead[1])}</h3><p class="muted" style="margin:0">${esc(cityName(lead[2]))} · ${esc(lead[3] || 'phase not published')}${lead[4] ? ' · opens ' + esc(lead[4]) : ''}</p>${lead[5] ? `<p style="margin:6px 0 0;font-size:13.5px">People named: ${esc(lead[5])}</p>` : ''}<p style="margin:6px 0 0"><a href="apps/sales-hub/index.html#/p/${esc(lead[0])}">Open in the BD Hub</a></p></div>
      <form data-pr-fb>
        <label class="pr-f"><span class="label">Your Feedback</span><textarea name="text" placeholder="e.g. This opened in October, it is not in design. The architect is now Studio X, see https://… Also a duplicate of the Hilton project.">${esc(f.text)}</textarea></label>
        <label class="pr-f"><span class="label">Your Name</span><input type="text" name="by" value="${esc(f.by || who())}" placeholder="Shown with the feedback"></label>
        <div class="pr-btns"><button class="btn primary" type="submit" ${!ready() || f.busy ? 'disabled' : ''}>${f.busy ? 'Reading…' : 'Turn Into Items'}</button><button class="btn" type="button" data-pr-fbnote>Add As A Note, Without Claude</button></div>
      </form>` : '<p class="muted">Pick a lead on the left.</p>'}
      ${st(f.msg, f.msgCls)}
      ${f.items.length ? `<div class="pr-tw"><table class="pr-t"><thead><tr><th>Keep</th><th>Kind</th><th>Field</th><th>Value</th><th>Source URL</th></tr></thead><tbody>${f.items.map((it, i) => `<tr>
        <td><input type="checkbox" data-pr-fk="${i}" ${it.keep ? 'checked' : ''} aria-label="Keep item ${i + 1}"></td>
        <td><select data-pr-fe="${i}" data-k="kind">${KINDS.map(([k, t]) => `<option value="${k}" ${it.kind === k ? 'selected' : ''}>${t}</option>`).join('')}</select>${it.demoted ? '<br><small class="muted">No source: kept as a note</small>' : ''}</td>
        <td><input type="text" data-pr-fe="${i}" data-k="field" value="${esc(it.field)}"></td><td><input type="text" data-pr-fe="${i}" data-k="value" value="${esc(it.value)}"></td><td><input type="url" data-pr-fe="${i}" data-k="source_url" value="${esc(it.source_url || '')}" placeholder="https://"></td></tr>`).join('')}</tbody></table></div>
        <div class="pr-btns"><button class="btn primary" type="button" data-pr-fbsave>Confirm And Save</button><button class="btn" type="button" data-pr-fbissue>Send As An Issue</button><button class="btn" type="button" data-pr-fbdl>Download JSON</button></div>
        <p class="muted" style="font-size:13px">Saved to apps/sales-hub/state/lead-feedback.json. The BD Hub shows each item on the lead; a lead marked duplicate or not relevant moves behind the "Hidden by feedback" filter.</p>` : ''}
    </div></div>`;
  }
  const cityName = (id) => { const c = S.idx && S.idx.cities.find((x) => x[0] === id); return c ? c[1] : id; };
  function search(q) {
    const n = norm(q), words = n.split(' ').filter(Boolean), cmap = new Map((S.idx.cities || []).map((c) => [c[0], norm(c[1])]));
    const out = [];
    for (const l of S.idx.leads) { const hay = norm(l[1]) + ' ' + (cmap.get(l[2]) || '') + ' ' + l[0]; if (words.every((w) => hay.includes(w))) { out.push(l); if (out.length >= 25) break; } }
    return out;
  }
  const FB_SYS = `You turn a sales leader's plain-words feedback on one construction lead into structured items. Output ONLY a JSON array, no prose, no code fences.
Each item: {"kind": one of "wrong-phase","wrong-person","duplicate","not-relevant","new-contact","note", "field": the lead field it touches ("ph" phase, "open" opening, "team.arch", "team.developer", "team.operator", "team.gc", "contacts", "duplicate_of", "relevance", or "note"), "value": the corrected value in a few words, "source_url": a URL ONLY if the leader gave one for this item, else null}.
Rules: never invent a fact, a person, a URL or a date. Use only what the leader wrote. A claim of fact without a URL from the leader is still listed with its kind; the page will hold it as a note. Phases are one of: Design, Approved, Under construction, Fit-out, Opened. A person who is a chief executive, president, chair, board member or managing director is not added as a contact (the team does not call top executives): say so in a "note" item instead. One item per distinct point; at most 12 items.`;
  async function fbAsk(form) {
    const f = S.fb; f.text = form.text.value.trim(); f.by = form.by.value.trim();
    if (!f.text) { f.msg = 'Write the feedback first.'; f.msgCls = 'bad'; return paint(); }
    f.busy = true; f.msg = 'Counting tokens…'; f.msgCls = ''; paint();
    const l = f.lead;
    try {
      const r = await window.BZC.ask({ system: FB_SYS, effort: 'medium', user: `Lead: ${l[1]} (id ${l[0]}), ${cityName(l[2])}. Phase on record: ${l[3] || 'not published'}. Opening on record: ${l[4] || 'not published'}. People named on record: ${l[5] || 'none'}.\n\nFeedback from ${f.by || 'a sales leader'}:\n${f.text}`,
        onEstimate: (e) => { f.msg = e.ok ? `Reading… (${fmt(e.input)} tokens in, ${fmt(e.remaining)} left this month)` : ''; paint(); } });
      if (r.truncated) throw new Error('The answer stopped at the output limit. Shorten the feedback or raise the limit in Settings.');
      const arr = parseJSON(r.text); if (!Array.isArray(arr)) throw new Error('Claude did not return a list. Try again, or add it as a note.');
      f.items = arr.slice(0, 12).map((x) => fbItem(x)); f.msg = 'Check each item, untick any you do not want, then confirm.'; f.msgCls = 'good';
    } catch (e) { f.msg = errText(e); f.msgCls = 'bad'; }
    f.busy = false; paint();
  }
  const parseJSON = (t) => { const s = String(t).replace(/^```(?:json)?\s*|\s*```$/g, '').trim(); try { return JSON.parse(s); } catch (e) { const m = s.match(/\[[\s\S]*\]/); try { return m ? JSON.parse(m[0]) : null; } catch (e2) { return null; } } };
  // Anything claimed as fact needs a source URL, or it stays a note.
  function fbItem(x) {
    const url = /^https?:\/\/\S+\.\S+/.test(String(x.source_url || '')) ? String(x.source_url) : '';
    let kind = KINDS.some(([k]) => k === x.kind) ? x.kind : 'note', demoted = false;
    if (kind !== 'note' && !url) { demoted = true; kind = 'note'; }
    return { kind, field: String(x.field || (demoted ? x.kind : 'note')).slice(0, 60), value: String(x.value || '').slice(0, 400), source_url: url, keep: true, demoted, claimed: demoted ? x.kind : undefined };
  }
  function fbDoc() {
    const f = S.fb, by = f.by || who() || 'sales leader', d = today();
    return f.items.filter((i) => i.keep).map((i) => ({ id: 'fb-' + Date.now().toString(36) + '-' + rid().toLowerCase(), project_id: f.lead[0], kind: i.kind !== 'note' && !i.source_url ? 'note' : i.kind, field: i.field, value: i.value, ...(i.source_url ? { source_url: i.source_url } : {}), ...(i.claimed ? { claimed: i.claimed } : {}), by, date: d, origin: 'prompter' }));
  }
  async function fbSave(how) {
    const f = S.fb, items = fbDoc(); if (!items.length) { f.msg = 'Nothing ticked to save.'; f.msgCls = 'bad'; return paint(); }
    const merge = (cur) => { let j = { version: 1, items: [] }; try { if (cur) j = JSON.parse(cur); } catch (e) { /* replaced */ } j.items = [...(j.items || []), ...items]; j.updated = new Date().toISOString(); return JSON.stringify(j, null, 1) + '\n'; };
    if (how === 'dl') { download('lead-feedback-' + today() + '.json', merge(null), 'application/json'); return; }
    if (how === 'issue') { issue(`[Lead feedback] ${f.lead[1]}`, 'Merge these items into apps/sales-hub/state/lead-feedback.json:\n\n```json\n' + JSON.stringify(items, null, 1) + '\n```\n'); return; }
    try { await ghPut('apps/sales-hub/state/lead-feedback.json', merge, `BD Hub: lead feedback on ${f.lead[0]}${f.by ? ' from ' + f.by : ''}`); f.items = []; f.text = ''; f.msg = 'Saved. The BD Hub shows it after the next publish.'; f.msgCls = 'good'; C.toast('Feedback saved'); }
    catch (e) { f.msg = e.code === 'token' ? 'No GitHub token in this browser. Send it as an issue, or download the JSON.' : 'Not saved: ' + e.message; f.msgCls = 'bad'; }
    paint();
  }

  // ---------- C · import leads ----------
  const maps = () => jget(MAPS) || {};
  const keepMap = () => { try { const all = maps(); all[S.im.source] = S.im.map; localStorage.setItem(MAPS, JSON.stringify(all)); } catch (e) { /* not kept */ } };
  function autoMap(head) {
    const saved = maps()[S.im.source] || {}, m = {}, nh = head.map(norm);
    for (const [k] of FIELDS) {
      if (saved[k] && head.includes(saved[k])) { m[k] = saved[k]; continue; }
      const i = nh.findIndex((h) => (SYN[k] || []).includes(h)); if (i >= 0) m[k] = head[i];
    }
    return m;
  }
  function imView() {
    const im = S.im, conn = im.source !== 'other' && window.BZC && window.BZC.ready(im.source);
    const srcName = (SOURCES.find((s) => s[0] === im.source) || [])[1];
    return `<div class="pr-f"><span class="label">From</span><div class="pr-cks">${SOURCES.map(([k, t]) => `<label><input type="radio" name="pr-src" value="${k}" ${k === im.source ? 'checked' : ''}>${t}</label>`).join('')}</div></div>
      <div class="pr-btns"><label class="btn"><input type="file" accept=".csv,.xlsx,text/csv" data-pr-file style="position:absolute;opacity:0;width:1px;height:1px">Choose A CSV Or XLSX Export</label>
      ${im.source !== 'other' ? (conn ? `<input type="text" data-pr-path value="${esc(im.path)}" placeholder="API path [[VERIFY: vendor API docs — IT]]" aria-label="API path" style="min-width:240px;border:1px solid var(--line-2);padding:8px"><button class="btn" type="button" data-pr-fetch>Fetch From ${esc(srcName)}</button>` : `<span class="muted" style="align-self:center;font-size:13.5px">or <button type="button" class="btn" data-bzc-open="${esc(im.source)}">Connect ${esc(srcName)} in Settings</button></span>`) : ''}</div>
      ${im.file ? `<p class="pr-st">${esc(im.file)}: ${fmt(im.rows.length)} rows, ${im.head.length} columns.</p>` : ''}
      ${im.head.length ? `<h2 style="font-size:22px;margin:18px 0 8px">Columns</h2><div class="pr-map">${FIELDS.map(([k, t, req]) => `<label>${t}${req ? ' *' : ''}<select data-pr-map="${k}"><option value="">Not in the file</option>${im.head.map((h) => `<option ${im.map[k] === h ? 'selected' : ''}>${esc(h)}</option>`).join('')}</select></label>`).join('')}</div>
        <div class="pr-btns"><button class="btn primary" type="button" data-pr-preview>Preview</button><button class="btn" type="button" data-pr-fill ${ready() && im.out.length && !im.busy ? '' : 'disabled'}>${im.busy ? 'Filling…' : 'Fill Gaps With Claude'}</button></div>` : ''}
      ${st(im.msg, im.msgCls)}
      ${im.out.length ? imTable() : ''}`;
  }
  function imTable() {
    const im = S.im, keep = im.out.filter((r) => r.keep).length;
    return `<div class="pr-tw"><table class="pr-t"><thead><tr><th>Import</th><th>Project</th><th>City</th><th>Phase</th><th>Opening</th><th>People</th><th>Notes</th></tr></thead><tbody>${im.out.slice(0, 300).map((r, i) => `<tr>
      <td><input type="checkbox" data-pr-ik="${i}" ${r.keep ? 'checked' : ''} aria-label="Import ${esc(r.p.n)}"></td><td>${esc(r.p.n)}${r.p.a ? `<br><small class="muted">${esc(r.p.a)}</small>` : ''}</td>
      <td>${r.p.city ? esc(cityName(r.p.city)) : '<span class="muted">no match</span>'}${(r.p.ai || []).includes('city') ? '<span class="pr-ai">Claude</span>' : ''}</td><td>${esc(r.p.ph || '')}</td><td>${esc(r.p.open || '')}</td><td>${r.p.contacts.length}</td>
      <td>${r.notes.map(esc).join('<br>')}${(r.p.ai || []).includes('d') ? '<br><span class="pr-ai">Claude summary</span>' : ''}</td></tr>`).join('')}</tbody></table></div>
      ${im.out.length > 300 ? `<p class="pr-st">Showing the first 300 of ${fmt(im.out.length)}.</p>` : ''}
      <div class="pr-btns"><button class="btn primary" type="button" data-pr-imsave ${keep ? '' : 'disabled'}>Confirm And Save ${fmt(keep)}</button><button class="btn" type="button" data-pr-imdl ${keep ? '' : 'disabled'}>Download JSON</button></div>
      <p class="muted" style="font-size:13px">Saved to apps/sales-hub/state/imports.json. The BD Hub shows them tagged "Imported · ${esc((SOURCES.find((s) => s[0] === im.source) || [])[1])}". Rows without a city match import with no city and wait for one.</p>`;
  }
  // CSV (RFC 4180: quotes, doubled quotes, newlines in quotes) and XLSX (the first sheet, read with the browser's own inflate).
  function parseCSV(t) {
    t = t.replace(/^﻿/, ''); const sep = (t.split('\n')[0].match(/;/g) || []).length > (t.split('\n')[0].match(/,/g) || []).length ? ';' : (t.split('\n')[0].includes('\t') ? '\t' : ',');
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
      else if (ch === '"') q = true; else if (ch === sep) { row.push(cell); cell = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; } else cell += ch;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter((r) => r.some((c) => String(c).trim()));
  }
  async function unzip(buf) {
    const dv = new DataView(buf), u8 = new Uint8Array(buf), files = {};
    let eocd = -1; for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('Not an XLSX file');
    let p = dv.getUint32(eocd + 16, true); const n = dv.getUint16(eocd + 10, true);
    for (let k = 0; k < n; k++) {
      const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl)); p += 46 + nl + el + cl;
      if (!/^xl\/(sharedStrings\.xml|worksheets\/sheet1\.xml|workbook\.xml)$/.test(name)) continue;
      const lo = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true), data = u8.subarray(lo, lo + csize);
      files[name] = method === 0 ? new TextDecoder().decode(data) : await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    }
    return files;
  }
  async function parseXLSX(buf) {
    const f = await unzip(buf), dp = new DOMParser();
    const ss = f['xl/sharedStrings.xml'] ? [...dp.parseFromString(f['xl/sharedStrings.xml'], 'application/xml').getElementsByTagName('si')].map((si) => [...si.getElementsByTagName('t')].map((t) => t.textContent).join('')) : [];
    const sh = dp.parseFromString(f['xl/worksheets/sheet1.xml'] || '<x/>', 'application/xml'), rows = [];
    const col = (ref) => { const l = ref.replace(/\d+/g, ''); let n = 0; for (const ch of l) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
    for (const r of sh.getElementsByTagName('row')) {
      const row = [];
      for (const c of r.getElementsByTagName('c')) { const t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0], is = c.getElementsByTagName('is')[0]; row[col(c.getAttribute('r') || 'A')] = t === 's' ? ss[+(v && v.textContent)] || '' : t === 'inlineStr' ? (is ? is.textContent : '') : v ? v.textContent : ''; }
      rows.push(Array.from(row, (x) => x ?? ''));
    }
    return rows.filter((r) => r.some((c) => String(c).trim()));
  }
  async function readFile(file) {
    const im = S.im; im.msg = 'Reading…'; im.msgCls = ''; paint();
    try {
      const rows = /\.xlsx$/i.test(file.name) ? await parseXLSX(await file.arrayBuffer()) : parseCSV(await file.text());
      if (rows.length < 2) throw new Error('The file has no data rows.');
      setRows(rows[0].map((h) => String(h).trim()), rows.slice(1).map((r) => Object.fromEntries(rows[0].map((h, i) => [String(h).trim(), String(r[i] ?? '').trim()]))), file.name);
    } catch (e) { im.msg = 'Could not read it: ' + e.message; im.msgCls = 'bad'; paint(); }
  }
  function setRows(head, rows, name) { const im = S.im; im.head = head; im.rows = rows; im.file = name; im.map = autoMap(head); im.out = []; im.msg = 'Check the columns, then Preview.'; im.msgCls = ''; paint(); }
  async function fetchApi() {
    const im = S.im, path = (EL.querySelector('[data-pr-path]') || {}).value || ''; im.path = path.trim();
    if (!im.path) { im.msg = 'Give the API path from the vendor\'s docs.'; im.msgCls = 'bad'; return paint(); }
    try { const r = await window.BZC.fetch(im.source, im.path); if (!r.ok) throw new Error('the service said ' + r.status); const j = await r.json(); const arr = Array.isArray(j) ? j : j.data || j.results || j.projects || j.items || [];
      const flat = arr.filter((x) => x && typeof x === 'object').map((x) => Object.fromEntries(Object.entries(x).filter(([, v]) => v == null || typeof v !== 'object').map(([k, v]) => [k, String(v ?? '')])));
      if (!flat.length) throw new Error('no records in the answer');
      setRows([...new Set(flat.flatMap((x) => Object.keys(x)))], flat, im.source + ' API');
    } catch (e) { im.msg = e.code === 'not-ready' ? 'Connect it in Settings first.' : 'Could not fetch: ' + e.message; im.msgCls = 'bad'; paint(); }
  }
  const phaseOf = (s) => { s = String(s || '').toLowerCase(); return !s ? '' : /fit.?out|interior/.test(s) ? 'Fit-out' : /complete|open|finished|handover/.test(s) ? 'Opened' : /construct|start|site work|groundwork|underway|tender award|contract award/.test(s) ? 'Under construction' : /approv|consent|granted|permit issued|planning permission/.test(s) ? 'Approved' : /design|concept|plan|pre.?planning|feasib|application|tender/.test(s) ? 'Design' : ''; };
  function cityOf(row, map) {
    const cs = (S.idx && S.idx.cities) || [], c = norm(row[map.city]), a = norm(row[map.a]);
    if (c) { const hit = cs.find((x) => norm(x[1]) === c); if (hit) return hit; }
    return cs.find((x) => { const n = norm(x[1]); return n.length > 3 && (` ${a} `.includes(` ${n} `) || (c && ` ${c} `.includes(` ${n} `))); }) || null;
  }
  async function preview() {
    const im = S.im; await loadIdx();
    for (const sel of EL.querySelectorAll('[data-pr-map]')) im.map[sel.dataset.prMap] = sel.value; keepMap();
    if (!im.map.n) { im.msg = 'Map the Project name column.'; im.msgCls = 'bad'; return paint(); }
    const have = new Map((S.idx.leads || []).map((l) => [norm(l[1]) + '|' + l[2], l[0]])), seen = new Set(), by = who(), d = today(), m = im.map;
    const groups = new Map(); // one project may come as several rows (one a contact)
    for (const row of im.rows) { const n = String(row[m.n] || '').trim(); if (!n) continue; const k = norm(n) + '|' + norm(row[m.city] || row[m.a] || ''); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(row); }
    im.out = [];
    for (const rows of groups.values()) {
      const r0 = rows[0], ct = cityOf(r0, m), notes = [];
      const p = { id: '', n: String(r0[m.n]).trim(), a: r0[m.a] || '', city: ct ? ct[0] : '', city_raw: r0[m.city] || '', m: ct ? ct[2] : '', ph: phaseOf(r0[m.ph]), ph_raw: r0[m.ph] || '', open: r0[m.open] || '', value: r0[m.value] || '', d: (r0[m.d] || '').slice(0, 1200), o: r0[m.o] || '',
        team: {}, contacts: [], src: /^https?:\/\//.test(r0[m.src] || '') ? [r0[m.src]] : [], ref: r0[m.ref] || '', src_kind: 'import:' + im.source, imported: d, by, ai: [] };
      p.id = ('imp-' + im.source + '-' + (p.ref ? norm(p.ref).replace(/ /g, '-') : slug(p.n + ' ' + (p.city || '')))).slice(0, 60);
      let ex = 0, pers = 0;
      for (const r of rows) {
        const name = String(r[m.cname] || '').trim(); if (!name) continue;
        if (EXEC.test(String(r[m.ctitle] || ''))) { ex++; continue; } // no top executives (owner, 10 Dec 2026)
        let email = String(r[m.cemail] || '').trim(); if (email && PERSONAL.test(email)) { email = ''; pers++; } // never a personal address
        if (p.contacts.some((c) => c.name === name)) continue;
        p.contacts.push({ name, title: r[m.ctitle] || '', firm: r[m.cfirm] || '', role: r[m.crole] || '', status: 'firm lead', email, phone: r[m.cphone] || '', src: p.src[0] || '', src_kind: 'import:' + im.source });
      }
      if (ex) notes.push(`${ex} top executive${ex > 1 ? 's' : ''} left out`); if (pers) notes.push(`${pers} personal email${pers > 1 ? 's' : ''} left out`);
      if (!p.city) notes.push('No city match');
      const k = norm(p.n) + '|' + p.city, dup = have.get(k) || (seen.has(k) ? 'this file' : '');
      if (dup) notes.push('Already in the pipeline: ' + dup);
      if (!p.src.length) notes.push('No source URL: the vendor export is the source');
      seen.add(k); im.out.push({ p, keep: !dup, notes });
    }
    im.msg = `${fmt(im.out.length)} projects from ${fmt(im.rows.length)} rows. ${fmt(im.out.filter((r) => !r.keep).length)} already in the pipeline, unticked.`; im.msgCls = 'good'; paint();
  }
  // Claude only fills gaps (a city from the address; a short summary of a long description), and each filled field is flagged.
  async function fill() {
    const im = S.im, need = im.out.map((r, i) => [r, i]).filter(([r]) => r.keep && (!r.p.city || r.p.d.length > 400)).slice(0, 60);
    if (!need.length) { im.msg = 'No gaps to fill.'; im.msgCls = ''; return paint(); }
    im.busy = true; im.msg = 'Counting tokens…'; paint();
    const cities = (S.idx.cities || []).map((c) => c[0] + ' = ' + c[1]).join('\n');
    try {
      const r = await window.BZC.ask({ effort: 'medium', system: `You help import construction leads. For each row, return {"row": n, "city_id": an id from the CITY LIST when the address or city clearly lies in or next to that city, else null, "summary": if a description is given, one plain sentence of at most 30 words using only its words, else null}. Never guess: when unsure, null. Output ONLY a JSON array.\n\nCITY LIST (id = name):\n${cities}`,
        user: need.map(([r, i]) => JSON.stringify({ row: i, name: r.p.n, address: r.p.a, city: r.p.city_raw, description: r.p.d.length > 400 ? r.p.d : '' })).join('\n'),
        onEstimate: (e) => { im.msg = e.ok ? `Filling… (${fmt(e.input)} tokens in, ${fmt(e.remaining)} left this month)` : ''; paint(); } });
      if (r.truncated) throw new Error('The answer stopped at the output limit. Raise it in Settings.');
      const arr = parseJSON(r.text) || []; let n = 0;
      for (const x of arr) { const row = im.out[x.row]; if (!row) continue; const ok = (S.idx.cities || []).find((c) => c[0] === x.city_id);
        if (!row.p.city && ok) { row.p.city = ok[0]; row.p.m = ok[2]; row.p.ai.push('city'); row.notes = row.notes.filter((t) => t !== 'No city match'); n++; }
        if (x.summary && row.p.d.length > 400) { row.p.d_full = row.p.d; row.p.d = String(x.summary).slice(0, 300); row.p.ai.push('d'); n++; } }
      im.msg = `Claude filled ${n} field${n === 1 ? '' : 's'}, each marked.`; im.msgCls = 'good';
    } catch (e) { im.msg = errText(e); im.msgCls = 'bad'; }
    im.busy = false; paint();
  }
  function imDoc() { const im = S.im; return { id: 'imp-' + Date.now().toString(36), source: im.source, file: im.file, at: new Date().toISOString(), by: who(), projects: im.out.filter((r) => r.keep).map((r) => r.p) }; }
  async function imSave(how) {
    const im = S.im, batch = imDoc();
    const merge = (cur) => { let j = { version: 1, imports: [] }; try { if (cur) j = JSON.parse(cur); } catch (e) { /* replaced */ } j.imports = [...(j.imports || []), batch]; j.updated = batch.at; return JSON.stringify(j, null, 1) + '\n'; };
    if (how === 'dl') { download('imports-' + today() + '.json', merge(null), 'application/json'); return; }
    try { await ghPut('apps/sales-hub/state/imports.json', merge, `BD Hub: import ${batch.projects.length} leads from ${batch.source}${batch.by ? ' by ' + batch.by : ''}`); im.out = []; im.msg = `Saved ${batch.projects.length} leads. The BD Hub shows them after the next publish.`; im.msgCls = 'good'; C.toast('Leads imported'); }
    catch (e) { im.msg = e.code === 'token' ? 'No GitHub token in this browser. Download the JSON and send it to the content team.' : 'Not saved: ' + e.message; im.msgCls = 'bad'; }
    paint();
  }

  // ---------- events ----------
  function bind() {
    document.addEventListener('submit', (e) => {
      if (e.target.closest('[data-pr-create]')) { e.preventDefault(); draft(e.target); }
      else if (e.target.closest('[data-pr-fb]')) { e.preventDefault(); fbAsk(e.target); }
    });
    document.addEventListener('click', (e) => {
      const t = e.target, on = (s) => t.closest(s);
      if (!EL || !EL.contains(t)) return;
      if (on('[data-pr-est]')) { const f = EL.querySelector('[data-pr-create]'); readCreate(f); const c = S.create; c.msg = 'Counting…'; c.msgCls = ''; paint(); loadCtx().then((ctx) => window.BZC.estimate({ system: createSystem(ctx), user: createUser(c, 'PR-000000-XXXX') })).then((est) => { c.est = est; c.msg = ''; paint(); }).catch((er) => { c.msg = errText(er); c.msgCls = 'bad'; paint(); }); }
      else if (on('[data-pr-save]')) saveDraft();
      else if (on('[data-pr-check]')) { const o = EL.querySelector('[data-pr-out]'); S.create.out = o.value; S.create.problems = check(o.value, S.create.kind); S.create.msg = S.create.problems.length ? '' : 'No problems found.'; S.create.msgCls = 'good'; paint(); }
      else if (on('[data-pr-issue]')) { const o = EL.querySelector('[data-pr-out]'); S.create.out = o.value; issue(`[Prompter draft] ${S.create.id} ${S.create.topic}`.slice(0, 120), `Add as ${fileOf()}:\n\n\`\`\`markdown\n${o.value}\n\`\`\`\n`); }
      else if (on('[data-pr-dl]')) { const o = EL.querySelector('[data-pr-out]'); download(fileOf().split('/').pop(), o.value, 'text/markdown'); }
      else if (on('[data-pr-pick]')) { const id = on('[data-pr-pick]').dataset.prPick; S.fb.lead = S.idx.leads.find((l) => l[0] === id); S.fb.items = []; S.fb.msg = ''; paint(); }
      else if (on('[data-pr-fbnote]')) { const f = EL.querySelector('[data-pr-fb]'); S.fb.text = f.text.value.trim(); S.fb.by = f.by.value.trim(); if (!S.fb.text) { S.fb.msg = 'Write the feedback first.'; S.fb.msgCls = 'bad'; } else { S.fb.items = [{ kind: 'note', field: 'note', value: S.fb.text.slice(0, 400), source_url: '', keep: true }]; S.fb.msg = ''; } paint(); }
      else if (on('[data-pr-fbsave]')) fbSave('gh');
      else if (on('[data-pr-fbissue]')) fbSave('issue');
      else if (on('[data-pr-fbdl]')) fbSave('dl');
      else if (on('[data-pr-preview]')) preview();
      else if (on('[data-pr-fill]')) fill();
      else if (on('[data-pr-fetch]')) fetchApi();
      else if (on('[data-pr-imsave]')) imSave('gh');
      else if (on('[data-pr-imdl]')) imSave('dl');
    });
    document.addEventListener('change', (e) => {
      const t = e.target; if (!EL || !EL.contains(t)) return;
      if (t.name === 'kind' && t.closest('[data-pr-create]')) { readCreate(t.form); S.create.est = null; paint(); }
      else if (t.matches('[data-pr-fk]')) S.fb.items[+t.dataset.prFk].keep = t.checked;
      else if (t.matches('[data-pr-fe]')) { const it = S.fb.items[+t.dataset.prFe]; it[t.dataset.k] = t.value; if (t.dataset.k === 'kind') it.demoted = false; }
      else if (t.name === 'pr-src') { S.im.source = t.value; if (S.im.head.length) S.im.map = autoMap(S.im.head); S.im.out = []; paint(); }
      else if (t.matches('[data-pr-file]') && t.files[0]) readFile(t.files[0]);
      else if (t.matches('[data-pr-ik]')) { S.im.out[+t.dataset.prIk].keep = t.checked; const b = EL.querySelector('[data-pr-imsave]'), n = S.im.out.filter((r) => r.keep).length; if (b) { b.textContent = 'Confirm And Save ' + fmt(n); b.disabled = !n; } }
    });
    let qT = 0;
    document.addEventListener('input', (e) => { if (e.target.matches && e.target.matches('[data-pr-q]')) { S.fb.q = e.target.value; clearTimeout(qT); qT = setTimeout(() => { paint(); const q = EL.querySelector('[data-pr-q]'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 150); } });
    if (window.BZC) window.BZC.on('change', () => { if (EL && EL.isConnected && document.getElementById('prompter')) render(EL, S.tab); });
  }

  window.HubPrompter = { init(ctx) { if (C) return; C = ctx; bind(); }, render, _check: check, _parseCSV: parseCSV };
})();
