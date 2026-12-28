/* Family lists: codes, encryption, chore rules and syncing. No screens here. */
(function (root) {
  const L = root.Logic || require('./logic.js');
  const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', te = new TextEncoder(), td = new TextDecoder(), COLORS = 8;
  const rnd = n => crypto.getRandomValues(new Uint8Array(n)), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  const uid = p => p + hex(rnd(9));
  const b64 = u => { let s = ''; for (const x of u) s += String.fromCharCode(x); return btoa(s); }, un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  /* Invite code: 16 characters, 80 random bits. Forgives lowercase, spaces and look-alike letters. */
  const newCode = () => [...rnd(16)].map(x => ABC[x & 31]).join('');
  const showCode = c => c.match(/.{4}/g).join('-');
  function readCode(t) {
    const clean = x => x.toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'), ok = x => /^[0-9A-HJKMNP-TV-Z]{16}$/.test(x);
    const m = String(t).match(/\b[0-9A-Za-z]{4}(?:-[0-9A-Za-z]{4}){3}\b/), c = clean(m ? m[0] : String(t)); return ok(c) ? c : null;
  }
  /* Two codes, one family. The kid code is worked out from the grown-up code, never the other way round.
     Both open the same lists, but they carry different tokens, and the server decides what each may change. */
  const hkdf = (code, info, bits) => crypto.subtle.importKey('raw', te.encode(code), 'HKDF', false, ['deriveBits']).then(k => crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: te.encode('reset-family-v1'), info: te.encode(info) }, k, bits));
  const kidCode = async code => [...new Uint8Array(await hkdf(code, 'kid-code', 128))].map(x => ABC[x & 31]).join('');
  async function derive(code, role = 'adult') {
    const kid = role === 'kid' ? code : await kidCode(code), kidToken = hex(await hkdf(kid, 'token', 256));
    return { id: hex(await hkdf(kid, 'id', 128)), key: await crypto.subtle.importKey('raw', await hkdf(kid, 'key', 256), 'AES-GCM', false, ['encrypt', 'decrypt']), token: role === 'kid' ? kidToken : hex(await hkdf(code, 'adult-token', 256)), kid, kidToken };
  }
  /* Same rule as the server. Kids tick, thank, shop and post. They cannot change or remove anything else. */
  const kidMay = (id, gone, here) => gone ? 'dt'.includes(id[0]) : 'dts'.includes(id[0]) || ('nm'.includes(id[0]) && !here);
  const pinHash = async (pin, salt) => hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('reset-pin:' + salt), iterations: 100000 }, await crypto.subtle.importKey('raw', te.encode(pin), 'PBKDF2', false, ['deriveBits']), 256));
  async function seal(key, id, v) { const iv = rnd(12), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode(id) }, key, te.encode(JSON.stringify(v)))), o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); return b64(o); }
  async function unseal(key, id, s) { const o = un64(s); return JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: o.slice(0, 12), additionalData: te.encode(id) }, key, o.slice(12)))); }

  /* Other phones write these, so every field is checked before use. */
  const isKey = k => /^\d{4}-\d\d-\d\d$/.test(k), isId = i => /^[a-z][0-9a-z]{1,39}$/.test(i), str = (x, n) => typeof x === 'string' ? x.trim().slice(0, n) : '', num = x => Number.isFinite(x) ? x : 0;
  function clean(id, v) {
    if (!isId(id) || !v || typeof v !== 'object' || v.t !== id[0]) return null;
    if (v.t === 'f') return { t: 'f', name: str(v.name, 40) || 'Our family', goal: Math.min(200, Math.max(0, Math.round(num(v.goal)))), reward: str(v.reward, 60), ...(v.pin && /^[0-9a-f]{64}$/.test(v.pin.h) && /^[0-9a-f]{16}$/.test(v.pin.s) ? { pin: { h: v.pin.h, s: v.pin.s } } : {}) };
    if (v.t === 'm') return str(v.name, 30) ? { t: 'm', name: str(v.name, 30), color: Math.abs(Math.round(num(v.color))) % COLORS, ...(v.kid === true ? { kid: true } : {}) } : null;
    if (v.t === 'c') { const days = Array.isArray(v.days) ? L.ALL.filter(d => v.days.includes(d)) : []; return str(v.title, 80) && (days.length ? isKey(v.from) : isKey(v.date)) ? { t: 'c', title: str(v.title, 80), days, ...(days.length ? { from: v.from } : { date: v.date }), time: /^([01]\d|2[0-3]):[0-5]\d$/.test(v.time) ? v.time : '', who: Array.isArray(v.who) ? [...new Set(v.who.filter(isId))].slice(0, 20) : [] } : null; }
    if (v.t === 'd') return isId(v.c) && isKey(v.k) ? { t: 'd', c: v.c, k: v.k, by: isId(v.by) ? v.by : '', ts: num(v.ts) } : null;
    if (v.t === 't') return isId(v.c) && isKey(v.k) && isId(v.by) ? { t: 't', c: v.c, k: v.k, by: v.by } : null;
    if (v.t === 'n') return str(v.text, 280) ? { t: 'n', text: str(v.text, 280), by: isId(v.by) ? v.by : '', ts: num(v.ts) } : null;
    if (v.t === 's') return str(v.text, 60) ? { t: 's', text: str(v.text, 60), by: isId(v.by) ? v.by : '', ts: num(v.ts), done: num(v.done) } : null;
    return null;
  }

  /* Reading the lists */
  const all = (items, t) => Object.entries(items).filter(([, v]) => v.t === t).map(([id, v]) => ({ id, ...v }));
  const members = items => all(items, 'm').sort((a, b) => a.name.localeCompare(b.name) || (a.id < b.id ? -1 : 1));
  /* Two phones can tick the same chore while offline. The first tick counts, once. */
  const doneFor = (items, c, k) => all(items, 'd').filter(d => d.c === c.id && (c.days.length ? d.k === k : true)).sort((a, b) => a.ts - b.ts || (a.id < b.id ? -1 : 1))[0] || null;
  function turn(c, k, live) {
    const who = c.who.filter(w => live.includes(w)); if (who.length < 2) return who[0] || '';
    if (!c.days.length) return who[0];
    const n = Math.max(0, L.diffDays(c.from, k)), hits = Math.floor(n / 7) * c.days.length + [...Array(n % 7)].filter((_, i) => c.days.includes(L.wd(L.addDays(c.from, i)))).length;
    return who[hits % who.length];
  }
  function choresFor(items, k, today) {
    const live = members(items).map(m => m.id), out = [];
    for (const c of all(items, 'c')) {
      const done = doneFor(items, c, k), late = !c.days.length && c.date < k && k === today && !done;
      if (c.days.length ? (k >= c.from && c.days.includes(L.wd(k))) : ((done ? done.k === k : c.date === k) || late)) out.push({ ...c, k: c.days.length ? k : (done ? done.k : k), who: c.who, on: turn(c, k, live), done, late, thanks: done ? [...new Set(all(items, 't').filter(t => t.c === c.id && t.k === done.k && live.includes(t.by)).map(t => t.by))] : [] });
    }
    return out.sort((a, b) => (a.time || '99') < (b.time || '99') ? -1 : (a.time || '99') > (b.time || '99') ? 1 : a.title.localeCompare(b.title));
  }
  const weekDone = (items, today) => { const w = L.weekStart(today), end = L.addDays(w, 6); return new Set(all(items, 'd').filter(d => d.k >= w && d.k <= end).map(d => d.c + d.k)).size; };
  /* "Mia: dishes every Tue at 6pm", "Trash on Monday for Sam", "Dishes daily, take turns" */
  function parseChore(text, items, today) {
    let t = ' ' + String(text).trim() + ' ', who = []; const ms = members(items).sort((a, b) => b.name.length - a.name.length), re = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (/[\s,]+(?:we )?(?:take|taking) turns?\s/i.test(t)) { t = t.replace(/[\s,]+(?:we )?(?:take|taking) turns?\s/i, ' '); who = members(items).map(m => m.id); }
    else for (const m of ms) { const n = re(m.name), a = new RegExp(`^\\s+${n}(?:\\s*[:,]|\\s+does|\\s+to)?\\s+(?=\\S)`, 'i'), b = new RegExp(`\\s(?:for |@)${n}(?=[\\s,.])`, 'i'); if (a.test(t) || b.test(t)) { t = (a.test(t) ? t.replace(a, ' ') : t.replace(b, ' ')); who = [m.id]; break; } }
    const p = L.parseTask(t, today); if (!p) return null;
    return { t: 'c', title: p.title, days: p.days, ...(p.days.length ? { from: today } : { date: p.date }), time: p.time || '', who };
  }

  /* One family on this phone. Changes apply at once, wait in `out`, and are sent when there is a connection. */
  function open({ url, storage, storeKey, onChange = () => {}, net = (...a) => fetch(...a) }) {
    const blank = () => ({ v: 1, code: '', role: 'adult', me: '', seq: 0, items: {}, out: {}, gone: false, pruned: '', old: '' }), keys = {};
    let st = blank(), busy = null, status = 'ok';
    try { const r = JSON.parse(storage.getItem(storeKey)); if (r && r.v === 1 && readCode(r.code) === r.code) { st = { ...blank(), code: r.code, role: r.role === 'kid' ? 'kid' : 'adult', me: isId(r.me) ? r.me : '', seq: Number.isInteger(r.seq) ? r.seq : 0, gone: r.gone === true, pruned: str(r.pruned, 10), old: readCode(r.old || '') || '' }; for (const [id, v] of Object.entries(r.items || {})) { const c = clean(id, v); if (c) st.items[id] = c; } for (const [id, v] of Object.entries(r.out || {})) { const c = v === null ? null : clean(id, v); if (isId(id) && (v === null || c)) st.out[id] = c; } } } catch (_) {}
    const save = () => { try { if (st.code) storage.setItem(storeKey, JSON.stringify(st)); else storage.removeItem(storeKey); } catch (_) { status = 'full'; } };
    const keyed = async (code, role = st.role) => keys[role + code] || (keys[role + code] = await derive(code, role));
    async function call(code, method, body, role) { const k = await keyed(code, role), r = await net(`${url}/family/${k.id}`, { method, headers: { Authorization: 'Bearer ' + k.token, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body), ...(AbortSignal.timeout ? { signal: AbortSignal.timeout(15000) } : {}) }); if (!r.ok) throw Object.assign(new Error('family ' + r.status), { status: r.status }); return r.json(); }
    const put = (id, v) => { const c = v === null ? null : clean(id, v); if ((v !== null && !c) || (st.role === 'kid' && !kidMay(id, c === null, id in st.items && !(id in st.out)))) return; st.out[id] = c; if (c) st.items[id] = c; else delete st.items[id]; save(); };
    async function push(code, list, since, role) { const k = await keyed(code, role); return call(code, 'PUT', { since, put: await Promise.all(list.map(async ([id, v]) => ({ id, blob: v === null ? null : await seal(k.key, id, v) }))) }, role); }
    async function take(code, r, items, skip, role) { const k = await keyed(code, role); for (const x of r.items) { if (x.id in skip) continue; let v = null; if (x.blob) try { v = clean(x.id, await unseal(k.key, x.id, x.blob)); } catch (_) {} if (v) items[x.id] = v; else delete items[x.id]; } }
    async function run() {
      if (!st.code || st.gone) return;
      const code = st.code, before = JSON.stringify(st.items), was = status;
      try {
        if (st.old) { await call(st.old, 'DELETE', null, 'adult').catch(e => { if (e.status !== 404) throw e; }); st.old = ''; save(); }
        let more = true;
        while (more && st.code === code) {
          const list = Object.entries(st.out).slice(0, 200), r = await push(code, list, st.seq); if (st.code !== code) return;
          for (const [id, v] of list) if (st.out[id] === v) delete st.out[id];
          const items = r.full ? {} : { ...st.items }; await take(code, r, items, st.out); if (st.code !== code) return;
          for (const [id, v] of Object.entries(st.out)) if (v) items[id] = v; else delete items[id];
          st.items = items; st.seq = r.seq; more = Object.keys(st.out).length > 0; save();
        }
        status = 'ok';
      } catch (e) { if (st.code !== code) return; if (e.status === 404) { st.gone = true; save(); } if (e.status === 403) { st.out = {}; st.seq = 0; save(); } status = e.status === 507 ? 'full' : 'offline'; }
      if (before !== JSON.stringify(st.items) || was !== status || st.gone) onChange();
    }
    const sync = () => busy || (busy = run().finally(() => { busy = null; }));
    const settle = async () => { while (busy) await busy; await sync(); if (status !== 'ok' || st.gone) throw Object.assign(new Error('sync'), { gone: st.gone }); };
    return {
      get st() { return st; }, get status() { return status; }, get waiting() { return Object.keys(st.out).length; }, sync,
      put(id, v) { put(id, v); sync(); return id; },
      add(v) { const id = uid(v.t); this.put(id, v); return id; },
      async start(name, me, color) { const code = newCode(); await call(code, 'POST', { kid: (await keyed(code, 'adult')).kidToken }, 'adult'); st = { ...blank(), code, me: uid('m') }; put('f0', { t: 'f', name, goal: 0, reward: '' }); put(st.me, { t: 'm', name: me, color }); await sync(); },
      /* Tries the code as a kid code first, then as a grown-up code. */
      async join(code, young) {
        for (const role of ['kid', 'adult']) {
          const items = {}; let r; try { r = await push(code, [], 0, role); } catch (e) { if (e.status === 404 && role === 'kid') continue; throw e; }
          if (role === 'adult' && young) throw Object.assign(new Error('grown-up code'), { status: 'young' });
          await take(code, r, items, {}, role); st = { ...blank(), code, role, seq: r.seq, items }; save(); return role;
        }
      },
      restore(code, me, role) { if (readCode(code) !== code || (st.code === code && !st.gone)) return; st = { ...blank(), code, role: role === 'kid' ? 'kid' : 'adult', me: isId(me) ? me : '' }; save(); sync(); },
      kidCode: () => keyed(st.code).then(k => k.kid), get kid() { return !!st.code && st.role === 'kid'; },
      beMe(id) { st.me = id; save(); }, addMe(name, color) { st.me = uid('m'); this.put(st.me, { t: 'm', name, color, ...(st.role === 'kid' ? { kid: true } : {}) }); },
      tick(c, on) { if (on) { this.add({ t: 'd', c: c.id, k: c.k, by: c.on || st.me, ts: Date.now() }); return; } for (const x of [...all(st.items, 'd'), ...all(st.items, 't')]) if (x.c === c.id && (!c.days.length || x.k === c.k)) put(x.id, null); sync(); },
      dropChore(id) { for (const x of [...all(st.items, 'd'), ...all(st.items, 't')]) if (x.c === id) put(x.id, null); this.put(id, null); },
      prune(today) { if (!st.code || st.role === 'kid' || st.pruned === today) return; st.pruned = today; const old = L.addDays(today, -45); for (const x of [...all(st.items, 'd'), ...all(st.items, 't')]) if (x.k < old) { const c = st.items[x.c]; if (c && !c.days.length && x.t === 'd') put(x.c, null); put(x.id, null); } for (const x of all(st.items, 's')) if (x.done && Date.now() - x.done > 7 * L.DAY) put(x.id, null); save(); },
      /* Removing someone for real means a new code: the old one stops working for everybody. */
      async renew(drop) { await settle(); const old = st.code, code = newCode(), items = { ...st.items }; if (drop) delete items[drop]; await call(code, 'POST', { kid: (await keyed(code, 'adult')).kidToken }); let seq = 0; try { const l = Object.entries(items); for (let i = 0; i < l.length; i += 200) seq = (await push(code, l.slice(i, i + 200), 0)).seq; } catch (e) { await call(code, 'DELETE').catch(() => {}); throw e; } st = { ...st, code, items, seq, out: {}, old }; save(); await sync(); },
      async leave() { if (st.code && !st.gone) await sync(); const code = st.code, me = st.me; if (code && me && !st.gone && st.role !== 'kid') await push(code, [[me, null]], 0).catch(() => {}); st = blank(); save(); },
      async destroy() { await call(st.code, 'DELETE'); st = blank(); save(); },
      forget() { st = blank(); save(); }
    };
  }
  const api = { COLORS, uid, rnd, hex, b64, un64, kidCode, kidMay, pinHash, newCode, showCode, readCode, derive, seal, unseal, clean, all, members, turn, choresFor, weekDone, parseChore, open };
  root.Family = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
