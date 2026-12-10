/* teacher.js — teacher page of the kitchen-car game (Japanese only).
 * The teacher signs in with the same account as the SQL practice site (Supabase Auth, teacher list public.teachers),
 * makes classes (a 6-letter code each) and follows the students of a class: progress, hypotheses, the same day side by side.
 * The session is shared with the SQL site's teacher page (same storage key on the same origin). */
import { createClient } from "./vendor/supabase.js?v=20261204a";

const K = window.KC, CFG = window.KC_CONFIG || {};
const app = document.getElementById("app");
const sb = CFG.url ? createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true, storageKey: "sqln.auth" } }) : null;
const SQL_TEACHER = "https://tomo0916.github.io/sql-practice/teacher/";
const RANKS = [225000, 600000, 975000, 1275000];             // same as game.js
const ICON = ["🍛", "🍋", "🥞", "🍦"];
const COLORS = ["#e8a317", "#3c8cfc", "#e04a8c", "#2fae5a", "#8a5cf6", "#e0602c", "#1aa3a3", "#9c7a3c"];
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nf = new Intl.NumberFormat("ja-JP");
const yen = v => (v < 0 ? "−" : "") + "¥" + nf.format(Math.abs(Math.round(v)));
const cls = v => (v > 0 ? "pos" : v < 0 ? "neg" : "");
const plain = s => String(s).replace(/\{([^{}|]+)\|([^{}]+)\}/g, "$1");

let T = null;                    // texts of the game (i18n/ja.json → ui)
const S = {
  session: null, teacher: null, classes: null, cls: null, players: [], now: Date.now(), world: null,
  tab: "prog", sort: "cash", auto: store.get("kc-t-auto") !== false, timer: null, loading: false,
  picks: store.get("kc-t-picks") || {}, flt: { day: "", who: "", star: false, draft: true }, cmpDay: null, msg: ""
};

/* ---------- server ---------- */
async function rpc(fn, args) {
  const { data, error } = await sb.rpc(fn, args || {});
  if (error) { const e = new Error(error.message || "error"); e.code = error.code; throw e; }
  return data;
}
const errText = e => {
  const m = (e && e.message) || "";
  if (/not_teacher/.test(m)) return "先生として登録されたアカウントでログインしてください。";
  if (/bad_world/.test(m)) return "ワールドコードは英大文字・数字・ハイフン（16文字まで）で入れてください。";
  if (/bad_name/.test(m)) return "クラス名を入れてください。";
  if (/bad_code/.test(m)) return "クラスコードは英字と数字だけで、4〜12文字にしてください。";
  if (/code_taken/.test(m)) return "そのコードはほかのクラスかワールドで使われています。別のコードにしてください。";
  if (/bad_pin/.test(m)) return "パスコードは4桁の数字です。";
  if (/not_found/.test(m)) return "見つかりませんでした。一覧を更新してください。";
  if (/PGRST202|could not find the function|schema cache/i.test(m)) return "サーバーの準備がまだです（supabase/kitchencar.sql を SQL Editor で Run してください）。";
  if (/fetch|network/i.test(m)) return "サーバーにつながりません。ネットワークを確かめてください。";
  return "エラー：" + m;
};

/* ---------- derived data of one student ---------- */
function digest(p) {
  const s = p.save && Array.isArray(p.save.log) ? p.save : null;
  const log = s ? s.log : [];
  const profits = log.map(x => x.res.profit);
  const total = profits.reduce((a, b) => a + b, 0);
  const locs = { office: 0, campus: 0, park: 0 };
  log.forEach(x => { locs[x.dec.loc] = (locs[x.dec.loc] || 0) + 1; });
  const soldouts = log.reduce((n, x) => n + x.res.items.filter(i => i.soldOut).length, 0);
  const memos = log.map((x, i) => ({ i, memo: (x.dec.memo || "").trim(), x })).filter(m => m.memo);
  return {
    p, s, log, days: log.length, cash: s ? s.cash : p.cash, total, avg: log.length ? total / log.length : 0, locs, soldouts, memos,
    draft: s && s.draft && (s.draft.memo || "").trim() && log.length < K.DAYS ? s.draft.memo.trim() : "",
    badges: s && Array.isArray(s.badges) ? s.badges : [], up: (s && s.up) || {}, rep: s ? s.rep : 1
  };
}
const ago = t => {
  if (!t) return "—";
  const m = Math.max(0, Math.round((S.now - new Date(t).getTime()) / 60000));
  return m < 1 ? "いま" : m < 60 ? m + "分前" : m < 1440 ? Math.round(m / 60) + "時間前" : Math.round(m / 1440) + "日前";
};
const dayInfo = i => { const d = S.world[i]; return `${T.wdShort[d.wd]} ${K.WEATHER[d.weather]} ${d.temp}℃${d.event ? " 🎪" : ""}`; };
const locName = id => { const L = K.LOCS.find(l => l.id === id); return (L ? L.emoji + " " : "") + plain(T.loc[id] || id); };
const studentURL = code => new URL("./?class=" + encodeURIComponent(code), location.href).href;
const themeName = w => { const t = K.themeOf(w); return t ? plain(T.th[t]) : "標準"; };

