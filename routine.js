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
  function make(s, from, keep, moved = {}) {
    const R = m => L.rel(s, m), T = t => R(L.mins(t)), off = L.dayStart(s), rt = s.rt, w = T(s.me.wake); let bed = T(s.me.bed); if (bed <= w) bed = 1439;
    const role = s.me.role !== 'none' && s.me.days.length, st = T(s.me.start), en = T(s.me.end), busy = role && en > st ? s.me.days : [], B = busy.length > 0;
    keep = keep.filter(t => t.days.length && (!t.until || t.until >= from));
    const spots = keep.filter(t => t.id !== 'pbed').map(t => ({ a: T(t.time), b: T(t.time) + (LEN[t.id] ?? 15), days: t.days })), out = [], used = new Set();
    if (B) spots.push({ a: st - 30, b: en, days: busy, work: true });
    for (const [id, t] of Object.entries(moved)) { const x = EVERY[id.slice(1)], own = s.rt.own[+id.slice(4)]; if (id[0] === 'r') spots.push({ a: T(t), b: T(t) + (x ? x[2] : LEN[id] || 20), days: x ? x[4] : /^rown/.test(id) && own ? own.days : ALL }); }
    const free = (a, b, days, atWork) => !spots.some(x => !(atWork && x.work) && a < x.b && b > x.a && x.days.some(d => days.includes(d)));
    const near = (want, lo, hi, len, days, atWork) => { want = Math.round(want / 5) * 5; for (let d = 0; d <= 960; d += 5) for (const a of d ? [want + d, want - d] : [want]) if (a >= lo && a + len <= hi && free(a, a + len, days, atWork)) return a; return null; };
    const have = keep.find(t => t.id === 'pdinner'), dinner = have ? T(have.time) : Math.max(w + 300, Math.min(bed - 120, Math.max(w + 660, B ? en + 60 : 0)));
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
    rt.own.forEach((x, i) => { if (x.time) put(['own' + i, x.title, 30, 'after', x.days, L.guessArea(x.title)], 'You added this', true, T(x.time)); });
    if (!keep.some(t => /breakfast/i.test(t.title))) put(['breakfast', 'Eat breakfast', 20, 'up', ALL, 'food'], '', true, near(w + 30, w + 10, Math.max(leave, w + 30), 20, ALL) ?? w + 15);
    if (!keep.some(t => /dinner/i.test(t.title) && !/cook/i.test(t.title))) put(['dinner', 'Eat dinner', 30, 'eve', ALL, 'food'], '', true, near(dinner, home, bed - 60, 30, ALL) ?? dinner);
    for (const k of rt.musts) if (MUSTS[k]) for (const x of MUSTS[k][1]) put(k === 'homework' && B && s.me.role !== 'work' ? [...x.slice(0, 4), s.me.days, ...x.slice(5)] : x, 'Has to happen', true);
    rt.own.forEach((x, i) => { if (!x.time) put(['own' + i, x.title, 20, 'after', x.days, L.guessArea(x.title)], 'You added this', true); });
    let [daily, weekly] = LOADS[rt.load];
    for (let i = 0; i < 4; i++) for (const k of rt.needs) { const x = NEEDS[k] && NEEDS[k].items[i]; if (!x) continue; const week = x[4].length < 7; if (week ? weekly : daily) if (put(x, NEEDS[k].name)) week ? weekly-- : daily--; }
    return out.sort((a, b) => T(a.time) - T(b.time));
  }
  const api = { NEEDS, MUSTS, LOADS, LEN, make };
  root.Routine = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
