(function () {
  'use strict';
  const L = window.Logic, D = window.PlanData, KEY = 'reset.public.v2', VERSION = 'test 21';
  /* The paywall. Off while testing: every feature works for everyone, and Plans stays in Settings as a preview.
     To bring it back once Stripe works: set this to true, and set OPEN_TEST to "off" in server/wrangler.jsonc, then deploy both. */
  const PAYWALL = false;
  /* Family sharing is switched off. Saved family data is left untouched, so this can be turned back on. */
  const FAMILY = false;
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const view = $('#view'), sheet = $('#sheet'), toastEl = $('#toast');
  const I = window.Icons, M = window.Motion, RT = window.Routine;
  const AI = { body: 'gym', mind: 'mind', home: 'home', work: 'work', food: 'meal', sleep: 'moon' }, AN = { body: 'Health', mind: 'Mind', home: 'Home', work: 'Work or school', food: 'Food', sleep: 'Sleep' };
  const svg = (d, c) => `<svg class="${c}" viewBox="0 0 256 256" aria-hidden="true">${d}</svg>`;
  const ico = n => svg(I.line[n] || I.line.own, 'i');
  const duo = n => `<span class="duo">${svg(I.line[n], 'i line')}${svg(I.solid[n], 'i solid')}</span>`; /* outline that fills in when selected */
  const TICK = '<svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="m6 12.500 4 4L18 8.500"/></svg>', dot = `<span class="dot">${TICK}</span>`;
  /* The main action on a screen: words on the left, one lit tile on the right that says what kind of action it is. */
  const bar = (act, label, icon, sub = '') => `<button class="act" data-a="${act}"><span><b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</span><i class="lit">${ico(icon)}</i></button>`;
  /* Photos are used only where they show that dish or movement (see MEDIA-CREDITS.md). First match wins. */
  const FOODCLIPS = [[/smoothie/, 'smoothie'], [/pancake/, 'pancakes'], [/sandwich|bagel|club|melt|\bsub\b|egg muffin|school lunch/, 'sandwich'], [/muffin/, 'omelette'], [/quesadilla/, 'quesadilla'], [/taco|fajita/, 'tacos'], [/wrap|pita|burrito(?!.*bowl)/, 'wrap'], [/oats|oatmeal/, 'oats'], [/chocolate milk/, 'milk'], [/yogurt|parfait|cottage cheese/, 'yogurt'], [/curry/, 'curry'], [/soup|chili|stew/, 'soup'], [/pizza/, 'pizza'], [/burger/, 'burger'], [/stir-fry|fried rice|noodle|teriyaki(?! salmon)|broccoli beef|beef and broccoli/, 'stirfry'], [/stuffed pepper/, 'peppers'], [/^(?!.*chicken).*sweet potato/, 'potato'], [/fruit|banana and berry|berry bowl|applesauce|^apple/, 'fruit'], [/pasta salad/, 'salad'], [/spaghetti|meatballs and pasta/, 'spaghetti'], [/pasta/, 'pasta'], [/salmon|fish/, 'salmon'], [/steak/, 'steak'], [/salad|cobb/, 'salad'], [/bowl|tofu rice|shrimp rice/, 'bowl'], [/omelette/, 'omelette'], [/peanut butter.*toast|honey/, 'pbtoast'], [/avocado/, 'toast'], [/egg|tofu scramble|skillet/, 'eggs'], [/chicken|kebab|bbq|roast|meatloaf/, 'chicken'], [/hummus|carrot|cucumber|chickpea/, 'veg'], [/edamame/, 'edamame'], [/jerky/, 'jerky'], [/cracker|cheese|trail|nuts|almond/, 'snack'], [/toast/, 'pbtoast']];
  const mealClip = name => { const s = String(name).toLowerCase(); for (const [re, f] of FOODCLIPS) if (re.test(s)) return f; return ''; };
  const WCLIP = { 'rev-lunge': 'lunge', 'split-squat': 'lunge', warmup: 'stretch', cooldown: 'stretch', 'chair-squat': 'ex-chair-squat', 'plank': 'ex-plank', 'goblet': 'ex-goblet', 'db-bench': 'ex-db-bench', 'leg-press': 'ex-leg-press', 'pulldown': 'ex-pulldown', 'db-press': 'ex-db-press', 'chest-press': 'ex-chest-press', 'back-ext': 'ex-back-ext', 'carry': 'ex-carry', 'step-up': 'ex-step-up', 'bridge': 'ex-bridge', 'incline-push': 'ex-incline-push', 'cable-row': 'ex-cable-row', 'db-rdl': 'ex-db-rdl', 'push-up': 'ex-push-up', 'close-push': 'ex-close-push', 'pike-push': 'ex-pike-push', 'bag-curl': 'ex-bag-curl', 'calf-raise': 'ex-calf-raise', 'squat': 'ex-squat', 'climber': 'ex-climber', 'bird-dog': 'ex-bird-dog', 'incline-db': 'ex-incline-db', 'side-raise': 'ex-side-raise', 'pushdown': 'ex-pushdown', 'db-curl': 'ex-db-curl', 'face-pull': 'ex-face-pull' };
  const vid = (f, cls) => `<img class="${cls}" src="media/${f}.jpg" width="800" height="480" loading="lazy" alt="">`;
  const clipOf = m => m.pic === false ? '' : mealClip(m.name), foodPic = (m, s) => { const f = clipOf(m); return f ? vid(f, 'food') : ''; };
  const figPic = id => { const f = WCLIP[id]; return f ? vid(f, 'fig') : ''; };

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
    acct.touch(); remind.touch();
  }
  const isDone = (k, id) => !!(peek(k).done || {})[id];
  function setDone(k, id, on) { const d = day(k); d.done = d.done || {}; if (on) d.done[id] = Date.now(); else delete d.done[id];
    /* Checking a meal off on Today counts as eating it. */
    const t = L.tasksFor(S, k).find(x => x.id === id), sl = t && /^meal:/.test(t.link || '') ? t.link.slice(5) : ''; if (sl) { d.eaten = d.eaten || {}; d.eaten[sl] = !!on; hadIt(k, sl); } rescore(k); }
  let uidN = 0; const uid = p => p + Date.now().toString(36) + (uidN++).toString(36) + Math.floor(Math.random() * 1e4).toString(36);
  const fmt = (k, o) => L.parse(k).toLocaleDateString('en-US', o), longDay = k => fmt(k, { weekday: 'long', month: 'long', day: 'numeric' });
  const money = n => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: n < 100 ? 2 : 0 });
  const QNOUN = { vape: 'nicotine', alcohol: 'alcohol', weed: 'cannabis', gambling: 'gambling', porn: 'porn', sugar: 'sugar', games: 'gaming' };
  /* Days since the last time. Left out while cutting down, where using within the limit is the plan and not a reset. */
  const clearDays = () => S.on.quit && !L.tapering(S, today()) && L.clockBase(S) !== null ? L.split(Math.max(0, Date.now() - L.clockBase(S))).d : null;
  const quitName = () => S.quit.what === 'other' ? S.quit.other || 'it' : QNOUN[S.quit.what];
  const subPick = () => `<button class="subpick" data-a="pick-quit" aria-haspopup="dialog" aria-label="Free from ${esc(quitName())}. Change">${esc(quitName())}${ico('down')}</button>`;
  /* A full sheet with big rows, in place of the phone's small wheel. */
  function quitSheet() {
    const row = ([k]) => { const on = S.quit.what === k, name = k === 'other' ? (on && S.quit.other ? esc(S.quit.other) : 'Something else') : QNOUN[k]; return `<button class="pickrow" role="radio" aria-checked="${on}" data-a="set-quit" data-v="${k}"><span>${name[0].toUpperCase() + name.slice(1)}</span>${on ? ico('check') : k === 'other' ? ico('right') : ''}</button>`; };
    open('Free from', `<div class="picklist" role="radiogroup" aria-label="What you\u2019re free from">${quitList().map(row).join('')}</div><p class="small mute" style="margin-top:14px">Changing this keeps your clock running.</p>`);
  }
  const tel = p => esc(String(p).replace(/[^\d+]/g, ''));

  /* ---------- family: shared lists live apart from everything personal ---------- */
  const SYNC = $('meta[name=sync]').content, FM = window.Family, FKEY = 'reset.family.v1', fam = FM.open({ url: SYNC, storage: localStorage, storeKey: FKEY, onChange: () => { const n = $('#famsync'); if (n) n.innerHTML = famSync(); if (S.me.ready && ['family', 'today'].includes(tab) && !isOpen() && !typing()) render(); } });
  /* ---------- account: the whole app, encrypted, so a new phone can bring it back ---------- */
  const AC = window.Account, famKey = () => fam.st.code ? JSON.stringify([fam.st.code, fam.st.me, fam.st.role]) : '';
  const acct = AC.open({ url: SYNC, storage: localStorage, storeKey: 'reset.account.v1', get: () => ({ app: S, fam: famKey() }),
    set: v => { try { S = L.normalize(v.app); } catch (_) { return; } try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} if (typeof v.fam === 'string' && v.fam !== famKey()) { if (v.fam) try { fam.restore(...JSON.parse(v.fam)); } catch (_) {} else fam.forget(); } lastFam = famKey(); paint(); remind.touch(); if (!isOpen() && !typing()) render(); },
    onChange: () => { if (S.me.ready && !isOpen() && !typing()) render(); } });
  const remind = window.Remind.open({ url: SYNC, storage: localStorage, L, get: () => S });
  let lastFam = famKey(), form = { fam: '', code: '', fname: '', user: '', pass: '', skip: false }, pinBad = 0, pinWait = 0;
  const age = () => L.ageOf(S, L.key(new Date())), under = n => age() > 0 && age() < n, isKid = () => fam.kid;
  /* On a kid's phone, removing or changing things needs the grown-up PIN. */
  function gate(fn, what = 'change this') {
    if (!isKid()) return fn();
    const pin = (fam.st.items.f0 || {}).pin; if (!pin) return open('Ask a grown-up', `<p>Only a grown-up can ${what}. They need to set a PIN first: on their phone, open Family, tap the circles at the top, then set the PIN for kids\u2019 phones.</p><button class="btn" style="margin-top:18px" data-a="close">Okay</button>`);
    onPin = fn; open('Ask a grown-up', `<form id="pinform"><p>Only a grown-up can ${what}. Hand them the phone.</p><label class="f">Grown-up PIN<input name="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="off"></label><p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:18px">Continue</button></form>`); $('#pinform input').focus();
  }
  let onPin = null;
  const fDay = () => L.key(new Date()), fIn = () => !!(fam.st.code && !fam.st.gone && fam.st.items[fam.st.me]), F = () => fam.st.items, person = id => F()[id] && F()[id].t === 'm' ? F()[id] : null, fName = id => id === fam.st.me ? 'You' : (person(id) || { name: 'Someone' }).name;
  const ava = (id, big) => { const p = person(id); return `<span class="ava ${big ? 'big' : ''} ${p ? 'p' + p.color : ''}" aria-hidden="true">${p ? esc(initials(id)) : ico('people')}</span>`; };
  const initials = id => { const n = [...person(id).name], one = n[0].toUpperCase(); return FM.members(F()).some(m => m.id !== id && [...m.name][0].toUpperCase() === one) ? one + (n[1] || '').toLowerCase().trim() : one; };
  let fTab = 'chores', fSel = fDay(), fWho = '', fText = '', busy = false;

  let tab = 'today', sel = today(), lastToday = today(), slide = 0, mTab = 'meals', gWeek = 0, month = today().slice(0, 7), step = 0, off = {}, timer = null, undo = null, toastT, quick = '', cook = null, wake = null;
  function toast(msg, onUndo) {
    clearTimeout(toastT); undo = onUndo || null;
    toastEl.innerHTML = `<span>${esc(msg)}</span>${onUndo ? '<button data-a="undo">Undo</button>' : ''}`;
    /* An open pop-up covers the page, so lift the message above it, and to the top so it hides no button. */
    toastEl.classList.toggle('up', isOpen());
    if (toastEl.showPopover) try { if (toastEl.matches(':popover-open')) toastEl.hidePopover(); toastEl.showPopover(); } catch (_) {}
    toastEl.classList.add('on'); toastT = setTimeout(() => toastEl.classList.remove('on'), onUndo ? 6000 : 3500);
  }
  function paint() { const h = document.documentElement; h.dataset.theme = S.me.theme; h.dataset.look = S.me.look; }

  /* ---------- shared pieces ---------- */
  function hero(title, sub, body = '', side = `<div class="acts-top"><button class="icon-btn help-btn" data-a="hard" aria-label="It\u2019s hard right now">${ico('wind')}</button>${gear}</div>`) {
    const h = new Date().getHours(), tone = h < 5 || h >= 21 ? 'night' : h < 9 ? 'dawn' : h < 17 ? 'day' : 'dusk';
    const sky = /class="dayline"|id="timer"|btn light/.test(body) ? ' sky' : '';
    return `<header class="hero${sky} t-${tone}">
      <div class="hero-top"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${side}</div>${body}</header>`;
  }
  const gear = `<button class="icon-btn" data-a="settings" aria-label="Settings">${ico('gear')}</button>`;
  function dayStrip() {
    const w = L.weekStart(sel), t = today();
    return `<div class="days" style="--i:${L.diffDays(w, sel)}">${L.ALL.map(i => { const k = L.addDays(w, i), p = k > t ? 0 : Math.round(L.progress(S, k, t).pct * 100);
      return `<button class="day" data-a="day" data-k="${k}" aria-pressed="${k === sel}" aria-label="${longDay(k)}, ${p}% done"><small>${fmt(k, { weekday: 'short' })}</small><b class="${k === t ? 'now' : ''}">${L.parse(k).getDate()}</b><i style="--p:${p}%"></i></button>`; }).join('')}</div>`;
  }
  const seg = (a, l, v, label) => `<div class="seg" role="group" aria-label="${label}" style="--n:${l.length};--i:${Math.max(0, l.findIndex(([x]) => String(x) === String(v)))}">${l.map(([x, t]) => `<button type="button" data-a="${a}" data-v="${x}" aria-pressed="${String(x) === String(v)}">${t}</button>`).join('')}</div>`;
  const chips = (a, l, on, label) => `<div class="${l === DAYS ? 'week' : 'opts'}" role="group" aria-label="${label}">${l.map(([x, t]) => `<button type="button" class="opt" data-a="${a}" data-v="${esc(x)}" aria-pressed="${!!on(x)}">${t}</button>`).join('')}</div>`;
  const DAYS = [[1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri'], [6, 'Sat'], [0, 'Sun']];
  const sw = (a, v, on, t, d) => `<button type="button" class="switch" role="switch" aria-checked="${!!on}" data-a="${a}" data-v="${v}"><span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span><i></i></button>`;

  /* ---------- setup ---------- */
  const has = k => S.struggles.some(x => x.kind === k);
  const syncOn = () => { S.on.quit = has('quit'); if (has('fit')) S.on.workout = true; if (has('eat')) S.on.meals = true; };
  const STEPS = () => ['name', ...(FAMILY ? ['family'] : []), 'help', 'talk', 'days', 'needs', 'musts', ...(S.on.quit ? ['quit'] : []), 'extras', ...(acct.on ? [] : ['account']), 'plan'];
  const newStruggle = kind => { const k = D.STRUGGLES[kind]; return { id: uid('s'), kind, title: k.name, when: k.when, then: k.then, log: [] }; };
  const scheduleFields = () => `<h3 class="q">Most weeks, I have</h3>${chips('role', [['school', 'School'], ['work', 'Work'], ['both', 'Both'], ['none', 'Neither, or it varies']], x => S.me.role === x, 'Role')}
    ${S.me.role === 'none' ? '' : `<h3 class="q">On these days</h3>${chips('me-day', DAYS, x => S.me.days.includes(x), 'Days')}<div class="two"><label class="f">It starts at<input type="time" data-t="start" value="${S.me.start}"></label><label class="f">It ends at<input type="time" data-t="end" value="${S.me.end}"></label></div>`}
    <div class="two"><label class="f">I get up at<input type="time" data-t="wake" value="${S.me.wake}"></label><label class="f">I go to bed at<input type="time" data-t="bed" value="${S.me.bed}"></label></div>`;
  const quitList = () => Object.entries(D.QUITS).filter(([k]) => !under(13) || ['sugar', 'games', 'other'].includes(k));
  const pace = () => { const s = { ...S, on: { ...S.on, quit: true }, quit: { ...S.quit, startDate: S.quit.startDate || today() } }, a = s.quit.startDate, at = i => L.useGoal(s, L.addDays(a, i)), n = s.quit.stepDays, m = Math.floor(n / 2); return `Starts at ${at(0)} a day, down to ${at(m)} by ${fmt(L.addDays(a, m), { month: 'short', day: 'numeric' })}, then zero on your quit day.${['alcohol', 'other'].includes(S.quit.what) ? '' : ' On days the number stays the same, your first one moves later.'}`; };
  const quitFields = () => { const q = S.quit; return `<h3 class="q">I want to quit or cut back on</h3>${chips('quit-what', quitList(), x => q.what === x, 'What')}
    ${q.what === 'other' ? `<label class="f">What is it?<input data-q="other" maxlength="40" value="${esc(q.other)}" autocomplete="off"></label>` : ''}
    ${['alcohol', 'other'].includes(q.what) ? '<p class="note"><b>Check with a doctor first.</b> If you drink heavily every day, or take pills like Xanax or opioids, stopping suddenly can be dangerous. A doctor can help you do it safely.</p>' : ''}
    <h3 class="q">How</h3>${seg('quit-plan', [['step', 'Less each day'], ['quit', 'Stop completely']], q.plan, 'How')}
    ${q.plan === 'step' ? `<div class="two"><label class="f">Times on a usual day<input type="number" inputmode="numeric" min="1" max="60" data-q="stepFrom" value="${q.stepFrom}"></label><label class="f">My quit day<input type="date" data-q="quitDay" min="${L.addDays(q.startDate || today(), 3)}" max="${L.addDays(q.startDate || today(), 119)}" value="${L.addDays(q.startDate || today(), q.stepDays - 1)}"></label></div><p class="small mute" id="pace" style="margin-top:10px">${pace()}</p>${(clearDays() || 0) >= 2 ? '<p class="note"><b>You already have days clear.</b> Staying at zero is further along than cutting down. Pick \u201cStop completely\u201d to keep going.</p>' : ''}` : ''}
    <div class="two"><label class="f">Start date<input type="date" data-q="startDate" value="${q.startDate || today()}"></label><label class="f">Usual cost per day ($)<input type="number" inputmode="decimal" min="0" max="10000" step="0.5" data-q="cost" value="${q.cost || ''}" placeholder="Optional"></label></div>`; };
  const fitFields = () => `<h3 class="q">Where I train</h3>${seg('fit-place', [['home', 'Home, no gear'], ['gym', 'Gym']], S.fit.place, 'Place')}<h3 class="q">How hard</h3>${seg('fit-level', [['easy', 'New to it'], ['steady', 'Steady'], ['hard', 'Push me']], S.fit.level, 'Level')}<h3 class="q">Training days</h3>${chips('fit-day', DAYS, x => S.fit.days.includes(x), 'Training days')}<label class="f">Usual time<input type="time" data-t="fit" value="${S.fit.time}"></label>`;
  const foodFields = () => { const f = S.food, g = L.goalOf(S), aim = L.targetFor(S); return `<h2 class="q">How I eat</h2><div class="picklist" role="radiogroup" aria-label="How I eat">${Object.entries(D.STYLES).map(([id, x]) => `<button type="button" class="pickrow two-line" role="radio" aria-checked="${f.style === id}" data-a="food-style" data-v="${id}"><span><b>${x.name}</b><small>${x.about}</small></span>${dot}</button>`).join('')}</div>${f.style === 'carnivore' ? '<p class="small mute" style="margin-top:10px">This cuts out fiber and some vitamins. Check with a doctor before you eat this way for long.</p>' : ''}${['vegetarian', 'pescatarian'].includes(f.style) ? sw('protein', '', f.protein, 'More protein', 'Leans toward the meals with the most.') : ''}
    <h3 class="q">I don\u2019t eat</h3>${chips('avoid', Object.entries(D.AVOID), x => f.avoid.includes(x), 'Foods to avoid')}<p class="small mute" style="margin-top:8px">Meals with these are left out. Brands differ, so always check labels if you have an allergy.</p>
    ${under(18) ? '' : `<h2 class="q">My goal</h2><div class="picklist" role="radiogroup" aria-label="Goal">${Object.entries(D.GOALS).map(([id, t]) => `<button type="button" class="pickrow" role="radio" aria-checked="${g === id}" data-a="food-goal" data-v="${id}"><span>${t}</span>${dot}</button>`).join('')}</div>${g === 'none' ? '' : `<h3 class="q">My weight and height</h3><div class="three"><label class="f">Pounds<input type="number" inputmode="decimal" min="60" max="700" data-body="lb" value="${f.lb || ''}"></label><label class="f">Feet<input type="number" inputmode="numeric" min="4" max="7" data-body="ft" value="${f.inch ? Math.floor(f.inch / 12) : ''}"></label><label class="f">Inches<input type="number" inputmode="numeric" min="0" max="11" data-body="in" value="${f.inch ? f.inch % 12 : ''}"></label></div><h3 class="q">For the math</h3>${seg('food-sex', [['f', 'Female'], ['m', 'Male'], ['', 'Skip']], f.sex, 'Sex, used only for the math')}<div id="aim" aria-live="polite">${aimText(aim)}</div>`}`}
    <h2 class="q">Kitchen</h2>${sw('food-cals', '', L.showCals(S), 'Show calories', 'Rough numbers for one serving.')}
    <div class="switch" style="cursor:default"><span><b>Cooking for ${f.people} ${f.people === 1 ? 'person' : 'people'}</b></span><span class="steps"><button type="button" class="icon-btn" data-a="people" data-v="-1" aria-label="Fewer people" ${f.people <= 1 ? 'disabled' : ''}>\u2212</button><button type="button" class="icon-btn" data-a="people" data-v="1" aria-label="More people" ${f.people >= 8 ? 'disabled' : ''}>+</button></span></div>`; };
  const num = n => Number(n).toLocaleString('en-US');
  const aimText = a => a ? `<div class="facts" style="margin-top:20px"><p><b>${num(a.kcal)}</b> calories a day</p><p><b>${a.protein}</b> g protein</p></div><p class="small mute">${a.low ? 'You\u2019re already light for your height, so this keeps your weight where it is. ' : ''}An estimate. If you\u2019re pregnant, have a health condition or have had trouble with eating, set your numbers with a doctor.</p>` : '<p class="small mute" style="margin-top:12px">Add your weight and height to get a daily number. They stay in your plan and are never sent to the coach.</p>';
  const THEMES = [['sky', 'Sunrise'], ['ocean', 'Ocean'], ['forest', 'Forest'], ['berry', 'Berry'], ['stone', 'Stone']];
  const themePick = () => `<div class="themes" role="group" aria-label="Color">${THEMES.map(([v, t]) => `<button type="button" data-a="theme" data-v="${v}" aria-pressed="${S.me.theme === v}"><i class="sw-${v}"></i>${t}</button>`).join('')}</div>`;
  const plan = () => L.build(S, today());
  const installTip = () => {
    const ios = /iPhone|iPad/i.test(navigator.userAgent), droid = /Android/i.test(navigator.userAgent); if ((!ios && !droid) || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) return '';
    return `<div class="card" style="margin-top:22px"><b>Put it on your home screen first</b><ol class="rows">${(ios ? ['Open this page in Safari and tap Share.', 'Tap Add to Home Screen.', 'Open Reset from your home screen and set it up or sign in there.'] : ['Open the menu in Chrome.', 'Tap Add to Home screen, then Install.', 'Open Reset from your home screen.']).map((t, i) => `<li><span><b>${i + 1}.</b> ${t}</span></li>`).join('')}</ol>${ios ? '<p class="small mute">The home screen app keeps its own data, so anything you set up here only carries over if you make an account.</p>' : ''}</div>`;
  };
  function vSetup() {
    const l = STEPS(); step = Math.min(step, l.length - 1); const id = l[step];
    const B = {
      name: () => `<p class="mark" aria-hidden="true"></p><h1>A plan that fits your actual life</h1><p class="lead">Answer a few quick questions and Reset builds your day around you. It takes about four minutes.</p><label class="f">What should we call you?<input data-m="name" maxlength="30" value="${esc(S.me.name)}" placeholder="First name or nickname" autocomplete="given-name"></label><label class="f">How old are you?<input type="number" inputmode="numeric" min="4" max="120" data-m="age" value="${S.me.age || ''}" placeholder="Your age"></label><button class="link" style="margin-top:14px" data-a="sign-in">I already have an account</button>${installTip()}`,
      family: () => fam.st.code ? `<h1>You\u2019re in ${esc((F().f0 || {}).name || 'your family')}</h1><p class="lead">You\u2019ll find everyone\u2019s chores in the Family tab.</p>` : `<h1>Are you in a family that shares chores?</h1><p class="lead">Everyone sees the same chores, shopping list and notes. Your own tasks and struggles stay private.</p><div class="stackb">${[['join', 'Yes, I have a code'], ...(under(18) ? [] : [['start', 'Yes, I\u2019ll set it up']]), ['no', under(18) ? 'Not right now' : 'No, just me']].map(([v, t]) => `<button type="button" class="pickb wide" data-a="fam-choice" data-v="${v}" aria-pressed="${form.fam === v}">${t}</button>`).join('')}</div>${form.fam === 'join' ? `<label class="f">${under(18) ? 'Kid code' : 'Family code'}<input data-s="code" maxlength="400" value="${esc(form.code)}" placeholder="ABCD-1234-EFGH-5678" autocapitalize="characters" autocomplete="off" spellcheck="false"></label><p class="small mute" style="margin-top:8px">${under(18) ? 'Ask your parent or guardian for it. They\u2019ll find it in their Family tab.' : 'Someone in your family can send it from their Family tab.'}</p>` : ''}${form.fam === 'start' ? `<label class="f">Family name<input data-s="fname" maxlength="40" value="${esc(form.fname)}" placeholder="The Garcias" autocomplete="off"></label>` : ''}`,
      account: () => under(13) && !isKid() ? (!FAMILY ? '<h1>Save your progress</h1><p class="lead">Accounts are for ages 13 and up. Your plan stays on this phone.</p>' : '<h1>Save your progress</h1><p class="lead">You need a grown-up for this part. Ask them to start a family in Reset and give you the kid code. Then you can make an account in Settings.</p><p class="note">For now, everything stays on this phone.</p>') : `<h1>Save your progress</h1><p class="lead">Make an account and everything comes back if you delete the app or get a new phone.</p>${acctFields()}<button type="button" class="link" style="margin-top:12px" data-a="skip-account">Skip for now</button>`,
      help: () => `<h1>What do you want help with?</h1><p class="lead">Pick as many as you like. You can change them later.</p><div class="picks">${Object.entries(D.STRUGGLES).map(([k, x]) => `<button class="pickb" data-a="pick" data-v="${k}" aria-pressed="${has(k)}">${ico(x.icon)}<span>${x.name}</span>${dot}</button>`).join('')}</div>
        <form id="ownform" class="add" style="margin-top:14px"><input name="own" maxlength="80" placeholder="Something else? Say it your way" aria-label="Something else" autocomplete="off" enterkeyhint="done"><button class="btn">Add</button></form>${S.struggles.filter(x => x.kind === 'own').map(x => `<div class="tag"><span>${esc(x.title)}</span><button data-a="unpick" data-id="${x.id}" aria-label="Remove ${esc(x.title)}">${ico('x')}</button></div>`).join('')}`,
      days: () => `<h1>What do your days look like?</h1>${scheduleFields()}${peakField()}`,
      talk: () => `${talkQ('h1')}${talkForm()}`, needs: () => needsQ('h1'), musts: () => mustsQ('h1'),
      quit: () => `<h1>Your quitting plan</h1>${quitFields()}`,
      extras: () => `<h1>Want workouts or meals?</h1><p class="lead">Turn on only what helps. The rest stays out of your way.</p>${sw('mod', 'workout', S.on.workout, 'Workouts', 'Picked for you, with moving pictures.')}${S.on.workout ? `<div class="sub">${fitFields()}</div>` : ''}${sw('mod', 'meals', S.on.meals, 'Meals and groceries', 'New ideas daily, with a shopping list.')}${S.on.meals ? `<div class="sub">${foodFields()}</div>` : ''}`,
      plan: () => `<h1>${dayTitle()}</h1>${dayView()}<h3 class="q">Something missing?</h3>${quickBox()}<h3 class="q">Pick a look</h3>${themePick()}${aiOn() ? '<p class="small mute" style="margin-top:18px">The coach and planner use AI. What you write to them, your tasks, your usual times and, when you bring it up, what you\u2019re quitting go to Cloudflare\u2019s AI for an answer. You can turn it off in Settings, What Reset stores.</p>' : ''}`
    };
    return `<div class="setup"><div class="prog" role="progressbar" aria-label="Setup" aria-valuemin="1" aria-valuemax="${l.length}" aria-valuenow="${step + 1}">${l.map((_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div><div class="body">${B[id]()}</div><p class="err" id="err" role="alert"></p><div class="foot">${step ? `<button class="btn soft back" data-a="step" data-v="-1" aria-label="Back">${ico('left')}</button>` : ''}<button class="btn${id === 'talk' && !tkSaid() ? ' soft' : ''}" data-a="step" data-v="1" ${(id === 'talk' && tkBusy()) || (id === 'plan' && tk.making) ? 'disabled' : ''}>${id === 'talk' && !tkSaid() ? 'Skip this' : id === 'plan' ? 'Start my plan' : id === 'name' ? 'Let\u2019s go' : 'Next'}</button></div></div>`;
  }
  const acctFields = () => `<label class="f">Username<input data-s="user" name="username" maxlength="24" value="${esc(form.user)}" autocomplete="username" autocapitalize="none" spellcheck="false"></label><p class="small mute" style="margin-top:6px">${under(18) ? 'Make one up. Don\u2019t use your full name.' : 'Letters, numbers, dots and underscores.'}</p><label class="f">Password<input data-s="pass" name="password" type="password" maxlength="100" value="${esc(form.pass)}" autocomplete="new-password"></label><p class="small mute" style="margin-top:6px">At least 8 characters. Everything is scrambled with it, so nobody else can read your account, not even us.</p>`;
  function acctBad() { const u = AC.cleanUser(form.user); return !AC.okUser(u) ? 'Pick a username with 3 to 24 letters or numbers.' : AC.passError(form.pass, u); }
  const acctMsg = e => ({ 409: 'That username is taken. Try another.', 401: 'That username and password don\u2019t match.', code: 'That username and code don\u2019t match.', 403: 'That password isn\u2019t right.', 429: 'Too many tries. Wait 15 minutes, then try again.', unsaved: 'Your latest changes aren\u2019t saved yet. Get online and try again.' })[e.status];
  function codeSheet(code) { open('Save this recovery code', `<p>If you forget your password, this code is the only way back in. We can\u2019t reset it for you.</p><div class="card code" style="margin-top:14px"><p class="mute small">Recovery code for ${esc(acct.user)}</p><b>${FM.showCode(code)}</b><button class="btn soft" style="margin-top:12px" data-a="copy-code" data-v="${FM.showCode(code)}">Copy it</button></div><p class="small mute" style="margin-top:12px">Write it down or keep it in your notes. ${under(18) ? 'Give a copy to a grown-up too.' : ''}</p><button class="btn" style="margin-top:18px" data-a="close">I saved it</button>`); }
  /* Setup steps that need the internet. */
  const ASYNC = {
    family: async () => { if (fam.st.code || !form.fam || form.fam === 'no') return; if (form.fam === 'start') await fam.start(form.fname.trim() || 'Our family', S.me.name || 'Me', 0); else { await fam.join(FM.readCode(form.code), under(18)); } autoMe(); },
    account: async () => { if (form.skip || (under(13) && !isKid())) return; const c = await acct.create(AC.cleanUser(form.user), form.pass); form.pass = ''; return () => codeSheet(c); }
  };
  function autoMe() { if (F()[fam.st.me] || !S.me.name) return; const l = FM.members(F()); if (!l.some(m => m.name.toLowerCase() === S.me.name.toLowerCase())) fam.addMe(S.me.name, freeColor()); }
  const freeColor = () => { const used = FM.members(F()).map(m => m.color); return [...Array(FM.COLORS).keys()].find(i => !used.includes(i)) ?? used.length % FM.COLORS; };
  const readAge = v => { const n = Number(v); return Number.isInteger(n) && n >= 4 && n <= 120 ? n : 0; };
  function setAge(n) { S.me.age = n; S.me.ageAt = n ? L.key(new Date()) : ''; if (!S.me.ready && n >= 18 && !S.quit.startDate) S.quit.plan = 'step'; if (under(13) && !quitList().some(([k]) => k === S.quit.what)) S.quit.what = 'games'; }
  function checkStep(id) {
    if (id === 'name' && !S.me.age) return 'Write your age as a number.';
    if (id === 'family' && !fam.st.code) { if (!form.fam) return 'Pick one.'; if (form.fam === 'join' && !FM.readCode(form.code)) return 'That code doesn\u2019t look right. It has 16 letters and numbers.'; }
    if (id === 'account' && !form.skip && !(under(13) && !isKid())) { const b = acctBad(); if (b) return b; }
    if (id === 'days' || id === 'extras') { const bad = $$('input[type=time]').some(i => !i.value); if (bad) return 'Fill in each time.'; }
    if (id === 'days' && S.me.role !== 'none' && !S.me.days.length) return 'Pick at least one day.';
    if (id === 'days' && S.me.wake === S.me.bed) return 'Your get up time and bedtime can\u2019t match.';
    if (id === 'quit' && S.quit.what === 'other' && !S.quit.other.trim()) return 'Write what you want to quit.';
    if (id === 'extras' && S.on.workout && !S.fit.days.length) return 'Pick at least one training day.';
    return '';
  }

  /* ---------- the routine survey: a few answers become a regular day ---------- */
  let sv = { i: 0, at: {}, was: '' };
  const SV = ['talk', 'days', 'needs', 'musts', 'day'], kid = x => under(18) && x;
  const peakField = () => `<h3 class="q">I have the most energy in the</h3>${seg('rt-peak', [['morning', 'Morning'], ['afternoon', 'Afternoon'], ['evening', 'Evening']], S.rt.peak, 'Best time')}`;
  const needsQ = h => `<${h}>What do you want more of?</${h}><p class="lead">${tkSaid() && S.rt.needs.length ? 'I picked these from what you told me. Change anything that\u2019s off.' : 'Pick up to four. Fewer is easier to stick to.'}</p><div class="picks">${Object.entries(RT.NEEDS).filter(([, x]) => !kid(x.grown)).map(([k, x]) => `<button type="button" class="pickb" data-a="rt-need" data-v="${k}" aria-pressed="${S.rt.needs.includes(k)}">${ico(x.icon)}<span>${x.name}</span>${dot}</button>`).join('')}</div>`;
  const mustsQ = h => `<${h}>What has to happen?</${h}><p class="lead">${S.rt.own.some(x => x.ai) ? 'Here\u2019s what I heard. Take out what\u2019s wrong and add what I missed.' : 'These always get a place. Skip this if nothing fits.'}</p>${ownTags()}${chips('rt-must', Object.entries(RT.MUSTS).filter(([, x]) => !kid(x[2])).map(([k, x]) => [k, x[0]]), x => S.rt.musts.includes(x), 'Every day')}
    <form id="rtown" class="add" style="margin-top:18px"><input name="own" maxlength="100" placeholder="Like: practice at 6" aria-label="Something else" autocomplete="off" enterkeyhint="done"><button class="btn">Add</button></form>`;
  const ownTags = () => S.rt.own.length ? `<div class="owns">${S.rt.own.map((x, i) => [x, i]).sort(([a], [b]) => L.rel(S, L.mins(a.time || '23:59')) - L.rel(S, L.mins(b.time || '23:59'))).map(([x, i]) => `<div class="tag"><span>${esc(x.title)}<small class="mute"> ${x.time ? L.clock(L.mins(x.time)) + ', ' : ''}${L.whenText(x, today())}</small></span><button type="button" data-a="rt-unown" data-v="${i}" aria-label="Remove ${esc(x.title)}">${ico('x')}</button></div>`).join('')}</div>` : '';
  /* What is already set, and what the routine adds around it. Times changed by hand win. */
  const setTasks = () => S.me.ready ? S.tasks.filter(x => x.id[0] !== 'r') : [...plan(), ...S.tasks];
  const rtMade = () => RT.make(S, today(), setTasks().filter(x => !off[x.id]).map(rtAt), sv.at);
  const rtAt = x => sv.at[x.id] ? { ...x, time: sv.at[x.id] } : x;
  /* The day as daylight, from getting up to bed. The dark parts are taken. */
  function dayline(all, job = true) {
    const w = L.rel(S, L.mins(S.me.wake)), b = L.rel(S, L.mins(S.me.bed)) || 1439, span = Math.max(60, b - w), d = S.me.role !== 'none' && S.me.days.length ? S.me.days[0] : 1, x = m => Math.max(0, Math.min(100, (m - w) / span * 100)).toFixed(2);
    const box = (a, len, c, l = '') => `<i class="${c}" style="left:${x(a)}%;width:${Math.max(.8, x(a + len) - x(a)).toFixed(2)}%">${l}</i>`, st = L.rel(S, L.mins(S.me.start)), en = L.rel(S, L.mins(S.me.end)), busy = job && S.me.role !== 'none' && S.me.days.length && en > st;
    const list = all.filter(t => t.days.includes(d) && t.id !== 'pbed');
    return `<div class="dayline" role="img" aria-label="Your day from ${L.clock(L.mins(S.me.wake))} to ${L.clock(L.mins(S.me.bed))}, with ${list.length} things in it">${busy ? box(st, en - st, 'job', `<span>${{ school: 'School', work: 'Work', both: 'Work and school' }[S.me.role]}</span>`) : ''}${list.map(t => box(L.rel(S, L.mins(t.time)), t.len || RT.LEN[t.id] || 15, 'bit')).join('')}</div><div class="dayends"><span>${L.clock(L.mins(S.me.wake))}</span><span>${L.clock(L.mins(S.me.bed))}</span></div>`;
  }
  const dayTitle = () => tk.making ? 'Building your day' : `${S.me.name ? `${esc(S.me.name)}, here\u2019s` : 'Here\u2019s'} your day`;
  function dayView() {
    if (tk.making) return `<p class="lead" role="status">Fitting it around what you told me. This takes a few seconds.</p><div class="making">${dayline([...setTasks(), ...S.rt.own.filter(x => x.time).map((x, i) => ({ ...x, id: 'o' + i }))])}</div>${S.rt.own.some(x => x.ai) ? `<div class="heard">${S.rt.own.filter(x => x.time).slice(0, 7).map((x, i) => `<p style="--n:${i}">${esc(x.title)}</p>`).join('')}</div>` : ''}`;
    const mine = rtMade(), old = setTasks().map(rtAt).filter(x => x.days.length || x.date === today()), all = [...old, ...mine].sort((a, b) => L.rel(S, L.mins(a.time)) - L.rel(S, L.mins(b.time)));
    const row = x => { const made = x.id[0] === 'r', set = !made && S.me.ready, small = [x.days.length === 7 ? '' : L.whenText(x, today()), made ? x.why && (S.rt.needs.some(k => RT.NEEDS[k] && RT.NEEDS[k].name === x.why) ? `For ${x.why[0].toLowerCase() + x.why.slice(1)}` : esc(x.why)) : set ? 'Already in your day' : ''].filter(Boolean).join('. ');
      return `<div class="rt-row${off[x.id] ? ' off' : ''}">${set ? `<span class="rt-t">${L.clock(L.mins(x.time))}</span>` : `<input type="time" class="rt-t" data-rt="${esc(x.id)}" value="${x.time}" aria-label="Time for ${esc(x.title)}">`}<span class="tx"><b>${esc(x.title)}</b>${small ? `<small>${small}</small>` : ''}</span>${set ? '' : `<button type="button" role="checkbox" aria-checked="${!off[x.id]}" aria-label="Keep ${esc(x.title)}" data-a="keep" data-id="${esc(x.id)}">${dot}</button>`}</div>`; };
    const most = all.filter(x => x.days.length !== 1), rare = all.filter(x => x.days.length === 1), parts = ['Morning', 'Afternoon', 'Evening'].map(p => [p, most.filter(x => L.partOf(S, x) === p)]).filter(p => p[1].length);
    return `<p class="lead">${mineOnly() ? esc(tk.lead || 'Built from what you told me about your day.') : tk.failed ? 'I couldn\u2019t reach the AI just now, so this is built from your answers on this phone.' : 'Same shape every day, so it gets easier.'}</p><p class="small mute" style="margin-top:8px">Tap a time to change it, or untick what doesn\u2019t fit.</p>${dayline(all.filter(x => !off[x.id]))}<h3 class="q">How full should it be?</h3>${seg('rt-load', [['light', 'Light'], ['steady', 'Steady'], ['full', 'Full']], S.rt.load, 'How full')}${parts.map(([n, l]) => `<h3 class="q">${n}</h3><div class="list">${l.map(row).join('')}</div>`).join('')}${rare.length ? `<h3 class="q">Once a week</h3><div class="list">${rare.map(row).join('')}</div>` : ''}`;
  }
  /* ---------- talking through a normal day: what they say decides what the routine is made of ---------- */
  const newTalk = () => ({ log: [], text: '', facts: {}, busy: false, done: false, making: false, failed: false, lead: '' });
  let tk = newTalk();
  const tkBusy = () => tk.busy, tkSaid = () => tk.log.some(m => m.me), mineOnly = () => S.rt.steps.length > 2;
  const CUES = [['sun', 'What time you get up, and what comes first'], ['target', 'Work, school, kids, whatever fills the middle'], ['moon', 'What your evening really looks like'], ['swap', 'Where it usually goes wrong']];
  function talkQ(h) {
    const said = tkSaid(), day = S.rt.own.filter(x => x.ai && x.time).map((x, i) => ({ ...x, id: 'o' + i }));
    return `<${h}>${said ? 'Your normal day' : 'Tell me about a normal day'}</${h}>${said ? `${dayline(day, !!tk.facts.role)}<div class="tk-log" role="log">${tk.log.map(m => `<div class="bubble${m.me ? ' me' : ''}">${m.busy ? '<span class="typing" aria-label="Thinking"><i></i><i></i><i></i></span>' : m.html}</div>`).join('')}</div>`
      : `<p class="lead">From waking up to falling asleep, like you\u2019d tell a friend. The messy parts help most.</p><ul class="cues">${CUES.map(([i, x]) => `<li>${ico(i)}<span>${x}</span></li>`).join('')}</ul>`}`;
  }
  const talkForm = () => `<form id="tkform" class="composer tall"><textarea name="q" rows="2" maxlength="1900" placeholder="${tkSaid() ? 'Answer, or add anything' : 'I get up around 7, then\u2026'}" aria-label="Describe your normal day" autocomplete="off" enterkeyhint="send">${esc(tk.text)}</textarea>${SR ? `<button type="button" class="mic" data-a="talk" aria-pressed="false" aria-label="Talk">${ico('mic')}</button>` : ''}<button class="go" aria-label="Send">${ico('send')}</button></form><p class="small mute fine">${aiOn() ? 'You\u2019re talking to AI, not a person. What you write here goes to Cloudflare\u2019s AI to build your day.' : `An automated helper that runs on your phone.${aiOk() ? ' With AI it understands far more. What you write would go to Cloudflare\u2019s AI. <button type="button" class="link" data-a="tk-ai">Turn on AI</button>' : ''}`}</p>`;
  /* The newest message is brought into view, and appears word by word. */
  function talkShown(box) {
    const el = $('.tk-log .bubble:last-child'), m = tk.log.at(-1); if (!el || !m || m.shown === !m.busy) return; m.shown = !m.busy; if (!m.busy && !m.me) reveal(el);
    if (box) box.scrollTo({ top: box.scrollHeight, behavior: calm() ? 'auto' : 'smooth' }); else el.scrollIntoView({ block: el.offsetHeight > 200 ? 'start' : 'end', behavior: calm() ? 'auto' : 'smooth' });
  }
  async function dayAI(body) {
    const r = await fetch(SYNC + '/coach', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ v: 3, turns: tk.log.filter(m => m.t).slice(-12).map(m => ({ me: !!m.me, t: m.t })), ...body, ...(paid() && S.me.plusId ? { session: S.me.plusId } : {}) }), ...(AbortSignal.timeout ? { signal: AbortSignal.timeout(35000) } : {}) });
    const d = await r.json().catch(() => ({})); if (!r.ok || typeof d.reply !== 'string') throw new Error('ai'); return d;
  }
  /* What was heard fills in the next questions. Only what is new is applied, so a hand-made change stays. */
  function heard(f, list) {
    f = f && typeof f === 'object' ? f : {}; const T = x => /^([01]\d|2[0-3]):[0-5]\d$/.test(x), was = tk.facts, fresh = k => f[k] !== undefined && JSON.stringify(f[k]) !== JSON.stringify(was[k]), days = l => L.ALL.filter(d => Array.isArray(l) && l.includes(d));
    if (fresh('wake') && T(f.wake) && f.wake !== S.me.bed) S.me.wake = f.wake; if (fresh('bed') && T(f.bed) && f.bed !== S.me.wake) S.me.bed = f.bed;
    if (fresh('peak') && ['morning', 'afternoon', 'evening'].includes(f.peak)) S.rt.peak = f.peak;
    if (fresh('role') && f.role && ['school', 'work', 'both', 'none'].includes(f.role.is)) { const r = f.role; S.me.role = r.is; if (T(r.start) && T(r.end)) { S.me.start = r.start; S.me.end = r.end; } if (days(r.days).length) S.me.days = days(r.days); }
    if (fresh('needs') && Array.isArray(f.needs)) { const l = f.needs.filter(k => RT.NEEDS[k] && !kid(RT.NEEDS[k].grown)).slice(0, 4); if (l.length) S.rt.needs = l; }
    if (Array.isArray(list) && (list.length || !S.rt.own.some(x => x.ai))) S.rt.own = [...S.rt.own.filter(x => !x.ai), ...list.filter(x => x && typeof x.title === 'string' && x.title.trim() && T(x.time)).slice(0, 16).map(x => ({ title: x.title.trim().slice(0, 80), time: x.time, days: days(x.days).length ? days(x.days) : [...L.ALL], ai: true, len: Math.min(240, Math.max(5, Math.round(+x.minutes) || 20)), sure: x.sure === true }))].slice(0, 24);
    tk.facts = { ...was, ...f }; tk.done = tk.done || f.done === true;
  }
  const LOCAL = ['Got it. What happens after that, until you go to bed?', 'Where does the day usually go wrong?', 'That\u2019s enough for me to work with. Tap Next and check what I heard.'];
  async function talkSay(text) {
    text = text.trim(); if (!text || tk.busy) return; const mine = tk; if (!tk.was && S.me.ready) tk.was = JSON.stringify([S.me, S.rt]); /* closing without using the routine puts everything back */ tk.log.push({ me: true, html: esc(text), t: text });
    const n = tk.log.filter(m => m.me).length, m = { me: false, html: '' }; tk.log.push(m);
    if (L.coachIntent(text) === 'crisis') { m.html = coachReply(text, {}); tk.log.at(-2).t = ''; return askAgain(); }
    const local = () => { const all = (tk.smart ? [text] : tk.log.filter(x => x.me && x.t).map(x => x.t)).join('. '), h = RT.hear(S, all, today()), kept = tk.smart ? S.rt.own.filter(x => x.ai).map(x => ({ ...x, minutes: x.len })) : [];
      /* Once the AI has understood part of the day, the phone only adds to it. */
      heard(h.facts, [...kept, ...h.day.filter(x => !kept.some(k => k.title.toLowerCase() === x.title.toLowerCase()))]); m.html = LOCAL[Math.min(n, 3) - 1]; m.t = m.html; };
    if (!aiOn()) { local(); askAgain(); return; }
    m.busy = tk.busy = true; askAgain();
    try { const d = await dayAI({}); if (tk !== mine) return; m.t = d.reply; m.html = talkHtml(d.reply); if (d.crisis) { m.html += '<a class="btn" href="tel:988">Call 988</a>'; for (const x of tk.log) x.t = ''; } else { tk.smart = true; heard(d.facts, d.day); if (tk.done) m.html += '<p class="mute">Tap Next to check what I heard, or keep talking.</p>'; } }
    catch (_) { if (tk !== mine) return; local(); m.html = `<p>I couldn\u2019t reach the AI, so I\u2019m reading this on your phone.</p><p>${m.html}</p>`; }
    m.busy = tk.busy = false; askAgain();
  }
  /* The hours that are really theirs. Without this, someone on nights gets steps in the middle of a shift. */
  function freeTimes() {
    const w = L.rel(S, L.mins(S.me.wake)), b = L.rel(S, L.mins(S.me.bed)) || 1439, off = L.dayStart(S), s = L.rel(S, L.mins(S.me.start)), e = L.rel(S, L.mins(S.me.end)), c = m => L.clock((m + off) % 1440), span = (x, y) => y - x >= 20 ? `${c(x)} to ${c(y)}` : '';
    if (S.me.role === 'none' || !S.me.days.length || e <= s) return `Awake and free around the fixed things: ${span(w, b)}.`;
    return `Free on work or school days: ${[span(w, Math.max(w, s - 30)), span(Math.max(w, e), b)].filter(Boolean).join(' and ')}. On other days: ${span(w, b)}.`;
  }
  /* The checked facts go back once more, and the steps that come back are for this person only. */
  function rtFacts() {
    const names = S.rt.needs.map(k => RT.NEEDS[k] && RT.NEEDS[k].name).filter(Boolean), when = x => `${L.clock(L.mins(x.time))}${x.days.length === 7 ? '' : ` (${L.whenText(x, today())})`}`, clean = x => String(x).replace(/\s+/g, ' ').slice(0, 80);
    return [`Gets up ${L.clock(L.mins(S.me.wake))}, in bed by ${L.clock(L.mins(S.me.bed))}.`, S.me.role !== 'none' && S.me.days.length ? `${{ school: 'School', work: 'Work', both: 'School and work' }[S.me.role]} ${L.clock(L.mins(S.me.start))} to ${L.clock(L.mins(S.me.end))}, ${L.whenText({ days: S.me.days }, today())}.` : 'No fixed work or school hours.',
      freeTimes(), `Most energy in the ${S.rt.peak}.`, names.length ? `Wants more of, most important first: ${names.join(', ')}.` : '', S.rt.musts.length ? `Has to happen: ${S.rt.musts.map(k => RT.MUSTS[k] && RT.MUSTS[k][0]).filter(Boolean).join(', ')}.` : '',
      `Fixed day: ${[...S.rt.own.map(x => `${x.time ? when(x) : 'any time'} ${clean(x.title)}`), ...setTasks().filter(x => x.days.length).map(x => `${when(x)} ${clean(x.title)}`)].slice(0, 36).join('; ') || 'nothing yet'}`].filter(Boolean).join('\n').slice(0, 3400);
  }
  const mark = t => { let h = 5381; for (const c of t) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
  async function makeSteps() {
    if (tk.making || !aiOn() || !S.rt.own.some(x => x.ai) && !tkSaid()) { S.rt.steps = []; return; }
    const ctx = rtFacts(), id = mark(ctx + tk.log.filter(m => m.me).length); if (S.rt.made === id && S.rt.steps.length) return;
    const mine = tk; tk.making = true; tk.failed = false; S.rt.steps = [];
    try { const d = await dayAI({ make: true, ctx }); if (tk !== mine) return; if (d.crisis) throw new Error('crisis'); S.rt.steps = d.steps.map(x => ({ title: String(x.title).slice(0, 80), time: x.time, days: RT.wholeDays(x.days, S.me), len: x.minutes, why: String(x.why || '').slice(0, 90) })); S.rt = L.normalize({ ...S, rt: S.rt }).rt; S.rt.made = id; tk.lead = d.reply; }
    catch (_) { if (tk !== mine) return; tk.failed = true; }
    tk.making = false; askAgain();
  }
  function surveySheet(start) {
    if (start) { sv = { i: 0, at: {}, was: JSON.stringify([S.tasks, S.rt, S.me]) }; off = {}; editing = 'schedule'; tk = newTalk(); }
    const id = SV[sv.i], was = isOpen() && !!$('.sv', sheet), body = { talk: () => talkQ('h2'), needs: () => needsQ('h2'), musts: () => mustsQ('h2'), days: () => `<h2>When does your day run?</h2>${scheduleFields()}${peakField()}`, day: () => `<h2>${dayTitle()}</h2>${dayView()}` }[id]();
    if (!was) {
      const from = isOpen(); clearInterval(timer); timer = null; delete sheet.dataset.nag; delete sheet.dataset.chat; sheet.dataset.sv = ''; shown = 'Routine';
      sheet.innerHTML = `<div class="ch sv"><div class="ch-sky" aria-hidden="true"><i></i><b></b></div><header class="sh-top"><h2 id="sheet-title" tabindex="-1">Your routine</h2><button class="icon-btn" data-a="close" aria-label="Close">${ico('x')}</button></header><div class="ch-scroll"><div class="sv-q"></div></div><div class="ch-foot"><div class="sv-talk"></div><p class="err" id="err" role="alert"></p><div class="sv-nav"></div></div></div>`;
      if (!sheet.open) sheet.showModal(); fitChat(); S2.show(); if (!from && !(history.state && history.state.sheet)) history.pushState({ sheet: 1 }, ''); $('#sheet-title').focus({ preventScroll: true });
    }
    const root = $('.sv', sheet), q = $('.sv-q', sheet), moved = q.dataset.q !== id, dir = Math.sign(sv.i - (+root.dataset.i || 0)); root.dataset.i = sv.i; root.style.setProperty('--p', sv.i / (SV.length - 1)); root.classList.toggle('busy', tkBusy() || tk.making); root.classList.toggle('tk', id === 'talk' && tkSaid());
    if (moved) { q.dataset.q = id; q.innerHTML = body; $('.ch-scroll', sheet).scrollTop = 0; $('#err').textContent = ''; if (was) M.enter(q, dir); $('.sv-talk', sheet).innerHTML = id === 'talk' ? talkForm() : ''; } else M.morph(q, body);
    if (id === 'talk') talkShown($('.ch-scroll', sheet));
    const box = $('#tkform textarea'); if (box) box.placeholder = tkSaid() ? 'Answer, or add anything' : 'I get up around 7, then\u2026';
    $('.sv-nav', sheet).innerHTML = `${sv.i ? `<button type="button" class="btn soft back" data-a="sv-go" data-v="-1" aria-label="Back">${ico('left')}</button>` : ''}<button type="button" class="btn${id === 'talk' && !tkSaid() ? ' soft' : ''}" data-a="sv-go" data-v="1" ${tkBusy() || tk.making ? 'disabled' : ''}>${id === 'day' ? 'Use this routine' : id === 'musts' ? 'Build my day' : id === 'talk' && !tkSaid() ? 'Skip this' : 'Next'}</button>`;
  }
  /* Made in the evening, the morning isn't counted as missed: what has already passed today starts tomorrow. */
  const fromNow = x => { const old = S.tasks.find(q => q.id === x.id && q.days.length); return old && old.from ? { ...x, from: old.from } : L.rel(S, L.mins(x.time)) < L.rel(S, nowMin()) - 15 ? { ...x, from: L.addDays(today(), 1) } : x; };
  const keepMade = () => rtMade().filter(x => !off[x.id]).map(({ why, len, ...x }) => fromNow(x));
  const askAgain = () => { save(); if (S.me.ready && isOpen() && $('.sv', sheet)) surveySheet(); else { render(); if (!S.me.ready && STEPS()[step] === 'talk') talkShown(); } };

  /* ---------- tasks ---------- */
  function quickBox() { return `<form id="quick" class="quick"><span>${ico('plus')}</span><input name="q" maxlength="400" value="${esc(quick)}" placeholder="Try: Gym every Mon at 5pm" aria-label="Add a task" autocomplete="off" enterkeyhint="done"><button class="btn" aria-label="Add task">Add</button></form><p class="hint" id="hint" aria-live="polite">${hint()}</p>`; }
  const hint = () => { const p = L.parseTask(quick, base()), ask = quick ? '' : onceAsk(); return ask ? ask : p ? `<b>${esc(p.title)}</b>, ${L.whenText(p, today())} at ${L.clock(L.mins(p.time || nextSlot()))}` : S.me.ready && L.ownOn(S, base()) >= capNow() - 2 && capNow() < 999 ? `${L.ownOn(S, base())} of ${capNow()} tasks of your own ${base() === today() ? 'today' : 'that day'}` : ''; };
  /* Something added for one day: offer to make it part of the routine, without getting in the way. */
  let once = null;
  const onceAsk = () => once && once.k === base() && once.ids.every(i => S.tasks.some(t => t.id === i && t.date)) ? `Added ${once.k === today() ? 'just for today' : `just for ${dayWord(once.k)}`}. Make it regular? <span class="presets"><button type="button" class="link" data-a="regular" data-v="0123456">Every day</button><button type="button" class="link" data-a="regular" data-v="12345">Weekdays</button><button type="button" class="link" data-a="regular" data-v="${L.wd(once.k)}">${fmt(once.k, { weekday: 'long' })}s</button></span>` : '';
  const base = () => S.me.ready && sel > today() ? sel : today();
  const nextSlot = () => { const m = Math.ceil((nowMin() + 5) / 30) * 30; return L.hhmm(base() === today() && L.rel(S, m) > L.rel(S, nowMin()) ? m : 540); };
  const taskFrom = p => ({ id: uid('t'), title: p.title, time: p.time || nextSlot(), days: p.days, area: p.area, ...(p.date ? { date: p.date } : { from: today() }) });
  const capNow = () => PAYWALL ? L.ROOM[S.me.tier || ''] ?? L.ROOM[''] : Infinity, PLAN = { '': 'free plan', zen: 'Zen plan', waterfall: 'Waterfall plan', summit: 'Summit plan' };
  const fullLine = r => `${r.day === today() ? 'Today' : fmt(r.day, { weekday: 'long' })} already has ${r.cap} tasks of your own, the most the ${PLAN[S.me.tier || '']} holds.`;
  /* Out of room: say so, then show the plans. During setup, just say so. */
  const outOfRoom = r => S.me.ready ? nagSheet(`${fullLine(r)} ${r.no.length > 1 ? `${r.no.length} tasks weren\u2019t added.` : `\u201c${esc(r.no[0].title)}\u201d wasn\u2019t added.`}`) : toast(fullLine(r));
  function addQuick(text) {
    let l = L.parseMany(text, base()).map(taskFrom); if (!l.length) return toast('Write what you want to do.');
    const room = L.fitRoom(S, l, Date.now(), capNow()); l = room.ok; if (!l.length) return outOfRoom(room);
    S.tasks.push(...l); quick = ''; const o = l.filter(x => x.date === base()); once = o.length && o.length === l.length ? { k: base(), ids: o.map(x => x.id) } : null; save(); render(); if (room.no.length) return outOfRoom(room); const i = $('#quick input'); if (i) i.focus({ preventScroll: true });
    const hidden = l.length === 1 && S.me.ready && !L.tasksFor(S, sel).includes(l[0]);
    toast(l.length > 1 ? `${l.length} tasks added.` : hidden ? `Added for ${L.whenText(l[0], today())}.` : 'Task added.', () => { S.tasks = S.tasks.filter(t => !l.includes(t)); });
  }
  function taskSheet(t) {
    const n = t || { id: '', title: '', time: nextSlot(), days: [], area: 'mind', date: base() }, once = !n.days.length;
    open(t ? 'Edit task' : 'New task', `<form id="taskform" data-id="${esc(n.id)}"><label class="f">Task<input name="title" maxlength="80" value="${esc(n.title)}" autocomplete="off"></label><div class="two"><label class="f">Time<input type="time" name="time" value="${n.time}"></label><label class="f">Type<select name="area">${L.AREAS.map(a => `<option value="${a}" ${a === n.area ? 'selected' : ''}>${AN[a]}</option>`).join('')}</select></label></div>
      <h3 class="q">Repeat on</h3>${chips('tday', DAYS, x => n.days.includes(x), 'Repeat on')}<div class="presets"><button type="button" class="link" data-a="tset" data-v="0123456">Every day</button><button type="button" class="link" data-a="tset" data-v="12345">Weekdays</button><button type="button" class="link" data-a="tset" data-v="">Just once</button></div>
      <label class="f" id="oncef" ${once ? '' : 'hidden'}>Date<input type="date" name="date" value="${n.date || base()}"></label><p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:20px">Save task</button>${t ? `<div class="two" style="margin-top:10px">${once ? '' : `<button type="button" class="btn soft" data-a="skip" data-id="${t.id}">Skip this day</button>`}<button type="button" class="btn danger" data-a="del-task" data-id="${t.id}">Delete</button></div>` : ''}</form>`);
  }
  /* A task can only be checked off once its time has come. */
  const waits = (k, t) => !isDone(k, t.id) && L.dueAt(S, k, t) > Date.now(), dotFor = (k, t) => waits(k, t) ? dot.replace('dot', 'dot wait') : dot;
  function taskRow(k, t) {
    let note = '', go = '';
    if (t.link && t.link.startsWith('meal:') && S.on.meals) { const m = L.mealFor(S, k, t.link.slice(5)); if (m) note = m.name; go = 'meals'; }
    if (t.link === 'workout' && S.on.workout) { note = L.planFor(S, k).title; go = 'workout'; }
    return `<div class="item a-${t.area}"><button class="task" role="checkbox" aria-checked="${isDone(k, t.id)}" data-a="task" data-id="${esc(t.id)}" ${waits(k, t) ? 'aria-disabled="true"' : ''}><span class="at">${L.clock(L.mins(t.time)).replace(/\s?([AP]M)$/i, '<small>$1</small>')}</span>${dotFor(k, t)}<span class="tx"><b>${esc(t.title)}</b>${note ? `<small>${esc(note)}</small>` : ''}</span></button>${go ? `<button class="side" data-a="tab" data-t="${go}" aria-label="Open ${go}">${ico(AI[t.area])}</button>` : ''}<button class="side" data-a="edit-task" data-id="${esc(t.id)}" aria-label="Edit ${esc(t.title)}">${ico('own')}</button></div>`;
  }

  /* ---------- Today ---------- */
  const MOODS = [[1, 'Rough'], [2, 'Low'], [3, 'Okay'], [4, 'Good'], [5, 'Great']];
  function vToday() {
    const k = sel, t = today(), isT = k === t, p = L.progress(S, k, t), list = L.tasksFor(S, k), next = isT ? L.nextTask(S, k, nowMin()) : null, h = new Date().getHours(), d = peek(k);
    const hi = h < 5 || h >= 21 ? 'Good night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening', parts = ['Morning', 'Afternoon', 'Evening'].map(x => [x, list.filter(y => L.partOf(S, y) === x)]).filter(x => x[1].length);
    const late = next && L.rel(S, L.mins(next.time)) <= L.rel(S, nowMin()), goal = S.on.quit ? L.useGoal(S, k) : null, tip = S.struggles.length ? S.struggles[Math.abs(L.diffDays('2026-01-05', k)) % S.struggles.length] : null;
    const clear = isT && clearDays();
    const cut = isT && L.tapering(S, k), big = cut ? `<div class="bignum"><b>${goal}</b><span>${goal === 1 ? 'or none' : 'at most'} today</span></div>` : clear === null ? '' : `<div class="bignum"><b>${clear}</b><span>${clear === 1 ? 'day' : 'days'} clear</span></div>`;
    const body = `<div class="sum moves">${!p.total ? '<b>Nothing planned.</b><p>Add one small thing below.</p>' : p.done === p.total ? '<b>That\u2019s the whole list.</b><p>Rest easy.</p>' : next ? `<button class="next moves" data-a="task" data-id="${esc(next.id)}" aria-label="Mark done: ${esc(next.title)}"><span><small>${late ? 'Now' : 'Next, ' + L.clock(L.mins(next.time))}</small><b>${esc(next.title)}</b></span>${dotFor(k, next)}</button>` : k < t ? '<b>Looking back.</b><p>You can still check things off.</p>' : '<b>Coming up.</b><p>Plan it now, relax later.</p>'}</div>`;
    return hero(isT ? 'Today' : fmt(k, { weekday: 'long' }), longDay(k), isT ? big + coachCard(body) : body) + dayStrip() + `<div class="pad">
      ${isT ? nudge() : ''}
      ${goal !== null ? `<button class="card row" data-a="tab" data-t="support"><span class="badge">${ico('shield')}</span><span class="tx"><b>${goal === 0 ? `${isT ? 'Today' : fmt(k, { weekday: 'long' })}: no ${esc(quitName())}` : `${isT ? 'Today' : fmt(k, { weekday: 'long' })}: ${goal} at most`}</b><small>${goalLine(k, goal)}</small></span>${ico('right')}</button>` : ''}
      ${parts.map(([n, l]) => `<section class="sec"><div class="row-h"><h2>${n}</h2><span class="tally">${l.filter(x => isDone(k, x.id)).length} of ${l.length}</span></div><div class="list">${l.map(x => (isT && next && x.id === next.id && !late ? '<div class="nowline">Now</div>' : '') + taskRow(k, x)).join('')}</div></section>`).join('') || `<section class="sec"><div class="card empty"><b>A clear day</b><p class="mute">Tap an idea to add it.</p>${chips('idea', Object.values(D.IDEAS).map(x => [x[Math.abs(L.diffDays('2026-01-05', k)) % 3]]).map(([x]) => [x, x]), () => false, 'Ideas')}</div></section>`}
      <section class="sec">${quickBox()}</section>
      ${isT ? myChores() : ''}
      ${isT && tip ? `<section class="sec"><h2>Your plan for hard moments</h2><button class="card row" data-a="struggle" data-id="${tip.id}"><span class="badge">${ico((D.STRUGGLES[tip.kind] || {}).icon)}</span><span class="tx"><b>${tip.then ? `When ${esc(tip.when || 'it gets hard')}, ${esc(tip.then)}.` : esc(tip.title)}</b>${tip.then ? '' : '<small>Tap to make a plan for it.</small>'}</span></button></section>` : ''}
      ${k <= t ? `<section class="sec"><h2>${isT ? 'How are you feeling?' : 'How the day felt'}</h2><div class="card"><div class="moods" role="group" aria-label="Mood">${MOODS.map(([n, l]) => `<button data-a="mood" data-v="${n}" aria-pressed="${d.mood === n}">${duo('m' + n)}<small>${l}</small></button>`).join('')}</div><textarea data-note rows="2" maxlength="600" placeholder="One line about today (optional)" aria-label="Note about the day">${esc(d.note || '')}</textarea></div>${d.mood === 1 ? '<div class="card" style="margin-top:12px"><b>That sounds like a hard day</b><p class="mute">Tell someone you trust. If you might hurt yourself, call or text 988 in the US, or your local emergency number. It\u2019s free and open all day and night.</p><a class="link" href="tel:988">Call 988</a></div>' : ''}</section>` : ''}</div>`;
  }
  /* The planner: reads your day back to you, and fits in whatever you say or type. */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let draft = [], said = '', rec = null;
  function briefing() {
    const k = today(), now = L.rel(S, nowMin()), left = L.tasksFor(S, k).filter(t => !isDone(k, t.id)), ahead = left.filter(t => L.rel(S, L.mins(t.time)) >= now);
    if (!left.length) return L.tasksFor(S, k).length ? 'Everything on today\u2019s list is done.' : 'Nothing planned yet. Tell me what\u2019s happening.';
    const say = t => `${esc(t.title)} at ${L.clock(L.mins(t.time))}`, late = left.length - ahead.length;
    return `${ahead.length ? `Next is ${say(ahead[0])}${ahead[1] ? `, then ${say(ahead[1])}` : ''}.` : 'Nothing else is timed for today.'}${late ? ` ${late} earlier ${late === 1 ? 'thing is' : 'things are'} still open.` : ''}`;
  }
  const RANK = { '': 0, zen: 1, waterfall: 2, summit: 3 }, paid = () => RANK[S.me.tier] || 0, rank = () => PAYWALL ? paid() : RANK.summit, pro = () => rank() > 0;
  /* A calm offer. The X only answers on the third tap. The back button still closes it. */
  function nagSheet(why) {
    plusSheet(why);
    sheet.dataset.nag = '1'; const x = $('[data-a=close]', sheet); x.dataset.a = 'nag-x'; x.dataset.left = 3; x.classList.add('nag-x');
  }
  let cried = '';
  function plannerSheet() {
    /* once a day, someone who cancelled gets the sad version before the planner */
    if (S.me.lapsed && !pro() && cried !== today()) { cried = today(); return nagSheet(); }
    draft = []; planNote = '';
    open('Plan my day', `<p class="brief">${briefing()}</p><form id="planform"><label class="f" for="plantext">What are you doing today?</label><textarea id="plantext" name="q" rows="5" maxlength="1200" placeholder="Work 9 to 5, gym after work, call mom tonight">${esc(said)}</textarea>${!pro() ? `<button type="button" class="btn soft mic" data-a="nag">${ico('mic')}<span>Talk (Zen)</span></button>` : SR ? `<button type="button" class="btn soft mic" data-a="talk" aria-pressed="false">${ico('mic')}<span>Talk</span></button>` : ''}<p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:10px">Fit it into my day</button></form><div id="planout" aria-live="polite"></div>${pro() ? '' : '<button type="button" class="nag" data-a="nag">You\u2019re on the basic planner. See plans</button>'}<p class="small mute" id="planfoot" style="margin-top:14px">${aiOn() && pro() ? 'AI plans this. What you write, your tasks and your usual times go to Cloudflare\u2019s AI. <button type="button" class="link" data-a="page" data-v="data">What\u2019s sent</button>' : 'The planner works on your phone and sends nothing to Reset.'}${SR ? ' If you use Talk, your browser\u2019s speech service turns your voice into text.' : ' You can use the microphone on your keyboard to speak.'}</p>`);
  }
  let planNote = '', planAI = false;
  const longText = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} hr${m % 60 ? ` ${m % 60} min` : ''}`;
  const dayWord = k => k === today() ? 'today' : k === L.addDays(today(), 1) ? 'tomorrow' : fmt(k, { weekday: 'long', month: 'short', day: 'numeric' });
  const draftDay = l => { const d = [...new Set(l.map(x => x.days.length ? 'r' : x.date))]; return d.length === 1 && d[0] !== 'r' ? d[0] : ''; };
  const canAdd = x => !x.had && !x.full && !x.locked && !x.past && !!x.time;
  const planBlock = (x, one) => x.locked ? 'Included with Zen' : x.full ? 'No free time left' : x.past ? 'This time has passed' : x.had ? 'Already on your list' : x.clash ? `Overlaps ${esc(x.clash)}` : `${longText(x.dur)}${x.days.length ? `, ${L.whenText(x, today())}` : one ? '' : `, ${dayWord(x.date)}`}`;
  /* The plan replaces the form, so nothing shows through behind it. "Start over" brings the form back. */
  function showDraft() {
    const out = $('#planout'), form = $('#planform'), n = draft.length, one = draftDay(draft); if (!out) return;
    form.hidden = !!n; $('.brief', sheet)?.toggleAttribute('hidden', !!n); const foot = $('#planfoot'); if (foot) foot.hidden = !!n;
    out.innerHTML = n ? `${planNote ? `<div class="bubble plan-say">${planNote}</div>` : ''}<h3 class="q">${one ? `Your plan for ${dayWord(one)}` : 'Your plan'}</h3><div class="list">${draft.map((x, i) => `<div class="item a-${x.area}${canAdd(x) ? '' : ' off'}"><div class="task"><span class="at">${x.time ? L.clock(L.mins(x.time)).replace(/\s?([AP]M)$/i, '<small>$1</small>') : '--'}</span><span class="tx"><b>${esc(x.title)}</b><small>${planBlock(x, one)}</small></span></div><button type="button" class="side" data-a="plan-drop" data-v="${i}" aria-label="Leave out ${esc(x.title)}">${ico('x')}</button></div>`).join('')}</div>${keepAsk(draft)}${planAI ? `<form id="planfix" class="coach-input"><input name="q" maxlength="600" placeholder="Change something" aria-label="Change the plan" autocomplete="off" enterkeyhint="send"><button aria-label="Send">${ico('send')}</button></form><p class="err" id="fixerr" role="alert"></p>` : ''}<div class="acts2"><button type="button" class="link quiet" data-a="plan-over">Start over</button></div>${planAI ? '<p class="small mute">Planned by AI. It can be wrong, so check the times.</p>' : ''}${pro() ? '' : '<button type="button" class="nag" data-a="nag">Zen fits these around your day</button>'}` : '';
  }
  /* AI when it is on. If it can't be reached, the phone makes a simpler plan and says so. */
  async function buildDraft(text) {
    said = String(text || '').trim(); $('#err').textContent = ''; if (!said) { $('#err').textContent = 'Tell me at least one thing you\u2019re doing.'; return; }
    if (L.coachIntent(said) === 'crisis') { $('#planout').innerHTML = `<div class="bubble plan-say" style="margin-top:18px">${coachReply(said)}</div>`; return; }
    if (!(pro() && aiOn())) return phoneDraft('');
    const btn = $('#planform .btn:not(.soft)'), label = btn.textContent; btn.disabled = true; btn.textContent = 'Reading your day'; btn.classList.add('busy');
    const a = await aiCall(said, []); if (!btn.isConnected) return;
    btn.disabled = false; btn.textContent = label; btn.classList.remove('busy');
    if (a.err) return phoneDraft(a.err);
    draft = L.fromAI(S, a.plan, today(), nowMin()); planAI = true; planNote = talkHtml(a.reply);
    if (!draft.length) { $('#planout').innerHTML = `<div class="bubble plan-say" style="margin-top:18px">${planNote || 'Tell me at least one thing you\u2019re doing.'}</div>`; return; }
    showDraft(); sheet.scrollTo({ top: 0 });
  }
  function phoneDraft(why) {
    planAI = false; planNote = why ? `${why} Here\u2019s a simpler plan made on your phone.` : ''; draft = L.planText(S, said, today(), nowMin(), !pro());
    if (!draft.length) { $('#planform').hidden = false; $('#planout').innerHTML = ''; $('#err').textContent = why || 'Tell me at least one thing you\u2019re doing.'; return; }
    showDraft(); sheet.scrollTo({ top: 0 });
  }
  async function fixDraft(text, form) {
    if (!text.trim()) return; if (L.coachIntent(text) === 'crisis') { form.outerHTML = `<div class="bubble plan-say">${coachReply(text)}</div>`; return; } const i = $('input', form), b = $('button', form); i.disabled = b.disabled = true; form.classList.add('busy');
    const a = await aiCall(text, [{ me: true, t: said }, { me: false, t: planNote.replace(/<[^>]+>/g, ' ') }], draft); if (!form.isConnected) return;
    const next = a.err ? [] : L.fromAI(S, a.plan, today(), nowMin());
    if (!next.length) { i.disabled = b.disabled = false; form.classList.remove('busy'); $('#fixerr').textContent = a.err || a.reply || 'I couldn\u2019t change that. Try saying it another way.'; return; }
    draft = next; planNote = talkHtml(a.reply); showDraft(); sheet.scrollTo({ top: 0 });
  }
  /* Everything new gets the same question: only this once, or part of the routine? */
  function keepAsk(l, i = '') {
    const ones = l.filter(x => canAdd(x) && !x.days.length), one = draftDay(ones), n = ones.length;
    if (!n) return `<button type="button" class="btn" style="margin-top:18px" data-a="plan-add" data-v="${i}">Add to my routine</button>`;
    return `<p class="keepq">${n > 1 ? 'Are these' : 'Is this'} just for ${one ? dayWord(one) : 'this once'}, or part of your routine?</p><div class="two"><button type="button" class="btn" data-a="plan-add" data-v="${i}">Just ${one === today() ? 'today' : one && one === L.addDays(today(), 1) ? 'tomorrow' : 'this once'}</button><button type="button" class="btn soft" data-a="plan-keep" data-v="${i}">Make it regular</button></div>`;
  }
  let kp = null;
  function keepBody() {
    const n = kp.on.length, rest = kp.list.length - n;
    return `${kp.list.length > 1 ? `<h3 class="q" style="margin-top:6px">Which ones repeat?</h3><div class="list">${kp.list.map((x, i) => `<button type="button" class="task" role="checkbox" aria-checked="${kp.on.includes(i)}" data-a="kp-on" data-v="${i}"><span class="at">${L.clock(L.mins(x.time)).replace(/\s?([AP]M)$/i, '<small>$1</small>')}</span><span class="tx"><b>${esc(x.title)}</b></span>${dot}</button>`).join('')}</div>` : `<p class="brief">${esc(kp.list[0].title)} at ${L.clock(L.mins(kp.list[0].time))}</p>`}
      <h3 class="q">On which days?</h3>${chips('kp-day', DAYS, x => kp.days.includes(x), 'Days')}<div class="presets"><button type="button" class="link" data-a="kp-set" data-v="0123456">Every day</button><button type="button" class="link" data-a="kp-set" data-v="12345">Weekdays</button><button type="button" class="link" data-a="kp-set" data-v="06">Weekends</button></div>
      ${rest ? `<p class="small mute" style="margin-top:14px">The other ${rest === 1 ? 'one is' : `${rest} are`} added just this once.</p>` : ''}<button type="button" class="btn" style="margin-top:22px" data-a="kp-save" ${n && kp.days.length ? '' : 'disabled'}>Add to my routine</button>`;
  }
  function keepSheet() {
    const list = draft.filter(x => canAdd(x) && !x.days.length); if (!list.length) return addDraft();
    kp = { list, on: list.map((_, i) => i), days: [...L.ALL] }; open('Make it regular', `<div id="keepbody">${keepBody()}</div>`);
  }
  const keepDraw = () => M.morph($('#keepbody'), keepBody());
  function addDraft(regular = []) {
    const one = x => ({ id: uid('t'), title: x.title, time: x.time, days: [], area: x.area, date: x.date });
    /* A regular task planned for a day outside its week still shows on the day it was planned for. */
    const want = draft.filter(canAdd).flatMap(x => regular.includes(x) ? [{ ...one(x), date: undefined, days: [...kp.days], from: x.date }, ...(kp.days.includes(L.wd(x.date)) ? [] : [one(x)])].map(({ date, ...o }) => date ? { ...o, date } : o) : x.days.length ? [{ id: uid('t'), title: x.title, time: x.time, days: [...x.days], area: x.area, from: today() }] : [one(x)]);
    if (!want.length) return toast('There\u2019s nothing new to add.');
    const room = L.fitRoom(S, want, Date.now(), capNow()), add = room.ok; if (!add.length) return outOfRoom(room);
    const old = [...S.tasks]; S.tasks = [...S.tasks, ...add]; said = ''; const first = add.map(x => x.date || x.from || today()).sort()[0]; save(); close(); tab = 'today'; sel = first; render(true); toast(regular.length ? `${regular.length === 1 ? 'It\u2019s' : `${regular.length} things are`} part of your routine now.` : `${add.length} added to ${dayWord(first)}.`, () => { S.tasks = old; }); if (room.no.length) outOfRoom(room); else if (!pro()) nagSheet();
  }
  /* The box grows with the message, but with the keyboard up it never takes more than a quarter of what is left. */
  const grow = b => {
    const c = b.closest('.composer'); if (!c) return; const v = window.visualViewport, max = room.up && v ? Math.min(120, Math.max(48, Math.floor((v.height * .27 - 24) / 24) * 24 + 24)) : 132, box = isOpen() && $('.ch-scroll', sheet);
    b.style.height = 'auto'; b.style.height = `${Math.max(48, Math.min(b.scrollHeight, max))}px`; if (!b.value) b.style.height = ''; b.scrollTop = b.scrollHeight; if (room.up && box) box.scrollTop = box.scrollHeight;
  };
  function talk(btn) {
    if (rec) return rec.stop();
    const box = $('[name=q]', btn.closest('form')), base = box.value.trim(), label = t => { btn.setAttribute('aria-pressed', t); const s = $('span', btn); if (s) s.textContent = t ? 'Listening. Tap to stop' : 'Talk'; else btn.setAttribute('aria-label', t ? 'Stop listening' : 'Talk'); };
    rec = new SR(); rec.lang = navigator.language || 'en-US'; rec.continuous = true; rec.interimResults = true;
    rec.onresult = e => { box.value = `${base}${base ? ', ' : ''}${[...e.results].map(r => r[0].transcript.trim()).join(', ')}`.slice(0, box.maxLength); grow(box); if (box.form.id === 'tkform') tk.text = box.value; };
    rec.onerror = e => { if (e.error !== 'aborted' && e.error !== 'no-speech') toast(e.error === 'not-allowed' ? 'The microphone is blocked here. Type it, or allow the microphone in your browser\u2019s settings.' : 'Couldn\u2019t hear you. Type it, or use your keyboard\u2019s microphone.'); };
    rec.onend = () => { rec = null; if (btn.isConnected) label(false); };
    try { rec.start(); label(true); } catch (_) { rec = null; toast('Talking isn\u2019t available here. Use your keyboard\u2019s microphone.'); }
  }
  /* The coach. */
  let chat = [], chatDay = '';
  const said_ = (me, html, note) => chat.push({ me, html, note });
  function greeting(short) {
    const h = new Date().getHours(), t = today(), clear = clearDays(), y = L.progress(S, L.addDays(t, -1), t);
    const hi = `Hi${S.me.name ? ' ' + esc(S.me.name) : ''}.`;
    const streak = clear === null ? '' : clear ? ` ${clear} ${clear === 1 ? 'day' : 'days'} without ${esc(quitName())}. Keep it going.` : ` Today is day one without ${esc(quitName())}. That counts.`;
    const back = y.total ? ` Yesterday you did ${y.done} of ${y.total}.` : '';
    const hard = rank() >= 2 ? L.hardHour(S) : null, warn = hard !== null && (hard - h + 24) % 24 <= 3 && hard !== h ? ` Around ${L.clock(hard * 60)} is usually hard for you. Want something lined up before then?` : '';
    return `${hi}${short ? '' : streak}${warn}${h >= 18 ? ' How did today go?' : (y.done ? back : '') || ' What\u2019s your day look like?'}`;
  }
  /* The coach lives behind the chat button. Today keeps one line, the next thing, and Plan my day. */
  const coachCard = next => `<section class="coach" aria-label="Today at a glance"><p class="say">${greeting(true)}</p>${next}${bar('planner', 'Plan my day', 'plan', 'Say it or type it. It finds the time.')}${S.rt.at ? '' : bar('routine', 'Build my routine', 'sun', 'Tell me about a normal day and I\u2019ll fit it to you.')}</section>`;
  /* What the coach can do right now, read from the day itself, most useful first. */
  function coachMoves() {
    const k = today(), l = L.tasksFor(S, k), open_ = l.filter(x => !isDone(k, x.id)), now = L.rel(S, nowMin()), late = open_.filter(x => L.rel(S, L.mins(x.time)) < now - 15), next = L.nextTask(S, k, nowMin()), h = new Date().getHours();
    return [
      late.length > 1 && ['rescue', 'rescue', 'Rescue my day', `${late.length} things slipped. Fit them in later.`],
      ['planner', 'plan', h >= 18 ? 'Plan tomorrow' : 'Plan my day', 'Say it or type it. It finds the time.'],
      !S.rt.at && ['routine', 'sun', 'Build my routine', 'Tell me about a normal day and I\u2019ll fit it to you.'],
      S.on.quit && ['coach-crave', 'wind', 'I\u2019m craving', 'Get through the next few minutes.'],
      open_.length > 0 && ['coach-next', 'list', 'What\u2019s next?', next ? `${esc(next.title)}, ${L.clock(L.mins(next.time))}` : `${open_.length} left today`],
      ['coach-progress', 'chart', 'How I\u2019m doing', l.length ? `${l.length - open_.length} of ${l.length} done today` : 'Your streak so far'],
      late.length < 2 && ['rescue', 'rescue', 'Rescue my day', 'Move what you missed.'],
      ['focus', 'target', 'Focus timer', 'One thing, no distractions.'],
      S.rt.at && ['routine', 'sun', 'Change my routine', 'Answer again and rebuild it.']
    ].filter(Boolean);
  }
  function opener() {
    const h = new Date().getHours(), n = S.me.name ? `, ${esc(S.me.name)}` : '';
    return h < 5 ? `Still up${n}?` : h < 12 ? `Good morning${n}. What does today need?` : h < 18 ? `What do you need right now${n}?` : `How did today go${n}?`;
  }
  /* AI is on from the start in most places. Europe's health-data rules need a clear yes first, and 16 or over in much of the EU,
     so there it waits for "Turn on AI". The phone's time zone decides, and never leaves the phone. Turning AI off always sticks. */
  const zone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) { return ''; } };
  const askFirst = () => /^(Europe|Arctic)\/|^Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)|^Africa\/Ceuta|^Asia\/(Nicosia|Famagusta)/.test(zone());
  const aiOk = () => S.me.age >= (askFirst() && zone() !== 'Europe/London' ? 16 : 13);
  const aiOn = () => aiOk() && !S.me.aiNo && (!askFirst() || !!S.me.aiYes);
  /* Said when an AI chat starts and again as it goes on: every hour under 18, every three hours otherwise. */
  let toldAI = 0;
  const tellAI = () => { const late = chat.length > 2 && toldAI; if (Date.now() - toldAI < (under(18) ? 1 : 3) * 36e5) return; toldAI = Date.now(); said_(false, `<p><b>You\u2019re chatting with AI, not a human.</b> It doesn\u2019t have feelings and it can be wrong.${late ? ' You\u2019ve been here a while, so this is a good time for a break.' : ''}</p>`, true); };
  /* What someone is quitting only goes along when the chat is about it. Planning a day doesn't need it. */
  const HABIT = /\b(quit\w*|clean|sober|crav\w*|urges?|tempt\w*|streak|slip\w*|relaps\w*|clear|bored\w*|habit|smok\w*|vap(?:e|es|ed|ing)|weed|cannabis|drink(?:s|ing)?|drunk|alcohol|nicotine|cigarettes?|gambl\w*|porn)\b/i;
  const aboutHabit = list => list.some(x => HABIT.test(x));
  /* Everything the AI is told about someone's day. Nothing else leaves the phone. */
  function coachContext(plan, habit) {
    const k = today(), t = L.addDays(k, 1), n = new Date(), clean = x => String(x).replace(/\s+/g, ' ').slice(0, 80), line = l => l.slice(0, 24).map(x => `${L.clock(L.mins(x.time))} ${clean(x.title)}`).join('; ') || 'nothing';
    const c = clearDays(), list = L.tasksFor(S, k), y = L.progress(S, L.addDays(k, -1), k), busy = S.me.role !== 'none' && S.me.days.length;
    return [`Now: ${fmt(k, { weekday: 'long' })} ${k}, ${L.clock(n.getHours() * 60 + n.getMinutes())}`, `Tomorrow: ${fmt(t, { weekday: 'long' })} ${t}`,
      `Usually gets up ${L.clock(L.mins(S.me.wake))}, in bed by ${L.clock(L.mins(S.me.bed))}.${busy ? ` ${{ school: 'School', work: 'Work', both: 'School and work' }[S.me.role]} usually starts ${L.clock(L.mins(S.me.start))}${S.rt.at ? ` and ends ${L.clock(L.mins(S.me.end))}` : ''} on ${L.whenText({ days: S.me.days }, k)}.` : ''}`,
      c === null || !habit ? '' : `Quitting ${clean(quitName())}, ${c} ${c === 1 ? 'day' : 'days'} clear.`, y.total ? `Yesterday: ${y.done} of ${y.total} done.` : '',
      `Still to do today: ${line(list.filter(x => !isDone(k, x.id)))}`, `Done today: ${line(list.filter(x => isDone(k, x.id)))}`, `Already on tomorrow's list: ${line(L.tasksFor(S, t))}`,
      plan && plan.length ? `CURRENT DRAFT (not added yet): ${plan.map(x => `${x.days.length ? `every ${L.whenText(x, k)}` : x.date} ${x.time || ''} ${x.dur} min ${clean(x.title)}`).join('; ')}` : ''].filter(Boolean).join('\n').slice(0, 3900);
  }
  /* The answer as plain text: only line breaks and simple lists are kept. */
  function talkHtml(text) {
    let html = '', list = false;
    for (const raw of String(text || '').replace(/\*\*|__|`/g, '').split(/\n+/)) {
      const l = raw.trim(); if (!l) continue; const m = l.match(/^(?:[-*\u2022]|\d{1,2}[.)])\s+(.+)$/);
      if (m) html += `${list ? '' : '<ul class="say-list">'}<li>${esc(m[1])}</li>`; else html += `${list ? '</ul>' : ''}<p>${esc(l.replace(/^#+\s*/, ''))}</p>`;
      list = !!m;
    }
    return html + (list ? '</ul>' : '');
  }
  async function aiCall(text, hist, plan) {
    try {
      const r = await fetch(SYNC + '/coach', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ v: 2, msg: text.slice(0, 1500), ctx: coachContext(plan, aboutHabit([text, ...hist.filter(h => h.me).map(h => h.t)])), hist, ...(paid() && S.me.plusId ? { session: S.me.plusId } : {}) }), ...(AbortSignal.timeout ? { signal: AbortSignal.timeout(45000) } : {}) });
      const d = await r.json().catch(() => ({}));
      if (r.status === 429) return { err: d.why === 'month' ? 'You\u2019ve used this month\u2019s AI answers.' : d.why === 'day' ? 'You\u2019ve used today\u2019s AI answers. More tomorrow.' : d.why === 'busy' ? 'AI answers are full for today.' : 'That was a lot at once. Try again in a minute.' };
      if (!r.ok || typeof d.reply !== 'string') throw new Error('ai');
      return d;
    } catch (_) { return { err: 'I couldn\u2019t reach the AI just now.' }; }
  }
  const planList = (l, i) => { const one = draftDay(l); return `<ul class="plan-list">${l.map(x => `<li><b>${x.time ? L.clock(L.mins(x.time)) : '\u2013'}</b><span>${esc(x.title)}${canAdd(x) ? x.clash || x.days.length || !one ? ` <small>${planBlock(x, one)}</small>` : '' : ` <small>${planBlock(x, one)}</small>`}</span></li>`).join('')}</ul>${l.some(canAdd) ? keepAsk(l, i) : ''}`; };
  async function askAI(text, m, kind) {
    const i = chat.indexOf(m), hist = chat.slice(0, i - 1).filter(x => x.t).slice(-8).map(x => ({ me: !!x.me, t: x.t })), last = [...chat.slice(0, i)].reverse().find(x => x.draft && x.draft.length);
    const a = await aiCall(text, hist, last && last.draft); m.busy = false;
    if (a.err) { const local = kind === 'plan' ? coachReply(text, m) : ''; m.html = `<p>${a.err}${local ? '' : ' I can still plan your day, check in and help with cravings.'}</p>${local}`; }
    else {
      m.t = a.reply; m.html = talkHtml(a.reply); const l = L.fromAI(S, a.plan, today(), nowMin());
      if (l.length) { m.draft = l; m.html += planList(l, i); }
      if (a.crisis) m.html += '<a class="btn" href="tel:988">Call 988</a>';
      else if (kind === 'craving') m.html += '<button type="button" class="btn" data-a="hard">Get through it now</button>';
      else if (kind === 'slip') m.html += '<button type="button" class="btn soft" data-a="log-use" data-v="">Log it</button>';
    }
    m.fresh = true; if (chatOpen()) coachSheet(); else if (chat.includes(m)) $('#coachbtn').classList.add('new');
  }
  const coachFine = () => aiOn() ? 'AI, not a person or a therapist. It can be wrong. <button type="button" class="link" data-a="page" data-v="data">What it sees</button>' : `An automated planner, not a person or a therapist. It runs on your phone and sends nothing.${aiOk() ? ' If you turn on AI, what you write, your tasks, your usual times and, when you bring it up, what you\u2019re quitting go to Cloudflare\u2019s AI for an answer. <button type="button" class="link" data-a="ai-on">Turn on AI</button>' : ''}`;
  const chatOpen = () => isOpen() && !!$('.chat', sheet);
  /* The part of the screen the keyboard leaves free. iPhones report it late, and sometimes keep an old offset after the
     keyboard has gone, so it is measured for a moment after every focus change instead of trusting one event. */
  const room = { full: 0, w: 0, up: false, y: 0, until: 0 };
  function fitChat() {
    const v = window.visualViewport; if (!v || v.scale > 1.02) return;
    if (Math.abs(v.width - room.w) > 1) { room.w = v.width; room.full = innerHeight; } room.full = Math.max(room.full, v.height);
    const a = document.activeElement, up = !!a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && !/^(time|date|checkbox|radio)$/.test(a.type) && room.full - v.height > 110;
    sheet.style.setProperty('--vh', `${v.height}px`); sheet.style.setProperty('--vt', `${up ? Math.max(0, v.offsetTop) : 0}px`); sheet.style.setProperty('--kb', `${up ? Math.max(0, innerHeight - v.height - v.offsetTop) : 0}px`);
    const h = Math.round(v.height), moved = h !== room.h; room.h = h; if (up === room.up) { if (up && moved && a.closest('.composer')) grow(a); return; } room.up = up; sheet.classList.toggle('kb', up); document.documentElement.classList.toggle('typing-up', up);
    if (up) room.y = scrollY; else if (isOpen() && Math.abs(scrollY - room.y) > 1) scrollTo(0, room.y);
    const box = up && isOpen() && $('.ch-scroll', sheet); if (box) box.scrollTop = box.scrollHeight; else if (up && isOpen()) a.scrollIntoView({ block: 'center' });
    for (const b of $$('.composer textarea')) grow(b);
  }
  const settle = () => { const on = room.until > Date.now(); room.until = Date.now() + 900; if (on) return; const f = () => { fitChat(); if (Date.now() < room.until) requestAnimationFrame(f); }; f(); };
  if (window.visualViewport) { for (const e of ['resize', 'scroll']) visualViewport.addEventListener(e, fitChat); for (const e of ['focusin', 'focusout']) document.addEventListener(e, settle); fitChat(); }
  /* With the keyboard up, iPhones let a drag move the whole page, chat included, and the screen behind it slides into view.
     A drag only counts when something inside the pop-up can still scroll that way. */
  let dragAt = null;
  sheet.addEventListener('touchstart', e => { const t = e.touches[0]; dragAt = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null; }, { passive: true });
  sheet.addEventListener('touchmove', e => {
    if (!dragAt || e.touches.length !== 1 || !e.cancelable || !(room.up || sheet.dataset.chat !== undefined || sheet.dataset.sv !== undefined)) return;
    const t = e.touches[0], dx = t.clientX - dragAt.x, dy = t.clientY - dragAt.y; let el = e.target.nodeType === 1 ? e.target : e.target.parentElement;
    for (; el; el = el === sheet ? null : el.parentElement) {
      const c = getComputedStyle(el), can = v => v === 'auto' || v === 'scroll';
      if (Math.abs(dx) > Math.abs(dy)) { if (can(c.overflowX) && el.scrollWidth > el.clientWidth + 1) return; continue; }
      if (can(c.overflowY) && el.scrollHeight > el.clientHeight + 1 && (dy > 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1)) return;
    }
    e.preventDefault();
  }, { passive: false });
  /* On a phone the keyboard steps aside once a message is sent, so the answer has the whole screen. */
  const away = b => { if (matchMedia('(pointer:coarse)').matches) b.blur(); };
  /* A new answer arrives word by word. Only how it looks: the whole text is there from the start for screen readers. */
  function reveal(el) {
    if (calm()) return; const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = []; while (walk.nextNode()) if (!walk.currentNode.parentElement.closest('button,a')) nodes.push(walk.currentNode);
    let i = 0; for (const n of nodes) { const f = document.createDocumentFragment(); for (const w of n.textContent.split(/(\s+)/)) { if (!w.trim()) { f.append(w); continue; } const s = document.createElement('span'); s.className = 'w'; s.style.animationDelay = `${Math.min(i++ * 26, 2400)}ms`; s.textContent = w; f.append(s); } n.replaceWith(f); }
    for (const b of el.querySelectorAll('.btn')) { b.classList.add('w'); b.style.animationDelay = `${Math.min(i * 26, 2400) + 80}ms`; }
  }
  /* The chat. It opens into the photograph, and the sun in it brightens while the coach thinks. */
  function coachSheet() {
    if (chatDay !== today()) { chat = []; chatDay = today(); }
    const was = chatOpen(), busy = chat.some(m => m.busy), talking = chat.length > 0;
    if (!was) {
      const from = isOpen(); clearInterval(timer); timer = null; delete sheet.dataset.nag; delete sheet.dataset.sv; sheet.dataset.chat = ''; shown = 'Your coach'; $('#coachbtn').classList.remove('new');
      sheet.innerHTML = `<div class="ch"><div class="ch-sky" aria-hidden="true"><i></i><b></b></div><header class="sh-top"><h2 id="sheet-title" tabindex="-1">Coach</h2><button class="icon-btn" data-a="close" aria-label="Close">${ico('x')}</button></header><div class="ch-scroll"><div class="chat" role="log"></div><div class="ch-start"></div></div><div class="ch-foot"><div class="strip" role="group" aria-label="Quick actions"></div><form id="coachchat" class="composer"><textarea name="q" rows="1" maxlength="1000" placeholder="${aiOn() ? 'Ask your AI coach' : 'Tell me anything'}" aria-label="Message your coach" autocomplete="off" enterkeyhint="send"></textarea>${SR ? `<button type="button" class="mic" data-a="talk" aria-pressed="false" aria-label="Talk">${ico('mic')}</button>` : ''}<button class="go" aria-label="Send">${ico('send')}</button></form><p class="small mute fine"></p></div></div>`;
      if (!sheet.open) sheet.showModal(); fitChat(); if (!from) S2.show();
      if (!(history.state && history.state.sheet)) history.pushState({ sheet: 1 }, ''); $('#sheet-title').focus({ preventScroll: true });
    }
    const root = $('.ch', sheet), log = $('.chat', sheet), moves = coachMoves(); root.classList.toggle('talking', talking); root.classList.toggle('busy', busy);
    $('.ch-start', sheet).innerHTML = talking ? '' : `<p class="opener">${opener()}</p><div class="moves">${moves.slice(0, 4).map(([a, i, t, d]) => `<button type="button" data-a="${a}">${ico(i)}<span><b>${t}</b><small>${d}</small></span></button>`).join('')}</div>`;
    $('.strip', sheet).innerHTML = talking ? moves.map(([a, i, t]) => `<button type="button" data-a="${a}">${ico(i)}${t}</button>`).join('') : '';
    $('.fine', sheet).innerHTML = coachFine(); $('#coachchat textarea').placeholder = aiOn() ? 'Ask your AI coach' : 'Tell me anything';
    while (log.children.length > chat.length) log.lastChild.remove();
    chat.forEach((m, i) => {
      let el = log.children[i]; const fresh = !el; if (fresh) { el = document.createElement('div'); log.append(el); }
      el.className = `bubble${m.me ? ' me' : ''}${m.busy ? ' busy' : ''}${m.note ? ' aside' : ''}`; if (el.said === m.html) return; el.said = m.html; el.innerHTML = m.html;
      if (was && fresh) M.enter(el); if (m.fresh && !m.busy) { m.fresh = false; reveal(el); }
    });
    const box = $('.ch-scroll', sheet), last = log.lastElementChild; if (last) { const mine = chat[chat.length - 1].me ? last : last.previousElementSibling || last, told = mine.previousElementSibling, top = (told && told.matches('.aside') ? told : mine).offsetTop - 14, end = box.scrollHeight - box.clientHeight; box.scrollTo({ top: Math.min(top, end), behavior: was && !calm() ? 'smooth' : 'auto' }); }
  }
  function coachReply(text, m) {
    const k = today(), act = (a, l, v = '') => `<button type="button" class="btn soft" data-a="${a}" data-v="${v}">${l}</button>`, intent = L.coachIntent(text);
    if (intent === 'crisis') return `I\u2019m really glad you said it. You deserve a real person right now, not an app. Call or text <b>988</b> in the US, or your local emergency number. It\u2019s free, day and night.<a class="btn" href="tel:988">Call 988</a>`;
    if (intent === 'routine') return `Tell me what a normal day looks like for you, and I\u2019ll build a routine around it.<button type="button" class="btn" data-a="routine">${S.rt.at ? 'Change my routine' : 'Build my routine'}</button>`;
    if (intent === 'slip') return `Thanks for being honest. A slip doesn\u2019t erase the days before it, and the next choice still counts.${act('log-use', 'Log it')}${act('hard', 'Help me right now')}`;
    if (intent === 'craving') return `I\u2019m here. Cravings peak and then pass. Let\u2019s get through the next few minutes together.<button type="button" class="btn" data-a="hard">Start now</button>`;
    if (intent === 'progress') { const run = L.streak(S, k), p = L.progress(S, k, k), c = clearDays(); return `${c === null ? '' : `${c} ${c === 1 ? 'day' : 'days'} without ${esc(quitName())}. `}${p.total ? `${p.done} of ${p.total} done today. ` : ''}${run ? `${run} good ${run === 1 ? 'day' : 'days'} in a row.` : 'One good day starts the run.'}`; }
    if (intent === 'next') { const l = L.tasksFor(S, k).filter(x => !isDone(k, x.id)); return l.length ? `Here\u2019s what\u2019s left:<ul>${l.map(x => `<li><b>${L.clock(L.mins(x.time))}</b> ${esc(x.title)}</li>`).join('')}</ul>` : briefing(); }
    if (intent === 'done') {
      const words = text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(' ').filter(w => w.length > 2 && !['done', 'did', 'finished', 'completed', 'just', 'with', 'the', 'and', 'have'].includes(w));
      const hit = L.tasksFor(S, k).find(x => !isDone(k, x.id) && words.some(w => x.title.toLowerCase().includes(w)));
      if (!hit) { const was = L.tasksFor(S, k).find(x => isDone(k, x.id) && words.some(w => x.title.toLowerCase().includes(w))); return was ? `<b>${esc(was.title)}</b> is already ticked off. Nice.` : 'Nice. I couldn\u2019t find that on today\u2019s list, so tick it below if it\u2019s there.'; }
      if (waits(k, hit)) return `<b>${esc(hit.title)}</b> is set for ${L.clock(L.mins(hit.time))}, so you can check it off then.`;
      setDone(k, hit.id, true); save(); const left = L.tasksFor(S, k).filter(x => !isDone(k, x.id)).length;
      return `Ticked off <b>${esc(hit.title)}</b>. ${left ? `${left} to go.` : 'That\u2019s the whole list.'}`;
    }
    if (intent === 'talk') return `I can plan your day, check in and help with cravings.${aiOk() ? ' To talk things through, turn on AI below.' : ''}`;
    if (intent === 'hello') return 'Tell me what you\u2019re doing today and I\u2019ll build it into your routine.';
    const l = L.planText(S, text, k, nowMin(), !pro());
    if (!l.length) return 'Tell me one thing you\u2019re doing today, like \u201cgym at 5\u201d.';
    m.draft = l; const one = draftDay(l);
    return `Here\u2019s how I\u2019d fit that in${one ? ` ${dayWord(one)}` : ''}:${planList(l, chat.indexOf(m))}${pro() ? '' : '<button type="button" class="nag" data-a="nag">Zen fits these around your day</button>'}`;
  }
  /* The buttons under the chat are answered from the phone. Typed words go to the AI when it is on, except in a crisis. */
  function coachSay(text, chip) {
    text = text.trim(); if (!text || chat.some(m => m.busy)) return;
    if (chatDay !== today()) { chat = []; chatDay = today(); }
    const kind = L.coachIntent(text); if (!chip && aiOn() && kind !== 'crisis' && kind !== 'routine') tellAI();
    chat.push({ me: true, html: esc(text), t: text });
    const m = { me: false, html: '', fresh: true }; chat.push(m);
    const ticked = kind === 'done' && /^Ticked off/.test(m.html = coachReply(text, m)), local = chip || kind === 'crisis' || kind === 'routine' || ticked;
    if (!local && aiOn()) { m.busy = true; m.html = '<span class="typing" aria-label="Thinking"><i></i><i></i><i></i></span>'; render(); coachSheet(); return askAI(text, m, kind); }
    if (!ticked) m.html = coachReply(text, m); render(); coachSheet();
  }
  function aiPick(yes) { S.me.aiNo = !yes; S.me.aiYes = yes; save(); render(); coachSheet(); }
  function nudge() {
    const card = (act, t, d, later) => `<div class="card nudge"><b>${t}</b><p class="mute">${d}</p><div class="acts2"><button class="link" data-a="${act}">${act === 'ask-age' ? 'Answer' : act === 'sign-in' ? 'Sign in' : 'Make an account'}</button>${later ? '<button class="link quiet" data-a="later">Not now</button>' : ''}</div></div>`;
    if (acct.status === 'signin') return card('sign-in', 'Sign in again', 'Your password changed on another phone. New changes aren\u2019t being saved until you sign in.');
    if (!S.me.age) return card('ask-age', 'How old are you?', 'One quick question so Reset fits you.');
    return acct.on || (S.me.later && L.diffDays(S.me.later, today()) < 7) ? '' : card('account', 'Don\u2019t lose your progress', 'Make an account and everything comes back on a new phone.', true);
  }
  function myChores() { if (!FAMILY || !S.on.family || !fIn()) return ''; const l = FM.choresFor(F(), fDay(), fDay()).filter(c => c.on === fam.st.me || (c.done && c.done.by === fam.st.me)); return l.length ? `<section class="sec"><h2>My family chores</h2><div class="list">${l.map(c => choreRow(c, true)).join('')}</div></section>` : ''; }
  function goalLine(k, g) {
    const n = L.usesOn(S, k).length, day = d => d === L.addDays(today(), 1) ? 'tomorrow' : L.diffDays(today(), d) < 7 ? `on ${fmt(d, { weekday: 'long' })}` : `on ${fmt(d, { month: 'short', day: 'numeric' })}`;
    if (L.tapering(S, k)) {
      let w = L.firstAfter(S, k); if (w !== null && k === today() && L.rel(S, nowMin()) >= L.rel(S, w)) w = null; const d = L.nextDrop(S, k), then = d.goal ? `Down to ${d.goal} ${day(d.day)}.` : `Quit day is ${day(d.day)}.`;
      if (k > today()) return w === null ? then : `First one after ${L.clock(w)}.`;
      return n > g ? `Logged ${n}. ${k === today() ? 'Stopping now still counts.' : 'A new day, a new number.'}` : n === g ? `That\u2019s all for today. ${then}` : n ? `${g - n} left. ${then}` : w === null ? then : `Hold off until ${L.clock(w)}. ${then}`;
    }
    const c = clearDays(); return n ? g === 0 ? `Logged ${n}. The next choice still counts.` : `Logged ${n} so far.` : k === today() && c > 0 ? `${c} ${c === 1 ? 'day' : 'days'} clear. Today makes ${c + 1}.` : 'Nothing logged.';
  }
  /* The whole plan as a staircase down to zero. */
  function stairs() {
    const a = S.quit.startDate, n = S.quit.stepDays, top = L.useGoal(S, a) || 1, t = today(), i = L.diffDays(a, t);
    return `<div class="stairs" role="img" aria-label="Day ${i + 1} of ${n}. The limit falls to zero on ${fmt(L.quitDay(S), { month: 'long', day: 'numeric' })}.">${Array.from({ length: n }, (_, x) => { const k = L.addDays(a, x), g = L.useGoal(S, k); return `<i class="${x < i ? L.usesOn(S, k).length > g ? 'over' : 'past' : x === i ? 'now' : ''}" style="height:${Math.max(4, Math.round(100 * g / top))}%"></i>`; }).join('')}</div><div class="stairs-t"><span>Day ${i + 1} of ${n}</span><span>Quit day, ${fmt(L.quitDay(S), { month: 'short', day: 'numeric' })}</span></div>`;
  }

  /* ---------- Family ---------- */
  function choreRow(c, isToday) {
    const d = c.done, by = d ? fName(d.by) : '', who = c.on ? (c.who.filter(person).length > 1 ? (c.on === fam.st.me ? 'Your turn' : `${esc(fName(c.on))}\u2019s turn`) : esc(fName(c.on))) : 'Anyone', mineT = c.thanks.includes(fam.st.me);
    const line = d ? `Done by ${by === 'You' ? 'you' : esc(by)}${c.thanks.length ? `. ${c.thanks.map(x => esc(fName(x))).join(', ')} said thanks` : ''}` : `${who}${c.time ? ', ' + L.clock(L.mins(c.time)) : ''}${c.late ? ', from ' + fmt(c.date, { weekday: 'long' }) : ''}`;
    return `<div class="item a-home"><button class="task" role="checkbox" aria-checked="${!!d}" data-a="chore" data-id="${c.id}" data-k="${isToday ? 'today' : ''}">${dot}<span class="tx"><b>${esc(c.title)}</b><small>${line}</small></span>${ava(d ? d.by : c.on)}</button>${isToday ? '' : `${d && d.by !== fam.st.me ? `<button class="side ${mineT ? 'on' : ''}" data-a="thanks" data-id="${c.id}" aria-pressed="${mineT}" aria-label="Say thanks for ${esc(c.title)}">${ico('leaf')}</button>` : ''}${isKid() ? '' : `<button class="side" data-a="edit-chore" data-id="${c.id}" aria-label="Edit ${esc(c.title)}">${ico('own')}</button>`}`}</div>`;
  }
  const famSync = () => fam.status === 'offline' ? `<p class="hint">${fam.waiting ? 'No connection. Your changes are saved here and will send when you\u2019re back online.' : 'No connection. This list may be out of date.'}</p>` : fam.status === 'full' ? '<p class="hint">The family list is full. Remove some old items.</p>' : '';
  function vFamily() {
    if (fam.st.code && fam.st.gone) return hero('Your family code changed', 'Someone made a new code or deleted the family.') + `<div class="pad"><section class="sec first"><div class="card"><p>Ask your family for the new code, then join again. Your own plan isn\u2019t affected.</p></div><div class="stackb"><button class="btn" data-a="fam-join">Join with a code</button><button class="btn soft" data-a="fam-forget">Remove it from this phone</button></div></section></div>`;
    if (fam.st.code && !fIn()) return hero('Which one is you?', esc((F().f0 || {}).name || 'Our family')) + `<div class="pad"><section class="sec first">${FM.members(F()).filter(m => !!m.kid === isKid()).map(m => `<button class="card row stackc" data-a="fam-me" data-id="${m.id}">${ava(m.id, true)}<span class="tx"><b>${esc(m.name)}</b></span>${ico('right')}</button>`).join('')}<form id="famnew" class="add" style="margin-top:14px"><input name="n" maxlength="30" value="${esc(S.me.name)}" placeholder="I\u2019m new, my name is" aria-label="Your name" autocomplete="off"><button class="btn">Add me</button></form></section></div>`;
    if (!fam.st.code) return hero('Family', 'One list everyone can see and check off.') + `<div class="pad"><section class="sec first"><div class="card"><ul class="rows"><li><span><b>Share the chores.</b> Give them to one person, take turns, or leave them open to anyone.</span></li><li><span><b>Keep one shopping list.</b> Add milk from anywhere.</span></li><li><span><b>Reach a goal together.</b> Pick a reward for the whole family.</span></li></ul></div><div class="stackb">${under(18) ? '<button class="btn" data-a="fam-join">Join with a kid code</button>' : '<button class="btn" data-a="fam-start">Start a family</button><button class="btn soft" data-a="fam-join">Join with a code</button>'}</div><p class="small mute" style="margin:14px 0">Your family never sees your own tasks, struggles, quitting or mood. Shared lists are scrambled before they leave your phone, so only people with your code can read them.</p></section></div>`;
    const t = fDay(), info = F().f0 || { name: 'Our family', goal: 0, reward: '' }, ms = FM.members(F()), wk = FM.weekDone(F(), t), all = FM.choresFor(F(), t, t), n = all.filter(c => c.done).length, shop = FM.all(F(), 's').sort((a, b) => !!a.done - !!b.done || a.ts - b.ts), notes = FM.all(F(), 'n').sort((a, b) => b.ts - a.ts), hit = info.goal && wk >= info.goal;
    const head = hero(esc(info.name), all.length ? (n === all.length ? 'Every chore is done today.' : `${n} of ${all.length} chores done today`) : 'No chores today', `<div class="famhead"><button class="crew" data-a="fam-open" aria-label="Family members and settings">${ms.slice(0, 6).map(m => ava(m.id, true)).join('')}</button>${isKid() ? '' : `<button class="invite" data-a="fam-invite-open">${ico('plus')}<span>Invite</span></button>`}</div>${info.goal ? `<div class="goal"><p><b>${hit ? 'You did it together' : `${wk} of ${info.goal} chores this week`}</b>${info.reward ? `<span>${hit ? 'Time for' : 'Reward'}: ${esc(info.reward)}</span>` : ''}</p><div class="meter"><i style="width:${Math.min(100, 100 * wk / info.goal)}%"></i></div></div>` : ''}`);
    const pick = `<div class="pad" style="padding-top:14px">${seg('fam-tab', [['chores', 'Chores'], ['shop', 'Shopping'], ['notes', 'Notes']], fTab, 'Family lists')}<div id="famsync" aria-live="polite">${famSync()}</div></div>`;
    if (fTab === 'shop') return head + pick + `<div class="pad"><section class="sec first"><form id="famshop" class="quick"><span>${ico('plus')}</span><input name="q" maxlength="60" placeholder="Add milk, eggs, bread" aria-label="Add to the family shopping list" autocomplete="off" enterkeyhint="done"><button class="btn">Add</button></form></section><section class="sec">${shop.length ? `<div class="list">${shop.map(x => `<div class="item a-food"><button class="task" role="checkbox" aria-checked="${!!x.done}" data-a="fam-buy" data-id="${x.id}">${dot}<span class="tx"><b>${esc(x.text)}</b><small>Added by ${x.by === fam.st.me ? 'you' : esc(fName(x.by))}</small></span></button>${isKid() ? '' : `<button class="side" data-a="fam-del" data-id="${x.id}" aria-label="Remove ${esc(x.text)}">${ico('x')}</button>`}</div>`).join('')}</div>` : '<div class="card empty"><b>Nothing to buy</b><p class="mute">Anyone in the family can add things here.</p></div>'}</section></div>`;
    if (fTab === 'notes') return head + pick + `<div class="pad"><section class="sec first"><form id="famnote"><textarea name="q" rows="2" maxlength="280" class="note-in" placeholder="Dentist for Sam at 3 on Friday" aria-label="Write a note to your family"></textarea><button class="btn" style="margin-top:10px">Post note</button></form></section><section class="sec">${notes.length ? notes.map(x => `<div class="card row stackc">${ava(x.by, true)}<span class="tx"><b class="pre">${esc(x.text)}</b><small>${esc(fName(x.by))}, ${new Date(x.ts).toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' })}</small></span>${isKid() ? '' : `<button class="side" data-a="fam-del" data-id="${x.id}" aria-label="Remove note">${ico('x')}</button>`}</div>`).join('') : '<div class="card empty"><b>No notes yet</b><p class="mute">Post something everyone should know.</p></div>'}</section></div>`;
    const w = L.weekStart(fSel), list = FM.choresFor(F(), fSel, t).filter(c => !fWho || c.on === fWho || (c.done && c.done.by === fWho) || !c.on);
    const strip = `<div class="days">${L.ALL.map(i => { const k = L.addDays(w, i), l = FM.choresFor(F(), k, t), p = l.length ? Math.round(100 * l.filter(c => c.done).length / l.length) : 0; return `<button class="day" data-a="fam-day" data-k="${k}" aria-pressed="${k === fSel}" aria-label="${longDay(k)}, ${l.length} chores"><small>${fmt(k, { weekday: 'short' })}</small><b class="${k === t ? 'now' : ''}">${L.parse(k).getDate()}</b><i style="--p:${p}%"></i></button>`; }).join('')}</div>`;
    return head + pick + strip + `<div class="pad"><section class="sec first">${isKid() ? '' : `<form id="famchore" class="quick"><span>${ico('plus')}</span><input name="q" maxlength="200" value="${esc(fText)}" placeholder="Dishes every day, take turns" aria-label="Add a chore" autocomplete="off" enterkeyhint="done"><button class="btn">Add</button></form><p class="hint" id="fhint" aria-live="polite">${fHint()}</p>`}${ms.length > 1 ? chips('fam-who', [['', 'Everyone'], ...ms.map(m => [m.id, m.id === fam.st.me ? 'Mine' : esc(m.name)])], x => x === fWho, 'Show chores for') : ''}</section>
      <section class="sec"><h2>${fSel === t ? 'Today' : longDay(fSel)}</h2>${list.length ? `<div class="list">${list.map(c => choreRow(c)).join('')}</div>` : `<div class="card empty"><b>${fWho ? 'Nothing here' : 'No chores yet'}</b><p class="mute">${fWho ? 'Try Everyone to see the full list.' : isKid() ? 'A grown-up can add some.' : 'Tap one to add it, or write your own.'}</p>${fWho || isKid() ? '' : chips('fam-idea', ['Dishes every day, take turns', 'Take out trash every Mon', 'Vacuum every Sat', 'Feed the pet every day, take turns', 'Laundry every Sun'].map(x => [x, x.replace(/, take turns$/, '')]), () => false, 'Chore ideas')}</div>`}</section></div>`;
  }
  const whoText = l => { const p = l.filter(person); return !p.length ? 'anyone can do it' : p.length > 1 ? 'taking turns' : p[0] === fam.st.me ? 'for you' : `for ${esc(fName(p[0]))}`; };
  const fHint = () => { const c = fText.trim() ? FM.parseChore(fText, F(), fBase()) : null; return c ? `<b>${esc(c.title)}</b>, ${L.whenText(c, fDay())}${c.time ? ' at ' + L.clock(L.mins(c.time)) : ''}, ${whoText(c.who)}` : ''; };
  const fBase = () => fSel > fDay() ? fSel : fDay();
  function addChore(text) { const c = FM.parseChore(text, F(), fBase()); if (!c) return toast('Write what needs doing.'); fText = ''; const id = fam.add(c); render(); toast(FM.choresFor(F(), fSel, fDay()).some(x => x.id === id) ? 'Chore added.' : `Added for ${L.whenText(c, fDay())}.`, () => fam.dropChore(id)); }
  function choreSheet(c) {
    const once = !c.days.length; open('Edit chore', `<form id="choreform" data-id="${c.id}"><label class="f">Chore<input name="title" maxlength="80" value="${esc(c.title)}" autocomplete="off"></label><h3 class="q">Who does it</h3>${chips('cwho', FM.members(F()).map(m => [m.id, esc(m.name)]), x => c.who.includes(x), 'Who does it')}<p class="small mute" style="margin-top:8px">Pick two or more to take turns. Pick nobody to leave it open.</p><h3 class="q">Repeat on</h3>${chips('tday', DAYS, x => c.days.includes(x), 'Repeat on')}<div class="presets"><button type="button" class="link" data-a="tset" data-v="0123456">Every day</button><button type="button" class="link" data-a="tset" data-v="12345">Weekdays</button><button type="button" class="link" data-a="tset" data-v="">Just once</button></div>
      <label class="f" id="oncef" ${once ? '' : 'hidden'}>Date<input type="date" name="date" value="${c.date || fBase()}"></label><label class="f">Time (optional)<input type="time" name="time" value="${c.time}"></label><p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:20px">Save chore</button><button type="button" class="btn danger" data-a="del-chore" data-id="${c.id}">Delete for everyone</button></form>`);
  }
  function famSheet() {
    const info = F().f0 || { name: 'Our family', goal: 0, reward: '' };
    if (isKid()) return open(info.name, `<h3 class="q">People</h3><div class="list">${FM.members(F()).map(m => `<div class="item"><div class="task">${ava(m.id, true)}<span class="tx"><b>${esc(m.name)}</b><small>${m.id === fam.st.me ? 'You' : m.kid ? 'Kid' : 'Grown-up'}</small></span></div></div>`).join('')}</div><p class="small mute" style="margin:14px 0">Grown-ups add and remove chores and people. You can check things off, say thanks, post notes and add to the shopping list.</p>`);
    fam.kidCode().then(k => { const n = $('#kidcode'); if (n) n.textContent = FM.showCode(k); });
    open(info.name, `<div class="card code"><p class="mute small">Kid code</p><b id="kidcode">&nbsp;</b><p class="small mute">Kids can check off chores, post notes and add shopping. They can\u2019t remove anything.</p><button class="btn" style="margin-top:12px" data-a="fam-invite" data-v="kid">Invite a kid</button></div>
      <div class="card code" style="margin-top:12px"><p class="mute small">Grown-up code</p><b>${FM.showCode(fam.st.code)}</b><p class="small mute">Full control, including deleting. Don\u2019t give this one to kids.</p><button class="btn soft" style="margin-top:12px" data-a="fam-invite" data-v="adult">Invite a grown-up</button></div>
      <h3 class="q">People</h3><div class="list">${FM.members(F()).map(m => `<div class="item"><button class="task" data-a="fam-person" data-id="${m.id}">${ava(m.id, true)}<span class="tx"><b>${esc(m.name)}</b><small>${m.id === fam.st.me ? 'You' : m.kid ? 'Kid' : 'Grown-up'}</small></span>${ico('right')}</button></div>`).join('')}</div>
      <form id="famkid" class="add" style="margin-top:12px"><input name="n" maxlength="30" placeholder="A kid without a phone" aria-label="Add a kid without a phone" autocomplete="off"><button class="btn">Add</button></form>
      <form id="fampin"><h3 class="q">PIN for kids\u2019 phones</h3><p class="small mute">${info.pin ? 'A PIN is set. Type a new one to change it.' : 'Kids need it to delete or change their own tasks.'}</p><div class="add" style="margin-top:8px"><input name="pin" type="password" inputmode="numeric" maxlength="6" placeholder="4 to 6 numbers" aria-label="PIN for kids\u2019 phones" autocomplete="off"><button class="btn">Set</button></div></form>
      <form id="famgoal"><h3 class="q">Family goal</h3><label class="f" style="margin-top:0">Family name<input name="name" maxlength="40" value="${esc(info.name)}" autocomplete="off"></label><div class="two"><label class="f">Chores a week<input type="number" inputmode="numeric" name="goal" min="0" max="200" value="${info.goal || ''}" placeholder="20"></label><label class="f">Reward<input name="reward" maxlength="60" value="${esc(info.reward)}" placeholder="Movie night" autocomplete="off"></label></div><button class="btn" style="margin-top:14px">Save</button></form>
      <div class="stackb"><button class="btn soft" data-a="fam-renew">Make a new code</button><button class="btn danger" data-a="fam-leave">Leave this family</button><button class="btn danger" data-a="fam-destroy">Delete the family for everyone</button></div>`);
  }
  /* A focused invite sheet: share a code, nothing else to wade through. */
  function inviteSheet() {
    if (isKid()) return famSheet();
    const info = F().f0 || { name: 'Our family' };
    fam.kidCode().then(k => { const n = $('#kidcode2'); if (n) n.textContent = FM.showCode(k); });
    open('Invite to ' + esc(info.name), `<p class="lead" style="margin-top:0">Send one of these codes. They open Reset on their own phone, add it to their home screen, and type the code in when it asks about family.</p>
      <div class="card code" style="margin-top:16px"><p class="mute small">Grown-up code</p><b>${FM.showCode(fam.st.code)}</b><p class="small mute">Full control, including adding and removing. Only for parents or guardians.</p><div class="two" style="margin-top:12px"><button class="btn soft" data-a="copy-code" data-v="${FM.showCode(fam.st.code)}">Copy</button><button class="btn" data-a="fam-invite" data-v="adult">Share</button></div></div>
      <div class="card code" style="margin-top:12px"><p class="mute small">Kid code</p><b id="kidcode2">&nbsp;</b><p class="small mute">Kids can check off chores, say thanks, post notes and add to the shopping list. They can\u2019t remove anything.</p><div class="two" style="margin-top:12px"><button class="btn soft" data-a="copy-kid">Copy</button><button class="btn" data-a="fam-invite" data-v="kid">Share</button></div></div>
      <form id="famkid" class="add" style="margin-top:16px"><input name="n" maxlength="30" placeholder="Or add a kid with no phone" aria-label="Add a kid with no phone" autocomplete="off"><button class="btn">Add</button></form>
      <button class="btn soft" style="margin-top:14px" data-a="fam-open">Family settings</button>`);
  }
  const acctLine = () => ({ signin: 'Sign in again to keep saving.', offline: 'No connection. Your changes will save when you\u2019re back online.', full: 'Your account is full, so new changes aren\u2019t being saved.', ok: acct.waiting ? 'Saving your latest changes.' : 'Everything is saved to your account.' })[acct.status];
  let onAge = null; const ageSheet = () => open('How old are you?', `<form id="ageform"><p class="mute">This sets up the app for you.</p><label class="f">Your age<input type="number" inputmode="numeric" name="age" min="4" max="120" value="${S.me.age ? age() : ''}"></label><p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:18px">Save</button></form>`), needAge = fn => { if (S.me.age) return fn(); onAge = fn; ageSheet(); };
  const clear = () => { remind.off(); localStorage.removeItem(KEY); localStorage.removeItem(KEY + '.broken'); fam.forget(); lastFam = ''; S = L.fresh(); step = 0; off = {}; form = { fam: '', code: '', fname: '', user: '', pass: '', skip: false }; tab = 'today'; paint(); close(); render(true); };
  const ask = (title, text, no, yes, act, id = '') => open(title, `<p>${text}</p><p class="err" id="err" role="alert"></p><div class="two" style="margin-top:18px"><button class="btn soft" data-a="close">${no}</button><button class="btn" data-a="${act}" data-id="${id}">${yes}</button></div>`);
  async function online(fn, done) {
    if (busy) return; busy = true; const box = isOpen() ? sheet : view, b = $('.foot .btn:not(.soft)', box) || $('.btn:not(.soft):not(.danger)', box), err = $('#err', box), was = b ? b.textContent : ''; if (b) { b.disabled = true; b.textContent = 'One moment'; } if (err) err.textContent = '';
    try { await fn(); busy = false; if (b) b.disabled = false; done(); }
    catch (e) { busy = false; if (b) { b.disabled = false; b.textContent = was; } const m = /^account/.test(e.message) || e.status === 'unsaved' ? acctMsg(e) : { young: 'That\u2019s the grown-up code. Ask for the kid code instead.', 404: 'We can\u2019t find a family with that code. Check it and try again.', 429: 'Too many tries. Wait a minute, then try again.' }[e.status], t = m || 'No connection. Check your internet and try again.'; if (err && err.isConnected) err.textContent = t; else toast(t); }
  }

  /* ---------- Support ---------- */
  function timerParts() {
    const el = Math.max(0, Date.now() - L.clockBase(S)), t = L.split(el), goal = D.MILESTONES.find(m => m * L.DAY > el) || t.d + 1, w = (n, l) => n === 1 ? l : l + 's';
    return [['d', t.d, w(t.d, 'day'), t.d / goal], ['h', t.h, w(t.h, 'hour'), t.h / 24], ['m', t.m, w(t.m, 'minute'), t.m / 60], ['s', t.s, w(t.s, 'second'), t.s / 60]];
  }
  const timerHTML = () => timerParts().map(([k, n, l]) => `<div class="tb ${k}"><b>${n}</b> <span>${l}</span></div>`).join('');
  function tick(el) { timerParts().forEach(([, n, l], i) => { const r = el.children[i], b = $('b', r); if (b.textContent !== String(n)) { b.textContent = n; $('span', r).textContent = l; M.bump(b); } }); }
  function vSupport() {
    const b = L.clockBase(S), k = today(), now = Date.now(), el = b === null ? 0 : now - b, goal = L.useGoal(S, k), uses = L.usesOn(S, k), cut = L.tapering(S, k), kept = cut ? L.kept(S, k) : null, next = D.MILESTONES.find(m => m * L.DAY > el), prev = [...D.MILESTONES].reverse().find(m => m * L.DAY <= el) || 0, st = L.stage(el), pct = next ? 100 * (el / L.DAY - prev) / (next - prev) : 100;
    const top = !S.on.quit ? hero('Support', 'What\u2019s hard, and what you\u2019ll do about it.') : cut ? hero(`${L.diffDays(k, L.quitDay(S))} ${L.diffDays(k, L.quitDay(S)) === 1 ? 'day' : 'days'} to go`, `Then you\u2019re free from ${subPick()}`) : b === null ? hero('Your clock is ready', `Start it from your last time with ${esc(quitName())}.`, `<div style="margin-top:26px">${bar('start-clock', 'Start my clock', 'clock')}</div>`) : hero(`Free from ${subPick()} for`, '', `<div class="bars" id="timer" role="timer">${timerHTML()}</div>`);
    return top + `<div class="pad"><section class="sec first">${bar('hard', 'It\u2019s hard right now', 'wind', 'One breath at a time')}</section>
      ${S.on.quit ? `<section class="sec"><h2>Quitting</h2><div class="card">${goal === null ? `<b>Starts ${fmt(S.quit.startDate, { month: 'long', day: 'numeric' })}</b><p class="mute">Until then, log each time so you learn your pattern.</p>` : `<b>${goal === 0 ? 'Goal today: none' : `Goal today: ${goal} at most`}</b><p class="mute">${goalLine(k, goal)}</p>`}
        ${cut ? stairs() + `${kept.days ? `<p class="small mute">${kept.over ? `Within your number ${kept.days - kept.over} of ${kept.days} days.` : `Within your number every day so far.`}</p>` : ''}${kept.lately >= 2 ? '<p style="margin-top:12px"><b>Too steep?</b> A slower plan you keep beats a fast one you drop.</p><button class="link" data-a="quit-slow">Give me one more week</button>' : ''}` : ''}${b !== null && !cut ? `<div class="meter"><i style="width:${Math.min(100, pct)}%"></i></div><p class="mute small">${next ? `Next milestone: ${next} ${next === 1 ? 'day' : 'days'}` : 'Past every milestone. This is your life now.'}</p>` : ''}
        ${S.quit.cost && b !== null && !cut ? `<p style="margin-top:10px"><b>${money(L.saved(S, now))}</b> <span class="mute">or so not spent since your clock started</span></p>` : ''}
        <div class="two" style="margin-top:12px">${cut ? '<button class="btn" data-a="log-one">Log one now</button>' : '<button class="btn soft" data-a="log-use">Log a slip</button>'}<button class="btn soft" data-a="quit-edit">Change plan</button></div>
        ${uses.length ? `<ul class="rows">${uses.map(u => `<li><span>${new Date(u.ts).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}${u.trig ? `, ${esc(u.trig)}` : ''}</span><button class="link" data-a="del-use" data-id="${u.id}">Remove</button></li>`).join('')}</ul>` : ''}</div>
        ${b !== null && !cut ? `<div class="card" style="margin-top:12px"><p class="mute small">${st.name}</p><b>${st.title}</b><p>${st.text}</p></div>` : ''}</section>` : ''}
      <section class="sec"><h2>What I\u2019m working on</h2>${S.struggles.map(x => { const w = x.log.filter(l => l.res === 'better').length; return `<button class="card row stackc" data-a="struggle" data-id="${x.id}"><span class="badge">${ico((D.STRUGGLES[x.kind] || {}).icon)}</span><span class="tx"><b>${esc(x.title)}</b><small>${x.then ? `When ${esc(x.when || 'it gets hard')}, ${esc(x.then)}.` : 'Tap to make a plan for it.'}</small>${x.log.length ? `<small class="good">${w} of ${x.log.length} hard moments got better</small>` : ''}</span></button>`; }).join('') || '<div class="card empty"><b>Nothing here yet</b><p class="mute">Add something you\u2019d like to handle better.</p></div>'}<button class="btn soft" style="margin-top:12px" data-a="add-struggle">Add something I struggle with</button></section>
      <section class="sec"><h2>People who can help</h2><div class="card">${S.me.contactPhone ? `<b>${esc(S.me.contactName || 'My person')}</b><div class="two" style="margin-top:10px"><a class="btn" href="sms:${tel(S.me.contactPhone)}">Text</a><a class="btn soft" href="tel:${tel(S.me.contactPhone)}">Call</a></div><button class="link" data-a="contact">Change</button>` : '<b>Add someone you trust</b><p class="mute">A friend, relative, coach or counselor. One tap to reach them.</p><button class="link" data-a="contact">Add a person</button>'}</div>
        <div class="card" style="margin-top:12px"><b>Talk to someone now</b><p class="mute">In the US, call or text 988 for any crisis. For help with drugs or alcohol, call SAMHSA at 1-800-662-4357. Both are free. Anywhere else, call your local emergency number.</p><a class="link" href="tel:988">Call 988</a> &nbsp; <a class="link" href="tel:18006624357">Call SAMHSA</a></div><p class="small mute" style="margin:12px 0">Reset is a planning tool. It doesn\u2019t replace a doctor or therapist.</p></section></div>`;
  }
  function struggleSheet(x) {
    const k = D.STRUGGLES[x.kind], w = x.log.filter(l => l.res === 'better').length;
    open(x.title, `<form id="strform" data-id="${x.id}">${x.kind === 'own' ? `<label class="f">What\u2019s hard<input name="title" maxlength="80" value="${esc(x.title)}" autocomplete="off"></label>` : ''}<p class="mute" style="margin-top:8px">A plan made ahead of time is easier to follow in the moment.</p><label class="f">When\u2026<input name="when" maxlength="120" value="${esc(x.when)}" placeholder="I get home and feel drained" autocomplete="off"></label><label class="f">\u2026this is what I do<input name="then" maxlength="120" value="${esc(x.then)}" placeholder="I sit for 5 minutes, then start one thing" autocomplete="off"></label><button class="btn" style="margin-top:18px">Save plan</button></form>
      <button class="btn soft" style="margin-top:10px" data-a="hard" data-id="${x.id}">It\u2019s hard right now</button>
      ${k && k.tasks.length ? `<h3 class="q">Small daily steps</h3>${k.tasks.map(([t], i) => { const on = S.tasks.some(q => q.title === t && !q.until); return `<button class="card row" data-a="add-step" data-id="${x.id}" data-i="${i}" ${on ? 'disabled' : ''}><span class="tx"><b>${t}</b><small>${on ? 'On your list' : 'Tap to add it to your days'}</small></span>${on ? ico('check') : ico('plus')}</button>`; }).join('')}` : ''}
      ${x.log.length ? `<h3 class="q">Hard moments</h3><p>${w} of ${x.log.length} got better before the end.</p><ul class="rows">${x.log.slice(-5).reverse().map(l => `<li><span>${new Date(l.ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}${l.trig ? `, ${esc(l.trig)}` : ''}</span><span class="mute">${l.res === 'better' ? 'Got better' : 'Stayed hard'}</span></li>`).join('')}</ul>` : ''}<button class="btn danger" data-a="del-struggle" data-id="${x.id}">Remove this</button>`);
  }
  function hardSheet(id) {
    let x = S.struggles.find(q => q.id === id);
    if (!x && !id) x = S.struggles.find(q => q.kind === 'quit');
    if (!x && S.struggles.length > 1) return open('What\u2019s hard right now?', S.struggles.map(q => `<button class="card row stackc" data-a="hard" data-id="${q.id}"><span class="badge">${ico((D.STRUGGLES[q.kind] || {}).icon)}</span><span class="tx"><b>${esc(q.title)}</b></span></button>`).join('') + '<button class="btn soft" style="margin-top:12px" data-a="hard-any">Something else</button>');
    help(x || S.struggles[0]);
  }
  function help(x) {
    const k = x && D.STRUGGLES[x.kind], total = x && x.kind === 'quit' ? 600 : 180, now = k ? k.now : ['Breathe with the circle.', 'Name what you feel. One word is enough.', 'Pick the smallest next step and do only that.'];
    open(x ? x.title : 'Take a moment', `<div class="help" data-id="${x ? x.id : ''}"><div class="breath" id="breath">Breathe in</div><p class="count" id="left"></p>${x && x.then ? `<p class="yours"><small>Your plan</small><b>${esc(x.then[0].toUpperCase() + x.then.slice(1))}.</b></p>` : ''}<ol>${now.map((s, i) => `<li><b>${i + 1}</b><span>${s}</span></li>`).join('')}</ol><h3 class="q">What set it off?</h3>${chips('trig', D.TRIGGERS.map(t => [t, t]), () => false, 'What set it off')}${S.me.contactPhone ? `<a class="btn soft" style="margin-top:16px" href="sms:${tel(S.me.contactPhone)}">Text ${esc(S.me.contactName || 'my person')}</a>` : ''}<div class="two" style="margin-top:12px"><button class="btn" data-a="hard-end" data-v="better">It got better</button><button class="btn soft" data-a="hard-end" data-v="hard">Still hard</button></div></div>`);
    countdown(total, r => { $('#left').textContent = ms(r); const e = (total - r) % 10, out = e >= 4, b = $('#breath'); b.classList.toggle('out', out); b.textContent = out ? 'Breathe out' : 'Breathe in'; }, () => { $('#breath').textContent = 'Well done'; });
  }

  /* ---------- Workout ---------- */
  /* The first thing on the tab: which split they follow, and the way to change it. */
  const splitPick = () => `<button class="splitpick" data-a="training" aria-haspopup="dialog"><span><small>My split</small><b>${D.SPLITS[S.fit.split].name}</b></span><span class="chg">Change${ico('down')}</span></button>`;
  function vWorkout() {
    const k = today(), logged = S.workouts.some(x => x.date === k), rest = !L.isTraining(S, k) && !logged && !peek(k).train, w = L.planFor(S, k);
    if (rest) { const nk = L.nextTraining(S, k), w = L.planFor(S, nk || k); return hero('Rest day', 'Your muscles grow while you rest.', splitPick()) + `<div class="pad"><section class="sec first"><article class="xcard solo"><div class="pic">${figPic('warmup')}</div><h3>Move for 20 minutes</h3><p>A walk, a bike ride or a game with friends all count.</p><button class="act check" role="checkbox" aria-checked="${!!peek(k).walk}" data-a="walk"><span><b>${peek(k).walk ? 'Done for today' : 'I moved for 20 minutes'}</b></span>${dot}</button></article></section><section class="sec"><h2>Next workout</h2><div class="card"><b>${nk ? fmt(nk, { weekday: 'long' }) + ': ' : ''}${esc(w.title)}</b><p class="mute">${esc(w.items.map(x => x.name).join(', '))}</p><button class="link" data-a="train" data-v="1">Do it today instead</button></div></section></div>`; }
    const sets = peek(k).sets || {}, n = w.items.length + 2, pre = `${S.fit.place}-${w.id}`; slide = Math.min(slide, n - 1);
    const card = (pic, small, h, body, end = '') => `<article class="xcard"><div class="pic${/^</.test(pic) ? ' type' : ''}">${/^</.test(pic) ? pic : figPic(pic)}</div><p class="mute small">${small}</p><h3>${h}</h3>${body}<div class="end">${end}</div></article>`;
    const cards = [card('warmup', 'Warm-up, 5 minutes', 'Loosen up first', '<ol><li>March on the spot for 1 minute.</li><li>Circle your arms, 10 each way.</li><li>10 slow squats with no weight.</li><li>10 leg swings on each side.</li></ol>'),
      ...w.items.map((x, j) => { const v = S.weights[x.id], ns = L.setsFor(S, x), hold = /seconds/.test(x.unit); return card(WCLIP[x.id] ? x.id : `<b aria-hidden="true">${ns}<i>\u00d7</i>${String(x.reps).split(' ')[0]}</b>`, `Exercise ${j + 1} of ${w.items.length}`, esc(x.name), `<p class="reps">${ns} ${ns === 1 ? 'set' : 'sets'} of ${x.reps} ${x.unit}</p>${x.how.length ? `<ol>${x.how.map(h => `<li>${h}</li>`).join('')}</ol><p class="mute">${x.tip}</p>` : ''}${(S.fit.place === 'gym' || x.custom) && !hold && x.part !== 'core' ? `<label class="f">Weight used (lb)<input type="number" inputmode="decimal" min="0" max="999" data-weight="${x.id}" value="${Number(v) || ''}" placeholder="0"></label>` : ''}`, `<div class="sets">${[...Array(ns)].map((_, q) => `<button class="set" data-a="set" data-id="${pre}-${x.id}-${q}" aria-pressed="${!!sets[`${pre}-${x.id}-${q}`]}">Set ${q + 1}</button>`).join('')}</div>${hold ? `<button class="btn soft" style="margin-top:10px" data-a="hold" data-v="${x.reps}">Start ${x.reps} second timer</button>` : ''}`); }),
      card('cooldown', 'Finish', 'Cool down and log it', '<ol><li>Walk slowly for 2 minutes.</li><li>Stretch your legs and chest, 30 seconds each.</li><li>Drink water, then eat something with protein.</li></ol>', `<button class="btn" data-a="finish">${logged ? 'Logged for today' : 'Finish workout'}</button>`)];
    return hero(esc(w.title), logged ? 'Logged for today. Nice work.' : `${fmt(k, { weekday: 'long' })}, about ${L.minutesFor(S, w)} minutes.`, splitPick()) + `<div class="swipe" id="swipe" tabindex="0" aria-label="Exercises, swipe sideways">${cards.join('')}</div><div class="pad"><div class="pips" aria-hidden="true">${cards.map((_, j) => `<i class="${j === slide ? 'on' : ''}"></i>`).join('')}</div><div class="two"><button class="btn soft" data-a="slide" data-v="-1">Back</button><button class="btn" data-a="slide" data-v="1">Next</button></div>${logged ? '' : `<button class="link" data-a="day-pick" data-k="${k}">Do a different one today</button>`}${peek(k).train && !logged ? '<button class="link" style="margin-left:18px" data-a="train" data-v="0">Rest today</button>' : ''}<p class="small mute">Stop if you feel sharp pain, dizzy or faint. Check with a doctor first if you have an injury or health condition.</p></div>`;
  }

  /* ---------- splits, the week, and workouts they build themselves ---------- */
  const DOW = { 1: 'Monday', 2: 'Tuesday', 3: 'Wednesday', 4: 'Thursday', 5: 'Friday', 6: 'Saturday', 0: 'Sunday' };
  const trainSave = () => { slide = 0; if (S.me.ready) syncPlan(); save(); };
  const dateOf = d => L.addDays(L.weekStart(today()), (d + 6) % 7), dayPlan = d => S.fit.days.includes(d) ? L.workoutById(S, S.fit.week[d]) || L.planFor({ ...S, days: {} }, dateOf(d)) : null;
  const count = w => `${w.items.length} ${w.items.length === 1 ? 'exercise' : 'exercises'}, about ${L.minutesFor(S, w)} min`;
  const trainFields = () => `<h2 class="q">Pick a split</h2><div class="picklist" role="radiogroup" aria-label="Split">${Object.entries(D.SPLITS).map(([id, x]) => `<button class="pickrow two-line" role="radio" aria-checked="${S.fit.split === id}" data-a="use-split" data-v="${id}"><span><b>${x.name}</b><small>${x.about}</small></span>${dot}</button>`).join('')}</div>
    <h2 class="q">My week</h2><div class="list">${DAYS.map(([d, short]) => { const w = dayPlan(d); return `<div class="item"><button class="task" data-a="day-set" data-v="${d}"><span class="at">${short}</span><span class="tx"><b class="${w ? '' : 'mute'}">${w ? esc(w.title) : 'Rest'}</b></span>${ico('right')}</button></div>`; }).join('')}</div>
    <h2 class="q">My own workouts</h2>${S.fit.own.length ? `<div class="list">${S.fit.own.map(w => `<div class="item"><button class="task" data-a="wo-edit" data-id="${esc(w.id)}"><span class="tx"><b>${esc(w.title)}</b><small>${count(L.workoutById(S, w.id))}</small></span>${ico('own')}</button></div>`).join('')}</div>` : '<p class="mute">Build one from scratch, or start from a ready-made one and change it.</p>'}<button class="btn soft" style="margin-top:14px" data-a="wo-new">${ico('plus')}Make a workout</button>
    <button class="link" style="margin-top:12px" data-a="fit-edit">Home or gym, level and time</button>`;
  /* Choose what a weekday holds, or just today. */
  function daySheet(d, once) {
    const ids = [...S.fit.own.map(w => w.id), ...Object.keys(D.SPLITS).sort((a, b) => (b === S.fit.split) - (a === S.fit.split)).flatMap(L.splitIds)], now = once ? L.planFor(S, once) : dayPlan(d), seen = new Set();
    const rows = ids.map(id => L.workoutById(S, id)).filter(w => { const k = w.own ? w.id : w.title; if (seen.has(k)) return false; seen.add(k); return true; });
    open(once ? 'Today\u2019s workout' : DOW[d], `<div class="picklist" role="radiogroup" aria-label="Workout">${once ? '' : `<button class="pickrow" role="radio" aria-checked="${!now}" data-a="day-put" data-d="${d}" data-v=""><span><b>Rest</b></span>${dot}</button>`}${rows.map(w => `<button class="pickrow two-line" role="radio" aria-checked="${!!now && (now.id === w.id || (!w.own && !now.own && now.title === w.title))}" data-a="day-put" data-d="${once ? '' : d}" data-v="${esc(w.id)}"><span><b>${esc(w.title)}</b><small>${w.own ? 'Yours, ' : ''}${count(w)}</small></span>${dot}</button>`).join('')}</div>`);
  }
  let wo = null, woFind = '', woPart = 'all';
  const PARTS = [['all', 'All'], ['legs', 'Legs'], ['push', 'Push'], ['pull', 'Pull'], ['core', 'Core']];
  const step2 = (i, k, n, label, lo, hi) => `<span class="stepper"><button type="button" class="icon-btn" data-a="wo-step" data-i="${i}" data-k="${k}" data-v="-1" aria-label="Fewer ${k}" ${n <= lo ? 'disabled' : ''}>\u2212</button><span aria-live="polite"><b>${n}</b> ${label}</span><button type="button" class="icon-btn" data-a="wo-step" data-i="${i}" data-k="${k}" data-v="1" aria-label="More ${k}" ${n >= hi ? 'disabled' : ''}>+</button></span>`;
  /* The search list: what matches, then an offer to add whatever they typed. */
  function woResults() {
    const q = woFind.trim().toLowerCase(), have = new Set(wo.items.map(x => x.id)), fits = Object.values(D.LIB).filter(x => !have.has(x.id) && (woPart === 'all' || x.part === woPart) && (!q || q.split(/\s+/).every(w => x.name.toLowerCase().includes(w)))).sort((a, b) => b.place.includes(S.fit.place) - a.place.includes(S.fit.place)), exact = Object.values(D.LIB).some(x => x.name.toLowerCase() === q);
    return `${q && !exact ? `<button type="button" class="pickrow" data-a="wo-own"><span>Add \u201c${esc(woFind.trim())}\u201d</span>${ico('plus')}</button>` : ''}${fits.slice(0, q ? 12 : 8).map(x => `<button type="button" class="pickrow" data-a="wo-add" data-v="${x.id}"><span>${x.name}</span>${ico('plus')}</button>`).join('')}${!q && fits.length > 8 ? `<p class="small mute" style="margin-top:10px">${fits.length - 8} more. Search to find them.</p>` : ''}`;
  }
  const woBody = () => `<label class="f" style="margin-top:0">Name<input id="woname" maxlength="40" value="${esc(wo.title)}" placeholder="Leg day" autocomplete="off"></label>
    ${wo.items.length ? `<ol class="wolist">${wo.items.map((x, i) => { const l = D.LIB[x.id], sec = l ? /seconds/.test(l.unit) : x.hold; return `<li class="moves" id="wo-${esc(x.id)}"><div class="wo-top"><b>${esc(l ? l.name : x.name)}</b><button type="button" class="icon-btn up" data-a="wo-up" data-i="${i}" aria-label="Move ${esc(l ? l.name : x.name)} up" ${i ? '' : 'disabled'}>${ico('down')}</button><button type="button" class="icon-btn" data-a="wo-drop" data-i="${i}" aria-label="Remove ${esc(l ? l.name : x.name)}">${ico('x')}</button></div><div class="wo-steps">${step2(i, 'sets', x.sets, x.sets === 1 ? 'set' : 'sets', 1, 10)}${step2(i, 'reps', x.reps, sec ? 'sec' : l && /each side/.test(l.unit) ? 'a side' : x.reps === 1 ? 'rep' : 'reps', sec ? 5 : 1, sec ? 300 : 100)}</div>${l ? '' : `<button type="button" class="link" data-a="wo-unit" data-i="${i}">${x.hold ? 'Count reps instead' : 'Count seconds instead'}</button>`}</li>`; }).join('')}</ol>` : ''}
    <h3 class="q">Add an exercise</h3><input id="wofind" class="find" maxlength="40" value="${esc(woFind)}" placeholder="Search, or type your own" aria-label="Search exercises" autocomplete="off" enterkeyhint="done"><div style="height:10px"></div>${seg('wo-part', PARTS, woPart, 'Body part')}<div id="woresults" class="picklist" style="margin-top:10px">${woResults()}</div>
    <h3 class="q">Do it on</h3>${chips('wo-day', DAYS, d => wo.days.includes(d), 'Days')}`;
  function woSheet() {
    const now = isOpen() && $('#wobody', sheet); if (now) return M.morph(now, woBody());
    open(wo.isNew ? 'Make a workout' : 'Edit workout', `<div id="wobody">${woBody()}</div><p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:22px" data-a="wo-save">Save workout</button>${wo.isNew ? '' : '<button class="btn danger" data-a="wo-del">Delete</button>'}`);
  }
  const woFrom = (w, isNew) => { woFind = ''; woPart = 'all'; wo = { id: isNew ? uid('w') : w.id, isNew, title: w ? (isNew ? `My ${w.title[0].toLowerCase()}${w.title.slice(1).split(':')[0]}`.slice(0, 40) : w.title) : '', items: w ? w.items.map(x => ({ id: x.id, sets: isNew ? L.setsFor(S, x) : x.sets, reps: x.reps, ...(D.LIB[x.id] ? {} : { name: x.name, hold: !!x.hold }) })) : [], days: isNew ? [] : Object.keys(S.fit.week).filter(d => S.fit.week[d] === w.id).map(Number) }; woSheet(); };

  /* ---------- Meals ---------- */
  const gKey = () => L.addDays(L.weekStart(today()), gWeek * 7), SL = { breakfast: 'Breakfast', lunch: 'Lunch', snack: 'Snack', dinner: 'Dinner' };
  const mealBadges = m => {
    const note = String(m.note || ''), time = (note.match(/\d+\s*min/i) || [])[0], extra = note.replace(/\d+\s*min,?\s*/i, '').trim();
    return `<div class="facts">${time ? `<p><b>${parseInt(time, 10)}</b> min</p>` : ''}${L.showCals(S) && m.kcal ? `<p><b>${m.kcal}</b> cal</p>` : ''}<p><b>${m.protein}</b> g protein</p></div>${extra ? `<p class="mute small">${esc(extra[0].toUpperCase() + extra.slice(1))}</p>` : ''}`;
  };
  function vMeals() {
    const pick = `<div class="pad" style="padding-top:14px">${seg('meal-tab', [['meals', 'Meals'], ['groceries', 'Groceries']], mTab, 'Meals or groceries')}</div>`;
    if (mTab === 'groceries') {
      const w = gKey(), g = S.groceries[w] || {}, byDay = L.groceriesByDay(S, w), own = Object.keys(g).filter(x => x[0] === '+'), o = { month: 'short', day: 'numeric' };
      const allKeys = [...byDay.flatMap(d => d.items.map(x => `${d.day}|${x.name}`)), ...own];
      const row = (x, label, amt, del) => `<div class="item"><button class="task" role="checkbox" aria-checked="${!!g[x]}" data-a="buy" data-id="${esc(x)}">${dot}<span class="tx"><b>${esc(label)}</b></span>${amt ? `<span class="mute">${amt}</span>` : ''}</button>${del ? `<button class="side" data-a="del-item" data-id="${esc(x)}" aria-label="Remove ${esc(label)}">${ico('x')}</button>` : ''}</div>`;
      const dayBlock = d => { const left = d.items.filter(x => !g[`${d.day}|${x.name}`]).length; return `<section class="sec"><div class="row-h"><h2>${fmt(d.day, { weekday: 'long' })} <span class="mute small">${fmt(d.day, o)}</span></h2>${d.items.length ? `<span class="tally">${left ? `${left} to get` : 'All set'}</span>` : ''}</div>${d.meals.length ? `<p class="small mute" style="margin:0 0 10px">For ${d.meals.join(', ')}</p>` : ''}${d.items.length ? `<div class="list">${d.items.map(x => row(`${d.day}|${x.name}`, x.name, x.amount)).join('')}</div>` : '<div class="card empty"><b>Nothing to buy</b><p class="mute">No meals need shopping this day.</p></div>'}</section>`; };
      return hero('Groceries', `${fmt(w, o)} to ${fmt(L.addDays(w, 6), o)}. ${allKeys.filter(x => g[x]).length} of ${allKeys.length} in the cart`) + pick + `<div class="pad" style="padding-top:10px">${seg('week', [[0, 'This week'], [1, 'Next week']], gWeek, 'Week')}<p class="small mute" style="margin:12px 0 2px">A short list for each day, so you buy or prep only what that day needs.</p>${byDay.map(dayBlock).join('')}<section class="sec"><h2>Extras</h2>${own.length ? `<div class="list" style="margin-bottom:12px">${own.map(x => row(x, x.slice(1), '', true)).join('')}</div>` : ''}<form id="itemform" class="add"><input name="item" maxlength="60" placeholder="Add something else" aria-label="Add something else" autocomplete="off" enterkeyhint="done"><button class="btn">Add</button></form><button class="btn soft" style="margin-top:12px" data-a="send-list">Send the list to someone</button><p class="small mute" style="margin:12px 0">Amounts are a good guess for ${S.food.people} ${S.food.people === 1 ? 'person' : 'people'}, rounded up. Check labels for allergies.</p></section></div>`;
    }
    const k = sel, d = peek(k), eaten = d.eaten || {};
    const card = s => { const m = L.mealFor(S, k, s); if (!m) return `<article class="card" style="margin-top:12px"><p class="mute small">${SL[s]}</p><b>Nothing on our list fits your food needs</b><button class="link" data-a="own-meal" data-id="${s}">Write my own</button></article>`;
      return `<article class="card meal">${m.own || !clipOf(m) ? '' : `<button class="pic" data-a="recipe" data-id="${s}" aria-label="How to make ${esc(m.name)}">${foodPic(m, s)}</button>`}<div class="top"><div><p class="mute small">${SL[s]}</p><h3>${esc(m.name)}</h3>${m.own ? (m.kcal || m.protein ? mealBadges({ ...m, note: '' }) : '<p class="mute small">Your own meal</p>') : mealBadges(m)}</div><button class="eat" role="checkbox" aria-checked="${!!eaten[s]}" aria-label="${SL[s]} eaten" data-a="ate" data-id="${s}" ${k > today() ? 'disabled' : ''}>${dot}</button></div><div class="acts">${m.own ? '' : `<button class="link" data-a="recipe" data-id="${s}">Recipe</button><button class="link" data-a="choose" data-id="${s}">Swap</button>`}${m.own ? `<button class="link" data-a="own-meal" data-id="${s}">Change</button>` : ''}</div></article>`; };
    return hero(k === today() ? 'Today\u2019s meals' : `${fmt(k, { weekday: 'long' })}\u2019s meals`, 'Check a meal off when you\u2019ve eaten it.') + pick + dayStrip() + dayTotals(k) + `<div class="pad">${Object.keys(SL).map(card).join('')}
      ${ateList(k)}<section class="sec"><h2>Water</h2><div class="card"><b>${d.water || 0} of 8 glasses</b><div class="cups">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<button class="cup" data-a="water" data-v="${n}" aria-pressed="${(d.water || 0) >= n}" aria-label="${n} ${n === 1 ? 'glass' : 'glasses'}" ${k > today() ? 'disabled' : ''}></button>`).join('')}</div></div><button class="btn soft" style="margin-top:12px" data-a="food-edit">How I eat and my goal</button></section></div>`;
  }

  /* The day's numbers, from everything they checked off or typed in. */
  function dayTotals(k) {
    const e = L.eatenOn(S, k), a = L.targetFor(S), cal = L.showCals(S), kc = a ? a.kcal : L.plannedFor(S, k), pr = a ? a.protein : L.proteinFor(S, k), bar = (n, of) => `<i class="bar" aria-hidden="true"><i style="width:${of ? Math.min(100, Math.round(n / of * 100)) : 0}%"></i></i>`, of = a ? 'of' : 'planned';
    const cell = (n, unit, t) => `<div><p><b>${num(n)}</b>${unit}</p><p class="small mute">${a ? `of ${num(t)}${unit}` : `${num(t)}${unit} planned`}</p>${bar(n, t)}</div>`;
    return `<section class="pad totals" aria-label="Eaten ${k === today() ? 'today' : 'this day'}">${cal ? cell(e.kcal, ' cal', kc) : ''}${cell(e.protein, ' g protein', pr)}</section>${a && cal && k >= today() && L.plannedFor(S, k) < a.kcal - 100 ? `<p class="pad small mute" style="margin-top:12px">The meals below come to about ${num(L.plannedFor(S, k))}. ${L.goalOf(S) === 'lose' ? 'You have room for more, so don\u2019t go hungry.' : 'Take bigger servings or add snacks to reach your number.'}</p>` : ''}${e.blank && cal ? '<p class="pad small mute">Your own meal has no calories yet. Tap Change to add them.</p>' : ''}`;
  }
  const foodsOf = k => (Array.isArray(peek(k).food) ? peek(k).food : []).filter(x => x && typeof x.name === 'string');
  const ateList = k => { const l = foodsOf(k), cal = L.showCals(S); return `<section class="sec"><h2>Everything else I ate</h2>${l.length ? `<div class="list">${l.map((x, i) => `<div class="item"><div class="task" style="cursor:default"><span class="tx"><b>${esc(x.name)}</b><small>${cal ? `${num(L.whole(x.kcal))} cal, ` : ''}${L.whole(x.protein)} g protein</small></span></div><button class="side" data-a="food-drop" data-v="${i}" aria-label="Remove ${esc(x.name)}">${ico('x')}</button></div>`).join('')}</div>` : '<p class="mute">Snacks, drinks, seconds. Add them so your day adds up.</p>'}${k > today() ? '' : `<button class="btn soft" style="margin-top:14px" data-a="food-log">${ico('plus')}Add food</button>`}</section>`; };
  let foodFind = '';
  function foodHits() {
    const q = foodFind.trim().toLowerCase(), cal = L.showCals(S), mine = new Map(); for (const d of Object.values(S.days)) for (const x of Array.isArray(d.food) ? d.food : []) if (x && typeof x.name === 'string') mine.set(x.name, x);
    const all = [...[...mine.values()].reverse(), ...D.FOODS.filter(x => !mine.has(x.name))], l = all.filter(x => !q || q.split(/\s+/).every(w => x.name.toLowerCase().includes(w))).slice(0, 8);
    return `${l.map(x => `<button type="button" class="pickrow two-line" data-a="food-add" data-name="${esc(x.name)}" data-k="${L.whole(x.kcal)}" data-p="${L.whole(x.protein)}"><span><b>${esc(x.name)}</b><small>${cal ? `${num(L.whole(x.kcal))} cal, ` : ''}${L.whole(x.protein)} g protein</small></span>${ico('plus')}</button>`).join('')}${q ? `<button type="button" class="pickrow" data-a="food-own"><span>Add \u201c${esc(foodFind.trim())}\u201d myself</span>${ico('plus')}</button>` : ''}`;
  }
  const foodSheet = () => { foodFind = ''; open('Add food', `<input id="foodfind" class="find" maxlength="60" placeholder="Search, or type anything" aria-label="Search food" autocomplete="off" enterkeyhint="done"><div id="foodhits" class="picklist" style="margin-top:12px">${foodHits()}</div><p class="small mute" style="margin-top:14px">Tap a food again to add another one. Numbers are rough.</p>`); };
  const putFood = x => { const d = day(sel); d.food = [...foodsOf(sel), x].slice(0, 60); save(); render(); toast(`${x.name} added.`); };
  /* Remembers what a checked-off meal was, so changing how they eat later never rewrites an old day. */
  function hadIt(k, slot) { const d = day(k), m = L.mealFor(S, k, slot); d.had = d.had || {}; if ((d.eaten || {})[slot] && m && !m.own) d.had[slot] = { name: m.name, kcal: m.kcal, protein: m.protein }; else delete d.had[slot]; }
  function chooseSheet(slot) {
    const pool = L.poolFor(S, slot), cur = L.mealFor(S, sel, slot), when = sel === today() ? 'today' : longDay(sel);
    if (!pool.length) return open('Choose a meal', '<p>Nothing on our list fits your food needs right now. You can write your own instead.</p>');
    open(`Choose ${SL[slot].toLowerCase()}`, `<p class="small mute">Tap a meal to put it on ${when}. ${pool.length} that fit how you eat.</p><div class="choose">${pool.map(m => { const on = cur && !cur.own && cur.name === m.name; return `<button class="mealpick${on ? ' on' : ''}" data-a="pick-meal" data-id="${slot}" data-name="${esc(m.name)}" aria-pressed="${on}"><span class="pic">${clipOf(m) ? `<img src="media/${clipOf(m)}.jpg" width="600" height="360" loading="lazy" alt="">` : ''}</span><span class="tx"><b>${esc(m.name)}</b><small>${L.showCals(S) && m.kcal ? `${m.kcal} cal, ` : ''}${m.protein} g protein${m.note ? `, ${esc(m.note)}` : ''}</small></span><span class="mk">${on ? ico('check') : ico('plus')}</span></button>`; }).join('')}</div><button class="btn soft" style="margin-top:14px" data-a="pick-auto" data-id="${slot}">Let Reset pick for me</button><button class="btn soft" style="margin-top:10px" data-a="own-meal" data-id="${slot}">Write my own</button>`);
  }
  async function requestWake() { try { if ('wakeLock' in navigator && !wake) wake = await navigator.wakeLock.request('screen'); } catch (_) {} }
  function releaseWake() { try { if (wake) wake.release(); } catch (_) {} wake = null; }
  function cookMode(slot, i) {
    const m = L.mealFor(S, sel, slot); if (!m || !m.steps.length) return;
    const n = m.steps.length; i = Math.max(0, Math.min(n, i)); cook = { slot, i };
    if (i >= n) { releaseWake(); return open(m.name, `<div class="cook">${clipOf(m) ? `<div class="pic round">${foodPic(m, slot)}</div>` : ''}<h3 class="q" style="text-align:center">That\u2019s it \u2014 enjoy</h3><p class="mute" style="text-align:center">Mark it eaten to keep your day on track.</p><button class="btn" style="margin-top:18px" data-a="cook-eat" data-id="${slot}">Mark it eaten</button><button class="btn soft" style="margin-top:10px" data-a="cook-close">Close</button></div>`); }
    const s = m.steps[i], last = i === n - 1, mins = (s.match(/(\d+)\s*minute/) || [])[1];
    open(m.name, `<div class="cook"><div class="cook-prog"><span>Step ${i + 1} of ${n}</span><div class="cook-dots">${m.steps.map((_, j) => `<i class="${j < i ? 'done' : j === i ? 'on' : ''}"></i>`).join('')}</div></div><p class="cook-step">${esc(s)}</p>${mins ? `<button class="btn soft" data-a="cook-timer" data-v="${mins}">Start a ${mins}-minute timer</button><p class="count" id="ctime" aria-live="polite"></p>` : ''}<div class="two cook-nav">${i > 0 ? '<button class="btn soft" data-a="cook-nav" data-v="-1">Back</button>' : '<button class="btn soft" data-a="cook-close">Close</button>'}<button class="btn" data-a="cook-nav" data-v="1">${last ? 'Finish' : 'Next step'}</button></div></div>`);
    requestWake();
  }

  const isPlus = () => rank() >= 2;
  /* Payment happens on Stripe's own page. We only keep the checkout id, to ask whether it is still paid. */
  async function plusCall(body) {
    const r = await fetch(SYNC + '/plus', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw Object.assign(new Error('plus'), { status: r.status });
    return r.json();
  }
  let paying = false;
  async function plusGo(body, host) {
    if (paying) return; paying = true;
    try { const { url } = await plusCall(body); if (new URL(url).hostname !== host) throw new Error('plus'); location.assign(url); }
    catch (e) { toast(e.status === 503 ? 'Payments aren\u2019t set up yet.' : 'Couldn\u2019t open checkout. Check your connection and try again.'); }
    setTimeout(() => { paying = false; }, 1500);
  }
  async function plusCheck() {
    const back = new URLSearchParams(location.search).get('plus');
    if (back) { S.me.plusId = back; history.replaceState(null, '', location.pathname); }
    if (!S.me.plusId) return;
    try { const { tier } = await plusCall({ op: 'status', session: S.me.plusId }); const had = S.me.tier; S.me.lapsed = !tier && (S.me.lapsed || !!had); S.me.tier = RANK[tier] ? tier : ''; save(); if (had !== S.me.tier) render(); if (back && S.me.tier) toast('Your plan is on. Thank you.'); }
    catch (_) { /* offline or not set up: keep what we last knew */ }
  }
  /* Only things that work today are listed. */
  const TIERS = [
    ['zen', 'Zen', '1.99', 'The planner, properly', ['12 tasks of your own a day', 'Talk instead of typing', 'Your whole day at once, fitted around work and sleep', '150 AI replies a month, 10 a day']],
    ['waterfall', 'Waterfall', '8.99', 'For days that go wrong', ['Everything in Zen', '25 tasks of your own a day', '400 AI replies a month, 20 a day', 'Rescue my day: moves what you missed into free time', 'A heads-up before your usual hard hour', 'Meals, recipes, groceries and workouts']],
    ['summit', 'Summit', '19.99', 'The most AI', ['Everything in Waterfall', 'No limit on tasks', '1,000 AI replies a month, 50 a day']]
  ];
  /* ---------- reminders ---------- */
  let minute = nowMin(), askDue = 0, askBusy = false;
  const askSoon = ms => { askDue = Date.now() + ms; };
  const howTo = l => `<ol class="rows how">${l.map((x, i) => `<li><b>${i + 1}</b><span>${x}</span></li>`).join('')}</ol>`;
  function remindSheet() {
    const st = remind.state(), next = remind.upcoming()[0], ios = /iPhone|iPad/i.test(navigator.userAgent), droid = /Android/i.test(navigator.userAgent);
    if (st === 'on') return open('Reminders are on', `<p>You get a notification when each thing on your list is due.${next ? ` Next: <b>${esc(next.title)}</b>, ${new Date(next.at).toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' })}.` : ''}</p><div class="stackb">${bar('remind-test', 'Send a test', 'bell')}<button class="btn danger" data-a="remind-off">Turn reminders off</button></div>`);
    if (st === 'blocked') return open('Let\u2019s get your reminders back', `<p>Notifications for Reset are off in your ${ios || droid ? 'phone' : 'browser'}\u2019s settings. It takes a few seconds to fix.</p>${howTo(ios ? ['Open your phone\u2019s Settings.', 'Tap Notifications, then Reset.', 'Turn on Allow Notifications.'] : droid ? ['Hold your finger on the Reset icon and tap App info.', 'Tap Notifications.', 'Turn them on, then come back.'] : ['Click the icon next to the web address.', 'Set Notifications to Allow.', 'Reload Reset.'])}<p class="err" id="err" role="alert"></p><div style="margin-top:20px">${bar('remind-on', 'They\u2019re on now', 'bell')}</div>`);
    if (st === 'install') return open('Get reminders on your iPhone', `<p>iPhones only allow reminders from the home screen app.</p>${howTo(['Open this page in Safari and tap Share.', 'Tap Add to Home Screen.', 'Open Reset from there and turn on reminders.'])}`);
    if (st === 'none') return open('Reminders', '<p>This browser can\u2019t show reminders. Try Chrome, or the home screen app on an iPhone.</p>');
    open('Turn on reminders', `<p class="brief">${next ? `Get a nudge when it\u2019s time for \u201c${esc(next.title)}\u201d and everything else on your list.` : 'Get a nudge when it\u2019s time for each thing on your list.'}</p><p class="err" id="err" role="alert"></p><div style="margin-top:20px">${bar('remind-on', 'Turn on reminders', 'bell')}</div><p class="small mute" style="margin-top:14px">Task names show on your lock screen. Reset\u2019s server only gets the times, never what they\u2019re for.</p>`);
  }
  function plusSheet(why) {
    const card = ([id, name, price, line, feats]) => { const mine = S.me.tier === id; return `<article class="tier${id === 'waterfall' ? ' best' : ''}"><div class="tier-head"><h3>${name}</h3><p><b>$${price}</b> a month</p></div><p class="mute">${line}</p><ul class="plus-feats">${feats.map(f => `<li>${ico('check')}<span>${f}</span></li>`).join('')}</ul>${mine ? '<p class="tier-mine">Your plan</p>' : paid() ? `<button class="btn soft" data-a="plus-manage">Change to ${name}</button>` : `<button class="btn${id === 'waterfall' ? '' : ' soft'}" data-a="plus-buy" data-v="${id}">Get ${name}</button>`}</article>`; };
    open('Plans', `${typeof why === 'string' ? `<p class="brief" style="margin-bottom:10px">${why}</p>` : ''}<p class="lead" style="margin-top:0">${!PAYWALL ? 'Everything is unlocked while Reset is being tested. This is what the plans will look like.' : S.me.lapsed ? 'Your plan has ended. The free app is still yours.' : 'Your plan, streak and help in a hard moment are always free.'}</p>${TIERS.map(card).join('')}${S.me.plusId ? '<button class="btn soft" data-a="plus-manage">Manage or cancel</button>' : ''}<p class="small mute" style="margin-top:12px">Free holds 5 tasks of your own a day, plus everything Reset plans for you, and 5 AI replies a day, 30 a month. Cancel any time. The AI is not a therapist.</p>`);
  }

  /* ---------- Progress ---------- */
  function vProgress() {
    const t = today(), [y, mo] = month.split('-').map(Number), first = `${month}-01`, count = new Date(y, mo, 0).getDate(), offD = (L.parse(first).getDay() + 6) % 7, run = L.streak(S, t), ins = L.insights(S, t), ls = [...Array(14)].map((_, i) => L.addDays(t, i - 13)), focus = Object.values(S.days).reduce((a, d) => a + (Number(d.focus) || 0), 0), best = L.bestStreak(S, Date.now()), logs = S.struggles.flatMap(x => x.log);
    const stat = (n, l) => `<div><b>${n}</b><small>${l}</small></div>`;
    return hero('Your progress', 'One rough day doesn\u2019t undo the good ones.', `<div class="stats">${[[run, run === 1 ? 'good day in a row' : 'good days in a row'], S.on.quit && L.clockBase(S) !== null ? [L.split(best).d, L.split(best).d === 1 ? 'day, longest streak' : 'days, longest streak'] : [focus, 'focus minutes'], S.on.workout ? [S.workouts.length, S.workouts.length === 1 ? 'workout' : 'workouts'] : [logs.filter(l => l.res === 'better').length, 'hard moments beaten']].sort((a, b) => !a[0] - !b[0]).map(x => stat(...x)).join('')}</div>`)
      + `<div class="pad"><section class="sec first"><h2>What Reset has noticed</h2><div class="card">${ins.length ? `<ul class="rows">${ins.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="mute">Use Reset for a week or so and patterns will show up here, like which habits stick and when things get hard.</p>'}</div></section>
      <section class="sec"><div class="row-h"><button class="icon-btn" data-a="month" data-v="-1" aria-label="Previous month">${ico('left')}</button><h2>${fmt(first, { month: 'long', year: 'numeric' })}</h2><button class="icon-btn" data-a="month" data-v="1" aria-label="Next month">${ico('right')}</button></div><div class="card"><div class="cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<small>${x}</small>`).join('')}${'<span></span>'.repeat(offD)}${[...Array(count)].map((_, i) => { const k = `${month}-${String(i + 1).padStart(2, '0')}`, p = k > t ? 0 : L.progress(S, k, t).pct; return `<button class="${k === t ? 'today' : ''} ${p >= .8 ? 'l3' : p >= .5 ? 'l2' : p > 0 ? 'l1' : ''}" data-a="open-day" data-k="${k}" ${k > t ? 'disabled' : ''} aria-label="${longDay(k)}, ${Math.round(p * 100)}% done">${i + 1}</button>`; }).join('')}</div></div></section>
      ${ls.some(k => peek(k).mood) ? `<section class="sec"><h2>Mood, last 14 days</h2><div class="card"><div class="trend" role="img" aria-label="Mood for each of the last 14 days, from rough to great">${ls.map(k => `<i class="${peek(k).mood ? '' : 'none'}" style="height:${peek(k).mood ? peek(k).mood * 20 : 3}%"></i>`).join('')}</div><div class="row-h small mute" style="margin:6px 0 0"><span>${fmt(ls[0], { month: 'short', day: 'numeric' })}</span><span>Today</span></div></div></section>` : ''}
      <section class="sec"><h2>Your data</h2><p class="mute" style="margin:0 0 12px">${acct.on ? acctLine() + ' You can also save a copy as a file.' : 'Everything is saved only on this phone. Make an account in Settings, or save a backup now and then.'}</p><div class="two"><button class="btn soft" data-a="export">Save a backup</button><button class="btn soft" data-a="import">Restore one</button></div><input type="file" id="file" accept=".json,application/json" hidden></section></div>`;
  }

  /* ---------- sheets ---------- */
  function open(title, html) {
    const wasChat = sheet.dataset.chat !== undefined || sheet.dataset.sv !== undefined; delete sheet.dataset.chat; delete sheet.dataset.sv; clearInterval(timer); timer = null; delete sheet.dataset.nag;
    sheet.innerHTML = `<div class="sh"><div class="sh-top"><h2 id="sheet-title" tabindex="-1">${esc(title)}</h2><button class="icon-btn" data-a="close" aria-label="Close">${ico('x')}</button></div>${html}</div>`;
    const was = isOpen(), same = was && shown === title; shown = title;
    if (!sheet.open) sheet.showModal(); if (!was || wasChat) S2.show(); else if (!same) M.enter($('.sh', sheet)); else { const n = $('.cook', sheet) || $('.chat .bubble:last-child', sheet); if (n) M.enter(n); }
    if (!(history.state && history.state.sheet)) history.pushState({ sheet: 1 }, ''); sheet.scrollTop = 0; $('#sheet-title').focus({ preventScroll: true });
  }
  let shown = '';
  const S2 = M.sheet(sheet, () => !!sheet.dataset.nag), isOpen = () => sheet.open && !S2.closing, close = () => S2.hide();
  sheet.addEventListener('cancel', e => { e.preventDefault(); close(); });
  addEventListener('popstate', () => { if (isOpen() && !(history.state && history.state.sheet)) close(); });
  sheet.addEventListener('close', () => { if (sheet.open) return; if (rec) rec.stop(); if (history.state && history.state.sheet) history.back(); clearInterval(timer); timer = null; releaseWake(); cook = null; if (tk.was && S.me.ready) { const [me, rt] = JSON.parse(tk.was); for (const k of ['wake', 'bed', 'start', 'end', 'role', 'days']) S.me[k] = me[k]; S.rt = rt; tk = newTalk(); save(); } if (['schedule', 'fit', 'training'].includes(editing) && S.me.ready) { syncPlan(); save(); } editing = null; render(); });
  sheet.addEventListener('click', e => { if (e.target === sheet && !sheet.dataset.nag) close(); });
  function countdown(total, onTick, onEnd) { clearInterval(timer); const end = Date.now() + total * 1000, f = () => { const r = Math.max(0, Math.ceil((end - Date.now()) / 1000)); onTick(r); if (!r) { clearInterval(timer); timer = null; onEnd(); } }; timer = setInterval(f, 250); f(); }
  const ms = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, localDT = d => `${L.key(d)}T${L.hhmm(d.getHours() * 60 + d.getMinutes())}`;
  let editing = null; /* a settings page that redraws itself when a choice changes */
  const PAGES = {
    schedule: ['My schedule', () => scheduleFields() + '<p class="small mute" style="margin-top:14px">Saving moves your get up, leaving and bedtime tasks to match.</p>'], fit: ['Workouts', fitFields], training: ['My training', trainFields], food: ['Food', foodFields], quit: ['Quitting plan', quitFields],
    data: ['What Reset stores', () => `<div class="card"><b>On this phone</b><p class="mute">Your plan, routine answers, logs, mood, notes, what you eat, and your weight and height if you add them.</p></div><div class="card" style="margin-top:8px"><b>If you make an account</b><p class="mute">A locked copy that only your password or recovery code can open. The server also sees a scrambled form of your username, and your internet address to stop password guessing. It is deleted after two years unused.</p></div><div class="card" style="margin-top:8px"><b>AI in the coach and planner</b><p class="mute">What you write to the coach and planner, what you say about a normal day, the messages just before it, your tasks for today and tomorrow, how much you did yesterday, and your usual get-up, bed and work times go to Cloudflare\u2019s AI to write an answer. What you\u2019re quitting and your days clear go too, but only when your chat is about it. Reset doesn\u2019t keep them. Replies are limited, so a scrambled form of your internet address, or of your subscription reference, is counted and wiped when the month ends.</p>${aiOk() ? sw('ai-set', '', aiOn(), 'Use AI', askFirst() ? 'Off unless you turn it on. The planner works without it.' : 'On unless you turn it off. The planner still works without it.') : `<p class="mute">AI is off because of your age.</p>`}</div><div class="card" style="margin-top:8px"><b>If a message sounds like a crisis</b><p class="mute">Your phone looks for words about suicide, self-harm, eating disorders, overdose or hurting someone. If it finds them, it shows 988 and your local emergency number straight away, and that message isn\u2019t sent to the AI. The AI is also told never to encourage self-harm. It can miss things, so if you\u2019re in danger, call right away.</p></div><div class="card" style="margin-top:8px"><b>If you turn on reminders</b><p class="mute">The server keeps your phone\u2019s notification address and the times of your next two weeks of tasks, not their names. Turning reminders off deletes both. If you stop opening Reset, they are deleted 30 days after the last one.</p></div><div class="card" style="margin-top:8px"><b>If you buy Reset Plus</b><p class="mute">Stripe takes the payment. Reset keeps only a reference to check it is still paid.</p></div><p class="small mute" style="margin-top:14px">No ads, no tracking, and nothing is sold. To remove it all: delete your account under Account, then erase the app in Settings.</p>`],
    look: ['Look', () => `<h3 class="q">Color</h3>${themePick()}`],
    parts: ['What\u2019s in my app', () => sw('mod', 'quit', S.on.quit, 'Quitting tracker', 'A clock, daily goals and money saved.') + sw('mod', 'workout', S.on.workout, 'Workouts', 'Picked for you on your training days.') + sw('mod', 'meals', S.on.meals, 'Meals and groceries', 'Ideas that fit how you eat.') + (FAMILY ? sw('mod', 'family', S.on.family, 'Family', 'Shared chores, shopping and notes.') : '')]
  };
  function page(id) { editing = id; const now = isOpen() && $(`[data-page="${id}"]`, sheet); if (now) return M.morph(now, PAGES[id][1]()); open(PAGES[id][0], `<div data-page="${id}">${PAGES[id][1]()}</div><p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:22px" data-a="page-done">Done</button>`); }
  const redraw = () => { const f = document.activeElement, q = f && f.dataset.a ? `[data-a="${f.dataset.a}"][data-v="${CSS.escape(f.dataset.v || '')}"]` : null; if (S.me.ready && isOpen() && $('[data-page]', sheet)) page(editing); else render(); if (q) { const n = $(q, S.me.ready && isOpen() ? sheet : view); if (n) n.focus({ preventScroll: true }); } };
  async function shareFile(name, text, type) {
    const file = new File([text], name, { type });
    if (/iPhone|iPad|Android/i.test(navigator.userAgent) && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'), u = URL.createObjectURL(file); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000);
  }
  /* Settings that own a task keep it in step. */
  function syncPlan(add = []) {
    const want = L.build(S, today()), core = ['pwake', 'pgo', 'pbed', 'pworkout', 'pbreakfast', 'plunch', 'pdinner'];
    for (const id of core) { const w = want.find(t => t.id === id), t = S.tasks.find(q => q.id === id); if (w && t) { t.time = w.time; t.days = w.days; if (id === 'pgo') t.title = w.title; delete t.until; } else if (w && add.includes(id)) { S.tasks = S.tasks.filter(q => q.id !== 'r' + id.slice(1)); S.tasks.push(w); } else if (!w && t) S.tasks = S.tasks.filter(q => q !== t); }
  }
  const OWNS = { workout: ['pworkout'], meals: ['pbreakfast', 'plunch', 'pdinner'], quit: [], family: [] };
  const askAgain2 = () => { if (isOpen() && $('.sv', sheet)) return askAgain(); save(); redraw(); };
  const toggle = (l, v) => l.includes(v) ? l.filter(x => x !== v) : [...l, v];
  const find = id => S.struggles.find(x => x.id === id);

  /* ---------- actions ---------- */
  const A = {
    step: e => {
      const l = STEPS(), v = +e.dataset.v; if (v < 0) { step--; form.skip = false; return render(true); }
      const bad = checkStep(l[step]); if (bad) { $('#err').textContent = bad; return; }
      if (l[step] === 'plan') { if (tk.making) return; const made = keepMade(); S.tasks = [...plan().map(rtAt).filter(t => !off[t.id]).map(fromNow), ...S.tasks.map(rtAt).filter(t => !off[t.id]), ...made]; S.rt.at = today(); sv.at = {}; if (S.on.quit && !S.quit.startDate) S.quit.startDate = today(); S.me.ready = true; tab = 'today'; sel = today(); save(); render(true); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); askSoon(2500); return toast('Your plan is ready.'); }
      const go = f => { step++; save(); if (STEPS()[step] === 'plan') makeSteps(); render(true); if (f) f(); }; if (!ASYNC[l[step]]) return go();
      online(async () => { go.f = await ASYNC[l[step]](); }, () => go(go.f));
    },
    'fam-choice': e => { form.fam = e.dataset.v; render(); }, 'skip-account': () => { form.skip = true; step++; save(); if (STEPS()[step] === 'plan') makeSteps(); render(true); },
    'copy-code': async e => { try { await navigator.clipboard.writeText(e.dataset.v); toast('Copied.'); } catch (_) { toast('Press and hold the code to copy it.'); } },
    pick: e => { const v = e.dataset.v; if (has(v)) { S.struggles = S.struggles.filter(x => x.kind !== v); if (v === 'fit') S.on.workout = false; if (v === 'eat') S.on.meals = false; } else S.struggles.push(newStruggle(v)); syncOn(); save(); render(); },
    unpick: e => { S.struggles = S.struggles.filter(x => x.id !== e.dataset.id); save(); render(); },
    keep: e => { const id = e.dataset.id; if (off[id]) delete off[id]; else off[id] = 1; askAgain(); },
    role: e => { const v0 = S.me.role; S.me.role = e.dataset.v; if (v0 !== 'school' && S.me.role === 'school' && S.me.end === '17:00') S.me.end = '15:00'; askAgain2(); }, 'me-day': e => { S.me.days = toggle(S.me.days, +e.dataset.v).sort(); askAgain2(); },
    'pick-quit': () => quitSheet(), 'set-quit': e => { const v = e.dataset.v; S.quit.what = v; save(); if (v === 'other') return page('quit'); close(); render(); toast(`Now showing ${quitName()}.`); },
    coach: () => coachSheet(), planner: () => plannerSheet(), rescue: () => {
      if (rank() < 2) return nagSheet();
      const k = today(), moved = L.rescueDay(S, k, nowMin());
      if (chatDay !== k) { chat = []; chatDay = k; } said_(true, 'Rescue my day');
      if (moved.length) { const d = day(k), old = d.at; d.at = { ...old, ...Object.fromEntries(moved.map(x => [x.id, x.time])) }; save(); render(); said_(false, `I moved what you missed into the time you have left:<ul>${moved.map(x => `<li><b>${L.clock(L.mins(x.time))}</b> ${esc(x.title)}</li>`).join('')}</ul>Start with the first one.`); }
      else said_(false, 'Nothing to move. You\u2019re not behind, or there\u2019s no free time left today.');
      coachSheet();
    }, 'ai-on': () => aiPick(true), 'ai-off': () => aiPick(false), 'ai-set': () => { const on = aiOn(); S.me.aiNo = on; S.me.aiYes = !on; save(); redraw(); render(); }, 'plan-over': () => { draft = []; showDraft(); $('#plantext').focus(); }, 'coach-crave': () => coachSay('I\u2019m craving', true), 'coach-next': () => coachSay('What\u2019s next?', true), 'coach-progress': () => coachSay('How am I doing?', true), nag: () => nagSheet(), 'nag-x': e => { if (--e.dataset.left <= 0) close(); }, talk: e => talk(e), 'plan-drop': e => { draft.splice(+e.dataset.v, 1); showDraft(); }, 'plan-add': e => { if (e.dataset.v && chat[e.dataset.v]) draft = chat[e.dataset.v].draft || []; addDraft(); }, 'plan-keep': e => { if (e.dataset.v && chat[e.dataset.v]) draft = chat[e.dataset.v].draft || []; keepSheet(); },
    'kp-on': e => { kp.on = toggle(kp.on, +e.dataset.v); keepDraw(); }, 'kp-day': e => { kp.days = toggle(kp.days, +e.dataset.v).sort(); keepDraw(); }, 'kp-set': e => { kp.days = [...e.dataset.v].map(Number); keepDraw(); }, 'kp-save': () => addDraft(kp.on.map(i => kp.list[i])),
    regular: e => {
      if (!once) return; const old = JSON.stringify(S.tasks), days = [...e.dataset.v].map(Number), next = [];
      for (const id of once.ids) { const x = S.tasks.find(q => q.id === id), { date, ...o } = x; next.push({ ...o, days, from: date }); if (!days.includes(L.wd(date))) next.push({ ...x, id: uid('t') }); }
      const room = L.fitRoom(S, next, Date.now(), capNow()); if (room.no.length) return outOfRoom(room);
      S.tasks = [...S.tasks.filter(q => !once.ids.includes(q.id)), ...next]; once = null; save(); render(); toast(`Part of your routine now. ${L.whenText({ days }, today())}.`, () => { S.tasks = JSON.parse(old); });
    },
    routine: () => surveySheet(true), 'tk-ai': () => { S.me.aiNo = false; S.me.aiYes = true; save(); if (isOpen() && $('.sv', sheet)) { $('.sv-talk', sheet).innerHTML = talkForm(); } askAgain(); },
    'rt-need': e => { const v = e.dataset.v; if (!S.rt.needs.includes(v) && S.rt.needs.length >= 4) return toast('Four is plenty to start with. Untick one first.'); S.rt.needs = toggle(S.rt.needs, v); askAgain(); },
    'rt-must': e => { S.rt.musts = toggle(S.rt.musts, e.dataset.v); askAgain(); }, 'rt-unown': e => { S.rt.own.splice(+e.dataset.v, 1); askAgain(); }, 'rt-peak': e => { S.rt.peak = e.dataset.v; askAgain(); }, 'rt-load': e => { S.rt.load = e.dataset.v; askAgain(); },
    'sv-go': e => {
      const v = +e.dataset.v; if (v > 0) { const bad = SV[sv.i] === 'days' && checkStep('days'); if (bad) { $('#err').textContent = bad; return; } if (SV[sv.i] === 'days') syncPlan(); }
      if (tk.making && v > 0) return; if (sv.i + v < SV.length) { sv.i += v; save(); if (SV[sv.i] === 'day') makeSteps(); return surveySheet(); }
      const was = sv.was; S.tasks = [...setTasks(), ...keepMade()]; S.rt.at = today(); tk.was = ''; save(); tab = 'today'; sel = today(); close(); render(true);
      toast('Your routine is set.', () => { const [t, rt, me] = JSON.parse(was); S.tasks = t; S.rt = rt; S.me = me; });
    },

    'quit-what': e => { S.quit.what = e.dataset.v; save(); redraw(); }, 'quit-plan': e => { if (e.dataset.v === 'step' && S.quit.plan !== 'step' && S.me.ready) S.quit.startDate = today(); S.quit.plan = e.dataset.v; save(); redraw(); }, 'quit-slow': () => { const was = S.quit.stepDays; S.quit.stepDays = Math.min(120, was + 7); save(); render(); toast(`New quit day: ${fmt(L.quitDay(S), { month: 'long', day: 'numeric' })}.`, () => { S.quit.stepDays = was; }); }, 'log-one': () => { const u = { id: uid('u'), ts: Date.now(), trig: '' }; S.quit.uses.push(u); save(); render(); const g = L.useGoal(S, today()), n = L.usesOn(S, today()).length; toast(n < g ? `Logged. ${g - n} left for today.` : n === g ? 'Logged. That\u2019s the last one for today.' : 'Logged. You\u2019re over today\u2019s number. The next choice still counts.', () => { S.quit.uses = S.quit.uses.filter(x => x !== u); }); },
    'fit-place': e => { S.fit.place = e.dataset.v; slide = 0; save(); redraw(); }, 'fit-level': e => { S.fit.level = e.dataset.v; save(); redraw(); }, 'fit-day': e => { S.fit.days = toggle(S.fit.days, +e.dataset.v).sort(); if (!S.fit.days.includes(+e.dataset.v)) delete S.fit.week[+e.dataset.v]; save(); redraw(); },
    training: () => page('training'), 'use-split': e => { const old = JSON.stringify(S.fit); L.useSplit(S, e.dataset.v); trainSave(); page('training'); toast(`${D.SPLITS[e.dataset.v].name} is your week now.`, () => { S.fit = JSON.parse(old); trainSave(); if (isOpen() && editing === 'training') page('training'); }); },
    'day-set': e => daySheet(+e.dataset.v), 'day-pick': e => daySheet(null, e.dataset.k),
    'day-put': e => { if (e.dataset.d === '') { day(today()).pick = e.dataset.v; slide = 0; save(); close(); return; } L.setDay(S, +e.dataset.d, e.dataset.v); trainSave(); page('training'); },
    'wo-new': () => open('Make a workout', `<div class="picklist"><button class="pickrow two-line" data-a="wo-blank"><span><b>Start from scratch</b><small>Search for exercises or type your own</small></span>${ico('right')}</button></div><h3 class="q">Or change a ready-made one</h3><div class="picklist">${[...new Map(Object.keys(D.SPLITS).flatMap(L.splitIds).map(id => L.workoutById(S, id)).map(w => [w.title, w])).values()].map(w => `<button class="pickrow two-line" data-a="wo-copy" data-v="${w.id}"><span><b>${w.title}</b><small>${count(w)}</small></span>${ico('right')}</button>`).join('')}</div>`),
    'wo-blank': () => woFrom(null, true), 'wo-copy': e => woFrom(L.workoutById(S, e.dataset.v), true), 'wo-edit': e => woFrom(L.workoutById(S, e.dataset.id), false),
    'wo-add': e => { if (wo.items.length >= 20) return toast('20 exercises is the most one workout holds.'); const x = D.LIB[e.dataset.v]; wo.items.push({ id: x.id, sets: x.sets, reps: x.reps }); woFind = ''; woSheet(); toast(`${x.name} added.`); },
    'wo-own': () => { const n = woFind.trim().slice(0, 40); if (!n) return; if (wo.items.length >= 20) return toast('20 exercises is the most one workout holds.'); wo.items.push({ id: uid('x'), name: n, sets: 3, reps: 10, hold: false }); woFind = ''; woSheet(); toast(`${n} added.`); },
    'wo-part': e => { woPart = e.dataset.v; woSheet(); }, 'wo-day': e => { wo.days = toggle(wo.days, +e.dataset.v); woSheet(); }, 'wo-drop': e => { wo.items.splice(+e.dataset.i, 1); woSheet(); }, 'wo-up': e => { const i = +e.dataset.i; if (i) wo.items.splice(i - 1, 0, ...wo.items.splice(i, 1)); woSheet(); },
    'wo-step': e => { const x = wo.items[+e.dataset.i], k = e.dataset.k, l = D.LIB[x.id], sec = k === 'reps' && (l ? /seconds/.test(l.unit) : x.hold), by = sec ? 5 : 1; x[k] = Math.min(k === 'sets' ? 10 : sec ? 300 : 100, Math.max(sec ? 5 : 1, x[k] + by * e.dataset.v)); woSheet(); },
    'wo-unit': e => { const x = wo.items[+e.dataset.i]; x.hold = !x.hold; x.reps = x.hold ? 30 : 10; woSheet(); },
    'wo-save': () => { if (!wo.items.length) { $('#err').textContent = 'Add at least one exercise.'; return; } const w = { id: wo.id, title: wo.title.trim() || 'My workout', items: wo.items }, i = S.fit.own.findIndex(x => x.id === w.id); if (i < 0 && S.fit.own.length >= 30) { $('#err').textContent = 'You can keep 30 workouts. Delete one first.'; return; } if (i < 0) S.fit.own.push(w); else S.fit.own[i] = w;
      /* A week that was only taking turns gets written down first, so its other days stay as they were. */
      for (const d of S.fit.days) if (!S.fit.week[d]) S.fit.week[d] = dayPlan(d).id;
      for (const [d] of DAYS) if (wo.days.includes(d)) L.setDay(S, d, w.id); else if (S.fit.week[d] === w.id) L.setDay(S, d, ''); trainSave(); page('training'); toast('Workout saved.'); },
    'wo-del': () => { const old = JSON.stringify(S.fit), id = wo.id; for (const [d] of DAYS) if (S.fit.week[d] === id) L.setDay(S, d, ''); S.fit.own = S.fit.own.filter(x => x.id !== id); trainSave(); page('training'); toast('Workout deleted.', () => { S.fit = JSON.parse(old); trainSave(); if (isOpen() && editing === 'training') page('training'); }); },
    avoid: e => { S.food.avoid = toggle(S.food.avoid, e.dataset.v); save(); redraw(); }, protein: () => { S.food.protein = !S.food.protein; save(); redraw(); }, people: e => { S.food.people = Math.min(8, Math.max(1, S.food.people + +e.dataset.v)); save(); redraw(); },
    mod: e => { const v = e.dataset.v; S.on[v] = !S.on[v]; if (v === 'quit' && S.me.ready) { if (S.on.quit && !has('quit')) S.struggles.push(newStruggle('quit')); if (S.on.quit && !S.quit.startDate) S.quit.startDate = today(); } if (S.me.ready) syncPlan(S.on[v] ? OWNS[v] : []); save(); redraw(); },
    theme: e => { S.me.theme = e.dataset.v; paint(); save(); redraw(); }, look: e => { S.me.look = e.dataset.v; paint(); save(); redraw(); }, still: () => { S.me.still = !S.me.still; save(); render(); redraw(); },
    plus: () => plusSheet(), 'plus-buy': e => needAge(() => under(18) ? toast('Ask a parent or guardian to buy a plan.') : plusGo({ op: 'checkout', plan: e.dataset.v }, 'checkout.stripe.com')), 'plus-manage': () => plusGo({ op: 'portal', session: S.me.plusId }, 'billing.stripe.com'),
    page: e => ['parts', 'schedule'].includes(e.dataset.v) ? gate(() => page(e.dataset.v), 'change this') : page(e.dataset.v), 'fit-edit': () => page('fit'), 'food-edit': () => page('food'), 'quit-edit': () => page('quit'),
    'page-done': () => { const bad = checkStep({ schedule: 'days', fit: 'extras', quit: 'quit' }[editing]); if (bad) { $('#err').textContent = bad; return; } close(); },

    tab: e => { if (!isPlus() && ['meals', 'workout'].includes(e.dataset.t)) return plusSheet(); if (!undo) toastEl.classList.remove('on'); tab = e.dataset.t; sel = today(); slide = 0; mTab = 'meals'; gWeek = [0, 6].includes(new Date().getDay()) ? 1 : 0; quick = ''; fTab = 'chores'; fSel = fDay(); fWho = ''; fText = ''; if (tab === 'family') fam.sync(); render(true); },
    day: e => { sel = e.dataset.k; render(); }, 'open-day': e => { sel = e.dataset.k; tab = 'today'; render(true); },
    undo: () => { const u = undo; undo = null; toastEl.classList.remove('on'); if (u) { u(); save(); render(); } }, close,
    'sign-in': () => open('Sign in', `<form id="signin"><label class="f">Username<input name="u" maxlength="24" autocomplete="username" autocapitalize="none" spellcheck="false"></label><label class="f">Password<input name="p" type="password" maxlength="100" autocomplete="current-password"></label>${S.me.ready && !acct.on ? '<p class="note">Signing in replaces what\u2019s on this phone with what\u2019s in the account.</p>' : ''}<p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:20px">Sign in</button><button type="button" class="link" style="margin-top:8px" data-a="forgot">I forgot my password</button></form>`),
    forgot: () => open('Get back in', `<form id="recover"><label class="f">Username<input name="u" maxlength="24" autocomplete="username" autocapitalize="none" spellcheck="false"></label><label class="f">Recovery code<input name="c" maxlength="60" placeholder="ABCD-1234-EFGH-5678" autocapitalize="characters" autocomplete="off" spellcheck="false"></label><label class="f">New password<input name="p" type="password" maxlength="100" autocomplete="new-password"></label><p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:20px">Change password</button></form>`),
    account: () => {
      if (acct.status === 'signin') return A['sign-in']();
      if (!acct.on) return needAge(() => under(13) && !isKid() ? !FAMILY ? open('Save your progress', '<p>Accounts are for ages 13 and up. Your plan stays on this phone.</p>') : open('Save your progress', '<p>You need a grown-up for this part. Ask them to start a family in Reset, then join with the kid code.</p><button class="btn" style="margin-top:18px" data-a="fam-join">Join with a kid code</button>') : open('Save your progress', `<p>Make an account and everything comes back if you delete the app or get a new phone.</p><form id="acctform">${acctFields()}<p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:20px">Make my account</button></form><button class="link" style="margin-top:8px" data-a="gate-signin">I already have an account</button>`));
      open('Account', `<div class="card"><b>${esc(acct.user)}</b><p class="mute">${acctLine()}</p></div><div class="stackb"><button class="btn soft" data-a="pass">Change password</button><button class="btn soft" data-a="sign-out">Sign out</button><button class="btn danger" data-a="acct-del">Delete my account</button></div>`);
    },
    'gate-signin': () => gate(() => A['sign-in'](), 'switch accounts'),
    pass: () => open('Change password', `<form id="passform"><label class="f">Current password<input name="o" type="password" maxlength="100" autocomplete="current-password"></label><label class="f">New password<input name="p" type="password" maxlength="100" autocomplete="new-password"></label><p class="small mute" style="margin-top:8px">You\u2019ll get a new recovery code too. The old one stops working.</p><p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:20px">Change password</button></form>`),
    'sign-out': () => gate(() => ask('Sign out?', 'Your plan and logs stay right here on this phone, and they\u2019re saved to your account too. Sign back in any time, here or on a new phone, to pick up where you left off.', 'Stay', 'Sign out', 'sign-out-yes'), 'sign out'),
    'sign-out-yes': () => online(() => acct.signOut(), () => { close(); render(true); toast('Signed out. Your data is still here and saved to your account.'); }),
    'acct-del': () => gate(() => open('Delete your account?', '<p>This erases the saved copy for good. What\u2019s on this phone stays until you delete the app.</p><form id="delform"><label class="f">Password<input name="p" type="password" maxlength="100" autocomplete="current-password"></label><p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:20px">Delete my account</button></form>'), 'delete the account'),
    later: () => { S.me.later = today(); save(); render(); }, 'ask-age': () => needAge(() => { close(); }), age: () => gate(() => ageSheet(), 'change the age'),
    remind: () => remindSheet(),
    'remind-on': async e => { if (askBusy) return; askBusy = true; e.disabled = true; const before = remind.state(); try { const st = await remind.on(); if (st === 'on') { close(); toast('Reminders are on.'); } else if (st === 'blocked') { remindSheet(); const n = $('#err'); if (n && before === 'blocked') n.textContent = 'Still off. Check the steps above and try again.'; } else { const n = $('#err'); if (n) n.textContent = 'Your phone didn\u2019t turn them on. Try again.'; } } catch (_) { const n = $('#err'); if (n) n.textContent = 'Couldn\u2019t connect. Check your internet and try again.'; else toast('Couldn\u2019t connect. Try again.'); } finally { askBusy = false; e.disabled = false; } },
    'remind-off': async () => { await remind.off(); close(); toast('Reminders are off.'); }, 'remind-test': () => remind.test().catch(() => toast('That didn\u2019t work. Try again.')),
    settings: () => { editing = null; open('Settings', `<button class="card row" style="margin:0 0 14px" data-a="account"><span class="badge">${ico('people')}</span><span class="tx"><b>${acct.on ? esc(acct.user) : 'Save your progress'}</b><small>${acct.on ? acctLine() : 'Make an account so nothing gets lost.'}</small></span>${ico('right')}</button><button class="card row" style="margin:0 0 14px" data-a="plus"><span class="badge badge-plus">${ico('leaf')}</span><span class="tx"><b>${paid() ? `${S.me.tier[0].toUpperCase() + S.me.tier.slice(1)} plan` : 'Plans'}</b><small>${paid() ? 'Thanks for your support' : !PAYWALL ? 'Everything is unlocked for testing' : 'Zen, Waterfall and Summit'}</small></span>${ico('right')}</button><form id="nameform" class="add"><input name="name" maxlength="30" value="${esc(S.me.name)}" placeholder="Your name" aria-label="Your name" autocomplete="off"><button class="btn">Save</button></form><div class="list" style="margin-top:16px">${[['remind', '', `Reminders <span class="mute" style="font-weight:400">${remind.state() === 'on' ? 'On' : 'Off'}</span>`], ['page', 'parts', 'What\u2019s in my app'], ['routine', '', 'My routine'], ['page', 'schedule', 'My schedule'], ...(S.on.workout ? [['page', 'training', 'Workouts and splits']] : []), ...(S.on.meals ? [['page', 'food', 'Food']] : []), ...(S.on.quit ? [['page', 'quit', 'Quitting plan']] : []), ['page', 'look', 'Look'], ['page', 'data', 'What Reset stores'], ['contact', '', 'Trusted person'], ['age', '', 'My age']].map(([a, v, t]) => `<div class="item"><button class="task" data-a="${a}" data-v="${v}"><span class="tx"><b>${t}</b></span>${ico('right')}</button></div>`).join('')}</div><button class="btn danger" style="margin-top:16px" data-a="wipe">${acct.on ? 'Sign out and clear this phone' : 'Erase everything'}</button><p class="small mute" style="text-align:center;margin-top:8px">Reset ${VERSION}</p>`); },
    wipe: () => gate(() => acct.on ? ask('Sign out and clear this phone?', `This signs you out and removes your plan, logs and settings from this device. Everything stays safe in your account \u2014 sign in on any phone to get it all back.${fam.st.code ? ' You\u2019ll also leave your family on this phone; their shared lists stay.' : ''}`, 'Keep it here', 'Clear this phone', 'clear-phone-yes') : open('Erase everything?', `<p>This deletes your plan, logs and settings from this device. It can\u2019t be undone. Save a backup first if you might want them.${fam.st.code ? ' You\u2019ll also leave your family. Their shared lists stay.' : ''}</p><div class="two" style="margin-top:18px"><button class="btn soft" data-a="close">Keep my data</button><button class="btn" data-a="wipe-yes">Erase</button></div>`), 'erase the app'),
    reload: () => location.reload(),
    'wipe-yes': () => { fam.leave().catch(() => {}); clear(); },
    'clear-phone-yes': () => online(() => acct.signOut(), () => { fam.leave().catch(() => {}); clear(); toast('Signed out and cleared. Sign in any time to get it all back.'); }),

    task: e => { if (sel > today()) return toast('That day has not started yet.'); const id = e.dataset.id, t = L.tasksFor(S, sel).find(x => x.id === id); if (!t) return;
      if (isDone(sel, id)) { setDone(sel, id, false); save(); return render(); }
      if (waits(sel, t)) return toast(`You can check this off at ${L.clock(L.mins(t.time))}.`);
      open('Did you actually do it?', `<p class="brief">${esc(t.title)}</p><p class="mute" style="margin-top:8px">Take a second. It only helps if it\u2019s true.</p><div class="two" style="margin-top:22px"><button class="btn soft" data-a="close">Not yet</button><button class="btn" data-a="did-it" data-id="${esc(id)}" data-k="${sel}">Yes, I did it</button></div>`); },
    /* The list redraws once the sheet is gone, so the check draws itself in view. */
    'did-it': e => { const k = e.dataset.k; setDone(k, e.dataset.id, true); save(); close(); if (L.live(S, k).pct === 1) toast('Whole list done. Nice work.'); },
    'edit-task': e => { const t = S.tasks.find(x => x.id === e.dataset.id); if (t) gate(() => taskSheet(t), 'change or delete a task'); },
    tday: e => { e.setAttribute('aria-pressed', e.getAttribute('aria-pressed') !== 'true'); $('#oncef').hidden = !!$('[data-a="tday"][aria-pressed="true"]'); },
    tset: e => { $$('[data-a="tday"]').forEach(b => b.setAttribute('aria-pressed', e.dataset.v.includes(b.dataset.v))); $('#oncef').hidden = !!e.dataset.v; },
    skip: e => { const d = day(sel), id = e.dataset.id; d.skip = d.skip || {}; d.skip[id] = 1; rescore(sel); save(); close(); toast('Skipped for this day.', () => { delete d.skip[id]; rescore(sel); }); },
    'del-task': e => { const t = S.tasks.find(x => x.id === e.dataset.id), old = [...S.tasks]; S.tasks = S.tasks.filter(x => x !== t); save(); close(); toast('Task deleted.', () => { S.tasks = old; }); },
    idea: e => { const p = L.parseTask(e.dataset.v, base()); const x = taskFrom({ ...p, date: sel < today() ? today() : sel }), room = L.fitRoom(S, [x], Date.now(), capNow()); if (!room.ok.length) return outOfRoom(room); S.tasks.push(x); once = { k: x.date, ids: [x.id] }; save(); render(); },
    mood: e => { const d = day(sel), n = +e.dataset.v; if (d.mood === n) delete d.mood; else d.mood = n; save(); render(); },

    focus: () => { const n = L.nextTask(S, today(), nowMin()); open('Focus timer', `<p class="lead" style="margin:0">Pick one thing. Put your phone face down.</p>${n ? `<p class="yours"><small>Next on your list</small><b>${esc(n.title)}</b></p>` : ''}<div class="tiles" style="margin-top:18px">${[[10, 'Just start'], [25, 'Classic'], [45, 'Deep work'], [60, 'Long haul']].map(([m, t]) => `<button class="tile" data-a="focus-go" data-v="${m}"><b>${m} min</b><small>${t}</small></button>`).join('')}</div>`); },
    'focus-go': e => { const m = +e.dataset.v, st = Date.now(), k = today(); let done = false; const add = n => { if (n > 0 && !done) { done = true; const d = day(k); d.focus = (Number(d.focus) || 0) + n; save(); } }; open('Focusing', '<div class="help"><p class="count huge" id="left"></p><p id="fmsg" class="mute">One thing only. Everything else can wait.</p><button class="btn soft" style="margin-top:24px" id="fstop" data-a="focus-stop">Stop early</button></div>'); A['focus-stop'] = () => { const n = Math.min(m, Math.floor((Date.now() - st) / 60000)); add(n); close(); if (n) toast(`${n} focus ${n === 1 ? 'minute' : 'minutes'} saved.`); }; countdown(m * 60, r => { $('#left').textContent = ms(r); }, () => { add(m); $('#fmsg').textContent = `${m} minutes done. Stand up and stretch.`; $('#fstop').textContent = 'Done'; if (navigator.vibrate) navigator.vibrate([200, 100, 200]); }); },
    hold: e => { open('Hold', '<div class="help"><p class="count huge" id="left"></p><p id="fmsg" class="mute">Keep breathing.</p><button class="btn soft" style="margin-top:20px" data-a="close">Done</button></div>'); countdown(+e.dataset.v, r => { $('#left').textContent = r; }, () => { $('#fmsg').textContent = 'Time. Good hold.'; if (navigator.vibrate) navigator.vibrate(200); }); },

    'fam-tab': e => { fTab = e.dataset.v; render(); }, 'fam-day': e => { fSel = e.dataset.k; render(); }, 'fam-who': e => { fWho = e.dataset.v; render(); }, 'fam-idea': e => addChore(e.dataset.v), 'fam-open': () => famSheet(), 'fam-invite-open': () => inviteSheet(),
    chore: e => { const k = e.dataset.k ? fDay() : fSel; if (k > fDay()) return toast('That day has not started yet.'); const c = FM.choresFor(F(), k, fDay()).find(x => x.id === e.dataset.id); if (!c) return; const on = !c.done; fam.tick(c, on); render(); if (on) { const b = $(`[data-a="chore"][data-id="${c.id}"]`), l = FM.choresFor(F(), fDay(), fDay()); if (b) b.classList.add('pop'); if (k === fDay() && l.every(x => x.done)) toast('Every family chore is done today.'); else if (c.on && c.on !== fam.st.me) toast(`Checked off for ${fName(c.on)}.`); } },
    thanks: e => { const c = FM.choresFor(F(), fSel, fDay()).find(x => x.id === e.dataset.id); if (!c || !c.done) return; const old = FM.all(F(), 't').filter(t => t.c === c.id && t.k === c.done.k && t.by === fam.st.me); if (old.length) old.forEach(t => fam.put(t.id, null)); else fam.add({ t: 't', c: c.id, k: c.done.k, by: fam.st.me }); render(); },
    'edit-chore': e => { const c = F()[e.dataset.id]; if (c) choreSheet({ id: e.dataset.id, ...c }); }, cwho: e => e.setAttribute('aria-pressed', e.getAttribute('aria-pressed') !== 'true'),
    'del-chore': e => { const id = e.dataset.id, old = Object.entries(F()).filter(([i, v]) => i === id || v.c === id); fam.dropChore(id); close(); toast('Chore deleted.', () => old.forEach(([i, v]) => fam.put(i, v))); },
    'fam-buy': e => { const x = F()[e.dataset.id]; if (x) fam.put(e.dataset.id, { ...x, done: x.done ? 0 : Date.now() }); render(); }, 'fam-del': e => { const id = e.dataset.id, x = F()[id]; if (!x) return; fam.put(id, null); render(); toast('Removed.', () => fam.put(id, x)); },
    'fam-start': () => needAge(() => under(18) ? toast('Ask a parent or guardian to start the family.') : open('Start a family', `<form id="famstart"><label class="f">Family name<input name="f" maxlength="40" placeholder="The Garcias" autocomplete="off"></label><label class="f">Your name in the family<input name="n" maxlength="30" value="${esc(S.me.name)}" placeholder="Mom, Dad or a nickname" autocomplete="off"></label><p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:20px">Create it</button></form>`)),
    'fam-join': () => needAge(() => open('Join your family', `<form id="famjoin"><label class="f">${under(18) ? 'Kid code' : 'Invite code'}<input name="c" maxlength="400" placeholder="ABCD-1234-EFGH-5678" autocapitalize="characters" autocomplete="off" spellcheck="false"></label><p class="small mute" style="margin-top:10px">Ask a grown-up in your family to open Family, tap the circles at the top and send you the code.</p><p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:20px">Join</button></form>`)),
    'fam-me': e => { fam.beMe(e.dataset.id); render(true); toast(`Hi, ${person(e.dataset.id).name}.`); }, 'fam-forget': () => gate(() => { fam.forget(); close(); render(true); }, 'remove the family'),
    'fam-invite': async e => { const code = e.dataset.v === 'kid' ? FM.showCode(await fam.kidCode()) : FM.showCode(fam.st.code); const text = `Join our family on Reset.\n1. Open ${location.origin + location.pathname} and add it to your home screen.\n2. Open Reset. When it asks about your family, put in this code.\n\n${code}`; if (navigator.share) { try { await navigator.share({ text }); return; } catch (err) { if (err.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(text); toast('Invite copied. Paste it in a message.'); } catch (_) { toast('Copy the code and send it to your family.'); } },
    'copy-kid': async () => { try { await navigator.clipboard.writeText(FM.showCode(await fam.kidCode())); toast('Copied.'); } catch (_) { toast('Press and hold the code to copy it.'); } },
    'fam-person': e => { const id = e.dataset.id, p = person(id), me = id === fam.st.me; if (p) open(me ? 'You' : p.name, `<form id="famperson" data-id="${id}"><label class="f">Name<input name="n" maxlength="30" value="${esc(p.name)}" autocomplete="off"></label><h3 class="q">Color</h3><div class="cols" role="group" aria-label="Color">${[...Array(FM.COLORS)].map((_, i) => `<button type="button" class="ava big p${i}" data-a="fam-col" data-v="${i}" aria-pressed="${i === p.color}" aria-label="Color ${i + 1}"></button>`).join('')}</div><button class="btn" style="margin-top:20px">Save</button></form>${me ? '' : `<button class="btn danger" data-a="fam-remove" data-id="${id}">Remove ${esc(p.name)}</button>`}`); },
    'fam-col': e => $$('[data-a="fam-col"]').forEach(b => b.setAttribute('aria-pressed', b === e)),
    'fam-remove': e => { const p = person(e.dataset.id); open(`Remove ${p.name}?`, `<p>If they joined on their own phone, change the code too. Otherwise they can still open the lists.</p><p class="err" id="err" role="alert"></p><div class="stackb"><button class="btn" data-a="fam-remove-code" data-id="${e.dataset.id}">Remove and change the code</button><button class="btn soft" data-a="fam-remove-only" data-id="${e.dataset.id}">They never had it on a phone</button></div><p class="small mute" style="margin-top:12px">After a code change, everyone else needs the new code to get back in.</p>`); },
    'fam-remove-only': e => { fam.put(e.dataset.id, null); fam.sync(); famSheet(); }, 'fam-remove-code': e => online(() => fam.renew(e.dataset.id), () => { famSheet(); toast('Removed. Send the new code to everyone else.'); }),
    'fam-renew': () => ask('Make a new code?', 'The old code stops working and everyone else has to join again with the new one. Your lists stay.', 'Keep this code', 'Make a new code', 'fam-renew-yes'), 'fam-renew-yes': () => online(() => fam.renew(), () => { famSheet(); toast('New code ready. Send it to your family.'); }),
    'fam-leave': () => FM.members(F()).some(m => m.kid) && FM.members(F()).filter(m => !m.kid).length < 2 ? ask('You\u2019re the only grown-up', 'If you leave, nobody can add or remove chores. Invite another grown-up first, or delete the family.', 'Stay', 'Okay', 'fam-open') : ask('Leave this family?', 'You\u2019ll stop seeing the shared lists. Everyone else keeps them, and you can come back with the code.', 'Stay', 'Leave', 'fam-leave-yes'), 'fam-leave-yes': () => online(() => fam.leave(), () => { close(); toast('You left the family.'); }),
    'fam-destroy': () => ask('Delete it for everyone?', 'This erases the chores, shopping list and notes for the whole family. It can\u2019t be undone.', 'Keep it', 'Delete', 'fam-destroy-yes'), 'fam-destroy-yes': () => online(() => fam.destroy(), () => { close(); toast('Family deleted.'); }),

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
    'log-use': () => open(L.tapering(S, today()) ? 'Log one' : 'Log a slip', `<p>${L.tapering(S, today()) ? 'It counts toward today\u2019s number.' : 'Thanks for being honest. This is information, not a failure.'}</p><form id="useform"><label class="f">When<input type="datetime-local" name="ts" max="${localDT(new Date())}" value="${localDT(new Date())}"></label><h3 class="q">What set it off?</h3>${chips('trig', D.TRIGGERS.map(t => [t, t]), () => false, 'What set it off')}<p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:20px">${L.tapering(S, today()) ? 'Save' : 'Save and restart clock'}</button></form>`),
    'del-use': e => { const old = [...S.quit.uses]; S.quit.uses = old.filter(u => u.id !== e.dataset.id); save(); render(); toast('Entry removed.', () => { S.quit.uses = old; }); },
    contact: () => open('Trusted person', `<form id="contactform"><label class="f">Name<input name="n" maxlength="40" value="${esc(S.me.contactName)}" autocomplete="off"></label><label class="f">Phone number<input type="tel" name="p" maxlength="20" value="${esc(S.me.contactPhone)}" autocomplete="off"></label><p class="err" id="err" role="alert"></p><button class="btn" style="margin-top:20px">Save person</button></form>`),

    train: e => { const d = day(today()); if (+e.dataset.v) d.train = true; else delete d.train; slide = 0; save(); render(true); }, walk: () => { const d = day(today()); d.walk = !d.walk; save(); render(); },
    slide: e => goSlide(Math.min($('#swipe').children.length - 1, Math.max(0, slide + +e.dataset.v))),
    set: e => { const d = day(today()), id = e.dataset.id, on = e.getAttribute('aria-pressed') !== 'true'; d.sets = d.sets || {}; if (on) d.sets[id] = 1; else delete d.sets[id]; save(); e.setAttribute('aria-pressed', on); if (on) toast($$('.set', e.parentNode).every(b => b.getAttribute('aria-pressed') === 'true') ? 'Exercise done. Swipe to the next one.' : 'Rest for about a minute.'); },
    finish: () => { const k = today(); if (S.workouts.some(x => x.date === k)) return toast('Already logged today.'); const w = { date: k, plan: 'ABC'[L.workoutFor(S, k)], name: L.planFor(S, k).title, ts: Date.now() }, t = L.tasksFor(S, k).find(x => x.link === 'workout'), was = t && isDone(k, t.id); S.workouts.push(w); if (t) setDone(k, t.id, true); save(); render(); toast('Workout logged.', () => { S.workouts = S.workouts.filter(x => x !== w); if (t) setDone(k, t.id, was); }); },

    'meal-tab': e => { mTab = e.dataset.v; render(true); }, week: e => { gWeek = +e.dataset.v; render(); },
    ate: e => { const d = day(sel), s = e.dataset.id; d.eaten = d.eaten || {}; d.eaten[s] = !d.eaten[s]; hadIt(sel, s); const t = L.tasksFor(S, sel).find(x => x.link === 'meal:' + s); if (t) setDone(sel, t.id, d.eaten[s]); save(); render(); },
    swap: e => { const d = day(sel), s = e.dataset.id; d.swap = d.swap || {}; d.swap[s] = (Number(d.swap[s]) || 0) + 1; if (d.had) delete d.had[s]; save(); render(); },
    'own-meal': e => { const s = e.dataset.id, d = peek(sel); open(`My ${s}`, `<form id="ownmeal" data-id="${s}"><label class="f">What are you having?<input name="m" maxlength="60" value="${esc((d.own || {})[s] || '')}" autocomplete="off"></label><div class="two">${L.showCals(S) ? `<label class="f">Calories, if you know<input name="kc" type="number" inputmode="numeric" min="0" max="9999" value="${L.whole(((d.ownK || {})[s] || {}).kcal) || ''}"></label>` : ''}<label class="f">Protein (g)<input name="pr" type="number" inputmode="numeric" min="0" max="999" value="${L.whole(((d.ownK || {})[s] || {}).protein) || ''}"></label></div><p class="small mute" style="margin-top:10px">Leave the name empty to go back to our idea.</p><button class="btn" style="margin-top:18px">Save</button></form>`); },
    recipe: e => { const s = e.dataset.id, m = L.mealFor(S, sel, s), tags = D.tagsOf(m).map(t => D.AVOID[t].toLowerCase()), ppl = S.food.people; open(m.name, `${clipOf(m) ? `<div class="pic round">${foodPic(m, s)}</div>` : ''}${mealBadges(m)}<p class="mute small">Makes ${ppl} ${ppl === 1 ? 'serving' : 'servings'}. Numbers are per serving.</p><h3 class="q">What you need</h3><ul class="rneed">${m.need.map(n => `<li>${esc(n)}</li>`).join('')}</ul><h3 class="q">How to make it</h3><ol class="rsteps">${m.steps.map((x, i) => `<li><b>${i + 1}</b><span>${esc(x)}</span></li>`).join('')}</ol>${m.steps.length ? `<button class="btn" style="margin-top:16px" data-a="cook" data-id="${s}">Start cooking</button>` : ''}<p class="small mute" style="margin-top:14px">${tags.length ? `Has or may have: ${tags.join(', ')}.` : 'None of the common allergens we track.'} Cooking for more or fewer than ${ppl}? Scale the amounts up or down. Always check labels.</p>`); },
    choose: e => chooseSheet(e.dataset.id), 'food-log': foodSheet,
    'food-add': e => putFood({ name: e.dataset.name, kcal: L.whole(e.dataset.k), protein: L.whole(e.dataset.p) }),
    'food-drop': e => { const d = day(sel), i = +e.dataset.v, l = foodsOf(sel), x = l[i]; d.food = l.filter((_, j) => j !== i); save(); render(); if (x) toast('Removed.', () => { d.food = [...foodsOf(sel), x]; }); },
    'food-own': () => { const n = foodFind.trim(); open('Add food', `<form id="foodown"><label class="f">Food<input name="m" maxlength="60" value="${esc(n)}" autocomplete="off"></label><div class="two">${L.showCals(S) ? '<label class="f">Calories<input name="kc" type="number" inputmode="numeric" min="0" max="9999" placeholder="On the label"></label>' : ''}<label class="f">Protein (g)<input name="pr" type="number" inputmode="numeric" min="0" max="999"></label></div><button class="btn" style="margin-top:20px">Add it</button></form>`); },
    'food-style': e => { S.food.style = e.dataset.v; S.food.protein = false; save(); redraw(); }, 'food-sex': e => { S.food.sex = e.dataset.v; save(); redraw(); }, 'food-cals': () => { S.food.cals = L.showCals(S) ? 'off' : 'on'; save(); redraw(); },
    'food-goal': e => { const v = e.dataset.v; needAge(() => { if (under(18)) { page('food'); return toast('Weight goals are for 18 and up.'); } S.food.goal = v; save(); if (editing === 'food' && isOpen() && $('[data-page="food"]', sheet)) redraw(); else page('food'); }); },
    'pick-meal': e => { const d = day(sel), sl = e.dataset.id; d.pick = d.pick || {}; d.pick[sl] = e.dataset.name; if (d.own) delete d.own[sl]; if (d.had) delete d.had[sl]; save(); close(); render(); toast('Meal updated.'); },
    'pick-auto': e => { const d = day(sel), sl = e.dataset.id; if (d.pick) delete d.pick[sl]; if (d.swap) delete d.swap[sl]; if (d.had) delete d.had[sl]; save(); close(); render(); toast('Reset will pick this one.'); },
    cook: e => cookMode(e.dataset.id, 0),
    'cook-nav': e => cookMode(cook.slot, cook.i + Number(e.dataset.v)),
    'cook-close': () => { releaseWake(); close(); },
    'cook-timer': e => { const mins = Number(e.dataset.v); countdown(mins * 60, r => { const el = $('#ctime'); if (el) el.textContent = ms(r); }, () => { const el = $('#ctime'); if (el) el.textContent = 'Time\u2019s up'; try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (_) {} }); },
    'cook-eat': e => { const d = day(sel), sl = e.dataset.id; d.eaten = d.eaten || {}; d.eaten[sl] = true; hadIt(sel, sl); const t = L.tasksFor(S, sel).find(x => x.link === 'meal:' + sl); if (t) setDone(sel, t.id, true); save(); releaseWake(); close(); render(); toast('Nice. Logged it.'); },
    water: e => { const d = day(sel), n = +e.dataset.v; d.water = d.water === n ? n - 1 : n; save(); render(); },
    buy: e => { const w = gKey(), g = S.groceries[w] = S.groceries[w] || {}, x = e.dataset.id; if (!g[x]) g[x] = true; else if (x[0] === '+') g[x] = false; else delete g[x]; save(); render(); },
    'del-item': e => { const g = S.groceries[gKey()], x = e.dataset.id, was = g[x]; delete g[x]; save(); render(); toast('Item removed.', () => { g[x] = was; }); },
    'send-list': async () => {
      const g = S.groceries[gKey()] || {}, out = []; for (const d of L.groceriesByDay(S, gKey())) { const left = d.items.filter(x => !g[`${d.day}|${x.name}`]); if (left.length) out.push(fmt(d.day, { weekday: 'long', month: 'short', day: 'numeric' }).toUpperCase(), ...left.map(x => `- ${x.name}: ${x.amount}`), ''); }
      const own = Object.keys(g).filter(x => x[0] === '+' && !g[x]); if (own.length) out.push('EXTRAS', ...own.map(x => '- ' + x.slice(1))); const text = out.join('\n').trim(); if (!text) return toast('Everything is already checked off.');
      if (navigator.share) { try { await navigator.share({ text }); return; } catch (err) { if (err.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(text); toast('List copied. Paste it anywhere.'); } catch (_) { toast('This device would not share the list.'); }
    },
    month: e => { const [y, m] = month.split('-').map(Number); month = L.key(new Date(y, m - 1 + +e.dataset.v, 1)).slice(0, 7); render(); },
    export: () => shareFile(`reset-backup-${today()}.json`, JSON.stringify(S, null, 1), 'application/json'), import: () => gate(() => { close(); $('#file').click(); }, 'restore a backup')
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && b.getAttribute('aria-checked') === 'false') try { navigator.vibrate && navigator.vibrate(8); } catch (_) {} if (b && !b.disabled && Object.hasOwn(A, b.dataset.a)) A[b.dataset.a](b); });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.target.closest('.composer')) { e.preventDefault(); e.target.form.requestSubmit(); } });
  document.addEventListener('submit', e => {
    e.preventDefault(); const f = new FormData(e.target), id = e.target.id, val = n => String(f.get(n) || '').trim(), err = m => { $('#err').textContent = m; };
    const when = () => { const t = new Date(f.get('ts')).getTime(); if (!Number.isFinite(t)) { err('Pick a date and time.'); return null; } if (t > Date.now() + 60000) { err('That time is in the future.'); return null; } return Math.min(t, Date.now()); };
    if (id === 'tkform') { const q = String(f.get('q') || ''), b = $('textarea', e.target); if (!q.trim() || tkBusy()) return; if (rec) { rec.onresult = null; rec.stop(); } b.value = tk.text = ''; b.style.height = ''; away(b); talkSay(q); return; }
    if (id === 'coachchat') { const q = String(f.get('q') || ''), b = $('textarea', e.target); if (!q.trim() || chat.some(m => m.busy)) return; if (rec) { rec.onresult = null; rec.stop(); } b.value = ''; grow(b); away(b); coachSay(q); return; }
    if (id === 'planform') { if (rec) rec.stop(); buildDraft(f.get('q')); return; }
    if (id === 'planfix') { fixDraft(String(f.get('q') || ''), e.target); return; }
    if (id === 'quick') addQuick(f.get('q'));
    if (id === 'rtown') { const p = L.parseTask(val('own'), today()); if (!p) return; if (S.rt.own.length >= 24) return toast('That\u2019s the most it can hold.'); S.rt.own.push({ title: p.title, time: p.time || '', days: p.days.length ? p.days : [...L.ALL] }); e.target.reset(); askAgain(); return; }
    if (id === 'ownform') { const t = val('own'); if (!t) return; const x = { id: uid('s'), kind: 'own', title: t, when: '', then: '', log: [] }; S.struggles.push(x); save(); if (S.me.ready) struggleSheet(x); else { render(); $('#ownform input').focus({ preventScroll: true }); } }
    if (id === 'strform') { const x = find(e.target.dataset.id); if (x.kind === 'own' && val('title')) x.title = val('title'); x.when = val('when').replace(/^when\s+/i, '').replace(/[.,]+$/, ''); x.then = val('then').replace(/[.,]+$/, ''); save(); close(); toast('Plan saved.'); }
    if (id === 'taskform') { const t = val('title'), days = $$('[data-a="tday"][aria-pressed="true"]').map(b => +b.dataset.v).sort(); if (!t) return err('Write what the task is.'); if (!f.get('time')) return err('Pick a time.'); if (!days.length && !f.get('date')) return err('Pick a date.'); const o = S.tasks.find(x => x.id === e.target.dataset.id) || { id: uid('t') }; const isNew = !S.tasks.includes(o), next = { ...o, days, from: o.from || today() }; if (days.length) delete next.date; else { next.date = f.get('date'); delete next.from; } const room = L.fitRoom(S, [next], Date.now(), capNow()); if (!room.ok.length && o.id[0] === 't') { err(fullLine(room)); if (!$('#roomplans')) $('#err').insertAdjacentHTML('afterend', '<button type="button" class="link" id="roomplans" data-a="nag">See plans</button>'); return; } Object.assign(o, { title: t, time: f.get('time'), area: f.get('area'), days }); if (days.length) { delete o.date; o.from = o.from || today(); } else { o.date = f.get('date'); delete o.from; } if (isNew) S.tasks.push(o); save(); close(); toast('Task saved.'); }
    if (id === 'famchore') addChore(f.get('q'));
    if (id === 'famshop') { const l = val('q').split(',').map(x => x.trim()).filter(Boolean).map(x => x[0].toUpperCase() + x.slice(1)); if (!l.length) return; l.forEach((x, i) => fam.add({ t: 's', text: x, by: fam.st.me, ts: Date.now() + i, done: 0 })); render(); $('#famshop input').focus({ preventScroll: true }); }
    if (id === 'famnote') { if (!val('q')) return; fam.add({ t: 'n', text: val('q'), by: fam.st.me, ts: Date.now() }); if (document.activeElement) document.activeElement.blur(); render(); toast('Posted for your family.'); }
    if (id === 'famstart') { if (!val('n')) return err('Write your name.'); online(() => fam.start(val('f') || 'Our family', val('n'), 0), () => { famSheet(); toast('Your family is ready. Invite someone.'); }); }
    if (id === 'famjoin') { const c = FM.readCode(val('c')); if (!c) return err('That code doesn\u2019t look right. It has 16 letters and numbers.'); online(() => fam.join(c, under(18)), () => { autoMe(); fTab = 'chores'; close(); }); }
    if (id === 'famnew' || id === 'famkid') { const n = val('n'); if (!n) return; if (id === 'famnew') { fam.addMe(n, freeColor()); render(true); toast(`Welcome, ${n}.`); } else { fam.add({ t: 'm', name: n, color: freeColor(), kid: true }); famSheet(); } }
    if (id === 'fampin') { const p = val('pin'), s = FM.hex(FM.rnd(8)); if (!/^\d{4,6}$/.test(p)) return toast('Use 4 to 6 numbers.'); FM.pinHash(p, s).then(h => { fam.put('f0', { ...F().f0, pin: { h, s } }); famSheet(); toast('PIN set for kids\u2019 phones.'); }); }
    if (id === 'pinform') { const pin = (F().f0 || {}).pin, fn = onPin; if (Date.now() < pinWait) return err('Too many tries. Wait a minute.'); FM.pinHash(val('pin'), pin.s).then(h => { if (h === pin.h) { pinBad = 0; onPin = null; fn(); } else { if (++pinBad >= 5) { pinBad = 0; pinWait = Date.now() + 60000; } err('That PIN isn\u2019t right.'); } }); }
    if (id === 'ageform') { const n = readAge(val('age')); if (!n) return err('Write your age as a number.'); setAge(n); save(); const f = onAge; onAge = null; if (f) f(); else close(); }
    if (id === 'acctform') { const b = acctBad(); if (b) return err(b); online(async () => { form.code2 = await acct.create(AC.cleanUser(form.user), form.pass); }, () => { form.pass = ''; codeSheet(form.code2); }); }
    if (id === 'signin') { const u = AC.cleanUser(val('u')); if (!u || !f.get('p')) return err('Fill in both.'); online(() => acct.login(u, f.get('p')), () => { tab = 'today'; sel = today(); close(); render(true); toast(S.me.ready ? `Welcome back${S.me.name ? ', ' + S.me.name : ''}.` : 'Signed in. Finish setting up.'); fam.sync(); }); }
    if (id === 'recover') { const u = AC.cleanUser(val('u')), c = FM.readCode(val('c')), p = f.get('p'), b = AC.passError(p, u); if (!AC.okUser(u) || !c) return err('Check your username and code.'); if (b) return err(b); online(async () => { try { form.code2 = await acct.recover(u, c, p); } catch (e) { if (e.status === 401) e.status = 'code'; throw e; } }, () => { tab = 'today'; sel = today(); codeSheet(form.code2); fam.sync(); }); }
    if (id === 'passform') { const p = f.get('p'), b = AC.passError(p, acct.user); if (b) return err(b); online(async () => { form.code2 = await acct.password(f.get('o'), p); }, () => { codeSheet(form.code2); toast('Password changed. Other phones were signed out.'); }); }
    if (id === 'delform') online(() => acct.destroy(f.get('p')), () => { close(); toast('Account deleted. Your data is still on this phone.'); });
    if (id === 'famperson') { if (!val('n')) return; const c = $('[data-a="fam-col"][aria-pressed="true"]'); fam.put(e.target.dataset.id, { ...F()[e.target.dataset.id], name: val('n'), color: c ? +c.dataset.v : 0 }); famSheet(); }
    if (id === 'famgoal') { fam.put('f0', { ...F().f0, t: 'f', name: val('name'), goal: Number(val('goal')) || 0, reward: val('reward') }); close(); toast('Saved for everyone.'); }
    if (id === 'choreform') { const c = F()[e.target.dataset.id], t = val('title'), days = $$('[data-a="tday"][aria-pressed="true"]').map(b => +b.dataset.v); if (!t) return err('Write what the chore is.'); if (!days.length && !f.get('date')) return err('Pick a date.'); if (!c) { close(); return toast('Someone already deleted that chore.'); } fam.put(e.target.dataset.id, { t: 'c', title: t, days, ...(days.length ? { from: c.from || fDay() } : { date: f.get('date') }), time: f.get('time') || '', who: $$('[data-a="cwho"][aria-pressed="true"]').map(b => b.dataset.v) }); close(); toast('Chore saved.'); }
    if (id === 'nameform') { S.me.name = val('name'); save(); close(); }
    if (id === 'clockform') { const t = when(); if (t !== null) { S.quit.clock = t; save(); close(); toast('Your clock is running.'); } }
    if (id === 'useform') { const t = when(); if (t !== null) { const g = $('[data-a="trig"][aria-pressed="true"]'), u = { id: uid('u'), ts: t, trig: g ? g.dataset.v : '' }; S.quit.uses.push(u); save(); close(); toast(L.tapering(S, today()) ? 'Logged.' : 'Logged. You start again from here.', () => { S.quit.uses = S.quit.uses.filter(x => x !== u); }); } }
    if (id === 'contactform') { const p = val('p'); if (p && p.replace(/\D/g, '').length < 3) return err('Check the phone number.'); S.me.contactName = val('n'); S.me.contactPhone = p; save(); close(); toast('Saved.'); }
    if (id === 'itemform') { const t = val('item'); if (!t) return; const w = gKey(), g = S.groceries[w] = S.groceries[w] || {}; if (!(('+' + t) in g)) g['+' + t] = false; save(); render(); $('#itemform input').focus({ preventScroll: true }); }
    if (id === 'foodown') { close(); putFood({ name: val('m').slice(0, 60) || 'Food', kcal: L.whole(val('kc')), protein: L.whole(val('pr')) }); return; }
    if (id === 'ownmeal') { const d = day(sel); d.own = d.own || {}; d.ownK = { ...d.ownK, [e.target.dataset.id]: { kcal: L.whole(val('kc')), protein: L.whole(val('pr')) } }; if (d.had) delete d.had[e.target.dataset.id]; if (val('m')) d.own[e.target.dataset.id] = val('m'); else delete d.own[e.target.dataset.id]; save(); close(); }
  });
  document.addEventListener('input', e => {
    const t = e.target; if (t.closest('.composer')) grow(t); if (t.closest('#tkform')) tk.text = t.value; if (t.closest('#quick')) { quick = t.value; $('#hint').innerHTML = hint(); }
    if (t.closest('#famchore')) { fText = t.value; $('#fhint').innerHTML = fHint(); }
    if (t.id === 'foodfind') { foodFind = t.value; $('#foodhits').innerHTML = foodHits(); }
    if (t.dataset.body) { const ft = +$('[data-body=ft]').value, lb = +$('[data-body=lb]').value, n = ft * 12 + (+$('[data-body=in]').value || 0); S.food.lb = lb >= 60 && lb <= 700 ? lb : 0; S.food.inch = n >= 48 && n <= 90 ? Math.round(n) : 0; save(); $('#aim').innerHTML = aimText(L.targetFor(S)); }
    if (t.id === 'woname') wo.title = t.value; if (t.id === 'wofind') { woFind = t.value; $('#woresults').innerHTML = woResults(); }
    if (t.dataset.s) form[t.dataset.s] = t.value;
    if (t.dataset.m === 'age') { setAge(readAge(t.value)); save(); }
    if (t.dataset.m === 'name') { S.me.name = t.value.trim().slice(0, 30); save(); }
    if (t.dataset.q === 'other') { S.quit.other = t.value.slice(0, 40); save(); }
    if ('note' in t.dataset) { const d = day(sel); if (t.value.trim()) d.note = t.value.slice(0, 600); else delete d.note; save(); }
  });
  document.addEventListener('paste', e => { if (!e.target.closest || !e.target.closest('#quick')) return; const t = e.clipboardData.getData('text'); if (L.parseMany(t, base()).length > 1 && /\n/.test(t.trim())) { e.preventDefault(); addQuick(t); } });
  document.addEventListener('change', async e => {
    const t = e.target, q = t.dataset.q;
    
    if (t.dataset.rt && t.value) { sv.at[t.dataset.rt] = t.value; delete off[t.dataset.rt]; t.blur(); askAgain(); return; }
    if (t.dataset.t && t.value) { if (t.dataset.t === 'fit') S.fit.time = t.value; else S.me[t.dataset.t] = t.value; save(); }
    if (q === 'stepFrom') { S.quit.stepFrom = Math.min(60, Math.max(1, Math.round(Number(t.value)) || 6)); t.value = S.quit.stepFrom; save(); } if (q === 'quitDay' && t.value) { S.quit.stepDays = Math.min(120, Math.max(4, L.diffDays(S.quit.startDate || today(), t.value) + 1)); t.value = L.addDays(S.quit.startDate || today(), S.quit.stepDays - 1); save(); } if (q === 'startDate' && t.value) { { S.quit.startDate = t.value; const d = $('[data-q=quitDay]'); if (d) { d.min = L.addDays(t.value, 3); d.max = L.addDays(t.value, 119); d.value = L.quitDay(S); } save(); } } if ($('#pace')) $('#pace').textContent = pace(); if (q === 'cost') { S.quit.cost = Math.min(10000, Math.max(0, Number(t.value) || 0)); save(); }
    if (t.dataset.weight) { S.weights[t.dataset.weight] = Math.max(0, Number(t.value) || 0); save(); }
    if (t.id === 'file' && t.files[0]) { const file = t.files[0]; t.value = ''; try { const next = L.normalize(JSON.parse(await file.text())), old = S; S = next; paint(); save(); render(); toast('Backup restored.', () => { S = old; paint(); }); } catch (_) { toast('That file is not a Reset backup. Nothing changed.'); } }
  });

  /* ---------- render ---------- */
  const TABS = () => [['today', 'Today', 'sun'], ['support', 'Support', 'leaf'], ...(FAMILY && S.on.family ? [['family', 'Family', 'people']] : []), ...(S.on.workout ? [['workout', 'Workout', 'gym']] : []), ...(S.on.meals ? [['meals', 'Meals', 'meal']] : []), ['progress', 'Progress', 'chart']];
  const V = { today: vToday, support: vSupport, family: vFamily, workout: vWorkout, meals: vMeals, progress: vProgress };
  const pips = () => $$('.pips i').forEach((p, i) => p.classList.toggle('on', i === slide)), calm = M.calm;
  function goSlide(n) { slide = n; const w = $('#swipe'), c = w.children[n]; w.scrollTo({ left: c.offsetLeft - (w.clientWidth - c.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' }); pips(); }
  $('#coachbtn').innerHTML = ico('chat');
  let was = null, wasAt = 0;
  /* The light: the photograph is brightest at the top of Today and falls away as you read down. */
  const dusk = $('#dusk'), land = $('#sky i'); let lit = 0;
  const light = () => { lit = 0; const y = Math.max(0, scrollY), base = S.me.ready && tab === 'today' ? .12 : .42; dusk.style.opacity = (base + (.8 - base) * Math.min(1, y / (innerHeight * .5))).toFixed(3); if (!calm()) land.style.transform = `translate3d(0,${-Math.min(48, y * .06).toFixed(1)}px,0)`; };
  addEventListener('scroll', () => { if (!lit) lit = requestAnimationFrame(light); }, { passive: true });
  function render(top) {
    const on = S.me.ready, y = scrollY, f = document.activeElement, back = f && view.contains(f) && f.dataset.a ? `[data-a="${f.dataset.a}"]` + ['id', 'k', 'v', 't'].filter(x => f.dataset[x] !== undefined).map(x => `[data-${x}="${CSS.escape(f.dataset[x])}"]`).join('') : null;
    if (!TABS().some(([t]) => t === tab)) tab = 'today'; if (famKey() !== lastFam) { lastFam = famKey(); acct.touch(); }
    const place = on ? TABS().findIndex(([t]) => t === tab) : 100 + step, where = `${place}${on && tab === 'meals' ? mTab : ''}`, first = was === null;
    try {
      const html = on ? V[tab]() : vSetup();
      if (where === was) M.morph(view, html); else { view.innerHTML = html; if (!first) M.enter(view, Math.sign(place - wasAt)); }
      was = where; wasAt = place;
    }
    catch (e) { view.innerHTML = '<div class="pad" style="padding-top:80px"><div class="card empty"><b>This screen hit a problem</b><p class="mute">Your data is still on this phone. Reload, and save a backup if it happens again.</p><button class="btn" style="margin-top:14px" data-a="reload">Reload</button><button class="btn soft" style="margin-top:10px" data-a="export">Save a backup</button></div></div>'; setTimeout(() => { throw e; }); }
    $('#tabs').hidden = $('#coachbtn').hidden = !on;
    if (on) { const l = TABS(); $('#tabs').style.setProperty('--n', l.length); $('#tabs').style.setProperty('--i', place); M.morph($('#tabs'), l.map(([t, n, i]) => `<button data-a="tab" data-t="${t}" ${t === tab ? 'aria-current="page"' : ''}>${duo(i)}<span>${n}</span></button>`).join('')); }
    document.documentElement.dataset.at = on ? tab : 'setup';
    const w = $('#swipe');
    if (w) { const c = w.children[slide]; w.scrollLeft = c.offsetLeft - (w.clientWidth - c.offsetWidth) / 2; if (!w.bound) w.bound = 1, w.addEventListener('scroll', () => { const mid = w.scrollLeft + w.clientWidth / 2; let b = 0, bd = 1e9; [...w.children].forEach((x, i) => { const q = Math.abs(x.offsetLeft + x.offsetWidth / 2 - mid); if (q < bd) { bd = q; b = i; } }); if (b !== slide) { slide = b; pips(); } }, { passive: true }); }
    scrollTo(0, top ? 0 : y); light();
    if (first) { document.documentElement.classList.add('dawn'); setTimeout(() => document.documentElement.classList.remove('dawn'), 2000); }
    if (first && on && tab === 'today') { const n = $('.bignum b'); if (n) M.count(n, +n.textContent); }
    if (back && !top && !isOpen()) { const n = $(back, view); if (n) n.focus({ preventScroll: true }); }
  }
  const typing = () => { const a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName); };
  function roll() { const t = today(); if (t === lastToday) return false; if (sel === lastToday) sel = t; if (month === lastToday.slice(0, 7)) month = t.slice(0, 7); lastToday = t; slide = 0; return true; }
  setInterval(() => { const el = $('#timer'); if (el) tick(el); if (S.me.ready && !isOpen() && !typing() && roll()) render(true); if (nowMin() !== minute && !document.hidden && !isOpen() && !typing()) { minute = nowMin(); if (S.me.ready && tab === 'today') render(); } if (askDue && Date.now() >= askDue && S.me.ready && !document.hidden && !isOpen() && !typing()) { askDue = 0; if (['ask', 'blocked', 'install'].includes(remind.state())) remindSheet(); } }, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && S.me.ready && !isOpen() && !typing()) { roll(); render(); } });
  /* Shared lists refresh when the app opens and every 20 seconds while it is on screen. */
  let fLast = fDay(); const pull = () => { if (acct.on && (acct.waiting || acct.status === 'offline')) acct.sync(); if (!document.hidden && S.me.ready && FAMILY && S.on.family && fam.st.code && !fam.st.gone) { const t = fDay(); if (t !== fLast) { if (fSel === fLast) fSel = t; fLast = t; } fam.prune(t); fam.sync(); } };
  addEventListener('storage', e => { if (e.key !== KEY || !e.newValue) return; try { S = L.normalize(JSON.parse(e.newValue)); } catch (_) { return; } paint(); if (!isOpen() && !typing()) render(); });
  addEventListener('unhandledrejection', () => toast('Something didn\u2019t work. Try again.'));
  setInterval(pull, 20000); addEventListener('online', pull); document.addEventListener('visibilitychange', pull);
  document.addEventListener('visibilitychange', () => { acct.sync(); }); addEventListener('pageshow', e => { if (e.persisted) acct.sync(); });
  /* Until reminders are on, ask every time the app opens, and again on coming back after ten minutes away. */
  let leftAt = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { leftAt = Date.now(); remind.flush(); } else { remind.start(); if (Date.now() - leftAt > 600000) askSoon(1200); } });
  if (S.on.quit && S.me.ready && !S.quit.startDate) { S.quit.startDate = today(); save(); } /* without a first day the plan could never move */
  paint(); render(true); pull(); acct.sync(); plusCheck(); askSoon(2200); remind.start();
  if ('serviceWorker' in navigator && isSecureContext) {
    /* A new version waits for any open pop-up or typing to finish, then loads. Coming back to the app looks for one. */
    const had = !!navigator.serviceWorker.controller; let ready = false, again = false;
    const swap = () => { if (ready && !again && !isOpen() && !typing()) { again = true; location.reload(); } }, soon = () => { if (ready) setTimeout(swap, 600); };
    navigator.serviceWorker.addEventListener('controllerchange', () => { ready = had; swap(); });
    document.addEventListener('close', soon, true); document.addEventListener('focusout', soon);
    navigator.serviceWorker.register('sw.js').then(reg => document.addEventListener('visibilitychange', () => { if (document.hidden) return; swap(); reg.update().catch(() => {}); })).catch(() => {});
  }
})();
