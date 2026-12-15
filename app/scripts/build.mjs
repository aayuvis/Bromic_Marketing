// Builds the Bromic Content Hub: reads ../content, ../data, ../images, ../tools and writes app/dist.
// dist/data.js sets window.HUB, so the hub opens from file:// with no server.
//   node scripts/build.mjs           build dist/
//   node scripts/build.mjs --check   parse + validate only, exit 1 on errors
//   node scripts/build.mjs --single  also write dist-single/ (one HTML + images) for previews
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { marked } from 'marked';
import { makeEnhancer } from './visuals.mjs';

const APP = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ROOT = path.resolve(APP, '..');
const DIST = path.join(APP, 'dist');
const CHECK = process.argv.includes('--check');
const SINGLE = process.argv.includes('--single');

const readJSON = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const walk = (dir) => !fs.existsSync(dir) ? [] : fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((d) => d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const TYPES = {
  article: 'Article', kb: 'Knowledge base', 'gated-guide': 'Gated guide', report: 'Report', 'stats-page': 'Stats page',
  'spec-kit': 'Specification kit', 'sales-kit': 'Sales kit', 'case-study': 'Case study', tool: 'Tool', blog: 'Blog post',
};
const AUD = ['RES', 'ARC', 'BLD', 'COM'];
const STG = ['AW', 'CO', 'IN', 'PP', 'BY'];

const matrix = readJSON('data/journey-matrix.json');
const assets = readJSON('data/assets.json').assets;
const facts = readJSON('data/product-facts.json');
const images = readJSON('images/library/manifest.json');
const imgIds = new Set(images.map((i) => i.id));
const assetIds = new Set(assets.map((a) => a.id));

function parse(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { file, error: 'no frontmatter' };
  let fm;
  try { fm = yaml.load(m[1]) || {}; } catch (e) { return { file, error: 'yaml: ' + e.message.split('\n')[0] }; }
  return { file, fm, body: m[2] };
}

const arr = (v) => v == null ? [] : Array.isArray(v) ? v : [v];
const words = (s) => (s.replace(/```[\s\S]*?```/g, '').replace(/[#>*_|`\-]/g, ' ').match(/[A-Za-z0-9][\w'’.,%$/-]*/g) || []).length;

function faqOf(body) {
  const i = body.search(/^##\s+(FAQ|Frequently asked questions)\s*$/im);
  if (i < 0) return [];
  const rest = body.slice(i).split('\n').slice(1).join('\n');
  const stop = rest.search(/^##\s/m);
  const block = stop >= 0 ? rest.slice(0, stop) : rest;
  return block.split(/^###\s+/m).slice(1).map((chunk) => {
    const [q, ...a] = chunk.split('\n');
    return { q: q.trim(), a: a.join(' ').replace(/\[\^s?\w+\]/g, '').replace(/\[\[(VERIFY|DIAGRAM):[^\]]*\]\]/g, '').replace(/[*_`]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\s+/g, ' ').trim() };
  }).filter((x) => x.q && x.a);
}

let ENHANCE = null;
function render(body, item, srcIndex) {
  let md = body;
  const verifies = [];
  md = md.replace(/\[\[VERIFY:\s*([^\]]+?)\]\]/g, (_, t) => { verifies.push(t.trim()); return `<mark class="verify" title="Needs verification">VERIFY: ${esc(t.trim())}</mark>`; });
  md = md.replace(/\[\[DIAGRAM:\s*((?:\[\^\w+\]|[^\]])+?)\]\]/g, (_, t) => `<span class="diagram">DIAGRAM: ${esc(t.trim())}</span>`);
  md = md.replace(/\[\^(\w+)\]/g, (_, id) => {
    const n = srcIndex[id];
    return n ? `<sup class="cite"><a href="#src-${esc(item.id)}-${esc(id)}" data-src="${esc(id)}">${n}</a></sup>` : `<sup class="cite missing" title="No source ${esc(id)}">?</sup>`;
  });
  const renderer = new marked.Renderer();
  renderer.image = (href, title, text) => {
    if (href?.startsWith('img:')) {
      const id = href.slice(4);
      const im = images.find((i) => i.id === id);
      if (!im) return `<span class="missing">missing image ${esc(id)}</span>`;
      return `<figure data-img="${esc(id)}"><img src="${im.file}" alt="${esc(text || im.alt)}" loading="lazy" width="${im.w}" height="${im.h}"><figcaption>${esc(text || im.alt)}</figcaption></figure>`;
    }
    return `<img src="${esc(href)}" alt="${esc(text)}">`;
  };
  renderer.link = (href, title, text) => {
    if (href?.startsWith('item:')) return `<a href="#/item/${esc(href.slice(5))}" class="xref">${text}</a>`;
    if (href?.startsWith('asset:')) return `<a href="#/assets/${esc(href.slice(6))}" class="xref">${text}</a>`;
    const ext = /^https?:/.test(href || '');
    return `<a href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
  };
  renderer.table = (header, body) => `<div class="table-wrap"><table><thead>${header}</thead><tbody>${body}</tbody></table></div>`;
  const html = (ENHANCE ||= makeEnhancer(images))(marked.parse(md, { renderer, mangle: false, headerIds: false }));
  return { html, verifies };
}

const errors = [];
const warn = [];
const I18N = path.join(ROOT, 'content', 'i18n');   // translations: loaded separately, never as items of their own
const files = [...walk(path.join(ROOT, 'content'))].filter((f) => f.endsWith('.md') && !f.startsWith(I18N + path.sep));
const items = [];
for (const f of files) {
  const p = parse(f);
  const raw = fs.readFileSync(f, 'utf8');
  const rel = path.relative(ROOT, f);
  if (p.error) { errors.push(`${rel}: ${p.error}`); continue; }
  const fm = p.fm;
  const it = {
    id: String(fm.id || path.basename(f, '.md')), file: rel, type: fm.type, title: fm.title || path.basename(f),
    slug: fm.slug || '', audience: arr(fm.audience).map(String), stage: arr(fm.stage).map(String), cell: fm.cell || '',
    asset: fm.asset ? String(fm.asset) : '', summary: fm.summary || '', primary_keyword: fm.primary_keyword || '',
    secondary_keywords: arr(fm.secondary_keywords), ai_prompt: fm.ai_prompt || '', meta_description: fm.meta_description || '',
    cta: fm.cta || null, hero: fm.hero || '', hero_caption: fm.hero_caption || '', source_kind: fm.source_kind || '', origin: fm.origin || '', evidence: fm.evidence || '', completeness: fm.completeness || '', owner_review: fm.owner_review || '', status: fm.status || 'draft',
    gated: !!fm.gated, related: arr(fm.related).map(String), updated: fm.updated ? (fm.updated instanceof Date ? fm.updated.toISOString().slice(0, 10) : String(fm.updated).slice(0, 10)) : '',
    reviewed: typeof fm.reviewed === 'boolean' ? fm.reviewed : undefined, review_basis: fm.review_basis || '',
    needs_approval: fm.needs_approval || '', live_url: fm.live_url || '', images: arr(fm.images).map(String), dek: fm.dek || '', action: fm.action || '', merges: arr(fm.merges).map(String),
    technical_reviewer: fm.technical_reviewer || '', last_reviewed: fm.last_reviewed ? (fm.last_reviewed instanceof Date ? fm.last_reviewed.toISOString().slice(0, 10) : String(fm.last_reviewed)) : '', sources: arr(fm.sources).map((s) => ({ ...s, id: String(s.id) })),
  };
  const srcIndex = {};
  it.sources.forEach((s, i) => { srcIndex[s.id] = i + 1; });
  // Render block by block so the Hub's editor can map each block back to its lines in the file: the HTML carries
  // <!--b:N--> before each block, and it.blocks holds [start, end] offsets into it.markdown.
  const toks = marked.lexer(p.body);
  const bodyAt = raw.length - p.body.length;
  if (toks.map((t) => t.raw).join('') === p.body) {
    let at = bodyAt, html = '', ver = [];
    it.blocks = [];
    toks.forEach((t, n) => {
      it.blocks.push([at, at + t.raw.length]); at += t.raw.length;
      if (t.type === 'space') return;
      const r = render(t.raw, it, srcIndex);
      html += `<!--b:${n}-->` + r.html; ver = ver.concat(r.verifies);
    });
    it.html = html; it.verifies = ver;
  } else {
    const r = render(p.body, it, srcIndex);
    it.html = r.html; it.verifies = r.verifies; it.blocks = null;
  }
  it.words = words(p.body);
  it.faq = faqOf(p.body);
  it.markdown = raw;
  it.cited = [...new Set([...p.body.matchAll(/\[\^(\w+)\]/g)].map((m) => m[1]))];
  // validation
  const where = `${rel}`;
  if (!TYPES[it.type]) errors.push(`${where}: unknown type "${it.type}"`);
  if (!it.audience.length || it.audience.some((a) => !AUD.includes(a))) errors.push(`${where}: audience must be from ${AUD}`);
  if (!it.stage.length || it.stage.some((s) => !STG.includes(s))) errors.push(`${where}: stage must be from ${STG}`);
  if (it.hero && !imgIds.has(it.hero)) errors.push(`${where}: hero image "${it.hero}" not in library`);
  if (it.asset && !assetIds.has(it.asset)) warn.push(`${where}: asset ${it.asset} not in backlog`);
  if (it.cta && it.cta.asset && !assetIds.has(String(it.cta.asset))) warn.push(`${where}: CTA asset ${it.cta.asset} not in backlog`);
  for (const c of it.cited) if (!srcIndex[c]) errors.push(`${where}: cites [^${c}] with no source entry`);
  if (it.type === 'article') {
    if (!it.cta) errors.push(`${where}: article needs a cta`);
    if (!it.faq.length) errors.push(`${where}: article needs an FAQ`);
    if (!/<table|class="v-(steps|waves|vs|prods|bars)"/.test(it.html)) errors.push(`${where}: article needs a table`);
    if (it.meta_description.length > 160) warn.push(`${where}: meta_description ${it.meta_description.length} chars`);
  }
  if (it.type === 'blog') {  // a blog post replaces a live bromic.com URL (content/reports/blog-audit.md, data/page-ownership.json)
    if (!it.cta) errors.push(`${where}: blog post needs a cta`);
    if (!/^https:\/\/www\.bromic\.com\/blog\//.test(it.live_url)) errors.push(`${where}: blog post needs live_url (the bromic.com/blog/ URL it replaces)`);
    if (!it.technical_reviewer || !it.last_reviewed) warn.push(`${where}: blog post needs technical_reviewer and last_reviewed (AEO template)`);
    const first = (p.body.split(/\n\s*\n/).map((x) => x.trim()).find((x) => x && !/^(#|!\[|>|\||<)/.test(x)) || '');
    const n = first.split(/\s+/).filter(Boolean).length;
    if (n < 35 || n > 90) warn.push(`${where}: opening answer is ${n} words (AEO template: 40–80)`);
    if (it.meta_description.length > 160) warn.push(`${where}: meta_description ${it.meta_description.length} chars`);
  }
  if (/500 series/i.test(p.body)) errors.push(`${where}: legacy "500 series" naming`);
  if (/!(?!\[)/.test(p.body.replace(/!\[/g, '').replace(/`[^`]*`/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/!=/g, '')) && /[a-z]!\s/.test(p.body)) warn.push(`${where}: exclamation mark`);
  if (/(Tungsten (Coastal|Select)|Select and Coastal|Coastal and Select)[^.\n]{0,60}coming soon|coming soon[^.\n]{0,40}(Tungsten )?(Coastal|Select)/i.test(p.body)) errors.push(`${where}: Tungsten Select/Coastal called "coming soon" (launched October 2026)`);
  items.push(it);
}
// related link check
const ids = new Set(items.map((i) => i.id));
for (const it of items) for (const r of it.related) if (!ids.has(r)) warn.push(`${it.file}: related "${r}" not found`);

// tools
const tools = fs.existsSync(path.join(ROOT, 'tools')) ? fs.readdirSync(path.join(ROOT, 'tools'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && fs.existsSync(path.join(ROOT, 'tools', d.name, 'index.html'))).map((d) => d.name) : [];

// open questions
const oqDir = path.join(ROOT, 'reviews', 'open-questions');
const openQuestions = fs.existsSync(oqDir) ? fs.readdirSync(oqDir).filter((f) => f.endsWith('.md')).map((f) => ({
  name: f.replace(/\.md$/, ''), html: marked.parse(fs.readFileSync(path.join(oqDir, f), 'utf8')),
})) : [];
const extraReviews = ['reviews/open-questions.md', 'reviews/review-log.md'].filter((f) => fs.existsSync(path.join(ROOT, f)))
  .map((f) => ({ name: path.basename(f, '.md'), html: marked.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')) }));

// bromic.com inventory (data/site-inventory.json, built by scripts/merge_site_inventory.py)
const sitePath = path.join(ROOT, 'data', 'site-inventory.json');
const site = fs.existsSync(sitePath) ? readJSON('data/site-inventory.json').filter((r) => !r.error).map((r) => ({
  url: r.url.startsWith('au-unconfirmed:') ? '' : r.url, kind: r.kind, title: r.title, summary: r.summary || '', q: r.question_answered || '', audience: r.audience || [], stage: r.stage || [],
  products: r.products || [], controls: !!r.controls_mentioned, issues: r.issues || [], stats: r.stats || [], facts: (r.product_facts || []).length,
  cta: r.cta || [], gated: !!r.gated, downloads: r.downloads || [], images: (r.images || []).length,
  people: (r.people_quoted || []).map((x) => [x.name, x.role_org].filter(Boolean).join(', ')),
  ...(r.kind === 'case-study' || r.kind === 'press' ? { customer: r.customer, location: r.location, segment: r.segment, market: r.market, read: r.read || 'read', also: r.also_at || [] } : {}),
  ...(r.kind === 'gallery' ? { segment: r.segment, location: r.location, mount: r.mount } : {}),
})) : [];

// case studies: records, taxonomy, slide collections, whitespace targets (scripts/build_case_studies.py)
const csFile = (f) => (fs.existsSync(path.join(ROOT, 'data', f)) ? readJSON('data/' + f) : null);
const cs = { records: csFile('case-studies.json') || [], tax: csFile('case-study-taxonomy.json'), collections: (csFile('case-study-collections.json') || {}).collections || [], targets: (csFile('case-study-targets.json') || {}).targets || [] };
for (const r of cs.records) for (const id of r.images || []) if (!imgIds.has(id)) errors.push(`data/case-studies.json ${r.id}: image "${id}" not in library`);

// Blog plan: every live bromic.com/blog post (content/reports/blog-audit.md) → its call and what replaces it.
const blogPlan = [];
{
  const auditFile = path.join(ROOT, 'content', 'reports', 'blog-audit.md');
  const audit = fs.existsSync(auditFile) ? fs.readFileSync(auditFile, 'utf8') : '';
  const norm = (u) => (u || '').replace(/\/?$/, '/');
  for (const m of audit.matchAll(/^\| \[(.+?)\]\((https:\/\/www\.bromic\.com\/blog\/[^)]+)\) \| ([A-Z]{3}-[A-Z]{2}) \| ([^|]+?) \| ([^|]*?) \|/gm)) {
    const [, title, url, cell, call, why] = m; const u = norm(url);
    const post = items.find((it) => it.type === 'blog' && norm(it.live_url) === u);
    const into = items.find((it) => it.type === 'blog' && it.merges.map(norm).includes(u));
    const viaOwn = (fs.existsSync(path.join(ROOT, 'data', 'page-ownership.json')) ? readJSON('data/page-ownership.json').items : []).find((o) => norm(o.target_url) === u && items.some((it) => it.id === o.id && it.type !== 'blog'));
    blogPlan.push({ title, url: u, cell, call: call.trim(), why: why.trim(), post: post?.id || '', into: into?.id || '', article: viaOwn?.id || '' });
  }
}

// SEO/AEO: how each draft is published (data/page-ownership.json) — upgrade a live URL before creating a new one
const own = fs.existsSync(path.join(ROOT, 'data', 'page-ownership.json')) ? readJSON('data/page-ownership.json') : { items: [] };
for (const it of items) { const o = own.items.find((x) => x.id === it.id); if (o) it.publish = o; }
for (const o of own.items) if (!items.some((it) => it.id === o.id)) warn.push(`data/page-ownership.json: "${o.id}" is not a content item`);

// image usage
// ---------- translations (content/i18n/<lang>/, templates/regionalisation.md) ----------
const regions = readJSON('data/regions.json');
const tr = {};   // lang → { id → translated fields }
const byId = Object.fromEntries(items.map((i) => [i.id, i]));
for (const lang of fs.existsSync(I18N) ? fs.readdirSync(I18N) : []) {
  for (const f of [...walk(path.join(I18N, lang))].filter((x) => x.endsWith('.md'))) {
    const p = parse(f); const rel = path.relative(ROOT, f);
    if (p.error) { errors.push(`${rel}: ${p.error}`); continue; }
    const fm = p.fm, id = String(fm.translation_of || fm.id), en = byId[id];
    if (!en) { warn.push(`${rel}: translation of unknown item ${id}`); continue; }
    const raw = fs.readFileSync(f, 'utf8');
    const srcIndex = {}; en.sources.forEach((s, i) => { srcIndex[s.id] = i + 1; });
    const t = { id, lang, file: rel, title: fm.title || en.title, summary: fm.summary || '', dek: fm.dek || '', meta_description: fm.meta_description || '',
      cta: fm.cta || en.cta, status: fm.translation_status || 'machine-draft', native_reviewer: fm.native_reviewer || '', markdown: raw };
    const toks = marked.lexer(p.body), bodyAt = raw.length - p.body.length;
    if (toks.map((k) => k.raw).join('') === p.body) {
      let at = bodyAt, html = '', ver = []; t.blocks = [];
      toks.forEach((k, n) => { t.blocks.push([at, at + k.raw.length]); at += k.raw.length; if (k.type === 'space') return; const r = render(k.raw, en, srcIndex); html += `<!--b:${n}-->` + r.html; ver = ver.concat(r.verifies); });
      t.html = html; t.verifies = ver;
    } else { const r = render(p.body, en, srcIndex); t.html = r.html; t.verifies = r.verifies; t.blocks = null; }
    t.words = words(p.body); t.faq = faqOf(p.body);
    (tr[lang] ||= {})[id] = t;
    (en.langs ||= []).push(lang);
  }
}

const usage = {};
for (const it of items) {
  const used = new Set([it.hero, ...[...it.markdown.matchAll(/img:([\w-]+)/g)].map((m) => m[1])].filter(Boolean));
  for (const u of used) (usage[u] ||= []).push(it.id);
}

let commit = ''; try { commit = (await import('node:child_process')).execSync('git rev-parse --short HEAD', { cwd: ROOT }).toString().trim(); } catch {}
const repo = { owner: 'aayuvis', name: 'Bromic_Marketing', branch: process.env.HUB_BRANCH || 'claude/dreamy-euler-xxi5g7' };
const roles = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'team-roles.json'), 'utf8'));
const PMDIR = path.join(ROOT, 'data', 'product-marketing');
const pm = fs.existsSync(PMDIR) ? fs.readdirSync(PMDIR).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(fs.readFileSync(path.join(PMDIR, f), 'utf8'))) : [];
const portfolio = fs.existsSync(path.join(ROOT, 'data', 'portfolio.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'portfolio.json'), 'utf8')).items : [];
const CMDIR = path.join(ROOT, 'data', 'campaigns');
const campaigns = fs.existsSync(CMDIR) ? fs.readdirSync(CMDIR).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(fs.readFileSync(path.join(CMDIR, f), 'utf8'))) : [];
// The website benchmark (owner, 3 Dec 2026): new bromic.com against the old site, for the Website tab
const WBF = path.join(ROOT, 'data', 'website-benchmark.json');
const webBench = fs.existsSync(WBF) ? JSON.parse(fs.readFileSync(WBF, 'utf8')) : null;
const WAF = path.join(ROOT, 'data', 'website-assignments.json');   // who fixes each website finding (owner, 10 Dec 2026)
const webAsg = fs.existsSync(WAF) ? JSON.parse(fs.readFileSync(WAF, 'utf8')) : { people: [], assign: {} };
const RTF = path.join(ROOT, 'data', 'retail', 'retail.json');
const retail = fs.existsSync(RTF) ? JSON.parse(fs.readFileSync(RTF, 'utf8')) : null;
const RKF = path.join(ROOT, 'data', 'retail', 'kit.json');   // the print-ready retail kit (PDFs + covers), published under dist/retail-kit/
const retailKit = fs.existsSync(RKF) ? JSON.parse(fs.readFileSync(RKF, 'utf8')).items.filter((k) => fs.existsSync(path.join(ROOT, k.pdf))).map((k) => ({ ...k, href: 'retail-kit/' + path.basename(k.pdf), thumbHref: 'retail-kit/' + path.basename(k.thumb), alt: k.alt && fs.existsSync(path.join(ROOT, k.alt.pdf)) ? { label: k.alt.label, href: 'retail-kit/' + path.basename(k.alt.pdf), pdf: k.alt.pdf } : null, mb: +(fs.statSync(path.join(ROOT, k.pdf)).size / 1048576).toFixed(1) })) : [];
// Trends 2027: the visual reports (reports/trends-2027/<id>/, built by reports/trends-2027/engine) listed on #/trends.
const TRF = path.join(ROOT, 'data', 'trends-2027.json');
const trends = fs.existsSync(TRF) ? JSON.parse(fs.readFileSync(TRF, 'utf8')) : null;
// Visual guides (reports/planning-guide/<edition>/): replace an item's text PDF with the designed guide (data/visual-guides.json).
const VGF = path.join(ROOT, 'data', 'visual-guides.json');
// Training Hub (data/training.json): decks built into decks/training/out/; each ready course ships its .pptx, .pdf and cover.
const TRF2 = path.join(ROOT, 'data', 'training.json');
const training = fs.existsSync(TRF2) ? JSON.parse(fs.readFileSync(TRF2, 'utf8')) : null;
if (training) for (const t of training.tracks) for (const c of t.courses) {
  const o = path.join(ROOT, 'decks', 'training', 'out', (c.file || '') + '.pptx');
  c.ready = !!(c.file && fs.existsSync(o));
  if (c.ready) { c.mb = +(fs.statSync(o).size / 1048576).toFixed(1); c.pdfReady = fs.existsSync(o.replace(/\.pptx$/, '.pdf')); c.coverReady = fs.existsSync(o.replace(/\.pptx$/, '-cover.jpg'));
    const sd = path.join(ROOT, 'decks', 'training', 'out', 'slides', c.file); c.slides = fs.existsSync(sd) ? fs.readdirSync(sd).filter((f) => f.endsWith('.webp')).length : 0; }
}
const vguides = fs.existsSync(VGF) ? JSON.parse(fs.readFileSync(VGF, 'utf8')).guides : [];
// White papers (reports/white-papers/<id>/, built by reports/white-papers/build.py): Letter page, images, cover and PDF (data/white-papers.json).
const WPF = path.join(ROOT, 'data', 'white-papers.json');
const wpapers = (fs.existsSync(WPF) ? JSON.parse(fs.readFileSync(WPF, 'utf8')).papers : []).filter((w) => fs.existsSync(path.join(ROOT, 'reports', w.dir, w.file + '.pdf')));
// Designed editions (owner, 22 Nov 2026: modernise every asset with the agreed themes): reports/designed/<ID>/meta.json and
// reports/designed/case-studies/index.json. Each PDF (and its cover thumb, when one exists) is published under dist/designed/.
const designed = { items: {}, cases: {} };
{ const D = path.join(ROOT, 'reports', 'designed');
  const add = (m, kind) => { if (!m || !m.pdf || !fs.existsSync(path.join(ROOT, m.pdf))) return; const id = m.item_id || m.id; if (!id) return;
    const e = { title: m.title || '', theme: m.theme || '', pages: m.pages || null, pdf: m.pdf, thumb: m.thumb && fs.existsSync(path.join(ROOT, m.thumb)) ? m.thumb : null, kind: m.kind || kind,
      href: 'designed/' + id + '/' + path.basename(m.pdf), mb: +(fs.statSync(path.join(ROOT, m.pdf)).size / 1048576).toFixed(1) };
    if (e.thumb) e.thumbHref = 'designed/' + id + '/' + path.basename(e.thumb);
    (kind === 'case' && !items.some((it) => it.id === id) ? designed.cases : designed.items)[id] = e; };
  if (fs.existsSync(D)) for (const d of fs.readdirSync(D)) { const mf = path.join(D, d, 'meta.json'); if (fs.existsSync(mf)) add(JSON.parse(fs.readFileSync(mf, 'utf8')), 'doc'); }
  const cf = path.join(D, 'case-studies', 'index.json');
  if (fs.existsSync(cf)) { const j = JSON.parse(fs.readFileSync(cf, 'utf8')); for (const m of (Array.isArray(j) ? j : j.built || j.items || j.studies || [])) add(m, 'case'); } }
const RVF = path.join(ROOT, 'data', 'image-review.json');
const review = fs.existsSync(RVF) ? JSON.parse(fs.readFileSync(RVF, 'utf8')).items : [];
// ---------- Reviewed vs not reviewed (owner, 29 Nov 2026) ----------
// "Any existing piece of content must be marked reviewed, whereas any new AI-generated content must be marked as not reviewed."
// Every asset the Hub renders gets `reviewed` (true/false) and `review_basis` (why), computed here and nowhere else.
// Reviewed = Bromic's own existing, published material. Everything made in this project with AI is not reviewed.
// Override: `reviewed: true` (and optionally `review_basis`) in an item's front matter or on a data record, or a key in
// data/review-overrides.json ("item:<id>", "image:<id>", "case:<id>", "paper:<id>", "trend:<id>", "guide:<id>", "retail:<id>",
// "kit:<id>", "course:<id>", "pm:<id>", "campaign:<id>", "tool:<id>", "video:<file>", "approval:<id>", "icons", "site:<url>").
const RVO_F = path.join(ROOT, 'data', 'review-overrides.json');
const RVO = fs.existsSync(RVO_F) ? (JSON.parse(fs.readFileSync(RVO_F, 'utf8')).overrides || {}) : {};
const RV_COUNT = {};
function flag(o, key, type, reviewed, basis) {
  const ov = typeof RVO[key] === 'boolean' ? RVO[key] : typeof o.reviewed === 'boolean' ? o.reviewed : null;
  if (ov !== null && ov !== reviewed) { o.reviewed = ov; o.review_basis = o.review_basis || (ov ? 'Marked reviewed by the owner' : 'Marked not reviewed by the owner'); }
  else { o.reviewed = reviewed; o.review_basis = basis; }
  const c = (RV_COUNT[type] ||= { reviewed: 0, not: 0 }); c[o.reviewed ? 'reviewed' : 'not']++;
  return o;
}
const AI = 'AI-generated draft';
const ITEM_KIND = { article: 'Articles', kb: 'Quick answers', blog: 'Blog rewrites', 'gated-guide': 'Guides', report: 'Reports', 'stats-page': 'Stats pages',
  'spec-kit': 'Spec kits', 'sales-kit': 'Sales kits', 'case-study': 'Case-study drafts', tool: 'Tool pages' };
for (const it of items) { flag(it, 'item:' + it.id, ITEM_KIND[it.type] || 'Other items', false, it.origin === 'web-search' ? 'AI-written case study from a web find' : AI); }
for (const m of Object.values(tr)) for (const t of Object.values(m)) flag(t, `item:${t.id}:${t.lang}`, 'Translations', false, 'Machine translation of an AI-generated draft');
for (const r of site) flag(r, 'site:' + r.url, 'bromic.com pages', true, r.kind === 'blog' ? 'Bromic published blog post' : 'Bromic published page');
for (const r of cs.records) {
  if (r.kind === 'web-find') flag(r, 'case:' + r.id, 'Case studies · found on the web', false, 'AI-compiled from a web find');
  else flag(r, 'case:' + r.id, r.kind === 'project' ? 'Case studies · Bromic gallery projects' : 'Case studies · Bromic published', true, r.kind === 'project' ? 'Bromic published gallery project' : 'Bromic published case study');
}
// Images: Bromic's own photography and publications are reviewed; generated, composited and third-party web finds are not.
const BROMIC_IMG = /^(bromic\.com|Bromic\b)/i;
for (const im of images) {
  const gen = /generated/i.test(im.status || '') || /generated|gemini|image model/i.test(im.source || '') || /^g-/.test(im.id);
  const third = im.status === 'third-party' || /^v-/.test(im.id);
  if (gen) flag(im, 'image:' + im.id, 'Images · generated', false, 'AI-generated image');
  else if (third) flag(im, 'image:' + im.id, 'Images · third-party', false, 'Third-party photo found on the web');
  else if (BROMIC_IMG.test(im.source || '')) flag(im, 'image:' + im.id, 'Images · Bromic', true, /^bromic\.com/i.test(im.source) ? 'Bromic website photography' : 'Bromic publication or asset library');
  else flag(im, 'image:' + im.id, 'Images · other', false, 'Source unclear');
}
for (const r of review) flag(r, 'approval:' + r.id, r.video ? 'Image Approvals · videos' : 'Image Approvals · images', false, r.video ? 'AI-made film' : 'AI-generated or composited image');
for (const w of wpapers) flag(w, 'paper:' + w.id, 'White papers', false, AI);
if (trends) for (const r of trends.reports) flag(r, 'trend:' + r.id, 'Trend reports 2027', false, AI);
for (const g of vguides) flag(g, 'guide:' + g.dir, 'Planning guides 2027', false, AI);
if (retail) for (const p of retail.pages || []) flag(p, 'retail:' + p.id, 'Retail one-pagers', false, AI);
if (webBench) flag(webBench, 'web:benchmark', 'Website benchmark', false, AI);
for (const k of retailKit) flag(k, 'kit:' + (k.id || k.title), 'Retail kit PDFs', false, 'AI-designed brochure');
for (const e of [...Object.entries(designed.items), ...Object.entries(designed.cases)]) flag(e[1], 'designed:' + e[0], 'Designed editions', false, 'AI-designed edition');
if (training) for (const t of training.tracks) for (const c of t.courses) flag(c, 'course:' + c.id, 'Training courses', false, 'AI-built training deck');
for (const x of pm) flag(x, 'pm:' + x.id, 'Product marketing frameworks', false, 'AI-drafted framework and playbook');
for (const x of campaigns) flag(x, 'campaign:' + x.id, 'Campaigns', false, 'AI-drafted campaign');
// Things the Hub lists by name rather than as records: the tools, the recess-kit films and the icon set.
const RV = { tool: {}, video: {}, icons: null };
for (const t of tools) RV.tool[t] = flag({}, 'tool:' + t, 'Calculators and tools', false, 'AI-built calculator');
const VID = fs.existsSync(path.join(ROOT, 'decks', 'video')) ? fs.readdirSync(path.join(ROOT, 'decks', 'video')).filter((x) => /-3D(-Reels|-Loop)?(-AU)?\.mp4$/.test(x)) : [];
for (const v of VID) RV.video[v] = flag({}, 'video:' + v, 'Films and Reels', false, 'AI-made film');
if (fs.existsSync(path.join(ROOT, 'decks', 'icons', 'icons.json'))) RV.icons = flag({}, 'icons', 'Icon set', false, 'AI-drawn icon set');
const IMG_TYPES = (t) => /^Images|^Image Approvals|^bromic\.com|^Case studies · Bromic/.test(t);
// Home's count: one per piece someone would read, play or hand on. Translations and designed editions are versions of an item, and a
// web find already written up as a CSW/CSP draft is counted once, as that draft.
const notReviewedPieces = Object.entries(RV_COUNT).filter(([t]) => !IMG_TYPES(t) && !['Translations', 'Designed editions', 'Case studies · found on the web'].includes(t)).reduce((n, [, c]) => n + c.not, 0)
  + cs.records.filter((r) => r.kind === 'web-find' && !r.reviewed && !r.case_study_item).length;
const reviewSummary = { byType: RV_COUNT, notReviewedPieces, notReviewedImages: Object.entries(RV_COUNT).filter(([t]) => /^Images|^Image Approvals/.test(t)).reduce((n, [, c]) => n + c.not, 0) };

const HUB = { built: new Date().toISOString(), commit, repo, regions, roles, langsAvailable: Object.fromEntries(Object.entries(tr).map(([l, m]) => [l, Object.keys(m).length])), matrix, assets, facts, images, usage, tools, site, cs, blogPlan, pm, campaigns, portfolio, retail, retailKit, webBench, webAsg, trends, vguides, wpapers, training, designed, review, rv: RV, reviewSummary, openQuestions: [...extraReviews, ...openQuestions], types: TYPES, items };

console.log('review  ' + Object.entries(RV_COUNT).map(([t, c]) => `${t} ${c.reviewed}/${c.reviewed + c.not}`).join(' · ') + ` · not reviewed pieces ${notReviewedPieces}`);
console.log(`items ${items.length} · tools ${tools.length} · images ${images.length} · site pages ${site.length} · errors ${errors.length} · warnings ${warn.length}`);
warn.forEach((w) => console.log('  warn  ' + w));
errors.forEach((e) => console.log('  ERROR ' + e));
if (CHECK) process.exit(errors.length ? 1 : 0);

// write dist
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
for (const f of ['index.html', 'styles.css', 'visuals.css', 'app.js', 'editor.js', 'prompter.js']) fs.copyFileSync(path.join(APP, 'src', f), path.join(DIST, f));
fs.cpSync(path.join(APP, 'src', 'fonts'), path.join(DIST, 'fonts'), { recursive: true });
// The BD Hub ships what its page loads. Left out (GitHub Pages refuses a site over 1 GB): apps/sales-hub/pipeline.js, the old one-file
// pipeline the page no longer loads (pipe/<market>.js replaced it; this build still reads it for the lead index), and the heater layouts'
// research JSON (layouts.js and layouts/*.jpg carry what the page shows; tools/build-layouts.mjs writes them).
const APPS_SKIP = [path.join(ROOT, 'apps', 'sales-hub', 'pipeline.js'), path.join(ROOT, 'apps', 'sales-hub', 'research', 'layouts')];
if (fs.existsSync(path.join(ROOT, 'apps'))) fs.cpSync(path.join(ROOT, 'apps'), path.join(DIST, 'apps'), { recursive: true, filter: (src) => !APPS_SKIP.includes(path.resolve(src)) });
// Sales training lives in the Sales Hub (owner, 7 Dec 2026): the course list goes to it as a script; the decks stay in dist/training.
if (training && fs.existsSync(path.join(DIST, 'apps', 'sales-hub'))) fs.writeFileSync(path.join(DIST, 'apps', 'sales-hub', 'training.js'), '// Generated by app/scripts/build.mjs from data/training.json.\nwindow.TRAIN = ' + JSON.stringify(training) + ';\n');
// The BD Hub's meeting prep and lead reports link to the Content Hub (owner, 11 Dec 2026): an index of what exists and its route,
// never the content itself. Case studies open at #/cases/<id>, retail one-pagers at #/retail/<id>, kits and guides at #/item/<id>.
if (fs.existsSync(path.join(DIST, 'apps', 'sales-hub'))) {
  const links = {
    cases: cs.records.map((r) => ({ id: r.id, t: r.title, loc: r.location || '', kind: r.kind, seg: (r.tags && r.tags.segment) || [], mk: (r.tags && r.tags.market) || [], prod: (r.tags && r.tags.product) || [], rv: !!r.reviewed })),
    retail: retail ? (retail.pages || []).map((p) => ({ id: p.id, t: p.title })) : [],
    kits: items.filter((it) => ['spec-kit', 'sales-kit', 'gated-guide'].includes(it.type)).map((it) => ({ id: it.id, t: it.title, type: it.type, aud: it.audience || [] })) };
  fs.writeFileSync(path.join(DIST, 'apps', 'sales-hub', 'content-links.js'), '// Generated by app/scripts/build.mjs: what the Content Hub holds, for the BD Hub to link to.\nwindow.HUBLINKS = ' + JSON.stringify(links) + ';\n');
}
// The Claude prompter (owner, 11 Dec 2026) reads its rules at run time: the hard rules, voice, schema, calculation model and product
// facts (prompter/context.json), and, for lead feedback and imports, a small index of the BD Hub's leads and cities (never the 39 MB file).
{
  const md = fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8'), sec = (h) => { const i = md.indexOf('\n## ' + h); if (i < 0) return ''; const j = md.indexOf('\n## ', i + 4); return md.slice(i + 1, j < 0 ? undefined : j).trim(); };
  const tpl = (f) => (fs.existsSync(path.join(ROOT, 'templates', f)) ? fs.readFileSync(path.join(ROOT, 'templates', f), 'utf8') : '');
  fs.mkdirSync(path.join(DIST, 'prompter'), { recursive: true });
  fs.writeFileSync(path.join(DIST, 'prompter', 'context.json'), JSON.stringify({ rules: [sec('Hard rules'), sec('Calculations'), sec('Voice and look'), sec('Reviewed vs not reviewed')].filter(Boolean).join('\n\n'),
    voice: tpl('bromic-voice.md'), schema: tpl('content-schema.md'), calc: tpl('calculation-model.md'), facts: facts, images: images.map((i) => [i.id, i.product || '', i.setting || '']).slice(0, 400) }));
  const pj = path.join(ROOT, 'apps', 'sales-hub', 'pipeline.js'), dj = path.join(ROOT, 'apps', 'sales-hub', 'data.js');
  if ((fs.existsSync(pj) || fs.existsSync(path.join(ROOT, 'apps', 'sales-hub', 'pipe'))) && fs.existsSync(path.join(DIST, 'apps', 'sales-hub'))) {
    const vm = await import('node:vm'), box = { window: {} }; vm.createContext(box);
    const pd = path.join(ROOT, 'apps', 'sales-hub', 'pipe');  // the BD Hub's per-market parts, when it has them; else the one pipeline.js
    try { if (fs.existsSync(dj)) vm.runInContext(fs.readFileSync(dj, 'utf8'), box);
      if (fs.existsSync(pd)) { for (const f of fs.readdirSync(pd).filter((x) => x.endsWith('.js') && x !== 'index.js')) vm.runInContext(fs.readFileSync(path.join(pd, f), 'utf8'), box); box.window.PIPE = { built: '', projects: Object.values(box.window.PIPE_PART || {}).flatMap((x) => (x && x.projects) || []) }; }
      if (!(box.window.PIPE && box.window.PIPE.projects.length)) vm.runInContext(fs.readFileSync(pj, 'utf8'), box); } catch (e) { warn.push('lead index: ' + e.message); }
    const P = box.window.PIPE, SH = box.window.SH;
    if (P) fs.writeFileSync(path.join(DIST, 'apps', 'sales-hub', 'lead-index.json'), JSON.stringify({ built: P.built, cities: ((SH && SH.cities) || []).map((c) => [c.id, c.city, c.m]),
      leads: P.projects.map((p) => [p.id, p.n, p.city, p.ph || '', p.open || '', (p.contacts || []).map((c) => c.name).filter(Boolean).slice(0, 12).join('; ')]) }));
  }
}
if (fs.existsSync(path.join(ROOT, 'decks', 'video'))) { fs.mkdirSync(path.join(DIST, 'decks', 'video'), { recursive: true }); for (const f of fs.readdirSync(path.join(ROOT, 'decks', 'video')).filter((x) => /-3D(-Reels|-Loop)?(-AU)?\.mp4$|-3D-poster\.jpg$/.test(x))) fs.copyFileSync(path.join(ROOT, 'decks', 'video', f), path.join(DIST, 'decks', 'video', f)); }  // the recess-kit film, playable on the Hub
if (fs.existsSync(path.join(ROOT, 'decks'))) { fs.mkdirSync(path.join(DIST, 'decks'), { recursive: true }); for (const f of fs.readdirSync(path.join(ROOT, 'decks')).filter((x) => /\.(pptx|jpg)$/.test(x))) fs.copyFileSync(path.join(ROOT, 'decks', f), path.join(DIST, 'decks', f));
  if (fs.existsSync(path.join(ROOT, 'decks', 'carousels'))) { fs.mkdirSync(path.join(DIST, 'decks', 'carousels'), { recursive: true }); for (const f of fs.readdirSync(path.join(ROOT, 'decks', 'carousels'))) fs.copyFileSync(path.join(ROOT, 'decks', 'carousels', f), path.join(DIST, 'decks', 'carousels', f)); } }
fs.mkdirSync(path.join(DIST, 'vendor'), { recursive: true });
fs.copyFileSync(path.join(APP, 'node_modules', 'marked', 'marked.min.js'), path.join(DIST, 'vendor', 'marked.min.js'));  // the editor's preview
// cache-busting: a new deploy always loads its own script, data and styles (GitHub Pages lets browsers cache for 10 minutes)
{ const v = (commit || 'dev') + '-' + Date.parse(HUB.built).toString(36);
  const ix = path.join(DIST, 'index.html');
  fs.writeFileSync(ix, fs.readFileSync(ix, 'utf8').replace(/(src|href)="(app\.js|data\.js|styles\.css|editor\.js|apps\/shared\/connectors\.js)"/g, `$1="$2?v=${v}"`)); }
// The approved set downloads as zips of at most ~80 MB each (GitHub Pages refuses files over 95 MB; owner approvals grew past it, 22 Nov 2026).
const ZIP_PARTS = (() => { const ok = (HUB.review || []).filter((r) => r.status === 'approved' && r.download && !r.video && fs.existsSync(path.join(ROOT, r.file)));
  const parts = []; let cur = [], sz = 0;
  for (const r of ok) { const b = fs.statSync(path.join(ROOT, r.file)).size; if (cur.length && sz + b > 80e6) { parts.push(cur); cur = []; sz = 0; } cur.push(r.file); sz += b; }
  if (cur.length) parts.push(cur); return parts; })();
HUB.approvedZips = ZIP_PARTS.map((p, i) => ({ href: `review/approved-${i + 1}.zip`, n: p.length }));
// Bromic icon library (decks/icons: icons.json, svg/, png/), published under dist/icons with one zip of everything.
const ICJ = path.join(ROOT, 'decks', 'icons', 'icons.json');
HUB.icons = fs.existsSync(ICJ) ? JSON.parse(fs.readFileSync(ICJ, 'utf8')).filter((i) => fs.existsSync(path.join(ROOT, 'decks', 'icons', 'svg', i.name + '.svg'))) : [];
// The same icons inline for the Hub's own chrome (tabs, cards, the Outdoor Room): the ink stroke follows the theme, the flame stays.
HUB.iconSvg = Object.fromEntries(HUB.icons.map((i) => [i.name, fs.readFileSync(path.join(ROOT, 'decks', 'icons', 'svg', i.name + '.svg'), 'utf8')
  .replace(/<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/#231F20/gi, 'currentColor').trim()]));
fs.writeFileSync(path.join(DIST, 'data.js'), 'window.HUB=' + JSON.stringify(HUB) + ';');
for (const [lang, m] of Object.entries(tr)) fs.writeFileSync(path.join(DIST, `data-${lang}.js`), `(window.HUB_TR=window.HUB_TR||{})[${JSON.stringify(lang)}]=` + JSON.stringify(m) + ';');
fs.cpSync(path.join(ROOT, 'images', 'library'), path.join(DIST, 'images', 'library'), { recursive: true });
for (const e of [...Object.entries(designed.items), ...Object.entries(designed.cases)]) { const o = path.join(DIST, 'designed', e[0]); fs.mkdirSync(o, { recursive: true }); fs.copyFileSync(path.join(ROOT, e[1].pdf), path.join(o, path.basename(e[1].pdf))); if (e[1].thumb) fs.copyFileSync(path.join(ROOT, e[1].thumb), path.join(o, path.basename(e[1].thumb))); }
if (training) { const o = path.join(DIST, 'training'); fs.mkdirSync(o, { recursive: true });
  for (const t of training.tracks) for (const c of t.courses) if (c.ready) for (const ext of ['.pptx', '.pdf', '-cover.jpg']) { const f = path.join(ROOT, 'decks', 'training', 'out', c.file + ext); if (fs.existsSync(f)) fs.copyFileSync(f, path.join(o, c.file + ext)); }
  for (const t of training.tracks) for (const c of t.courses) if (c.ready && c.slides) { const sd = path.join(ROOT, 'decks', 'training', 'out', 'slides', c.file); fs.cpSync(sd, path.join(o, 'slides', c.file), { recursive: true }); } }
if (HUB.icons.length) { const I = path.join(ROOT, 'decks', 'icons'), o = path.join(DIST, 'icons'); fs.mkdirSync(o, { recursive: true });
  for (const d of ['svg', 'png']) if (fs.existsSync(path.join(I, d))) fs.cpSync(path.join(I, d), path.join(o, d), { recursive: true });
  (await import('node:child_process')).execFileSync('python3', ['-c', 'import sys,zipfile,os\nz=zipfile.ZipFile(sys.argv[1],"w",zipfile.ZIP_DEFLATED)\nfor d in ("svg","png"):\n  p=os.path.join(sys.argv[2],d)\n  if os.path.isdir(p):\n    for r,_,fs in os.walk(p):\n      for f in fs: z.write(os.path.join(r,f),os.path.relpath(os.path.join(r,f),sys.argv[2]))\nz.write(os.path.join(sys.argv[2],"README.md"),"README.md")\nz.close()', path.join(o, 'Bromic-Icons.zip'), I]); }
for (const w of wpapers) {  // a white paper: its Letter page (paths rewritten for dist), images, cover and PDF
  const src = path.join(ROOT, 'reports', w.dir), out = path.join(DIST, w.dir);
  fs.mkdirSync(out, { recursive: true });
  if (fs.existsSync(path.join(src, 'letter.html'))) fs.writeFileSync(path.join(out, 'letter.html'), fs.readFileSync(path.join(src, 'letter.html'), 'utf8').replaceAll('../../../app/src/fonts/', '../../fonts/').replaceAll('../../../images/portfolio/', '../../images/portfolio/'));
  if (fs.existsSync(path.join(src, 'img'))) fs.cpSync(path.join(src, 'img'), path.join(out, 'img'), { recursive: true });
  for (const f of [w.file + '.pdf', w.cover]) if (fs.existsSync(path.join(src, f))) fs.copyFileSync(path.join(src, f), path.join(out, f));
}
for (const g of vguides) {  // the designed guide: both formats, images, cover and PDFs, with paths rewritten for dist
  const src = path.join(ROOT, 'reports', g.dir), out = path.join(DIST, g.dir);
  if (!fs.existsSync(path.join(src, 'index.html'))) continue;
  fs.mkdirSync(out, { recursive: true });
  for (const f of ['index.html', 'letter.html']) if (fs.existsSync(path.join(src, f)))
    fs.writeFileSync(path.join(out, f), fs.readFileSync(path.join(src, f), 'utf8').replaceAll('../../../app/src/fonts/', '../../fonts/').replaceAll('../../../images/portfolio/', '../../images/portfolio/'));
  fs.cpSync(path.join(src, 'img'), path.join(out, 'img'), { recursive: true, filter: (s) => !/_tmp/.test(s) });
  for (const f of fs.readdirSync(src).filter((x) => /^cover.*\.webp$|\.pdf$/.test(x))) fs.copyFileSync(path.join(src, f), path.join(out, f));
}
if (trends) for (const r of trends.reports) {  // each report: landscape and Letter pages, their images, covers and (when rendered) PDFs
  const src = path.join(ROOT, 'reports', 'trends-2027', r.id), out = path.join(DIST, 'trends-2027', r.id);
  if (!fs.existsSync(path.join(src, 'index.html'))) continue;
  fs.mkdirSync(out, { recursive: true });
  for (const f of ['index.html', 'letter.html']) if (fs.existsSync(path.join(src, f)))
    fs.writeFileSync(path.join(out, f), fs.readFileSync(path.join(src, f), 'utf8').replaceAll('../../../app/src/fonts/', '../../fonts/').replaceAll('../../../images/portfolio/', '../../images/portfolio/'));
  fs.cpSync(path.join(src, 'img'), path.join(out, 'img'), { recursive: true, filter: (s) => !/_tmp/.test(s) });
  for (const f of fs.readdirSync(src).filter((x) => /^cover.*\.webp$|\.pdf$/.test(x))) fs.copyFileSync(path.join(src, f), path.join(out, f));
}
if (retailKit.length) { const o = path.join(DIST, 'retail-kit'); fs.mkdirSync(o, { recursive: true }); for (const k of retailKit) for (const f of [k.pdf, k.thumb, k.alt && k.alt.pdf].filter(Boolean)) fs.copyFileSync(path.join(ROOT, f), path.join(o, path.basename(f))); }
if (fs.existsSync(path.join(ROOT, 'images', 'portfolio'))) fs.cpSync(path.join(ROOT, 'images', 'portfolio'), path.join(DIST, 'images', 'portfolio'), { recursive: true });
if (fs.existsSync(path.join(ROOT, 'images', 'campaigns'))) fs.cpSync(path.join(ROOT, 'images', 'campaigns'), path.join(DIST, 'images', 'campaigns'), { recursive: true });
if (fs.existsSync(path.join(ROOT, 'images', 'review'))) {
  fs.cpSync(path.join(ROOT, 'images', 'review'), path.join(DIST, 'images', 'review'), { recursive: true });
  // the approved set as one download (rebuilt at every publish, so it follows the approvals file)
  fs.mkdirSync(path.join(DIST, 'review'), { recursive: true });
  const { execFileSync } = await import('node:child_process');
  ZIP_PARTS.forEach((files, i) => execFileSync('python3', ['-c', 'import sys,zipfile,os\nz=zipfile.ZipFile(sys.argv[1],"w",zipfile.ZIP_STORED)\nfor f in sys.argv[2:]: z.write(f,os.path.basename(f))\nz.close()', path.join(DIST, 'review', `approved-${i + 1}.zip`), ...files.map((f) => path.join(ROOT, f))]));
}
if (fs.existsSync(path.join(ROOT, 'tools', '_shared'))) fs.cpSync(path.join(ROOT, 'tools', '_shared'), path.join(DIST, 'tools', '_shared'), { recursive: true });
for (const t of tools) fs.cpSync(path.join(ROOT, 'tools', t), path.join(DIST, 'tools', t), { recursive: true, filter: (s) => !/test\.mjs$|README\.md$|\.py$/.test(s) });
console.log('dist written → app/dist/index.html');

if (SINGLE) {
  const out = path.join(APP, 'dist-single');
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  let html = fs.readFileSync(path.join(APP, 'src', 'index.html'), 'utf8');
  html = html.replace('<link rel="stylesheet" href="styles.css">', `<style>${fs.readFileSync(path.join(APP, 'src', 'styles.css'), 'utf8')}</style>`)
    .replace('<script src="data.js"></script>', `<script>window.HUB=${JSON.stringify(HUB).replace(/<\/script/gi, '<\\/script')};</script>`)
    .replace('<script src="app.js"></script>', `<script>${fs.readFileSync(path.join(APP, 'src', 'app.js'), 'utf8')}</script>`);
  fs.writeFileSync(path.join(out, 'index.html'), html);
  fs.cpSync(path.join(DIST, 'images'), path.join(out, 'images'), { recursive: true });
  fs.cpSync(path.join(DIST, 'tools'), path.join(out, 'tools'), { recursive: true });
  console.log('single-file preview → app/dist-single/');
}
