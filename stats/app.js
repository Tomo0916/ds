/* キッチンカーで学ぶ統計学 — interactive lessons.
 * Text: stats/i18n/<lang>.json (easy.json is the source; {漢字|よみ} = furigana).
 * Data: the same 365-day past data as the kitchen car game (KC.pastRows()).
 * Progress is stored per question, independent of the language. */
(function () {
  const { rb, plain, esc, fill, detect, loadAll, langSelect, apply, fillText } = window.AI;
  const PKEY = 'ds-stats-progress-v1';
  let lang = detect(), U = {}, T = null;
  const $ = (s, r) => (r || document).querySelector(s);
  const md = s => rb(s).replace(/\*\*(.+?)\*\*/g, '<span class="term">$1</span>').replace(/&lt;br&gt;/g, '<br>');
  const ui = (k, v) => md(fill(T.ui[k] ?? k, v));
  const prog = { get() { try { return JSON.parse(localStorage.getItem(PKEY)) || {}; } catch (e) { return {}; } },
    set(p) { try { localStorage.setItem(PKEY, JSON.stringify(p)); } catch (e) {} } };
  const f1 = (x, d = 1) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d).replace('-', '−');

  /* ---------- data ---------- */
  const COLS = ['day','month','weekday','location','forecast_weather','forecast_temp','weather','temp','event','item','price','prepared','sold','sold_out','waste','revenue','food_cost','rent','reputation','memo','forecast_pop'];
  const ROWS = KC.pastRows().map(r => Object.fromEntries(COLS.map((c, i) => [c, r[i]])));
  const DAYS = [];
  ROWS.forEach(r => {
    let d = DAYS[r.day - 1];
    if (!d) d = DAYS[r.day - 1] = { day: r.day, weekday: r.weekday, loc: r.location, we: r.weekday === 'Sat' || r.weekday === 'Sun', weather: r.weather, temp: +r.temp, event: r.event, rev: 0, food: 0, rent: +r.rent };
    d.rev += +r.revenue; d.food += +r.food_cost;
  });
  DAYS.forEach(d => { d.p = (d.rev - d.food - d.rent) / 1000; d.dt = d.we ? 'weekend' : 'weekday'; });
  const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  const sd = a => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
  const quant = (a, q) => { const s = [...a].sort((x, y) => x - y), i = (s.length - 1) * q, lo = Math.floor(i); return s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo); };
  const median = a => quant(a, .5);
  const pick = (loc, dt) => DAYS.filter(d => (loc === 'all' || d.loc === loc) && (dt === 'all' || d.dt === dt)).map(d => d.p);
  const erf = x => { const t = 1 / (1 + .3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
  const ncdf = z => .5 * (1 + erf(z / Math.SQRT2));
  const LOCS = ['office', 'campus', 'park'];
  const opt = (vals, cur) => vals.map(v => `<option value="${v}"${v === cur ? ' selected' : ''}>${plain(T.ui[v] ?? v)}</option>`).join('');

  /* ---------- small SVG helpers ---------- */
  const W = 640;
  const axis = (x, lo, hi, y, step, h) => { let s = `<line x1="${x(lo)}" y1="${y}" x2="${x(hi)}" y2="${y}" stroke="currentColor" opacity=".6"/>`;
    for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) s += `<line x1="${x(v)}" y1="${y}" x2="${x(v)}" y2="${y + 5}" stroke="currentColor" opacity=".6"/><text x="${x(v)}" y="${y + 19}" font-size="12" text-anchor="middle">${String(v).replace('-', '−')}</text>`;
    return s; };
  const scale = (lo, hi, a = 40, b = W - 20) => v => a + (v - lo) / (hi - lo) * (b - a);
  const jit = i => ((i * 7919) % 97) / 97 - .5;

  /* ---------- widgets ---------- */
  const WID = {};

  WID.table = el => {
    let mode = 'item';
    const draw = () => {
      let h;
      if (mode === 'item') {
        const cs = ['day','weekday','location','weather','temp','item','price','prepared','sold','revenue','food_cost','rent'];
        h = `<table class="t mono"><tr>${cs.map(c => `<th>${c}</th>`).join('')}</tr>` + ROWS.slice(0, 9).map(r => `<tr>${cs.map(c => `<td>${esc(r[c])}</td>`).join('')}</tr>`).join('') + `<tr><td colspan="${cs.length}">…</td></tr></table>`;
      } else {
        h = `<table class="t mono"><tr><th>day</th><th>weekday</th><th>location</th><th>weather</th><th>temp</th><th>revenue</th><th>food_cost</th><th>rent</th><th>${plain(T.ui.profit)}</th></tr>` + DAYS.slice(0, 3).map(d => `<tr><td>${d.day}</td><td>${d.weekday}</td><td>${d.loc}</td><td>${d.weather}</td><td>${d.temp}</td><td>${d.rev}</td><td>${d.food}</td><td>${d.rent}</td><td><b>${f1(d.p, 2)}</b></td></tr>`).join('') + `<tr><td colspan="9">…</td></tr></table>`;
      }
      el.innerHTML = `<div class="ctrl"><button class="btn ${mode === 'item' ? 'on' : ''}" data-m="item">${ui('perItem')}</button><button class="btn ${mode === 'day' ? 'on' : ''}" data-m="day">${ui('perDay')}</button><span>${ui('rows', { n: mode === 'item' ? ROWS.length : DAYS.length })}</span></div><div class="scroll">${h}</div>`;
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; draw(); });
    };
    draw();
  };

  WID.colquiz = el => {
    const Q = [['weekday','qual','morning'],['location','qual','morning'],['forecast_pop','quant','morning'],['price','quant','morning'],['event','qual','morning'],['weather','qual','evening'],['temp','quant','evening'],['sold','quant','evening']];
    const st = Q.map(() => [null, null]);
    const draw = () => {
      let ok = 0;
      el.innerHTML = `<div class="cq">` + Q.map((q, i) => {
        const done = st[i][0] && st[i][1], right = done && st[i][0] === q[1] && st[i][1] === q[2]; if (right) ok++;
        const b = (k, v) => `<button class="btn ${st[i][k] === v ? 'on' : ''}" data-i="${i}" data-k="${k}" data-v="${v}">${ui(v)}</button>`;
        return `<span class="mono"><b>${q[0]}</b></span><span class="pair">${b(0, 'qual')}${b(0, 'quant')}</span><span class="pair">${b(1, 'morning')}${b(1, 'evening')}</span><span>${done ? (right ? '<span class="ok">✓</span>' : '<span class="ng">✗</span>') : ''}</span>`;
      }).join('') + `</div><p class="stat">${ui('score', { a: ok, b: Q.length })}</p>`;
      el.querySelectorAll('[data-i]').forEach(x => x.onclick = () => { st[+x.dataset.i][+x.dataset.k] = x.dataset.v; draw(); });
    };
    draw();
  };

  WID.meanmed = el => {
    const v = [18, 8, 18, 13, 38]; let ev = false;
    const draw = () => {
      const a = ev ? [...v, 60] : v, m = mean(a), md2 = median(a), x = scale(-20, 70);
      let dots = '', seen = {};
      a.forEach((t, i) => { const k = Math.round(t); seen[k] = (seen[k] || 0) + 1; dots += `<circle cx="${x(t)}" cy="${86 - (seen[k] - 1) * 16}" r="7" fill="${i === 5 ? 'var(--acc)' : 'currentColor'}"/>`; });
      el.querySelector('svg').innerHTML = axis(x, -20, 70, 100, 10) + dots +
        `<line x1="${x(m)}" y1="22" x2="${x(m)}" y2="100" stroke="var(--acc)" stroke-width="3"/><text x="${x(m) + 5}" y="20" font-size="13" fill="var(--acc)" style="fill:var(--acc)" font-weight="700">${plain(T.ui.mean)} ${f1(m)}</text>` +
        `<line x1="${x(md2)}" y1="40" x2="${x(md2)}" y2="100" stroke="var(--blue)" stroke-width="3" stroke-dasharray="6 4"/><text x="${x(md2) - 5}" y="38" font-size="13" text-anchor="end" style="fill:var(--blue)" font-weight="700">${plain(T.ui.median)} ${f1(md2)}</text>`;
      el.querySelector('.stat').innerHTML = `<span>${ui('mean')} <b>${f1(m)}</b></span><span>${ui('median')} <b>${f1(md2)}</b></span><span>n = ${a.length}</span>`;
    };
    el.innerHTML = `<svg viewBox="0 0 ${W} 125" width="100%"></svg><div class="stat"></div>` + v.map((t, i) => `<div class="sl"><span>${i + 1}</span><input type="range" min="-20" max="60" value="${t}" data-i="${i}"><span class="mono" id="sv${i}">${t}</span></div>`).join('') + `<div class="ctrl"><button class="btn" id="evb"></button></div>`;
    const eb = el.querySelector('#evb'); const setB = () => { eb.innerHTML = ui(ev ? 'removeEvent' : 'addEvent'); eb.classList.toggle('acc', !ev); };
    el.querySelectorAll('input[type=range]').forEach(r => r.oninput = () => { v[+r.dataset.i] = +r.value; el.querySelector('#sv' + r.dataset.i).textContent = r.value; draw(); });
    eb.onclick = () => { ev = !ev; setB(); draw(); };
    setB(); draw();
  };

  const strip = (groups, lo, hi, band) => {
    const x = scale(lo, hi, 110), H = 60;
    let s = `<svg viewBox="0 0 ${W} ${groups.length * H + 40}" width="100%">`;
    groups.forEach((g, gi) => {
      const y0 = 20 + gi * H + H / 2, m = mean(g.v), s2 = sd(g.v);
      if (band) s += `<rect x="${x(m - s2)}" y="${y0 - 22}" width="${x(m + s2) - x(m - s2)}" height="44" fill="var(--acc)" opacity=".12"/>`;
      s += `<text x="0" y="${y0 + 4}" font-size="13">${esc(g.label)}</text>`;
      g.v.forEach((p, i) => s += `<circle cx="${x(p)}" cy="${y0 + jit(i) * 30}" r="3.2" fill="currentColor" opacity=".55"/>`);
      s += `<line x1="${x(m)}" y1="${y0 - 24}" x2="${x(m)}" y2="${y0 + 24}" stroke="var(--acc)" stroke-width="3"/>`;
      if (!band) s += `<line x1="${x(median(g.v))}" y1="${y0 - 24}" x2="${x(median(g.v))}" y2="${y0 + 24}" stroke="var(--blue)" stroke-width="3" stroke-dasharray="5 3"/>`;
    });
    return s + axis(x, lo, hi, groups.length * H + 20, 10) + `<line x1="${x(0)}" y1="10" x2="${x(0)}" y2="${groups.length * H + 20}" stroke="currentColor" stroke-dasharray="2 4" opacity=".5"/></svg>`;
  };
  const lab = (loc, dt) => `${plain(T.ui[loc])}・${plain(T.ui[dt])}`;

  WID.groupstats = el => {
    let loc = 'office', dt = 'weekday';
    const draw = () => {
      const v = pick(loc, dt);
      el.innerHTML = `<div class="ctrl"><select data-k="loc">${opt(['all', ...LOCS], loc)}</select><select data-k="dt">${opt(['all', 'weekday', 'weekend'], dt)}</select></div>` +
        strip([{ label: '', v }], -35, 60) +
        `<div class="stat"><span>${ui('days')} <b>${v.length}</b></span><span style="color:var(--acc)">${ui('mean')} <b>${f1(mean(v))}</b></span><span style="color:var(--blue)">${ui('median')} <b>${f1(median(v))}</b></span><span>(${ui('profit')})</span></div>`;
      el.querySelectorAll('select').forEach(s => s.onchange = () => { if (s.dataset.k === 'loc') loc = s.value; else dt = s.value; draw(); });
    };
    draw();
  };

  WID.spread = el => {
    let a = ['office', 'weekday'], b = ['campus', 'weekend'];
    const draw = () => {
      const gs = [a, b].map(g => ({ label: lab(g[0], g[1]), v: pick(g[0], g[1]) }));
      const sel = (g, n) => `<select data-g="${n}" data-k="0">${opt(LOCS, g[0])}</select><select data-g="${n}" data-k="1">${opt(['weekday', 'weekend'], g[1])}</select>`;
      el.innerHTML = `<div class="ctrl">A ${sel(a, 0)}　B ${sel(b, 1)}</div>` + strip(gs, -35, 60, true) +
        `<div class="stat">${gs.map((g, i) => `<span>${'AB'[i]}：${ui('mean')} <b>${f1(mean(g.v))}</b>　${ui('sd')} <b>${f1(sd(g.v))}</b></span>`).join('')}</div><p class="hintx">${ui('spreadNote')}</p>`;
      el.querySelectorAll('select').forEach(s => s.onchange = () => { (s.dataset.g === '0' ? a : b)[+s.dataset.k] = s.value; draw(); });
    };
    draw();
  };

  WID.devtable = el => {
    const v = [18, 8, 18, 13, 38], m = 19;
    el.innerHTML = `<div class="scroll"><table class="t devt"><tr><th>${ui('value')} x</th><th>${ui('dev')} x − ${m}</th><th>${ui('dev2')}</th></tr>` +
      v.map((x, i) => `<tr><td>${x}</td><td><input inputmode="decimal" data-i="${i}" data-k="d"></td><td><input inputmode="decimal" data-i="${i}" data-k="s"></td></tr>`).join('') +
      `<tr><th>${ui('total')}</th><td id="sd0"></td><td id="ss0"></td></tr></table></div><svg viewBox="0 0 ${W} 150" width="100%"></svg><div class="stat" id="dres"></div>`;
    const x = scale(-15, 25, 60), bars = el.querySelector('svg');
    bars.innerHTML = `<line x1="${x(0)}" y1="5" x2="${x(0)}" y2="125" stroke="var(--acc)" stroke-width="2"/><text x="${x(0)}" y="142" text-anchor="middle" font-size="12" style="fill:var(--acc)">${plain(T.ui.mean)} 19</text>` +
      v.map((t, i) => `<rect x="${Math.min(x(0), x(t - m))}" y="${10 + i * 23}" width="${Math.abs(x(t - m) - x(0))}" height="16" fill="currentColor" opacity=".35"/><text x="${x(t - m) + (t - m >= 0 ? 6 : -6)}" y="${23 + i * 23}" font-size="12" text-anchor="${t - m >= 0 ? 'start' : 'end'}">${t}</text>`).join('');
    const num = s => parseFloat(String(s).replace(/[−ー－]/g, '-').replace(/[^\d.\-]/g, ''));
    const check = () => {
      let all = true, sd2 = 0, ss = 0;
      el.querySelectorAll('input').forEach(inp => {
        const i = +inp.dataset.i, want = inp.dataset.k === 'd' ? v[i] - m : (v[i] - m) ** 2, got = num(inp.value);
        inp.classList.toggle('good', got === want); inp.classList.toggle('bad', inp.value !== '' && got !== want);
        if (got !== want) all = false;
      });
      if (all) { v.forEach(t => { sd2 += t - m; ss += (t - m) ** 2; }); }
      el.querySelector('#sd0').textContent = all ? sd2 : ''; el.querySelector('#ss0').textContent = all ? ss : '';
      el.querySelector('#dres').innerHTML = all ? `<span class="ok">✓</span><span>${ui('var')} = 520 ÷ 4 = <b>130</b></span><span>${ui('sd')} = √130 ≒ <b>11.4</b></span>` : '';
    };
    el.querySelectorAll('input').forEach(i => i.oninput = check);
  };

  WID.boxplot = el => {
    const gs = []; LOCS.forEach(l => ['weekday', 'weekend'].forEach(d => gs.push({ l, d, v: pick(l, d) })));
    const y = v => 20 + (60 - v) / 95 * 240, bw = 60;
    let s = `<svg viewBox="0 0 ${W} 310" width="100%">`;
    for (let t = -30; t <= 60; t += 10) s += `<line x1="50" x2="${W - 10}" y1="${y(t)}" y2="${y(t)}" stroke="currentColor" opacity="${t === 0 ? .5 : .1}"/><text x="44" y="${y(t) + 4}" font-size="12" text-anchor="end">${String(t).replace('-', '−')}</text>`;
    gs.forEach((g, i) => {
      const cx = 105 + i * 95, q1 = quant(g.v, .25), q2 = quant(g.v, .5), q3 = quant(g.v, .75), iq = q3 - q1;
      const lo = Math.min(...g.v.filter(t => t >= q1 - 1.5 * iq)), hi = Math.max(...g.v.filter(t => t <= q3 + 1.5 * iq));
      s += `<g class="bx" data-i="${i}" style="cursor:pointer"><line x1="${cx}" x2="${cx}" y1="${y(hi)}" y2="${y(lo)}" stroke="currentColor"/><rect x="${cx - bw / 2}" y="${y(q3)}" width="${bw}" height="${y(q1) - y(q3)}" fill="${g.d === 'weekend' ? 'var(--accsoft)' : 'var(--soft)'}" stroke="currentColor" stroke-width="1.5"/><line x1="${cx - bw / 2}" x2="${cx + bw / 2}" y1="${y(q2)}" y2="${y(q2)}" stroke="currentColor" stroke-width="3"/>` +
        g.v.filter(t => t < lo || t > hi).map(t => `<circle cx="${cx}" cy="${y(t)}" r="3" fill="none" stroke="currentColor"/>`).join('') +
        `<text x="${cx}" y="295" font-size="12" text-anchor="middle">${esc(plain(T.ui[g.l]))}</text><text x="${cx}" y="308" font-size="11" text-anchor="middle" opacity=".7">${esc(plain(T.ui[g.d]))}</text></g>`;
      g.q = [Math.min(...g.v), q1, q2, q3, Math.max(...g.v)];
    });
    el.innerHTML = s + `</svg><div class="stat" id="bxs"></div>`;
    const show = i => { const g = gs[i]; el.querySelector('#bxs').innerHTML = `<b style="font-size:16px">${lab(g.l, g.d)}</b>` + ['min', 'q1', 'median', 'q3', 'max'].map((k, j) => `<span>${ui(k)} <b>${f1(g.q[j])}</b></span>`).join('') + `<span>${ui('iqr')} <b>${f1(Math.round(g.q[3] * 10) / 10 - Math.round(g.q[1] * 10) / 10)}</b></span>`; };
    el.querySelectorAll('.bx').forEach(b => { b.onmouseenter = b.onclick = () => show(+b.dataset.i); });
    show(0);
  };

  WID.pivot = el => {
    let r = 'location', c = 'dayType', m = 'avgProfit', view = 'table';
    const key = { location: d => d.loc, dayType: d => d.dt, weather: d => d.weather, none: () => 'all' };
    const vals = { location: LOCS, dayType: ['weekday', 'weekend'], weather: ['sun', 'cloud', 'rain'], none: ['all'] };
    const calc = ds => !ds.length ? null : m === 'count' ? ds.length : m === 'lossRate' ? ds.filter(d => d.p < 0).length / ds.length * 100 : mean(ds.map(d => d.p));
    const draw = () => {
      const rv = vals[r], cv = vals[c], cell = (a, b) => DAYS.filter(d => key[r](d) === a && key[c](d) === b);
      let body = '';
      if (view === 'table') {
        const all = []; rv.forEach(a => cv.forEach(b => { const v = calc(cell(a, b)); if (v != null) all.push(v); }));
        const mx = Math.max(...all.map(Math.abs)) || 1;
        body = `<div class="scroll"><table class="t"><tr><th></th>${cv.map(b => `<th>${ui(b)}</th>`).join('')}</tr>` + rv.map(a => `<tr><th>${ui(a)}</th>` + cv.map(b => {
          const ds = cell(a, b), v = calc(ds);
          if (v == null) return '<td>—</td>';
          const col = m === 'count' ? '' : `background:color-mix(in srgb, ${(m === 'avgProfit' ? v >= 0 : v < 50) ? '#16a34a' : '#ea580c'} ${Math.round(Math.abs(m === 'lossRate' ? v - 50 : v) / (m === 'lossRate' ? 50 : mx) * 45)}%, transparent)`;
          return `<td style="${col}"><b>${m === 'count' ? v : f1(v)}</b>${m === 'count' ? '' : `<br><small>${ui('nDays', { n: ds.length })}</small>`}</td>`;
        }).join('') + '</tr>').join('') + '</table></div>';
      } else {
        const data = rv.map(a => cv.map(b => calc(cell(a, b)) ?? 0)), flat = data.flat(), lo = Math.min(0, ...flat), hi = Math.max(0, ...flat);
        const y = v => 20 + (hi - v) / (hi - lo || 1) * 200, gw = (W - 60) / rv.length, bw = Math.min(50, (gw - 20) / cv.length);
        const cols = ['var(--sub)', 'var(--acc)', 'var(--blue)'];
        body = `<svg viewBox="0 0 ${W} 270" width="100%"><line x1="40" x2="${W - 10}" y1="${y(0)}" y2="${y(0)}" stroke="currentColor"/>` + data.map((row, i) => row.map((v, j) => {
          const x0 = 50 + i * gw + (gw - bw * cv.length) / 2 + j * bw;
          return `<rect x="${x0}" y="${Math.min(y(v), y(0))}" width="${bw - 4}" height="${Math.abs(y(v) - y(0))}" style="fill:${cols[j % 3]}"/><text x="${x0 + bw / 2 - 2}" y="${v >= 0 ? y(v) - 4 : y(v) + 14}" font-size="11" text-anchor="middle">${m === 'count' ? v : f1(v)}</text>`;
        }).join('') + `<text x="${50 + i * gw + gw / 2}" y="250" font-size="13" text-anchor="middle">${esc(plain(T.ui[rv[i]]))}</text>`).join('') + `</svg><div class="ctrl">${cv.map((b, j) => `<span><span style="display:inline-block;width:12px;height:12px;background:${cols[j % 3]}"></span> ${ui(b)}</span>`).join('')}</div>`;
      }
      el.innerHTML = `<div class="ctrl"><label>${ui('rowVar')} <select data-k="r">${opt(['location', 'dayType', 'weather'], r)}</select></label><label>${ui('colVar')} <select data-k="c">${opt(['dayType', 'location', 'weather', 'none'].filter(x => x !== r), c)}</select></label><label>${ui('metric')} <select data-k="m">${opt(['avgProfit', 'count', 'lossRate'], m)}</select></label><button class="btn" id="pv">${ui(view === 'table' ? 'graph' : 'table')}</button></div>` + body;
      el.querySelectorAll('select').forEach(s => s.onchange = () => { if (s.dataset.k === 'r') { r = s.value; if (c === r) c = 'none'; } if (s.dataset.k === 'c') c = s.value; if (s.dataset.k === 'm') m = s.value; draw(); });
      el.querySelector('#pv').onclick = () => { view = view === 'table' ? 'graph' : 'table'; draw(); };
    };
    draw();
  };

  const GROUPS = ['all', ...LOCS.flatMap(l => [l + '|weekday', l + '|weekend'])];
  const gLabel = g => g === 'all' ? plain(T.ui.all) : lab(...g.split('|'));
  const gVals = g => g === 'all' ? pick('all', 'all') : pick(...g.split('|'));

  WID.hist = el => {
    let g = 'all', bw = 5, norm = false;
    const draw = () => {
      const v = gVals(g), m = mean(v), s = sd(v), lo = -35, hi = 60, nb = Math.ceil((hi - lo) / bw), cnt = Array(nb).fill(0);
      v.forEach(t => cnt[Math.min(nb - 1, Math.max(0, Math.floor((t - lo) / bw)))]++);
      const x = scale(lo, hi), mx = Math.max(...cnt, norm ? v.length * bw / (s * Math.sqrt(2 * Math.PI)) : 0), y = c => 190 - c / mx * 170;
      let svg = `<svg viewBox="0 0 ${W} 225" width="100%">`;
      if (norm) [[2, .08], [1, .14]].forEach(([k, o]) => svg += `<rect x="${x(Math.max(lo, m - k * s))}" y="10" width="${x(Math.min(hi, m + k * s)) - x(Math.max(lo, m - k * s))}" height="180" style="fill:var(--blue)" opacity="${o}"/>`);
      cnt.forEach((c, i) => svg += `<rect x="${x(lo + i * bw) + 1}" y="${y(c)}" width="${x(lo + bw) - x(lo) - 2}" height="${190 - y(c)}" style="fill:var(--sub)" opacity=".55"/>`);
      if (norm) { let d = ''; for (let t = lo; t <= hi; t += .5) d += (d ? 'L' : 'M') + x(t) + ' ' + y(v.length * bw * Math.exp(-((t - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI))); svg += `<path d="${d}" fill="none" stroke="var(--acc)" stroke-width="3"/>`; }
      svg += axis(x, lo, hi, 190, 10) + '</svg>';
      const w1 = v.filter(t => Math.abs(t - m) < s).length, w2 = v.filter(t => Math.abs(t - m) < 2 * s).length;
      el.innerHTML = `<div class="ctrl"><label>${ui('group')} <select id="hg">${GROUPS.map(k => `<option value="${k}"${k === g ? ' selected' : ''}>${esc(gLabel(k))}</option>`).join('')}</select></label><label>${ui('bins')} <input type="range" min="2" max="10" value="${bw}" id="hb"> <b>${bw}</b></label><button class="btn ${norm ? 'on' : ''}" id="hn">${ui('normal')}</button></div>${svg}` +
        `<div class="stat"><span>n <b>${v.length}</b></span><span>${ui('mean')} <b>${f1(m)}</b></span><span>${ui('sd')} <b>${f1(s)}</b></span></div>` +
        (norm ? `<div class="scroll"><table class="t" style="margin-top:8px"><tr><th></th><th>${ui('actual')}</th><th>${ui('theory')}</th></tr><tr><th>${ui('within1')}</th><td><b>${Math.round(w1 / v.length * 100)}%</b>（${w1}/${v.length}）</td><td>68%</td></tr><tr><th>${ui('within2')}</th><td><b>${Math.round(w2 / v.length * 100)}%</b>（${w2}/${v.length}）</td><td>95%</td></tr></table></div>` : '');
      el.querySelector('#hg').onchange = e => { g = e.target.value; draw(); };
      el.querySelector('#hb').oninput = e => { bw = +e.target.value; draw(); };
      el.querySelector('#hn').onclick = () => { norm = !norm; draw(); };
    };
    draw();
  };

  WID.zcalc = el => {
    const v = pick('office', 'weekday'), m = mean(v), s = sd(v); let xv = 0;
    const draw = () => {
      const z = (xv - m) / s, p = ncdf(z), act = v.filter(t => t < xv).length;
      const x = scale(-25, 55), y = t => 150 - Math.exp(-((t - m) ** 2) / (2 * s * s)) * 130;
      let d = '', fillp = `M${x(-25)} 150`;
      for (let t = -25; t <= 55; t += .5) { d += (d ? 'L' : 'M') + x(t) + ' ' + y(t); if (t <= xv) fillp += `L${x(t)} ${y(t)}`; }
      fillp += `L${x(Math.min(xv, 55))} 150Z`;
      el.querySelector('svg').innerHTML = `<path d="${fillp}" style="fill:var(--acc)" opacity=".3"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="2"/><line x1="${x(m)}" x2="${x(m)}" y1="15" y2="150" stroke="currentColor" stroke-dasharray="4 4" opacity=".6"/><line x1="${x(xv)}" x2="${x(xv)}" y1="10" y2="150" stroke="var(--acc)" stroke-width="3"/>` + axis(x, -25, 55, 150, 10);
      el.querySelector('.stat').innerHTML = `<span>x = <b>${String(xv).replace('-', '−')}</b></span><span>z = (${String(xv).replace('-', '−')} − ${f1(m)}) ÷ ${f1(s)} ≒ <b>${f1(z, 2)}</b></span><span>${ui('below')}：${ui('theory')} <b>${f1(p * 100)}%</b> ／ ${ui('actual')} <b>${f1(act / v.length * 100)}%</b>（${act}/${v.length}）</span>`;
    };
    el.innerHTML = `<p class="hintx">${ui('mean')} ${f1(m)}、${ui('sd')} ${f1(s)}（n = ${v.length}）</p><div class="ctrl"><label>${ui('zLabel')} <input type="range" min="-20" max="50" value="0" id="zx" style="width:260px"></label></div><svg viewBox="0 0 ${W} 180" width="100%"></svg><div class="stat"></div>`;
    el.querySelector('#zx').oninput = e => { xv = +e.target.value; draw(); };
    draw();
  };

  /* ---------- blocks ---------- */
  function renderLesson(n) {
    const L = T.lessons[n - 1], P = prog.get(), done = P[n] || {};
    let sec = 0, h = `<p class="kick">${ui('lesson', { n })}</p><h1>${md(L.title)}</h1><div class="goal"><b>${ui('goal')}</b>${md(L.goal)}</div>`;
    L.blocks.forEach((b, bi) => {
      if (b.t === 'h') h += `<div class="sec"><span class="no">${++sec}</span><h2>${md(b.x)}</h2></div>`;
      else if (b.t === 'p') h += `<p>${md(b.x)}</p>`;
      else if (b.t === 'def') h += `<dl class="def">${b.x.map(([a, c]) => `<dt>${md(a)}</dt><dd>${md(c)}</dd>`).join('')}</dl>`;
      else if (b.t === 'f') h += `<div class="fbox"><div class="cap">${md(b.cap)}</div>${md(b.f)}${b.sub ? `<div class="sub">${md(b.sub)}</div>` : ''}</div>`;
      else if (b.t === 'note') h += `<div class="note ${b.k}">${md(b.x)}</div>`;
      else if (b.t === 'w') h += `<div class="wid"><p class="wt">▶ ${ui('try')}${b.title ? '：' + md(b.title) : ''}</p><div data-w="${b.id}"></div></div>`;
      else if (b.t === 'ex') h += `<div class="ex" data-ex="${bi}"><span class="tag">${ui('example')}</span><p>${md(b.q)}</p><div class="steps"></div><div class="ctrl"><button class="btn acc" data-s="1">${ui('showStep')}</button><button class="btn" data-s="all">${ui('showAll')}</button></div><div class="ans" hidden><b>${ui('answer')}</b>　${md(b.a)}</div></div>`;
      else if (b.t === 'pr') {
        const ok = b.qs.filter((q, i) => done[i]).length;
        h += `<div class="sec"><span class="no">✎</span><h2>${ui('practice')}</h2></div><p class="hintx" id="pc">${ui('done', { a: ok, b: b.qs.length })}</p>` + b.qs.map((q, i) => `<div class="q ${done[i] ? 'done' : ''}" data-q="${i}"><p><span class="qn">Q${i + 1}</span>${md(q.q)}</p>` +
          (q.k === 'num' ? `<div class="ctrl"><input type="text" inputmode="decimal"> ${md(q.u || '')}<button class="btn acc" data-c>${ui('check')}</button><button class="btn" data-h>${ui('hint')}</button></div>` :
            `<div class="opts">${q.o.map((o, j) => `<button data-o="${j}">${md(o)}</button>`).join('')}</div>`) +
          `<div class="fb"></div><div class="hintx" data-ht hidden>💡 ${md(q.h || '')}</div></div>`).join('');
      }
      else if (b.t === 'sum') h += `<div class="card sum"><b>${ui('summary')}</b><ul>${b.x.map(x => `<li>${md(x)}</li>`).join('')}</ul></div>`;
    });
    h += `<div class="nav">${n > 1 ? `<a class="btn" href="#${n - 1}">← ${ui('prev')}</a>` : '<span></span>'}<a class="btn" href="#">${ui('home')}</a>${n < T.lessons.length ? `<a class="btn acc" href="#${n + 1}">${ui('next')} →</a>` : '<span></span>'}</div>`;
    const main = $('#main'); main.innerHTML = h;
    main.querySelectorAll('[data-w]').forEach(el => WID[el.dataset.w] && WID[el.dataset.w](el));
    main.querySelectorAll('[data-ex]').forEach(el => {
      const b = L.blocks[+el.dataset.ex]; let k = 0;
      const show = all => { k = all ? b.steps.length : Math.min(b.steps.length, k + 1);
        el.querySelector('.steps').innerHTML = b.steps.slice(0, k).map(([a, c]) => `<div class="step"><b>${md(a)}</b><span>${md(c)}</span></div>`).join('');
        if (k >= b.steps.length) { el.querySelector('.ans').hidden = false; el.querySelector('.ctrl').hidden = true; } };
      el.querySelector('[data-s="1"]').onclick = () => show(false); el.querySelector('[data-s="all"]').onclick = () => show(true);
    });
    const pr = L.blocks.find(b => b.t === 'pr');
    const mark = (i, ok, el, msg) => {
      el.querySelector('.fb').innerHTML = (ok ? `<span class="ok">✓ ${ui('correct')}</span> ` : `<span class="ng">${ui('wrong')}</span>`) + (ok ? md(msg) : '');
      if (ok) { const P2 = prog.get(); P2[n] = P2[n] || {}; P2[n][i] = true; prog.set(P2); el.classList.add('done');
        $('#pc').innerHTML = ui('done', { a: Object.keys(P2[n]).length, b: pr.qs.length }); }
    };
    main.querySelectorAll('[data-q]').forEach(el => {
      const i = +el.dataset.q, q = pr.qs[i];
      if (q.k === 'num') {
        const inp = el.querySelector('input'), go = () => { const v = parseFloat(inp.value.replace(/[−ー－]/g, '-').replace(/[^\d.\-]/g, '')); mark(i, !isNaN(v) && Math.abs(v - q.a) <= q.tol + 1e-9, el, q.e); };
        el.querySelector('[data-c]').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
        el.querySelector('[data-h]').onclick = () => { el.querySelector('[data-ht]').hidden = false; };
      } else el.querySelectorAll('[data-o]').forEach(bt => bt.onclick = () => {
        const ok = +bt.dataset.o === q.a; el.querySelectorAll('[data-o]').forEach(x => x.classList.remove('sel-ok', 'sel-ng'));
        bt.classList.add(ok ? 'sel-ok' : 'sel-ng'); mark(i, ok, el, q.e); });
    });
  }

  function renderHub() {
    const P = prog.get();
    $('#main').innerHTML = `<p class="kick">KITCHEN CAR × STATISTICS</p><h1>${ui('title')}</h1><p>${ui('lead')}</p><div class="lessons">` + T.lessons.map((L, i) => {
      const pr = L.blocks.find(b => b.t === 'pr'), k = Object.keys(P[i + 1] || {}).length;
      return `<a class="lesson" href="#${i + 1}"><span class="n">${ui('lesson', { n: i + 1 })}</span><span><span class="tt">${md(L.title)}</span><br><small class="hintx">${md(L.goal)}</small></span><span><span class="bar"><i style="width:${k / pr.qs.length * 100}%"></i></span><small class="hintx">${k}/${pr.qs.length}</small></span></a>`;
    }).join('') + '</div>';
  }

  function route() {
    const n = parseInt(location.hash.slice(1));
    if (n >= 1 && n <= T.lessons.length) renderLesson(n); else renderHub();
    window.scrollTo(0, 0);
  }

  async function render() {
    const [A, D] = await loadAll(['../assets/i18n', 'i18n'], lang);
    U = A.ui; T = D; apply(lang); fillText(U);
    document.title = plain(T.ui.title);
    $('#homeLink').href = `../index.html?lang=${lang}`;
    $('#foot').innerHTML = ui('footer');
    route();
  }
  window.addEventListener('hashchange', route);
  langSelect($('#lang'), lang, v => { lang = v; const y = window.scrollY; render().then(() => window.scrollTo(0, y)); });
  render();
})();
