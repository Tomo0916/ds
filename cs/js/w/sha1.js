/* SHA-1（Git と同じ番号を計算するための小さな実装）。CS.sha1(文字列 または Uint8Array) → 40桁の16進数 */
(() => {
  const enc = x => typeof x === 'string' ? new TextEncoder().encode(x) : x;
  window.CS.bytes = enc;
  window.CS.sha1 = x => {
    const m = enc(x), n = m.length, L = ((n + 8) >> 6) + 1, w = new Uint32Array(L * 16), rl = (v, k) => (v << k) | (v >>> (32 - k));
    for (let i = 0; i < n; i++) w[i >> 2] |= m[i] << (24 - (i % 4) * 8);
    w[n >> 2] |= 0x80 << (24 - (n % 4) * 8); w[L * 16 - 1] = n * 8;
    let H = [0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0];
    for (let b = 0; b < L; b++) {
      const W = new Uint32Array(80); for (let i = 0; i < 16; i++) W[i] = w[b * 16 + i]; for (let i = 16; i < 80; i++) W[i] = rl(W[i - 3] ^ W[i - 8] ^ W[i - 14] ^ W[i - 16], 1);
      let [a, q, c, d, e] = H;
      for (let i = 0; i < 80; i++) { const f = i < 20 ? (q & c) | (~q & d) : i < 40 ? q ^ c ^ d : i < 60 ? (q & c) | (q & d) | (c & d) : q ^ c ^ d, k = [0x5A827999, 0x6ED9EBA1, 0x8F1BBCDC, 0xCA62C1D6][(i / 20) | 0], t = (rl(a, 5) + f + e + k + W[i]) >>> 0; e = d; d = c; c = rl(q, 30) >>> 0; q = a; a = t; }
      H = [H[0] + a, H[1] + q, H[2] + c, H[3] + d, H[4] + e].map(v => v >>> 0);
    }
    return H.map(v => v.toString(16).padStart(8, '0')).join('');
  };
})();
