/* 論理回路の図で使う部品（gates・adder・latch で共通）。
 * gate(種類, x, y, 名前) … 左上が (x, y)、幅 64・高さ 44。入力は in[0], in[1]、出力は out の座標
 * wire([[x,y],…], 値) … 1 ならオレンジの太線、0 なら灰色 */
(() => {
  const { s, txt } = window.CS;
  const F = { AND: (a, b) => a & b, OR: (a, b) => a | b, XOR: (a, b) => a ^ b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), NOT: a => 1 - a };
  function gate(type, x, y, label) {
    const g = s('g', { transform: `translate(${x},${y})` }), P = (d, c) => g.append(s('path', { d, class: c || 'bx' }));
    const neg = type === 'NAND' || type === 'NOR' || type === 'NOT', w = neg ? 54 : 64;
    if (type === 'AND' || type === 'NAND') P(`M4 0H${w - 26}A22 22 0 0 1 ${w - 26} 44H4Z`);
    else if (type === 'NOT') P(`M8 4L${w - 4} 22L8 40Z`);
    else { P(`M2 0H${w - 34}Q${w - 10} 2 ${w - 2} 22Q${w - 10} 42 ${w - 34} 44H2Q14 22 2 0Z`); if (type === 'XOR') P('M-6 0Q6 22 -6 44', 'ln'); }
    if (neg) g.append(s('circle', { cx: w + 2, cy: 22, r: 5, class: 'bx' }));
    g.append(txt(type === 'NOT' ? 22 : 30, 26, label === undefined ? type : label, 'm s', { style: 'font-size:10.5px;font-weight:700' }));
    const right = neg ? w + 7 : type === 'AND' ? 60 : 62;
    return { el: g, in: type === 'NOT' ? [[x + 8, y + 22]] : [[x + (type.includes('AND') ? 4 : 6), y + 12], [x + (type.includes('AND') ? 4 : 6), y + 32]], out: [x + right, y + 22] };
  }
  const wire = (p, v) => s('polyline', { points: p.map(q => q.join(',')).join(' '), class: v ? 'lna' : 'lns', style: v ? 'stroke-width:3' : 'stroke-width:2.4;stroke:color-mix(in srgb,var(--ink) 40%,var(--card))', 'stroke-linejoin': 'round' });
  const dot = (x, y, v) => s('circle', { cx: x, cy: y, r: 4, class: v ? 'fa' : 'fs' });
  /* 押すと 0/1 が変わる入力 */
  function input(x, y, name, v, fn) {
    const e = s('g', { 'data-hit': 1, role: 'button', tabindex: 0, 'aria-pressed': String(!!v), 'aria-label': `${name} ${v}`, style: 'cursor:pointer' }, s('rect', { x: x - 17, y: y - 17, width: 34, height: 34, rx: 8, class: v ? 'bxk' : 'bx' }), txt(x, y + 6, v, 'm l b mono ' + (v ? 'inv' : '')), name ? txt(x - 24, y + 5, name, 'e b') : null);
    e.addEventListener('click', fn); e.addEventListener('keydown', k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); fn(); } });
    return e;
  }
  const lamp = (x, y, v, name) => s('g', {}, s('circle', { cx: x, cy: y, r: 17, class: v ? 'bxa' : 'bxs', style: v ? 'fill:var(--on)' : '' }), txt(x, y + 6, v, 'm l b mono', v ? { style: 'fill:#111214' } : {}), name ? txt(x + 24, y + 5, name, 'b') : null);
  window.CS.logic = { F, gate, wire, dot, input, lamp };
})();
