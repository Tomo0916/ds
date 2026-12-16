/* キッチンカーで学ぶ統計学 — card-based interactive course.
 * Design: problem first (predict → try → name the idea), one idea per card, direct manipulation,
 * real data with a purpose, immediate feedback. Text: stats/i18n/<lang>.json. Data: KC.pastRows(). */
(function () {
  const { rb, plain, esc, fill, detect, loadAll, langSelect, apply, fillText } = window.AI;
  const PKEY = 'ds-stats-v2';
  let lang = detect(), T = null;
  const $ = (s, r) => (r || document).querySelector(s);
  const md = s => rb(s ?? '').replace(/\*\*(.+?)\*\*/g, '<span class="term">$1</span>');
  const ui = (k, v) => md(fill(T.ui[k] ?? k, v));
  const sep = () => (lang === 'ja' || lang === 'easy' ? '・' : ' · ');
  const P = { get() { try { return JSON.parse(localStorage.getItem(PKEY)) || {}; } catch (e) { return {}; } },
    set(p) { try { localStorage.setItem(PKEY, JSON.stringify(p)); } catch (e) {} } };
  const f1 = (x, d = 1) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d).replace('-', '−');
  const neg = v => String(v).replace('-', '−');
  // student input: accept native digits (Devanagari, Bengali, Myanmar, full-width) and comma decimals
  const nd = v => String(v).replace(/[\u0966-\u096F\u09E6-\u09EF\u1040-\u1049\uFF10-\uFF19]/g, c => { const k = c.charCodeAt(0); return String(k - (k >= 0xFF10 ? 0xFF10 : k >= 0x1040 ? 0x1040 : k >= 0x09E6 ? 0x09E6 : 0x0966)); });

  /* ---------- data ---------- */
  const COLS = ['day','month','weekday','location','forecast_weather','forecast_temp','weather','temp','event','item','price','prepared','sold','sold_out','waste','revenue','food_cost','rent','reputation','memo','forecast_pop'];
  const ROWS = KC.pastRows().map(r => Object.fromEntries(COLS.map((c, i) => [c, r[i]])));
  const DAYS = [];
  ROWS.forEach(r => {
    let d = DAYS[r.day - 1];
    if (!d) d = DAYS[r.day - 1] = { day: r.day, weekday: r.weekday, loc: r.location, we: r.weekday === 'Sat' || r.weekday === 'Sun', weather: r.weather, temp: +r.temp, rev: 0, food: 0, rent: +r.rent };
    d.rev += +r.revenue; d.food += +r.food_cost;
  });
  DAYS.forEach(d => { d.p = (d.rev - d.food - d.rent) / 1000; d.dt = d.we ? 'weekend' : 'weekday'; });
  const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  const sdv = a => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
  const quant = (a, q) => { const s = [...a].sort((x, y) => x - y), i = (s.length - 1) * q, lo = Math.floor(i); return s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo); };
  const pick = (loc, dt) => DAYS.filter(d => (loc === 'all' || d.loc === loc) && (dt === 'all' || d.dt === dt)).map(d => d.p);
  const LOCS = ['office', 'campus', 'park'];

  /* ---------- svg helpers ---------- */
  const W = window.innerWidth < 600 ? 420 : 640;  // narrower drawing = bigger marks on phones
  const sc = (lo, hi, a = 30, b = W - 30) => v => a + (v - lo) / (hi - lo) * (b - a);
  const axis = (x, lo, hi, y, step) => { let s = `<line x1="${x(lo)}" y1="${y}" x2="${x(hi)}" y2="${y}" class="ax"/>`;
    for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) s += `<line x1="${x(v)}" y1="${y}" x2="${x(v)}" y2="${y + 5}" class="ax"/><text x="${x(v)}" y="${y + 19}" class="tk">${neg(v)}</text>`;
    return s; };
  const svgPt = (svg, e) => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; return { x: (e.clientX - r.left) / r.width * vb.width, y: (e.clientY - r.top) / r.height * vb.height }; };
  function drag(svg, sel, onMove) {
    let cur = null;
    svg.addEventListener('pointerdown', e => { const t = e.target.closest(sel); if (!t) return; cur = t; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
    svg.addEventListener('pointermove', e => { if (cur) onMove(cur, svgPt(svg, e)); });
    const up = () => { cur = null; }; svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  }
  const histBars = (v, lo, hi, bw, x, y0, h, labels = false) => {
    const nb = Math.round((hi - lo) / bw), c = Array(nb).fill(0);
    v.forEach(t => c[Math.min(nb - 1, Math.max(0, Math.floor((t - lo) / bw)))]++);
    const mx = Math.max(...c); let s = '';
    c.forEach((k, i) => { const hh = k / mx * h; s += `<rect class="bar" x="${x(lo + i * bw) + 1}" y="${y0 - hh}" width="${Math.max(1, x(lo + bw) - x(lo) - 2)}" height="${hh}"/>` + (labels && k ? `<text class="tk" x="${x(lo + (i + .5) * bw)}" y="${y0 - hh - 4}">${k}</text>` : ''); });
    return s;
  };

  /* ---------- widgets: (el, card, done) ---------- */
  const WID = {};

  WID.table = (el, c, done) => {
    const cs = ['day','weekday','location','weather','temp','item','price','prepared','sold'];
    el.innerHTML = `<div class="scroll"><table class="t mono"><tr>${cs.map(k => `<th>${k}</th>`).join('')}</tr>` + ROWS.slice(0, 9).map(r => `<tr>${cs.map(k => `<td>${esc(r[k])}</td>`).join('')}</tr>`).join('') + `<tr><td colspan="${cs.length}">… ${ui('rows', { n: ROWS.length })}</td></tr></table></div>
      <div class="row"><input class="in" inputmode="numeric"> <button class="btn acc">${ui('check')}</button><span class="fb"></span></div>`;
    const go = () => { const ok = parseFloat(nd(el.querySelector('input').value).replace(/[^\d.\-]/g, '')) === c.ans; el.querySelector('.fb').innerHTML = ok ? `<span class="ok">✓ ${ui('correct')}</span>` : `<span class="ng">${ui('tryAgain')}</span>`; if (ok) done(); };
    el.querySelector('button').onclick = go; el.querySelector('input').onkeydown = e => e.key === 'Enter' && go();
  };

  WID.grain = (el, c, done) => {
    let day = false;
    const draw = () => {
      const h = !day
        ? `<table class="t mono"><tr><th>day</th><th>item</th><th>revenue</th><th>food_cost</th></tr>` + ROWS.slice(0, 6).map(r => `<tr><td>${r.day}</td><td>${r.item}</td><td>${r.revenue}</td><td>${r.food_cost}</td></tr>`).join('') + '</table>'
        : `<table class="t mono"><tr><th>day</th><th>location</th><th>revenue</th><th>food_cost</th><th>rent</th><th>${ui('profit')}</th></tr>` + DAYS.slice(0, 2).map(d => `<tr><td>${d.day}</td><td>${d.loc}</td><td>${d.rev}</td><td>${d.food}</td><td>${d.rent}</td><td><b>${f1(d.p, 2)}</b></td></tr>`).join('') + '</table>';
      el.innerHTML = `<div class="row"><button class="btn ${!day ? 'on' : ''}" data-d="0">${ui('perItem')}</button><button class="btn ${day ? 'on' : ''}" data-d="1">${ui('perDay')}</button></div><p class="big">${ui('rows', { n: day ? DAYS.length : ROWS.length })}</p><div class="scroll">${h}</div>`;
      el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { day = b.dataset.d === '1'; if (day) done(); draw(); });
    };
    draw();
  };

  WID.sort = (el, c, done) => {
    const items = [['location','qual'],['temp','quant'],['item','qual'],['sold','quant'],['weather','qual'],['price','quant'],['weekday','qual'],['prepared','quant']];
    const kind = k => items.find(i => i[0] === k)[1];
    const strip = k => ROWS.filter((r, i) => i % 13 === 0).slice(0, 6).map(r => r[k]);
    const avg = k => { const v = ROWS.map(r => r[k]);
      return kind(k) === 'quant' ? `<span class="ok">✓</span> ${ui('avgOk', { v: f1(mean(v.map(Number))) })}`
        : `<span class="ng">✗</span> ${ui('avgNg', { v: [...new Set(v)].slice(0, 3).map(esc).join(' ＋ ') })}`; };
    const place = {}; let k = 0, miss = false, tried = false;
    const draw = () => {
      const cur = items[k];
      const box = b => `<div class="binbox2"><b>${b === 'qual' ? '🏷️' : '📏'} ${ui(b)}</b><div>${items.filter(i => place[i[0]] === b).map(i => `<span class="chip done">${i[0]}</span>`).join('') || '<span class="hintx">—</span>'}</div></div>`;
      el.innerHTML = (cur ? `<div class="colcard ${miss ? 'shake' : ''}">
          <div class="cc-main"><div class="cc-n">${Object.keys(place).length + 1} / ${items.length}</div>
            <div class="cc-name mono">${cur[0]}</div><div class="cc-d">${ui('cd_' + cur[0])}</div>
            <button class="btn cc-try" data-t="1">🧮 ${ui('tryAvg')}</button></div>
          <table class="t mono cc-strip"><tr><th>${cur[0]}</th></tr>${strip(cur[0]).map(v => `<tr><td>${esc(v)}</td></tr>`).join('')}<tr><td>⋮</td></tr></table>
          ${tried || miss ? `<div class="cc-res">${avg(cur[0])}</div>` : ''}</div>
          <p class="hintx">${ui('tapChip')}</p>
          <div class="pick2">${['qual', 'quant'].map(b => `<button class="btn" data-b="${b}"><span class="pk-i">${b === 'qual' ? '🏷️' : '📏'}</span><b>${ui(b)}</b><small>${ui(b + 'Sub')}</small></button>`).join('')}</div>
          <p class="fb">${miss ? `<span class="ng">${ui('tryAgain')}</span>` : ''}</p>` : '')
        + `<div class="bins2">${box('qual')}${box('quant')}</div>`;
      const t = el.querySelector('[data-t]'); if (t) t.onclick = () => { tried = true; draw(); };
      el.querySelectorAll('[data-b]').forEach(btn => btn.onclick = () => {
        if (btn.dataset.b === cur[1]) { place[cur[0]] = cur[1]; k++; miss = false; tried = false; } else miss = true;
        draw(); if (k === items.length) done();
      });
    };
    draw();
  };

  WID.xlsx = (el, c, done) => {
    el.innerHTML = `<div class="row"><a class="btn acc" href="excel/ch1_kitchencar.xlsx" download>⬇ ${ui('download')}</a><button class="btn" data-have>${ui('haveFile')}</button></div><p class="hintx">📄 ch1_kitchencar.xlsx　${ui('pcNote')}</p>`;
    el.querySelector('a').addEventListener('click', () => done());
    el.querySelector('[data-have]').onclick = done;
  };

  const OW = pick('office', 'weekday');
  WID.numbers = (el, c, done) => { el.innerHTML = `<div class="numlist mono">${OW.map(v => `<span>${f1(v)}</span>`).join('')}</div>`; setTimeout(done, 800); };

  WID.dots = (el, c, done) => {
    const x = sc(-20, 50), shown = [], order = OW.map((v, i) => i).sort((a, b) => ((a * 37) % 104) - ((b * 37) % 104));
    el.innerHTML = `<svg viewBox="0 0 ${W} 230"></svg><div class="row"><button class="btn" data-a="1">${ui('drop')}</button><button class="btn acc" data-a="all">${ui('dropAll')}</button><span class="hintx" id="dc"></span></div>`;
    const svg = el.querySelector('svg');
    const draw = () => {
      const stack = {}; let s = axis(x, -20, 50, 200, 10);
      shown.forEach(i => { const b = Math.round(OW[i] / 2) * 2; stack[b] = (stack[b] || 0) + 1; s += `<circle class="dot" cx="${x(b)}" cy="${202 - stack[b] * 9}" r="4"/>`; });
      svg.innerHTML = s; el.querySelector('#dc').textContent = `${shown.length} / ${OW.length}`;
      if (shown.length === OW.length) done();
    };
    el.querySelector('[data-a="1"]').onclick = () => { if (shown.length < OW.length) shown.push(order[shown.length]); draw(); };
    el.querySelector('[data-a="all"]').onclick = () => { const t = setInterval(() => { if (shown.length >= OW.length) return clearInterval(t); for (let k = 0; k < 4 && shown.length < OW.length; k++) shown.push(order[shown.length]); draw(); }, 30); };
    draw();
  };

  WID.hist = (el, c, done) => {
    let bw = 5; const x = sc(-20, 50);
    el.innerHTML = `<svg viewBox="0 0 ${W} 225"></svg><div class="row"><label>${ui('binw')} <input type="range" min="1" max="20" value="5"> <b id="bwv">5</b></label></div>`;
    const draw = () => { el.querySelector('svg').innerHTML = histBars(OW, -20, 50, bw, x, 195, 175) + axis(x, -20, 50, 195, 10); el.querySelector('#bwv').textContent = bw; };
    el.querySelector('input').oninput = e => { bw = +e.target.value; draw(); done(); };
    draw();
  };

  WID.compare = (el, c, done) => {
    const x = sc(-40, 70), pw = pick('park', 'weekend');
    const row = (v, y0, lab) => `<text class="lab" x="${x(-40)}" y="${y0 - 70}">${esc(lab)}　${esc(plain(T.ui.mean))} ${f1(mean(v))}</text>` + histBars(v, -40, 70, 5, x, y0, 60) + `<line class="ml" x1="${x(mean(v))}" x2="${x(mean(v))}" y1="${y0 - 66}" y2="${y0}"/>`;
    el.innerHTML = `<svg viewBox="0 0 ${W} 255">${row(OW, 100, plain(T.ui.office) + sep() + plain(T.ui.weekday))}${row(pw, 220, plain(T.ui.park) + sep() + plain(T.ui.weekend))}${axis(x, -40, 70, 222, 10)}</svg>`;
    done();
  };

  const FIG = {};
  FIG.histLoss = () => { const x = sc(-15, 50); return `<svg viewBox="0 0 ${W} 225">${histBars(OW, -15, 50, 5, x, 195, 165, true)}<line x1="${x(0)}" x2="${x(0)}" y1="15" y2="195" class="zero"/>${axis(x, -15, 50, 195, 5)}</svg>`; };

  const FIVE = [18, 8, 18, 13, 38];
  const stackDots = (vals, x, y, r = 9) => { const st = {}; return vals.map((v, i) => { const k = Math.round(v * 2) / 2; st[k] = (st[k] || 0) + 1; return { i, v, cx: x(v), cy: y - r - (st[k] - 1) * (2 * r + 2) }; }); };

  WID.balance = (el, c, done) => {
    const x = sc(0, 40); let f = 8, ok = false;
    el.innerHTML = `<svg viewBox="0 0 ${W} 205" class="touch"></svg><p class="big" id="bs"></p>`;
    const svg = el.querySelector('svg');
    const draw = () => {
      const tq = FIVE.reduce((s, v) => s + (v - f), 0), ang = Math.max(-12, Math.min(12, tq * .35)), y0 = 115;
      svg.innerHTML = `<g transform="rotate(${ang} ${x(f)} ${y0})"><line x1="${x(0)}" x2="${x(40)}" y1="${y0}" y2="${y0}" class="beam"/>` + stackDots(FIVE, x, y0 - 3).map(d => `<circle class="dot" cx="${d.cx}" cy="${d.cy}" r="9"/>`).join('') + `</g>` +
        `<g class="grab"><polygon class="fulc" points="${x(f)},${y0 + 4} ${x(f) - 18},${y0 + 38} ${x(f) + 18},${y0 + 38}"/><rect x="${x(f) - 34}" y="${y0}" width="68" height="44" fill="transparent"/></g>` + axis(x, 0, 40, 170, 5);
      el.querySelector('#bs').innerHTML = ok ? `<span class="ok">✓ ${ui('balanced')}</span>　${ui('fulcrum')} ＝ <b>19</b>` : `${ui('fulcrum')} ＝ ${f1(f)}　${ui(tq > 0 ? 'tiltR' : 'tiltL')}`;
    };
    drag(svg, '.grab', (t, p) => { if (ok) return; f = Math.max(0, Math.min(40, (p.x - 30) / (W - 60) * 40)); if (Math.abs(f - 19) < .6) { f = 19; ok = true; done(); } draw(); });
    draw();
  };

  WID.median = (el, c, done) => {
    const x = sc(0, 40); let msg = '';
    const draw = () => {
      el.innerHTML = `<svg viewBox="0 0 ${W} 150">${stackDots(FIVE, x, 110, 11).map(d => `<circle class="dot tap" data-v="${d.v}" cx="${d.cx}" cy="${d.cy}" r="11"/>`).join('')}${axis(x, 0, 40, 110, 5)}</svg><p class="big">${msg}</p>`;
      el.querySelectorAll('.tap').forEach(t => t.onclick = () => { if (+t.dataset.v === 18) { msg = `<span class="ok">✓ ${ui('correct')}</span>　8, 13, <b>18</b>, 18, 38 → ${ui('median')} ＝ <b>18</b>`; done(); } else msg = `<span class="ng">${ui('tryAgain')}</span>`; draw(); });
    };
    draw();
  };

  WID.outlier = (el, c, done) => {
    const x = sc(0, 100), v = [...FIVE];
    el.innerHTML = `<svg viewBox="0 0 ${W} 170" class="touch"></svg><div class="stat"></div>`;
    const svg = el.querySelector('svg');
    const draw = () => {
      const m = mean(v), md2 = quant(v, .5);
      svg.innerHTML = `<line class="ml" x1="${x(m)}" x2="${x(m)}" y1="32" y2="120"/><text class="lab acc" x="${x(m) + 6}" y="30">${esc(plain(T.ui.mean))} ${f1(m)}</text><line class="md" x1="${x(md2)}" x2="${x(md2)}" y1="56" y2="120"/><text class="lab blue" x="${x(md2) - 6}" y="54" text-anchor="end">${esc(plain(T.ui.median))} ${f1(md2)}</text>` +
        stackDots(v, x, 120, 10).map(d => `<circle class="dot ${d.i === 4 ? 'drag' : ''}" data-i="${d.i}" cx="${d.cx}" cy="${d.cy}" r="${d.i === 4 ? 13 : 10}"/>`).join('') + axis(x, 0, 100, 120, 10);
      el.querySelector('.stat').innerHTML = `<span>${ui('mean')} <b class="acc">${f1(m)}</b></span><span>${ui('median')} <b class="blue">${f1(md2)}</b></span>`;
      if (m >= 25) done();
    };
    drag(svg, '.drag', (t, p) => { v[4] = Math.round(Math.max(20, Math.min(100, (p.x - 30) / (W - 60) * 100))); draw(); });
    draw();
  };

  WID.twoShops = (el, c, done) => {
    const x = sc(-15, 45), rows = [['A: 13, 16, 15, 14, 17', [13, 16, 15, 14, 17]], ['B: −10, 35, 5, 40, 5', [-10, 35, 5, 40, 5]]];
    el.innerHTML = `<svg viewBox="0 0 ${W} 250">${rows.map((r, k) => { const y = 55 + k * 115; return `<text class="lab" x="${x(-15)}" y="${y - 24}">${r[0]}</text>` + `<line class="ml" x1="${x(15)}" x2="${x(15)}" y1="${y - 16}" y2="${y + 22}"/>` + r[1].map(v => `<circle class="dot" cx="${x(v)}" cy="${y}" r="8"/>`).join('') + axis(x, -15, 45, y + 22, 5); }).join('')}</svg><p class="hintx">${ui('mean')} = 15 (A${sep()}B)</p>`;
    done();
  };

  WID.devs = (el, c, done) => {
    const x = sc(-10, 50), v = [...FIVE];
    el.innerHTML = `<svg viewBox="0 0 ${W} 240" class="touch"></svg><p class="big" id="ds"></p>`;
    const svg = el.querySelector('svg');
    const draw = () => {
      const m = mean(v); let s = `<line class="ml" x1="${x(m)}" x2="${x(m)}" y1="24" y2="205"/><text class="lab acc" x="${x(m) + 5}" y="18">${esc(plain(T.ui.mean))} ${f1(m)}</text>`;
      v.forEach((t, i) => { const y = 42 + i * 35; s += `<line x1="${x(m)}" x2="${x(t)}" y1="${y}" y2="${y}" class="arrow ${t >= m ? 'pos' : 'negv'}"/><text class="tk" x="${(x(m) + x(t)) / 2}" y="${y - 7}">${t - m >= 0 ? '+' : ''}${f1(t - m)}</text><circle class="dot drag" data-i="${i}" cx="${x(t)}" cy="${y}" r="11"/>`; });
      svg.innerHTML = s + axis(x, -10, 50, 210, 5);
      const sum = v.reduce((a, t) => a + t - m, 0);
      el.querySelector('#ds').innerHTML = `${ui('sumDev')} ＝ <b>${f1(Math.abs(sum) < 1e-9 ? 0 : sum)}</b>`;
    };
    drag(svg, '.drag', (t, p) => { v[+t.dataset.i] = Math.round(Math.max(-10, Math.min(50, (p.x - 30) / (W - 60) * 60 - 10))); draw(); done(); });
    draw();
  };

  WID.squares = (el, c, done) => {
    const lo = -10, hi = 50, x = sc(lo, hi), u = (W - 60) / (hi - lo), v = [...FIVE];
    el.innerHTML = `<svg viewBox="0 0 ${W} 300" class="touch"></svg><div class="stat" id="sq"></div>`;
    const svg = el.querySelector('svg');
    const draw = () => {
      const m = mean(v), s = sdv(v), y0 = 255; let g = '';
      v.forEach(t => { const d = Math.abs(t - m) * u; g += `<rect class="sqr" x="${Math.min(x(t), x(m))}" y="${y0 - d}" width="${d}" height="${d}"/>`; });
      g += `<rect class="sqs" x="${x(m) - s * u / 2}" y="${y0 - s * u}" width="${s * u}" height="${s * u}"/><line class="ml" x1="${x(m)}" x2="${x(m)}" y1="10" y2="${y0}"/>`;
      g += v.map((t, i) => `<circle class="dot drag" data-i="${i}" cx="${x(t)}" cy="${y0}" r="11"/>`).join('');
      svg.innerHTML = g + axis(x, lo, hi, y0 + 13, 5);
      const ok = s <= 5;
      el.querySelector('#sq').innerHTML = `<span>${ui('meanSq')} <b>${f1(s * s)}</b></span><span>${ui('side')} <b class="${ok ? 'ok' : 'acc'}">${f1(s)}</b></span><span>${ui('target')}：≦ 5 ${ok ? `<span class="ok">✓ ${ui('taskDone')}</span>` : ''}</span>`;
      if (ok) done();
    };
    drag(svg, '.drag', (t, p) => { v[+t.dataset.i] = Math.round(Math.max(lo, Math.min(hi, (p.x - 30) / u + lo))); draw(); });
    draw();
  };

  WID.devtable = (el, c, done) => {
    const v = FIVE, m = 19;
    el.innerHTML = `<div class="scroll"><table class="t devt"><tr><th>${ui('value')}</th><th>${ui('dev')}（x − 19）</th><th>${ui('dev2')}</th></tr>` + v.map((t, i) => `<tr><td>${t}</td><td><input class="in" inputmode="decimal" data-i="${i}" data-k="d"></td><td><input class="in" inputmode="decimal" data-i="${i}" data-k="s"></td></tr>`).join('') + `<tr><th>${ui('total')}</th><td id="t1"></td><td id="t2"></td></tr></table></div><p class="big" id="dr"></p>`;
    const num = s => parseFloat(nd(s).replace(/[−ー－]/g, '-').replace(/,(?=\d)/, '.'));
    el.querySelectorAll('input').forEach(inp => inp.oninput = () => {
      let all = true;
      el.querySelectorAll('input').forEach(q => { const i = +q.dataset.i, want = q.dataset.k === 'd' ? v[i] - m : (v[i] - m) ** 2, ok = num(q.value) === want; q.classList.toggle('good', ok); q.classList.toggle('bad', q.value !== '' && !ok); if (!ok) all = false; });
      el.querySelector('#t1').textContent = all ? '0' : ''; el.querySelector('#t2').textContent = all ? '520' : '';
      el.querySelector('#dr').innerHTML = all ? `<span class="ok">✓</span> 520 ÷ 4 ＝ 130 → √130 ≒ <b>11.4</b>（${ui('sd')}）` : '';
      if (all) done();
    });
  };

  WID.splitPark = (el, c, done) => {
    const x = sc(-40, 70), pk = DAYS.filter(d => d.loc === 'park'); let split = false;
    const jit = i => ((i * 7919) % 97) / 97 - .5;
    const draw = () => {
      let s = '';
      const rows = split ? [['weekday', pk.filter(d => !d.we)], ['weekend', pk.filter(d => d.we)]] : [['all', pk]];
      rows.forEach(([k, ds], r) => { const y = split ? 62 + r * 92 : 105, m = mean(ds.map(d => d.p));
        s += `<text class="lab" x="${x(-40)}" y="${y - 32}">${esc(plain(T.ui[k]))}（${esc(plain(fill(T.ui.nDays, { n: ds.length })))}）　${esc(plain(T.ui.mean))} ${f1(m)}</text>` + ds.map(d => `<circle class="dot sm ${d.we && split ? 'we' : ''}" cx="${x(d.p)}" cy="${y + jit(d.day) * 36}" r="4"/>`).join('') + `<line class="ml" x1="${x(m)}" x2="${x(m)}" y1="${y - 26}" y2="${y + 26}"/>`; });
      el.innerHTML = `<svg viewBox="0 0 ${W} 235">${s}<line class="zero" x1="${x(0)}" x2="${x(0)}" y1="22" y2="200"/>${axis(x, -40, 70, 200, 10)}</svg><div class="row"><button class="btn ${split ? 'on' : 'acc'}">${ui('split', { x: T.ui.dayType })}</button></div>`;
      el.querySelector('button').onclick = () => { split = !split; if (split) done(); draw(); };
    };
    draw();
  };

  WID.explore = (el, c, done) => {
    let r = 'location', k = 'none', msg = '';
    const key = { location: d => d.loc, dayType: d => d.dt, weather: d => d.weather, none: () => 'all' };
    const vals = { location: LOCS, dayType: ['weekday', 'weekend'], weather: ['sun', 'cloud', 'rain'], none: ['all'] };
    const draw = () => {
      const g = []; vals[r].forEach(a => vals[k].forEach(b => { const ds = DAYS.filter(d => key[r](d) === a && key[k](d) === b); if (ds.length) g.push({ a, b, n: ds.length, m: mean(ds.map(d => d.p)) }); }));
      const mx = Math.max(...g.map(q => q.m)), x = sc(-20, 30, 230, W - 50);
      const opt = (vs, cur) => vs.map(v => `<option value="${v}"${v === cur ? ' selected' : ''}>${esc(plain(T.ui[v]))}</option>`).join('');
      el.innerHTML = `<div class="row">${ui('groupBy')}：<select data-s="r">${opt(['location', 'dayType', 'weather'], r)}</select> × <select data-s="k">${opt(['none', 'dayType', 'location', 'weather'].filter(v => v !== r), k)}</select></div>
        <svg viewBox="0 0 ${W} ${g.length * 34 + 16}">${g.map((q, i) => { const y = 6 + i * 34; return `<g class="tapg" data-i="${i}"><rect x="0" y="${y}" width="${W}" height="30" class="hit"/><text class="lab" x="4" y="${y + 20}">${esc(plain(T.ui[q.a]))}${q.b === 'all' ? '' : sep() + esc(plain(T.ui[q.b]))}（${q.n}）</text><rect class="${q.m >= 0 ? 'barp' : 'barn'}" x="${Math.min(x(0), x(q.m))}" y="${y + 6}" width="${Math.abs(x(q.m) - x(0))}" height="18"/><text class="tk" x="${x(q.m) + (q.m >= 0 ? 22 : -22)}" y="${y + 20}">${f1(q.m)}</text></g>`; }).join('')}<line class="zero" x1="${x(0)}" x2="${x(0)}" y1="2" y2="${g.length * 34 + 6}"/></svg><p class="big">${msg}</p>`;
      el.querySelectorAll('select').forEach(s => s.onchange = () => { if (s.dataset.s === 'r') { r = s.value; if (k === r) k = 'none'; } else k = s.value; msg = ''; draw(); });
      el.querySelectorAll('.tapg').forEach(t => t.onclick = () => { const q = g[+t.dataset.i];
        if (q.m === mx && g.length >= 6) { msg = `<span class="ok">✓ ${ui('correct')}</span>　${ui(q.a)}${q.b === 'all' ? '' : sep() + ui(q.b)}：<b>${f1(q.m)}</b>`; done(); }
        else msg = `<span class="ng">${ui('tryAgain')}</span>`; draw(); });
    };
    draw();
  };

  WID.box = (el, c, done) => {
    const gs = []; LOCS.forEach(l => ['weekday', 'weekend'].forEach(d => gs.push({ l, d, v: pick(l, d) })));
    const y = v => 15 + (60 - v) / 95 * 240, bw = 58;
    let s = `<svg viewBox="0 0 640 310">`;
    for (let t = -30; t <= 60; t += 10) s += `<line x1="44" x2="640" y1="${y(t)}" y2="${y(t)}" class="${t === 0 ? 'zero' : 'grid'}"/><text class="tk" x="26" y="${y(t) + 4}">${neg(t)}</text>`;
    gs.forEach((g, i) => { const cx = 100 + i * 95, q = [0, .25, .5, .75, 1].map(p => quant(g.v, p)); g.q = q;
      s += `<g class="tapg" data-i="${i}"><rect x="${cx - 46}" y="0" width="92" height="310" class="hit"/><line x1="${cx}" x2="${cx}" y1="${y(q[4])}" y2="${y(q[0])}" class="ax"/><rect class="${g.d === 'weekend' ? 'boxw' : 'boxd'}" x="${cx - bw / 2}" y="${y(q[3])}" width="${bw}" height="${y(q[1]) - y(q[3])}"/><line x1="${cx - bw / 2}" x2="${cx + bw / 2}" y1="${y(q[2])}" y2="${y(q[2])}" class="mdl"/><text class="tk" x="${cx}" y="284">${esc(plain(T.ui[g.l]))}</text><text class="tk" x="${cx}" y="301">${esc(plain(T.ui[g.d]))}</text></g>`; });
    el.innerHTML = s + `</svg><p class="stat" id="bx"></p>`;
    const show = i => { const g = gs[i]; el.querySelector('#bx').innerHTML = `<b>${ui(g.l)}${sep()}${ui(g.d)}</b>　${ui('median')} <b>${f1(g.q[2])}</b>　25%：${f1(g.q[1])}　75%：${f1(g.q[3])}　（${ui('nDays', { n: g.v.length })}）`; };
    el.querySelectorAll('.tapg').forEach(t => t.onclick = () => show(+t.dataset.i)); show(5); done();
  };

  /* ----- chapter 2 ----- */
  const erf = x => { const t = 1 / (1 + .3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
  const ncdf = z => .5 * (1 + erf(z / Math.SQRT2));
  const DSET = DAYS.map(d => ({ ...d, pop: +ROWS[(d.day - 1) * 3].forecast_pop, fw: ROWS[(d.day - 1) * 3].forecast_weather }));

  WID.freq = (el, c, done) => {
    const ds = DSET.filter(d => d.pop === 70), seen = [];
    el.innerHTML = `<div class="days"></div><svg viewBox="0 0 ${W} 200"></svg><div class="row"><button class="btn" data-a="1">${ui('step1')}</button><button class="btn acc" data-a="all">${ui('stepAll')}</button></div><p class="big" id="fq"></p>`;
    const x = sc(1, ds.length, 40), y = v => 170 - v * 150;
    const draw = () => {
      el.querySelector('.days').innerHTML = ds.map((d, i) => `<span class="dd ${i < seen.length ? d.weather : ''}">${i < seen.length ? (d.weather === 'rain' ? '☂' : d.weather === 'sun' ? '☀' : '☁') : ''}</span>`).join('');
      let path = '', r = 0; seen.forEach((d, i) => { r += d.weather === 'rain'; path += (i ? 'L' : 'M') + x(i + 1) + ' ' + y(r / (i + 1)); });
      el.querySelector('svg').innerHTML = `<line class="grid" x1="40" x2="${W - 30}" y1="${y(.7)}" y2="${y(.7)}"/><text class="tk" x="22" y="${y(.7) + 4}">70%</text><line class="ax" x1="40" x2="${W - 30}" y1="${y(0)}" y2="${y(0)}"/><text class="tk" x="22" y="${y(0) + 4}">0%</text><line class="grid" x1="40" x2="${W - 30}" y1="${y(1)}" y2="${y(1)}"/><text class="tk" x="22" y="${y(1) + 4}">100%</text>` + (path ? `<path d="${path}" class="linep"/>` + seen.map((d, i) => { let k = 0; for (let j = 0; j <= i; j++) k += seen[j].weather === 'rain'; return `<circle class="dot" cx="${x(i + 1)}" cy="${y(k / (i + 1))}" r="3.5"/>`; }).join('') : '');
      const rr = seen.filter(d => d.weather === 'rain').length;
      el.querySelector('#fq').innerHTML = seen.length ? `${ui('rainRate')}：${rr} / ${seen.length} ＝ <b>${Math.round(rr / seen.length * 100)}%</b>` : '';
      if (seen.length === ds.length) done();
    };
    el.querySelector('[data-a="1"]').onclick = () => { if (seen.length < ds.length) seen.push(ds[seen.length]); draw(); };
    el.querySelector('[data-a="all"]').onclick = () => { const t = setInterval(() => { if (seen.length >= ds.length) return clearInterval(t); seen.push(ds[seen.length]); draw(); }, 90); };
    draw();
  };

  WID.calib = (el, c, done) => {
    const pops = [0, 10, 20, 50, 60, 70, 80], st = pops.map(p => { const ds = DSET.filter(d => d.pop === p); return { p, n: ds.length, r: ds.filter(d => d.weather === 'rain').length }; });
    const x = sc(-5, 85, 50), y = v => 190 - v * 1.7;
    let s = `<svg viewBox="0 0 ${W} 235"><line x1="${x(0)}" y1="${y(0)}" x2="${x(80)}" y2="${y(80)}" class="diag"/><text class="lab acc" x="${x(22)}" y="${y(30)}" transform="rotate(-${Math.atan2(y(0) - y(80), x(80) - x(0)) * 180 / Math.PI} ${x(22)} ${y(30)})">${esc(plain(T.ui.ifExact))}</text>`;
    st.forEach((q, i) => { const v = q.r / q.n * 100; s += `<g class="tapg" data-i="${i}"><rect class="bar" x="${x(q.p) - 16}" y="${y(v)}" width="32" height="${y(0) - y(v)}"/><text class="tk" x="${x(q.p)}" y="${y(v) - 5}">${Math.round(v)}%</text></g>`; });
    for (let t = 0; t <= 100; t += 50) s += `<text class="tk" x="30" y="${y(t) + 4}">${t}%</text>`;
    s += axis(x, 0, 80, y(0), 10) + `<text class="tk" x="${x(40)}" y="232">${esc(plain(T.ui.forecastPop))}</text></svg><p class="big" id="cb"></p>`;
    el.innerHTML = s;
    el.querySelectorAll('.tapg').forEach(t => t.onclick = () => { const q = st[+t.dataset.i]; el.querySelector('#cb').innerHTML = `${q.p}%：${ui('rainDays')} <b>${q.r}</b> / ${ui('nDays', { n: q.n })} ＝ <b>${Math.round(q.r / q.n * 100)}%</b>`; });
    done();
  };

  WID.grid = (el, c, done) => {
    let f = 'all';
    const draw = () => {
      const sub = DSET.filter(d => f === 'all' || d.fw === f), rain = sub.filter(d => d.weather === 'rain').length;
      el.innerHTML = `<div class="row">${['all', 'sun', 'rain'].map(k => `<button class="btn ${f === k ? 'on' : ''}" data-f="${k}">${ui(k === 'all' ? 'allDays' : k === 'sun' ? 'onlySun' : 'onlyRain')}</button>`).join('')}</div>
        <div class="grid365">${DSET.map(d => `<i class="g ${d.weather} ${f !== 'all' && d.fw !== f ? 'off' : ''}"></i>`).join('')}</div>
        <div class="row legend"><span><i class="g rain"></i> ${ui('rain')}</span><span><i class="g cloud"></i> ${ui('cloud')}</span><span><i class="g sun"></i> ${ui('sun')}</span></div>
        <p class="big">${ui('rainDays')} <b>${rain}</b> / ${ui('nDays', { n: sub.length })} ＝ <b>${Math.round(rain / sub.length * 100)}%</b></p>`;
      el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { f = b.dataset.f; if (f === 'sun') done(); draw(); });
    };
    draw();
  };

  const bellPath = (x, y, m, s, n, bw, lo, hi) => { let d = ''; for (let t = lo; t <= hi; t += .5) d += (d ? 'L' : 'M') + x(t) + ' ' + y(n * bw * Math.exp(-((t - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI))); return d; };
  const owCounts = (bw, lo, hi) => { const c = Array(Math.round((hi - lo) / bw)).fill(0); OW.forEach(t => c[Math.min(c.length - 1, Math.max(0, Math.floor((t - lo) / bw)))]++); return c; };

  WID.bell = (el, c, done) => {
    let m = 0, s = 20, ok = false; const lo = -20, hi = 50, bw = 5, x = sc(lo, hi), cnt = owCounts(bw, lo, hi), mx = Math.max(...cnt) * 1.6, y = v => 190 - v / mx * 175;
    el.innerHTML = `<svg viewBox="0 0 ${W} 220"></svg><div class="sl2"><label>${ui('fitMu')} <input type="range" min="-10" max="40" step=".5" value="0" data-k="m"> <b id="vm"></b></label><label>${ui('fitSd')} <input type="range" min="3" max="25" step=".5" value="20" data-k="s"> <b id="vs"></b></label></div><p class="big" id="bf"></p>`;
    const draw = () => {
      el.querySelector('svg').innerHTML = cnt.map((k, i) => `<rect class="bar" x="${x(lo + i * bw) + 1}" y="${y(k)}" width="${x(lo + bw) - x(lo) - 2}" height="${190 - y(k)}"/>`).join('') + `<path d="${bellPath(x, y, m, s, OW.length, bw, lo, hi)}" class="bell"/>` + axis(x, lo, hi, 190, 10);
      el.querySelector('#vm').textContent = f1(m); el.querySelector('#vs').textContent = f1(s);
      if (!ok && Math.abs(m - 15.2) <= 2 && Math.abs(s - 10.5) <= 2) { ok = true; done(); }
      el.querySelector('#bf').innerHTML = ok ? `<span class="ok">✓ ${ui('fit')}</span>　${ui('mean')} 15.2、${ui('sd')} 10.5` : '';
    };
    el.querySelectorAll('input').forEach(r => r.oninput = () => { if (r.dataset.k === 'm') m = +r.value; else s = +r.value; draw(); });
    draw();
  };

  WID.within = (el, c, done) => {
    let k = 1; const lo = -20, hi = 50, bw = 5, x = sc(lo, hi), cnt = owCounts(bw, lo, hi), mx = Math.max(...cnt) * 1.3, y = v => 190 - v / mx * 175, m = mean(OW), s = sdv(OW);
    const draw = () => {
      const a = m - k * s, b = m + k * s, n = OW.filter(t => t > a && t < b).length;
      el.innerHTML = `<div class="row">${[1, 2].map(j => `<button class="btn ${k === j ? 'on' : ''}" data-k="${j}">${ui('within' + j)}</button>`).join('')}</div><svg viewBox="0 0 ${W} 220"><rect class="band" x="${x(a)}" y="10" width="${x(b) - x(a)}" height="180"/>` + cnt.map((q, i) => `<rect class="bar" x="${x(lo + i * bw) + 1}" y="${y(q)}" width="${x(lo + bw) - x(lo) - 2}" height="${190 - y(q)}"/>`).join('') + `<path d="${bellPath(x, y, m, s, OW.length, bw, lo, hi)}" class="bell"/>` + axis(x, lo, hi, 190, 10) + `</svg>
        <div class="scroll"><table class="t"><tr><th></th><th>${ui('actual')}</th><th>${ui('theory')}</th></tr><tr><th>${ui('within' + k)}（${f1(a)}〜${f1(b)}）</th><td><b>${Math.round(n / OW.length * 100)}%</b>（${n}/${OW.length}）</td><td>${k === 1 ? 68 : 95}%</td></tr></table></div>`;
      el.querySelectorAll('[data-k]').forEach(bt => bt.onclick = () => { k = +bt.dataset.k; if (k === 2) done(); draw(); });
    };
    draw();
  };

  WID.zfind = (el, c, done) => {
    const m = mean(OW), s = sdv(OW); let xv = 15;
    el.innerHTML = `<svg viewBox="0 0 ${W} 190" class="touch"></svg><div class="row"><input type="range" min="-20" max="45" value="15" style="flex:1"></div><div class="stat"></div>`;
    const x = sc(-25, 55), yy = t => 160 - Math.exp(-((t - m) ** 2) / (2 * s * s)) * 140;
    const draw = () => {
      const z = (xv - m) / s, p = ncdf(z), act = OW.filter(t => t < xv).length / OW.length;
      let d = '', fp = `M${x(-25)} 160`;
      for (let t = -25; t <= 55; t += .5) { d += (d ? 'L' : 'M') + x(t) + ' ' + yy(t); if (t <= xv) fp += `L${x(t)} ${yy(t)}`; }
      fp += `L${x(xv)} 160Z`;
      el.querySelector('svg').innerHTML = `<path d="${fp}" class="area"/><path d="${d}" class="bell"/><line class="ml" x1="${x(xv)}" x2="${x(xv)}" y1="12" y2="160"/><text class="lab acc" x="${x(xv) + 6}" y="22">x = ${neg(xv)}</text>` + axis(x, -25, 55, 160, 10);
      const ok = Math.abs(p - .05) <= .01;
      el.querySelector('.stat').innerHTML = `<span>z ＝ (${neg(xv)} − ${f1(m)}) ÷ ${f1(s)} ≒ <b>${f1(z, 2)}</b></span><span>${ui('below')}：${ui('theory')} <b class="${ok ? 'ok' : 'acc'}">${f1(p * 100)}%</b>　${ui('actual')} <b>${f1(act * 100)}%</b></span>${ok ? `<span class="ok">✓ ${ui('taskDone')}</span>` : ''}`;
      if (ok) done();
    };
    el.querySelector('input').oninput = e => { xv = +e.target.value; draw(); };
    draw();
  };

  /* ---------- course & cards ---------- */
  const lessons = () => T.chapters.flatMap((ch, ci) => ch.lessons.map((l, li) => ({ ch: ci + 1, n: li + 1, id: `${ci + 1}-${li + 1}`, l })));

  function renderMap() {
    const p = P.get();
    let h = `<p class="kick">KITCHEN CAR × STATISTICS</p><h1>${ui('title')}</h1><p class="lead">${ui('lead')}</p>`;
    T.chapters.forEach((ch, ci) => {
      h += `<section class="chap ${ch.lessons.length ? '' : 'locked'}"><div class="chh"><span class="chn">${ui('chapter', { n: ci + 1 })}</span><h2>${md(ch.title)}</h2><p>${md(ch.lead)}</p></div>`;
      if (!ch.lessons.length) h += `<p class="soon">${ui('soon')}</p>`;
      ch.lessons.forEach((l, li) => { const id = `${ci + 1}-${li + 1}`, st = p[id] || {}, pct = st.done ? 100 : Math.round((st.i || 0) / l.cards.length * 100);
        h += `<a class="les ${st.done ? 'done' : ''}" href="#${id}"><span class="ring" style="--p:${pct}"><span>${st.done ? '✓' : li + 1}</span></span><span class="lt2"><b>${md(l.title)}</b><small>${md(l.sub)}${sep()}${ui('min', { n: l.min })}</small></span><span class="go">${st.done ? ui('again') : st.i ? ui('resume') : ui('start')} →</span></a>`; });
      h += '</section>';
    });
    $('#main').innerHTML = h;
  }

  function renderLesson(id) {
    const all = lessons(), k = all.findIndex(x => x.id === id), L = all[k].l, st = P.get()[id] || {};
    const upto = st.done ? L.cards.length - 1 : Math.min(st.i || 0, L.cards.length - 1);
    $('#main').innerHTML = `<div class="lhead"><a href="#" class="back">${ui('back')}</a><div class="pbar"><i></i></div></div><p class="kick">${ui('chapter', { n: all[k].ch })}${sep()}${ui('lesson', { n: all[k].n })}</p><h1 class="lt">${md(L.title)}</h1><div id="cards"></div><div id="end"></div>`;
    const box = $('#cards');
    const save = i => { const q = P.get(); q[id] = Object.assign(q[id] || {}, { i: Math.max(q[id]?.i || 0, i) }); P.set(q); };
    const bar = i => { $('.pbar i').style.width = `${(i + 1) / L.cards.length * 100}%`; };
    function add(i, restore) {
      const c = L.cards[i], el = document.createElement('div'); el.className = `card c-${c.t}`; box.appendChild(el);
      let complete = false;
      const btn = document.createElement('button'); btn.className = 'btn acc cont'; btn.innerHTML = i === L.cards.length - 1 ? `${ui('finish')}` : `${ui('continue')} ↓`; btn.disabled = true;
      const done = () => { if (complete) return; complete = true; btn.disabled = false; el.classList.add('ok-card'); };
      btn.onclick = () => { btn.remove(); if (i + 1 < L.cards.length) { save(i + 1); bar(i + 1); add(i + 1); } else finish(); };
      if (c.t === 'talk') { el.innerHTML = `<div class="talk"><span class="av">🚚</span><div><b>${ui(c.w)}</b><p>${md(c.x)}</p></div></div>`; done(); }
      else if (c.t === 'key') { el.innerHTML = `<div class="keyb"><b>💡 ${ui('key')}</b><p>${md(c.x)}</p>${c.f ? `<div class="form">${md(c.f)}</div>` : ''}${c.xl ? `<div class="form xl">${esc(c.xl)}</div>` : ''}${c.sub ? `<p class="hintx">${md(c.sub)}</p>` : ''}</div>`; done(); }
      else if (c.t === 'sum') { el.innerHTML = `<b>📌 ${ui('memo')}</b><ul>${c.x.map(s => `<li>${md(s)}</li>`).join('')}</ul>${c.memo ? `<p class="memo">🚚 ${md(c.memo)} <a href="../sim/kitchencar/index.html?lang=${lang}">${ui('game')} →</a></p>` : ''}`; done(); }
      else if (c.t === 'sim') { el.innerHTML = `<p class="task">${md(c.task)}</p><div class="w"></div>`; WID[c.id](el.querySelector('.w'), c, done); }
      else if (c.t === 'choice') {
        el.innerHTML = `<p class="q">${md(c.q)}</p><div class="opts">${c.o.map((o, j) => `<button data-j="${j}">${md(o)}</button>`).join('')}</div><div class="fb"></div>`;
        el.querySelectorAll('[data-j]').forEach(b => b.onclick = () => {
          const j = +b.dataset.j, op = c.a === -1, ok = op || j === c.a;
          el.querySelectorAll('[data-j]').forEach(x => x.classList.remove('sel', 'good', 'bad'));
          b.classList.add(op ? 'sel' : ok ? 'good' : 'bad');
          el.querySelector('.fb').innerHTML = (op ? '' : ok ? `<span class="ok">✓ ${ui('correct')}</span> ` : `<span class="ng">${ui('tryAgain')}</span> `) + md(c.fb[j] || '') + (ok && c.after ? `<p>${md(c.after)}</p>` : '');
          if (ok) done();
        });
      } else if (c.t === 'num') {
        let tries = 0;
        el.innerHTML = `<p class="q">${md(c.q)}</p>${c.fig ? FIG[c.fig]() : ''}<div class="row"><input class="in" inputmode="decimal"> ${md(c.u || '')} <button class="btn acc" data-c>${ui('check')}</button><button class="btn" data-h>${ui('hint')}</button></div><div class="fb"></div>`;
        const inp = el.querySelector('input'), fb = el.querySelector('.fb');
        const go = () => { const v = parseFloat(nd(inp.value).replace(/[−ー－]/g, '-').replace(/,(?=\d)/, '.').replace(/[^\d.\-]/g, '')); tries++;
          if (!isNaN(v) && Math.abs(v - c.a) <= c.tol + 1e-9) { fb.innerHTML = `<span class="ok">✓ ${ui('correct')}</span> ${md(c.e)}`; done(); return; }
          fb.innerHTML = `<span class="ng">${ui('tryAgain')}</span>` + (tries >= 2 ? ` <button class="btn" data-s>${ui('showAns')}</button>` : '');
          const sa = fb.querySelector('[data-s]'); if (sa) sa.onclick = () => { fb.innerHTML = `<b>${neg(c.a)} ${md(c.u || '')}</b>　${md(c.e)}`; done(); }; };
        el.querySelector('[data-c]').onclick = go; inp.onkeydown = e => e.key === 'Enter' && go();
        el.querySelector('[data-h]').onclick = () => { fb.innerHTML = `💡 ${md(c.h)}`; };
      }
      el.appendChild(btn);
      if (restore) { done(); btn.remove(); }
      else if (i > 0) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
    }
    function finish() {
      const q = P.get(); q[id] = { i: L.cards.length, done: true }; P.set(q);
      const nx = all[k + 1];
      $('#end').innerHTML = `<div class="card fin"><p class="big">🎉 ${ui('finish')}</p><p>${ui('finishLead')}</p><div class="row">${nx ? `<a class="btn acc" href="#${nx.id}">${ui('next')} →</a>` : ''}<a class="btn" href="#">${ui('map')}</a></div></div>`;
      $('#end').scrollIntoView({ behavior: 'smooth' });
    }
    for (let i = 0; i < upto; i++) add(i, true);
    add(upto, false); bar(upto);
    window.scrollTo(0, 0);
  }

  function route() { const h = location.hash.slice(1); if (lessons().some(x => x.id === h)) renderLesson(h); else { renderMap(); window.scrollTo(0, 0); } }

  async function render() {
    const [A, D] = await loadAll(['../assets/i18n', 'i18n'], lang);
    T = D; apply(lang); fillText(A.ui);
    document.title = plain(T.ui.title);
    $('#homeLink').href = `../index.html?lang=${lang}`;
    $('#foot').innerHTML = ui('footer');
    route();
  }
  window.addEventListener('hashchange', route);
  langSelect($('#lang'), lang, v => { lang = v; render(); });
  render();
})();
