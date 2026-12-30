/* 単元「CPUが命令を実行するしくみ」の体験ツール */
(() => {
  const { add, h, svg, s, txt, box, btn, pick, slider, bin, inline } = window.CS;
  const OP = ['HALT', 'LOAD', 'ADD', 'SUB', 'STORE', 'JMP', 'JZ', 'OUT'], I = (o, n) => OP.indexOf(o) << 4 | (n || 0), NOARG = ['HALT', 'OUT'];
  const PG = {
    p1: { m: [I('LOAD', 14), I('ADD', 15), I('OUT'), I('HALT'), 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 5], code: 4, data: [14, 15] },
    p2: { m: [I('LOAD', 14), I('JZ', 6), I('OUT'), I('SUB', 15), I('STORE', 14), I('JMP', 0), I('HALT'), 0, 0, 0, 0, 0, 0, 0, 5, 1], code: 7, data: [14, 15] },
    p3: { m: [I('LOAD', 13), I('JZ', 8), I('SUB', 15), I('STORE', 13), I('LOAD', 14), I('ADD', 12), I('STORE', 14), I('JMP', 0), I('LOAD', 14), I('OUT'), I('HALT'), 0, 3, 4, 0, 1], code: 11, data: [12, 13, 14, 15] }
  };
  const name = v => { const o = OP[v >> 4]; return o ? (NOARG.includes(o) ? o : `${o} ${v & 15}`) : '？'; };

  add('cpu', (el, t, api) => {
    let k = 'p1', mem, A, PC, IR, ph, out, n, halt, manual, tm = null, sel = -1, hot = -1, touched;
    const head = h('div'), view = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.5em' }), ed = h('div');
    const B = [btn(t('step'), () => { stop(); manual++; step(); }, 'primary'), btn(t('one'), () => { stop(); do step(); while (ph && !halt); }), btn(t('run'), run), btn(t('reset'), () => init(), 'sm')];
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('prog')), pick(['p1', 'p2', 'p3'].map(x => [x, t(x)]), k, x => { k = x; init(); }).el), head, h('div', { class: 'row' }, ...B), msg, view, ed);
    const stop = () => { clearInterval(tm); tm = null; };
    function init(keep) { stop(); if (!keep) { mem = PG[k].m.slice(); touched = false; } A = 0; PC = 0; IR = null; ph = 0; out = []; n = 0; halt = false; manual = 0; hot = -1; sel = -1; msg.textContent = t('m0'); draw(); }
    function run() { stop(); if (halt) init(true); tm = setInterval(() => { if (!el.isConnected || halt || n > 400) return stop(); step(); }, 130); }
    function step() {
      if (halt) return; hot = -1;
      if (ph === 0) { IR = mem[PC]; hot = PC; const p = PC; PC = (PC + 1) & 15; ph = 1; msg.innerHTML = t.html('mf', { p, b: '`' + bin(IR, 8) + '`', q: PC }); }
      else if (ph === 1) { ph = 2; msg.innerHTML = t.html('md', { o: '`' + bin(IR >> 4, 4) + '`', t: name(IR) }); }
      else {
        const o = OP[IR >> 4] || 'HALT', a = IR & 15; ph = 0; n++; let key = o, v = mem[a];
        if (o === 'LOAD') { A = v; hot = a; } if (o === 'ADD') { A = (A + v) & 255; hot = a; } if (o === 'SUB') { A = (A - v) & 255; hot = a; } if (o === 'STORE') { mem[a] = A; hot = a; } if (o === 'JMP') PC = a; if (o === 'JZ') { key = A ? 'JZn' : 'JZy'; if (!A) PC = a; } if (o === 'OUT') out.push(A);
        msg.innerHTML = t.html(key, { n: a, v, a: A });
        if (o === 'HALT') { halt = true; msg.innerHTML += ' <b>' + t('halt') + '</b>'; if (k === 'p1' && manual >= 12 && !touched) api.done(0); if (k === 'p1' && touched && out.includes(100)) api.done(1); if (k === 'p3' && out.includes(12)) api.done(2); }
      }
      draw();
    }
    function draw() {
      const cell = (l, v, c) => h('span', {}, t(l), h('b', { class: c || '' }, v));
      head.replaceChildren(h('div', { class: 'row', style: 'gap:6px' }, ...['fetch', 'decode', 'exec'].map((x, i) => h('span', { class: 'cell ' + (!halt && ph === i ? 'k' : ''), style: 'font-family:inherit;padding:4px 12px' }, `${i + 1}. ${t(x)}`))),
        h('p', { class: 'read' }, cell('pc', PC), cell('a', A), cell('ir', IR === null ? '―' : ph === 1 ? bin(IR, 8) : name(IR))), h('p', { class: 'lbl' }, t('out') + '　', h('b', { class: 'mono', style: 'color:var(--ink);font-size:18px' }, out.join(' ') || '―'), '　　' + t('cyc', { n })));
      view.replaceChildren(h('p', { class: 'lbl' }, `${t('mem')}　${t('hint')}`), h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));grid-auto-flow:row;gap:5px' }, ...mem.map((v, i) => { const isC = i < PG[k].code, isD = PG[k].data.includes(i);
        return h('button', { type: 'button', style: `font:inherit;text-align:left;cursor:pointer;border-radius:8px;padding:4px 8px;line-height:1.5;color:var(--ink);background:${i === hot ? 'var(--accsoft)' : isC || isD ? 'var(--card)' : 'var(--soft)'};border:${i === PC && !halt ? '3px solid var(--acc)' : '1px solid var(--rule)'}`, onclick: () => { stop(); sel = i; draw(); edit(); } }, h('small', { class: 'sub mono' }, String(i).padStart(2, '0') + ' '), h('span', { class: 'mono', style: 'font-size:13px' }, bin(v, 8)), h('b', { class: 'mono', style: 'display:block;font-size:15px;color:' + (isC ? 'var(--acctext)' : isD ? 'var(--blue)' : 'var(--sub)') }, isC ? name(v) : v)); })));
      if (sel < 0) ed.replaceChildren();
    }
    function edit() { const i = sel, inp = h('input', { type: 'text', class: 'in', inputmode: 'numeric', value: mem[i], 'aria-label': t('edit', { n: i }) }); const go = () => { const v = Number(inp.value.normalize('NFKC')); if (!Number.isInteger(v) || v < 0 || v > 255 || !inp.value.trim()) return; mem[i] = v; touched = true; const keep = mem; init(true); mem = keep; draw(); }; inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }); ed.replaceChildren(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('edit', { n: i })), inp, btn(t('save'), go))); }
    init();
  });

  add('pipe', (el, t, api) => {
    let n = 6, on = false, j = false; const st = h('div'), ck = h('input', { type: 'checkbox', onchange: () => { j = ck.checked; draw(true); } }), seen = new Set();
    el.append(slider(t('n'), 3, 12, 1, n, v => String(v), v => { n = v; draw(true); }).el, pick([[false, t('off')], [true, t('on')]], on, v => { on = v; draw(true); }).el, h('label', { class: 'sl', style: 'grid-template-columns:auto 1fr' }, ck, t('jmp')), st);
    function draw(u) {
      const rows = []; let c = 0; const J = j && n > 3;
      for (let i = 0; i < n; i++) { rows.push([i + 1, c, false]); if (on) { if (J && i === 3) { rows.push(['×', c + 1, true, 2], ['×', c + 2, true, 1]); c += 3; } else c += 1; } else c += 3; }
      const last = Math.max(...rows.filter(r => !r[2]).map(r => r[1] + 3)), H = rows.length * 24 + 26, u0 = Math.min(26, 670 / last), g = svg(720, H, { 'aria-label': t('tot', { n, c: last, x: (last / n).toFixed(2) }) }), C = ['bxb', 'bxa', 'bxg'];
      for (let x = 0; x < last; x++) if (last < 20 || x % 5 === 4) g.append(txt(40 + x * u0 + u0 / 2, 14, x + 1, 'm s'));
      rows.forEach(([l, x, dead, len], i) => { g.append(txt(28, 38 + i * 24, l, 'e s' + (dead ? ' r' : ''))); for (let p = 0; p < (len || 3); p++) { g.append(box(40 + (x + p) * u0, 22 + i * 24, u0 - 2, 21, dead ? 'bxs' : C[p], 4)); if (u0 > 15) g.append(txt(40 + (x + p) * u0 + u0 / 2 - 1, 37 + i * 24, dead ? '×' : t('FDE'[p]), 'm s')); } });
      st.replaceChildren(g, h('p', { class: 'msg' }, h('b', {}, t('tot', { n, c: last, x: (last / n).toFixed(2) }))), h('p', { class: 'msg' }, on && J ? t('flush') : ''));
      if (!u) return; if (n === 12) { seen.add(on); if (seen.size === 2) api.done(0); } if (on && J) api.done(1);
    }
    draw();
  });
})();
