/* 技術の紹介「曲名あて」に足した体験：上がる・下がるだけで、曲をさがす */
(() => {
  const { add, h, s, svg, txt, btn } = window.CS;
  add('contour', (el, t, api) => {
    /* 昔から歌われている曲の、始めの部分の「音の高さの段」 */
    const SG = { a: '1 1 5 5 6 6 5 4 4 3 3 2 2 1', b: '3 3 4 5 5 4 3 2 1 1 2 3 3 2 2', c: '3 2 1 2 3 3 3 2 2 2 3 5 5', d: '5 6 5 4 3 4 5 2 3 4 3 4 5', e: '1 2 3 1 1 2 3 1 3 4 5 3 4 5', f: '3 3 3 3 3 3 3 5 1 2 3', g: '1 2 3 4 3 2 1 3 4 5 6 5 4 3', h: '5 3 3 4 2 2 1 2 3 4 5 5 5', i: '6 6 7 6 6 7 6 7 8 7 6 7 6 4', j: '-2 1 1 1 3 2 1 2 3 1 1 3 5 6', k: '-2 1 3 1 3 2 1 -1 -2' }, C = Object.entries(SG).map(([k, v]) => { const n = v.split(' ').map(Number); return [k, n.slice(1).map((x, i) => x > n[i] ? 'U' : x < n[i] ? 'D' : 'R').join('')]; }); let q = ''; const view = h('div'), slack = { v: 0 }, tg = h('div', { class: 'row' }), hits = new Set(); el.append(view, tg);
    /* 並びの始めと、まちがい slack 個までで合うか */ const fit = c => { if (q.length > c.length + slack.v) return false; let row = [...Array(c.length + 1).keys()]; for (let i = 1; i <= q.length; i++) { const nx = [i]; for (let j = 1; j <= c.length; j++) nx.push(Math.min(row[j - 1] + (q[i - 1] !== c[j - 1]), row[j] + 1, nx[j - 1] + 1)); row = nx; } return Math.min(...row) <= slack.v; };
    function draw(u) {
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), P = [0]; for (const c of q) P.push(P[P.length - 1] + (c === 'U' ? 1 : c === 'D' ? -1 : 0)); const mx = Math.max(2, ...P), mn = Math.min(-2, ...P), X = i => 24 + i * Math.min(36, 430 / Math.max(1, q.length)), Y = v => 128 - (v - mn) / (mx - mn) * 106; if (q) g.append(s('path', { d: 'M' + P.map((v, i) => `${X(i)} ${Y(v)}`).join('L'), class: 'ln lna', style: 'fill:none;stroke-width:3' })); P.forEach((v, i) => g.append(s('circle', { cx: X(i), cy: Y(v), r: 6, class: 'fa' })));
      const L = C.filter(([, c]) => fit(c)), B = [['U', 'up'], ['R', 'same'], ['D', 'down']].map(([k, n], i) => { const b = btn(t(n), () => { q += k; draw(1); view.querySelectorAll('button')[i].focus(); }); b.disabled = q.length >= 12; return b; }); view.replaceChildren(h('div', { class: 'row' }, ...B, btn(t('back'), () => { q = q.slice(0, -1); draw(1); }, 'sm'), btn(t('re'), () => { q = ''; draw(1); }, 'sm')), g, h('div', { class: 'read' }, h('div', {}, h('span', {}, t('left')), h('b', {}, t('ko', { n: L.length })))), h('ul', { style: 'min-height:9em' }, ...L.map(([k]) => h('li', { class: L.length === 1 ? 'ok' : '' }, t('n' + k)))), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3em' }, t(!L.length ? 'none' : L.length === 1 ? 'one' : 's0')));
      const b = btn(t(slack.v ? 'sl1' : 'sl0'), () => { slack.v = 1 - slack.v; draw(1); tg.children[0].focus(); }, slack.v ? 'on' : ''); b.setAttribute('aria-pressed', !!slack.v); tg.replaceChildren(b); if (!u) return; if (L.length === 1) { hits.add(L[0][0]); if (hits.size >= 2) api.done(0); if (slack.v && !L.some(([, c]) => c.startsWith(q))) api.done(1); }
    }
    draw();
  });
})();
