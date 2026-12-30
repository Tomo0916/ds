/* common.js — どの単元でも使う、文だけで書ける図と体験。
 * seq    … やり取りの図。actors: A | !B | C（! は攻撃者）  case: 名前  step0: 0>1 | ことば | 説明（0>1! は赤、0>1+ は緑、1>1 はその場の作業）
 * sorter … 分ける練習。cat: 名前  item: 文 | 番号 | 理由
 * boxes  … 箱と矢印。row: A | B | C（!赤 +緑 *青 -うすい。先頭に = をつけると矢印なし） */
(() => {
  const { add, h, s, svg, fit, txt, box, line, arrow, btn, inline } = window.CS;
  const T = (k, v) => window.CS.T(k, v);
  const wrap = (str, n) => { const r = []; let l = ''; let w = 0; for (const c of str) { const cw = c.charCodeAt(0) > 0x2000 ? 1 : .56; if (w + cw > n && !/[、。」）)…]/.test(c)) { r.push(l); l = ''; w = 0; } l += c; w += cw; } if (l) r.push(l); return r; };

  /* 名札の折り返し：英字の言葉と「（」のあとは、なるべく切らない */
  const tag = (str, mw, fs) => { const w = x => [...x].reduce((q, c) => q + (c.charCodeAt(0) > 0x2000 ? 1 : /[A-Z@%]/.test(c) ? .7 : .56), 0) * fs, tk = str.match(/[A-Za-z0-9&+-]+[./・]?|（[^）]*）|（|.[）、。ーァィゥェォッャュョ]*/g) || [str], r = []; let l = ''; for (const x of tk) for (const y of w(x) > mw ? x : [x]) { if (l && w(l + y) > mw && !/^[）、。]/.test(y)) { r.push(l); l = ''; } l += y; } if (l) r.push(l); const z = r.length - 1; if (z > 0 && r[z].length === 1 && r[z - 1].length > 3) { r[z] = r[z - 1].slice(-1) + r[z]; r[z - 1] = r[z - 1].slice(0, -1); } return r; };

  add('seq', (el, t, api) => {
    const act = t('actors').split(' | ').map(a => a.startsWith('!') ? { n: a.slice(1), bad: 1 } : { n: a });
    const cases = t.list('case'); const N = Math.max(1, cases.length);
    const S = Array.from({ length: N }, (_, i) => t.list('step' + i).map(x => { const [m, lab, d] = x.split(' | '); const q = /^(\d)>(\d)([!+]?)$/.exec(m.trim()); return { a: +q[1], b: +q[2], c: q[3], lab: lab || '', d: d || '' }; }));
    let c = 0, k = 1; const stage = h('div', { class: 'seqs' }), say = h('div', { class: 'seqd', 'aria-live': 'polite' }), ctl = h('div', { class: 'row' });
    /* 幅は置かれた場所に合わせる。文字の大きさは、どの幅でも同じ */
    const len = x => [...x].reduce((q, ch) => q + (ch.charCodeAt(0) > 0x2000 ? 1 : .58), 0);
    let W = fit(stage, w => { W = Math.max(300, Math.min(680, w)); draw(); }, window.CS.W0 || 680);
    const seen = new Set();
    function draw() {
      const n = act.length, nar = W < 520, aw = Math.min(150, W / n - (nar ? 5 : 10)), pad = Math.max(aw / 2 + 2, nar ? 0 : n > 3 ? 62 : 80), X = i => pad + i * (W - pad * 2) / (n - 1), fs = nar ? 13 : 14, A = act.map(a => tag(a.n, aw - 5, fs - (nar ? .8 : 0))), hd = Math.max(...A.map(l => l.length)) * 17 + 12;
      const st = S[c]; let y = hd + 34; const g = [], put = (x, y0, l, now) => { const hw = len(l) * 6.7; g.push(txt(Math.max(hw + 3, Math.min(W - hw - 3, x)), y0, l, 'm s2 halo' + (now ? ' b' : ''))); };
      st.slice(0, k).forEach((m, i) => {
        const now = i === k - 1, col = m.c === '!' ? 'lnr' : m.c === '+' ? 'lng' : now ? 'lna' : 'ln', f = m.c === '!' ? 'fr' : m.c === '+' ? 'fg' : now ? 'fa' : 'fk';
        if (m.a === m.b) {
          const ls = wrap(m.lab, 12), w = 176, x = Math.min(Math.max(X(m.a) - w / 2, 2), W - w - 2), hh = ls.length * 17 + 12;
          g.push(box(x, y, w, hh, m.c === '!' ? 'bxr' : m.c === '+' ? 'bxg' : 'bx', 6)); ls.forEach((l, j) => g.push(txt(x + w / 2, y + 19 + j * 17, l, 'm s2' + (now ? ' b' : ''))));
          y += hh + 18;
        } else {
          const ls = wrap(m.lab, Math.max(nar ? Math.min(17, W / 13.5 - 2) : 8, Math.abs(X(m.b) - X(m.a)) / 13.5 - 1)), mx = (X(m.a) + X(m.b)) / 2;
          ls.forEach((l, j) => put(mx, y + 6 + j * 17, l, now)); y += ls.length * 17 + 2;
          const dir = X(m.b) > X(m.a) ? 1 : -1; g.push(arrow(X(m.a) + 5 * dir, y, X(m.b) - 5 * dir, y, col, f)); y += 28;
        }
      });
      const H = y + 4, v = svg(W, H, { class: 'wx', 'aria-label': st.slice(0, k).map(m => `${act[m.a].n}→${act[m.b].n}: ${m.lab}`).join('、') });
      act.forEach((a, i) => { v.append(line(X(i), hd + 4, X(i), H, 'lns')); });
      act.forEach((a, i) => { const ls = A[i]; v.append(box(X(i) - aw / 2, 4, aw, hd, a.bad ? 'bxr' : 'bxk', 8)); ls.forEach((l, j) => v.append(txt(X(i), 4 + hd / 2 - ls.length * 8.5 + 13 + j * 17, l, 'm b' + (nar ? ' s2' : '') + (a.bad ? '' : ' inv')))); });
      g.forEach(e => v.append(e)); stage.replaceChildren(v);
      const m = st[k - 1]; say.innerHTML = `<b>${k}</b><span>${inline(m.d || m.lab)}</span>`;
      const end = k >= st.length; if (end) { seen.add(c); if (seen.size === N) api.done(0); }
      ctl.replaceChildren(btn(T('seqPrev'), () => { k = Math.max(1, k - 1); draw(); }), btn(T('seqNext'), () => { if (k < st.length) k++; draw(); }, 'primary'), btn(T('seqAll'), () => { k = st.length; draw(); }));
      ctl.children[0].disabled = k === 1; ctl.children[1].disabled = end; ctl.children[2].disabled = end;
    }
    if (N > 1) { const pk = window.CS.pick(cases.map((x, i) => [i, x]), 0, v => { c = v; k = 1; draw(); }); el.append(pk.el); }
    el.append(stage, say, ctl); draw();
  });

  add('sorter', (el, t, api) => {
    const cats = t.list('cat'), items = t.list('item').map(x => { const [q, a, w] = x.split(' | '); return { q, a: +a, w: w || '' }; });
    let i = 0, ok = 0, first = true; const box1 = h('div', { class: 'sorter' }); el.append(box1);
    function show() {
      if (i >= items.length) { box1.replaceChildren(h('p', { class: 'sq' }, T('sortEnd', { n: ok, m: items.length })), h('div', { class: 'row' }, btn(T('sortAgain'), () => { i = 0; ok = 0; first = true; show(); }))); api.done(0); return; }
      const it = items[i], fb = h('p', { class: 'msg', 'aria-live': 'polite' }); first = true;
      const bs = cats.map((c, j) => btn(inline(c), () => {
        if (j === it.a) { if (first) ok++; bs.forEach((b, n) => { b.disabled = true; b.classList.toggle('good', n === it.a); }); fb.className = 'msg ok'; fb.innerHTML = `<b>${T('correct')}</b> ` + inline(it.w); nx.hidden = false; }
        else { first = false; bs[j].disabled = true; bs[j].classList.add('bad'); fb.className = 'msg ng'; fb.textContent = T('sortNo'); }
      }));
      const nx = btn(T('sortNext'), () => { i++; show(); }, 'primary'); nx.hidden = true;
      box1.replaceChildren(h('p', { class: 'sn' }, `${i + 1} / ${items.length}`), h('p', { class: 'sq', html: inline(it.q) }), h('div', { class: 'row sc' }, ...bs), fb, h('div', { class: 'row' }, nx));
    }
    show();
  });

  add('boxes', (el, t) => {
    t.list('row').forEach(r => {
      const plain = r.startsWith('='); const cs = (plain ? r.slice(1) : r).split(' | ');
      el.append(h('div', { class: 'bxrow' }, ...cs.flatMap((c, i) => { const m = /^(\*(?=\*\*|[^*])|[!+-])?(.*)$/.exec(c.trim()); const b = h('span', { class: 'bxn ' + ({ '!': 'r', '+': 'g', '*': 'a', '-': 'q' }[m[1]] || ''), html: inline(m[2]).replace(/\/\//g, '<br>') }); return i && !plain ? [h('span', { class: 'bxa', 'aria-hidden': 'true' }, '→'), b] : [b]; })));
    });
  });
})();
