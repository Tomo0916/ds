/* 技術の紹介「AIのトークン」 */
(() => {
  const { add, h, btn, pick } = window.CS;
  const show = x => x.replace(/ /g, '␣');
  const COL = ['b', 'a', 'g'];
  /* トークンを色ちがいの札で並べる */
  const chips = (list, hot) => h('div', { class: 'cellg', style: 'gap:3px;row-gap:6px' }, ...list.map((x, i) => h('span', { class: 'cell ' + (Array.isArray(x) ? 'r' : COL[i % 3]) + (hot && hot(x) ? ' hot' : '') }, Array.isArray(x) ? x.join(' ') : show(x))));
  const merge = (list, a, b) => { const o = []; for (let i = 0; i < list.length; i++) { if (list[i] === a && list[i + 1] === b) { o.push(a + b); i++; } else o.push(list[i]); } return o; };
  /* 文の切れ目（。）と、単語の切れ目（空白の前）はまたがない */
  const cut = (a, b) => /[。\n]/.test(a + b) || b[0] === ' ';
  /* 出てくる順で数える。同じ回数なら、先に出てきた組を選ぶ */
  function count(list) { const m = new Map(); for (let i = 0; i + 1 < list.length; i++) { if (cut(list[i], list[i + 1])) continue; const k = list[i] + '\u0001' + list[i + 1]; m.set(k, (m.get(k) || 0) + 1); } return [...m].map(([k, n]) => [...k.split('\u0001'), n]).sort((x, y) => y[2] - x[2]); }

  add('bpe', (el, t, api) => {
    const T1 = t('text1'), T2 = t('text2'); let src = T1, list, rules, last, probe = t('probe0');
    const out = h('div', { 'aria-live': 'polite' }), msg = h('p', { class: 'msg' });
    const ta = h('textarea', { rows: 3, 'aria-label': t('learn'), maxlength: 300 }); ta.value = src;
    ta.addEventListener('input', () => { src = ta.value; init(); });
    const inp = h('input', { type: 'text', 'aria-label': t('probe'), maxlength: 60, value: probe }); inp.addEventListener('input', () => { probe = inp.value; draw(); });
    function init() { list = [...src]; rules = []; last = ''; msg.textContent = ''; draw(); }
    function step(n) {
      for (let i = 0; i < n; i++) { const c = count(list)[0]; if (!c || c[2] < 2) { msg.textContent = t('stop'); break; } list = merge(list, c[0], c[1]); rules.push(c); last = c[0] + c[1]; msg.textContent = t('did', { a: show(c[0]), b: show(c[1]), n: c[2] }); }
      if (src === T1 && list.includes('東京')) api.done(0);
      if ([...src].length >= 30 && list.length * 3 <= [...src].length * 2) api.done(1);
      draw();
    }
    const use = x => rules.reduce((l, r) => merge(l, r[0], r[1]), [...x]);
    const kinds = () => new Set([...src]).size + rules.length;
    function draw() {
      const top = count(list).slice(0, 5), p = use(probe), all = [...probe].length;
      if (all >= 8 && !src.includes(probe) && p.length * 2 <= all) api.done(2);
      out.replaceChildren(chips(list, x => x === last), h('p', { class: 'read' }, h('span', {}, t('len'), h('b', {}, String(list.length))), h('span', {}, t('kinds'), h('b', {}, String(kinds())))),
        h('p', { class: 'lbl' }, t('top')), h('table', { class: 't' }, ...top.map((c, i) => h('tr', { class: i ? '' : 'on' }, h('td', {}, show(c[0]) + ' ＋ ' + show(c[1])), h('td', {}, t('times', { n: c[2] }))))),
        h('p', { class: 'lbl' }, t('rules')), h('p', { class: 'mono', style: 'font-size:.85em;margin:.2em 0' }, rules.length ? rules.map((r, i) => (i + 1) + '. ' + show(r[0] + r[1])).join('　') : '—'));
      res.replaceChildren(chips(p), h('p', { class: 'mini' }, t('pres', { a: all, b: p.length })));
    }
    const res = h('div');
    el.append(pick([[T1, t('c1')], [T2, t('c2')]], src, x => { src = x; ta.value = x; init(); }).el, h('p', { class: 'lbl' }, t('learn')), ta,
      h('div', { class: 'row' }, btn(t('one'), () => step(1), 'primary'), btn(t('ten'), () => step(10)), btn(t('reset'), init, 'sm')), msg, out, h('p', { class: 'lbl' }, t('probe')), inp, res);
    init();
  });

  /* 本物のトークナイザー（r50k_base と o200k_base）で切った結果。[..] はバイトの切れはし */
  const D = {"ja":["今日は天気がいいです。",[["E4","BB"],["8A"],["E6","97"],["A5"],"は","天",["E6","B0"],["97"],"が","い","い","で","す","。"],["今日は","天","気","が","いい","です","。"]],"en":["The weather is nice today.",["The"," weather"," is"," nice"," today","."],["The"," weather"," is"," nice"," today","."]],"zh":["今天天气很好。",[["E4","BB"],["8A"],"天","天",["E6","B0"],["94"],["E5","BE"],["88"],["E5","A5"],["BD"],"。"],["今","天天","气","很好","。"]],"id":["Cuaca hari ini bagus.",["Cu","aca"," h","ari"," in","i"," bag","us","."],["Cu","aca"," hari"," ini"," bagus","."]],"vi":["Hôm nay thời tiết đẹp.",["H","ô","m"," n","ay"," th",["E1"],["BB"],["9D"],"i"," ti",["E1"],["BA"],["BF"],"t",["20","C4"],["91"],["E1"],["BA"],["B9"],"p","."],["H","ôm"," nay"," thời"," tiết"," đẹp","."]],"ne":["आज मौसम राम्रो छ।",[["E0","A4"],["86"],["E0","A4"],["9C"],["20","E0","A4"],["AE"],["E0","A5"],["8C"],["E0","A4"],["B8"],["E0","A4"],["AE"],["20","E0","A4"],["B0"],"ा",["E0","A4"],["AE"],["E0","A5"],["8D"],["E0","A4"],["B0"],["E0","A5"],["8B"],["20","E0","A4"],["9B"],["E0","A5"],["A4"]],["आज"," मौसम"," राम्रो"," छ","।"]],"bn":["আজ আবহাওয়া ভালো।",[["E0","A6"],["86"],["E0","A6"],["9C"]," ",["E0","A6"],["86"],["E0","A6"],["AC"],["E0","A6"],["B9"],["E0","A6"],["BE"],["E0","A6"],["93"],["E0","A6"],["AF"],["E0","A6"],["BC"],["E0","A6"],["BE"]," ",["E0","A6"],["AD"],["E0","A6"],["BE"],["E0","A6"],["B2"],["E0"],["A7"],["8B"],["E0","A5"],["A4"]],["আজ"," আব","হ","াও","য়া"," ভালো","।"]],"si":["අද කාලගුණය හොඳයි.",[["E0"],["B6","85"],["E0"],["B6"],["AF"]," ",["E0"],["B6"],["9A"],["E0"],["B7"],["8F"],["E0"],["B6"],["BD"],["E0"],["B6"],["9C"],["E0"],["B7"],["94"],["E0"],["B6"],["AB"],["E0"],["B6"],["BA"]," ",["E0"],["B7"],["84"],["E0"],["B7"],["9C"],["E0"],["B6"],["B3"],["E0"],["B6"],["BA"],["E0"],["B7"],["92"],"."],["අ","ද"," ක","ාල","ග","ුණ","ය"," හ","ො","ඳ","යි","."]],"my":["ဒီနေ့ ရာသီဥတု ကောင်းတယ်။",[["E1"],["80"],["92"],["E1"],["80"],["AE"],["E1"],["80"],["94"],["E1"],["80"],["B1"],["E1"],["80"],["B7"],["20","E1"],["80"],["9B"],["E1"],["80"],["AC"],["E1"],["80"],["9E"],["E1"],["80"],["AE"],["E1"],["80"],["A5"],["E1"],["80"],["90"],["E1"],["80"],["AF"],["20","E1"],["80"],["80"],["E1"],["80"],["B1"],["E1"],["80"],["AC"],["E1"],["80"],["84"],["E1"],["80"],["BA"],["E1"],["80"],["B8"],["E1"],["80"],["90"],["E1"],["80"],["9A"],["E1"],["80"],["BA"],["E1"],["81"],["8B"]],["ဒီ","နေ့"," ရ","ာ","သ","ီ","ဥ","တ","ု"," က","ောင်း","တ","ယ်","။"]],"fr":["Il fait beau aujourd'hui.",["Il"," f","ait"," be","au"," a","uj","our","d","'","h","ui","."],["Il"," fait"," beau"," aujourd","'hui","."]]};
  add('toklang', (el, t, api) => {
    const K = Object.keys(D); let k = 'ja', v = 1; const seen = new Set(), out = h('div');
    function draw() {
      const [s, ...tk] = D[k], cur = tk[v - 1], mx = Math.max(...K.map(x => D[x][v].length));
      seen.add(k + v); if (seen.has('ja1') && seen.has('ja2')) api.done(0); if (new Set([...seen].map(x => x.slice(0, 2))).size >= 4) api.done(1);
      out.replaceChildren(h('p', { class: 'lbl' }, t('sent')), h('p', { style: 'font-size:1.1em;margin:.2em 0' }, s), h('p', { class: 'lbl' }, t('cut', { n: cur.length })), chips(cur),
        h('p', { class: 'lbl' }, t('cmp')), h('div', {}, ...K.map(x => { const n = D[x][v].length; return h('button', { type: 'button', class: 'barr' + (x === k ? ' on' : ''), 'aria-pressed': String(x === k), onclick: () => { k = x; draw(); } }, h('span', {}, t(x)), h('span', { class: 'barw' }, h('span', { class: 'bari', style: `width:${(n / mx * 100).toFixed(1)}%` })), h('b', { class: 'mono' }, String(n))); })));
    }
    el.append(pick([[1, t('v1')], [2, t('v2')]], v, x => { v = x; draw(); }).el, out); draw();
  });
})();
