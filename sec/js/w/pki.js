(() => {
  const { add, h, say, btn } = window.CS;
  add('certpath', (el, t, api) => {
    const base = { n: 'shop.example', per: '2026-12-20 〜 2027-03-20', ca: 1, rev: 0 }, L = [{ ...base, a: null }, { ...base, n: 'shop-example.test', a: 'site.f1', r: 'r1' }, { ...base, per: '2026-10-01 〜 2027-01-15', a: 'site.f3', r: 'r2' }, { ...base, ca: 0, a: 'mid.f4', r: 'r3' }, { ...base, rev: 1, a: 'site.f6', r: 'r4' }], ord = [2, 0, 3, 1, 4]; let k = 0, right = 0; const o = h('div'), m = say(), ctl = h('div', { class: 'row' }); el.append(o, m.el, ctl); show();
    function show() {
      const c = L[ord[k]]; m.set(''); let done = false; const fin = () => { if (done) return; done = true; right++; m.set(t('right') + ' ' + t(c.r || 'r0') + '　' + t('score', { n: right }), 'ok'); if (right >= 5) api.done(0); ctl.replaceChildren(btn(t('next'), () => { k = (k + 1) % 5; if (k === 0) right = 0; show(); }, 'primary')); };
      const cert = (id, title, rows) => h('div', { class: 'bxn', style: 'text-align:left;margin:0 0 10px;padding:12px 14px' }, h('b', {}, title), ...rows.map(([f, v]) => h('button', { type: 'button', style: 'display:grid;grid-template-columns:minmax(6.5em,2fr) minmax(0,3fr);overflow-wrap:anywhere;gap:10px;width:100%;border:0;border-top:1px solid var(--rule);background:none;color:inherit;font:inherit;font-size:15px;text-align:left;padding:7px 4px;cursor:pointer', onclick: e => { if (done) return; if (c.a === id + '.' + f) { e.currentTarget.style.background = 'var(--ngbg)'; fin(); } else m.set(t('wrong'), 'ng'); } }, h('span', { class: 'sub' }, t(f)), h('span', { class: 'mono' }, v))));
      const mid = c.ca ? 'Example Sub CA' : 'other-shop.example'; o.replaceChildren(cert('site', t('site'), [['f1', c.n], ['f2', mid], ['f3', c.per], ['f5', t('good')], ['f6', t(c.rev ? 'revoked' : 'valid')]]), cert('mid', t('mid'), [['f1', mid], ['f2', 'Example Root CA'], ['f3', '2022-04-01 〜 2032-03-31'], ['f4', t(c.ca ? 'yes' : 'no')], ['f5', t('good')], ['f6', t('valid')]]), cert('root', t('root'), [['f1', 'Example Root CA'], ['f3', '2015-01-01 〜 2040-12-31'], ['f4', t('yes')]]));
      ctl.replaceChildren(btn(t('allok'), () => { if (done) return; if (!c.a) fin(); else m.set(t('notok'), 'ng'); }));
    }
  });
})();
