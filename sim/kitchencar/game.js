/* game.js — screens of the kitchen-car simulation. Texts come from i18n/<lang>.json;
 * the save data (per world code) never contains text, so switching language never touches progress. */
(function () {
  const { rb, esc, fill, detect, loadAll, langSelect, apply, fillText, locale } = window.AI;
  const K = window.KC;
  const app = document.getElementById("app");
  const SAVE = "ds-kc:", LAST = "ds-kc-last";
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  let lang = detect(), T = null, S = null, world = null, confirmReset = false;

  const yen = v => fill(T.yen, { v: new Intl.NumberFormat(locale(lang)).format(Math.abs(v)), s: v < 0 ? "−" : "" });
  const cls = v => (v > 0 ? "pos" : v < 0 ? "neg" : "");
  const stars = r => { const n = Math.round((r - 0.7) / 0.45 * 4) + 1; return "★".repeat(n) + "☆".repeat(5 - n); };
  const cleanCode = c => String(c || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 16);

  function fresh(code) {
    return { code, day: 0, cash: K.START_CASH, rep: 1, phase: "plan", log: [], draft: { loc: "office", prices: K.ITEMS.map(i => i.ref), prep: [40, 30, 30], memo: "" } };
  }
  function save() { if (S) { store.set(SAVE + S.code, S); store.set(LAST, S.code); } }
  function load(code) { world = K.makeWorld(code, "game"); S = store.get(SAVE + code) || fresh(code); save(); }

  /* ---------- start ---------- */
  function renderStart() {
    const last = store.get(LAST), lastSave = last && store.get(SAVE + last);
    const code = last || "DS2026";
    app.innerHTML = `
      <p>${rb(T.lead)}</p>
      <div class="card">
        <h2>${rb(T.rulesTitle)}</h2>
        <ul class="rules">${T.rules.map(x => `<li>${rb(x)}</li>`).join("")}</ul>
      </div>
      <div class="card">
        <label style="display:grid;gap:4px;max-width:320px"><b>${rb(T.worldCode)}</b><input type="text" id="code" value="${esc(code)}" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
        <p class="note">${rb(T.worldHelp)}</p>
        <div class="go">
          ${lastSave && lastSave.day > 0 ? `<button class="btn primary" id="cont">${rb(fill(T.cont, { d: Math.min(lastSave.day + 1, K.DAYS), c: esc(last) }))}</button>` : ""}
          <button class="btn ${lastSave && lastSave.day > 0 ? "" : "primary"}" id="start">${rb(T.start)}</button>
        </div>
      </div>
      ${dlBlock(false)}`;
    const go = () => { const c = cleanCode(document.getElementById("code").value) || "DS2026"; load(c); render(); };
    document.getElementById("start").onclick = go;
    document.getElementById("code").addEventListener("keydown", e => { if (e.key === "Enter") go(); });
    const ct = document.getElementById("cont");
    if (ct) ct.onclick = () => { load(last); render(); };
    bindDl();
  }

  /* ---------- status bar ---------- */
  function statusBar() {
    return `<div class="status">
      <div><span class="s">${rb(T.world)}</span><b style="font-size:16px">${esc(S.code)}</b></div>
      <div><span class="s">${rb(T.dayLabel)}</span><b>${Math.min(S.day + 1, K.DAYS)}</b> / ${K.DAYS}</div>
      <div><span class="s">${rb(T.cash)}</span><b>${yen(S.cash)}</b></div>
      <div><span class="s">${rb(T.rep)}</span><b style="color:var(--acc)" title="${S.rep}">${stars(S.rep)}</b></div>
    </div>`;
  }
  function morningBox(d) {
    return `<div class="morning">
      <div class="mbox"><div class="s">${rb(T.dayLabel)}</div><div class="v">${rb(fill(T.dayN, { d: d.i + 1 }))} · ${rb(T.wd[d.wd])}</div></div>
      <div class="mbox"><div class="s">${rb(T.forecast)}</div><div class="v">${K.WEATHER[d.fw]} ${rb(T.weather[d.fw])} · ${rb(fill(T.tempC, { t: d.ft }))}</div></div>
      <div class="mbox ${d.event ? "ev" : ""}"><div class="s">${rb(T.event)}</div><div class="v">${d.event ? "🎪 " + rb(T.ev[d.event.id]) : rb(T.noEvent)}</div></div>
    </div>`;
  }

  /* ---------- plan ---------- */
  function renderPlan() {
    const d = world[S.day], dr = S.draft;
    app.innerHTML = statusBar() + `
      <div class="card"><h2>${rb(T.morning)}</h2>${morningBox(d)}</div>
      <div class="card">
        <h2>${rb(T.decide)}</h2>
        <h3>${rb(T.where)}</h3>
        <div class="locs">${K.LOCS.map(L => `<label class="loc"><input type="radio" name="loc" value="${L.id}" ${dr.loc === L.id ? "checked" : ""}><span><span class="e">${L.emoji}</span><span class="n">${rb(T.loc[L.id])}</span><span class="r">${rb(fill(T.rent, { y: yen(L.rent) }))}</span></span></label>`).join("")}</div>
        <h3>${rb(T.menu)}</h3>
        <p class="note">${rb(T.zeroNote)}</p>
        <div class="items">${K.ITEMS.map((it, j) => `
          <div class="item">
            <div class="nm">${it.emoji} ${rb(T.item[it.id])}<small>${rb(fill(T.unitCost, { y: yen(it.cost) }))}</small></div>
            <label>${rb(T.price)}<select data-price="${j}">${K.priceSteps(it).map(p => `<option value="${p}" ${p === dr.prices[j] ? "selected" : ""}>${yen(p)}</option>`).join("")}</select></label>
            <label>${rb(T.prep)}<div class="step"><button type="button" data-dec="${j}" aria-label="−10">−</button><input type="number" inputmode="numeric" min="0" max="${K.MAXPREP}" step="5" value="${dr.prep[j]}" data-prep="${j}"><button type="button" data-inc="${j}" aria-label="+10">＋</button></div></label>
          </div>`).join("")}</div>
        <h3>${rb(T.memo)}</h3>
        <textarea id="memo" rows="2" maxlength="200" placeholder="${esc(AI.plain(T.memoPh))}">${esc(dr.memo || "")}</textarea>
        <div class="costs" id="costs"></div>
        <div class="go"><button class="btn primary" id="open">🚚 ${rb(T.open)}</button><span class="err" id="err" role="alert"></span></div>
      </div>` + histBlock();
    const sync = () => {
      const L = K.LOCS.find(l => l.id === S.draft.loc);
      const food = S.draft.prep.reduce((s, q, j) => s + q * K.ITEMS[j].cost, 0), total = food + L.rent;
      document.getElementById("costs").innerHTML = `<div>${rb(T.costFood)}<b>${yen(food)}</b></div><div>${rb(T.costRent)}<b>${yen(L.rent)}</b></div><div>${rb(T.costTotal)}<b>${yen(total)}</b></div><div>${rb(T.afterCash)}<b class="${cls(S.cash - total)}">${yen(S.cash - total)}</b></div>`;
      const bad = total > S.cash;
      document.getElementById("open").disabled = bad;
      document.getElementById("err").innerHTML = bad ? rb(T.tooPoor) : "";
      save();
    };
    app.querySelectorAll("input[name=loc]").forEach(el => el.addEventListener("change", () => { S.draft.loc = el.value; sync(); }));
    document.getElementById("memo").addEventListener("input", e => { S.draft.memo = e.target.value; save(); });
    app.querySelectorAll("[data-price]").forEach(el => el.addEventListener("change", () => { S.draft.prices[+el.dataset.price] = +el.value; sync(); }));
    const setPrep = (j, v) => {
      v = Math.max(0, Math.min(K.MAXPREP, Math.round(+v || 0)));
      S.draft.prep[j] = v; app.querySelector(`[data-prep="${j}"]`).value = v; sync();
    };
    app.querySelectorAll("[data-prep]").forEach(el => el.addEventListener("change", () => setPrep(+el.dataset.prep, el.value)));
    app.querySelectorAll("[data-inc]").forEach(el => el.onclick = () => setPrep(+el.dataset.inc, S.draft.prep[+el.dataset.inc] + 10));
    app.querySelectorAll("[data-dec]").forEach(el => el.onclick = () => setPrep(+el.dataset.dec, S.draft.prep[+el.dataset.dec] - 10));
    document.getElementById("open").onclick = () => {
      const dec = { loc: S.draft.loc, prices: S.draft.prices.slice(), prep: S.draft.prep.slice(), memo: (S.draft.memo || "").trim() };
      S.draft.memo = "";
      const res = K.runDay(d, dec, S.rep);
      S.log.push({ dec, res });
      S.cash += res.profit; S.rep = res.repAfter; S.phase = "result";
      save(); render(); window.scrollTo(0, 0);
    };
    bindHist(); sync();
  }

  /* ---------- result ---------- */
  function renderResult() {
    const d = world[S.day], { dec, res } = S.log[S.log.length - 1];
    const missed = d.fw !== d.weather;
    const last = S.day + 1 >= K.DAYS;
    app.innerHTML = statusBar() + `
      <div class="card">
        <h2>${rb(fill(T.resultTitle, { d: d.i + 1 }))}</h2>
        <div class="morning">
          <div class="mbox"><div class="s">${rb(T.loc_)}</div><div class="v">${K.LOCS.find(l => l.id === dec.loc).emoji} ${rb(T.loc[dec.loc])}</div></div>
          <div class="mbox"><div class="s">${rb(T.actual)}</div><div class="v">${K.WEATHER[d.weather]} ${rb(T.weather[d.weather])} · ${rb(fill(T.tempC, { t: d.temp }))}</div>${missed ? `<div class="miss">${rb(T.forecastMiss)}</div>` : ""}</div>
        </div>
        <div class="scroll"><table class="chars res">
          <thead><tr><th></th><th>${rb(T.price)}</th><th>${rb(T.prep)}</th><th>${rb(T.sold)}</th><th>${rb(T.waste)}</th><th>${rb(T.revenue)}</th></tr></thead>
          <tbody>${res.items.map((x, j) => `<tr><td>${K.ITEMS[j].emoji} ${rb(T.item[x.id])}${x.soldOut ? `<span class="badge">${rb(T.soldout)}</span>` : ""}</td><td>${yen(x.price)}</td><td>${x.prep}</td><td>${x.sold}</td><td>${x.waste}</td><td>${yen(x.revenue)}</td></tr>`).join("")}</tbody>
        </table></div>
        <div class="costs">
          <div>${rb(T.revenue)}<b>${yen(res.revenue)}</b></div>
          <div>${rb(T.costFood)}<b>${yen(-res.food)}</b></div>
          <div>${rb(T.costRent)}<b>${yen(-res.rent)}</b></div>
          <div>${rb(T.profit)}<b class="${cls(res.profit)}" style="font-size:26px">${res.profit < 0 ? "" : "+"}${yen(res.profit)}</b></div>
        </div>
        ${dec.memo ? `<div class="mbox" style="margin:12px 0"><div class="s">${rb(T.memo)}</div><div>${esc(dec.memo)}</div><div class="miss">${rb(T.memoCheck)}</div></div>` : ""}
        <p>${rb(T.rep)}：<b style="color:var(--acc)">${stars(res.repBefore)}</b> → <b style="color:var(--acc)">${stars(res.repAfter)}</b> ${res.repAfter > res.repBefore ? "↑" : res.repAfter < res.repBefore ? "↓" : ""}</p>
        ${res.items.some(x => x.soldOut) ? `<p class="note">💡 ${rb(T.soldoutTip)}</p>` : ""}
        <div class="go"><button class="btn primary" id="next">${rb(last ? T.finish : T.next)} →</button></div>
      </div>` + histBlock();
    document.getElementById("next").onclick = () => {
      S.day += 1; S.phase = S.day >= K.DAYS ? "end" : "plan";
      save(); render(); window.scrollTo(0, 0);
    };
    bindHist();
  }

  /* ---------- end ---------- */
  function renderEnd() {
    const profits = S.log.map(x => x.res.profit), total = profits.reduce((a, b) => a + b, 0);
    const max = Math.max(1, ...profits.map(Math.abs)), W = 400, H = 140, bw = W / K.DAYS, mid = H / 2;
    const bars = profits.map((p, i) => { const h = Math.abs(p) / max * (mid - 12); return `<rect class="${p >= 0 ? "p" : "n"}" x="${i * bw + 2}" y="${p >= 0 ? mid - h : mid}" width="${bw - 4}" height="${Math.max(1, h)}" rx="2"><title>${i + 1}: ${yen(p)}</title></rect>${(i + 1) % 5 === 0 || i === 0 ? `<text x="${i * bw + bw / 2}" y="${H - 1}" text-anchor="middle">${i + 1}</text>` : ""}`; }).join("");
    app.innerHTML = statusBar() + `
      <div class="card">
        <h2>${rb(T.endTitle)}</h2>
        <div class="costs">
          <div>${rb(T.finalCash)}<b class="big">${yen(S.cash)}</b></div>
          <div>${rb(T.totalProfit)}<b class="big ${cls(total)}">${total < 0 ? "" : "+"}${yen(total)}</b></div>
        </div>
        <h3>${rb(T.dailyProfit)}</h3>
        <div class="bars"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(AI.plain(T.dailyProfit))}"><line x1="0" x2="${W}" y1="${mid}" y2="${mid}"/>${bars}</svg></div>
        <p>${rb(T.endAsk)}</p>
        <div class="go">
          <button class="btn primary" id="again">${rb(T.again)}</button>
          <button class="btn" id="other">${rb(T.other)}</button>
        </div>
      </div>` + histBlock(true);
    document.getElementById("again").onclick = () => { if (!confirmReset) { confirmReset = true; document.getElementById("again").innerHTML = rb(T.sure); return; } confirmReset = false; S = fresh(S.code); save(); render(); };
    document.getElementById("other").onclick = () => { S = null; render(); };
    bindHist();
  }

  /* ---------- history + downloads ---------- */
  function histBlock(open) {
    const rows = S.log.map(({ dec, res }, i) => { const d = world[i]; return `<tr><td class="num">${i + 1}</td><td>${rb(T.wdShort[d.wd])}</td><td>${K.LOCS.find(l => l.id === dec.loc).emoji} ${rb(T.loc[dec.loc])}</td><td>${K.WEATHER[d.weather]} ${d.temp}℃</td><td>${d.event ? "🎪" : ""}</td><td class="num ${cls(res.profit)}">${yen(res.profit)}</td><td class="memo">${esc(dec.memo || "")}</td></tr>`; }).reverse().join("");
    return `<div class="card">
      <details ${open || S.log.length ? "open" : ""}><summary>${rb(T.history)}</summary>
        ${S.log.length ? `<div class="scroll"><table class="hist"><thead><tr><th>${rb(T.h_day)}</th><th>${rb(T.h_wd)}</th><th>${rb(T.loc_)}</th><th>${rb(T.actual)}</th><th>${rb(T.event)}</th><th>${rb(T.profit)}</th><th>${rb(T.memo)}</th></tr></thead><tbody>${rows}</tbody></table></div>` : `<p class="note">${rb(T.noHistory)}</p>`}
      </details>
      ${dlBlock(true)}
      <p style="margin-top:14px"><button class="btn" id="reset">${rb(T.restart)}</button> <button class="btn" id="toStart">${rb(T.changeWorld)}</button></p>
    </div>`;
  }
  function dlBlock(mine) {
    return `<div class="${mine ? "" : "card"}">
      ${mine ? "" : `<h2>${rb(T.dataTitle)}</h2>`}
      <div class="dl">${mine ? `<button class="btn" id="dlMine" ${S.log.length ? "" : "disabled"}>⬇ ${rb(T.dlMine)}</button>` : ""}<button class="btn" id="dlSenpai">⬇ ${rb(T.dlSenpai)}</button></div>
      <p class="note">${rb(T.dlNote)}</p>
    </div>`;
  }
  function download(name, text) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
    a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function bindDl() {
    const s = document.getElementById("dlSenpai");
    if (s) s.onclick = () => download("kitchencar_senpai_365days.csv", K.toCSV(K.senpaiRows()));
    const m = document.getElementById("dlMine");
    if (m) m.onclick = () => download(`kitchencar_${S.code}.csv`, K.toCSV([].concat(...S.log.map(({ dec, res }, i) => K.rowsOf(i + 1, world[i], dec, res)))));
  }
  function bindHist() {
    bindDl();
    const r = document.getElementById("reset");
    r.onclick = () => { if (r.dataset.sure) { S = fresh(S.code); save(); render(); return; } r.dataset.sure = 1; r.innerHTML = rb(T.sure); };
    document.getElementById("toStart").onclick = () => { S = null; render(); };
  }

  async function render() {
    const [U] = await loadAll(["i18n"], lang);
    T = U.ui; apply(lang); fillText(T); document.title = AI.plain(T.title);
    document.getElementById("home").href = `../../index.html?lang=${lang}`;
    if (!S) return renderStart();
    ({ plan: renderPlan, result: renderResult, end: renderEnd })[S.phase]();
  }
  langSelect(document.getElementById("lang"), lang, v => { lang = v; render(); });
  render();
})();
