/* model.js — Kitchen-car business simulation (language-neutral).
 * Everything that decides demand lives here, so the teacher can read the hidden rules in one place.
 * The same world code always produces the same weather, events and random noise,
 * so every student in a class plays exactly the same 20 days.
 *
 * HIDDEN RULES (students discover these from data — do not show them on screen):
 *  1. Location × weekday: office is busy on weekdays, the park on weekends, campus is empty on weekends.
 *  2. Rain: park visitors drop hard (×0.35), office a little (×0.75), campus hardly (×0.9, covered area).
 *  3. Temperature: curry sells better when it is cold, lemonade when it is hot (and sunny).
 *  4. Crepes: steady, a bit more popular in the park (families) and on campus.
 *  5. Price: students on campus react strongly to price; office workers do not mind much.
 *  6. Events multiply the visitors of that location (announced in the morning).
 *  7. Reputation: running out (demand well above stock) lowers it; a smooth day raises it. Very high prices lower it.
 *  8. Random noise ±15 % per item, ±10 % per location — so one lucky day proves nothing.
 *  9. When an item sells out, the true demand is NOT recorded (censored data).
 * 10. Ice cream (new menu, bought in the shop): sells on hot, sunny days, more in the park. Not in the past data.
 * 11. Shop: the fridge limits the TOTAL amount you can prepare (120 → 200 → 320). The big sign brings +8 % customers.
 * 12. Theme worlds (code prefix): HEAT- hot, RAIN- rainy season, FES- many events, COLD- midwinter.
 */
