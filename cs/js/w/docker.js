/* 技術の紹介「Docker」 */
(() => {
  const { add, h, svg, txt, box, btn, pick } = window.CS;
  add('ns', (el, t, api) => {
    const K = ['pid', 'mnt', 'uts', 'net', 'mem'], on = {}; const view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' });
    el.append(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:0 16px' }, ...K.map(k => { const c = h('input', { type: 'checkbox', onchange: () => { on[k] = c.checked; draw(true); } }); return h('label', { class: 'sl', style: 'grid-template-columns:auto 1fr' }, c, t(k)); })), view, m);
    const A = { pid: ['c1', 'systemd(1)  sshd(812)  mysqld(1203)  python(4711) …', 'python(1)'], mnt: ['c2', '/home  /etc  /var  /app …', '/app  /usr  /lib'], uts: ['c3', 'server-01', 'web'], net: ['c4', '192.168.1.20', '172.17.0.2'], mem: ['c5', null, null] };
    function draw(u) {
      view.replaceChildren(h('div', { style: 'display:grid;gap:8px;margin-top:10px' }, ...K.map(k => { const [q, a, b] = A[k]; return h('div', { style: `border-left:5px solid ${on[k] ? 'var(--acc)' : 'var(--rule)'};padding:4px 12px;background:var(--soft);border-radius:0 8px 8px 0` }, h('div', { class: 'lbl', style: 'margin:0' }, t(q)), h('div', { class: k === 'mem' ? '' : 'mono', style: 'font-weight:700;overflow-wrap:anywhere;font-size:15px' }, k === 'mem' ? t(on.mem ? 'r5b' : 'r5a') : on[k] ? b : a)); })));
      const n = K.filter(k => on[k]).length; m.textContent = n === 5 ? t('all') : t('some'); if (!u) return; if (n === 5) api.done(0); if (n === 1 && on.pid) api.done(1);
    }
    draw();
  });
  add('vmc', (el, t) => {
    const g = svg(480, 270, { 'aria-label': `${t('vm')} / ${t('ct')}` }), B = (x, y, w, hh, k, c) => g.append(box(x, y, w, hh, c, 6), txt(x + w / 2, y + hh / 2 + 5, t(k), 'm b', { style: `font-size:${w < 90 && t(k).length > 6 ? 10.5 : 12.5}px` }));
    [[0, 'vm'], [250, 'ct']].forEach(([x, k]) => g.append(txt(x + 115, 16, t(k), 'm b l')));
    for (let i = 0; i < 3; i++) { const x = i * 78; B(x, 30, 74, 30, 'app', 'bxa'); B(x, 64, 74, 30, 'lib', 'bxb'); B(x, 98, 74, 46, 'gos', 'bxr'); B(250 + x, 82, 74, 30, 'app', 'bxa'); B(250 + x, 116, 74, 30, 'lib', 'bxb'); }
    B(0, 150, 230, 32, 'hv', 'bxs'); B(0, 188, 230, 32, 'kern', 'bxr'); B(0, 226, 230, 32, 'hw', 'bx'); B(250, 152, 230, 30, 'eng', 'bxs'); B(250, 188, 230, 32, 'kern', 'bxr'); B(250, 226, 230, 32, 'hw', 'bx'); el.append(g);
  });
  add('cache', (el, t, api) => {
    const D = { bad: [['FROM python:3.13-slim', 0, ''], ['WORKDIR /app', 0, ''], ['COPY . .', 1, 'er'], ['RUN pip install -r requirements.txt', 40, ''], ['CMD ["python", "app.py"]', 0, '']], good: [['FROM python:3.13-slim', 0, ''], ['WORKDIR /app', 0, ''], ['COPY requirements.txt .', 1, 'r'], ['RUN pip install -r requirements.txt', 40, ''], ['COPY . .', 1, 'er'], ['CMD ["python", "app.py"]', 0, '']] };
    let o = 'bad', c = 'none', built = false; const view = h('div');
    el.append(pick([['bad', t('bad')], ['good', t('good')]], o, v => { o = v; built = false; draw(); }).el, pick([['none', t('none')], ['e', t('edit')], ['r', t('req')]], c, v => { c = v; built = false; draw(); }).el, h('div', { class: 'row' }, btn(t('build'), () => { built = true; draw(); if (c === 'e') api.done(o === 'bad' ? 0 : 1); }, 'primary')), view);
    function draw() {
      let br = false, T = 0; view.replaceChildren(h('div', { style: 'display:grid;gap:5px' }, ...D[o].map(([l, s, w]) => { if (built && c !== 'none' && w.includes(c)) br = true; if (br) T += s; return h('div', { style: `display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;padding:8px 12px;border-radius:8px;border:2px solid ${!built ? 'var(--rule)' : br ? 'var(--acc)' : 'var(--ok)'};background:${!built ? 'transparent' : br ? 'var(--accsoft)' : 'var(--okbg)'}` }, h('span', { class: 'mono', style: 'font-size:14px;overflow-wrap:anywhere' }, l), h('b', { style: 'font-size:14px' }, built ? (br ? `${t('run')}　${s}` : t('hit')) : String(s))); })), h('p', { class: 'msg', 'aria-live': 'polite' }, built ? h('b', {}, t('res', { t: T })) : t('first')));
    }
    draw();
  });
  add('overlay', (el, t, api) => {
    const base = { l2: { 'app.py': 'v1', 'conf.ini': 'v1' }, l1: { 'python': 'v1' } }, F = ['app.py', 'conf.ini', 'log.txt', 'python']; let up = {}, msg = ''; const did = new Set(), view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' });
    const act = (k, f) => () => { f(); msg = k; did.add(k); draw(); if (['mw', 'mn', 'mr'].every(x => did.has(x))) api.done(0); };
    el.append(h('div', { class: 'row' }, btn(t('wr'), act('mw', () => { up['app.py'] = 'v2'; })), btn(t('nw'), act('mn', () => { up['log.txt'] = 'v1'; })), btn(t('rm'), act('mr', () => { up['conf.ini'] = null; })), btn(t('kill'), () => { const had = up['log.txt']; up = {}; msg = 'mk'; draw(); if (had) api.done(1); }, 'primary')), view, m);
    function draw() {
      const g = svg(480, 270, { 'aria-label': t('view') }), row = (y, k, o, c) => { g.append(txt(2, y + 12, t(k), 'b', { style: 'font-size:12.5px' })); F.forEach((f, i) => { const X = 1 + i * 120, has = f in o; g.append(box(X, y + 18, 116, 42, !has ? 'bx' : o[f] === null ? 'bxr' : c, 6)); if (!has) g.lastChild.setAttribute('style', 'stroke-dasharray:4 5;stroke:var(--rule);fill:none'); else g.append(txt(X + 58, y + 36, f, 'm mono b', { style: 'font-size:12.5px' }), txt(X + 58, y + 52, o[f] === null ? '× ' + t('gone') : o[f], 'm s')); }); };
      const see = {}; F.forEach(f => { for (const L of [up, base.l2, base.l1]) if (f in L) { if (L[f] !== null) see[f] = L[f]; break; } });
      row(0, 'view', see, 'bxg'); g.append(box(0, 66, 480, 2, 'fx', 0)); row(72, 'top', up, 'bxa'); row(139, 'l2', base.l2, 'bxb'); row(206, 'l1', base.l1, 'bxb'); view.replaceChildren(g); m.innerHTML = msg ? t.html(msg) : '';
    }
    draw();
  });
})();
