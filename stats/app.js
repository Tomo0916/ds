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
  const JP = () => lang === 'ja' || lang === 'easy', cl = () => (JP() ? '：' : ': '), pl = s => (JP() ? `（${s}）` : ` (${s})`);
  const eq = () => (JP() ? ' ＝ ' : ' = '), ap = () => (JP() ? '≒' : '≈'), cm = () => (JP() ? '、' : ', ');
  // student input: accept native digits (Devanagari, Bengali, Myanmar, full-width) and comma decimals
  const nd = v => String(v ?? '').normalize('NFKC').replace(/[\u0966-\u096F\u09E6-\u09EF\u1040-\u1049]/g, c => { const k = c.charCodeAt(0); return String(k - (k >= 0x1040 ? 0x1040 : k >= 0x09E6 ? 0x09E6 : 0x0966)); });
  // 全角（５．２）、マイナス記号の種類（− ー ‐ –）、小数点のカンマ（3,2）、「約」「杯」などの文字がまじっても数として読む
  const toNum = v => { let t = nd(v).replace(/[−‐‑‒–—―ーｰ]/g, '-').replace(/(\d)[。｡](\d)/g, '$1.$2').replace(/\s+/g, '');
    if (t.includes(',') && !t.includes('.')) t = /^[-+]?[1-9]\d{0,2}(,\d{3})+$/.test(t) ? t.replace(/,/g, '') : t.replace(',', '.');
    const m = t.replace(/,/g, '').match(/[-+]?(\d+\.?\d*|\.\d+)/); return m ? parseFloat(m[0]) : NaN; };
  // スマホの数字キーボード（とくに iPhone）には「−」がないので、± ボタンで符号を切りかえる
  const pmBtn = () => `<button type="button" class="pm" data-pm tabindex="-1" aria-label="±">±</button>`;
  const pmBind = root => root.querySelectorAll('[data-pm]').forEach(b => {
    b.addEventListener('pointerdown', e => e.preventDefault());
    b.onclick = () => { const inp = b.parentElement.querySelector('input'); const t = inp.value.trim(); inp.value = /^[-−ー－]/.test(t) ? t.replace(/^[-−ー－]\s*/, '') : '-' + t; inp.dispatchEvent(new Event('input')); inp.focus(); };
  });
  const enterKey = (inp, fn) => { inp.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) fn(); }; };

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
  const sdp = a => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length); };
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
    const go = () => { const ok = toNum(el.querySelector('input').value) === c.ans; el.querySelector('.fb').innerHTML = ok ? `<span class="ok">✓ ${ui('correct')}</span>` : `<span class="ng">${ui('tryAgain')}</span>`; if (ok) done(); };
    el.querySelector('button').onclick = go; enterKey(el.querySelector('input'), go);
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
    el.innerHTML = `<div class="row"><a class="btn acc" href="excel/${c.file || 'ch1_kitchencar.xlsx'}" download>⬇ ${ui('download')}</a><button class="btn" data-have>${ui('haveFile')}</button></div><p class="hintx">📄 ${c.file || 'ch1_kitchencar.xlsx'}　${ui('pcNote')}</p>`;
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
      el.querySelector('#bs').innerHTML = ok ? `<span class="ok">✓ ${ui('balanced')}</span>　${ui('fulcrum')}${eq()}<b>19</b>` : `${ui('fulcrum')}${eq()}${f1(f)}　${ui(tq > 0 ? 'tiltR' : 'tiltL')}`;
    };
    drag(svg, '.grab', (t, p) => { if (ok) return; f = Math.max(0, Math.min(40, (p.x - 30) / (W - 60) * 40)); if (Math.abs(f - 19) < .6) { f = 19; ok = true; done(); } draw(); });
    draw();
  };

  WID.median = (el, c, done) => {
    const x = sc(0, 40); let msg = '';
    const draw = () => {
      el.innerHTML = `<svg viewBox="0 0 ${W} 150">${stackDots(FIVE, x, 110, 11).map(d => `<circle class="dot tap" data-v="${d.v}" cx="${d.cx}" cy="${d.cy}" r="11"/>`).join('')}${axis(x, 0, 40, 110, 5)}</svg><p class="big">${msg}</p>`;
      el.querySelectorAll('.tap').forEach(t => t.onclick = () => { if (+t.dataset.v === 18) { msg = `<span class="ok">✓ ${ui('correct')}</span>　8, 13, <b>18</b>, 18, 38 → ${ui('median')}${eq()}<b>18</b>`; done(); } else msg = `<span class="ng">${ui('tryAgain')}</span>`; draw(); });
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
      el.querySelector('#ds').innerHTML = `${ui('sumDev')}${eq()}<b>${f1(Math.abs(sum) < 1e-9 ? 0 : sum)}</b>`;
    };
    drag(svg, '.drag', (t, p) => { v[+t.dataset.i] = Math.round(Math.max(-10, Math.min(50, (p.x - 30) / (W - 60) * 60 - 10))); draw(); done(); });
    draw();
  };

  WID.squares = (el, c, done) => {
    const lo = -10, hi = 50, x = sc(lo, hi), u = (W - 60) / (hi - lo), v = [...FIVE];
    el.innerHTML = `<svg viewBox="0 0 ${W} 300" class="touch"></svg><div class="stat" id="sq"></div>`;
    const svg = el.querySelector('svg');
    const draw = () => {
      const m = mean(v), s = sdp(v), y0 = 255; let g = '';
      v.forEach(t => { const d = Math.abs(t - m) * u; g += `<rect class="sqr" x="${Math.min(x(t), x(m))}" y="${y0 - d}" width="${d}" height="${d}"/>`; });
      g += `<rect class="sqs" x="${x(m) - s * u / 2}" y="${y0 - s * u}" width="${s * u}" height="${s * u}"/><line class="ml" x1="${x(m)}" x2="${x(m)}" y1="10" y2="${y0}"/>`;
      g += v.map((t, i) => `<circle class="dot drag" data-i="${i}" cx="${x(t)}" cy="${y0}" r="11"/>`).join('');
      svg.innerHTML = g + axis(x, lo, hi, y0 + 13, 5);
      const ok = s <= 5;
      el.querySelector('#sq').innerHTML = `<span>${ui('meanSq')} <b>${f1(s * s)}</b></span><span>${ui('side')} <b class="${ok ? 'ok' : 'acc'}">${f1(s)}</b></span><span>${ui('target')}${cl()}${JP() ? '≦' : '≤'} 5 ${ok ? `<span class="ok">✓ ${ui('taskDone')}</span>` : ''}</span>`;
      if (ok) done();
    };
    drag(svg, '.drag', (t, p) => { v[+t.dataset.i] = Math.round(Math.max(lo, Math.min(hi, (p.x - 30) / u + lo))); draw(); });
    draw();
  };

  WID.devtable = (el, c, done) => {
    const v = FIVE, m = 19;
    el.innerHTML = `<div class="scroll"><table class="t devt"><tr><th>${ui('value')}</th><th>${ui('dev')}${pl('x − 19')}</th><th>${ui('dev2')}</th></tr>` + v.map((t, i) => `<tr><td>${t}</td><td><span class="pmw">${pmBtn()}<input class="in" inputmode="decimal" data-i="${i}" data-k="d"></span></td><td><input class="in" inputmode="decimal" data-i="${i}" data-k="s"></td></tr>`).join('') + `<tr><th>${ui('total')}</th><td id="t1"></td><td id="t2"></td></tr></table></div><p class="big" id="dr"></p>`;
    const num = toNum; pmBind(el);
    el.querySelectorAll('input').forEach(inp => inp.oninput = () => {
      let all = true;
      el.querySelectorAll('input').forEach(q => { const i = +q.dataset.i, want = q.dataset.k === 'd' ? v[i] - m : (v[i] - m) ** 2, ok = num(q.value) === want; q.classList.toggle('good', ok); q.classList.toggle('bad', q.value !== '' && !ok); if (!ok) all = false; });
      el.querySelector('#t1').textContent = all ? '0' : ''; el.querySelector('#t2').textContent = all ? '520' : '';
      el.querySelector('#dr').innerHTML = all ? `<span class="ok">✓</span> 520 ÷ 5${eq()}104 → √104 ${ap()} <b>10.2</b>${pl(ui('sd'))}` : '';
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
        s += `<text class="lab" x="${x(-40)}" y="${y - 32}">${esc(plain(T.ui[k]))}${pl(esc(plain(fill(T.ui.nDays, { n: ds.length }))))}　${esc(plain(T.ui.mean))} ${f1(m)}</text>` + ds.map(d => `<circle class="dot sm ${d.we && split ? 'we' : ''}" cx="${x(d.p)}" cy="${y + jit(d.day) * 36}" r="4"/>`).join('') + `<line class="ml" x1="${x(m)}" x2="${x(m)}" y1="${y - 26}" y2="${y + 26}"/>`; });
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
      el.innerHTML = `<div class="row">${ui('groupBy')}${cl()}<select data-s="r">${opt(['location', 'dayType', 'weather'], r)}</select> × <select data-s="k">${opt(['none', 'dayType', 'location', 'weather'].filter(v => v !== r), k)}</select></div>
        <svg viewBox="0 0 ${W} ${g.length * 34 + 16}">${g.map((q, i) => { const y = 6 + i * 34; return `<g class="tapg" data-i="${i}"><rect x="0" y="${y}" width="${W}" height="30" class="hit"/><text class="lab" x="4" y="${y + 20}">${esc(plain(T.ui[q.a]))}${q.b === 'all' ? '' : sep() + esc(plain(T.ui[q.b]))}${pl(q.n)}</text><rect class="${q.m >= 0 ? 'barp' : 'barn'}" x="${Math.min(x(0), x(q.m))}" y="${y + 6}" width="${Math.abs(x(q.m) - x(0))}" height="18"/><text class="tk" x="${x(q.m) + (q.m >= 0 ? 22 : -22)}" y="${y + 20}">${f1(q.m)}</text></g>`; }).join('')}<line class="zero" x1="${x(0)}" x2="${x(0)}" y1="2" y2="${g.length * 34 + 6}"/></svg><p class="big">${msg}</p>`;
      el.querySelectorAll('select').forEach(s => s.onchange = () => { if (s.dataset.s === 'r') { r = s.value; if (k === r) k = 'none'; } else k = s.value; msg = ''; draw(); });
      el.querySelectorAll('.tapg').forEach(t => t.onclick = () => { const q = g[+t.dataset.i];
        if (q.m === mx && g.length >= 6) { msg = `<span class="ok">✓ ${ui('correct')}</span>　${ui(q.a)}${q.b === 'all' ? '' : sep() + ui(q.b)}${cl()}<b>${f1(q.m)}</b>`; done(); }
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
    const show = i => { const g = gs[i]; el.querySelector('#bx').innerHTML = `<b>${ui(g.l)}${sep()}${ui(g.d)}</b>　${ui('median')} <b>${f1(g.q[2])}</b>　25%${cl()}${f1(g.q[1])}　75%${cl()}${f1(g.q[3])}　${pl(ui('nDays', { n: g.v.length }))}`; };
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
      el.querySelector('#fq').innerHTML = seen.length ? `${ui('rainRate')}${cl()}${rr} / ${seen.length}${eq()}<b>${Math.round(rr / seen.length * 100)}%</b>` : '';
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
    el.querySelectorAll('.tapg').forEach(t => t.onclick = () => { const q = st[+t.dataset.i]; el.querySelector('#cb').innerHTML = `${q.p}%${cl()}${ui('rainDays')} <b>${q.r}</b> / ${ui('nDays', { n: q.n })}${eq()}<b>${Math.round(q.r / q.n * 100)}%</b>`; });
    done();
  };

  WID.grid = (el, c, done) => {
    let f = 'all';
    const draw = () => {
      const sub = DSET.filter(d => f === 'all' || d.fw === f), rain = sub.filter(d => d.weather === 'rain').length;
      el.innerHTML = `<div class="row">${['all', 'sun', 'rain'].map(k => `<button class="btn ${f === k ? 'on' : ''}" data-f="${k}">${ui(k === 'all' ? 'allDays' : k === 'sun' ? 'onlySun' : 'onlyRain')}</button>`).join('')}</div>
        <div class="grid365">${DSET.map(d => `<i class="g ${d.weather} ${f !== 'all' && d.fw !== f ? 'off' : ''}"></i>`).join('')}</div>
        <div class="row legend"><span><i class="g rain"></i> ${ui('rain')}</span><span><i class="g cloud"></i> ${ui('cloud')}</span><span><i class="g sun"></i> ${ui('sun')}</span></div>
        <p class="big">${ui('rainDays')} <b>${rain}</b> / ${ui('nDays', { n: sub.length })}${eq()}<b>${Math.round(rain / sub.length * 100)}%</b></p>`;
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
      if (!ok && Math.abs(m - 15.2) <= 2 && Math.abs(s - 10.4) <= 2) { ok = true; done(); }
      el.querySelector('#bf').innerHTML = ok ? `<span class="ok">✓ ${ui('fit')}</span>　${ui('mean')} 15.2${cm()}${ui('sd')} 10.4` : '';
    };
    el.querySelectorAll('input').forEach(r => r.oninput = () => { if (r.dataset.k === 'm') m = +r.value; else s = +r.value; draw(); });
    draw();
  };

  WID.within = (el, c, done) => {
    let k = 1; const lo = -20, hi = 50, bw = 5, x = sc(lo, hi), cnt = owCounts(bw, lo, hi), mx = Math.max(...cnt) * 1.3, y = v => 190 - v / mx * 175, m = mean(OW), s = sdp(OW);
    const draw = () => {
      const a = m - k * s, b = m + k * s, n = OW.filter(t => t > a && t < b).length;
      el.innerHTML = `<div class="row">${[1, 2].map(j => `<button class="btn ${k === j ? 'on' : ''}" data-k="${j}">${ui('within' + j)}</button>`).join('')}</div><svg viewBox="0 0 ${W} 220"><rect class="band" x="${x(a)}" y="10" width="${x(b) - x(a)}" height="180"/>` + cnt.map((q, i) => `<rect class="bar" x="${x(lo + i * bw) + 1}" y="${y(q)}" width="${x(lo + bw) - x(lo) - 2}" height="${190 - y(q)}"/>`).join('') + `<path d="${bellPath(x, y, m, s, OW.length, bw, lo, hi)}" class="bell"/>` + axis(x, lo, hi, 190, 10) + `</svg>
        <div class="scroll"><table class="t"><tr><th></th><th>${ui('actual')}</th><th>${ui('theory')}</th></tr><tr><th>${ui('within' + k)}<br><small>${f1(a)}${JP() ? '〜' : '–'}${f1(b)}</small></th><td><b>${Math.round(n / OW.length * 100)}%</b>${pl(n + '/' + OW.length)}</td><td>${k === 1 ? 68 : 95}%</td></tr></table></div>`;
      el.querySelectorAll('[data-k]').forEach(bt => bt.onclick = () => { k = +bt.dataset.k; if (k === 2) done(); draw(); });
    };
    draw();
  };

  WID.zfind = (el, c, done) => {
    const m = mean(OW), s = sdp(OW); let xv = 15;
    el.innerHTML = `<svg viewBox="0 0 ${W} 190" class="touch"></svg><div class="row"><input type="range" min="-20" max="45" value="15" style="flex:1"></div><div class="stat"></div>`;
    const x = sc(-25, 55), yy = t => 160 - Math.exp(-((t - m) ** 2) / (2 * s * s)) * 140;
    const draw = () => {
      const z = (xv - m) / s, p = ncdf(z), act = OW.filter(t => t < xv).length / OW.length;
      let d = '', fp = `M${x(-25)} 160`;
      for (let t = -25; t <= 55; t += .5) { d += (d ? 'L' : 'M') + x(t) + ' ' + yy(t); if (t <= xv) fp += `L${x(t)} ${yy(t)}`; }
      fp += `L${x(xv)} 160Z`;
      el.querySelector('svg').innerHTML = `<path d="${fp}" class="area"/><path d="${d}" class="bell"/><line class="ml" x1="${x(xv)}" x2="${x(xv)}" y1="12" y2="160"/><text class="lab acc" x="${x(xv) + 6}" y="22">x = ${neg(xv)}</text>` + axis(x, -25, 55, 160, 10);
      const ok = Math.abs(p - .05) <= .01;
      el.querySelector('.stat').innerHTML = `<span>z${eq()}(${neg(xv)} − ${f1(m)}) ÷ ${f1(s)} ${ap()} <b>${f1(z, 2)}</b></span><span>${ui('below')}${cl()}${ui('theory')} <b class="${ok ? 'ok' : 'acc'}">${f1(p * 100)}%</b>　${ui('actual')} <b>${f1(act * 100)}%</b></span>${ok ? `<span class="ok">✓ ${ui('taskDone')}</span>` : ''}`;
      if (ok) done();
    };
    el.querySelector('input').oninput = e => { xv = +e.target.value; draw(); };
    draw();
  };

  /* ---------- chapter 3: estimation ---------- */
  const POP = DAYS.map(d => d.p), MU = mean(POP), SIG = Math.sqrt(POP.reduce((s, v) => s + (v - MU) ** 2, 0) / POP.length);
  const draw1 = n => Array.from({ length: n }, () => POP[Math.floor(Math.random() * POP.length)]);
  const counts = (v, lo, hi, bw) => { const nb = Math.round((hi - lo) / bw), c = Array(nb).fill(0); v.forEach(t => { const i = Math.floor((t - lo) / bw); if (i >= 0 && i < nb) c[i]++; }); return c; };
  const bars = (c, lo, bw, x, y, y0, cls = 'bar') => c.map((k, i) => k ? `<rect class="${cls}" x="${(x(lo + i * bw) + .5).toFixed(1)}" y="${y(k).toFixed(1)}" width="${Math.max(1, x(lo + bw) - x(lo) - 1).toFixed(1)}" height="${(y0 - y(k)).toFixed(1)}"/>` : '').join('');
  const muLine = (x, y1, y2) => `<line class="mu" x1="${x(MU)}" x2="${x(MU)}" y1="${y1}" y2="${y2}"/><text class="lab ink" x="${x(MU) + 5}" y="${y1 + 11}">μ = ${f1(MU)}</text>`;
  const svgT = (k, v) => esc(plain(fill(T.ui[k] ?? k, v)));
  const sdPop = a => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length); };
  const runner = (fn, total, per, onTick) => { let left = total; const step = () => { const b = Math.min(left, per); for (let i = 0; i < b; i++) fn(); left -= b; onTick(); if (left > 0) setTimeout(step, 30); }; step(); };

  WID.sample1 = (el, c, done) => {
    const lo = -35, hi = 60, x = sc(lo, hi), hist = [], cnt = counts(POP, lo, hi, 5), mx = Math.max(...cnt), y = k => 215 - k / mx * 105;
    let smp = null;
    el.innerHTML = `<svg viewBox="0 0 ${W} 245"></svg><div class="row"><button class="btn acc" data-s>🎲 ${ui('draw10')}</button></div><p class="big" id="xb"></p><div class="chips" id="xh"></div>`;
    const draw = () => {
      let s = bars(cnt, lo, 5, x, y, 215) + axis(x, lo, hi, 215, 10) + `<text class="tk" x="${x(hi)}" y="124" style="text-anchor:end">${svgT('popDist')}</text>` + muLine(x, 6, 215);
      if (smp) {
        const st = {}; s += smp.map(v => { const k = Math.round(v / 3); st[k] = (st[k] || 0) + 1; return `<circle class="dot pick" cx="${x(v).toFixed(1)}" cy="${92 - (st[k] - 1) * 13}" r="6.5"/>`; }).join('');
        const m = mean(smp); s += `<line class="ml" x1="${x(m)}" x2="${x(m)}" y1="30" y2="215"/><text class="lab" x="${x(m) + 5}" y="42">x̄ = ${f1(m)}</text>`;
        el.querySelector('#xb').innerHTML = `${ui('sampleMean')} x̄ ＝ <b class="acc">${f1(m)}</b>　${ui('popMean')} μ ＝ <b>${f1(MU)}</b>`;
        el.querySelector('#xh').innerHTML = `<span class="hintx">${ui('history')}${cl()}</span>` + hist.slice(-10).map(v => `<span class="chip done">${f1(v)}</span>`).join('');
      }
      el.querySelector('svg').innerHTML = s;
    };
    el.querySelector('[data-s]').onclick = () => { smp = draw1(10); hist.push(mean(smp)); draw(); if (hist.length >= 3) done(); };
    draw();
  };

  WID.sampdist = (el, c, done) => {
    const n = 10, lo = -35, hi = 60, x = sc(lo, hi), ms = [], pc = counts(POP, lo, hi, 2.5), pm = Math.max(...pc), py = k => 118 - k / pm * 88;
    let busy = false;
    el.innerHTML = `<svg viewBox="0 0 ${W} 330"></svg><div class="row">${[1, 100, 1000].map(k => `<button class="btn ${k === 1000 ? 'acc' : ''}" data-k="${k}">${ui('times', { n: k })}</button>`).join('')}</div><div class="stat" id="sd"></div>`;
    const draw = () => {
      const mc = counts(ms, lo, hi, 1), mm = Math.max(8, ...mc), my = k => 300 - k / mm * 140;
      el.querySelector('svg').innerHTML = `<text class="lab ink" x="30" y="16">${svgT('popDist')}</text>` + bars(pc, lo, 2.5, x, py, 118) + `<line class="ax" x1="${x(lo)}" x2="${x(hi)}" y1="118" y2="118"/>`
        + `<text class="lab" x="30" y="150">${svgT('meansDist', { n })}</text>` + bars(mc, lo, 1, x, my, 300, 'bar acc') + axis(x, lo, hi, 300, 10) + muLine(x, 24, 300);
      el.querySelector('#sd').innerHTML = ms.length ? `<span>${ui('drawsN', { n: ms.length })}</span><span>${ui('sdPop')} <b>${f1(SIG)}</b></span><span>${ui('sdMeans')} <b class="acc">${f1(sdPop(ms))}</b></span>` : '';
    };
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (busy) return; busy = true; const k = +b.dataset.k;
      runner(() => ms.push(mean(draw1(n))), k, Math.max(1, Math.ceil(k / 25)), () => { draw(); if (ms.length >= 1000) done(); }); setTimeout(() => { busy = false; }, k > 1 ? 800 : 0); });
    draw();
  };

  WID.nsize = (el, c, done) => {
    const NS = [1, 4, 10, 25, 100], lo = -35, hi = 60, x = sc(lo, hi), cache = {}, seen = new Set(); let n = 1;
    el.innerHTML = `<div class="row">${NS.map(k => `<button class="btn" data-n="${k}">n = ${k}</button>`).join('')}</div><svg viewBox="0 0 ${W} 225"></svg><div class="stat" id="ns"></div>`;
    const draw = () => {
      const ms = cache[n] || (cache[n] = Array.from({ length: 4000 }, () => mean(draw1(n))));
      const se = SIG / Math.sqrt(n), bw = Math.max(.5, se / 3), cnt = counts(ms, lo, hi, bw), peak = ms.length * bw / (se * Math.sqrt(2 * Math.PI)), mx = Math.max(...cnt, peak), y = k => 192 - k / mx * 165;
      let bell = ''; for (let t = lo; t <= hi; t += .25) bell += (bell ? 'L' : 'M') + x(t).toFixed(1) + ' ' + y(peak * Math.exp(-((t - MU) ** 2) / (2 * se * se))).toFixed(1);
      el.querySelector('svg').innerHTML = bars(cnt, lo, bw, x, y, 192, 'bar acc') + (n > 1 ? `<path d="${bell}" class="bell2"/>` : '') + muLine(x, 6, 192) + axis(x, lo, hi, 192, 10);
      const r = Math.sqrt(n);
      el.querySelector('#ns').innerHTML = `<span>${ui('sdMeans')} <b class="acc">${f1(sdPop(ms))}</b></span><span>σ ÷ √n ＝ ${f1(SIG)} ÷ ${Number.isInteger(r) ? r : f1(r, 2)} ＝ <b>${f1(se)}</b></span>`;
      el.querySelectorAll('[data-n]').forEach(b => b.classList.toggle('on', +b.dataset.n === n));
      seen.add(n); if (seen.size >= 3) done();
    };
    el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { n = +b.dataset.n; draw(); });
    draw();
  };

  WID.nminus1 = (el, c, done) => {
    const n = 5, V = SIG * SIG; let one = null, sN = 0, sN1 = 0, k = 0;
    el.innerHTML = `<div class="row"><button class="btn" data-k="1">${ui('times', { n: 1 })}</button><button class="btn acc" data-k="2000">${ui('times', { n: 2000 })}</button></div><div id="one"></div><svg viewBox="0 0 ${W} 175"></svg><p class="hintx" id="nk"></p>`;
    const run = t => { for (let i = 0; i < t; i++) { const s = draw1(n), m = mean(s), ss = s.reduce((a, v) => a + (v - m) ** 2, 0); sN += ss / n; sN1 += ss / (n - 1); k++; if (t === 1) one = { s, m, ss }; } };
    const draw = () => {
      if (one) el.querySelector('#one').innerHTML = `<div class="numlist mono">${one.s.map(v => `<span>${f1(v)}</span>`).join('')}</div><p class="stat"><span>x̄ ＝ ${f1(one.m)}</span><span>${ui('ssLabel')} ＝ ${f1(one.ss)}</span><span>÷ 5 ＝ <b class="ng">${f1(one.ss / 5)}</b></span><span>÷ 4 ＝ <b class="ok">${f1(one.ss / 4)}</b></span></p>`;
      const x = v => 10 + v / 340 * (W - 80), rows = [['trueVar', V, 'ink'], ['avgDivN', k ? sN / k : 0, 'ng'], ['avgDivN1', k ? sN1 / k : 0, 'ok']];
      el.querySelector('svg').innerHTML = rows.map(([lab, v, cl], i) => `<text class="lab ${cl}" x="10" y="${16 + i * 54}">${svgT(lab)}</text><rect class="hb ${cl}" x="10" y="${23 + i * 54}" width="${Math.max(0, x(v) - 10).toFixed(1)}" height="22" rx="4"/>${k || !i ? `<text class="lab ${cl}" x="${(x(v) + 6).toFixed(1)}" y="${40 + i * 54}">${f1(v)}</text>` : ''}`).join('') + `<line class="mu" x1="${x(V)}" x2="${x(V)}" y1="20" y2="170"/>`;
      el.querySelector('#nk').innerHTML = k ? ui('drawsN', { n: k }) : '';
      if (k >= 1000) done();
    };
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { run(+b.dataset.k); draw(); });
    draw();
  };

  WID.ci20 = (el, c, done) => {
    const n = 25, lo = -15, hi = 25, x = sc(lo, hi), ivs = []; let busy = false;
    el.innerHTML = `<div class="row">${[1, 20, 100].map(k => `<button class="btn ${k === 20 ? 'acc' : ''}" data-k="${k}">${ui('times', { n: k })}</button>`).join('')}</div><svg viewBox="0 0 ${W} 262"></svg><p class="big" id="cv"></p>`;
    const one = () => { const s = draw1(n), m = mean(s), h = 2 * sdv(s) / Math.sqrt(n); ivs.push({ m, a: m - h, b: m + h, hit: m - h <= MU && MU <= m + h }); };
    const draw = () => {
      const show = ivs.slice(-50), gap = Math.min(10, 215 / Math.max(1, show.length)), y = i => 22 + i * gap;
      let s = `<text class="lab ink" x="${x(MU) + 5}" y="12">μ = ${f1(MU)}</text>` + show.map((v, i) => `<line class="ci ${v.hit ? '' : 'miss'}" x1="${x(Math.max(lo, v.a)).toFixed(1)}" x2="${x(Math.min(hi, v.b)).toFixed(1)}" y1="${y(i)}" y2="${y(i)}"/><circle class="cip ${v.hit ? '' : 'miss'}" cx="${x(v.m).toFixed(1)}" cy="${y(i)}" r="2.3"/>`).join('');
      s += `<line class="mu" x1="${x(MU)}" x2="${x(MU)}" y1="16" y2="242"/>` + axis(x, lo, hi, 242, 5);
      el.querySelector('svg').innerHTML = s;
      const h = ivs.filter(v => v.hit).length;
      el.querySelector('#cv').innerHTML = ivs.length ? `${ui('covered')}${cl()}<b>${h}</b> / ${ivs.length}${pl(`<b class="acc">${Math.round(h / ivs.length * 100)}%</b>`)}` : '';
    };
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (busy) return; const k = +b.dataset.k; busy = k > 1;
      runner(one, k, k === 100 ? 4 : 1, () => { draw(); if (ivs.length >= 20) done(); });
      setTimeout(() => { busy = false; }, k === 1 ? 0 : 30 * Math.ceil(k / (k === 100 ? 4 : 1)) + 50); });
    draw();
  };

  WID.propci = (el, c, done) => {
    const pops = [10, 20, 50, 60, 70, 80], st = pops.map(p => { const ds = DSET.filter(d => d.pop === p), r = ds.filter(d => d.weather === 'rain').length, ph = r / ds.length, se = Math.sqrt(ph * (1 - ph) / ds.length); return { p, n: ds.length, r, ph, lo: Math.max(0, ph - 2 * se), hi: Math.min(1, ph + 2 * se) }; });
    let ci = false; const lab = 124, x = v => lab + 8 + v * (W - lab - 32), yb = 24 + pops.length * 34;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${yb + 14}"></svg><p class="legend2"><span><i class="lg dotl"></i>${ui('actualRate')}</span><span><i class="lg dia"></i>${ui('fcMark')}</span><span><i class="lg line"></i>${ui('ci95')}</span></p><div class="row"><button class="btn acc" data-ci>${ui('showCI')}</button></div><div class="scroll"><table class="t sm" id="pt"></table></div>`;
    const draw = () => {
      let s = '';
      for (let t = 0; t <= 100; t += 20) s += `<line class="grid" x1="${x(t / 100)}" x2="${x(t / 100)}" y1="8" y2="${yb - 14}"/><text class="tk" x="${x(t / 100)}" y="${yb}">${t}%</text>`;
      st.forEach((q, i) => { const y = 24 + i * 34;
        s += `<text class="tk" x="${lab - 2}" y="${y + 4}" style="text-anchor:end">${q.p}% (${svgT('nDays', { n: q.n })})</text>`
          + (ci ? `<line class="ci big2" x1="${x(q.lo)}" x2="${x(q.hi)}" y1="${y}" y2="${y}"/><line class="ci big2" x1="${x(q.lo)}" x2="${x(q.lo)}" y1="${y - 6}" y2="${y + 6}"/><line class="ci big2" x1="${x(q.hi)}" x2="${x(q.hi)}" y1="${y - 6}" y2="${y + 6}"/>` : '')
          + `<path class="fmark" d="M${x(q.p / 100).toFixed(1)} ${y - 7}l6 7l-6 7l-6 -7z"/><circle class="cip big" cx="${x(q.ph).toFixed(1)}" cy="${y}" r="5.5"/>`; });
      el.querySelector('svg').innerHTML = s;
      el.querySelector('#pt').innerHTML = ci ? `<tr><th>${ui('fcMark')}</th><th>${ui('rainDays')}</th><th>${ui('actualRate')}</th><th>${ui('ci95')}</th></tr>` + st.map(q => `<tr><td>${q.p}%</td><td>${q.r} / ${q.n}</td><td>${Math.round(q.ph * 100)}%</td><td>${Math.round(q.lo * 100)}〜${Math.round(q.hi * 100)}%</td></tr>`).join('') : '';
    };
    el.querySelector('[data-ci]').onclick = e => { ci = true; e.target.remove(); draw(); done(); };
    draw();
  };

  FIG.ciStation = () => { const x = sc(8, 26, 40, W - 40);
    return `<svg viewBox="0 0 ${W} 130"><line class="mu" x1="${x(15.2)}" x2="${x(15.2)}" y1="8" y2="100"/><text class="lab ink" x="${x(15.2) + 8}" y="18">${svgT('officeWd')} 15.2</text>`
      + `<line class="ci big" x1="${x(14)}" x2="${x(22)}" y1="62" y2="62"/><circle class="cip big" cx="${x(18)}" cy="62" r="7"/><text class="lab" x="${x(15.2) + 8}" y="44">${svgT('station')} x̄ = 18.0</text>`
      + `<text class="tk" x="${x(14)}" y="84">14.0</text><text class="tk" x="${x(22)}" y="84">22.0</text>` + axis(x, 8, 26, 100, 2) + `</svg>`; };

  /* ---------- chapter 4: testing ---------- */
  const EVD = DAYS.map(d => ({ ...d, ev: ROWS[(d.day - 1) * 3].event || '' }));
  const PERM = {
    monfri: () => { const ow = EVD.filter(d => d.loc === 'office' && !d.we); return { a: ow.filter(d => d.weekday === 'Mon').map(d => d.p), b: ow.filter(d => d.weekday === 'Fri').map(d => d.p), la: 'mon', lb: 'fri', R: 15 }; },
    oc: () => { const cw = EVD.filter(d => d.loc === 'campus' && !d.we); return { a: cw.filter(d => d.ev === 'opencampus@campus').map(d => d.p), b: cw.filter(d => d.ev === '').map(d => d.p), la: 'ocDay', lb: 'normalDay', R: 20 }; },
  };
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  WID.perm = (el, c, done) => {
    const S = PERM[c.set](), all = [...S.a, ...S.b], nA = S.a.length, obs = mean(S.a) - mean(S.b), lo = -25, hi = 40, x = sc(lo, hi), x2 = sc(-S.R, S.R), diffs = [];
    let idx = all.map((v, i) => i), shuffled = false;
    el.innerHTML = `<svg viewBox="0 0 ${W} 200"></svg><div class="stat" id="pd"></div><div class="row">${[1, 100, 1000].map(k => `<button class="btn ${k === 1000 ? 'acc' : ''}" data-k="${k}">${ui('shuffleN', { n: k })}</button>`).join('')}</div><svg class="pb" viewBox="0 0 ${W} 175"></svg><p class="big" id="pp"></p>`;
    const strip = (vals, base, cls) => { const st = {}; return vals.map(v => { const k = Math.round(v / 2.2); st[k] = (st[k] || 0) + 1; return `<circle class="${cls}" cx="${x(v).toFixed(1)}" cy="${base - (st[k] - 1) * 8}" r="4.2"/>`; }).join(''); };
    const draw = () => {
      const A = idx.slice(0, nA).map(i => all[i]), B = idx.slice(nA).map(i => all[i]), mA = mean(A), mB = mean(B);
      let s = `<text class="lab" x="30" y="16">${svgT(S.la)}${pl(svgT('nDays', { n: nA }))}</text>` + strip(A, 72, 'dot pick') + `<line class="ml" x1="${x(mA)}" x2="${x(mA)}" y1="22" y2="80"/>`
        + `<text class="lab ink" x="30" y="102">${svgT(S.lb)}${pl(svgT('nDays', { n: all.length - nA }))}</text>` + strip(B, 158, 'dot') + `<line class="mu" x1="${x(mB)}" x2="${x(mB)}" y1="108" y2="166"/>` + axis(x, lo, hi, 172, 5);
      el.querySelector('svg').innerHTML = s;
      el.querySelector('#pd').innerHTML = `<span>${ui('realDiff')} <b class="acc">${f1(obs)}</b></span>` + (shuffled ? `<span>${ui('shuffledDiff')} <b>${f1(mA - mB)}</b></span>` : '');
      const bw = S.R / 15, cnt = counts(diffs, -S.R, S.R, bw), mx = Math.max(5, ...cnt), y = k => 140 - k / mx * 118;
      let h = `<text class="tk" x="${x2(0)}" y="12">${svgT('diffDist')}</text>` + cnt.map((k, i) => { const v = -S.R + (i + .5) * bw; return k ? `<rect class="${Math.abs(v) >= Math.abs(obs) ? 'barn' : 'bar'}" x="${(x2(-S.R + i * bw) + .5).toFixed(1)}" y="${y(k).toFixed(1)}" width="${Math.max(1, x2(-S.R + bw) - x2(-S.R) - 1).toFixed(1)}" height="${(140 - y(k)).toFixed(1)}"/>` : ''; }).join('');
      [obs, -obs].forEach(v => { const xv = x2(Math.max(-S.R, Math.min(S.R, v))); h += `<line class="ml dash" x1="${xv}" x2="${xv}" y1="18" y2="140"/>`; });
      h += `<text class="lab" x="${x2(Math.min(S.R, Math.abs(obs))) - 4}" y="30" style="text-anchor:end">${f1(Math.abs(obs))}</text>` + axis(x2, -S.R, S.R, 140, 5);
      el.querySelector('.pb').innerHTML = h;
      const k = diffs.filter(v => Math.abs(v) >= Math.abs(obs) - 1e-9).length;
      el.querySelector('#pp').innerHTML = diffs.length ? `${ui('beyond')}${cl()}<b>${k}</b> / ${diffs.length}　→　${ui('pval')} ${k === 0 && diffs.length >= 1000 ? (JP() ? '＜' : '<') + ' <b class="acc">0.001</b>' : '≒ <b class="acc">' + (k / diffs.length).toFixed(3) + '</b>'}` : '';
    };
    const once = () => { shuffle(idx); diffs.push(mean(idx.slice(0, nA).map(i => all[i])) - mean(idx.slice(nA).map(i => all[i]))); };
    let busy = false;
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (busy) return; busy = true; shuffled = true; const k = +b.dataset.k;
      runner(once, k, Math.max(1, Math.ceil(k / 20)), () => { draw(); if (diffs.length >= 1000) done(); }); setTimeout(() => { busy = false; }, k > 1 ? 700 : 0); });
    draw();
  };

  WID.falsepos = (el, c, done) => {
    const OWv = EVD.filter(d => d.loc === 'office' && !d.we).map(d => d.p), res = [];
    el.innerHTML = `<div class="row"><button class="btn acc" data-k="20">${ui('times', { n: 20 })}</button><button class="btn" data-k="100">${ui('times', { n: 100 })}</button></div><div class="tests"></div><p class="big" id="fp"></p>`;
    const one = () => { const a = Array.from({ length: 20 }, () => OWv[Math.floor(Math.random() * OWv.length)]), b = Array.from({ length: 20 }, () => OWv[Math.floor(Math.random() * OWv.length)]);
      const se = Math.sqrt(sdv(a) ** 2 / 20 + sdv(b) ** 2 / 20), t = (mean(a) - mean(b)) / se; res.push(2 * (1 - ncdf(Math.abs(t)))); };
    const draw = () => {
      el.querySelector('.tests').innerHTML = res.slice(-100).map(p => `<span class="tchip ${p < .05 ? 'sig' : ''}" title="p = ${p.toFixed(3)}">${p < .05 ? '!' : ''}</span>`).join('');
      const k = res.filter(p => p < .05).length;
      el.querySelector('#fp').innerHTML = res.length ? `${ui('testsN', { n: res.length })}　${ui('sigN')}${cl()}<b class="ng">${k}</b>${pl(Math.round(k / res.length * 100) + '%')}<br><span class="legend2"><span><i class="tchip"></i>${ui('notSig')}</span><span><i class="tchip sig"></i>${ui('sig')}${pl('p ＜ 0.05')}</span></span>` : '';
      if (res.length >= 20) done();
    };
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { for (let i = 0; i < +b.dataset.k; i++) one(); draw(); });
    draw();
  };

  /* ---------- chapter 5: correlation & regression ---------- */
  const OFF = DAYS.filter(d => d.loc === 'office').map(d => { const it = {}; ROWS.slice((d.day - 1) * 3, d.day * 3).forEach(r => { it[r.item] = +r.sold; }); return { t: d.temp, lemonade: it.lemonade, curry: it.curry, crepe: it.crepe }; });
  const corr = (a, b) => { const ma = mean(a), mb = mean(b); let sab = 0, saa = 0, sbb = 0; a.forEach((v, i) => { sab += (v - ma) * (b[i] - mb); saa += (v - ma) ** 2; sbb += (b[i] - mb) ** 2; }); return sab / Math.sqrt(saa * sbb); };
  const lsq = (xs, ys) => { const mx = mean(xs), my = mean(ys); let sxy = 0, sxx = 0; xs.forEach((v, i) => { sxy += (v - mx) * (ys[i] - my); sxx += (v - mx) ** 2; }); const b = sxy / sxx; return { a: my - b * mx, b }; };
  const rWord = r => { const a = Math.abs(r); if (a < .2) return ui('corrNone'); const s = plain(T.ui[a >= .7 ? 'corrStrong' : a >= .4 ? 'corrMid' : 'corrWeak']); return ui(r > 0 ? 'corrPos' : 'corrNeg', { s }); };
  const scatterAxes = (x, y, x0, x1, y0, y1, xs, ys, xl, yl) => { let s = axis(x, x0, x1, y(y0), xs); for (let v = y0; v <= y1; v += ys) s += `<line class="grid" x1="${x(x0)}" x2="${x(x1)}" y1="${y(v)}" y2="${y(v)}"/><text class="tk" x="${x(x0) - 8}" y="${y(v) + 4}" style="text-anchor:end">${v}</text>`;
    return s + `<text class="tk" x="${x(x1)}" y="${y(y0) + 34}" style="text-anchor:end">${xl}</text><text class="tk" x="${x(x0) - 8}" y="${y(y1) - 10}" style="text-anchor:start">${yl}</text>`; };

  WID.rhand = (el, c, done) => {
    const X = [14, 18, 22, 26, 30], Y = [20, 22, 34, 36, 48], mx = 22, my = 32;
    const dx = X.map(v => v - mx), dy = Y.map(v => v - my), pr = dx.map((v, i) => v * dy[i]);
    const sxx = dx.reduce((a, v) => a + v * v, 0), syy = dy.reduce((a, v) => a + v * v, 0), sxy = pr.reduce((a, v) => a + v, 0);
    const steps = ['rhMean', 'rhDev', 'rhSq', 'rhTot'];
    let k = 0;
    const x = sc(10, 34, 46, W - 24), y = v => 190 - (v - 10) / 45 * 170;
    const draw = () => {
      const sg = v => (v > 0 ? 'pos' : v < 0 ? 'negv' : '');
      const cell = (show, v, cls = '') => `<td class="${cls}">${show ? neg(v) : '<span class="q">?</span>'}</td>`;
      let t = `<div class="scroll"><table class="t rh"><tr><th>x</th><th>y</th><th>x − x̄</th><th>y − ȳ</th><th>(x − x̄)²</th><th>(y − ȳ)²</th><th>(x − x̄)<br>(y − ȳ)</th></tr>`;
      X.forEach((v, i) => { t += `<tr><td>${v}</td><td>${Y[i]}</td>${cell(k >= 2, dx[i])}${cell(k >= 2, dy[i])}${cell(k >= 3, dx[i] ** 2)}${cell(k >= 3, dy[i] ** 2)}${cell(k >= 3, pr[i], k >= 3 ? sg(pr[i]) : '')}</tr>`; });
      t += `<tr class="sub"><th>${k >= 1 ? `x̄${eq()}${mx}` : ui('mean')}</th><th>${k >= 1 ? `ȳ${eq()}${my}` : ''}</th><td colspan="5"></td></tr>`;
      t += `<tr class="sub"><th colspan="2">${ui('total')}</th>${cell(k >= 4, 0)}${cell(k >= 4, 0)}${cell(k >= 4, sxx)}${cell(k >= 4, syy)}${cell(k >= 4, sxy)}</tr></table></div>`;
      let g = scatterAxes(x, y, 10, 34, 10, 55, 4, 10, ui('tempC'), ui('soldN'));
      if (k >= 1) g += `<line class="ml dash" x1="${x(mx)}" x2="${x(mx)}" y1="${y(55)}" y2="${y(10)}"/><line class="ml dash" x1="${x(10)}" x2="${x(34)}" y1="${y(my)}" y2="${y(my)}"/><text class="lab" x="${x(mx) + 4}" y="${y(55) + 12}">x̄</text><text class="lab" x="${x(34) - 4}" y="${y(my) - 6}" style="text-anchor:end">ȳ</text>`;
      g += X.map((v, i) => `<circle class="dot ${k >= 3 ? sg(pr[i]) : ''}" cx="${x(v)}" cy="${y(Y[i])}" r="7"/>`).join('');
      const fin = k >= 4 ? `<p class="big"><span class="ok">✓</span> r${eq()}${sxy} ÷ √(${sxx} × ${syy})${eq()}${sxy} ÷ ${f1(Math.sqrt(sxx * syy))} ${ap()} <b>${f1(sxy / Math.sqrt(sxx * syy), 2)}</b></p>` : '';
      const lg = k >= 3 ? `<p class="legend2"><span><span class="lg pos"></span>${ui('rhPlus')}</span><span><span class="lg negv"></span>${ui('rhMinus')}</span></p>` : '';
      el.innerHTML = `<svg viewBox="0 0 ${W} 230">${g}</svg>${lg}${t}${fin}` + (k < 4 ? `<div class="row"><button class="btn acc" data-n>${ui(steps[k])}</button></div>` : '');
      const b = el.querySelector('[data-n]'); if (b) b.onclick = () => { k++; draw(); if (k >= 4) done(); };
    };
    draw();
  };

  WID.scatter3 = (el, c, done) => {
    const items = ['lemonade', 'curry', 'crepe'], seen = new Set(); let k = 'lemonade';
    const x = sc(0, 35, 50, W - 20), y = v => 230 - v / 70 * 210;
    el.innerHTML = `<div class="row">${items.map(i => `<button class="btn" data-i="${i}">${ui('it_' + i)}</button>`).join('')}</div><svg viewBox="0 0 ${W} 275"></svg><p class="big" id="sr"></p>`;
    const draw = () => {
      const xs = OFF.map(d => d.t), ys = OFF.map(d => d[k]), r = corr(xs, ys);
      el.querySelector('svg').innerHTML = scatterAxes(x, y, 0, 35, 0, 70, 5, 10, svgT('tempC'), svgT('soldN')) + OFF.map(d => `<circle class="dot sm" cx="${x(d.t).toFixed(1)}" cy="${y(d[k]).toFixed(1)}" r="4"/>`).join('');
      el.querySelector('#sr').innerHTML = `${ui('it_' + k)}${cl()}r ＝ <b class="acc">${f1(r, 2)}</b>　${rWord(r)}`;
      el.querySelectorAll('[data-i]').forEach(b => b.classList.toggle('on', b.dataset.i === k));
      seen.add(k); if (seen.size === 3) done();
    };
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { k = b.dataset.i; draw(); });
    draw();
  };

  WID.guessr = (el, c, done) => {
    const SET = [-.9, -.6, -.3, 0, .3, .6, .9]; let q = 0, ok = 0, cur = null;
    const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const make = () => { const tr = SET[Math.floor(Math.random() * SET.length)], pts = Array.from({ length: 50 }, () => { const a = gauss(); return [a, tr * a + Math.sqrt(1 - tr * tr) * gauss()]; });
      const r = corr(pts.map(p => p[0]), pts.map(p => p[1])), best = SET.reduce((m, o) => Math.abs(o - r) < Math.abs(m - r) ? o : m, SET[0]);
      const opts = [best]; while (opts.length < 4) { const o = SET[Math.floor(Math.random() * SET.length)]; if (!opts.includes(o) && Math.abs(o - best) > .25) opts.push(o); } opts.sort((p, q2) => p - q2);
      return { pts, opts, tr: best, r }; };
    const draw = (ans) => {
      const x = sc(-3, 3, 40, W - 40), y = v => 205 - (v + 3) / 6 * 190;
      el.innerHTML = `<p class="hintx">${ui('scoreN', { n: q + 1 })} / 3　${ui('whichR')}</p><svg viewBox="0 0 ${W} 215"><rect x="40" y="15" width="${W - 80}" height="190" class="frame"/>${cur.pts.map(p => `<circle class="dot" cx="${x(Math.max(-3, Math.min(3, p[0]))).toFixed(1)}" cy="${y(Math.max(-3, Math.min(3, p[1]))).toFixed(1)}" r="4.5"/>`).join('')}</svg>
        <div class="row">${cur.opts.map(o => `<button class="btn ${ans === undefined ? '' : o === cur.tr ? 'good' : o === ans ? 'bad' : ''}" data-o="${o}">r ＝ ${f1(o, 1)}</button>`).join('')}</div><p class="fb">${ans === undefined ? '' : (ans === cur.tr ? `<span class="ok">✓ ${ui('correct')}</span>` : `<span class="ng">${ui('tryAgain')}</span>`) + `　${ui('thisR')} ＝ <b>${f1(cur.r, 2)}</b>`}</p>${ans !== undefined && q < 2 ? `<div class="row"><button class="btn acc" data-n>${ui('nextQ')} →</button></div>` : ''}`;
      if (ans === undefined) el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const a = +b.dataset.o; if (a === cur.tr) ok++; draw(a); if (q >= 2) done(); });
      const nx = el.querySelector('[data-n]'); if (nx) nx.onclick = () => { q++; cur = make(); draw(); };
    };
    cur = make(); draw();
  };

  WID.fitline = (el, c, done) => {
    const xs = OFF.map(d => d.t), ys = OFF.map(d => d.lemonade), L = lsq(xs, ys), x = sc(0, 35, 50, W - 20), y = v => 240 - v / 75 * 220, inv = py => (240 - py) / 220 * 75;
    const XA = 5, XB = 30; let ya = 30, yb = 30, show = false, ok = false;
    const sse = (a, b) => xs.reduce((s, v, i) => s + (ys[i] - (a + b * v)) ** 2, 0), MIN = sse(L.a, L.b);
    el.innerHTML = `<svg viewBox="0 0 ${W} 285" class="touch"></svg><div class="stat" id="fl"></div><div class="row"><button class="btn" data-ls>${ui('showLS')}</button></div>`;
    const svg = el.querySelector('svg');
    const draw = () => {
      const b = (yb - ya) / (XB - XA), a = ya - b * XA, e = sse(a, b);
      let s = scatterAxes(x, y, 0, 35, 0, 70, 5, 10, svgT('tempC'), svgT('soldN'));
      s += xs.map((v, i) => `<line class="resid" x1="${x(v).toFixed(1)}" x2="${x(v).toFixed(1)}" y1="${y(ys[i]).toFixed(1)}" y2="${y(Math.max(-5, Math.min(75, a + b * v))).toFixed(1)}"/>`).join('');
      s += xs.map((v, i) => `<circle class="dot sm" cx="${x(v).toFixed(1)}" cy="${y(ys[i]).toFixed(1)}" r="3.6"/>`).join('');
      if (show) s += `<line class="lsline" x1="${x(0)}" x2="${x(35)}" y1="${y(L.a)}" y2="${y(L.a + L.b * 35)}"/>`;
      s += `<line class="fitl" x1="${x(0)}" x2="${x(35)}" y1="${y(a)}" y2="${y(a + b * 35)}"/><circle class="dot drag" data-h="a" cx="${x(XA)}" cy="${y(ya)}" r="11"/><circle class="dot drag" data-h="b" cx="${x(XB)}" cy="${y(yb)}" r="11"/>`;
      svg.innerHTML = s;
      if (!ok && e <= MIN * 1.1) { ok = true; done(); }
      el.querySelector('#fl').innerHTML = `<span>${ui('sse')} <b class="${ok ? 'ok' : 'acc'}">${Math.round(e).toLocaleString()}</b>${ok ? `　✓ ${ui('closeEnough')}` : ''}</span><span>${ui('yourLine')}${cl()}y ＝ ${f1(a)} ＋ ${f1(b, 2)} × x</span>` + (show ? `<span>${ui('lsLine')}${cl()}y ＝ ${f1(L.a)} ＋ ${f1(L.b, 2)} × x${pl(ui('sse') + ' ' + Math.round(MIN).toLocaleString())}</span>` : '');
    };
    drag(svg, '[data-h]', (t, p) => { const v = Math.max(0, Math.min(72, inv(p.y))); if (t.dataset.h === 'a') ya = v; else yb = v; draw(); });
    el.querySelector('[data-ls]').onclick = e => { show = true; e.target.remove(); draw(); done(); };
    draw();
  };

  WID.confound = (el, c, done) => {
    const xs = OFF.map(d => d.lemonade), ys = OFF.map(d => d.curry), band = t => t < 12 ? 'cold' : t < 24 ? 'mild' : 'hot'; let col = false;
    const x = sc(0, 70, 50, W - 20), y = v => 230 - v / 70 * 210;
    el.innerHTML = `<div class="row"><button class="btn acc" data-c>${ui('colorTemp')}</button></div><svg viewBox="0 0 ${W} 275"></svg><div class="scroll"><table class="t sm" id="cf"></table></div>`;
    const draw = () => {
      el.querySelector('svg').innerHTML = scatterAxes(x, y, 0, 70, 0, 70, 10, 10, svgT('lemonSold'), svgT('currySold')) + OFF.map(d => `<circle class="dot ${col ? band(d.t) : 'sm'}" cx="${x(d.lemonade).toFixed(1)}" cy="${y(d.curry).toFixed(1)}" r="4.2"/>`).join('');
      const rows = [['overall', OFF]].concat(col ? ['cold', 'mild', 'hot'].map(b => [b, OFF.filter(d => band(d.t) === b)]) : []);
      el.querySelector('#cf').innerHTML = `<tr><th></th><th>${ui('days')}</th><th>r</th></tr>` + rows.map(([k, ds]) => `<tr><th>${k === 'overall' ? '' : `<i class="lg dotl ${k}"></i>`}${ui(k)}</th><td>${ds.length}</td><td><b>${f1(corr(ds.map(d => d.lemonade), ds.map(d => d.curry)), 2)}</b></td></tr>`).join('');
    };
    el.querySelector('[data-c]').onclick = e => { col = !col; e.target.classList.toggle('on', col); draw(); if (col) done(); };
    draw();
  };

  /* ---------- chapter 6: cross tables (chi-square) and three or more groups (ANOVA) ---------- */
  const ITEMS = ['curry', 'lemonade', 'crepe'];
  const D6 = DAYS.map(d => { const rs = ROWS.slice((d.day - 1) * 3, d.day * 3), it = {}; rs.forEach(r => { it[r.item] = +r.sold; });
    const m = Math.max(...ITEMS.map(k => it[k])), w = ITEMS.filter(k => it[k] === m);
    return { ...d, top: w.length === 1 ? w[0] : '', so: rs.some(r => +r.sold_out > 0) }; });
  const TOPD = D6.filter(d => d.top);   // the 21 days with a tie for first place are left out (344 days)
  const marg = t => ({ rs: t.map(r => r.reduce((a, b) => a + b, 0)), cs: t[0].map((_, j) => t.reduce((a, r) => a + r[j], 0)), n: t.flat().reduce((a, b) => a + b, 0) });
  const expOf = t => { const { rs, cs, n } = marg(t); return t.map((r, i) => r.map((_, j) => rs[i] * cs[j] / n)); };
  const chi2 = t => { const e = expOf(t); return t.reduce((s, r, i) => s + r.reduce((a, o, j) => a + (o - e[i][j]) ** 2 / e[i][j], 0), 0); };
  const CT = {
    sunlem: { rows: ['sun', 'notSun'], cols: ['topLem', 'topOther'], rf: d => (d.weather === 'sun' ? 'sun' : 'notSun'), cf: d => (d.top === 'lemonade' ? 'topLem' : 'topOther'), days: TOPD, df: 1, crit: 3.84, name: 'tabSunLem' },
    w3i3: { rows: ['sun', 'cloud', 'rain'], cols: ['it_curry', 'it_lemonade', 'it_crepe'], rf: d => d.weather, cf: d => 'it_' + d.top, days: TOPD, df: 4, crit: 9.49, name: 'tabW3' },
    locso: { rows: ['office', 'park', 'campus'], cols: ['soY', 'soN'], rf: d => d.loc, cf: d => (d.so ? 'soY' : 'soN'), days: D6, df: 2, crit: 5.99, name: 'tabLocSo' },
  };
  Object.values(CT).forEach(S => { S.t = S.rows.map(a => S.cols.map(b => S.days.filter(d => S.rf(d) === a && S.cf(d) === b).length)); S.x2 = chi2(S.t); });
  const ctHTML = (S, cell, tot = true) => { const { rs, cs, n } = marg(S.t);
    let h = `<table class="t ct"><tr><th></th>${S.cols.map(k => `<th>${ui(k)}</th>`).join('')}${tot ? `<th>${ui('total')}</th>` : ''}</tr>`;
    S.t.forEach((r, i) => { h += `<tr><th>${ui(S.rows[i])}</th>${r.map((v, j) => cell(i, j, v)).join('')}${tot ? `<td>${rs[i]}</td>` : ''}</tr>`; });
    return h + (tot ? `<tr class="sub"><th>${ui('total')}</th>${cs.map(v => `<td>${v}</td>`).join('')}<td>${n}</td></tr>` : '') + '</table>'; };

  WID.cross = (el, c, done) => {
    const S = CT.sunlem, { rs, cs, n } = marg(S.t); let pct = false;
    el.innerHTML = `<div class="row"><button class="btn" data-m="0">${ui('byCount')}</button><button class="btn acc" data-m="1">${ui('byPct')}</button></div><div class="scroll" id="ct"></div><svg viewBox="0 0 ${W} 112"></svg>`;
    const draw = () => {
      let h = `<table class="t ct"><tr><th></th>${S.cols.map(k => `<th>${ui(k)}</th>`).join('')}<th>${ui('total')}</th></tr>`;
      S.t.forEach((r, i) => { h += `<tr><th>${ui(S.rows[i])}</th>${r.map((v, j) => `<td class="${j === 0 ? 'hl' : ''}">${pct ? f1(v / rs[i] * 100) + '%' : v}</td>`).join('')}<td>${pct ? '100%' : rs[i]}</td></tr>`; });
      h += `<tr class="sub"><th>${ui('total')}</th>${cs.map((v, j) => `<td class="${j === 0 ? 'hl' : ''}">${pct ? f1(v / n * 100) + '%' : v}</td>`).join('')}<td>${pct ? '100%' : n}</td></tr></table>`;
      el.querySelector('#ct').innerHTML = h;
      const x = sc(0, 100, 120, W - 16); let g = '';
      [...S.t, cs].forEach((r, i) => { const p = r[0] / (r[0] + r[1]) * 100, yy = 6 + i * 35;
        g += `<text class="lab ink" x="112" y="${yy + 17}" style="text-anchor:end">${svgT(i < 2 ? S.rows[i] : 'total')}</text><rect class="bar acc" x="${x(0)}" y="${yy}" width="${(x(p) - x(0)).toFixed(1)}" height="24"/><rect class="bar" x="${x(p).toFixed(1)}" y="${yy}" width="${(x(100) - x(p)).toFixed(1)}" height="24"/><text class="lab ink" x="${x(p) - 5}" y="${yy + 17}" style="text-anchor:end">${f1(p)}%</text>`; });
      const sv = el.querySelector('svg'); sv.innerHTML = g; sv.style.display = pct ? '' : 'none';
      el.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', +b.dataset.m === +pct));
    };
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { pct = b.dataset.m === '1'; draw(); if (pct) done(); });
    draw();
  };

  WID.expect = (el, c, done) => {
    const S = CT.sunlem, E = expOf(S.t), { rs, cs, n } = marg(S.t), seen = new Set(['o']); let m = 'o', sel = [0, 0];
    const lab = { o: 'obsN', e: 'expN', g: 'gapN' };
    el.innerHTML = `<div class="row">${['o', 'e', 'g'].map(k => `<button class="btn" data-m="${k}">${ui(lab[k])}</button>`).join('')}</div><div class="scroll" id="et"></div><p class="big" id="ef"></p>`;
    const draw = () => {
      el.querySelector('#et').innerHTML = ctHTML(S, (i, j, o) => { const g = o - E[i][j], v = m === 'o' ? o : m === 'e' ? f1(E[i][j]) : (g > 0 ? '+' : '') + f1(g);
        return `<td class="cell ${sel[0] === i && sel[1] === j ? 'sel' : ''} ${m === 'g' ? (g > 0 ? 'pos' : 'negv') : ''}" data-ij="${i},${j}">${v}</td>`; });
      const [i, j] = sel;
      el.querySelector('#ef').innerHTML = `${ui(S.rows[i])} × ${ui(S.cols[j])}<br>${ui('expN')}${cl()}${rs[i]} × ${cs[j]} ÷ ${n} ${ap()} <b>${f1(E[i][j])}</b>${cm()}${ui('obsN')}${cl()}<b>${S.t[i][j]}</b>`;
      el.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === m));
      el.querySelectorAll('[data-ij]').forEach(td => td.onclick = () => { sel = td.dataset.ij.split(',').map(Number); draw(); });
    };
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { m = b.dataset.m; seen.add(m); draw(); if (seen.has('e') && seen.has('g')) done(); });
    draw();
  };

  WID.chishuffle = (el, c, done) => {
    const S = CT.sunlem, lab = S.days.map(S.rf), col = S.days.map(S.cf), obs = S.x2, res = []; let last = null;
    el.innerHTML = `<div class="stat" id="cs"></div><div class="row">${[1, 100, 1000].map(k => `<button class="btn ${k === 1000 ? 'acc' : ''}" data-k="${k}">${ui('shuffleN', { n: k })}</button>`).join('')}</div><svg viewBox="0 0 ${W} 190"></svg><p class="big" id="cp"></p>`;
    const once = () => { shuffle(lab); const t = S.rows.map(() => S.cols.map(() => 0)); lab.forEach((a, i) => { t[S.rows.indexOf(a)][S.cols.indexOf(col[i])]++; }); last = t; res.push(chi2(t)); };
    const draw = () => {
      el.querySelector('#cs').innerHTML = `<span>${ui('chiReal')} <b class="acc">${f1(obs)}</b>${pl(S.t.map(r => r.join(' / ')).join(cm()))}</span>` + (last ? `<span>${ui('chiShuf')} <b>${f1(chi2(last))}</b>${pl(last.map(r => r.join(' / ')).join(cm()))}</span>` : '');
      const lo = 0, hi = 16, bw = .5, x = sc(lo, hi), cnt = counts(res, lo, hi, bw), mx = Math.max(5, ...cnt), y = k => 160 - k / mx * 132;
      let g = `<text class="tk" x="${x(8)}" y="14">${svgT('chiDist')}</text>` + cnt.map((k, i) => k ? `<rect class="${lo + i * bw >= obs - 1e-9 ? 'barn' : 'bar'}" x="${(x(lo + i * bw) + .5).toFixed(1)}" y="${y(k).toFixed(1)}" width="${Math.max(1, x(lo + bw) - x(lo) - 1).toFixed(1)}" height="${(160 - y(k)).toFixed(1)}"/>` : '').join('');
      g += `<line class="ml dash" x1="${x(obs)}" x2="${x(obs)}" y1="22" y2="160"/><text class="lab" x="${x(obs) - 5}" y="36" style="text-anchor:end">χ² ${f1(obs)}</text>` + axis(x, lo, hi, 160, 2);
      el.querySelector('svg').innerHTML = g;
      const k = res.filter(v => v >= obs - 1e-9).length;
      el.querySelector('#cp').innerHTML = res.length ? `${ui('chiBeyond')}${cl()}<b>${k}</b> / ${res.length}　→　${ui('pval')} ${k === 0 && res.length >= 1000 ? (JP() ? '＜' : '<') + ' <b class="acc">0.001</b>' : ap() + ' <b class="acc">' + (k / res.length).toFixed(3) + '</b>'}` : '';
    };
    let busy = false;
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (busy) return; busy = true; const k = +b.dataset.k;
      runner(once, k, Math.max(1, Math.ceil(k / 20)), () => { draw(); if (res.length >= 1000) done(); }); setTimeout(() => { busy = false; }, k > 1 ? 700 : 0); });
    draw();
  };

  const chiPdf = (x, k) => (k === 1 ? Math.exp(-x / 2) / Math.sqrt(2 * Math.PI * x) : k === 2 ? Math.exp(-x / 2) / 2 : x * Math.exp(-x / 2) / 4);
  WID.chicurve = (el, c, done) => {
    const keys = ['sunlem', 'w3i3', 'locso'], seen = new Set(); let cur = 'sunlem';
    el.innerHTML = `<div class="row">${keys.map(k => `<button class="btn" data-k="${k}">${ui(CT[k].name)}</button>`).join('')}</div><div class="scroll" id="cc"></div><svg viewBox="0 0 ${W} 200"></svg><p class="big" id="cv"></p>`;
    const draw = () => {
      const S = CT[cur], lo = 0, hi = 20, x = sc(lo, hi), ym = S.df === 1 ? .6 : S.df === 2 ? .5 : .2, y = v => 165 - Math.min(v, ym) / ym * 135;
      el.querySelector('#cc').innerHTML = ctHTML(S, (i, j, v) => `<td>${v}</td>`);
      let path = '', tail = `M${x(S.crit).toFixed(1)} 165`;
      for (let i = 0; i <= 200; i++) { const v = lo + (hi - lo) * i / 200 + (i === 0 ? .05 : 0), yy = y(chiPdf(v, S.df)).toFixed(1); path += `${i ? 'L' : 'M'}${x(v).toFixed(1)} ${yy}`; if (v >= S.crit) tail += `L${x(v).toFixed(1)} ${yy}`; }
      tail += `L${x(hi)} 165Z`;
      const xo = x(Math.min(S.x2, hi)), right = S.x2 > 15;
      const g = `<path d="${tail}" class="tail"/><path d="${path}" class="bell"/><text class="tk" x="${x(13)}" y="14">${svgT('chiCurve', { k: S.df })}</text>`
        + `<line class="ml" x1="${x(S.crit)}" x2="${x(S.crit)}" y1="40" y2="165" style="stroke:var(--ng)"/><text class="tk" x="${x(S.crit) + 4}" y="54" style="text-anchor:start;fill:var(--ng)">${svgT('crit5')} ${f1(S.crit, 2)}</text>`
        + `<line class="ml dash" x1="${xo}" x2="${xo}" y1="74" y2="165"/><text class="lab" x="${xo + (right ? -5 : 5)}" y="88" style="text-anchor:${right ? 'end' : 'start'}">χ² ${f1(S.x2)}</text>` + axis(x, lo, hi, 165, 2);
      el.querySelector('svg').innerHTML = g;
      const sig = S.x2 > S.crit;
      el.querySelector('#cv').innerHTML = `${ui('df')} <b>${S.df}</b>${cm()}χ² ${f1(S.x2)} ${sig ? (JP() ? '＞' : '>') : (JP() ? '＜' : '<')} ${f1(S.crit, 2)}　→　<b class="${sig ? 'acc' : ''}">${ui(sig ? 'sig' : 'notSig')}</b>`;
      el.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', b.dataset.k === cur));
    };
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { cur = b.dataset.k; seen.add(cur); draw(); if (seen.size >= 3) done(); });
    seen.add(cur); draw();
  };

  const WK = ['sun', 'cloud', 'rain'];
  const AG = loc => WK.map(w => D6.filter(d => d.loc === loc && !d.we && d.weather === w).map(d => d.p));
  const anovaOf = g => { const all = g.flat(), N = all.length, k = g.length, gm = mean(all), ms = g.map(mean);
    const ssb = g.reduce((s, v, i) => s + v.length * (ms[i] - gm) ** 2, 0), ssw = g.reduce((s, v, i) => s + v.reduce((a, t) => a + (t - ms[i]) ** 2, 0), 0);
    return { N, k, gm, ms, ssb, ssw, F: (ssb / (k - 1)) / (ssw / (N - k)) }; };
  const strips = (g, x, top, rowH, cls, r = 4) => g.map((v, gi) => { const st = {}; return v.map(t => { const k = Math.round(x(t) / (2 * r + 1)); st[k] = (st[k] || 0) + 1;
    return `<circle class="${cls(gi)}" cx="${x(t).toFixed(1)}" cy="${(top + gi * rowH + rowH - 12 - (st[k] - 1) * (r * 1.6)).toFixed(1)}" r="${r}"/>`; }).join(''); }).join('');

  WID.anova = (el, c, done) => {
    const g = AG('park'), A = anovaOf(g), seen = new Set(); let m = '';
    const lo = -35, hi = 25, x = sc(lo, hi, 70, W - 14), rowH = 64, top = 8, H = top + 3 * rowH + 44;
    el.innerHTML = `<div class="row"><button class="btn" data-m="b">${ui('between')}</button><button class="btn" data-m="w">${ui('within')}</button></div><svg viewBox="0 0 ${W} ${H}"></svg><div class="stat" id="as"></div>`;
    const draw = () => {
      let s = '';
      g.forEach((v, i) => { const yb = top + i * rowH + rowH - 4; s += `<line class="grid" x1="${x(lo)}" x2="${x(hi)}" y1="${yb}" y2="${yb}"/><text class="lab ink" x="4" y="${yb - 24}">${svgT(WK[i])}</text><text class="tk" x="4" y="${yb - 8}" style="text-anchor:start">n ＝ ${v.length}</text>`; });
      if (m === 'w') g.forEach((v, i) => { const yy = top + i * rowH + rowH - 12; s += v.map(t => `<line class="resid" x1="${x(t).toFixed(1)}" x2="${x(A.ms[i]).toFixed(1)}" y1="${yy}" y2="${yy}"/>`).join(''); });
      s += strips(g, x, top, rowH, () => (m === 'w' ? 'dot sm' : 'dot'));
      g.forEach((v, i) => { const y0 = top + i * rowH + 6, y1 = top + i * rowH + rowH - 4;
        s += `<line class="ml" x1="${x(A.ms[i])}" x2="${x(A.ms[i])}" y1="${y0}" y2="${y1}"/><text class="lab" x="${x(A.ms[i]) + 5}" y="${y0 + 10}" style="text-anchor:start">${f1(A.ms[i])}</text>`;
        if (m === 'b') s += `<line class="btw" x1="${x(A.gm)}" x2="${x(A.ms[i])}" y1="${y0 + 22}" y2="${y0 + 22}"/>`; });
      s += `<line class="mu" x1="${x(A.gm)}" x2="${x(A.gm)}" y1="${top}" y2="${top + 3 * rowH}"/><text class="tk" x="${x(A.gm)}" y="${H - 2}">${svgT('grandMean')} ${f1(A.gm)}</text>` + axis(x, lo, hi, top + 3 * rowH, 10);
      el.querySelector('svg').innerHTML = s;
      el.querySelector('#as').innerHTML = (seen.has('b') ? `<span>${ui('ssb')} <b>${f1(A.ssb, 0)}</b></span>` : '') + (seen.has('w') ? `<span>${ui('ssw')} <b>${f1(A.ssw, 0)}</b></span>` : '')
        + (seen.size >= 2 ? `<span>F${eq()}(${f1(A.ssb, 0)} ÷ 2) ÷ (${f1(A.ssw, 0)} ÷ ${A.N - 3}) ${ap()} <b class="acc">${f1(A.F)}</b></span>` : '');
      el.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === m));
    };
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { m = b.dataset.m; seen.add(m); draw(); if (seen.size >= 2) done(); });
    draw();
  };

  WID.fplay = (el, c, done) => {
    // three groups of 10 with fixed noise (each group: mean 0, SD 1) → F = 10 × d² ÷ s²
    const Z = [[-1.42, -0.9, -0.55, -0.31, -0.05, 0.12, 0.38, 0.71, 0.84, 1.18], [-1.6, -0.78, -0.47, -0.2, 0.02, 0.15, 0.33, 0.6, 0.85, 1.1], [-1.25, -1.0, -0.6, -0.12, 0.05, 0.22, 0.4, 0.55, 0.75, 1.0]]
      .map(v => { const m = mean(v), s = sdv(v); return v.map(t => (t - m) / s); });
    let d = 4, sd = 6; const got = { big: false, small: false };
    const lo = -30, hi = 30, x = sc(lo, hi, 40, W - 14), rowH = 50, top = 6, H = top + 3 * rowH + 28;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}"></svg><div class="sl2"><label>${ui('diffMeans')} <input type="range" min="0" max="10" step=".5" value="4" data-k="d"> <b id="vd"></b></label><label>${ui('spreadIn')} <input type="range" min="1" max="12" step=".5" value="6" data-k="s"> <b id="vs"></b></label></div><p class="big" id="fv"></p><div class="chips" id="fg"></div>`;
    const draw = () => {
      const g = Z.map((v, i) => v.map(t => (i - 1) * d + sd * t)), A = anovaOf(g);
      let s = '';
      g.forEach((v, i) => { const yb = top + i * rowH + rowH - 4; s += `<line class="grid" x1="${x(lo)}" x2="${x(hi)}" y1="${yb}" y2="${yb}"/><text class="lab ink" x="6" y="${yb - 12}">${'ABC'[i]}</text>`; });
      s += strips(g, x, top, rowH, () => 'dot', 4) + g.map((v, i) => `<line class="ml" x1="${x(A.ms[i])}" x2="${x(A.ms[i])}" y1="${top + i * rowH + 6}" y2="${top + i * rowH + rowH - 4}"/>`).join('') + axis(x, lo, hi, top + 3 * rowH, 10);
      el.querySelector('svg').innerHTML = s;
      el.querySelector('#vd').textContent = f1(d); el.querySelector('#vs').textContent = f1(sd);
      if (A.F > 10) got.big = true; if (A.F < 1) got.small = true;
      el.querySelector('#fv').innerHTML = `F ${ap()} <b class="acc">${A.F >= 100 ? f1(A.F, 0) : f1(A.F)}</b>`;
      el.querySelector('#fg').innerHTML = [['big', 'fBig'], ['small', 'fSmall']].map(([k, t]) => `<span class="chip ${got[k] ? 'done' : ''}">${got[k] ? '✓ ' : ''}${ui(t)}</span>`).join('');
      if (got.big && got.small) done();
    };
    el.querySelectorAll('input').forEach(r => r.oninput = () => { if (r.dataset.k === 'd') d = +r.value; else sd = +r.value; draw(); });
    draw();
  };

  WID.fshuffle = (el, c, done) => {
    const P6 = { park: { g: AG('park'), crit: 3.11, res: [] }, office: { g: AG('office'), crit: 3.09, res: [] } };
    Object.values(P6).forEach(o => { o.A = anovaOf(o.g); o.all = o.g.flat(); o.n = o.g.map(v => v.length); });
    let cur = 'park';
    el.innerHTML = `<div class="row"><button class="btn" data-p="park">${ui('parkWd')}</button><button class="btn" data-p="office">${ui('officeWd')}</button></div><div class="stat" id="fs"></div><div class="row">${[100, 1000].map(k => `<button class="btn ${k === 1000 ? 'acc' : ''}" data-k="${k}">${ui('shuffleN', { n: k })}</button>`).join('')}</div><svg viewBox="0 0 ${W} 190"></svg><p class="big" id="fp"></p>`;
    const once = () => { const o = P6[cur], v = shuffle([...o.all]); let i = 0; const g = o.n.map(k => { const s = v.slice(i, i + k); i += k; return s; }); o.res.push(anovaOf(g).F); };
    const draw = () => {
      const o = P6[cur], lo = 0, hi = 14, bw = .25, x = sc(lo, hi), cnt = counts(o.res, lo, hi, bw), mx = Math.max(5, ...cnt), y = k => 160 - k / mx * 132, F = o.A.F;
      el.querySelector('#fs').innerHTML = WK.map((w, i) => `<span>${ui(w)} <b>${f1(o.A.ms[i])}</b>${pl(ui('nDays', { n: o.n[i] }))}</span>`).join('') + `<span>F${eq()}<b class="acc">${f1(F, 2)}</b></span>`;
      let g = `<text class="tk" x="${x(7)}" y="14">${svgT('fDist')}</text>` + cnt.map((k, i) => k ? `<rect class="${lo + i * bw >= F - 1e-9 ? 'barn' : 'bar'}" x="${(x(lo + i * bw) + .5).toFixed(1)}" y="${y(k).toFixed(1)}" width="${Math.max(1, x(lo + bw) - x(lo) - 1).toFixed(1)}" height="${(160 - y(k)).toFixed(1)}"/>` : '').join('');
      g += `<line class="ml" x1="${x(o.crit)}" x2="${x(o.crit)}" y1="44" y2="160" style="stroke:var(--ng)"/><text class="tk" x="${x(o.crit) + 4}" y="56" style="text-anchor:start;fill:var(--ng)">${svgT('crit5')} ${f1(o.crit, 2)}</text>`;
      g += `<line class="ml dash" x1="${x(F)}" x2="${x(F)}" y1="66" y2="160"/><text class="lab" x="${x(F) + (F > 7 ? -5 : 5)}" y="80" style="text-anchor:${F > 7 ? 'end' : 'start'}">F ${f1(F, 2)}</text>` + axis(x, lo, hi, 160, 2);
      el.querySelector('svg').innerHTML = g;
      const k = o.res.filter(v => v >= F - 1e-9).length, r = o.res.length;
      el.querySelector('#fp').innerHTML = r ? `${ui('fBeyond')}${cl()}<b>${k}</b> / ${r}　→　${ui('pval')} ${k === 0 && r >= 1000 ? (JP() ? '＜' : '<') + ' <b class="acc">0.001</b>' : ap() + ' <b class="acc">' + (k / r).toFixed(3) + '</b>'}` : '';
      el.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('on', b.dataset.p === cur));
    };
    el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { cur = b.dataset.p; draw(); });
    let busy = false;
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (busy) return; busy = true; const k = +b.dataset.k;
      runner(once, k, Math.max(1, Math.ceil(k / 20)), () => { draw(); if (P6.park.res.length >= 1000 && P6.office.res.length >= 1000) done(); }); setTimeout(() => { busy = false; }, 700); });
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
        el.innerHTML = `<p class="q">${md(c.q)}</p>${c.fig ? FIG[c.fig]() : ''}<div class="opts">${c.o.map((o, j) => `<button data-j="${j}">${md(o)}</button>`).join('')}</div><div class="fb"></div>`;
        el.querySelectorAll('[data-j]').forEach(b => b.onclick = () => {
          const j = +b.dataset.j, op = c.a === -1, ok = op || j === c.a;
          el.querySelectorAll('[data-j]').forEach(x => x.classList.remove('sel', 'good', 'bad'));
          b.classList.add(op ? 'sel' : ok ? 'good' : 'bad');
          el.querySelector('.fb').innerHTML = (op ? '' : ok ? `<span class="ok">✓ ${ui('correct')}</span> ` : `<span class="ng">${ui('tryAgain')}</span> `) + md(c.fb[j] || '') + (ok && c.after ? `<p>${md(c.after)}</p>` : '');
          if (ok) done();
        });
      } else if (c.t === 'num') {
        let tries = 0;
        el.innerHTML = `<p class="q">${md(c.q)}</p>${c.fig ? FIG[c.fig]() : ''}<div class="row"><span class="pmw">${pmBtn()}<input class="in" inputmode="decimal" autocomplete="off"></span> ${md(c.u || '')} <button class="btn acc" data-c>${ui('check')}</button><button class="btn" data-h>${ui('hint')}</button></div><div class="fb"></div>`;
        const inp = el.querySelector('input'), fb = el.querySelector('.fb');
        const go = () => { const v = toNum(inp.value); if (isNaN(v)) { fb.innerHTML = `<span class="ng">${ui('numOnly')}</span>`; return; } tries++;
          if (Math.abs(v - c.a) <= c.tol + 1e-9 || (c.u === '%' && Math.abs(v) <= 1 && Math.abs(v * 100 - c.a) <= c.tol + 1e-9)) { fb.innerHTML = `<span class="ok">✓ ${ui('correct')}</span> ${md(c.e)}`; done(); return; }
          fb.innerHTML = `<span class="ng">${ui('tryAgain')}</span>` + (tries >= 2 ? ` <button class="btn" data-s>${ui('showAns')}</button>` : '');
          const sa = fb.querySelector('[data-s]'); if (sa) sa.onclick = () => { fb.innerHTML = `<b>${neg(c.a)} ${md(c.u || '')}</b>　${md(c.e)}`; done(); }; };
        el.querySelector('[data-c]').onclick = go; enterKey(inp, go); pmBind(el);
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
