/* app.js — 目次、発想の地図、用語さくいん、本文の表示。もとは cs/js/app.js。
 * 体験と図は js/w/<名前>.js に CS.add('名前', 関数) で書く（部品は js/kit.js、文だけで書けるものは js/w/common.js）。 */
(() => {
  const { inline, parse } = window.CSParse;
  const { h, s, svg, txt, put, btn, reg } = window.CS;
  const { PARTS, UNITS, PAGES, LANGS, V } = window.CS_TOC;
  const SCOPE = window.SEC_SCOPE;
  const A = window.AI;
  const main = document.getElementById('main');
  const KEY = 'ds-sec-progress';
  let P = {}; try { P = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };
  const prog = id => P[id] || (P[id] = { d: {} });
  const ready = UNITS.filter(u => u.ok !== 0);

  let lang = A.detect(); let ui = {};
  const contentLang = () => LANGS.includes(lang) ? lang : 'ja';
  const T = (k, v) => A.fill(ui[k] === undefined ? `[${k}]` : ui[k], v);
  window.CS.T = T;
  const byId = id => UNITS.find(u => u.id === id) || PAGES.find(u => u.id === id);
  const unitNo = id => UNITS.findIndex(u => u.id === id) + 1;
  const isReady = id => { const u = byId(id); return u && u.ok !== 0; };
  const next = id => UNITS.filter(u => (u.from || []).includes(id));

  const loaded = {};
  const script = src => loaded[src] || (loaded[src] = new Promise((ok, ng) => {
    const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = () => { delete loaded[src]; e.remove(); ng(new Error(src)); }; document.head.append(e);
  }));
  const cache = {};
  async function text(id, l) {
    const k = l + '/' + id;
    if (!cache[k]) {
      const r = await fetch(`text/${l}/${id}.txt?v=${V}`);
      if (!r.ok) { if (l !== 'ja') return text(id, 'ja'); throw new Error(k); }
      cache[k] = parse(await r.text());
    }
    return cache[k];
  }

  /* ---- 本文 ---- */
  function runWidget(b, id, ctx) {
    const box = h(b.t === 'fig' ? 'figure' : 'section', { class: b.t === 'fig' ? 'fig cfig' : 'try' });
    const t = (k, v) => {
      if (b.s[k] === undefined) { if (window.CS.onMissing) window.CS.onMissing(b.name, k); return `[${k}]`; }
      return A.fill(Array.isArray(b.s[k]) ? b.s[k].join('\n') : b.s[k], v);
    };
    t.has = k => b.s[k] !== undefined;
    t.list = k => [].concat(b.s[k] === undefined ? [] : b.s[k]);
    t.html = (k, v) => inline(t(k, v));
    const stage = h('div', { class: 'stage' });
    if (b.t === 'fig') {
      box.append(stage);
      if (b.s.cap) box.append(h('figcaption', { html: inline(b.s.cap) }));
    } else {
      const n = ctx.tryNo++;
      const tasks = t.list('task');
      box.append(h('p', { class: 'kick' }, T('try')), h('h3', { html: inline(b.s.title || '') }));
      if (b.s.lead) box.append(h('p', { class: 'trylead', html: inline(b.s.lead) }));
      box.append(stage);
      const li = tasks.map((x, i) => {
        const key = `t${n}.${i}`; ctx.items.push(key);
        return h('li', { class: prog(id).d[key] ? 'done' : '' }, h('span', { class: 'ck', 'aria-hidden': 'true' }), h('span', { html: inline(x) }));
      });
      if (li.length) box.append(h('p', { class: 'taskh' }, T('tasks')), h('ul', { class: 'tasks', 'aria-live': 'polite' }, ...li));
      stage.api = { done(i) { const key = `t${n}.${i || 0}`; if (li[i || 0]) { li[i || 0].classList.add('done'); if (!prog(id).d[key]) { prog(id).d[key] = 1; save(); ctx.onProg(); } } } };
    }
    const f = reg[b.name];
    if (!f) stage.append(h('p', { class: 'ng' }, `widget: ${b.name}`));
    else f(stage, t, stage.api || { done() {} });
    return box;
  }

  function quiz(b, id, ctx) {
    const n = ctx.quizNo++; const key = `q${n}`; ctx.items.push(key);
    const d = prog(id).d;
    const box = h('section', { class: 'quiz' }, h('p', { class: 'kick' }, T('quiz')));
    b.q.split('\n').forEach(x => box.append(h('p', { class: 'qq', html: inline(x) })));
    const fb = h('div', { class: 'fb', 'aria-live': 'polite' });
    const win = () => { fb.className = 'fb ok'; fb.innerHTML = `<b>${T('correct')}</b> ${inline(b.e || '')}`; if (!d[key]) { d[key] = 1; save(); ctx.onProg(); } };
    if (b.t === 'quiz') {
      const r = window.CS.rng([...b.q].reduce((a, c) => (a * 31 + c.codePointAt(0)) | 0, 7));
      const ord = b.opts.map((_, i) => i); for (let i = ord.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ord[i], ord[j]] = [ord[j], ord[i]]; }
      const bs = b.opts.map((o, i) => h('button', { type: 'button', class: 'opt', html: inline(o), onclick: () => {
        if (i === b.a) { bs.forEach((x, j) => { x.disabled = true; x.classList.toggle('good', j === b.a); }); win(); }
        else { bs[i].classList.add('bad'); bs[i].disabled = true; fb.className = 'fb ng'; fb.innerHTML = `<b>${T('wrong')}</b> ${inline(b.fb[i] || b.hint || '')}`; }
      } }));
      box.append(h('div', { class: 'optl' }, ...ord.map(i => bs[i])));
    } else {
      const inp = h('input', { type: 'text', class: 'in', inputmode: 'text', autocomplete: 'off', 'aria-label': T('answer') });
      const norm = x => x.normalize('NFKC').replace(/[\s,_]/g, '').toLowerCase();
      let miss = 0;
      const go = () => {
        const v = norm(inp.value); if (!v) return;
        if (b.ans.some(a => norm(a) === v)) { inp.disabled = true; ck.disabled = true; show.remove(); win(); }
        else { miss++; fb.className = 'fb ng'; fb.innerHTML = `<b>${T('wrong')}</b> ${inline(b.hint || '')}`; show.hidden = miss < 2; }
      };
      inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) go(); });
      const ck = btn(T('check'), go, 'primary');
      const show = btn(T('show'), () => { inp.value = b.ans[0]; go(); }); show.hidden = true;
      box.append(h('div', { class: 'row' }, inp, ck, show));
    }
    box.append(fb);
    return box;
  }

  function blocks(list, id, ctx) {
    return list.map(b => {
      switch (b.t) {
        case 'p': return h('p', { html: inline(b.x) });
        case 'h2': { const a = 's' + (++ctx.sec); ctx.toc.push({ a, x: b.x }); return h('h2', { id: a, html: inline(b.x) }); }
        case 'idea': { const a = 's' + (++ctx.sec); ctx.toc.push({ a, x: b.name, y: b.year }); const n = ++ctx.idea; return h('header', { class: 'idea', id: a }, h('p', { class: 'iy' }, h('b', {}, b.year), b.who ? h('span', { html: inline(b.who) }) : null), h('h2', { html: `<i>${n}</i>` + inline(b.name) }), h('dl', {}, h('dt', {}, T('need')), h('dd', { html: inline(b.s.need || '') }), h('dt', { class: 'g' }, T('idea')), h('dd', { html: inline(b.s.idea || '') }))); }
        case 'break': { const last = [...ctx.toc].reverse().find(x => x.y !== undefined); if (last && !last.br) last.br = b.title; return h('aside', { class: 'brk' }, h('p', { class: 'bk' }, T('brk')), h('h3', { html: inline(b.title) }), ...blocks(b.blocks, id, ctx)); }
        case 'exam': { const a = 's' + (++ctx.sec); ctx.toc.push({ a, x: T('exam') }); return h('section', { class: 'exam', id: a }, h('h2', {}, T('exam')), b.title ? h('p', { class: 'et', html: inline(b.title) }) : null, ...blocks(b.blocks, id, ctx)); }
        case 'h3': return h('h3', { html: inline(b.x) });
        case 'ul': case 'ol': return h(b.t, {}, ...b.items.map(x => h('li', { html: inline(x) })));
        case 'code': return h('div', { class: 'codeb' }, h('span', { class: 'cl' }, b.lang), copyBtn(b.x), h('pre', {}, h('code', {}, b.x)));
        case 'out': return h('div', { class: 'codeb outb' }, h('span', { class: 'cl' }, T('out')), h('pre', {}, h('code', {}, b.x)));
        case 'table': return h('div', { class: 'scroll' }, h('table', { class: 't' }, b.cap ? h('caption', { html: inline(b.cap) }) : null, ...b.rows.map((r, i) => h('tr', {}, ...r.map(c => h(b.head && i === 0 ? 'th' : 'td', { html: inline(c) }))))));
        case 'term': return h('dl', { class: 'terms' }, ...b.rows.flatMap(r => [h('dt', {}, h('b', { html: inline(r[0]) }), r[1] ? h('span', { class: 'en', lang: 'en' }, r[1]) : null), h('dd', { html: inline(r[2] || '') })]));
        case 'note': return h('aside', { class: 'notec' }, b.title ? h('b', { class: 'nt', html: inline(b.title) }) : null, ...blocks(b.blocks, id, ctx));
        case 'deep': return h('details', { class: 'deep' }, h('summary', {}, h('span', { class: 'dp' }, T('deep')), h('span', { html: inline(b.title) })), h('div', { class: 'dbody' }, ...blocks(b.blocks, id, ctx)));
        case 'sum': return h('section', { class: 'sumc' }, h('h2', {}, T('sum')), ...blocks(b.blocks, id, ctx));
        case 'src': return h('section', { class: 'srcs' }, h('h3', {}, T('src')), h('ul', {}, ...b.items.map(x => h('li', { html: inline(x) }))));
        case 'more': return h('section', { class: 'srcs' }, h('h3', {}, T('more')), h('ul', {}, ...b.items.map(x => h('li', { html: inline(x) }))));
        case 'fig': case 'try': return runWidget(b, id, ctx);
        case 'quiz': case 'num': return quiz(b, id, ctx);
      }
      return null;
    });
  }
  function copyBtn(x) {
    const b = h('button', { type: 'button', class: 'cp', onclick: async () => { try { await navigator.clipboard.writeText(x); b.textContent = T('copied'); setTimeout(() => { b.textContent = T('copy'); }, 1500); } catch (e) {} } }, T('copy'));
    return b;
  }
  const chip = id => isReady(id) ? h('a', { class: 'ichip', href: '#/' + id }, h('i', {}, String(unitNo(id))), h('span', { html: inline(ui.t[id]) })) : h('span', { class: 'ichip off' }, h('i', {}, String(unitNo(id))), h('span', { html: inline(ui.t[id]) }));

  async function page(u) {
    const l = contentLang(); const unit = UNITS.includes(u);
    const pre = text(u.id, l); for (const w of ['common', ...(u.w || [])]) await script(`js/w/${w}.js?v=${V}`);
    const doc = await pre;
    const ctx = { sec: 0, idea: 0, toc: [], items: [], tryNo: 0, quizNo: 0, onProg: () => bar() };
    const barI = h('i'); const barT = h('span', { class: 'bt' });
    const bar = () => {
      const d = prog(u.id).d; const n = ctx.items.filter(k => d[k]).length;
      const pc = ctx.items.length ? Math.round(n / ctx.items.length * 100) : 0;
      P[u.id].p = pc; save(); barI.style.width = pc + '%'; barT.textContent = `${n} / ${ctx.items.length}`;
    };
    const body = blocks(doc.blocks, u.id, ctx);
    const part = unit ? PARTS.find(p => p.id === u.part) : null;
    const head = h('header', { class: 'uh' },
      unit ? h('p', { class: 'kick' }, `${T('part', { n: PARTS.indexOf(part) })}　${ui.parts[part.id].t}`) : null,
      h('h1', { html: (unit ? `<span class="no">${unitNo(u.id)}</span>` : '') + inline(doc.meta.title) }),
      h('p', { class: 'lead', html: inline(doc.meta.lead || '') }),
      unit ? h('p', { class: 'covers' }, h('b', {}, T('covers')), h('span', { html: inline(ui.x[u.id] || '') })) : null);
    if (unit && (u.from || []).length) head.append(h('div', { class: 'fromb' }, h('b', {}, T('from')), h('div', { class: 'chips' }, ...u.from.map(chip))));
    if (doc.meta.goals.length) head.append(h('div', { class: 'goalbox2' }, h('b', {}, T('goals')), h('ul', {}, ...doc.meta.goals.map(x => h('li', { html: inline(x) })))));
    if (ctx.toc.length > 2) {
      let k = 0;
      head.append(h('nav', { class: 'ladder', 'aria-label': T('inPage') }, h('p', { class: 'lh' }, ctx.idea ? T('ladder') : T('inPage')), ...ctx.toc.map(o => h('a', { class: o.y === undefined ? 'pl' : 'st', style: `--i:${o.y === undefined ? k : k++}`, href: '#' + o.a, onclick: e => { e.preventDefault(); document.getElementById(o.a).scrollIntoView({ behavior: 'smooth' }); } }, o.y === undefined ? null : h('span', { class: 'ly' }, o.y), h('b', { html: inline(o.x) }), o.br ? h('small', { html: '✕ ' + inline(o.br) }) : null))));
    }
    const nav = h('nav', { class: 'pn' });
    if (unit) { const at = ready.findIndex(x => x.id === u.id); for (const [d, k] of [[-1, 'prev'], [1, 'next']]) { const o = ready[at + d]; nav.append(o ? h('a', { class: 'pnl ' + k, href: '#/' + o.id }, h('small', {}, T(k)), h('b', { html: inline(ui.t[o.id]) })) : h('span')); } }
    const to = unit ? next(u.id) : [];
    const relBox = to.length ? h('section', { class: 'rel' }, h('h3', {}, T('to')), h('ul', { class: 'tol' }, ...to.map(o => h('li', {}, chip(o.id), ui.e[u.id + '>' + o.id] ? h('p', { html: inline(ui.e[u.id + '>' + o.id]) }) : null)))) : null;
    main.replaceChildren(
      h('div', { class: 'lhead' }, h('a', { class: 'back', href: '#/' }, T('back')), h('div', { class: 'pbar', 'aria-hidden': 'true' }, barI), barT, unit ? h('a', { class: 'back', href: '#/links/' + u.id }, T('toLinks')) : null, unit ? h('a', { class: 'back', href: '#/map/' + u.id }, T('toMap')) : null),
      put(h('article', { class: 'art' }), [head, ...body, relBox]), nav);
    bar();
    document.title = A.plain(doc.meta.title) + ' | ' + A.plain(ui.title);
  }

  /* ---- 目次 ---- */
  const ring = id => { const p = (P[id] || {}).p || 0; return h('span', { class: 'ring' + (p === 100 ? ' full' : ''), style: `--p:${p}`, 'aria-label': p + '%' }, h('span', {}, p === 100 ? '✓' : String(unitNo(id) || ''))); };
  function home() {
    document.title = A.plain(ui.title);
    const last = P._last && isReady(P._last) ? P._last : null;
    const hero = h('header', { class: 'hh' }, h('h1', { html: inline(ui.title) }), h('p', { class: 'lead', html: inline(ui.lead) }),
      h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/' + (last || ready[0].id), html: last ? T('resume', { t: inline(ui.t[last]) }) : T('start') }), h('a', { class: 'btn', href: '#/links' }, T('linkBtn')), h('a', { class: 'btn', href: '#/map' }, T('mapBtn')), h('a', { class: 'btn', href: '#/index' }, T('idxBtn')), h('a', { class: 'btn', href: '#/exam' }, T('examBtn'))));
    const layers = h('div', { class: 'layers' }, ...PARTS.map((p, i) => h('section', { class: 'layer', id: 'part-' + p.id },
      h('div', { class: 'lt' }, h('p', { class: 'kick' }, T('part', { n: i })), h('h2', { html: inline(ui.parts[p.id].t) }), h('p', { class: 'ld', html: inline(ui.parts[p.id].d) })),
      h('div', { class: 'ul' }, ...UNITS.filter(u => u.part === p.id).map(u => h(isReady(u.id) ? 'a' : 'div', { class: 'uc' + (isReady(u.id) ? '' : ' off'), href: isReady(u.id) ? '#/' + u.id : null }, ring(u.id), h('span', { class: 'ux' }, h('b', { html: inline(ui.t[u.id]) }), h('small', { html: inline(ui.x[u.id] || '') + (isReady(u.id) ? '' : `　<em>${T('soon')}</em>`) }))))))));
    main.replaceChildren(hero, layers);
  }

  /* ---- 発想の地図 ---- */
  function chainTo(id) { const all = new Set(); const go = x => { if (all.has(x)) return; all.add(x); (byId(x).from || []).forEach(go); }; go(id); return UNITS.filter(u => all.has(u.id)); }
  function map(sel) {
    document.title = T('mapT') + ' | ' + A.plain(ui.title);
    const depth = {}; const D = id => depth[id] !== undefined ? depth[id] : (depth[id] = Math.max(-1, ...(byId(id).from || []).map(D)) + 1); UNITS.forEach(u => D(u.id));
    const CW = 178, NW = 150, NH = 46, RH = 58, pos = {}; let y = 14; const lanes = [];
    PARTS.forEach((p, pi) => { const us = UNITS.filter(u => u.part === p.id); const used = {}; let rows = 0; us.forEach(u => { let r = 0; while (used[depth[u.id] + ':' + r]) r++; used[depth[u.id] + ':' + r] = 1; rows = Math.max(rows, r + 1); pos[u.id] = [10 + depth[u.id] * CW, y + 30 + r * RH]; }); lanes.push([y, 30 + rows * RH + 6, pi, p]); y += 30 + rows * RH + 18; });
    const W = Math.max(...Object.values(pos).map(p => p[0])) + NW + 14, H = y;
    const g = svg(W, H, { 'aria-label': T('mapT'), style: `width:${W}px;height:${H}px;max-height:none` });
    const labs = [], lab = e => { labs.push(e); return e; };
    lanes.forEach(([ly, lh, pi, p]) => g.append(s('rect', { x: 0, y: ly, width: W, height: lh, rx: 12, class: 'lane' }), lab(txt(12, ly + 20, `${T('part', { n: pi })}　${A.plain(ui.parts[p.id].t)}`, 's b'))));
    const E = []; UNITS.forEach(u => (u.from || []).forEach(f => { const [x1, y1] = pos[f], [x2, y2] = pos[u.id]; const a = x1 + NW, b = x2, my = y1 + NH / 2, ny = y2 + NH / 2, k = Math.max(24, (b - a) / 2); const e = s('path', { d: `M${a},${my} C${a + k},${my} ${b - k},${ny} ${b},${ny}`, class: 'edge' }); E.push([f, u.id, e]); g.append(e); }));
    const N = {}; UNITS.forEach(u => { const [x, yy] = pos[u.id]; const lab = A.plain(ui.m[u.id] || ui.t[u.id]); const cut = lab.length > 10 ? [lab.slice(0, lab.length > 20 ? 10 : Math.ceil(lab.length / 2)), lab.slice(lab.length > 20 ? 10 : Math.ceil(lab.length / 2))] : [lab];
      const n = s('g', { class: 'node' + (isReady(u.id) ? '' : ' off'), 'data-hit': 1, role: 'button', tabindex: 0, 'aria-label': lab }, s('rect', { x, y: yy, width: NW, height: NH, rx: 9 }), txt(x + 9, yy + 14, String(unitNo(u.id)), 'nn'), ...cut.map((c, i) => txt(x + NW / 2, yy + (cut.length > 1 ? 21 + i * 16 : 29), c, 'm nt2')));
      n.addEventListener('click', () => pickN(u.id)); n.addEventListener('keydown', z => { if (z.key === 'Enter' || z.key === ' ') { z.preventDefault(); pickN(u.id); } }); N[u.id] = n; g.append(n); });
    const info = h('section', { class: 'trace', 'aria-live': 'polite' }); const sc = h('div', { class: 'mapsc', tabindex: 0 }, g); sc.addEventListener('scroll', () => labs.forEach(e => e.setAttribute('x', 12 + sc.scrollLeft)));
    function pickN(id) {
      const ch = chainTo(id), on = new Set(ch.map(u => u.id));
      UNITS.forEach(u => { N[u.id].classList.toggle('on', on.has(u.id)); N[u.id].classList.toggle('sel', u.id === id); N[u.id].classList.toggle('dim', !on.has(u.id)); });
      E.forEach(([a, b, e]) => { const o = on.has(a) && on.has(b); e.classList.toggle('on', o); if (o) e.parentNode.insertBefore(e, N[UNITS[0].id]); });
      info.replaceChildren(h('h2', { html: T('traceT', { t: inline(ui.t[id]) }) }), h('p', { class: 'ld' }, T('traceD')), h('ol', { class: 'tracel' }, ...ch.map(u => h('li', { class: u.id === id ? 'sel' : '' }, chip(u.id), ...(u.from || []).filter(f => ui.e[f + '>' + u.id]).map(f => h('p', { html: inline(ui.e[f + '>' + u.id]) }))))));
      try { history.replaceState(null, '', '#/map/' + id); } catch (e) {}
    }
    main.replaceChildren(h('div', { class: 'lhead' }, h('a', { class: 'back', href: '#/' }, T('back'))), h('header', { class: 'hh' }, h('h1', {}, T('mapT')), h('p', { class: 'lead', html: inline(ui.mapLead) })), sc, info);
    if (sel && byId(sel) && pos[sel]) { pickN(sel); sc.scrollLeft = Math.max(0, pos[sel][0] - 200); } else info.append(h('p', { class: 'ld' }, T('mapHint')));
  }

  /* ---- 用語さくいん（公式の出題範囲との対応） ---- */
  function index() {
    document.title = T('idxT') + ' | ' + A.plain(ui.title);
    const rows = []; let n = 0, ok = 0;
    const box = h('div', { class: 'idx' });
    SCOPE.forEach(g => { const list = h('ul', { class: 'idl' }); let c = 0, m = 0; g.terms.forEach(x => { const [names, uid] = x.split('>'); const nm = names.split('|')[0]; const r = isReady(uid); n++; m++; if (r) { ok++; c++; } const li = h('li', {}, r ? h('a', { href: '#/' + uid }, nm) : h('span', { class: 'sub' }, nm), h('small', {}, r ? A.plain(ui.m[uid] || ui.t[uid]) : T('soon'))); rows.push([names.toLowerCase() + ' ' + A.plain(ui.t[uid] || ''), li]); list.append(li); });
      box.append(h('section', { class: 'idg' }, h('h2', {}, h('span', { class: 'code' }, g.code), g.name, h('small', {}, `${c} / ${m}`)), list)); });
    const none = h('p', { class: 'ld', hidden: true }, T('idxNone'));
    const q = h('input', { type: 'text', placeholder: T('idxPh'), 'aria-label': T('idxPh') });
    q.addEventListener('input', () => { const v = q.value.normalize('NFKC').trim().toLowerCase(); let k = 0; rows.forEach(([x, li]) => { li.hidden = !!v && !x.includes(v); if (!li.hidden) k++; }); box.querySelectorAll('.idg').forEach(g => { g.hidden = ![...g.querySelectorAll('li')].some(l => !l.hidden); }); none.hidden = k > 0; });
    main.replaceChildren(h('div', { class: 'lhead' }, h('a', { class: 'back', href: '#/' }, T('back'))), h('header', { class: 'hh' }, h('h1', {}, T('idxT')), h('p', { class: 'lead', html: inline(ui.idxLead) }), h('p', { class: 'ld', html: T('idxCount', { n, ok }) })), h('div', { class: 'idq' }, q), none, box);
  }

  /* ---- 知識のつながり（js/links.js） ---- */
  let linkData;
  async function links(sub) {
    await script(`js/links.js?v=${V}`);
    if (!linkData) { const r = await fetch(`text/${contentLang()}/links.txt?v=${V}`); if (!r.ok) throw new Error('links.txt'); linkData = window.CS.links.read(await r.text()); }
    window.CS.links.view({ main, UNITS, PARTS, ui, T, A, isReady, unitNo, sub, data: linkData });
  }

  async function route(first) {
    const raw = decodeURIComponent(location.hash.replace(/^#\/?/, '')); const [id, sub] = raw.split('/');
    try {
      const u = byId(id);
      if (id === 'map') map(sub); else if (id === 'index') index(); else if (id === 'links') await links(sub);
      else if (u && isReady(id)) { if (UNITS.includes(u)) { P._last = id; save(); } await page(u); } else home();
    } catch (e) {
      main.replaceChildren(h('p', { class: 'ng' }, T('loadErr')), btn(T('retry'), () => route()));
      if (window.CS.onError) window.CS.onError(e);
    }
    if (!first) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
  }
  async function start(first) {
    ui = await (await fetch(`text/${contentLang()}/ui.json?v=${V}`)).json();
    if (LANGS.includes(lang)) A.apply(lang); else document.documentElement.lang = 'ja';
    document.getElementById('home').innerHTML = inline(ui.home);
    document.getElementById('foot').innerHTML = ui.foot;
    await route(first);
  }
  if (LANGS.length > 1) {
    const sel = document.getElementById('lang'); document.getElementById('langBox').hidden = false;
    A.LANGS.filter(l => LANGS.includes(l[0])).forEach(l => sel.append(h('option', { value: l[0] }, l[1])));
    sel.value = contentLang(); sel.onchange = () => { lang = sel.value; start(true); };
  }
  const qw = /[?&]w=(\d+)/.exec(location.search); if (qw) document.querySelector('.wrap').style.maxWidth = qw[1] + 'px'; /* 点検用：幅をしぼって見る */
  window.addEventListener('hashchange', () => route());
  window.CS.ready = start(true); if (/[?&]qa\b/.test(location.search)) window.CS.ready.then(() => script(`js/qa.js?v=${V}`)).then(() => window.CS.qa()); /* 点検用（qa.js） */
})();
