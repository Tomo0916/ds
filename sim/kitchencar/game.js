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
  const ICON = ["curry", "lemonade", "crepe"];
  const RANKS = [150000, 400000, 650000, 850000]; // final money thresholds → rank 0..4
  let lang = detect(), T = null, S = null, world = null, ME = store.get(MEK);

  const yen = v => fill(T.yen, { v: new Intl.NumberFormat(locale(lang)).format(Math.abs(Math.round(v))), s: v < 0 ? "−" : "" });
  const cls = v => (v > 0 ? "pos" : v < 0 ? "neg" : "");
  const stars = r => { const n = Math.max(1, Math.min(5, Math.round((r - 0.7) / 0.45 * 4) + 1)); return "★".repeat(n) + "☆".repeat(5 - n); };
  const cleanCode = c => String(c || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 16);
  const put = (sel, el) => { const h = app.querySelector(sel); if (h) { h.innerHTML = ""; h.appendChild(el); } };
  const icons = scale => app.querySelectorAll("[data-ic]").forEach(h => { if (!h.firstChild) h.appendChild(A.icon(h.dataset.ic, scale)); });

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
    return { code, name, day: 0, cash: K.START_CASH, rep: 1, phase: "plan", log: [], draft: { loc: "office", prices: K.ITEMS.map(i => i.ref), prep: [40, 30, 30], memo: "" } };
  }
  function save(now) { if (!S) return; store.set(meKey(S.code, S.name), S); if (now) pushNow(); else push(); }
  /* Sign in (or create) with world + name + passcode. Falls back to this browser only when the server cannot be reached. */
  async function enter(w, name, pin) {
    let res = null;
    if (!NET.off) { try { res = await NET.rpc("kc_enter", { p_world: w, p_name: name, p_pin: pin }); } catch (e) { res = null; } }
    if (res && res.ok === false) return res;
    if (res && res.name) name = res.name;
    let local = store.get(meKey(w, name));
    const old = store.get(SAVE + w);                       // saves from before names existed
    if (!valid(local) && valid(old)) { local = old; store.del(SAVE + w); }
    const srv = res && valid(res.save) ? res.save : null;
    const s = srv && valid(local) ? (local.log.length > srv.log.length ? local : srv) : srv || (valid(local) ? local : null);
    ME = { world: w, name, pin }; store.set(MEK, ME);
    world = K.makeWorld(w, "game");
    S = s || fresh(w, name); S.code = w; S.name = name; if (S.draft.memo === undefined) S.draft.memo = "";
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
      <span><span class="k">${rb(T.rep)}</span><b class="stars">${stars(S.rep)}</b></span>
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
  const labCtx = () => ({ T, rb, esc, fill, yen, click: () => SND.click() });
  const labBtn = () => `<button class="pbtn labBtn" type="button">${rb(T.labBtn)}</button>`;
  const bindLab = () => app.querySelectorAll(".labBtn").forEach(b => b.onclick = () => { SND.click(); window.LAB.show(labCtx()); });
  const rbb = s => rb(s).replace(/&lt;b&gt;/g, "<b>").replace(/&lt;\/b&gt;/g, "</b>");
  const lines = arr => arr.map((s, i) => `<p class="line" style="animation-delay:${i * 0.55}s">${s}</p>`).join("");

  /* ---------- title ---------- */
  function renderTitle() {
    const w0 = (ME && ME.world) || "DS2026";
    const mine = ME && store.get(meKey(w0, ME.name));
    const canCont = valid(mine) && mine.log.length > 0;
    const form = ME ? `
        <p class="me">👤 <b>${esc(ME.name)}</b> ${rb(T.meSuffix)}</p>
        <label class="fld"><span>${rb(T.worldCode)}</span><input type="text" id="code" value="${esc(w0)}" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
        <p class="note">${rb(T.worldHelp)}</p>
        <div class="row"><button class="pbtn go" id="start" type="submit">${rb(canCont ? fill(T.contDay, { d: Math.min(mine.day + 1, K.DAYS) }) : T.start)}</button><button class="pbtn" id="logout" type="button">${rb(T.logout)}</button></div>` : `
        <label class="fld"><span>${rb(T.nameLabel)}</span><input type="text" id="name" maxlength="12" autocomplete="nickname" spellcheck="false" required></label>
        <p class="note">${rb(T.nameHelp)}</p>
        <label class="fld"><span>${rb(T.passLabel)}</span><input type="password" id="pin" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" required></label>
        <p class="note">${rb(T.passHelp)}</p>
        <label class="fld"><span>${rb(T.worldCode)}</span><input type="text" id="code" value="${esc(w0)}" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
        <p class="note">${rb(T.worldHelp)}</p>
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
    document.getElementById("enter").onsubmit = async e => {
      e.preventDefault(); err("");
      const w = cleanCode(document.getElementById("code").value) || "DS2026";
      const name = ME ? ME.name : document.getElementById("name").value.trim().replace(/\s+/g, " ");
      const pin = ME ? ME.pin : document.getElementById("pin").value.trim();
      if (!name || name.length > 12) return err(T.badName);
      if (!/^[0-9]{4}$/.test(pin)) return err(T.badPass);
      const btn = document.getElementById("start"), label = btn.innerHTML;
      btn.disabled = true; btn.innerHTML = rb(T.connecting);
      const r = await enter(w, name, pin);
      btn.disabled = false; btn.innerHTML = label;
      if (!r.ok) {
        return err(r.error === "pin_wrong" ? fill(T.passWrong, { n: r.left }) : r.error === "pin_locked" ? fill(T.passLocked, { n: r.minutes }) :
          r.error === "bad_name" ? T.badName : r.error === "bad_pin" ? T.badPass : r.error === "bad_world" ? T.badWorld : T.netErr);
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
      rb(fill(T.msgDay, { d: d.i + 1, wd: T.wd[d.wd] })),
      rb(fill(T.msgForecast, { w: T.weather[d.fw], t: d.ft })),
      d.event ? "🎪 " + rb(fill(T.msgEvent, { ev: T.ev[d.event.id] })) : rb(T.msgNoEvent),
      rb(T.msgAsk)
    ];
    app.innerHTML = `<div class="layout"><div class="side">` + hud() + `<div id="scr"></div>
      <div class="win msg">${lines(msg)}<span class="more blink">▼</span></div></div><div class="main">
      <div class="win">
        <h2>${rb(T.where)}</h2>
        <div class="tiles">${K.LOCS.map(L => `<label class="tile"><input type="radio" name="loc" value="${L.id}" ${dr.loc === L.id ? "checked" : ""}><span><span data-ic="${L.id}"></span><span>${rb(T.loc[L.id])}</span><span class="r">${rb(fill(T.rent, { y: yen(L.rent) }))}</span></span></label>`).join("")}</div>
      </div>
      <div class="win">
        <h2>${rb(T.menu)}</h2>
        <p class="note">${rb(T.zeroNote)}</p>
        <div class="items">${K.ITEMS.map((it, j) => `
          <div class="item">
            <span data-ic="${ICON[j]}"></span>
            <div class="nm">${rb(T.item[it.id])}<small>${rb(fill(T.unitCost, { y: yen(it.cost) }))}</small></div>
            <div class="ctrls">
              <div class="ctrl">${rb(T.price)}<div class="spin"><button type="button" data-pd="${j}" aria-label="−">◀</button><output id="pr${j}">${yen(dr.prices[j])}</output><button type="button" data-pu="${j}" aria-label="+">▶</button></div></div>
              <div class="ctrl">${rb(T.prep)}<div class="spin"><button type="button" data-qd="${j}" aria-label="−10">−</button><input type="number" inputmode="numeric" min="0" max="${K.MAXPREP}" value="${dr.prep[j]}" data-q="${j}" aria-label="${esc(AI.plain(T.prep))}"><button type="button" data-qu="${j}" aria-label="+10">＋</button></div></div>
            </div>
          </div>`).join("")}</div>
      </div>
      <div class="win">
        <h2>${rb(T.memo)}</h2>
        <div class="row" style="margin-bottom:10px">${labBtn()}</div>
        <textarea id="memo" rows="2" maxlength="200" placeholder="${esc(AI.plain(T.memoPh))}">${esc(dr.memo || "")}</textarea>
        <div class="sum" id="sum"></div>
        <div class="row"><button class="pbtn go" id="open">${rb(T.open)}</button><span class="err" id="err" role="alert"></span></div>
        <p class="kbd">${rb(T.kbdPlan)}</p>
      </div>` + histBlock() + `</div></div>`;
    const evAt = loc => !!(d.event && d.event.loc === loc);
    const s = screen({ loc: dr.loc, weather: d.fw, event: evAt(dr.loc), mode: "idle" }); put("#scr", s.el);
    icons(4);
    const sync = () => {
      const L = K.LOCS.find(l => l.id === S.draft.loc);
      const food = S.draft.prep.reduce((t, q, j) => t + q * K.ITEMS[j].cost, 0), total = food + L.rent;
      document.getElementById("sum").innerHTML = `<div>${rb(T.costFood)}<b>${yen(food)}</b></div><div>${rb(T.costRent)}<b>${yen(L.rent)}</b></div><div>${rb(T.costTotal)}<b>${yen(total)}</b></div><div>${rb(T.afterCash)}<b class="${cls(S.cash - total)}">${yen(S.cash - total)}</b></div>`;
      const bad = total > S.cash;
      document.getElementById("open").disabled = bad;
      document.getElementById("err").innerHTML = bad ? rb(T.tooPoor) : "";
      save();
    };
    app.querySelectorAll("input[name=loc]").forEach(el => el.addEventListener("change", () => { S.draft.loc = el.value; SND.click(); s.sc.set({ loc: el.value, event: evAt(el.value) }); sync(); }));
    const steps = K.ITEMS.map(K.priceSteps);
    const movePrice = (j, k) => {
      const a = steps[j]; let i = a.indexOf(S.draft.prices[j]); if (i < 0) i = a.indexOf(K.ITEMS[j].ref);
      i = Math.max(0, Math.min(a.length - 1, i + k)); S.draft.prices[j] = a[i];
      document.getElementById("pr" + j).textContent = yen(a[i]); SND.click(); sync();
    };
    app.querySelectorAll("[data-pd]").forEach(b => b.onclick = () => movePrice(+b.dataset.pd, -1));
    app.querySelectorAll("[data-pu]").forEach(b => b.onclick = () => movePrice(+b.dataset.pu, 1));
    const setQ = (j, v) => { v = Math.max(0, Math.min(K.MAXPREP, Math.round(+v || 0))); S.draft.prep[j] = v; app.querySelector(`[data-q="${j}"]`).value = v; sync(); };
    app.querySelectorAll("[data-q]").forEach(el => el.addEventListener("change", () => setQ(+el.dataset.q, el.value)));
    app.querySelectorAll("[data-qd]").forEach(b => b.onclick = () => { SND.click(); setQ(+b.dataset.qd, S.draft.prep[+b.dataset.qd] - 10); });
    app.querySelectorAll("[data-qu]").forEach(b => b.onclick = () => { SND.click(); setQ(+b.dataset.qu, S.draft.prep[+b.dataset.qu] + 10); });
    document.getElementById("memo").addEventListener("input", e => { S.draft.memo = e.target.value; save(); });
    document.getElementById("open").onclick = () => {
      const dec = { loc: S.draft.loc, prices: S.draft.prices.slice(), prep: S.draft.prep.slice(), memo: (S.draft.memo || "").trim() };
      const res = K.runDay(d, dec, S.rep);
      S.log.push({ dec, res }); S.draft.memo = "";
      S.cash += res.profit; S.rep = res.repAfter; S.phase = "result";
      save(true); SND.open(); renderBusiness(); window.scrollTo(0, 0);
    };
    bindHud(); bindHist(); sync();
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
        <p class="row" style="margin:14px 0 0"><button class="pbtn" id="skip">▶▶ ${rb(T.skip)}</button></p>
        <p class="kbd">${rb(T.kbdSkip)}</p>
      </div></div></div>`;
    icons(4);
    const s = screen({ loc: dec.loc, weather: d.weather, event: !!(d.event && d.event.loc === dec.loc) }); put("#scr", s.el);
    const cnt = [0, 0, 0]; let rev = 0, finished = false;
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
    });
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
      <div class="win msg">${lines(msg)}</div></div><div class="main">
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
        ${dec.memo ? `<div class="memo"><div class="k">${rb(T.memo)}</div><div>${esc(dec.memo)}</div><div class="note">${rb(T.memoCheck)}</div></div>` : ""}
        ${res.items.some(x => x.soldOut) ? `<p class="note">💡 ${rb(T.soldoutTip)}</p>` : ""}
        <div class="row"><button class="pbtn go" id="next">${rb(last ? T.finish : T.next)}</button></div>
        <p class="kbd">${rb(T.kbdNext)}</p>
      </div>` + histBlock() + `</div></div>`;
    icons(3);
    const s = screen({ loc: dec.loc, weather: d.weather, event: !!(d.event && d.event.loc === dec.loc), mode: "idle" }); put("#scr", s.el);
    document.getElementById("next").onclick = () => {
      S.day += 1; S.phase = S.day >= K.DAYS ? "end" : "plan";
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
        <div class="chart" role="img" aria-label="${esc(AI.plain(T.dailyProfit))}">${profits.map((p, i) => `<div title="${i + 1}: ${esc(yen(p))}"><span class="${p >= 0 ? "up" : "dn"}" style="height:${Math.max(1, Math.abs(p) / max * 50)}%"></span></div>`).join("")}</div>
        <div class="axis">${profits.map((p, i) => `<span>${(i + 1) % 5 === 0 || i === 0 ? i + 1 : ""}</span>`).join("")}</div>
        <p>${rb(T.endAsk)}</p>
        <div class="row"><button class="pbtn go" id="again">${rb(T.again)}</button><button class="pbtn" id="other">${rb(T.other)}</button></div>
      </div>
      <div class="win"><h2>🏆 ${rb(T.rankTitle)}</h2><div id="rankEnd"></div></div>` + histBlock(true) + `</div></div>`;
    const s = screen({ loc: S.log.length ? S.log[S.log.length - 1].dec.loc : "park", weather: "sun", event: true, mode: "end" }); put("#scr", s.el);
    loadRanking(document.getElementById("rankEnd"));
    const ag = document.getElementById("again");
    ag.onclick = () => { if (!ag.dataset.sure) { ag.dataset.sure = 1; ag.innerHTML = rb(T.sure); return; } S = fresh(S.code, S.name); save(true); render(); window.scrollTo(0, 0); };
    document.getElementById("other").onclick = () => { S = null; render(); window.scrollTo(0, 0); };
    bindHud(); bindHist();
  }

  /* ---------- history + downloads ---------- */
  function histBlock(open) {
    const rows = S.log.map(({ dec, res }, i) => { const d = world[i]; return `<tr><td class="num">${i + 1}</td><td>${rb(T.wdShort[d.wd])}</td><td>${rb(T.loc[dec.loc])}</td><td>${K.WEATHER[d.weather]} ${d.temp}℃</td><td>${d.event ? "🎪" : ""}</td><td class="num ${cls(res.profit)}">${yen(res.profit)}</td><td class="m">${esc(dec.memo || "")}</td></tr>`; }).reverse().join("");
    return `<div class="win">
      <details ${open ? "open" : ""}><summary>▶ ${rb(T.history)}</summary>
        ${S.log.length ? `<div class="scroll"><table class="hist"><thead><tr><th>${rb(T.h_day)}</th><th>${rb(T.h_wd)}</th><th>${rb(T.loc_)}</th><th>${rb(T.actual)}</th><th>${rb(T.event)}</th><th>${rb(T.profit)}</th><th>${rb(T.memo)}</th></tr></thead><tbody>${rows}</tbody></table></div>` : `<p class="note">${rb(T.noHistory)}</p>`}
      </details>
      ${open ? "" : `<details id="rankD"><summary>🏆 ${rb(T.rankTitle)}</summary><div id="rankBox"></div></details>`}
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
    if (m) m.onclick = () => download(`kitchencar_${S.code}_${String(S.name || "").replace(/[^\w-]/g, "") || "me"}.csv`, K.toCSV([].concat(...S.log.map(({ dec, res }, i) => K.rowsOf(i + 1, world[i], dec, res)))));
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
