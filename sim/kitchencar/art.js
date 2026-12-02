/* art.js — pixel-art scene (256×144, NES-like palette), sprites and 8-bit sounds.
 * All art is original and drawn from the small pixel maps below ("." = transparent). */
window.ART = (function () {
  const PAL = {
    K: "#000000", W: "#fcfcfc", G: "#bcbcbc", D: "#7c7c7c", R: "#d82800", O: "#fc7460", Y: "#f8b800",
    B: "#0058f8", L: "#3cbcfc", N: "#20306c", g: "#00a800", l: "#b8f818", d: "#005800", b: "#ac7c00",
    s: "#fcbcb0", P: "#6844fc", T: "#fce0a8", p: "#f878f8", C: "#503000", S: "#a4e4fc", M: "#58d854"
  };
  const W = 256, H = 144;

  const SPR = {
    office: ["..DDDD......", "..DYDY.GGGG.", "..DDDD.GYGY.", "..DYDY.GGGG.", "..DDDD.GYGY.", "DDDDDD.GGGG.", "DYDYDD.GYGY.", "DDDDDD.GGGG.", "DYDYDD.GYGY.", "DDDDDD.GGGG.", "DYDYDD.GYGY.", "KKKKKKKKKKKK"],
    campus: [".....RR.....", "....RWWR....", "....RWKR....", "....RRRR....", ".RRRRRRRRRR.", "RRRRRRRRRRRR", "RWRWRRRRWRWR", "RRRRRRRRRRRR", "RWRWRCCRWRWR", "RRRRRCCRRRRR", "TTTTTTTTTTTT", "TTTTTTTTTTTT"],
    park: ["....gggg....", "..gggllggg..", ".gglllgggg..", ".ggggggggdg.", "gggggggggdgg", ".gggggggddg.", "..ggdgggdg..", "....bbb.....", "....bbb.....", "....bbb.....", ".MMMbbbMMM..", "MMMMMMMMMMMM"],
    curry: ["........", "..YYYY..", ".YYbbYY.", "WWWWWWWW", ".WWWWWW.", "..WWWW..", "...WW...", "........"],
    lemonade: [".....K..", "....K...", ".WWWWWW.", ".YYYYYY.", ".YYlYYY.", ".YYYYYY.", "..YYYY..", "..WWWW.."],
    crepe: ["..pWWp..", ".pWpWWp.", ".WWWWWW.", ".TTTTTT.", "..TbTT..", "..TTbT..", "...TT...", "...TT..."],
    ice: ["...SS...", "..SWSSS.", ".SSSSSSS", ".SSSSSS.", ".TbTbTb.", "..bTbT..", "...TT...", "...T...."],
    yen: [".WWWWWWW.", "WWKWWWKWW", "WWWKWKWWW", "WWKKKKKWW", "WWWWKWWWW", "WWKKKKKWW", "WWWWKWWWW", ".WWWWWWW.", "..WW.....", ".W......."],
    coin: [".YYYY.", "YYWYYY", "YWYYYY", "YYYYbY", "YYYYbY", ".bbbb."],
    sun: ["....Y..Y....", ".Y........Y.", "...YYYYYY...", "..YYYYYYYY..", "Y.YYYWYYYY.Y", "..YYWYYYYY..", "..YYYYYYYY..", "Y.YYYYYYYY.Y", "..YYYYYYYY..", "...YYYYYY...", ".Y........Y.", "....Y..Y...."],
    cloud: [".......WWWW.............", ".....WWWWWWWW...........", "...WWWWWWWWWWWW..WWW....", "..WWWWWWWWWWWWWWWWWWWW..", ".WWWWWWWWWWWWWWWWWWWWWW.", "WWWWWWWWWWWWWWWWWWWWWWWW", "GWWWWWWWWWWWWWWWWWWWWWWG", ".GGGGGGGGGGGGGGGGGGGGGG."],
    bubble: [".WWWWWWWW.", "WWWWWWWWWW", "WWKWWKWWKW", "WWWWWWWWWW", ".WWWWWWWW.", "..WW......", ".W........"],
    heart: [".RR.RR.", "RRRRRRR", "RRRRRRR", ".RRRRR.", "..RRR..", "...R..."],
    wheel: ["..KKKK..", ".KKKKKK.", "KKKGGKKK", "KKGWWGKK", "KKGWWGKK", "KKKGGKKK", ".KKKKKK.", "..KKKK.."],
    umbrella: ["...uuuuuu...", ".uuuuuuuuuu.", "uuuuuuuuuuuu", "......K.....", "......K....."]
  };
  const BODY = ["..hhhh..", ".hhhhhh.", ".hssssh.", ".sKssKs.", "..ssss..", ".cccccc.", "sccccccs", "s.cccc.s"];
  const LEGS = [["..pppp..", "..p..p..", "..p..p..", ".kk..kk."], ["..pppp..", ".p....p.", "p......p", "kk....kk"]];

  function px(ctx, rows, x, y, map, scale) {
    const sc = scale || 1; x = Math.round(x); y = Math.round(y);
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c]; if (ch === ".") continue;
        const col = (map && map[ch]) || PAL[ch]; if (!col) continue;
        ctx.fillStyle = col; ctx.fillRect(x + c * sc, y + r * sc, sc, sc);
      }
    }
  }
  function disc(ctx, cx, cy, rx, ry, col) {
    ctx.fillStyle = col;
    for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry + 0.01))); ctx.fillRect(cx - w, cy + y, w * 2 + 1, 1); }
  }
  function icon(name, scale) {
    const rows = SPR[name], c = document.createElement("canvas");
    c.width = rows[0].length * scale; c.height = rows.length * scale; c.className = "picon";
    px(c.getContext("2d"), rows, 0, 0, null, scale); return c;
  }

  /* --- backgrounds (pre-rendered per location + weather) --- */
  const SKY = { sun: ["#3cbcfc", "#68ccfc"], cloud: ["#8c98b4", "#a4aec4"], rain: ["#4c5468", "#5c6478"] };
  const bgCache = {};
  function lcg(seed) { let s = seed; return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; }
  function background(loc, weather) {
    const key = loc + weather; if (bgCache[key]) return bgCache[key];
    const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
    const sky = SKY[weather] || SKY.sun, r = lcg(7);
    for (let y = 0; y < 100; y += 4) { x.fillStyle = y < 50 ? sky[0] : sky[1]; x.fillRect(0, y, W, 4); }
    const dim = weather === "rain" ? 0.75 : weather === "cloud" ? 0.88 : 1;
    if (loc === "office") {
      let bx = -6;
      const cols = ["#7c7c7c", "#5c6c8c", "#9c9c9c", "#6c5c7c", "#4c5c6c", "#8c8ca4"];
      while (bx < W) {
        const w = 22 + Math.floor(r() * 22), h = 34 + Math.floor(r() * 54), top = 98 - h;
        x.fillStyle = cols[Math.floor(r() * cols.length)]; x.fillRect(bx, top, w, h);
        x.fillStyle = "#00000040"; x.fillRect(bx + w - 2, top, 2, h);
        for (let wy = top + 4; wy < 92; wy += 6) for (let wx = bx + 3; wx < bx + w - 4; wx += 5) {
          x.fillStyle = r() < (weather === "sun" ? 0.25 : 0.55) ? "#f8d878" : "#20306c"; x.fillRect(wx, wy, 3, 3);
        }
        bx += w + 2;
      }
      x.fillStyle = "#7c7c7c"; x.fillRect(0, 98, W, 3);
      x.fillStyle = "#bcbcbc"; x.fillRect(0, 101, W, 43);
      x.fillStyle = "#a4a4a4"; for (let i = 0; i < W; i += 16) x.fillRect(i, 101, 1, 43); for (let j = 112; j < H; j += 12) x.fillRect(0, j, W, 1);
    } else if (loc === "campus") {
      x.fillStyle = "#e4c898"; x.fillRect(0, 96, W, 48);
      x.fillStyle = "#d4b888"; for (let j = 104; j < H; j += 10) x.fillRect(0, j, W, 1);
      x.fillStyle = "#7c2810"; x.fillRect(18, 48, 220, 5);
      x.fillStyle = "#b84830"; x.fillRect(20, 53, 216, 43);
      x.fillStyle = "#a03820"; for (let j = 57; j < 96; j += 4) x.fillRect(20, j, 216, 1);
      for (let row = 0; row < 2; row++) for (let wx = 28; wx < 230; wx += 14) {
        if (wx > 104 && wx < 150) continue;
        x.fillStyle = "#fcfcfc"; x.fillRect(wx, 58 + row * 18, 7, 10); x.fillStyle = weather === "sun" ? "#3cbcfc" : "#20306c"; x.fillRect(wx + 1, 59 + row * 18, 5, 8);
      }
      x.fillStyle = "#b84830"; x.fillRect(110, 20, 36, 33);
      x.fillStyle = "#7c2810"; for (let i = 0; i < 14; i++) x.fillRect(110 + i, 20 - i, 36 - i * 2, 1);
      disc(x, 128, 34, 8, 8, "#fcfcfc"); x.fillStyle = "#000"; x.fillRect(128, 28, 1, 7); x.fillRect(128, 34, 5, 1);
      x.fillStyle = "#503000"; x.fillRect(118, 74, 20, 22); x.fillStyle = "#ac7c00"; x.fillRect(127, 74, 2, 22);
      x.fillStyle = "#d4b888"; x.fillRect(112, 96, 32, 3);
      [8, 246].forEach(tx => { disc(x, tx, 70, 14, 16, "#005800"); disc(x, tx - 2, 66, 10, 11, "#00a800"); x.fillStyle = "#ac7c00"; x.fillRect(tx - 2, 84, 4, 14); });
    } else {
      for (let i = -10; i < W + 10; i += 18) { const h = 12 + Math.floor(r() * 10); disc(x, i, 82 - h / 2, 14, h, "#005800"); disc(x, i - 3, 78 - h / 2, 9, h * 0.6, "#00a800"); }
      x.fillStyle = "#58d854"; x.fillRect(0, 92, W, 52);
      x.fillStyle = "#00a800"; for (let i = 0; i < 90; i++) x.fillRect(Math.floor(r() * W), 94 + Math.floor(r() * 48), 2, 1);
      x.fillStyle = "#e4c898"; for (let j = 0; j < 52; j++) x.fillRect(20 + j * 1.2, 92 + j, 26, 1);
      disc(x, 214, 126, 34, 9, "#3cbcfc"); disc(x, 206, 124, 16, 3, "#a4e4fc");
      x.fillStyle = "#ac7c00"; x.fillRect(176, 96, 26, 3); x.fillRect(176, 101, 26, 2); x.fillStyle = "#503000"; x.fillRect(178, 99, 2, 8); x.fillRect(198, 99, 2, 8);
      ["#f878f8", "#f8b800", "#fcfcfc", "#d82800"].forEach((c, k) => { x.fillStyle = c; for (let i = 0; i < 10; i++) x.fillRect(Math.floor(r() * W), 100 + Math.floor(r() * 40), 2, 2); });
    }
    if (dim < 1) { x.fillStyle = `rgba(20,24,48,${1 - dim})`; x.fillRect(0, 0, W, H); }
    return (bgCache[key] = c);
  }

  function truck(x, tx, ty, bob) {
    ty += bob;
    x.fillStyle = "#000"; x.fillRect(tx - 1, ty + 3, 66, 25);
    x.fillStyle = "#fcfcfc"; x.fillRect(tx, ty + 4, 48, 23);
    x.fillStyle = "#fc7460"; x.fillRect(tx + 48, ty + 9, 16, 18); x.fillRect(tx, ty + 20, 48, 3);
    x.fillStyle = "#3cbcfc"; x.fillRect(tx + 51, ty + 11, 10, 7);
    x.fillStyle = "#503000"; x.fillRect(tx + 6, ty + 9, 36, 10);
    x.fillStyle = "#f8b800"; x.fillRect(tx + 5, ty + 18, 38, 2);
    for (let i = 0; i < 10; i++) { x.fillStyle = i % 2 ? "#fcfcfc" : "#d82800"; x.fillRect(tx + 4 + i * 4, ty + 4, 4, 4); }
    x.fillStyle = "#f8b800"; x.fillRect(tx + 12, ty - 6, 26, 9); x.fillStyle = "#000"; x.fillRect(tx + 24, ty + 3, 2, 2);
    px(x, SPR.curry, tx + 13, ty - 6); px(x, SPR.lemonade, tx + 21, ty - 6); px(x, SPR.crepe, tx + 29, ty - 6);
    px(x, SPR.wheel, tx + 8, ty + 24 - bob); px(x, SPR.wheel, tx + 50, ty + 24 - bob);
  }

  function person(x, a, frame) {
    const m = { h: a.hair, c: a.shirt, p: a.pants, k: "#000", s: a.skin };
    if (a.umbrella) px(x, SPR.umbrella, a.x - 2, a.y - 5, { u: a.umbrella });
    px(x, BODY, a.x, a.y, m); px(x, LEGS[frame], a.x, a.y + 8, m);
  }

  const LOOK = {
    office: { shirt: ["#fcfcfc", "#bcbcbc", "#a4e4fc", "#fcfcfc"], pants: ["#000000", "#20306c", "#7c7c7c"] },
    campus: { shirt: ["#d82800", "#0058f8", "#00a800", "#6844fc", "#fc7460", "#f8b800"], pants: ["#20306c", "#7c7c7c", "#ac7c00"] },
    park: { shirt: ["#f878f8", "#f8b800", "#58d854", "#3cbcfc", "#fc7460", "#fcfcfc"], pants: ["#20306c", "#ac7c00", "#d82800"] }
  };
  const HAIR = ["#000000", "#503000", "#ac7c00", "#7c7c7c", "#000000"], SKIN = ["#fcbcb0", "#f0a878", "#c88850", "#fcd8b0"];
  const pick = a => a[Math.floor(Math.random() * a.length)];

  function Scene(canvas) {
    const x = canvas.getContext("2d"); x.imageSmoothingEnabled = false;
    const st = { loc: "office", weather: "sun", event: false, mode: "idle", t: 0, actors: [], floats: [], conf: [], truckX: 100, ambientAt: 0, plan: null };
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    function newActor(side, kind) {
      const L = LOOK[st.loc] || LOOK.office;
      const fromLeft = side === "L";
      return { x: fromLeft ? -10 : W + 2, y: 124, dir: fromLeft ? 1 : -1, kind, state: "walk", wait: 0,
        target: st.truckX + 10 + Math.floor(Math.random() * 40), hair: pick(HAIR), skin: pick(SKIN), shirt: pick(L.shirt), pants: pick(L.pants),
        umbrella: st.weather === "rain" ? pick(["#d82800", "#0058f8", "#f8b800", "#f878f8"]) : null, speed: kind === "pass" ? 30 + Math.random() * 12 : 62 + Math.random() * 18 };
    }
    function step(dt) {
      st.t += dt;
      const P = st.plan;
      if (st.mode === "day" && P) {
        P.clock += dt;
        while (P.next < P.queue.length && P.queue[P.next].at <= P.clock) { const q = P.queue[P.next++]; const a = newActor(q.side, q.kind); a.buy = q.buy; a.mood = q.mood; st.actors.push(a); }
        if (P.next >= P.queue.length && !st.actors.length && !P.done) { P.done = true; P.onDone && P.onDone(); }
      } else if ((st.mode === "idle" || st.mode === "end") && st.t > st.ambientAt) {
        st.ambientAt = st.t + 2.2 + Math.random() * 2.5; st.actors.push(newActor(Math.random() < 0.5 ? "L" : "R", "pass"));
      }
      if (st.mode === "title") { st.truckX += dt * 30; if (st.truckX > W + 10) st.truckX = -70; }
      st.actors.forEach(a => {
        if (a.state === "walk") {
          a.x += a.dir * a.speed * dt;
          if (a.kind !== "pass" && ((a.dir > 0 && a.x >= a.target) || (a.dir < 0 && a.x <= a.target))) { a.state = "stop"; a.wait = a.kind === "sad" ? 1.1 : 0.45; a.y = 126; }
        } else if (a.state === "stop") {
          a.wait -= dt;
          if (a.kind === "buy" && !a.bought) {
            a.bought = true;
            a.buy.forEach((j, k) => st.floats.push({ x: a.x + (k % 3) * 6 - 2, y: 104 - Math.floor(k / 3) * 4, t: 0, icon: ["curry", "lemonade", "crepe", "ice"][j] }));
            st.floats.push({ x: a.x + 1, y: 98, t: 0, icon: "coin" });
            st.plan && st.plan.onBuy && st.plan.onBuy(a.buy);
          }
          if (a.wait <= 0) { a.state = "leave"; a.y = 124; if (a.kind === "sad") a.dir *= -1; }
        } else { a.x += a.dir * a.speed * dt; }
      });
      st.actors = st.actors.filter(a => a.x > -14 && a.x < W + 6);
      st.floats.forEach(f => f.t += dt); st.floats = st.floats.filter(f => f.t < 0.9);
      if (st.mode === "end") { if (st.conf.length < 70) st.conf.push({ x: Math.random() * W, y: -2, v: 18 + Math.random() * 20, c: pick(["#f8b800", "#d82800", "#3cbcfc", "#58d854", "#f878f8", "#fcfcfc"]) }); st.conf.forEach(c => c.y += c.v * dt); st.conf = st.conf.filter(c => c.y < H); }
    }
    function draw() {
      x.drawImage(background(st.loc, st.weather), 0, 0);
      const t = st.t;
      if (st.weather === "sun") px(x, SPR.sun, 226, 6 + Math.round(Math.sin(t * 2)));
      else { px(x, SPR.cloud, ((t * 6) % (W + 40)) - 30, 8); px(x, SPR.cloud, ((t * 4 + 140) % (W + 40)) - 30, 20); }
      if (st.event) { for (let i = 0; i < W; i += 8) { x.fillStyle = ["#d82800", "#f8b800", "#0058f8", "#00a800"][(i / 8) % 4]; for (let k = 0; k < 4; k++) x.fillRect(i + k, 6 + k + Math.round(Math.sin(t * 3 + i) * 0.6), 8 - k * 2, 1); } x.fillStyle = "#fcfcfc"; x.fillRect(0, 5, W, 1); }
      const bob = st.mode === "title" ? (Math.floor(t * 8) % 2) : 0;
      truck(x, Math.round(st.truckX), 92, bob);
      st.actors.slice().sort((a, b) => a.y - b.y).forEach(a => {
        const frame = a.state === "stop" ? 0 : (Math.floor(t * 8 + Math.abs(a.x)) % 2);
        person(x, a, frame);
        if (a.kind === "sad" && a.state === "stop") px(x, SPR.bubble, a.x - 1, a.y - 12);
        if (a.mood === "yen" && a.state !== "leave") px(x, SPR.yen, a.x - 1, a.y - 13);
        if (a.kind === "buy" && a.state === "leave" && a.dir) { if (Math.floor(t * 4) % 2) px(x, SPR.heart, a.x, a.y - 9); }
      });
      st.floats.forEach(f => px(x, SPR[f.icon], f.x, f.y - f.t * 22));
      if (st.weather === "rain") { x.fillStyle = "#a4e4fc"; for (let i = 0; i < 70; i++) { const rx = (i * 37 + t * 40) % W, ry = (i * 53 + t * 140) % H; x.fillRect(Math.floor(rx), Math.floor(ry), 1, 3); } }
      st.conf.forEach(c => { x.fillStyle = c.c; x.fillRect(Math.floor(c.x + Math.sin(c.y / 6) * 3), Math.floor(c.y), 2, 2); });
    }
    let last = performance.now();
    function loop(now) {
      if (!canvas.isConnected) return;
      const dt = Math.min(0.05, (now - last) / 1000) * (st.plan && st.plan.fast ? 4 : 1); last = now;
      step(dt); draw(); requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    return {
      set(o) { Object.assign(st, o); if (o.loc || o.weather) st.actors = st.actors.filter(a => a.kind !== "pass"); },
      /* sold[j] = units sold per item; soldOut: any item ran out. Customers are spread over ~6 s. */
      day(sold, soldOut, cb, moods) {
        const buys = []; sold.forEach((n, j) => { for (let i = 0; i < n; i++) buys.push(j); });
        for (let i = buys.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [buys[i], buys[k]] = [buys[k], buys[i]]; }
        const n = Math.min(buys.length, 28), queue = [];
        for (let i = 0; i < n; i++) queue.push({ at: i * (4.5 / Math.max(n, 1)), side: i % 2 ? "R" : "L", kind: "buy", buy: buys.slice(Math.floor(i * buys.length / n), Math.floor((i + 1) * buys.length / n)) });
        if (!n) for (let i = 0; i < 3; i++) queue.push({ at: i * 1.2, side: i % 2 ? "R" : "L", kind: "pass" });
        if (soldOut) for (let i = 0; i < 3; i++) queue.push({ at: 4 + i * 0.5, side: i % 2 ? "L" : "R", kind: "sad" });
        const buyers = queue.filter(q => q.kind === "buy"), yenN = Math.min((moods && moods.yen) || 0, buyers.length);
        buyers.sort(() => Math.random() - 0.5).slice(0, yenN).forEach(q => { q.mood = "yen"; });
        queue.sort((a, b) => a.at - b.at);
        st.actors = []; st.floats = []; st.mode = "day";
        st.plan = { queue, next: 0, clock: 0, onBuy: cb.onBuy, onDone: cb.onDone, done: false, fast: reduce };
      },
      fast() { if (st.plan) st.plan.fast = true; },
      skip() {
        const P = st.plan; if (!P || P.done) return;
        while (P.next < P.queue.length) { const q = P.queue[P.next++]; if (q.kind === "buy") P.onBuy && P.onBuy(q.buy); }
        st.actors.forEach(a => { if (a.kind === "buy" && !a.bought) { a.bought = true; P.onBuy && P.onBuy(a.buy); } });
        st.actors = []; P.done = true; P.onDone && P.onDone();
      }
    };
  }

  /* 8-bit sounds (Web Audio, square waves). Off until the player turns it on. */
  const SND = {
    KEY: "ds-kc-sound", ctx: null,
    get on() { try { return localStorage.getItem(this.KEY) === "1"; } catch (e) { return false; } },
    set on(v) { try { localStorage.setItem(this.KEY, v ? "1" : "0"); } catch (e) {} },
    beep(f, d, when, type, vol) {
      if (!this.on) return;
      try {
        this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
        const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + (when || 0);
        o.type = type || "square"; o.frequency.value = f; g.gain.setValueAtTime(vol || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + 0.02);
      } catch (e) {}
    },
    coin() { this.beep(988, 0.05); this.beep(1319, 0.14, 0.05); },
    open() { [523, 659, 784, 1047].forEach((f, i) => this.beep(f, 0.1, i * 0.09)); },
    bad() { this.beep(220, 0.12, 0, "triangle", 0.08); this.beep(165, 0.2, 0.12, "triangle", 0.08); },
    fanfare() { [[784, 0], [784, 0.12], [784, 0.24], [1047, 0.4]].forEach(([f, w]) => this.beep(f, 0.14, w)); },
    click() { this.beep(1568, 0.03, 0, "square", 0.03); }
  };

  return { Scene, icon, SND, SPR };
})();
