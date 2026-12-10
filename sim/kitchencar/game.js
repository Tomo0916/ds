/* game.js — 8-bit style screens. Texts come from i18n/<lang>.json.
 * Players sign in with a name + 4-digit passcode (per world code). The save holds no text,
 * so switching language never touches progress. Saves go to this browser and, when reachable, to the server. */
(function () {
  const { rb, esc, fill, detect, loadAll, langSelect, apply, fillText, locale } = window.AI;
  const K = window.KC, A = window.ART, SND = A.SND;
  const app = document.getElementById("app");
  const SAVE = "ds-kc:", MEK = "ds-kc-me";
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  const ICON = ["curry", "lemonade", "crepe", "ice"];
  const RANKS = [225000, 600000, 975000, 1275000]; // final money thresholds (30 days) → rank 0..4
  let lang = detect(), T = null, S = null, world = null, ME = store.get(MEK);

  const yen = v => fill(T.yen, { v: new Intl.NumberFormat(locale(lang)).format(Math.abs(Math.round(v))), s: v < 0 ? "−" : "" });
  const cls = v => (v > 0 ? "pos" : v < 0 ? "neg" : "");
  /* reputation: stars over its range (0.7 to 1.15, or to 1.3 with the v2 rules of new worlds) and "followers" */
  const repTop = () => (S && K.rulesOf(S.code) === 2 ? K.REP2.CAP : 1.15);
  const stars = r => { const n = Math.max(1, Math.min(5, Math.round((r - 0.7) / (repTop() - 0.7) * 4) + 1)); return "★".repeat(n) + "☆".repeat(5 - n); };
  const followers = r => Math.round(r * 1000);
  const cleanCode = c => String(c || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 16);
  const put = (sel, el) => { const h = app.querySelector(sel); if (h) { h.innerHTML = ""; h.appendChild(el); } };
  const icons = scale => app.querySelectorAll("[data-ic]").forEach(h => { if (!h.firstChild) h.appendChild(A.icon(h.dataset.ic, h.classList.contains("mini") ? 1 : scale)); });

  /* ---------- server (same Supabase project as the SQL site; see supabase/kitchencar.sql) ---------- */
  const CFG = window.KC_CONFIG || {};
  const NET = {
    off: !CFG.url, state: "local", timer: null,
    async rpc(fn, body, keepalive) {
      const r = await fetch(`${CFG.url}/rest/v1/rpc/${fn}`, { method: "POST", keepalive: !!keepalive, headers: { "Content-Type": "application/json", apikey: CFG.key }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    }
  };
  function cloudBadge() {
    const el = document.getElementById("cloud"); if (!el || !T) return;
    const k = { ok: "cloudOk", saving: "cloudSaving", local: "cloudLocal", err: "cloudErr" }[NET.state] || "cloudLocal";
    el.innerHTML = rb(T[k]); el.className = "cloud " + NET.state;
  }
  async function pushNow(keepalive) {
    clearTimeout(NET.timer); NET.timer = null;
    if (!S || !ME || NET.off || NET.state === "local") return;
    NET.state = "saving"; cloudBadge();
    try {
      const r = await NET.rpc("kc_save", { p_world: S.code, p_name: ME.name, p_pin: ME.pin, p_save: S }, keepalive);
      NET.state = r && r.ok ? "ok" : "err";
    } catch (e) { NET.state = "err"; }
    cloudBadge();
  }
  const push = () => { if (!NET.timer) NET.timer = setTimeout(() => pushNow(), 1500); };
  window.addEventListener("pagehide", () => { if (NET.timer) pushNow(true); });

  const meKey = (w, n) => SAVE + w + "|" + String(n).toLowerCase();
  const valid = s => s && Array.isArray(s.log) && s.draft && typeof s.cash === "number";
  function fresh(code, name) {
    return { code, name, day: 0, cash: K.START_CASH, rep: 1, phase: "plan", log: [], up: {}, badges: [], draft: { loc: "office", prices: K.ITEMS.slice(0, K.BASE).map(i => i.ref), prep: [40, 30, 30], memo: "" } };
  }
  function save(now) { if (!S) return; store.set(meKey(S.code, S.name), S); if (now) pushNow(); else push(); }
  /* Sign in (or create) with a class code or world code + name + passcode. The server turns a class code into the class's world.
   * Falls back to this browser only when the server cannot be reached (a class code then uses the world remembered for it). */
  async function enter(code, name, pin) {
    let res = null, w = code, cls = null;
    if (!NET.off) { try { res = await NET.rpc("kc_enter", { p_world: code, p_name: name, p_pin: pin }); } catch (e) { res = null; } }
    if (res && res.ok === false) return res;
    if (res) { if (res.name) name = res.name; if (res.world) w = cleanCode(res.world) || code; cls = res.class || null; }
    else if (ME && ME.code === code && ME.world) { w = ME.world; cls = ME.cls || null; }
    let local = store.get(meKey(w, name));
    const old = store.get(SAVE + w);                       // saves from before names existed
    if (!valid(local) && valid(old)) { local = old; store.del(SAVE + w); }
    const srv = res && valid(res.save) ? res.save : null;
    const s = srv && valid(local) ? (local.log.length > srv.log.length ? local : srv) : srv || (valid(local) ? local : null);
    if (cls && cls.code) code = cls.code;                 // an old class code moves to the class's current code
    ME = { world: w, code, cls, name, pin }; store.set(MEK, ME);
    world = K.makeWorld(w, "game");
    S = s || fresh(w, name); S.code = w; S.name = name; if (S.draft.memo === undefined) S.draft.memo = "";
    S.up = S.up || {}; S.badges = S.badges || []; S.sets = Array.isArray(S.sets) ? S.sets : [];
    if (S.phase === "end" && S.day < K.DAYS) S.phase = "plan";   // the month became longer: keep playing
    const iceDraft = S.draft.prices.length > K.BASE ? [S.draft.prices[K.BASE], S.draft.prep[K.BASE]] : [K.ITEMS[K.BASE].ref, 20];
    S.draft.prices = S.draft.prices.slice(0, K.BASE); S.draft.prep = S.draft.prep.slice(0, K.BASE);
    if (S.up.ice) { S.draft.prices.push(iceDraft[0]); S.draft.prep.push(iceDraft[1]); }
    NET.state = res ? "ok" : "local";
    save(!!res && s !== srv);
    return { ok: true, local: !res };
  }

  /* ---------- shared parts ---------- */
  function screen(opts) {
    const wrap = document.createElement("div"); wrap.className = "screen";
    const c = document.createElement("canvas"); c.width = 256; c.height = 144;
    c.setAttribute("role", "img"); c.setAttribute("aria-label", AI.plain(T.sceneAlt));
    wrap.appendChild(c); const sc = A.Scene(c); sc.set(opts); return { el: wrap, sc };
  }
  const sndBtn = () => `<button class="pbtn snd" id="snd" aria-pressed="${SND.on}">${SND.on ? "♪ ON" : "♪ OFF"}</button>`;
  function hud() {
    return `<div class="win hud">
      <span><span class="k">${rb(T.dayLabel)}</span><b>${Math.min(S.day + 1, K.DAYS)}</b>/${K.DAYS}</span>
      <span><span class="k">${rb(T.cash)}</span><b>${yen(S.cash)}</b></span>
      <span><span class="k">${rb(T.rep)}</span><b class="stars">${stars(S.rep)}</b> <small class="fol">👥${new Intl.NumberFormat(locale(lang)).format(followers(S.rep))}</small></span>
      ${theme() ? `<span class="thchip">${rb(T.th[theme()])}</span>` : ""}
      <span class="me">👤 ${esc(S.name || "")} <span id="cloud" class="cloud"></span></span>
      ${sndBtn()}
    </div>`;
  }
  function bindHud() {
    cloudBadge();
    const b = document.getElementById("snd"); if (!b) return;
    b.onclick = () => { SND.on = !SND.on; b.textContent = SND.on ? "♪ ON" : "♪ OFF"; b.setAttribute("aria-pressed", SND.on); SND.click(); };
  }
  /* data analysis lab + hint cards (lab.js) */
  const myFile = () => `kitchencar_${S.code}_${String(S.name || "").replace(/[^\w-]/g, "") || "me"}.csv`;
  const myRows = () => (S && world ? [].concat(...S.log.map(({ dec, res }, i) => K.rowsOf(i + 1, world[i], dec, res))) : []);
  const labCtx = () => ({ T, rb, esc, fill, yen, click: () => SND.click(), myRows, myFile: S ? myFile() : "" });
  const labBtn = () => `<button class="pbtn labBtn" type="button">${rb(T.labBtn)}</button>`;
  const bindLab = () => app.querySelectorAll(".labBtn").forEach(b => b.onclick = () => { SND.click(); try { localStorage.setItem("ds-kc-labused", "1"); } catch (e) {} window.LAB.show(labCtx()); });
  const rbb = s => rb(s).replace(/&lt;b&gt;/g, "<b>").replace(/&lt;\/b&gt;/g, "</b>");
  const lines = arr => arr.map((s, i) => `<p class="line" style="animation-delay:${i * 0.55}s">${s}</p>`).join("");


  /* ---------- shop, badges, customer voices ---------- */
  const nItems = () => (S.up && S.up.ice ? 4 : K.BASE);
  const qtyText = q => q.slice(0, nItems()).map((v, j) => K.ITEMS[j].emoji + v).join(" ");
  const theme = () => K.themeOf(S && S.code);
  const BADGES = [["first", "🚚"], ["allLocs", "🗺"], ["rainProfit", "☔"], ["forecastMiss", "🌀"], ["event", "🎪"], ["big50k", "💰"], ["comeback", "🔥"], ["noSoldout3", "📦"], ["lowWaste", "♻"], ["hypo5", "📝"], ["hypo20", "📚"], ["lab", "📊"], ["hints3", "💡"], ["sql", "🗃"], ["invest", "🛒"], ["ice", "🍦"], ["cash100k", "🥉"], ["cash500k", "🥈"], ["cash1m", "🥇"]];
  const labUsed = () => { try { return localStorage.getItem("ds-kc-labused") === "1"; } catch (e) { return false; } };
  const hintsOpened = () => Object.values(store.get("ds-kc-hints") || {}).filter(v => v > 0).length;
  function earned() {
    const L = S.log, ids = new Set();
    if (L.length) ids.add("first");
    if (new Set(L.map(x => x.dec.loc)).size === 3) ids.add("allLocs");
    L.forEach((x, i) => {
      const d = world[i], p = x.res.profit, its = x.res.items;
      if (d.weather === "rain" && p > 0) ids.add("rainProfit");
      if (d.fw !== d.weather && p > 0) ids.add("forecastMiss");
      if (d.event && d.event.loc === x.dec.loc) ids.add("event");
      if (p >= 50000) ids.add("big50k");
      if (i > 0 && L[i - 1].res.profit < 0 && p > 0) ids.add("comeback");
      if (p > 0 && its.some(y => y.prep > 0) && its.reduce((a, y) => a + y.waste, 0) <= 5) ids.add("lowWaste");
      if (its.some(y => y.id === "ice" && y.sold > 0)) ids.add("ice");
      if (i >= 2 && [0, 1, 2].every(k => L[i - k].res.items.every(y => !y.soldOut) && L[i - k].res.items.some(y => y.prep > 0))) ids.add("noSoldout3");
    });
    const memos = L.filter(x => x.dec.memo).length;
    if (memos >= 5) ids.add("hypo5");
    if (memos >= K.DAYS) ids.add("hypo20");
    if (labUsed()) ids.add("lab");
    if (hintsOpened() >= 3) ids.add("hints3");
    try { if (localStorage.getItem("ds-kc-sqlused") === "1") ids.add("sql"); } catch (e) {}
    if (Object.keys(S.up || {}).length) ids.add("invest");
    if (S.cash >= 100000) ids.add("cash100k");
    if (S.cash >= 500000) ids.add("cash500k");
    if (S.cash >= 1000000) ids.add("cash1m");
    return ids;
  }
  function checkBadges() {
    const have = new Set(S.badges), got = [...earned()].filter(b => !have.has(b));
    S.badges = S.badges.concat(got); return got;
  }
  const badgeName = id => { const b = BADGES.find(x => x[0] === id); return b[1] + " " + T.badges[id].n; };
  function toast(html) {
    const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.innerHTML = html;
    document.body.appendChild(t); setTimeout(() => t.classList.add("out"), 2600); setTimeout(() => t.remove(), 3200);
  }
  function badgeGrid() {
    const have = new Set(S.badges);
    return `<div class="badges">${BADGES.map(([id, ic]) => `<div class="bdg ${have.has(id) ? "on" : ""}"><span class="bi">${have.has(id) ? ic : "？"}</span><b>${rb(T.badges[id].n)}</b><small>${rb(T.badges[id].d)}</small></div>`).join("")}</div>`;
  }
  /* what customers say today: keys + params only, so the language can change later */
  function voicesFor(d, dec, res) {
    const v = [], add = (k, j) => v.push(j === undefined ? [k] : [k, j]);
    dec.prices.forEach((p, j) => { if (dec.prep[j] <= 0) return; const f = K.priceFactor(dec.loc, j, p); if (f < 0.8) add("v_high", j); else if (f > 1.25) add("v_cheap", j); });
    res.items.forEach((x, j) => { if (x.soldOut) add("v_soldout", j); });
    if (d.event && d.event.loc === dec.loc) add("v_event");
    if (d.weather === "rain") add("v_rain");
    if (d.temp >= 25) add("v_hot"); else if (d.temp <= 12) add("v_cold");
    if (dec.loc === "office" && d.wd >= 5) add("v_weekendOffice");
    if (dec.loc === "campus" && d.wd >= 5) add("v_weekendCampus");
    if (dec.loc === "park" && d.wd < 5) add("v_weekdayPark");
    if (res.repBefore >= 1.08) add("v_repHigh"); else if (res.repBefore <= 0.86) add("v_repLow");
    if (S.up.sign && d.i % 2 === 0) add("v_sign");
    if (!v.length) add("v_ok");
    return v.slice(0, 4);
  }
  const voiceText = ([k, j]) => rb(fill(T[k], { i: j === undefined ? "" : T.item[K.ITEMS[j].id] }));
  function shopHTML() {
    const cap = K.capOf(S.up);
    return `<div class="win shop"><h2>${rb(T.shopTitle)}</h2><p class="note">${rb(T.shopLead)}</p>
      <div class="ups">${K.UPGRADES.map(u => {
        const own = !!S.up[u.id], need = u.needs && !S.up[u.needs];
        return `<div class="up ${own ? "own" : ""}"><div><b>${rb(T.up[u.id].n)}</b><small>${rb(T.up[u.id].d)}</small></div>
          ${own ? `<span class="tag2">✔ ${rb(T.owned)}</span>` : need ? `<span class="note">${rb(fill(T.needFirst, { n: T.up[u.needs].n }))}</span>`
          : `<button class="pbtn" data-buy="${u.id}" ${S.cash < u.cost ? "disabled" : ""}>${rb(fill(T.buy, { y: yen(u.cost) }))}</button>`}</div>`;
      }).join("")}</div>
      <p class="note">${rb(fill(T.capNote, { n: cap }))}</p></div>`;
  }
  function bindShop() {
    app.querySelectorAll("[data-buy]").forEach(b => b.onclick = () => {
      const u = K.UPGRADES.find(x => x.id === b.dataset.buy);
      if (!b.dataset.sure) { b.dataset.sure = 1; b.innerHTML = rb(T.buySure); return; }
      if (S.cash < u.cost) return;
      S.cash -= u.cost; S.up[u.id] = true;
      if (u.id === "ice") { S.draft.prices.push(K.ITEMS[3].ref); S.draft.prep.push(20); }
      (S.buys = S.buys || []).push({ day: S.day + 1, id: u.id, cost: u.cost });
      const got = checkBadges(); save(true); SND.fanfare();
      renderPlan();
      toast(`🛒 ${rb(T.up[u.id].n)}${got.length ? "<br>" + rb(T.badgeGet) + " " + got.map(badgeName).map(rb).join("　") : ""}`);
    });
  }

  /* ---------- title ---------- */
  function renderTitle() {
    const urlCls = cleanCode(new URLSearchParams(location.search).get("class"));
    const w0 = urlCls || (ME && (ME.code || ME.world)) || "";
    const mine = ME && store.get(meKey(ME.world, ME.name));
    const canCont = valid(mine) && mine.log.length > 0;
    const form = ME ? `
        <p class="me">👤 <b>${esc(ME.name)}</b> ${rb(T.meSuffix)}${ME.cls ? `<br>🏫 ${rb(fill(T.inClass, { c: esc(ME.cls.name) }))}` : ""}</p>
        <label class="fld"><span>${rb(T.worldCode)}</span><input type="text" id="code" value="${esc(w0)}" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
        <div class="themes"><span>${rb(T.themeTitle)}</span>${["HEAT", "RAIN", "FES", "COLD"].map(p => `<button type="button" class="pbtn small" data-theme="${p}-1">${rb(T.th[K.themeOf(p + "-1")])}</button>`).join("")}</div>
        <p class="note">${rb(T.worldHelp)} ${rb(T.themeNote)}</p>
        <div class="row"><button class="pbtn go" id="start" type="submit">${rb(canCont ? fill(T.contDay, { d: Math.min(mine.day + 1, K.DAYS) }) : T.start)}</button><button class="pbtn" id="logout" type="button">${rb(T.logout)}</button></div>` : `
        <label class="fld"><span>${rb(T.nameLabel)}</span><input type="text" id="name" maxlength="12" autocomplete="nickname" spellcheck="false" required></label>
        <p class="note">${rb(T.nameHelp)}</p>
        <label class="fld"><span>${rb(T.passLabel)}</span><input type="password" id="pin" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" required></label>
        <p class="note">${rb(T.passHelp)}</p>
        <label class="fld"><span>${rb(T.worldCode)}</span><input type="text" id="code" value="${esc(w0)}" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
        <div class="themes"><span>${rb(T.themeTitle)}</span>${["HEAT", "RAIN", "FES", "COLD"].map(p => `<button type="button" class="pbtn small" data-theme="${p}-1">${rb(T.th[K.themeOf(p + "-1")])}</button>`).join("")}</div>
        <p class="note">${rb(T.worldHelp)} ${rb(T.themeNote)}</p>
        <div class="row"><button class="pbtn go" id="start" type="submit">${rb(T.start)}</button></div>`;
    app.innerHTML = `<div class="layout title"><div class="side">
      <div id="scr" style="order:1"></div>
      <div class="logo" style="order:2"><div class="t">${rb(T.gameTitle)}</div><div class="s">${rb(T.subtitle)}</div></div>
      <p class="press blink" style="order:4">${rb(T.pressStart)}</p>
      <form class="win" id="enter" style="order:5" novalidate>
        <h2>${rb(ME ? T.playerTitle : T.enterTitle)}</h2>
        ${form}
        <p class="err" id="terr" role="alert"></p>
        <p class="kbd">${rb(T.kbdStart)}</p>
      </form></div><div class="main">
      <div class="win aim" style="order:3"><h2>${rb(T.aimTitle)}</h2><p>${rb(T.aimLead)}</p><ol>${T.aims.map(x => `<li>${rbb(x)}</li>`).join("")}</ol><p class="note">${rb(T.aimNote)}</p></div>
      <div class="win" style="order:6"><h2>${rb(T.rulesTitle)}</h2><ul class="rules">${T.rules.map(x => `<li>${rb(x)}</li>`).join("")}</ul></div>
      <div class="win" style="order:7"><h2>${rb(T.dataTitle)}</h2><div class="row">${labBtn()}<button class="pbtn" id="dlPast">⬇ ${rb(T.dlPast)}</button></div><p class="note">${rb(T.dlNote)}</p></div></div></div>`;
    const s = screen({ loc: "park", weather: "sun", mode: "title", truckX: -60 }); put("#scr", s.el);
    const err = m => { document.getElementById("terr").innerHTML = m ? rb(m) : ""; };
    app.querySelectorAll("[data-theme]").forEach(b => b.onclick = () => { document.getElementById("code").value = b.dataset.theme; SND.click(); });
    document.getElementById("enter").onsubmit = async e => {
      e.preventDefault(); err("");
      const w = cleanCode(document.getElementById("code").value);
      const name = ME ? ME.name : document.getElementById("name").value.trim().replace(/\s+/g, " ");
      const pin = ME ? ME.pin : document.getElementById("pin").value.trim();
      if (!name || name.length > 12) return err(T.badName);
      if (!/^[0-9]{4}$/.test(pin)) return err(T.badPass);
      if (!w) { document.getElementById("code").focus(); return err(T.needCode); }
      const btn = document.getElementById("start"), label = btn.innerHTML;
      btn.disabled = true; btn.innerHTML = rb(T.connecting);
      const r = await enter(w, name, pin);
      btn.disabled = false; btn.innerHTML = label;
      if (!r.ok) {
        return err(r.error === "pin_wrong" ? fill(T.passWrong, { n: r.left }) : r.error === "pin_locked" ? fill(T.passLocked, { n: r.minutes }) :
          r.error === "bad_name" ? T.badName : r.error === "bad_pin" ? T.badPass : r.error === "bad_world" ? T.badWorld : r.error === "class_closed" ? T.classClosed : T.netErr);
      }
      SND.open(); render(); window.scrollTo(0, 0);
    };
    const lo = document.getElementById("logout");
    bindLab();
    if (lo) lo.onclick = () => { if (!lo.dataset.sure) { lo.dataset.sure = 1; lo.innerHTML = rb(T.logoutSure); return; } ME = null; store.del(MEK); S = null; render(); };
    bindDl();
  }

  /* ---------- ranking (players of the same world code) ---------- */
  async function loadRanking(el) {
    if (!el) return;
    if (NET.off) { el.innerHTML = `<p class="note">${rb(T.rankOff)}</p>`; return; }
    el.innerHTML = `<p class="note">${rb(T.rankLoading)}</p>`;
    try {
      const rows = await NET.rpc("kc_ranking", { p_world: S.code });
      if (!rows.length) { el.innerHTML = `<p class="note">${rb(T.rankNone)}</p>`; return; }
      const me = String(S.name).toLowerCase();
      const myIdx = rows.findIndex(r => String(r.name).toLowerCase() === me);
      const show = rows.map((r, i) => ({ r, i })).filter(x => x.i < 10 || x.i === myIdx);
      el.innerHTML = `<table class="hist rank-t"><thead><tr><th>#</th><th>${rb(T.rankName)}</th><th>${rb(T.rankDay)}</th><th>${rb(T.cash)}</th></tr></thead><tbody>${show.map(({ r, i }) => `<tr class="${i === myIdx ? "mine" : ""}"><td class="num">${i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}</td><td>${esc(r.name)}${i === myIdx ? " ◀" : ""}</td><td class="num">${Math.min(r.day, K.DAYS)}/${K.DAYS}</td><td class="num">${yen(r.cash)}</td></tr>`).join("")}</tbody></table><p class="note">${rb(fill(T.rankNote, { c: esc(S.code), n: rows.length }))}</p>`;
    } catch (e) { el.innerHTML = `<p class="note">${rb(T.rankOff)}</p>`; }
  }

  /* ---------- plan (morning) ---------- */
  function renderPlan() {
    const d = world[S.day], dr = S.draft;
    const msg = [
      ...(theme() && d.i === 0 ? [rb(T.thMsg[theme()])] : []),
      rb(fill(T.msgDay, { d: d.i + 1, wd: T.wd[d.wd] })),
      rb(fill(T.msgForecast, { p: d.pop, t: d.ft })),
      d.event ? "🎪 " + rb(fill(T.msgEvent, { ev: T.ev[d.event.id] })) : rb(T.msgNoEvent),
      rb(T.msgAsk)
    ];
    app.innerHTML = `<div class="layout"><div class="side">` + hud() + `<div id="scr"></div>
      <div class="win msg">${lines(msg)}<span class="more blink">▼</span></div>${recentBlock(S.day)}${(setToday(S.day, S.draft, false), pivotBlock())}</div><div class="main">
      <div class="win">
        <h2>${rb(T.where)}</h2>
        <div class="tiles">${K.LOCS.map(L => `<label class="tile"><input type="radio" name="loc" value="${L.id}" ${dr.loc === L.id ? "checked" : ""}><span><span data-ic="${L.id}"></span><span>${rb(T.loc[L.id])}</span><span class="r">${rb(fill(T.rent, { y: yen(L.rent) }))}</span></span></label>`).join("")}</div>
      </div>
      <div class="win">
        <h2>${rb(T.menu)}</h2>
        <p class="note">${rb(T.zeroNote)}</p>
        <div class="items">${K.ITEMS.slice(0, nItems()).map((it, j) => `
          <div class="item ${dr.prep[j] ? "" : "off"}" data-item="${j}">
            <span data-ic="${ICON[j]}"></span>
            <div class="nm">${rb(T.item[it.id])}<small>${rb(fill(T.unitCost, { y: yen(it.cost) }))}</small><small class="offtag">🚫 ${rb(T.offLabel)}</small>
              <button type="button" class="pbtn small offbtn" data-off="${j}">${rb(dr.prep[j] ? T.itemOff : T.itemOn)}</button></div>
            <div class="ctrls">
              <div class="ctrl">${rb(T.price)}<div class="spin"><button type="button" data-pd="${j}" aria-label="−">◀</button><output id="pr${j}">${yen(dr.prices[j])}</output><button type="button" data-pu="${j}" aria-label="+">▶</button></div></div>
              <div class="ctrl">${rb(T.prep)}<div class="spin"><button type="button" data-qd="${j}" aria-label="−5">−</button><input type="number" inputmode="numeric" min="0" max="${K.MAXPREP}" value="${dr.prep[j]}" data-q="${j}" aria-label="${esc(AI.plain(T.prep))}"><button type="button" data-qu="${j}" aria-label="+5">＋</button></div>
                <input type="range" class="qr" min="0" max="${K.MAXPREP}" step="5" value="${dr.prep[j]}" data-qr="${j}" aria-label="${esc(AI.plain(T.prep))}"></div>
            </div>
          </div>`).join("")}</div>
        <p class="note">${rb(T.prepHint)}</p>
        <div class="bulk"><span>${rb(T.prepBulk)}</span>${[0.5, 0.8, 1.2, 1.5].map(f => `<button type="button" class="pbtn small" data-scale="${f}">×${f}</button>`).join("")}<button type="button" class="pbtn small" id="fitCap">${rb(T.fitCap)}</button></div>
        <div class="sets">
          <h3>📋 ${rb(T.setsTitle)}</h3>
          <p class="note">${rb(T.setsNote)}</p>
          <div class="chips" id="setChips"></div>
          <div class="setrow"><input type="text" id="setName" maxlength="12" placeholder="${esc(AI.plain(T.setNamePh))}" aria-label="${esc(AI.plain(T.setNamePh))}"><button type="button" class="pbtn small" id="setSave">💾 ${rb(T.setSave)}</button></div>
          ${S.log.length ? `<label class="fld fromday"><span>${rb(T.fromDay)}</span><select id="fromDay"><option value="">${esc(AI.plain(T.fromDayPick))}</option>${S.log.map(({ dec, res }, i) => `<option value="${i}">${esc(AI.plain(fill(T.fromDayOpt, { d: i + 1, loc: T.loc[dec.loc], w: K.WEATHER[world[i].weather], y: yen(res.profit) })))} — ${qtyText(dec.prep)}</option>`).reverse().join("")}</select></label>` : ""}
          <p class="setmsg" id="setMsg" role="status"></p>
        </div>
      </div>
      <div class="win">
        <h2>${rb(T.memo)}</h2>
        <div class="row" style="margin-bottom:10px">${labBtn()}</div>
        <textarea id="memo" rows="2" maxlength="200" placeholder="${esc(AI.plain(T.memoPh))}">${esc(dr.memo || "")}</textarea>
        <div class="sum" id="sum"></div>
        <div class="row"><button class="pbtn go" id="open">${rb(T.open)}</button><span class="err" id="err" role="alert"></span></div>
        <p class="kbd">${rb(T.kbdPlan)}</p>
      </div>` + shopHTML() + histBlock() + `</div></div>`;
    const evAt = loc => !!(d.event && d.event.loc === loc);
    const s = screen({ loc: dr.loc, weather: d.fw, event: evAt(dr.loc), mode: "idle" }); put("#scr", s.el);
    icons(4); bindRecent(); bindPivot();
    const sync = () => {
      const L = K.LOCS.find(l => l.id === S.draft.loc);
      const food = S.draft.prep.reduce((t, q, j) => t + q * K.ITEMS[j].cost, 0), total = food + L.rent;
      const cap = K.capOf(S.up), units = S.draft.prep.reduce((a, b) => a + b, 0);
      const allRev = S.draft.prep.reduce((t, q, j) => t + q * S.draft.prices[j], 0);
      document.getElementById("sum").innerHTML = `<div>${rb(T.maxRev)}<b>${yen(allRev)}</b></div><div>${rb(T.maxProfit)}<b class="${cls(allRev - total)}">${yen(allRev - total)}</b></div><div>${rb(T.costFood)}<b>${yen(food)}</b></div><div>${rb(T.costRent)}<b>${yen(L.rent)}</b></div><div>${rb(T.costTotal)}<b>${yen(total)}</b></div><div>${rb(T.afterCash)}<b class="${cls(S.cash - total)}">${yen(S.cash - total)}</b></div><div>${rb(T.fridge)}<b class="${units > cap ? "neg" : ""}">${units} / ${cap}</b></div>`;
      const poor = total > S.cash, full = units > cap;
      document.getElementById("open").disabled = poor || full;
      document.getElementById("err").innerHTML = full ? rb(fill(T.capErr, { n: cap })) : poor ? rb(T.tooPoor) : "";
      save();
    };
    app.querySelectorAll("input[name=loc]").forEach(el => el.addEventListener("change", () => { S.draft.loc = el.value; SND.click(); s.sc.set({ loc: el.value, event: evAt(el.value) }); sync(); refreshPivot(); }));
    const steps = K.ITEMS.slice(0, nItems()).map(K.priceSteps);
    const movePrice = (j, k) => {
      const a = steps[j]; let i = a.indexOf(S.draft.prices[j]); if (i < 0) i = a.indexOf(K.ITEMS[j].ref);
      i = Math.max(0, Math.min(a.length - 1, i + k)); S.draft.prices[j] = a[i];
      document.getElementById("pr" + j).textContent = yen(a[i]); SND.click(); sync();
      const pr = pivotRaw(); if ((pr.rows || []).concat(pr.cols || []).includes("price")) refreshPivot();
    };
    app.querySelectorAll("[data-pd]").forEach(b => b.onclick = () => movePrice(+b.dataset.pd, -1));
    app.querySelectorAll("[data-pu]").forEach(b => b.onclick = () => movePrice(+b.dataset.pu, 1));
    const n = nItems();
    const showQ = j => {
      const v = S.draft.prep[j]; app.querySelector(`[data-q="${j}"]`).value = v; app.querySelector(`[data-qr="${j}"]`).value = v;
      app.querySelector(`[data-item="${j}"]`).classList.toggle("off", !v);
      app.querySelector(`[data-off="${j}"]`).innerHTML = rb(v ? T.itemOff : T.itemOn);
    };
    /* withdraw an item from today's menu (= prepare 0) and bring it back with the amount it had before */
    S.draft.keep = S.draft.keep || [];
    app.querySelectorAll("[data-off]").forEach(b => b.onclick = () => {
      const j = +b.dataset.off; SND.click();
      if (S.draft.prep[j]) { S.draft.keep[j] = S.draft.prep[j]; setQ(j, 0); }
      else setQ(j, S.draft.keep[j] || 20);
    });
    const setQ = (j, v, quiet) => { v = Math.max(0, Math.min(K.MAXPREP, Math.round(+v || 0))); S.draft.prep[j] = v; showQ(j); if (!quiet) sync(); };
    const setAll = (q, quiet) => { for (let j = 0; j < n; j++) if (q[j] != null) setQ(j, q[j], true); if (!quiet) sync(); };
    const r5 = v => Math.round(v / 5) * 5;
    app.querySelectorAll("[data-q]").forEach(el => el.addEventListener("change", () => setQ(+el.dataset.q, el.value)));
    app.querySelectorAll("[data-qr]").forEach(el => el.addEventListener("input", () => setQ(+el.dataset.qr, el.value)));
    /* − / ＋ move by 5; holding the button repeats, faster and faster */
    const hold = (b, k) => {
      let t = null, n0 = 0;
      const step = () => { const j = +b.dataset[k === -1 ? "qd" : "qu"]; setQ(j, S.draft.prep[j] + 5 * k); };
      const stop = () => { clearTimeout(t); t = null; };
      b.addEventListener("pointerdown", e => { e.preventDefault(); SND.click(); step(); n0 = 0; const go = () => { n0++; step(); t = setTimeout(go, n0 < 5 ? 140 : n0 < 15 ? 70 : 35); }; t = setTimeout(go, 400); });
      ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, stop));
      b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); SND.click(); step(); } });
    };
    app.querySelectorAll("[data-qd]").forEach(b => hold(b, -1));
    app.querySelectorAll("[data-qu]").forEach(b => hold(b, 1));
    app.querySelectorAll("[data-scale]").forEach(b => b.onclick = () => { SND.click(); setAll(S.draft.prep.map(q => r5(q * +b.dataset.scale))); });
    document.getElementById("fitCap").onclick = () => {
      SND.click(); const cap = K.capOf(S.up), units = S.draft.prep.reduce((a, b) => a + b, 0);
      if (units <= cap || !units) return;
      const f = cap / units, q = S.draft.prep.map(v => Math.floor(v * f / 5) * 5);
      setAll(q);
    };
    /* named sets of quantities (kept in the save, so they follow the player to another PC) */
    const smsg = (k, v) => { const el = document.getElementById("setMsg"); el.innerHTML = k ? rb(fill(T[k], v || {})) : ""; };
    const drawSets = () => {
      document.getElementById("setChips").innerHTML = S.sets.length ? S.sets.map((x, i) => `<span class="chip"><button type="button" class="pbtn small" data-set="${i}"><b>${esc(x.n)}</b> <small>${qtyText(x.q)}</small></button><button type="button" class="pbtn small del" data-setdel="${i}" aria-label="${esc(AI.plain(T.setDel))}: ${esc(x.n)}" title="${esc(AI.plain(T.setDel))}">×</button></span>`).join("") : `<p class="note">${rb(T.setsEmpty)}</p>`;
      app.querySelectorAll("[data-set]").forEach(b => b.onclick = () => { const x = S.sets[+b.dataset.set]; SND.click(); setAll(x.q); smsg("setApplied", { n: esc(x.n) }); });
      app.querySelectorAll("[data-setdel]").forEach(b => b.onclick = () => {
        if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "?"; b.classList.add("warn"); return; }
        S.sets.splice(+b.dataset.setdel, 1); save(); drawSets(); smsg("");
      });
    };
    document.getElementById("setSave").onclick = () => {
      const inp = document.getElementById("setName");
      const name = inp.value.trim().replace(/\s+/g, " ").slice(0, 12) || [K.LOCS.find(l => l.id === S.draft.loc).emoji, K.WEATHER[d.fw]].join("");
      const q = S.draft.prep.slice(0, n), i = S.sets.findIndex(x => x.n === name);
      if (i >= 0) S.sets[i].q = q;
      else { if (S.sets.length >= 8) return smsg("setsFull"); S.sets.push({ n: name, q }); }
      inp.value = ""; SND.click(); save(); drawSets(); smsg("setSaved", { n: esc(name) });
    };
    document.getElementById("setName").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); document.getElementById("setSave").click(); } });
    const fd = document.getElementById("fromDay");
    if (fd) fd.onchange = () => { if (fd.value === "") return; const x = S.log[+fd.value]; SND.click(); setAll(x.dec.prep); smsg("setApplied", { n: esc(AI.plain(fill(T.fromDayShort, { d: +fd.value + 1 }))) }); fd.value = ""; };
    drawSets();
    document.getElementById("memo").addEventListener("input", e => { S.draft.memo = e.target.value; save(); });
    document.getElementById("open").onclick = () => {
      const dec = { loc: S.draft.loc, prices: S.draft.prices.slice(), prep: S.draft.prep.slice(), memo: (S.draft.memo || "").trim() };
      const res = K.runDay(d, dec, S.rep, S.up, K.rulesOf(S.code));
      S.log.push({ dec, res, vo: voicesFor(d, dec, res) }); S.draft.memo = "";
      S.cash += res.profit; S.rep = res.repAfter; S.phase = "result";
      S.newBadges = checkBadges();
      save(true); SND.open(); renderBusiness(); window.scrollTo(0, 0);
    };
    bindHud(); bindHist(); bindShop(); sync();
  }

  /* ---------- business animation (the day is already saved; this only replays it) ---------- */
  function renderBusiness() {
    const d = world[S.day], { dec, res } = S.log[S.log.length - 1];
    const missed = d.fw !== d.weather;
    app.innerHTML = `<div class="layout"><div class="side"><div class="win hud"><span><span class="k">${rb(T.dayLabel)}</span><b>${S.day + 1}</b>/${K.DAYS}</span><span><span class="k">${rb(T.revenue)}</span><b id="liveRev">${yen(0)}</b></span>${sndBtn()}</div>
      <div id="scr"></div>
      <div class="win msg">${lines([rb(fill(T.selling, { loc: T.loc[dec.loc] })), missed ? "‼ " + rb(fill(T.missMsg, { w: T.weather[d.weather] })) : rb(fill(T.weatherNow, { w: T.weather[d.weather], t: d.temp }))])}</div></div><div class="main">
      <div class="win">
        <div class="live">${res.items.map((x, j) => `<div class="lrow"><span data-ic="${ICON[j]}"></span><div class="meter" id="m${j}">${Array.from({ length: Math.min(x.prep, 40) }, () => "<i></i>").join("")}</div><span class="cnt"><span id="c${j}">0</span> / ${x.prep}<span id="so${j}"></span></span></div>`).join("")}</div>
        <div class="voices">${(S.log[S.log.length - 1].vo || []).map((v, i) => `<p class="line" style="animation-delay:${1.5 + i * 1.2}s">💬 ${voiceText(v)}</p>`).join("")}</div>
        <p class="row" style="margin:14px 0 0"><button class="pbtn" id="skip">▶▶ ${rb(T.skip)}</button></p>
        <p class="kbd">${rb(T.kbdSkip)}</p>
      </div></div></div>`;
    icons(4);
    const s = screen({ loc: dec.loc, weather: d.weather, event: !!(d.event && d.event.loc === dec.loc) }); put("#scr", s.el);
    const cnt = res.items.map(() => 0); let rev = 0, finished = false;
    const show = j => {
      const x = res.items[j], n = Math.min(x.prep, 40), on = x.prep ? Math.round(cnt[j] / x.prep * n) : 0;
      document.getElementById("c" + j).textContent = cnt[j];
      document.querySelectorAll(`#m${j} i`).forEach((el, k) => el.classList.toggle("on", k < on));
      const so = document.getElementById("so" + j);
      if (x.soldOut && cnt[j] >= x.prep && !so.innerHTML) { so.innerHTML = `<span class="stamp">${rb(T.soldout)}</span>`; document.getElementById("m" + j).classList.add("out"); SND.bad(); }
    };
    const done = () => {
      if (finished) return; finished = true;
      res.items.forEach((x, j) => { cnt[j] = x.sold; show(j); });
      document.getElementById("liveRev").textContent = yen(res.revenue);
      setTimeout(() => { if (document.getElementById("skip")) { SND.fanfare(); renderResult(); window.scrollTo(0, 0); } }, 700);
    };
    s.sc.day(res.items.map(x => x.sold), res.items.some(x => x.soldOut), {
      onBuy(list) {
        if (finished) return;
        list.forEach(j => { cnt[j] = Math.min(res.items[j].sold, cnt[j] + 1); rev += res.items[j].price; show(j); });
        document.getElementById("liveRev").textContent = yen(Math.min(rev, res.revenue)); SND.coin();
      },
      onDone: done
    }, { yen: 2 * dec.prices.filter((p, j) => dec.prep[j] > 0 && K.priceFactor(dec.loc, j, p) < 0.8).length });
    document.getElementById("skip").onclick = () => s.sc.skip();
    bindHud();
  }

  /* ---------- result ---------- */
  function renderResult() {
    const d = world[S.day], { dec, res } = S.log[S.log.length - 1];
    const last = S.day + 1 >= K.DAYS;
    const msg = [rb(fill(T.resultMsg, { d: d.i + 1 }))];
    if (d.fw !== d.weather) msg.push(rb(T.forecastMiss));
    msg.push(res.profit >= 0 ? rb(fill(T.profitMsg, { y: yen(res.profit) })) : rb(fill(T.lossMsg, { y: yen(-res.profit) })));
    if (res.repAfter > res.repBefore) msg.push(rb(T.repUp)); else if (res.repAfter < res.repBefore) msg.push(rb(T.repDown));
    app.innerHTML = `<div class="layout"><div class="side">` + hud() + `<div id="scr"></div>
      <div class="win msg">${lines(msg)}</div>${recentBlock(S.day - 1)}${(setToday(S.log.length - 1, dec, true), pivotBlock())}</div><div class="main">
      <div class="win">
        <h2>${rb(fill(T.resultTitle, { d: d.i + 1 }))}</h2>
        <div class="scroll"><table class="res">
          <thead><tr><th></th><th>${rb(T.price)}</th><th>${rb(T.prep)}</th><th>${rb(T.sold)}</th><th>${rb(T.waste)}</th><th>${rb(T.revenue)}</th></tr></thead>
          <tbody>${res.items.map((x, j) => `<tr><td><span data-ic="${ICON[j]}"></span>${rb(T.item[x.id])}${x.soldOut ? `<span class="stamp">${rb(T.soldout)}</span>` : ""}</td><td>${yen(x.price)}</td><td>${x.prep}</td><td>${x.sold}</td><td>${x.waste}</td><td>${yen(x.revenue)}</td></tr>`).join("")}</tbody>
        </table></div>
        <div class="sum">
          <div>${rb(T.revenue)}<b>${yen(res.revenue)}</b></div>
          <div>${rb(T.costFood)}<b>${yen(-res.food)}</b></div>
          <div>${rb(T.costRent)}<b>${yen(-res.rent)}</b></div>
          <div>${rb(T.profit)}<b class="big ${cls(res.profit)}">${res.profit < 0 ? "" : "+"}${yen(res.profit)}</b></div>
        </div>
        ${(S.newBadges || []).length ? `<div class="newb">${rb(T.badgeGet)}<br>${S.newBadges.map(id => `<span>${rb(badgeName(id))}</span>`).join("")}</div>` : ""}
        ${dec.memo ? `<div class="memo"><div class="k">${rb(T.memo)}</div><div>${esc(dec.memo)}</div><div class="note">${rb(T.memoCheck)}</div></div>` : ""}
        ${snsBlock(S.log.length - 1)}
        <div class="vbox"><div class="k">${rb(T.voicesTitle)}</div>${(S.log[S.log.length - 1].vo || []).map(v => `<p>💬 ${voiceText(v)}</p>`).join("")}</div>
        ${res.items.some(x => x.soldOut) ? `<p class="note">💡 ${rb(T.soldoutTip)}</p>` : ""}
        <div class="row"><button class="pbtn go" id="next">${rb(last ? T.finish : T.next)}</button></div>
        <p class="kbd">${rb(T.kbdNext)}</p>
      </div>` + histBlock() + `</div></div>`;
    icons(3); bindRecent(); bindPivot();
    const s = screen({ loc: dec.loc, weather: d.weather, event: !!(d.event && d.event.loc === dec.loc), mode: "idle" }); put("#scr", s.el);
    document.getElementById("next").onclick = () => {
      S.day += 1; S.phase = S.day >= K.DAYS ? "end" : "plan"; S.newBadges = [];
      save(true); if (S.phase === "end") SND.fanfare(); else SND.click(); render(); window.scrollTo(0, 0);
    };
    bindHud(); bindHist();
  }

  /* ---------- end ---------- */
  function renderEnd() {
    const profits = S.log.map(x => x.res.profit), total = profits.reduce((a, b) => a + b, 0);
    const max = Math.max(1, ...profits.map(Math.abs));
    const rank = RANKS.filter(v => S.cash >= v).length;
    app.innerHTML = `<div class="layout"><div class="side">` + hud() + `<div id="scr"></div></div><div class="main">
      <div class="win">
        <h2>${rb(T.endTitle)}</h2>
        <div class="rank"><div class="note">${rb(T.rankLabel)}</div><div class="t">${rb(T.ranks[rank])}</div></div>
        <div class="sum">
          <div>${rb(T.finalCash)}<b class="big">${yen(S.cash)}</b></div>
          <div>${rb(T.totalProfit)}<b class="big ${cls(total)}">${total < 0 ? "" : "+"}${yen(total)}</b></div>
        </div>
        <h3>${rb(T.dailyProfit)}</h3>
        <div class="chart" style="grid-template-columns:repeat(${K.DAYS},minmax(0,1fr))" role="img" aria-label="${esc(AI.plain(T.dailyProfit))}">${profits.map((p, i) => `<div title="${i + 1}: ${esc(yen(p))}"><span class="${p >= 0 ? "up" : "dn"}" style="height:${Math.max(1, Math.abs(p) / max * 50)}%"></span></div>`).join("")}</div>
        <div class="axis" style="grid-template-columns:repeat(${K.DAYS},minmax(0,1fr))">${profits.map((p, i) => `<span>${(i + 1) % 5 === 0 || i === 0 ? i + 1 : ""}</span>`).join("")}</div>
        <p>${rb(T.endAsk)}</p>
        <div class="row"><button class="pbtn go" id="again">${rb(T.again)}</button><button class="pbtn" id="other">${rb(T.other)}</button></div>
      </div>
      <div class="win"><h2>🏆 ${rb(T.rankTitle)}</h2><div id="rankEnd"></div></div>
      <div class="win"><h2>${rb(fill(T.badgesTitle, { a: S.badges.length, b: BADGES.length }))}</h2>${badgeGrid()}</div>` + histBlock(true) + `</div></div>`;
    const s = screen({ loc: S.log.length ? S.log[S.log.length - 1].dec.loc : "park", weather: "sun", event: true, mode: "end" }); put("#scr", s.el);
    loadRanking(document.getElementById("rankEnd"));
    const ag = document.getElementById("again");
    ag.onclick = () => { if (!ag.dataset.sure) { ag.dataset.sure = 1; ag.innerHTML = rb(T.sure); return; } S = fresh(S.code, S.name); save(true); render(); window.scrollTo(0, 0); };
    document.getElementById("other").onclick = () => { S = null; render(); window.scrollTo(0, 0); };
    bindHud(); bindHist();
  }

  /* ---------- history + downloads ---------- */
  /* Recent days beside the plan: what happened, so today's choice can lean on the data.
   * today = index of the day being planned (or just played); rows with its weekday get a ★. */
  const RKEY = "ds-kc-recentN";
  function recentBlock(today) {
    const v = store.get(RKEY), n = v == null ? 7 : v, wd = world[Math.min(Math.max(today, 0), K.DAYS - 1)].wd;
    const open = !matchMedia("(max-width:959px)").matches || store.get(RKEY + "-open") === true;
    const items = Math.max(K.BASE, ...S.log.map(e => e.res.items.length));
    const rows = S.log.map((e, i) => ({ e, i })).slice(n ? -n : 0).reverse().map(({ e: { dec, res }, i }) => {
      const d = world[i], same = d.wd === wd;
      return `<tr class="${same ? "same" : ""}"><td class="num">${same ? "★" : ""}${i + 1}<small>${rb(T.wdShort[d.wd])}</small></td>
        <td class="wx">☂${d.pop}%<br>${K.WEATHER[d.weather]}${d.temp}℃${d.event ? " 🎪" : ""}</td>
        <td><span data-ic="${dec.loc}" class="mini" title="${esc(AI.plain(T.loc[dec.loc]))}"></span></td>
        ${Array.from({ length: items }, (_, j) => { const it = res.items[j]; return it ? `<td class="num ${it.soldOut ? "so" : ""}"><small class="pr">${yen(it.price)}</small>${it.sold}/${it.prep}${it.soldOut ? "✕" : ""}</td>` : "<td></td>"; }).join("")}
        <td class="num ${cls(res.profit)}">${yen(res.profit)}<small class="${cls(followers(res.repAfter) - followers(res.repBefore))}">👥${followers(res.repAfter) - followers(res.repBefore) > 0 ? "+" : ""}${followers(res.repAfter) - followers(res.repBefore)}</small></td></tr>${dec.memo ? `<tr class="rmemo ${same ? "same" : ""}"><td></td><td colspan="${items + 3}">💡 ${esc(dec.memo)}</td></tr>` : ""}`;
    }).join("");
    return `<details class="win recent" id="recent" data-today="${today}" ${open ? "open" : ""}><summary>📒 ${rb(T.recentTitle)}</summary>
      ${S.log.length ? "" : "<!--"}<div class="rbar">${[7, 14, 0].map(k => `<button type="button" class="pbtn small ${k === n ? "on" : ""}" data-rn="${k}">${k ? rb(fill(T.recentN, { n: k })) : rb(T.recentAll)}</button>`).join("")}</div>${S.log.length ? "" : "-->"}
      ${S.log.length ? `<div class="rscroll"><table class="rtab"><thead><tr><th>${rb(T.h_day)}</th><th>${rb(T.recentWeather)}</th><th>${rb(T.loc_)}</th>${K.ITEMS.slice(0, items).map(it => `<th><span data-ic="${it.id}" class="mini"></span></th>`).join("")}<th>${rb(T.profit)}</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="note">${rb(T.recentNote)}</p>` : `<p class="note">${rb(T.recentNone)}</p>`}</details>`;
  }
  function bindRecent() {
    const box = document.getElementById("recent"); if (!box) return;
    box.addEventListener("toggle", () => { if (matchMedia("(max-width:959px)").matches) store.set(RKEY + "-open", box.open); });
    box.querySelectorAll("[data-rn]").forEach(b => b.onclick = () => {
      store.set(RKEY, +b.dataset.rn); SND.click();
      const t = document.createElement("div"); t.innerHTML = recentBlock(+box.dataset.today);
      box.replaceWith(t.firstElementChild); icons(2); bindRecent();
    });
  }
  /* A simple pivot table under the recent results: rows × columns, the mean of one value, with the number of days. */
  const PKEY = "ds-kc-pivot";
  const PAX = ["location", "weekday", "weekend", "weather", "fweather", "fpop", "temp", "ftemp", "event", "month", "price"];
  const PMET = ["profit", "revenue", "sold", "soldout", "rain", "days"];
  const PEMO = { location: "📍", weekday: "📅", weekend: "🗓", weather: "🌦", fweather: "📡", fpop: "☂", temp: "🌡", ftemp: "🌡", event: "🎪", month: "🗓", price: "💴",
    m_profit: "💰", m_revenue: "🧾", m_sold: "🛍", m_soldout: "🈵", m_rain: "☔", m_days: "📅" };
  const pivotRaw = () => {
    const r = Object.assign({ src: S.log.length ? "mine" : "past", metric: "profit", item: "curry" }, store.get(PKEY) || {});
    if (!Array.isArray(r.rows)) { r.rows = [r.a1 && r.a1 !== "all" ? r.a1 : "location"]; r.cols = r.a2 && r.a2 !== "none" ? [r.a2] : (r.a1 ? [] : ["weekend"]); }   // older one-axis settings
    if (r.src === "mine" && !S.log.length) r.src = "past";
    if (r.metric !== "sold" && r.metric !== "soldout") { r.rows = r.rows.filter(a => a !== "price"); r.cols = (r.cols || []).filter(a => a !== "price"); }
    delete r.a1; delete r.a2;
    return r;
  };
  /* "Things I wonder about": each question sets the pivot table */
  const PQ = [
    ["wk", { metric: "profit", rows: ["location"], cols: ["weekend"] }],
    ["rain", { metric: "profit", rows: ["weather"], cols: ["location"] }],
    ["pop", { metric: "profit", rows: ["fpop"], cols: ["location"] }],
    ["hot", { metric: "sold", item: "lemonade", rows: ["temp"], cols: [] }],
    ["cold", { metric: "sold", item: "curry", rows: ["temp"], cols: [] }],
    ["price", { metric: "sold", item: "lemonade", rows: ["price"], cols: ["location"] }],
    ["bdCurry", { metric: "sold", item: "curry", rows: ["location", "price"], cols: [] }],
    ["bdLemon", { metric: "sold", item: "lemonade", rows: ["location", "price"], cols: [] }],
    ["bdCrepe", { metric: "sold", item: "crepe", rows: ["location", "price"], cols: [] }],
    ["soldout", { metric: "soldout", item: "curry", rows: ["location"], cols: ["weekend"] }],
    ["event", { metric: "profit", rows: ["event"], cols: ["location"] }],
    ["wday", { metric: "profit", rows: ["weekday"], cols: ["location"] }],
    ["month", { metric: "profit", rows: ["month"], cols: ["location"] }],
    ["crepe", { metric: "sold", item: "crepe", rows: ["location"], cols: ["weekend"] }],
    ["fcast", { metric: "rain", rows: ["fpop"], cols: [] }],
    ["mine", { src: "mine", metric: "profit", rows: ["location"], cols: ["weekend"] }],
    ["rainPark", { metric: "profit", rows: ["location", "weather"], cols: ["weekend"] }],
    ["curryLoc", { metric: "sold", item: "curry", rows: ["location"], cols: ["weather"] }],
    ["lemonLoc", { metric: "sold", item: "lemonade", rows: ["location"], cols: ["weekend"] }],
    ["revenue", { metric: "revenue", rows: ["location"], cols: ["weekend"] }],
    ["days", { metric: "days", rows: ["location"], cols: ["weekend"] }],
    ["tempLoc", { metric: "profit", rows: ["temp"], cols: ["location"] }],
    ["ftemp", { metric: "sold", item: "lemonade", rows: ["ftemp"], cols: [] }],
    ["fweather", { metric: "profit", rows: ["fweather"], cols: ["location"] }],
    ["popSold", { metric: "sold", item: "curry", rows: ["fpop"], cols: [] }],
    ["soLemon", { metric: "soldout", item: "lemonade", rows: ["temp"], cols: [] }],
    ["soWeather", { metric: "soldout", item: "crepe", rows: ["weather"], cols: ["location"] }],
    ["evCrepe", { metric: "sold", item: "crepe", rows: ["event"], cols: ["location"] }],
    ["priceCurry", { metric: "sold", item: "curry", rows: ["price"], cols: ["location"] }],
    ["priceCrepe", { metric: "sold", item: "crepe", rows: ["price"], cols: ["location"] }],
    ["monthLemon", { metric: "sold", item: "lemonade", rows: ["month"], cols: [] }],
    ["monthRain", { metric: "rain", rows: ["month"], cols: [] }],
    ["mineWeather", { src: "mine", metric: "profit", rows: ["weather"], cols: ["location"] }]
  ];
  const PQSHOW = 13;
  let PCELLS = [], PFMT = v => v, PMETRIC = "";
  /* histogram of one cell's days, shown while the pointer is on the cell (a tap on phones) */
  function histSVG(vals, o) {
    o = o || {};
    const W = o.W || 300, H = o.H || 120, lo = Math.min(...vals), hi = Math.max(...vals), big = !!o.W;
    const two = PMETRIC === "soldout" || PMETRIC === "rain";
    /* finer bins: about 1.5 × √n of them (5 to 30), on round edges (1, 2, 2.5, 3, 4, 5 × 10ⁿ) */
    let step = 1, start = lo, k = 1;
    if (two) { step = 50; start = 0; k = 2; }
    else if (hi > lo && o.step) { step = o.step; start = Math.floor(lo / step) * step; k = Math.max(1, Math.floor((hi - start) / step) + 1); }
    else if (hi > lo) {
      const raw = (hi - lo) / (o.bins || Math.max(5, Math.min(30, Math.ceil(Math.sqrt(vals.length) * 1.5))));
      const p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
      step = [10, 5, 4, 3, 2.5, 2, 1].find(x => x <= f) * p;   // round down → at least the target number of bins
      if (PMETRIC === "sold" && step < 1) step = 1;
      start = Math.floor(lo / step) * step; k = Math.max(1, Math.floor((hi - start) / step) + 1);
    }
    const cnt = Array(k).fill(0);
    vals.forEach(v => { cnt[Math.min(k - 1, Math.max(0, Math.floor((v - start) / step + 1e-9)))]++; });
    const top = Math.max(...cnt), bw = W / k, end = start + step * k;
    const X = v => (v - start) / (end - start) * W;
    const m = vals.reduce((a, b) => a + b, 0) / vals.length, sorted = vals.slice().sort((a, b) => a - b);
    const med = (sorted[(sorted.length - 1) >> 1] + sorted[sorted.length >> 1]) / 2;
    const bt = i => (two ? (i ? "100%" : "0%") : `${PFMT(start + i * step)} ～ ${PFMT(start + (i + 1) * step)}`);
    const bars = cnt.map((n, i) => n ? `<rect x="${(i * bw + 0.5).toFixed(1)}" y="${(H - n / top * (H - 14)).toFixed(1)}" width="${Math.max(1, bw - 1).toFixed(1)}" height="${(n / top * (H - 14)).toFixed(1)}" fill="var(--yt)" opacity=".85"><title>${esc(AI.plain(fill(T.histBar, { r: bt(i), n })))}</title></rect>${big && bw > 16 ? `<text x="${(i * bw + bw / 2).toFixed(1)}" y="${(H - n / top * (H - 14) - 3).toFixed(1)}" text-anchor="middle" font-size="11" fill="var(--fg)">${n}</text>` : ""}` : "").join("");
    const zero = PMETRIC === "profit" && start < 0 && end > 0 ? `<line x1="${X(0).toFixed(1)}" x2="${X(0).toFixed(1)}" y1="8" y2="${H}" stroke="var(--dim)" stroke-width="1"/>` : "";
    const mx = two ? (m / 100) * W : X(m);
    const nt = big ? 6 : 2, ticks = two ? [[0, 0.25], [100, 0.75]] : Array.from({ length: nt + 1 }, (_, i) => [start + (end - start) * i / nt, i / nt]);
    return `<svg viewBox="0 0 ${W} ${H + 2}" width="${W}" height="${H + 2}" role="img" aria-label="${esc(AI.plain(fill(T.histTitle, { n: vals.length })))}">
      <text x="2" y="9" font-size="10" fill="var(--dim)">${top}</text><line x1="0" x2="${W}" y1="${H - (H - 14)}" y2="${H - (H - 14)}" stroke="var(--dash)" stroke-dasharray="2 3"/>
      ${bars}${zero}<line x1="${mx.toFixed(1)}" x2="${mx.toFixed(1)}" y1="8" y2="${H}" stroke="var(--r)" stroke-width="2" stroke-dasharray="4 3"/><line x1="0" x2="${W}" y1="${H + 1}" y2="${H + 1}" stroke="var(--dim)"/></svg>
      <div class="hx">${ticks.map(([v, f]) => `<span style="left:${(f * 100).toFixed(0)}%">${PFMT(v)}</span>`).join("")}</div>
      <div class="hs"><span style="color:var(--r)">┆ ${rb(T.st_mean)} ${PFMT(m)}</span><span>${rb(T.st_median)} ${PFMT(med)}</span></div>
      ${big ? `<p class="note">${rb(fill(T.histStep, { w: two ? "—" : PFMT(step), k }))}</p>` : ""}`;
  }
  function showHist(td, ev) {
    const x = PCELLS[+td.dataset.ci]; if (!x || !x.vals) return;
    let tip = document.getElementById("ptip");
    if (!tip) { tip = document.createElement("div"); tip.id = "ptip"; tip.className = "ptip"; tip.setAttribute("role", "tooltip"); document.body.appendChild(tip); }
    tip.innerHTML = `<div class="ht">📊 ${rb(fill(T.histTitle, { n: x.n }))}</div>${histSVG(x.vals)}`;
    tip.hidden = false;
    const r = td.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
    let left = r.right + 8, top = r.top + r.height / 2 - th / 2;
    if (left + tw > innerWidth - 8) left = r.left - tw - 8;
    if (left < 8) { left = Math.max(8, Math.min(innerWidth - tw - 8, r.left + r.width / 2 - tw / 2)); top = r.bottom + 8; if (top + th > innerHeight - 8) top = r.top - th - 8; }
    tip.style.left = left + "px"; tip.style.top = Math.max(8, Math.min(innerHeight - th - 8, top)) + "px";
  }
  /* the big view: the finest bins by default, buttons for coarser / finer, and the full summary */
  function openHist(td) {
    const x = PCELLS[+td.dataset.ci]; if (!x || !x.vals) return;
    hideHist();
    const name = td.dataset.nm || "", n = x.vals.length;
    /* bin widths on a ladder of round numbers (1, 2, 2.5, 5 × 10ⁿ) giving 2-80 bins; start with the finest */
    const lo = Math.min(...x.vals), hi = Math.max(...x.vals), range = hi - lo, ladder = [];
    if (range > 0) for (let e = Math.floor(Math.log10(range / 60)) - 1; e <= Math.ceil(Math.log10(range)); e++)
      [1, 2, 2.5, 5].forEach(m => { const st = m * Math.pow(10, e), k = Math.floor(range / st) + 1; if (k >= 2 && k <= 80 && (PMETRIC !== "sold" || st >= 1)) ladder.push(st); });
    let idx = 0;
    const ov = document.createElement("div"); ov.className = "hov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    const s = x.vals.slice().sort((a, b) => a - b), mean = s.reduce((a, b) => a + b, 0) / n;
    const q = p => { const i = (n - 1) * p, a = Math.floor(i), b = Math.ceil(i); return s[a] + (s[b] - s[a]) * (i - a); };
    const sd = n > 1 ? Math.sqrt(s.reduce((a, v) => a + (v - mean) * (v - mean), 0) / (n - 1)) : NaN;
    const stats = [[T.st_n, rb(fill(T.nDays, { n }))], [T.st_mean, PFMT(mean)], [T.st_median, PFMT(q(0.5))], [T.st_min, PFMT(s[0])], [T.st_max, PFMT(s[n - 1])], [T.st_sd, Number.isFinite(sd) ? PFMT(sd) : "—"]];
    const draw = () => {
      const w = Math.min(760, innerWidth - 60);
      ov.innerHTML = `<div class="hbox win"><button type="button" class="pbtn small hx-close" id="hClose">✕ ${rb(T.close)}</button>
        <div class="ht">📊 ${rb(fill(T.histTitle, { n }))}${name ? ` <small>${name}</small>` : ""}</div>
        ${PMETRIC === "soldout" || PMETRIC === "rain" ? "" : `<div class="hbins"><span>${rb(T.histBins)}</span><button type="button" class="pbtn small" id="hLess" ${idx >= ladder.length - 1 ? "disabled" : ""}>− ${rb(T.histCoarse)}</button><button type="button" class="pbtn small" id="hMore" ${idx <= 0 ? "disabled" : ""}>＋ ${rb(T.histFine)}</button></div>`}
        <div class="hbig">${histSVG(x.vals, { W: w, H: Math.round(w * 0.42), step: ladder[idx] })}</div>
        <div class="hstats">${stats.map(([k, v]) => `<div><span>${rb(k)}</span><b>${v}</b></div>`).join("")}</div></div>`;
      ov.querySelector("#hClose").onclick = close;
      const l = ov.querySelector("#hLess"), m = ov.querySelector("#hMore");
      if (l) l.onclick = () => { idx = Math.min(ladder.length - 1, idx + 1); SND.click(); draw(); ov.querySelector("#hLess").focus(); };
      if (m) m.onclick = () => { idx = Math.max(0, idx - 1); SND.click(); draw(); ov.querySelector("#hMore").focus(); };
    };
    const key = e => { if (e.key === "Escape") { e.stopPropagation(); close(); } };
    const close = () => { ov.remove(); document.removeEventListener("keydown", key, true); td.focus && td.focus(); };
    ov.addEventListener("click", e => { if (e.target === ov) close(); });
    document.addEventListener("keydown", key, true);
    document.body.appendChild(ov); draw(); ov.querySelector("#hClose").focus();
  }
  const hideHist = () => { const t = document.getElementById("ptip"); if (t) t.hidden = true; };
  window.addEventListener("scroll", hideHist, { passive: true });
  /* "today" in the pivot: the day being planned (only what is known beforehand: place, weekday, forecast, event, price)
   * or the day just played (also the real weather and temperature). Its row and column get a 📍 and a blue tint. */
  let PHL = null, PSRC = null;
  const setToday = (i, dec, actual) => { PSRC = [i, dec, actual]; };
  const buildToday = () => {
    if (!PSRC) { PHL = null; return; }
    const [i, dec, actual] = PSRC, d = world[i]; if (!d || !dec) { PHL = null; return; }
    const items = {}; K.ITEMS.forEach((it, j) => { items[it.id] = { price: dec.prices[j] }; });
    PHL = { actual, d: { day: i + 1, month: d.month, wd: d.wd, location: dec.loc, fw: d.fw, ft: d.ft, pop: d.pop, weather: d.weather, temp: d.temp, eventHere: !!(d.event && d.event.loc === dec.loc), items } };
  };
  const todayKey = (a, item) => (!PHL || (!PHL.actual && (a === "weather" || a === "temp")) ? null : LAB.keyOf(a, PHL.d, item)[0]);
  function pivotBlock() {
    buildToday();
    const raw = pivotRaw();
    const open = !matchMedia("(max-width:959px)").matches || store.get(PKEY + "-open") === true;
    const P = h => esc(AI.plain(h));
    const R = LAB.pivot(labCtx(), raw), c = R.cfg, im = c.metric === "sold" || c.metric === "soldout";
    const sel = (id, v, opts) => `<select id="${id}">${opts.map(([k, l]) => `<option value="${k}" ${String(k) === String(v) ? "selected" : ""}>${l}</option>`).join("")}</select>`;
    const axOpts = PAX.filter(a => a !== "price" || im).map(a => [a, PEMO[a] + " " + P(T["ax_" + a])]);
    const none = [["", "— " + P(T.ax_none)]];
    const chip = (k, v, on, html) => `<button type="button" class="pchip ${on ? "on" : ""}" data-pv="${k}" data-v="${v}" aria-pressed="${on}">${html}</button>`;
    /* row axes 1-3 and column axes 1-2: an axis already used earlier is not offered again */
    const used = (list, upto) => list.slice(0, upto);
    const rowSel = k => { const taken = used(R.rows, k); return k > R.rows.length ? "" : `<label><span>↕ ${rb(T.pivotRow)} ${k + 1}</span>${sel("pvR" + k, R.rows[k] || "", (k ? none : []).concat(axOpts.filter(o => !taken.includes(o[0]))))}</label>`; };
    const colSel = k => { const taken = R.rows.concat(used(R.cols, k)); return k > R.cols.length ? "" : `<label><span>↔ ${rb(T.pivotCol)} ${k + 1}</span>${sel("pvC" + k, R.cols[k] || "", none.concat(axOpts.filter(o => !taken.includes(o[0]))))}</label>`; };
    const same = p => (p.src || "past") === c.src && p.metric === c.metric && (!p.item || p.item === c.item) && p.rows.join() === R.rows.join() && p.cols.join() === R.cols.join();
    const more = store.get(PKEY + "-more") === true;
    const qs = `<div class="pq"><div class="pl">🤔 ${rb(T.pqTitle)}</div><div class="pqs">${PQ.map(([k, p], i) => `<button type="button" class="pqb ${same(p) ? "on" : ""}" data-pq="${k}" ${p.src === "mine" && !S.log.length ? "disabled" : ""} ${i >= PQSHOW && !more && !same(p) ? "hidden" : ""}>${rb(T.pq[k])}</button>`).join("")}
      <button type="button" class="pqb pqmore" id="pqMore">${more ? "▲ " + rb(T.pqLess) : "▼ " + rb(fill(T.pqMore, { n: PQ.length - PQSHOW }))}</button></div></div>`;
    const ctl = qs + `<div class="pchips"><span class="pl">${rb(T.srcLabel)}</span>${chip("src", "mine", c.src === "mine", "📒 " + rb(T.src_mine)).replace("<button", S.log.length ? "<button" : "<button disabled")}${chip("src", "past", c.src !== "mine", "📚 " + rb(T.src_past))}</div>
      <div class="pchips"><span class="pl">${rb(T.pivotVal)}</span>${PMET.map(m => chip("metric", m, c.metric === m, PEMO["m_" + m] + " " + rb(T["m_" + m]))).join("")}</div>
      ${im || R.rows.includes("price") || R.cols.includes("price") ? `<div class="pchips"><span class="pl">${rb(T.itemSel)}</span>${R.items.map(i => chip("item", i, c.item === i, `<span data-ic="${i}" class="mini"></span> ${rb(T.item[i])}`)).join("")}</div>` : ""}
      <div class="pctl">${[0, 1, 2].map(rowSel).join("")}</div><div class="pctl">${[0, 1].map(colSel).join("")}</div>
      <p class="note">${rb(T.pivotMulti)}</p>`;
    /* names: a pixel icon for places */
    /* does a header (keys of the first lv+1 axes) fit today? axes not known today are skipped; none known → no mark */
    const fits = (axes, keys, upto) => { let any = false; for (let i = 0; i <= upto; i++) { const t = todayKey(axes[i], c.item); if (t == null) continue; if (t !== keys[i]) return false; any = true; } return any; };
    const rowT = r => R.rows.length > 0 && fits(R.rows, r.keys, R.rows.length - 1), colT = q => R.cols.length > 0 && fits(R.cols, q.keys, R.cols.length - 1);
    const pin = on => (on ? "📍" : "");
    const nm = (axis, k) => (axis === "location" ? `<span data-ic="${k}" class="mini"></span> ` : "") + R.label(axis, k);
    const vals = [];
    R.rowKeys.forEach(r => R.colKeys.forEach(q => { const x = R.cell(r.id, q.id); if (x) vals.push(x.mean); }));
    const lo = Math.min(...vals), hi = Math.max(...vals);
    /* the crown goes to the best cell with at least 3 days (one lucky day should not win) */
    const sure = []; R.rowKeys.forEach(r => R.colKeys.forEach(q => { const x = R.cell(r.id, q.id); if (x && x.n >= 3) sure.push(x.mean); }));
    const top = sure.length > 1 ? Math.max(...sure) : NaN;
    const shade = v => hi > lo ? `style="background:rgba(248,184,0,${(0.08 + 0.42 * (v - lo) / (hi - lo)).toFixed(2)})"` : "";
    PCELLS = []; PFMT = R.fmt; PMETRIC = c.metric;
    const ci = x => (c.metric === "days" ? "" : `data-ci="${PCELLS.push(x) - 1}"`);
    const tag = (rkeys, qkeys) => esc(AI.plain(R.rows.map((a, i) => R.label(a, rkeys[i])).concat(R.cols.map((a, i) => R.label(a, qkeys[i]))).join(" × ") || T.ax_all));
    const cell = x => x ? `<td class="num" ${ci(x)} ${shade(x.mean)}>${x.mean === top && x.n >= 3 ? "👑" : ""}${R.fmt(x.mean)}<small>${x.n}</small></td>` : `<td class="num dim">—</td>`;
    const tot = (x, cls) => x ? `<td class="num ${cls}" ${ci(x)}>${R.fmt(x.mean)}<small>${x.n}</small></td>` : `<td class="num dim ${cls}">—</td>`;
    const nr = Math.max(1, R.rows.length), hasCols = R.cols.length > 0;
    /* header: one row per column axis, cells merged where the outer key repeats */
    let head = "";
    const corner = R.rows.length ? R.rows.map(a => `${PEMO[a]} ${rb(T["ax_" + a])}`).join(" ／ ") : rb(T.ax_all);
    if (!hasCols) head = `<tr><th colspan="${nr}">${corner}</th><th>${PEMO["m_" + c.metric]} ${rb(T["m_" + c.metric])}</th></tr>`;
    else R.cols.forEach((a, lv) => {
      let cells = "", k = 0;
      while (k < R.colKeys.length) {
        let n = 1; const pre = R.colKeys[k].keys.slice(0, lv + 1).join("|");
        while (k + n < R.colKeys.length && R.colKeys[k + n].keys.slice(0, lv + 1).join("|") === pre) n++;
        const on = fits(R.cols, R.colKeys[k].keys, lv);
        cells += `<th colspan="${n}" class="${lv < R.cols.length - 1 ? "grp" : ""} ${on ? "tdh" : ""}">${pin(on)}${nm(a, R.colKeys[k].keys[lv])}</th>`; k += n;
      }
      head += `<tr>${lv === R.cols.length - 1 ? `<th colspan="${nr}" class="corner">${corner}</th>` : `<th colspan="${nr}" class="corner ax">${PEMO[a]} ${rb(T["ax_" + a])}</th>`}${cells}${lv === 0 ? `<th rowspan="${R.cols.length}" class="totc">${rb(T.ax_all)}</th>` : ""}</tr>`;
    });
    /* body: row names merged (rowspan) where the outer key repeats */
    const rk = R.rowKeys.length ? R.rowKeys : [{ id: "", keys: [] }];
    let body = "", anyT = false;
    rk.forEach((r, i) => {
      let names = "";
      if (!R.rows.length) names = `<th class="rn">${rb(T.ax_all)}</th>`;
      R.rows.forEach((a, lv) => {
        const pre = r.keys.slice(0, lv + 1).join("|");
        if (i > 0 && rk[i - 1].keys.slice(0, lv + 1).join("|") === pre) return;
        let n = 1; while (i + n < rk.length && rk[i + n].keys.slice(0, lv + 1).join("|") === pre) n++;
        const on = fits(R.rows, r.keys, lv);
        names += `<th rowspan="${n}" class="rn ${lv < R.rows.length - 1 ? "grp" : ""} ${on ? "tdh" : ""}">${pin(on)}${nm(a, r.keys[lv])}</th>`;
      });
      const rt = rowT(r); if (rt || R.colKeys.some(colT)) anyT = true;
      body += `<tr class="${rt ? "tdy" : ""}">${names}${(hasCols ? R.colKeys : [{ id: "", keys: [] }]).map(q => { const ct = hasCols && colT(q); return cell(R.cell(r.id, q.id)).replace("<td ", `<td data-nm="${tag(r.keys, q.keys)}" ${ct || rt ? `data-t="${ct && rt ? 2 : 1}"` : ""} `); }).join("")}${hasCols ? tot(R.rowTot(r.id), "tot") : ""}</tr>`;
    });
    /* footer: column totals and the grand total */
    const foot = R.rows.length ? `<tr class="ftot"><th colspan="${nr}">${rb(T.ax_all)}</th>${(hasCols ? R.colKeys : [{ id: "" }]).map(q => tot(hasCols ? R.colTot(q.id) : R.total, "")).join("")}${hasCols ? tot(R.total, "tot") : ""}</tr>` : "";
    return `<details class="win pivot" id="pivot" ${open ? "open" : ""}><summary>🧮 ${rb(T.pivotTitle)}</summary>${ctl}
      ${R.total ? `<div class="rscroll"><table class="ptab">${head}${body}${foot}</table></div>${anyT ? `<p class="note ptoday">📍 ${rb(PHL.actual ? T.pivotTodayDone : T.pivotToday)}</p>` : ""}<p class="note">${rb(T.pivotNote)}${c.metric !== "days" ? " " + rb(T.histHint) : ""}</p>` : `<p class="note">${rb(T.recentNone)}</p>`}</details>`;
  }
  function refreshPivot() {
    const box = document.getElementById("pivot"); if (!box) return;
    const t = document.createElement("div"); t.innerHTML = pivotBlock(); box.replaceWith(t.firstElementChild); icons(2); bindPivot();
  }
  function bindPivot() {
    hideHist();
    const box = document.getElementById("pivot"); if (!box) return;
    box.addEventListener("toggle", () => { if (matchMedia("(max-width:959px)").matches) store.set(PKEY + "-open", box.open); });
    const upd = patch => {
      const raw = pivotRaw(), v = id => { const e = document.getElementById(id); return e ? e.value : ""; };
      raw.rows = [v("pvR0"), v("pvR1"), v("pvR2")].filter(Boolean);
      raw.cols = [v("pvC0"), v("pvC1")].filter(Boolean);
      Object.assign(raw, patch || {});
      raw.rows = [...new Set(raw.rows)]; raw.cols = [...new Set(raw.cols)].filter(a => !raw.rows.includes(a));
      store.set(PKEY, raw); SND.click();
      const t = document.createElement("div"); t.innerHTML = pivotBlock(); box.replaceWith(t.firstElementChild); icons(2); bindPivot();
    };
    box.querySelectorAll("select").forEach(s => s.addEventListener("change", () => upd()));
    box.querySelectorAll("td[data-ci]").forEach(td => {
      td.addEventListener("mouseenter", e => { if (matchMedia("(hover:hover)").matches) showHist(td, e); });
      td.addEventListener("mouseleave", hideHist);
      td.addEventListener("click", () => openHist(td));
      td.tabIndex = 0; td.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); openHist(td); } });
    });
    const sc = box.querySelector(".rscroll"); if (sc) sc.addEventListener("scroll", hideHist, { passive: true });
    box.querySelectorAll("[data-pv]").forEach(b => b.onclick = () => upd({ [b.dataset.pv]: b.dataset.v }));
    document.getElementById("pqMore").onclick = () => { store.set(PKEY + "-more", store.get(PKEY + "-more") !== true); upd(); };
    box.querySelectorAll("[data-pq]").forEach(b => b.onclick = () => { const p = PQ.find(q => q[0] === b.dataset.pq)[1]; upd(Object.assign({ src: "past", item: "curry" }, JSON.parse(JSON.stringify(p)))); });
  }
  /* SNS reactions after a day: the posts follow the hidden reputation rules (a big sell-out, a too high price,
   * a bargain day in v2 worlds), so students can work out what moves the stars. Same day → same posts. */
  const HANDLES = ["hungry_taro", "lunch_queen", "rain_or_shine", "curry_fan99", "parkwalker", "study_break", "sweets_lover", "office_bee"];
  function snsBlock(i) {
    const e = S.log[i]; if (!e) return "";
    const { dec, res } = e, d = world[i], loc = T.loc[dec.loc];
    let seed = (i + 1) * 7919 + String(S.code).split("").reduce((a, ch) => a + ch.charCodeAt(0), 0);
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const posts = [];
    (res.shortItems || []).forEach(id => posts.push([2, fill(T.snsShort, { item: T.item[id] })]));
    if (res.high) { const j = dec.prices.findIndex((p, k) => p > K.ITEMS[k].ref * 1.4); posts.push([2, fill(T.snsHigh, { item: T.item[K.ITEMS[j].id], y: yen(dec.prices[j]) })]); }
    if (res.bargain) { const j = dec.prices.findIndex((p, k) => p <= K.ITEMS[k].ref * K.REP2.BARGAIN); posts.push([5, fill(T.snsBargain, { loc, item: T.item[K.ITEMS[Math.max(0, j)].id] })]); }
    const best = res.items.filter(x => x.sold > 0 && !(res.shortItems || []).includes(x.id)).sort((a, b) => b.sold - a.sold)[0];
    if (best) posts.push([4, fill(T.snsGood, { loc, item: T.item[best.id] })]);
    if (!posts.length) posts.push([3, T.snsPlain]);
    const up = followers(res.repAfter) - followers(res.repBefore);
    return `<div class="sns"><div class="k">📱 ${rb(T.snsTitle)} <span class="fd ${cls(up)}">👥 ${up > 0 ? "+" : ""}${up}</span></div>${posts.slice(0, 4).map(([st, t]) => {
      const h = HANDLES[Math.floor(rnd() * HANDLES.length)], likes = Math.round((5 + rnd() * 60) * res.repAfter * (st >= 4 ? 2 : 1));
      return `<div class="post"><span class="av" aria-hidden="true">${["🙂", "😋", "🧑", "👩", "🧒", "👨"][Math.floor(rnd() * 6)]}</span><div><div class="ph">@${h} <span class="st">${"★".repeat(st)}${"☆".repeat(5 - st)}</span></div><p>${rb(t)}</p><div class="pl">❤️ ${likes}</div></div></div>`;
    }).join("")}</div>`;
  }
  function histBlock(open) {
    const rows = S.log.map(({ dec, res }, i) => { const d = world[i]; return `<tr><td class="num">${i + 1}</td><td>${rb(T.wdShort[d.wd])}</td><td>${rb(T.loc[dec.loc])}</td><td>${K.WEATHER[d.weather]} ${d.temp}℃</td><td>${d.event ? "🎪" : ""}</td><td class="num ${cls(res.profit)}">${yen(res.profit)}</td><td class="m">${esc(dec.memo || "")}</td></tr>`; }).reverse().join("");
    return `<div class="win">
      <details ${open ? "open" : ""}><summary>▶ ${rb(T.history)}</summary>
        ${S.log.length ? `<div class="scroll"><table class="hist"><thead><tr><th>${rb(T.h_day)}</th><th>${rb(T.h_wd)}</th><th>${rb(T.loc_)}</th><th>${rb(T.actual)}</th><th>${rb(T.event)}</th><th>${rb(T.profit)}</th><th>${rb(T.memo)}</th></tr></thead><tbody>${rows}</tbody></table></div>` : `<p class="note">${rb(T.noHistory)}</p>`}
      </details>
      ${open ? "" : `<details id="rankD"><summary>🏆 ${rb(T.rankTitle)}</summary><div id="rankBox"></div></details>
      <details><summary>${rb(fill(T.badgesTitle, { a: S.badges.length, b: BADGES.length }))}</summary>${badgeGrid()}</details>`}
      <div class="row" style="margin-top:10px">${labBtn()}<button class="pbtn" id="dlMine" ${S.log.length ? "" : "disabled"}>⬇ ${rb(T.dlMine)}</button><button class="pbtn" id="dlPast">⬇ ${rb(T.dlPast)}</button></div>
      <p class="note">${rb(T.dlNote)}</p>
      <div class="row"><button class="pbtn" id="reset">${rb(T.restart)}</button><button class="pbtn" id="toStart">${rb(T.changeWorld)}</button></div>
    </div>`;
  }
  function download(name, text) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
    a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function bindDl() {
    const s = document.getElementById("dlPast");
    if (s) s.onclick = () => download("kitchencar_past_365days.csv", K.toCSV(K.pastRows()));
    const m = document.getElementById("dlMine");
    if (m) m.onclick = () => download(myFile(), K.toCSV(myRows()));
  }
  function bindHist() {
    bindDl(); bindLab();
    const rd = document.getElementById("rankD");
    if (rd) rd.addEventListener("toggle", () => { if (rd.open) loadRanking(document.getElementById("rankBox")); });
    const r = document.getElementById("reset");
    r.onclick = () => { if (r.dataset.sure) { S = fresh(S.code, S.name); save(true); render(); window.scrollTo(0, 0); return; } r.dataset.sure = 1; r.innerHTML = rb(T.sure); };
    document.getElementById("toStart").onclick = () => { S = null; render(); window.scrollTo(0, 0); };
  }

  /* light / dark background (remembered in this browser; first time follows the device setting) */
  function themeBtn() {
    const b = document.getElementById("theme"), root = document.documentElement;
    const label = () => { const k = root.dataset.theme === "light" ? T.themeDark : T.themeLight; b.innerHTML = rb(k); b.setAttribute("aria-label", AI.plain(k)); };
    label();
    b.onclick = () => { const n = root.dataset.theme === "light" ? "dark" : "light"; root.dataset.theme = n; try { localStorage.setItem("ds-kc-theme", n); } catch (e) {} label(); };
  }
  async function render() {
    const [U] = await loadAll(["i18n"], lang);
    T = U.ui; apply(lang); fillText(T); document.title = AI.plain(T.gameTitle);
    themeBtn();
    document.getElementById("home").href = `../../index.html?lang=${lang}`;
    if (window.LAB && window.LAB.isOpen()) window.LAB.refresh(labCtx());
    if (!S) return renderTitle();
    ({ plan: renderPlan, result: renderResult, end: renderEnd })[S.phase]();
  }
  /* PC keyboard: Enter = main action, 1/2/3 = location, Enter/Space while selling = skip. */
  document.addEventListener("keydown", e => {
    if (document.querySelector(".hov")) return;   // the big histogram is open
    if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey || (window.LAB && window.LAB.isOpen())) return;
    const tg = e.target, typing = tg && (/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) || tg.isContentEditable);
    const skip = document.getElementById("skip");
    if (skip && (e.key === "Enter" || e.key === " ") && !typing) { e.preventDefault(); skip.click(); return; }
    if (typing || (tg && tg.tagName === "BUTTON" && e.key !== "Enter")) return;
    if (e.key === "Enter" && !(tg && tg.tagName === "BUTTON")) {
      const b = ["open", "next", "cont", "start"].map(id => document.getElementById(id)).find(x => x && !x.disabled);
      if (b) { e.preventDefault(); b.click(); }
    } else if (/^[123]$/.test(e.key)) {
      const r = app.querySelectorAll("input[name=loc]")[+e.key - 1];
      if (r && !r.checked) { r.checked = true; r.dispatchEvent(new Event("change")); }
    }
  });
  langSelect(document.getElementById("lang"), lang, v => { lang = v; render(); });
  render();
})();