/* ---------- frame ---------- */
function frame(body) {
  const email = S.session && S.session.user && S.session.user.email;
  app.innerHTML = `<header class="top"><a class="brand" href="#/">🚚 キッチンカー大作戦<small>先生用</small></a>
    <div class="r">${email ? `<span>${esc(email)}</span>` : ""}<button class="btn sm" id="theme" type="button"></button>
    <a class="btn sm" href="./" target="_blank" rel="noopener">生徒の画面 ↗</a>${email ? `<button class="btn sm" id="signout" type="button">ログアウト</button>` : ""}</div></header>${body}`;
  const tb = document.getElementById("theme"), root = document.documentElement;
  const lab = () => { tb.textContent = root.dataset.theme === "light" ? "🌙 ダーク" : "☀ ライト"; };
  lab(); tb.onclick = () => { root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light"; try { localStorage.setItem("ds-kc-theme", root.dataset.theme); } catch (e) {} lab(); if (S.tab === "graph" && S.cls) drawTab(); };
  const so = document.getElementById("signout");
  if (so) so.onclick = async () => { stopAuto(); await sb.auth.signOut(); S.session = null; S.teacher = null; S.classes = null; location.hash = "#/"; route(); };
}

/* ---------- sign in ---------- */
function renderLogin() {
  frame(`<main class="wrap narrow"><section class="card">
    <h2>🔒 先生用ページ</h2>
    <p class="muted">SQL練習サイトの先生用ページと同じメールアドレスとパスワードでログインします。</p>
    <form id="login" novalidate>
      <label class="fld"><span>メールアドレス</span><input type="email" id="em" autocomplete="email" required></label>
      <label class="fld"><span>パスワード</span><input type="password" id="pw" autocomplete="current-password" required></label>
      <p class="err" id="lerr" role="alert"></p>
      <button class="btn pri" type="submit" id="lbtn">ログイン</button>
    </form>
    <p class="small muted" style="margin-top:14px">パスワードを忘れたときや、先生のアカウントを作るときは <a href="${SQL_TEACHER}">SQL練習サイトの先生用ページ</a> から。</p>
  </section></main>`);
  document.getElementById("login").onsubmit = async e => {
    e.preventDefault();
    const em = document.getElementById("em").value.trim(), pw = document.getElementById("pw").value, er = document.getElementById("lerr"), b = document.getElementById("lbtn");
    if (!em || !pw) { er.textContent = "メールアドレスとパスワードを入れてください。"; return; }
    b.disabled = true; er.textContent = "";
    const { data, error } = await sb.auth.signInWithPassword({ email: em, password: pw });
    b.disabled = false;
    if (error) { er.textContent = /invalid/i.test(error.message) ? "メールアドレスかパスワードがちがいます。" : /confirm/i.test(error.message) ? "メールアドレスの確認がまだです。届いたメールのリンクを開いてください。" : "ログインできませんでした：" + error.message; return; }
    S.session = data.session; S.teacher = null; await checkTeacher(); route();
  };
}
async function checkTeacher() {
  if (!S.session || S.session.user.is_anonymous) { S.teacher = false; return; }
  try { S.teacher = !!(await rpc("am_i_teacher")); } catch (e) { S.teacher = false; }
}
function renderNotTeacher() {
  frame(`<main class="wrap narrow"><section class="card"><h2>このアカウントは先生として登録されていません</h2>
    <p class="muted">${esc(S.session.user.email || "")} は先生の一覧（public.teachers）にありません。SQL練習サイトと同じ手順で登録してください。</p>
    <button class="btn" id="so2" type="button">ログアウト</button></section></main>`);
  document.getElementById("so2").onclick = async () => { await sb.auth.signOut(); S.session = null; route(); };
}

/* ---------- class list ---------- */
async function renderClasses() {
  stopAuto(); S.cls = null; S.loadedFor = null;
  frame(`<main class="wrap">
    <section class="card"><h2>➕ クラスを作る</h2>
      <form id="newc" novalidate>
        <label class="fld"><span>クラス名</span><input type="text" id="cname" maxlength="80" placeholder="例：DS学科 1年 水曜" required style="width:min(28em,100%)"></label>
        <div class="fld"><span>ワールド（天気・イベントの30日間。クラス全員が同じになります）</span>
          <div class="radios">
            <label><input type="radio" name="wk" value="new" checked> 新しいワールド：
              <select id="theme2"><option value="">標準</option>${["HEAT", "RAIN", "FES", "COLD"].map(p => `<option value="${p}">${esc(themeName(p + "-1"))}</option>`).join("")}</select></label>
            <label><input type="radio" name="wk" value="old"> 今あるワールドコードを使う：
              <input type="text" id="wcode" maxlength="16" placeholder="例：DS2026" autocapitalize="characters" spellcheck="false" style="width:10em"></label>
          </div>
          <span class="small">これまで「DS2026」で遊んでいた生徒をそのままクラスに入れたいときは、下を選んで DS2026 と入れてください。</span>
        </div>
        <p class="err" id="cerr" role="alert"></p>
        <button class="btn pri" type="submit" id="cbtn">クラスを作る</button>
      </form></section>
    <h2 style="font-size:20px">📚 クラス一覧</h2>
    <div id="clist"><p class="muted">読み込み中…</p></div></main>`);
  document.getElementById("wcode").addEventListener("focus", () => { document.querySelector("input[name=wk][value=old]").checked = true; });
  document.getElementById("theme2").addEventListener("change", () => { document.querySelector("input[name=wk][value=new]").checked = true; });
  document.getElementById("newc").onsubmit = async e => {
    e.preventDefault();
    const er = document.getElementById("cerr"), b = document.getElementById("cbtn");
    const name = document.getElementById("cname").value.trim();
    const old = document.querySelector("input[name=wk]:checked").value === "old";
    const w = old ? document.getElementById("wcode").value.trim().toUpperCase() : "";
    if (!name) { er.textContent = "クラス名を入れてください。"; return; }
    if (old && !/^[A-Z0-9-]{1,16}$/.test(w)) { er.textContent = "ワールドコードは英大文字・数字・ハイフン（16文字まで）で入れてください。"; return; }
    b.disabled = true; er.textContent = "";
    try {
      const c = await rpc("kc_create_class", { p_name: name, p_world: old ? w : null, p_theme: old ? null : document.getElementById("theme2").value || null });
      location.hash = "#/c/" + c.id;
    } catch (x) { er.textContent = errText(x); b.disabled = false; }
  };
  const box = document.getElementById("clist");
  try { S.classes = await rpc("kc_my_classes"); } catch (x) { box.innerHTML = `<p class="err">${esc(errText(x))}</p>`; return; }
  S.now = Date.now();
  box.innerHTML = S.classes.length ? `<div class="grid">${S.classes.map(c => `<a class="ccard" href="#/c/${c.id}">
      <div class="nm">${esc(c.name)}</div><div class="code">${esc(c.code)}</div>
      <div class="small muted">ワールド ${esc(c.world)}（${esc(themeName(c.world))}）</div>
      <div class="row small" style="margin-top:6px"><span>👥 ${c.players}人（営業した人 ${c.active}人）</span><span class="pill ${c.open ? "open" : "closed"}">${c.open ? "受付中" : "締め切り"}</span></div>
      <div class="small muted">最後の記録：${ago(c.last)}</div></a>`).join("")}</div>`
    : `<p class="empty">まだクラスがありません。上の「クラスを作る」から作ってください。</p>`;
}

/* ---------- one class ---------- */
async function openClass(id, tab) {
  if (!S.cls || S.cls.id !== id) {
    S.players = []; S.cmpDay = null; S.loadedFor = null; S.fetched = null;
    if (!S.classes) { try { S.classes = await rpc("kc_my_classes"); } catch (x) { frame(`<main class="wrap"><p class="err">${esc(errText(x))}</p></main>`); return; } }
    S.cls = S.classes.find(c => c.id === id);
    if (!S.cls) { location.hash = "#/"; return; }
    S.world = K.makeWorld(S.cls.world, "game");
  }
  if (tab) S.tab = tab;
  renderClass();
  if (S.loadedFor !== id) { S.loadedFor = id; await load(); }
  startAuto();
}
async function load() {
  if (!S.cls || S.loading) return;
  S.loading = true; const st = document.getElementById("upd"); if (st) st.textContent = "更新中…";
  try {
    const r = await rpc("kc_class_players", { p_class: S.cls.id });
    S.players = (r.players || []).map(digest); S.now = r.now ? new Date(r.now).getTime() : Date.now();
    S.fetched = new Date(); S.err = "";
  } catch (x) { S.err = errText(x); }
  S.loading = false;
  drawHead(); drawTab();
}
function startAuto() { stopAuto(); if (S.auto) S.timer = setInterval(() => { if (!document.hidden && !document.querySelector(".ov")) load(); }, 30000); }
function stopAuto() { clearInterval(S.timer); S.timer = null; }

function renderClass() {
  const c = S.cls;
  frame(`<main class="wrap">
    <p><a href="#/">← クラス一覧</a></p>
    <div class="chead">
      <div><h1 id="cname">${esc(c.name)}</h1><div class="small muted">ワールド <b>${esc(c.world)}</b>（${esc(themeName(c.world))}） · <span id="openpill"></span></div></div>
      <div class="row"><span class="muted small">クラスコード</span><span class="code">${esc(c.code)}</span><button class="btn" id="qr" type="button">📱 コードとQRを映す</button></div>
    </div>
    <div class="row" style="margin-top:10px"><button class="btn sm" id="reload" type="button">⟳ 更新</button>
      <label class="small"><input type="checkbox" id="auto" ${S.auto ? "checked" : ""}> 30秒ごとに自動で更新</label>
      <span class="small muted" id="upd"></span><span class="err small" id="lerr2"></span></div>
    <div class="tabs" role="tablist">${[["prog", "📊 進み具合"], ["hypo", "💡 仮説ボード"], ["cmp", "🔍 同じ日くらべ"], ["graph", "📈 グラフ"], ["set", "⚙ 設定"]].map(([k, l]) => `<button role="tab" type="button" data-tab="${k}" aria-selected="${S.tab === k}">${l}</button>`).join("")}</div>
    <div id="tab"></div></main>`);
  document.getElementById("reload").onclick = () => load();
  document.getElementById("auto").onchange = e => { S.auto = e.target.checked; store.set("kc-t-auto", S.auto); startAuto(); };
  document.getElementById("qr").onclick = showQR;
  app.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { location.hash = `#/c/${c.id}/${b.dataset.tab}`; });
  drawHead(); drawTab();
}
function drawHead() {
  const u = document.getElementById("upd"); if (!u) return;
  u.textContent = S.fetched ? "最終更新 " + S.fetched.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "";
  document.getElementById("lerr2").textContent = S.err || "";
  document.getElementById("openpill").innerHTML = `<span class="pill ${S.cls.open ? "open" : "closed"}">${S.cls.open ? "参加受付中" : "新しい参加は締め切り"}</span>`;
}
function drawTab() {
  const box = document.getElementById("tab"); if (!box) return;
  ({ prog: tabProgress, hypo: tabHypo, cmp: tabCompare, graph: tabGraph, set: tabSettings })[S.tab](box);
}
const noPlayers = `<p class="empty">まだだれも参加していません。生徒に「📱 コードとQRを映す」でクラスコードを見せてください。</p>`;

