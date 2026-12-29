/* Reminders: a notification when each thing on the list is due.
   The words stay on the phone, in a small cache the background worker reads. The server only gets the times. */
(function (root) {
  'use strict';
  const DAYS = 14, STORE = 'reminders-v1', ITEM = 'reminders.json', KEY = 'reset.push.v1';
  /* Everything still to come in the next two weeks. After-midnight tasks belong to the day before, as they do in the app. */
  function upcoming(L, s, now) {
    const out = [], first = L.todayOf(s, now);
    for (let i = 0; i < DAYS; i++) {
      const k = L.addDays(first, i), done = (s.days[k] || {}).done || {};
      for (const t of L.tasksFor(s, k)) {
        if (done[t.id]) continue; const at = L.dueAt(s, k, t);
        if (at > now) out.push({ at, id: `${k}.${t.id}`, title: t.title });
      }
    }
    return out.sort((a, b) => a.at - b.at).slice(0, 400);
  }
  function open({ url, storage, get, L, nav = navigator, win = window }) {
    let st = {}, timer = 0, sent = ''; try { st = JSON.parse(storage.getItem(KEY)) || {}; } catch (_) {}
    const keep = () => { try { storage.setItem(KEY, JSON.stringify(st)); } catch (_) {} };
    const ios = /iPhone|iPad|iPod/i.test(nav.userAgent) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1), home = () => nav.standalone === true || win.matchMedia('(display-mode: standalone)').matches;
    const able = 'serviceWorker' in nav && 'PushManager' in win && 'Notification' in win;
    /* on, ask, blocked, install (iPhones only allow this from the home screen), none */
    const state = () => ios && !home() ? 'install' : !able ? 'none' : win.Notification.permission === 'denied' ? 'blocked' : st.on && win.Notification.permission === 'granted' ? 'on' : 'ask';
    const post = b => fetch(url + '/push', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b), keepalive: true }).then(r => { if (!r.ok) throw new Error('push ' + r.status); return r.json(); });
    const ready = () => Promise.race([nav.serviceWorker.ready, new Promise((_, no) => setTimeout(() => no(new Error('worker')), 10000))]);
    const write = async list => { const c = await win.caches.open(STORE); await c.put(ITEM, new Response(JSON.stringify(list), { headers: { 'Content-Type': 'application/json' } })); };
    async function sync() {
      if (state() !== 'on') return; const list = upcoming(L, get(), Date.now()); await write(list);
      const times = [...new Set(list.map(x => Math.floor(x.at / 60000)))], now = JSON.stringify([st.endpoint, times]);
      if (now === sent) return; await post({ op: 'set', token: st.token, endpoint: st.endpoint, times }); sent = now;
    }
    async function subscribe() {
      const reg = await ready(), { key } = await post({ op: 'key' }), raw = Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
      let sub = await reg.pushManager.getSubscription();
      if (sub && st.key !== key) { await sub.unsubscribe(); sub = null; }
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw });
      if (!st.token) st.token = [...crypto.getRandomValues(new Uint8Array(32))].map(x => x.toString(16).padStart(2, '0')).join('');
      Object.assign(st, { key, endpoint: sub.endpoint }); 
    }
    return {
      state, upcoming: () => upcoming(L, get(), Date.now()),
      /* Must be called straight from a tap: phones only show their question then. */
      async on() { const p = await win.Notification.requestPermission(); if (p !== 'granted') return state(); await subscribe(); st.on = true; try { await sync(); } catch (e) { st.on = false; throw e; } keep(); return state(); },
      async off() { const t = st.token, was = st.on; clearTimeout(timer); st = {}; sent = ''; try { storage.removeItem(KEY); } catch (_) {} if (!able) return; await win.caches.delete(STORE).catch(() => {}); if (t && was) await post({ op: 'off', token: t }).catch(() => {}); try { const reg = await nav.serviceWorker.getRegistration(), sub = reg && await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (_) {} },
      touch() { if (!st.on) return; clearTimeout(timer); timer = setTimeout(() => sync().catch(() => {}), 1200); },
      flush() { if (!st.on) return; clearTimeout(timer); sync().catch(() => {}); },
      /* Phones drop subscriptions now and then. Put it back quietly on opening. */
      async start() { if (state() !== 'on') return; try { const sub = await (await ready()).pushManager.getSubscription(); if (!sub || sub.endpoint !== st.endpoint) { await subscribe(); keep(); } await sync(); } catch (_) {} },
      async test() { (await ready()).showNotification('Reminders are working', { body: 'This is what one looks like.', icon: 'icons/icon-192.png', tag: 'test' }); }
    };
  }
  const api = { upcoming, open }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Remind = api;
})(typeof window !== 'undefined' ? window : this);
