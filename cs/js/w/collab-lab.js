/* 技術：共同編集の、追加の体験。間の数で、順番を表す */
(() => {
  const { h, btn, pick } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const D = 15, ONE = 10n ** BigInt(D);

  window.CS.add('fracidx', (el, t, api) => {
    let L, n, twin = false, msg, sentF, sentN, hits, last; const view = h('div');
    const show = k => '0.' + k.toString().padStart(D, '0').replace(/0+$/, '');
    /* a と b の間で、いちばん短い小数。同じ長さなら、まん中 */
    const mid = (a, b) => { for (let d = 1; d <= D; d++) { const p = 10n ** BigInt(D - d), lo = a / p + 1n, hi = (b + p - 1n) / p - 1n; if (lo <= hi) return (lo + hi) / 2n * p; } return null; };
    function reset() { L = [2, 4, 6, 8].map((k, i) => ({ k: BigInt(k) * ONE / 10n, name: t('n' + i), who: '' })); n = 1; sentF = sentN = 0; hits = 0; last = null; msg = t('s0'); draw(); }
    function put(i) {
      const a = i ? L[i - 1].k : 0n, b = i < L.length ? L[i].k : ONE; if (a === b) { msg = t('s_same'); api.done(2); return draw(); }
      const k = mid(a, b); if (k === null || L.length > 13) { msg = t('s_full'); return draw(); }
      const add = twin ? [t('wa'), t('wb')] : ['']; sentN += L.length - i + 1; sentF += add.length; if (twin) sentN += L.length - i + 1;
      L.splice(i, 0, ...add.map(w => ({ k, name: t('atara', { n }) + (w ? '（' + w + '）' : ''), who: w, neu: 1 }))); n++;
      const len = show(k).length - 2; msg = twin ? t('s_twin', { k: show(k) }) : t('s_put', { a: a ? show(a) : '0', b: b === ONE ? '1' : show(b), k: show(k) }); if (len >= 3) api.done(0); if (twin) api.done(1); draw();
    }
    function draw() {
      const gap = i => h('tr', {}, h('td', { colspan: 2, style: 'text-align:center;padding:2px' }, btn(t('koko'), () => put(i), 'sm')));
      const rows = []; L.forEach((c, i) => { rows.push(gap(i), h('tr', {}, h('td', {}, c.neu ? h('b', {}, c.name) : c.name), h('td', { style: 'font-family:var(--mono)' }, show(c.k)))); }); rows.push(gap(L.length));
      view.replaceChildren(h('table', { class: 't' }, h('thead', {}, h('tr', {}, h('th', {}, t('mono')), h('th', {}, t('kazu')))), h('tbody', {}, ...rows)), h('div', { class: 'reads' }, read(t('okuF'), t('ken', { n: sentF })), read(t('okuN'), t('ken', { n: sentN })), read(t('keta'), t('ketan', { n: Math.max(...L.map(c => show(c.k).length - 2)) }))), h('p', { class: 'msg' }, msg));
    }
    el.append(h('div', { class: 'row' }, pick([[false, t('hitori')], [true, t('futari')]], twin, v => { twin = v; }).el, btn(t('reset'), reset, 'sm')), view); reset();
  });
})();
