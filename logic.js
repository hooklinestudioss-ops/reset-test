/* Pure rules, no DOM, so they can be tested in Node. */
(function (root) {
  if (typeof require !== 'undefined' && !root.PlanData) { root.PlanData = require('./data.js'); require('./extra.js'); require('./splits.js'); require('./food.js'); }
  const D = root.PlanData, DAY = 86400000, ALL = [0, 1, 2, 3, 4, 5, 6];
  const pad = n => String(n).padStart(2, '0');
  const key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return key(d); };
  const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / DAY);
  const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const wrap = m => ((m % 1440) + 1440) % 1440;
  const hhmm = m => { m = wrap(m); return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; };
  const clock = m => { m = wrap(m); const h = Math.floor(m / 60); return `${h % 12 || 12}:${pad(m % 60)} ${h < 12 ? 'AM' : 'PM'}`; };
  const weekStart = k => addDays(k, -((parse(k).getDay() + 6) % 7));
  const wd = k => parse(k).getDay();

  const fresh = () => ({
    v: 2, seed: Math.floor(Math.random() * 1000),
    me: { ready: false, age: 0, ageAt: '', later: '', name: '', role: 'work', days: [1, 2, 3, 4, 5], start: '09:00', end: '17:00', wake: '07:00', bed: '22:30', theme: 'sky', look: 'auto', contactName: '', contactPhone: '', plus: false, tier: '', ai: false, aiNo: false, aiYes: false, lapsed: false, plusId: '', still: false },
    on: { quit: false, workout: false, meals: false, family: true },
    quit: { what: 'vape', other: '', plan: 'quit', startDate: '', stepFrom: 6, stepDays: 14, cost: 0, clock: null, uses: [] },
    fit: { place: 'home', level: 'steady', days: [1, 3, 5], time: '17:00', split: 'full', week: {}, own: [] },
    food: { avoid: [], people: 1, protein: false, style: 'any', goal: 'none', cals: '', lb: 0, inch: 0, sex: '' },
    /* The survey answers behind the routine. at is the day it was last made. */
    rt: { at: '', needs: [], musts: [], own: [], steps: [], made: '', peak: 'morning', load: 'steady' },
    tasks: [], struggles: [], days: {}, workouts: [], weights: {}, groceries: {}
  });

  /* Accepts saved or imported data. Keeps only known shapes and throws if it is not ours. */
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x), num = Number.isFinite;
  const isTime = t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t), isKey = k => /^\d{4}-\d\d-\d\d$/.test(k), isId = i => /^[a-z]\w{1,40}$/.test(i);
  const dayList = a => Array.isArray(a) ? ALL.filter(d => a.includes(d)) : [];
  const clamp = (n, lo, hi, or) => num(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : or;
  function normalize(raw) {
    if (!isObj(raw) || raw.v !== 2 || !isObj(raw.me) || !Array.isArray(raw.tasks)) throw new Error('not a Reset backup');
    const s = fresh(), f = fresh(), str = (x, n) => typeof x === 'string' ? x.slice(0, n) : '';
    for (const g of ['me', 'on', 'quit', 'fit', 'food', 'rt']) if (isObj(raw[g])) for (const k of Object.keys(s[g])) if (typeof raw[g][k] === typeof s[g][k] && raw[g][k] !== null) s[g][k] = raw[g][k];
    if (num(raw.seed)) s.seed = Math.abs(Math.floor(raw.seed)) % 1000;
    for (const k of ['start', 'end', 'wake', 'bed']) if (!isTime(s.me[k])) s.me[k] = f.me[k];
    const pick = (g, k, l) => { if (!l.includes(s[g][k])) s[g][k] = f[g][k]; };
    pick('me', 'role', ['school', 'work', 'both', 'none']); pick('me', 'theme', ['sky', 'ocean', 'forest', 'berry', 'stone']); pick('me', 'look', ['auto', 'light', 'dark']);
    pick('quit', 'what', Object.keys(D.QUITS)); pick('quit', 'plan', ['quit', 'step']); pick('fit', 'place', ['home', 'gym']); pick('fit', 'level', ['easy', 'steady', 'hard']);
    pick('rt', 'peak', ['morning', 'afternoon', 'evening']); pick('rt', 'load', ['light', 'steady', 'full']); if (!isKey(s.rt.at)) s.rt.at = '';
    for (const k of ['needs', 'musts']) s.rt[k] = Array.isArray(s.rt[k]) ? [...new Set(s.rt[k].filter(x => typeof x === 'string' && /^[a-z]{2,12}$/.test(x)))].slice(0, 12) : [];
    s.rt.own = (Array.isArray(s.rt.own) ? s.rt.own : []).filter(x => isObj(x) && typeof x.title === 'string' && x.title.trim()).slice(0, 24).map(x => ({ title: str(x.title, 80), time: isTime(x.time) ? x.time : '', days: dayList(x.days).length ? dayList(x.days) : [...ALL], ...(x.ai === true ? { ai: true, len: clamp(x.len, 5, 240, 20), sure: x.sure === true } : {}) }));
    /* Steps the AI wrote for this person, from the day they described. */
    s.rt.steps = (Array.isArray(s.rt.steps) ? s.rt.steps : []).filter(x => isObj(x) && typeof x.title === 'string' && x.title.trim() && isTime(x.time)).slice(0, 16).map(x => ({ title: str(x.title, 80), time: x.time, days: dayList(x.days).length ? dayList(x.days) : [...ALL], len: clamp(x.len, 5, 90, 10), why: str(x.why, 90) })); s.rt.made = str(s.rt.made, 20);
    if (!Object.hasOwn(D.SPLITS, s.fit.split)) s.fit.split = 'full';
    s.fit.own = (Array.isArray(s.fit.own) ? s.fit.own : []).filter(w => isObj(w) && isId(w.id) && typeof w.title === 'string' && Array.isArray(w.items)).slice(0, 30).map(w => ({ id: w.id, title: str(w.title, 40) || 'My workout', items: w.items.filter(x => isObj(x) && (Object.hasOwn(D.LIB, x.id) || (isId(x.id) && typeof x.name === 'string' && x.name.trim()))).slice(0, 20).map(x => ({ id: x.id, sets: clamp(x.sets, 1, 10, 3), reps: clamp(x.reps, 1, 300, 10), ...(Object.hasOwn(D.LIB, x.id) ? {} : { name: str(x.name, 40), hold: !!x.hold }) })) }));
    s.fit.week = Object.fromEntries(Object.entries(isObj(s.fit.week) ? s.fit.week : {}).filter(([d, id]) => /^[0-6]$/.test(d) && typeof id === 'string' && workoutById(s, id)));
    s.me.days = dayList(s.me.days); s.fit.days = dayList(s.fit.days); if (!isTime(s.fit.time)) s.fit.time = '17:00';
    if (!(s.me.age >= 4 && s.me.age <= 120) || !isKey(s.me.ageAt)) { s.me.age = 0; s.me.ageAt = ''; } s.me.age = Math.floor(s.me.age); if (!isKey(s.me.later)) s.me.later = '';
    s.me.name = str(s.me.name, 30); s.quit.other = str(s.quit.other, 40);
    if (!isKey(s.quit.startDate)) s.quit.startDate = '';
    s.quit.stepFrom = clamp(s.quit.stepFrom, 1, 60, 6); s.quit.stepDays = clamp(s.quit.stepDays, 4, 120, 14); s.quit.cost = Math.min(10000, Math.max(0, Number(s.quit.cost) || 0));
    s.quit.clock = isObj(raw.quit) && num(raw.quit.clock) ? raw.quit.clock : null;
    s.quit.uses = s.quit.uses.filter(u => isObj(u) && num(u.ts) && isId(u.id));
    s.food.avoid = Array.isArray(s.food.avoid) ? s.food.avoid.filter(x => typeof x === 'string' && Object.hasOwn(D.AVOID, x)) : []; s.food.people = clamp(s.food.people, 1, 8, 1);
    if (!Object.hasOwn(D.STYLES, s.food.style)) s.food.style = 'any'; if (s.food.protein && s.food.style === 'any') { s.food.style = 'protein'; s.food.protein = false; }
    pick('food', 'goal', Object.keys(D.GOALS)); pick('food', 'cals', ['', 'on', 'off']); pick('food', 'sex', ['', 'f', 'm']); if (!(s.food.lb >= 60 && s.food.lb <= 700)) s.food.lb = 0; if (!(s.food.inch >= 48 && s.food.inch <= 90)) s.food.inch = 0;
    s.tasks = raw.tasks.filter(t => isObj(t) && isId(t.id) && typeof t.title === 'string' && t.title.trim() && isTime(t.time)).slice(0, 300).map(t => ({
      id: t.id, title: str(t.title, 80), time: t.time, days: dayList(t.days), area: AREAS.includes(t.area) ? t.area : 'mind',
      ...(isKey(t.date) ? { date: t.date } : {}), ...(isKey(t.from) ? { from: t.from } : {}), ...(isKey(t.until) ? { until: t.until } : {}), ...(/^(workout|meal:(breakfast|lunch|snack|dinner))$/.test(t.link) ? { link: t.link } : {}) }));
    s.struggles = (Array.isArray(raw.struggles) ? raw.struggles : []).filter(x => isObj(x) && isId(x.id) && typeof x.title === 'string').slice(0, 40).map(x => ({ id: x.id, kind: Object.hasOwn(D.STRUGGLES, x.kind) ? x.kind : 'own', title: str(x.title, 80), when: str(x.when, 120), then: str(x.then, 120), log: (Array.isArray(x.log) ? x.log : []).filter(l => isObj(l) && num(l.ts)).map(l => ({ ts: l.ts, res: l.res === 'better' ? 'better' : 'hard', trig: str(l.trig, 30) })) }));
    if (isObj(raw.days)) for (const [k, d] of Object.entries(raw.days)) if (isKey(k) && isObj(d)) s.days[k] = d;
    s.workouts = (Array.isArray(raw.workouts) ? raw.workouts : []).filter(w => isObj(w) && isKey(w.date) && /^[ABC]$/.test(w.plan));
    if (isObj(raw.weights)) s.weights = raw.weights;
    if (isObj(raw.groceries)) s.groceries = raw.groceries;
    return s;
  }

  /* People who go to bed after midnight: their day ends an hour after bedtime, not at 12. */
  const dayStart = s => { const w = mins(s.me.wake), b = mins(s.me.bed); return b < w && b < 720 ? Math.min(b + 60, w) : 0; };
  const todayOf = (s, now) => key(new Date(now - dayStart(s) * 60000));
  const rel = (s, m) => wrap(m - dayStart(s));

  const AREAS = ['body', 'mind', 'home', 'work', 'food', 'sleep'];
  const GUESS = [['sleep', /\b(bed|sleep|nap|wake|get up|lights?)\b/i], ['body', /\b(gym|run|walk|workout|train\w*|stretch|yoga|swim|bike|lift|push-?ups?|vitamins?|meds?|medicine|pills?|water|shower|teeth|doctor|dentist)\b/i], ['food', /\b(eat|cook|meal|breakfast|lunch|dinner|snack|grocer\w*)\b/i], ['work', /\b(work|homework|study|class|school|email|meeting|shift|project|exam|test|pay|bill|bank|budget|office|interview)\b/i], ['home', /\b(clean|tidy|dish\w*|laundry|trash|room|plants?|vacuum|kitchen|dog|cat|groom|fix)\b/i]];
  const guessArea = t => (GUESS.find(([, r]) => r.test(t)) || ['mind'])[0];

  /* Quick add: "Gym every Mon and Wed at 5pm" -> a task. Works on the phone, no internet. */
  const NAMES = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const DN = '(?:sun(?:day)?|mon(?:day)?|tue(?:s(?:day)?)?|wed(?:nesday)?|thu(?:rs?(?:day)?)?|fri(?:day)?|sat(?:urday)?)s?';
  const dayNo = w => NAMES.findIndex(n => n.startsWith(w.toLowerCase().slice(0, 3)));
  function parseTask(text, today) {
    let t = ' ' + String(text).replace(/[\u2018\u2019]/g, '\'').replace(/\s+/g, ' ').trim() + ' ', days = [], date = today, time = null, m;
    const cut = r => { m = t.match(r); if (m) t = t.replace(m[0], ' '); return m; };
    if (cut(/\b(?:every ?day|daily|each day|every (?:morning|evening|night|afternoon))\b/i)) { days = ALL; const p = m[0].match(/morning|evening|night|afternoon/i); if (p) t += p[0] + ' '; }
    else if (cut(/\b(?:every |on )?week ?days?\b/i)) days = [1, 2, 3, 4, 5];
    else if (cut(/\b(?:every |on )?week ?ends?\b/i)) days = [0, 6];
    else if (cut(new RegExp(`\\b(?:every|each|on)\\s+${DN}(?:\\s*(?:,|and|&|\\/)\\s*(?:and\\s+)?${DN})*\\b`, 'i')) || cut(new RegExp(`\\b(?:${NAMES.join('|')})s?(?:\\s*(?:,|and|&)\\s*(?:and\\s+)?(?:${NAMES.join('|')})s?)*\\b`, 'i'))) {
      const l = m[0].replace(/^\s*(every|each|on)\s+/i, '').match(new RegExp(`\\b${DN}\\b`, 'gi')).map(dayNo), again = /^\s*(every|each)\b/i.test(m[0]) || l.length > 1 || /days\b/i.test(m[0]);
      if (again) days = ALL.filter(d => l.includes(d)); else date = addDays(today, (l[0] - wd(today) + 7) % 7);
    } else if (cut(/\btomorrow\b/i)) date = addDays(today, 1); else cut(/\btoday\b/i);
    if (cut(/\b(?:at |@ ?)?(1[0-2]|0?[1-9])(?::([0-5]\d))? ?([ap])\.?m\b\.?/i)) time = (Number(m[1]) % 12 + (m[3].toLowerCase() === 'p' ? 12 : 0)) * 60 + Number(m[2] || 0);
    else if (cut(/\b(?:at |@ ?)?([01]?\d|2[0-3]):([0-5]\d)\b/i)) { const h = Number(m[1]); time = (h >= 1 && h <= 6 && !/\b0\d:/.test(m[0]) ? h + 12 : h) * 60 + Number(m[2]); }
    else if (cut(/(?:\bat |@ ?)(1[0-2]|[1-9])\b(?! ?(?:%|\w))/i)) { const h = Number(m[1]); time = (h < 7 ? h + 12 : h) * 60; }
    else if (cut(/\b(?:at )?noon\b/i)) time = 720;
    else if (cut(/\b(?:in the |this )?(morning|afternoon|evening|night|tonight)\b/i)) time = { morning: 540, afternoon: 900, evening: 1140, night: 1260, tonight: 1200 }[m[1].toLowerCase()];
    let title = t.replace(/\s+/g, ' ').replace(/^[\s,.\-\u2022*]+|[\s,\-]+$/g, '').replace(/\s+(at|on|every|each|and|in the)$/i, '').trim();
    if (!title) return null;
    title = (title[0].toUpperCase() + title.slice(1)).slice(0, 80);
    const o = { title, time: time === null ? null : hhmm(time), days, area: guessArea(title) };
    if (!days.length) o.date = date;
    return o;
  }
  const parseMany = (text, today) => String(text).split(/\n|;/).map(l => parseTask(l, today)).filter(Boolean).slice(0, 30);
  /* "Gym after work, work 9 to 5 and call mom" -> a day with times that don't collide. Runs on the phone. */
  const clockMin = (h, m, ap) => { h = Number(h); if (ap) h = h % 12 + (/p/i.test(ap) ? 12 : 0); else if (h < 7) h += 12; return h * 60 + Number(m || 0); };
  /* Speech and typing are messy: numbers as words, "with enough time to", "starts at" after a comma. */
  const HOURS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], hourWord = new RegExp(`\\b(at|by|to|from|until|till|before|after)\\s+(${HOURS.join('|')})(\\s+thirty)?\\b`, 'gi');
  const tidyWords = text => String(text).replace(/\u2019/g, '\'').replace(hourWord, (_, p, h, half) => `${p} ${HOURS.indexOf(h.toLowerCase()) + 1}${half ? ':30' : ''}`)
    .replace(/,?\s+(?:it\s+)?(?:starts|begins)\s+at\b/gi, ' at').replace(/\bmak(e|ing) my mess\b/gi, 'make my bed').replace(/\bcome (take|do|get|pick)\b/gi, '$1')
    .replace(/\b(?:and\s+)?(?:have\s+|do\s+)?(?:a\s+|my\s+)?(?:good\s+|nice\s+|proper\s+)?(?:morning\s+)+routine\s+(?:with|like|including)\b/gi, ',')
    .replace(/\b(?:with\s+|and\s+|have\s+|leave\s+)*(?:enough|some|plenty of)\s+time\s+(?:to|for)\b/gi, ',');
  const MORNING = /\b(wake up|get up|get ready|breakfast|make (?:my|the) bed|shower|get dressed|pack)\b/i, VERB = { making: 'make', taking: 'take', doing: 'do', cleaning: 'clean', getting: 'get', walking: 'walk', eating: 'eat', finishing: 'finish', going: 'go' };
  /* Which day is meant? Talking about waking up once the morning is over means tomorrow. */
  function planText(s, text, today, now, basic) {
    const t = tidyWords(text), later = rel(s, now) > rel(s, mins(s.me.wake)) + 240, next = later && !/\btoday|tonight\b/i.test(t) && (/\b(wake up|get up)\b/i.test(t) || (/\b(get ready|breakfast)\b/i.test(t) && /\bat \d/i.test(t)));
    return next ? planDay(s, t.replace(/\btomorrow\b/gi, ' '), addDays(today, 1), mins(s.me.wake), basic, true) : planDay(s, t, today, now, basic);
  }
  /* A plan from the AI. Checked entry by entry: real days, real times, nothing already on the list. */
  function fromAI(s, plan, today, now) {
    const same = (a, b) => a.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() === b.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    return (Array.isArray(plan) ? plan : []).filter(x => isObj(x) && typeof x.title === 'string' && x.title.trim() && isTime(x.start) && isKey(x.date) && diffDays(today, x.date) >= 0 && diffDays(today, x.date) < 400).slice(0, 24).map(x => {
      const days = dayList(x.repeat), title = str80(x.title), dur = clamp(x.minutes, 5, 960, 30), at = rel(s, mins(x.start)), have = tasksFor(s, x.date);
      const over = have.find(t => { const m = rel(s, mins(t.time)); return m >= at && m < at + Math.min(dur, 120); });
      return { title, time: x.start, days, ...(days.length ? {} : { date: x.date }), day: x.date, area: guessArea(title), dur, full: false, clash: over && !same(over.title, title) && dur <= 120 ? over.title : '', had: have.some(t => same(t.title, title) || (/^(in bed|go to bed|bed ?time|sleep)$/i.test(title) && /^in bed$/i.test(t.title))), past: x.date === today && !days.length && at < rel(s, now) };
    }).sort((a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : rel(s, mins(a.time)) - rel(s, mins(b.time)));
  }
  const str80 = x => { const t = x.trim().slice(0, 80); return t[0].toUpperCase() + t.slice(1); };
  function planDay(s, text, today, now, basic, early) {
    const up = m => Math.ceil(m / 15) * 15, off = dayStart(s), R = m => rel(s, m), abs = r => hhmm((r + off) % 1440);
    const wake = R(mins(s.me.wake)), bed = Math.max(wake + 60, R(mins(s.me.bed)) || 1439); let from = Math.max(up(R(now)), wake);
    const have = tasksFor(s, today).filter(t => !/^in bed$/i.test(t.title)), busy = have.map(t => [R(mins(t.time)), R(mins(t.time)) + 30, t.title]);
    const parts = String(text).replace(/\b(?:and then|then|also|after that)\b/gi, ',').split(/[\n;,]|\.(?=\s|$)|\band\b(?!\s+(?:mon|tue|wed|thu|fri|sat|sun))/i);
    const items = []; let carry = null;
    for (let raw of parts) {
      raw = raw.trim().replace(/^(?:(?:so|ok|okay|um|today|tonight)\b\s*)*(?:(?:i(?:'|\u2019)?m|i am|i)\s+)?(?:(?:have|need|want|got|gotta|gonna|going|will|should|must|plan(?:ning)?)\b\s*(?:(?:to|an|a)\b\s*)?)*/i, '').replace(/^to\s+/i, '').replace(/^\w+(?=\s)/, w => VERB[w.toLowerCase()] || w).trim();
      if (!raw || /^(?:i|and|to|the|my|so|a|it)$/i.test(raw)) continue;
      let by = null, dur = 30, start = null, end = null, anchor = null, window = null, m;
      const cut = r => { m = raw.match(r); if (m) raw = raw.replace(m[0], ' ').replace(/\s+/g, ' ').trim(); return m; };
      if (cut(/\b(?:from )?(1[0-2]|0?[1-9])(?::([0-5]\d))? ?([ap]\.?m\.?)? ?(?:-|to|until|till) ?(1[0-2]|0?[1-9])(?::([0-5]\d))? ?([ap]\.?m\.?)?(?![\w:])/i)) {
        start = clockMin(m[1], m[2], m[3] || (m[6] && Number(m[1]) < Number(m[4]) ? m[6] : ''));  end = clockMin(m[4], m[5], m[6]); while (end <= start) end += 720; dur = Math.min(960, end - start);
      }
      if (cut(/\bfor (?:(half an hour)|(an? hour)|(\d+(?:\.\d+)?) ?(hours?|hrs?|h|minutes?|mins?|m)\b)/i)) dur = m[1] ? 30 : m[2] ? 60 : Math.round(Number(m[3]) * (/^h/i.test(m[4]) ? 60 : 1));
      if (start === null && cut(/\b(?:done |finished |ready )?by (1[0-2]|0?[1-9])(?::([0-5]\d))? ?([ap]\.?m\.?)?(?![\w:])/i)) { by = R(clockMin(m[1], m[2], m[3]) % 1440); if (!m[3] && (/\b(dinner|supper)\b/i.test(raw) || by <= from) && by + 720 <= bed) by += 720; raw = raw.replace(/^(?:get |have )?(?:my |the )(.+)$/i, (all, x) => /\bdone|finished\b/i.test(m[0]) ? `finish ${x}` : all); }
      if (cut(/\b(?:at )?(?:the )?end of (?:the|my) day\b/i)) window = 1020;
      if (cut(/\b(after|before) (?:my |the )?([a-z][a-z' ]{1,30}?)(?=$| for | at )/i)) anchor = [m[1].toLowerCase(), m[2].toLowerCase().trim()];
      if (start === null && !/\bevery\b/i.test(raw) && cut(/\b(?:in the |this )?(morning|afternoon|evening|night|tonight)\b/i)) window = { morning: 0, afternoon: 720, evening: 1020, night: 1200, tonight: 1140 }[m[1].toLowerCase()];
      const t = parseTask(raw, today); if (!t) continue;
      if (start === null && t.time !== null) start = mins(t.time);
      /* "at the end of the day" also covers the loose things said right after it */
      if (window !== null && window >= 1020) carry = window; else if (start !== null || by !== null || anchor) carry = null; else if (window === null) window = carry;
      /* a job or school with only a start time fills the usual day */
      const open = start !== null && dur === 30 && /^(work|my job|job|my shift|shift|school|class(?:es)?)$/i.test(t.title); if (open) dur = Math.max(60, (/school|class/i.test(t.title) ? 900 : 1020) - start);
      items.push({ ...t, by, open, dur: Math.max(5, dur), start: start === null ? null : R(start % 1440), anchor, window: window === null ? null : Math.max(0, window - off) });
    }
    const onToday = x => x.days.length ? x.days.includes(wd(today)) : x.date === today;
    const same = (a, b) => a.toLowerCase() === b.toLowerCase();
    /* The free planner: your first three things, on the hour, one after another. It doesn't look at your day. */
    if (basic) {
      let at = Math.ceil((from + 1) / 60) * 60;
      return items.map((x, i) => { let m = x.start; if (i < 3 && m === null && at < bed) { m = at; at += 60; } return { title: x.title, time: m === null || i >= 3 ? null : abs(m), days: x.days, ...(x.days.length ? {} : { date: x.date }), area: x.area, dur: 30, full: i < 3 && m === null, locked: i >= 3, clash: '', had: have.some(t => same(t.title, x.title)) }; }).sort((a, b) => (a.time === null) - (b.time === null) || (a.time && b.time ? R(mins(a.time)) - R(mins(b.time)) : 0));
    }
    const todo = items.slice(0, 20);
    /* A morning that leads up to something fixed: count back from it, so everything is done in time. */
    const first = Math.min(...todo.filter(x => x.start !== null && onToday(x) && !MORNING.test(x.title)).map(x => x.start)), prep = todo.filter(x => x.start === null && x.by === null && !x.anchor && onToday(x) && MORNING.test(x.title));
    if (first <= R(720) && prep.length) { prep.sort((a, b) => /^(wake|get) up/i.test(b.title) - /^(wake|get) up/i.test(a.title)); for (const x of prep) if (/^(wake|get) up|bed$/i.test(x.title)) x.dur = 15; let at = first - prep.reduce((n, x) => n + x.dur, 0); if (early ? at >= 0 : at >= from) { from = Math.min(from, at); for (const x of prep) { x.start = at; at += x.dur; } } }
    for (const x of todo) if (x.start !== null && onToday(x)) { const c = busy.find(([a, b, , open]) => !open && !x.open && x.start < b && x.start + x.dur > a); if (c && !same(c[2], x.title)) x.clash = c[2]; busy.push([x.start, x.start + x.dur, x.title, x.open]); }
    const free = (at, dur, inside) => !busy.some(([a, b, , open]) => !(inside && open) && at < b && at + dur > a);
    const find = (lo, hi, dur) => { for (let at = up(lo); at + dur <= hi; at += 15) if (free(at, dur)) return at; return null; };
    const match = word => busy.find(([, , title]) => { const t = title.toLowerCase(); return t.includes(word) || word.split(' ').some(w => w.length > 2 && new RegExp(`\\b${w}\\b`).test(t)); });
    /* things tied to another thing go last, so that thing already has its time */
    for (const x of [...todo].sort((a, b) => !!a.anchor - !!b.anchor || (a.by === null) - (b.by === null) || (a.window === null) - (b.window === null))) {
      if (x.start !== null || !onToday(x)) continue;
      const tied = x.anchor && match(x.anchor[1]);
      let at = null;
      if (x.by !== null) for (let q = Math.floor((x.by - x.dur) / 15) * 15; q >= from && at === null; q -= 15) if (free(q, x.dur, true)) at = q;
      if (at !== null) { x.start = at; busy.push([at, at + x.dur, x.title]); continue; }
      if (tied && x.anchor[0] === 'after') at = find(Math.max(tied[1], from), bed, x.dur);
      else if (tied) { for (let q = Math.floor((tied[0] - x.dur) / 15) * 15; q >= from && at === null; q -= 15) if (free(q, x.dur)) at = q; }
      if (at === null) at = find(Math.max(from, x.window || 0), bed, x.dur);
      if (at === null) x.full = true; else { x.start = at; busy.push([at, at + x.dur, x.title]); }
    }
    return todo.map(x => ({ title: x.title, time: x.start === null ? null : abs(x.start), days: x.days, ...(x.days.length ? {} : { date: x.date }), area: x.area, dur: x.dur, full: !!x.full, clash: x.clash || '', had: have.some(t => same(t.title, x.title)) }))
      .sort((a, b) => (a.time === null) - (b.time === null) || (a.time && b.time ? R(mins(a.time)) - R(mins(b.time)) : 0));
  }

  /* What someone is telling the coach. Safety comes first, and anything unclear is treated as plans. */
  const INTENTS = [
    ['crisis', /\b(suicid\w*|kill(?:ing)? my ?self|kms|end(?:ing)? (?:my life|it all)|tak(?:e|ing) my (?:own )?life|(?:hurt|cut)(?:ting|ing)? my ?self|self.?harm\w*|want(?: to)? (?:die|be dead)|wanna die|better off dead|don'?t want to (?:live|exist|be alive|be here anymore)|no reason to live|overdos\w*|starv(?:e|ing) my ?self|mak(?:e|ing) my ?self (?:throw up|vomit|puke)|bing(?:e|ing) and purg\w*|anorexi\w*|bulimi\w*|(?:kill|hurt|shoot|stab)(?:ing)? (?:him|her|someone|somebody))\b/i],
    ['routine', /^\s*(?:please |can you |could you |help me |i (?:want|need)(?: you)? to )?(?:make|build|create|set up|start|change|redo|fix|give|get)\b.{0,24}\broutine\b.{0,16}$/i],
    ['slip', /\b(slipped|relapsed|caved|messed up|i (?:just )?(?:smoked|vaped|drank|used|gambled))\b/i],
    ['craving', /\b(crav\w*|urges?|tempted|struggling|hard right now|anxious|stressed|panick\w*|(?:want|wanna|need)(?: to| a)? (?:smoke|vape|drink|hit|use|gamble))\b/i],
    ['done', /^\s*(?:ok(?:ay)? )?(?:i(?:'|\u2019)?ve |i )?(?:just )?(?:did|done|finished|completed)\b/i],
    ['progress', /\b(how am i|how(?:'|\u2019)?m i|my progress|streak|how long|how many days)\b/i],
    ['next', /\b(what(?:'|\u2019)?s next|what(?: do i| should i)? (?:do|have)|my (?:day|routine|schedule)|what(?:'|\u2019)?s (?:today|on today))\b/i],
    ['talk', /^\s*(how|why|what|can|could|should|is|are|does|help|tell me|give me)\b|\?\s*$|\bi(?:'m| am|m)? (?:feeling|so |bored|sad|tired|lonely|angry)|\bi feel\b/i],
    ['hello', /^\s*(hi|hey+|hello|yo|sup|good (?:morning|afternoon|evening)|thanks|thank you)\b[^,]{0,12}$/i]
  ];
  const coachIntent = text => (INTENTS.find(([, r]) => r.test(String(text).replace(/\u2019/g, '\''))) || ['plan'])[0];

  /* Missed things move into the free time left today. Only today's times change; the routine stays as it was. */
  function rescueDay(s, k, now) {
    const n = rel(s, now), bed = rel(s, mins(s.me.bed)) || 1439, done = (s.days[k] || {}).done || {}, list = tasksFor(s, k).filter(t => !/^in bed$/i.test(t.title));
    const busy = list.filter(t => rel(s, mins(t.time)) >= n && !done[t.id]).map(t => rel(s, mins(t.time))), moved = [];
    let at = Math.ceil((n + 1) / 15) * 15;
    for (const t of list) {
      if (done[t.id] || rel(s, mins(t.time)) >= n) continue;
      while (at + 30 <= bed && busy.some(b => at < b + 30 && at + 30 > b)) at += 15;
      if (at + 30 > bed) break;
      moved.push({ id: t.id, title: t.title, time: hhmm((at + dayStart(s)) % 1440) }); busy.push(at); at += 30;
    }
    return moved;
  }
  /* The hour that has most often been hard, from slips and hard moments. Says nothing until there is enough to go on. */
  function hardHour(s) {
    const times = [...(s.quit.uses || []).map(u => u.ts), ...(s.struggles || []).flatMap(x => (x.log || []).map(l => l.ts))].filter(num);
    if (times.length < 5) return null;
    const count = Array(24).fill(0); for (const t of times) count[new Date(t).getHours()]++;
    const near = h => count[(h + 23) % 24] + count[h] + count[(h + 1) % 24], best = count.map((c, h) => [near(h), c, h]).sort((a, b) => b[0] - a[0] || b[1] - a[1])[0];
    return best[0] >= 3 && best[0] / times.length >= 0.4 ? best[2] : null;
  }

  function whenText(t, today) {
    if (!t.days.length) return !t.date ? 'Any day' : t.date === today ? 'Today' : t.date === addDays(today, 1) ? 'Tomorrow' : parse(t.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
    const d = t.days.join(''); if (d.length === 7) return 'Every day'; if (d === '12345') return 'Weekdays'; if (d === '06') return 'Weekends';
    return [1, 2, 3, 4, 5, 6, 0].filter(x => t.days.includes(x)).map(x => NAMES[x][0].toUpperCase() + NAMES[x].slice(1, 3)).join(', ');
  }

  /* First plan from the setup answers. Small on purpose; everything can be edited. */
  function build(s, from) {
    const w = mins(s.me.wake), b = mins(s.me.bed), st = mins(s.me.start), out = [], busy = s.me.role !== 'none' && s.me.days.length;
    const add = (id, m, title, days, area, link) => { if (days.length) out.push({ id: 'p' + id, title, time: hhmm(m), days: [...days], area, from, ...(link ? { link } : {}) }); };
    const at = x => { const q = /^(bed|start)([+-]\d+)$/.exec(x); return q ? (q[1] === 'bed' ? b : busy ? st : w + 120) + Number(q[2]) : mins(x); };
    add('wake', w, 'Get up and drink some water', ALL, 'sleep');
    if (busy) add('go', st - 30, { school: 'Leave for school', work: 'Get ready for work', both: 'Head out for the day' }[s.me.role], s.me.days, 'work');
    if (s.on.meals) { add('breakfast', w + 30, 'Eat breakfast', ALL, 'food', 'meal:breakfast'); add('lunch', wrap(w + 330), 'Eat lunch', ALL, 'food', 'meal:lunch'); add('dinner', wrap(w + 660), 'Eat dinner', ALL, 'food', 'meal:dinner'); }
    if (s.on.workout) add('workout', mins(s.fit.time), 'Do your workout', s.fit.days, 'body', 'workout');
    for (const x of s.struggles) (D.STRUGGLES[x.kind] ? D.STRUGGLES[x.kind].tasks : []).forEach(([title, when, days, area], i) => add(x.kind + i, at(when), title, days === 'busy' && busy ? s.me.days : ALL, area));
    add('bed', b, 'In bed', ALL, 'sleep');
    return out;
  }
  function tasksFor(s, k) {
    const d = wd(k), skip = (s.days[k] || {}).skip || {};
    const at = (s.days[k] || {}).at || {};
    return s.tasks.map(t => isTime(at[t.id]) ? { ...t, time: at[t.id] } : t).filter(t => (t.date ? t.date === k : t.days.includes(d)) && (!t.from || k >= t.from) && (!t.until || k <= t.until) && !skip[t.id]).sort((a, b) => rel(s, mins(a.time)) - rel(s, mins(b.time)));
  }
  const partOf = (s, t) => { const m = rel(s, mins(t.time)) + dayStart(s); return m < 720 ? 'Morning' : m < 1020 ? 'Afternoon' : 'Evening'; };
  /* The moment a task is due. After-midnight tasks belong to the day before. */
  function dueAt(s, k, t) { const m = mins(t.time), d = parse(m < dayStart(s) ? addDays(k, 1) : k); d.setHours(Math.floor(m / 60), m % 60, 0, 0); return +d; }
  /* How many tasks of your own fit in a day on each plan. The plan Reset builds for you never counts. */
  const ROOM = { '': 5, zen: 12, waterfall: 25, summit: Infinity };
  const ownOn = (s, k) => tasksFor(s, k).filter(t => t.id[0] === 't').length;
  /* Splits new or changed tasks into those that fit and those that don't. Days a task was already on are never refused. */
  function fitRoom(s, list, now, cap = ROOM[s.me.tier || ''] ?? ROOM['']) {
    const first = todayOf(s, now), ok = [], no = []; let sim = { ...s }, day = '';
    for (const x of list) {
      const old = s.tasks.find(t => t.id === x.id), rest = { ...sim, tasks: sim.tasks.filter(t => t.id !== x.id) }, on = (t, k) => t && tasksFor({ ...sim, tasks: [t] }, k).length > 0;
      const days = x.date ? [x.date] : [...Array(7)].map((_, i) => addDays(x.from && x.from > first ? x.from : first, i));
      const full = days.find(k => k >= first && on(x, k) && !on(old, k) && ownOn(rest, k) >= cap);
      if (full) { no.push(x); day = day || full; } else { ok.push(x); sim = { ...rest, tasks: [...rest.tasks, x] }; }
    }
    return { ok, no, day, cap };
  }
  /* Past days keep the score they had, even if the task list changes later. */
  function live(s, k) { const t = tasksFor(s, k), done = (s.days[k] || {}).done || {}, n = t.filter(x => done[x.id]).length; return { done: n, total: t.length, pct: t.length ? n / t.length : 0 }; }
  function progress(s, k, today) { const z = (s.days[k] || {}).score; return k < today && z && num(z.n) && num(z.t) ? { done: z.n, total: z.t, pct: z.t ? Math.min(1, z.n / z.t) : 0 } : live(s, k); }
  function nextTask(s, k, now) {
    const done = (s.days[k] || {}).done || {}, n = rel(s, now), l = tasksFor(s, k).filter(t => !done[t.id]).map(t => [rel(s, mins(t.time)), t]);
    const hit = l.filter(([m]) => m <= n && n - m < 60).pop() || l.find(([m]) => m > n) || l[0]; return hit ? hit[1] : null;
  }
  function streak(s, today) { const ok = k => { const p = progress(s, k, today); return p.total && p.pct >= .5; }; let n = 0; for (let k = ok(today) ? today : addDays(today, -1); ok(k) && n < 3650; k = addDays(k, -1)) n++; return n; }

  /* Quitting */
  const marks = s => [s.quit.clock, ...s.quit.uses.map(u => u.ts)].filter(num).sort((a, b) => a - b);
  const clockBase = s => { const l = marks(s); return l.length ? l[l.length - 1] : null; };
  const bestStreak = (s, now) => { const l = marks(s); return l.reduce((b, t, i) => Math.max(b, (l[i + 1] ?? now) - t), 0); };
  const usesOn = (s, k) => s.quit.uses.filter(u => todayOf(s, u.ts) === k);
  function useGoal(s, k) {
    const q = s.quit, i = q.startDate ? diffDays(q.startDate, k) : 0; if (i < 0) return null;
    if (q.plan === 'quit') return 0;
    return i >= q.stepDays - 1 ? 0 : Math.max(1, Math.ceil(q.stepFrom * (1 - (i + 1) / q.stepDays)));
  }
  /* Cutting down: the limit falls to zero on the quit day. On days when the number can't drop yet, the first one moves
     later instead, so every day asks for a little more than the one before. */
  const tapering = (s, k) => s.on.quit && s.quit.plan === 'step' && useGoal(s, k) > 0;
  const quitDay = s => s.quit.startDate ? addDays(s.quit.startDate, s.quit.plan === 'step' ? s.quit.stepDays - 1 : 0) : '';
  const nextDrop = (s, k) => { if (!tapering(s, k)) return null; const g = useGoal(s, k); let d = addDays(k, 1); while (useGoal(s, d) >= g) d = addDays(d, 1); return { day: d, goal: useGoal(s, d) }; };
  /* No waiting time for alcohol or something typed in: for heavy drinkers and some pills, holding off can be dangerous. */
  function firstAfter(s, k) {
    if (!tapering(s, k) || ['alcohol', 'other'].includes(s.quit.what)) return null; const i = diffDays(s.quit.startDate, k); if (i < 1) return null;
    const up = rel(s, mins(s.me.wake)), awake = (rel(s, mins(s.me.bed)) || 1440) - up; return (dayStart(s) + up + Math.round(awake * .7 * i / (s.quit.stepDays - 1) / 5) * 5) % 1440;
  }
  /* How the finished days of the plan went. */
  function kept(s, today) { const from = s.quit.startDate; let days = 0, over = 0, lately = 0; if (!from) return { days, over, lately }; for (let k = from; k < today && days < 400; k = addDays(k, 1)) { days++; if (usesOn(s, k).length > useGoal(s, k)) { over++; if (diffDays(k, today) <= 3) lately++; } } return { days, over, lately }; }
  const split = ms => { const t = Math.max(0, Math.floor(ms / 1000)); return { d: Math.floor(t / 86400), h: Math.floor(t / 3600) % 24, m: Math.floor(t / 60) % 60, s: t % 60 }; };
  const stage = ms => [...D.STAGES].reverse().find(x => ms / DAY >= x.from) || D.STAGES[0];
  const saved = (s, now) => { const b = clockBase(s); return b === null ? 0 : s.quit.cost * (now - b) / DAY; };

  /* Meals: filtered to the person first, so nothing they avoid can ever show up. */
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  /* Weight goals and calorie targets are for adults only. Anyone younger keeps the meals without them. */
  const grown = s => ageOf(s, key(new Date())) >= 18, goalOf = s => grown(s) ? s.food.goal : 'none';
  /* Calories show from the start. They only start off for kids under 13, and the switch in Food settings always wins. */
  const showCals = s => s.food.cals ? s.food.cals === 'on' : !s.me.age || ageOf(s, key(new Date())) >= 13;
  /* Mifflin-St Jeor, training days for activity, and a gentle change: never a crash diet. */
  function targetFor(s) {
    const f = s.food, g = goalOf(s); if (g === 'none' || !f.lb || !f.inch) return null;
    const kg = f.lb * .4536, cm = f.inch * 2.54, bmi = kg / (cm / 100) ** 2, base = 10 * kg + 6.25 * cm - 5 * ageOf(s, key(new Date())) + ({ m: 5, f: -161 }[f.sex] ?? -78), n = s.on.workout ? s.fit.days.length : 0, use = base * (n >= 5 ? 1.65 : n >= 2 ? 1.5 : 1.35);
    const low = g === 'lose' && bmi < 20.5, want = g === 'gain' ? use + 300 : g === 'lose' && !low ? Math.max(Math.min(use, Math.max(base, f.sex === 'f' ? 1400 : 1600)), use - Math.min(500, use * .18)) : use;
    return { kcal: Math.round(want / 50) * 50, protein: Math.min(200, Math.round(Math.min(kg, 27 * (cm / 100) ** 2) * (g === 'maintain' ? 1.2 : 1.6) / 5) * 5), low };
  }
  const SLOTS = ['breakfast', 'lunch', 'snack', 'dinner'], whole = x => Math.max(0, Math.min(9999, Math.round(Number(x)) || 0));
  /* Everything eaten on a day: checked-off meals plus whatever they typed in. */
  function eatenOn(s, k) {
    const d = s.days[k] || {}, l = [...SLOTS.filter(x => (d.eaten || {})[x]).map(x => (d.had || {})[x] || mealFor(s, k, x)), ...(Array.isArray(d.food) ? d.food : [])].filter(isObj);
    return { kcal: l.reduce((n, x) => n + whole(x.kcal), 0), protein: l.reduce((n, x) => n + whole(x.protein), 0), blank: l.filter(x => x.own && !whole(x.kcal)).length };
  }
  const plannedFor = (s, k) => SLOTS.reduce((n, x) => n + whole((mealFor(s, k, x) || {}).kcal), 0);
  function poolFor(s, slot) {
    const f = s.food, no = [...f.avoid, ...((D.STYLES[f.style] || {}).no || [])], ok = (f.style === 'carnivore' ? D.CARNIVORE : D.MEALS)[slot].filter(m => !D.tagsOf(m).some(t => no.includes(t)));
    /* Keeps at least a week of choices, then leans the way they asked. */
    const lean = (l, by, share) => { const keep = new Set([...l].sort(by).slice(0, Math.max(7, Math.ceil(l.length * share)))); return l.filter(m => keep.has(m)); };
    let l = ok; if (f.protein || f.style === 'protein') { const high = l.filter(m => m.protein >= D.HIGH[slot]); l = high.length >= 7 ? high : lean(l, (a, b) => b.protein - a.protein, 0); }
    const g = goalOf(s); return g === 'lose' ? lean(l, (a, b) => a.kcal - b.kcal, .5) : g === 'gain' ? lean(l, (a, b) => b.kcal - a.kcal, .5) : l;
  }
  function mealFor(s, k, slot) {
    const d = s.days[k] || {}, own = (d.own || {})[slot]; if (typeof own === 'string' && own) return { name: own, own: true, need: [], steps: [], protein: whole(((d.ownK || {})[slot] || {}).protein), kcal: whole(((d.ownK || {})[slot] || {}).kcal), note: 'Your own meal' };
    const had = (d.eaten || {})[slot] && (d.had || {})[slot], ate = isObj(had) && [D.MEALS, D.CARNIVORE].flatMap(x => x[slot]).find(m => m.name === had.name); if (ate) return ate;
    const p = poolFor(s, slot), n = p.length; if (!n) return null;
    const pick = (d.pick || {})[slot]; if (pick) { const m = p.find(x => x.name === pick); if (m) return m; }
    let step = n > 8 ? 7 : 1; while (gcd(step, n) > 1) step++;
    const i = diffDays('2026-01-05', k) + s.seed + step * (Math.max(0, Math.floor(Number((d.swap || {})[slot]))) || 0);
    return p[((i % n) + n) % n];
  }
  const proteinFor = (s, k) => Object.keys(D.MEALS).reduce((t, x) => t + ((mealFor(s, k, x) || {}).protein || 0), 0);
  function groceries(s, k) {
    const uses = {}, w = weekStart(k);
    for (const d of ALL) for (const x of Object.keys(D.MEALS)) ((mealFor(s, addDays(w, d), x) || {}).need || []).forEach(n => { uses[n] = (uses[n] || 0) + 1; });
    const amount = n => { const [per, one, many] = D.AMOUNTS[n], q = Math.max(1, Math.ceil(per * uses[n] * s.food.people - 1e-9)); return `${q} ${q === 1 ? one : many}`.trim(); };
    return Object.entries(D.AISLES).map(([a, l]) => [a, l.filter(x => uses[x]).map(name => ({ name, amount: amount(name) }))]).filter(([, l]) => l.length);
  }
  const AISLE_OF = {};
  for (const [a, l] of Object.entries(D.AISLES)) for (const name of l) AISLE_OF[name] = a;
  function groceriesByDay(s, k) {
    const w = weekStart(k), aisleKeys = Object.keys(D.AISLES);
    return ALL.map(d => {
      const day = addDays(w, d), uses = {}, meals = [];
      for (const x of Object.keys(D.MEALS)) { const m = mealFor(s, day, x); if (m && !m.own) { meals.push(m.name); (m.need || []).forEach(n => { uses[n] = (uses[n] || 0) + 1; }); } }
      const amount = n => { const [per, one, many] = D.AMOUNTS[n] || [1, '', ''], q = Math.max(1, Math.ceil(per * uses[n] * s.food.people - 1e-9)); return `${q} ${q === 1 ? one : many}`.trim(); };
      const items = Object.keys(uses).sort((a, b) => (aisleKeys.indexOf(AISLE_OF[a]) - aisleKeys.indexOf(AISLE_OF[b])) || a.localeCompare(b)).map(name => ({ name, amount: amount(name) }));
      return { day, items, meals };
    });
  }

  /* Workouts: the next one after the last one done. */
  const isTraining = (s, k) => s.fit.days.includes(wd(k));
  function workoutFor(s, k) {
    const l = [...s.workouts].sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : (a.ts || 0) - (b.ts || 0)), at = l.filter(w => w.date === k).pop(), last = l.filter(w => w.date < k).pop();
    return at ? 'ABC'.indexOf(at.plan) : last ? ('ABC'.indexOf(last.plan) + 1) % 3 : 0;
  }
  /* Any workout by its id: "ppl-1" is ready-made, anything else is one they built. */
  function workoutById(s, id) {
    const m = /^([a-z]+)-(\d)$/.exec(id || '');
    if (!m) { const w = s.fit.own.find(x => x.id === id); return w ? { ...w, own: true, items: w.items.map(x => D.LIB[x.id] ? { ...D.LIB[x.id], sets: x.sets, reps: x.reps, exact: true } : { ...x, unit: x.hold ? 'seconds' : 'reps', how: [], tip: '', exact: true, custom: true }) } : null; }
    if (m[1] === 'full') { const w = D.WORKOUTS[s.fit.place][m[2]]; return w ? { ...w, id } : null; }
    const p = Object.hasOwn(D.SPLITS, m[1]) && (D.SPLITS[m[1]].plans || [])[m[2]]; return p ? { id, title: p.title, items: p[s.fit.place].map(x => D.LIB[x]) } : null;
  }
  const splitIds = id => (D.SPLITS[id].plans || [0, 1, 2]).map((_, i) => `${id}-${i}`);
  /* What a day holds: a choice for that day, then their week, then the next one in turn. */
  function planFor(s, k) {
    const set = workoutById(s, (s.days[k] || {}).pick) || workoutById(s, s.fit.week[wd(k)]); if (set) return set;
    if (!Object.keys(s.fit.week).length && s.fit.split === 'full') return workoutById(s, `full-${workoutFor(s, k)}`);
    const l = splitIds(s.fit.split), order = d => (d + 6) % 7, i = s.fit.days.filter(d => order(d) < order(wd(k))).length; return workoutById(s, l[i % l.length]);
  }
  /* Picking a split fills the week. */
  function useSplit(s, id) { const x = D.SPLITS[id], l = splitIds(id); s.fit.split = id; s.fit.days = [...x.days]; s.fit.week = Object.fromEntries(x.days.map((d, i) => [d, l[i % l.length]])); }
  function setDay(s, d, id) { if (id) { s.fit.week[d] = id; if (!s.fit.days.includes(d)) s.fit.days = [...s.fit.days, d].sort(); } else { delete s.fit.week[d]; s.fit.days = s.fit.days.filter(x => x !== d); } }
  const minutesFor = (s, w) => Math.max(10, Math.round((8 + w.items.reduce((n, x) => n + setsFor(s, x), 0) * 2.4) / 5) * 5);
  const nextTraining = (s, k) => { for (let i = 1; i < 8; i++) if (isTraining(s, addDays(k, i))) return addDays(k, i); return null; };
  const setsFor = (s, x) => x.exact ? x.sets : Math.max(1, x.sets + { easy: -1, steady: 0, hard: 1 }[s.fit.level]);

  /* Age now, counting years since they told us. 0 means we never asked. */
  const ageOf = (s, today) => { if (!s.me.age) return 0; const a = s.me.ageAt, y = Number(today.slice(0, 4)) - Number(a.slice(0, 4)) - (today.slice(5) < a.slice(5) ? 1 : 0); return s.me.age + Math.max(0, y); };
  /* Plain-language patterns. Says nothing until there is enough to go on. */
  function insights(s, today) {
    const out = [], days = [...Array(28)].map((_, i) => addDays(today, -i)), log = s.struggles.flatMap(x => x.log), top = l => { const c = {}; l.forEach(x => { c[x] = (c[x] || 0) + 1; }); return Object.entries(c).sort((a, b) => b[1] - a[1])[0]; };
    const trig = top([...log.map(l => l.trig), ...s.quit.uses.map(u => u.trig)].filter(Boolean)); if (trig && trig[1] >= 3) out.push(`Hard moments come up most when you pick "${trig[0]}".`);
    const part = top(log.map(l => { const h = new Date(l.ts).getHours(); return h < 5 || h >= 21 ? 'at night' : h < 12 ? 'in the morning' : h < 17 ? 'in the afternoon' : 'in the evening'; })); if (part && part[1] >= 3 && part[1] / log.length > .5) out.push(`Most of your hard moments happen ${part[0]}.`);
    const md = days.filter(k => num((s.days[k] || {}).mood) && progress(s, k, today).total), avg = l => l.reduce((a, k) => a + s.days[k].mood, 0) / l.length, hi = md.filter(k => progress(s, k, today).pct >= .5), lo = md.filter(k => progress(s, k, today).pct < .5);
    if (hi.length >= 3 && lo.length >= 3 && Math.abs(avg(hi) - avg(lo)) >= .5) out.push(avg(hi) > avg(lo) ? 'You tend to feel better on days you finish at least half your list.' : 'You tend to feel worse on your busiest days. Try a shorter list.');
    const past = days.slice(1, 15), rate = s.tasks.filter(t => !t.date && !t.until).map(t => { const d = past.filter(k => (s.days[k] || {}).score && tasksFor(s, k).includes(t)); return [t, d.length, d.filter(k => ((s.days[k] || {}).done || {})[t.id]).length]; }).filter(x => x[1] >= 5);
    const best = [...rate].sort((a, b) => b[2] / b[1] - a[2] / a[1])[0], low = [...rate].sort((a, b) => a[2] / a[1] - b[2] / b[1])[0];
    if (best && best[2] / best[1] >= .7) out.push(`"${best[0].title}" is your steadiest habit: ${best[2]} of the last ${best[1]} times.`);
    if (low && low[2] / low[1] <= .3) out.push(`"${low[0].title}" keeps getting missed. Try a new time or a smaller version.`);
    return out;
  }
  const api = { ageOf, DAY, ALL, AREAS, key, parse, addDays, diffDays, mins, hhmm, clock, weekStart, wd, fresh, normalize, dayStart, todayOf, rel, guessArea, parseTask, parseMany, planDay, planText, fromAI, coachIntent, rescueDay, hardHour, whenText, build, tasksFor, dueAt, ROOM, ownOn, fitRoom, partOf, live, progress, nextTask, streak, clockBase, bestStreak, usesOn, useGoal, tapering, quitDay, nextDrop, firstAfter, kept, split, stage, saved, poolFor, mealFor, proteinFor, grown, goalOf, showCals, targetFor, eatenOn, plannedFor, whole, groceries, groceriesByDay, isTraining, workoutFor, workoutById, splitIds, planFor, useSplit, setDay, minutesFor, nextTraining, setsFor, insights };
  root.Logic = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
