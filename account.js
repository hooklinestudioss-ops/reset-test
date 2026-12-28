/* Accounts. Everything is encrypted on the phone with a random key. That key is locked twice:
   once with the password and once with a recovery code. The server never sees any of the three. */
(function (root) {
  const F = root.Family || require('./family.js'), { hex, b64, un64, rnd } = F, te = new TextEncoder(), td = new TextDecoder(), sub = crypto.subtle;
  const cleanUser = u => String(u).trim().toLowerCase(), okUser = u => /^[a-z0-9_.]{3,24}$/.test(u);
  const EASY = ['password', 'password1', 'password123', '12345678', '123456789', '1234567890', 'qwertyui', 'qwerty123', '11111111', '00000000', 'iloveyou', 'abcdefgh', 'abcd1234', 'letmein1'];
  function passError(p, user) { return p.length < 8 ? 'Use at least 8 characters.' : EASY.includes(p.toLowerCase()) || p.toLowerCase() === user || /^(.)\1+$/.test(p) ? 'That password is too easy to guess.' : ''; }
  async function split(secret) { const k = await sub.importKey('raw', secret, 'HKDF', false, ['deriveBits']), d = i => sub.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: te.encode('reset-account-v1'), info: te.encode(i) }, k, 256); return { auth: hex(await d('auth')), wrap: await sub.importKey('raw', await d('wrap'), 'AES-GCM', false, ['encrypt', 'decrypt']) }; }
  const fromPass = async (user, pass) => split(await sub.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('reset-account-v1:' + user), iterations: 600000 }, await sub.importKey('raw', te.encode(pass.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']), 256));
  const fromCode = (user, code) => split(te.encode(`recovery:${user}:${code}`));
  const idOf = async user => hex(await sub.digest('SHA-256', te.encode('reset-account-id:' + user))).slice(0, 32);
  async function lock(key, bytes) { const iv = rnd(12), c = new Uint8Array(await sub.encrypt({ name: 'AES-GCM', iv }, key, bytes)), o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); return b64(o); }
  const unlock = async (key, s) => { const o = un64(s); return new Uint8Array(await sub.decrypt({ name: 'AES-GCM', iv: o.slice(0, 12) }, key, o.slice(12))); };
  const pipe = async (bytes, t) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(t)).arrayBuffer());
  const dataKey = raw => sub.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  async function pack(raw, v) { const j = te.encode(JSON.stringify(v)), z = typeof CompressionStream !== 'undefined', d = z ? await pipe(j, new CompressionStream('gzip')) : j, o = new Uint8Array(d.length + 1); o[0] = z ? 1 : 0; o.set(d, 1); return lock(await dataKey(raw), o); }
  async function unpack(raw, s) { const o = await unlock(await dataKey(raw), s), d = o.slice(1); return JSON.parse(td.decode(o[0] ? await pipe(d, new DecompressionStream('gzip')) : d)); }

  /* Two phones on one account. Keeps what each side changed since they last agreed. If both changed the same thing, this phone wins. */
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), obj = x => !!x && typeof x === 'object' && !Array.isArray(x), kid = x => obj(x) ? x.id ?? x.ts ?? x.date : undefined;
  function merge(b, m, t) {
    if (same(m, t) || same(b, t)) return m; if (same(b, m) || m === undefined) return t; if (t === undefined) return m;
    if (Array.isArray(m) && Array.isArray(t) && [...m, ...t].every(x => kid(x) !== undefined)) { const at = (l, k) => Array.isArray(l) ? l.find(x => kid(x) === k) : undefined; return [...new Set([...t, ...m].map(kid))].map(k => merge(at(b, k), at(m, k), at(t, k))).filter(x => x !== undefined); }
    if (obj(m) && obj(t)) { const o = {}; for (const k of new Set([...Object.keys(t), ...Object.keys(m)])) { if (k === '__proto__') continue; const v = merge(obj(b) ? b[k] : undefined, m[k], t[k]); if (v !== undefined) o[k] = v; } return o; }
    return m;
  }

  function open({ url, storage, storeKey, get, set, onChange = () => {}, net = (...a) => fetch(...a) }) {
    const blank = () => ({ v: 1, user: '', session: '', key: '', rev: 0, dirty: false, out: false }); let st = blank(), base = {}, status = 'ok', busy = null, edits = 0, wait;
    try { const r = JSON.parse(storage.getItem(storeKey)); if (r && r.v === 1 && okUser(r.user) && r.key) { st = { ...blank(), ...r }; base = JSON.parse(storage.getItem(storeKey + '.base')) || {}; } } catch (_) {}
    const save = b => { try { if (!st.user) { storage.removeItem(storeKey); storage.removeItem(storeKey + '.base'); return; } storage.setItem(storeKey, JSON.stringify(st)); if (b) storage.setItem(storeKey + '.base', JSON.stringify(b)); } catch (_) {} };
    async function call(user, body) { const r = await net(`${url}/account/${await idOf(user)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), ...(AbortSignal.timeout ? { signal: AbortSignal.timeout(20000) } : {}) }), d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error('account ' + r.status), { status: r.status, body: d }); return d; }
    const locks = async (user, pass, raw) => { const p = await fromPass(user, pass), code = F.newCode(), c = await fromCode(user, code); return { code, auth: p.auth, wrapped: await lock(p.wrap, raw), recAuth: c.auth, recWrapped: await lock(c.wrap, raw) }; };
    const begin = (user, session, raw, rev, now) => { st = { ...blank(), user, session, key: b64(raw), rev }; base = now; status = 'ok'; save(base); };
    async function meet(r) { const theirs = await unpack(un64(st.key), r.blob), mine = get(), next = merge(base, mine, theirs); base = theirs; st.rev = r.rev; st.dirty = !same(next, theirs); if (!same(next, mine)) set(next); save(base); }
    async function run() {
      const me = st.user, was = status;
      try {
        for (let i = 0; i < 5 && st.session; i++) {
          if (!st.dirty) { const r = await call(me, { op: 'load', session: st.session, rev: st.rev }); if (st.user !== me) return; if (r.blob) await meet(r); if (!st.dirty) break; }
          const n = edits, now = get();
          try { const r = await call(me, { op: 'save', session: st.session, rev: st.rev, blob: await pack(un64(st.key), now) }); if (st.user !== me) return; base = JSON.parse(JSON.stringify(now)); st.rev = r.rev; st.dirty = edits !== n; save(base); if (!st.dirty) break; }
          catch (e) { if (e.status !== 409) throw e; if (st.user !== me) return; await meet(e.body); }
        }
        status = 'ok';
      } catch (e) { if (st.user !== me) return; if (e.status === 401) { st.out = true; save(); } status = e.status === 401 ? 'signin' : [400, 413].includes(e.status) ? 'full' : 'offline'; }
      if (was !== status) onChange();
    }
    const sync = () => !st.user || st.out ? Promise.resolve() : busy || (busy = run().finally(() => { busy = null; }));
    return {
      get on() { return !!st.user; }, get user() { return st.user; }, get status() { return st.out ? 'signin' : status; }, get waiting() { return st.dirty; }, sync,
      touch() { if (!st.user) return; edits++; if (!st.dirty) { st.dirty = true; save(); } clearTimeout(wait); wait = setTimeout(sync, 2500); },
      async create(user, pass) { const raw = rnd(32), { code, ...l } = await locks(user, pass, raw), now = JSON.parse(JSON.stringify(get())), r = await call(user, { op: 'create', ...l, blob: await pack(raw, now) }); begin(user, r.session, raw, r.rev, now); return code; },
      async login(user, pass) { const p = await fromPass(user, pass), r = await call(user, { op: 'login', auth: p.auth }), raw = await unlock(p.wrap, r.wrapped), d = await unpack(raw, r.blob); begin(user, r.session, raw, r.rev, d); set(d); },
      async recover(user, code, pass) { const c = await fromCode(user, code), a = await call(user, { op: 'recover', auth: c.auth }), raw = await unlock(c.wrap, a.wrapped), { code: next, auth, ...l } = await locks(user, pass, raw), r = await call(user, { op: 'reset', ...l, auth: c.auth, newAuth: auth }), d = await unpack(raw, r.blob); begin(user, r.session, raw, r.rev, d); set(d); return next; },
      async password(old, pass) { const p = await fromPass(st.user, old), { code, auth, ...l } = await locks(st.user, pass, un64(st.key)); await call(st.user, { op: 'password', session: st.session, ...l, auth: p.auth, newAuth: auth }); return code; },
      /* Sends anything unsaved first, and refuses to sign out if that fails. */
      async signOut(force) { if (!force && !st.out) { await (busy || 0); await sync(); if (st.dirty || status !== 'ok') throw Object.assign(new Error('unsaved'), { status: 'unsaved' }); } const { user, session, out } = st; if (!out) await call(user, { op: 'logout', session }).catch(() => {}); clearTimeout(wait); st = blank(); base = {}; save(); },
      async destroy(pass) { const p = await fromPass(st.user, pass); await call(st.user, { op: 'delete', session: st.session, auth: p.auth }); clearTimeout(wait); st = blank(); base = {}; save(); }
    };
  }
  const api = { cleanUser, okUser, passError, merge, pack, unpack, idOf, open };
  root.Account = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
