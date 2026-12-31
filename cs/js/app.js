/* app.js — 目次と本文の表示、練習問題、進み具合。
 * 体験ツールと図は js/w/<ファイル名>.js に書き、CS.add('名前', 関数) で登録する（部品は js/kit.js）。 */
(() => {
  const { inline, parse } = window.CSParse;
  const { h, put, btn, reg } = window.CS;
  const { PARTS, PATHS, UNITS, TECH, TECH_GROUPS, LANGS, V } = window.CS_TOC;
  const A = window.AI;
  const main = document.getElementById('main');
  const KEY = 'ds-cs-progress';
  let P = {}; try { P = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };
  const prog = id => P[id] || (P[id] = { d: {} });

  let lang = A.detect(); let ui = {};
  const contentLang = () => LANGS.includes(lang) ? lang : 'ja';
  const T = (k, v) => A.fill(ui[k] === undefined ? `[${k}]` : ui[k], v);
  const all = [...UNITS.map(u => ({ ...u, kind: 'unit' })), ...TECH.map(u => ({ ...u, kind: 'tech' }))];
  const byId = id => all.find(u => u.id === id);
  const unitNo = id => UNITS.findIndex(u => u.id === id) + 1;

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
      /* 進み具合は、体験の名前で覚える（順番で覚えると、記事に体験を足したときに、ずれてしまう）。前の版の、順番で書いた記録は、ここで移す */
      const n = window.CS.late && window.CS.late.has(b.name) ? null : ctx.tryNo++; const keyOf = i => `w:${b.name}.${i}`;
      if (n !== null) { const d = prog(id).d; t.list('task').forEach((_, i) => { const o = `t${n}.${i}`; if (d[o]) { d[keyOf(i)] = 1; delete d[o]; } }); }
      const tasks = t.list('task');
      box.append(h('p', { class: 'kick' }, T('try')), h('h3', { html: inline(b.s.title || '') }));
      if (b.s.lead) box.append(h('p', { class: 'trylead', html: inline(b.s.lead) }));
      box.append(stage);
      const li = tasks.map((x, i) => {
        const key = keyOf(i); ctx.items.push(key);
        return h('li', { class: prog(id).d[key] ? 'done' : '' }, h('span', { class: 'ck', 'aria-hidden': 'true' }), h('span', { html: inline(x) }));
      });
      if (li.length) box.append(h('p', { class: 'taskh' }, T('tasks')), h('ul', { class: 'tasks', 'aria-live': 'polite' }, ...li));
      /* 開いただけで課題が達成にならないよう、最初にさわるまでは待たせておく */
      let used = false; const early = new Set(), begin = () => { if (used) return; used = true; early.forEach(i => stage.api.done(i)); };
      ['pointerdown', 'keydown', 'input', 'click'].forEach(e => stage.addEventListener(e, begin, true));
      stage.api = { done(i) { if (!used) { early.add(i || 0); return; } const key = keyOf(i || 0); if (li[i || 0]) li[i || 0].classList.add('done'); if (!prog(id).d[key]) { prog(id).d[key] = 1; save(); ctx.onProg(); } } };
    }
    /* スマホで横にはみ出す図は、ボタンで全体を縮めて見られるようにする（出すかどうかは cs.css） */
    const wb = h('button', { type: 'button', class: 'btn sm wholeb', 'aria-pressed': 'false', onclick: () => { const on = stage.classList.toggle('whole'); wb.setAttribute('aria-pressed', String(on)); wb.textContent = T(on ? 'part' : 'whole'); } }, T('whole')); stage.after(wb);
    const f = reg[b.name];
    if (!f) stage.append(h('p', { class: 'ng' }, `widget: ${b.name}`));
    else f(stage, t, stage.api || { done() {} });
    return box;
  }

  const norm = x => x.normalize('NFKC').replace(/[\s,_]/g, '').toLowerCase();
  const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function quiz(b, id, ctx) {
    const n = ctx.quizNo++; const key = `q${n}`; ctx.items.push(key);
    const d = prog(id).d;
    const box = h('section', { class: 'quiz' }, h('p', { class: 'kick' }, T('quiz')));
    b.q.split('\n').forEach((x, i) => box.append(h('p', { class: 'qq', html: inline(x) })));
    const fb = h('div', { class: 'fb', 'aria-live': 'polite' });
    const win = () => { fb.className = 'fb ok'; fb.innerHTML = `<b>${T('correct')}</b> ${inline(b.e || '')}`; if (!d[key]) { d[key] = 1; save(); ctx.onProg(); } };
    if (b.t === 'quiz') {
      /* 正解の場所がかたよらないように並べかえる（同じ問題はいつも同じ順） */
      const r = window.CS.rng([...b.q].reduce((a, c) => (a * 31 + c.codePointAt(0)) | 0, 7));
      const ord = shuffle(b.opts.map((_, i) => i), r);
      const bs = b.opts.map((o, i) => h('button', { type: 'button', class: 'opt', html: inline(o), onclick: () => {
        if (i === b.a) { bs.forEach((x, j) => { x.disabled = true; x.classList.toggle('good', j === b.a); }); win(); }
        else { bs[i].classList.add('bad'); bs[i].disabled = true; fb.className = 'fb ng'; fb.innerHTML = `<b>${T('wrong')}</b> ${inline(b.fb[i] || b.hint || '')}`; }
      } }));
      box.append(h('div', { class: 'optl' }, ...ord.map(i => bs[i])));
    } else {
      const inp = h('input', { type: 'text', class: 'in', inputmode: 'text', autocomplete: 'off', 'aria-label': T('answer') });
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
        case 'h2': { const a = 's' + (++ctx.sec); ctx.toc.push([a, b.x]); return h('h2', { id: a, html: inline(b.x) }); }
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

  async function page(u) {
    const l = contentLang();
    const pre = text(u.id, l); for (const w of u.w || []) await script(`js/w/${w}.js?v=${V}`); /* 書いた順に読みこむ */
    const doc = await pre;
    const tech = u.kind === 'tech';
    const ctx = { sec: 0, toc: [], items: [], tryNo: 0, quizNo: 0, onProg: () => bar() };
    const barI = h('i'); const barT = h('span', { class: 'bt' });
    const bar = () => {
      const d = prog(u.id).d; const n = ctx.items.filter(k => d[k]).length;
      const pc = ctx.items.length ? Math.round(n / ctx.items.length * 100) : 0;
      P[u.id].p = pc; save(); barI.style.width = pc + '%'; barT.textContent = `${n} / ${ctx.items.length}`;
    };
    const body = blocks(doc.blocks, u.id, ctx);
    const part = tech ? null : PARTS.find(p => p.id === u.part);
    const head = h('header', { class: 'uh' },
      h('p', { class: 'kick' }, tech ? T('techKick') : `${T('part', { n: PARTS.indexOf(part) + 1 })}　${ui.parts[part.id].t}`),
      h('h1', { html: (tech ? '' : `<span class="no">${unitNo(u.id)}</span>`) + inline(doc.meta.title) }),
      h('p', { class: 'lead', html: inline(doc.meta.lead || '') }));
    if (doc.meta.goals.length) head.append(h('div', { class: 'goalbox2' }, h('b', {}, tech ? T('techGoals') : T('goals')), h('ul', {}, ...doc.meta.goals.map(x => h('li', { html: inline(x) })))));
    if (ctx.toc.length > 2) head.append(h('nav', { class: 'mini', 'aria-label': T('inPage') }, ...ctx.toc.map(([a, x], i) => h('a', { href: '#' + a, onclick: e => { e.preventDefault(); document.getElementById(a).scrollIntoView({ behavior: 'smooth' }); }, html: `<i>${i + 1}</i>` + inline(x) }))));
    const list = tech ? TECH : UNITS; const at = list.findIndex(x => x.id === u.id);
    const nav = h('nav', { class: 'pn' });
    for (const [d, k] of [[-1, 'prev'], [1, 'next']]) { const o = list[at + d]; nav.append(o ? h('a', { class: 'pnl ' + k, href: '#/' + o.id }, h('small', {}, T(k)), h('b', { html: inline(ui.t[o.id]) })) : h('span')); }
    const rel = tech ? (u.uses || []) : TECH.filter(x => (x.uses || []).includes(u.id)).map(x => x.id);
    const relBox = rel.length ? h('section', { class: 'rel' }, h('h3', {}, tech ? T('uses') : T('usedIn')), h('div', { class: 'relg' }, ...rel.map(r => h('a', { class: 'relc', href: '#/' + r }, h('b', { html: inline(ui.t[r]) }), h('small', { html: inline(ui.d[r] || '') }))))) : null;
    main.replaceChildren(
      h('div', { class: 'lhead' }, h('a', { class: 'back', href: '#/' }, T('back')), h('div', { class: 'pbar', 'aria-hidden': 'true' }, barI), barT),
      put(h('article', { class: tech ? 'art tech' : 'art' }), [head, ...body, relBox]), nav);
    bar();
    document.title = A.plain(doc.meta.title) + ' | ' + A.plain(ui.title);
  }

  /* ---- 目次 ---- */
  const ring = id => { const p = (P[id] || {}).p || 0; return h('span', { class: 'ring' + (p === 100 ? ' full' : ''), style: `--p:${p}`, 'aria-label': p + '%' }, h('span', {}, p === 100 ? '✓' : String(unitNo(id) || ''))); };
  function home() {
    document.title = A.plain(ui.title);
    const last = P._last && byId(P._last) ? P._last : null;
    const hero = h('header', { class: 'hh' }, h('h1', { html: inline(ui.title) }), h('p', { class: 'lead', html: inline(ui.lead) }),
      h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/' + (last || UNITS[0].id), html: last ? T('resume', { t: inline(ui.t[last]) }) : T('start') }), h('a', { class: 'btn', href: '#tech', onclick: e => { e.preventDefault(); document.getElementById('tech').scrollIntoView({ behavior: 'smooth' }); } }, T('toTech'))));
    /* 下の層ほど土台。画面では上から順に学ぶ */
    const layers = h('div', { class: 'layers' }, ...PARTS.map((p, i) => {
      const us = UNITS.filter(u => u.part === p.id);
      return h('section', { class: 'layer', style: `--i:${i}` },
        h('div', { class: 'lt' }, h('p', { class: 'kick' }, T('part', { n: i + 1 })), h('h2', { html: inline(ui.parts[p.id].t) }), h('p', { class: 'ld', html: inline(ui.parts[p.id].d) })),
        h('div', { class: 'ul' },
          ...us.map(u => h('a', { class: 'uc', href: '#/' + u.id }, ring(u.id), h('span', { class: 'ux' }, h('b', { html: inline(ui.t[u.id]) }), h('small', { html: inline(ui.d[u.id] || '') })))),
          ...(p.ext || []).map(x => h('a', { class: 'uc ext', href: ui.ext[x].u }, h('span', { class: 'ring x', 'aria-hidden': 'true' }, h('span', {}, '↗')), h('span', { class: 'ux' }, h('b', { html: inline(ui.ext[x].t) }), h('small', { html: inline(ui.ext[x].d) })))),
          us.length || (p.ext || []).length ? null : h('p', { class: 'soon' }, T('soon'))));
    }));
    const tech = h('section', { class: 'techs', id: 'tech' }, h('h2', {}, T('techTitle')), h('p', { class: 'ld' }, T('techLead')),
      ...TECH_GROUPS.map(g => { const it = TECH.filter(x => x.g === g); return it.length ? h('div', { class: 'tg' }, h('h3', {}, ui.groups[g]), h('div', { class: 'tcards' }, ...it.map(x => h('a', { class: 'tc' + ((P[x.id] || {}).p === 100 ? ' read' : ''), href: '#/' + x.id }, h('b', { html: inline(ui.t[x.id]) }), h('p', { html: inline(ui.d[x.id]) }), h('small', {}, ...(x.uses || []).map(u => h('span', { class: 'uchip', html: inline(ui.t[u]) }))))))) : null; }));
    hero.querySelector('.row').append(h('a', { class: 'btn', href: '#/review' }, T('rvTitle')), h('a', { class: 'btn', href: '#/words' }, T('wdTitle')));
    /* 目的別の読む順番 */
    const pbox = h('div', { class: 'pbox', 'aria-live': 'polite' }), pbs = PATHS.map(p => h('button', { type: 'button', class: 'btn', onclick: () => { P._path = P._path === p.id ? '' : p.id; save(); /* 先生が、この順番のリンクを配れるように、番地も変える */ history.replaceState(null, '', P._path ? '#/path/' + P._path : '#/'); drawPath(); } }, A.plain(ui.paths[p.id].t)));
    const drawPath = () => { const p = PATHS.find(x => x.id === P._path); pbs.forEach((b, i) => { const on = !!p && PATHS[i] === p; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); pbox.replaceChildren(...(p ? [h('p', { class: 'ld', html: inline(ui.paths[p.id].d) }), h('div', { class: 'ul' }, ...p.items.map((id, i) => card(id, i + 1)))] : [])); };
    const card = (id, n, note) => { const g = ring(id); if (n && !g.classList.contains('full')) g.firstChild.textContent = String(n); else if (!n && !unitNo(id) && !g.classList.contains('full')) g.firstChild.textContent = '★'; return h('a', { class: 'uc', href: '#/' + id }, g, h('span', { class: 'ux' }, h('b', { html: inline(ui.t[id]) }), h('small', { html: inline(ui.d[id] || '') }), note ? h('small', { class: 'hit', html: note }) : null)); };
    const paths = h('section', { class: 'paths' }, h('h2', {}, T('pathT')), h('p', { class: 'ld' }, T('pathLead')), h('div', { class: 'row' }, ...pbs), pbox);
    /* 題・説明・用語・見出しからさがす。そのためのデータは、書き始めたときに読む */
    let W = null; const found = h('section', { class: 'found', hidden: '' }), inp = h('input', { type: 'search', class: 'in', placeholder: T('find'), 'aria-label': T('find'), autocomplete: 'off', oninput: () => find() });
    async function find() {
      const q = inp.value.trim().split(/\s+/).map(norm).filter(Boolean), on = q.length > 0; found.hidden = !on; paths.hidden = layers.hidden = tech.hidden = on; if (!on) return;
      if (!W) { W = {}; try { const l = contentLang(), get = async f => (await fetch(`text/${l}/${f}?v=${V}`)).json(), [a, b] = await Promise.all([WORDS[l] || get('terms.json'), get('find.json')]); WORDS[l] = a; Object.keys(b).forEach(k => { W[k] = { i: norm(b[k][0]), h: b[k].slice(1).map(x => [x, norm(x)]), w: [] }; }); a.forEach(([x, y, , u]) => { if (W[u]) W[u].w.push([x, norm(x + ' ' + y)]); }); } catch (e) { W = {}; } return find(); }
      const hit = [...UNITS, ...TECH].map((u, i) => {
        const a = norm(A.plain(ui.t[u.id])), b = a + ' ' + norm(A.plain(ui.d[u.id] || '')), x = W[u.id] || { i: '', h: [], w: [] }, w = b + ' ' + x.w.map(z => z[1]).join(' '), hs = w + ' ' + x.h.map(z => z[1]).join(' '), all = hs + ' ' + x.i, has = s => q.every(y => s.includes(y)), any = z => q.some(y => z[1].includes(y));
        const r = has(a) ? 0 : has(b) ? 1 : has(w) ? 2 : has(hs) ? 3 : has(all) ? 4 : -1; if (r < 0) return null; const tw = x.w.filter(any).map(z => z[0]).slice(0, 4), hh = x.h.find(any); return [r, i, u.id, tw.length ? T('findW', { t: tw.map(inline).join('、') }) : hh ? T('findH', { t: inline(hh[0]) }) : ''];
      }).filter(Boolean).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
      found.replaceChildren(h('p', { class: 'lbl', 'aria-live': 'polite' }, hit.length ? T('findN', { n: hit.length }) : T('findNone')), h('div', { class: 'ul' }, ...hit.map(x => card(x[2], 0, x[3]))));
    }
    hero.append(h('div', { class: 'row hf' }, inp)); drawPath();
    main.replaceChildren(hero, found, paths, layers, tech);
  }

  /* ---- 復習テスト：いろいろな回の確認問題から10問を出す。1問につき、答えられるのは1回 ----
   * P._rv = { s: { 問題: 出した回数 }, w: { 問題: 1（まちがえたまま） } } */
  const RV = 10;
  async function pool(ids) {
    const out = [];
    await Promise.all(ids.map(async id => { let n = 0; const d = await text(id, contentLang()); (function walk(l) { l.forEach(b => { if (b.t === 'quiz' || b.t === 'num') { const k = `${id}:q${n++}`; if (!b.own) out.push({ b, id, k }); } else if (b.blocks) walk(b.blocks); }); })(d.blocks); }));
    return out;
  }
  async function review() {
    const R = P._rv || (P._rv = { s: {}, w: {} }), box = h('div', { class: 'art rv' }), units = UNITS.map(u => u.id), techs = TECH.map(u => u.id);
    document.title = A.plain(T('rvTitle')) + ' | ' + A.plain(ui.title);
    main.replaceChildren(h('div', { class: 'lhead' }, h('a', { class: 'back', href: '#/' }, T('back'))), box);
    const top = () => {
      const nw = Object.keys(R.w).filter(k => byId(k.split(':')[0])).length, go = (label, d, fn, off) => { const b = h('button', { type: 'button', class: 'rvb', onclick: fn }, h('b', { html: label }), h('small', { html: d })); b.disabled = !!off; return b; };
      box.replaceChildren(h('h1', {}, T('rvTitle')), h('p', { class: 'lead' }, T('rvLead')), h('div', { class: 'rvg' },
        go(T('rvAll'), T('rvAllD'), () => run(units)), go(T('rvWrong'), T('rvWrongD', { n: nw }), () => run(null), !nw),
        ...PARTS.map((p, i) => go(`${T('part', { n: i + 1 })}　${inline(ui.parts[p.id].t)}`, T('rvPart', { n: UNITS.filter(u => u.part === p.id).length }), () => run(UNITS.filter(u => u.part === p.id).map(u => u.id)))), go(T('techTitle'), T('rvPart', { n: techs.length }), () => run(techs))));
    };
    async function run(ids) {
      let q = await pool(ids || [...new Set(Object.keys(R.w).map(k => k.split(':')[0]).filter(byId))]); if (!ids) q = q.filter(x => R.w[x.k]);
      /* 出した回数の少ない問題から選ぶ */
      q = shuffle(q, Math.random).sort((a, b) => (R.s[a.k] || 0) - (R.s[b.k] || 0)).slice(0, RV); if (!q.length) return top(); shuffle(q, Math.random); let at = 0; const res = [];
      const next = () => { if (at >= q.length) return end(); const x = q[at]; box.replaceChildren(h('p', { class: 'kick' }, T('rvNo', { n: at + 1, m: q.length })), ask(x, ok => { res.push([x, ok]); R.s[x.k] = (R.s[x.k] || 0) + 1; if (ok) delete R.w[x.k]; else R.w[x.k] = 1; save(); at++; })); window.scrollTo(0, 0); };
      function ask(x, cb) {
        const b = x.b, el = h('section', { class: 'quiz' }), fb = h('div', { class: 'fb', 'aria-live': 'polite' }); b.q.split('\n').forEach(l => el.append(h('p', { class: 'qq', html: inline(l) })));
        const fin = (ok, why) => { cb(ok); fb.className = 'fb ' + (ok ? 'ok' : 'ng'); fb.innerHTML = `<b>${T(ok ? 'correct' : 'wrong')}</b> ${why ? inline(why) + '<br>' : ''}${b.t === 'num' && !ok ? `${T('answer')}: <b>${inline(b.ans[0])}</b><br>` : ''}${inline(b.e || '')}`; el.append(h('p', { class: 'rvs' }, T('rvFrom'), h('a', { href: '#/' + x.id, html: inline(ui.t[x.id]) })), h('div', { class: 'row' }, btn(T(at < q.length ? 'rvNext' : 'rvEnd'), next, 'primary'))); };
        if (b.t === 'quiz') { const bs = b.opts.map((o, i) => h('button', { type: 'button', class: 'opt', html: inline(o), onclick: () => { bs.forEach((z, j) => { z.disabled = true; if (j === b.a) z.classList.add('good'); }); if (i !== b.a) bs[i].classList.add('bad'); fin(i === b.a, i === b.a ? '' : b.fb[i]); } })); el.append(h('div', { class: 'optl' }, ...shuffle(bs.slice(), Math.random))); }
        else { const inp = h('input', { type: 'text', class: 'in', autocomplete: 'off', 'aria-label': T('answer') }), go = () => { const v = norm(inp.value); if (!v || inp.disabled) return; inp.disabled = ck.disabled = true; fin(b.ans.some(a => norm(a) === v), ''); }, ck = btn(T('check'), go, 'primary'); inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) go(); }); el.append(h('div', { class: 'row' }, inp, ck)); }
        el.append(fb); return el;
      }
      function end() {
        const g = res.filter(r => r[1]).length, bad = [...new Set(res.filter(r => !r[1]).map(r => r[0].id))];
        box.replaceChildren(h('h1', {}, T('rvScore', { n: g, m: res.length })), h('p', { class: 'lead' }, T(bad.length ? 'rvBad' : 'rvGood')), h('div', { class: 'relg' }, ...bad.map(r => h('a', { class: 'relc', href: '#/' + r }, h('b', { html: inline(ui.t[r]) }), h('small', { html: inline(ui.d[r] || '') })))), h('div', { class: 'row' }, btn(T('rvAgain'), () => run(ids), 'primary'), btn(T('rvTop'), top))); window.scrollTo(0, 0);
      }
      next();
    }
    top();
  }

  /* ---- 用語集：記事の :::term を集めた terms.json（tools/cs_terms.mjs が作る）を、さがしながら読む ---- */
  let WORDS = {};
  async function words() {
    const l = contentLang(); WORDS[l] = WORDS[l] || await (await fetch(`text/${l}/terms.json?v=${V}`)).json(); const W = WORDS[l]; let q = '', g = '', en = false, hide = false;
    document.title = A.plain(T('wdTitle')) + ' | ' + A.plain(ui.title); const list = h('dl', { class: 'wds' }), n = h('p', { class: 'lbl', 'aria-live': 'polite' });
    const opt = (v, x) => h('option', { value: v }, A.plain(x)), sel = h('select', { class: 'in', 'aria-label': T('wdWhere'), onchange: () => { g = sel.value; draw(); } }, opt('', T('wdAll')), ...PARTS.map((p, i) => opt(p.id, `${T('part', { n: i + 1 })}　${ui.parts[p.id].t}`)), opt('tech', T('techTitle')));
    const inp = h('input', { type: 'search', class: 'in', placeholder: T('wdFind'), 'aria-label': T('wdFind'), autocomplete: 'off', oninput: () => { q = norm(inp.value); draw(); } });
    const tog = (k, f) => { const b = btn(T(k), () => { const v = f(); b.classList.toggle('on', v); b.setAttribute('aria-pressed', String(v)); draw(); }, 'sm'); b.setAttribute('aria-pressed', 'false'); return b; };
    main.replaceChildren(h('div', { class: 'lhead' }, h('a', { class: 'back', href: '#/' }, T('back'))), h('div', { class: 'art' }, h('h1', {}, T('wdTitle')), h('p', { class: 'lead' }, T('wdLead', { n: W.length })), h('div', { class: 'row wdf' }, inp, sel), h('div', { class: 'row' }, tog('wdAbc', () => (en = !en)), tog('wdHide', () => (hide = !hide))), n, list));
    function draw() {
      let L = W.filter(([a, b, d, u]) => (!g || (g === 'tech' ? TECH.some(x => x.id === u) : (UNITS.find(x => x.id === u) || {}).part === g)) && (!q || norm(a + ' ' + b).includes(q) || norm(A.plain(d)).includes(q)));
      if (q) L = L.map((x, i) => [x, i]).sort((x, y) => (norm(y[0][0] + ' ' + y[0][1]).includes(q) - norm(x[0][0] + ' ' + x[0][1]).includes(q)) || x[1] - y[1]).map(x => x[0]); else if (en) L = [...L].sort((x, y) => x[1].localeCompare(y[1], 'en', { sensitivity: 'base' }));
      n.textContent = L.length ? T('wdN', { n: L.length }) : T('wdNone');
      list.replaceChildren(...L.map(([a, b, d, u]) => { const dd = h('p', { html: inline(d) }), box = h('div', { class: 'wd' }, h('dt', {}, h('b', { html: inline(a) }), h('span', { class: 'en', lang: 'en' }, b)), h('dd', {}, hide ? null : dd, h('a', { href: '#/' + u, html: inline(ui.t[u]) }))); if (hide) { const b2 = btn(T('wdShow'), () => b2.replaceWith(dd), 'sm'); box.lastChild.prepend(b2); } return box; }));
    }
    draw();
  }

  async function route(first) {
    const id = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
    try {
      const u = byId(id);
      if (u) { P._last = id; save(); await page(u); } else if (id === 'review') await review(); else if (id === 'words') await words(); else if (/^path\//.test(id) && PATHS.some(p => p.id === id.slice(5))) { P._path = id.slice(5); save(); home(); } else if (id && /[?&]qa\b/.test(location.search)) main.replaceChildren(id + ' ?'); else home();
    } catch (e) {
      main.replaceChildren(h('p', { class: 'ng' }, T('loadErr')), btn(T('retry'), () => route()));
      if (window.CS.onError) window.CS.onError(e);
    }
    if (!first) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
    if (/^path\//.test(id)) { const s = main.querySelector('.paths'); if (s) s.scrollIntoView(); }
  }
  window.CS.text = id => text(id, contentLang());
  window.CS.title = id => ui.t[id] || id;
  async function start(first) {
    ui = await (await fetch(`text/${contentLang()}/ui.json?v=${V}`)).json();
    /* 選んだ言語の本文がまだ無いときは、ほかの教材と共通の言語設定を書きかえない */
    if (LANGS.includes(lang)) A.apply(lang); else document.documentElement.lang = 'ja';
    const hm = document.getElementById('home'); hm.innerHTML = inline(ui.home);
    document.getElementById('foot').innerHTML = ui.foot;
    await route(first);
  }
  if (LANGS.length > 1) {
    const sel = document.getElementById('lang'); document.getElementById('langBox').hidden = false;
    A.LANGS.filter(l => LANGS.includes(l[0])).forEach(l => sel.append(h('option', { value: l[0] }, l[1])));
    sel.value = contentLang(); sel.onchange = () => { lang = sel.value; start(true); };
  }
  if (/[?&]qa\b/.test(location.search)) { document.body.classList.add('qa'); if (/[?&]dark\b/.test(location.search)) document.documentElement.dataset.theme = 'dark'; if (!/[?&]i\b/.test(location.search)) main.inert = true; }
  window.addEventListener('hashchange', () => route());
  window.CS.ready = start(true);
})();