/* --- progress --- */
function tabProgress(box) {
  const P = S.players;
  if (!P.length) { box.innerHTML = noPlayers; return; }
  const played = P.filter(d => d.days > 0);
  const avgDay = played.length ? played.reduce((a, d) => a + d.days, 0) / played.length : 0;
  const memoN = P.reduce((a, d) => a + d.memos.length, 0), memoWho = P.filter(d => d.memos.length).length;
  const best = played.length ? played.reduce((a, d) => (d.cash > a.cash ? d : a)) : null;
  const sorters = {
    cash: (a, b) => b.cash - a.cash, days: (a, b) => b.days - a.days || b.cash - a.cash, memos: (a, b) => b.memos.length - a.memos.length,
    name: (a, b) => a.p.name.localeCompare(b.p.name, "ja"), upd: (a, b) => new Date(b.p.updated) - new Date(a.p.updated), avg: (a, b) => b.avg - a.avg
  };
  const rows = P.slice().sort(sorters[S.sort]);
  const th = (k, l, num) => `<th ${k ? `data-sort="${k}"` : ""} class="${num ? "num" : ""} ${S.sort === k ? "on" : ""}">${l}</th>`;
  box.innerHTML = `<div class="stats">
      <div class="stat"><div class="k">参加者</div><div class="v">${P.length}<small>人（営業した人 ${played.length}人）</small></div></div>
      <div class="stat"><div class="k">平均の進み</div><div class="v">${avgDay.toFixed(1)}<small>/ ${K.DAYS}日</small></div></div>
      <div class="stat"><div class="k">書かれた仮説</div><div class="v">${memoN}<small>件（${memoWho}人）</small></div></div>
      <div class="stat"><div class="k">トップの所持金</div><div class="v">${best ? yen(best.cash) : "—"}<small>${best ? esc(best.p.name) : ""}</small></div></div>
    </div>
    <div class="scroll"><table><thead><tr>${th("", "#", 1)}${th("name", "名前")}${th("days", "進み")}${th("cash", "所持金", 1)}${th("", "利益の合計", 1)}${th("avg", "1日平均", 1)}${th("", "場所（回）")}${th("", "売り切れ", 1)}${th("memos", "仮説", 1)}${th("", "バッジ", 1)}${th("upd", "最後の記録")}</tr></thead>
    <tbody>${rows.map((d, i) => `<tr class="click" data-pid="${d.p.id}">
      <td class="num">${i + 1}</td><td class="nw"><b>${esc(d.p.name)}</b>${d.p.locked ? " 🔒" : ""}${d.draft ? ` <span class="small muted" title="${esc(d.draft)}">✏</span>` : ""}</td>
      <td><span class="bar"><i><b style="width:${(d.days / K.DAYS) * 100}%"></b></i>${d.days}/${K.DAYS}</span></td>
      <td class="num">${yen(d.cash)}</td><td class="num ${cls(d.total)}">${yen(d.total)}</td><td class="num ${cls(d.avg)}">${d.days ? yen(d.avg) : "—"}</td>
      <td class="nw">🏢${d.locs.office} 🎓${d.locs.campus} 🌳${d.locs.park}</td><td class="num">${d.soldouts}</td><td class="num">${d.memos.length}</td><td class="num">${d.badges.length}</td>
      <td class="nw small">${ago(d.p.updated)}</td></tr>`).join("")}</tbody></table></div>
    <p class="small muted">行をクリックすると、その生徒の30日間の記録が開きます。🔒＝パスコードを5回まちがえてロック中、✏＝書きかけの仮説あり。</p>`;
  box.querySelectorAll("[data-sort]").forEach(t => t.onclick = () => { S.sort = t.dataset.sort; drawTab(); });
  box.querySelectorAll("[data-pid]").forEach(r => r.onclick = () => showStudent(r.dataset.pid));
}

