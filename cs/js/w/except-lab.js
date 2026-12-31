/* 講座「エラーと例外」に足した体験：あとしまつは、されたか */
(() => {
  const { add, h, btn, pick } = window.CS;
  add('cleanup', (el, t, api) => {
    /* 各行：[字下げ, 本文, 印]  o=開く r=読む c=計算 x=閉じる f=finally p=知らせる e=except */
    const S = [[[0, 'f = open("売上.txt")', 'o'], [0, 'text = f.read()', 'r'], [0, 'total = int(text) * 2', 'c'], [0, 'f.close()', 'x']], [[0, 'f = open("売上.txt")', 'o'], [0, 'try:', ''], [1, 'text = f.read()', 'r'], [1, 'total = int(text) * 2', 'c'], [0, 'finally:', 'F'], [1, 'f.close()', 'f']], [[0, 'with open("売上.txt") as f:', 'o'], [1, 'text = f.read()', 'r'], [1, 'total = int(text) * 2', 'c'], [0, '# ここで、ひとりでに閉じる', 'f']]], ST = ['', 'r', 'c']; let w = 0, bad = 0, ran = false; const view = h('div'), seen = new Set(); const row = (l, x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), x); el.append(row(t('w'), pick([0, 1, 2].map(i => [i, t('w' + i)]), 0, v => { w = v; ran = false; draw(); }).el), row(t('bad'), pick([0, 1, 2].map(i => [i, t('b' + i)]), 0, v => { bad = v; ran = false; draw(); }).el), h('div', { class: 'row' }, btn(t('run'), () => { ran = true; draw(1); }, 'primary')), view);
    function draw(u) {
      let fail = false, open = false; const L = S[w].map(([d, x, k]) => { let st = ''; if (ran) { const go = !fail || k === 'f' || k === 'F'; st = go ? 'run' : 'skip'; if (go && k === 'o') open = true; if (go && (k === 'x' || k === 'f')) open = false; if (go && k && k === ST[bad]) { fail = true; st = 'err'; } } return h('p', { style: `font-family:var(--mono);margin:.15em 0;padding:.15em .5em .15em ${.5 + d * 1.6}em;border-left:4px solid var(--${st === 'run' ? 'ok' : st === 'err' ? 'ng' : 'line'});${st === 'skip' ? 'color:var(--sub);text-decoration:line-through' : ''};overflow-wrap:anywhere` }, x, st === 'err' ? h('b', { class: 'ng', style: 'font-family:inherit' }, '  ← ' + t('here')) : ''); });
      view.replaceChildren(h('div', { style: 'min-height:12em;margin:.6em 0' }, ...L), h('div', { class: 'read' }, h('div', {}, h('span', {}, t('file')), h('b', { class: !ran ? '' : open ? 'ng' : 'ok' }, ran ? t(open ? 'open' : 'closed') : '—')), h('div', {}, h('span', {}, t('ex')), h('b', { class: '' }, ran ? t(fail ? 'exy' : 'exn') : '—'))), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4em' }, t(!ran ? 's0' : open ? 's1' : fail ? 's2' : 's3'))); if (!u) return; if (open) api.done(0); if (fail && !open) { seen.add(w); if (seen.size === 2) api.done(1); }
    }
    draw();
  });
})();
