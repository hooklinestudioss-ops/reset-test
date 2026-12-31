/* Movement. Everything here can be interrupted, runs on the compositor, and is skipped when the phone asks for less motion. */
(function () {
  'use strict';
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const OUT = 'cubic-bezier(.22,.8,.24,1)';

  /* A damped spring sampled at 60 frames a second, so it can start from the speed of a finger. */
  function curve(from, to, v = 0, k = 380, c = 36) {
    const out = [from], dt = 1 / 240; let x = from;
    for (let i = 1; i < 480; i++) { v += (-k * (x - to) - c * v) * dt; x += v * dt; if (i % 4 === 0) { out.push(x); if (Math.abs(x - to) < .4 && Math.abs(v) < 12) break; } }
    out.push(to); return out;
  }

  /* ---------- update a screen in place, so what stays can move and only what is new appears ---------- */
  const key = n => {
    if (n.nodeType !== 1) return String(n.nodeType);
    const d = n.dataset, first = n.classList[0] || '', inner = first === 'item' ? (n.querySelector('[data-id]') || { dataset: {} }).dataset.id : n.tagName === 'SECTION' ? (n.querySelector('h2') || {}).textContent : '';
    return [n.tagName, n.id, first, d.a, d.id, d.k, d.t, d.a === 'step' ? '' : d.v, inner].join('|');
  };
  function patch(a, b) {
    if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
    for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
    if (a.tagName === 'TEXTAREA') { if (a.value !== b.value) a.value = b.value; return; }
    if (a.tagName === 'INPUT') { if (a.type !== 'file' && a.value !== b.value) a.value = b.value; return; }
    sync(a, b); if (a.tagName === 'SELECT' && a.value !== b.value) a.value = b.value;
  }
  function sync(a, b) {
    const pool = new Map(); for (const n of a.childNodes) { const k = key(n); pool.has(k) ? pool.get(k).push(n) : pool.set(k, [n]); }
    const plan = [...b.childNodes].map(n => { const l = pool.get(key(n)); return [l && l.length ? l.shift() : null, n]; });
    for (const l of pool.values()) for (const n of l) n.remove();
    let at = a.firstChild;
    for (const [was, n] of plan) { if (!was) { a.insertBefore(n, at); if (n.nodeType === 1) n.isNew = true; } else { if (was === at) at = at.nextSibling; else a.insertBefore(was, at); patch(was, n); } }
  }
  const MOVES = '.item,.sec,.moves';
  function morph(root, html) {
    const t = document.createElement('template'); t.innerHTML = html;
    if (calm()) return sync(root, t.content);
    const before = new Map(); for (const n of root.querySelectorAll(MOVES)) before.set(n, n.getBoundingClientRect().top);
    sync(root, t.content);
    const shift = new Map();
    for (const n of root.querySelectorAll(MOVES)) {
      const r = n.getBoundingClientRect(); if (r.top > innerHeight + 200 || r.bottom < -200) continue;
      if (!before.has(n)) { if (n.isNew) n.animate([{ opacity: 0, transform: 'translate3d(0,10px,0)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: OUT }); continue; }
      const up = n.parentElement && n.parentElement.closest(MOVES), d = before.get(n) - r.top, own = d - (shift.get(up) || 0); shift.set(n, d);
      if (Math.abs(own) > 1 && Math.abs(own) < 700) n.animate([{ transform: `translate3d(0,${own}px,0)` }, { transform: 'none' }], { duration: 340, easing: OUT });
    }
  }

  const enter = (el, dir = 0) => { if (!calm() && el.animate) el.animate([{ opacity: 0, transform: `translate3d(${dir * 32}px,${dir ? 0 : 10}px,0)` }, { opacity: 1, transform: 'none' }], { duration: dir ? 340 : 260, easing: OUT }); };
  const bump = el => { if (!calm()) el.animate([{ transform: 'translate3d(0,.32em,0)', opacity: .15 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: OUT }); };
  function count(el, to, ms = 1000) {
    if (calm() || !(to > 0)) return; const t0 = performance.now(); el.textContent = 0;
    const f = t => { if (!el.isConnected) return; const p = Math.min(1, (t - t0) / ms); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f); setTimeout(() => { if (el.isConnected) el.textContent = to; }, ms + 60);
  }

  /* ---------- the bottom sheet: springs up, follows a finger, can be flicked away or caught halfway ---------- */
  function sheet(d, locked) {
    let anim = null, timer = 0, closing = false, touch = null;
    const Y = () => { const t = getComputedStyle(d).transform; return t === 'none' ? 0 : new DOMMatrix(t).m42; }, wide = () => innerWidth >= 700, shade = v => d.style.setProperty('--shade', v);
    const stop = () => { clearTimeout(timer); if (anim) { const a = anim; anim = null; a.onfinish = null; a.cancel(); } };
    function play(frames, opt, done) {
      stop(); anim = d.animate(frames, { fill: 'forwards', ...opt }); d.style.transform = '';
      const end = () => { if (!anim) return; stop(); done && done(); }; anim.onfinish = end; timer = setTimeout(end, opt.duration + 120);
    }
    const at = y => ({ transform: `translate3d(0,${y}px,0)` });
    const settle = (from, v = 0) => { shade(1); const c = curve(from, 0, v); play(c.map(at), { duration: c.length * 1000 / 60, easing: 'linear' }); };
    /* The chat grows out of its button and shrinks back into it. */
    const spot = () => { const b = document.getElementById('coachbtn'), r = b.getBoundingClientRect(), o = d.getBoundingClientRect(), x = r.width ? r.left + r.width / 2 - o.left : o.width - 52, y = r.width ? r.top + r.height / 2 - o.top : o.height - 120; return [`circle(26px at ${x}px ${y}px)`, `circle(${Math.ceil(Math.hypot(Math.max(x, o.width - x), Math.max(y, o.height - y)))}px at ${x}px ${y}px)`]; };
    function show() {
      const was = closing ? Y() : null; closing = false; d.classList.remove('leaving');
      if (calm()) return stop(); if (was === null && d.dataset.chat !== undefined) { const [a, b] = spot(); return play([{ clipPath: a }, { clipPath: b }], { duration: 520, easing: 'cubic-bezier(.5,.05,.15,1)' }); }
      if (wide()) return play([{ opacity: 0, transform: 'translate3d(0,16px,0) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: OUT });
      settle(was === null ? d.offsetHeight : was);
    }
    function hide(v = 0) {
      if (!d.open || closing) return; if (calm()) { stop(); return d.close(); }
      const y = Y(), h = d.offsetHeight + 24; closing = true; d.classList.add('leaving'); shade(0);
      const done = () => { closing = false; d.style.transform = ''; d.classList.remove('leaving'); d.close(); };
      if (y < 4 && d.dataset.chat !== undefined) { const [a, b] = spot(); return play([{ clipPath: b, opacity: 1 }, { clipPath: a, opacity: 1, offset: .86 }, { clipPath: a, opacity: 0 }], { duration: 340, easing: 'cubic-bezier(.5,0,.2,1)' }, done); }
      if (wide()) return play([{ opacity: 1 }, { opacity: 0, transform: 'translate3d(0,10px,0) scale(.99)' }], { duration: 160, easing: 'ease-out' }, done);
      play([at(y), at(h)], { duration: v > .3 ? Math.max(130, Math.min(260, (h - y) / v)) : 260, easing: v > .3 ? 'ease-out' : 'cubic-bezier(.4,.1,.7,.9)' }, done);
    }
    d.addEventListener('touchstart', e => { touch = e.touches.length === 1 && !closing && !wide() && !d.classList.contains('kb') && (!d.matches('[data-chat],[data-sv]') || e.target.closest('.sh-top')) ? { x: e.touches[0].clientX, y: e.touches[0].clientY, y0: Y(), grip: !!e.target.closest('.sh-top'), on: anim ? true : null, log: [] } : null; }, { passive: true });
    d.addEventListener('touchmove', e => {
      if (!touch || touch.on === false) return; const p = e.touches[0], dy = p.clientY - touch.y, dx = p.clientX - touch.x;
      if (touch.on === null) { if (!dx && !dy) return; touch.on = dy > Math.abs(dx) && (touch.grip || (d.scrollTop <= 0 && !((touch.box = touch.box || e.target.closest('.ch-scroll')) && touch.box.scrollTop > 0))) && !/^(TEXTAREA|SELECT)$/.test(e.target.tagName); if (!touch.on) return; }
      if (e.cancelable) e.preventDefault();
      let y = touch.y0 + dy; if (y < 0) y *= .18; else if (locked()) y *= .22;
      stop(); d.style.transform = `translate3d(0,${y}px,0)`; shade(Math.max(0, 1 - Math.max(0, y) / d.offsetHeight));
      touch.now = y; touch.log.push([e.timeStamp, y]); if (touch.log.length > 5) touch.log.shift();
    }, { passive: false });
    const drop = e => {
      const t = touch; touch = null; if (!t || !t.on) return; if (t.now === undefined) return settle(Y());
      const a = t.log[0], b = t.log[t.log.length - 1], v = e.type === 'touchend' && b[0] > a[0] && e.timeStamp - b[0] < 90 ? (b[1] - a[1]) / (b[0] - a[0]) : 0;
      if (!locked() && t.now > 0 && t.now + v * 200 > d.offsetHeight * .4) hide(v); else settle(t.now, v * 1000);
    };
    d.addEventListener('touchend', drop); d.addEventListener('touchcancel', drop);
    return { show, hide, get closing() { return closing; } };
  }
  window.Motion = { calm, curve, morph, enter, bump, count, sheet };
})();
