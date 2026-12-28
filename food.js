/* Meal pictures: top-down plates built from small ingredient shapes. */
(function (root) {
  const n = v => Math.round(v * 10) / 10;
  const rng = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
  const at = (x, y, r, s, k = 1) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(r)}) scale(${k})">${s}</g>`;
  const C = (x, y, r, f, o = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" ${o}/>`;
  const E = (x, y, a, b, f, o = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`;
  const R = (x, y, w, h, r, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o}/>`;
  const D = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
  const S = (d, c, w, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
  /* soft blob */
  const blob = (r, seed, f, wob = .18, o = '') => { const q = rng(seed), N = 9, p = [...Array(N)].map((_, i) => { const a = i / N * 6.283, k = r * (1 - wob / 2 + q() * wob); return [Math.cos(a) * k, Math.sin(a) * k]; }); const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(p[N - 1], p[0]); return D(`M${s.map(n)}` + p.map((x, i) => `Q${x.map(n)} ${m(x, p[(i + 1) % N]).map(n)}`).join('') + 'Z', f, o); };
  const scatter = (c, r, seed, fn, sq = 1) => { const q = rng(seed); return [...Array(c)].map((_, i) => { const a = i * 2.39996, d = r * Math.sqrt((i + .5) / c); return at(Math.cos(a) * d + q() * 4 - 2, (Math.sin(a) * d + q() * 4 - 2) * sq, q() * 360, fn(i, q)); }).join(''); };

  const plate = (inner, r = 84) => C(0, 7, r + 1, '#0B1430', 'opacity=".16"') + C(0, 0, r, '#FFFFFF') + C(0, 0, r - 13, '#EEF2F9') + C(0, 1, r - 15, '#F8FAFD') + inner;
  const bowl = (fill, inner, rim = '#2F5FC4') => C(0, 8, 81, '#0B1430', 'opacity=".18"') + C(0, 0, 80, rim) + C(0, 0, 73, '#fff', 'opacity=".22"') + C(0, 0, 69, fill) + D('M-66 -20A69 69 0 0 1 66 -20A72 72 0 0 0 -66 -20Z', '#0B1430', 'opacity=".12"') + inner;
  const board = inner => R(-122, -62, 244, 136, 22, '#0B1430', 'opacity=".15"') + R(-122, -70, 244, 136, 22, '#D9A066') + S('M-104 -40H60M-90 -8H100M-104 26H40M-40 48H104', '#C58B52', 3, 'opacity=".55"') + inner;

  const toast = (top = '') => D('M-34 -22C-46 -44 -16 -46 0 -42C16 -46 46 -44 34 -22L33 32Q33 38 27 38H-27Q-33 38 -33 32Z', '#B36B2C') + D('M-29 -22C-38 -39 -14 -40 0 -37C14 -40 38 -39 29 -22L28 29Q28 33 24 33H-24Q-28 33 -28 29Z', '#F0C583') + top;
  const ban = () => C(0, 0, 11, '#F4D873') + C(0, 0, 9, '#FFF1B8') + C(0, 0, 3.4, '#F2DB8A') + [0, 120, 240].map(a => at(0, 0, a, C(0, -2.6, 1, '#A98742'))).join('');
  const blue = () => C(0, 0, 7.5, '#3E4FA0') + C(-1.5, -1.5, 4, '#5D70C6') + C(0, 0, 2, '#2A3678');
  const straw = () => D('M0 13C-12 6 -13 -8 -6 -11C-2 -13 2 -13 6 -11C13 -8 12 6 0 13Z', '#E5404A') + D('M-7 -10L0 -6L7 -10L3 -14H-3Z', '#4FA85B') + [[-4, -2], [4, -2], [0, 4]].map(p => C(p[0], p[1], 1.1, '#FFD9A0')).join('');
  const berries = (c, r, s) => scatter(c, r, s, i => i % 3 ? blue() : straw());
  const lett = (s = 1, r = 22) => blob(r, s, '#5DB560', .5) + blob(r * .72, s + 3, '#86D07B', .5) + S(`M${-r * .5} 0L${r * .5} 0`, '#D3F0BC', 2);
  const tom = () => C(0, 0, 12, '#D93A35') + C(0, 0, 9.6, '#F26A58') + [0, 90, 180, 270].map(a => at(0, 0, a + 45, E(0, -5, 2.6, 3.2, '#FFC77A'))).join('');
  const broc = () => R(-4, 2, 8, 15, 3, '#9CCB6B') + C(-8, -2, 9, '#3C8D45') + C(8, -2, 9, '#3C8D45') + C(0, -8, 10, '#4BA353') + C(-4, -6, 4, '#6BBE68') + C(6, -4, 3, '#6BBE68');
  const rice = (r, s) => blob(r, s, '#FFFFFF', .14) + scatter(Math.round(r * 1.5), r * .85, s, () => R(-3.4, -1.2, 6.8, 2.4, 1.2, '#DFE5F0'));
  const slices = (c, w = 15, col = ['#C9824A', '#F6DDBB']) => [...Array(c)].map((_, i) => at((i - (c - 1) / 2) * w, Math.abs(i - (c - 1) / 2) * 2, 12, R(-9, -26, 18, 52, 9, col[0]) + R(-5.5, -23, 13, 46, 6.5, col[1]))).join('');
  const egg = (r, s) => blob(r, s, '#F2B92F', .28) + scatter(9, r * .7, s + 1, (i, q) => blob(r * .3, s + i, i % 2 ? '#FFDC68' : '#FFE88F', .4));
  const noodles = s => { const q = rng(s); return [...Array(17)].map((_, i) => { const a = q() * 6.28, r = 20 + q() * 26; return S(`M${n(Math.cos(a) * r)} ${n(Math.sin(a) * r)}A${n(r)} ${n(r)} 0 0 1 ${n(Math.cos(a + 2.3) * r)} ${n(Math.sin(a + 2.3) * r)}`, i % 2 ? '#F7D886' : '#EFC462', 5); }).join(''); };
  const penne = i => R(-10, -4, 20, 8, 3, i % 2 ? '#F6D27C' : '#EDBF58') + S('M-6 0H6', '#D9A33E', 1.2);
  const cube = () => R(-7, -7, 14, 14, 3, '#FFC94D') + R(-7, -7, 14, 5, 2.5, '#FFDE86');
  const chick = () => R(-9, -7, 18, 14, 5, '#D79A5C') + R(-7, -5, 13, 8, 4, '#F2CFA0');
  const fry = () => R(-18, -4, 36, 8, 3, '#F2B642') + R(-18, -4, 36, 3, 1.5, '#FFD679');
  const pot = i => R(-9, -8, 18, 16, 4, '#E3A93F') + R(-7, -6, 13, 10, 3, '#FFD983');
  const crack = () => R(-15, -15, 30, 30, 5, '#D99A48') + R(-13, -13, 26, 26, 4, '#F3C479') + [-6, 0, 6].flatMap(x => [-6, 0, 6].map(y => C(x, y, 1.3, '#C4873A'))).join('');
  const nut = i => i % 4 === 0 ? E(0, 0, 9, 5.5, '#A5662F') + S('M-5 0H5', '#C98A4C', 1.5) : i % 4 === 1 ? E(0, 0, 6, 4.5, '#5B2C4E') : i % 4 === 2 ? S('M-6 3A7 7 0 0 1 6 3', '#EBCB93', 6) : C(0, 0, 5, ['#E5404A', '#3F7BDB', '#FFC24B'][i % 3]) + C(-1.5, -1.5, 1.5, '#fff', 'opacity=".5"');
  const dip = (f, r = 21, hi = '#fff') => C(0, 3, r + 5, '#0B1430', 'opacity=".12"') + C(0, 0, r + 5, '#fff') + C(0, 0, r, f) + S(`M${-r * .5} ${-r * .2}A${r * .55} ${r * .55} 0 0 1 ${r * .4} ${-r * .35}`, hi, 3, 'opacity=".45"');
  const appl = () => D('M-6 -24C16 -18 16 18 -6 24C2 10 2 -10 -6 -24Z', '#D93A40') + D('M-6 -24C10 -16 10 16 -6 24C-1 10 -1 -10 -6 -24Z', '#FFF3D2');
  const tort = (inside) => R(-46, -19, 92, 38, 17, '#D9A866') + R(-45, -18, 90, 33, 15, '#F6DDAE') + [[-26, -8], [-6, 4], [14, -7], [28, 6]].map(p => E(p[0], p[1], 5, 3, '#D9A866', 'opacity=".7"')).join('') + E(44, 0, 9, 17, '#E5BC7D') + `<g transform="translate(44 0) scale(.42 .8)">${inside}</g>`;
  const wrap = f => at(-20, -24, -14, tort(f)) + at(22, 26, -14, tort(f));
  const sand = (f) => { const h = (x, r) => at(x, 0, r, D('M-36 34L36 34L-36 -36Z', '#0B1430', 'opacity=".1" transform="translate(2 6)"') + D('M-38 36Q-40 36 -40 32V-32Q-40 -40 -33 -34L34 28Q42 36 33 36Z', '#B36B2C') + D('M-34 31V-28L29 31Z', '#F2CB8E') + f); return '<g transform="scale(.8)">' + h(-38, 0) + at(40, 2, 180, D('M-38 36Q-40 36 -40 32V-32Q-40 -40 -33 -34L34 28Q42 36 33 36Z', '#B36B2C') + D('M-34 31V-28L29 31Z', '#F2CB8E') + f) + '</g>'; };
  const fillEdge = (a, b, c) => S('M-37 -39L37 31', a, 7) + S('M-34 -42L40 27', b, 5) + S('M-31 -45L43 24', c, 4);
  const taco = s => D('M-34 14A34 34 0 0 1 34 14Z', '#DB9A3C', 'transform="translate(0 -6)"') + at(0, -16, 0, scatter(10, 24, s, i => i % 3 === 0 ? C(0, 0, 5, '#E5483F') : i % 3 === 1 ? blob(8, s + i, '#69BE62', .5) : R(-6, -2, 12, 4, 2, '#FFD45E'), .45)) + D('M-34 20A34 34 0 0 1 34 20Q34 25 28 25H-28Q-34 25 -34 20Z', '#F4C15D') + [[-14, 8], [6, 2], [16, 14], [-4, 16]].map(p => C(p[0], p[1], 2, '#DB9A3C')).join('');
  const glass = (f, top) => E(0, 66, 40, 10, '#0B1430', 'opacity=".16"') + D('M-36 -58L-27 58Q-26 66 -18 66H18Q26 66 27 58L36 -58Z', '#fff', 'opacity=".55"') + D('M-31 -40L-23 56Q-22 61 -17 61H17Q22 61 23 56L31 -40Z', f) + E(0, -40, 31, 8, top) + S('M10 -44L24 -86', '#2F5FC4', 6) + D('M-24 -30L-18 44', 'none', 'stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"');
  const greens = (s, r = 24) => scatter(6, r * .7, s, i => blob(r * .5, s + i, i % 2 ? '#5DB560' : '#8AD27C', .6)) + at(4, -4, 0, tom(), .7);
  const syrup = '#B8642A', milk = at(96, -46, 0, C(0, 4, 23, '#0B1430', 'opacity=".12"') + C(0, 0, 22, '#fff') + C(0, 0, 18, '#F4F7FC') + C(0, 0, 18, '#DCE6F6', 'opacity=".5"'));
  const pbt = at(0, 0, 0, blob(24, 4, '#C98544', .15));
  const soup = (s, extra) => bowl('#F0B849', C(0, 0, 62, '#F7CB69', 'opacity=".6"') + scatter(7, 46, s, i => S('M-14 0Q-7 -7 0 0T14 0', '#FFF0BD', 5)) + scatter(9, 44, s + 5, i => i % 3 === 0 ? C(0, 0, 7, '#EF7F36') + C(0, 0, 4, '#F79A55') : i % 3 === 1 ? chick() : R(-5, -2, 10, 4, 2, '#5DB560')) + (extra || ''));

  const F = {
    'Scrambled eggs on toast': () => plate(at(-8, 4, -8, toast(at(0, -2, 0, egg(25, 3))), 1.25) + at(48, -26, 0, ban()) + at(58, -6, 0, ban()) + at(52, 16, 0, ban())),
    'Overnight oats': () => bowl('#EBD9BA', scatter(46, 62, 5, i => E(0, 0, 5, 3, i % 2 ? '#D9BF93' : '#F7EBD3')) + at(-18, -14, 0, berries(9, 28, 2)) + S('M8 34Q22 18 34 32T52 14', '#E9A23B', 5)),
    'Yogurt, granola and fruit': () => bowl('#FFFFFF', blob(60, 7, '#F6F8FD', .1) + at(-24, 6, 0, scatter(34, 32, 8, i => blob(5.5, i + 2, ['#C4853F', '#E0AC63', '#A96A2D'][i % 3], .5))) + at(28, -12, 0, berries(9, 26, 6)), '#7A5BC4'),
    'Peanut butter banana toast': () => plate(at(-30, 0, -10, toast(pbt + at(-8, -14, 0, ban()) + at(10, -4, 0, ban()) + at(-6, 13, 0, ban()))) + at(34, 6, 8, toast(pbt + at(8, -14, 0, ban()) + at(-9, -3, 0, ban()) + at(8, 12, 0, ban())))) + milk,
    'Egg and cheese wrap': () => board(at(0, 0, 0, wrap(egg(19, 4) + R(-14, -3, 28, 6, 3, '#FFA62B')), 1.05)),
    'Pancakes with fruit': () => plate(C(4, 5, 52, '#A8682B') + C(3, 2, 52, '#E0A558') + C(0, -2, 50, '#A8682B') + C(-1, -5, 50, '#EDB96C') + C(-1, -5, 42, '#D9984A') + blob(30, 9, syrup, .4, 'opacity=".85"') + R(-9, -14, 18, 18, 4, '#FFE58A') + at(28, 20, 0, straw()) + at(38, 2, 0, blue()) + at(20, 34, 0, blue()) + at(-34, 24, 30, straw())),
    'Cheese omelette and toast': () => plate(at(-14, 10, -14, D('M-52 6A52 40 0 0 1 52 6Q52 16 40 16H-40Q-52 16 -52 6Z', '#E9A92C') + D('M-46 4A46 34 0 0 1 46 4Q46 10 36 10H-36Q-46 10 -46 4Z', '#FFD75E') + S('M-34 14Q-20 22 -8 14T18 14T36 13', '#FFA62B', 6) + [[-16, -10], [8, -16], [22, -4]].map(p => C(p[0], p[1], 3, '#6BBE68')).join('')) + at(34, -36, 20, toast(), .62) + at(40, 34, 0, tom()) + at(14, 48, 0, tom(), .85)),
    'Chicken sandwich and an apple': () => plate(sand(fillEdge('#5DB560', '#F2CFA0', '#D79A5C')), 86) + at(108, -40, 12, C(0, 5, 24, '#0B1430', 'opacity=".12"') + blob(25, 5, '#D93A40', .12) + E(-8, -8, 7, 5, '#F47A78') + S('M0 -3Q2 -12 8 -14', '#6B4423', 4) + E(13, -12, 8, 4, '#5DB560')),
    'Turkey and cheese wrap': () => board(at(0, 0, 0, wrap(lett(3, 18) + C(0, 0, 9, '#F0B7A0') + R(-10, 5, 20, 5, 2, '#FFC94D')), 1.05)),
    'School lunch: protein and a side': () => R(-116, -62, 232, 140, 24, '#0B1430', 'opacity=".15"') + R(-116, -70, 232, 140, 24, '#7E97D6') + R(-106, -60, 124, 120, 16, '#A9BCEB') + R(28, -60, 78, 55, 14, '#A9BCEB') + R(28, 5, 78, 55, 14, '#A9BCEB') + at(-44, -22, 0, slices(5), .85) + at(-44, 34, 0, rice(26, 4), .9) + at(67, -32, 0, broc()) + at(48, -26, -20, broc(), .8) + at(87, -28, 20, broc(), .8) + at(56, 32, 0, appl(), .8) + at(74, 32, 0, appl(), .8) + at(91, 32, 0, appl(), .8),
    'Pasta salad with chicken': () => bowl('#F9EFD6', scatter(26, 58, 3, penne) + scatter(7, 48, 9, chick) + scatter(6, 50, 12, tom).replace(/scale\(1\)/g, 'scale(.75)') + scatter(8, 52, 15, () => blob(6, 3, '#5DB560', .5)), '#3E9C78'),
    'Tuna sandwich and yogurt': () => at(-26, 0, 0, plate(sand(fillEdge('#5DB560', '#E8C6AE', '#F6E4D4')), 86)) + at(98, -30, 0, dip('#FDFEFF', 26) + at(0, 0, 0, berries(4, 12, 3), .8)),
    'Quesadilla with beans': () => plate([0, 1, 2].map(i => at(-10, 34, -52 + i * 52, D('M0 0L-24 -66A70 70 0 0 1 24 -66Z', '#D99A48') + D('M0 -5L-20 -63A66 66 0 0 1 20 -63Z', '#F6D79C') + [[-6, -44], [8, -52], [2, -26]].map(p => E(p[0], p[1], 5, 3.5, '#C98544')).join('') + S('M-23 -67A70 70 0 0 0 23 -67', '#FFB23E', 4))).join('') + at(-10, 44, 0, dip('#D9402F', 17) + scatter(5, 11, 2, i => R(-2, -2, 5, 4, 1, i % 2 ? '#69BE62' : '#FF8A6B')))),
    'Chicken rice bowl': () => bowl('#FFFFFF', rice(62, 6) + at(-20, -6, 6, slices(4, 14), .95) + at(30, -26, 0, broc()) + at(44, -8, 30, broc(), .85) + at(24, 24, 0, scatter(10, 20, 8, i => i % 2 ? R(-7, -4, 14, 8, 3, '#F0843A') : C(0, 0, 4.5, '#69BE62')))),
    'Chicken, rice and broccoli': () => plate(at(-32, -14, -12, slices(4)) + at(26, 30, 0, rice(31, 3)) + at(30, -34, 0, broc(), 1.15) + at(52, -18, 25, broc()) + at(10, -44, -20, broc())),
    'Spaghetti with meat sauce': () => plate(noodles(4) + blob(29, 6, '#C93A2B', .3) + blob(22, 2, '#DE5440', .4) + scatter(12, 21, 4, () => C(0, 0, 4, '#7A3420')) + at(4, -6, 20, D('M0 0C-14 -4 -14 -16 0 -18C14 -16 14 -4 0 0Z', '#5DB560') + S('M0 -2V-15', '#3C8D45', 1.5))) + at(106, -34, 0, dip('#CDEBC0', 22) + greens(4, 20)),
    'Beef or turkey tacos': () => board(at(-66, 10, -8, taco(2), 1.15) + at(8, -6, 4, taco(6), 1.15) + at(78, 14, 12, taco(9), 1.1)),
    'Baked salmon and potatoes': () => plate(at(-20, -20, -12, D('M-46 0C-44 -24 24 -28 46 -8C52 4 44 20 24 21C-6 25 -46 22 -46 0Z', '#E8743F') + D('M-41 -1C-38 -20 22 -23 41 -7C46 3 38 14 22 16C-6 19 -40 17 -41 -1Z', '#FB9C6B') + [-24, -8, 8, 24].map(x => S(`M${x} -13Q${x + 7} 0 ${x} 11`, '#FFD3B5', 2.6)).join('')) + at(-16, 34, 0, scatter(9, 27, 5, pot)) + at(38, 24, 0, [-18, -9, 0, 9, 18].map(x => at(x * .8, x * .3, 74, R(-24, -3.5, 48, 7, 3.5, x % 2 ? '#4FA85B' : '#6BBE68'))).join('')) + at(44, -30, 0, C(0, 0, 13, '#F7CF3A') + C(0, 0, 10.5, '#FFF0A0') + S('M-8 0H8M0 -8V8M-6 -6L6 6M-6 6L6 -6', '#F7CF3A', 1.6))),
    'Homemade pizza and salad': () => at(-24, 0, 0, C(0, 7, 86, '#0B1430', 'opacity=".16"') + C(0, 0, 85, '#D08B3E') + C(0, 0, 80, '#EBB266') + C(0, 0, 70, '#D8452F') + blob(68, 5, '#FFD66E', .1) + scatter(9, 58, 3, () => C(0, 0, 11, '#C2362B') + C(-1, -1, 8.5, '#E0594A')) + scatter(8, 56, 11, () => E(0, 0, 8, 4, '#4FA85B')) + S('M-85 0H85M0 -85V85M-60 -60L60 60M-60 60L60 -60', '#B87430', 2, 'opacity=".5"')) + at(106, -30, 0, dip('#CDEBC0', 26) + greens(7, 26)),
    'Burgers and oven fries': () => board(at(-46, 0, 0, C(0, 6, 47, '#0B1430', 'opacity=".15"') + blob(49, 5, '#69BE62', .25) + C(2, 3, 43, '#FFC94D') + C(0, 0, 42, '#C97A32') + C(-2, -3, 38, '#E39A4C') + E(-12, -16, 14, 9, '#F2B96F', 'opacity=".8"') + scatter(13, 28, 4, () => E(0, 0, 3.4, 1.9, '#FFF1CF'))) + at(56, 4, 0, scatter(15, 34, 6, fry)) + at(100, -40, 0, dip('#D9402F', 12))),
    'Chicken vegetable stir-fry': () => plate(rice(62, 5) + at(0, 0, 0, blob(46, 3, '#8A4A1E', .25, 'opacity=".35"') + scatter(11, 40, 4, chick) + scatter(5, 40, 9, broc) + scatter(8, 38, 14, i => S('M-9 0Q0 -7 9 0', i % 2 ? '#E5483F' : '#FFB02E', 6)))),
    'Apple and peanut butter': () => plate([...Array(8)].map((_, i) => at(Math.cos(i * .785) * 47, Math.sin(i * .785) * 47, i * 45 + 62, appl(), .92)).join('') + dip('#C98544', 20)),
    'Yogurt and a banana': () => bowl('#FFFFFF', blob(60, 3, '#F6F8FD', .1) + [...Array(7)].map((_, i) => at(Math.cos(i * .6 + 2.2) * 40, Math.sin(i * .6 + 2.2) * 40, i * 20, ban(), 1.25)).join('') + S('M10 26Q22 12 34 24T50 8', '#E9A23B', 4.5)),
    'Cheese and crackers': () => board(at(-72, -14, -8, crack(), 1.2) + at(-38, 10, 10, crack(), 1.2) + at(-78, 28, 6, crack(), 1.2) + at(30, 2, 0, scatter(10, 36, 5, cube), 1.15) + at(94, -22, 0, C(0, 0, 9, '#7A3E78') + C(-12, 10, 9, '#8F4E8C') + C(4, 16, 9, '#7A3E78') + C(-3, -3, 3, '#B983B6'))),
    'Trail mix': () => bowl('#E9D7BA', scatter(48, 60, 7, nut), '#E08A2E'),
    'Banana smoothie': () => at(-24, 14, 0, glass('#FBE3A0', '#FFF2CC')) + at(46, 40, 0, ban(), 1.5) + at(76, 52, 0, ban(), 1.5) + at(66, 14, 0, ban(), 1.3),
    'Plain toast with honey': () => plate(at(0, 2, -6, toast(blob(22, 5, '#F2A72E', .3, 'opacity=".85"') + E(-7, -9, 6, 3, '#FFE08A')), 1.3)),
    'Soup and crackers': () => at(-26, 0, 0, bowl('#DE5A36', C(0, 0, 60, '#EC7550', 'opacity=".6"') + S('M-26 0A26 26 0 1 1 0 26A15 15 0 1 1 8 -2', '#FFE9D6', 5) + scatter(6, 40, 3, () => E(0, 0, 5, 2.6, '#5DB560')), '#D98A2B')) + at(94, -32, 12, crack(), 1.15) + at(102, 14, -10, crack(), 1.15),
    'Chicken noodle soup': () => soup(4) + at(108, -26, 14, toast(), .7),
    'One egg on toast': () => plate(at(0, 2, -6, toast(blob(25, 8, '#FFFFFF', .25) + C(0, 0, 11, '#F7A81B') + C(-3, -3, 4, '#FFD166')), 1.3)),
    'A few crackers': () => plate(at(-26, -16, -12, crack(), 1.3) + at(20, -20, 14, crack(), 1.3) + at(-6, 26, 4, crack(), 1.3)),
    'Applesauce': () => bowl('#F3DC9B', C(0, 0, 58, '#F8E7B4', 'opacity=".7"') + scatter(16, 48, 3, i => blob(5, i + 1, '#E7C878', .5)) + scatter(26, 40, 9, () => C(0, 0, 1.4, '#A8632B')) + S('M-34 -8Q-14 -26 8 -12T38 -14', '#FFF4D2', 6), '#C6403F')
  };
  /* extra pieces for the high-protein menu */
  const many = (c, r, seed, f, k = 1, sq = 1) => at(0, 0, 0, scatter(c, r, seed, f, sq), k);
  const beef = (c, w = 14) => slices(c, w, ['#5E3023', '#C4625A']), bsl = slices(4, 14, ['#A8431F', '#E58B4E']);
  const strip = i => S('M-13 3Q0 -7 13 3', ['#E5483F', '#FFB02E', '#5DB560'][i % 3], 6), beefbit = () => R(-10, -6, 20, 12, 5, '#6B3626') + R(-8, -4, 14, 5, 2.5, '#A65A44');
  const mince = i => blob(6, i + 2, i % 2 ? '#7A4029' : '#935238', .5), bean = i => E(0, 0, 6.5, 4.4, i % 2 ? '#5A2530' : '#733340') + E(-2, -1.4, 2, 1, '#B07A80'), kern = () => C(0, 0, 4.4, '#FFCB3D') + C(-1, -1, 1.6, '#FFE68F');
  const shr = () => S('M-10 5A11 11 0 1 1 7 9', '#EE7A58', 9) + S('M-10 5A11 11 0 1 1 7 9', '#FFAE90', 5) + D('M4 8L14 10L10 17Z', '#EE7A58') + S('M-7 -4L-3 -2M1 -8L1 -4', '#EE7A58', 1.8);
  const ball = () => C(0, 1, 14, '#6B3A22') + C(0, 0, 13, '#94532F') + E(-4, -5, 5, 3, '#BC7A50', 'opacity=".8"');
  const hb = () => E(0, 0, 17, 14, '#E4E9F3') + E(0, 0, 15.5, 12.5, '#fff') + C(2, 0, 7.5, '#F7A81B') + C(0, -2, 2.6, '#FFD166'), fried = s => blob(23, s, '#FFFFFF', .28, 'stroke="#E1E7F2" stroke-width="1.5"') + C(0, 0, 9.5, '#F7A81B') + C(-3, -3, 3.4, '#FFD98A');
  const cuke = () => C(0, 0, 11, '#3C8D45') + C(0, 0, 9.4, '#D6F0C2') + [0, 72, 144, 216, 288].map(a => at(0, 0, a, E(0, -4.6, 1, 2, '#A9D494'))).join('');
  const avo = () => D('M-18 6A20 20 0 0 1 18 6Q0 -8 -18 6Z', '#4C8A3C') + D('M-15 4A18 18 0 0 1 15 4Q0 -9 -15 4Z', '#CFE59A'), avos = c => [...Array(c)].map((_, i) => at(0, i * 8 - c * 4, 0, avo())).join('');
  const car = () => R(-20, -4.5, 40, 9, 4, '#E2701F') + R(-20, -4.5, 40, 4, 2, '#F79A4B'), coin = () => C(0, 0, 7.5, '#E2701F') + C(0, 0, 5, '#F9A55C');
  const wedge = c => D('M-24 4Q0 -20 24 4Q0 12 -24 4Z', c[0]) + D('M-20 2Q0 -14 20 2Q0 6 -20 2Z', c[1]), sweet = ['#C45A1E', '#F28C3F'], spin = i => blob(11, i + 3, i % 2 ? '#2F7D3E' : '#4A9E50', .55) + S('M-6 0H6', '#9BD089', 1.4);
  const saus = () => R(-30, -9, 60, 18, 9, '#8A3F22') + R(-28, -8, 56, 11, 5.5, '#BA6236') + S('M-16 -6L-10 6M-2 -6L4 6M12 -6L18 6', '#6B2C15', 2.4), sc = () => C(0, 0, 9, '#8A3F22') + C(0, 0, 7, '#D08A5E');
  const bac = () => S('M-32 0Q-24 -8 -16 0T0 0T16 0T32 0', '#A6382F', 11) + S('M-32 0Q-24 -8 -16 0T0 0T16 0T32 0', '#F0A79A', 3.5), lem = () => C(0, 0, 13, '#F7CF3A') + C(0, 0, 10.5, '#FFF0A0') + S('M-8 0H8M0 -8V8M-6 -6L6 6M-6 6L6 -6', '#F7CF3A', 1.6);
  const cob = () => R(-38, -13, 76, 26, 13, '#E9A91F') + [-9, -3, 3, 9].flatMap(y => [...Array(11)].map((_, i) => C(-32 + i * 6.4, y, 3, i % 2 ? '#FFD75E' : '#FFCB3D'))).join('');
  const fil = c => D('M-46 0C-44 -24 24 -28 46 -8C52 4 44 20 24 21C-6 25 -46 22 -46 0Z', c[0]) + D('M-41 -1C-38 -20 22 -23 41 -7C46 3 38 14 22 16C-6 19 -40 17 -41 -1Z', c[1]) + [-24, -8, 8, 24].map(x => S(`M${x} -13Q${x + 7} 0 ${x} 11`, c[2], 2.6)).join('');
  const sal = ['#E8743F', '#FB9C6B', '#FFD3B5'], wf = ['#E0C49A', '#FFF6E4', '#EAD6B2'], ter = ['#9E3E1C', '#D9683A', '#F2A06C'];
  const brst = (c = ['#B06A32', '#DE9C58']) => D('M-44 4C-46 -20 -10 -30 22 -22C46 -16 50 8 34 18C10 30 -42 26 -44 4Z', c[0]) + D('M-39 2C-40 -16 -8 -25 20 -18C41 -12 43 6 30 13C8 23 -38 20 -39 2Z', c[1]) + S('M-24 -12L-14 12M-6 -16L4 12M12 -16L22 8', c[0], 3);
  const cheese = s => blob(24, s, '#FFD66E', .4) + blob(14, s + 2, '#FFE9A8', .5), cott = r => blob(r, 6, '#F7F9FD', .12) + scatter(Math.round(r * .9), r * .85, 4, i => blob(6, i + 1, i % 2 ? '#FFFFFF' : '#E9EEF7', .4)), sauce = (r, s, c = ['#C93A2B', '#DE5440']) => blob(r, s, c[0], .3) + blob(r * .75, s + 3, c[1], .4);
  const almond = () => D('M0 -9C8 -4 7 7 0 9C-7 7 -8 -4 0 -9Z', '#A5662F') + S('M0 -5V5', '#CF9A62', 1.4), pea = () => D('M-19 0Q-12 -9 0 -8T19 0Q12 9 0 8T-19 0Z', '#5DA848') + [-9, 0, 9].map(x => C(x, 0, 4.6, '#8CCB6C')).join('');
  const pita = f => D('M-44 10A44 44 0 0 1 44 10Z', '#C58B4A', 'transform="translate(0 4)"') + at(0, -26, 0, f) + D('M-44 12Q-44 -8 0 -8T44 12Q40 46 0 46T-44 12Z', '#D9A866') + D('M-40 12Q-40 -5 0 -5T40 12Q36 42 0 42T-40 12Z', '#F3D6A2') + [[-16, 12], [8, 22], [20, 8], [-4, 30]].map(p => E(p[0], p[1], 5, 3, '#D9A866')).join('');
  const bun = f => C(0, 6, 47, '#0B1430', 'opacity=".15"') + f + C(0, 0, 41, '#C97A32') + C(-2, -3, 37, '#E39A4C') + E(-12, -16, 14, 9, '#F2B96F', 'opacity=".8"');
  const seeds = scatter(13, 28, 4, () => E(0, 0, 3.4, 1.9, '#FFF1CF')), bagel = C(0, 0, 44, '#B8702F') + C(-1, -2, 40, '#DE9C4F') + many(22, 34, 6, () => E(0, 0, 3, 1.7, '#FFF1CF')) + C(0, 0, 13, '#B8702F') + C(0, 1, 11, '#FFD66E');
  const trio = (a, b, c) => plate(at(-26, -18, -10, a) + at(24, 32, 0, b) + at(36, -32, 0, c)), rb = (items, rim) => bowl('#FFFFFF', rice(62, 6) + items, rim), sandw = (a, b, c, side = '') => at(side ? -26 : 0, 0, 0, plate(sand(fillEdge(a, b, c)), 86)) + side, wr = f => board(at(0, 0, 0, wrap(f), 1.05)), side = x => at(104, -30, 0, x);
  const skew = r => at(0, 0, r, S('M-66 0H66', '#B98A52', 3) + [-44, -22, 0, 22, 44].map((x, i) => at(x, 0, 0, i % 2 ? R(-8, -10, 16, 20, 4, i === 1 ? '#E5483F' : '#5DB560') : chick(), 1.15)).join(''));
  const brocs = at(-10, 4, -14, broc()) + at(14, 0, 12, broc()) + at(2, -14, 0, broc()), pots = many(9, 26, 5, pot), beans5 = [-16, -8, 0, 8, 16].map(x => at(x, 0, 74, R(-24, -3.5, 48, 7, 3.5, x % 16 ? '#4FA85B' : '#6BBE68'))).join(''), salad = (s = 4) => many(16, 56, s, i => blob(17, s + i, ['#5DB560', '#8AD27C', '#4A9E50'][i % 3], .5));
  const half = f => R(-32, -20, 64, 40, 18, '#C2362B') + R(-27, -15, 54, 30, 13, '#E5584A') + at(0, 0, 0, f, .8);
  Object.assign(F, {
    'Greek yogurt parfait': () => bowl('#FFFFFF', blob(60, 7, '#F2F5FC', .1) + at(0, 24, 0, many(30, 30, 8, i => blob(5.5, i + 2, ['#C4853F', '#E0AC63', '#A96A2D'][i % 3], .5), 1, .6)) + at(0, -20, 0, berries(12, 32, 6)), '#1F8F74'),
    'Cottage cheese and fruit bowl': () => bowl('#F1F4FA', cott(56) + at(22, 10, 0, berries(11, 28, 3)) + S('M-40 -8Q-26 -24 -12 -10T16 -26', '#E9A23B', 4.5), '#D9684F'),
    'Turkey bacon and egg muffin': () => plate(at(-16, 2, 0, at(4, 12, -8, bac(), 1.4) + at(2, 6, 0, R(-38, -38, 76, 76, 6, '#FFC94D')) + at(0, 0, 0, blob(42, 3, '#FFFFFF', .12)) + C(-4, -6, 36, '#C08A4C') + C(-5, -7, 32, '#EBC48A') + many(10, 24, 3, () => C(0, 0, 2.6, '#C99A5E')).replace('translate(0 0)', 'translate(-5 -7)')) + at(52, -20, 60, bac(), .8) + at(60, 6, 66, bac(), .8)),
    'Steak and eggs': () => plate(at(-32, -8, -10, beef(5)) + at(32, -26, 0, fried(4)) + at(30, 24, 30, fried(7))),
    'Bean and egg burrito': () => wr(egg(17, 4) + many(5, 14, 3, bean)),
    'Almond yogurt oatmeal': () => bowl('#EBD9BA', scatter(46, 62, 5, i => E(0, 0, 5, 3, i % 2 ? '#D9BF93' : '#F7EBD3')) + at(-20, -16, 0, blob(24, 3, '#FFFFFF', .25)) + at(24, -14, 0, many(8, 24, 5, almond)) + [0, 1, 2, 3].map(i => at(-34 + i * 20, 32 - Math.abs(i - 1.5) * 5, i * 30, ban(), 1.1)).join('')),
    'Chicken sausage and eggs': () => plate(at(-20, -26, -12, saus()) + at(-16, -2, -8, saus()) + at(24, 32, 0, egg(27, 5)) + at(46, -30, 18, toast(), .55)),
    'Spinach egg muffins': () => plate([[-30, -22], [26, -24], [-2, 28]].map((p, i) => at(p[0], p[1], i * 40, C(0, 3, 26, '#C98A2B') + C(0, 0, 25, '#F2B92F') + C(0, 0, 21, '#FFD75E') + many(5, 14, i + 3, spin, .8) + many(4, 15, i + 8, () => R(-3, -3, 6, 6, 2, '#E5483F')))).join('')),
    'Cottage cheese pancakes': () => plate([[-26, -18], [24, -16], [0, 24]].map((p, i) => at(p[0], p[1], 0, C(0, 4, 31, '#A8682B') + C(0, 0, 30, '#EDB96C') + C(0, 0, 24, '#D9984A'))).join('') + at(0, -2, 0, blob(17, 4, '#FFFFFF', .3)) + at(2, -4, 0, berries(5, 16, 3))),
    'Avocado toast with two eggs': () => plate(at(-32, 0, -8, toast(blob(27, 5, '#A9CC66', .15) + at(0, -2, 0, fried(4), .85))) + at(34, 4, 8, toast(blob(27, 6, '#A9CC66', .15) + at(0, -2, 0, fried(9), .85)))),
    'Turkey breakfast tacos': () => board(at(-50, 6, -6, at(0, -22, 0, egg(20, 4)) + taco(3), 1.2) + at(48, 6, 6, at(0, -22, 0, egg(20, 8)) + taco(7), 1.2)),
    'Egg and cheese bagel': () => plate(at(0, 6, 0, at(4, 8, 0, R(-42, -42, 84, 84, 8, '#FFC94D')) + blob(50, 4, '#FFE27A', .15) + bagel, 1.1)),
    'Peanut butter smoothie': () => at(-24, 14, 0, glass('#D7AE78', '#EED3AA')) + at(62, -10, 0, dip('#C98544', 20)) + at(48, 46, 0, ban(), 1.5) + at(78, 52, 0, ban(), 1.5),
    'Breakfast potato skillet': () => R(74, -11, 74, 22, 11, '#1B2540') + C(0, 7, 86, '#0B1430', 'opacity=".18"') + C(0, 0, 84, '#26314F') + C(0, 0, 74, '#36446B') + many(16, 58, 5, pot) + many(6, 50, 9, sc, 1.1) + many(7, 52, 13, strip) + at(-20, -12, 0, fried(4)) + at(26, 18, 0, fried(8)),
    'Chicken burrito bowl': () => rb(at(-26, -22, 0, many(9, 26, 4, chick)) + at(30, -26, 0, many(16, 24, 7, kern)) + at(-24, 30, 0, many(14, 24, 3, bean)) + at(30, 24, 0, sauce(22, 4) + many(6, 14, 2, () => R(-2, -2, 5, 4, 1, '#69BE62'))), '#D9684F'),
    'Turkey and hummus pita': () => plate(at(-32, 6, -10, pita(lett(3, 22) + at(-16, 4, 0, cuke()) + at(16, 4, 0, C(0, 0, 13, '#F0B7A0'))), .95) + at(38, 8, 10, pita(lett(6, 22) + at(14, 4, 0, cuke()) + at(-14, 4, 0, C(0, 0, 13, '#F0B7A0'))), .95)) + side(dip('#E3C38C', 20)),
    'Chicken Caesar wrap': () => wr(lett(5, 19) + chick() + R(-8, 8, 16, 4, 2, '#FFF3CF')),
    'Steak rice bowl': () => rb(at(-20, -8, 4, beef(5, 13)) + at(30, 6, 0, many(11, 28, 5, strip, 1.1))),
    'Tuna melt': () => sandw('#FFB23E', '#E8C6AE', '#FFD45E', side(dip('#D9402F', 16))),
    'Turkey sandwich and lentil soup': () => at(-62, 0, 0, bowl('#A8642E', many(40, 58, 4, i => E(0, 0, 5, 3.6, i % 2 ? '#C98544' : '#8A4A1E')) + many(6, 44, 9, coin, .8)), .86) + at(74, 4, 0, plate(at(0, 0, 0, sand(fillEdge('#5DB560', '#F0B7A0', '#FFC94D')), .8), 70)),
    'Chicken pesto pasta': () => bowl('#E3EDC4', scatter(28, 60, 3, i => R(-10, -4, 20, 8, 3, i % 2 ? '#BFD074' : '#A3BC54') + S('M-6 0H6', '#7E9A38', 1.2)) + many(8, 48, 9, chick) + at(0, 0, 0, many(6, 50, 12, () => at(0, 0, 0, tom(), .75))), '#3E9C78'),
    'Egg salad sandwich': () => sandw('#5DB560', '#FFE27A', '#FFF6D6', side(at(0, 0, 0, C(0, 0, 28, '#fff') + at(-6, -8, 10, hb(), .7) + at(6, 10, -14, hb(), .7)))),
    'Greek chicken salad': () => bowl('#CDEBC0', salad(4) + many(8, 50, 5, chick) + many(6, 48, 11, cuke, 1) + many(5, 52, 17, tom, 1) + many(8, 46, 23, () => R(-5, -5, 10, 10, 2, '#FFFFFF')), '#2F5FC4'),
    'Roast beef sandwich': () => sandw('#5DB560', '#B4524C', '#FFC94D'),
    'Shrimp rice bowl': () => rb(at(-12, -10, 0, many(8, 38, 4, shr)) + at(26, 30, 0, many(16, 24, 8, i => i % 2 ? coin() : C(0, 0, 4.5, '#69BE62'), .9)), '#D9684F'),
    'Chicken quesadilla': () => board([0, 1, 2].map(i => at(-6, 58, -46 + i * 46, D('M0 0L-30 -84A90 90 0 0 1 30 -84Z', '#D99A48') + D('M0 -6L-25 -80A86 86 0 0 1 25 -80Z', '#F6D79C') + [[-8, -56], [10, -66], [2, -34]].map(p => E(p[0], p[1], 6, 4, '#C98544')).join('') + S('M-29 -85A90 90 0 0 0 29 -85', '#FFB23E', 5) + at(-10, -88, 0, chick(), .7) + at(12, -88, 20, chick(), .7), .9)).join('') + at(94, 32, 0, dip('#D9402F', 17))),
    'Turkey burger': () => plate(at(0, 0, 0, bun(blob(53, 5, '#69BE62', .25) + C(5, 5, 45, '#D93A35') + C(3, 4, 43, '#94532F')) + seeds, 1.1)) + side(at(0, 0, 0, C(0, 0, 25, '#fff') + many(5, 13, 3, i => at(0, 0, 0, i % 2 ? tom() : cuke(), .75)))),
    'Chicken noodles': () => bowl('#F3DDAA', noodles(4) + many(8, 48, 5, chick) + many(5, 46, 9, broc, .85) + many(7, 44, 15, strip), '#C6403F'),
    'Beef and bean burrito': () => wr(many(9, 15, 4, i => i % 3 ? mince(i) : bean(i)) + R(-12, 8, 24, 5, 2, '#FFC94D')),
    'BBQ chicken wrap': () => wr(C(0, 0, 17, '#A8431F') + at(-4, -4, 0, chick(), .9) + many(6, 14, 3, kern)),
    'Cobb salad': () => bowl('#CDEBC0', salad(6) + [-36, -12, 12, 36].map((y, i) => at(0, y, 0, [-34, -12, 12, 34].map(x => at(x * (i % 3 ? 1.15 : .85), 0, x, [chick(), hb(), cuke(), at(0, 0, -x, avo(), .75)][i], i === 1 ? .85 : 1)).join(''))).join('') + at(0, 1, 0, bac(), .9), '#7A5BC4'),
    'Turkey club': () => sandw('#5DB560', '#F0B7A0', '#C2362B', side(C(0, 0, 26, '#fff') + at(0, -8, -14, bac(), .55) + at(2, 8, -14, bac(), .55))),
    'Salmon rice bowl': () => rb(at(-14, -18, -8, fil(sal), .95) + at(-26, 32, 0, at(-10, 0, 0, cuke()) + at(6, 4, 0, cuke()) + at(22, 6, 0, cuke())) + at(38, 18, 70, avos(4)), '#1F8F74'),
    'Meatball sub': () => board(at(0, 0, -6, R(-92, -28, 184, 62, 30, '#B8702F') + R(-88, -28, 176, 52, 26, '#E0A558') + R(-78, -16, 156, 32, 16, '#C93A2B') + [-56, -28, 0, 28, 56].map(x => at(x, 0, x, ball(), 1.15)).join('') + S('M-70 -4Q-50 -14 -34 -2T0 -4T34 0T70 -6', '#FFD66E', 6))),
    'Chicken and bean soup': () => bowl('#E9A24A', C(0, 0, 62, '#F2B86B', 'opacity=".6"') + many(8, 48, 4, chick) + many(12, 52, 9, bean) + many(8, 50, 15, coin) + many(6, 46, 21, spin, .7)) + at(108, -26, 14, toast(), .7),
    'Beef chili': () => bowl('#9E3322', C(0, 0, 60, '#B5432E', 'opacity=".7"') + many(24, 58, 4, mince) + many(16, 54, 9, bean) + many(6, 48, 15, strip, .9) + at(0, 0, 0, blob(17, 3, '#FFFFFF', .3)) + at(4, 0, 0, many(5, 9, 5, () => R(-5, -1.5, 10, 3, 1.5, '#5DB560'))), '#E08A2E') + side(crack() + at(6, 38, 14, crack())),
    'Steak, potatoes and green beans': () => trio(beef(5), pots, beans5),
    'Chicken fajitas': () => R(82, -10, 60, 20, 10, '#1B2540') + C(0, 0, 84, '#26314F') + C(0, 0, 74, '#36446B') + many(12, 54, 4, () => slices(1).replace('rotate(12)', 'rotate(12) scale(.62)')) + many(16, 56, 9, strip, 1.1) + many(6, 48, 15, () => S('M-9 0A9 9 0 0 1 9 0', '#F3E3F2', 4)) + at(-112, -34, 0, C(0, 0, 30, '#D9A866') + C(0, 0, 28, '#F6DDAE') + many(5, 20, 3, () => E(0, 0, 4, 3, '#D9A866'))),
    'Turkey meatballs and pasta': () => plate(noodles(6) + sauce(30, 6) + [[-14, -10], [14, -12], [0, 12], [-22, 14], [24, 12]].map(p => at(p[0], p[1], 0, ball())).join('') + many(7, 24, 4, () => R(-4, -1.2, 8, 2.4, 1, '#FFF3CF'))),
    'Lemon chicken and sweet potato': () => trio(brst() + at(18, -14, 0, lem(), .8), at(-8, 0, 20, wedge(sweet)) + at(12, 8, -10, wedge(sweet)) + at(4, -12, 40, wedge(sweet)), brocs),
    'Shrimp fried rice': () => bowl('#F5E2B2', scatter(110, 64, 6, i => R(-3.4, -1.3, 6.8, 2.6, 1.3, i % 3 ? '#FFF3D0' : '#E2C27C')) + many(7, 46, 4, shr) + many(6, 48, 9, i => blob(9, i + 1, '#FFDC68', .5)) + many(18, 58, 15, i => i % 2 ? coin() : C(0, 0, 5, '#69BE62'), .85), '#C6403F'),
    'Beef and broccoli': () => plate(rice(64, 5) + blob(46, 3, '#7A3E1A', .25, 'opacity=".35"') + many(12, 42, 4, beefbit, 1.05) + many(7, 42, 9, broc)),
    'BBQ chicken and corn': () => trio(brst(['#8A3315', '#C95B28']), at(0, 4, -8, cob(), .85), greens(5, 26)),
    'Baked fish tacos': () => board([-68, 6, 78].map((x, i) => at(x, i === 1 ? -4 : 10, i * 8 - 8, at(-6, -20, 0, fil(wf), .55) + taco(i * 4 + 3), 1.12)).join('') + at(104, -46, 0, lem(), .9)),
    'Chicken curry and rice': () => bowl('#E0912A', at(-34, 0, 0, rice(36, 4)) + at(26, 0, 0, blob(40, 4, '#EFA83F', .15) + many(9, 34, 5, chick, 1) + many(6, 34, 11, spin, .8)), '#3E9C78'),
    'Turkey stuffed peppers': () => plate([[-34, -22, -8], [34, -20, 8], [0, 26, 0]].map((p, i) => at(p[0], p[1], p[2], half(many(16, 24, i + 3, q => q % 3 ? mince(q) : R(-4, -1.5, 8, 3, 1.5, '#fff'), 1, .5) + many(6, 22, i + 7, () => R(-7, -1.6, 14, 3.2, 1.5, '#FFD66E'), 1, .5)))).join('')),
    'Teriyaki salmon bowl': () => rb(at(-16, -12, -8, fil(ter)) + at(40, 20, 0, brocs, .9) + at(-14, 38, 0, many(12, 22, 5, () => E(0, 0, 2.6, 1.5, '#D9B679')))),
    'Chicken parmesan': () => plate(at(-20, -14, -10, brst(['#B8702F', '#DE9C4F']) + sauce(28, 4) + cheese(5) + at(0, 0, 0, spin(2), .8)) + at(34, 32, 0, noodles(5), .62)),
    'Beef noodle stir-fry': () => bowl('#E3B96C', noodles(9) + many(10, 48, 5, beefbit) + many(9, 48, 9, strip) + many(6, 46, 15, coin)),
    'Chicken kebabs and pita': () => board(at(-24, -34, -4, skew(0)) + at(-24, -4, -4, skew(0)) + at(-24, 26, -4, skew(0)) + at(82, -22, 0, dip('#E3C38C', 20)) + at(88, 36, 0, C(0, 0, 25, '#D9A866') + C(0, 0, 23, '#F3D6A2'))),
    'Meatloaf and mashed potatoes': () => plate([0, 1, 2].map(i => at(-44 + i * 22, -16 + i * 3, 8, R(-15, -30, 30, 60, 10, '#5E2F1C') + R(-11, -27, 25, 54, 8, '#94532F') + R(-15, -30, 30, 11, 5, '#C2362B'))).join('') + at(34, 26, 0, blob(30, 4, '#F7E5B0', .2) + blob(20, 6, '#FFF3CF', .3) + R(-6, -6, 13, 13, 3, '#FFD04A')) + at(46, -30, 0, many(10, 17, 5, () => C(0, 0, 5, '#69BE62')))),
    'Garlic shrimp pasta': () => plate(noodles(7) + many(7, 38, 4, shr) + many(6, 38, 9, spin) + many(10, 36, 15, () => C(0, 0, 2.4, '#FFF6DC'))),
    'Turkey taco bowl': () => rb(at(-24, -22, 0, many(20, 26, 4, mince)) + at(28, -24, 0, many(6, 18, 7, i => blob(13, i, i % 2 ? '#5DB560' : '#8AD27C', .6))) + at(-26, 28, 0, many(14, 24, 3, bean)) + at(28, 24, 0, many(4, 17, 9, tom, .95)), '#E08A2E'),
    'Roast chicken and carrots': () => plate([[-34, -20, -20], [10, -30, 14]].map(p => at(p[0], p[1], p[2], D('M-28 0C-28 -24 14 -28 26 -10C32 4 18 22 -4 22C-20 22 -28 14 -28 0Z', '#9A4F20') + D('M-24 -1C-23 -20 12 -23 22 -9C26 2 15 16 -4 16C-17 16 -24 11 -24 -1Z', '#D0823C') + E(-6, -8, 9, 5, '#EBB06C', 'opacity=".8"'))).join('') + at(-20, 36, 0, pots, .85) + at(36, 22, 0, [-16, -6, 4, 14].map((x, i) => at(x * .5, x, 24 + i * 6, car())).join(''))),
    'Cheeseburger bowl': () => bowl('#CDEBC0', salad(9) + at(-18, -14, 0, many(22, 32, 4, mince)) + at(30, 20, 0, pots) + at(24, -34, 0, many(3, 14, 3, tom)) + at(-16, -12, 0, many(12, 28, 5, () => R(-8, -1.8, 16, 3.6, 1.8, '#FFC94D'))) + at(-28, 34, 0, many(3, 13, 6, cuke))),
    'White fish, rice and spinach': () => trio(fil(wf) + at(20, -14, 0, lem(), .8), rice(31, 3), many(10, 24, 4, spin)),
    'String cheese and almonds': () => board([-20, 0, 20].map((y, i) => at(-52, y, -5, R(-44, -8, 88, 16, 8, '#E8DDBE') + R(-44, -8, 88, 10, 5, '#FFF9E6') + S('M-30 2H26', '#DCCFA8', 1.5))).join('') + at(62, 0, 0, dip('#F6EAD6', 32) + many(13, 24, 5, almond))),
    'Hard-boiled eggs': () => plate([[-28, -20, 20], [26, -22, -30], [-26, 24, -10], [28, 22, 40]].map(p => at(p[0], p[1], p[2], hb(), 1.5)).join('')),
    'Cottage cheese and berries': () => bowl('#F1F4FA', cott(56) + at(0, 0, 0, berries(14, 34, 5))),
    'Beef jerky and an apple': () => board([-28, -4, 20].map((y, i) => at(-46, y, i * 9 - 12, D('M-46 -8Q-20 -14 0 -8T46 -9L43 9Q20 13 0 8T-45 9Z', '#5B2318') + S('M-34 -1Q-12 -6 8 0T36 -1', '#8E4230', 3))).join('') + at(68, -2, 12, C(0, 5, 30, '#0B1430', 'opacity=".12"') + blob(32, 5, '#D93A40', .12) + E(-10, -10, 9, 6, '#F47A78') + S('M0 -3Q2 -14 10 -17', '#6B4423', 4.5) + E(16, -15, 10, 5, '#5DB560'))),
    'Edamame': () => bowl('#E3F1D5', many(24, 56, 4, pea), '#1F8F74'),
    'Hummus and carrots': () => plate(at(-26, 0, 0, dip('#E3C38C', 32) + S('M-14 0A14 14 0 1 1 0 14A8 8 0 1 1 3 -2', '#F4DFB4', 5) + C(2, 2, 4, '#E2701F')) + at(38, 0, 0, [-34, -20, -6, 8, 22, 36].map((y, i) => at(0, y, i % 2 ? 6 : -5, car(), 1.05)).join(''))),
    'Turkey and cheese roll-ups': () => plate([-34, -11, 12, 35].map((y, i) => at(i % 2 ? 6 : -4, y, -8, R(-46, -10, 92, 20, 10, '#D98F76') + R(-46, -10, 92, 13, 6.5, '#F5C3AE') + E(44, 0, 6, 9, '#FFC94D') + S('M-30 -4H20', '#FBDDCF', 2.5))).join('')),
    'Greek yogurt and honey': () => bowl('#FFFFFF', blob(60, 7, '#F2F5FC', .1) + S('M-36 6Q-20 -26 0 -4T34 -10M-22 26Q0 10 24 24', '#E9A23B', 7) + at(34, 24, 0, many(4, 14, 3, almond)), '#D9A02E'),
    'Tuna and crackers': () => plate(at(-24, 0, 0, dip('#F1D9C4', 30) + many(16, 22, 4, i => blob(7, i + 1, i % 2 ? '#E3BFA2' : '#FBEADB', .5)) + many(5, 16, 9, () => R(-4, -1.5, 8, 3, 1.5, '#5DB560'))) + at(40, -36, 10, crack()) + at(48, 0, -8, crack()) + at(38, 36, 14, crack())),
    'Chocolate milk and a banana': () => at(-28, 14, 0, glass('#8A5636', '#A9714C')) + at(62, 14, -20, D('M-44 -18Q-30 26 14 24Q40 22 46 4Q30 12 10 6Q-22 -4 -34 -24Z', '#E0B028') + D('M-42 -18Q-26 18 14 17Q36 16 44 5Q30 10 10 5Q-22 -5 -34 -23Z', '#FFDD5C') + R(-46, -28, 11, 12, 3, '#7A5A28'))
  });
  /* meat-free meals */
  const tofu = () => R(-10, -9, 20, 18, 3, '#C98F45') + R(-9, -9, 17, 14, 3, '#F7E8C0'), cp = () => C(0, 0, 5.6, '#C99A4E') + C(-1, -1, 4.2, '#EBC884');
  Object.assign(F, {
    'Tofu scramble and potatoes': () => plate(at(-24, -10, 0, many(12, 32, 4, tofu, .85) + many(5, 28, 9, spin, .8) + many(5, 28, 13, strip, .9)) + at(36, 24, 0, pots)),
    'Black bean breakfast bowl': () => rb(at(-22, -14, 0, many(20, 28, 4, bean)) + at(30, -10, 60, avos(4)) + at(4, 36, 0, sauce(18, 4)), '#D9A02E'),
    'Banana and berry bowl': () => bowl('#FFF6E2', [0, 1, 2, 3, 4, 5].map(i => at(-34 + (i % 3) * 24, -14 + Math.floor(i / 3) * 24, i * 30, ban(), 1.2)).join('') + at(26, 14, 0, berries(10, 28, 4)), '#7A5BC4'),
    'Chickpea salad bowl': () => bowl('#CDEBC0', salad(4) + many(26, 50, 7, cp) + many(5, 50, 11, cuke) + many(5, 48, 17, tom), '#D9A02E'),
    'Black bean burrito bowl': () => rb(at(-26, -20, 0, many(18, 26, 3, bean)) + at(28, -26, 0, many(16, 24, 7, kern)) + at(-22, 32, 60, avos(4)) + at(30, 24, 0, sauce(21, 4)), '#7A5BC4'),
    'Veggie hummus pita': () => plate(at(-32, 6, -10, pita(lett(3, 22) + at(-14, 4, 0, cuke()) + at(14, 4, 0, tom())), .95) + at(38, 8, 10, pita(lett(6, 22) + at(14, 4, 0, cuke()) + at(-14, 4, 0, tom())), .95)) + side(dip('#E3C38C', 20)),
    'Lentil soup and toast': () => bowl('#A8642E', many(44, 58, 4, i => E(0, 0, 5, 3.6, i % 2 ? '#C98544' : '#8A4A1E')) + many(9, 48, 9, coin)) + at(108, -26, 14, toast(), .7),
    'Tofu rice bowl': () => rb(at(-20, -12, 0, many(11, 32, 4, tofu)) + at(32, -16, 0, many(6, 22, 8, pea, .8)) + at(12, 36, 0, at(-16, 0, 0, cuke()) + at(2, 4, 0, cuke()) + at(20, 0, 0, cuke())), '#1F8F74'),
    'Bean and corn wrap': () => wr(many(7, 14, 4, bean) + many(6, 14, 8, kern) + S('M-10 10Q0 14 10 9', '#A9CC66', 5)),
    'Loaded sweet potato': () => plate(at(0, 0, -8, D('M-62 2C-60 -30 40 -38 62 -6C66 22 36 36 -10 34C-44 32 -62 22 -62 2Z', '#8A3F22') + D('M-48 2C-44 -20 34 -26 48 -5C50 14 26 24 -8 23C-34 22 -48 14 -48 2Z', '#F28C3F') + many(14, 34, 4, bean, 1, .4) + many(12, 32, 9, kern, 1, .4) + at(4, 0, 0, sauce(9, 3)))),
    'Three bean chili': () => bowl('#9E3322', C(0, 0, 60, '#B5432E', 'opacity=".7"') + many(26, 56, 4, bean) + many(20, 54, 9, cp) + many(7, 48, 15, strip, .9), '#3E9C78'),
    'Tofu stir-fry': () => plate(rice(64, 5) + many(9, 42, 4, tofu) + many(5, 40, 9, broc, .9) + many(6, 42, 13, strip) + many(5, 40, 19, coin)),
    'Chickpea curry': () => bowl('#E0912A', at(-34, 0, 0, rice(36, 4)) + at(26, 0, 0, blob(40, 4, '#EFA83F', .15) + many(18, 34, 5, cp) + many(5, 34, 11, spin, .8)), '#C6403F'),
    'Black bean tacos': () => board([-68, 6, 78].map((x, i) => at(x, i === 1 ? -4 : 10, i * 8 - 8, at(0, -24, 0, lett(i + 2, 18) + many(9, 20, i + 4, bean, 1, .4) + at(12, 0, 20, avo(), .6)) + D('M-32 14A32 34 0 0 1 32 14Z', '#D99A48') + D('M-28 12A28 29 0 0 1 28 12Z', '#F3C878'), 1.12)).join('')),
    'Spinach tomato pasta': () => plate(noodles(7) + many(6, 38, 9, spin) + many(6, 38, 4, tom, .85) + many(10, 38, 15, cp, .9)),
    'Bean stuffed peppers': () => plate([[-34, -22, -8], [34, -20, 8], [0, 26, 0]].map((p, i) => at(p[0], p[1], p[2], half(many(9, 24, i + 3, bean, 1, .5) + many(8, 22, i + 7, kern, 1, .5)))).join('')),
    'Sweet potato and bean bowl': () => rb(at(-26, -18, 20, wedge(sweet)) + at(-20, -4, -6, wedge(sweet)) + at(-26, 12, 14, wedge(sweet)) + at(30, -20, 0, many(16, 24, 4, bean)) + at(28, 28, 60, avos(4)), '#D9684F'),
    'Fruit bowl': () => bowl('#FFF6E2', [0, 1, 2, 3, 4].map(i => at(Math.cos(i * 1.26) * 38, Math.sin(i * 1.26) * 38, i * 72, i % 2 ? ban() : appl(), i % 2 ? 1.3 : .9)).join('') + berries(12, 26, 4), '#D9684F'),
    'Crispy chickpeas': () => bowl('#F6EAD6', many(60, 54, 4, cp, 1), '#1F8F74'),
    'Carrots and cucumber sticks': () => board(at(-50, 0, 0, [-28, -14, 0, 14, 28].map((y, i) => at(0, y, i % 2 ? 4 : -4, car(), 1.3)).join('')) + at(48, 0, 0, [[-22, -16], [4, -18], [28, -12], [-16, 12], [10, 12], [32, 16]].map(p => at(p[0], p[1], 0, cuke(), 1.15)).join('')))
  });
  const TINT = { breakfast: ['#FFE3AE', '#FFC978'], lunch: ['#C9E7D3', '#93CFAF'], snack: ['#DAD4F7', '#B5AAEC'], dinner: ['#C3D6F7', '#8FB1EC'] };
  let uid = 0;
  function draw(name, slot) {
    const f = F[name]; if (!f) return ''; const t = TINT[slot] || TINT.dinner, id = 'fg' + (++uid);
    return `<svg class="food" viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x2="1" y2="1"><stop stop-color="${t[0]}"/><stop offset="1" stop-color="${t[1]}"/></linearGradient></defs><rect width="360" height="200" fill="url(#${id})"/><g transform="translate(180 98)">${f()}</g></svg>`;
  }
  root.Food = { draw, names: Object.keys(F) };
  if (typeof module !== 'undefined') module.exports = root.Food;
})(typeof window !== 'undefined' ? window : globalThis);
