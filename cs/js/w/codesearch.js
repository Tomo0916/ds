/* 技術紹介「探す前に、探す場所を削る」 */
(() => {
  const { add, h, svg, txt, box, line, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const tri = w => { const a = []; for (let i = 0; i + 3 <= w.length; i++) a.push(w.slice(i, i + 3)); return a; };

  add('sanmoji', (el, t, api) => {
    const W = ['login', 'error', 'cat'];
    const FILE = [['a.py', 'login ok'], ['b.py', 'logic begin'], ['c.py', 'error log'], ['d.py', 'cat dog']];
    let w = 'login', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(W.map(x => [x, x]), 'login', v => { w = v; u = 1; draw(); }).el), view);
    function draw() {
      const ts = tri(w), has = FILE.map(f => ts.every(x => tri(f[1]).includes(x)));
      const nokori = has.filter(Boolean).length;
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      g.append(txt(20, 42, t('sagasu') + ' ' + w, 's'));
      ts.forEach((x, i) => g.append(box(20 + i * 56, 54, 50, 22, 'bxa', 3), txt(45 + i * 56, 69, x, 'm s')));
      g.append(line(20, 90, 460, 90, 'lns'));
      FILE.forEach((f, i) => { const y = 112 + i * 24;
        g.append(box(20, y - 14, 16, 16, has[i] ? 'bxg' : 'bx', 3), txt(46, y, f[0], 's'), txt(100, y, f[1], 's g'),
          txt(300, y, has[i] ? t('nokoru') : t('kesu'), 's ' + (has[i] ? 'ac' : 'g'))); });
      g.append(txt(20, 208, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sanko'), ts.join(' ')), rd(t('nokori'), nokori + ' / 4')),
        msg(t(w === 'cat' ? 's_cat' : w === 'login' ? 's_login' : 's_error')));
      view.dataset.v = [w, nokori].join(); if (!u) return;
      if (w === 'cat') api.done(0); if (w === 'login') api.done(1);
    }
    draw();
  });

  add('shiboru', (el, t, api) => {
    const P = { moji: [10000, 140, 96], futatsu: [10000, 310, 48], kurasu: [10000, 2200, 1800], nashi: [10000, 10000, 10000] };
    let k = 'moji', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(P).map(x => [x, t('p_' + x)]), 'moji', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const [a, b, c] = P[k], lg = v => Math.log10(Math.max(1, v)) / 4;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 150, W = 240;
      [[t('z_zenbu'), a, 'bx'], [t('z_kouho'), b, 'bxa'], [t('z_atari'), c, 'bxg']].forEach((r, i) => { const y = 48 + i * 34;
        g.append(txt(20, y, r[0], 's g'), box(X, y - 14, Math.max(3, W * lg(r[1])), 20, r[2], 3), txt(470, y, r[1].toLocaleString('en-US'), 's e')); });
      g.append(txt(20, 160, t('d_' + k), 's g'), txt(20, 182, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('z_kouho'), b.toLocaleString('en-US')), rd(t('z_atari'), c.toLocaleString('en-US'))),
        msg(t('s2_' + k)));
      view.dataset.v = [k, b, c].join(); if (!u) return;
      if (k === 'nashi') api.done(0); if (k === 'kurasu') api.done(1);
    }
    draw();
  });

  add('karaburi', (el, t, api) => {
    const F = { atari: 'login ok', hazure: 'logic begin', muen: 'error log' };
    let k = 'atari', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(F).map(x => [x, t('f_' + x)]), 'atari', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const txtv = F[k], ts = tri('login'), mine = tri(txtv);
      const pass = ts.every(x => mine.includes(x)), hit = txtv.includes('login');
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      g.append(txt(20, 44, t('nakami'), 's g'), txt(120, 44, txtv, 's'));
      ts.forEach((x, i) => { const ok = mine.includes(x);
        g.append(box(20 + i * 70, 60, 62, 22, ok ? 'bxg' : 'bx', 3), txt(51 + i * 70, 75, x, 'm s')); });
      g.append(txt(20, 112, t('step1'), 's g'), txt(230, 112, t(pass ? 'tooru' : 'kesareru'), 's ' + (pass ? 'ac' : 'g')));
      g.append(txt(20, 140, t('step2'), 's g'), txt(230, 140, t(hit ? 'atari2' : 'hazure2'), 's ' + (hit ? 'ac' : 'r')));
      g.append(line(20, 158, 460, 158, 'lns'), txt(20, 178, t('d_' + k), 's g'), txt(20, 196, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('step1'), t(pass ? 'tooru' : 'kesareru')), rd(t('step2'), t(hit ? 'atari2' : 'hazure2'), hit ? 'ac' : 'r')),
        msg(t('s3_' + k)));
      view.dataset.v = [k, pass ? 1 : 0, hit ? 1 : 0].join(); if (!u) return;
      if (k === 'hazure') api.done(0); if (k === 'atari') api.done(1);
    }
    draw();
  });
})();
