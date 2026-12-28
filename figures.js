/* Exercise figures: a jointed side-view person, posed by where hands, feet, hips and shoulders go.
   Each move has two poses (a, b); knees and elbows are solved so limbs keep their length, then the pose loops. */
(function (root) {
  const ARM = [27, 26], LEG = [38, 38];
  const P = (h, s, hand, foot, o) => ({ h, s, hand, foot, ...o });
  const FWD = [1, -.3], DOWN = [0, 1], UP = [0, -1], BACK = [-1, .3];
  const M = {
    'chair-squat': { a: P([150, 90], [152, 38], [204, 44], [150, 165]), b: P([118, 128], [144, 83], [196, 86], [150, 165]), eq: 'chair:84' },
    goblet: { a: P([150, 90], [152, 38], [172, 60], [150, 165]), b: P([118, 128], [144, 83], [164, 104], [150, 165]), hold: 'db' },
    'incline-push': { a: P([134, 111], [170, 74], [208, 107], [80, 158]), b: P([144, 122], [187, 93], [208, 107], [80, 158]), toe: 55, e: BACK, eq: 'desk' },
    'knee-push': { a: P([142, 143], [185, 115], [187, 167], [80, 145]), b: P([147, 154], [198, 143], [187, 167], [82, 143]), k: DOWN, e: [-1, -.4], toe: 200 },
    bridge: { a: P([147, 160], [95, 160], [146, 168], [190, 165]), b: P([141, 136], [95, 160], [146, 168], [190, 165]), k: UP, e: DOWN, hd: [-1, 0] },
    'bag-row': { a: P([128, 98], [175, 76], [177, 128], [140, 165], { hand2: [203, 122] }), b: P([128, 98], [175, 76], [152, 100], [140, 165], { hand2: [203, 122] }), e: [-1, -1], hold: 'bag', eq: 'chair:190' },
    plank: { a: P([154, 147], [205, 139], [230, 167], [80, 158]), b: P([154, 143], [205, 138], [230, 167], [80, 158]), e: [-.6, 1], toe: 60 },
    'side-plank': { a: P([154, 151], [205, 140], [224, 167], [80, 162], { hand2: [207, 88] }), b: P([154, 146], [205, 139], [224, 167], [80, 162], { hand2: [207, 87] }), e: [-.6, 1], toe: 20, front2: true },
    'rev-lunge': { a: P([160, 90], [160, 38], [168, 88], [160, 165], { foot2: [156, 165] }), b: P([150, 125], [152, 73], [160, 122], [182, 165], { foot2: [98, 160] }), e: BACK, k2: DOWN },
    'split-squat': { a: P([148, 100], [149, 48], [150, 100], [182, 165], { foot2: [105, 160] }), b: P([146, 128], [147, 76], [148, 128], [182, 165], { foot2: [105, 160] }), e: BACK, k2: DOWN, hold: 'db' },
    'bag-deadlift': { a: P([150, 90], [152, 38], [162, 88], [150, 165]), b: P([126, 97], [174, 77], [174, 129], [150, 165]), e: BACK, hold: 'bag' },
    'db-rdl': { a: P([150, 90], [152, 38], [162, 88], [150, 165]), b: P([126, 97], [174, 77], [174, 129], [150, 165]), e: BACK, hold: 'db' },
    superman: { a: P([140, 162], [192, 160], [244, 165], [65, 164]), b: P([140, 162], [190, 146], [238, 126], [68, 140]), k: UP, e: UP, toe: 180 },
    deadbug: { a: P([152, 160], [100, 158], [103, 106], [196, 122], { hand2: [97, 106], foot2: [190, 122] }), b: P([152, 160], [100, 158], [103, 106], [225, 150], { hand2: [49, 144], foot2: [190, 122] }), k: [-1, -1], toe: -80 },
    'step-up': { a: P([158, 91], [167, 40], [186, 82], [196, 143], { foot2: [150, 165] }), b: P([194, 69], [195, 17], [204, 66], [196, 143], { foot2: [190, 143] }), e: BACK, eq: 'step' },
    'wall-sit': { a: P([132, 130], [132, 78], [162, 122], [170, 165]), b: P([132, 129], [132, 77], [162, 121], [170, 165]), e: BACK, eq: 'wall' },
    'db-bench': { a: P([157, 121], [105, 120], [108, 98], [196, 165]), b: P([157, 121], [105, 120], [107, 68], [196, 165]), e: [.2, 1], hold: 'db', eq: 'bench' },
    'cable-row': { a: P([120, 128], [126, 76], [176, 92], [190, 140]), b: P([120, 128], [116, 76], [142, 98], [190, 140]), e: [-.5, 1], toe: -80, eq: 'low', cable: [262, 96] },
    'leg-curl': { a: P([120, 122], [108, 71], [124, 118], [193, 124]), b: P([120, 122], [108, 71], [124, 118], [150, 156]), e: BACK, eq: 'seat:98', pad: true },
    'leg-press': { a: P([130, 145], [92, 110], [122, 152], [172, 112]), b: P([130, 145], [92, 110], [122, 152], [193, 105]), k: [-.6, -1], e: DOWN, toe: -70, eq: 'recline', plate: true },
    pulldown: { a: P([150, 125], [150, 73], [170, 25], [186, 165]), b: P([150, 125], [146, 73], [168, 64], [186, 165]), e: [-.4, 1], eq: 'stool', bar: true },
    'db-press': { a: P([150, 125], [148, 73], [160, 54], [186, 165]), b: P([150, 125], [148, 73], [153, 21], [186, 165]), e: [.4, 1], hold: 'db', eq: 'seat:128' },
    'chest-press': { a: P([130, 125], [126, 73], [148, 82], [166, 165]), b: P([130, 125], [126, 73], [177, 79], [166, 165]), e: [-.6, 1], eq: 'seat:106', handle: true },
    'chest-row': { a: P([125, 108], [162, 71], [166, 123], [97, 162]), b: P([125, 108], [162, 71], [146, 99], [97, 162]), e: [-1, -.6], toe: 40, hold: 'db', eq: 'incline' },
    'back-ext': { a: P([150, 110], [180, 152], [164, 140], [95, 158]), b: P([150, 110], [189, 76], [178, 98], [95, 158]), e: DOWN, eq: 'roman' },
    carry: { a: P([158, 92], [160, 40], [162, 92], [183, 164], { foot2: [136, 162] }), b: P([158, 92], [160, 40], [162, 92], [136, 162], { foot2: [183, 164] }), e: BACK, hold: 'db' },
    warmup: { a: P([158, 91], [159, 39], [182, 72], [182, 132], { hand2: [138, 78], foot2: [157, 165] }), b: P([158, 91], [159, 39], [138, 78], [157, 165], { hand2: [182, 72], foot2: [182, 132] }), e: [-.6, 1] },
    cooldown: { a: P([130, 160], [134, 108], [184, 124], [204, 160]), b: P([130, 160], [163, 120], [203, 150], [204, 160]), k: UP, e: DOWN, toe: -80 }
  };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  function joint(o, e, [l1, l2], dir) {
    let dx = e[0] - o[0], dy = e[1] - o[1], d = Math.hypot(dx, dy) || 1; const m = l1 + l2 - .2;
    if (d > m) { dx *= m / d; dy *= m / d; d = m; }
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), ux = dx / d, uy = dy / d;
    const c = [[o[0] + ux * a - uy * h, o[1] + uy * a + ux * h], [o[0] + ux * a + uy * h, o[1] + uy * a - ux * h]];
    const q = c.map(p => (p[0] - o[0]) * dir[0] + (p[1] - o[1]) * dir[1]);
    return [c[q[0] > q[1] ? 0 : 1], [o[0] + dx, o[1] + dy]];
  }
  const r = n => Math.round(n * 10) / 10, path = p => 'M' + p.map(x => r(x[0]) + ' ' + r(x[1])).join('L');
  function pose(m, t) {
    const g = (k, off) => { const A = m.a[k] || [m.a[k.slice(0, -1)][0] + off, m.a[k.slice(0, -1)][1]], B = m.b[k] || [m.b[k.slice(0, -1)][0] + off, m.b[k.slice(0, -1)][1]]; return mix(A, B, t); };
    const h = mix(m.a.h, m.b.h, t), s0 = mix(m.a.s, m.b.s, t), L = Math.hypot(s0[0] - h[0], s0[1] - h[1]) || 1, u = [(s0[0] - h[0]) / L, (s0[1] - h[1]) / L], s = [h[0] + u[0] * 52, h[1] + u[1] * 52], v = m.hd || u;
    const arm = (to, d) => { const [j, e] = joint(s, to, ARM, d); return [s, j, e]; }, leg = (to, d) => { const [j, e] = joint(h, to, LEG, d); return [h, j, e]; };
    const e = m.e || BACK, k = m.k || FWD, toe = (m.toe ?? 4) * Math.PI / 180;
    const n = arm(m.a.hand && mix(m.a.hand, m.b.hand, t), e), f = arm(g('hand2', -5), m.front2 ? UP : e), nl = leg(mix(m.a.foot, m.b.foot, t), k), fl = leg(g('foot2', -7), m.k2 || k);
    const ft = l => [l[2], [l[2][0] + 13 * Math.cos(toe), l[2][1] + 13 * Math.sin(toe)]];
    return { n, f, nl, fl, nf: ft(nl), ff: ft(fl), torso: [h, [s[0] - u[0] * 3, s[1] - u[1] * 3]], neck: [s, [s[0] + v[0] * 12, s[1] + v[1] * 12]], head: [s[0] + v[0] * 23, s[1] + v[1] * 23], short: [h, mix(nl[0], nl[1], .62)], short2: [h, mix(fl[0], fl[1], .62)], sleeve: [s, mix(n[0], n[1], .55)] };
  }
  const E = '#FFC24B', G = '#C7D6F5';
  const ln = (d, w = 6, c = G) => `<path d="${d}" stroke="${c}" stroke-width="${w}"/>`;
  function gear(q) {
    if (!q) return ''; const [n, x] = q.split(':'), X = +x;
    return ({ chair: () => ln(`M${X} 140H${X + 40}M${X + 4} 140V170M${X + 36} 140V170`) + ln(`M${X} 140V96`), desk: () => ln('M200 112H262M250 112V170'), step: () => `<rect x="176" y="150" width="62" height="21" rx="4" fill="${G}" stroke="none"/>`, wall: () => `<rect x="106" y="-10" width="12" height="181" rx="4" fill="${G}" stroke="none"/>`,
      bench: () => ln('M76 136H176', 9) + ln('M92 138V170M162 138V170'), low: () => ln('M96 143H146', 9) + ln('M120 145V170M198 122V160') + ln('M262 170V60', 8), seat: () => ln(`M${X} 138H${X + 44}`, 9) + ln(`M${X - 4} 136V72`, 7) + ln(`M${X + 20} 140V170`), stool: () => ln('M130 139H172', 9) + ln('M151 141V170'),
      recline: () => ln('M74 112L116 156H146', 9) + ln('M120 160V170'), incline: () => ln('M136 122L180 78', 9) + ln('M152 108V170M130 170H174'), roman: () => ln('M146 126L168 118', 11) + ln('M150 128V170M84 170H170M90 166V148') })[n]();
  }
  function draw(id) {
    const m = M[id]; if (!m) return '';
    const T = [0, 0, .15, .5, .85, 1, 1, .85, .5, .15, 0], fr = T.map(t => pose(m, t)), dur = /plank|wall-sit/.test(id) ? 4 : 3;
    const an = (at, f) => `<animate attributeName="${at}" dur="${dur}s" repeatCount="indefinite" values="${fr.map(f).join(';')}"/>`;
    const L = (k, w, c) => `<path d="${path(fr[0][k])}" stroke="${c}" stroke-width="${w}">${an('d', p => path(p[k]))}</path>`;
    const mv = (get, inner) => `<g>${`<animateTransform attributeName="transform" type="translate" dur="${dur}s" repeatCount="indefinite" values="${fr.map(p => get(p).map(r).join(' ')).join(';')}"/>`}${inner}</g>`.replace('<g>', `<g transform="translate(${get(fr[0]).map(r).join(' ')})">`);
    const skin = '#FFFFFF', far = '#A9BFEE', shirt = '#16234F', shade = '#0F1A3D';
    const db = `<path d="M-9 0H9" stroke="${E}" stroke-width="5"/><path d="M-9 -7V7M9 -7V7" stroke="${E}" stroke-width="7"/>`, bag = `<rect x="-13" y="0" width="26" height="30" rx="8" fill="${E}" stroke="none"/><path d="M-6 0a6 6 0 0 1 12 0" stroke="${E}" stroke-width="4"/><path d="M-6 16H6" stroke="#B37A12" stroke-width="3"/>`;
    const H = p => p.n[2], line = (f, w) => `<path d="${f(fr[0])}" stroke="${E}" stroke-width="${w}">${an('d', f)}</path>`;
    return `<svg class="fig" viewBox="30 -26 260 204" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M44 174H276" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>${gear(m.eq)}
      ${m.cable ? line(p => path([H(p), m.cable]), 3) : ''}${m.bar ? line(p => path([[H(p)[0], -24], H(p)]), 3) : ''}
      ${L('f', 11, far)}${L('fl', 14, far)}${L('ff', 9, far)}${L('short2', 18, shade)}${L('neck', 10, skin)}
      ${L('nl', 14, skin)}${L('nf', 9, E)}${L('torso', 24, shirt)}${L('short', 19, shade)}
      ${mv(p => p.head, `<circle r="13" fill="${skin}" stroke="none"/>`)}
      ${m.hold ? mv(H, m.hold === 'db' ? db : bag) : ''}${L('n', 11, skin)}${L('sleeve', 14, shirt)}
      ${m.bar ? mv(H, `<path d="M-22 0H22" stroke="${E}" stroke-width="6"/>`) : ''}${m.handle ? mv(H, `<path d="M0 -12V12" stroke="${E}" stroke-width="7"/>`) : ''}
      ${m.pad ? mv(p => p.nl[2], `<circle cy="9" r="8" fill="${E}" stroke="none"/>`) : ''}${m.plate ? mv(p => p.nf[0], `<path d="M4 -26L22 24" stroke="${E}" stroke-width="8"/>`) : ''}</g></svg>`;
  }
  root.Figures = { draw, ids: Object.keys(M) };
  if (typeof module !== 'undefined') module.exports = root.Figures;
})(typeof window !== 'undefined' ? window : globalThis);