/* --- hypothesis board --- */
function allHypos() {
  const out = [];
  S.players.forEach(d => {
    d.memos.forEach(m => out.push({ d, i: m.i, memo: m.memo, x: m.x, key: d.p.id + ":" + m.i }));
    if (d.draft) out.push({ d, i: d.days, memo: d.draft, x: null, key: d.p.id + ":draft" });
  });
  return out.sort((a, b) => b.i - a.i || new Date(b.d.p.updated) - new Date(a.d.p.updated));
}
function hypoFiltered() {
  const f = S.flt;
  return allHypos().filter(h => (f.day === "" || h.i === +f.day) && (!f.who || h.d.p.id === f.who) && (!f.star || S.picks[h.key]) && (f.draft || h.x));
}
function resultLine(h) {
  if (!h.x) return `<span class="muted">まだ営業していません（${h.i + 1}日目の作戦中）</span>`;
  const r = h.x.res, so = r.items.filter(i => i.soldOut).map(i => ICON[K.ITEMS.findIndex(t => t.id === i.id)]).join("");
  return `結果：<b class="${cls(r.profit)}">${yen(r.profit)}</b>${so ? ` <span class="sold">${so} 売り切れ</span>` : ""}`;
}
function hypoMeta(h) {
  const loc = h.x ? h.x.dec.loc : (h.d.s && h.d.s.draft && h.d.s.draft.loc);
  return `${h.i + 1}日目（${dayInfo(Math.min(h.i, K.DAYS - 1))}）${loc ? " · " + locName(loc) : ""}`;
}
function tabHypo(box) {
  if (!S.players.length) { box.innerHTML = noPlayers; return; }
  const f = S.flt, maxDay = Math.max(1, ...S.players.map(d => Math.min(K.DAYS, d.days + 1)));
  const list = hypoFiltered();
  box.innerHTML = `<div class="filters">
      <label>日 <select id="fday"><option value="">すべて</option>${Array.from({ length: maxDay }, (_, i) => `<option value="${i}" ${f.day === String(i) ? "selected" : ""}>${i + 1}日目（${dayInfo(i)}）</option>`).join("")}</select></label>
      <label>生徒 <select id="fwho"><option value="">全員</option>${S.players.slice().sort((a, b) => a.p.name.localeCompare(b.p.name, "ja")).map(d => `<option value="${d.p.id}" ${f.who === d.p.id ? "selected" : ""}>${esc(d.p.name)}</option>`).join("")}</select></label>
      <label><input type="checkbox" id="fstar" ${f.star ? "checked" : ""}> ⭐ だけ</label>
      <label><input type="checkbox" id="fdraft" ${f.draft ? "checked" : ""}> 書きかけ（まだ営業していない仮説）も見る</label>
      <span class="muted">${list.length}件</span>
      ${list.length ? `<button class="btn sm" id="spotAll" type="button">🔍 1件ずつ大きく映す</button>` : ""}
    </div>
    ${list.length ? `<div class="cards">${list.map((h, k) => `<article class="hcard ${S.picks[h.key] ? "star" : ""} ${h.x ? "" : "draft"}">
        <div class="who"><b>${esc(h.d.p.name)}</b> · ${hypoMeta(h)}</div>
        <div class="txt">${esc(h.memo)}</div>
        <div class="ft"><span>${resultLine(h)}</span><span><button class="starbtn" data-star="${esc(h.key)}" aria-pressed="${!!S.picks[h.key]}" title="授業で紹介する候補に印をつける">★</button><button class="btn sm" data-spot="${k}" type="button">🔍 大きく</button></span></div>
      </article>`).join("")}</div>` : `<p class="empty">条件に合う仮説はありません。生徒は作戦画面の「今日の仮説」に書きます。</p>`}`;
  const setF = (k, v) => { S.flt[k] = v; drawTab(); };
  document.getElementById("fday").onchange = e => setF("day", e.target.value);
  document.getElementById("fwho").onchange = e => setF("who", e.target.value);
  document.getElementById("fstar").onchange = e => setF("star", e.target.checked);
  document.getElementById("fdraft").onchange = e => setF("draft", e.target.checked);
  box.querySelectorAll("[data-star]").forEach(b => b.onclick = () => {
    const k = b.dataset.star; if (S.picks[k]) delete S.picks[k]; else S.picks[k] = 1; store.set("kc-t-picks", S.picks);
    b.setAttribute("aria-pressed", !!S.picks[k]); b.closest(".hcard").classList.toggle("star", !!S.picks[k]);
  });
  box.querySelectorAll("[data-spot]").forEach(b => b.onclick = () => spotlight(list, +b.dataset.spot));
  const sa = document.getElementById("spotAll"); if (sa) sa.onclick = () => spotlight(list, 0);
}
/* one hypothesis on the whole screen: the result stays hidden until the teacher shows it, so the class can guess first */
function spotlight(list, k) {
  let hideName = store.get("kc-t-hidename") === true, shown = false;
  const ov = overlay("");
  const draw = () => {
    const h = list[k];
    ov.box.innerHTML = `<button class="btn sm x" data-close type="button">✕ 閉じる</button><div class="spot">
      <div class="meta">${hideName ? "（名前はかくしています）" : `<b style="color:var(--fg)">${esc(h.d.p.name)}</b>`} · ${hypoMeta(h)}</div>
      <div class="q">💡 ${esc(h.memo)}</div>
      ${h.x ? `<div class="res">${shown ? spotResult(h) : `<button class="btn pri" id="show" type="button">結果を見せる</button> <span class="muted small">先に「どうなったと思う？」と聞いてから</span>`}</div>` : `<div class="res muted">${resultLine(h)}</div>`}
      <div class="row" style="margin-top:16px;justify-content:space-between">
        <span class="row"><button class="btn" id="prev" type="button" ${k ? "" : "disabled"}>← 前</button><span class="muted">${k + 1} / ${list.length}</span><button class="btn" id="next" type="button" ${k < list.length - 1 ? "" : "disabled"}>次 →</button></span>
        <label class="small"><input type="checkbox" id="hn" ${hideName ? "checked" : ""}> 名前をかくす</label></div></div>`;
    ov.box.querySelector("[data-close]").onclick = ov.close;
    const sh = document.getElementById("show"); if (sh) sh.onclick = () => { shown = true; draw(); };
    document.getElementById("prev").onclick = () => go(-1); document.getElementById("next").onclick = () => go(1);
    document.getElementById("hn").onchange = e => { hideName = e.target.checked; store.set("kc-t-hidename", hideName); draw(); };
  };
  const go = n => { const j = k + n; if (j < 0 || j >= list.length) return; k = j; shown = false; draw(); };
  ov.onKey = e => { if (e.key === "ArrowLeft") go(-1); else if (e.key === "ArrowRight") go(1); else if ((e.key === " " || e.key === "Enter") && !shown && list[k].x) { e.preventDefault(); shown = true; draw(); } };
  draw();
}
function spotResult(h) {
  const { dec, res } = h.x, d = S.world[h.i];
  const items = res.items.map((x, j) => `${ICON[j]} ${yen(x.price)} · ${x.sold}/${x.prep}個${x.soldOut ? ' <span class="sold">売り切れ</span>' : ""}`).join("　");
  return `<div>実際の天気：${K.WEATHER[d.weather]} ${d.temp}℃（予報 降水確率 ${d.pop}% · ${d.ft}℃）${d.event ? " · 🎪 " + esc(plain(T.ev[d.event.id])) : ""}</div>
    <div style="margin:6px 0">${locName(dec.loc)}　${items}</div><div>利益 <b class="${cls(res.profit)}" style="font-size:1.4em">${yen(res.profit)}</b></div>`;
}

