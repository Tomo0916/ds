/* 講座「ブラウザと店の会話：HTTP」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m), mono = (a, x) => h('div', { style: 'margin:.5em 0' }, h('p', { style: 'font-size:.85em;color:var(--ink2);margin:0 0 .2em' }, a), h('pre', { style: 'margin:0;padding:.7em .9em;background:var(--soft);border-radius:8px;font:.86em/1.7 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere;color:var(--ink)' }, x));

  add('httalk', (el, t, api) => {
    const P = { menu: '/menu', furui: '/2024/menu', nai: '/himitu', kowa: '/kaikei' }; let k = 'menu', sent = 0, hop = 0; const view = h('div'), seen = {};
    el.append(h('div', { class: 'row' }, pick(Object.keys(P).map(x => [x, P[x]]), k, v => { k = v; sent = 0; hop = 0; draw(); }).el), view);
    const R = () => hop ? ['200 OK', 'Content-Type: text/html', '<h1>' + t('mise') + '</h1> …'] : { menu: ['200 OK', 'Content-Type: text/html', '<h1>' + t('mise') + '</h1> …'], furui: ['301 Moved Permanently', 'Location: /menu', ''], nai: ['404 Not Found', 'Content-Type: text/html', '<h1>' + t('arimasen') + '</h1>'], kowa: ['500 Internal Server Error', 'Content-Type: text/html', '<h1>' + t('gomen') + '</h1>'] }[k];
    function draw() {
      const pa = hop ? '/menu' : P[k], q = `GET ${pa} HTTP/1.1\nHost: pan.example\nAccept-Language: ja`, r = R(), c = +r[0].slice(0, 3); const b = sent ? (c === 301 ? btn(t('iku'), () => { hop = 1; sent = 1; seen.hop = 1; api.done(1); draw(); }) : null) : btn(t('okuru'), () => { sent = 1; seen[k] = 1; if (k === 'nai') seen.a = 1; if (k === 'kowa') seen.b = 1; if (seen.a && seen.b) api.done(0); draw(); }, 'pri');
      view.replaceChildren(mono(t('chumon'), q), ...(b ? [h('div', { class: 'row' }, b)] : []), sent ? mono(t('henji'), `HTTP/1.1 ${r[0]}\n${r[1]}${r[2] ? '\n\n' + r[2] : ''}`) : mono(t('henji'), t('mati')), msg(sent ? t('s' + c) : t('s_mada')));
    }
    draw();
  });

  add('htcookie', (el, t, api) => {
    /* 店は、だれが来たのかを覚えていない。名札（Cookie）を渡すと、続きがわかる */
    let mode = 0, L, box, tag, n, steal, last; const view = h('div'); el.append(h('div', { class: 'row' }, pick([[0, t('nasi')], [1, t('ari')]], 0, v => { mode = +v; reset(); }).el), view); const O = ['ringo', 'pan'];
    function reset() { L = []; box = {}; tag = {}; n = 0; steal = 0; last = 's_hajime'; draw(); }
    const id = w => { if (!mode) return null; const own = w === 'B' && steal ? tag.A : tag[w]; if (own) return own; tag[w] = ['k7Qz', 'p3Xw'][n++ % 2]; box[tag[w]] = []; return tag[w]; };
    function act(w, what) { const old = w === 'B' && steal ? tag.A : tag[w], c = id(w); if (what === 'miru') { const it = c ? box[c] : null; L.push([w, old ? 'GET /kago  Cookie: id=' + old : 'GET /kago', it && it.length ? it.map(x => t(x)).join('、') : it ? t('kara') : t('dare')]); if (!mode) { last = 's_dare'; api.done(0); } else if (steal && w === 'B' && box[tag.A].length) { last = 's_nusumi'; api.done(2); } else { last = 's_wakaru'; if (it.length && tag.A && tag.B) api.done(1); } } else { if (c) box[c].push(what); L.push([w, (old ? 'POST /kago  Cookie: id=' + old : 'POST /kago') + '  ' + t(what), c && !old ? 'Set-Cookie: id=' + c : 'OK']); last = c ? old ? 's_mata' : 's_fuda' : 's_uketa'; } if (L.length > 5) L.shift(); draw(); }
    function draw() {
      const one = w => h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('kyaku') + w), btn(t(O[w === 'A' ? 0 : 1]), () => act(w, O[w === 'A' ? 0 : 1])), btn(t('miru'), () => act(w, 'miru')), ...(mode && w === 'B' && tag.A && !steal ? [btn(t('utusu'), () => { steal = 1; last = 's_utusu'; draw(); })] : []));
      const tb = h('table', { class: 't' }, h('thead', {}, h('tr', {}, h('th', {}, t('dare2')), h('th', {}, t('todoita')), h('th', {}, t('kaesi')))), h('tbody', {}, ...(L.length ? L.map(r => h('tr', {}, ...r.map((x, i) => h('td', i ? { style: 'font-family:var(--mono);font-size:.85em' } : {}, x)))) : [h('tr', {}, h('td', { colspan: 3 }, '—'))])));
      const m = Object.entries(box); view.replaceChildren(one('A'), one('B'), tb, mono(t('memo'), !mode ? t('memonasi') : m.length ? m.map(([a, b]) => a + ' → ' + (b.length ? b.map(x => t(x)).join('、') : t('kara'))).join('\n') : t('memokara')), msg(t(last)));
    }
    reset();
  });

  add('htrobot', (el, t, api) => {
    /* 先読みする機械が、ページの中のリンクを全部GETする */
    let del = 'get', items = [1, 1, 1, 1], log = [], ran = 0; const view = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('sakujo')), pick([['get', 'GET'], ['post', 'POST']], del, v => { del = v; items = [1, 1, 1, 1]; log = []; ran = 0; draw(); }).el), view);
    function draw() {
      const left = items.filter(Boolean).length; const tb = h('table', { class: 't' }, h('tbody', {}, ...items.map((on, i) => h('tr', { style: on ? '' : 'opacity:.45' }, h('td', {}, on ? t('memo') + (i + 1) : t('kieta')), h('td', { style: 'font-family:var(--mono);font-size:.85em' }, `GET /memo/${i + 1}`), h('td', { style: 'font-family:var(--mono);font-size:.85em' }, del === 'get' ? `GET /memo/${i + 1}/delete` : `POST /memo/${i + 1}/delete`)))));
      view.replaceChildren(tb, h('div', { class: 'row' }, btn(t('hasiru'), () => { ran = 1; log = []; items.forEach((on, i) => { log.push(`GET /memo/${i + 1}`); if (del === 'get') { log.push(`GET /memo/${i + 1}/delete`); items[i] = 0; } }); api.done(del === 'get' ? 0 : 1); draw(); }, 'pri'), btn(t('modosu'), () => { items = [1, 1, 1, 1]; ran = 0; log = []; draw(); })), h('div', { class: 'read' }, rd(t('nokori'), t('ko', { n: left }), left ? 'ok' : 'bad'), rd(t('okutta'), t('kai', { n: log.length }))), msg(t(!ran ? 's_mada' : del === 'get' ? 's_get' : 's_post')));
    }
    draw();
  });

  add('htetag', (el, t, api) => {
    /* 10回見に来る。6回目の前に、中身が変わる。300KBのページ */
    let m = 'zen', ch = 6; const view = h('div'), seen = {}; el.append(h('div', { class: 'row' }, pick(['zen', 'kiku', 'kigen'].map(x => [x, t(x)]), m, v => { m = v; draw(1); }).el), slider(t('kawaru'), 2, 10, 1, ch, v => t('kaime', { n: v }), v => { ch = +v; draw(1); }).el, view);
    function draw(u) {
      let have = 0, exp = 0, kb = 0, old = 0, ask = 0; const g = svg(480, 176, { 'data-fit': 1, 'aria-label': t('aria') }); for (let i = 1; i <= 10; i++) { const ver = i >= ch ? 2 : 1; let c; if (m === 'zen' || !have) c = 200; else if (m === 'kigen' && i < exp) c = 0; else c = have === ver ? 304 : 200; if (c) ask++; if (c === 200) { kb += 300; have = ver; } if (c === 304) kb += .3; if (c && m === 'kigen') exp = i + 4; const bad = have !== ver; if (bad) old++; const x = 44 + (i - 1) * 43.6, H = c === 200 ? 84 : c === 304 ? 6 : 0; g.append(txt(x + 18, 14, String(i), 'm s'), s('rect', { x, y: 112 - H, width: 36, height: Math.max(H, 1), rx: 3, class: c === 200 ? 'fb' : 'fg' }), txt(x + 18, 130, c ? String(c) : '—', 'm s'), s('circle', { cx: x + 18, cy: 154, r: 11, class: bad ? 'bxr' : 'bxg' }), txt(x + 18, 158, have === 1 ? t('kyu') : t('sin'), 'm s')); } g.append(txt(4, 14, t('kai2'), 's'), txt(4, 130, t('ban'), 's'), txt(4, 158, t('mie'), 's'), line(44, 112, 474, 112, 'ln'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ryo'), Math.round(kb).toLocaleString() + 'KB', kb < 1000 ? 'ok' : 'bad'), rd(t('toi'), t('kai', { n: ask })), rd(t('furui'), t('kai', { n: old }), old ? 'bad' : 'ok')), msg(t('s_' + m))); view.dataset.v = [m, ch, Math.round(kb), ask, old].join(); if (!u) return; if (m === 'kiku') api.done(0); if (old) api.done(1);
    }
    draw();
  });
})();
