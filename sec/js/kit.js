/* kit.js — 体験ツールと図で使う共通の部品。
 * 登録：CS.add('名前', (el, t, api) => { … })
 *   el  … 描く場所    t('キー', {値}) … 本文ファイルに書いた文言
 *   api.done(i) … i 番目の「やってみよう」の課題を達成にする */
window.CS = (() => {
  const { inline, esc } = window.CSParse;
  const NS = 'http://www.w3.org/2000/svg';
  const reg = {};
  function put(e, kids) { for (const k of [].concat(kids)) if (k !== null && k !== undefined && k !== false) e.append(k); return e; }
  function mk(e, at) {
    for (const k in at || {}) {
      const v = at[k];
      if (v === null || v === undefined || v === false) continue;
      if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    return e;
  }
  const h = (tag, at, ...kids) => put(mk(document.createElement(tag), at), kids);
  const s = (tag, at, ...kids) => put(mk(document.createElementNS(NS, tag), at), kids);
  /* 図。横に長い図ほど、せまい画面で文字が小さくなるので、幅で組を分けて sec.css で文字を大きくする */
  const svg = (w, hh, at, ...kids) => s('svg', { viewBox: `0 0 ${w} ${hh}`, role: 'img', class: w >= 600 ? 'wl' : w >= 460 ? 'wm' : 'ws', ...at }, ...kids);
  /* 描く場所の本当の幅を知らせる。はじめは def、置かれて幅が分かったら on(幅) を呼ぶ */
  const fit = (el, on, def) => { if (window.ResizeObserver) { let w = def; new ResizeObserver(e => { const n = Math.round(e[0].contentRect.width); if (n && Math.abs(n - w) > 12) { w = n; on(n); } }).observe(el); } return def; };
  const txt = (x, y, str, cls, at) => s('text', { x, y, class: cls || '', ...at }, String(str));
  const box = (x, y, w, hh, cls, r) => s('rect', { x, y, width: w, height: hh, rx: r === undefined ? 8 : r, class: cls || 'bx' });
  const line = (x1, y1, x2, y2, cls) => s('line', { x1, y1, x2, y2, class: cls || 'ln' });
  const path = (d, cls, at) => s('path', { d, class: cls || 'ln', ...at });
  /* 矢印：先の三角も線と同じ色でかく */
  function arrow(x1, y1, x2, y2, cls, fill) {
    const a = Math.atan2(y2 - y1, x2 - x1), k = 9, w = 0.42;
    const bx = x2 - Math.cos(a) * k * .8, by = y2 - Math.sin(a) * k * .8;
    return s('g', {}, line(x1, y1, bx, by, cls || 'ln'), s('polygon', { class: fill || 'fk', points: [[x2, y2], [x2 - k * Math.cos(a - w), y2 - k * Math.sin(a - w)], [x2 - k * Math.cos(a + w), y2 - k * Math.sin(a + w)]].map(p => p.map(v => v.toFixed(1)).join(',')).join(' ') }));
  }
  const btn = (label, fn, cls) => h('button', { type: 'button', class: 'btn ' + (cls || ''), onclick: fn, html: label });
  /* 0/1 のスイッチの列。labels[i] は重み。neg: 符号の桁を目立たせる */
  function bits(n, o) {
    o = o || {}; let v = (o.value || 0) >>> 0;
    const get = i => (v >>> (n - 1 - i)) & 1;
    const bs = Array.from({ length: n }, (_, i) => h('button', { type: 'button', class: 'sw' + (o.neg && i === 0 ? ' neg' : '') + (o.cls ? ' ' + o.cls(i) : ''), 'aria-pressed': 'false', onclick: () => { v = (v ^ (1 << (n - 1 - i))) >>> 0; draw(); if (o.on) o.on(v); } }));
    const row = h('div', { class: 'bitrow' }, ...bs);
    function draw() { bs.forEach((b, i) => { const x = get(i); b.setAttribute('aria-pressed', x ? 'true' : 'false'); b.replaceChildren(...(o.labels ? [h('small', {}, o.labels[i])] : []), String(x)); b.setAttribute('aria-label', (o.labels ? o.labels[i] + ': ' : '') + x); }); }
    draw();
    return { el: row, get v() { return v; }, set(x) { v = x >>> 0; draw(); if (o.on) o.on(v); }, disable(d) { bs.forEach(b => { b.disabled = d; }); } };
  }
  /* 項目つきスライダー */
  function slider(label, min, max, step, value, fmt, on) {
    const out = h('output', { class: 'mono' }, fmt(value));
    const inp = h('input', { type: 'range', min, max, step, value, 'aria-label': label });
    const val = () => min + Math.round((+inp.value - min) / step) * step;
    inp.addEventListener('input', () => { out.textContent = fmt(val()); on(val()); });
    return { el: h('label', { class: 'sl' }, h('span', { html: inline(label) }), inp, out), get v() { return val(); }, set(x) { inp.value = x; out.textContent = fmt(x); on(+inp.value); } };
  }
  /* 切り替えボタン（どれか1つを選ぶ） */
  function pick(items, value, on) {
    const bs = items.map(([v, l]) => btn(inline(l), () => { set(v); on(v); }, 'sm'));
    const set = v => items.forEach(([x], i) => { bs[i].classList.toggle('on', x === v); bs[i].setAttribute('aria-pressed', String(x === v)); });
    set(value);
    return { el: h('div', { class: 'row', role: 'group' }, ...bs), set };
  }
  const bin = (v, n) => (v >>> 0).toString(2).padStart(n, '0').slice(-n);
  /* 毎回同じならびになる乱数 */
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const anim = () => !(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  const el0 = (c, x) => h('p', { class: 'msg ' + (c || ''), html: inline(x) });
  /* 結果を1行で出す場所 */
  function say() { const e = h('p', { class: 'msg', 'aria-live': 'polite' }); return { el: e, set(x, c) { e.className = 'msg ' + (c || ''); e.innerHTML = inline(x); } }; }
  const cells = (a, cls) => h('div', { class: 'cellg' }, ...a.map((x, i) => h('span', { class: 'cell ' + (typeof cls === 'function' ? cls(i, x) || '' : cls || '') }, String(x))));
  const inp = (v, on, at) => { const e = h('input', { type: 'text', autocomplete: 'off', spellcheck: 'false', ...at }); e.value = v; e.addEventListener('input', () => on(e.value)); return e; };
  const hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  const utf8 = x => new TextEncoder().encode(x);
  return { p: el0, say, cells, inp, hex, utf8, reg, add: (n, f) => { reg[n] = f; }, h, s, svg, fit, txt, box, line, path, arrow, btn, put, bits, slider, pick, bin, rng, anim, inline, esc, onMissing: null };
})();