/* --- the same day side by side (everyone had the same weather and events) --- */
function tabCompare(box) {
  const played = S.players.filter(d => d.days > 0);
  if (!played.length) { box.innerHTML = S.players.length ? `<p class="empty">まだだれも営業していません。</p>` : noPlayers; return; }
  const maxDay = Math.max(...played.map(d => d.days));
  if (S.cmpDay == null || S.cmpDay >= maxDay) {           // start at the latest day that at least half of the class has played
    const half = Math.ceil(played.length / 2); let k = maxDay - 1;
    while (k > 0 && played.filter(x => x.days > k).length < half) k--;
    S.cmpDay = k;
  }
  const i = S.cmpDay, d = S.world[i];
  const rows = played.filter(x => x.days > i).map(x => ({ x, e: x.log[i] })).sort((a, b) => b.e.res.profit - a.e.res.profit);
  const nI = Math.max(...rows.map(r => r.e.res.items.length));
  const byLoc = K.LOCS.map(L => { const r = rows.filter(z => z.e.dec.loc === L.id).map(z => z.e.res.profit); return { L, n: r.length, avg: r.length ? r.reduce((a, b) => a + b, 0) / r.length : null, max: r.length ? Math.max(...r) : null }; });
  box.innerHTML = `<div class="filters"><label>日 <select id="cday">${Array.from({ length: maxDay }, (_, k) => `<option value="${k}" ${k === i ? "selected" : ""}>${k + 1}日目（${dayInfo(k)}）</option>`).join("")}</select></label>
      <button class="btn sm" id="cprev" type="button" ${i ? "" : "disabled"}>← 前の日</button><button class="btn sm" id="cnext" type="button" ${i < maxDay - 1 ? "" : "disabled"}>次の日 →</button></div>
    <div class="card"><div class="daybar"><b>${i + 1}日目（${esc(T.wd[d.wd])}）</b><span>予報 降水確率 ${d.pop}% · ${d.ft}℃</span><span>実際 ${K.WEATHER[d.weather]} ${d.temp}℃${d.fw !== d.weather ? ' <span class="neg">予報はずれ</span>' : ""}</span><span>${d.event ? "🎪 " + esc(plain(T.ev[d.event.id])) : "イベントなし"}</span></div>
      <div class="stats" style="margin:0">${byLoc.map(b => `<div class="stat"><div class="k">${locName(b.L.id)}</div><div class="v">${b.n}<small>人</small></div><div class="small">${b.n ? `平均 <b class="${cls(b.avg)}">${yen(b.avg)}</b> · 最高 ${yen(b.max)}` : "だれも出していません"}</div></div>`).join("")}</div></div>
    <div class="scroll"><table><thead><tr><th class="num">#</th><th>名前</th><th>場所</th>${K.ITEMS.slice(0, nI).map(it => `<th class="num">${ICON[K.ITEMS.indexOf(it)]} 値段</th><th class="num">売れた/仕込み</th>`).join("")}<th class="num">廃棄</th><th class="num">利益</th><th>仮説</th></tr></thead>
    <tbody>${rows.map((r, k) => { const res = r.e.res, waste = res.items.reduce((a, b) => a + b.waste, 0); return `<tr class="click" data-pid="${r.x.p.id}"><td class="num">${k + 1}</td><td class="nw"><b>${esc(r.x.p.name)}</b></td><td class="nw">${locName(r.e.dec.loc)}</td>
      ${Array.from({ length: nI }, (_, j) => { const it = res.items[j]; return it ? `<td class="num">${yen(it.price)}</td><td class="num">${it.sold}/${it.prep}${it.soldOut ? ' <span class="sold">売切</span>' : ""}</td>` : `<td></td><td></td>`; }).join("")}
      <td class="num">${waste}</td><td class="num ${cls(res.profit)}"><b>${yen(res.profit)}</b></td><td class="memo small">${esc(r.e.dec.memo || "")}</td></tr>`; }).join("")}</tbody></table></div>
    <p class="small muted">同じクラスは全員が同じ天気・同じイベントです。どの決め方の差が利益の差になったのか、授業で話し合う材料にどうぞ。売り切れの商品は、本当はもっと売れたかもしれません（データにのこらない需要）。</p>`;
  document.getElementById("cday").onchange = e => { S.cmpDay = +e.target.value; drawTab(); };
  document.getElementById("cprev").onclick = () => { S.cmpDay = i - 1; drawTab(); };
  document.getElementById("cnext").onclick = () => { S.cmpDay = i + 1; drawTab(); };
  box.querySelectorAll("[data-pid]").forEach(r => r.onclick = () => showStudent(r.dataset.pid));
}

