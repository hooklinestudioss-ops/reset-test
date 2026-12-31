/* The routine maker: a few answers in, a regular day out. Pure rules, no DOM, and it runs on the phone. */
(function (root) {
  const L = root.Logic || require('./logic.js'), ALL = [0, 1, 2, 3, 4, 5, 6];
  /* What someone wants more of. Each step: id, title, minutes, part of the day, days, area, and what already covers it.
     The first step of every need goes in before the second step of any, so a light day still touches all of them. */
  const NEEDS = {
    energy: { name: 'More energy', icon: 'sun', items: [['daylight', 'Get outside for some daylight', 10, 'up', ALL, 'body', /daylight|sunlight/i], ['walk', 'Go for a walk', 20, 'after', ALL, 'body', /\bwalk\b(?! the dog)/i], ['stand', 'Stand up and stretch', 5, 'mid', ALL, 'body', /stretch/i]] },
    sleep: { name: 'Better sleep', icon: 'moon', items: [['screens', 'Screens off, lights low', 10, 'wind', ALL, 'sleep', /screens? off|phone.*(away|across)/i], ['ready', 'Get ready for bed', 15, 'last', ALL, 'sleep', /ready for bed/i], ['easyread', 'Read something easy', 15, 'wind', ALL, 'sleep', /\bread\b/i]] },
    focus: { name: 'Getting things done', icon: 'target', items: [['top', 'Pick your three most important things', 5, 'up', ALL, 'work', /most important/i], ['deep', 'Focus time, phone in another room', 45, 'peak', ALL, 'work', /focus time|hardest thing/i], ['next', 'Write tomorrow\u2019s to-do list', 5, 'eve', ALL, 'work', /tomorrow/i]] },
    calm: { name: 'Less stress', icon: 'leaf', items: [['breathe', 'Breathe slowly for 3 minutes', 5, 'up', ALL, 'mind', /breath|quiet minutes|meditat/i], ['mindout', 'Write down what\u2019s on your mind', 10, 'wind', ALL, 'mind', /journal|on your mind/i], ['pause', 'Take a break without your phone', 10, 'mid', ALL, 'mind', /phone-free|without your phone/i]] },
    home: { name: 'A tidier home', icon: 'home', items: [['makebed', 'Make your bed', 5, 'up', ALL, 'home', /make (my|your|the) bed/i], ['tidy', 'Tidy up for 10 minutes', 10, 'eve', ALL, 'home', /\btidy|clean up/i], ['laundry', 'Do the laundry', 45, 'free', [6], 'home', /laundry/i], ['room', 'Clean one room properly', 40, 'free', [0], 'home', /clean one room/i]] },
    move: { name: 'Moving more', icon: 'gym', items: [['stretch', 'Stretch for 5 minutes', 5, 'up', ALL, 'body', /stretch|workout/i], ['walk', 'Go for a walk', 20, 'after', ALL, 'body', /\bwalk\b(?! the dog)/i], ['active', 'Do something active you enjoy', 60, 'free', [6], 'body', /something active/i]] },
    people: { name: 'Time with people', icon: 'people', items: [['message', 'Message someone you like', 5, 'eve', ALL, 'mind', /message someone|call or text/i], ['together', 'Spend time with someone', 90, 'free', [6], 'mind', /time with/i]] },
    learn: { name: 'Learning something', icon: 'own', items: [['practice', 'Practice what you\u2019re learning', 30, 'peak', ALL, 'mind', /\bpractice\b/i], ['pages', 'Read 10 pages', 15, 'wind', ALL, 'mind', /\bread\b/i]] },
    money: { name: 'Money under control', icon: 'wallet', grown: true, items: [['spent', 'Check what you spent today', 5, 'eve', ALL, 'work', /what you spent/i], ['bills', 'Look at bills and the week ahead', 20, 'free', [0], 'work', /\bbills?\b/i]] },
    fun: { name: 'Time for myself', icon: 'm5', items: [['fun', 'Do something just for fun', 40, 'eve', ALL, 'mind', /just for fun/i]] }
  };
  /* Things that have to happen. These always get a place, whatever the size of the day. */
  const MUSTS = {
    shower: ['Shower', [['shower', 'Shower and get dressed', 20, 'up', ALL, 'body', /shower/i]]],
    meds: ['Take medicine', [['meds', 'Take your medicine', 5, 'up', ALL, 'body', /medicine|\bmeds\b|pills/i]]],
    pray: ['Pray', [['pray', 'Pray', 10, 'up', ALL, 'mind', /\bpray/i]]],
    dog: ['Walk the dog', [['dog', 'Walk the dog', 20, 'up', ALL, 'home', /walk the dog|dogs? out/i], ['dogpm', 'Walk the dog again', 20, 'eve', ALL, 'home', /dog again/i]]],
    pets: ['Feed the pets', [['pets', 'Feed the pets', 5, 'up', ALL, 'home', /feed the/i]]],
    kids: ['Get kids ready', [['kids', 'Get the kids ready', 30, 'leave', [1, 2, 3, 4, 5], 'home', /kids ready/i]], true],
    pickup: ['Pick up kids', [['pickup', 'Pick up the kids', 20, 'three', [1, 2, 3, 4, 5], 'home', /pick up the kids/i]], true],
    homework: ['Homework', [['homework', 'Do your homework', 45, 'after', [1, 2, 3, 4], 'work', /homework|study/i]]],
    cook: ['Cook dinner', [['cook', 'Cook dinner', 30, 'cook', ALL, 'food', /cook/i]]],
    dishes: ['Wash dishes', [['dishes', 'Wash the dishes', 15, 'dishes', ALL, 'home', /dishes/i]]],
    care: ['Care for someone', [['care', 'Check on the person you look after', 20, 'after', ALL, 'home', /look after/i]], true]
  };
  const LOADS = { light: [3, 1], steady: [6, 2], full: [12, 4] };
  const LEN = { pwake: 10, pgo: 30, pworkout: 50, pbreakfast: 20, plunch: 30, pdinner: 30, pbed: 0, rbreakfast: 20, rdinner: 30 };

  const EVERY = Object.fromEntries([...Object.values(NEEDS).flatMap(x => x.items), ...Object.values(MUSTS).flatMap(x => x[1])].map(x => [x[0], x]));
  /* keep: repeating tasks already on the list. They stay put, and nothing is placed on top of them or repeated.
     moved: times changed by hand. Those hold, and the rest fits around them. */
  /* Two titles for the same thing: equal words, most of the same words, or the same known step. */
  const plain = t => t.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(w => w && !/^(a|an|the|your|my|for|to|and|of|in|at|with|do|play|go|again|some|get)$/.test(w)), KNOWN = Object.values(EVERY).map(x => x[6]);
  function same(a, b) { const x = plain(a), y = plain(b), n = x.filter(w => y.includes(w)).length; return n > 0 && n / new Set([...x, ...y]).size >= .6 || KNOWN.some(r => r.test(a) && r.test(b)); }
  const MEALS = [/\bbreakfast\b/i, /\blunch\b/i, /\b(dinner|supper)\b/i], meal = t => /\b(cook|make|start|prep\w*|clean|wash|after)\b/i.test(t) ? -1 : MEALS.findIndex(r => r.test(t));
  function make(s, from, keep, moved = {}) {
    const R = m => L.rel(s, m), T = t => R(L.mins(t)), off = L.dayStart(s), rt = s.rt, w = T(s.me.wake); let bed = T(s.me.bed); if (bed <= w) bed = 1439;
    const role = s.me.role !== 'none' && s.me.days.length, st = T(s.me.start), en = T(s.me.end), busy = role && en > st ? s.me.days : [], B = busy.length > 0;
    keep = keep.filter(t => t.days.length && (!t.until || t.until >= from));
    const spots = keep.filter(t => t.id !== 'pbed').map(t => ({ a: T(t.time), b: T(t.time) + (LEN[t.id] ?? 15), days: t.days })), out = [], used = new Set();
    if (B) spots.push({ a: st - 30, b: en, days: busy, work: true });
    for (const [id, t] of Object.entries(moved)) { const x = EVERY[id.slice(1)], own = /^rown/.test(id) ? rt.own[+id.slice(4)] : /^rx\d/.test(id) ? rt.steps[+id.slice(2)] : null; if (id[0] === 'r') spots.push({ a: T(t), b: T(t) + (x ? x[2] : own && own.len || LEN[id] || 20), days: x ? x[4] : own ? own.days : ALL }); }
    const free = (a, b, days, atWork) => !spots.some(x => !(atWork && x.work) && a < x.b && b > x.a && x.days.some(d => days.includes(d)));
    const near = (want, lo, hi, len, days, atWork) => { want = Math.round(want / 5) * 5; for (let d = 0; d <= 960; d += 5) for (const a of d ? [want + d, want - d] : [want]) if (a >= lo && a + len <= hi && free(a, a + len, days, atWork)) return a; return null; };
    const have = keep.find(t => t.id === 'pdinner') || rt.own.find(x => x.time && meal(x.title) === 2 && T(x.time) > w + 240), told = rt.own.some(x => x.ai), dinner = have ? T(have.time) : Math.max(w + 300, Math.min(bed - 120, Math.max(w + 660, B ? en + 60 : 0)));
    const leave = B ? st - 30 : w + 180, home = B ? en : w + 420;
    /* part of the day: [best time, earliest, latest, fine to do at work] */
    const parts = {
      up: () => [w + 10, w + 10, leave], leave: n => [leave - n, w + 10, leave], mid: () => [w + 330, w + 120, bed - 120, true], three: () => [R(900), w, bed, true],
      after: () => [home + 30, home, bed - 60], eve: () => [dinner + 60, dinner, bed - 45], cook: n => [dinner - n, home, dinner], dishes: () => [dinner + 30, dinner + 20, bed - 30],
      wind: () => [bed - 45, bed - 120, bed - 15], last: n => [bed - n, bed - 60, bed], free: () => [w + 210, w + 60, bed - 120],
      peak: n => ({ morning: B ? [leave - n, w + 20, leave] : [w + 90, w + 30, w + 300], afternoon: [home + 60, home, bed - 90], evening: [dinner + 75, dinner, bed - 60] })[rt.peak]
    };
    /* A tight morning gets a shorter slot before anything that belongs there is pushed to the evening. */
    function put([id, title, len, part, days, area, like], why, must, fixed) {
      if (used.has(id) || (like && [...keep, ...out].some(t => like.test(t.title) && t.days.some(d => days.includes(d))))) return false;
      if (moved['r' + id]) fixed = T(moved['r' + id]);
      const [want, lo, hi, atWork] = fixed !== undefined ? [fixed, fixed, fixed + len, true] : parts[part](len);
      let a = fixed !== undefined ? fixed : near(want, lo, hi, len, days, atWork);
      for (const n of [15, 10, 5]) if (a === null && must && n < len) { a = near(want, lo, hi, n, days, atWork); if (a !== null) len = n; }
      if (a === null) a = near(home + 30, home, bed - 45, len, days);
      if (a === null && must) a = near(want, w + 10, bed, len, days, true) ?? Math.max(w, Math.min(bed - len, want));
      if (a === null) return false;
      used.add(id); spots.push({ a, b: a + len, days }); out.push({ id: 'r' + id, title, time: L.hhmm((a + off) % 1440), days: [...days], area, from, why, len }); return true;
    }
    /* Times they typed or said out loud hold. A time the AI worked out moves aside when something is already there. */
    const fixed = x => { const a = T(x.time), n = x.len || 30; return !x.ai || x.sure ? a : near(a, Math.max(w, a - 90), Math.min(bed, a + 150), n, x.days, true) ?? a; };
    const mine = rt.own.map((x, i) => [x, i]).filter(([x]) => x.time && !(meal(x.title) >= 0 && keep.some(t => meal(t.title) === meal(x.title)))).sort(([a], [b]) => (b.ai ? !!b.sure : 1) - (a.ai ? !!a.sure : 1) || T(a.time) - T(b.time));
    for (const [x, i] of mine) put(['own' + i, x.title, x.len || 30, 'after', x.days, L.guessArea(x.title)], x.ai ? 'From your day' : 'You added this', true, fixed(x));
    /* Someone who told us their day only gets the meals they mentioned. */
    if (!told && ![...keep, ...out].some(t => /breakfast/i.test(t.title))) put(['breakfast', 'Eat breakfast', 20, 'up', ALL, 'food'], '', true, near(w + 30, w + 10, Math.max(leave, w + 30), 20, ALL) ?? w + 15);
    if (!told && ![...keep, ...out].some(t => /dinner/i.test(t.title) && !/cook/i.test(t.title))) put(['dinner', 'Eat dinner', 30, 'eve', ALL, 'food'], '', true, near(dinner, home, bed - 60, 30, ALL) ?? dinner);
    for (const k of rt.musts) if (MUSTS[k]) for (const x of MUSTS[k][1]) put(k === 'homework' && B && s.me.role !== 'work' ? [...x.slice(0, 4), s.me.days, ...x.slice(5)] : x, 'Has to happen', true);
    rt.own.forEach((x, i) => { if (!x.time) put(['own' + i, x.title, 20, 'after', x.days, L.guessArea(x.title)], 'You added this', true); });
    let [daily, weekly] = LOADS[rt.load];
    if (rt.steps.length > 2) {
      /* Their own steps, most helpful first, each as close as it fits to the time it was written for. */
      rt.steps.forEach((x, i) => {
        const week = x.days.length < 3, id = 'x' + i; if (!(week ? weekly : daily) || [...keep, ...out].some(t => t.days.some(d => x.days.includes(d)) && same(t.title, x.title))) return;
        const a = moved['r' + id] ? T(moved['r' + id]) : near(T(x.time), w + 5, bed, x.len, x.days, x.len <= 10); if (a === null || (!moved['r' + id] && Math.abs(a - T(x.time)) > 150)) return;
        if (put([id, x.title, x.len, 'eve', x.days, L.guessArea(x.title)], x.why, true, a)) week ? weekly-- : daily--;
      });
      return out.sort((a, b) => T(a.time) - T(b.time));
    }
    for (let i = 0; i < 4; i++) for (const k of rt.needs) { const x = NEEDS[k] && NEEDS[k].items[i]; if (!x) continue; const week = x[4].length < 7; if (week ? weekly : daily) if (put(x, NEEDS[k].name)) week ? weekly-- : daily--; }
    return out.sort((a, b) => T(a.time) - T(b.time));
  }
  /* Without AI: what can be read from someone's own words about their day, on the phone. */
  const WRONG = { sleep: /\b(can'?t sleep|tired|exhausted|stay up|up late|til(?:l)? (?:like )?[1-4] ?am|insomnia|sleep(?:ing)? (?:bad|late|in))\b/i, focus: /\b(phone|scroll\w*|tiktok|procrastinat\w*|distract\w*|forget|behind|late for|never (?:get|finish))\b/i, calm: /\b(stress\w*|anxi\w*|overwhelm\w*|worr\w*|rush\w*)\b/i, home: /\b(mess\w*|dirty|laundry|dishes pile)\b/i, move: /\b(sit all day|out of shape|my back|exercise|gym|work ?out)\b/i, people: /\b(lonely|alone|miss my|friends)\b/i, energy: /\b(no energy|drained|wrecked|crash|nap)\b/i, fun: /\b(used to|hobby|for myself|wish i)\b/i };
  function hear(s, text, today) {
    const t = String(text).replace(/\u2019/g, '\''), facts = {}, TIME = '(\\d{1,2})(?::([0-5]\\d))? ?(a\\.?m|p\\.?m)?', at = (r, pm) => { const m = new RegExp(r + '\\s*(?:at |around |about |by |like |til |until )*' + TIME, 'i').exec(t); if (!m || +m[1] > 23) return ''; let h = +m[1]; if (m[3]) h = h % 12 + (/p/i.test(m[3]) ? 12 : 0); else if (pm && h >= 7 && h < 12) h += 12; else if (h === 12 && pm) h = 0; return `${String(h % 24).padStart(2, '0')}:${m[2] || '00'}`; };
    const wake = at("\\b(?:wake up|get up|getting up|i'?m up|up)"), bed = at('\\b(?:go to bed|to bed|in bed|bed(?:time)?|asleep|go to sleep|sleep)', true); if (wake) facts.wake = wake; if (bed) facts.bed = bed;
    const job = /\b(work|school|class(?:es)?|shift|job)\b[^.\n]{0,24}?\b(\d{1,2})(?::([0-5]\d))? ?(a\.?m|p\.?m)?\s*(?:to|-|til|till|until)\s*(\d{1,2})(?::([0-5]\d))? ?(a\.?m|p\.?m)?/i.exec(t);
    if (job) { const h = (n, ap, late) => { n = +n % 24; return ap ? n % 12 + (/p/i.test(ap) ? 12 : 0) : late && n < 12 && n <= +job[2] ? n + 12 : !late && n < 6 ? n + 12 : n; }, z = (a, b) => `${String(a).padStart(2, '0')}:${b || '00'}`; facts.role = { is: /school|class/i.test(job[1]) ? 'school' : 'work', start: z(h(job[2], job[4]), job[3]), end: z(h(job[5], job[7], true), job[6]) }; }
    const needs = Object.keys(WRONG).filter(k => WRONG[k].test(t)).slice(0, 4); if (needs.length) facts.needs = needs;
    const day = [], seen = new Set(); let last = '';
    for (const part of t.split(/[\n.;,]|\b(?:and then|then|and(?! (?:mon|tue|wed|thu|fri|sat|sun)))\b/i)) {
      const p = /\d/.test(part) && L.parseTask(part.trim().replace(/^(?:so|ok|okay|but|also|i|we)\s+/i, '').replace(/^(?:have to|need to|usually|always|gotta|have)\s+/i, ''), today), till = p && p.time && /^(?:i |then )*(?:go(?:es)? (?:to )?|have |do )?([a-z][a-z ]{2,28}?) (?:til|till|until)$/i.exec(p.title.trim()), before = last; if (p && p.time) last = p.time;
      /* "band til 4:30" starts when the thing before it ended */
      if (till && before && !/^(work|school|class|sleep|game|scroll|on my phone|nap|bed)/i.test(till[1])) { const n = L.mins(p.time) - L.mins(before); if (n >= 10 && n <= 240) { day.push({ title: till[1][0].toUpperCase() + till[1].slice(1), time: before, days: p.days.length ? p.days : [...ALL], minutes: n, sure: true }); continue; } }
      if (!p || !p.time || /^(wake|get up|up\b|work|school|class|a?sleep|(?:go )?to? ?bed|bed|in bed|scroll|game|on my phone)|\b(?:til|till|until|by|to|from)$|\b(?:get|wake|woke|getting|waking) up\b/i.test(p.title) || p.title.length > 40 || seen.has(p.title)) continue;
      if (/\b(dinner|supper|tonight)\b/i.test(p.title) && L.mins(p.time) < 660) p.time = L.hhmm(L.mins(p.time) + 720);
      seen.add(p.title); day.push({ title: p.title, time: p.time, days: p.days.length ? p.days : [...ALL], minutes: 20, sure: true });
    }
    return { facts, day };
  }
  /* The AI sometimes leaves out a day or two for no reason. A longer list only stands if it is weekdays, their work days, or the evenings before those. */
  function wholeDays(list, me) {
    const key = l => [...l].sort().join(''), own = me.role === 'none' ? [] : me.days, fits = [[1, 2, 3, 4, 5], [0, 1, 2, 3, 4], own, own.map(d => (d + 6) % 7)].map(key);
    return list.length < 3 || fits.includes(key(list)) ? list : [...ALL];
  }
  const api = { hear, wholeDays, NEEDS, MUSTS, LOADS, LEN, make };
  root.Routine = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
