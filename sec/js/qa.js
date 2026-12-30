/* qa.js — 作る人のための点検（ふつうの画面では読まれない）。
 * ?qa            … いまの単元の、図と体験だけを段組みで並べる
 * ?qa=aes,mode   … いくつかの単元をまとめて並べる（all で全部）。?play=30 で、でたらめに30回さわる。?cols=5 で段の数
 * 重なり、はみ出し、小さすぎる文字とボタンを、本物の画面の大きさで測り、上に書き出す */
(() => {
  const q = new URLSearchParams(location.search), main = document.getElementById('main'), wait = ms => new Promise(r => setTimeout(r, ms));
  let seed = 11; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  function play(st) {
    const b = [...st.querySelectorAll('button:not([disabled]), input[type=range], select')]; if (!b.length) return; const x = b[Math.floor(rnd() * b.length)];
    if (x.type === 'range') { x.value = +x.min + rnd() * (x.max - x.min); x.dispatchEvent(new Event('input', { bubbles: true })); } else if (x.tagName === 'SELECT') { x.selectedIndex = Math.floor(rnd() * x.options.length); x.dispatchEvent(new Event('change', { bubbles: true })); } else x.click();
  }
  const scrolls = (e, top) => { for (let p = e.parentElement; p && p !== top; p = p.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(p).overflowX)) return true; return false; };
  function measure(box) {
    const out = new Set(), st = box.querySelector('.stage'), R = box.getBoundingClientRect();
    st.querySelectorAll('*').forEach(e => {
      if (e.closest('svg') && e.tagName !== 'svg') return; const r = e.getBoundingClientRect(); if (!r.width || !r.height) return; if (r.right > R.right + 1 && !scrolls(e, box)) out.add(`右にはみ出す ${Math.round(r.right - R.right)}px <${e.tagName.toLowerCase()}> ${e.textContent.slice(0, 24)}`);
      if (e.tagName === 'BUTTON' && r.height < 32) out.add(`ボタンが低い ${Math.round(r.height)}px ${e.textContent.slice(0, 16)}`);
    });
    st.querySelectorAll('svg').forEach(g => {
      const G = g.getBoundingClientRect(); if (!G.width) return; const ts = [...g.querySelectorAll('text')].filter(x => x.textContent.trim() && getComputedStyle(x).opacity !== '0').map(x => ({ x, r: x.getBoundingClientRect(), s: x.textContent.trim() })); const k = G.width / (g.viewBox.baseVal.width || G.width);
      for (const { x, r, s } of ts) { if (r.right > G.right + 2 || r.left < G.left - 2 || r.bottom > G.bottom + 3 || r.top < G.top - 3) out.add(`図の外に出る文字「${s.slice(0, 20)}」`); const fs = parseFloat(getComputedStyle(x).fontSize) * k; if (fs < 8.5) out.add(`図の文字が小さい ${fs.toFixed(1)}px「${s.slice(0, 14)}」`); }
      for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) { const a = ts[i].r, b = ts[j].r, dx = Math.min(a.right, b.right) - Math.max(a.left, b.left), dy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (dx > 3 && dy > Math.min(a.height, b.height) * .45) out.add(`図の文字が重なる「${ts[i].s.slice(0, 14)}」「${ts[j].s.slice(0, 14)}」`); }
      g.querySelectorAll('rect').forEach(e => { const c = e.getBoundingClientRect(); for (const { r, s } of ts) { const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2; if (cx > c.left && cx < c.right && cy > c.top && cy < c.bottom && r.width > c.width + 2 && Math.abs(cx - (c.left + c.right) / 2) < 6 && c.height < 80 * k && c.width > 14) out.add(`箱より長い文字「${s.slice(0, 20)}」`); } });
    });
    return out;
  }
  window.CS.qa = async () => {
    document.body.classList.add('qa'); if (q.get('cols')) document.documentElement.style.setProperty('--qacols', q.get('cols')); const v = q.get('qa'); if (!v) return; const U = window.CS_TOC.UNITS, ids = v === 'all' ? U.map(u => u.id) : v.split(','), hold = document.createElement('article'), log = document.createElement('pre'); hold.className = 'art'; hold.setAttribute('aria-hidden', 'true'); main.setAttribute('aria-hidden', 'true'); log.id = 'qalog'; log.style.cssText = 'font-size:14px;white-space:pre-wrap;margin:0 0 12px'; main.before(log, hold); const N = +q.get('play') || 0, rows = [];
    for (const id of ids) {
      location.hash = '#/' + id; for (let i = 0; i < 200 && !(main.querySelector('h1 .no') && location.hash === '#/' + id && main.querySelector('.no').textContent === String(U.findIndex(u => u.id === id) + 1)); i++) await wait(20);
      await wait(30); const S = [...main.querySelectorAll('.try, .cfig')]; for (const [i, b] of S.entries()) { const bad = measure(b), st = b.querySelector('.stage'); for (let k = 0; k < N; k++) { play(st); if (k % 3 === 2) for (const x of measure(b)) bad.add(x); } if (N) await wait(0); for (const x of bad) rows.push(`${id} ${i + 1}：${x}`); }
      if (v !== 'all') S.forEach(b => { b.dataset.u = id; hold.append(b); });
      log.textContent = `${ids.indexOf(id) + 1}/${ids.length}\n` + rows.join('\n');
    }
    main.replaceChildren(); log.textContent = `終わり ${ids.length}単元、${rows.length}件\n` + rows.join('\n');
  };
})();
