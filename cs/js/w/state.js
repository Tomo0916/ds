/* 講座「状態で考える：ありえないことを、起こせなくする」 */
(() => {
  const { add, h, s, svg, txt, line, path, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  /* 印の並び：1=曲がある 2=読みこみ中 4=再生中 8=エラー。意味があるのは 0, 2, 1, 5, 8 */
  add('flagsui', (el, t, api) => {
    const OK = [0, 2, 1, 5, 8], bad = new Set(), saw = new Set(); let m = 0, v = 0; const view = h('div'), why = f => OK.includes(f) ? null : f & 8 && f & 2 ? 'b1' : f & 8 && f & 4 ? 'b2' : f & 4 && !(f & 1) ? 'b0' : f & 8 ? 'b4' : 'b3';
    el.append(row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), m, x => { m = +x; if (m && !OK.includes(v)) v = 0; draw(1); }).el), view);
    function draw(u) {
      const w = why(v), B = m ? h('div', { class: 'row' }, ...OK.map((f, i) => btn(t('q' + i), () => { v = f; saw.add(f); draw(1); }, f === v ? 'on' : ''))) : h('div', { class: 'row' }, ...[0, 1, 2, 3].map(i => { const b = btn(t('f' + i), () => { v ^= 1 << i; draw(1); }, v >> i & 1 ? 'on' : ''); b.setAttribute('aria-pressed', v >> i & 1 ? 'true' : 'false'); return b; }));
      const L = []; if (v & 2) L.push(t('load')); if (v & 8) L.push(t('err')); if (v & 4) L.push(t('play')); else if (v & 1) L.push(t('stop')); if (!L.length) L.push(t('nil'));
      const scr = h('div', { style: `border:2px solid var(${w ? '--ng' : '--line'});border-radius:14px;padding:14px;margin:12px 0;min-height:104px;background:var(--soft)` }, h('p', { class: 'lbl', style: 'margin-top:0' }, t('scr')), ...L.map(x => h('p', { style: 'margin:4px 0;font-weight:700' }, x)));
      const N = m ? 5 : 16, g = h('div', { role: 'img', 'aria-label': t('aria'), style: 'display:grid;grid-template-columns:repeat(8,1fr);gap:5px;max-width:420px' }, ...(m ? OK : Array.from({ length: 16 }, (_, i) => i)).map(f => h('i', { style: `display:block;height:26px;border-radius:5px;background:var(${OK.includes(f) ? '--ok' : '--ng'});opacity:${f === v ? 1 : .35};outline:${f === v ? '3px solid var(--ink)' : 'none'}` })));
      view.replaceChildren(B, scr, h('div', { class: 'read' }, rd(t('n'), t('kumi', { n: N })), rd(t('okn'), t('kumi', { n: 5 }), 'ok')), g, msg(t(w || (m ? 's1' : 's0')), w ? 'ng' : '')); if (!u) return; if (!m && w) { bad.add(v); if (bad.size >= 3) api.done(0); } if (m && saw.size === 5) api.done(1);
    }
    draw();
  });

  add('microwave', (el, t, api) => {
    /* 状態 0止 1温 2完 3開、出来事 0開ける 1閉める 2スタート 3時間切れ 4とりけし、-1 は変わらない */
    const ORG = [[3, -1, 1, -1, -1], [-1, -1, -1, 2, 0], [3, -1, -1, -1, 0], [-1, 0, 1, -1, -1]]; let T = ORG.map(r => r.slice()), q = 0, door = 0, H = [], res = null; const view = h('div'); el.append(view);
    const can = (s, d, e) => e === 0 ? !d : e === 1 ? d : e === 3 ? s === 1 : true, nx = (s, d, e) => [T[s][e] < 0 ? s : T[s][e], e === 0 ? 1 : e === 1 ? 0 : d];
    const search = () => { const P = { '0,0': null }, Q = [[0, 0]]; let heat = false; while (Q.length) { const [a, d] = Q.shift(); if (a === 1) heat = true; if (a === 1 && d) { const L = []; let k = a + ',' + d; while (P[k]) { L.unshift(P[k][1]); k = P[k][0]; } return { n: Object.keys(P).length, L }; } for (let e = 0; e < 5; e++) if (can(a, d, e)) { const [b, c] = nx(a, d, e), k = b + ',' + c; if (!(k in P)) { P[k] = [a + ',' + d, e]; Q.push([b, c]); } } } return { n: Object.keys(P).length, heat }; };
    function draw() {
      const bad = q === 1 && door, g = svg(480, 170, { 'aria-label': t('aria') }); g.append(s('rect', { x: 100, y: 12, width: 280, height: 146, rx: 10, style: 'fill:var(--soft);stroke:var(--line);stroke-width:2.5' }), s('rect', { x: 116, y: 28, width: 180, height: 114, rx: 6, style: `fill:${q === 1 ? 'color-mix(in srgb,var(--acc) 35%,var(--card))' : 'var(--card)'};stroke:var(--line)` }), txt(338, 66, t('q' + q), 'm b xl'), s('circle', { cx: 338, cy: 108, r: 15, style: `fill:var(${q === 1 ? '--acc' : '--rule'})` }));
      g.append(s('ellipse', { cx: 206, cy: 122, rx: 42, ry: 9, class: 'fk' })); if (q === 1) [0, 1, 2].forEach(i => { const p = path(`M${156 + i * 40} 48q10 10 0 20t0 20`, 'ln lna'); p.style.cssText = 'fill:none;stroke-width:3'; g.append(p); }); if (door) { g.append(s('polygon', { points: '116,28 40,46 40,150 116,142', style: 'fill:color-mix(in srgb,var(--blue) 25%,var(--card));stroke:var(--line);stroke-width:2' })); if (bad) [0, 1, 2].forEach(i => { const p = path(`M${88 - i * 26} ${60 + i * 6}q-9 12 0 24t0 24`, 'ln lnr'); p.style.cssText = 'fill:none;stroke-width:4'; g.append(p); }); } else g.append(s('rect', { x: 116, y: 28, width: 180, height: 114, rx: 6, style: 'fill:color-mix(in srgb,var(--blue) 18%,transparent);stroke:var(--line);stroke-width:2' }));
     
      const ev = h('div', { class: 'row' }, ...[0, 1, 2, 3, 4].map(e => { const b = btn(t('e' + e), () => { [q, door] = nx(q, door, e); H.push(e); res = null; draw(); if (q === 1 && door) api.done(0); }); b.disabled = !can(q, door, e); return b; }));
      const cell = (a, e) => h('td', { style: 'padding:3px;text-align:center' }, btn(T[a][e] < 0 ? '－' : t('q' + T[a][e]), () => { T[a][e] = T[a][e] >= 3 ? -1 : T[a][e] + 1; res = null; q = 0; door = 0; H = []; draw(); }, 'sm' + (a === q ? ' ' : ''))), tb = h('div', { class: 'scroll' }, h('table', { class: 't', style: 'min-width:0' }, h('tr', {}, h('th', {}, t('at')), ...[0, 1, 2, 3, 4].map(e => h('th', { style: 'text-align:center;font-size:12.5px;padding:4px 2px' }, t('e' + e)))), ...[0, 1, 2, 3].map(a => h('tr', { style: a === q ? 'background:var(--accsoft)' : '' }, h('td', { style: 'font-weight:700;font-size:13px' }, `${t('q' + a)}：${t('n' + a)}`), ...[0, 1, 2, 3, 4].map(e => cell(a, e))))));
      tb.querySelectorAll('td button').forEach((b, i) => { const a = Math.floor(i / 5), e = i % 5; b.style.minWidth = '44px'; b.setAttribute('aria-label', `${t('n' + a)}、${t('e' + e)}：${T[a][e] < 0 ? '－' : t('n' + T[a][e])}`); });
      const R = !res ? msg(t(bad ? 'bad' : H.length ? 'fine' : 's0'), bad ? 'ng' : '') : res.L ? h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, h('b', { class: 'ng' }, t('ng', { n: res.n })), ' ', h('b', {}, res.L.map(e => t('e' + e)).join(' → '))) : msg(t(res.heat ? 'ok' : 'no', { n: res.n }), res.heat ? 'ok' : 'ng');
      view.replaceChildren(ev, g, h('p', {}, h('span', { class: 'lbl' }, t('now') + '：'), h('b', { class: bad ? 'ng' : '' }, t('n' + q)), '　', h('span', { class: 'lbl' }, t('hist') + '：'), H.slice(-6).map(e => t('e' + e)).join(' → ')), tb, h('div', { class: 'row' }, btn(t('all'), () => { res = search(); draw(); if (!res.L && res.heat) api.done(1); }, 'primary'), btn(t('reset'), () => { q = 0; door = 0; H = []; res = null; draw(); }, 'sm'), btn(t('orig'), () => { T = ORG.map(r => r.slice()); q = 0; door = 0; H = []; res = null; draw(); }, 'sm')), R);
    }
    draw();
  });
})();
