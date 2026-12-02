/* lab.js — Data analysis lab + hint cards.
 * Data: the past data (365 days) or the player's own log, both in the CSV row format of model.js.
 * Views: bar (group means), scatter (+ trend line, Pearson r), line (time series + moving average),
 *        dist (every day as a dot + box), table (n, mean, median, min, max, sd; CSV download).
 * Pure functions (prepare / groupStats / scatterData / pyCode) are checked against pandas in tools. */
window.LAB = (function () {
  const K = window.KC;
  const AXES = ["all", "location", "weekday", "weekend", "fweather", "weather", "ftemp", "temp", "month", "event", "price"];
  const XS = ["temp", "ftemp", "price", "prep", "day"];
  const METRICS = ["profit", "revenue", "sold", "soldout", "days"];
  const BANDS = [[-99, 9, "~9"], [10, 14, "10-14"], [15, 19, "15-19"], [20, 24, "20-24"], [25, 29, "25-29"], [30, 99, "30~"]];
  const band = t => BANDS.findIndex(b => t >= b[0] && t <= b[1]);
  const W3 = ["sun", "cloud", "rain"], LOC3 = ["office", "campus", "park"];

  /* Hint cards → lab presets. Texts in i18n ui.hints[n] = { t, q, w }. */
  const HINTS = [
    { mode: "bar", metric: "profit", a1: "all", a2: "none" },
    { mode: "bar", metric: "profit", a1: "location", a2: "weekend" },
    { mode: "bar", metric: "profit", a1: "location", a2: "weather", filt: { we: false } },
    { mode: "scatter", metric: "sold", item: "lemonade", x: "temp", color: "weather" },
    { mode: "bar", metric: "sold", item: "curry", a1: "location", a2: "price", filt: { we: false } },
    { mode: "bar", metric: "profit", a1: "event", a2: "location" },
    { mode: "dist", metric: "profit", a1: "weekday", a2: "none", filt: { loc: ["office"] } },
    { mode: "bar", metric: "soldout", item: "crepe", a1: "location", a2: "weekend" },
    { mode: "bar", metric: "profit", a1: "fweather", a2: "none" }
  ];

  /* ---------- data ---------- */
  // CSV columns: day, month, weekday, location, forecast_weather, forecast_temp, weather, temp, event, item, price, prepared, sold, sold_out, waste, revenue, food_cost, rent, reputation, memo
  function toDays(rows) {
    const by = new Map();
    rows.forEach(r => {
      let d = by.get(r[0]);
      if (!d) {
        const ev = String(r[8] || ""), at = ev.split("@");
        d = { day: r[0], month: r[1], wd: K.WD.indexOf(r[2]), location: r[3], fw: r[4], ft: r[5], weather: r[6], temp: r[7], eventHere: !!ev && at[1] === r[3], revenue: 0, food: 0, rent: r[17], items: {} };
        by.set(r[0], d);
      }
      d.revenue += r[15]; d.food += r[16];
      d.items[r[9]] = { price: r[10], prep: r[11], sold: r[12], soldOut: r[13] === 1 };
    });
    const out = [...by.values()];
    out.forEach(d => { d.profit = d.revenue - d.food - d.rent; });
    return out;
  }
  let PAST = null;
  const pastDays = () => PAST || (PAST = toDays(K.pastRows()));
  let ctx = null;
  const srcDays = cfg => (cfg && cfg.src === "mine" && ctx && ctx.myRows ? toDays(ctx.myRows()) : pastDays());
  const itemsIn = days => { const s = new Set(); days.forEach(d => Object.keys(d.items).forEach(k => s.add(k))); return K.ITEMS.map(i => i.id).filter(i => s.has(i)); };

  const itemMetric = m => m === "sold" || m === "soldout";
  const itemX = x => x === "price" || x === "prep";
  function clean(cfg, days) {
    const c = Object.assign({ src: "past", mode: "bar", metric: "profit", item: "curry", a1: "location", a2: "none", x: "temp", color: "none", ma: 7 }, JSON.parse(JSON.stringify(cfg || {})));
    const f = Object.assign({ loc: LOC3.slice(), wk: true, we: true, w: W3.slice(), ev: ["yes", "no"] }, c.filt || {});
    if (c.f === "wk") f.we = false; if (c.f === "we") f.wk = false; delete c.f;   // old presets
    c.filt = f;
    if (!METRICS.includes(c.metric)) c.metric = "profit";
    if ((c.mode === "scatter" || c.mode === "line" || c.mode === "dist") && c.metric === "days") c.metric = "profit";
    if (days) { const its = itemsIn(days); if (!its.includes(c.item)) c.item = its[0] || "curry"; }
    if (!itemMetric(c.metric)) { if (c.a1 === "price") c.a1 = "all"; if (c.a2 === "price") c.a2 = "none"; if (itemX(c.x)) c.x = "temp"; if (c.color === "price") c.color = "none"; }
    if (c.a1 === "all" || c.a2 === c.a1) c.a2 = "none";
    return c;
  }

  function keyOf(axis, d, item) {
    switch (axis) {
      case "all": return ["all", 0];
      case "location": return [d.location, LOC3.indexOf(d.location)];
      case "weekday": return [String(d.wd), d.wd];
      case "weekend": return d.wd >= 5 ? ["we", 1] : ["wk", 0];
      case "fweather": return [d.fw, W3.indexOf(d.fw)];
      case "weather": return [d.weather, W3.indexOf(d.weather)];
      case "ftemp": return [String(band(d.ft)), band(d.ft)];
      case "temp": return [String(band(d.temp)), band(d.temp)];
      case "month": return [String(d.month), d.month];
      case "event": return d.eventHere ? ["yes", 0] : ["no", 1];
      case "price": { const p = d.items[item].price; return [String(p), p]; }
    }
    return ["", 0];
  }
  function yOf(cfg, d) {
    if (cfg.metric === "profit") return d.profit;
    if (cfg.metric === "revenue") return d.revenue;
    const x = d.items[cfg.item];
    if (cfg.metric === "sold") return x.sold;
    if (cfg.metric === "soldout") return x.soldOut ? 100 : 0;
    return 1;
  }
  function xOf(cfg, d) {
    if (cfg.x === "temp") return d.temp;
    if (cfg.x === "ftemp") return d.ft;
    if (cfg.x === "price") return d.items[cfg.item].price;
    if (cfg.x === "prep") return d.items[cfg.item].prep;
    return d.day;
  }
  /* filtered days (item metrics keep only days where the item was on sale) */
  function prepare(cfg, days) {
    const f = cfg.filt, needItem = itemMetric(cfg.metric) || (cfg.mode === "scatter" && itemX(cfg.x));
    return days.filter(d => f.loc.includes(d.location) && (d.wd >= 5 ? f.we : f.wk) && f.w.includes(d.weather) && f.ev.includes(d.eventHere ? "yes" : "no")
      && (!needItem || (d.items[cfg.item] && d.items[cfg.item].prep > 0)));
  }

  /* ---------- statistics ---------- */
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const quant = (s, p) => { const i = (s.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i); return s[lo] + (s[hi] - s[lo]) * (i - lo); };
  const sd = a => { if (a.length < 2) return NaN; const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) * (v - m), 0) / (a.length - 1)); };
  function summary(vals) {
    const s = vals.slice().sort((a, b) => a - b);
    return { n: s.length, mean: mean(s), median: quant(s, 0.5), q1: quant(s, 0.25), q3: quant(s, 0.75), min: s[0], max: s[s.length - 1], sd: sd(s), vals };
  }
  /* → [{ k1, groups: [{ k2, n, mean, median, q1, q3, min, max, sd, vals }] }] */
  function groupStats(cfg, days) {
    const m = new Map();
    prepare(cfg, days).forEach(d => {
      const [k1, o1] = keyOf(cfg.a1, d, cfg.item), [k2, o2] = cfg.a2 === "none" ? ["", 0] : keyOf(cfg.a2, d, cfg.item);
      if (!m.has(k1)) m.set(k1, { k1, o: o1, g: new Map() });
      const g = m.get(k1).g;
      if (!g.has(k2)) g.set(k2, { k2, o: o2, vals: [] });
      g.get(k2).vals.push(yOf(cfg, d));
    });
    return [...m.values()].sort((a, b) => a.o - b.o).map(x => ({
      k1: x.k1, groups: [...x.g.values()].sort((a, b) => a.o - b.o).map(c => Object.assign({ k2: c.k2 }, summary(c.vals), cfg.metric === "days" ? { mean: c.vals.length } : {}))
    }));
  }
  function corr(xs, ys) {
    const mx = mean(xs), my = mean(ys); let sxy = 0, sxx = 0, syy = 0;
    xs.forEach((x, i) => { const a = x - mx, b = ys[i] - my; sxy += a * b; sxx += a * a; syy += b * b; });
    return { r: sxx && syy ? sxy / Math.sqrt(sxx * syy) : NaN, slope: sxx ? sxy / sxx : 0, icept: my - (sxx ? sxy / sxx : 0) * mx };
  }
  function scatterData(cfg, days) {
    const pts = prepare(cfg, days).map(d => ({ x: xOf(cfg, d), y: yOf(cfg, d), g: cfg.color === "none" ? ["", 0] : keyOf(cfg.color, d, cfg.item), day: d.day }));
    return { pts, fit: pts.length > 2 ? corr(pts.map(p => p.x), pts.map(p => p.y)) : null };
  }

  /* ---------- pandas code ---------- */
  const PYCOL = { location: "location", weekday: "weekday", weekend: "weekend", fweather: "forecast_weather", weather: "weather", ftemp: "forecast_temp_band", temp: "temp_band", month: "month", event: "event_here", price: "price" };
  const PYX = { temp: "temp", ftemp: "forecast_temp", price: "price", prep: "prepared", day: "day" };
  const PYY = { profit: "profit", revenue: "revenue", sold: "sold", soldout: "sold_out", days: "day" };
  function pyCode(cfg, T, file) {
    const c = k => "# " + ((T && T[k]) || k);
    const L = ["import pandas as pd", "", `df = pd.read_csv("${file || "kitchencar_past_365days.csv"}")`, 'df["event"] = df["event"].fillna("")'];
    const dayLevel = !itemMetric(cfg.metric) && !(cfg.mode === "scatter" && itemX(cfg.x));
    if (dayLevel) {
      L.push("", c("pyDay"), 'd = df.groupby("day", as_index=False).agg(',
        '    month=("month", "first"), weekday=("weekday", "first"), location=("location", "first"),',
        '    forecast_weather=("forecast_weather", "first"), forecast_temp=("forecast_temp", "first"),',
        '    weather=("weather", "first"), temp=("temp", "first"), event=("event", "first"),',
        '    revenue=("revenue", "sum"), food_cost=("food_cost", "sum"), rent=("rent", "first"))',
        'd["profit"] = d["revenue"] - d["food_cost"] - d["rent"]');
    } else L.push("", c("pyItem"), `d = df[(df["item"] == "${cfg.item}") & (df["prepared"] > 0)].copy()`);
    const f = cfg.filt, axes = cfg.mode === "scatter" || cfg.mode === "line" ? [cfg.color] : [cfg.a1, cfg.a2];
    if (axes.includes("weekend") || !(f.wk && f.we)) L.push('d["weekend"] = d["weekday"].isin(["Sat", "Sun"])');
    const bands = 'bins=[-99, 9, 14, 19, 24, 29, 99], labels=["~9", "10-14", "15-19", "20-24", "25-29", "30~"]';
    if (axes.includes("temp")) L.push(`d["temp_band"] = pd.cut(d["temp"], ${bands})`);
    if (axes.includes("ftemp")) L.push(`d["forecast_temp_band"] = pd.cut(d["forecast_temp"], ${bands})`);
    if (axes.includes("event") || f.ev.length < 2) L.push('d["event_here"] = d["event"].str.split("@").str[1] == d["location"]');
    const conds = [], list = a => "[" + a.map(x => `"${x}"`).join(", ") + "]";
    if (f.loc.length < 3) conds.push(`d["location"].isin(${list(f.loc)})`);
    if (!f.wk && f.we) conds.push('d["weekend"]'); if (f.wk && !f.we) conds.push('~d["weekend"]');
    if (f.w.length < 3) conds.push(`d["weather"].isin(${list(f.w)})`);
    if (f.ev.length === 1) conds.push(f.ev[0] === "yes" ? 'd["event_here"]' : '~d["event_here"]');
    if (conds.length) L.push("", c("pyFilter"), `d = d[${conds.map(x => (conds.length > 1 ? `(${x})` : x)).join(" & ")}]`);
    const y = PYY[cfg.metric], keys = [cfg.a1, cfg.a2].filter(a => a !== "all" && a !== "none").map(a => `"${PYCOL[a]}"`);
    const gb = keys.length ? `d.groupby([${keys.join(", ")}], observed=True)["${y}"]` : `d["${y}"]`;
    L.push("");
    if (cfg.metric === "soldout") L.push(c("pySoldout"), 'd["sold_out"] = d["sold_out"] * 100');
    if (cfg.mode === "scatter") {
      L.push(`d.plot.scatter(x="${PYX[cfg.x]}", y="${y}")`, c("pyCorr"), `print("r =", round(d["${PYX[cfg.x]}"].corr(d["${y}"]), 2))`);
    } else if (cfg.mode === "line") {
      L.push(c("pyLine"), `s = d.set_index("day")["${y}"]`, 's.plot(style=".", alpha=0.3)', `s.rolling(${cfg.ma}, min_periods=1).mean().plot()`);
    } else if (cfg.mode === "dist") {
      L.push(c("pyDist"), keys.length ? `d.boxplot(column="${y}", by=[${keys.join(", ")}])` : `d.boxplot(column="${y}")`, `print(${gb}.describe().round(1))`);
    } else if (cfg.mode === "table") {
      L.push(`print(${gb}.agg(["count", "mean", "median", "min", "max", "std"]).round(1))`);
    } else if (cfg.metric === "days") {
      L.push(`print(${gb}.count())`);
    } else {
      L.push(`print(${gb}.agg(["mean", "count"]).round(1))`);
    }
    return L.join("\n");
  }

  /* ---------- UI ---------- */
  const COLORS = ["#3cbcfc", "#f8b800", "#58d854", "#f878f8", "#fc7460", "#a4a4ff", "#bcbcbc", "#00a8a8", "#e45c10", "#8888ff", "#b8f818", "#ac7c00"];
  const HKEY = "ds-kc-hints", CKEY = "ds-kc-lab2";
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  let open = false, tab = "hints";

  function label(axis, k) {
    const { T, rb, fill, yen } = ctx;
    switch (axis) {
      case "all": return rb(T.ax_all);
      case "location": return rb(T.loc[k]);
      case "weekday": return rb(T.wdShort[+k]);
      case "weekend": return rb(k === "we" ? T.weekendV : T.weekdayV);
      case "fweather": case "weather": return K.WEATHER[k] + " " + rb(T.weather[k]);
      case "ftemp": case "temp": return BANDS[+k][2] + "℃";
      case "month": return rb(fill(T.monthN, { m: k }));
      case "event": return rb(k === "yes" ? T.evYes : T.evNo);
      case "price": return yen(+k);
    }
    return "";
  }
  const plainText = h => h.replace(/<rt>.*?<\/rt>/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&");
  function fmt(cfg, v) {
    const { T, rb, fill, yen } = ctx;
    if (v === undefined || !Number.isFinite(v)) return "—";
    if (cfg.metric === "profit" || cfg.metric === "revenue") return yen(Math.round(v));
    if (cfg.metric === "sold") return rb(fill(T.unitPcs, { v: (Math.round(v * 10) / 10).toFixed(1) }));
    if (cfg.metric === "soldout") return Math.round(v) + "%";
    return rb(fill(T.nDays, { n: v }));
  }
  function niceTicks(lo, hi, n) {
    if (lo === hi) { lo -= 1; hi += 1; }
    const step0 = (hi - lo) / (n || 5), mag = Math.pow(10, Math.floor(Math.log10(step0))), r = step0 / mag;
    const step = (r >= 5 ? 10 : r >= 2 ? 5 : r >= 1 ? 2 : 1) * mag, out = [];
    for (let v = Math.floor(lo / step) * step; v <= hi + step * 0.999; v += step) out.push(Math.round(v * 1e6) / 1e6);
    return { ticks: out, lo: out[0], hi: out[out.length - 1] };
  }
  const shortNum = v => (Math.abs(v) >= 10000 ? Math.round(v / 1000) + "k" : String(Math.round(v * 10) / 10));
  const P = s => ctx.esc(AI.plain(s).replace(/\{([^{}|]+)\|[^{}]+\}/g, "$1"));

  function hintsHTML() {
    const { T, rb } = ctx, st = store.get(HKEY) || {};
    return `<p class="note">${rb(T.hintsLead)}</p>` + HINTS.map((h, i) => {
      const H = T.hints[i], lv = st[i] || 0;
      return `<div class="hint ${lv ? "on" : ""}">
        <div class="hh"><span class="hn">${i + 1}</span><b>${rb(H.t)}</b></div>
        ${lv >= 1 ? `<p><span class="k">${rb(T.hintQ)}</span>${rb(H.q)}</p>` : ""}
        ${lv >= 2 ? `<p><span class="k">${rb(T.hintWhere)}</span>${rb(H.w)}</p>` : ""}
        <div class="row">${lv < 2 ? `<button class="pbtn" data-hint="${i}">${rb(lv ? T.hintMore : T.hintShow)}</button>` : `<button class="pbtn go small" data-preset="${i}">${rb(T.hintOpenLab)}</button>`}</div>
      </div>`;
    }).join("");
  }
  const sel = (id, val, opts) => `<select id="${id}">${opts.map(([v, l]) => `<option value="${v}" ${String(v) === String(val) ? "selected" : ""}>${l}</option>`).join("")}</select>`;
  const chip = (grp, v, on, html) => `<button type="button" class="chip2 ${on ? "on" : ""}" data-chip="${grp}" data-v="${v}" aria-pressed="${on}">${html}</button>`;
  const colorOf = (axis, keys, k) => (axis === "none" ? COLORS[0] : COLORS[keys.indexOf(k) % COLORS.length]);

  function barView(cfg, data) {
    const { T, rb, fill } = ctx;
    const vals = data.flatMap(g => g.groups.map(x => x.mean));
    const lo = Math.min(0, ...vals), hi = Math.max(0, ...vals), span = hi - lo || 1, zero = (0 - lo) / span * 100;
    const k2s = [...new Set(data.flatMap(g => g.groups.map(x => x.k2)))];
    let few = false;
    const flat = cfg.a2 === "none";
    const html = data.map(g => `<div class="bg">${cfg.a1 !== "all" && !flat ? `<div class="bl">${label(cfg.a1, g.k1)}</div>` : ""}
      ${g.groups.map(x => {
        const left = (Math.min(x.mean, 0) - lo) / span * 100, w = Math.abs(x.mean) / span * 100, f = x.n < 10; few = few || f;
        return `<div class="br"><span class="bk ${flat ? "b1" : ""}">${flat ? (cfg.a1 === "all" ? "" : label(cfg.a1, g.k1)) : label(cfg.a2, x.k2)}</span><span class="track"><i style="left:${left}%;width:${Math.max(w, 0.5)}%;background:${colorOf(cfg.a2, k2s, x.k2)}"></i><b style="left:${zero}%"></b></span><span class="bv ${x.mean < 0 ? "neg" : ""}">${fmt(cfg, x.mean)}</span><span class="bn ${f ? "few" : ""}">${rb(fill(T.nDays, { n: x.n }))}${f ? "!" : ""}</span></div>`;
      }).join("")}</div>`).join("");
    return `<div class="chart2">${html}</div>${few ? `<p class="note few">⚠ ${rb(T.fewWarn)}</p>` : ""}<p class="note">${rb(T.labTip)}</p>`;
  }
  function distView(cfg, data) {
    const { T, rb, fill } = ctx;
    const all = data.flatMap(g => g.groups.flatMap(x => x.vals));
    const tk = niceTicks(Math.min(...all), Math.max(...all), 4), sx = v => (v - tk.lo) / (tk.hi - tk.lo) * 100;
    const k2s = [...new Set(data.flatMap(g => g.groups.map(x => x.k2)))];
    let seed = 7; const jit = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const flat = cfg.a2 === "none";
    const rows = data.map(g => `<div class="bg">${cfg.a1 !== "all" && !flat ? `<div class="bl">${label(cfg.a1, g.k1)}</div>` : ""}${g.groups.map(x => {
      const col = colorOf(cfg.a2, k2s, x.k2);
      return `<div class="br dr"><span class="bk ${flat ? "b1" : ""}">${flat ? (cfg.a1 === "all" ? "" : label(cfg.a1, g.k1)) : label(cfg.a2, x.k2)}</span>
        <svg viewBox="0 0 100 30" preserveAspectRatio="none" class="strip" aria-hidden="true">
          ${tk.lo < 0 && tk.hi > 0 ? `<rect x="${sx(0) - 0.15}" y="0" width="0.3" height="30" class="zero"/>` : ""}
          <rect x="${sx(x.q1)}" y="4" width="${Math.max(0.4, sx(x.q3) - sx(x.q1))}" height="22" class="box"/>
          ${x.vals.map(v => `<rect x="${(sx(v) - 0.5).toFixed(2)}" y="${(6 + jit() * 16).toFixed(1)}" width="1" height="3" fill="${col}"/>`).join("")}
          <rect x="${sx(x.median) - 0.3}" y="2" width="0.6" height="26" class="med"/>
          <rect x="${sx(x.mean) - 0.9}" y="11" width="1.8" height="8" class="mean"/>
        </svg><span class="bv ${x.mean < 0 ? "neg" : ""}">${fmt(cfg, x.mean)}</span><span class="bn ${x.n < 10 ? "few" : ""}">${rb(fill(T.nDays, { n: x.n }))}</span></div>`;
    }).join("")}</div>`).join("");
    const axis = `<div class="br dr axisrow"><span></span><div class="ticks">${tk.ticks.map(t => `<span style="left:${sx(t)}%">${cfg.metric === "soldout" ? t + "%" : shortNum(t)}</span>`).join("")}</div><span></span><span></span></div>`;
    return `<div class="chart2">${rows}${axis}</div><p class="note"><span class="lg box"></span>${rb(T.distBox)}　<span class="lg med"></span>${rb(T.distMed)}　<span class="lg mean"></span>${rb(T.distMean)}</p><p class="note">${rb(T.distTip)}</p>`;
  }
  function tableView(cfg, data) {
    const { T, rb } = ctx;
    const head = `<tr><th>${cfg.a1 !== "all" ? rb(T["ax_" + cfg.a1]) : ""}</th>${cfg.a2 !== "none" ? `<th>${rb(T["ax_" + cfg.a2])}</th>` : ""}<th>${rb(T.st_n)}</th><th>${rb(T.st_mean)}</th><th>${rb(T.st_median)}</th><th>${rb(T.st_min)}</th><th>${rb(T.st_max)}</th><th>${rb(T.st_sd)}</th></tr>`;
    const body = data.flatMap(g => g.groups.map(x => `<tr><td>${cfg.a1 !== "all" ? label(cfg.a1, g.k1) : rb(T.ax_all)}</td>${cfg.a2 !== "none" ? `<td>${label(cfg.a2, x.k2)}</td>` : ""}<td class="num ${x.n < 10 ? "few" : ""}">${x.n}</td><td class="num">${fmt(cfg, x.mean)}</td><td class="num">${fmt(cfg, x.median)}</td><td class="num">${fmt(cfg, x.min)}</td><td class="num">${fmt(cfg, x.max)}</td><td class="num">${fmt(cfg, x.sd)}</td></tr>`)).join("");
    return `<div class="scroll"><table class="hist stat"><thead>${head}</thead><tbody>${body}</tbody></table></div><p class="row" style="margin-top:10px"><button class="pbtn" id="statcsv">⬇ ${rb(T.saveTable)}</button></p><p class="note">${rb(T.tableTip)}</p>`;
  }
  function plot(xt, yt, body, xl, titles) {
    const small = window.innerWidth < 600, W = small ? 360 : 600, H = small ? 270 : 330, L = small ? 46 : 58, R = 10, Tp = 12, B = small ? 42 : 46;
    const px = v => L + (v - xt.lo) / (xt.hi - xt.lo) * (W - L - R), py = v => H - B - (v - yt.lo) / (yt.hi - yt.lo) * (H - Tp - B);
    const grid = yt.ticks.map(t => `<line x1="${L}" x2="${W - R}" y1="${py(t)}" y2="${py(t)}" class="${t === 0 ? "ax" : "gl"}"/><text x="${L - 6}" y="${py(t) + 4}" text-anchor="end">${shortNum(t)}</text>`).join("")
      + xt.ticks.map(t => `<text x="${px(t)}" y="${H - B + 16}" text-anchor="middle">${xl(t)}</text>`).join("");
    return { px, py, html: b => `<svg viewBox="0 0 ${W} ${H}" class="plot" role="img" aria-label="${titles[1]} / ${titles[0]}">${grid}<line x1="${L}" x2="${L}" y1="${Tp}" y2="${H - B}" class="ax"/>${b}<text x="${(L + W - R) / 2}" y="${H - 8}" text-anchor="middle" class="at">${titles[0]}</text><text x="13" y="${(Tp + H - B) / 2}" text-anchor="middle" class="at" transform="rotate(-90 13 ${(Tp + H - B) / 2})">${titles[1]}</text></svg>` };
  }
  function scatterView(cfg, days) {
    const { T, rb, fill, esc } = ctx;
    const { pts, fit } = scatterData(cfg, days);
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    const xt = niceTicks(Math.min(...xs), Math.max(...xs), 6), yt = niceTicks(Math.min(0, ...ys), Math.max(...ys), 5);
    const fr = plot(xt, yt, "", v => (cfg.x === "price" ? "¥" + v : String(v)), [P(T["x_" + cfg.x]), P(T["m_" + cfg.metric])]);
    const gkeys = [...new Map(pts.map(p => [p.g[0], p.g[1]])).entries()].sort((a, b) => a[1] - b[1]).map(e => e[0]);
    let seed = 3; const jit = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280 - 0.5);
    const jx = cfg.x === "price" ? 25 : cfg.x === "day" ? 0 : cfg.x === "prep" ? 2 : 0.6;
    const dots = pts.map(p => `<rect x="${(fr.px(p.x + jit() * jx) - 3).toFixed(1)}" y="${(fr.py(p.y + (cfg.metric === "soldout" ? jit() * 8 : 0)) - 3).toFixed(1)}" width="6" height="6" fill="${colorOf(cfg.color, gkeys, p.g[0])}" opacity=".7"><title>${p.day}: ${esc(String(p.x))} → ${esc(String(Math.round(p.y)))}</title></rect>`).join("");
    const line = fit && Number.isFinite(fit.r) ? `<line x1="${fr.px(xt.lo)}" y1="${fr.py(fit.icept + fit.slope * xt.lo)}" x2="${fr.px(xt.hi)}" y2="${fr.py(fit.icept + fit.slope * xt.hi)}" class="fit"/>` : "";
    const r = fit ? fit.r : NaN, ar = Math.abs(r);
    const word = !Number.isFinite(r) ? "" : ar >= 0.7 ? T.r_strong : ar >= 0.4 ? T.r_mid : ar >= 0.2 ? T.r_weak : T.r_none;
    const per = cfg.color === "none" ? "" : `<div class="legend">${gkeys.map(k => { const g = pts.filter(p => p.g[0] === k), f = g.length > 2 ? corr(g.map(p => p.x), g.map(p => p.y)) : null; return `<span><i style="background:${colorOf(cfg.color, gkeys, k)}"></i>${label(cfg.color, k)} <small>r=${f && Number.isFinite(f.r) ? f.r.toFixed(2) : "—"} ・ ${g.length}</small></span>`; }).join("")}</div>`;
    return `<div class="plotwrap">${fr.html(dots + line)}</div>${per}
      <p class="rbox">${rb(T.corrLabel)} <b>r = ${Number.isFinite(r) ? r.toFixed(2) : "—"}</b>${word ? " （" + rb(word) + "）" : ""} ・ ${rb(fill(T.nDays, { n: pts.length }))}</p>
      <p class="note">${rb(T.scatterTip)}</p>`;
  }
  function lineView(cfg, days) {
    const { T, rb } = ctx;
    const ds = prepare(cfg, days).sort((a, b) => a.day - b.day);
    const pts = ds.map(d => ({ x: d.day, y: yOf(cfg, d), g: cfg.color === "none" ? ["", 0] : keyOf(cfg.color, d, cfg.item) }));
    const xt = niceTicks(pts[0].x, pts[pts.length - 1].x, 6), yt = niceTicks(Math.min(0, ...pts.map(p => p.y)), Math.max(...pts.map(p => p.y)), 5);
    const fr = plot(xt, yt, "", v => String(v), [P(T.x_day), P(T["m_" + cfg.metric])]);
    const gkeys = [...new Map(pts.map(p => [p.g[0], p.g[1]])).entries()].sort((a, b) => a[1] - b[1]).map(e => e[0]);
    const dots = pts.map(p => `<rect x="${(fr.px(p.x) - 1.5).toFixed(1)}" y="${(fr.py(p.y) - 1.5).toFixed(1)}" width="3" height="3" fill="${cfg.color === "none" ? "#8c8ca8" : colorOf(cfg.color, gkeys, p.g[0])}" opacity=".5"/>`).join("");
    const w = +cfg.ma || 1;
    const lines = gkeys.map(k => {
      const g = pts.filter(p => p.g[0] === k);
      const ma = g.map((p, j) => [p.x, mean(g.slice(Math.max(0, j - w + 1), j + 1).map(q => q.y))]);
      return `<polyline fill="none" stroke="${colorOf(cfg.color, gkeys, k)}" stroke-width="3" points="${ma.map(([x, y]) => fr.px(x).toFixed(1) + "," + fr.py(y).toFixed(1)).join(" ")}"/>`;
    }).join("");
    const leg = cfg.color === "none" ? "" : `<div class="legend">${gkeys.map(k => `<span><i style="background:${colorOf(cfg.color, gkeys, k)}"></i>${label(cfg.color, k)}</span>`).join("")}</div>`;
    return `<div class="plotwrap">${fr.html(dots + lines)}</div>${leg}<p class="note">${rb(T.lineTip)}</p>`;
  }

  function labHTML() {
    const { T, rb, esc, fill } = ctx;
    const raw = store.get(CKEY) || {};
    const mineN = ctx.myRows ? ctx.myRows().length : 0;
    if (raw.src === "mine" && !mineN) raw.src = "past";
    const days = srcDays(raw), cfg = clean(raw, days);
    const its = itemsIn(days), im = itemMetric(cfg.metric);
    const MODES = [["bar", T.v_bar], ["scatter", T.v_scatter], ["line", T.v_line], ["dist", T.v_dist], ["table", T.v_table]];
    const metOpts = METRICS.filter(m => m !== "days" || cfg.mode === "bar" || cfg.mode === "table").map(m => [m, P(T["m_" + m])]);
    const axOpts = (withNone, excl) => (withNone ? [["none", P(T.ax_none)]] : []).concat(AXES.filter(a => a !== "all" || !withNone).filter(a => a !== "price" || im).filter(a => a !== excl).map(a => [a, P(T["ax_" + a])]));
    const colorOpts = [["none", P(T.ax_none)]].concat(["location", "weekend", "weekday", "weather", "event"].concat(im ? ["price"] : []).map(a => [a, P(T["ax_" + a])]));
    const f = cfg.filt;
    let ctl = `<label><span>${rb(cfg.mode === "scatter" || cfg.mode === "line" ? T.yAxis : T.metric)}</span>${sel("lm", cfg.metric, metOpts)}</label>${im ? `<label><span>${rb(T.itemSel)}</span>${sel("li", cfg.item, its.map(i => [i, P(T.item[i])]))}</label>` : ""}`;
    if (cfg.mode === "scatter") ctl = `<label><span>${rb(T.xAxis)}</span>${sel("lx", cfg.x, XS.filter(x => !itemX(x) || im).map(x => [x, P(T["x_" + x])]))}</label>` + ctl + `<label><span>${rb(T.colorBy)}</span>${sel("lc", cfg.color, colorOpts)}</label>`;
    else if (cfg.mode === "line") ctl += `<label><span>${rb(T.colorBy)}</span>${sel("lc", cfg.color, colorOpts)}</label><label><span>${rb(T.maLabel)}</span>${sel("lma", cfg.ma, [[1, P(T.ma1)], [3, P(T.ma3)], [7, P(T.ma7)], [14, P(T.ma14)]])}</label>`;
    else ctl += `<label><span>${rb(T.axis1)}</span>${sel("la1", cfg.a1, axOpts(false))}</label>${cfg.a1 !== "all" ? `<label><span>${rb(T.axis2)}</span>${sel("la2", cfg.a2, axOpts(true, cfg.a1))}</label>` : ""}`;
    const chips = `<div class="chips2">
      <div class="cg"><span class="cl">${rb(T.ax_location)}</span>${LOC3.map(l => chip("loc", l, f.loc.includes(l), rb(T.loc[l]))).join("")}</div>
      <div class="cg"><span class="cl">${rb(T.ax_weekend)}</span>${chip("wk", "1", f.wk, rb(T.weekdayV))}${chip("we", "1", f.we, rb(T.weekendV))}</div>
      <div class="cg"><span class="cl">${rb(T.ax_weather)}</span>${W3.map(w => chip("w", w, f.w.includes(w), K.WEATHER[w] + " " + rb(T.weather[w]))).join("")}</div>
      <div class="cg"><span class="cl">${rb(T.ax_event)}</span>${chip("ev", "yes", f.ev.includes("yes"), rb(T.evYes))}${chip("ev", "no", f.ev.includes("no"), rb(T.evNo))}</div>
      <button type="button" class="pbtn small" id="freset">${rb(T.filtReset)}</button></div>`;
    const nUsed = prepare(cfg, days).length;
    const data = nUsed && (cfg.mode === "bar" || cfg.mode === "dist" || cfg.mode === "table") ? groupStats(cfg, days) : null;
    const view = !nUsed ? `<p class="note">${rb(T.noData)}</p>` : cfg.mode === "bar" ? barView(cfg, data) : cfg.mode === "dist" ? distView(cfg, data) : cfg.mode === "table" ? tableView(cfg, data) : cfg.mode === "scatter" ? scatterView(cfg, days) : lineView(cfg, days);
    const file = cfg.src === "mine" ? ctx.myFile : "kitchencar_past_365days.csv";
    const narrowed = f.loc.length < 3 || !f.wk || !f.we || f.w.length < 3 || f.ev.length < 2;
    return `<div class="srcrow"><label><span>${rb(T.srcLabel)}</span>${sel("lsrc", cfg.src, [["past", P(T.src_past)]].concat(mineN ? [["mine", P(T.src_mine)]] : []))}</label><span class="note">${rb(fill(T.srcCount, { n: days.length }))}${!mineN ? " ・ " + rb(T.srcMineNone) : ""}</span></div>
      <div class="vtabs" role="tablist">${MODES.map(([m, l]) => `<button type="button" class="vtab" data-mode="${m}" role="tab" aria-selected="${cfg.mode === m}">${rb(l)}</button>`).join("")}</div>
      <div class="ctl">${ctl}</div>
      <details class="filt" ${narrowed ? "open" : ""}><summary>🔎 ${rb(T.filter)} <small class="${narrowed ? "on" : ""}">${rb(fill(T.filtCount, { n: nUsed, all: days.length }))}</small></summary>${chips}</details>
      ${view}
      <details class="py"><summary>🐍 ${rb(T.pyTitle)}</summary><p class="note">${rb(T.pyNote)}</p><pre><code id="pycode">${esc(pyCode(cfg, T, file))}</code></pre><button class="pbtn" id="pycopy">${rb(T.copy)}</button></details>`;
  }

  function draw() {
    const el = document.getElementById("labov"); if (!el) return;
    const { T, rb } = ctx;
    const keepY = el.scrollTop;
    el.querySelector("#hintsBox").innerHTML = hintsHTML();
    el.querySelector("#labBox").innerHTML = labHTML();
    el.scrollTop = keepY;
    el.querySelectorAll(".ltab").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === tab));
    el.dataset.tab = tab;
    el.querySelectorAll("[data-hint]").forEach(b => b.onclick = () => { const st = store.get(HKEY) || {}; st[b.dataset.hint] = (st[b.dataset.hint] || 0) + 1; store.set(HKEY, st); ctx.click(); draw(); });
    el.querySelectorAll("[data-preset]").forEach(b => b.onclick = () => {
      store.set(CKEY, Object.assign({ src: "past", item: "curry", color: "none", x: "temp" }, JSON.parse(JSON.stringify(HINTS[+b.dataset.preset])))); tab = "lab"; ctx.click(); draw();
      const lb = document.getElementById("labBox"); if (lb && lb.scrollIntoView) lb.scrollIntoView({ block: "start", behavior: "smooth" });
    });
    const cur = () => { const r = store.get(CKEY) || {}; return clean(r, srcDays(r)); };
    const put = c => { store.set(CKEY, c); draw(); };
    const upd = (id, key, num) => { const s = el.querySelector("#" + id); if (s) s.onchange = () => { const c = cur(); c[key] = num ? +s.value : s.value; put(c); }; };
    upd("lm", "metric"); upd("li", "item"); upd("la1", "a1"); upd("la2", "a2"); upd("lx", "x"); upd("lc", "color"); upd("lma", "ma", true); upd("lsrc", "src");
    el.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => { const c = cur(); c.mode = b.dataset.mode; ctx.click(); put(c); });
    el.querySelectorAll("[data-chip]").forEach(b => b.onclick = () => {
      const c = cur(), g = b.dataset.chip, v = b.dataset.v;
      if (g === "wk" || g === "we") { c.filt[g] = !c.filt[g]; if (!c.filt.wk && !c.filt.we) c.filt[g === "wk" ? "we" : "wk"] = true; }
      else { const a = c.filt[g], i = a.indexOf(v); if (i >= 0) { if (a.length > 1) a.splice(i, 1); } else a.push(v); }
      ctx.click(); put(c);
    });
    const fr = el.querySelector("#freset"); if (fr) fr.onclick = () => { const c = cur(); delete c.filt; put(c); };
    const cp = el.querySelector("#pycopy");
    if (cp) cp.onclick = () => { try { navigator.clipboard.writeText(el.querySelector("#pycode").textContent); cp.innerHTML = rb(T.copied); } catch (e) {} };
    const sc = el.querySelector("#statcsv");
    if (sc) sc.onclick = () => {
      const c = cur(), data = groupStats(c, srcDays(c)), q = v => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
      const num = v => (Number.isFinite(v) ? Math.round(v * 100) / 100 : "");
      const rows = [["group", "group2", "n", "mean", "median", "min", "max", "sd"]].concat(data.flatMap(g => g.groups.map(x => [q(plainText(label(c.a1, g.k1))), c.a2 === "none" ? "" : q(plainText(label(c.a2, x.k2))), x.n, num(x.mean), num(x.median), num(x.min), num(x.max), num(x.sd)])));
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + rows.map(r => r.join(",")).join("\r\n")], { type: "text/csv" }));
      a.download = `kitchencar_stats_${c.metric}.csv`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    };
  }

  function show(c, startTab) {
    ctx = c; open = true; if (startTab) tab = startTab;
    let el = document.getElementById("labov");
    if (!el) { el = document.createElement("div"); el.id = "labov"; el.className = "overlay"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); document.body.appendChild(el); }
    const { T, rb } = ctx;
    el.innerHTML = `<div class="ovwrap">
      <div class="ovtop"><h2>📊 ${rb(T.labTitle)}</h2><button class="pbtn" id="labClose">✕ ${rb(T.close)}</button></div>
      <div class="ltabs" role="tablist"><button class="ltab" data-tab="hints" role="tab">💡 ${rb(T.tabHints)}</button><button class="ltab" data-tab="lab" role="tab">📊 ${rb(T.tabLab)}</button></div>
      <div class="ovcols"><section class="win" id="hintsBox"></section><section class="win" id="labBox"></section></div>
    </div>`;
    el.setAttribute("aria-label", AI.plain(T.labTitle));
    document.documentElement.classList.add("ovopen");
    el.querySelector("#labClose").onclick = hide;
    el.querySelectorAll(".ltab").forEach(b => b.onclick = () => { tab = b.dataset.tab; draw(); });
    draw();
    el.scrollTop = 0;
    el.querySelector("#labClose").focus();
  }
  function hide() {
    open = false;
    const el = document.getElementById("labov"); if (el) el.remove();
    document.documentElement.classList.remove("ovopen");
  }
  document.addEventListener("keydown", e => { if (open && e.key === "Escape") hide(); });

  /* for tests: run on the past data */
  const aggregate = cfg => { const days = pastDays(), c = clean(cfg, days); return groupStats(c, days); };
  const scatter = cfg => { const days = pastDays(), c = clean(cfg, days); return scatterData(c, days); };
  return { HINTS, aggregate, scatter, clean, pastDays, pyCode, show, hide, isOpen: () => open, refresh: c => { if (open) show(c); } };
})();
