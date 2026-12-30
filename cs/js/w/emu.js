/* 技術の紹介「昔のゲーム機を、中で動かす」。小さな CHIP-8 の機械と、この記事のために書いた2つのプログラム */
(() => {
  const { add, h, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), sm = x => h('p', { class: 'lbl', style: 'margin:.4em 0 0' }, x);
  const hex = (n, w) => n.toString(16).toUpperCase().padStart(w, '0');
  const FONT = [0xF0, 0x90, 0x90, 0x90, 0xF0, 0x20, 0x60, 0x20, 0x20, 0x70, 0xF0, 0x10, 0xF0, 0x80, 0xF0, 0xF0, 0x10, 0xF0, 0x10, 0xF0, 0x90, 0x90, 0xF0, 0x10, 0x10, 0xF0, 0x80, 0xF0, 0x10, 0xF0, 0xF0, 0x80, 0xF0, 0x90, 0xF0, 0xF0, 0x10, 0x20, 0x40, 0x40, 0xF0, 0x90, 0xF0, 0x90, 0xF0, 0xF0, 0x90, 0xF0, 0x10, 0xF0, 0xF0, 0x90, 0xF0, 0x90, 0x90, 0xE0, 0x90, 0xE0, 0x90, 0xE0, 0xF0, 0x80, 0x80, 0x80, 0xF0, 0xE0, 0x90, 0x90, 0x90, 0xE0, 0xF0, 0x80, 0xF0, 0x80, 0xF0, 0xF0, 0x80, 0xF0, 0x80, 0x80];
  const machine = rom => { const M = { mem: new Uint8Array(4096), V: new Uint8Array(16), I: 0, pc: 0x200, dt: 0, stack: [], scr: new Uint8Array(2048), key: new Uint8Array(16), n: 0 }; M.mem.set(FONT, 0); rom.forEach((w, i) => { M.mem[0x200 + i * 2] = w >> 8; M.mem[0x201 + i * 2] = w & 255; }); return M; };
  const step = M => {
    const { V, mem, scr } = M, op = mem[M.pc] << 8 | mem[M.pc + 1], x = op >> 8 & 15, y = op >> 4 & 15, n = op & 15, nn = op & 255, a = op & 4095; M.pc += 2; M.n++;
    switch (op >> 12) {
      case 0: if (op === 0x00E0) scr.fill(0); else if (op === 0x00EE) M.pc = M.stack.pop(); break;
      case 1: M.pc = a; break;
      case 2: M.stack.push(M.pc); M.pc = a; break;
      case 3: if (V[x] === nn) M.pc += 2; break;
      case 4: if (V[x] !== nn) M.pc += 2; break;
      case 6: V[x] = nn; break;
      case 7: V[x] += nn; break;
      case 8: if (n === 0) V[x] = V[y]; else if (n === 4) { const q = V[x] + V[y]; V[x] = q; V[15] = q > 255 ? 1 : 0; } break;
      case 10: M.I = a; break;
      case 13: { V[15] = 0; for (let r = 0; r < n; r++) for (let c = 0; c < 8; c++) if (mem[M.I + r] >> 7 - c & 1) { const px = V[x] % 64 + c, py = V[y] % 32 + r; if (px < 64 && py < 32) { const i = py * 64 + px; if (scr[i]) V[15] = 1; scr[i] ^= 1; } } break; }
      case 14: if (nn === 0x9E ? M.key[V[x] & 15] : !M.key[V[x] & 15]) M.pc += 2; break;
      case 15: if (nn === 0x07) V[x] = M.dt; else if (nn === 0x15) M.dt = V[x]; else if (nn === 0x29) M.I = (V[x] & 15) * 5; break;
    }
    return op;
  };
  const screen = aria => { const cv = h('canvas', { width: 512, height: 256, role: 'img', 'aria-label': aria, style: 'width:100%;max-width:512px;display:block;margin:6px auto;border-radius:8px;background:#0d1a12;image-rendering:pixelated' }); return [cv, M => { const g = cv.getContext && cv.getContext('2d'); if (!g) return; g.fillStyle = '#0d1a12'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#7dff9a'; M.scr.forEach((v, i) => { if (v) g.fillRect(i % 64 * 8, (i >> 6) * 8, 7, 7); }); }]; };

  add('chip8step', (el, t, api) => {
    let x = 5, M; const rom = () => [0x00E0, 0x6000 | x, 0x6103, 0x8014, 0xF029, 0x621E, 0x630C, 0xD235, 0x1210], [cv, paint] = screen(t('aria')), view = h('div'), bt = btn(t('s'), () => { if (M.pc === 0x210) return; step(M); if (M.pc === 0x210) { api.done(0); if (M.V[0] === 12) api.done(1); } draw(); }, 'primary'), reset = () => { M = machine(rom()); draw(); };
    el.append(slider(t('x'), 0, 12, 1, x, n => t('nn', { n }), v => { x = +v; reset(); }).el, h('div', { class: 'row' }, bt, btn(t('re'), reset, 'sm')), view, sm(t('scr')), cv);
    function draw() {
      const k = (M.pc - 0x200) / 2, R = rom(), op = R[k], end = k === 8; bt.disabled = end; paint(M); const D = hex(op, 4);
      view.replaceChildren(sm(t('mem')), h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:5px;margin:6px 0' }, ...R.map((w, i) => h('div', { style: `border:2px solid var(${i === k ? '--acc' : '--line'});background:var(${i === k ? '--accsoft' : '--card'});border-radius:8px;text-align:center;padding:3px 0;opacity:${i < k ? .5 : 1}` }, h('small', { class: 'mono', style: 'color:var(--sub);display:block;font-size:11px' }, hex(0x200 + i * 2, 3)), h('b', { class: 'mono' }, hex(w, 4))))),
        sm(t('op')), h('div', { style: 'display:flex;gap:10px;align-items:center;min-height:52px;margin:4px 0' }, h('div', { style: 'display:flex;gap:4px' }, ...[...D].map((c, i) => h('b', { class: 'mono', style: `font-size:22px;width:34px;text-align:center;border-radius:7px;padding:3px 0;background:var(${i ? '--soft' : '--accsoft'});color:var(${i ? '--ink' : '--acctext'})` }, c))), h('span', {}, t('i' + k, { n: x }))),
        sm(t('v')), h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px 14px;margin:6px 0' }, ...[['V0', M.V[0]], ['V1', M.V[1]], ['V2', M.V[2]], ['V3', M.V[3]], ['I', M.I]].map(([n, v]) => h('span', { class: 'mono' }, n + ' = ', h('b', {}, v))), h('span', { class: 'mono' }, 'PC = ', h('b', {}, hex(M.pc, 3)))), msg(t(end ? 'm3' : k < 3 ? 'm0' : k < 7 ? 'm1' : 'm2')));
    }
    reset();
  });

  /* 玉を受けるゲーム。V0,V1=玉の場所 V2,V3=向き V4=台 V7=30。0x25A=台の形 0x25B=玉の形 */
  const GAME = [0x00E0, 0x600A, 0x6105, 0x6201, 0x6301, 0x641C, 0x671E, 0xA270, 0xD471, 0xA271, 0xD011,
    0xF607, 0x3600, 0x1216, 0x6602, 0xF615,
    0xA270, 0xD471, 0x6504, 0xE5A1, 0x74FE, 0x6506, 0xE5A1, 0x7402, 0x44FE, 0x6400, 0x443A, 0x6438, 0xD471,
    0xA271, 0xD011, 0x411F, 0x6101, 0x8024, 0x8134, 0x4000, 0x6201, 0x403F, 0x62FF, 0x4100, 0x6301, 0xD011,
    0x411E, 0x225A, 0x1216, 0x4F01, 0x63FF, 0x00EE];
  while (GAME.length < 56) GAME.push(0); GAME.push(0xFF80);
  add('chip8game', (el, t, api) => {
    const [cv, paint] = screen(t('aria')), view = h('div'), go = btn(t('go'), () => { if (run) stop(); else { run = 1; go.textContent = t('st'); was = 0; tick(performance.now()); } }, 'primary'), hold = (k, lb, al) => { const b = btn(lb, () => { }, ''); b.setAttribute('aria-label', al); b.style.cssText = 'min-width:88px;min-height:56px;font-size:22px;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none'; const set = v => e => { M.key[k] = v; if (e.cancelable && e.type === 'pointerdown') e.preventDefault(); }; b.addEventListener('pointerdown', set(1)); ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(n => b.addEventListener(n, set(0))); b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { M.key[k] = 1; e.preventDefault(); } }); b.addEventListener('keyup', set(0)); return b; };
    let M = machine(GAME), k = 1, run = 0, was = 0, debt = 0, hit = 0, miss = 0, n0 = 0, t0 = 0, ips = 0, shown = '';
    const stop = () => { run = 0; go.textContent = t('go'); };
    el.append(row(t('k'), pick([[0, t('k0')], [1, t('k1')]], 1, v => { k = +v; M = machine(GAME); cv.machine = M; hit = miss = 0; debt = 0; draw(); }).el), h('div', { class: 'row' }, go), cv, h('div', { class: 'row', style: 'justify-content:center' }, hold(4, t('l'), t('la')), hold(6, t('r'), t('ra'))), view);
    /* 時計1つ分。中で動く命令は、1秒に600個（合わせないときは、その12倍の速さで時計も進める） */
    const beat = () => { if (M.dt) M.dt--; for (let i = 0; i < 40; i++) { const pc = M.pc; if (pc === 0x216 && M.dt && i > 8) break; step(M); if (pc === 0x25C && M.pc === 0x25E) { hit++; if (k && hit >= 2) api.done(1); } if (pc === 0x240) miss++; } };
    const tick = now => { if (!run || !cv.isConnected) { run = 0; return; } if (was) debt += Math.min(100, now - was) / (1000 / 60) * (k ? 1 : 12); was = now; while (debt >= 1) { beat(); debt--; } if (now - t0 > 500) { ips = Math.round((M.n - n0) / (now - t0) * 1000); if (!(ips > 0)) ips = 0; n0 = M.n; t0 = now; } if (!k && M.n > 3000) api.done(0); paint(M); draw(); requestAnimationFrame(tick); };
    function draw() { const K = [hit, miss, Math.round(ips / 100), run, k].join(); if (K === shown) return; shown = K; view.replaceChildren(h('div', { class: 'read' }, rd(t('hit'), t('kai', { n: hit }), hit ? 'ok' : ''), rd(t('miss'), t('kai', { n: miss })), rd(t('ips'), t('ko', { n: (Math.round(ips / 100) * 100).toLocaleString('en') }))), msg(t(!run ? 'm0' : k ? 'm2' : 'm1'))); }
    cv.machine = M; cv.beat = beat; paint(M); draw();
  });

  add('jitcost', (el, t, api) => {
    const V = [1, 3, 10, 30, 100, 300, 1000, 3000, 10000, 100000]; let i = 2; const view = h('div'), f = n => Math.round(n).toLocaleString('en'); el.append(slider(t('n'), 0, 9, 1, i, v => t('kai', { n: f(V[v]) }), v => { i = +v; draw(1); }).el, view);
    function draw(u) {
      const n = V[i], A = 100 * 30 * n, T = 100 * 2000, B = 100 * 2 * n, M = Math.max(A, T + B), q = A / (T + B), bar = (l, ps) => h('div', { style: 'margin:12px 0' }, h('div', { style: 'display:flex;justify-content:space-between' }, h('span', {}, l), h('b', { class: 'mono' }, f(ps.reduce((a, p) => a + p[0], 0)))), h('div', { style: 'height:26px;border-radius:6px;background:var(--soft);overflow:hidden;display:flex' }, ...ps.map(([v, c]) => h('div', { style: `height:100%;width:${v / M * 100}%;background:var(${c})` })))), key = (c, l) => h('span', { style: 'font-size:14px;margin-right:16px' }, h('i', { style: `display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;background:var(${c})` }), l);
      view.replaceChildren(h('div', { role: 'img', 'aria-label': t('aria') }, bar(t('a'), [[A, '--blue']]), bar(t('b'), [[T, '--acc'], [B, '--ok']]), key('--acc', t('b1')), key('--ok', t('b2'))), h('div', { class: 'read' }, rd(t('r'), q >= 1 ? t('bai', { n: q.toFixed(1) }) : t('los', { n: 1 / q > 10 ? Math.round(1 / q) : (1 / q).toFixed(1) }), q >= 1 ? 'ok' : 'ng')), msg(t(q < .8 ? 'm0' : q < 1.6 ? 'm1' : 'm2')), sm(t('note'))); if (!u) return; if (q < 1) api.done(0); if (q > 10) api.done(1);
    }
    draw();
  });
})();
