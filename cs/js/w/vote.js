/* 講座「みんなの希望を、1つに束ねられるか」：投票の不可能性 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const K = ['A', 'B', 'C'];
  const taisen = (hyou, a, b) => { let sa = 0, sb = 0; hyou.forEach(([n, j]) => { if (j.indexOf(a) < j.indexOf(b)) sa += n; else sb += n; }); return [sa, sb]; };
  const ichii = hyou => { const t = { A: 0, B: 0, C: 0 }; hyou.forEach(([n, j]) => t[j[0]] += n); return t; };
  const borda = hyou => { const t = { A: 0, B: 0, C: 0 }; hyou.forEach(([n, j]) => j.split('').forEach((k, i) => t[k] += n * (2 - i))); return t; };
  const kessen = hyou => { const t = ichii(hyou), zen = hyou.reduce((a, q) => a + q[0], 0), jun = K.slice().sort((x, y) => t[y] - t[x]);
    if (t[jun[0]] > zen / 2) return [jun[0], t];
    const nokori = jun.slice(0, 2), f = {}; nokori.forEach(k => f[k] = 0);
    hyou.forEach(([n, j]) => { for (const k of j) if (nokori.includes(k)) { f[k] += n; break; } });
    return [nokori[0] === undefined ? '' : (f[nokori[0]] >= f[nokori[1]] ? nokori[0] : nokori[1]), f]; };

  add('votecycle', (el, t, api) => {
    let a = 7, b = 6, c = 5, u = 0; const view = h('div');
    el.append(slider(t('g1'), 0, 12, 1, 7, v => v + t('nin'), v => { a = +v; u = 1; draw(); }).el,
      slider(t('g2'), 0, 12, 1, 6, v => v + t('nin'), v => { b = +v; u = 1; draw(); }).el,
      slider(t('g3'), 0, 12, 1, 5, v => v + t('nin'), v => { c = +v; u = 1; draw(); }).el, view);
    function draw() {
      const hyou = [[a, 'ABC'], [b, 'BCA'], [c, 'CAB']].filter(q => q[0] > 0);
      const pairs = [['A', 'B'], ['B', 'C'], ['C', 'A']].map(([x, y]) => { const [sx, sy] = taisen(hyou, x, y); return [x, y, sx, sy, sx > sy ? x : sy > sx ? y : '-']; });
      const kati = {}; K.forEach(k => kati[k] = pairs.filter(p => p[4] === k).length);
      const junkan = pairs.every(p => p[4] !== '-') && K.every(k => kati[k] === 1);
      const shousha = K.find(k => kati[k] === 2 && pairs.filter(p => (p[0] === k || p[1] === k)).every(p => p[4] === k));
      const g = svg(480, 140, { 'data-fit': 1, 'aria-label': t('aria') });
      pairs.forEach((p, i) => { const y = 26 + i * 36;
        g.append(txt(40, y, p[0] + t('tai') + p[1], 's'), txt(150, y, p[2] + ' : ' + p[3], 's mono'),
          txt(250, y, p[4] === '-' ? t('hikiwake') : t('kachi', { k: p[4] }), 's ' + (p[4] === '-' ? '' : 'ac'))); });
      g.append(txt(40, 132, junkan ? t('junkan') : shousha ? t('ichiban', { k: shousha }) : t('futsuu'), 's' + (junkan ? ' r' : '')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nin2'), (a + b + c) + t('nin')), rd(t('kekka'), junkan ? t('junkanari') : shousha ? shousha : t('nashi'), junkan ? 'bad' : 'ok')),
        msg(t(junkan ? 's_junkan' : shousha ? 's_shousha' : 's_futsuu')));
      view.dataset.v = [a, b, c, junkan ? 'cycle' : shousha || '-'].join(); if (!u) return;
      if (junkan) api.done(0); if (shousha) api.done(1);
    }
    draw();
  });

  add('voterules', (el, t, api) => {
    const HYOU = [[8, 'ABC'], [5, 'BCA'], [4, 'CBA'], [3, 'CAB']];
    let mode = 'tasuu', u = 0; const view = h('div'), mita = new Set(['tasuu']);
    el.append(h('div', { class: 'row' }, pick([['tasuu', t('tasuu')], ['kessen', t('kessen')], ['borda', t('borda')], ['taisen', t('taisen')]], mode, v => { mode = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      let shousha = '', naiyaku = [];
      if (mode === 'tasuu') { const q = ichii(HYOU); shousha = K.reduce((x, y) => q[x] >= q[y] ? x : y); naiyaku = K.map(k => [k, q[k]]); }
      else if (mode === 'borda') { const q = borda(HYOU); shousha = K.reduce((x, y) => q[x] >= q[y] ? x : y); naiyaku = K.map(k => [k, q[k]]); }
      else if (mode === 'kessen') { const [w, f] = kessen(HYOU); shousha = w; naiyaku = Object.keys(f).map(k => [k, f[k]]); }
      else { const pairs = [['A', 'B'], ['B', 'C'], ['A', 'C']].map(([x, y]) => { const [sx, sy] = taisen(HYOU, x, y); return [x + t('tai') + y, sx + ':' + sy, sx > sy ? x : y]; });
        const kati = {}; K.forEach(k => kati[k] = pairs.filter(p => p[2] === k).length);
        shousha = K.find(k => kati[k] === 2) || ''; naiyaku = pairs.map(p => [p[0], p[1] + ' → ' + p[2]]); }
      const g = svg(480, 130, { 'data-fit': 1, 'aria-label': t('aria') });
      const suuji = naiyaku.map(q => typeof q[1] === 'number' ? q[1] : null), saidai = Math.max(1, ...suuji.filter(x => x !== null));
      naiyaku.forEach((q, i) => {
        const y = 30 + i * 30, kachi = suuji[i];
        if (kachi !== null) g.append(box(130, y - 13, Math.max(3, kachi / saidai * 250), 18, q[0] === shousha ? 'bxa' : 'bx'));
        g.append(txt(60, y + 2, q[0] + '', 'b'), txt(kachi !== null ? 130 + Math.max(3, kachi / saidai * 250) + 8 : 130, y + 2, '' + q[1], 's mono' + (q[0] === shousha ? ' ac' : '')));
      });
      g.append(txt(60, 124, t(mode === 'taisen' ? 'setsu4' : mode === 'borda' ? 'setsu3' : mode === 'kessen' ? 'setsu2' : 'setsu1'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shousha'), mode === 'taisen' && !shousha ? t('inai') : shousha, 'ac'), rd(t('mita'), mita.size + '/4')),
        msg(t('s_' + mode)));
      view.dataset.v = [mode, shousha].join(); if (!u) return;
      if (mita.size >= 3) api.done(0); if (mita.has('taisen')) api.done(1);
    }
    draw();
  });

  add('strategic', (el, t, api) => {
    let uso = 0, u = 0; const view = h('div');
    el.append(slider(t('ninzuu'), 0, 8, 1, 0, v => v + t('nin'), v => { uso = +v; u = 1; draw(); }).el, view);
    function draw() {
      const hyou = [[8 - uso, 'ABC'], [uso, 'BAC'], [5, 'BCA'], [4, 'CBA'], [3, 'CAB']].filter(q => q[0] > 0);
      const [w, f] = kessen(hyou), ichi = ichii(hyou);
      const g = svg(480, 130, { 'data-fit': 1, 'aria-label': t('aria') });
      K.forEach((k, i) => { const x = 60 + i * 130, hg = ichi[k] * 6;
        g.append(s('rect', { x, y: 90 - hg, width: 60, height: Math.max(2, hg), class: w === k ? 'fg' : 'fa' }), txt(x + 30, 108, k, 'm b'), txt(x + 30, 84 - hg, ichi[k] + t('nin'), 'm s')); });
      g.append(line(40, 90, 450, 90, 'ln'), txt(40, 20, t('tate'), 's'), txt(40, 126, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tousen'), w, 'ac'), rd(t('ABCnohito'), w === 'B' ? t('niban') : t('sanban'), w === 'C' ? 'bad' : 'ok')),
        msg(t(uso === 0 ? 's_shoujiki' : w === 'B' ? 's_seikou' : 's_mada')));
      view.dataset.v = [uso, w].join(); if (!u) return;
      if (uso === 0) api.done(0); if (w === 'B') api.done(1);
    }
    draw();
  });
})();
