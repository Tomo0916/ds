/* 技術の紹介「住所を、地図の1点に変える」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);

  add('adblock', (el, t, api) => {
    const W = 9, H = 5, U = 34, OX = 86, OY = 34, PER = 2 * (W + H); let k = 0, a = 45, b = 180, u = 0; const view = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('kado')), pick([[0, t('hs')], [1, t('mu')], [2, t('ms')], [3, t('hu')]], 0, v => { k = +v; u = 1; draw(); }).el), slider(t('ie_a'), 0, PER * 10 - 1, 1, a, v => t('m', { n: v }), v => { a = +v; u = 1; draw(); }).el, slider(t('ie_b'), 0, PER * 10 - 1, 1, b, v => t('m', { n: v }), v => { b = +v; u = 1; draw(); }).el, view);
    /* 角0＝左上、そこから時計回り */
    const at = m => { let d = ((m / 10) % PER + PER) % PER; if (d < W) return [d, 0, 0, -1]; d -= W; if (d < H) return [W, d, 1, 0]; d -= H; if (d < W) return [W - d, H, 0, 1]; d -= W; return [0, H - d, -1, 0]; }, off = [0, W, W + H, 2 * W + H], num = m => Math.floor((((m / 10) - off[k]) % PER + PER) % PER) + 1;
    function draw() {
      const g = svg(480, 256, { 'data-fit': 1, 'aria-label': t('aria') }), P = (x, y) => [OX + x * U, OY + y * U]; g.append(s('rect', { x: OX, y: OY, width: W * U, height: H * U, class: 'bxs' })); for (let i = 0; i < PER; i++) { const [x, y, nx, ny] = at((i + off[k]) * 10 + 5), [px, py] = P(x, y), n = i + 1, on = num(a) === n || num(b) === n; g.append(txt(px + nx * 13, py + ny * 13 + 4, String(n), 'm s' + (on ? ' b' : ''))); const [qx, qy, mx, my] = at((i + off[k]) * 10 + .01), [sx, sy] = P(qx, qy); g.append(line(sx - mx * 5, sy - my * 5, sx + mx * 5, sy + my * 5, 'ln')); } const c = [[0, 0], [W, 0], [W, H], [0, H]][k], [cx, cy] = P(...c); g.append(s('circle', { cx, cy, r: 7, class: 'fg' })); [[a, 'fa', 'A'], [b, 'fb', 'B']].forEach(([m, cl, nm]) => { const [x, y, nx, ny] = at(m), [px, py] = P(x, y); g.append(s('rect', { x: px - nx * 24 - 15, y: py - ny * 24 - 13, width: 30, height: 26, rx: 4, class: cl }), txt(px - nx * 24, py - ny * 24 + 5, nm, 'm b', { style: 'fill:#fff' }), path(`M${px} ${py}l${-nx * 9 - ny * 5} ${-ny * 9 - nx * 5}l${ny * 10} ${nx * 10}z`, cl)); });
      const A = num(a), B = num(b); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ie_a2'), t('go', { n: A })), rd(t('ie_b2'), t('go', { n: B }), A === B ? 'bad' : '')), msg(t(A === B ? 's_onaji' : 's_tigau'))); view.dataset.v = [k, a, b, A, B].join(); if (!u) return; if (A === B && a !== b) api.done(0); if (k) api.done(1);
    }
    draw();
  });

  const KN = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 }, kan = x => { let q = 0, c = 0; for (const z of x) { if (KN[z]) c = KN[z]; else { q += (c || 1) * ({ 十: 10, 百: 100, 千: 1000 })[z]; c = 0; } } return String(q + c); }, KR = /[一二三四五六七八九十百千]+/g;
  function norm(x, o) { if (o.zen) x = x.normalize('NFKC').replace(/\s/g, ''); if (o.bar) x = x.replace(/[ー−‐–—―-]/g, (c, i, z) => /[0-9\uFF10-\uFF19一二三四五六七八九十]/.test(z[i - 1] || '') ? '-' : c); if (o.ga) x = x.replace(/[ヶケ]/g, 'が'); if (o.kan === 'all') x = x.replace(KR, kan); if (o.kan === 'tyo') x = x.replace(/[一二三四五六七八九十]+(?=丁目)/g, kan); if (o.tyo) x = x.replace(/([0-9\uFF10-\uFF19])(丁目|番地|番|号)/g, (m, d, w) => d + (w === '号' ? '' : '-')).replace(/-$/, ''); return x; }
  const LS = ['中央区みどりが丘一丁目２番３号', '中央区みどりヶ丘1-2-3', '中央区　みどりケ丘１ー２ー３', '中央区みどりが丘1丁目2−3', '千代田区一番町5'];

  add('adnorm', (el, t, api) => {
    const o = { zen: 0, bar: 0, ga: 0, kan: 'no', tyo: 0 }, view = h('div'), row = h('div', { class: 'row' }); let u = 0; ['zen', 'bar', 'ga', 'tyo'].forEach(k => { const b = btn(t(k), () => { o[k] ^= 1; b.setAttribute('aria-pressed', o[k] ? 'true' : 'false'); u = 1; draw(); }); b.setAttribute('aria-pressed', 'false'); row.append(b); }); el.append(row, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('kan')), pick([['no', t('k_no')], ['all', t('k_all')], ['tyo', t('k_tyo')]], 'no', v => { o.kan = v; u = 1; draw(); }).el), view);
    function draw() {
      const R = LS.map(x => norm(x, o)), kinds = new Set(R.slice(0, 4)).size, bad = R[4] !== '千代田区一番町5'; view.replaceChildren(h('table', { class: 't' }, h('thead', {}, h('tr', {}, h('th', {}, t('mae')), h('th', {}, t('ato')))), h('tbody', {}, ...LS.map((x, i) => h('tr', {}, h('td', { class: 'mono' }, x), h('td', { class: 'mono', style: i < 4 ? kinds === 1 ? 'background:var(--okbg)' : '' : bad ? 'background:var(--ngbg)' : '' }, R[i]))))), h('div', { class: 'read' }, rd(t('syurui'), t('tuu', { n: kinds }), kinds === 1 ? 'ok' : 'bad')), msg(t(bad ? 's_kowareta' : kinds === 1 ? 's_yoi' : 's_mada'))); view.dataset.v = [o.zen, o.bar, o.ga, o.kan, o.tyo, kinds, bad, R.join('/')].join(); if (!u) return; if (kinds === 1 && !bad) api.done(0); if (bad) api.done(1);
    }
    draw();
  });

  add('admatch', (el, t, api) => {
    const KEN = ['東京都', '京都府', '大阪府', '広島県', '福岡県'], SI = [['東京都', '府中市'], ['広島県', '府中市'], ['京都府', '京都市'], ['大阪府', '大阪市'], ['広島県', '広島市'], ['東京都', '中央区'], ['福岡県', '福岡市']], IN = ['東京都府中市宮西町', '京都府京都市上京区', '府中市宮西町', '福岡市中央区天神']; let q = 0, m = 'fuku', u = 0; const view = h('div'), seen = {}; el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('nyu')), pick(IN.map((x, i) => [i, x]), 0, v => { q = +v; u = 1; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('yarikata')), pick([['fuku', t('fuku')], ['mae', t('mae')]], m, v => { m = v; u = 1; draw(); }).el), view);
    function draw() {
      const x = IN[q]; let C; if (m === 'fuku') { C = SI.filter(([a, b]) => x.includes(b)).map(([a, b]) => a + b); KEN.forEach(k => { if (x.includes(k) && !C.some(c => c.startsWith(k))) C.push(k + t('dokoka')); }); } else { const k = KEN.find(z => x.startsWith(z)), r = k ? x.slice(k.length) : x; C = SI.filter(([a, b]) => r.startsWith(b) && (!k || a === k)).map(([a, b]) => a + b); } const st = C.length === 1 ? 's_1' : m === 'fuku' ? 's_fuku' : 's_aimai'; view.replaceChildren(h('p', { class: 'mono', style: 'font-size:1.15em;margin:.6em 0' }, x), h('div', { class: 'read' }, rd(t('kouho'), t('ken', { n: C.length }), C.length === 1 ? 'ok' : 'bad')), h('ul', { style: 'margin:.2em 0 .6em 1.2em' }, ...C.map(c => h('li', {}, c))), msg(t(st))); view.dataset.v = [q, m, C.join('/')].join(); if (!u) return; if (q === 0 && m === 'mae' && seen.f0) api.done(0); if (q === 0 && m === 'fuku') seen.f0 = 1; if (q === 0) seen[m + 0] = 1; if (seen.fuku0 && seen.mae0) api.done(0); if (q === 2 && m === 'mae') api.done(1);
    }
    draw();
  });
})();