window.KC = (function () {
  const ITEMS = [
    { id: "curry", cost: 250, ref: 700, emoji: "🍛" },
    { id: "lemonade", cost: 80, ref: 300, emoji: "🍋" },
    { id: "crepe", cost: 150, ref: 450, emoji: "🥞" },
    { id: "ice", cost: 100, ref: 350, emoji: "🍦" }      // new menu: only after buying it in the shop
  ];
  const BASE = 3;                                         // items in the past data / before the shop
  const BASE_CAP = 120;
  const UPGRADES = [
    { id: "fridge1", cost: 40000, cap: 200 },
    { id: "fridge2", cost: 120000, cap: 320, needs: "fridge1" },
    { id: "sign", cost: 30000 },
    { id: "ice", cost: 50000 }
  ];
  const capOf = up => (up && up.fridge2 ? 320 : up && up.fridge1 ? 200 : BASE_CAP);
  const THEMES = { HEAT: "heat", RAIN: "rain", FES: "fes", COLD: "cold" };
  const themeOf = code => THEMES[String(code || "").split("-")[0]] || null;
  const LOCS = [
    { id: "office", emoji: "🏢", rent: 3000, wk: 120, we: 30, rain: 0.75, k: 1.2, crepe: 0 },
    { id: "campus", emoji: "🎓", rent: 1500, wk: 100, we: 20, rain: 0.9, k: 2.5, crepe: 0.05 },
    { id: "park", emoji: "🌳", rent: 2000, wk: 50, we: 150, rain: 0.35, k: 1.6, crepe: 0.1 }
  ];
  const WEATHER = { sun: "☀️", cloud: "☁️", rain: "🌧️" };
  const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const EVENTS = [
    { id: "flea", loc: "park", mult: 1.8 },
    { id: "fes", loc: "park", mult: 2.2 },
    { id: "opencampus", loc: "campus", mult: 1.9 },
    { id: "festival", loc: "campus", mult: 2.4 },
    { id: "seminar", loc: "office", mult: 1.7 }
  ];
  const DAYS = 30, START_CASH = 30000, MAXPREP = 200;   // one month
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function seedOf(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function rng(str) {
    let a = seedOf(str);
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(r) { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

  /* Chance of rain shown in the forecast (0-100 %, steps of 10), made to be "honest": over many days, it rains on about
   * 30 % of the "30 %" days. It is drawn around the usual rain rate after that forecast weather (PI), leaning to the real outcome:
   * P(shown v | rain) ∝ v·g(v), P(shown v | dry) ∝ (100 − v)·g(v), so P(rain | shown v) ≈ v / 100. */
  const PI = { std: { sun: 0.05, cloud: 0.07, rain: 0.65 }, heat: { sun: 0.01, cloud: 0.03, rain: 0.4 }, rain: { sun: 0.25, cloud: 0.17, rain: 0.9 } };
  function popOf(fw, w, x, th) {
    const m = 100 * (PI[th] || PI.std)[fw], vs = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    const wt = vs.map(v => Math.max(0, 1 - Math.abs(v - m) / 25) * (w === "rain" ? v : 100 - v));
    let t = x * wt.reduce((a, b) => a + b, 0);
    for (let k = 0; k < vs.length; k++) { t -= wt[k]; if (t < 0) return vs[k]; }
    return Math.round(m / 10) * 10;
  }
  /* Build the days of a world. season: "game" (20 days in May) or "year" (365 days, Jan 1 = Wednesday). */
  function makeWorld(code, season) {
    const r = rng("kc:" + code + ":" + season), ri = rng("kc:" + code + ":" + season + ":ice"), rp = rng("kc:" + code + ":" + season + ":pop");
    const n = season === "year" ? 365 : DAYS;
    const th = season === "game" ? themeOf(code) : null;
    const MONTH_START = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    const days = [];
    let w = "sun";
    const T = th === "rain" ? { sun: [0.25, 0.3, 0.45], cloud: [0.15, 0.35, 0.5], rain: [0.1, 0.3, 0.6] }
      : th === "heat" ? { sun: [0.8, 0.15, 0.05], cloud: [0.6, 0.3, 0.1], rain: [0.5, 0.3, 0.2] }
      : { sun: [0.6, 0.3, 0.1], cloud: [0.35, 0.4, 0.25], rain: [0.3, 0.35, 0.35] };
    const lim = th === "heat" ? [22, 38] : th === "cold" ? [-3, 14] : season === "year" ? [-2, 35] : [9, 29];
    for (let i = 0; i < n; i++) {
      const p = T[w], x = r();
      w = x < p[0] ? "sun" : x < p[0] + p[1] ? "cloud" : "rain";
      let base = season === "year" ? 16 - 10 * Math.cos((2 * Math.PI * (i - 15)) / 365)
        : th === "heat" ? 30 + 3 * Math.sin(i / 3.2) : th === "cold" ? 5 + 3 * Math.sin(i / 3.2) : th === "rain" ? 19 + 2 * Math.sin(i / 3.2) : 18 + 4 * Math.sin(i / 3.2);
      let temp = base + gauss(r) * 2.2 + (w === "rain" ? -3 : w === "sun" ? 1 : 0);
      temp = Math.round(clamp(temp, lim[0], lim[1]));
      const fw = r() < 0.8 ? w : pick(r, Object.keys(WEATHER).filter(k => k !== w));
      const ft = Math.round(temp + gauss(r) * 1.5);
      const pop = popOf(fw, w, rp(), th);                       // chance of rain (%): its own stream, so old worlds stay the same
      const event = r() < (th === "fes" ? 0.6 : 0.22) ? pick(r, EVENTS) : null;
      const tn = {}, noise = {}, noiseX = {};
      LOCS.forEach(L => {
        tn[L.id] = Math.exp(gauss(r) * 0.1);
        noise[L.id] = ITEMS.slice(0, BASE).map(() => Math.exp(gauss(r) * 0.15));
        noiseX[L.id] = Math.exp(gauss(ri) * 0.15);           // ice: separate stream, so old worlds stay the same
      });
      const wd = season === "year" ? (i + 2) % 7 : i % 7;
      const month = season === "year" ? MONTH_START.filter(m => m <= i).length : 5;
      days.push({ i, wd, month, weather: w, temp, fw, ft, pop, event, tn, noise, noiseX });
    }
    return days;
  }

  const priceFactor = (locId, j, price) => { const L = LOCS.find(l => l.id === locId); return Math.min(1.6, Math.exp(-L.k * (price / ITEMS[j].ref - 1))); };
  function demand(d, locId, prices, rep, mult) {
    const L = LOCS.find(l => l.id === locId);
    let traffic = (d.wd >= 5 ? L.we : L.wk) * (mult || 1);
    traffic *= d.weather === "rain" ? L.rain : d.weather === "cloud" ? 0.9 : 1;
    if (d.event && d.event.loc === L.id) traffic *= d.event.mult;
    traffic *= rep * d.tn[L.id];
    return ITEMS.slice(0, prices.length).map((it, j) => {
      let share;
      if (it.id === "curry") share = clamp(0.35 + 0.02 * (18 - d.temp), 0.1, 0.6);
      else if (it.id === "lemonade") share = clamp(0.25 + 0.025 * (d.temp - 18) + (d.weather === "sun" ? 0.05 : 0), 0.05, 0.6);
      else if (it.id === "crepe") share = 0.25 + L.crepe;
      else share = clamp(0.1 + 0.02 * (d.temp - 18) + (d.weather === "sun" ? 0.05 : 0) + (L.id === "park" ? 0.08 : 0), 0.02, 0.5);
      const pf = Math.min(1.6, Math.exp(-L.k * (prices[j] / it.ref - 1)));
      const nz = j < BASE ? d.noise[L.id][j] : d.noiseX[L.id];
      return Math.max(0, Math.round(traffic * share * pf * nz));
    });
  }

  /* Reputation rules. v1: the first version (worlds played before 2026-12-09 and the past data keep it).
   * v2 (new worlds): a bargain day also builds reputation — items at ≤ BARGAIN × the usual price selling
   * VOLUME or more in all give +BONUS on top — and the ceiling is higher, so a good name pays later. */
  const REP2 = { BARGAIN: 0.8, VOLUME: 60, BONUS: 0.04, CAP: 1.3 };   // tuned by simulating 30-day plays at several price levels
  const LEGACY = new Set(["DS2026", "EYH86N", "COLD-1", "FES-1", "HEAT-1", "MAGAR"]);
  const rulesOf = code => (LEGACY.has(String(code || "").toUpperCase()) ? 1 : 2);
  const bargainSold = (dec, items) => items.reduce((n, x, j) => n + (dec.prices[j] <= ITEMS[j].ref * REP2.BARGAIN ? x.sold : 0), 0);
  /* Run one day. Returns the outcome (demand is kept only for the teacher view, never exported). */
  function runDay(d, dec, rep, up, rules) {
    const L = LOCS.find(l => l.id === dec.loc);
    const dem = demand(d, dec.loc, dec.prices, rep, up && up.sign ? 1.08 : 1);
    const items = ITEMS.slice(0, dec.prices.length).map((it, j) => {
      const prep = dec.prep[j], sold = Math.min(dem[j], prep);
      return { id: it.id, price: dec.prices[j], prep, sold, soldOut: prep > 0 && sold === prep, waste: prep - sold, revenue: sold * dec.prices[j], food: prep * it.cost };
    });
    let short = 0; const shortItems = [];
    dem.forEach((q, j) => { if (q > dec.prep[j] * 1.2 && q - dec.prep[j] >= 3) { short++; shortItems.push(ITEMS[j].id); } });
    let nrep = rep + (short ? -0.04 * short : 0.02);
    if (dec.prices.some((p, j) => p > ITEMS[j].ref * 1.4)) nrep -= 0.02;
    const bargain = rules === 2 && bargainSold(dec, items) >= REP2.VOLUME;
    if (bargain) nrep += REP2.BONUS;
    nrep = Math.round(clamp(nrep, 0.7, rules === 2 ? REP2.CAP : 1.15) * 100) / 100;
    const revenue = items.reduce((s, x) => s + x.revenue, 0), food = items.reduce((s, x) => s + x.food, 0);
    return { items, revenue, food, rent: L.rent, profit: revenue - food - L.rent, repBefore: rep, repAfter: nrep, shortItems, high: dec.prices.some((p, j) => p > ITEMS[j].ref * 1.4), bargain };
  }

  const COLS = ["day", "month", "weekday", "location", "forecast_weather", "forecast_temp", "weather", "temp", "event", "item", "price", "prepared", "sold", "sold_out", "waste", "revenue", "food_cost", "rent", "reputation", "memo", "forecast_pop"];
  function rowsOf(dayNo, d, dec, res) {
    return res.items.map(x => [dayNo, d.month, WD[d.wd], dec.loc, d.fw, d.ft, d.weather, d.temp, d.event ? d.event.id + "@" + d.event.loc : "", x.id, x.price, x.prep, x.sold, x.soldOut ? 1 : 0, x.waste, x.revenue, x.food, res.rent, res.repBefore, dec.memo || "", d.pop]);
  }
  function toCSV(rows) {
    return "﻿" + [COLS].concat(rows).map(r => r.map(v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v).join(",")).join("\r\n") + "\r\n";
  }
  const priceSteps = it => { const a = []; for (let p = Math.round(it.ref * 0.5 / 50) * 50; p <= it.ref * 1.8; p += 50) a.push(p); return a; };

  /* Past data: 365 days of earlier sales with somewhat random choices, so it contains good and bad days.
   (Seed names are kept so the data stays the same.) */
  function pastRows() {
    const days = makeWorld("senpai-2025", "year"), r = rng("senpai-choices");
    let rep = 1, rows = [];
    days.forEach((d, i) => {
      const x = r(), loc = x < 0.4 ? "office" : x < 0.7 ? "campus" : "park";
      const prices = ITEMS.slice(0, BASE).map(it => Math.round((it.ref * pick(r, [0.8, 0.9, 1, 1, 1.1, 1.2, 1.3])) / 50) * 50);
      const prep = ITEMS.slice(0, BASE).map(() => Math.round((15 + r() * 70) / 5) * 5);
      const dec = { loc, prices, prep };
      const res = runDay(d, dec, rep);
      rows = rows.concat(rowsOf(i + 1, d, dec, res));
      rep = res.repAfter;
    });
    return rows;
  }

  return { REP2, rulesOf, ITEMS, BASE, LOCS, WEATHER, WD, EVENTS, DAYS, START_CASH, MAXPREP, UPGRADES, capOf, themeOf, makeWorld, runDay, demand, priceFactor, rowsOf, toCSV, pastRows, priceSteps };
})();
