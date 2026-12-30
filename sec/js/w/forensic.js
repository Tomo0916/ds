(() => {
  const { add, h, say, btn, hex, SHA } = window.CS;
  add('volat', (el, t, api) => {
    const ord = [2, 4, 0, 3, 1]; let k = 0; const o = h('div', { style: 'display:grid;gap:6px;margin:8px 0' }), m = say(); el.append(o, h('div', { class: 'row' }, btn(t('reset'), () => { k = 0; m.set(''); draw(); }, 'sm')), m.el); draw();
    function draw() { o.replaceChildren(...ord.map(i => { const b = h('button', { type: 'button', class: 'btn' + (i < k ? ' on' : ''), style: 'text-align:left;justify-content:flex-start', onclick: () => { if (i !== k) { m.set(t('ng'), 'ng'); return; } k++; m.set(t('ok') + ' ' + t('w' + i), 'ok'); draw(); if (k === 5) api.done(0); } }, (i < k ? (i + 1) + '. ' : '') + t('i' + i)); b.disabled = i < k; return b; })); }
  });
  add('evid', (el, t, api) => {
    const A = Array.from('Evidence disk 01', c => c.charCodeAt(0)); let B = [...A]; const o = h('div'), m = say(); el.append(o, h('div', { class: 'row' }, btn(t('fix'), () => { B = [...A]; draw(); })), m.el); draw();
    function draw() {
      const H = x => hex([x]), line = (n, X, f) => h('div', { style: 'margin:10px 0' }, h('p', { class: 'cap' }, n), h('div', { class: 'cellg' }, ...X.map((x, i) => f ? h('button', { type: 'button', class: 'cell ' + (x !== A[i] ? 'r' : ''), style: 'border:0;cursor:pointer;min-height:38px;min-width:38px', onclick: () => { B[i] ^= 1; draw(); } }, H(x)) : h('span', { class: 'cell' }, H(x)))), h('p', { class: 'mono', style: 'font-size:12.5px;overflow-wrap:anywhere;margin:6px 0 0' }, t('h') + ' ' + hex(SHA.sha256(Uint8Array.from(X)))));
      o.replaceChildren(line(t('org'), A, 0), line(t('cp'), B, 1)); const s = A.every((x, i) => x === B[i]); m.set(t(s ? 'same' : 'diff'), s ? 'ok' : 'ng'); if (!s) api.done(0);
    }
  });
})();
