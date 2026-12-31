/* 講座「規則の中では、作れないもの」：形式体系と不完全性 */
(() => {
  const { add, h, s, svg, txt, line, btn, pick, slider } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  /* MIU体系：Mで始まる、M/I/Uの文字列。4つの規則 */
  const R = {
    r1: s2 => s2.endsWith('I') ? [s2 + 'U'] : [],
    r2: s2 => [s2 + s2.slice(1)],
    r3: s2 => { const O = []; for (let i = 0; i + 3 <= s2.length; i++) if (s2.slice(i, i + 3) === 'III') O.push(s2.slice(0, i) + 'U' + s2.slice(i + 3)); return O; },
    r4: s2 => { const O = []; for (let i = 0; i + 2 <= s2.length; i++) if (s2.slice(i, i + 2) === 'UU') O.push(s2.slice(0, i) + s2.slice(i + 2)); return O; }
  };
  add('miuplay', (el, t, api) => {
    let cur = 'MI', hist = ['MI'], u = 0; const view = h('div'), D = new Set();
    el.append(view);
    function draw() {
      const opts = Object.entries(R).map(([k, f]) => [k, f(cur)]), cnt = (cur.match(/I/g) || []).length;
      const rows = opts.map(([k, outs]) => {
        const kids = outs.length ? outs.slice(0, 4).map(o => btn(o.length > 16 ? o.slice(0, 16) + '…' : o, () => { cur = o; hist = [...hist, o]; u = 1; draw(); })) : [h('span', { class: 'msg', style: 'margin:0' }, t('tsukaenai'))];
        return h('div', { class: 'row', style: 'flex-wrap:wrap' }, h('span', { class: 'lbl' }, t(k)), ...kids);
      });
      const nav = h('div', { class: 'row' }, btn(t('modosu'), () => { if (hist.length > 1) { hist = hist.slice(0, -1); cur = hist[hist.length - 1]; } u = 1; draw(); }), btn(t('saisho'), () => { cur = 'MI'; hist = ['MI']; u = 1; draw(); }));
      const key = cur === 'MU' ? 's_mu' : cnt % 3 === 0 ? 's_zero' : hist.length > 4 ? 's_tochu' : 's_hajime';
      const parts = [h('p', { style: 'font-size:1.5em;margin:.2em 0;letter-spacing:.12em', class: 'mono' }, cur), h('div', {}, ...rows), nav, h('div', { class: 'read' }, rd(t('tesuu'), t('kai', { n: hist.length - 1 })), rd(t('inokazu'), cnt), rd(t('amari'), cnt % 3, cnt % 3 === 0 ? 'ok' : '')), msg(t(key, { n: cnt % 3 }))];
      view.replaceChildren(...parts);
      view.dataset.v = [cur.slice(0, 24), hist.length, cnt % 3].join(); if (!u) return; if (hist.length >= 5) api.done(0); if (cur.length >= 10) api.done(1); void D;
    }
    draw();
  });

  add('miuinv', (el, t, api) => {
    let n = 1, u = 0; const view = h('div'), D = new Set();
    el.append(slider(t('ima'), 1, 12, 1, 1, v => t('ko', { n: v }), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const outs = [['r1', n, t('kawaranai')], ['r2', n * 2, t('nibai')], ['r3', n - 3, t('mittsu')], ['r4', n, t('kawaranai')]];
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), col = v => v % 3 === 0 ? 'fg' : 'fa';
      g.append(s('rect', { x: 180, y: 8, width: 120, height: 34, rx: 6, class: 'bxa' }), txt(240, 30, t('ko', { n }) + '（' + t('amari', { n: n % 3 }) + '）', 'm s'));
      outs.forEach(([k, v, lab], i) => { const x = 14 + i * 118, ok = v >= 0; g.append(line(240, 42, x + 50, 70, 'ln'), s('rect', { x, y: 70, width: 100, height: 46, rx: 6, class: ok ? 'bx' : 'bxr' }), txt(x + 50, 88, t(k), 'm s'), txt(x + 50, 108, ok ? t('ko', { n: v }) + '（' + (v % 3) + '）' : t('dekinai'), 'm s'), txt(x + 50, 136, lab, 'm s')); });
      const can = outs.some(q => q[1] >= 0 && q[1] % 3 === 0);
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('amarii'), n % 3, n % 3 === 0 ? 'ok' : ''), rd(t('zeroni'), t(can ? 'naru' : 'naranai'), can ? 'bad' : 'ok')), msg(t(n % 3 === 0 ? 's_zero' : 's_nokoru'))); view.dataset.v = [n, n % 3, can].join(); if (!u) return; if (n % 3 !== 0) api.done(0); if (n >= 6) api.done(1); void D;
    }
    draw();
  });

  /* 3. 公理を足しても、また逃げる */
  add('incadd', (el, t, api) => {
    let k = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, btn(t('tasu'), () => { k++; u = 1; draw(); }), btn(t('saisho'), () => { k = 0; u = 1; draw(); })), view);
    function draw() {
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') }), m = Math.min(k, 3);
      for (let i = 0; i <= m; i++) { const x = 16 + i * 116; g.append(s('rect', { x, y: 30, width: 100, height: 60, rx: 8, class: 'bx' }), txt(x + 50, 54, t('taikei', { n: i + 1 }), 'm s'), txt(x + 50, 76, t('koumoku', { n: i + 1 }), 'm s'), s('circle', { cx: x + 50, cy: 112, r: 10, class: 'fr' }), txt(x + 50, 116, 'G', 'm s inv'), txt(x + 50, 140, t('iezu'), 'm s')); if (i < m) g.append(line(x + 100, 60, x + 116, 60, 'lna')); }
      if (k > 3) g.append(txt(464, 60, '…', 'e b'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tashita'), t('kai', { n: k })), rd(t('nokoru2'), t('aru'), 'bad')), msg(t(k === 0 ? 's_hajime' : k >= 3 ? 's_mugen' : 's_tsugi'))); view.dataset.v = [k].join(); if (u && k >= 3) api.done(0);
    }
    draw();
  });
})();