/* --- money over the days --- */
function tabGraph(box) {
  const played = S.players.filter(d => d.days > 0).sort((a, b) => b.cash - a.cash);
  if (!played.length) { box.innerHTML = S.players.length ? `<p class="empty">まだだれも営業していません。</p>` : noPlayers; return; }
  const series = played.map(d => { let c = K.START_CASH; return [c].concat(d.log.map(x => (c += x.res.profit))); });
  const all = series.flat(), lo = Math.min(0, ...all), hi = Math.max(K.START_CASH * 2, ...all);
  const W = 960, H = 420, L = 78, R = 16, Tp = 14, B = 34;
  const x = i => L + (i / K.DAYS) * (W - L - R), y = v => Tp + (1 - (v - lo) / (hi - lo)) * (H - Tp - B);
  const step = niceStep((hi - lo) / 6), ticks = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ticks.push(v);
  const col = k => (k < COLORS.length ? COLORS[k] : "var(--dim)");
  box.innerHTML = `<div class="card"><h2>📈 お金の動き（はじめの ${yen(K.START_CASH)} ＋ 毎日の利益の合計）</h2>
    <svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="生徒ごとのお金の動き">
      <g class="grid">${ticks.map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v >= 10000 || v <= -10000 ? nf.format(v / 10000) + "万" : nf.format(v)}</text>`).join("")}
        ${[0, 5, 10, 15, 20, 25, 30].map(i => `<text x="${x(i)}" y="${H - 10}" text-anchor="middle">${i}日</text>`).join("")}</g>
      <line x1="${L}" x2="${W - R}" y1="${y(K.START_CASH)}" y2="${y(K.START_CASH)}" stroke="var(--dim)" stroke-dasharray="4 4"/>
      ${series.map((s, k) => `<path class="ln" data-k="${k}" stroke="${col(k)}" d="${s.map((v, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1)).join("")}"><title>${esc(played[k].p.name)}：${yen(played[k].cash)}</title></path>`).join("")}
    </svg>
    <div class="legend">${played.map((d, k) => `<span data-k="${k}" style="cursor:pointer"><i style="background:${col(k)}"></i>${esc(d.p.name)} ${yen(d.cash)}</span>`).join("")}</div>
    <p class="small muted">名前にマウスをのせると、その生徒の線が太くなります。点線は最初の所持金。お店の買い物（冷蔵庫など）は所持金から引かれますが、この線は営業の利益だけで描いています。</p></div>`;
  const paths = box.querySelectorAll("path.ln");
  const hl = k => paths.forEach(p => { p.classList.toggle("hl", p.dataset.k === k); p.classList.toggle("dim", k != null && p.dataset.k !== k); });
  box.querySelectorAll("[data-k]").forEach(el => { el.addEventListener("mouseenter", () => hl(el.dataset.k)); el.addEventListener("mouseleave", () => hl(null)); });
}
function niceStep(raw) { const p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; }

/* --- settings: rename, open / close, delete --- */
function tabSettings(box) {
  const c = S.cls;
  box.innerHTML = `<section class="card"><h2>クラス名</h2><div class="row"><input type="text" id="rn" maxlength="80" value="${esc(c.name)}" style="width:min(28em,100%)"><button class="btn" id="rnb" type="button">変更</button></div></section>
    <section class="card"><h2>クラスコード</h2><div class="row"><input type="text" id="cc" maxlength="12" value="${esc(c.code)}" autocapitalize="characters" spellcheck="false" style="width:10em;text-transform:uppercase;font-family:monospace"><button class="btn" id="ccb" type="button">変更</button></div>
      <p class="small muted">英字と数字で4〜12文字（例：DS1WED）。変えても生徒の記録はそのままです。前のコード${(c.old_codes || []).length ? `（${(c.old_codes || []).map(esc).join("、")}）` : ""}・前のQRやURLでも、このクラスに入れます。</p></section>
    <section class="card"><h2>参加の受付</h2><p class="muted">締め切ると、新しい名前では参加できなくなります（もう参加している生徒は、続きから遊べます）。</p>
      <button class="btn" id="tog" type="button">${c.open ? "🚫 新しい参加を締め切る" : "✅ 参加の受付を再開する"}</button></section>
    <section class="card"><h2>生徒の参加方法</h2><p>生徒の画面 <a href="${esc(studentURL(c.code))}" target="_blank" rel="noopener">${esc(studentURL(c.code))}</a> を開き、名前・4桁のパスコード・クラスコード <b>${esc(c.code)}</b> を入れます（このURLならコードは入力済み）。</p>
      <p class="small muted">パスコードを忘れた生徒は「進み具合」の表で名前をクリック →「パスコードを新しくする」。</p></section>
    <section class="card"><h2>クラスを消す</h2><p class="muted">クラスを消しても、生徒のセーブ（ワールド ${esc(c.world)} の記録）は消えません。同じワールドで新しくクラスを作れば、また一覧に出ます。</p>
      <button class="btn warn" id="del" type="button">このクラスを消す</button></section>
    <p class="ok" id="smsg" role="status"></p><p class="err" id="serr" role="alert"></p>`;
  const ok = t => { document.getElementById("smsg").textContent = t; document.getElementById("serr").textContent = ""; };
  const ng = x => { document.getElementById("serr").textContent = errText(x); };
  const upd = async patch => { const { error } = await sb.from("kc_classes").update(patch).eq("id", c.id); if (error) throw new Error(error.message); Object.assign(c, patch); };
  document.getElementById("rnb").onclick = async () => {
    const v = document.getElementById("rn").value.trim(); if (!v) return ng(new Error("bad_name"));
    try { await upd({ name: v }); document.getElementById("cname").textContent = v; ok("クラス名を変えました。"); } catch (x) { ng(x); }
  };
  document.getElementById("ccb").onclick = async () => {
    const v = document.getElementById("cc").value.trim().toUpperCase();
    if (!/^[A-Z0-9]{4,12}$/.test(v)) return ng(new Error("bad_code"));
    if (v === c.code) return;
    try { const r = await rpc("kc_class_set_code", { p_class: c.id, p_code: v }); Object.assign(c, { code: r.code, old_codes: r.old_codes }); renderClass(); ok(`クラスコードを ${r.code} にしました。`); } catch (x) { ng(x); }
  };
  document.getElementById("tog").onclick = async () => { try { await upd({ open: !c.open }); drawHead(); drawTab(); ok(c.open ? "参加の受付を再開しました。" : "新しい参加を締め切りました。"); } catch (x) { ng(x); } };
  const del = document.getElementById("del");
  del.onclick = async () => {
    if (!del.classList.contains("sure")) { del.classList.add("sure"); del.textContent = "本当に消す（もう一度押す）"; return; }
    const { error } = await sb.from("kc_classes").delete().eq("id", c.id);
    if (error) return ng(new Error(error.message));
    S.classes = null; S.cls = null; location.hash = "#/";
  };
}

/* ---------- overlays ---------- */
function overlay(html) {
  const ov = document.createElement("div"); ov.className = "ov"; ov.innerHTML = `<div class="ovbox" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(ov);
  const o = { box: ov.firstChild, onKey: null };
  const key = e => { if (e.key === "Escape") o.close(); else if (o.onKey) o.onKey(e); };
  o.close = () => { ov.remove(); document.removeEventListener("keydown", key); };
  ov.addEventListener("click", e => { if (e.target === ov) o.close(); });
  document.addEventListener("keydown", key);
  return o;
}
async function showQR() {
  const c = S.cls, url = studentURL(c.code);
  const o = overlay(`<button class="btn sm x" data-close type="button">✕ 閉じる</button><h2 style="margin-top:0">${esc(c.name)}</h2>
    <div class="qrwrap"><div class="qr" id="qrbox"></div><div>
      <p>① スマホならQRコードを読む／PCなら下のURLを開く</p><p class="muted">クラスコード</p><div class="code">${esc(c.code)}</div>
      <p>② 名前と4桁のパスコードを決めて「はじめる」</p><p class="url muted">${esc(url)}</p></div></div>`);
  o.box.querySelector("[data-close]").onclick = o.close;
  try { const { default: qrcode } = await import("./vendor/qrcode.js?v=20261204a"); const q = qrcode(0, "M"); q.addData(url); q.make(); document.getElementById("qrbox").innerHTML = q.createSvgTag({ cellSize: 8, margin: 2, scalable: true }); }
  catch (e) { document.getElementById("qrbox").innerHTML = `<p class="muted">QRコードを作れませんでした。</p>`; }
}
function showStudent(pid) {
  const d = S.players.find(x => x.p.id === pid); if (!d) return;
  const rank = d.days >= K.DAYS ? T.ranks[RANKS.filter(v => d.cash >= v).length] : null;
  const ups = Object.keys(d.up).filter(k => d.up[k]).map(k => plain((T.up[k] || {}).n || k));
  const bad = d.badges.map(b => plain(((T.badges || {})[b] || {}).n || b));
  const o = overlay(`<button class="btn sm x" data-close type="button">✕ 閉じる</button>
    <h2 style="margin-top:0">${esc(d.p.name)}${d.p.locked ? ' <span class="pill closed">🔒 ロック中</span>' : ""}</h2>
    <div class="stats">
      <div class="stat"><div class="k">進み</div><div class="v">${d.days}<small>/ ${K.DAYS}日</small></div></div>
      <div class="stat"><div class="k">所持金</div><div class="v">${yen(d.cash)}</div>${rank ? `<div class="small">${esc(plain(rank))}</div>` : ""}</div>
      <div class="stat"><div class="k">利益の合計</div><div class="v ${cls(d.total)}">${yen(d.total)}</div></div>
      <div class="stat"><div class="k">仮説</div><div class="v">${d.memos.length}<small>件</small></div></div>
    </div>
    <p class="small">買ったもの：${ups.length ? esc(ups.join("、")) : "なし"}　／　バッジ：${bad.length ? esc(bad.join("、")) : "なし"}</p>
    ${d.draft ? `<p class="small">✏ 書きかけの仮説（${d.days + 1}日目）：${esc(d.draft)}</p>` : ""}
    ${d.days ? `<div class="scroll"><table><thead><tr><th class="num">日</th><th>天気（実際）</th><th>場所</th><th>値段</th><th>売れた/仕込み</th><th class="num">利益</th><th>仮説</th></tr></thead><tbody>
      ${d.log.map((e, i) => `<tr><td class="num">${i + 1}</td><td class="nw">${dayInfo(i)}</td><td class="nw">${locName(e.dec.loc)}</td>
        <td class="nw small">${e.res.items.map((x, j) => ICON[j] + nf.format(x.price)).join(" ")}</td>
        <td class="nw small">${e.res.items.map((x, j) => `${ICON[j]}${x.sold}/${x.prep}${x.soldOut ? '<span class="sold">✕</span>' : ""}`).join(" ")}</td>
        <td class="num ${cls(e.res.profit)}">${yen(e.res.profit)}</td><td class="memo small">${esc(e.dec.memo || "")}</td></tr>`).join("")}</tbody></table></div>` : `<p class="muted">まだ営業していません。</p>`}
    <h3 style="margin:18px 0 6px">管理</h3>
    <div class="row"><span class="small">パスコードを忘れたとき：</span><input type="text" id="npin" inputmode="numeric" maxlength="4" placeholder="新しい4桁" style="width:8em"><button class="btn" id="spin" type="button">パスコードを新しくする</button></div>
    <p class="small muted">新しいパスコードを生徒に伝えてください。進み具合はそのまま残ります（ロックも解除されます）。</p>
    <div class="row" style="margin-top:10px"><button class="btn warn" id="rm" type="button">この生徒を消す</button><span class="small muted">名前のまちがい・テスト用など。記録も消えます。</span></div>
    <p class="ok" id="mmsg" role="status"></p><p class="err" id="merr" role="alert"></p>`);
  o.box.querySelector("[data-close]").onclick = o.close;
  const ok = t => { o.box.querySelector("#mmsg").textContent = t; o.box.querySelector("#merr").textContent = ""; };
  const ng = x => { o.box.querySelector("#merr").textContent = errText(x); };
  o.box.querySelector("#spin").onclick = async () => {
    const v = o.box.querySelector("#npin").value.trim(); if (!/^[0-9]{4}$/.test(v)) return ng(new Error("bad_pin"));
    try { await rpc("kc_class_set_pin", { p_class: S.cls.id, p_player: pid, p_pin: v }); ok(`パスコードを ${v} にしました。`); d.p.locked = false; } catch (x) { ng(x); }
  };
  const rm = o.box.querySelector("#rm");
  rm.onclick = async () => {
    if (!rm.classList.contains("sure")) { rm.classList.add("sure"); rm.textContent = `本当に「${d.p.name}」を消す（もう一度押す）`; return; }
    try { await rpc("kc_class_remove", { p_class: S.cls.id, p_player: pid }); o.close(); load(); } catch (x) { ng(x); }
  };
}

/* ---------- routing ---------- */
async function route() {
  if (!sb) { frame(`<main class="wrap"><p class="err">config.js にサーバーの設定がありません。</p></main>`); return; }
  if (!S.session || S.session.user.is_anonymous) { stopAuto(); renderLogin(); return; }
  if (S.teacher === null) await checkTeacher();
  if (!S.teacher) { renderNotTeacher(); return; }
  const m = location.hash.match(/^#\/c\/([0-9a-f-]{36})(?:\/(\w+))?/);
  if (m) await openClass(m[1], m[2] || "prog"); else await renderClasses();
}
async function boot() {
  try { T = (await (await fetch("i18n/ja.json?v=20261204a")).json()).ui; } catch (e) { app.innerHTML = `<p class="wrap err">文字データを読み込めませんでした。</p>`; return; }
  if (sb) {
    S.session = (await sb.auth.getSession()).data.session;
    sb.auth.onAuthStateChange((ev, session) => { if (ev === "SIGNED_OUT") { S.session = null; S.teacher = null; } else if (session) S.session = session; });
  }
  window.addEventListener("hashchange", route);
  route();
}
boot();
