/* lab.js — Data analysis lab + hint cards, built on the past data (365 days).
 * LAB.aggregate(cfg) and LAB.pyCode(cfg) are pure functions (checked against pandas in tools).
 * cfg = { metric: "profit"|"sold"|"soldout"|"days", item: "curry"|"lemonade"|"crepe", a1: axis, a2: axis|"none", f: "all"|"wk"|"we" } */
window.LAB = (function () {
  const K = window.KC;
  const ITEMS = ["curry", "lemonade", "crepe"];
  const AXES = ["all", "location", "weekday", "weekend", "fweather", "weather", "ftemp", "temp", "month", "event", "price"];
  const BANDS = [[-99, 9, "~9"], [10, 14, "10-14"], [15, 19, "15-19"], [20, 24, "20-24"], [25, 29, "25-29"], [30, 99, "30~"]];
  const band = t => BANDS.findIndex(b => t >= b[0] && t <= b[1]);

  /* Hint cards: id, preset for the lab. Texts live in i18n ui.hints[n] = { t, q, w }. */
  const HINTS = [
    { metric: "profit", a1: "all", a2: "none" },
    { metric: "profit", a1: "location", a2: "weekend" },
    { metric: "profit", a1: "location", a2: "weather", f: "wk" },
    { metric: "sold", item: "lemonade", a1: "temp", a2: "none" },
    { metric: "sold", item: "curry", a1: "location", a2: "price", f: "wk" },
    { metric: "profit", a1: "event", a2: "location" },
    { metric: "profit", a1: "location", a2: "weekday" },
    { metric: "soldout", item: "crepe", a1: "location", a2: "weekend" },
    { metric: "profit", a1: "fweather", a2: "none" }
  ];

  let DAYS = null;
  function days() {
    if (DAYS) return DAYS;
    const rows = K.pastRows(), by = new Map();
    // columns: day, month, weekday, location, forecast_weather, forecast_temp, weather, temp, event, item, price, prepared, sold, sold_out, waste, revenue, food_cost, rent, reputation, memo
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
    DAYS = [...by.values()];
    DAYS.forEach(d => { d.profit = d.revenue - d.food - d.rent; });
    return DAYS;
  }

  /* key + sort order for one axis */
  function keyOf(axis, d, item) {
    switch (axis) {
      case "all": return ["all", 0];
      case "location": return [d.location, K.LOCS.findIndex(l => l.id === d.location)];
      case "weekday": return [String(d.wd), d.wd];
      case "weekend": return d.wd >= 5 ? ["we", 1] : ["wk", 0];
      case "fweather": return [d.fw, ["sun", "cloud", "rain"].indexOf(d.fw)];
      case "weather": return [d.weather, ["sun", "cloud", "rain"].indexOf(d.weather)];
      case "ftemp": return [String(band(d.ft)), band(d.ft)];
      case "temp": return [String(band(d.temp)), band(d.temp)];
      case "month": return [String(d.month), d.month];
      case "event": return d.eventHere ? ["yes", 0] : ["no", 1];
      case "price": { const p = d.items[item].price; return [String(p), p]; }
    }
  }
  function valueOf(cfg, d) {
    if (cfg.metric === "profit") return d.profit;
    const x = d.items[cfg.item];
    if (cfg.metric === "sold") return x.sold;
    if (cfg.metric === "soldout") return x.soldOut ? 100 : 0;
    return 1;
  }
  const itemMetric = m => m === "sold" || m === "soldout";
  function clean(cfg) {
    const c = Object.assign({ metric: "profit", item: "curry", a1: "location", a2: "none", f: "all" }, cfg || {});
    if (!["all", "wk", "we"].includes(c.f)) c.f = "all";
    if (!itemMetric(c.metric)) { if (c.a1 === "price") c.a1 = "all"; if (c.a2 === "price") c.a2 = "none"; }
    if (c.a1 === c.a2 || c.a1 === "all") c.a2 = c.a1 === "all" ? "none" : c.a2 === c.a1 ? "none" : c.a2;
    return c;
  }
  /* → [{ k1, groups: [{ k2, mean, n }] }] in display order */
  function aggregate(cfg) {
    cfg = clean(cfg);
    const m = new Map();
    days().forEach(d => {
      if ((cfg.f === "wk" && d.wd >= 5) || (cfg.f === "we" && d.wd < 5)) return;
      const [k1, o1] = keyOf(cfg.a1, d, cfg.item);
      const [k2, o2] = cfg.a2 === "none" ? ["", 0] : keyOf(cfg.a2, d, cfg.item);
      if (!m.has(k1)) m.set(k1, { k1, o: o1, g: new Map() });
      const g = m.get(k1).g;
      if (!g.has(k2)) g.set(k2, { k2, o: o2, sum: 0, n: 0 });
      const c = g.get(k2); c.sum += valueOf(cfg, d); c.n++;
    });
    return [...m.values()].sort((a, b) => a.o - b.o).map(x => ({
      k1: x.k1, groups: [...x.g.values()].sort((a, b) => a.o - b.o).map(c => ({ k2: c.k2, n: c.n, mean: cfg.metric === "days" ? c.n : c.sum / c.n }))
    }));
  }

  /* pandas code that gives the same numbers */
  const PYCOL = { location: "location", weekday: "weekday", weekend: "weekend", fweather: "forecast_weather", weather: "weather", ftemp: "forecast_temp_band", temp: "temp_band", month: "month", event: "event_here", price: "price" };
  function pyCode(cfg, T) {
    cfg = clean(cfg);
    const L = [];
    const c = (k, fb) => "# " + ((T && T[k]) || fb);
    L.push("import pandas as pd", "", 'df = pd.read_csv("kitchencar_past_365days.csv")', 'df["event"] = df["event"].fillna("")');
    let d = "df";
    if (cfg.metric === "profit" || cfg.metric === "days") {
      L.push("", c("pyDay", "1日ごとにまとめる（1日 = 3行）"),
        'd = df.groupby("day", as_index=False).agg(',
        '    month=("month", "first"), weekday=("weekday", "first"), location=("location", "first"),',
        '    forecast_weather=("forecast_weather", "first"), forecast_temp=("forecast_temp", "first"),',
        '    weather=("weather", "first"), temp=("temp", "first"), event=("event", "first"),',
        '    revenue=("revenue", "sum"), food_cost=("food_cost", "sum"), rent=("rent", "first"))',
        'd["profit"] = d["revenue"] - d["food_cost"] - d["rent"]');
    } else {
      L.push("", c("pyItem", "1つの商品だけを取り出す"), `d = df[df["item"] == "${cfg.item}"].copy()`);
    }
    d = "d";
    if (cfg.f === "wk") L.push(c("pyWk", "平日だけにしぼる"), 'd = d[~d["weekday"].isin(["Sat", "Sun"])]');
    if (cfg.f === "we") L.push(c("pyWe", "土日だけにしぼる"), 'd = d[d["weekday"].isin(["Sat", "Sun"])]');
    const used = [cfg.a1, cfg.a2];
    if (used.includes("weekend")) L.push('d["weekend"] = d["weekday"].isin(["Sat", "Sun"])');
    const bands = 'bins=[-99, 9, 14, 19, 24, 29, 99], labels=["~9", "10-14", "15-19", "20-24", "25-29", "30~"]';
    if (used.includes("temp")) L.push(`d["temp_band"] = pd.cut(d["temp"], ${bands})`);
    if (used.includes("ftemp")) L.push(`d["forecast_temp_band"] = pd.cut(d["forecast_temp"], ${bands})`);
    if (used.includes("event")) L.push('d["event_here"] = d["event"].str.split("@").str[1] == d["location"]');
    const col = cfg.metric === "profit" ? "profit" : cfg.metric === "sold" ? "sold" : cfg.metric === "soldout" ? "sold_out" : "day";
    const agg = cfg.metric === "days" ? '"count"' : '["mean", "count"]';
    const keys = [cfg.a1, cfg.a2].filter(a => a !== "all" && a !== "none").map(a => `"${PYCOL[a]}"`);
    L.push("");
    let expr = keys.length ? `${d}.groupby([${keys.join(", ")}], observed=True)["${col}"].agg(${agg})` : `${d}["${col}"].agg(${agg})`;
    if (cfg.metric === "soldout") { L.push(c("pySoldout", "sold_out は 1 か 0 なので、平均 × 100 で「売り切れの割合（%）」"), `r = ${expr}`, 'r["mean"] = r["mean"] * 100', "print(r.round(1))"); }
    else L.push(`print(${expr}.round(${cfg.metric === "sold" ? 1 : 0}))`);
    return L.join("\n");
  }

  /* ---------- UI (overlay) ---------- */
  const COLORS = ["#3cbcfc", "#f8b800", "#58d854", "#f878f8", "#fc7460", "#a4a4ff", "#bcbcbc"];
  const HKEY = "ds-kc-hints", CKEY = "ds-kc-lab";
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  let open = false, tab = "hints", ctx = null;

  function label(axis, k, T, rb, fill) {
    switch (axis) {
      case "all": return rb(T.ax_all);
      case "location": return rb(T.loc[k]);
      case "weekday": return rb(T.wdShort[+k]);
      case "weekend": return rb(k === "we" ? T.weekendV : T.weekdayV);
      case "fweather": case "weather": return K.WEATHER[k] + " " + rb(T.weather[k]);
      case "ftemp": case "temp": return BANDS[+k][2] + "℃";
      case "month": return rb(fill(T.monthN, { m: k }));
      case "event": return rb(k === "yes" ? T.evYes : T.evNo);
      case "price": return ctx.yen(+k);
    }
    return "";
  }
  function fmt(cfg, v) {
    const { T, rb, fill, yen } = ctx;
    if (cfg.metric === "profit") return yen(Math.round(v));
    if (cfg.metric === "sold") return rb(fill(T.unitPcs, { v: (Math.round(v * 10) / 10).toFixed(1) }));
    if (cfg.metric === "soldout") return Math.round(v) + "%";
    return rb(fill(T.nDays, { n: v }));
  }

  function hintsHTML() {
    const { T, rb, esc } = ctx, st = store.get(HKEY) || {};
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
  function selectHTML(id, val, opts) {
    return `<select id="${id}">${opts.map(([v, l]) => `<option value="${v}" ${v === val ? "selected" : ""}>${l}</option>`).join("")}</select>`;
  }
  function labHTML() {
    const { T, rb, esc } = ctx, P = s => esc(AI.plain(s));
    const cfg = clean(store.get(CKEY) || {});
    const itemM = itemMetric(cfg.metric);
    const axOpts = (withNone, excl) => (withNone ? [["none", P(T.ax_none)]] : []).concat(AXES.filter(a => a !== "all" || !withNone).filter(a => a !== "price" || itemM).filter(a => a !== excl).map(a => [a, P(T["ax_" + a])]));
    const data = aggregate(cfg);
    const vals = data.flatMap(g => g.groups.map(x => x.mean));
    const lo = Math.min(0, ...vals), hi = Math.max(0, ...vals), span = hi - lo || 1;
    const zero = (0 - lo) / span * 100;
    const a2keys = [...new Set(data.flatMap(g => g.groups.map(x => x.k2)))];
    let few = false;
    const bars = data.map(g => `<div class="bg">${cfg.a1 !== "all" ? `<div class="bl">${label(cfg.a1, g.k1, T, rb, ctx.fill)}</div>` : ""}
      ${g.groups.map(x => {
        const left = (Math.min(x.mean, 0) - lo) / span * 100, w = Math.abs(x.mean) / span * 100;
        const f = x.n < 10; few = few || f;
        const col = cfg.a2 === "none" ? COLORS[0] : COLORS[a2keys.indexOf(x.k2) % COLORS.length];
        return `<div class="br"><span class="bk">${cfg.a2 === "none" ? "" : label(cfg.a2, x.k2, T, rb, ctx.fill)}</span><span class="track"><i style="left:${left}%;width:${Math.max(w, 0.5)}%;background:${col}"></i><b style="left:${zero}%"></b></span><span class="bv ${x.mean < 0 ? "neg" : ""}">${fmt(cfg, x.mean)}</span><span class="bn ${f ? "few" : ""}">${rb(ctx.fill(T.nDays, { n: x.n }))}${f ? "!" : ""}</span></div>`;
      }).join("")}</div>`).join("");
    return `<p class="note">${rb(T.labLead)}</p>
      <div class="ctl">
        <label><span>${rb(T.metric)}</span>${selectHTML("lm", cfg.metric, [["profit", P(T.m_profit)], ["sold", P(T.m_sold)], ["soldout", P(T.m_soldout)], ["days", P(T.m_days)]])}</label>
        ${itemM ? `<label><span>${rb(T.itemSel)}</span>${selectHTML("li", cfg.item, ITEMS.map(i => [i, P(T.item[i])]))}</label>` : ""}
        <label><span>${rb(T.axis1)}</span>${selectHTML("la1", cfg.a1, axOpts(false))}</label>
        ${cfg.a1 !== "all" ? `<label><span>${rb(T.axis2)}</span>${selectHTML("la2", cfg.a2, axOpts(true, cfg.a1))}</label>` : ""}
        <label><span>${rb(T.filter)}</span>${selectHTML("lf", cfg.f, [["all", P(T.f_all)], ["wk", P(T.f_wk)], ["we", P(T.f_we)]])}</label>
      </div>
      <div class="chart2">${bars}</div>
      ${few ? `<p class="note few">⚠ ${rb(T.fewWarn)}</p>` : ""}
      <p class="note">${rb(T.labTip)}</p>
      <details class="py"><summary>🐍 ${rb(T.pyTitle)}</summary><p class="note">${rb(T.pyNote)}</p><pre><code id="pycode">${esc(pyCode(cfg, T))}</code></pre><button class="pbtn" id="pycopy">${rb(T.copy)}</button></details>`;
  }

  function draw() {
    const el = document.getElementById("labov"); if (!el) return;
    const { T, rb } = ctx;
    el.querySelector("#hintsBox").innerHTML = hintsHTML();
    el.querySelector("#labBox").innerHTML = labHTML();
    el.querySelectorAll(".ltab").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === tab));
    el.dataset.tab = tab;
    el.querySelectorAll("[data-hint]").forEach(b => b.onclick = () => { const st = store.get(HKEY) || {}; st[b.dataset.hint] = (st[b.dataset.hint] || 0) + 1; store.set(HKEY, st); ctx.click(); draw(); });
    el.querySelectorAll("[data-preset]").forEach(b => b.onclick = () => {
      store.set(CKEY, Object.assign({ item: "curry" }, HINTS[+b.dataset.preset])); tab = "lab"; ctx.click(); draw();
      const lb = document.getElementById("labBox"); if (lb && lb.scrollIntoView) lb.scrollIntoView({ block: "start", behavior: "smooth" });
    });
    const upd = (id, key) => { const s = el.querySelector("#" + id); if (s) s.onchange = () => { const c = clean(store.get(CKEY) || {}); c[key] = s.value; store.set(CKEY, clean(c)); draw(); }; };
    upd("lm", "metric"); upd("li", "item"); upd("la1", "a1"); upd("la2", "a2"); upd("lf", "f");
    const cp = el.querySelector("#pycopy");
    if (cp) cp.onclick = () => { try { navigator.clipboard.writeText(el.querySelector("#pycode").textContent); cp.innerHTML = rb(T.copied); } catch (e) {} };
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
    ctx && ctx.onClose && ctx.onClose();
  }
  document.addEventListener("keydown", e => { if (open && e.key === "Escape") hide(); });

  return { HINTS, aggregate, pyCode, days, show, hide, isOpen: () => open, refresh: c => { if (open) show(c); } };
})();
