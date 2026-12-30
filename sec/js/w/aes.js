(() => {
  const { add, h, say, btn, slider, utf8 } = window.CS;
  add('aesdiff', (el, t, api) => {
    const key = [...utf8('sixteen byte key')], PS = ['ATTACK AT DAWN!!', 'MEET ME AT 9 PM.', 'transfer 100 yen']; let pi = 0, r = 0; const o = { sub: 1, shift: 1, mix: 1 };
    const grid = h('div', { style: 'display:grid;grid-template-columns:repeat(4,54px);gap:5px;margin:12px 0' }), n = h('b'), m = say(), plain = h('span', { class: 'mono' }); let ready = 0, last = null;
    const bs = ['sub', 'shift', 'mix'].map(k => btn(t(k), () => { o[k] ^= 1; draw(); }, 'sm'));
    const s = slider(t('round'), 0, 10, 1, 0, v => String(v), v => { r = v; draw(); });
    el.append(h('p', { class: 'lbl' }, t('off')), h('div', { class: 'row' }, ...bs), s.el, h('div', { class: 'row', style: 'align-items:flex-start;gap:26px' }, grid, h('div', {}, h('div', { class: 'read' }, h('span', {}, t('bits'), n, ' ' + t('b'))), plain, h('div', { class: 'row' }, btn(t('other'), () => { pi = (pi + 1) % PS.length; draw(); })))), m.el); ready = 1; draw();
    function draw() {
      if (!ready) return; bs.forEach((b, i) => { const on = o[['sub', 'shift', 'mix'][i]]; b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', String(!!on)); });
      const p = [...utf8(PS[pi])], q = [...p]; q[5] ^= 1; const A = window.CS.AES.trace(p, key, o)[r + 1], B = window.CS.AES.trace(q, key, o)[r + 1], d = A.map((v, i) => v ^ B[i]);
      grid.replaceChildren(...Array.from({ length: 16 }, (_, i) => { const j = (i % 4) * 4 + Math.floor(i / 4); return h('span', { class: 'mono', style: `height:46px;border-radius:8px;display:grid;place-items:center;font-size:16px;${d[j] ? 'background:var(--acc);color:#fff;font-weight:600' : 'background:var(--soft)'}` }, d[j].toString(16).padStart(2, '0')); }));
      n.textContent = d.reduce((a, v) => a + v.toString(2).replace(/0/g, '').length, 0); plain.textContent = PS[pi]; const all = o.sub && o.shift && o.mix, hit = d.filter(Boolean).length;
      m.set(!o.mix ? t('nomix') : !o.shift ? t('noshift') : !o.sub ? t('nosub') : r >= 2 ? t('full') : '', all ? 'ok' : 'ng');
      if (all && r === 2 && hit === 16) api.done(0); if (!o.mix && r >= 8) api.done(1); if (!o.sub && o.mix && o.shift) { if (last && last.pi !== pi && last.r === r && r > 1) api.done(2); last = { pi, r }; } else last = null;
    }
  });
})();
