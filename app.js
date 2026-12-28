(function () {
  'use strict';
  const L = window.Logic, D = window.PlanData, KEY = 'reset.public.v2', VERSION = 'test 1';
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const view = $('#view'), sheet = $('#sheet'), toastEl = $('#toast');
  const P = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/>', moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>', leaf: '<path d="M12 21s-8-4.6-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.4-8 11-8 11z"/>',
    gym: '<path d="M6 7v10M3 9.5v5M18 7v10M21 9.5v5M6 12h12"/>', meal: '<path d="M7 3v7M4 3v4a3 3 0 0 0 6 0V3M7 10v11M17 3c-2 1.5-3 4-3 7v3h3zM17 3v18"/>', chart: '<path d="M5 21v-7M12 21V4M19 21V10"/>', check: '<path d="m5 12.5 4.5 4.5L19 7"/>', gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', left: '<path d="m15 5-7 7 7 7"/>', right: '<path d="m9 5 7 7-7 7"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>', home: '<path d="M4 11 12 4l8 7v9h-5v-5H9v5H4z"/>', phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>', people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.5-4 3-6 6-6s5.500 2 6 6M16 5.300a3 3 0 0 1 0 5.600M18 14.500c1.800.900 2.800 2.800 3 5.500"/>', wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.500h1.500"/>', shield: '<path d="M12 3l7.500 3v5.500c0 4.700-3.100 8-7.500 9.500-4.400-1.500-7.500-4.800-7.500-9.500V6z"/>', own: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', work: '<rect x="3" y="7.500" width="18" height="12" rx="2.500"/><path d="M9 7.500V5h6v2.500"/>', mind: '<path d="M4 5c3-1 6-.500 8 1.500C14 4.500 17 4 20 5v13c-3-1-6-.500-8 1.500C10 17.500 7 17 4 18z"/><path d="M12 6.500v13"/>'
  };
  const AI = { body: 'gym', mind: 'mind', home: 'home', work: 'work', food: 'meal', sleep: 'moon' }, AN = { body: 'Health', mind: 'Mind', home: 'Home', work: 'Work or school', food: 'Food', sleep: 'Sleep' };
  const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n] || P.own}</svg>`;

  /* ---------- storage ---------- */
  let S, saveOk = true;
  try { const raw = localStorage.getItem(KEY); S = raw ? L.normalize(JSON.parse(raw)) : L.fresh(); }
  catch (e) { try { localStorage.setItem(KEY + '.broken', localStorage.getItem(KEY) || ''); } catch (_) {} S = L.fresh(); }
  const today = () => L.todayOf(S, Date.now()), nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const day = k => (S.days[k] = S.days[k] || {}), peek = k => S.days[k] || {};
  const rescore = k => { const p = L.live(S, k); if (p.done || peek(k).score) day(k).score = { n: p.done, t: p.total }; };
  function save() {
    if (S.me.ready) rescore(today());
    try { localStorage.setItem(KEY, JSON.stringify(S)); saveOk = true; }
    catch (e) { if (saveOk) toast('Could not save on this device. Free up space or leave private browsing.'); saveOk = false; }
  }
  const isDone = (k, id) => !!(peek(k).done || {})[id];
  function setDone(k, id, on) { const d = day(k); d.done = d.done || {}; if (on) d.done[id] = Date.now(); else delete d.done[id]; rescore(k); }
  let uidN = 0; const uid = p => p + Date.now().toString(36) + (uidN++).toString(36) + Math.floor(Math.random() * 1e4).toString(36);
  const fmt = (k, o) => L.parse(k).toLocaleDateString('en-US', o), longDay = k => fmt(k, { weekday: 'long', month: 'long', day: 'numeric' });
  const money = n => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: n < 100 ? 2 : 0 });
  const quitName = () => S.quit.what === 'other' ? S.quit.other || 'it' : { vape: 'nicotine', alcohol: 'alcohol', weed: 'cannabis', gambling: 'gambling', porn: 'porn', sugar: 'sugar', games: 'gaming' }[S.quit.what];
  const tel = p => esc(String(p).replace(/[^\d+]/g, ''));

  let tab = 'today', sel = today(), lastToday = today(), slide = 0, mTab = 'meals', gWeek = 0, month = today().slice(0, 7), step = 0, off = {}, timer = null, undo = null, toastT, quick = '';
  function toast(msg, onUndo) {
    clearTimeout(toastT); undo = onUndo || null;
    toastEl.innerHTML = `<span>${esc(msg)}</span>${onUndo ? '<button data-a="undo">Undo</button>' : ''}`;
    toastEl.classList.add('on'); toastT = setTimeout(() => toastEl.classList.remove('on'), onUndo ? 6000 : 3500);
  }
  function paint() { const h = document.documentElement; h.dataset.theme = S.me.theme; h.dataset.look = S.me.look; }

  /* ---------- shared pieces ---------- */
  function hero(title, sub, body = '', side = gear) {
    const m = L.rel(S, nowMin()), w = L.rel(S, L.mins(S.me.wake)), b = L.rel(S, L.mins(S.me.bed)) || 1439, t = Math.min(1, Math.max(0, (m - w) / Math.max(60, b - w))), h = new Date().getHours();
    const tone = h < 5 || h >= 21 ? 'night' : h < 9 ? 'dawn' : h < 17 ? 'day' : 'dusk', y = 104 - 44 * Math.sin(Math.PI * t);
    return `<header class="hero t-${tone}"><svg class="arc" viewBox="0 0 100 100" aria-hidden="true"><circle cx="66" cy="${y}" r="52" fill="#fff" opacity=".1"/><circle cx="66" cy="${y}" r="36" fill="#fff" opacity=".14"/></svg>
      <div class="hero-top"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${side}</div>${body}</header>`;
  }
  const gear = `<button class="icon-btn" data-a="settings" aria-label="Settings">${ico('gear')}</button>`;
  const ring = (p, big) => `<div class="ring ${p.total && p.pct === 1 ? 'full' : ''}" style="--p:${Math.round(p.pct * 100)}" role="img" aria-label="${p.done} of ${p.total} done"><span>${big}</span></div>`;
  function dayStrip() {
    const w = L.weekStart(sel), t = today();
    return `<div class="days">${L.ALL.map(i => { const k = L.addDays(w, i), p = k > t ? 0 : Math.round(L.progress(S, k, t).pct * 100);
      return `<button class="day" data-a="day" data-k="${k}" aria-pressed="${k === sel}" aria-label="${longDay(k)}, ${p}% done"><small>${fmt(k, { weekday: 'short' })}</small><b class="${k === t ? 'now' : ''}">${L.parse(k).getDate()}</b><i style="--p:${p}%"></i></button>`; }).join('')}</div>`;
  }
  const seg = (a, l, v, label) => `<div class="seg" role="group" aria-label="${label}">${l.map(([x, t]) => `<button type="button" class="chip" data-a="${a}" data-v="${x}" aria-pressed="${String(x) === String(v)}">${t}</button>`).join('')}</div>`;
  const chips = (a, l, on, label) => `<div class="chips" role="group" aria-label="${label}">${l.map(([x, t]) => `<button type="button" class="chip" data-a="${a}" data-v="${esc(x)}" aria-pressed="${!!on(x)}">${t}</button>`).join('')}</div>`;
  const DAYS = [[1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri'], [6, 'Sat'], [0, 'Sun']];
  const sw = (a, v, on, t, d) => `<button type="button" class="switch" role="switch" aria-checked="${!!on}" data-a="${a}" data-v="${v}"><span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span><i></i></button>`;

  /* ---------- setup ---------- */
  const has = k => S.struggles.some(x => x.kind === k);
  const syncOn = () => { S.on.quit = has('quit'); if (has('fit')) S.on.workout = true; if (has('eat')) S.on.meals = true; };
  const STEPS = () => ['name', 'help', 'days', ...(S.on.quit ? ['quit'] : []), 'extras', 'plan'];
  const newStruggle = kind => { const k = D.STRUGGLES[kind]; return { id: uid('s'), kind, title: k.name, when: k.when, then: k.then, log: [] }; };
  const scheduleFields = () => `<h3 class="q">Most weeks, I have</h3>${chips('role', [['school', 'School'], ['work', 'Work'], ['both', 'Both'], ['none', 'Neither, or it varies']], x => S.me.role === x, 'Role')}
    ${S.me.role === 'none' ? '' : `<h3 class="q">On these days</h3>${chips('me-day', DAYS, x => S.me.days.includes(x), 'Days')}<label class="f">It starts at<input type="time" data-t="start" value="${S.me.start}"></label>`}
    <div class="two"><label class="f">I get up at<input type="time" data-t="wake" value="${S.me.wake}"></label><label class="f">I go to bed at<input type="time" data-t="bed" value="${S.me.bed}"></label></div>`;
  const quitFields = () => { const q = S.quit; return `<h3 class="q">I want to quit or cut back on</h3>${chips('quit-what', Object.entries(D.QUITS), x => q.what === x, 'What')}
    ${q.what === 'other' ? `<label class="f">What is it?<input data-q="other" maxlength="40" value="${esc(q.other)}" autocomplete="off"></label>` : ''}
    ${['alcohol', 'other'].includes(q.what) ? '<p class="note"><b>Check with a doctor first.</b> If you drink heavily every day, or take pills like Xanax or opioids, stopping suddenly can be dangerous. A doctor can help you do it safely.</p>' : ''}
    <h3 class="q">How</h3>${seg('quit-plan', [['quit', 'Stop completely'], ['step', 'Cut down slowly']], q.plan, 'How')}
    ${q.plan === 'step' ? `<div class="two"><label class="f">Times on a usual day<input type="number" inputmode="numeric" min="1" max="60" data-q="stepFrom" value="${q.stepFrom}"></label><label class="f">Get to zero in<select data-q="stepDays">${[7, 14, 21, 28, 42, 56].map(n => `<option value="${n}" ${q.stepDays === n ? 'selected' : ''}>${n / 7} ${n === 7 ? 'week' : 'weeks'}</option>`).join('')}</select></label></div>` : ''}
    <div class="two"><label class="f">Start date<input type="date" data-q="startDate" value="${q.startDate || today()}"></label><label class="f">Usual cost per day ($)<input type="number" inputmode="decimal" min="0" max="10000" step="0.5" data-q="cost" value="${q.cost || ''}" placeholder="Optional"></label></div>`; };
  const fitFields = () => `<h3 class="q">Where I train</h3>${seg('fit-place', [['home', 'Home, no gear'], ['gym', 'Gym']], S.fit.place, 'Place')}<h3 class="q">How hard</h3>${seg('fit-level', [['easy', 'New to it'], ['steady', 'Steady'], ['hard', 'Push me']], S.fit.level, 'Level')}<h3 class="q">Training days</h3>${chips('fit-day', DAYS, x => S.fit.days.includes(x), 'Training days')}<label class="f">Usual time<input type="time" data-t="fit" value="${S.fit.time}"></label>`;
  const foodFields = () => `<h3 class="q">I don\u2019t eat</h3>${chips('avoid', Object.entries(D.AVOID), x => S.food.avoid.includes(x), 'Foods to avoid')}<p class="small mute" style="margin-top:8px">Meals with these are left out. Brands differ, so always check labels if you have an allergy.</p>
    ${sw('protein', '', S.food.protein, 'Focus on high protein', 'Shows the higher-protein meals when there are enough that fit you.')}
    <div class="switch" style="cursor:default"><span><b>Cooking for ${S.food.people} ${S.food.people === 1 ? 'person' : 'people'}</b></span><span class="steps"><button type="button" class="icon-btn" data-a="people" data-v="-1" aria-label="Fewer people" ${S.food.people <= 1 ? 'disabled' : ''}>\u2212</button><button type="button" class="icon-btn" data-a="people" data-v="1" aria-label="More people" ${S.food.people >= 8 ? 'disabled' : ''}>+</button></span></div>`;
  const THEMES = [['sky', 'Sky'], ['ocean', 'Ocean'], ['forest', 'Forest'], ['berry', 'Berry'], ['stone', 'Stone']];
  const themePick = () => `<div class="themes" role="group" aria-label="Color">${THEMES.map(([v, t]) => `<button type="button" data-a="theme" data-v="${v}" aria-pressed="${S.me.theme === v}"><i class="sw-${v}"></i>${t}</button>`).join('')}</div>`;
  const plan = () => L.build(S, today());
  const installTip = () => {
    const ios = /iPhone|iPad/i.test(navigator.userAgent), droid = /Android/i.test(navigator.userAgent); if ((!ios && !droid) || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) return '';
    return `<div class="card" style="margin-top:22px"><b>Put it on your home screen first</b><ol class="rows">${(ios ? ['Open this page in Safari and tap Share.', 'Tap Add to Home Screen.', 'Open Reset from your home screen and set it up there.'] : ['Open the menu in Chrome.', 'Tap Add to Home screen, then Install.', 'Open Reset from your home screen.']).map((t, i) => `<li><span><b>${i + 1}.</b> ${t}</span></li>`).join('')}</ol>${ios ? '<p class="small mute">The home screen app keeps its own data, so anything you set up here won\u2019t carry over.</p>' : ''}</div>`;
  };
  function vSetup() {
    const l = STEPS(); step = Math.min(step, l.length - 1); const id = l[step];
    const B = {
      name: () => `<p class="mark" aria-hidden="true"></p><h1>A plan that fits your actual life</h1><p class="lead">Answer a few quick questions and Reset builds your day around you. It takes about two minutes.</p><label class="f">What should we call you?<input data-m="name" maxlength="30" value="${esc(S.me.name)}" placeholder="First name or nickname" autocomplete="given-name"></label><p class="small mute" style="margin-top:14px">No account needed. What you write stays on this device.</p>${installTip()}`,
      help: () => `<h1>What do you want help with?</h1><p class="lead">Pick as many as you like. You can change them later.</p><div class="picks">${Object.entries(D.STRUGGLES).map(([k, x]) => `<button class="pickb" data-a="pick" data-v="${k}" aria-pressed="${has(k)}">${ico(x.icon)}<span>${x.name}</span></button>`).join('')}</div>
        <form id="ownform" class="add" style="margin-top:14px"><input name="own" maxlength="80" placeholder="Something else? Say it your way" aria-label="Something else" autocomplete="off" enterkeyhint="done"><button class="btn">Add</button></form>${S.struggles.filter(x => x.kind === 'own').map(x => `<div class="tag"><span>${esc(x.title)}</span><button data-a="unpick" data-id="${x.id}" aria-label="Remove ${esc(x.title)}">${ico('x')}</button></div>`).join('')}`,
      days: () => `<h1>What do your days look like?</h1>${scheduleFields()}`,
      quit: () => `<h1>Your quitting plan</h1>${quitFields()}`,
      extras: () => `<h1>Want workouts or meals?</h1><p class="lead">Turn on only what helps. The rest stays out of your way.</p>${sw('mod', 'workout', S.on.workout, 'Workouts', 'Picked for you, with moving pictures.')}${S.on.workout ? `<div class="sub">${fitFields()}</div>` : ''}${sw('mod', 'meals', S.on.meals, 'Meals and groceries', 'New ideas daily, with a shopping list.')}${S.on.meals ? `<div class="sub">${foodFields()}</div>` : ''}`,
      plan: () => { const t = [...plan(), ...S.tasks].sort((a, b) => L.rel(S, L.mins(a.time)) - L.rel(S, L.mins(b.time))); return `<h1>${S.me.name ? esc(S.me.name) + ', here\u2019s' : 'Here\u2019s'} your starting plan</h1><p class="lead">Turn off anything you don\u2019t want. Add your own tasks the way you\u2019d say them.</p>${quickBox()}<div class="list" style="margin-top:14px">${t.map(x => `<button class="task" role="checkbox" aria-checked="${!off[x.id]}" data-a="keep" data-id="${x.id}"><span class="dot">${ico('check')}</span><span class="tx"><b>${esc(x.title)}</b><small>${L.clock(L.mins(x.time))}, ${L.whenText(x, today())}</small></span></button>`).join('')}</div><h3 class="q">Pick a look</h3>${themePick()}`; }
    };
    return `<div class="setup"><div class="prog" role="progressbar" aria-label="Setup" aria-valuemin="1" aria-valuemax="${l.length}" aria-valuenow="${step + 1}">${l.map((_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div><div class="body">${B[id]()}</div><p class="err" id="err" role="alert"></p><div class="foot">${step ? `<button class="btn soft back" data-a="step" data-v="-1" aria-label="Back">${ico('left')}</button>` : ''}<button class="btn" data-a="step" data-v="1">${id === 'plan' ? 'Start my plan' : id === 'name' ? 'Let\u2019s go' : 'Next'}</button></div></div>`;
  }
  function checkStep(id) {
    if (id === 'days' || id === 'extras') { const bad = $$('input[type=time]').some(i => !i.value); if (bad) return 'Fill in each time.'; }
    if (id === 'days' && S.me.role !== 'none' && !S.me.days.length) return 'Pick at least one day.';
    if (id === 'days' && S.me.wake === S.me.bed) return 'Your get up time and bedtime can\u2019t match.';
    if (id === 'quit' && S.quit.what === 'other' && !S.quit.other.trim()) return 'Write what you want to quit.';
    if (id === 'extras' && S.on.workout && !S.fit.days.length) return 'Pick at least one training day.';
    return '';
  }

  /* ---------- tasks ---------- */
  function quickBox() { return `<form id="quick" class="quick"><span>${ico('plus')}</span><input name="q" maxlength="400" value="${esc(quick)}" placeholder="Try: Gym every Mon at 5pm" aria-label="Add a task" autocomplete="off" enterkeyhint="done"><button class="btn" aria-label="Add task">Add</button></form><p class="hint" id="hint" aria-live="polite">${hint()}</p>`; }
  const hint = () => { const p = L.parseTask(quick, base()); return p ? `<b>${esc(p.title)}</b>, ${L.whenText(p, today())} at ${L.clock(L.mins(p.time || nextSlot()))}` : ''; };
  const base = () => S.me.ready && sel > today() ? sel : today();
  const nextSlot = () => { const m = Math.ceil((nowMin() + 5) / 30) * 30; return L.hhmm(base() === today() && L.rel(S, m) > L.rel(S, nowMin()) ? m : 540); };
  const taskFrom = p => ({ id: uid('t'), title: p.title, time: p.time || nextSlot(), days: p.days, area: p.area, ...(p.date ? { date: p.date } : { from: today() }) });
  function addQuick(text) {
    const l = L.parseMany(text, base()).map(taskFrom); if (!l.length) return toast('Write what you want to do.');
    S.tasks.push(...l); quick = ''; save(); render(); const i = $('#quick input'); if (i) i.focus({ preventScroll: true });
    const hidden = l.length === 1 && S.me.ready && !L.tasksFor(S, sel).includes(l[0]);
    toast(l.length > 1 ? `${l.length} tasks added.` : hidden ? `Added for ${L.whenText(l[0], today())}.` : 'Task added.', () => { S.tasks = S.tasks.filter(t => !l.includes(t)); });
  }
  function taskSheet(t) {
    const n = t || { id: '', title: '', time: nextSlot(), days: [], area: 'mind', date: base() }, once = !n.days.length;
    open(t ? 'Edit task' : 'New task', `<form id="taskform" data-id="${esc(n.id)}"><label class="f">Task<input name="title" maxlength="80" value="${esc(n.title)}" autocomplete="off"></label><div class="two"><label class="f">Time<input type="time" name="time" value="${n.time}"></label><label class="f">Type<select name="area">${L.AREAS.map(a => `<option value="${a}" ${a === n.area ? 'selected' : ''}>${AN[a]}</option>`).join('')}</select></label></div>
      <h3 class="q">Repeat on</h3>${chips('tday', DAYS, x => n.days.includes(x), 'Repeat on')}<div class="chips"><button type="button" class="link" data-a="tset" data-v="0123456">Every day</button><button type="button" class="link" data-a="tset" data-v="12345">Weekdays</button><button type="button" class="link" data-a="tset" data-v="">Just once</button></div>
      <label class="f" id="oncef" ${once ? '' : 'hidden'}>Date<input type="date" name="date" value="${n.date || base()}"></label><p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:20px">Save task</button>${t ? `<div class="two" style="margin-top:10px">${once ? '' : `<button type="button" class="btn soft" data-a="skip" data-id="${t.id}">Skip this day</button>`}<button type="button" class="btn danger" data-a="del-task" data-id="${t.id}">Delete</button></div>` : ''}</form>`);
  }
  function taskRow(k, t) {
    let note = '', go = '';
    if (t.link && t.link.startsWith('meal:') && S.on.meals) { const m = L.mealFor(S, k, t.link.slice(5)); if (m) note = m.name; go = 'meals'; }
    if (t.link === 'workout' && S.on.workout) { note = D.WORKOUTS[S.fit.place][L.workoutFor(S, k)].title; go = 'workout'; }
    return `<div class="item a-${t.area}"><button class="task" role="checkbox" aria-checked="${isDone(k, t.id)}" data-a="task" data-id="${esc(t.id)}"><span class="dot">${ico('check')}</span><span class="tx"><b>${esc(t.title)}</b><small>${L.clock(L.mins(t.time))}${note ? `, ${esc(note)}` : ''}</small></span></button>${go ? `<button class="side" data-a="tab" data-t="${go}" aria-label="Open ${go}">${ico(AI[t.area])}</button>` : ''}<button class="side" data-a="edit-task" data-id="${esc(t.id)}" aria-label="Edit ${esc(t.title)}">${ico('own')}</button></div>`;
  }

  /* ---------- Today ---------- */
  const MOODS = [[1, 'Rough'], [2, 'Low'], [3, 'Okay'], [4, 'Good'], [5, 'Great']];
  function vToday() {
    const k = sel, t = today(), isT = k === t, p = L.progress(S, k, t), list = L.tasksFor(S, k), next = isT ? L.nextTask(S, k, nowMin()) : null, h = new Date().getHours(), d = peek(k);
    const hi = h < 5 || h >= 21 ? 'Good night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening', parts = ['Morning', 'Afternoon', 'Evening'].map(x => [x, list.filter(y => L.partOf(S, y) === x)]).filter(x => x[1].length);
    const late = next && L.rel(S, L.mins(next.time)) <= L.rel(S, nowMin()), goal = S.on.quit ? L.useGoal(S, k) : null, tip = S.struggles.length ? S.struggles[Math.abs(L.diffDays('2026-01-05', k)) % S.struggles.length] : null;
    const body = `<div class="sum">${ring(p, p.total ? `${p.done}<small>/${p.total}</small>` : '0')}<div>${!p.total ? '<p>Nothing planned</p><b>Add one small thing below.</b>' : p.done === p.total ? '<p>All done</p><b>That\u2019s the whole list. Rest easy.</b>' : next ? `<p>${late ? 'Now' : 'Next at ' + L.clock(L.mins(next.time))}</p><b>${esc(next.title)}</b>` : k < t ? '<p>Looking back</p><b>You can still check things off.</b>' : '<p>Coming up</p><b>Plan it now, relax later.</b>'}</div></div>`;
    return hero(isT ? `${hi}${S.me.name ? ', ' + esc(S.me.name) : ''}` : fmt(k, { weekday: 'long' }), longDay(k), body) + dayStrip() + `<div class="pad">
      <section class="sec first">${quickBox()}</section>
      ${goal !== null ? `<button class="card row" data-a="tab" data-t="support"><span class="badge">${ico('shield')}</span><span class="tx"><b>${goal === 0 ? `Today: no ${esc(quitName())}` : `Today: ${goal} at most`}</b><small>${goalLine(k, goal)}</small></span>${ico('right')}</button>` : ''}
      ${parts.map(([n, l]) => `<section class="sec"><h2>${n}</h2><div class="list">${l.map(x => taskRow(k, x)).join('')}</div></section>`).join('') || `<section class="sec"><div class="card empty"><b>A clear day</b><p class="mute">Tap an idea to add it.</p>${chips('idea', Object.values(D.IDEAS).map(x => [x[Math.abs(L.diffDays('2026-01-05', k)) % 3]]).map(([x]) => [x, x]), () => false, 'Ideas')}</div></section>`}
      ${isT ? `<section class="sec"><div class="tiles"><button class="tile" data-a="focus">${ico('target')}<b>Focus timer</b><small>${d.focus ? `${d.focus} min today` : 'Get one thing done'}</small></button><button class="tile" data-a="hard">${ico('leaf')}<b>It\u2019s hard right now</b><small>Get help this minute</small></button></div></section>` : ''}
      ${isT && tip ? `<section class="sec"><h2>Your plan for hard moments</h2><button class="card row" data-a="struggle" data-id="${tip.id}"><span class="badge">${ico((D.STRUGGLES[tip.kind] || {}).icon)}</span><span class="tx"><b>${tip.then ? `When ${esc(tip.when || 'it gets hard')}, ${esc(tip.then)}.` : esc(tip.title)}</b>${tip.then ? '' : '<small>Tap to make a plan for it.</small>'}</span></button></section>` : ''}
      ${k <= t ? `<section class="sec"><h2>${isT ? 'How are you feeling?' : 'How the day felt'}</h2><div class="card"><div class="moods" role="group" aria-label="Mood">${MOODS.map(([n, l]) => `<button data-a="mood" data-v="${n}" aria-pressed="${d.mood === n}">${face(n)}<small>${l}</small></button>`).join('')}</div><textarea data-note rows="2" maxlength="600" placeholder="One line about today (optional)" aria-label="Note about the day">${esc(d.note || '')}</textarea></div>${d.mood === 1 ? '<div class="card" style="margin-top:12px"><b>That sounds like a hard day</b><p class="mute">Tell someone you trust. If you might hurt yourself, call or text 988 in the US, or your local emergency number. It\u2019s free and open all day and night.</p><a class="link" href="tel:988">Call 988</a></div>' : ''}</section>` : ''}</div>`;
  }
  const face = n => `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><path d="M13.500 16v1.500M26.500 16v1.500M12.500 ${[0, 28, 27, 26, 24.500, 24][n]}Q20 ${[0, 20, 24, 26, 30, 34][n]} 27.500 ${[0, 28, 27, 26, 24.500, 24][n]}"/></svg>`;
  const goalLine = (k, g) => { const n = L.usesOn(S, k).length; return !n ? 'Nothing logged.' : g === 0 ? `Logged ${n}. The next choice still counts.` : n <= g ? `Logged ${n} so far.` : `Logged ${n}, over the limit. Start again from here.`; };

  /* ---------- Support ---------- */
  function timerParts() {
    const el = Math.max(0, Date.now() - L.clockBase(S)), t = L.split(el), goal = D.MILESTONES.find(m => m * L.DAY > el) || t.d + 1, w = (n, l) => n === 1 ? l : l + 's';
    return [['d', t.d, w(t.d, 'day'), t.d / goal], ['h', t.h, w(t.h, 'hour'), t.h / 24], ['m', t.m, w(t.m, 'minute'), t.m / 60], ['s', t.s, w(t.s, 'second'), t.s / 60]];
  }
  const barW = (n, p) => (n ? Math.max(4, p * 100) : 0) + '%';
  const timerHTML = () => timerParts().map(([k, n, l, p]) => `<div class="tb ${k}"><i class="${n ? '' : 'zero'}" style="--w:${barW(n, p)}"></i><p><b>${n}</b> <span>${l}</span></p></div>`).join('');
  function tick(el) { timerParts().forEach(([, n, l, p], i) => { const r = el.children[i], b = $('b', r), f = $('i', r); if (b.textContent !== String(n)) { b.textContent = n; $('span', r).textContent = l; f.style.setProperty('--w', barW(n, p)); f.classList.toggle('zero', !n); } }); }
  function vSupport() {
    const b = L.clockBase(S), k = today(), now = Date.now(), el = b === null ? 0 : now - b, goal = L.useGoal(S, k), uses = L.usesOn(S, k), next = D.MILESTONES.find(m => m * L.DAY > el), prev = [...D.MILESTONES].reverse().find(m => m * L.DAY <= el) || 0, st = L.stage(el), pct = next ? 100 * (el / L.DAY - prev) / (next - prev) : 100;
    const top = !S.on.quit ? hero('Support', 'What\u2019s hard, and what you\u2019ll do about it.') : b === null ? hero('Your clock is ready', `Start it from your last time with ${esc(quitName())}.`, '<button class="btn light" data-a="start-clock">Start my clock</button>') : hero(`Free from ${esc(quitName())} for`, '', `<div class="bars" id="timer" role="timer">${timerHTML()}</div>`);
    return top + `<div class="pad"><section class="sec first"><button class="btn big" data-a="hard">It\u2019s hard right now</button></section>
      ${S.on.quit ? `<section class="sec"><h2>Quitting</h2><div class="card">${goal === null ? `<b>Starts ${fmt(S.quit.startDate, { month: 'long', day: 'numeric' })}</b><p class="mute">Until then, log each time so you learn your pattern.</p>` : `<b>${goal === 0 ? 'Goal today: none' : `Goal today: ${goal} at most`}</b><p class="mute">${goalLine(k, goal)}</p>`}
        ${b !== null ? `<div class="meter"><i style="width:${Math.min(100, pct)}%"></i></div><p class="mute small">${next ? `Next milestone: ${next} ${next === 1 ? 'day' : 'days'}` : 'Past every milestone. This is your life now.'}</p>` : ''}
        ${S.quit.cost && b !== null ? `<p style="margin-top:10px"><b>${money(L.saved(S, now))}</b> <span class="mute">or so not spent since your clock started</span></p>` : ''}
        <div class="two" style="margin-top:12px"><button class="btn soft" data-a="log-use">Log a slip</button><button class="btn soft" data-a="quit-edit">Change plan</button></div>
        ${uses.length ? `<ul class="rows">${uses.map(u => `<li><span>${new Date(u.ts).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}${u.trig ? `, ${esc(u.trig)}` : ''}</span><button class="link" data-a="del-use" data-id="${u.id}">Remove</button></li>`).join('')}</ul>` : ''}</div>
        ${b !== null ? `<div class="card" style="margin-top:12px"><p class="mute small">${st.name}</p><b>${st.title}</b><p>${st.text}</p></div>` : ''}</section>` : ''}
      <section class="sec"><h2>What I\u2019m working on</h2>${S.struggles.map(x => { const w = x.log.filter(l => l.res === 'better').length; return `<button class="card row stackc" data-a="struggle" data-id="${x.id}"><span class="badge">${ico((D.STRUGGLES[x.kind] || {}).icon)}</span><span class="tx"><b>${esc(x.title)}</b><small>${x.then ? `When ${esc(x.when || 'it gets hard')}, ${esc(x.then)}.` : 'Tap to make a plan for it.'}</small>${x.log.length ? `<small class="good">${w} of ${x.log.length} hard moments got better</small>` : ''}</span></button>`; }).join('') || '<div class="card empty"><b>Nothing here yet</b><p class="mute">Add something you\u2019d like to handle better.</p></div>'}<button class="btn soft" style="margin-top:12px" data-a="add-struggle">Add something I struggle with</button></section>
      <section class="sec"><h2>People who can help</h2><div class="card">${S.me.contactPhone ? `<b>${esc(S.me.contactName || 'My person')}</b><div class="two" style="margin-top:10px"><a class="btn" href="sms:${tel(S.me.contactPhone)}">Text</a><a class="btn soft" href="tel:${tel(S.me.contactPhone)}">Call</a></div><button class="link" data-a="contact">Change</button>` : '<b>Add someone you trust</b><p class="mute">A friend, relative, coach or counselor. One tap to reach them.</p><button class="link" data-a="contact">Add a person</button>'}</div>
        <div class="card" style="margin-top:12px"><b>Talk to someone now</b><p class="mute">In the US, call or text 988 for any crisis. For help with drugs or alcohol, call SAMHSA at 1-800-662-4357. Both are free. Anywhere else, call your local emergency number.</p><a class="link" href="tel:988">Call 988</a> &nbsp; <a class="link" href="tel:18006624357">Call SAMHSA</a></div><p class="small mute" style="margin:12px 4px">Reset is a planning tool. It doesn\u2019t replace a doctor or therapist.</p></section></div>`;
  }
  function struggleSheet(x) {
    const k = D.STRUGGLES[x.kind], w = x.log.filter(l => l.res === 'better').length;
    open(x.title, `<form id="strform" data-id="${x.id}">${x.kind === 'own' ? `<label class="f">What\u2019s hard<input name="title" maxlength="80" value="${esc(x.title)}" autocomplete="off"></label>` : ''}<p class="mute" style="margin-top:8px">A plan made ahead of time is easier to follow in the moment.</p><label class="f">When\u2026<input name="when" maxlength="120" value="${esc(x.when)}" placeholder="I get home and feel drained" autocomplete="off"></label><label class="f">\u2026this is what I do<input name="then" maxlength="120" value="${esc(x.then)}" placeholder="I sit for 5 minutes, then start one thing" autocomplete="off"></label><button class="btn" style="margin-top:18px">Save plan</button></form>
      <button class="btn soft" style="margin-top:10px" data-a="hard" data-id="${x.id}">It\u2019s hard right now</button>
      ${k && k.tasks.length ? `<h3 class="q">Small daily steps</h3>${k.tasks.map(([t], i) => { const on = S.tasks.some(q => q.title === t && !q.until); return `<button class="card row" data-a="add-step" data-id="${x.id}" data-i="${i}" ${on ? 'disabled' : ''}><span class="tx"><b>${t}</b><small>${on ? 'On your list' : 'Tap to add it to your days'}</small></span>${on ? ico('check') : ico('plus')}</button>`; }).join('')}` : ''}
      ${x.log.length ? `<h3 class="q">Hard moments</h3><p>${w} of ${x.log.length} got better before the end.</p><ul class="rows">${x.log.slice(-5).reverse().map(l => `<li><span>${new Date(l.ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}${l.trig ? `, ${esc(l.trig)}` : ''}</span><span class="mute">${l.res === 'better' ? 'Got better' : 'Stayed hard'}</span></li>`).join('')}</ul>` : ''}<button class="btn danger" data-a="del-struggle" data-id="${x.id}">Remove this</button>`);
  }
  function hardSheet(id) {
    const x = S.struggles.find(q => q.id === id); if (!x && S.struggles.length > 1) return open('What\u2019s hard right now?', S.struggles.map(q => `<button class="card row stackc" data-a="hard" data-id="${q.id}"><span class="badge">${ico((D.STRUGGLES[q.kind] || {}).icon)}</span><span class="tx"><b>${esc(q.title)}</b></span></button>`).join('') + '<button class="btn soft" style="margin-top:12px" data-a="hard-any">Something else</button>');
    help(x || S.struggles[0]);
  }
  function help(x) {
    const k = x && D.STRUGGLES[x.kind], total = x && x.kind === 'quit' ? 600 : 180, now = k ? k.now : ['Breathe with the circle.', 'Name what you feel. One word is enough.', 'Pick the smallest next step and do only that.'];
    open(x ? x.title : 'Take a moment', `<div class="help" data-id="${x ? x.id : ''}"><div class="breath" id="breath">Breathe in</div><p class="count" id="left"></p>${x && x.then ? `<p class="yours"><small>Your plan</small><b>${esc(x.then[0].toUpperCase() + x.then.slice(1))}.</b></p>` : ''}<ol>${now.map((s, i) => `<li><b>${i + 1}</b><span>${s}</span></li>`).join('')}</ol><h3 class="q">What set it off?</h3>${chips('trig', D.TRIGGERS.map(t => [t, t]), () => false, 'What set it off')}${S.me.contactPhone ? `<a class="btn soft" style="margin-top:16px" href="sms:${tel(S.me.contactPhone)}">Text ${esc(S.me.contactName || 'my person')}</a>` : ''}<div class="two" style="margin-top:12px"><button class="btn" data-a="hard-end" data-v="better">It got better</button><button class="btn soft" data-a="hard-end" data-v="hard">Still hard</button></div></div>`);
    countdown(total, r => { $('#left').textContent = ms(r); const e = (total - r) % 10, out = e >= 4, b = $('#breath'); b.classList.toggle('out', out); b.textContent = out ? 'Breathe out' : 'Breathe in'; }, () => { $('#breath').textContent = 'Well done'; });
  }

  /* ---------- Workout ---------- */
  function vWorkout() {
    const k = today(), logged = S.workouts.some(x => x.date === k), rest = !L.isTraining(S, k) && !logged && !peek(k).train, i = L.workoutFor(S, k), w = D.WORKOUTS[S.fit.place][i];
    if (rest) { const nk = L.nextTraining(S, k); return hero('Rest day', 'Your muscles grow while you rest.') + `<div class="pad"><section class="sec first"><article class="xcard solo"><div class="pic">${Figures.draw('warmup')}</div><h3>Move for 20 minutes</h3><p>A walk, a bike ride or a game with friends all count.</p><button class="btn ${peek(k).walk ? 'soft' : ''}" style="margin-top:16px" data-a="walk">${peek(k).walk ? 'Done for today' : 'I moved for 20 minutes'}</button></article></section><section class="sec"><h2>Next workout</h2><div class="card"><b>${nk ? fmt(nk, { weekday: 'long' }) + ': ' : ''}${w.title}</b><p class="mute">${w.items.map(x => x.name).join(', ')}</p><button class="link" data-a="train" data-v="1">Do it today instead</button></div><button class="btn soft" style="margin-top:12px" data-a="fit-edit">Change days, place or level</button></section></div>`; }
    const sets = peek(k).sets || {}, n = w.items.length + 2, pre = S.fit.place + 'ABC'[i]; slide = Math.min(slide, n - 1);
    const card = (pic, small, h, body, end = '') => `<article class="xcard"><div class="pic">${Figures.draw(pic)}</div><p class="mute small">${small}</p><h3>${h}</h3>${body}<div class="end">${end}</div></article>`;
    const cards = [card('warmup', 'Warm-up, 5 minutes', 'Loosen up first', '<ol><li>March on the spot for 1 minute.</li><li>Circle your arms, 10 each way.</li><li>10 slow squats with no weight.</li><li>10 leg swings on each side.</li></ol>'),
      ...w.items.map((x, j) => { const v = S.weights[x.id], ns = L.setsFor(S, x), hold = /seconds/.test(x.unit); return card(x.id, `Exercise ${j + 1} of ${w.items.length}`, x.name, `<p class="reps">${ns} sets of ${x.reps} ${x.unit}</p><ol>${x.how.map(h => `<li>${h}</li>`).join('')}</ol><p class="mute">${x.tip}</p>${S.fit.place === 'gym' && !hold && x.id !== 'deadbug' ? `<label class="f">Weight used (lb)<input type="number" inputmode="decimal" min="0" max="999" data-weight="${x.id}" value="${Number(v) || ''}" placeholder="0"></label>` : ''}`, `<div class="sets">${[...Array(ns)].map((_, q) => `<button class="set" data-a="set" data-id="${pre}-${x.id}-${q}" aria-pressed="${!!sets[`${pre}-${x.id}-${q}`]}">Set ${q + 1}</button>`).join('')}</div>${hold ? `<button class="btn soft" style="margin-top:10px" data-a="hold" data-v="${x.reps}">Start ${x.reps} second timer</button>` : ''}`); }),
      card('cooldown', 'Finish', 'Cool down and log it', '<ol><li>Walk slowly for 2 minutes.</li><li>Stretch your legs and chest, 30 seconds each.</li><li>Drink water, then eat something with protein.</li></ol>', `<button class="btn" data-a="finish">${logged ? 'Logged for today' : 'Finish workout'}</button>`)];
    return hero(w.title, logged ? 'Logged for today. Nice work.' : `Picked for ${fmt(k, { weekday: 'long' })}. About ${{ easy: '20 to 30', steady: '30 to 45', hard: '45 to 60' }[S.fit.level]} minutes.`) + `<div class="swipe" id="swipe" tabindex="0" aria-label="Exercises, swipe sideways">${cards.join('')}</div><div class="pad"><div class="pips" aria-hidden="true">${cards.map((_, j) => `<i class="${j === slide ? 'on' : ''}"></i>`).join('')}</div><div class="two"><button class="btn soft" data-a="slide" data-v="-1">Back</button><button class="btn" data-a="slide" data-v="1">Next</button></div><button class="link" data-a="fit-edit">Change days, place or level</button>${peek(k).train && !logged ? '<button class="link" style="margin-left:18px" data-a="train" data-v="0">Rest today</button>' : ''}<p class="small mute">Stop if you feel sharp pain, dizzy or faint. Check with a doctor first if you have an injury or health condition.</p></div>`;
  }

  /* ---------- Meals ---------- */
  const gKey = () => L.addDays(L.weekStart(today()), gWeek * 7), SL = { breakfast: 'Breakfast', lunch: 'Lunch', snack: 'Snack', dinner: 'Dinner' };
  function vMeals() {
    const pick = `<div class="pad" style="padding-top:14px">${seg('meal-tab', [['meals', 'Meals'], ['groceries', 'Groceries']], mTab, 'Meals or groceries')}</div>`;
    if (mTab === 'groceries') {
      const w = gKey(), g = S.groceries[w] || {}, aisles = L.groceries(S, w), own = Object.keys(g).filter(x => x[0] === '+'), all = [...aisles.flatMap(([, l]) => l.map(x => x.name)), ...own], o = { month: 'short', day: 'numeric' };
      const row = (x, label, amt, del) => `<div class="item"><button class="task" role="checkbox" aria-checked="${!!g[x]}" data-a="buy" data-id="${esc(x)}"><span class="dot">${ico('check')}</span><span class="tx"><b>${esc(label)}</b></span>${amt ? `<span class="mute">${amt}</span>` : ''}</button>${del ? `<button class="side" data-a="del-item" data-id="${esc(x)}" aria-label="Remove ${esc(label)}">${ico('x')}</button>` : ''}</div>`;
      return hero('Groceries', `${fmt(w, o)} to ${fmt(L.addDays(w, 6), o)}. ${all.filter(x => g[x]).length} of ${all.length} in the cart`) + pick + `<div class="pad" style="padding-top:10px">${seg('week', [[0, 'This week'], [1, 'Next week']], gWeek, 'Week')}${aisles.map(([a, l]) => `<section class="sec"><h2>${a}</h2><div class="list">${l.map(x => row(x.name, x.name, x.amount)).join('')}</div></section>`).join('')}<section class="sec"><h2>Extras</h2>${own.length ? `<div class="list" style="margin-bottom:12px">${own.map(x => row(x, x.slice(1), '', true)).join('')}</div>` : ''}<form id="itemform" class="add"><input name="item" maxlength="60" placeholder="Add something else" aria-label="Add something else" autocomplete="off" enterkeyhint="done"><button class="btn">Add</button></form><button class="btn soft" style="margin-top:12px" data-a="send-list">Send the list to someone</button><p class="small mute" style="margin:12px 4px">Amounts are a good guess for ${S.food.people} ${S.food.people === 1 ? 'person' : 'people'}, rounded up. Check labels for allergies.</p></section></div>`;
    }
    const k = sel, d = peek(k), eaten = d.eaten || {};
    const card = s => { const m = L.mealFor(S, k, s); if (!m) return `<article class="card" style="margin-top:12px"><p class="mute small">${SL[s]}</p><b>Nothing on our list fits your food needs</b><button class="link" data-a="own-meal" data-id="${s}">Write my own</button></article>`;
      return `<article class="card meal">${m.own ? '' : `<button class="pic" data-a="recipe" data-id="${s}" aria-label="How to make ${esc(m.name)}">${Food.draw(m.name, s)}</button>`}<div class="top"><div><p class="mute small">${SL[s]}</p><h3>${esc(m.name)}</h3><p class="mute small">${m.own ? 'Your own meal' : `${m.note}. About ${m.protein} g protein`}</p></div><button class="eat" role="checkbox" aria-checked="${!!eaten[s]}" aria-label="${SL[s]} eaten" data-a="ate" data-id="${s}" ${k > today() ? 'disabled' : ''}><span class="dot">${ico('check')}</span></button></div><div class="acts">${m.own ? '' : `<button class="link" data-a="recipe" data-id="${s}">Recipe</button><button class="link" data-a="swap" data-id="${s}">Swap</button>`}<button class="link" data-a="own-meal" data-id="${s}">${m.own ? 'Change' : 'Write my own'}</button></div></article>`; };
    return hero(k === today() ? 'Today\u2019s meals' : `${fmt(k, { weekday: 'long' })}\u2019s meals`, `About ${L.proteinFor(S, k)} g of protein`) + pick + dayStrip() + `<div class="pad">${Object.keys(SL).map(card).join('')}
      <section class="sec"><h2>Water</h2><div class="card"><b>${d.water || 0} of 8 glasses</b><div class="cups">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<button class="cup" data-a="water" data-v="${n}" aria-pressed="${(d.water || 0) >= n}" aria-label="${n} ${n === 1 ? 'glass' : 'glasses'}" ${k > today() ? 'disabled' : ''}></button>`).join('')}</div></div><button class="btn soft" style="margin-top:12px" data-a="food-edit">Change my food needs</button></section></div>`;
  }

  /* ---------- Progress ---------- */
  function vProgress() {
    const t = today(), [y, mo] = month.split('-').map(Number), first = `${month}-01`, count = new Date(y, mo, 0).getDate(), offD = (L.parse(first).getDay() + 6) % 7, run = L.streak(S, t), ins = L.insights(S, t), ls = [...Array(14)].map((_, i) => L.addDays(t, i - 13)), focus = Object.values(S.days).reduce((a, d) => a + (Number(d.focus) || 0), 0), best = L.bestStreak(S, Date.now()), logs = S.struggles.flatMap(x => x.log);
    const stat = (n, l) => `<div><b>${n}</b><small>${l}</small></div>`;
    return hero('Your progress', 'One rough day doesn\u2019t undo the good ones.', `<div class="stats">${stat(run, run === 1 ? 'good day in a row' : 'good days in a row')}${S.on.quit && L.clockBase(S) !== null ? stat(L.split(best).d, L.split(best).d === 1 ? 'day, longest streak' : 'days, longest streak') : stat(focus, 'focus minutes')}${S.on.workout ? stat(S.workouts.length, S.workouts.length === 1 ? 'workout' : 'workouts') : stat(logs.filter(l => l.res === 'better').length, 'hard moments beaten')}</div>`)
      + `<div class="pad"><section class="sec first"><h2>What Reset has noticed</h2><div class="card">${ins.length ? `<ul class="rows">${ins.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="mute">Use Reset for a week or so and patterns will show up here, like which habits stick and when things get hard.</p>'}</div></section>
      <section class="sec"><div class="row-h"><button class="icon-btn" data-a="month" data-v="-1" aria-label="Previous month">${ico('left')}</button><h2>${fmt(first, { month: 'long', year: 'numeric' })}</h2><button class="icon-btn" data-a="month" data-v="1" aria-label="Next month">${ico('right')}</button></div><div class="card"><div class="cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<small>${x}</small>`).join('')}${'<span></span>'.repeat(offD)}${[...Array(count)].map((_, i) => { const k = `${month}-${String(i + 1).padStart(2, '0')}`, p = k > t ? 0 : L.progress(S, k, t).pct; return `<button class="${k === t ? 'today' : ''} ${p >= .8 ? 'l3' : p >= .5 ? 'l2' : p > 0 ? 'l1' : ''}" data-a="open-day" data-k="${k}" ${k > t ? 'disabled' : ''} aria-label="${longDay(k)}, ${Math.round(p * 100)}% done">${i + 1}</button>`; }).join('')}</div></div></section>
      ${ls.some(k => peek(k).mood) ? `<section class="sec"><h2>Mood, last 14 days</h2><div class="card"><div class="trend" role="img" aria-label="Mood for each of the last 14 days, from rough to great">${ls.map(k => `<i class="${peek(k).mood ? '' : 'none'}" style="height:${peek(k).mood ? peek(k).mood * 20 : 3}%"></i>`).join('')}</div><div class="row-h small mute" style="margin:6px 0 0"><span>${fmt(ls[0], { month: 'short', day: 'numeric' })}</span><span>Today</span></div></div></section>` : ''}
      <section class="sec"><h2>Your data</h2><p class="mute" style="margin:0 4px 12px">Everything stays on this device. Save a backup now and then, and keep it somewhere private.</p><div class="two"><button class="btn soft" data-a="export">Save a backup</button><button class="btn soft" data-a="import">Restore one</button></div><input type="file" id="file" accept=".json,application/json" hidden></section></div>`;
  }

  /* ---------- sheets ---------- */
  function open(title, html) {
    clearInterval(timer); timer = null;
    sheet.innerHTML = `<div class="sh"><div class="sh-top"><h2 id="sheet-title" tabindex="-1">${esc(title)}</h2><button class="icon-btn" data-a="close" aria-label="Close">${ico('x')}</button></div>${html}</div>`;
    if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; $('#sheet-title').focus({ preventScroll: true });
  }
  const close = () => { if (sheet.open) sheet.close(); };
  sheet.addEventListener('close', () => { if (sheet.open) return; clearInterval(timer); timer = null; if (['schedule', 'fit'].includes(editing) && S.me.ready) { syncPlan(); save(); } editing = null; render(); });
  sheet.addEventListener('click', e => { if (e.target === sheet) close(); });
  function countdown(total, onTick, onEnd) { clearInterval(timer); const end = Date.now() + total * 1000, f = () => { const r = Math.max(0, Math.ceil((end - Date.now()) / 1000)); onTick(r); if (!r) { clearInterval(timer); timer = null; onEnd(); } }; timer = setInterval(f, 250); f(); }
  const ms = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, localDT = d => `${L.key(d)}T${L.hhmm(d.getHours() * 60 + d.getMinutes())}`;
  let editing = null; /* a settings page that redraws itself when a choice changes */
  const PAGES = {
    schedule: ['My schedule', () => scheduleFields() + '<p class="small mute" style="margin-top:14px">Saving moves your get up, leaving and bedtime tasks to match.</p>'], fit: ['Workouts', fitFields], food: ['Food', foodFields], quit: ['Quitting plan', quitFields],
    look: ['Look', () => `<h3 class="q">Color</h3>${themePick()}<h3 class="q">Brightness</h3>${seg('look', [['auto', 'Match phone'], ['light', 'Light'], ['dark', 'Dark']], S.me.look, 'Brightness')}`],
    parts: ['What\u2019s in my app', () => sw('mod', 'quit', S.on.quit, 'Quitting tracker', 'A clock, daily goals and money saved.') + sw('mod', 'workout', S.on.workout, 'Workouts', 'Picked for you on your training days.') + sw('mod', 'meals', S.on.meals, 'Meals and groceries', 'Ideas that fit how you eat.')]
  };
  function page(id) { editing = id; const y = sheet.open ? sheet.scrollTop : 0; open(PAGES[id][0], `<div data-page="${id}">${PAGES[id][1]()}</div><p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:22px" data-a="page-done">Done</button>`); sheet.scrollTop = y; }
  const redraw = () => { const f = document.activeElement, q = f && f.dataset.a ? `[data-a="${f.dataset.a}"][data-v="${CSS.escape(f.dataset.v || '')}"]` : null; if (S.me.ready && sheet.open && $('[data-page]', sheet)) page(editing); else render(); if (q) { const n = $(q, S.me.ready && sheet.open ? sheet : view); if (n) n.focus({ preventScroll: true }); } };
  async function shareFile(name, text, type) {
    const file = new File([text], name, { type });
    if (/iPhone|iPad|Android/i.test(navigator.userAgent) && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'), u = URL.createObjectURL(file); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000);
  }
  /* Settings that own a task keep it in step. */
  function syncPlan(add = []) {
    const want = L.build(S, today()), core = ['pwake', 'pgo', 'pbed', 'pworkout', 'pbreakfast', 'plunch', 'pdinner'];
    for (const id of core) { const w = want.find(t => t.id === id), t = S.tasks.find(q => q.id === id); if (w && t) { t.time = w.time; t.days = w.days; if (id === 'pgo') t.title = w.title; delete t.until; } else if (w && add.includes(id)) S.tasks.push(w); else if (!w && t) S.tasks = S.tasks.filter(q => q !== t); }
  }
  const OWNS = { workout: ['pworkout'], meals: ['pbreakfast', 'plunch', 'pdinner'], quit: [] };
  const toggle = (l, v) => l.includes(v) ? l.filter(x => x !== v) : [...l, v];
  const find = id => S.struggles.find(x => x.id === id);

  /* ---------- actions ---------- */
  const A = {
    step: e => {
      const l = STEPS(), v = +e.dataset.v; if (v < 0) { step--; return render(true); }
      const bad = checkStep(l[step]); if (bad) { $('#err').textContent = bad; return; }
      if (l[step] === 'plan') { S.tasks = [...plan().filter(t => !off[t.id]), ...S.tasks.filter(t => !off[t.id])]; if (S.on.quit && !S.quit.startDate) S.quit.startDate = today(); S.me.ready = true; tab = 'today'; sel = today(); save(); render(true); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); return toast('Your plan is ready.'); }
      step++; save(); render(true);
    },
    pick: e => { const v = e.dataset.v; if (has(v)) { S.struggles = S.struggles.filter(x => x.kind !== v); if (v === 'fit') S.on.workout = false; if (v === 'eat') S.on.meals = false; } else S.struggles.push(newStruggle(v)); syncOn(); save(); render(); },
    unpick: e => { S.struggles = S.struggles.filter(x => x.id !== e.dataset.id); save(); render(); },
    keep: e => { const id = e.dataset.id; if (off[id]) delete off[id]; else off[id] = 1; render(); },
    role: e => { S.me.role = e.dataset.v; save(); redraw(); }, 'me-day': e => { S.me.days = toggle(S.me.days, +e.dataset.v).sort(); save(); redraw(); },
    'quit-what': e => { S.quit.what = e.dataset.v; save(); redraw(); }, 'quit-plan': e => { S.quit.plan = e.dataset.v; save(); redraw(); },
    'fit-place': e => { S.fit.place = e.dataset.v; slide = 0; save(); redraw(); }, 'fit-level': e => { S.fit.level = e.dataset.v; save(); redraw(); }, 'fit-day': e => { S.fit.days = toggle(S.fit.days, +e.dataset.v).sort(); save(); redraw(); },
    avoid: e => { S.food.avoid = toggle(S.food.avoid, e.dataset.v); save(); redraw(); }, protein: () => { S.food.protein = !S.food.protein; save(); redraw(); }, people: e => { S.food.people = Math.min(8, Math.max(1, S.food.people + +e.dataset.v)); save(); redraw(); },
    mod: e => { const v = e.dataset.v; S.on[v] = !S.on[v]; if (v === 'quit' && S.me.ready) { if (S.on.quit && !has('quit')) S.struggles.push(newStruggle('quit')); if (S.on.quit && !S.quit.startDate) S.quit.startDate = today(); } if (S.me.ready) syncPlan(S.on[v] ? OWNS[v] : []); save(); redraw(); },
    theme: e => { S.me.theme = e.dataset.v; paint(); save(); redraw(); }, look: e => { S.me.look = e.dataset.v; paint(); save(); redraw(); },
    page: e => page(e.dataset.v), 'fit-edit': () => page('fit'), 'food-edit': () => page('food'), 'quit-edit': () => page('quit'),
    'page-done': () => { const bad = checkStep({ schedule: 'days', fit: 'extras', quit: 'quit' }[editing]); if (bad) { $('#err').textContent = bad; return; } close(); },

    tab: e => { if (!undo) toastEl.classList.remove('on'); tab = e.dataset.t; sel = today(); slide = 0; mTab = 'meals'; gWeek = [0, 6].includes(new Date().getDay()) ? 1 : 0; quick = ''; render(true); },
    day: e => { sel = e.dataset.k; render(); }, 'open-day': e => { sel = e.dataset.k; tab = 'today'; render(true); },
    undo: () => { const u = undo; undo = null; toastEl.classList.remove('on'); if (u) { u(); save(); render(); } }, close,
    settings: () => { editing = null; open('Settings', `<form id="nameform" class="add"><input name="name" maxlength="30" value="${esc(S.me.name)}" placeholder="Your name" aria-label="Your name" autocomplete="off"><button class="btn">Save</button></form><div class="list" style="margin-top:16px">${[['page', 'parts', 'What\u2019s in my app'], ['page', 'schedule', 'My schedule'], ...(S.on.workout ? [['page', 'fit', 'Workouts']] : []), ...(S.on.meals ? [['page', 'food', 'Food']] : []), ...(S.on.quit ? [['page', 'quit', 'Quitting plan']] : []), ['page', 'look', 'Look'], ['contact', '', 'Trusted person']].map(([a, v, t]) => `<div class="item"><button class="task" data-a="${a}" data-v="${v}"><span class="tx"><b>${t}</b></span>${ico('right')}</button></div>`).join('')}</div><button class="btn danger" style="margin-top:16px" data-a="wipe">Erase everything</button><p class="small mute" style="text-align:center;margin-top:8px">Reset ${VERSION}</p>`); },
    wipe: () => open('Erase everything?', '<p>This deletes your plan, logs and settings from this device. It can\u2019t be undone. Save a backup first if you might want them.</p><div class="two" style="margin-top:18px"><button class="btn soft" data-a="close">Keep my data</button><button class="btn" data-a="wipe-yes">Erase</button></div>'),
    'wipe-yes': () => { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '.broken'); S = L.fresh(); step = 0; off = {}; tab = 'today'; paint(); close(); render(true); },

    task: e => { if (sel > today()) return toast('That day has not started yet.'); const id = e.dataset.id, on = !isDone(sel, id); setDone(sel, id, on); save(); render(); if (on) { const b = $(`[data-a="task"][data-id="${id}"]`); if (b) b.classList.add('pop'); if (L.live(S, sel).pct === 1) toast('Whole list done. Nice work.'); } },
    'edit-task': e => { const t = S.tasks.find(x => x.id === e.dataset.id); if (t) taskSheet(t); },
    tday: e => { e.setAttribute('aria-pressed', e.getAttribute('aria-pressed') !== 'true'); $('#oncef').hidden = !!$('[data-a="tday"][aria-pressed="true"]'); },
    tset: e => { $$('[data-a="tday"]').forEach(b => b.setAttribute('aria-pressed', e.dataset.v.includes(b.dataset.v))); $('#oncef').hidden = !!e.dataset.v; },
    skip: e => { const d = day(sel), id = e.dataset.id; d.skip = d.skip || {}; d.skip[id] = 1; rescore(sel); save(); close(); toast('Skipped for this day.', () => { delete d.skip[id]; rescore(sel); }); },
    'del-task': e => { const t = S.tasks.find(x => x.id === e.dataset.id), old = [...S.tasks]; S.tasks = S.tasks.filter(x => x !== t); save(); close(); toast('Task deleted.', () => { S.tasks = old; }); },
    idea: e => { const p = L.parseTask(e.dataset.v, base()); S.tasks.push(taskFrom({ ...p, date: sel < today() ? today() : sel })); save(); render(); },
    mood: e => { const d = day(sel), n = +e.dataset.v; if (d.mood === n) delete d.mood; else d.mood = n; save(); render(); },

    focus: () => { const n = L.nextTask(S, today(), nowMin()); open('Focus timer', `<p class="lead" style="margin:0">Pick one thing. Put your phone face down.</p>${n ? `<p class="yours"><small>Next on your list</small><b>${esc(n.title)}</b></p>` : ''}<div class="tiles" style="margin-top:18px">${[[10, 'Just start'], [25, 'Classic'], [45, 'Deep work'], [60, 'Long haul']].map(([m, t]) => `<button class="tile" data-a="focus-go" data-v="${m}"><b>${m} min</b><small>${t}</small></button>`).join('')}</div>`); },
    'focus-go': e => { const m = +e.dataset.v, st = Date.now(), k = today(); let done = false; const add = n => { if (n > 0 && !done) { done = true; const d = day(k); d.focus = (Number(d.focus) || 0) + n; save(); } }; open('Focusing', '<div class="help"><p class="count huge" id="left"></p><p id="fmsg" class="mute">One thing only. Everything else can wait.</p><button class="btn soft" style="margin-top:24px" id="fstop" data-a="focus-stop">Stop early</button></div>'); A['focus-stop'] = () => { const n = Math.min(m, Math.floor((Date.now() - st) / 60000)); add(n); close(); if (n) toast(`${n} focus ${n === 1 ? 'minute' : 'minutes'} saved.`); }; countdown(m * 60, r => { $('#left').textContent = ms(r); }, () => { add(m); $('#fmsg').textContent = `${m} minutes done. Stand up and stretch.`; $('#fstop').textContent = 'Done'; if (navigator.vibrate) navigator.vibrate([200, 100, 200]); }); },
    hold: e => { open('Hold', '<div class="help"><p class="count huge" id="left"></p><p id="fmsg" class="mute">Keep breathing.</p><button class="btn soft" style="margin-top:20px" data-a="close">Done</button></div>'); countdown(+e.dataset.v, r => { $('#left').textContent = r; }, () => { $('#fmsg').textContent = 'Time. Good hold.'; if (navigator.vibrate) navigator.vibrate(200); }); },

    hard: e => hardSheet(e.dataset.id), 'hard-any': () => help(null),
    trig: e => { const on = e.getAttribute('aria-pressed') !== 'true'; $$('[data-a="trig"]').forEach(b => b.setAttribute('aria-pressed', 'false')); e.setAttribute('aria-pressed', on); },
    'hard-end': e => { const x = find($('.help').dataset.id), t = $('[data-a="trig"][aria-pressed="true"]'), r = e.dataset.v; if (x) x.log.push({ ts: Date.now(), res: r, trig: t ? t.dataset.v : '' }); save(); if (r === 'better') { close(); return toast('You got through it.'); }
      open('Still hard is okay', `<p>You noticed it, and that counts. Change where you are, or reach someone now.</p><div class="stackb">${S.me.contactPhone ? `<a class="btn" href="tel:${tel(S.me.contactPhone)}">Call ${esc(S.me.contactName || 'my person')}</a>` : ''}<button class="btn ${S.me.contactPhone ? 'soft' : ''}" data-a="hard" data-id="${x ? x.id : ''}">Go again</button></div><p class="mute" style="margin-top:18px">If you might hurt yourself, call or text 988 in the US, or your local emergency number.</p><a class="link" href="tel:988">Call 988</a>`); },
    struggle: e => { const x = find(e.dataset.id); if (x) struggleSheet(x); },
    'add-struggle': () => open('Add something', `<form id="ownform" class="add"><input name="own" maxlength="80" placeholder="Say it your way" aria-label="What do you struggle with?" autocomplete="off"><button class="btn">Add</button></form><div class="picks" style="margin-top:16px">${Object.entries(D.STRUGGLES).filter(([k]) => !has(k)).map(([k, x]) => `<button class="pickb" data-a="add-kind" data-v="${k}">${ico(x.icon)}<span>${x.name}</span></button>`).join('')}</div>`),
    'add-kind': e => { const x = newStruggle(e.dataset.v); S.struggles.push(x); const was = { ...S.on }; syncOn(); if (S.on.quit && !S.quit.startDate) S.quit.startDate = today(); if (was.workout !== S.on.workout || was.meals !== S.on.meals) syncPlan([...(S.on.workout && !was.workout ? OWNS.workout : []), ...(S.on.meals && !was.meals ? OWNS.meals : [])]); save(); if (e.dataset.v === 'quit') page('quit'); else struggleSheet(x); },
    'add-step': e => { const x = find(e.dataset.id), t = L.build({ ...S, struggles: [x] }, today()).find(q => q.id === 'p' + x.kind + e.dataset.i); S.tasks = S.tasks.filter(q => q.id !== t.id); S.tasks.push(t); save(); struggleSheet(x); },
    'del-struggle': e => { const old = [...S.struggles], on = S.on.quit, x = find(e.dataset.id); S.struggles = S.struggles.filter(q => q !== x); if (x.kind === 'quit') S.on.quit = false; save(); close(); toast('Removed.', () => { S.struggles = old; S.on.quit = on; }); },
    'start-clock': () => open('Start your clock', `<form id="clockform"><label class="f">Last time<input type="datetime-local" name="ts" max="${localDT(new Date())}" value="${localDT(new Date())}"></label><p class="mute small" style="margin-top:10px">Your best guess is fine.</p><p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:18px">Start</button></form>`),
    'log-use': () => open('Log a slip', `<p>Thanks for being honest. This is information, not a failure.</p><form id="useform"><label class="f">When<input type="datetime-local" name="ts" max="${localDT(new Date())}" value="${localDT(new Date())}"></label><h3 class="q">What set it off?</h3>${chips('trig', D.TRIGGERS.map(t => [t, t]), () => false, 'What set it off')}<p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:20px">Save and restart clock</button></form>`),
    'del-use': e => { const old = [...S.quit.uses]; S.quit.uses = old.filter(u => u.id !== e.dataset.id); save(); render(); toast('Entry removed.', () => { S.quit.uses = old; }); },
    contact: () => open('Trusted person', `<form id="contactform"><label class="f">Name<input name="n" maxlength="40" value="${esc(S.me.contactName)}" autocomplete="off"></label><label class="f">Phone number<input type="tel" name="p" maxlength="20" value="${esc(S.me.contactPhone)}" autocomplete="off"></label><p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:20px">Save person</button></form>`),

    train: e => { const d = day(today()); if (+e.dataset.v) d.train = true; else delete d.train; slide = 0; save(); render(true); }, walk: () => { const d = day(today()); d.walk = !d.walk; save(); render(); },
    slide: e => goSlide(Math.min($('#swipe').children.length - 1, Math.max(0, slide + +e.dataset.v))),
    set: e => { const d = day(today()), id = e.dataset.id, on = e.getAttribute('aria-pressed') !== 'true'; d.sets = d.sets || {}; if (on) d.sets[id] = 1; else delete d.sets[id]; save(); e.setAttribute('aria-pressed', on); if (on) toast($$('.set', e.parentNode).every(b => b.getAttribute('aria-pressed') === 'true') ? 'Exercise done. Swipe to the next one.' : 'Rest for about a minute.'); },
    finish: () => { const k = today(); if (S.workouts.some(x => x.date === k)) return toast('Already logged today.'); const w = { date: k, plan: 'ABC'[L.workoutFor(S, k)], ts: Date.now() }, t = L.tasksFor(S, k).find(x => x.link === 'workout'), was = t && isDone(k, t.id); S.workouts.push(w); if (t) setDone(k, t.id, true); save(); render(); toast('Workout logged.', () => { S.workouts = S.workouts.filter(x => x !== w); if (t) setDone(k, t.id, was); }); },

    'meal-tab': e => { mTab = e.dataset.v; render(true); }, week: e => { gWeek = +e.dataset.v; render(); },
    ate: e => { const d = day(sel), s = e.dataset.id; d.eaten = d.eaten || {}; d.eaten[s] = !d.eaten[s]; const t = L.tasksFor(S, sel).find(x => x.link === 'meal:' + s); if (t) setDone(sel, t.id, d.eaten[s]); save(); render(); },
    swap: e => { const d = day(sel), s = e.dataset.id; d.swap = d.swap || {}; d.swap[s] = (Number(d.swap[s]) || 0) + 1; save(); render(); },
    'own-meal': e => { const s = e.dataset.id, d = peek(sel); open(`My ${s}`, `<form id="ownmeal" data-id="${s}"><label class="f">What are you having?<input name="m" maxlength="60" value="${esc((d.own || {})[s] || '')}" autocomplete="off"></label><p class="small mute" style="margin-top:10px">Leave it empty to go back to our idea.</p><button class="btn" style="margin-top:18px">Save</button></form>`); },
    recipe: e => { const m = L.mealFor(S, sel, e.dataset.id), tags = D.tagsOf(m).map(t => D.AVOID[t].toLowerCase()); open(m.name, `<div class="pic round">${Food.draw(m.name, e.dataset.id)}</div><h3 class="q">You need</h3><p>${m.need.join(', ')}</p><h3 class="q">Steps</h3><ol class="rows">${m.steps.map((s, i) => `<li><span><b>${i + 1}.</b> ${s}</span></li>`).join('')}</ol><p class="small mute" style="margin-top:14px">${tags.length ? `Has or may have: ${tags.join(', ')}.` : 'None of the common allergens we track.'} Always check labels.</p>`); },
    water: e => { const d = day(sel), n = +e.dataset.v; d.water = d.water === n ? n - 1 : n; save(); render(); },
    buy: e => { const w = gKey(), g = S.groceries[w] = S.groceries[w] || {}, x = e.dataset.id; if (!g[x]) g[x] = true; else if (x[0] === '+') g[x] = false; else delete g[x]; save(); render(); },
    'del-item': e => { const g = S.groceries[gKey()], x = e.dataset.id, was = g[x]; delete g[x]; save(); render(); toast('Item removed.', () => { g[x] = was; }); },
    'send-list': async () => {
      const g = S.groceries[gKey()] || {}, out = []; for (const [a, l] of L.groceries(S, gKey())) { const left = l.filter(x => !g[x.name]); if (left.length) out.push(a.toUpperCase(), ...left.map(x => `- ${x.name}: ${x.amount}`), ''); }
      const own = Object.keys(g).filter(x => x[0] === '+' && !g[x]); if (own.length) out.push('EXTRAS', ...own.map(x => '- ' + x.slice(1))); const text = out.join('\n').trim(); if (!text) return toast('Everything is already checked off.');
      if (navigator.share) { try { await navigator.share({ text }); return; } catch (err) { if (err.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(text); toast('List copied. Paste it anywhere.'); } catch (_) { toast('This device would not share the list.'); }
    },
    month: e => { const [y, m] = month.split('-').map(Number); month = L.key(new Date(y, m - 1 + +e.dataset.v, 1)).slice(0, 7); render(); },
    export: () => shareFile(`reset-backup-${today()}.json`, JSON.stringify(S, null, 1), 'application/json'), import: () => $('#file').click()
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && Object.hasOwn(A, b.dataset.a)) A[b.dataset.a](b); });
  document.addEventListener('submit', e => {
    e.preventDefault(); const f = new FormData(e.target), id = e.target.id, val = n => String(f.get(n) || '').trim(), err = m => { $('#err').textContent = m; };
    const when = () => { const t = new Date(f.get('ts')).getTime(); if (!Number.isFinite(t)) { err('Pick a date and time.'); return null; } if (t > Date.now() + 60000) { err('That time is in the future.'); return null; } return Math.min(t, Date.now()); };
    if (id === 'quick') addQuick(f.get('q'));
    if (id === 'ownform') { const t = val('own'); if (!t) return; const x = { id: uid('s'), kind: 'own', title: t, when: '', then: '', log: [] }; S.struggles.push(x); save(); if (S.me.ready) struggleSheet(x); else { render(); $('#ownform input').focus({ preventScroll: true }); } }
    if (id === 'strform') { const x = find(e.target.dataset.id); if (x.kind === 'own' && val('title')) x.title = val('title'); x.when = val('when').replace(/^when\s+/i, '').replace(/[.,]+$/, ''); x.then = val('then').replace(/[.,]+$/, ''); save(); close(); toast('Plan saved.'); }
    if (id === 'taskform') { const t = val('title'), days = $$('[data-a="tday"][aria-pressed="true"]').map(b => +b.dataset.v).sort(); if (!t) return err('Write what the task is.'); if (!f.get('time')) return err('Pick a time.'); if (!days.length && !f.get('date')) return err('Pick a date.'); const o = S.tasks.find(x => x.id === e.target.dataset.id) || { id: uid('t') }; const isNew = !S.tasks.includes(o); Object.assign(o, { title: t, time: f.get('time'), area: f.get('area'), days }); if (days.length) { delete o.date; o.from = o.from || today(); } else { o.date = f.get('date'); delete o.from; } if (isNew) S.tasks.push(o); save(); close(); toast('Task saved.'); }
    if (id === 'nameform') { S.me.name = val('name'); save(); close(); }
    if (id === 'clockform') { const t = when(); if (t !== null) { S.quit.clock = t; save(); close(); toast('Your clock is running.'); } }
    if (id === 'useform') { const t = when(); if (t !== null) { const g = $('[data-a="trig"][aria-pressed="true"]'), u = { id: uid('u'), ts: t, trig: g ? g.dataset.v : '' }; S.quit.uses.push(u); save(); close(); toast('Logged. You start again from here.', () => { S.quit.uses = S.quit.uses.filter(x => x !== u); }); } }
    if (id === 'contactform') { const p = val('p'); if (p && p.replace(/\D/g, '').length < 3) return err('Check the phone number.'); S.me.contactName = val('n'); S.me.contactPhone = p; save(); close(); toast('Saved.'); }
    if (id === 'itemform') { const t = val('item'); if (!t) return; const w = gKey(), g = S.groceries[w] = S.groceries[w] || {}; if (!(('+' + t) in g)) g['+' + t] = false; save(); render(); $('#itemform input').focus({ preventScroll: true }); }
    if (id === 'ownmeal') { const d = day(sel); d.own = d.own || {}; if (val('m')) d.own[e.target.dataset.id] = val('m'); else delete d.own[e.target.dataset.id]; save(); close(); }
  });
  document.addEventListener('input', e => {
    const t = e.target; if (t.closest('#quick')) { quick = t.value; $('#hint').innerHTML = hint(); }
    if (t.dataset.m === 'name') { S.me.name = t.value.trim().slice(0, 30); save(); }
    if (t.dataset.q === 'other') { S.quit.other = t.value.slice(0, 40); save(); }
    if ('note' in t.dataset) { const d = day(sel); if (t.value.trim()) d.note = t.value.slice(0, 600); else delete d.note; save(); }
  });
  document.addEventListener('paste', e => { if (!e.target.closest || !e.target.closest('#quick')) return; const t = e.clipboardData.getData('text'); if (L.parseMany(t, base()).length > 1 && /\n/.test(t.trim())) { e.preventDefault(); addQuick(t); } });
  document.addEventListener('change', async e => {
    const t = e.target, q = t.dataset.q;
    if (t.dataset.t && t.value) { if (t.dataset.t === 'fit') S.fit.time = t.value; else S.me[t.dataset.t] = t.value; save(); }
    if (q === 'stepFrom') { S.quit.stepFrom = Math.min(60, Math.max(1, Math.round(Number(t.value)) || 6)); t.value = S.quit.stepFrom; save(); } if (q === 'stepDays') { S.quit.stepDays = Number(t.value); save(); } if (q === 'startDate' && t.value) { S.quit.startDate = t.value; save(); } if (q === 'cost') { S.quit.cost = Math.min(10000, Math.max(0, Number(t.value) || 0)); save(); }
    if (t.dataset.weight) { S.weights[t.dataset.weight] = Math.max(0, Number(t.value) || 0); save(); }
    if (t.id === 'file' && t.files[0]) { const file = t.files[0]; t.value = ''; try { const next = L.normalize(JSON.parse(await file.text())), old = S; S = next; paint(); save(); render(); toast('Backup restored.', () => { S = old; paint(); }); } catch (_) { toast('That file is not a Reset backup. Nothing changed.'); } }
  });

  /* ---------- render ---------- */
  const TABS = () => [['today', 'Today', 'sun'], ['support', 'Support', 'leaf'], ...(S.on.workout ? [['workout', 'Workout', 'gym']] : []), ...(S.on.meals ? [['meals', 'Meals', 'meal']] : []), ['progress', 'Progress', 'chart']];
  const V = { today: vToday, support: vSupport, workout: vWorkout, meals: vMeals, progress: vProgress };
  const pips = () => $$('.pips i').forEach((p, i) => p.classList.toggle('on', i === slide)), calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  function goSlide(n) { slide = n; const w = $('#swipe'), c = w.children[n]; w.scrollTo({ left: c.offsetLeft - (w.clientWidth - c.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' }); pips(); }
  function render(top) {
    const on = S.me.ready, y = scrollY, f = document.activeElement, back = f && view.contains(f) && f.dataset.a ? `[data-a="${f.dataset.a}"]` + ['id', 'k', 'v', 't'].filter(x => f.dataset[x] !== undefined).map(x => `[data-${x}="${CSS.escape(f.dataset[x])}"]`).join('') : null;
    if (!TABS().some(([t]) => t === tab)) tab = 'today';
    view.innerHTML = on ? V[tab]() : vSetup(); $('#tabs').hidden = !on;
    $('#tabs').innerHTML = on ? TABS().map(([t, l, i]) => `<button data-a="tab" data-t="${t}" ${t === tab ? 'aria-current="page"' : ''}>${ico(i)}<span>${l}</span></button>`).join('') : '';
    if (calm()) $$('.fig').forEach(x => x.pauseAnimations && x.pauseAnimations());
    const w = $('#swipe');
    if (w) { const c = w.children[slide]; w.scrollLeft = c.offsetLeft - (w.clientWidth - c.offsetWidth) / 2; w.addEventListener('scroll', () => { const mid = w.scrollLeft + w.clientWidth / 2; let b = 0, bd = 1e9; [...w.children].forEach((x, i) => { const q = Math.abs(x.offsetLeft + x.offsetWidth / 2 - mid); if (q < bd) { bd = q; b = i; } }); if (b !== slide) { slide = b; pips(); } }, { passive: true }); }
    scrollTo(0, top ? 0 : y);
    if (back && !top && !sheet.open) { const n = $(back, view); if (n) n.focus({ preventScroll: true }); }
  }
  const typing = () => { const a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName); };
  function roll() { const t = today(); if (t === lastToday) return false; if (sel === lastToday) sel = t; if (month === lastToday.slice(0, 7)) month = t.slice(0, 7); lastToday = t; slide = 0; return true; }
  setInterval(() => { const el = $('#timer'); if (el) tick(el); if (S.me.ready && !sheet.open && !typing() && roll()) render(true); }, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && S.me.ready && !sheet.open && !typing()) { roll(); render(); } });
  paint(); render(true);
  if ('serviceWorker' in navigator && isSecureContext) {
    const had = !!navigator.serviceWorker.controller; let again = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !again && !sheet.open && !typing()) { again = true; location.reload(); } });
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
