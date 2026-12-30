/* 本物の AES-128（暗号化だけ）。opt で作業をぬける。FIPS 197 の例で確認ずみ */
(() => {
  const x2 = a => ((a << 1) ^ (a & 128 ? 0x11b : 0)) & 255, mul = (a, b) => { let r = 0; while (b) { if (b & 1) r ^= a; a = x2(a); b >>= 1; } return r; };
  const S = new Uint8Array(256); for (let i = 0; i < 256; i++) { let v = 0; if (i) for (let j = 1; j < 256; j++) if (mul(i, j) === 1) { v = j; break; } let r = 0x63; for (let k = 0; k < 5; k++) r ^= ((v << k) | (v >> (8 - k))) & 255; S[i] = r; }
  function keys(k) { const w = [...k]; let rc = 1; for (let i = 16; i < 176; i += 4) { let t = w.slice(i - 4, i); if (i % 16 === 0) { t = [S[t[1]] ^ rc, S[t[2]], S[t[3]], S[t[0]]]; rc = x2(rc); } for (let j = 0; j < 4; j++) w.push(w[i - 16 + j] ^ t[j]); } return w; }
  /* 各ラウンドのあとの状態を全部返す */
  function trace(p, k, o) { o = { sub: 1, shift: 1, mix: 1, ...o }; const w = keys(k); let s = [...p].map((v, i) => v ^ w[i]); const out = [[...p], [...s]];
    for (let r = 1; r <= 10; r++) { if (o.sub) s = s.map(v => S[v]); if (o.shift) s = s.map((_, i) => s[(i + 4 * (i % 4)) % 16]); if (o.mix && r < 10) { const n = []; for (let c = 0; c < 4; c++) { const [a, b, d, e] = s.slice(c * 4, c * 4 + 4); n.push(x2(a) ^ x2(b) ^ b ^ d ^ e, a ^ x2(b) ^ x2(d) ^ d ^ e, a ^ b ^ x2(d) ^ x2(e) ^ e, x2(a) ^ a ^ b ^ d ^ x2(e)); } s = n; } s = s.map((v, i) => v ^ w[r * 16 + i]); out.push([...s]); } return out; }
  window.CS.AES = { trace, enc: (p, k) => trace(p, k)[11] };
})();
