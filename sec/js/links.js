/* links.js — 「知識のつながり」の画面（#/links、#/links/@部、#/links/単元）。
 * つながりは text/ja/links.txt に1行ずつ書く。発想の地図の線（toc.js の from）は、自動で「次の発想を生んだ」として入る。 */
window.CS.links = (() => {
  const { h, s, svg, txt, inline } = window.CS;
  const KIND = { part: 'kPart', grow: 'kGrow', atk: 'kAtk', def: 'kDef', same: 'kSame', rule: 'kRule', need: 'kNeed', cs: 'kCs' };
  function read(src) {
    const L = [], C = {}, skip = [];
    src.split('\n').forEach((x, i) => {
      if (!x.trim() || x.startsWith('#')) return; const [l, why] = x.split(' | '), [a, k, b, w] = l.trim().split(/\s+/);
      if (k === 'skip' || a === 'skip') { skip.push([k, b]); return; } if (k === 'title') { C[a] = why; return; }
      L.push({ a, k, b, w, why: (why || '').trim(), at: i + 1 });
    });
    return { L, C, skip };
  }
  /* 地図の線を足して、組ごとに1本にまとめる */
  function merge(L, UNITS, e) {
    const R = L.map(x => ({ ...x })), has = new Map(); R.filter(x => x.k !== 'cs').forEach(x => has.set([x.a, x.b].sort().join('>'), x));
    UNITS.forEach(u => (u.from || []).forEach(f => { const o = has.get([f, u.id].sort().join('>')); if (o) o.next = [f, u.id]; else R.push({ a: f, k: 'grow', b: u.id, why: e[f + '>' + u.id] || '' }); }));
    return R;
  }
  const wrap = (x, n) => { if (x.length <= n) return [x]; const m = Math.ceil(x.length / 2); let c = Math.min(n, m + 1); const p = [...x].map((ch, i) => 'をにのがはで、・と'.includes(ch) ? i + 1 : 0).filter(i => i && i <= n && x.length - i <= n); if (p.length) c = p.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a); return [x.slice(0, c), x.slice(c, c + n)]; };

  function view(o) {
    const { main, UNITS, PARTS, ui, T, A, isReady, unitNo, sub, data } = o, { L, C } = data, all = merge(L, UNITS, ui.e);
    const by = id => UNITS.find(u => u.id === id), name = id => A.plain(ui.m[id] || ui.t[id]), csIds = [...new Set(all.filter(x => x.k === 'cs').map(x => x.b))], wide = window.innerWidth >= 760;
    const deg = {}; all.forEach(x => { deg[x.a] = (deg[x.a] || 0) + 1; if (x.k !== 'cs') deg[x.b] = (deg[x.b] || 0) + 1; });
    const back = (href, k) => h('div', { class: 'lhead' }, h('a', { class: 'back', href }, T(k)));
    const go = id => { location.hash = '#/links/' + id; };

    /* 全体の図 */
    function net(focus, kind) {
      const W = wide ? 960 : 360, H = wide ? 560 : 660, g = svg(W, H, { class: 'net', 'aria-label': T('linksT') });
      const at = wide ? [[480, 40], [170, 130], [480, 170], [790, 130], [130, 330], [390, 370], [650, 370], [850, 330]] : [[180, 26], [92, 122], [268, 122], [92, 272], [268, 272], [92, 432], [268, 432], [92, 580]], csAt = wide ? [480, 510] : [268, 580], pos = {};
      const ringR = n => n < 2 ? 0 : Math.max(24, n * (wide ? 4.6 : 4.1));
      const clus = (ids, [cx, cy]) => { const R = ringR(ids.length); ids.forEach((id, i) => { const a = -Math.PI / 2 + i / ids.length * 2 * Math.PI; pos[id] = [cx + R * Math.cos(a), cy + R * Math.sin(a)]; }); return R; };
      const box = PARTS.map((p, i) => { const us = UNITS.filter(u => u.part === p.id).map(u => u.id); return { id: p.id, us, c: at[i], R: clus(us, at[i]), t: ui.parts[p.id].t, n: i }; });
      const cr = clus(csIds.map(x => 'cs:' + x), csAt); box.push({ id: 'cs', us: [], c: csAt, R: cr, t: T('csName'), n: null });
      const inP = id => id.startsWith('cs:') ? 'cs' : by(id).part;
      const lines = all.map(x => { const b = x.k === 'cs' ? 'cs:' + x.b : x.b, [x1, y1] = pos[x.a], [x2, y2] = pos[b], mx = (x1 + x2) / 2, my = (y1 + y2) / 2, q = .18, on = kind ? x.k === kind : focus ? (inP(x.a) === focus || inP(b) === focus) : null;
        return [on, s('path', { d: `M${x1.toFixed(1)},${y1.toFixed(1)} Q${(mx + (W / 2 - mx) * q).toFixed(1)},${(my + (H / 2 - my) * q).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`, class: `ne k-${x.k}` + (on === null ? '' : on ? ' on' : ' off') })]; });
      lines.sort((a, b) => (a[0] ? 1 : 0) - (b[0] ? 1 : 0)).forEach(x => g.append(x[1]));
      box.forEach(b => {
        const [cx, cy] = b.c, G = s('g', { class: 'nc' + (focus === b.id ? ' sel' : ''), role: 'button', tabindex: 0, 'data-hit': 1, 'aria-label': b.t }, s('circle', { cx, cy, r: Math.max(30, b.R + 13), class: 'nb' }));
        (b.id === 'cs' ? csIds.map(x => 'cs:' + x) : b.us).forEach(id => { const [x, y] = pos[id]; const cs = id.startsWith('cs:'); G.append(cs ? s('rect', { x: x - 5, y: y - 5, width: 10, height: 10, rx: 2, class: 'nd cs' }) : s('circle', { cx: x, cy: y, r: Math.min(10, 4 + (deg[id] || 0) * .28), class: 'nd' + (isReady(id) ? '' : ' off') })); });
        const lab = b.n === null ? [T('csName')] : [T('part', { n: b.n }), ...(b.us.length > 1 || wide ? wrap(A.plain(b.t), 8) : [])], y0 = b.R > 20 ? cy - (lab.length - 1) * 7.5 + 4 : cy + (wide ? 26 : 25);
        lab.forEach((l, i) => G.append(txt(cx, y0 + i * 15, l, 'm nl' + (i ? '' : ' b'))));
        const f = () => go('@' + b.id); G.addEventListener('click', f); G.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); g.append(G);
      });
      return h('div', { class: 'netw' }, g);
    }
    const legend = (cur, on) => h('div', { class: 'legend' }, ...Object.keys(KIND).map(k => h('button', { type: 'button', class: `lg k-${k}` + (cur === k ? ' on' : ''), 'aria-pressed': String(cur === k), onclick: () => on(cur === k ? null : k) }, h('i', {}), T(KIND[k]), h('small', {}, String(all.filter(x => x.k === k).length)))));
    const row = id => h('a', { class: 'lrow' + (isReady(id) ? '' : ' off'), href: '#/links/' + id }, h('i', {}, String(unitNo(id))), h('span', { html: inline(ui.t[id]) }), h('small', {}, T('linksCount', { n: deg[id] || 0 })));

    function overview() {
      const hold = h('div'), lg = h('div'); let kind = null; const draw = () => { hold.replaceChildren(net(null, kind)); lg.replaceChildren(legend(kind, k => { kind = k; draw(); })); }; draw();
      const hubs = UNITS.filter(u => isReady(u.id)).sort((a, b) => (deg[b.id] || 0) - (deg[a.id] || 0)).slice(0, 8);
      main.replaceChildren(back('#/', 'back'), h('header', { class: 'hh' }, h('h1', {}, T('linksT')), h('p', { class: 'lead', html: inline(T('linksLead')) })), hold, h('p', { class: 'ld' }, T('linksKind')), lg,
        h('section', { class: 'lsec' }, h('h2', {}, T('linksHub')), h('p', { class: 'ld' }, T('linksHubD')), h('div', { class: 'lrows' }, ...hubs.map(u => row(u.id)))), h('p', { class: 'ld' }, T('linksN', { u: UNITS.length, c: csIds.length, n: all.length })));
      document.title = T('linksT') + ' | ' + A.plain(ui.title);
    }
    function part(id) {
      const p = PARTS.find(x => x.id === id), cs = id === 'cs'; const t = cs ? T('csBase') : A.plain(ui.parts[id].t), us = cs ? [] : UNITS.filter(u => u.part === id);
      const list = cs ? csIds.map(c => h('div', { class: 'csb' }, h('a', { class: 'lrow cs', href: '../cs/#/' + c }, h('i', {}, '■'), h('span', {}, C[c] || c)), ...all.filter(x => x.k === 'cs' && x.b === c).map(x => rel(x.a, x, 'cs')))) : us.map(u => row(u.id));
      main.replaceChildren(back('#/links', 'linksAll'), h('header', { class: 'hh' }, h('p', { class: 'kick' }, cs ? T('csName') : T('part', { n: PARTS.indexOf(p) })), h('h1', {}, t), h('p', { class: 'ld' }, T('linksPick'))), h('div', { class: 'lrows' }, ...list), net(id, null));
      document.title = t + ' | ' + T('linksT');
    }
    const rel = (id, x, k) => h('div', { class: `lrel k-${k}` + (isReady(id) ? '' : ' off') }, h('a', { class: 'lt2', href: '#/links/' + id }, h('i', {}, String(unitNo(id))), h('b', {}, name(id))), h('p', { html: inline(x.why) }), isReady(id) ? h('a', { class: 'rd', href: '#/' + id }, T('linksRead')) : h('span', { class: 'rd off' }, T('soon')));

    /* 1つの単元：先に知ること、この先で出てくる所、攻撃と守り */
    function one(id) {
      const Z = { gGrowIn: [], gPartOut: [], gNeedOut: [], gCs: [], gGrowOut: [], gPartIn: [], gNeedIn: [], gAtkIn: [], gAtkOut: [], gDefIn: [], gDefOut: [], gRuleIn: [], gRuleOut: [], gSame: [] };
      all.forEach(x => { if (x.k === 'cs') { if (x.a === id) Z.gCs.push([x.b, x]); return; } if (x.a !== id && x.b !== id) return; const out = x.a === id, y = out ? x.b : x.a;
        ({ grow: out ? Z.gGrowOut : Z.gGrowIn, part: out ? Z.gPartOut : Z.gPartIn, need: out ? Z.gNeedOut : Z.gNeedIn, atk: out ? Z.gAtkOut : Z.gAtkIn, def: out ? Z.gDefOut : Z.gDefIn, rule: out ? Z.gRuleOut : Z.gRuleIn, same: Z.gSame })[x.k].push([y, x]); });
      const ord = v => v.sort((a, b) => unitNo(a[0]) - unitNo(b[0])); Object.keys(Z).forEach(k => k !== 'gCs' && ord(Z[k]));
      const zone = { zBefore: ['gGrowIn', 'gPartOut', 'gNeedOut', 'gCs'], zAfter: ['gGrowOut', 'gPartIn', 'gNeedIn'], zAround: ['gAtkIn', 'gDefIn', 'gAtkOut', 'gDefOut', 'gRuleIn', 'gRuleOut', 'gSame'] };
      const get = z => zone[z].flatMap(k => Z[k].map(v => [...v, k]));
      /* 図 */
      const B = get('zBefore'), F = get('zAfter'), R = get('zAround'), W = wide ? 760 : 360, bw = wide ? 220 : 134, bh = 40, gap = 8, top = 26, n = Math.max(B.length, F.length, 2), h1 = n * (bh + gap), cy = top + h1 / 2, y2 = top + h1 + 34, rr = Math.ceil(R.length / 2), H = R.length ? y2 + rr * (bh + gap) + 2 : top + h1 + 4, cw = wide ? 150 : 64, g = svg(W, H, { class: 'ego', 'aria-label': T('linksOf', { t: name(id) }) });
      const node = (v, x, y, side) => { const [y0, x0, k] = v, cs = k === 'gCs', lab = cs ? A.plain(C[y0] || y0) : name(y0), ls = wrap(lab.length > 18 ? lab.slice(0, 17) + '…' : lab, wide ? 16 : 9), kk = x0.k; const cx = W / 2, ex = side === 'l' ? x + bw : side === 'r' ? x : x + bw / 2, ey = side === 'd' ? y : y + bh / 2, sx = side === 'l' ? cx - cw / 2 : side === 'r' ? cx + cw / 2 : cx, sy = side === 'd' ? cy + 34 : cy + (ey - cy) * .12;
        g.append(s('path', { d: side === 'd' ? `M${sx},${sy} C${sx},${(sy + 40).toFixed(0)} ${ex},${ey - 26} ${ex},${ey}` : `M${sx},${sy.toFixed(1)} C${(sx + ex) / 2},${sy.toFixed(1)} ${(sx + ex) / 2},${ey} ${ex},${ey}`, class: `ne on k-${kk}` }));
        const G = s('g', { class: `en k-${kk}` + (!cs && !isReady(y0) ? ' off' : ''), role: 'link', tabindex: 0, 'data-hit': 1, 'aria-label': lab }, s('rect', { x, y, width: bw, height: bh, rx: 9 }), ...ls.map((l, i) => txt(x + bw / 2, y + (ls.length > 1 ? 17 + i * 15 : 24.5), l, 'm')));
        const f = () => { if (cs) location.href = '../cs/#/' + y0; else go(y0); }; G.addEventListener('click', f); G.addEventListener('keydown', e => { if (e.key === 'Enter') f(); }); return G; };
      const N = []; const col = (V, x, side) => V.forEach((v, i) => N.push(node(v, x, top + (h1 - V.length * (bh + gap)) / 2 + i * (bh + gap) + gap / 2, side))); col(B, 1, 'l'); col(F, W - bw - 1, 'r');
      R.forEach((v, i) => N.push(node(v, i % 2 ? W - bw - 1 - (wide ? 90 : 0) : 1 + (wide ? 90 : 0), y2 + Math.floor(i / 2) * (bh + gap), 'd')));
      const cl = wrap(name(id), wide ? 9 : 4).length > 1 && !wide ? name(id).match(/.{1,4}/g) : wrap(name(id), 9), ch = Math.max(56, cl.length * 16 + 22);
      g.append(...N, s('rect', { x: W / 2 - cw / 2, y: cy - ch / 2, width: cw, height: ch, rx: 11, class: 'ec' }), ...cl.map((l, i) => txt(W / 2, cy + 5 - (cl.length - 1) * 8 + i * 16, l, 'm b inv')));
      if (B.length) g.append(txt(1 + bw / 2, 15, T('zBefore').replace(/、.*/, wide ? '$&' : ''), 'm b zt')); if (F.length) g.append(txt(W - bw / 2 - 1, 15, T('zAfter').replace(/、.*/, wide ? '$&' : ''), 'm b zt')); if (R.length) g.append(txt(W / 2, y2 - 9, T('zAround'), 'm b zt'));
      const secs = Object.keys(zone).filter(z => get(z).length).map(z => h('section', { class: 'lsec' }, h('h2', {}, T(z)), ...zone[z].filter(k => Z[k].length).map(k => h('div', { class: 'lgrp' }, h('h3', {}, T(k)), ...Z[k].map(([y, x]) => k === 'gCs' ? h('div', { class: 'lrel k-cs' }, h('a', { class: 'lt2', href: '../cs/#/' + y }, h('i', {}, '■'), h('b', {}, C[y] || y)), h('p', { html: inline(x.why) }), h('a', { class: 'rd', href: '../cs/#/' + y }, T('linksRead'))) : rel(y, x, x.k))))));
      main.replaceChildren(h('div', { class: 'lhead' }, h('a', { class: 'back', href: '#/links' }, T('linksAll')), h('a', { class: 'back', href: '#/links/@' + by(id).part }, T('part', { n: PARTS.findIndex(p => p.id === by(id).part) }))),
        h('header', { class: 'hh' }, h('h1', { html: `<span class="no">${unitNo(id)}</span>` + inline(ui.t[id]) }), isReady(id) ? h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/' + id }, T('linksOpen'))) : h('p', { class: 'ld' }, T('soon'))), h('div', { class: 'netw' }, g), ...secs);
      document.title = T('linksOf', { t: name(id) }) + ' | ' + A.plain(ui.title);
    }
    if (sub && sub[0] === '@' && (sub === '@cs' || PARTS.some(p => '@' + p.id === sub))) part(sub.slice(1)); else if (sub && by(sub)) one(sub); else overview();
  }
  return { read, merge, view };
})();
