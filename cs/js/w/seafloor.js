/* 技術：海の底の地図を、音で作る */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick, rng, arrow } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const rad = d => d * Math.PI / 180;

  /* 1. 山の重さで、海の表面がもり上がる。円すいの山を細かく分けて足し合わせる（地殻のしずみこみは入れない） */
  function bump(H, a, D) { const G = 6.674e-11, dr = 1800, n = 60; let S = 0; for (let i = 0; i < n; i++) { const r = (i + .5) / n * a, hh = H * (1 - r / a), z = D - hh / 2; S += hh * 2 * Math.PI * r * (a / n) / Math.sqrt(r * r + z * z); } return G * dr / 9.8 * S; }
  window.CS.add('sbsat', (el, t, api) => {
    let H = 2000, W = 30, u = false; const D = 4000, view = h('div');
    function draw() {
      const N = bump(H, W * 500, D), g = svg(480, 230, { 'data-fit': 1, 'aria-label': t('aria') }), X = km => 240 + km * 5, base = 208, sea = 66, up = Math.min(34, N * 100 * .16), d = [];
      const wide = Math.hypot(W / 2, 4); for (let k = -42; k <= 42; k += 2) d.push((k > -42 ? 'L' : 'M') + X(k) + ',' + (sea - up / (1 + (k / wide) ** 2)).toFixed(1));
      g.append(s('path', { d: d.join(' ') + ` L${X(42)},${base} L${X(-42)},${base} Z`, class: 'bxa' }), path(`M${X(-42)},${base} L${X(-W / 2)},${base} L240,${base - H / 4000 * 142} L${X(W / 2)},${base} L${X(42)},${base}`, 'ln', { 'stroke-width': 3 }), line(X(-42), sea, X(42), sea, 'ln dash'), txt(X(-41), base - 8, t('soko'), 's'), txt(X(-41), sea + 16, t('umi'), 's'));
      g.append(s('rect', { x: 226, y: 6, width: 28, height: 12, class: 'fs', rx: 2 }), line(204, 12, 222, 12, 'lna'), line(258, 12, 276, 12, 'lna'), line(240, 20, 240, sea - up - 3, 'lna dash'), txt(284, 16, t('eisei'), 's'));
      const cm = N * 100; view.replaceChildren(g, h('p', { class: 's' }, t('kocho')), h('div', { class: 'reads' }, read(t('mori'), t('cm', { n: cm >= 10 ? Math.round(cm) : cm.toFixed(1) }))), h('p', { class: 'msg' }, t(cm < 1 ? 's_no' : cm < 10 ? 's_mid' : 's_yes')));
      if (u && cm >= 100) api.done(0); if (u && cm < 1 && H >= 500) api.done(1);
    }
    el.append(slider(t('takasa'), 100, 3000, 100, H, v => t('m', { n: v.toLocaleString('en-US') }), v => { u = true; H = v; draw(); }).el, slider(t('haba'), 1, 50, 1, W, v => t('km', { n: v }), v => { u = true; W = v; draw(); }).el, view); draw();
  });

  /* 2. 船の通り道と、ぬれる幅 */
  window.CS.add('sbswath', (el, t, api) => {
    const NX = 60, NY = 30, CELL = 1, view = h('div'); let mode = 'one', gap = 6, u = false; /* 1ます = 1km。深さは左が浅く、右が深い */
    const R = rng(41), PK = Array.from({ length: 7 }, () => [R() * NX, R() * NY, 2 + R() * 4, 300 + R() * 1100]);
    const dep = (x, y) => { let z = 200 + 3800 / (1 + Math.exp(-(x - 24) / 5)); for (const [a, b, r, H] of PK) if (a > 20) z -= H * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (2 * r * r)); return Math.max(80, z); };
    const col = z => { const q = Math.min(1, z / 4000); return `hsl(${200 + q * 25},${50 + q * 20}%,${78 - q * 52}%)`; };
    function draw() {
      const g = svg(480, 262, { 'data-fit': 1, 'aria-label': t('aria') }), L = []; for (let y = gap / 2; y < NY; y += gap) L.push(y); let hit = 0;
      const G = s('g', { 'shape-rendering': 'crispEdges' }); for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const z = dep(x + .5, y + .5), half = mode === 'one' ? z / 1000 * .2 : z / 1000 * Math.tan(rad(60)); const see = L.some(q => { const lo = Math.max(y, q - half), hi = Math.min(y + 1, q + half); return hi - lo > (mode === 'one' ? 0 : .45); }); if (mode === 'fan' ? see : false) hit++; else if (mode === 'one' && see) { let c = 0; L.forEach(q => { c += Math.max(0, Math.min(y + 1, q + half) - Math.max(y, q - half)); }); hit += Math.min(1, c); } G.append(s('rect', { x: x * 8, y: y * 8, width: 8.2, height: 8.2, ...(mode === 'fan' && see ? { style: `fill:${col(z)}` } : { class: 'bx', style: 'stroke:none' }) })); if (mode === 'one' && see) L.forEach(q => { const lo = Math.max(y, q - half), hi = Math.min(y + 1, q + half); if (hi > lo) G.append(s('rect', { x: x * 8, y: lo * 8, width: 8.2, height: Math.max(1, (hi - lo) * 8), style: `fill:${col(z)}` })); }); }
      g.append(G); for (const q of L) g.append(line(0, q * 8, 480, q * 8, 'lna dash')); g.append(txt(4, 256, t('asai'), 's'), txt(476, 256, t('fukai'), 'e s'));
      const pc = hit / (NX * NY) * 100, hr = L.length * NX * CELL / 18.5;
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('nure'), t('pc', { n: pc.toFixed(0) })), read(t('jikan'), t('hr', { n: hr.toFixed(0) }))), h('p', { class: 'msg' }, t(mode === 'one' ? 's_one' : pc > 97 ? 's_all' : 's_gap')));
      if (u && mode === 'fan') api.done(0); if (u && mode === 'fan' && pc > 97) api.done(1);
    }
    el.append(pick([['one', t('one')], ['fan', t('fan')]], mode, v => { u = true; mode = v; draw(); }).el, slider(t('kankaku'), 1, 10, 1, gap, v => t('km', { n: v }), v => { u = true; gap = v; draw(); }).el, view); draw();
  });

  /* 3. 送る帯と、聞く帯が、交わった所だけ */
  window.CS.add('sbcross', (el, t, api) => {
    let m = 'tx', n = 16, a = 0, u = false; const view = h('div'), Q = 45, C = 2;
    const P = (k, an, st) => { const q = Math.PI * .5 * 2 * (Math.sin(rad(an)) - Math.sin(rad(st))) / 2, d = Math.sin(q); return Math.abs(d) < 1e-6 ? 1 : (Math.sin(k * q) / (k * d)) ** 2; };
    function draw() {
      const g = svg(480, 270, { 'data-fit': 1, 'aria-label': t('aria') }), G = s('g', { 'shape-rendering': 'crispEdges' }), sz = 5, X = x => 128 + (x + Q) / C * sz, sx = [], sy = []; for (let q = -Q; q <= Q; q += C) { sx.push(P(n, q, a)); sy.push(P(n, q, 0)); }
      let area = 0; sy.forEach((vy, j) => sx.forEach((vx, i) => { const v = m === 'tx' ? vy : m === 'rx' ? vx : vx * vy; if (v > .5) area++; if (v > .02) G.append(s('rect', { x: X(-Q + i * C), y: 14 + j * sz, width: sz + .3, height: sz + .3, class: 'fa', opacity: Math.max(.08, Math.sqrt(v)).toFixed(2) })); }));
      g.append(s('rect', { x: X(-Q), y: 14, width: 46 * sz, height: 46 * sz, class: 'bx', rx: 0 }), G, txt(X(0), 262, t('yoko'), 'm s'), arrow(108, 160, 108, 100, 'ln', 'fk'), txt(100, 134, t('mae'), 'e s'));
      let w = 0; for (let q = 0; q < 60; q += .1) if (P(n, q, 0) < .5) { w = 2 * q; break; }
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('futo'), t('do', { n: w.toFixed(1) })), read(t('ashi'), t('m', { n: (Math.round(4000 * Math.tan(rad(w / 2)) * 2 / 10) * 10).toLocaleString('en-US') }))), h('p', { class: 'msg' }, t('s_' + m)));
      if (u && m === 'both') api.done(0); if (u && m === 'both' && n >= 48) api.done(1); if (u && m === 'both' && Math.abs(a) >= 20) api.done(2);
    }
    el.append(pick([['tx', t('tx')], ['rx', t('rx')], ['both', t('both')]], m, v => { u = true; m = v; draw(); }).el, slider(t('kazu'), 4, 64, 4, n, v => t('ko', { n: v }), v => { u = true; n = v; draw(); }).el, slider(t('muki'), -40, 40, 5, a, v => t('do', { n: v }), v => { u = true; a = v; draw(); }).el, view); draw();
  });

  /* 4. 音の曲がり。層ごとに屈折させて、平らな底の「見え方」を計算する */
  const SURF = 1500, BOT = 1000;
  const prof = (z, d) => z < 80 ? SURF : z < 300 ? SURF - d * (z - 80) / 220 : SURF - d;
  function trace(th, d) { const p = Math.sin(rad(th)) / SURF; let x = 0, T = 0; const dz = 5; for (let z = dz / 2; z < BOT; z += dz) { const c = prof(z, d), sn = p * c; if (Math.abs(sn) >= 1) return null; const cs = Math.sqrt(1 - sn * sn); x += dz * sn / cs; T += dz / cs / c; } return [x, T]; }
  function back(th, T, d) { const p = Math.sin(rad(th)) / SURF; let x = 0, z = 0, r = T; const dz = 1; while (r > 0 && z < 3000) { const c = prof(z + dz / 2, d), sn = p * c; if (Math.abs(sn) >= 1) break; const cs = Math.sqrt(1 - sn * sn), q = dz / cs / c; if (q > r) { z += dz * r / q; x += dz * sn / cs * r / q; break; } r -= q; z += dz; x += dz * sn / cs; } return [x, z]; }
  window.CS.add('sbray', (el, t, api) => {
    let d = 30, use = false, u = false; const view = h('div');
    function draw() {
      const g = svg(480, 256, { 'data-fit': 1, 'aria-label': t('aria') }), X = x => 240 + x * .115, Y = z => 26 + z * .16, pts = []; let edge = 0, mid = 0;
      for (let a = -60; a <= 60; a += 3) { const r = trace(a, d); if (!r) continue; const q = back(a, r[1], use ? d : 0); pts.push(q); if (a === 60) edge = q[1]; if (a === 0) mid = q[1]; if (a % 15 === 0) { const p = Math.sin(rad(a)) / SURF; let x = 0, D = `M${X(0)},${Y(0)}`; for (let z = 0; z < BOT; z += 25) { const sn = p * prof(z + 12, d); x += 25 * sn / Math.sqrt(1 - sn * sn); D += ` L${X(x).toFixed(1)},${Y(z + 25).toFixed(1)}`; } g.append(path(D, 'ln', { opacity: .5 })); } }
      const E = z => Y(BOT + (z - BOT) * 6); g.append(line(X(-1900), Y(BOT), X(1900), Y(BOT), 'ln dash'), line(20, Y(0), 460, Y(0), 'lna'), s('polygon', { points: '222,18 258,18 252,27 228,27', class: 'fk' }));
      g.append(path(pts.map((q, i) => (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ',' + Math.max(40, Math.min(250, E(q[1]))).toFixed(1)).join(' '), 'lnr', { 'stroke-width': 3 }));
      const er = edge - mid; view.replaceChildren(g, h('p', { class: 's' }, t('hanrei')), h('div', { class: 'reads' }, read(t('hashi'), t('m', { n: Math.abs(er) < .5 ? '0' : (er > 0 ? '+' : '−') + Math.abs(er).toFixed(0) }))), h('p', { class: 'msg' }, t(Math.abs(er) < .5 ? (use ? 's_ok' : 's_flat') : er > 0 ? 's_deep' : 's_shal')));
      if (u && !use && Math.abs(er) > 20) { api.done(0); draw.saw = 1; } if (u && use && draw.saw) api.done(1);
    }
    el.append(slider(t('osoi'), -10, 40, 5, d, v => t('ms', { n: v }), v => { u = true; d = v; draw(); }).el, h('div', { class: 'row' }, pick([[false, t('u0')], [true, t('u1')]], use, v => { u = true; use = v; draw(); }).el), view); draw();
  });
})();
