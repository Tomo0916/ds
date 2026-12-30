/* parse.js — 本文ファイル（text/<言語>/<id>.txt）を読みとる。書き方は README.md を参照。
 * ブラウザと tools/sec_check.mjs の両方で使う（cs/ の parse.js に :::idea :::break :::exam を足したもの）。 */
(function (root) {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* 行の中の書式：**太字** `コード` 2^{8} H_{2} {漢字|かんじ} [[id|文字]] [文字](https://…) */
  function inline(s) {
    const codes = [];
    s = String(s).replace(/`([^`]+)`/g, (m, c) => { codes.push(`<code>${esc(c)}</code>`); return `\u0001${codes.length - 1}\u0002`; });
    s = esc(s)
      .replace(/\{([^{}|]+)\|([^{}]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>')
      .replace(/\[\[([\w-]+)\|([^\]]+)\]\]/g, '<a href="#/$1">$2</a>')
      .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+|\.\.\/[^\s)]*)\)/g, (m, t, u) => u.startsWith('..') ? `<a href="${u}">${t}</a>` : `<a href="${u}" target="_blank" rel="noopener">${t}</a>`)
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/\*([A-Za-z]\w{0,2})\*/g, '<i>$1</i>')
      .replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>')
      .replace(/_\{([^}]+)\}/g, '<sub>$1</sub>');
    return s.replace(/\u0001(\d+)\u0002/g, (m, i) => codes[+i]);
  }

  function kv(lines) {
    const o = {}; let k = null;
    for (const l of lines) {
      const m = /^([A-Za-z][\w.]*):\s?(.*)$/.exec(l);
      if (m) { k = m[1]; if (k in o) o[k] = [].concat(o[k], m[2]); else o[k] = m[2]; }
      else if (k && l.trim()) { if (Array.isArray(o[k])) o[k][o[k].length - 1] += '\n' + l.trim(); else o[k] += '\n' + l.trim(); }
    }
    return o;
  }

  function parse(src) {
    const L = src.replace(/\r/g, '').split('\n');
    const head = []; let i = 0;
    while (i < L.length && L[i].trim() !== '---') head.push(L[i++]);
    i++;
    const meta = kv(head.filter(l => !/^- /.test(l)));
    meta.goals = head.filter(l => /^- /.test(l)).map(l => l.slice(2));
    const blocks = []; let p = [];
    const flush = () => { if (p.length) { blocks.push({ t: 'p', x: p.join('') }); p = []; } };
    for (; i < L.length; i++) {
      const l = L[i];
      let m;
      if ((m = /^:::(\w+)\s*(.*)$/.exec(l))) {
        flush();
        const body = []; const at = i + 1; i++;
        while (i < L.length && L[i].trim() !== ':::') body.push(L[i++]);
        if (i >= L.length) throw new Error(`${at}行目の :::${m[1]} が閉じていません`);
        blocks.push(block(m[1], m[2].trim(), body, at));
      } else if ((m = /^(##|###) (.*)$/.exec(l))) { flush(); blocks.push({ t: m[1] === '##' ? 'h2' : 'h3', x: m[2] }); }
      else if (/^- /.test(l) || /^\d+\. /.test(l)) {
        flush(); const ol = /^\d/.test(l); const items = [];
        while (i < L.length && (ol ? /^\d+\. / : /^- /).test(L[i])) items.push(L[i++].replace(/^(- |\d+\. )/, ''));
        i--; blocks.push({ t: ol ? 'ol' : 'ul', items });
      } else if (!l.trim()) flush();
      else p.push(l.trim());
    }
    flush();
    return { meta, blocks };
  }

  function block(t, arg, body, at) {
    if (t === 'fig' || t === 'try') return { t, name: arg, s: kv(body), at };
    if (t === 'quiz' || t === 'num') {
      const b = { t, q: '', opts: [], fb: [], at };
      for (const l of body) {
        let m;
        if (t === 'quiz' && (m = /^([-*]) (.*)$/.exec(l))) { const [x, f] = m[2].split(' || '); b.opts.push(x); b.fb.push(f || ''); if (m[1] === '*') { if ('a' in b) throw new Error(`${at}行目：正解が2つあります`); b.a = b.opts.length - 1; } }
        else if (t === 'num' && (m = /^= (.*)$/.exec(l))) b.ans = m[1].split(' / ').map(x => x.trim());
        else if ((m = /^\? (.*)$/.exec(l))) b.hint = (b.hint || '') + m[1];
        else if ((m = /^! (.*)$/.exec(l))) b.e = (b.e || '') + m[1];
        else if (l.trim()) b.q += (b.q ? '\n' : '') + l.trim();
      }
      return b;
    }
    if (t === 'code' || t === 'out') return { t, lang: arg, x: body.join('\n'), at };
    if (t === 'table') return { t, head: /head/.test(arg), cap: arg.replace(/^head\s*/, ''), rows: body.filter(l => l.trim()).map(l => l.split(' | ').map(c => c.trim())), at };
    if (t === 'term') return { t, rows: body.filter(l => l.trim()).map(l => l.split(' | ').map(c => c.trim())), at };
    if (t === 'src' || t === 'more') return { t, items: body.filter(l => /^- /.test(l)).map(l => l.slice(2)), at };
    /* :::idea 年 | 発想の名前 | だれ   need: 困っていたこと  idea: 発想 */
    if (t === 'idea') { const [year, name, who] = arg.split(' | ').map(x => x.trim()); if (!name) throw new Error(`${at}行目：:::idea は「年 | 名前 | だれ」`); return { t, year, name, who: who || '', s: kv(body), at }; }
    if (t === 'note' || t === 'deep' || t === 'sum' || t === 'break' || t === 'exam') return { t, title: arg, blocks: parse('---\n' + body.join('\n')).blocks, at };
    throw new Error(`${at}行目：知らないブロック :::${t}`);
  }

  root.CSParse = { parse, inline, esc };
})(typeof window !== 'undefined' ? window : globalThis);
