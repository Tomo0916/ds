/* SHA-256 / SHA-1 / HMAC（体験用。Python の hashlib と同じ結果になることを確認ずみ） */
(() => {
  const rr = (x, n) => (x >>> n) | (x << (32 - n)), rl = (x, n) => (x << n) | (x >>> (32 - n));
  const pr = []; for (let n = 2; pr.length < 64; n++) if (pr.every(p => n % p)) pr.push(n);
  const fr = x => ((x - Math.floor(x)) * 4294967296) | 0, K = pr.map(p => fr(Math.cbrt(p))), H0 = pr.slice(0, 8).map(p => fr(Math.sqrt(p)));
  const pad = b => { const n = b.length, L = ((n + 72) >> 6) << 6, m = new Uint8Array(L); m.set(b); m[n] = 128; new DataView(m.buffer).setUint32(L - 4, n * 8); return m; };
  const out = a => { const r = new Uint8Array(a.length * 4), d = new DataView(r.buffer); a.forEach((v, i) => d.setInt32(i * 4, v)); return r; };
  function sha256(b) { const m = pad(b), d = new DataView(m.buffer), h = [...H0], w = new Int32Array(64);
    for (let o = 0; o < m.length; o += 64) { for (let i = 0; i < 16; i++) w[i] = d.getInt32(o + i * 4); for (let i = 16; i < 64; i++) { const a = w[i - 15], c = w[i - 2]; w[i] = w[i - 16] + (rr(a, 7) ^ rr(a, 18) ^ (a >>> 3)) + w[i - 7] + (rr(c, 17) ^ rr(c, 19) ^ (c >>> 10)); }
      let [A, B, C, D, E, F, G, I] = h; for (let i = 0; i < 64; i++) { const t = (I + (rr(E, 6) ^ rr(E, 11) ^ rr(E, 25)) + ((E & F) ^ (~E & G)) + K[i] + w[i]) | 0, u = ((rr(A, 2) ^ rr(A, 13) ^ rr(A, 22)) + ((A & B) ^ (A & C) ^ (B & C))) | 0; I = G; G = F; F = E; E = (D + t) | 0; D = C; C = B; B = A; A = (t + u) | 0; }
      [A, B, C, D, E, F, G, I].forEach((v, i) => { h[i] = (h[i] + v) | 0; }); } return out(h); }
  function sha1(b) { const m = pad(b), d = new DataView(m.buffer), h = [0x67452301, 0xefcdab89 | 0, 0x98badcfe | 0, 0x10325476, 0xc3d2e1f0 | 0], w = new Int32Array(80);
    for (let o = 0; o < m.length; o += 64) { for (let i = 0; i < 16; i++) w[i] = d.getInt32(o + i * 4); for (let i = 16; i < 80; i++) w[i] = rl(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1); let [A, B, C, D, E] = h;
      for (let i = 0; i < 80; i++) { const f = i < 20 ? (B & C) | (~B & D) : i < 40 || i > 59 ? B ^ C ^ D : (B & C) | (B & D) | (C & D), k = [0x5a827999, 0x6ed9eba1, 0x8f1bbcdc | 0, 0xca62c1d6 | 0][Math.floor(i / 20)]; const t = (rl(A, 5) + f + E + k + w[i]) | 0; E = D; D = C; C = rl(B, 30); B = A; A = t; } [A, B, C, D, E].forEach((v, i) => { h[i] = (h[i] + v) | 0; }); } return out(h); }
  const cat = (a, b) => { const r = new Uint8Array(a.length + b.length); r.set(a); r.set(b, a.length); return r; };
  const hmac = (H, k, m) => { if (k.length > 64) k = H(k); const p = x => Uint8Array.from({ length: 64 }, (_, i) => (k[i] || 0) ^ x); return H(cat(p(0x5c), H(cat(p(0x36), m)))); };
  window.CS.SHA = { sha256, sha1, hmac };
})();
