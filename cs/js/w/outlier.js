/* 講座：外れた値と、つきあう */
(() => {
  const { h, s, svg, txt, line, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length, med = a => { const b = [...a].sort((x, y) => x - y), n = b.length; return n % 2 ? b[n >> 1] : (b[n / 2 - 1] + b[n / 2]) / 2; }, sd = a => { const m = mean(a); return Math.sqrt(a.reduce((q, v) => q + (v - m) ** 2, 0) / (a.length - 1)); }, mad = a => { const m = med(a); return med(a.map(v => Math.abs(v - m))); };

  /* 1. 2つの見つけ方 */
  window.CS.add('olrule', (el, t, api) => {
    const B = [47, 48, 48, 49, 49, 50, 50, 50, 51, 51, 52, 53]; let n = 1, x = 70, z = 'sd', u = false; const seen = new Set(), view = h('div');
    function draw() {
      const D = [...B, ...Array.from({ length: n }, (_, i) => x + i * 1.5)], c = z === 'sd' ? mean(D) : med(D), w = z === 'sd' ? 3 * sd(D) : 3.5 * mad(D) / .6745, g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 30 + (v - 20) * 4.1, lo = c - w, hi = c + w; g.append(s('rect', { x: Math.max(2, X(lo)), y: 30, width: Math.min(478, X(hi)) - Math.max(2, X(lo)), height: 80, class: 'bxg' }), line(X(c), 24, X(c), 116, 'lng', { 'stroke-width': 3 }), txt(X(c), 18, t(z === 'sd' ? 'heikin' : 'chuo'), 'm s'), line(10, 110, 470, 110, 'ln')); for (const v of [30, 50, 70, 90, 110]) g.append(txt(X(v), 128, v, 'm s')); const cnt = {}; let caught = 0; D.forEach((v, i) => { const k = Math.round(v), q = cnt[k] = (cnt[k] ?? 0) + 1, out = v < lo || v > hi, od = i >= B.length; if (od && out) caught++; g.append(s('circle', { cx: X(v), cy: 110 - q * 11, r: 5, class: out ? 'fr' : od ? 'fa' : 'fb' })); });
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t(z === 'sd' ? 'hyojun' : 'madl'), z === 'sd' ? sd(D).toFixed(1) : (mad(D)).toFixed(1)), read(t('mitsuke'), t('bun', { n: caught, m: n }))), h('p', { class: 'msg' }, t(caught === n ? (z === 'sd' ? 's_sdok' : 's_madok') : z === 'sd' ? 's_kakure' : 's_madng'))); if (u && z === 'sd' && !caught && x >= 80) { seen.add(n + '-' + x); api.done(0); } if (u && z === 'mad' && caught === n && seen.has(n + '-' + x)) api.done(1);
    }
    el.append(slider(t('basho'), 55, 130, 1, x, v => t('kg', { n: v }), v => { u = true; x = v; draw(); }).el, slider(t('kosu'), 1, 5, 1, n, v => t('ko', { n: v }), v => { u = true; n = v; draw(); }).el, pick([['sd', t('m_sd')], ['mad', t('m_mad')]], z, v => { u = true; z = v; draw(); }).el, view); draw();
  });

  /* 2. 捨てると、何が変わるか */
  window.CS.add('olcut', (el, t, api) => {
    const R = rng(33), D = Array.from({ length: 200 }, () => Math.exp(Math.log(2600) + .95 * Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.2832 * R()))), S = [...D].sort((a, b) => a - b), all = D.reduce((a, b) => a + b); let cut = 0, u = false; const view = h('div');
    function draw() { const k = Math.round(cut / 100 * 200), K = S.slice(0, 200 - k), g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') }); S.forEach((v, i) => g.append(s('rect', { x: 20 + i * 2.2, y: 140 - Math.min(130, v / 260), width: 1.8, height: Math.min(130, v / 260), class: i < 200 - k ? 'fb' : 'fr' }))); g.append(line(20, 140, 462, 140, 'ln'), txt(20, 160, t('sukunai'), 's'), txt(462, 160, t('ooi'), 'e s')); const sum = K.reduce((a, b) => a + b), lost = (1 - sum / all) * 100; view.replaceChildren(g, h('div', { class: 'reads' }, read(t('heikin'), t('en', { n: Math.round(sum / K.length).toLocaleString('en-US') })), read(t('chuo'), t('en', { n: Math.round(med(K)).toLocaleString('en-US') })), read(t('kieta'), t('pc', { n: lost.toFixed(0) }))), h('p', { class: 'msg' }, t(cut === 0 ? 's0' : cut <= 3 ? 's_sukoshi' : 's_ooi'))); if (u && cut > 0 && cut <= 5 && lost >= 15) api.done(0); if (u && lost >= 35) api.done(1); }
    el.append(slider(t('suteru'), 0, 20, 1, cut, v => t('pc', { n: v }), v => { u = true; cut = v; draw(); }).el, view); draw();
  });

  /* 3. 外れた理由を、調べる */
  window.CS.add('olwhy', (el, t, api) => {
    const A = ['naosu', 'wakeru', 'nokosu', 'nuku'], Q = ['wakeru', 'naosu', 'nokosu', 'nuku', 'naosu', 'nokosu']; let i = 0, a = null, ok = 0, u = false; const first = new Set(), view = h('div');
    function draw() { const right = a === Q[i]; view.replaceChildren(h('p', { class: 'sub' }, t('nanban', { n: i + 1, m: Q.length })), h('p', {}, h('b', {}, t('q' + i))), h('div', { class: 'row' }, ...A.map(k => btn(t('a_' + k), () => { u = true; if (!first.has(i)) { first.add(i); if (k === Q[i]) ok++; } a = k; if (first.size === Q.length) { api.done(0); if (ok >= 5) api.done(1); } draw(); }, a === k ? 'pri' : ''))), h('p', { class: 'msg' }, a === null ? t('s0') : (right ? '✓ ' : '✗ ') + t(right ? 'r' + i : 's_mou')), h('div', { class: 'reads' }, read(t('ippatsu'), t('bun', { n: ok, m: first.size }))), h('div', { class: 'row' }, btn(t('tsugi'), () => { i = (i + 1) % Q.length; a = null; draw(); }))); }
    el.append(view); draw();
  });
})();
