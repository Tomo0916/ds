/* 単元「トランザクション」 */
(() => {
  const { add, h, svg, txt, box, line, arrow, btn, pick } = window.CS;
  const yen = v => v.toLocaleString('en-US');

  add('wal', (el, t, api) => {
    let log = true, disk, lg, i, off, note; const out = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' }), row = h('div', { class: 'row' });
    const ST = () => log ? [['l', 'A', 1000, 700], ['l', 'B', 500, 800], ['c'], ['d', 'A', 700], ['d', 'B', 800]] : [['d', 'A', 700], ['d', 'B', 800]];
    const lab = x => x[0] === 'l' ? t('slog', { a: x[1], v: yen(x[2]), w: yen(x[3]) }) : x[0] === 'c' ? t('scom') : t('sdisk', { a: x[1], v: yen(x[2]) });
    function init() { disk = { A: 1000, B: 500 }; lg = []; i = 0; off = false; note = ['', t('start')]; draw(); }
    function step() { const x = ST()[i++]; if (x[0] === 'd') disk[x[1]] = x[2]; else lg.push(x); note = ['', i === ST().length ? t('fin') : t('done1', { s: lab(x) })]; draw(); }
    function cut() { off = true; note = ['ng', t('cut')]; draw(); }
    function boot() {
      off = false; const all = i; i = 99; const com = lg.some(x => x[0] === 'c');
      if (!log) { const sum = disk.A + disk.B; note = sum === 1500 ? ['', t(all ? 'nook' : 'nostart')] : ['ng', t('lost', { v: yen(1500 - sum) })]; if (sum !== 1500) api.done(0); }
      else if (com) { const need = disk.A !== 700 || disk.B !== 800; disk = { A: 700, B: 800 }; note = ['ok', t(need ? 'redo' : 'redo0')]; if (need) api.done(2); }
      else { note = ['ok', t(lg.length ? 'undo' : 'nostart')]; if (lg.length) api.done(1); lg = []; }
      draw();
    }
    function draw() {
      const S = ST(), g = svg(720, 292, { 'aria-label': t('aria', { a: yen(disk.A), b: yen(disk.B) }) }), sum = disk.A + disk.B;
      g.append(txt(20, 24, t('steps'), 'b s'));
      S.forEach((x, k) => { const y = 36 + k * 48, dn = k < i && i < 90, nx = k === i && !off; g.append(box(20, y, 300, 40, nx ? 'bxa' : dn ? 'bxg' : 'bx', 6), txt(34, y + 25, `${k + 1}. ${lab(x)}`, 's')); });
      g.append(box(360, 8, 350, 276, off ? 'bxs' : 'bx', 10), txt(376, 32, t('disk'), 'b s'));
      if (log) { g.append(txt(376, 60, t('log'), 's g')); [0, 1, 2].forEach(k => { const x = lg[k]; g.append(box(376, 68 + k * 30, 318, 26, x ? 'bxb' : 'bxs', 4)); if (x) g.append(txt(388, 86 + k * 30, x[0] === 'c' ? 'COMMIT' : `${x[1]}: ${yen(x[2])} → ${yen(x[3])}`, 'mono s')); }); }
      const y = log ? 184 : 96; g.append(txt(376, y - 6, t('table'), 's g'));
      ['A', 'B'].forEach((a, k) => g.append(box(376 + k * 162, y, 156, 48, 'bx', 6), txt(390 + k * 162, y + 30, t('acc', { a }), 's'), txt(520 + k * 162, y + 31, yen(disk[a]), 'e mono b')));
      g.append(txt(694, y + 78, t('sum', { v: yen(sum) }), 'e s b' + (sum === 1500 ? '' : ' r')));
      out.replaceChildren(g);
      row.replaceChildren(...(off ? [btn(t('boot'), boot, 'primary')] : [...(i < S.length ? [btn(t('next'), step, 'primary')] : []), ...(i < 90 ? [btn(t('off'), cut)] : []), btn(t('reset'), init, 'sm')]));
      msg.className = 'msg ' + note[0]; msg.textContent = note[1];
    }
    el.append(pick([[false, t('m0')], [true, t('m1')]], log, v => { log = v; init(); }).el, out, row, msg); init();
  });

  /* 図：同じ行の、いくつもの版 */
  add('mvcc', (el, t) => {
    const g = svg(720, 250, { 'aria-label': t('title') });
    g.append(arrow(30, 220, 700, 220, 'ln'), txt(700, 242, t('time'), 'e s'));
    g.append(box(60, 30, 280, 44, 'bxb', 6), txt(200, 57, t('v1'), 'm s b'), box(344, 30, 346, 44, 'bxg', 6), txt(517, 57, t('v2'), 'm s b'));
    g.append(line(342, 84, 342, 220, 'lna dash'), txt(350, 210, t('com'), 's'));
    g.append(box(150, 104, 420, 34, 'bx', 6), txt(164, 126, t('r1'), 's'), box(420, 150, 220, 34, 'bx', 6), txt(434, 172, t('r2'), 's'));
    g.append(arrow(150, 104, 150, 78, 'lnb', 'fb'), arrow(560, 150, 560, 78, 'lng', 'fg'));
    el.append(g);
  });

  add('seat', (el, t, api) => {
    let mode = 0, S, seat, lock, sold; const out = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:12px' }), top = h('p', { class: 'read' }), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    const SQL = [
      ['BEGIN', "SELECT 残り FROM 座席", 'UPDATE 座席 SET 残り = {n}', 'INSERT INTO 予約 …', 'COMMIT'],
      ['BEGIN', "SELECT 残り FROM 座席\n  FOR UPDATE", 'UPDATE 座席 SET 残り = {n}', 'INSERT INTO 予約 …', 'COMMIT'],
      ['BEGIN', 'UPDATE 座席 SET 残り = 残り - 1\n  WHERE 残り > 0', 'INSERT INTO 予約 …', 'COMMIT']];
    function init() { S = [0, 1].map(() => ({ i: 0, res: [], n: null, wait: false, end: '' })); seat = 1; lock = -1; sold = 0; msg.className = 'msg'; msg.textContent = t('start'); draw(); }
    function go(k) {
      const p = S[k], q = SQL[mode][p.i], wr = /^UPDATE|FOR UPDATE/.test(q), o = 1 - k; msg.className = 'msg';
      if (wr && lock === o) { p.wait = true; msg.textContent = t('wait', { k: k + 1, o: o + 1 }); if (mode === 1) api.done(1); return draw(); }
      p.wait = false; let r = 'OK'; msg.textContent = '';
      if (wr) lock = k;
      if (/^SELECT/.test(q)) { p.n = p.my ?? seat; r = t('rem', { n: p.n }); if (p.n < 1) return stop(k, r); }
      else if (/^UPDATE/.test(q)) { if (mode === 2) { if (seat < 1) return stop(k, t('rows', { n: 0 })); p.my = seat - 1; r = t('rows', { n: 1 }); } else { p.my = p.n - 1; r = t('rows', { n: 1 }); } }
      else if (/^COMMIT/.test(q)) { seat = p.my; lock = lock === k ? -1 : lock; sold++; p.end = 'buy'; }
      p.res.push(r); p.i++; check(); draw();
    }
    function stop(k, r) { const p = S[k]; p.res.push(r); p.end = 'out'; if (lock === k) lock = -1; check(); draw(); }
    function check() {
      if (!S.every(p => p.end)) return; msg.className = 'msg ' + (sold === 1 ? 'ok' : 'ng'); msg.textContent = t(sold === 1 ? 'one' : 'two');
      if (sold === 2) api.done(0); else if (mode === 2) api.done(2);
    }
    function draw() {
      top.replaceChildren(h('span', {}, t('left'), h('b', {}, String(seat))), h('span', {}, t('sold'), h('b', { class: sold > 1 ? 'ng' : '' }, String(sold))), h('span', {}, t('lock'), h('b', {}, lock < 0 ? t('nolock') : t('scr', { k: lock + 1 }))));
      out.replaceChildren(...S.map((p, k) => h('div', {}, h('p', { class: 'lbl' }, h('b', {}, t('scr', { k: k + 1 }))),
        ...SQL[mode].map((q, i) => h('div', { class: 'sqll' + (i === p.i && !p.end ? ' now' : '') + (i > p.i || (p.end === 'out' && i > p.i) ? ' yet' : '') }, h('code', {}, q.replace('{n}', p.n === null ? '？' : p.n - 1)), h('small', {}, p.res[i] ? '→ ' + p.res[i] : i === p.i && p.wait ? '→ ' + t('waiting') : ''))),
        p.end ? h('p', { class: p.end === 'buy' ? 'ok' : 'sub' }, t(p.end)) : btn(t('go', { k: k + 1 }), () => go(k), 'primary'))));
    }
    el.append(pick([0, 1, 2].map(i => [i, t('m' + i)]), mode, v => { mode = v; init(); }).el, top, out, msg, h('div', { class: 'row' }, btn(t('reset'), init, 'sm'))); init();
  });
})();
