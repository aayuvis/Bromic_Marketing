// BD Hub shared store (owner, 11 Dec 2026). Local first: every record a rep makes (tracker stage and next step, notes, activity,
// outcomes, assignments, saved views) is kept in this browser the moment it is made, then Sync merges it into one shared file,
// apps/sales-hub/state/bd-state.json, through the GitHub Contents API with the user's own token (the Content Hub's token, kept in
// the browser). Records merge by kind + id, the later `updated` wins; a sha conflict re-reads and retries. On start the Hub loads
// the published file and merges it. No token: Export JSON, or open an issue with the JSON.
//
// API (window.BDS):
//   get(kind, id)              → the record's data, or null
//   stamp(kind, id)            → when it was last changed (ISO), or ''
//   put(kind, id, data)        → stores data (replaces), stamps updated/by, marks it for sync; returns data
//   patch(kind, id, fields)    → merges fields into the record (creates it), as put
//   del(kind, id)              → removes it (a tombstone, so the removal syncs)
//   list(kind)                 → [{ id, data, updated, by }] for every live record of the kind
//   map(kind)                  → { id: data } for every live record of the kind
//   on(fn)                     → fn(kind, id) after any change, local or merged; returns an unsubscribe
//   sync()                     → Promise<{ ok, merged, pushed, reason }>; without a token resolves { ok: false, reason: 'token' }
//   loadPublished()            → Promise: merges the published state file
//   exportJSON() · openIssue() · importJSON(text)
//   pending() → records changed here and not yet synced · lastSync() · hasToken() · setToken(t, remember) · me() · setMe(name)
// Kinds in use: tracker (project id → { stage, next, due, note }), view (saved views: { name, hash }). Phase 2 adds activity,
// outcome, assign and its own kinds the same way; nothing here needs to change for a new kind.
(function () {
  const LK = 'bromic-bd-state-v1', OLD_TRACKER = 'bromic-sales-hub-tracker-v1', TOK = 'bromic-hub-gh', WHO = 'bromic-hub-who';
  const GHR = { owner: 'aayuvis', name: 'Bromic_Marketing', branch: 'claude/dreamy-euler-xxi5g7', path: 'apps/sales-hub/state/bd-state.json' };
  const PUB = 'state/bd-state.json';
  const ls = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } } };
  const now = () => new Date().toISOString();
  const K = (kind, id) => kind + ':' + id;
  // S.r: key → { k: kind, id, d: data, u: updated ISO, by, x: deleted }; S.dirty: key → 1 for records not yet synced.
  let S = { v: 1, r: {}, dirty: {}, synced: '', migrated: false };
  try { const j = JSON.parse(ls.get(LK) || 'null'); if (j && j.r) S = { ...S, ...j }; } catch (e) { /* fresh */ }
  const subs = new Set();
  const emit = (kind, id) => subs.forEach((f) => { try { f(kind, id); } catch (e) { /* a listener's own problem */ } });
  let saveT = 0;
  const save = () => { clearTimeout(saveT); saveT = setTimeout(() => ls.set(LK, JSON.stringify(S)), 0); };
  const jget = (k) => { try { return JSON.parse(ls.get(k) || sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const me = () => jget(WHO) || '';

  function put(kind, id, data) {
    const k = K(kind, id); S.r[k] = { k: kind, id: String(id), d: data, u: now(), by: me() }; S.dirty[k] = 1; save(); emit(kind, id); return data;
  }
  const stamp = (kind, id) => { const r = S.r[K(kind, id)]; return r && !r.x ? r.u : ''; };
  const get = (kind, id) => { const r = S.r[K(kind, id)]; return r && !r.x ? r.d : null; };
  const patch = (kind, id, f) => put(kind, id, { ...(get(kind, id) || {}), ...f });
  function del(kind, id) { const k = K(kind, id); if (!S.r[k]) return; S.r[k] = { k: kind, id: String(id), d: null, u: now(), by: me(), x: 1 }; S.dirty[k] = 1; save(); emit(kind, id); }
  const list = (kind) => Object.values(S.r).filter((r) => r.k === kind && !r.x).map((r) => ({ id: r.id, data: r.d, updated: r.u, by: r.by }));
  const map = (kind) => { const o = {}; for (const r of Object.values(S.r)) if (r.k === kind && !r.x) o[r.id] = r.d; return o; };

  // Merge records from the shared file: a remote record wins when it is newer than ours.
  function merge(recs, fromRemote) {
    let n = 0;
    for (const x of recs || []) {
      if (!x || !x.k || x.id == null) continue;
      const k = K(x.k, x.id), cur = S.r[k];
      if (!cur || (x.u || '') > (cur.u || '')) { S.r[k] = { k: x.k, id: String(x.id), d: x.d ?? null, u: x.u || now(), by: x.by || '', ...(x.x ? { x: 1 } : {}) }; if (fromRemote) delete S.dirty[k]; else S.dirty[k] = 1; n++; }
    }
    if (n) { save(); emit('*', null); }
    return n;
  }
  const doc = () => ({ version: 1, updated: now(), records: Object.values(S.r).sort((a, b) => (a.k + a.id).localeCompare(b.k + b.id)).map((r) => ({ k: r.k, id: r.id, d: r.d, u: r.u, ...(r.by ? { by: r.by } : {}), ...(r.x ? { x: 1 } : {}) })) });

  // The tracker used to live in its own key: move it in once, keeping the old key untouched.
  if (!S.migrated) {
    try { const old = JSON.parse(ls.get(OLD_TRACKER) || 'null'); if (old) for (const [id, v] of Object.entries(old)) if (!S.r[K('tracker', id)]) put('tracker', id, v); } catch (e) { /* nothing to move */ }
    S.migrated = true; save();
  }

  const loadPublished = () => fetch(PUB, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((j) => (j && j.records ? merge(j.records, true) : 0)).catch(() => 0);

  const b64 = (txt) => { const u = new TextEncoder().encode(txt); let bin = ''; for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(bin); };
  const unb64 = (c) => new TextDecoder().decode(Uint8Array.from(atob(String(c).replace(/\n/g, '')), (ch) => ch.charCodeAt(0)));
  const token = () => jget(TOK);
  async function sync() {
    const tok = token(); if (!tok) return { ok: false, reason: 'token' };
    const api = `https://api.github.com/repos/${GHR.owner}/${GHR.name}/contents/${GHR.path}`, h = { Authorization: `Bearer ${tok}`, Accept: 'application/vnd.github+json' };
    const sent = Object.keys(S.dirty).length;
    for (let tries = 0; tries < 4; tries++) {
      const g = await fetch(`${api}?ref=${encodeURIComponent(GHR.branch)}&t=${Date.now()}`, { headers: h, cache: 'no-store' });
      let sha, merged = 0;
      if (g.ok) {
        const cur = await g.json(); sha = cur.sha;
        let txt = cur.content ? unb64(cur.content) : '';
        if (!txt && cur.download_url) txt = await (await fetch(`${api}?ref=${encodeURIComponent(GHR.branch)}`, { headers: { ...h, Accept: 'application/vnd.github.raw' } })).text();
        try { const j = JSON.parse(txt || '{}'); merged = merge(j.records || [], true); } catch (e) { /* an unreadable file is replaced */ }
      } else if (g.status !== 404) return { ok: false, reason: 'GitHub said ' + g.status };
      if (!Object.keys(S.dirty).length) { S.synced = now(); save(); return { ok: true, merged, pushed: 0 }; }
      const p = await fetch(api, { method: 'PUT', headers: { ...h, 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: `BD Hub: sync ${sent} change${sent === 1 ? '' : 's'}${me() ? ' from ' + me() : ''}`, content: b64(JSON.stringify(doc(), null, 1) + '\n'), branch: GHR.branch, ...(sha ? { sha } : {}) }) });
      if (p.ok) { S.dirty = {}; S.synced = now(); save(); emit('*', null); return { ok: true, merged, pushed: sent }; }
      if (p.status !== 409 && p.status !== 422) return { ok: false, reason: 'GitHub said ' + p.status };
      await new Promise((r) => setTimeout(r, 400 + tries * 600)); // someone synced in between: read their file and merge again
    }
    return { ok: false, reason: 'the file kept changing; try again' };
  }
  const json = () => JSON.stringify(doc(), null, 1) + '\n';
  function exportJSON() {
    const b = new Blob([json()], { type: 'application/json' }), u = URL.createObjectURL(b), a = document.createElement('a');
    a.href = u; a.download = 'bd-state-' + now().slice(0, 10) + '.json'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1500);
  }
  function openIssue() {
    try { navigator.clipboard && navigator.clipboard.writeText(json()); } catch (e) { /* no clipboard */ }
    window.open(`https://github.com/${GHR.owner}/${GHR.name}/issues/new?labels=edit&title=${encodeURIComponent('[BD state] ' + Object.keys(S.dirty).length + ' changes' + (me() ? ' from ' + me() : ''))}&body=${encodeURIComponent('Merge this into apps/sales-hub/state/bd-state.json (by kind and id, the later `u` wins). The JSON is on the clipboard: paste it below.\n\n')}`, '_blank', 'noopener');
  }
  const importJSON = (text) => { const j = JSON.parse(text); return merge(j.records || [], false); };
  const setToken = (t, remember) => { const v = JSON.stringify(String(t || '').trim()); try { (remember ? localStorage : sessionStorage).setItem(TOK, v); } catch (e) { /* not kept */ } };
  const setMe = (n) => { try { localStorage.setItem(WHO, JSON.stringify(String(n || '').trim())); } catch (e) { /* not kept */ } };

  window.BDS = { get, stamp, put, patch, del, list, map, on: (f) => { subs.add(f); return () => subs.delete(f); }, sync, loadPublished, exportJSON, openIssue, importJSON,
    pending: () => Object.keys(S.dirty).length, lastSync: () => S.synced, hasToken: () => !!token(), setToken, me, setMe, repo: GHR };
})();
