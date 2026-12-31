/* 講座：足し算をする回路。繰り上がりを、先に計算する */
(() => {
  const { h, s, svg, txt, btn, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  window.CS.add('carrytree', (el, t, api) => {
    const N = 32, R = rng(9); let A, B, z = 'jun', k = 0, u = false; const view = h('div'), ctl = h('div'), done = {};
    const mk = worst => { A = Array.from({ length: N }, () => +(R() < .5)); B = A.map(a => worst ? 1 - a : +(R() < .5)); if (worst) A[0] = B[0] = 1; k = 0; };
    mk(true);
    const know = () => { const K = Array(N).fill(false); if (z === 'jun') for (let i = 0; i < Math.min(N, k); i++) K[i] = true; else for (let i = 0; i < N; i++) K[i] = i < 2 ** k; return K; };
    const carry = () => { const c = []; let v = 0; for (let i = 0; i < N; i++) { v = A[i] & B[i] | (A[i] ^ B[i]) & v; c.push(v); } return c; };
    const chain = () => { let m = 0; for (let i = 0; i < N; i++) if (A[i] & B[i]) { let j = i + 1; while (j < N && A[j] ^ B[j]) j++; m = Math.max(m, j - i); } return m; };
    const last = () => know()[N - 1];
    function draw() {
      const g = svg(480, 158, { 'data-fit': 1, 'aria-label': t('aria') }), K = know(), C = carry(), X = i => 462 - i * 13.2; [['a', A, 34], ['b', B, 56]].forEach(([n, D, y]) => { g.append(txt(24, y, t(n), 'e s b')); D.forEach((v, i) => g.append(txt(X(i), y, v, 'm s mono'))); });
      g.append(txt(24, 104, t('c'), 'e s b')); K.forEach((q, i) => g.append(s('rect', { x: X(i) - 6, y: 88, width: 12, height: 22, rx: 2, class: q ? (C[i] ? 'bxa' : 'bxg') : 'bxs' }), txt(X(i), 104, q ? C[i] : '', 'm s mono'))); g.append(txt(470, 14, t('migi'), 'e s'));
      if (z === 'ki' && k > 0) { const w = 2 ** (k - 1); if (w < N) g.append(txt(240, 140, t('mitomete', { n: Math.min(N, 2 ** k) }), 'm s')); } else if (z === 'jun' && k > 0) g.append(txt(240, 140, t('hitotsu'), 'm s'));
      ctl.replaceChildren(h('div', { class: 'row' }, btn(t('susumu'), () => { u = true; if (!last()) k++; if (last()) { done[z] = 1; if (done.ki) api.done(0); if (done.ki && done.jun) api.done(1); } draw(); }, 'pri'), btn(t('saigo'), () => { u = true; while (!last()) k++; done[z] = 1; if (done.ki) api.done(0); if (done.ki && done.jun) api.done(1); draw(); }), btn(t('modosu'), () => { k = 0; draw(); })), h('div', { class: 'row' }, btn(t('waru'), () => { mk(true); draw(); }, 'sm'), btn(t('kuji'), () => { u = true; mk(false); api.done(2); draw(); }, 'sm')));
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('dan'), t('dann', { n: k })), read(t('kusari'), t('keta', { n: chain() }))), h('p', { class: 'msg' }, t(!last() ? (k === 0 ? 's0' : z === 'jun' ? 's_jun' : 's_ki') : z === 'jun' ? 's_junowari' : 's_kiowari', { n: k })));
    }
    el.append(pick([['jun', t('jun')], ['ki', t('ki')]], z, v => { u = true; z = v; k = 0; draw(); }).el, ctl, view); draw();
  });
})();
