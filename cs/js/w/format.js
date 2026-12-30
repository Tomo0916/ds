/* データの形：CSV の読み方、4つの形の大きさ、項目が増えたとき */
(() => {
  const { add, h, btn, pick, slider } = window.CS;
  const enc = v => /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v, mono = 'font:15px/1.7 var(--mono)';
  const parse = L => { const o = []; let c = '', q = false; for (let i = 0; i < L.length; i++) { const x = L[i]; if (q) { if (x === '"') { if (L[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"') q = true; else if (x === ',') { o.push(c); c = ''; } else c += x; } o.push(c); return o; };
  const MON = { JAN: 1, FEB: 2, MAR: 3, MARCH: 3, APR: 4, APRIL: 4, MAY: 5, JUN: 6, JUNE: 6, JUL: 7, JULY: 7, AUG: 8, SEP: 9, SEPT: 9, OCT: 10, NOV: 11, DEC: 12 };
  const guess = v => { let m; if (/^\s*-?\d+(\.\d+)?\s*$/.test(v)) return String(Number(v)); if ((m = /^\s*(\d{1,2})[-/](\d{1,2})\s*$/.exec(v)) && +m[1] >= 1 && +m[1] <= 12 && +m[2] >= 1 && +m[2] <= 31) return `${+m[1]}/${+m[2]}`; if ((m = /^([A-Za-z]+)-?(\d{1,2})$/.exec(v.trim())) && MON[m[1].toUpperCase()] && +m[2] >= 1 && +m[2] <= 31) return `${MON[m[1].toUpperCase()]}/${+m[2]}`; return v; };
  window.CS.csv = { parse, guess, enc };

  add('csvread', (el, t, api) => {
    const V = [0, 1, 2, 3].map(i => t('v' + i)); let m = 0, u = false; const view = h('div');
    el.append(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px' }, ...V.map((v, i) => h('label', { style: 'display:grid;gap:2px' }, h('span', { class: 'lbl' }, t('c' + i)), h('input', { type: 'text', class: 'in', value: v, maxlength: 24, style: 'font-family:inherit;width:100%', oninput: e => { V[i] = e.target.value; draw(true); } })))), h('div', { style: 'height:10px' }), pick([0, 1, 2].map(i => [i, t('m' + i)]), 0, v => { m = v; draw(true); }).el, view);
    function draw(x) {
      u = u || x; const head = [0, 1, 2, 3].map(i => t('c' + i)), L = V.map(enc).join(','), R = m === 0 ? L.split(',') : parse(L).map(v => m === 2 ? guess(v) : v), bad = R.length !== 4 || R.some((v, i) => v !== V[i]);
      view.replaceChildren(h('p', { class: 'lbl', style: 'margin-bottom:0' }, t('file')), h('div', { style: `${mono};background:var(--soft);border-radius:10px;padding:8px 14px;overflow-x:auto;white-space:pre` }, head.join(',') + '\n' + L), h('p', { class: 'lbl', style: 'margin-bottom:0' }, t('res')),
        h('div', { class: 'scroll' }, h('table', { class: 't' }, h('tr', {}, ...R.map((_, i) => h('th', {}, head[i] || t('extra')))), h('tr', {}, ...R.map((v, i) => h('td', { style: v === V[i] ? '' : 'background:var(--ngbg);color:var(--ng);font-weight:700' }, v || ' '))))), h('p', { class: 'msg', 'aria-live': 'polite' }, (bad ? t('diff') + ' ' + (m === 0 && R.length !== 4 ? t('comma') : m === 2 ? t('guess') : '') : t('same'))));
      if (m === 0 && R.length > 4) api.done(0); if (!u) return; if (m === 1 && !bad) api.done(1); if (m === 2 && bad) api.done(2);
    }
    draw();
  });

  add('sizes', (el, t, api) => {
    let id = 42, tp = 23.5, f = 0, last = null; const TM = 1700000000, view = h('div'), COL = ['--acc', '--blue', '--ok', '--sub', '--ink'], hex = b => b.toString(16).padStart(2, '0'), vi = n => { const o = []; while (n >= 128) { o.push(n % 128 + 128); n = Math.floor(n / 128); } o.push(n); return o; }, le = n => [n & 255, n >>> 8 & 255, n >>> 16 & 255, n >>> 24], fl = v => [...new Uint8Array(new Float32Array([v]).buffer)];
    const STEP = [0, 5, 42, 127, 128, 1000, 16383, 16384, 100000, 2097151, 2097152, 50000000, 268435456, 4000000000];
    const mk = k => { const C = (x, c) => [...x].map(q => [q, c]), B = (a, c) => a.map(q => [hex(q), c]); if (k === 0) return [...C('{"id":', 3), ...C(String(id), 0), ...C(',"temp":', 3), ...C(String(tp), 1), ...C(',"time":', 3), ...C(String(TM), 2), ...C('}', 3)]; if (k === 1) return [...C(String(id), 0), ...C(',', 3), ...C(String(tp), 1), ...C(',', 3), ...C(String(TM), 2), ...C('⏎', 3)]; if (k === 2) return [...B(le(id), 0), ...B(fl(tp), 1), ...B(le(TM), 2)]; return [...B([8], 4), ...B(vi(id), 0), ...B([21], 4), ...B(fl(tp), 1), ...B([24], 4), ...B(vi(TM), 2)]; };
    el.append(slider(t('id'), 0, STEP.length - 1, 1, 2, i => STEP[i].toLocaleString(), i => { id = STEP[i]; draw(); }).el, slider(t('temp'), -10, 40, .5, tp, v => String(v).replace('-', '−') + '℃', v => { tp = v; draw(); }).el, view);
    function draw() {
      const A = [0, 1, 2, 3].map(mk), mx = Math.max(...A.map(a => a.length));
      view.replaceChildren(...A.map((a, k) => h('div', { style: `border:${k === f ? 2 : 1}px solid var(${k === f ? '--ink' : '--rule'});border-radius:12px;padding:8px 12px;margin:8px 0;cursor:pointer`, 'data-hit': 1, onclick: () => { f = k; draw(); } }, h('div', { style: 'display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap' }, h('b', {}, t('f' + k)), h('span', {}, h('b', { class: a.length === Math.min(...A.map(x => x.length)) ? 'ok' : '' }, t('n', { n: a.length })), h('span', { class: 'lbl', style: 'margin-left:10px' }, t('mil', { n: a.length })))),
        h('div', { style: 'display:flex;flex-wrap:wrap;gap:2px;margin-top:4px' }, ...a.map(([c, w]) => h('span', { style: `min-width:${k < 2 ? 15 : 27}px;text-align:center;font:600 13.5px/24px var(--mono);border-radius:4px;color:var(${COL[w]});background:color-mix(in srgb,var(${COL[w]}) 13%,var(--card))` }, c))))),
        h('p', { class: 'lbl' }, ...[0, 1, 2, ...(f < 2 ? [3] : f === 3 ? [4] : [])].map(i => h('span', { style: 'display:inline-flex;align-items:center;gap:5px;margin-right:12px' }, h('i', { style: `width:14px;height:14px;border-radius:4px;background:var(${COL[i]})` }), t('k' + i)))), h('p', { class: 'msg', 'aria-live': 'polite' }, t('note' + f)));
      if (last !== null && last !== id && last <= 127 && id >= 128 || last !== null && last >= 128 && id <= 127) api.done(0); last = id; if (id >= 268435456) api.done(1);
    }
    draw();
  });

  add('evolve', (el, t, api) => {
    let f = 0, w = 1, r = 0, u = false; const two = new Set(), view = h('div'), N = 'リン', K = 'りん', A = '19', row = (l, p) => h('div', { class: 'row' }, h('span', { class: 'lbl', style: 'min-width:4em' }, l), p.el);
    el.append(pick([0, 1, 2].map(i => [i, t('f' + i)]), 0, v => { f = v; u = true; draw(); }).el, row(t('w'), pick([[0, t('o')], [1, t('n')]], 1, v => { w = v; u = true; draw(); })), row(t('r'), pick([[0, t('o')], [1, t('n')]], 0, v => { r = v; u = true; draw(); })), view);
    function draw() {
      const S = w ? [N, K, A] : [N, A], data = f === 0 ? S.join(',') : f === 1 ? `{"name":"${N}",${w ? `"kana":"${K}",` : ''}"age":${A}}` : null, got = f === 0 ? (r ? [S[0], S[1], S[2]] : [S[0], undefined, S[1]]) : [N, w ? K : undefined, A], want = [N, r ? (w ? K : undefined) : undefined, A];
      const cell = (n, l, v) => h('span', { style: 'display:inline-flex;border:2px solid var(--ink);border-radius:8px;overflow:hidden;margin:3px 6px 3px 0' }, h('b', { style: 'background:var(--ink);color:var(--card);padding:3px 9px' }, n), h('span', { style: 'padding:3px 8px;background:var(--soft);color:var(--sub)' }, l), h('span', { style: 'padding:3px 10px' }, v));
      const rows = [['name', got[0], want[0]], ...(r ? [['kana', got[1], want[1]]] : []), ['age', got[2], want[2]]], bad = rows.some(x => x[1] !== x[2]);
      view.replaceChildren(h('p', { class: 'lbl', style: 'margin-bottom:0' }, t('data')), h('div', { style: `${mono};background:var(--soft);border-radius:10px;padding:8px 14px;overflow-x:auto;${f === 2 ? 'background:none;padding:2px 0' : ''}` }, f === 2 ? h('div', {}, cell(1, t('n2', { n: 6 }), N), ...(w ? [cell(3, t('n2', { n: 6 }), K)] : []), cell(2, t('n2', { n: 1 }), A)) : data), h('p', { class: 'lbl', style: 'margin-bottom:0' }, t('got')),
        h('table', { class: 't' }, ...rows.map(([k, v, q]) => h('tr', {}, h('td', {}, t(k)), h('td', { style: v === q ? '' : 'background:var(--ngbg);color:var(--ng);font-weight:700' }, v === undefined ? t('none') : v)))), h('p', { class: 'msg', 'aria-live': 'polite', html: bad ? `<b class="ng">✗</b> ${t.html(w ? 'bad' : 'bad2')}` : `<b class="ok">✓</b> ${t.html(f === 0 ? 'okcsv' : 'ok')}` }));
      if (f === 0 && w && !r) api.done(0); if (!u) return; if (f === 1 && w && !r) api.done(1); if (f === 2 && w !== r) { two.add(w); if (two.size === 2) api.done(2); }
    }
    draw();
  });
})();
