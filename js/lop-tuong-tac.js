/* Mã QR, thẻ trả lời, lớp học tương tác, phát đề */
/* ===== Tạo mã QR (byte mode, mức sửa lỗi M) – theo thuật toán chuẩn ISO 18004 ===== */
const QR = (() => {
  const ECC = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28];
  const NB = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49];
  const rawMods = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; };
  const dataCW = v => Math.floor(rawMods(v) / 8) - ECC[v] * NB[v];
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 255; };
  const rsDiv = deg => { const r = new Array(deg).fill(0); r[deg - 1] = 1; let root = 1; for (let i = 0; i < deg; i++) { for (let j = 0; j < r.length; j++) { r[j] = mul(r[j], root); if (j + 1 < r.length) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; };
  const rsRem = (data, div) => { const r = div.map(() => 0); for (const b of data) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => r[i] ^= mul(c, f)); } return r; };
  function encode(text) {
    const bytes = Array.from(new TextEncoder().encode(text));
    let v = 1; for (; v <= 40; v++) { const cap = dataCW(v) * 8, need = 4 + (v < 10 ? 8 : 16) + bytes.length * 8; if (need <= cap) break; }
    if (v > 40) throw new Error('Nội dung quá dài cho mã QR');
    const bits = []; const put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
    const cap = dataCW(v) * 8; put(0, Math.min(4, cap - bits.length)); put(0, (8 - bits.length % 8) % 8);
    for (let p = 0xEC; bits.length < cap; p ^= 0xEC ^ 0x11) put(p, 8);
    const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    // chia khối + mã sửa lỗi
    const nb = NB[v], ecl = ECC[v], raw = Math.floor(rawMods(v) / 8), nShort = nb - raw % nb, shortLen = Math.floor(raw / nb), div = rsDiv(ecl), blocks = [];
    for (let i = 0, k = 0; i < nb; i++) { const dat = data.slice(k, k + shortLen - ecl + (i < nShort ? 0 : 1)); k += dat.length; const e = rsRem(dat, div); if (i < nShort) dat.push(0); blocks.push(dat.concat(e)); }
    const all = []; for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== shortLen - ecl || j >= nShort) all.push(b[i]); });
    // ma trận
    const S = v * 4 + 17, M = [], F = []; for (let i = 0; i < S; i++) { M.push(new Array(S).fill(false)); F.push(new Array(S).fill(false)); }
    const set = (x, y, d) => { M[y][x] = d; F[y][x] = true; };
    for (let i = 0; i < S; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const finder = (x, y) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)), xx = x + dx, yy = y + dy; if (xx >= 0 && xx < S && yy >= 0 && yy < S) set(xx, yy, d !== 2 && d !== 4); } };
    finder(3, 3); finder(S - 4, 3); finder(3, S - 4);
    const al = []; if (v > 1) { const n = Math.floor(v / 7) + 2, step = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2; al.push(6); for (let p = S - 7; al.length < n; p -= step) al.splice(1, 0, p); }
    al.forEach((a, i) => al.forEach((b, j) => { if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
    const format = mask => { const d = (0 << 3) | mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((d << 10) | r) ^ 0x5412;
      for (let i = 0; i <= 5; i++) set(8, i, (b >>> i & 1) === 1); set(8, 7, (b >>> 6 & 1) === 1); set(8, 8, (b >>> 7 & 1) === 1); set(7, 8, (b >>> 8 & 1) === 1);
      for (let i = 9; i < 15; i++) set(14 - i, 8, (b >>> i & 1) === 1);
      for (let i = 0; i < 8; i++) set(S - 1 - i, 8, (b >>> i & 1) === 1); for (let i = 8; i < 15; i++) set(8, S - 15 + i, (b >>> i & 1) === 1); set(8, S - 8, true); };
    format(0);
    if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = (v << 12) | r; for (let i = 0; i < 18; i++) { const bt = (b >>> i & 1) === 1, a = S - 11 + i % 3, c = Math.floor(i / 3); set(a, c, bt); set(c, a, bt); } }
    // đặt dữ liệu zig-zag
    let i = 0; for (let right = S - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let vert = 0; vert < S; vert++) for (let j = 0; j < 2; j++) { const x = right - j, up = ((right + 1) & 2) === 0, y = up ? S - 1 - vert : vert; if (!F[y][x] && i < all.length * 8) { M[y][x] = ((all[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; } } }
    const maskFn = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
    const apply = m => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (!F[y][x] && maskFn[m](x, y)) M[y][x] = !M[y][x]; };
    const penalty = () => { let p = 0;
      for (let k = 0; k < 2; k++) for (let a = 0; a < S; a++) { let run = 1; for (let b = 1; b < S; b++) { const c = k ? M[b][a] : M[a][b], pv = k ? M[b - 1][a] : M[a][b - 1]; if (c === pv) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
      for (let y = 0; y < S - 1; y++) for (let x = 0; x < S - 1; x++) { const c = M[y][x]; if (c === M[y][x + 1] && c === M[y + 1][x] && c === M[y + 1][x + 1]) p += 3; }
      let dark = 0; M.forEach(r => r.forEach(c => dark += c)); p += Math.floor(Math.abs(dark * 20 - S * S * 10) / (S * S)) * 10; return p; };
    let best = 0, bp = 1e9; for (let m = 0; m < 8; m++) { apply(m); format(m); const p = penalty(); if (p < bp) { bp = p; best = m; } apply(m); }
    apply(best); format(best);
    return M;
  }
  function svg(text, px = 240) {
    const M = encode(text), S = M.length, q = 4; let d = '';
    M.forEach((r, y) => r.forEach((c, x) => { if (c) d += `M${x + q} ${y + q}h1v1h-1z`; }));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S + 2 * q} ${S + 2 * q}" width="${px}" height="${px}" shape-rendering="crispEdges" class="qr"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  }
  return { encode, svg };
})();

/* =====================================================================
   THẺ TRẢ LỜI A–B–C–D (kiểu "Plickers"): mã thẻ, vẽ thẻ, nhận dạng ảnh
   Mỗi thẻ: khung đen 7×7 ô, bên trong 5×5 ô mã (25 bit). Xoay thẻ để chữ
   cái muốn chọn nằm ở PHÍA TRÊN → điện thoại đọc được số thẻ + đáp án.
   ===================================================================== */
const CARD_DBG = { noquad: 0, cand: 0, fail: 0, why: {} };
const CARD = (() => {
  const N = 5, MAXID = 3000; // 3000 mẫu thẻ cho MỖI KHỐI (hội trường lớn); thẻ 1–1000 giữ nguyên hình như Phòng học đa năng KHTN 6
  const pc = x => { x -= (x >>> 1) & 0x55555555; x = (x & 0x33333333) + ((x >>> 2) & 0x33333333); return (((x + (x >>> 4)) & 0xF0F0F0F) * 0x1010101) >>> 24; };
  const rot = c => { let r = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (c >>> ((N - 1 - j) * N + i) & 1) r |= 1 << (i * N + j); return r >>> 0; };
  // sinh bộ mã cố định (cùng hạt giống → mọi máy giống nhau)
  let s = 20261129; const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const codes = [], words = []; // words: {w, id, r}
  let guard = 0;
  if (Array.isArray(window.MA_THE) && window.MA_THE.length) window.MA_THE.slice(0, MAXID).forEach((c, k) => { const rs = [c >>> 0, rot(c)]; rs.push(rot(rs[1])); rs.push(rot(rs[2])); codes.push(c >>> 0); rs.forEach((w, r) => words.push({ w, id: k + 1, r })); });
  while (codes.length < MAXID && guard++ < 3000000) {
    const c = Math.floor(rnd() * (1 << 25)) >>> 0, wt = pc(c); if (wt < 9 || wt > 16) continue;
    const rs = [c, rot(c)]; rs.push(rot(rs[1])); rs.push(rot(rs[2]));
    if (pc(c ^ rs[1]) < 5 || pc(c ^ rs[2]) < 5 || pc(c ^ rs[3]) < 5) continue;
    let ok = true; for (const w of words) { if (pc(w.w ^ rs[0]) < 5 || pc(w.w ^ rs[1]) < 5 || pc(w.w ^ rs[2]) < 5 || pc(w.w ^ rs[3]) < 5) { ok = false; break; } }
    if (!ok) continue;
    const id = codes.length + 1; codes.push(c); rs.forEach((w, r) => words.push({ w, id, r }));
  }
  const bit = (c, i, j) => c >>> (i * N + j) & 1;
  /* ---- vẽ một thẻ (SVG, đơn vị 0..100) ---- */
  function svg(id, label, opt = {}) {
    const c = codes[id - 1], to = !!opt.to, u = to ? 10 : 9, m = to ? 4.4 : 6.5, o = 50 - 3.5 * u; let r = '';
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
      const border = i === 0 || j === 0 || i === 6 || j === 6, on = border || bit(c, i - 1, j - 1);
      if (on) r += `M${(o + j * u).toFixed(2)} ${(o + i * u).toFixed(2)}h${u}v${u}h-${u}z`;
    }
    const L = (t, x, y, a) => `<text x="${x}" y="${y}" transform="rotate(${a} ${x} ${y})" text-anchor="middle" dominant-baseline="central" font-size="${to ? 7.6 : 8.5}" font-weight="700" fill="${to ? '#000' : '#555'}" font-family="Arial,sans-serif">${t}</text>`;
    const lb = String(label || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" class="pcard">${opt.cut !== false ? '<rect x=".3" y=".3" width="99.4" height="99.4" fill="#fff" stroke="#bbb" stroke-width=".4" stroke-dasharray="2 1.5"/>' : ''}
<path d="${r}" fill="#000"/>${L('A', 50, m, 0)}${L('B', 100 - m, 50, 90)}${L('C', 50, 100 - m, 180)}${L('D', m, 50, 270)}
<text x="4" y="5.5" font-size="5" font-weight="700" fill="#333" font-family="Arial,sans-serif">${opt.khoi ? 'K' + String(opt.khoi).replace(/[^\w]/g, '') + '·' : ''}${id}</text>
<text x="96" y="97" text-anchor="end" font-size="${to ? Math.min(3.4, 42 / (Math.max(1, String(label || '').length) * .55)).toFixed(2) : 3.4}" fill="#666" font-family="Arial,sans-serif">${lb}</text></svg>`;
  }
  /* ---- nhận dạng trong ảnh xám ---- */
  function detect(g, W, H) {
    // ngưỡng thích nghi (ảnh tích phân)
    const I = new Float64Array((W + 1) * (H + 1));
    for (let y = 0; y < H; y++) { let rs = 0; for (let x = 0; x < W; x++) { rs += g[y * W + x]; I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + rs; } }
    const R = Math.max(8, Math.round(Math.max(W, H) / 16)), bin = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) { const y0 = Math.max(0, y - R), y1 = Math.min(H, y + R + 1);
      for (let x = 0; x < W; x++) { const x0 = Math.max(0, x - R), x1 = Math.min(W, x + R + 1);
        const sum = I[y1 * (W + 1) + x1] - I[y0 * (W + 1) + x1] - I[y1 * (W + 1) + x0] + I[y0 * (W + 1) + x0], m = sum / ((x1 - x0) * (y1 - y0)), v = g[y * W + x];
        bin[y * W + x] = (v < m * 0.82 || v < 45) ? 1 : 0; } }
    // tách vùng liên thông (4 lân cận)
    const lab = new Int32Array(W * H), st = new Int32Array(W * H), out = []; let nl = 0;
    for (let p0 = 0; p0 < W * H; p0++) {
      if (!bin[p0] || lab[p0]) continue;
      nl++; let sp = 0, n = 0, sx = 0, sy = 0, mnx = W, mxx = 0, mny = H, mxy = 0; st[sp++] = p0; lab[p0] = nl; const pix = [];
      while (sp) { const p = st[--sp], x = p % W, y = (p - x) / W; n++; sx += x; sy += y; if (x < mnx) mnx = x; if (x > mxx) mxx = x; if (y < mny) mny = y; if (y > mxy) mxy = y; if (n <= 60000) pix.push(p);
        if (x > 0 && bin[p - 1] && !lab[p - 1]) { lab[p - 1] = nl; st[sp++] = p - 1; } if (x < W - 1 && bin[p + 1] && !lab[p + 1]) { lab[p + 1] = nl; st[sp++] = p + 1; }
        if (y > 0 && bin[p - W] && !lab[p - W]) { lab[p - W] = nl; st[sp++] = p - W; } if (y < H - 1 && bin[p + W] && !lab[p + W]) { lab[p + W] = nl; st[sp++] = p + W; } }
      const bw = mxx - mnx + 1, bh = mxy - mny + 1;
      if (n < 80 || n > 60000 || bw < 14 || bh < 14 || bw > W * .7 || bh > H * .7 || bw / bh > 3 || bh / bw > 3) continue;
      const fill = n / (bw * bh); if (fill < .22 || fill > .92) continue;
      const q = quad(pix, W, sx / n, sy / n); if (!q) { CARD_DBG.noquad++; continue; } CARD_DBG.cand++;
      const d = decode(g, W, H, q); if (d) out.push(d); else CARD_DBG.fail++;
    }
    // loại trùng (cùng số thẻ) – giữ thẻ to nhất
    const best = {}; out.forEach(d => { if (!best[d.id] || best[d.id].size < d.size) best[d.id] = d; });
    return Object.values(best);
  }
  function quad(pix, W, cx, cy) {
    const P = i => [pix[i] % W, (pix[i] - pix[i] % W) / W];
    let a = 0, bd = -1; for (let i = 0; i < pix.length; i++) { const [x, y] = P(i), d = (x - cx) ** 2 + (y - cy) ** 2; if (d > bd) { bd = d; a = i; } }
    const A = P(a); let c = 0; bd = -1; for (let i = 0; i < pix.length; i++) { const [x, y] = P(i), d = (x - A[0]) ** 2 + (y - A[1]) ** 2; if (d > bd) { bd = d; c = i; } }
    const C = P(c), dx = C[0] - A[0], dy = C[1] - A[1]; let b = -1, dpos = 0, e = -1, dneg = 0;
    for (let i = 0; i < pix.length; i++) { const [x, y] = P(i), cr = dx * (y - A[1]) - dy * (x - A[0]); if (cr > dpos) { dpos = cr; b = i; } if (cr < dneg) { dneg = cr; e = i; } }
    if (b < 0 || e < 0) return null;
    const B = P(b), D = P(e), L = Math.hypot(dx, dy);
    if (dpos / L < L * .25 || -dneg / L < L * .25) return null; // quá dẹt
    // thứ tự theo chiều kim đồng hồ (trục y hướng xuống): A, B, C, D
    let q = [A, B, C, D]; const area = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]);
    if (area < 0) q = [A, D, C, B];
    // nới ra nửa điểm ảnh tới mép ngoài
    return q.map(([x, y]) => { const vx = x - cx, vy = y - cy, l = Math.hypot(vx, vy) || 1; return [x + .5 + vx / l * .5, y + .5 + vy / l * .5]; });
  }
  function homo(q) {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
    const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
    const den = dx1 * dy2 - dx2 * dy1; if (Math.abs(den) < 1e-9) return null;
    const gg = (dx3 * dy2 - dx2 * dy3) / den, h = (dx1 * dy3 - dx3 * dy1) / den;
    const a = x1 - x0 + gg * x1, b = x3 - x0 + h * x3, c = x0, d = y1 - y0 + gg * y1, e = y3 - y0 + h * y3, f = y0;
    return (u, v) => { const z = gg * u + h * v + 1; return [(a * u + b * v + c) / z, (d * u + e * v + f) / z]; };
  }
  function decode(g, W, H, q) {
    const T = homo(q); if (!T) return null;
    const smp = (u, v) => { let s = 0, k = 0; for (const du of [-.12, 0, .12]) for (const dv of [-.12, 0, .12]) { const [x, y] = T((u + du) / 7, (v + dv) / 7), xi = Math.round(x), yi = Math.round(y); if (xi < 0 || yi < 0 || xi >= W || yi >= H) return -1; s += g[yi * W + xi]; k++; } return s / k; };
    const cell = []; for (let i = 0; i < 7; i++) { cell.push([]); for (let j = 0; j < 7; j++) { const v = smp(j + .5, i + .5); if (v < 0) return null; cell[i].push(v); } }
    const bord = [], quiet = [];
    for (let k = 0; k < 7; k++) { bord.push(cell[0][k], cell[6][k]); if (k > 0 && k < 6) bord.push(cell[k][0], cell[k][6]); }
    for (let k = 0; k < 7; k++) for (const [u, v] of [[k + .5, -.55], [k + .5, 7.55], [-.55, k + .5], [7.55, k + .5]]) { const s = smp(u, v); if (s >= 0) quiet.push(s); }
    if (quiet.length < 14) { CARD_DBG.why.q = (CARD_DBG.why.q || 0) + 1; return null; }
    const mb = bord.reduce((a, b) => a + b, 0) / bord.length, mq = quiet.reduce((a, b) => a + b, 0) / quiet.length;
    if (mq - mb < 30) { CARD_DBG.why.c = (CARD_DBG.why.c || 0) + 1; return null; }
    const th = (mb + mq) / 2;
    if (bord.filter(v => v > th).length > 2 || quiet.filter(v => v < th).length > 3) { CARD_DBG.why.b = (CARD_DBG.why.b || 0) + 1; CARD_DBG.last = [bord.map(Math.round), quiet.map(Math.round), q]; return null; }
    let w = 0; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if (cell[i + 1][j + 1] < th) w |= 1 << (i * 5 + j);
    w >>>= 0; let best = null, bd = 99;
    for (const x of words) { const d = pc(x.w ^ w); if (d < bd) { bd = d; best = x; if (!d) break; } }
    if (!best || bd > 2) { CARD_DBG.why.m = (CARD_DBG.why.m || 0) + 1; CARD_DBG.bd = bd; return null; }
    // hướng: điểm giữa cạnh của thẻ gốc → vị trí trong ảnh
    const Pr = ([x, y]) => [1 - y, x]; const mapS = p => { for (let k = 0; k < best.r; k++) p = Pr(p); return T(p[0], p[1]); };
    const ctr = T(.5, .5); let side = 0, mn = 9;
    [[.5, 0], [1, .5], [.5, 1], [0, .5]].forEach((p, s) => { const [x, y] = mapS(p), vx = x - ctr[0], vy = y - ctr[1], l = Math.hypot(vx, vy) || 1; if (vy / l < mn) { mn = vy / l; side = s; } });
    return { id: best.id, ans: 'ABCD'[side], err: bd, q, size: Math.hypot(q[0][0] - q[2][0], q[0][1] - q[2][1]) };
  }
  return { codes, svg, detect, MAXID: codes.length };
})();

/* =====================================================================
   CHẤM BẰNG THẺ A–B–C–D: in thẻ, tạo phiên, trình chiếu, quét bằng camera
   ===================================================================== */
const LS_CSES = 'HTAI_THCS_cardSession', LS_PUB = 'HTAI_THCS_pubUrl';
const b64u = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
function pubBase() { const v = store.get(LS_PUB, '') || EMBED.pubUrl || ''; if (v) return v; return /^https?:/.test(location.protocol) ? location.href.split('#')[0] : ''; }
function rosterAll() { return (typeof CARD_R !== 'undefined' && CARD_R) || store.get(LS_ROSTER, []); }
/* ===== SỐ THẺ THEO KHỐI =====
   Mỗi khối (6, 7, 8, 9) có bộ thẻ riêng, số từ 1 đến CARD.MAXID (1000).
   Số thẻ lưu trong cột "Số thẻ" (trường r.the) của danh sách học sinh:
   - có sẵn trong file → giữ nguyên;
   - không có → lấy lại số cũ của chính em đó (cùng họ tên + SBD + khối) trong danh sách trước;
   - học sinh mới (chuyển trường đến) → số kế tiếp lớn nhất của khối.
   Nhờ vậy chèn / xoá / sắp xếp lại danh sách không làm lệch thẻ đã in. */
const khoiOf = lop => { const m = String(lop || '').match(/\d{1,2}/); return m ? String(+m[0]) : ''; };
const soTheHL = v => { const n = parseInt(String(v == null ? '' : v).replace(/[^\d]/g, ''), 10); return n >= 1 && n <= CARD.MAXID ? n : 0; };
function ganSoThe(list, old) {
  const key = r => norm(r.name) + '|' + norm(r.sbd || '') + '|' + khoiOf(r.lop);
  if (old && old.length && !old.every(r => soTheHL(r.the))) old = ganSoThe(old);
  const oldMap = new Map((old || []).map(r => [key(r), soTheHL(r.the)]).filter(x => x[1]));
  const used = {}, U = r => (used[khoiOf(r.lop)] = used[khoiOf(r.lop)] || new Set());
  const out = list.map(r => Object.assign({}, r)); let dup = 0;
  out.forEach(r => { const n = soTheHL(r.the); if (n && !U(r).has(n)) { r.the = n; U(r).add(n); } else { if (n) dup++; r.the = 0; } });
  out.forEach(r => { if (r.the) return; const n = oldMap.get(key(r)); if (n && !U(r).has(n)) { r.the = n; U(r).add(n); } });
  out.forEach(r => { if (r.the) return; const u = U(r); let n = u.size ? Math.max(...u) + 1 : 1;
    if (n > CARD.MAXID) { n = 1; while (u.has(n)) n++; } if (n <= CARD.MAXID) { r.the = n; u.add(n); } });
  out.dup = dup; return out;
}
const soTheDS = R => R.length && R.every(r => soTheHL(r.the)) ? R : ganSoThe(R);
/* ---------- SỬA, XOÁ, THÊM TỪNG HỌC SINH trong danh sách ---------- */
const hsKhoa = r => norm(r.name) + '|' + norm(r.sbd || '') + '|' + norm(r.lop || '');
/* o: chỗ vẽ; L(): danh sách hiện tại; luu(list, câu mô tả): ghi lại, trả về true nếu xong; cot: thêm cột riêng */
function hsBang(o, L, luu, cot) {
  const T = o._loc = o._loc || { q: '', lop: '' };
  const ve = () => {
    const A = soTheDS(L()), lops = [...new Set(A.map(r => r.lop).filter(Boolean))].sort((x, y) => String(x).localeCompare(String(y), 'vi', { numeric: true })); if (T.lop && !lops.includes(T.lop)) T.lop = '';
    const q = norm(T.q), X = A.map((r, i) => [r, i]).filter(([r]) => (!T.lop || r.lop === T.lop) && (!q || khopTu(r.name + ' ' + r.sbd + ' ' + (r.lop || ''), T.q))), N = X.slice(0, 500);
    o.innerHTML = `<div class="row"><input class="inp" data-h="q" placeholder="🔎 Tìm tên, số báo danh, lớp" value="${esc(T.q)}" style="max-width:300px"><select class="sel" data-h="lop"><option value="">Mọi lớp</option>${lops.map(l => `<option value="${esc(l)}" ${l === T.lop ? 'selected' : ''}>Lớp ${esc(l)}</option>`).join('')}</select><button class="btn" data-h="them">➕ Thêm học sinh</button></div><p class="note">${X.length} học sinh${X.length > 500 ? ' (hiện 500 em đầu, hãy tìm theo tên hoặc chọn lớp)' : ''}</p>
      <div class="adm-wrap"><table class="adm-table" style="min-width:0"><thead><tr><th>STT</th><th>Họ và tên</th><th>SBD</th><th>Lớp</th><th>Số thẻ</th>${cot ? `<th>${cot[0]}</th>` : ''}<th></th></tr></thead><tbody>${N.map(([r, i]) => `<tr><td>${i + 1}</td><td class="l">${esc(r.name)}</td><td>${esc(r.sbd)}</td><td>${esc(r.lop)}</td><td>${r.the ? 'K' + esc(khoiOf(r.lop)) + '·' + r.the : ''}</td>${cot ? `<td>${cot[1](r)}</td>` : ''}<td class="nowrap"><button class="btn sm" data-hs="${i}">✏️ Sửa</button> <button class="btn sm ghost" data-hx="${i}">🗑 Xoá</button></td></tr>`).join('')}</tbody></table></div>`;
    const q1 = $('[data-h="q"]', o); q1.oninput = () => { T.q = q1.value; clearTimeout(o._h); o._h = setTimeout(() => { ve(); const n = $('[data-h="q"]', o); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
    $('[data-h="lop"]', o).onchange = e => { T.lop = e.target.value; ve(); };
    const form = (r, i) => { modal('hsS', r ? '✏️ Sửa học sinh' : '➕ Thêm học sinh', `<div class="form-grid"><label>Họ và tên<input id="hsS1" value="${esc(r ? r.name : '')}"></label><label>Số báo danh<input id="hsS2" value="${esc(r ? r.sbd : '')}"></label><label>Lớp<input id="hsS3" list="hsS3L" value="${esc(r ? r.lop : T.lop)}"><datalist id="hsS3L">${lops.map(l => `<option value="${esc(l)}">`).join('')}</datalist></label></div>`, '<button class="btn ghost" id="hsS0">Đóng</button><button class="btn main" id="hsS9">💾 Lưu</button>', true);
      $('#hsS0').onclick = () => closeModal('hsS'); $('#hsS9').onclick = async () => { const m = { name: $('#hsS1').value.trim().replace(/\s+/g, ' '), sbd: $('#hsS2').value.trim(), lop: $('#hsS3').value.trim() }; if (!m.name) return toast('Hãy nhập họ và tên'); if (!m.lop) return toast('Hãy nhập lớp');
        const kh = hsKhoa(m); if (soTheDS(L()).some((x, k) => k !== i && hsKhoa(x) === kh)) return toast('Đã có em trùng họ tên, số báo danh và lớp này');
        const ok = await luu(B => { if (!r) { B.push(Object.assign({ the: '', truong: (B[0] || {}).truong || '' }, m)); return B; } const k = B.findIndex(x => hsKhoa(x) === hsKhoa(r)); if (k < 0) throw new Error('Danh sách vừa được máy khác thay đổi, hãy mở lại'); const doiKhoi = khoiOf(B[k].lop) !== khoiOf(m.lop); B[k] = Object.assign({}, B[k], m, doiKhoi ? { the: '' } : {}); return B; }, r ? `Sửa học sinh <b>${esc(r.name)}</b>.` : `Thêm học sinh <b>${esc(m.name)}</b>.`); if (ok) { closeModal('hsS'); ve(); toast('✔ Đã lưu'); } }; };
    $('[data-h="them"]', o).onclick = () => form(null, -1); $$('[data-hs]', o).forEach(n => n.onclick = () => form(A[+n.dataset.hs], +n.dataset.hs));
    $$('[data-hx]', o).forEach(n => n.onclick = async () => { const r = A[+n.dataset.hx]; if (!await confirmBox('Xoá dòng này?', `Xoá <b>${esc(r.name)}</b>${r.sbd ? ' · SBD ' + esc(r.sbd) : ''}${r.lop ? ' · lớp ' + esc(r.lop) : ''} khỏi danh sách. Kết quả đã nộp, phiếu đã chấm không bị ảnh hưởng.`, '🗑 Xoá')) return; if (await luu(B => { const k = B.findIndex(x => hsKhoa(x) === hsKhoa(r)); if (k < 0) throw new Error('Danh sách vừa được máy khác thay đổi, hãy mở lại'); B.splice(k, 1); return B; }, `Xoá <b>${esc(r.name)}</b> khỏi danh sách học sinh.`)) { ve(); toast('✔ Đã xoá'); } });
  }; ve();
}
function soThe(R) {
  const A = R.length && R.every(r => soTheHL(r.the)) ? R : ganSoThe(R);
  return A.map(r => Object.assign({}, r, { id: soTheHL(r.the), khoi: khoiOf(r.lop) })).filter(r => r.id);
}
const dsKhoi = R => [...new Set(R.map(r => khoiOf(r.lop)))].sort((a, b) => (+a || 99) - (+b || 99));
const lopTen = l => l === 'ALL' ? 'tất cả' : /^K:/.test(l) ? 'cả khối ' + l.slice(2) : /^M:/.test(l) ? l.slice(2).split('|').join(', ') : l;
/* Danh sách lớp được chọn (phiên chấm nhiều lớp: lop = 'M:6/1|6/2|6/5') */
const lopNhieu = l => /^M:/.test(l || '') ? new Set(l.slice(2).split('|')) : null;
/* Ô chọn nhiều lớp – nhóm theo khối, có nút chọn cả khối */
function lopChecklist(R, chon) {
  const lops = [...new Set(R.map(r => r.lop).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }));
  const byK = {}; lops.forEach(l => (byK[khoiOf(l) || '?'] = byK[khoiOf(l) || '?'] || []).push(l));
  return Object.keys(byK).sort().map(k => `<div class="lopk"><label class="chk strong"><input type="checkbox" data-k="${esc(k)}"> Khối ${esc(k)}</label><div class="lopgrid">${byK[k].map(l => `<label class="chk"><input type="checkbox" data-l="${esc(l)}" ${chon && chon.has(l) ? 'checked' : ''}> ${esc(l)} <small>(${R.filter(r => r.lop === l).length})</small></label>`).join('')}</div></div>`).join('') || '<p class="note">Chưa có danh sách học sinh.</p>';
}
function lopChecklistBind(box, onChange) {
  $$('input[data-k]', box).forEach(c => c.onchange = () => { $$('input[data-l]', c.closest('.lopk')).forEach(x => x.checked = c.checked); onChange && onChange(); });
  $$('input[data-l]', box).forEach(c => c.onchange = () => onChange && onChange());
}
const lopDaChon = box => $$('input[data-l]:checked', box).map(c => c.dataset.l);

/* ---------- BẢNG MÃ HÀNG – CỘT (in ngay dưới mỗi thẻ) – dùng cho câu trả lời ngắn ---------- */
function bangMaSVG() { // in đen trắng, KHÔNG tô nền đen (tiết kiệm mực): nền trắng, chữ và viền đen
  const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" dominant-baseline="central" font-size="${o.f || 3}" font-weight="${o.w || 700}" fill="${o.c || '#000'}" font-family="Arial,sans-serif">${t}</text>`;
  const ky = [['0', '1', '2', '3'], ['4', '5', '6', '7'], ['8', '9', ',', '–']];
  let g = `<rect x=".5" y=".5" width="99" height="45" rx="2.5" fill="#fff" stroke="#000" stroke-width=".4"/>`;
  g += `<rect x="1.5" y="1.5" width="97" height="7.6" rx="2" fill="#fff" stroke="#000" stroke-width=".4"/>` + T(50, 3.9, 'BẢNG MÃ HÀNG – CỘT', { f: 3.6, c: '#000' }) + T(50, 7.1, 'Mỗi kí tự = 2 lượt giơ thẻ: lượt 1 chọn HÀNG, lượt 2 chọn CỘT', { f: 2.1, w: 400, c: '#000' });
  const x0 = 13.5, cw = 11.8, y0 = 13.4, rh = 7.2, yg = y0 + 1.8 + rh * 1.5;
  g += T(x0 + cw * 2, 10.6, 'CỘT (lượt 2)', { f: 2.3 }) + `<text x="3.6" y="${yg}" transform="rotate(-90 3.6 ${yg})" text-anchor="middle" dominant-baseline="central" font-size="2.3" font-weight="700" fill="#000" font-family="Arial,sans-serif">HÀNG (lượt 1)</text>`;
  'ABCD'.split('').forEach((c, j) => { g += `<rect x="${x0 + j * cw + .4}" y="${y0 - 1.6}" width="${cw - .8}" height="3" rx=".8" fill="#fff" stroke="#000" stroke-width=".4"/>` + T(x0 + j * cw + cw / 2, y0 - .1, c, { f: 2.4, c: '#000' }); });
  ky.forEach((row, i) => { const y = y0 + 1.8 + i * rh;
    g += `<rect x="${x0 - 6.6}" y="${y + .3}" width="5.6" height="${rh - .6}" rx=".8" fill="#fff" stroke="#000" stroke-width=".4"/>` + T(x0 - 3.8, y + rh / 2, 'ABC'[i], { f: 2.8, c: '#000' });
    row.forEach((ch, j) => { const dark = ch === ',' || ch === '–', x = x0 + j * cw;
      g += `<rect x="${x + .4}" y="${y + .3}" width="${cw - .8}" height="${rh - .6}" rx="1" fill="#fff" stroke="#000" stroke-width="${dark ? '.7' : '.35'}"/>` + T(x + cw / 2, y + rh / 2 - .9, ch, { f: 4.2, w: 800, c: '#000' }) + T(x + cw / 2, y + rh - 1.3, 'ABC'[i] + 'ABCD'[j], { f: 1.7, c: '#000' });
    }); });
  const ex = [['–', 'CD'], ['1', 'AB'], [',', 'CC'], ['5', 'BB']], ex0 = 62;
  g += `<rect x="${ex0}" y="10.6" width="36.4" height="33.6" rx="2" fill="#fff" stroke="#000" stroke-width=".4"/>` + T(ex0 + 18.2, 13.4, 'VÍ DỤ', { f: 2.6 }) + T(ex0 + 18.2, 16.6, 'Đáp án –1,5', { f: 2.9 });
  ex.forEach(([c, m], i) => { const y = 20.6 + i * 4.9; g += `<rect x="${ex0 + 3}" y="${y - 1.9}" width="9" height="3.8" rx=".8" fill="#fff" stroke="#000" stroke-width=".3"/>` + T(ex0 + 7.5, y, c, { f: 3 }) + T(ex0 + 17, y, '→', { f: 2.6, c: '#000' }) + `<rect x="${ex0 + 21}" y="${y - 1.9}" width="12" height="3.8" rx=".8" fill="#fff" stroke="#000" stroke-width=".4"/>` + T(ex0 + 27, y, m, { f: 2.6, c: '#000' }); });
  g += T(ex0 + 18.2, 41.4, '8 lượt giơ thẻ ghép thành 1 chuỗi', { f: 1.9, w: 400 });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 46" class="pbangma">${g}</svg>`;
}
/* ---------- IN THẺ ---------- */
/* Bảng mã HÀNG – CỘT (trắng đen) in ngay dưới thẻ khi chọn "1 thẻ / trang A4":
   nửa trên trang là thẻ A–B–C–D, nửa dưới là bảng mã + hướng dẫn – học sinh cầm một tờ là đủ. */
function bangMaInSVG() {
  const F = 'font-family="Arial,sans-serif"';
  const T = (x, y, s, t, o = '') => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" dominant-baseline="central" ${F} ${o}>${t}</text>`;
  const BOX = (x, y, w, h, fill = '#fff', sw = 4, rx = 14) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="#000" stroke-width="${sw}"/>`;
  const KT = [['0', '1', '2', '3'], ['4', '5', '6', '7'], ['8', '9', ',', '–']], H = 'ABC', C = 'ABCD';
  const x0 = 150, y0 = 205, cw = 225, ch = 150, gx = 12, gy = 12;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1900 900" class="bangma-in">`;
  s += `<rect x="2" y="2" width="1896" height="896" fill="#fff" stroke="#000" stroke-width="3" stroke-dasharray="14 10"/>`;
  s += T(950, 50, 50, 'BẢNG MÃ HÀNG – CỘT', 'font-weight="700"');
  s += T(950, 100, 28, 'Câu trả lời ngắn: mỗi kí tự giơ thẻ 2 lượt – lượt 1 chọn HÀNG, lượt 2 chọn CỘT');
  s += T(x0 + 2 * (cw + gx) - gx / 2, 145, 26, 'CỘT (lượt 2)', 'font-weight="700"');
  C.split('').forEach((c, j) => { const x = x0 + j * (cw + gx); s += BOX(x, 165, cw, 34, '#fff', 4, 10) + T(x + cw / 2, 182, 28, c, 'font-weight="700"'); });
  s += T(45, y0 + 1.5 * (ch + gy), 26, 'HÀNG (lượt 1)', `font-weight="700" transform="rotate(-90 45 ${y0 + 1.5 * (ch + gy)})"`);
  KT.forEach((row, i) => {
    const y = y0 + i * (ch + gy);
    s += BOX(80, y, 58, ch, '#fff', 4, 10) + T(109, y + ch / 2, 34, H[i], 'font-weight="700"');
    row.forEach((k, j) => { const x = x0 + j * (cw + gx); s += BOX(x, y, cw, ch) + T(x + cw / 2, y + 62, 84, k, 'font-weight="700"') + T(x + cw / 2, y + 125, 28, H[i] + C[j], 'font-weight="700" letter-spacing="4"'); });
  });
  // Ví dụ
  const ex = 1110, ew = 760;
  s += BOX(ex, 145, ew, 340, '#fff', 4, 18);
  s += T(ex + ew / 2, 185, 32, 'VÍ DỤ: đáp án  –1,5', 'font-weight="700"');
  [['–', 'C D'], ['1', 'A B'], [',', 'C C'], ['5', 'B B']].forEach(([k, m], i) => {
    const y = 220 + i * 52; s += BOX(ex + 70, y, 110, 42, '#fff', 3, 8) + T(ex + 125, y + 21, 32, k, 'font-weight="700"') + T(ex + 260, y + 21, 32, '→') + BOX(ex + 330, y, 200, 42, '#fff', 4, 8) + T(ex + 430, y + 21, 30, m, 'font-weight="700" letter-spacing="6"') + T(ex + 640, y + 21, 22, `kí tự ${i + 1}`);
  });
  s += T(ex + ew / 2, 455, 24, '4 kí tự × 2 lượt = 8 lượt giơ thẻ');
  // Hướng dẫn
  s += BOX(ex, 500, ew, 385, '#fff', 4, 18) + T(ex + ew / 2, 535, 30, 'HƯỚNG DẪN GIƠ THẺ', 'font-weight="700"');
  ['① Trắc nghiệm A, B, C, D: xoay thẻ cho chữ', ' của đáp án nằm ở phía TRÊN rồi giơ lên.', '② Đúng / Sai: A = Đúng, B = Sai.', '③ Trả lời ngắn (0–9, dấu phẩy, dấu trừ):', '    tra bảng bên trái, mỗi kí tự giơ 2 lượt.', '④ Giơ thẳng về phía giáo viên, giữ yên,', '    ngón tay không che ô đen.']
    .forEach((t, i) => { s += `<text x="${ex + (t.startsWith(' ') ? 66 : 30)}" y="${580 + i * 43}" font-size="25" dominant-baseline="central" ${F}>${t}</text>`; });
  s += T(80 + (x0 + 4 * (cw + gx) - 80) / 2, 750, 24, 'Ví dụ: số 6 → giơ B rồi C  ·  số 0 → A rồi A  ·  dấu phẩy → C rồi C');
  s += T(80 + (x0 + 4 * (cw + gx) - 80) / 2, 800, 22, 'Gấp/cắt theo đường nét đứt nếu muốn dán bảng mã ra mặt sau thẻ.', 'font-style="italic"');
  s += T(80 + (x0 + 4 * (cw + gx) - 80) / 2, 855, 22, 'Học tốt AI THCS  ·  Trường THCS Thanh Thủy');
  return s + '</svg>';
}
/* ---------- KHUNG TRANG IN THẺ (tràn khổ A4, lề 5 mm) ----------
   Mỗi thẻ là một khối đứng: thẻ to ở TRÊN, bảng mã hàng – cột thu nhỏ ở DƯỚI. Đơn vị mm.
   2 thẻ / trang: khối được xoay ngang để vừa nửa tờ A4 – cắt ra rồi xoay dọc là thẻ ở trên, bảng mã ở dưới. */
const KHO_THE = {
  1: { w: 200, h: 286, the: 200, bm: 174, cot: 1, so: 1 },
  2: { w: 142, h: 200, the: 140, bm: 122, cot: 1, so: 2, xoay: true },
  4: { w: 99, h: 142, the: 97, bm: 94, cot: 2, so: 4 },
  6: { w: 99, h: 95, the: 66, bm: 58, cot: 2, so: 6 }
};
const CSS_THE = `@page{size:A4 portrait;margin:5mm}body{margin:0;font-family:Arial,sans-serif}
.trang{width:200mm;height:286mm;margin:0 auto;display:grid;justify-content:space-between;align-content:space-between;overflow:hidden;break-after:page;page-break-after:always;break-inside:avoid}
.trang:last-child{break-after:auto;page-break-after:auto}
.cd{position:relative;overflow:hidden;box-sizing:border-box;border:.2mm dashed #999}.trang.p1 .cd{border:0}
.kh{display:flex;flex-direction:column;align-items:center;justify-content:space-between;box-sizing:border-box;padding-bottom:1mm}
.kh.ng{flex-direction:row;padding:0 1mm 0 0}
.kh svg{display:block;width:100%;height:auto}.kh .the,.kh .bm{flex:none}
@media screen{body{background:#ddd}.trang{background:#fff;margin:6mm auto;padding:5mm;box-shadow:0 1px 6px #888}}`;
/* svgs: mảng SVG thẻ; bm: SVG bảng mã (để trống = chỉ in thẻ) */
function trangInThe(svgs, per, bm) {
  const K = KHO_THE[per] || KHO_THE[2], the = bm ? K.the : Math.min(K.w, K.h) - 2, W = K.xoay ? K.h : K.w, H = K.xoay ? K.w : K.h;
  // khối xoay: xoay riêng từng hình trong ô có sẵn kích thước, để trình duyệt không cắt hình giữa hai trang
  const bmH = Math.round(K.bm * .48), q = K.xoay ? 'transform:rotate(-90deg);' : '';
  const hinhBm = !bm ? '' : K.xoay ? `<div class="bm" style="position:relative;width:${bmH}mm;height:${K.bm}mm"><div style="position:absolute;width:${K.bm}mm;height:${bmH}mm;left:${(bmH - K.bm) / 2}mm;top:${(K.bm - bmH) / 2}mm;${q}">${bm}</div></div>` : `<div class="bm" style="width:${K.bm}mm">${bm}</div>`;
  const o = svgs.map(s => `<div class="cd" style="width:${W}mm;height:${H}mm"><div class="kh${K.xoay ? ' ng' : ''}" style="width:${W - .4}mm;height:${H - .4}mm"><div class="the" style="width:${the}mm;height:${the}mm;${q}">${s}</div>${hinhBm}</div></div>`);
  let h = ''; for (let i = 0; i < o.length; i += K.so) h += `<div class="trang p${K.so}" style="grid-template-columns:repeat(${K.cot},${W}mm);grid-auto-rows:${H}mm">${o.slice(i, i + K.so).join('')}</div>`;
  return h;
}
/* ids: [{ id, r?, khoi? }]; opt.trong = true: thẻ trống (chỉ ghi "Thẻ số n", dùng chung mọi lớp). Dưới mỗi thẻ luôn in bảng mã hàng – cột. */
function printCards({ ids, per, trong }) {
  ids = ids.map(x => typeof x === 'number' ? { id: x } : x);
  const cards = ids.map(({ id, r: s, khoi }) => { const k = trong ? '' : s ? s.khoi : khoi; const lb = trong ? 'Thẻ số ' + id : s ? `${s.name}${s.lop ? ' – ' + s.lop : ''}` : (k ? 'Khối ' + k + ' – ' : '') + 'Thẻ số ' + id;
    return CARD.svg(id, lb, { khoi: k, cut: false, to: true }); });
  const html = `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Thẻ tương tác A–B–C–D – Học tốt AI THCS</title><style>
${CSS_THE}
.bar{padding:10px;background:#c2185b;color:#fff;display:flex;gap:10px;align-items:center;flex-wrap:wrap}.bar button{font-size:16px;padding:8px 14px;border:0;border-radius:8px;cursor:pointer}
.guide{max-width:18cm;margin:6mm auto;font-size:13px;line-height:1.5}
@media print{.bar,.guide{display:none}}</style></head><body>
<div class="bar"><b>🪪 ${ids.length} thẻ tương tác</b><button onclick="print()">🖨 In thẻ</button><span>In trên giấy cứng (bìa A4), tỉ lệ 100%, lề Mặc định – không co giãn.${per === 1 ? '' : ' Cắt theo đường nét đứt.'}${per === 2 ? ' Cắt xong xoay dọc: thẻ ở trên, bảng mã ở dưới.' : ''}</span></div>
<div class="guide"><b>Cách dùng:</b> ${trong ? 'thẻ <b>không ghi tên</b>, dùng chung cho mọi lớp: học sinh có <b>số thứ tự n</b> trong danh sách lớp nhận <b>thẻ số n</b>.' : 'mỗi học sinh giữ đúng thẻ có số của mình.'} Khi trả lời, xoay thẻ sao cho <b>chữ cái của đáp án (A, B, C hoặc D) nằm ở phía TRÊN</b>, giơ thẻ thẳng về phía giáo viên, che ngón tay ngoài khung đen. Câu đúng sai: A = Đúng, B = Sai. Câu trả lời ngắn: mỗi kí tự giơ 2 lượt theo <b>bảng mã hàng – cột</b> in dưới thẻ.</div>
${trangInThe(cards, per, per === 1 ? bangMaInSVG() : bangMaSVG())}</body></html>`;
  const w = window.open('', '_blank');
  if (!w) { download(new Blob([html], { type: 'text/html;charset=utf-8' }), 'The_tuong_tac_ABCD.html'); toast('Trình duyệt chặn cửa sổ mới – đã tải file thẻ về máy, hãy mở file đó để in.'); return; }
  w.document.open(); w.document.write(html); w.document.close();
}

/* ---------- CHẤM 3 PHẦN BẰNG THẺ (theo Công văn 7991): nhiều lựa chọn, đúng sai, trả lời ngắn ---------- */
/* QUY ƯỚC CHẤM BẰNG THẺ
   – Nhiều lựa chọn: 1 lượt quét, đúng 0,25 điểm.
   – Đúng sai: 4 ý a, b, c, d = 4 lượt quét (A = Đúng, B = Sai); 1 ý đúng 0,0625 – 2 ý 0,125 – 3 ý 0,25 – 4 ý 0,5 điểm.
   – Trả lời ngắn: 1 đến 3 kí tự (0–9, dấu phẩy, dấu trừ) – tối đa 6 lượt giơ thẻ; mỗi kí tự 2 lượt (lượt 1 chọn HÀNG A/B/C, lượt 2 chọn CỘT A–D);
     đúng toàn bộ kí tự 0,25 điểm, sai một kí tự 0 điểm. Ví dụ 1,5 → A B / C C / B B (6 lượt). */
const DIEM_THE = { mc: 0.25, tf: [0, 0.0625, 0.125, 0.25, 0.5], sa: 0.25 };
const SO_NHOM = [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, ',', '-']]; // bảng mã kí tự: lượt 1 chọn hàng (A, B, C), lượt 2 chọn cột (A–D)
const KI_TU_THE = '0123456789,-';
const maKiTu = ch => { const v = KI_TU_THE.indexOf(ch); return v < 0 ? null : ['ABC'[v >> 2], 'ABCD'[v & 3]]; };
const kiTuTu = (a, b) => { const r = 'ABC'.indexOf(a), c = 'ABCD'.indexOf(b); return r < 0 || c < 0 ? null : KI_TU_THE[r * 4 + c]; };
const dapAnTL = a => String(a == null ? '' : a).replace(/\s+/g, '').replace(/\./g, ',').replace(/[−–]/g, '-');
const hopLeTL = a => a.length >= 1 && a.length <= 4 && /^-?[0-9,]+$/.test(a); // 1–4 kí tự (CV 7991); mỗi kí tự 2 lượt → tối đa 8 lượt giơ thẻ
/* chấm một câu từ các lượt quét: keys = đáp án từng lượt, got = chữ học sinh giơ ở từng lượt */
function chamCauThe(p, keys, got) {
  if (p === 'tf') { const dung = got.filter((g, j) => g && g === keys[j]).length; return { pts: DIEM_THE.tf[dung], max: DIEM_THE.tf[4], hien: got.map(g => g === 'A' ? 'Đ' : g === 'B' ? 'S' : '–').join(''), dung, sai: keys.length - dung }; }
  if (p === 'sa') {
    const ch = []; for (let i = 0; i < keys.length; i += 2) ch.push(!got[i] && !got[i + 1] ? '_' : kiTuTu(got[i], got[i + 1]) || '?');
    let da = ''; for (let i = 0; i < keys.length; i += 2) da += kiTuTu(keys[i], keys[i + 1]);
    const hien = ch.every(c => c === '_') ? '–' : ch.join(''), ok = hien === da;
    return { pts: ok ? DIEM_THE.sa : 0, max: DIEM_THE.sa, hien, dung: ok ? 1 : 0, sai: ok ? 0 : 1 };
  }
  const ok = !!got[0] && got[0] === keys[0]; return { pts: ok ? DIEM_THE.mc : 0, max: DIEM_THE.mc, hien: got[0] || '–', dung: ok ? 1 : 0, sai: ok ? 0 : 1 };
}
/* các câu của phiên: mỗi câu gồm các lượt quét ks */
function nhomCau(s) {
  const B = buocPhien(s), cau = s.cau || s.key.split('').map(a => ({ p: 'mc', a }));
  return cau.map((c, qi) => { const ks = B.map((b, k) => b.qi === qi ? k : -1).filter(k => k >= 0); return { p: c.p, ks, keys: ks.map(k => s.key[k]), so: B[ks[0]].so }; });
}
/* câu qi đã quét đủ mọi lượt (đúng sai: đủ 4 ý a–d; trả lời ngắn: đủ các kí tự) */
const cauXong = (s, qi) => { const c = nhomCau(s)[qi]; return !!c && c.ks.every(k => Object.keys(s.ans[k] || {}).length); };
const nhacChuaXong = c => c.p === 'tf' ? 'Câu đúng sai: hãy quét đủ 4 ý a), b), c), d) rồi mới xem điểm' : c.p === 'sa' ? `Câu trả lời ngắn: hãy quét đủ ${c.ks.length} lượt (${c.ks.length / 2} kí tự) rồi mới xem điểm` : 'Hãy quét câu này trước khi xem điểm';
/* ---------- XEM ĐIỂM TỪNG CÂU – toàn màn hình, mỗi học sinh một ô màu ---------- */
/* tên gọn cho màn hình lớn: tên gọi (trùng tên thì thêm tên đệm); x.nm = họ tên đầy đủ → gán x.gon */
function tenGon(O) {
  const tu = x => String(x.nm).trim().split(/\s+/), goi = x => tu(x).slice(-1)[0], dem = {};
  O.forEach(x => dem[norm(goi(x))] = (dem[norm(goi(x))] || 0) + 1);
  O.forEach(x => x.gon = /^Thẻ số/.test(x.nm) ? x.nm : dem[norm(goi(x))] > 1 ? tu(x).slice(-2).join(' ') : goi(x));
  return O;
}
/* ---------- BẢNG THEO DÕI QUÉT trên màn chiếu (1/4 màn hình): xanh = đã quét lượt này (hạ thẻ), đỏ = chưa quét (giữ thẻ) ---------- */
function bangQuetHTML(s, k) {
  const a = (s.ans && s.ans[k]) || {}, studs = sesStudents(s);
  const O = tenGon((studs.length ? studs.map(x => ({ id: x.id, nm: x.name, sbd: x.sbd ? String(x.sbd) : '' }))
    : Object.keys(a).map(Number).sort((x, y) => x - y).map(id => ({ id, nm: 'Thẻ số ' + id, sbd: '' }))));
  const got = O.filter(x => a[x.id]).length, hang = Math.max(1, Math.ceil(O.length / 4));
  return `<div class="hs-dau"><div class="hs-so"><b>${got}</b>/${O.length || '–'} <small>đã quét</small></div><div class="hs-cu"><span><i class="xanh"></i>Đã quét – hạ thẻ</span><span><i class="do"></i>Chưa quét – giữ thẻ</span></div></div>
    <div class="hs-luoi" style="--r:${hang}">${O.map(x => `<div class="hs-o ${a[x.id] ? 'xanh' : 'do'}" title="${esc(x.nm)}"><span>${esc(x.sbd || x.id)}</span><b>${esc(x.gon)}</b></div>`).join('') || '<p class="note">Chưa có danh sách học sinh – ô hiện theo số thẻ khi bắt đầu quét.</p>'}</div>`;
}
const MAU_O = { 4: ['#1565c0', 'Xanh dương'], 3: ['#2e9d3a', 'Xanh lá'], 2: ['#ef7d00', 'Cam'], 1: ['#e754a0', 'Hồng'], 0: ['#d32f2f', 'Đỏ'] };
function xemDiemCau(s, k, opt = {}) {
  const NH = nhomCau(s), B = buocPhien(s); let qi = (B[k] || B[0] || { qi: 0 }).qi; if (!NH[qi]) return;
  /* câu đang chiếu chưa quét đủ (vd. điện thoại đã bấm "Câu tiếp" hoặc câu đúng sai mới quét ý a–c) → mở câu gần nhất đã quét đủ */
  const xong = NH.map((_, i) => cauXong(s, i)), qiGoc = qi;
  if (!xong[qi]) { let j = qi; while (j >= 0 && !xong[j]) j--; if (j < 0) j = xong.indexOf(true);
    if (j < 0) { toast(nhacChuaXong(NH[qi])); const t = document.querySelector('.toast'); if (t) t.style.zIndex = 4000; return; } // thông báo nằm trên màn chiếu
    qi = j; }
  const qiDau = qi;
  let studs = sesStudents(s); if (opt.view) studs = studs.filter(x => opt.view.has(x.lop));
  const ids = studs.length ? studs.map(x => x.id) : [...new Set(NH.flatMap(n => n.ks).flatMap(kk => Object.keys(s.ans[kk] || {}).map(Number)))].sort((a, b) => a - b);
  const gotOf = (n, id) => n.ks.map(kk => (s.ans[kk] || {})[id] || '');
  const old = document.getElementById('xdiem'); if (old) old.remove();
  const el = document.createElement('div'); el.id = 'xdiem'; let che = 'o'; // o = ô màu · bang = dạng bảng · hang = xếp hạng
  const ve = () => {
    const c = NH[qi];
    const O = ids.map(id => { const r = studs.find(x => x.id === id), got = gotOf(c, id), o = chamCauThe(c.p, c.keys, got);
      const lv = !got.some(Boolean) ? 0 : c.p === 'tf' ? o.dung : (o.pts ? 4 : 0);
      let tong = 0; for (let i = 0; i <= qi; i++) tong += chamCauThe(NH[i].p, NH[i].keys, gotOf(NH[i], id)).pts; // điểm cộng dồn đến câu này
      return { id, nm: r ? r.name : 'Thẻ số ' + id, sbd: r && r.sbd ? String(r.sbd) : '', lop: r ? r.lop : '', lv, pts: o.pts, tong: Math.round(tong * 10000) / 10000, hien: got.some(Boolean) ? o.hien : 'không trả lời' }; });
    tenGon(O); O.forEach(x => x.ma = x.sbd || String(x.id));
    const dem = [4, 3, 2, 1, 0].map(l => O.filter(x => x.lv === l).length), khongTL = O.filter(x => x.hien === 'không trả lời').length;
    const ten = (s.cau ? PHAN[c.p] + ' · ' : '') + 'Câu ' + c.so, maxTong = NH.slice(0, qi + 1).reduce((t, n) => t + chamCauThe(n.p, n.keys, n.keys).max, 0), TF = c.p === 'tf';
    const chu = TF ? [[4, 'Đúng cả 4 ý', '+0,5 đ'], [3, 'Đúng 3 ý', '+0,25 đ'], [2, 'Đúng 2 ý', '+0,125 đ'], [1, 'Đúng 1 ý', '+0,0625 đ'], [0, 'Sai cả 4 ý / không trả lời', '0 đ']]
      : [[4, 'Trả lời đúng', '+0,25 đ'], [0, 'Sai / không trả lời', '0 đ']];
    const tk = `<div class="xd-tk">${chu.map(([l, t, d]) => `<div class="xd-tk-o" style="--m:${MAU_O[l][0]}"><b>${dem[[4, 3, 2, 1, 0].indexOf(l)]}</b><span>em</span><small>${t}<br>${d}</small></div>`).join('')}${khongTL ? `<div class="xd-tk-o" style="--m:#757575"><b>${khongTL}</b><span>em</span><small>không giơ thẻ<br>(đã tính trong ô đỏ)</small></div>` : ''}</div>`;
    const oHS = x => `<div class="xd-o" style="background:${MAU_O[x.lv][0]}"><span class="xd-sbd">${esc(x.ma)}</span><b class="xd-nm" title="${esc(x.nm)}">${esc(x.gon)}</b>${TF ? `<span class="xd-y">${x.hien === 'không trả lời' ? 'không trả lời' : x.lv + '/4 ý đúng'}</span>` : ''}<span class="xd-h">${esc(x.hien)}</span><span class="xd-d">${x.pts ? '+' : ''}${vnDiem(x.pts)} đ</span><span class="xd-tg">Cộng dồn: <b>${vnDiem(x.tong)}</b> đ</span></div>`;
    const bang = `<div class="xd-bang"><table class="adm-table"><thead><tr><th>Thẻ / SBD</th><th>Họ và tên</th><th>Lớp</th><th>Trả lời</th>${TF ? '<th>Số ý đúng</th>' : '<th>Kết quả</th>'}<th>Điểm câu này</th><th>Điểm cộng dồn (/${vnDiem(maxTong)})</th></tr></thead><tbody>${O.map(x => `<tr><td>${esc(x.ma)}</td><td class="l">${esc(x.nm)}</td><td>${esc(x.lop)}</td><td class="mono">${esc(x.hien)}</td><td style="background:${MAU_O[x.lv][0]};color:#fff;font-weight:800">${TF ? (x.hien === 'không trả lời' ? '–' : x.lv + '/4') : x.pts ? 'Đúng' : 'Sai'}</td><td><b>${x.pts ? '+' : ''}${vnDiem(x.pts)}</b></td><td><b>${vnDiem(x.tong)}</b></td></tr>`).join('')}</tbody></table></div>`;
    /* 🏆 XẾP HẠNG theo điểm cộng dồn đến câu này (bằng điểm thì cùng hạng) */
    const H = O.slice().sort((a, b) => b.tong - a.tong || String(a.nm).localeCompare(String(b.nm), 'vi'));
    H.forEach((x, i) => x.hang = i && x.tong === H[i - 1].tong ? H[i - 1].hang : i + 1);
    const huy = h => h === 1 ? '🥇' : h === 2 ? '🥈' : h === 3 ? '🥉' : '';
    const hang = `<div class="xd-hang"><table class="adm-table"><thead><tr><th>Hạng</th><th>Thẻ / SBD</th><th>Họ và tên</th><th>Lớp</th><th>Điểm câu này</th><th>Điểm cộng dồn (/${vnDiem(maxTong)})</th></tr></thead><tbody>${H.map(x => `<tr class="${x.hang <= 3 && x.tong > 0 ? 'xh-top' : ''}"><td><b>${x.tong > 0 ? huy(x.hang) : ''} ${x.hang}</b></td><td>${esc(x.ma)}</td><td class="l">${esc(x.nm)}</td><td>${esc(x.lop)}</td><td>${x.pts ? '+' : ''}${vnDiem(x.pts)}</td><td><b>${vnDiem(x.tong)}</b></td></tr>`).join('')}</tbody></table></div>`;
    const truoc = (() => { for (let i = qi - 1; i >= 0; i--) if (xong[i]) return i; return -1; })(), sau = (() => { for (let i = qi + 1; i < NH.length; i++) if (xong[i]) return i; return -1; })();
    const baoDoi = qi === qiDau && qiDau !== qiGoc ? ` · <b>${esc((s.cau ? PHAN[NH[qiGoc].p] + ' · ' : '') + 'Câu ' + NH[qiGoc].so)} chưa quét đủ – đang xem câu đã quét gần nhất</b>` : '';
    el.innerHTML = `<div class="xd-khung"><div class="xd-top wtop"><button class="wbtn dk" id="xdBack" title="Quay lại màn hình trước">◀</button><div class="xd-t"><b>📊 ${esc(ten)}</b> <span>📌 ${esc(s.title)}</span><small>Đáp án: <b>${esc(hienDA(c.p, c.keys))}</b> · ${O.length} học sinh · “Cộng dồn” = tổng điểm từ câu đầu đến câu này (tối đa ${vnDiem(maxTong)} đ)${baoDoi}</small></div><button class="btn xd-back" id="xdTruoc" title="Xem điểm câu trước" ${truoc < 0 ? 'disabled' : ''}>◀ Câu trước</button><button class="btn xd-back" id="xdSau" title="Xem điểm câu sau" ${sau < 0 ? 'disabled' : ''}>Câu sau ▶</button><button class="btn xd-back" id="xdHang">${che === 'hang' ? '🟦 Dạng ô màu' : '🏆 Xếp hạng'}</button><button class="btn xd-back" id="xdTab">${che === 'bang' ? '🟦 Dạng ô màu' : '📋 Dạng bảng'}</button><button class="wbtn wmin" title="Thu nhỏ">–</button><button class="wbtn wmax" title="Toàn màn hình">☐</button><button class="xd-x" id="xdX" title="Đóng">✕</button></div>
      ${tk}<div class="xd-grid" style="--n:${Math.max(1, O.length)}">${O.map(oHS).join('') || '<p style="padding:20px">Chưa có học sinh nào.</p>'}</div>${bang}${hang}</div>`;
    el.classList.toggle('xd-dangbang', che === 'bang'); el.classList.toggle('xd-xephang', che === 'hang');
    $('#xdX').onclick = close; $('#xdBack').onclick = () => el.classList.contains('wmini') ? winMini(el, false) : close();
    $('#xdTab').onclick = () => { che = che === 'bang' ? 'o' : 'bang'; ve(); };
    $('#xdHang').onclick = () => { che = che === 'hang' ? 'o' : 'hang'; ve(); };
    $('#xdTruoc').onclick = () => { if (truoc >= 0) { qi = truoc; ve(); } };
    $('#xdSau').onclick = () => { if (sau >= 0) { qi = sau; ve(); } };
    el.querySelector('.wmin').onclick = () => { if (document.fullscreenElement) try { document.exitFullscreen(); } catch (_) {} winMini(el, !el.classList.contains('wmini')); };
    el.querySelector('.wmax').onclick = () => { if (el.classList.contains('wmini')) return winMini(el, false); try { if (document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen(); } catch (_) {} };
    el.querySelector('.xd-top').addEventListener('click', e => { if (el.classList.contains('wmini') && !e.target.closest('button')) winMini(el, false); });
  };
  const fsCu = document.fullscreenElement; // một cửa sổ khác đang toàn màn hình (vd. màn quét) sẽ che màn xem điểm → đặt màn xem điểm vào trong đó
  (fsCu && fsCu !== document.documentElement && fsCu !== document.body ? fsCu : document.body).appendChild(el);
  const close = () => { if (!el.isConnected) return; document.removeEventListener('keydown', esc1); try { if (document.fullscreenElement === el) document.exitFullscreen(); } catch (_) {} el.remove(); winMini(el, false); navDrop('xdiem'); opt.onClose && opt.onClose(); };
  const esc1 = e => { if (e.key === 'Escape' && !document.fullscreenElement) close(); };
  ve();
  try { if (opt.full !== false && el.requestFullscreen && !document.fullscreenElement) { el.requestFullscreen().catch(() => {}); } } catch (_) {}
  document.addEventListener('keydown', esc1); navPush('xdiem', close);
}
const hienDA = (p, keys) => chamCauThe(p, keys, keys).hien; // đáp án dạng dễ đọc: A · ĐSĐS · 1,5
const vnDiem = v => String(Math.round(v * 10000) / 10000).replace('.', ',');
function bangMaHTML(to) {
  return `<table class="bangma${to ? ' to' : ''}"><tr><th>Lượt 1 ↓ \\ Lượt 2 →</th><th>A</th><th>B</th><th>C</th><th>D</th></tr>${SO_NHOM.map((h, i) => `<tr><th>${'ABC'[i]}</th>${[0, 1, 2, 3].map(j => `<td>${h[j] === undefined ? '' : h[j]}</td>`).join('')}</tr>`).join('')}</table>`;
}
function inBangMa() {
  const html = `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Bảng mã hàng – cột</title><style>@page{size:A4;margin:10mm}body{font-family:Arial,sans-serif;margin:0}
.g{display:grid;grid-template-columns:1fr 1fr;gap:6mm;padding:4mm}.g svg{width:100%;display:block;break-inside:avoid}
.bar{padding:10px;background:#c2185b;color:#fff}@media print{.bar{display:none}}</style></head><body><div class="bar"><button onclick="print()">🖨 In</button> Bảng mã hàng – cột dùng cho câu trả lời ngắn (10 bảng/trang) – cắt và dán vào mặt sau thẻ hoặc phát cho học sinh.</div><div class="g">${bangMaSVG().repeat(10)}</div></body></html>`;
  const w = window.open('', '_blank'); if (!w) { download(new Blob([html], { type: 'text/html;charset=utf-8' }), 'Bang_ma_hang_cot.html'); return; }
  w.document.open(); w.document.write(html); w.document.close();
}

const coTheSA = q => q.type === 'num' && hopLeTL(dapAnTL(q.a));

/* ---------- PHIÊN CHẤM ---------- */
/* Phiên đề giấy có đủ 3 phần: s.cau = [{ p: 'mc' | 'tf' | 'sa', a }] (null = chỉ có câu nhiều lựa chọn).
   s.key vẫn là dãy chữ A–D, mỗi chữ là đáp án của MỘT LƯỢT QUÉT (đúng sai 4 lượt/câu, trả lời ngắn 2 lượt/kí tự). */
const PHAN = { mc: 'Phần I', tf: 'Phần II', sa: 'Phần III' };
function buocPhien(s) {
  const cau = s.cau || s.key.split('').map(a => ({ p: 'mc', a })), out = [], dem = { mc: 0, tf: 0, sa: 0 };
  cau.forEach((c, qi) => { const so = ++dem[c.p], n = c.p === 'tf' ? 4 : c.p === 'sa' ? c.a.length * 2 : 1;
    for (let j = 0; j < n; j++) out.push({ qi, p: c.p, so, j, ci: j >> 1, nk: c.p === 'sa' ? c.a.length : 0 }); });
  return out;
}
function nhanBuoc(s, k) {
  const b = buocPhien(s)[k] || { p: 'mc', so: k + 1, j: 0 };
  const phu = b.p === 'tf' ? `ý ${'abcd'[b.j]}) – giơ A nếu ĐÚNG, B nếu SAI` : b.p === 'sa' ? `kí tự ${b.ci + 1}/${b.nk} · lượt ${b.j % 2 + 1}/2: chọn ${b.j % 2 ? 'CỘT (A, B, C, D)' : 'HÀNG (A, B, C)'}` : '';
  return { b, chinh: (s.cau ? PHAN[b.p] + ' · ' : '') + 'Câu số ' + b.so, phu };
}
const soCau = s => s.cau ? s.cau.length : s.key.length;
function keyHien(s) {
  if (!s.cau) return s.key; const g = { mc: [], tf: [], sa: [] };
  s.cau.forEach(c => g[c.p].push(c.p === 'mc' ? c.a : c.p === 'tf' ? c.a.replace(/A/g, 'Đ').replace(/B/g, 'S') : c.a));
  return ['mc', 'tf', 'sa'].filter(p => g[p].length).map(p => PHAN[p] + ': ' + g[p].join(p === 'mc' ? '' : ' ')).join(' · ');
}
/* nội dung trình chiếu của lượt k (câu nhiều lựa chọn, ý đúng sai, kí tự trả lời ngắn) */
/* Câu đúng sai: trang hiện ĐỦ bối cảnh và 4 nhận định a), b), c), d).
   doc = true: trang đọc câu hỏi (chưa quét); doc = false: đang quét ý b.j – ý đó được tô nổi, các ý đã quét có dấu ✓. */
function tfDanhSach(it, j, doc, hien, s, k) {
  return `<ol class="pj-tf">${it.s.map((z, i) => `<li class="${doc ? '' : i === j ? 'cur' : i < j ? 'xong' : ''}"><b>${'abcd'[i]})</b><span>${texify(tr(z[0]))}</span>${!doc && i === j ? '<em>◀ đang quét</em>' : !doc && i < j ? '<em>✓ đã quét</em>' : ''}${hien && i === j ? `<strong>${s.key[k] === 'A' ? 'ĐÚNG' : 'SAI'}</strong>` : ''}</li>`).join('')}</ol>`;
}
function cauTrinhChieu(s, k, hien, doc) {
  const N = nhanBuoc(s, k), b = N.b, x = s.qs && s.qs[b.qi]; if (!x) return '';
  const it = item(x), on = c => hien && s.key[k] === c ? ' right' : '';
  if (x.p === 'tf') return `<div class="pj-q pj-ctx">${texify(tr(it.ctx))}</div>${IMG(it.img)}${tfDanhSach(it, b.j, doc, hien, s, k)}` +
    (doc ? `<p class="pj-doc">📖 Cả lớp đọc kĩ <b>bối cảnh</b> và <b>4 nhận định</b>. Khi sẵn sàng, giáo viên bấm <b>📷 Bắt đầu quét ý a)</b>. Mỗi ý giơ thẻ: <b>A = ĐÚNG</b>, <b>B = SAI</b>.</p>`
      : `<div class="pj-os two"><div class="pj-o${on('A')}"><b>A</b><span>ĐÚNG</span></div><div class="pj-o${on('B')}"><b>B</b><span>SAI</span></div></div>`);
  if (x.p === 'sa') return `<p class="pj-q">${texify(tr(it.q))}</p>${IMG(it.img)}<p class="pj-q tfy">🔢 ${esc(N.phu)}</p>${bangMaHTML(true)}`;
  return `<p class="pj-q">${texify(tr(it.q))}</p>${IMG(it.img)}<div class="pj-os">${x.perm.map((oi, j) => `<div class="pj-o${on('ABCD'[j])}"><b>${'ABCD'[j]}</b><span>${texify(tr(it.o[oi]))}</span></div>`).join('')}</div>`;
}
function newSession({ title, src, topic, nq, nds, ntl, key, keyDS, keyTL, lop, hs }) {
  title = String(title || '').trim(); if (!title) throw new Error('Hãy đặt TÊN BÀI – điện thoại tìm đúng bài theo tên này khi quét');
  const s = { id: 'S' + Date.now().toString(36), title, lop: lop || 'ALL', created: new Date().toISOString(), qs: null, key: '' };
  if (src === 'bank') {
    const TT = isCH(topic) ? chTopics(topic) : (BANKS[topic] ? [{ id: topic }] : []);
    const pool = (p, f) => TT.flatMap(t => (BANKS[t.id][p] || []).map((_, i) => ({ t: t.id, p, i }))).filter(x => !f || f(item(x)));
    const chon = (a, n) => shuffledIdx(a.length).slice(0, Math.min(n, a.length)).map(k => a[k]);
    const mc = chon(pool('mc'), nq || 10).map(x => ({ ...x, perm: shuffledIdx(4) })), tf = chon(pool('tf'), nds || 0), sa = chon(pool('sa', coTheSA), ntl || 0);
    s.qs = [...mc, ...tf, ...sa];
    s.key = mc.map(x => 'ABCD'[x.perm.indexOf(item(x).a)]).join('');
    if (tf.length || sa.length) { // thêm Phần II đúng sai (4 lượt/câu) và Phần III trả lời ngắn (2 lượt/kí tự)
      s.cau = mc.map((x, i) => ({ p: 'mc', a: s.key[i] }));
      tf.forEach(x => { const a = item(x).s.map(z => z[1] ? 'A' : 'B').join(''); s.cau.push({ p: 'tf', a }); s.key += a; });
      sa.forEach(x => { const a = dapAnTL(item(x).a); s.cau.push({ p: 'sa', a }); s.key += [...a].map(c => maKiTu(c).join('')).join(''); });
    }
    s.topic = topic;
  } else {
    s.key = String(key || '').toUpperCase().replace(/[^ABCD]/g, '');
    const ds = String(keyDS || '').toUpperCase().split(/[\s;,|/]+/).filter(Boolean), tl = String(keyTL || '').split(/[\s;|]+/).map(dapAnTL).filter(Boolean);
    if (ds.length || tl.length) {
      s.cau = s.key.split('').map(a => ({ p: 'mc', a }));
      ds.forEach((t, i) => { const v = t.replace(/Đ/g, 'D').replace(/[^ABDS]/g, ''); // Đ/D/A = đúng, S/B = sai
        if (v.length !== 4) throw new Error(`Phần II câu ${i + 1}: cần đúng 4 ý Đ/S (ví dụ ĐSĐS), đang là "${t}"`);
        const a = [...v].map(c => c === 'D' || c === 'A' ? 'A' : 'B').join(''); s.cau.push({ p: 'tf', a }); s.key += a; });
      tl.forEach((t, i) => { if (!hopLeTL(t)) throw new Error(`Phần III câu ${i + 1}: đáp án "${t}" không hợp lệ (từ 1 đến 4 kí tự gồm chữ số, dấu phẩy, dấu trừ)`);
        s.cau.push({ p: 'sa', a: t }); s.key += [...t].map(c => maKiTu(c).join('')).join(''); });
    }
  }
  if (!s.key) throw new Error('Chưa có đáp án cho phiên chấm.');
  s.ans = s.key.split('').map(() => ({}));
  if (Array.isArray(hs)) { if (!hs.length) throw new Error('Lớp được chọn chưa có học sinh'); s.hs = hs; s.kieu = 'lop'; }
  else { const st = sesStudentsCu(s), dem = {}; st.forEach(x => dem[x.id] = (dem[x.id] || 0) + 1);
    const trung = Object.keys(dem).filter(id => dem[id] > 1);
    if (trung.length) throw new Error(`Các lớp đã chọn có ${trung.length} số thẻ trùng nhau (ví dụ thẻ số ${trung[0]} của hai khối khác nhau) – máy quét sẽ không biết thẻ đó của em nào. Hãy chấm từng khối, hoặc dùng "Thẻ tương tác theo lớp".`);
    s.hs = st.length ? st.map(x => ({ id: x.id, name: x.name, sbd: x.sbd || '', lop: x.lop || '', truong: x.truong || '' })) : null; s.kieu = 'nhieu'; }
  return s;
}
const sesLink = (s, khongTen) => { const base = pubBase(); if (!base) return '';
  const o = { i: s.id, t: s.title, k: s.key, l: s.lop, c: s.cau || undefined };
  if (s.hs && !khongTen) { const L = s.hs[0] ? s.hs[0].lop : '', T = s.hs[0] ? s.hs[0].truong : ''; o.hl = L; o.ht = T;
    o.h = s.hs.map(x => [x.id, x.name, String(x.sbd) === String(x.id) ? '' : x.sbd, x.lop === L ? 0 : x.lop, x.truong === T ? 0 : x.truong]); }
  else if (s.hs) o.h0 = 1;
  const link = base + '#scan=' + b64u(JSON.stringify(o));
  return !khongTen && link.length > 2200 ? sesLink(s, true) : link; // quá dài cho mã QR → chỉ gửi số thẻ
};
function sesFromLink(h) { try { const o = JSON.parse(unb64u(h));
  const hs = o.h ? o.h.map(a => ({ id: +a[0], name: a[1], sbd: a[2] === '' || a[2] == null ? String(a[0]) : a[2], lop: a[3] === 0 ? o.hl : a[3], truong: a[4] === 0 ? o.ht : a[4] })) : null;
  const s = { id: o.i, title: o.t, key: o.k, lop: o.l || 'ALL', cau: o.c || null, qs: null, created: new Date().toISOString(), ans: o.k.split('').map(() => ({})) };
  if (hs) s.hs = hs; else if (o.h0) s.hs = null; return s; } catch (_) { return null; } }
/* ===== ÁNH XẠ THẺ → HỌC SINH (sửa lỗi lệch tên / SBD / điểm) =====
   Khi tạo phiên, danh sách học sinh được CHỐT vào phiên (s.hs = [{ id: số thẻ, name, sbd, lop, truong }]).
   Máy chiếu, điện thoại, bảng điểm, kết quả đều đọc CÙNG danh sách này – không còn phụ thuộc danh sách riêng của từng máy
   (trước đây điện thoại tự đánh số thẻ theo danh sách của nó nên tên và điểm có thể lệch so với máy tính). */
function sesStudents(s) {
  if (s && Array.isArray(s.hs)) return s.hs.map(x => ({ id: +x.id, the: +x.id, name: String(x.name || ''), sbd: x.sbd == null ? '' : String(x.sbd), lop: x.lop || '', truong: x.truong || '', khoi: khoiOf(x.lop) }));
  return sesStudentsCu(s);
}
function sesStudentsCu(s) { const l = s.lop || 'ALL', M = lopNhieu(l); return soThe(rosterAll()).filter(r => l === 'ALL' || (M ? M.has(r.lop) : /^K:/.test(l) ? r.khoi === l.slice(2) : r.lop === l)); }

/* ---------- TRÌNH CHIẾU CÂU HỎI (máy tính / máy chiếu) ---------- */
let PJ_HIST = [];
function projector(s, k = 0, quayLai, doc) {
  if (!s.qs) return toast('Phiên này dùng đáp án nhập tay – không có câu hỏi để trình chiếu.');
  if (!quayLai && !$('#proj.show')) PJ_HIST = [];
  const old = LANG, N = s.key.length, NB = nhanBuoc(s, k), B = buocPhien(s), laTF = NB.b.p === 'tf';
  if (doc === undefined) doc = laTF && NB.b.j === 0 && !quayLai; // mở thẳng vào câu đúng sai → trang đọc câu hỏi trước
  const tiep = k < N - 1 ? B[k + 1] : null, nhanTiep = !tiep ? 'Kết thúc' : tiep.qi === NB.b.qi ? (tiep.p === 'tf' ? `📷 Quét ý ${'abcd'[tiep.j]}) ▶` : 'Lượt tiếp ▶') : 'Câu tiếp ▶';
  const vao = k2 => { const b2 = B[k2]; return b2 && b2.p === 'tf' && b2.j === 0; }; // bước vào câu đúng sai mới → trang đọc
  const link = sesLink(s);
  const moi = () => { const c = store.get(LS_CSES, null); return c && c.id === s.id ? c : s; }; // phiên mới nhất (máy này vừa quét)
  const ov = modal('proj', `🖥 ${esc(s.title)} – ${esc(NB.chinh)}${laTF ? (doc ? ' · đọc câu hỏi' : ' · ý ' + 'abcd'[NB.b.j] + ')') : ''} · lượt ${k + 1}/${N}`, `<div class="pj pj-khung"><div class="pj-trai"><div class="pj-ten">📌 Bài: <b>${esc(s.title)}</b></div><div class="pj-so">${esc(NB.chinh)}${laTF ? (doc ? ' · 📖 Đọc câu hỏi' : ' · Ý ' + 'abcd'[NB.b.j] + ')') : ''}<small> · lượt ${k + 1}/${N}</small></div>${cauTrinhChieu(s, k, false, doc)}
    <p class="pj-hint">🪪 Giơ thẻ: xoay chữ cái em chọn lên <b>phía trên</b>.</p><div class="pj-key" id="pjKey" hidden>✔ Đáp án đúng: <b>${laTF ? (doc ? hienDA('tf', s.key.slice(k, k + 4).split('')) : 'ý ' + 'abcd'[NB.b.j] + ') ' + (s.key[k] === 'A' ? 'ĐÚNG (A)' : 'SAI (B)')) : s.key[k]}</b></div></div><aside class="pj-hs" id="pjHs">${bangQuetHTML(moi(), k)}</aside></div>`,
    `<button class="btn ghost" id="pjUndo" title="Quay lại thao tác trước">↩ Quay lại</button><button class="btn ghost" id="pjPrev" ${k ? '' : 'disabled'}>◀ Câu trước</button><button class="btn" id="pjShow">👁 Hiện đáp án</button><button class="btn${laTF && NB.b.j === 3 ? ' warm' : ''}" id="pjDiem">📊 Xem điểm câu</button>${link ? '<button class="btn" id="pjQR">📱 Mã QR cho điện thoại quét</button>' : ''}${doc ? '<button class="btn main" id="pjBD">📷 Bắt đầu quét ý a) ▶</button>' : `<button class="btn main" id="pjNext">${nhanTiep}</button>`}`);
  ov.classList.add('projector');
  $('#pjPrev').onclick = () => { PJ_HIST.push(k); projector(s, k - 1, true, false); }; $('#pjShow').onclick = () => $('#pjKey').hidden = !$('#pjKey').hidden;
  if (doc) $('#pjBD').onclick = () => projector(s, k, true, false);
  else $('#pjNext').onclick = () => { if (k < N - 1) { PJ_HIST.push(k); projector(s, k + 1, true, vao(k + 1)); } else closeModal('proj'); };
  $('#pjUndo').onclick = () => { if (!PJ_HIST.length) return toast('Chưa có thao tác nào để quay lại'); projector(s, PJ_HIST.pop(), true); };
  $('#pjDiem').onclick = () => { const cur = store.get(LS_CSES, null); xemDiemCau(cur && cur.id === s.id ? cur : s, k); };
  if (link) $('#pjQR').onclick = () => showQR(link, 'Mở phiên chấm trên điện thoại', 'Thầy cô dùng camera điện thoại quét mã này để mở chế độ quét thẻ (cần mật khẩu quản trị).');
  document.onkeydown = e => { if (!$('#proj.show')) { document.onkeydown = null; return; } if (e.key === 'ArrowRight') ($('#pjNext') || $('#pjBD')).click(); if (e.key === 'ArrowLeft' && k) $('#pjPrev').click(); };
  clearInterval(projector.t); let cu = ''; // cập nhật ô xanh/đỏ khi máy này quét thẻ
  projector.t = setInterval(() => { if (!$('#proj.show') || !$('#pjHs')) return clearInterval(projector.t); const h = bangQuetHTML(moi(), k); if (h !== cu) { cu = h; $('#pjHs').innerHTML = h; } }, 1500);
  LANG = old;
}
function showQR(link, title, note) {
  let qr = ''; try { qr = QR.svg(link, 320); } catch (e) { qr = '<p class="rv-no">' + esc(e.message) + '</p>'; }
  modal('qrBox', '📱 ' + esc(title), `<div class="qrwrap">${qr}</div><p class="note">${note || ''}</p><div class="linkbox"><input class="inp" readonly value="${esc(link)}" id="qrLink"></div>`,
    `<button class="btn" id="qrCopy">📋 Sao chép link</button><button class="btn" id="qrSave">⬇ Tải mã QR (.svg)</button><button class="btn main" onclick="closeModal('qrBox')">Đóng</button>`, true);
  $('#qrCopy').onclick = async () => { try { await navigator.clipboard.writeText(link); toast('✔ Đã sao chép link'); } catch (_) { $('#qrLink').select(); document.execCommand('copy'); toast('✔ Đã sao chép link'); } };
  $('#qrSave').onclick = () => download(new Blob([QR.svg(link, 1024)], { type: 'image/svg+xml' }), 'MaQR_HocTotAI.svg');
}

/* ---------- QUÉT THẺ BẰNG CAMERA ---------- */
let SCAN = null;
async function openScanner(s, mo = {}) {
  if (SCAN) return;
  const studs = sesStudents(s), N = s.key.length;
  const el = document.createElement('div'); el.id = 'scanner'; document.body.appendChild(el); document.body.style.overflow = 'hidden';
  el.innerHTML = `<div class="sc-top wtop"><button class="wbtn" id="scBk" title="Quay lại màn hình trước">◀</button><div class="sc-t"><b>📌 ${esc(s.title)}</b><span id="scQ"></span></div><button class="btn sm" id="scLop" title="Chọn lớp hiển thị">👥 Lớp</button><button class="btn sm" id="scKey">🔑</button><button class="wbtn wmin" title="Thu nhỏ">–</button><button class="wbtn wmax" title="Toàn màn hình">☐</button><button class="wbtn" id="scX" title="Đóng màn hình quét">✕</button></div>
  <div class="sc-cam"><video id="scV" playsinline muted autoplay></video><canvas id="scC"></canvas><div class="sc-msg" id="scMsg">Đang mở camera…</div><div class="sc-big" id="scBig"></div></div>
  <div class="sc-bar"><button class="btn" id="scUndo" title="Quay lại thao tác trước">↩</button><button class="btn" id="scPrev">◀</button><div class="sc-cnt" id="scCnt"></div><button class="btn warm" id="scGo" hidden>📷 Quét</button><button class="btn warm" id="scNext">Câu tiếp ▶</button><button class="btn" id="scDiem">📊 Điểm câu</button><button class="btn main" id="scEnd">🏁 Chấm điểm</button></div>
  <div class="sc-stat" id="scStat"></div><div class="sc-list" id="scList"></div>`;
  const VKEY = 'HTAI_scan_view_' + s.id; let view = null; try { const v = JSON.parse(localStorage.getItem(VKEY) || 'null'); if (Array.isArray(v) && v.length) view = new Set(v); } catch (_) {}
  SCAN = { s, k: s.cur || 0, studs, hist: {}, showKey: false, stop: false, stream: null, lastLocal: 0, undo: [], dung: false, veLai: mo.veLai || null };
  const shown = () => view ? studs.filter(x => view.has(x.lop)) : studs; // chỉ hiển thị các lớp giáo viên chọn
  const v = $('#scV'), cv = $('#scC'), ctx = cv.getContext('2d'), work = document.createElement('canvas'), wctx = work.getContext('2d', { willReadFrequently: true });
  const name = id => { const r = studs.find(x => x.id === id); if (!r && studs.length) return null; return r ? r.name : 'Thẻ số ' + id; };
  const drawList = () => {
    const SS = shown(), a = s.ans[SCAN.k], ids = studs.length ? SS.map(x => x.id) : Object.keys(a).map(Number).sort((x, y) => x - y);
    const got = ids.filter(id => a[id]).length;
    const NB = nhanBuoc(s, SCAN.k), B = buocPhien(s), cungCau = SCAN.k < N - 1 && B[SCAN.k + 1].qi === B[SCAN.k].qi, ghep = NB.b.p === 'sa' && NB.b.j % 2 ? s.ans[SCAN.k - 1] : null;
    $('#scQ').textContent = ` · ${NB.chinh} · lượt ${SCAN.k + 1}/${N}` + (SCAN.showKey ? ` · Đáp án: ${s.key[SCAN.k]}` : '');
    $('#scBig').innerHTML = `<b>${NB.chinh}</b>` + (NB.phu ? '<br>' + NB.phu : '') + (SCAN.cho ? (NB.b.p === 'tf' && NB.b.j === 0 ? '<br>📖 Cho học sinh đọc đủ bối cảnh và 4 nhận định trên màn chiếu, rồi bấm 📷 Quét ý a)' : '<br>Học sinh hạ thẻ – khi các em giơ thẻ, bấm 📷 Quét') : '');
    const tfY = NB.b.p === 'tf' ? ` ý ${'abcd'[NB.b.j]})` : '';
    $('#scGo').hidden = !SCAN.cho; $('#scGo').textContent = NB.b.p === 'tf' ? `📷 Quét${tfY}` : `📷 Quét lượt ${SCAN.k + 1}`;
    $('#scNext').textContent = SCAN.k < N - 1 ? (cungCau ? (B[SCAN.k + 1].p === 'tf' ? `Sang ý ${'abcd'[B[SCAN.k + 1].j]}) ▶` : 'Lượt tiếp ▶') : 'Câu tiếp ▶') : 'Hết câu';
    $('#scCnt').innerHTML = `<b>${got}</b>/${SS.length || got} đã quét` + (view ? `<small> · ${view.size} lớp</small>` : '');
    $('#scLop').textContent = view ? `👥 ${view.size} lớp` : '👥 Lớp';
    $('#scDiem').classList.toggle('off', !cauXong(s, NB.b.qi)); $('#scUndo').classList.toggle('off', !SCAN.undo.length);
    $('#scStat').innerHTML = SCAN.showKey ? statsHTML(s, SCAN.k, studs.length, true) : '';
    $('#scList').innerHTML = ids.map(id => { const r = studs.find(x => x.id === id), x = a[id]; const ok = SCAN.showKey && x ? (x === s.key[SCAN.k] ? ' ok' : ' no') : '';
      return `<div class="sc-s${x ? ' got' : ''}${ok}"><span class="n">${id}</span><span class="nm" title="${esc(r ? r.name : '')}">${esc(r ? r.name.split(' ').slice(-2).join(' ') : 'Thẻ số ' + id)}</span><b>${x ? (ghep ? kiTuTu(ghep[id], x) || '?' : x) : '–'}</b></div>`; }).join('') || '<p class="note" style="padding:8px">Chưa có danh sách học sinh – kết quả hiện theo số thẻ.</p>';
  };
  /* đóng máy quét; giu = true: chuyển sang màn hình khác (bảng điểm) nên chưa trở về màn hình trước */
  const close = giu => { if (!SCAN) return; const veLai = SCAN.veLai; try { if (document.fullscreenElement) document.exitFullscreen(); } catch (_) {} el.classList.remove('wmini'); clearInterval(SCAN.poll); SCAN.stop = true; if (SCAN.stream) SCAN.stream.getTracks().forEach(t => t.stop()); el.remove(); SCAN = null; if (!document.querySelector('.ov.show')) document.body.style.overflow = ''; if (!s.cloud) store.set(LS_CSES, s); try { if (s.ans.some(a => Object.keys(a).length)) luuKetQuaThe(s, null, false); } catch (_) {} navDrop('scanner'); if (giu !== true && veLai) veLai(); };
  navPush('scanner', () => close());
  const thoat = async () => { if (await confirmBox('Đóng màn hình quét thẻ?', 'Chỉ đóng màn hình quét – các lượt đã quét vẫn được giữ trong phiên này, cửa sổ Quản trị phía sau vẫn mở.', 'Đóng')) close(); };
  $('#scX').onclick = thoat; $('#scBk').onclick = () => el.classList.contains('wmini') ? winMini(el, false) : thoat();
  el.querySelector('.wmin').onclick = () => { try { if (document.fullscreenElement) document.exitFullscreen(); } catch (_) {} winMini(el, !el.classList.contains('wmini')); document.body.style.overflow = el.classList.contains('wmini') ? '' : 'hidden'; };
  el.querySelector('.wmax').onclick = () => { if (el.classList.contains('wmini')) { winMini(el, false); document.body.style.overflow = 'hidden'; return; } try { if (document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen(); } catch (_) {} };
  el.querySelector('.sc-top').addEventListener('click', e => { if (el.classList.contains('wmini') && !e.target.closest('button')) { winMini(el, false); document.body.style.overflow = 'hidden'; } });
  $('#scKey').onclick = () => { SCAN.showKey = !SCAN.showKey; drawList(); };
  $('#scLop').onclick = () => {
    if (!studs.length) return toast('Chưa có danh sách học sinh để lọc theo lớp');
    modal('scLopBox', '👥 Chọn lớp hiển thị khi quét', `<p class="note">Chỉ hiện (và chỉ nhận thẻ của) học sinh thuộc các lớp được chọn. Bỏ chọn tất cả = hiện toàn bộ ${studs.length} học sinh của phiên.</p><div id="scLopL">${lopChecklist(studs, view)}</div><p class="note" id="scLopN"></p>`,
      `<button class="btn ghost" id="scLopAll">Hiện tất cả</button><button class="btn main" id="scLopOk">✔ Áp dụng</button>`, true);
    const ovl = document.getElementById('scLopBox'); if (ovl) ovl.style.zIndex = 2100;
    const box = $('#scLopL'), cnt = () => { const L = lopDaChon(box); $('#scLopN').textContent = L.length ? `Đã chọn ${L.length} lớp · ${studs.filter(x => L.includes(x.lop)).length} học sinh` : 'Chưa chọn lớp nào – hiện tất cả.'; };
    lopChecklistBind(box, cnt); cnt();
    const apply = L => { view = L.length ? new Set(L) : null; try { localStorage.setItem(VKEY, JSON.stringify(L)); } catch (_) {} closeModal('scLopBox'); drawList(); };
    $('#scLopOk').onclick = () => apply(lopDaChon(box)); $('#scLopAll').onclick = () => apply([]);
  };
  /* không tự chuyển câu: bấm "Câu tiếp ▶" → tạm dừng nhận thẻ (học sinh hạ thẻ) → bấm 📷 Quét khi các em giơ thẻ câu mới */
  /* ↩ QUAY LẠI: lưu trạng thái trước mỗi thao tác (chuyển câu, bấm Quét, mỗi lần ghi nhận thẻ) để hoàn tác */
  const snap = why => { const u = SCAN.undo, last = u[u.length - 1], now = Date.now();
    if (why === 'scan' && last && last.why === 'scan' && last.k === SCAN.k && now - last.t < 1500) { last.t = now; return; } // gộp các thẻ nhận liên tiếp
    u.push({ why, k: SCAN.k, cho: !!SCAN.cho, a: JSON.stringify(s.ans[SCAN.k] || {}), t: now }); if (u.length > 80) u.shift(); };
  $('#scUndo').onclick = () => {
    const u = SCAN.undo.pop(); if (!u) return toast('Chưa có thao tác nào để quay lại');
    s.ans[u.k] = JSON.parse(u.a); SCAN.k = s.cur = u.k; SCAN.hist = {}; SCAN.cho = u.why === 'scan' ? true : u.cho; SCAN.lastLocal = Date.now();
    if (s.cloud) { LIVE.push(s, 'cur'); LIVE.push(s, 'ans'); } else store.set(LS_CSES, s);
    toast(u.why === 'scan' ? '↩ Đã xoá các thẻ vừa ghi nhận – bấm 📷 Quét để quét lại' : u.why === 'go' ? '↩ Đã tạm dừng quét' : '↩ Đã quay lại lượt ' + (u.k + 1)); drawList(); };
  $('#scGo').onclick = () => { snap('go'); SCAN.cho = false; SCAN.hist = {}; drawList(); };
  const setK = k => { snap('nav'); SCAN.k = s.cur = k; SCAN.hist = {}; SCAN.cho = true; SCAN.lastLocal = Date.now(); LIVE.push(s, 'cur'); drawList(); };
  $('#scDiem').onclick = () => { const qi = buocPhien(s)[SCAN.k].qi; if (!cauXong(s, qi)) return toast(nhacChuaXong(nhomCau(s)[qi])); SCAN.dung = true; xemDiemCau(s, SCAN.k, { view, onClose: () => { if (SCAN) { SCAN.dung = false; SCAN.hist = {}; } } }); };
  $('#scPrev').onclick = () => { if (SCAN.k > 0) setK(SCAN.k - 1); };
  $('#scNext').onclick = () => { if (SCAN.k < N - 1) { setK(SCAN.k + 1); ping(); } else toast('Đã là câu cuối – bấm 🏁 Chấm điểm'); };
  if (s.cloud) SCAN.poll = setInterval(async () => { if (!SCAN || Date.now() - SCAN.lastLocal < 3000) return; try { const r = await LIVE.pull(s.id); if (!r || !SCAN) return; const nhan = LIVE.nhan(s, r._base); if (r.cur !== SCAN.k) { SCAN.k = s.cur = r.cur; SCAN.hist = {}; SCAN.cho = true; drawList(); ping(); } else if (nhan) drawList(); } catch (_) {} }, 2000); // nhận cả lượt quét của điện thoại khác
  $('#scEnd').onclick = () => { const veLai = SCAN.veLai; close(true); cardResults(s, { from: 'scan', veLai }); };
  drawList();
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('Trình duyệt không cho dùng camera ở chế độ này. Hãy mở trang bằng link https (đã đăng lên web) trong Chrome/Safari.');
    SCAN.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
    v.srcObject = SCAN.stream; await v.play();
    $('#scMsg').textContent = 'Hướng camera về phía học sinh đang giơ thẻ';
  } catch (e) { $('#scMsg').innerHTML = '⚠️ ' + esc(e.message || 'Không mở được camera') + '<br><small>Cần cho phép quyền camera. Trang phải mở qua https (hoặc localhost).</small>'; return; }
  let last = 0;
  const loop = t => {
    if (!SCAN || SCAN.stop) return; requestAnimationFrame(loop);
    if (t - last < 140 || !v.videoWidth) return; last = t;
    if (SCAN.cho || SCAN.dung) { if (cv.width) cv.width = 0; return; } // đang chờ bấm 📷 Quét câu mới / đang xem điểm
    const vw = v.videoWidth, vh = v.videoHeight, sc = Math.min(1, 1600 / Math.max(vw, vh)), W = Math.round(vw * sc), H = Math.round(vh * sc);
    if (work.width !== W) { work.width = W; work.height = H; }
    wctx.drawImage(v, 0, 0, W, H); const d = wctx.getImageData(0, 0, W, H).data, g = new Uint8Array(W * H);
    for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8;
    const found = CARD.detect(g, W, H);
    // vẽ khung
    const r = cv.getBoundingClientRect(); cv.width = r.width * devicePixelRatio; cv.height = r.height * devicePixelRatio;
    const k = Math.max(cv.width / W, cv.height / H), ox = (cv.width - W * k) / 2, oy = (cv.height - H * k) / 2; // object-fit: cover
    ctx.clearRect(0, 0, cv.width, cv.height); ctx.lineWidth = 4 * devicePixelRatio; ctx.font = `bold ${16 * devicePixelRatio}px Arial`;
    const a = s.ans[SCAN.k]; let changed = false;
    found.forEach(f => {
      const nm = name(f.id); if (nm === null) return; // thẻ không thuộc lớp đang chấm
      if (view) { const r = studs.find(x => x.id === f.id); if (r && !view.has(r.lop)) return; } // thẻ của lớp đang ẩn
      const h = SCAN.hist[f.id] = (SCAN.hist[f.id] || []).concat(f.ans).slice(-3);
      const stable = h.filter(x => x === f.ans).length >= 2;
      if (stable && a[f.id] !== f.ans) { if (!changed) snap('scan'); a[f.id] = f.ans; changed = true; }
      ctx.strokeStyle = stable ? '#00e676' : '#ffd600'; ctx.beginPath(); f.q.forEach(([x, y], i) => i ? ctx.lineTo(ox + x * k, oy + y * k) : ctx.moveTo(ox + x * k, oy + y * k)); ctx.closePath(); ctx.stroke();
      const [cx, cy] = f.q[0]; const lab = `${f.ans} · ${String(nm).split(' ').slice(-2).join(' ')}`; ctx.fillStyle = 'rgba(0,0,0,.7)'; const tw = ctx.measureText(lab).width;
      ctx.fillRect(ox + cx * k, oy + cy * k - 24 * devicePixelRatio, tw + 10 * devicePixelRatio, 22 * devicePixelRatio); ctx.fillStyle = '#fff'; ctx.fillText(lab, ox + cx * k + 5 * devicePixelRatio, oy + cy * k - 7 * devicePixelRatio);
    });
    if (changed) { ping(); if (navigator.vibrate) navigator.vibrate(30); drawList(); if (s.cloud) LIVE.push(s, 'ans'); else store.set(LS_CSES, s); }
  };
  requestAnimationFrame(loop);
}

/* ---------- KẾT QUẢ PHIÊN CHẤM ---------- */
function cardScore(s) {
  const studs = sesStudents(s), B = buocPhien(s), cau = s.cau || s.key.split('').map(a => ({ p: 'mc', a }));
  const nhom = cau.map((c, qi) => { const ks = B.map((b, k) => b.qi === qi ? k : -1).filter(k => k >= 0); return { p: c.p, ks, keys: ks.map(k => s.key[k]) }; });
  const maxP = nhom.reduce((t, c) => t + chamCauThe(c.p, c.keys, c.keys).max, 0);
  const ids = studs.length ? studs.map(x => x.id) : [...new Set(s.ans.flatMap(a => Object.keys(a).map(Number)))].sort((a, b) => a - b);
  const rows = ids.map(id => { const r = studs.find(x => x.id === id) || { name: 'Thẻ số ' + id, sbd: '', lop: '', truong: '' };
    const ans = s.ans.map(a => a[id] || '–').join(''), done = ans.replace(/–/g, '').length; let pts = 0, ok = 0; const chi = [], ct = [];
    nhom.forEach(c => { const o = chamCauThe(c.p, c.keys, c.ks.map(k => (s.ans[k] || {})[id] || '')); pts += o.pts; if (o.pts === o.max) ok++; chi.push(o.hien); ct.push(o); });
    pts = Math.round(pts * 10000) / 10000;
    return { id, name: r.name, sbd: r.sbd || '', lop: r.lop || '', truong: r.truong || '', ans, ok, done, pts, chi, ct, s10: r1(maxP ? pts / maxP * 10 : 0) }; });
  rows.maxP = maxP; rows.nhom = nhom; return rows;
}
/* ===== LƯU KẾT QUẢ CHẤM BẰNG THẺ vào bảng 📊 Kết quả (tự động, không cần bấm Lưu) =====
   – mỗi học sinh có quét ít nhất 1 lượt → 1 dòng kết quả (chế độ "Chấm thẻ ABCD"), điểm thang 10, chi tiết từng câu;
   – phiên được ghi vào lịch sử LS_CHIST để mở lại bảng điểm từ thẻ 📊 Kết quả. */
const LS_CHIST = 'HTAI_THCS_cardHist';
function luuPhienThe(s) {
  if (!s || !s.id || !s.ans || !s.ans.some(a => Object.keys(a).length)) return;
  const H = store.get(LS_CHIST, []).filter(x => x.id !== s.id), c = JSON.parse(JSON.stringify(s)); c.luuLuc = new Date().toISOString();
  H.unshift(c); store.set(LS_CHIST, H.slice(0, 60));
}
function banGhiThe(s, rows) {
  const now = new Date().toISOString(), nhom = rows.nhom, B = buocPhien(s);
  const ten = i => { const b = B[nhom[i].ks[0]]; return (s.cau ? { mc: 'I.', tf: 'II.', sa: 'III.' }[b.p] : 'C') + b.so; };
  return rows.filter(r => r.done).map(r => ({ id: 'C' + s.id + '_' + r.id, mode: 'card', topic: 'CARD', topicName: s.title, lang: 'vi', name: r.name, sbd: r.sbd, lop: r.lop, truong: r.truong,
    p1: r.pts, p2: 0, p3: 0, score: r.pts, score10: r.s10, max: rows.maxP, dur: 0, startAt: s.created, submitAt: now, warns: 0, auto: '', card: r.id, answers: r.ans, keyStr: s.key,
    chiTiet: nhom.map((c, i) => [ten(i), r.chi[i], hienDA(c.p, c.keys), r.ct[i].pts, c.p === 'tf' ? r.ct[i].dung : null]), sesId: s.id, schoolId: s.school || '', examSchool: s.school || '', examOwner: s.owner || '' }));
}
function luuKetQuaThe(s, rows, guiMayChu) {
  rows = rows || cardScore(s); luuPhienThe(s);
  const cur = store.get(LS_RES, []), recs = banGhiThe(s, rows);
  const da = new Set(store.get('HTAI_THCS_cardSent', [])); let gui = 0;
  recs.forEach(rec => { const i = cur.findIndex(x => x.id === rec.id); if (i >= 0) cur[i] = rec; else cur.push(rec);
    if (guiMayChu && !da.has(rec.id)) { NET.addResult(rec); da.add(rec.id); gui++; } }); // máy chủ không cho sửa bài đã gửi → chỉ gửi bài mới
  if (gui) store.set('HTAI_THCS_cardSent', [...da].slice(-5000));
  store.set(LS_RES, cur); return recs.length;
}
function cardResults(s, opt = {}) {
  const rows = cardScore(s), nhom = rows.nhom, maxP = rows.maxP, N = nhom.length, B = buocPhien(s);
  const ten = i => { const b = B[nhom[i].ks[0]]; return (s.cau ? { mc: 'I.', tf: 'II.', sa: 'III.' }[b.p] : 'C') + b.so; };
  const keyStr = nhom.map(c => hienDA(c.p, c.keys));
  const oCT = (r, i) => nhom[i].p === 'tf' ? `<br><small>${r.ct[i].dung} đúng · ${r.ct[i].sai} sai</small>` : '';
  const tb = `<div class="adm-wrap"><table class="adm-table"><thead><tr><th>Thẻ</th><th>Họ và tên</th><th>SBD</th><th>Lớp</th>${keyStr.map((k, i) => `<th>${ten(i)}<br><small>${esc(k)}</small></th>`).join('')}<th>Số câu đúng</th><th>Điểm/${vnDiem(maxP)}</th><th>Điểm (thang 10)</th></tr></thead><tbody>` +
    rows.map(r => `<tr><td>${r.id}</td><td class="l">${esc(r.name)}</td><td>${esc(r.sbd)}</td><td>${esc(r.lop)}</td>${r.chi.map((c, i) => `<td class="mono ${c === keyStr[i] ? 'rv-ok' : c.replace(/[–_]/g, '') ? 'rv-no' : ''}">${esc(c)}${oCT(r, i)}</td>`).join('')}<td>${r.ok}/${N}</td><td>${vnDiem(r.pts)}</td><td><b>${vn1(r.s10)}</b></td></tr>`).join('') + '</tbody></table></div>';
  const avg = rows.length ? rows.reduce((a, r) => a + r.s10, 0) / rows.length : 0;
  modal('cres', '🏁 Kết quả chấm bằng thẻ – ' + esc(s.title), `<p>Đáp án: <b class="mono">${esc(keyHien(s))}</b> · ${rows.length} học sinh · Điểm trung bình <b>${vn1(r1(avg))}</b> · tối đa ${vnDiem(maxP)} điểm</p>` +
    (s.cau ? '<p class="note">Nhiều lựa chọn 0,25 điểm/câu. Đúng sai (A = Đúng, B = Sai): 1 ý đúng 0,0625 – 2 ý 0,125 – 3 ý 0,25 – 4 ý 0,5 điểm. Trả lời ngắn: đúng toàn bộ kí tự 0,25 điểm, sai một kí tự 0 điểm (? = cặp thẻ không thành kí tự, _ = thiếu lượt).</p>' : '') +
    `<div class="qdist">${keyStr.map((k, i) => { const co = rows.filter(r => r.chi[i].replace(/[–_]/g, '')), ok = co.filter(r => r.chi[i] === k).length; return `<span title="${ten(i)}">${ten(i)}: ${co.length ? Math.round(ok / co.length * 100) : 0}%</span>`; }).join('')}</div>` + tb,
    `<button class="btn ghost" id="crUndo">↩ Quay lại</button><button class="btn" id="crH">🏆 Xếp hạng</button><button class="btn" id="crA">📈 Phân tích câu hỏi</button><button class="btn" id="crX">⬇ Excel</button><button class="btn" id="crBack">📷 Quét tiếp</button><button class="btn main" id="crSave">💾 Lưu vào kết quả${NET.kind() !== 'local' ? ' & gửi máy chủ' : ''}</button>`);
  try { luuKetQuaThe(s, rows, false); } catch (_) {} // tự lưu vào 📊 Kết quả trên máy này
  const dong = () => { closeModal('cres'); if (opt.veLai) opt.veLai(); }; // ✕ chỉ đóng bảng điểm – cửa sổ phía sau vẫn mở
  $('#cres .ph .x').onclick = dong;
  $('#crBack').onclick = () => { closeModal('cres'); openScanner(s, { veLai: opt.veLai }); };
  $('#crUndo').onclick = () => { if (opt.from === 'scan') { closeModal('cres'); openScanner(s, { veLai: opt.veLai }); } else dong(); };
  $('#crA').onclick = () => analysisModal(s);
  $('#crH').onclick = () => { // 🏆 xếp hạng học sinh theo tổng điểm quét thẻ (bằng điểm thì cùng hạng)
    const H = rows.slice().sort((a, b) => b.pts - a.pts || String(a.name).localeCompare(String(b.name), 'vi')); H.forEach((r, i) => r.hang = i && r.pts === H[i - 1].pts ? H[i - 1].hang : i + 1);
    const huy = h => h === 1 ? '🥇 ' : h === 2 ? '🥈 ' : h === 3 ? '🥉 ' : '';
    modal('xhang', '🏆 Xếp hạng – ' + esc(s.title), `<p>${H.length} học sinh · tối đa ${vnDiem(maxP)} điểm</p><div class="adm-wrap"><table class="adm-table"><thead><tr><th>Hạng</th><th>Thẻ</th><th>Họ và tên</th><th>SBD</th><th>Lớp</th><th>Số câu đúng</th><th>Điểm/${vnDiem(maxP)}</th><th>Điểm (thang 10)</th></tr></thead><tbody>${H.map(r => `<tr${r.hang <= 3 && r.pts > 0 ? ' style="background:#fff6d6;font-weight:700"' : ''}><td><b>${r.pts > 0 ? huy(r.hang) : ''}${r.hang}</b></td><td>${r.id}</td><td class="l">${esc(r.name)}</td><td>${esc(r.sbd)}</td><td>${esc(r.lop)}</td><td>${r.ok}/${N}</td><td>${vnDiem(r.pts)}</td><td><b>${vn1(r.s10)}</b></td></tr>`).join('')}</tbody></table></div>`, `<button class="btn main" onclick="closeModal('xhang')">Đóng</button>`);
  };
  $('#crX').onclick = () => download(buildXlsx({ name: 'ChamThe', title: 'KẾT QUẢ CHẤM BẰNG THẺ ABCD – ' + s.title, sub: ['Đáp án: ' + keyHien(s) + ' · Xuất lúc ' + fmtStamp(new Date().toISOString())],
    head: ['Thẻ', 'Họ và tên', 'Số báo danh', 'Lớp', 'Trường', ...keyStr.map((k, i) => ten(i) + ' (' + k + ')'), 'Số câu đúng', 'Số câu', 'Điểm', 'Điểm thang 10'], widths: [6, 26, 12, 8, 22, ...nhom.map(c => c.p === 'tf' ? 20 : 9), 11, 8, 8, 12],
    rows: rows.map(r => [r.id, r.name, r.sbd, r.lop, r.truong, ...r.chi.map((c, i) => nhom[i].p === 'tf' ? `${c} (${r.ct[i].dung} đúng, ${r.ct[i].sai} sai)` : c), r.ok, N, r.pts, r.s10]) }), 'ChamThe_' + s.title.replace(/[^\wÀ-ỹ]+/g, '_') + '.xlsx');
  $('#crSave').onclick = async () => { const n = luuKetQuaThe(s, rows, NET.kind() !== 'local'); toast(`✔ Đã lưu ${n} bài vào bảng 📊 Kết quả${NET.kind() !== 'local' ? ' và gửi máy chủ' : ''}`); dong(); };
}

/* ---------- 📊 KẾT QUẢ: khối "Bài chấm bằng quét thẻ" + xem bài làm từng học sinh ---------- */
function xemBaiThe(r) {
  const ct = Array.isArray(r.chiTiet) ? r.chiTiet : null;
  const than = ct ? `<div class="adm-wrap"><table class="adm-table"><thead><tr><th>Câu</th><th>Học sinh trả lời</th><th>Đáp án</th><th>Số ý đúng</th><th>Điểm</th></tr></thead><tbody>${ct.map(([c, tl, da, d, y]) => `<tr><td>${esc(c)}</td><td class="mono ${tl === da ? 'rv-ok' : 'rv-no'}">${esc(tl)}</td><td class="mono">${esc(da)}</td><td>${y == null ? '' : y + '/4'}</td><td>${vnDiem(d)}</td></tr>`).join('')}</tbody></table></div>`
    : `<p class="mono">Bài làm: ${esc(r.answers)}<br>Đáp án: ${esc(r.keyStr)}</p>`;
  modal('rvBox', '🪪 ' + esc(r.name) + ' – ' + vnDiem(r.score) + '/' + vnDiem(r.max) + ' đ', `<p>Bài: <b>${esc(r.topicName)}</b> · Thẻ số <b>${esc(r.card)}</b> · SBD ${esc(r.sbd)} · Lớp ${esc(r.lop)}</p>${than}<p>Điểm: <b>${vnDiem(r.score)}</b>/${vnDiem(r.max)} · Thang 10: <b>${vn1(r.score10)}</b></p>`, `<button class="btn main" onclick="closeModal('rvBox')">Đóng</button>`);
}
/* box: chỗ vẽ; layDS(): danh sách phiên (máy này hoặc máy chủ); veLai(): vẽ lại bảng kết quả; chuanBi(s): nạp thêm dữ liệu trước khi mở */
async function phienTheVe(box, layDS, veLai, chuanBi) {
  if (!box) return;
  box.innerHTML = `<details class="the-kq" open><summary>🪪 <b>Bài chấm bằng quét thẻ</b> <small>⏳</small></summary></details>`;
  let L = []; try { L = (await layDS()) || []; } catch (_) {}
  L = L.filter(x => x && x.ans && x.ans.some(a => Object.keys(a).length));
  const dong = x => { const n = new Set(x.ans.flatMap(a => Object.keys(a))).size; return `<tr><td class="l"><b>${esc(x.title)}</b></td><td>${esc(lopTen(x.lop || 'ALL'))}</td><td>${soCau(x)}</td><td>${n}</td><td>${fmtStamp(x.luuLuc || x.created)}</td><td><button class="btn sm main" data-tb="${esc(x.id)}">📋 Bảng điểm</button> <button class="btn sm" data-tc="${esc(x.id)}">📊 Điểm từng câu</button> <button class="btn sm" data-tl="${esc(x.id)}">💾 Đưa vào bảng kết quả</button></td></tr>`; };
  box.innerHTML = `<details class="the-kq" open><summary>🪪 <b>Bài chấm bằng quét thẻ</b> (${L.length} bài) – bấm để thu gọn / mở</summary>${L.length ? `<div class="adm-wrap" style="max-height:34vh"><table class="adm-table"><thead><tr><th>Tên bài</th><th>Lớp</th><th>Số câu</th><th>Số HS đã quét</th><th>Thời gian</th><th></th></tr></thead><tbody>${L.map(dong).join('')}</tbody></table></div><p class="note">Điểm từng học sinh của các bài này cũng có trong bảng bên dưới (chế độ <b>Chấm thẻ ABCD</b>) – bấm 👁 ở cuối dòng để xem chi tiết từng câu.</p>` : '<p class="note">Chưa có bài nào chấm bằng quét thẻ. Kết quả quét thẻ được lưu tự động khi đóng màn hình quét hoặc mở 🏁 bảng điểm.</p>'}</details>`;
  const get = async id => { let x = L.find(y => y.id === id); if (chuanBi) x = await chuanBi(x); return x; };
  $$('[data-tb]', box).forEach(b => b.onclick = async () => cardResults(await get(b.dataset.tb)));
  $$('[data-tc]', box).forEach(b => b.onclick = async () => { const x = await get(b.dataset.tc), NH = nhomCau(x); const i = NH.findIndex((c, qi) => !cauXong(x, qi)); const qi = i < 0 ? NH.length - 1 : Math.max(0, i - 1); xemDiemCauChon(x, qi); });
  $$('[data-tl]', box).forEach(b => b.onclick = async () => { const x = await get(b.dataset.tl), n = luuKetQuaThe(x, null, NET.kind() !== 'local'); toast(`✔ Đã đưa ${n} bài vào bảng kết quả`); if (veLai) veLai(); });
}
/* chọn câu để xem điểm (dùng ở thẻ Kết quả) */
function xemDiemCauChon(s, qi) {
  const NH = nhomCau(s), B = buocPhien(s);
  modal('xcChon', '📊 Xem điểm từng câu – ' + esc(s.title), `<div class="the-buoc">${NH.map((c, i) => `<button class="btn ${i === qi ? 'main' : ''}" data-q="${i}" ${cauXong(s, i) ? '' : 'disabled title="Chưa quét đủ"'}>${(s.cau ? PHAN[c.p] + ' · ' : '') + 'Câu ' + c.so}</button>`).join('')}</div><p class="note">Câu đúng sai cần quét đủ 4 ý a), b), c), d); câu trả lời ngắn cần đủ các kí tự.</p>`, '', true);
  $$('#xcChon [data-q]').forEach(b => b.onclick = () => xemDiemCau(s, NH[+b.dataset.q].ks[0], { full: false }));
}

/* ---------- THẺ "THẺ TRẢ LỜI" TRONG QUẢN TRỊ ---------- */
/* =====================================================================
   THẺ TƯƠNG TÁC THEO LỚP: thẻ trống số 1 → 50 dùng chung cho mọi lớp.
   Mỗi lớp có danh sách riêng (STT, Họ và tên, SBD, Lớp, Trường); học sinh STT n giữ thẻ số n.
   Danh sách lớp lưu trên máy này (LS_LOPTHE) và được CHỐT vào phiên khi tạo phiên chấm.
   Chế độ thành phố (Firebase): danh sách lớp còn được lưu lên máy chủ (bộ sưu tập "lopthe", theo mã trường)
   → tạo lớp trên máy tính thì điện thoại của giáo viên cùng trường cũng thấy, và ngược lại.
   ===================================================================== */
let THE_MODE = null; // null: đang ở màn hình chọn · 'lop': theo lớp · 'nhieu': nhiều lớp
const LS_LOPTHE = 'HTAI_THCS_lopThe', THE_SO = 50;
const lopThe = {
  all: () => store.get(LS_LOPTHE, []).sort((a, b) => String(a.truong).localeCompare(b.truong, 'vi') || String(a.lop).localeCompare(b.lop, 'vi', { numeric: true })),
  id: (t, l) => norm(t || '') + '|' + norm(l || ''),
  get: id => lopThe.all().find(x => x.id === id) || null,
  put(o) { o.id = lopThe.id(o.truong, o.lop); o.upd = new Date().toISOString(); const sid = lopThe.sid(); if (sid) o._sid = sid; const L = store.get(LS_LOPTHE, []).filter(x => x.id !== o.id); L.push(o); store.set(LS_LOPTHE, L); lopThe.up(o); return o; },
  del(id) { const o = lopThe.get(id); store.set(LS_LOPTHE, store.get(LS_LOPTHE, []).filter(x => x.id !== id)); const sid = (o && o._sid) || lopThe.sid(); if (sid) CITY.token().then(t => CITY.del('lopthe/' + lopThe.docId(sid, id), t)).catch(() => {}); },
  /* ---------- đồng bộ máy chủ (chỉ khi đã đăng nhập tài khoản giáo viên ở chế độ thành phố) ---------- */
  sid() { try { if (typeof CITY === 'undefined' || !CITY.on() || !(CITY.U || CITY.load())) return ''; if (CITY.isSuper()) return typeof CADM !== 'undefined' && CADM.sch && CADM.sch !== 'ALL' ? CADM.sch : ''; return CITY.school() || ''; } catch (_) { return ''; } },
  docId(sid, id) { let h = 5381; for (const c of String(id)) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return (sid + '__' + String(id).replace(/[^a-z0-9]+/g, '-').slice(0, 60) + '_' + h.toString(36)).replace(/[^\w-]/g, '_'); },
  async up(o) { const sid = o._sid || lopThe.sid(); if (!sid) return false;
    try { await CITY.set('lopthe/' + lopThe.docId(sid, o.id), { school: sid, id: o.id, truong: o.truong || '', lop: o.lop, hs: JSON.stringify(o.hs || []), upd: o.upd, owner: (CITY.U && CITY.U.uid) || '' }, await CITY.token()); return true; }
    catch (e) { toast('⚠️ Danh sách lớp ' + o.lop + ' mới lưu trên máy này, chưa gửi lên máy chủ: ' + CITY.loiDe(e)); return false; } },
  /* tải danh sách lớp của trường từ máy chủ, gộp với máy này (bản cập nhật sau thắng); trả về true nếu có thay đổi */
  async sync() { const sid = lopThe.sid(); if (!sid) return false;
    const D = await CITY.query('lopthe', [['school', '==', sid]], await CITY.token());
    const R = new Map(); D.forEach(d => { try { R.set(d.id, { id: d.id, truong: d.truong || '', lop: d.lop, hs: JSON.parse(d.hs || '[]'), upd: d.upd || '', _sid: sid }); } catch (_) {} });
    const L = store.get(LS_LOPTHE, []), out = [], gui = []; let doi = false;
    L.forEach(o => { const r = R.get(o.id);
      if (r) { if (String(o.upd || '') > String(r.upd || '')) { out.push(o); gui.push(o); } else { if (JSON.stringify(r) !== JSON.stringify(o)) doi = true; out.push(r); } R.delete(o.id); }
      else if (o._sid === sid) doi = true;                 // đã bị xoá trên máy khác → xoá ở máy này
      else if (!o._sid) { o._sid = sid; out.push(o); gui.push(o); } // lớp tạo trước khi có đồng bộ → gửi lên
      else out.push(o); });                                // lớp của trường khác (quản trị tổng) → giữ nguyên
    R.forEach(r => { out.push(r); doi = true; });
    store.set(LS_LOPTHE, out); for (const o of gui) await lopThe.up(o);
    return doi || gui.length > 0; }
};
const truongMacDinh = () => { try { if (typeof CITY !== 'undefined' && CITY.on() && !CITY.isSuper()) return CITY.schoolName(CITY.school()); } catch (_) {} const R = rosterAll(); return (R.find(r => r.truong) || {}).truong || ''; };
const lopTheOpts = () => { const L = lopThe.all(); return L.length ? L.map(o => `<option value="${esc(o.id)}">${esc(o.lop)}${o.truong ? ' – ' + esc(o.truong) : ''} (${o.hs.length} HS)</option>`).join('') : '<option value="">– chưa có lớp nào: tải danh sách ở mục ① –</option>'; };
function lopTheBang() {
  const L = lopThe.all();
  return L.length ? `<div class="adm-wrap" style="max-height:30vh"><table class="adm-table"><thead><tr><th>Trường</th><th>Lớp</th><th>Sĩ số</th><th>Thẻ cần dùng</th><th>Cập nhật</th><th></th></tr></thead><tbody>${L.map(o => `<tr><td class="l">${esc(o.truong || '–')}</td><td><b>${esc(o.lop)}</b></td><td>${o.hs.length}</td><td>1 → ${Math.max(...o.hs.map(x => x.stt))}</td><td>${fmtStamp(o.upd)}</td><td><button class="btn sm" data-lv="${esc(o.id)}">👁 Xem</button> <button class="btn sm" data-lx="${esc(o.id)}">⬇ Excel</button> <button class="btn ghost sm" data-ld="${esc(o.id)}">🗑</button></td></tr>`).join('')}</tbody></table></div>`
    : '<p class="note">Chưa có danh sách lớp nào. Bấm <b>⬆ Tải danh sách lớp lên</b> hoặc <b>📋 Lấy danh sách lớp từ phần mềm</b>.</p>';
}
function theLopHTML() {
  return `<fieldset class="fs"><legend>① Danh sách lớp</legend>
    <p class="note">Mẫu danh sách gồm các cột: <b>STT, Họ và tên, SBD (trùng với STT), Lớp, Trường</b>. Mỗi lớp một file. <b>Học sinh số thứ tự n nhận thẻ số n</b> – thẻ không ghi tên nên một bộ thẻ 1 → 50 dùng được cho mọi lớp.</p>
    <div class="the-buoc"><button class="btn main" id="tlUp">⬆ Tải danh sách lớp lên</button><button class="btn" id="tlApp">📋 Lấy danh sách lớp từ phần mềm</button><button class="btn ghost" id="tlTpl">⬇ Tải file mẫu</button></div>
    <div id="tlForm"></div><div class="fb" id="tlFb"></div><div id="tlDs">${lopTheBang()}</div></fieldset>
  <fieldset class="fs"><legend>② In thẻ – thẻ trống số 1 → ${THE_SO}, dùng chung cho mọi lớp</legend>
    <p class="note">Thẻ <b>không ghi tên học sinh</b>, chỉ ghi số. Dưới mỗi thẻ in sẵn <b>bảng mã hàng – cột</b> để học sinh giơ thẻ trả lời câu trả lời ngắn (chữ số, dấu phẩy, dấu trừ). Phát thẻ: học sinh số 1 nhận thẻ số 1, học sinh số 15 nhận thẻ số 15…</p>
    <div class="row"><label>Từ số <input type="number" class="num" id="tlA" value="1" min="1" max="${CARD.MAXID}"> đến <input type="number" class="num" id="tlB" value="${THE_SO}" min="1" max="${CARD.MAXID}"></label>
      <select class="sel" id="tlPer"><option value="2">2 thẻ / trang A4 (thẻ 14 cm – to, quét xa)</option><option value="4">4 thẻ / trang (thẻ 9,7 cm)</option><option value="6">6 thẻ / trang (6,6 cm – nhỏ)</option><option value="1">1 thẻ / trang (thẻ 20 cm, tràn trang – to nhất, hội trường)</option></select>
      <button class="btn main" id="tlPrint">🖨 In thẻ (kèm bảng mã hàng – cột)</button><button class="btn" id="tlMa">🔢 In riêng bảng mã</button></div></fieldset>`;
}
/* đọc file danh sách lớp → [{ stt, name, sbd }] + lớp, trường trong file */
async function docDSLop(f) {
  const rows = ghepHoTen(/\.csv$/i.test(f.name) ? parseCSV(await f.text()) : await readXlsx(await f.arrayBuffer()));
  const hi = rows.findIndex(r => r.some(c => /ho va ten|ho ten/.test(norm(c)))); if (hi < 0) throw new Error('Không thấy dòng tiêu đề có cột "Họ và tên" – hãy dùng file mẫu');
  const H = rows[hi].map(norm), col = re => H.findIndex(h => re.test(h));
  const ci = { stt: col(/^stt|so thu tu/), name: col(/ho va ten|ho ten/), sbd: col(/bao danh|^sbd/), lop: col(/^lop/), truong: col(/truong/) };
  const L = rows.slice(hi + 1).filter(r => String(r[ci.name] || '').trim());
  if (!L.length) throw new Error('File chưa có học sinh nào');
  const hs = L.map((r, i) => { const n = ci.stt >= 0 ? parseInt(String(r[ci.stt]).replace(/[^\d]/g, ''), 10) : NaN; const stt = n >= 1 ? n : i + 1;
    return { stt, name: String(r[ci.name]).trim().replace(/\s+/g, ' '), sbd: ci.sbd >= 0 && String(r[ci.sbd] || '').trim() ? String(r[ci.sbd]).trim() : String(stt) }; });
  const pick = c => { if (c < 0) return ''; const v = L.map(r => String(r[c] || '').trim()).find(Boolean); return v || ''; };
  return { hs, lop: pick(ci.lop), truong: pick(ci.truong) };
}
function kiemDSLop(hs) {
  const dem = {}; hs.forEach(x => dem[x.stt] = (dem[x.stt] || 0) + 1);
  const trung = Object.keys(dem).filter(k => dem[k] > 1); if (trung.length) throw new Error(`Số thứ tự bị trùng: ${trung.slice(0, 5).join(', ')} – mỗi học sinh phải có một STT riêng (STT = số thẻ)`);
  const qua = hs.filter(x => x.stt > CARD.MAXID); if (qua.length) throw new Error(`STT lớn nhất là ${CARD.MAXID}`);
  return hs.slice().sort((a, b) => a.stt - b.stt);
}
function theLopBind() {
  const fb = (k, m) => feedback($('#tlFb'), k, m), ve = () => { $('#tlDs').innerHTML = lopTheBang(); if ($('#kLT')) $('#kLT').innerHTML = lopTheOpts(); bindDs(); };
  const luu = (o, nguon) => { const c = lopThe.get(lopThe.id(o.truong, o.lop)); lopThe.put(o); fb('good', `✔ ${c ? 'Đã cập nhật' : 'Đã lưu'} danh sách lớp <b>${esc(o.lop)}</b>${o.truong ? ' – ' + esc(o.truong) : ''}: ${o.hs.length} học sinh (${nguon})${lopThe.sid() ? ' ☁️ – đã gửi lên máy chủ, điện thoại cùng trường sẽ thấy lớp này' : ''}. Thẻ cần dùng: số 1 → ${Math.max(...o.hs.map(x => x.stt))}.${Math.max(...o.hs.map(x => x.stt)) > THE_SO ? ` ⚠️ Lớp có STT lớn hơn ${THE_SO} – nhớ in thêm thẻ.` : ''}`); $('#tlForm').innerHTML = ''; ve(); };
  const bindDs = () => {
    $$('#tlDs [data-lv]').forEach(b => b.onclick = () => { const o = lopThe.get(b.dataset.lv); modal('tlXem', `👥 Lớp ${esc(o.lop)}${o.truong ? ' – ' + esc(o.truong) : ''} (${o.hs.length} HS)`, `<div class="adm-wrap"><table class="adm-table"><thead><tr><th>STT = Số thẻ</th><th>Họ và tên</th><th>SBD</th><th>Lớp</th><th>Trường</th></tr></thead><tbody>${o.hs.map(x => `<tr><td><b>${x.stt}</b></td><td class="l">${esc(x.name)}</td><td>${esc(x.sbd)}</td><td>${esc(o.lop)}</td><td>${esc(o.truong)}</td></tr>`).join('')}</tbody></table></div>`, `<button class="btn main" onclick="closeModal('tlXem')">Đóng</button>`); });
    $$('#tlDs [data-lx]').forEach(b => b.onclick = () => { const o = lopThe.get(b.dataset.lx); download(buildXlsx({ name: 'DanhSachLop', title: 'DANH SÁCH LỚP ' + o.lop + (o.truong ? ' – ' + o.truong : ''), head: ['STT', 'Họ và tên', 'SBD', 'Lớp', 'Trường'], widths: [6, 28, 10, 8, 26], rows: o.hs.map(x => [x.stt, x.name, x.sbd, o.lop, o.truong]) }), `DanhSach_${o.lop.replace(/[^\wÀ-ỹ]+/g, '_')}.xlsx`); });
    $$('#tlDs [data-ld]').forEach(b => b.onclick = async () => { const o = lopThe.get(b.dataset.ld); if (await confirmBox('Xoá danh sách lớp?', `Xoá danh sách lớp <b>${esc(o.lop)}</b>${lopThe.sid() ? ' trên máy này và trên máy chủ của trường' : ' trên máy này'} (kết quả đã chấm vẫn còn).`, 'Xoá')) { lopThe.del(o.id); ve(); } });
  };
  bindDs();
  if (lopThe.sid()) { $('#tlFb').innerHTML = '<span class="note">☁️ Đang tải danh sách lớp của trường từ máy chủ…</span>';
    lopThe.sync().then(d => { $('#tlFb').innerHTML = ''; if (d) ve(); }).catch(e => fb('bad', '⚠️ Chưa tải được danh sách lớp từ máy chủ: ' + esc(CITY.loiDe(e)) + ' – đang dùng danh sách trên máy này.')); }
  $('#tlTpl').onclick = () => download(buildXlsx({ name: 'DanhSachLop', title: 'DANH SÁCH LỚP (thẻ tương tác: STT = số thẻ)', head: ['STT', 'Họ và tên', 'SBD', 'Lớp', 'Trường'], widths: [6, 28, 8, 8, 26], rows: [[1, 'Nguyễn Văn An', 1, '6/1', truongMacDinh() || 'THCS Thanh Thủy'], [2, 'Trần Thị Bình', 2, '6/1', truongMacDinh() || 'THCS Thanh Thủy'], [3, 'Lê Văn Cường', 3, '6/1', truongMacDinh() || 'THCS Thanh Thủy']] }), 'Mau_DanhSach_Lop_TheTuongTac.xlsx');
  const dsTruong = () => [...new Set([truongMacDinh(), ...lopThe.all().map(o => o.truong), ...rosterAll().map(r => r.truong)].filter(Boolean))];
  $('#tlUp').onclick = () => {
    $('#tlForm').innerHTML = `<div class="normbox"><h3>⬆ Tải danh sách lớp lên</h3><div class="form-grid"><label>Chọn trường<input id="tlT" list="tlTL" value="${esc(truongMacDinh())}" placeholder="Ví dụ: THCS Thanh Thủy"></label><label>Chọn lớp<input id="tlL" placeholder="Ví dụ: 6/1 (để trống = lấy theo cột Lớp trong file)"></label></div><datalist id="tlTL">${dsTruong().map(t => `<option value="${esc(t)}">`).join('')}</datalist>
      <div class="row"><label class="btn main">📂 Chọn file danh sách theo mẫu (.xlsx, .csv)<input type="file" id="tlF" accept=".xlsx,.csv" hidden></label><button class="btn ghost" id="tlHuy">Huỷ</button></div></div>`;
    $('#tlHuy').onclick = () => $('#tlForm').innerHTML = '';
    $('#tlF').onchange = async e => { const f = e.target.files[0]; if (!f) return;
      try { const d = await docDSLop(f), lop = $('#tlL').value.trim() || d.lop, truong = $('#tlT').value.trim() || d.truong;
        if (!lop) throw new Error('Hãy nhập tên lớp (hoặc điền cột Lớp trong file)');
        luu({ truong, lop, hs: kiemDSLop(d.hs) }, 'tải từ file ' + f.name); } catch (er) { fb('bad', '✘ ' + esc(er.message)); }
      e.target.value = ''; };
  };
  $('#tlApp').onclick = () => {
    const R = rosterAll(); if (!R.length) return fb('bad', '✘ Phần mềm chưa có danh sách học sinh (👥 Danh sách HS). Hãy dùng ⬆ Tải danh sách lớp lên.');
    const TR = [...new Set(R.map(r => r.truong || ''))].sort((a, b) => a.localeCompare(b, 'vi'));
    $('#tlForm').innerHTML = `<div class="normbox"><h3>📋 Lấy danh sách lớp từ phần mềm</h3><div class="form-grid"><label>Chọn trường<select id="tlT2">${TR.map(t => `<option value="${esc(t)}">${esc(t || '(không ghi trường)')}</option>`).join('')}</select></label><label>Chọn lớp<select id="tlL2"></select></label></div><p class="note" id="tlN"></p><div class="row"><button class="btn main" id="tlOk2">✔ Lấy danh sách lớp này</button><button class="btn ghost" id="tlHuy">Huỷ</button></div></div>`;
    const hsCua = () => R.filter(r => (r.truong || '') === $('#tlT2').value && r.lop === $('#tlL2').value);
    const doiT = () => { const L = [...new Set(R.filter(r => (r.truong || '') === $('#tlT2').value).map(r => r.lop).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi', { numeric: true })); $('#tlL2').innerHTML = L.map(l => `<option value="${esc(l)}">${esc(l)}</option>`).join(''); doiL(); };
    const doiL = () => { const H = hsCua(); $('#tlN').innerHTML = H.length ? `${H.length} học sinh. Thứ tự giữ đúng như trong danh sách của phần mềm: em đầu tiên = thẻ số 1, em thứ hai = thẻ số 2…` : 'Lớp này chưa có học sinh.'; };
    $('#tlT2').onchange = doiT; $('#tlL2').onchange = doiL; doiT(); $('#tlHuy').onclick = () => $('#tlForm').innerHTML = '';
    $('#tlOk2').onclick = () => { try { const H = hsCua(); if (!H.length) throw new Error('Lớp này chưa có học sinh');
      const so = H.map(r => parseInt(String(r.stt == null ? '' : r.stt).replace(/[^\d]/g, ''), 10)), dung = so.every(n => n >= 1) && new Set(so).size === so.length;
      const hs = H.map((r, i) => ({ stt: dung ? so[i] : i + 1, name: r.name, sbd: r.sbd ? String(r.sbd) : String(dung ? so[i] : i + 1) }));
      luu({ truong: $('#tlT2').value, lop: $('#tlL2').value, hs: kiemDSLop(hs) }, 'lấy từ danh sách của phần mềm'); } catch (er) { fb('bad', '✘ ' + esc(er.message)); } };
  };
  $('#tlPrint').onclick = () => { const a = clamp(+$('#tlA').value || 1, 1, CARD.MAXID), b = clamp(+$('#tlB').value || THE_SO, a, CARD.MAXID); printCards({ ids: Array.from({ length: b - a + 1 }, (_, i) => ({ id: a + i })), per: +$('#tlPer').value, trong: true }); };
  $('#tlMa').onclick = () => inBangMa();
}
/* ◀ trong thẻ Lớp học tương tác: đang ở một chế độ → trở về màn hình chọn 2 chế độ */
function theBack() { if (!THE_MODE || !$('#thePhien')) return false; theChon(null); return true; }
function theChon(m) {
  THE_MODE = m; $$('.the-chon .the-big').forEach(b => b.classList.toggle('on', b.dataset.m === m));
  if ($('#theLop')) $('#theLop').hidden = m !== 'lop'; if ($('#theNhieu')) $('#theNhieu').hidden = m !== 'nhieu'; if ($('#thePhien')) $('#thePhien').hidden = !m;
  if ($('#kSLopL')) $('#kSLopL').hidden = m === 'lop'; if ($('#kLTL')) $('#kLTL').hidden = m !== 'lop'; if ($('#kMulti') && m === 'lop') $('#kMulti').hidden = true;
  if (m === 'nhieu' && $('#kSLop')) $('#kSLop').dispatchEvent(new Event('change'));
}
/* tham số lớp cho newSession theo chế độ đang chọn */
function kLopArgs() {
  if (THE_MODE === 'lop') { const o = lopThe.get($('#kLT').value); if (!o) throw new Error('Hãy chọn lớp được chấm (tải danh sách lớp ở mục ①)');
    return { lop: o.lop, hs: o.hs.map(x => ({ id: x.stt, name: x.name, sbd: x.sbd || String(x.stt), lop: o.lop, truong: o.truong || '' })) }; }
  return { lop: kSLopVal() };
}

function cardAdminHTML() {
  const R = rosterAll(), lops = [...new Set(R.map(r => r.lop).filter(Boolean))];
  const KH = dsKhoi(R), many = KH.length > 1;
  const lopSel = id => `<select class="sel" id="${id}">${many ? '' : `<option value="ALL">Tất cả (${R.length} HS)</option>`}${many ? KH.filter(Boolean).map(k => `<option value="K:${k}">Cả khối ${k} (${R.filter(r => khoiOf(r.lop) === k).length} HS)</option>`).join('') : ''}${lops.map(l => `<option value="${esc(l)}">Lớp ${esc(l)} (${R.filter(r => r.lop === l).length} HS)</option>`).join('')}</select>`;
  const s = store.get(LS_CSES, null);
  return `<div class="the-chon"><button class="the-big${THE_MODE === 'lop' ? ' on' : ''}" data-m="lop">🪪 Thẻ tương tác theo lớp<small>Thẻ trống đánh số 1–50, dùng chung cho mọi lớp. Tải danh sách lớp lên (hoặc lấy từ phần mềm): học sinh số thứ tự n nhận thẻ số n.</small></button><button class="the-big${THE_MODE === 'nhieu' ? ' on' : ''}" data-m="nhieu">🏫 Thẻ tương tác nhiều lớp<small>Mỗi khối một bộ thẻ (K6·25…), số thẻ theo danh sách học sinh của trường; chấm một lúc nhiều lớp cùng khối.</small></button></div>
  <div id="theLop" ${THE_MODE === 'lop' ? '' : 'hidden'}>${theLopHTML()}</div>
  <div id="theNhieu" ${THE_MODE === 'nhieu' ? '' : 'hidden'}><p><b>Chấm nhanh bằng thẻ A–B–C–D</b> cho lớp học sinh không có điện thoại: mỗi em một thẻ in sẵn (mã riêng). Khi trả lời, học sinh xoay thẻ để chữ cái mình chọn ở <b>phía trên</b> và giơ lên; giáo viên mở camera điện thoại quét một lượt – phần mềm nhận ra từng thẻ, ghi đáp án, chấm điểm theo tên trong danh sách.</p>
  <fieldset class="fs"><legend>① In thẻ theo khối (làm một lần, dùng mãi)</legend>
    <p class="note"><b>Mỗi khối một bộ thẻ riêng</b> (tối đa ${CARD.MAXID} thẻ/khối): góc thẻ ghi <b>K6·25</b> = khối 6, thẻ số 25. Số thẻ lấy theo cột <b>Số thẻ</b> trong <b>👥 Danh sách HS</b>; em nào chưa có số sẽ được cấp tự động và <b>giữ cố định</b> – thêm, xoá, sắp xếp lại danh sách không làm lệch thẻ đã in. Học sinh chuyển đến: thêm vào danh sách (để trống cột Số thẻ) rồi chỉ in thẻ cho em đó. Phiên chấm chọn <b>một lớp</b> hoặc <b>cả khối</b>.</p>
    <div class="row">${lopSel('kLop')}<select class="sel" id="kPer"><option value="2">2 thẻ / trang A4 (thẻ 14 cm – to, quét xa)</option><option value="1">1 thẻ / trang (thẻ 20 cm, tràn trang – to nhất, hội trường)</option><option value="4">4 thẻ / trang (thẻ 9,7 cm)</option><option value="6">6 thẻ / trang (6,6 cm – nhỏ)</option></select>
      <button class="btn main" id="kPrint">🖨 In thẻ theo danh sách</button></div>
    <div class="row"><select class="sel" id="kBK"><option value="">Thẻ trống – không ghi khối</option>${KH.filter(Boolean).map(k => `<option value="${k}">Thẻ trống – khối ${k}</option>`).join('')}</select><label>số từ <input type="number" class="num" id="kA" value="1" min="1" max="${CARD.MAXID}"> đến <input type="number" class="num" id="kB" value="40" min="1" max="${CARD.MAXID}"></label><button class="btn" id="kPrintBlank">🖨 In thẻ trống</button><button class="btn" id="kPrintMa" title="Bảng mã dán sau thẻ – dùng cho câu trả lời ngắn">🔢 In bảng mã chữ số</button></div></fieldset>
</div>
  <div id="thePhien" ${THE_MODE ? '' : 'hidden'}>  <fieldset class="fs"><legend>③ Tạo phiên chấm</legend>
    <div class="form-grid"><label>📌 Tên bài (giáo viên đặt – bắt buộc; điện thoại tìm đúng bài theo tên này)<input id="kTitle" value="" placeholder="Ví dụ: 6A1 – Bài 5 – ${new Date().toLocaleDateString('vi-VN')}"></label><label id="kSLopL">Lớp được chấm (nhiều lớp – cùng một khối)${lopSel('kSLop').replace('</select>', '<option value="MULTI">☑ Chọn nhiều lớp…</option></select>')}</label><label id="kLTL" hidden>Lớp được chấm (thẻ số n = học sinh số thứ tự n)<select id="kLT">${lopTheOpts()}</select></label>
    <label>Nguồn câu hỏi<select id="kSrc"><option value="bank">Lấy câu từ ngân hàng đề: nhiều lựa chọn, đúng sai, trả lời ngắn (trình chiếu)</option><option value="key">Đề giấy – tự nhập đáp án 3 phần (nhiều lựa chọn, đúng sai, trả lời ngắn)</option></select></label>
    <label id="kTopicL">Chủ đề<select id="kTopic">${ALLT().map(t => `<option value="${t.id}">${esc(t.name.vi)}</option>`).join('')}${BANKS.GV ? `<option value="GV">📄 ${esc(gvTitle())}</option>` : ''}</select></label>
    <label id="kNL">Số câu nhiều lựa chọn (Phần I)<input type="number" id="kN" value="10" min="1" max="40"></label>
    <label id="kNDSL">Số câu đúng sai (Phần II – mỗi câu 4 lượt: A = Đúng, B = Sai)<input type="number" id="kNDS" value="2" min="0" max="10"></label>
    <label id="kNTLL">Số câu trả lời ngắn (Phần III – mỗi kí tự 2 lượt theo bảng mã)<input type="number" id="kNTL" value="2" min="0" max="10"></label>
    <label id="kKeyL" hidden>Phần I – nhiều lựa chọn: dãy đáp án (mỗi chữ một câu, ví dụ ABDCA…)<input id="kKey" placeholder="ABCDABCDAB"></label>
    <label id="kKeyDSL" hidden>Phần II – đúng sai: mỗi câu 4 ý Đ/S, các câu cách nhau dấu cách (giơ A = Đúng, B = Sai)<input id="kKeyDS" placeholder="ĐSĐS SSĐĐ"></label>
    <label id="kKeyTLL" hidden>Phần III – trả lời ngắn: đáp án 1–4 kí tự (0–9 , -), các câu cách nhau dấu cách<input id="kKeyTL" placeholder="135 1,5 -2"></label></div>
    <div id="kMulti" class="lopbox" hidden><p class="note">Đánh dấu các lớp cần chấm (có thể chọn cả khối rồi bỏ bớt lớp):</p>${lopChecklist(R)}<p class="note" id="kMultiN"></p></div>
    <div class="row"><button class="btn main" id="kNew">➕ Tạo phiên mới</button></div></fieldset>
</div>
  <fieldset class="fs"><legend>④ Phiên hiện tại</legend><div id="kCur">${s ? '' : '<p class="note">Chưa có phiên nào.</p>'}</div></fieldset>
  <details class="howto"><summary>📘 Hướng dẫn quét thẻ bằng điện thoại</summary><ol>
    <li>Đưa file phần mềm lên web (https) – ví dụ GitHub Pages, Netlify; nhập địa chỉ ở thẻ <b>🔗 Phát đề</b>. Camera chỉ hoạt động khi trang mở bằng https.</li>
    <li>Trên máy tính: tạo phiên → bấm <b>📱 Mã QR cho điện thoại</b>. Dùng camera điện thoại quét mã → trang mở thẳng chế độ quét (nhập mật khẩu quản trị).</li>
    <li>Điện thoại cần có danh sách học sinh để hiện họ tên: dùng bản HTML đã gắn cấu hình (thẻ ☁️) hoặc kết nối Firebase/Google Sheets.</li>
    <li>Mỗi lượt: học sinh giơ thẻ → giáo viên lia điện thoại chậm qua cả lớp (cách 1–6 m). Khung <b style="color:#00a152">xanh</b> = đã ghi nhận. Quét xong học sinh hạ thẻ, bấm <b>Câu tiếp ▶</b> (máy tạm dừng), khi các em giơ thẻ câu mới bấm <b>📷 Quét</b>. Câu đúng sai: 4 lượt (A = Đúng, B = Sai). Câu trả lời ngắn (1–4 kí tự): mỗi kí tự 2 lượt theo bảng mã.</li>
    <li>Quét xong một câu (câu đúng sai: đủ 4 ý a–d; trả lời ngắn: đủ các kí tự) bấm <b>📊 Điểm câu</b> → cả lớp hiện toàn màn hình, mỗi em một ô màu kèm điểm câu đó và <b>điểm cộng dồn</b>. Nút <b>✕</b> để đóng, <b>↩</b> để quay lại thao tác trước.</li>
    <li>Xong bấm <b>🏁 Chấm điểm</b> → xem điểm từng em → <b>Lưu</b> (nếu có máy chủ, máy tính bấm "Lấy kết quả từ máy chủ" sẽ thấy ngay) hoặc tải Excel.</li></ol></details>`;
}
/* Giá trị "Lớp được chấm" khi tạo phiên: một lớp, cả khối, tất cả, hoặc nhiều lớp 'M:6/1|6/2' */
function kSLopVal() {
  const v = $('#kSLop').value; if (v !== 'MULTI') return v;
  const L = lopDaChon($('#kMulti')); if (!L.length) throw new Error('Hãy đánh dấu ít nhất một lớp');
  return L.length === 1 ? L[0] : 'M:' + L.join('|');
}
function cardAdminBind() {
  $$('.the-chon .the-big').forEach(b => b.onclick = () => theChon(b.dataset.m));
  if ($('#tlUp')) theLopBind();
  const swap = () => { const b = $('#kSrc').value === 'bank'; $('#kTopicL').hidden = $('#kNL').hidden = $('#kNDSL').hidden = $('#kNTLL').hidden = !b; $('#kKeyL').hidden = $('#kKeyDSL').hidden = $('#kKeyTLL').hidden = b; };
  $('#kSrc').onchange = swap; swap();
  const mSwap = () => { const on = $('#kSLop').value === 'MULTI'; $('#kMulti').hidden = !on; };
  const mCnt = () => { const L = lopDaChon($('#kMulti')), R = rosterAll(); $('#kMultiN').textContent = L.length ? `Đã chọn ${L.length} lớp · ${R.filter(r => L.includes(r.lop)).length} học sinh` : 'Chưa chọn lớp nào.'; };
  $('#kSLop').addEventListener('change', mSwap); mSwap(); lopChecklistBind($('#kMulti'), mCnt); mCnt();
  $('#kPrint').onclick = () => { const R = rosterAll(), l = $('#kLop').value; if (!R.length) return toast('Chưa có danh sách học sinh – hãy tải danh sách hoặc in thẻ trống'); const ids = sesStudents({ lop: l }).map(x => ({ id: x.id, r: x })); printCards({ ids, per: +$('#kPer').value }); };
  $('#kPrintBlank').onclick = () => { const a = clamp(+$('#kA').value || 1, 1, CARD.MAXID), b = clamp(+$('#kB').value || a, a, CARD.MAXID); const k = $('#kBK').value; printCards({ ids: Array.from({ length: b - a + 1 }, (_, i) => ({ id: a + i, khoi: k })), per: +$('#kPer').value }); };
  const drawCur = () => {
    const s = store.get(LS_CSES, null); if (!s) return;
    const done = s.ans.filter(a => Object.keys(a).length).length;
    $('#kCur').innerHTML = `<p><b>${esc(s.title)}</b> · ${soCau(s)} câu · Lớp: ${esc(lopTen(s.lop))}${s.kieu === 'lop' && s.hs ? ` (thẻ theo lớp: ${s.hs.length} HS, thẻ số = STT)` : ''} · Đã quét ${done}/${s.key.length} lượt · Đáp án: <span class="mono">${esc(keyHien(s))}</span></p>
      <div class="row">${s.qs ? '<button class="btn main" id="kProj">🖥 Trình chiếu câu hỏi</button>' : ''}<button class="btn warm" id="kScan">📷 Quét thẻ trên máy này</button><button class="btn" id="kQR">📱 Mã QR cho điện thoại</button><button class="btn" id="kRes">🏁 Xem điểm</button></div>`;
    if (s.qs) $('#kProj').onclick = () => projector(s, 0);
    $('#kScan').onclick = () => openScanner(s, { veLai: () => { if ($('#admin.show') && $('#kCur')) drawCur(); } }); // máy quét mở ĐÈ lên Quản trị; đóng máy quét → Quản trị vẫn còn nguyên
    $('#kRes').onclick = () => cardResults(s);
    $('#kQR').onclick = () => { const l = sesLink(s); if (!l) return toast('Hãy nhập địa chỉ web của phần mềm ở thẻ 🔗 Phát đề trước'); showQR(l, 'Mở phiên chấm trên điện thoại', 'Quét bằng camera điện thoại của giáo viên. Trang mở thẳng chế độ quét thẻ (cần mật khẩu quản trị).'); };
  };
  drawCur(); theChon(THE_MODE);
  $('#kNew').onclick = async () => {
    try { const s = newSession({ title: $('#kTitle').value.trim(), src: $('#kSrc').value, topic: $('#kTopic').value, nq: clamp(+$('#kN').value || 10, 1, 40), nds: clamp(+$('#kNDS').value || 0, 0, 10), ntl: clamp(+$('#kNTL').value || 0, 0, 10), key: $('#kKey').value, keyDS: $('#kKeyDS').value, keyTL: $('#kKeyTL').value, ...kLopArgs() });
      const old = store.get(LS_CSES, null); if (old && old.ans.some(a => Object.keys(a).length) && !await confirmBox('Tạo phiên mới?', 'Phiên cũ đã có dữ liệu quét. Hãy lưu kết quả phiên cũ trước (🏁 Xem điểm → Lưu). Vẫn tạo phiên mới?', 'Tạo mới')) return;
      store.set(LS_CSES, s); drawCur(); toast('✔ Đã tạo phiên chấm'); } catch (e) { toast('✘ ' + e.message); }
  };
}

/* ---------- THẺ "PHÁT ĐỀ" (link + mã QR) ---------- */
function pubAdminHTML() {
  const tl = ALLT().map(t => `<option value="${t.id}">${esc(t.name.vi)}</option>`).join('') + (BANKS.GV ? `<option value="GV">📄 ${esc(gvTitle())}</option>` : '');
  return `<p>Phát đề cho học sinh bằng <b>đường link</b> hoặc <b>mã QR</b>: học sinh quét mã (camera điện thoại / Zalo) hoặc bấm link → mở thẳng bài <b>luyện tập</b> hoặc <b>kiểm tra</b> của chủ đề đã chọn.</p>
  <div class="form-grid"><label>Địa chỉ web của phần mềm (đã đăng lên mạng)<input id="uBase" placeholder="https://…/index.html" value="${esc(pubBase())}"></label>
    <label>Chế độ<select id="uMode"><option value="test">🧪 Kiểm tra</option><option value="practice">📝 Luyện tập</option></select></label><label>Chủ đề / đề<select id="uTopic">${tl}</select></label></div>
  <div class="row"><button class="btn main" id="uMake">🔗 Tạo link &amp; mã QR</button></div><div id="uOut"></div>
  <details class="howto"><summary>📘 Đưa phần mềm lên web miễn phí</summary><ol>
    <li>Ở thẻ ☁️ bấm <b>Tải bản HTML đã gắn cấu hình</b> (bản này có sẵn cài đặt, đề của giáo viên, danh sách HS).</li>
    <li>Vào <b>app.netlify.com/drop</b> và kéo thả file đó (hoặc dùng GitHub Pages / Google Drive không hỗ trợ chạy trang). Sao chép địa chỉ https được cấp, dán vào ô trên.</li>
    <li>Tạo link/QR cho từng bài, chiếu lên bảng hoặc gửi vào nhóm Zalo lớp.</li></ol>
    <p class="note">Link chỉ chứa tên chủ đề và chế độ; thời gian làm bài, chống gian lận… vẫn theo cài đặt của giáo viên. Muốn thu kết quả tập trung thì cần kết nối Google Sheets hoặc Firebase.</p></details>`;
}
function pubAdminBind() {
  $('#uMake').onclick = () => {
    const base = $('#uBase').value.trim().split('#')[0];
    if (!/^https?:\/\//.test(base)) return feedback($('#uOut'), 'bad', 'Hãy nhập địa chỉ web bắt đầu bằng https:// (file trên máy tính không tạo link cho học sinh được).');
    store.set(LS_PUB, base);
    const mode = $('#uMode').value, t = $('#uTopic').value, link = `${base}#go=${mode}:${t}`, nm = $('#uTopic').selectedOptions[0].textContent;
    $('#uOut').className = ''; $('#uOut').innerHTML = `<div class="pubcard"><div class="qrwrap">${QR.svg(link, 260)}</div><div><h3>${mode === 'test' ? '🧪 Kiểm tra' : '📝 Luyện tập'}: ${esc(nm)}</h3><input class="inp" readonly value="${esc(link)}"><div class="row"><button class="btn" id="uCopy">📋 Sao chép link</button><button class="btn" id="uBig">🔍 Phóng to để chiếu</button><button class="btn" id="uSvg">⬇ Tải mã QR</button></div></div></div>`;
    $('#uCopy').onclick = async () => { try { await navigator.clipboard.writeText(link); toast('✔ Đã sao chép link'); } catch (_) { toast(link); } };
    $('#uBig').onclick = () => showQR(link, (mode === 'test' ? 'Kiểm tra: ' : 'Luyện tập: ') + nm, 'Học sinh dùng camera điện thoại quét mã để vào làm bài.');
    $('#uSvg').onclick = () => download(new Blob([QR.svg(link, 1024)], { type: 'image/svg+xml' }), `QR_${mode}_${t}.svg`);
  };
}

/* =====================================================================
   CHẾ ĐỘ THÀNH PHỐ (Firebase): tài khoản giáo viên, phân quyền theo trường,
   ngân hàng đề nhiều trường, danh sách trường / giáo viên / học sinh.
   Toàn bộ dùng Firebase REST API (không cần thư viện ngoài).
   ===================================================================== */
const LS_CU = 'HTAI_city_user', TSTD = 'TSTD';
const CITY = {
  on() { return NET.kind() === 'firebase'; },
  key: () => BK().fb.apiKey, pid: () => BK().fb.projectId,
  superEmail: () => String((BK().fb || {}).super || '').trim().toLowerCase(),
  base() { return `https://firestore.googleapis.com/v1/projects/${CITY.pid()}/databases/(default)/documents`; },
  full(path) { return `projects/${CITY.pid()}/databases/(default)/documents/${path}`; },
  /* ---------- chuyển đổi dữ liệu Firestore ---------- */
  enc(v) {
    if (v === null || v === undefined) return { nullValue: null };
    if (typeof v === 'boolean') return { booleanValue: v };
    if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
    if (typeof v === 'string') return { stringValue: v };
    if (Array.isArray(v)) return { arrayValue: { values: v.map(CITY.enc) } };
    if (typeof v === 'object') return { mapValue: { fields: CITY.fields(v) } };
    return { stringValue: String(v) };
  },
  fields(o) { const f = {}; Object.keys(o).forEach(k => { if (o[k] !== undefined) f[k] = CITY.enc(o[k]); }); return f; },
  dec(v) {
    if (!v) return null;
    if ('stringValue' in v) return v.stringValue; if ('integerValue' in v) return +v.integerValue; if ('doubleValue' in v) return +v.doubleValue;
    if ('booleanValue' in v) return v.booleanValue; if ('timestampValue' in v) return v.timestampValue; if ('nullValue' in v) return null;
    if ('arrayValue' in v) return (v.arrayValue.values || []).map(CITY.dec);
    if ('mapValue' in v) { const o = {}; const f = v.mapValue.fields || {}; Object.keys(f).forEach(k => o[k] = CITY.dec(f[k])); return o; }
    return null;
  },
  doc(d) { if (!d || !d.fields) return null; const o = { _id: d.name.split('/').pop() }; Object.keys(d.fields).forEach(k => o[k] = CITY.dec(d.fields[k])); return o; },
  /* ---------- gọi API ---------- */
  ERR: { EMAIL_EXISTS: 'Email này đã được đăng ký.', EMAIL_NOT_FOUND: 'Email chưa được đăng ký.', INVALID_PASSWORD: 'Sai mật khẩu.', INVALID_LOGIN_CREDENTIALS: 'Sai email hoặc mật khẩu.', USER_DISABLED: 'Tài khoản đã bị khoá.', TOO_MANY_ATTEMPTS_TRY_LATER: 'Thử quá nhiều lần – vui lòng đợi vài phút.', WEAK_PASSWORD: 'Mật khẩu quá yếu (tối thiểu 6 kí tự).', INVALID_EMAIL: 'Email không hợp lệ.', OPERATION_NOT_ALLOWED: 'Chưa bật đăng nhập Email/Mật khẩu trong Firebase (Authentication → Sign-in method).', PERMISSION_DENIED: 'Không có quyền thực hiện thao tác này.', ALREADY_EXISTS: 'Dữ liệu đã tồn tại.', CREDENTIAL_TOO_OLD_LOGIN_AGAIN: 'Vui lòng đăng nhập lại rồi thử lại.', TOKEN_EXPIRED: 'Phiên đăng nhập hết hạn – vui lòng đăng nhập lại.' },
  err(m) { const k = String(m || '').split(/[ :]/)[0]; return new Error(CITY.ERR[k] || CITY.ERR[m] || m || 'Lỗi kết nối'); },
  async idt(ep, body) {
    const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:${ep}?key=${CITY.key()}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Firebase-Locale': 'vi' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw CITY.err(j.error && j.error.message); return j;
  },
  async req(url, opt = {}, tok) {
    const h = { 'Content-Type': 'application/json' }; if (tok) h.Authorization = 'Bearer ' + tok;
    const r = await fetch(url, Object.assign({ headers: h }, opt)); const j = r.status === 204 ? {} : await r.json().catch(() => ({}));
    if (!r.ok) { const e = j.error || (Array.isArray(j) && j[0] && j[0].error) || {}; const err = CITY.err(e.status || e.message || ('HTTP ' + r.status)); err.code = r.status; err.status = e.status; throw err; }
    return j;
  },
  /* ---------- phiên đăng nhập của giáo viên ---------- */
  U: null, PROF: null,
  load() { CITY.U = store.get(LS_CU, null); return CITY.U; },
  save(j) { CITY.U = { uid: j.localId || j.user_id, email: (j.email || (CITY.U && CITY.U.email) || '').toLowerCase(), idToken: j.idToken || j.id_token, refreshToken: j.refreshToken || j.refresh_token, exp: Date.now() + (+(j.expiresIn || j.expires_in || 3600) - 120) * 1000 }; store.set(LS_CU, CITY.U); return CITY.U; },
  async token() {
    const u = CITY.U || CITY.load(); if (!u) return null;
    if (u.exp > Date.now()) return u.idToken;
    const r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${CITY.key()}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(u.refreshToken) });
    const j = await r.json().catch(() => ({})); if (!r.ok) { CITY.logout(); throw CITY.err('TOKEN_EXPIRED'); }
    CITY.save(Object.assign({ email: u.email }, j)); return CITY.U.idToken;
  },
  async tok() { return (await CITY.token().catch(() => null)) || await NET.anonToken(); },
  logout() { CITY.U = null; CITY.PROF = null; localStorage.removeItem(LS_CU); sessionStorage.removeItem('HTAI_city_ok'); localStorage.removeItem('HTAI_city_nho'); },
  async signIn(email, pw) { const j = await CITY.idt('signInWithPassword', { email: email.trim(), password: pw, returnSecureToken: true }); return CITY.save(j); },
  async signUp(email, pw) { const j = await CITY.idt('signUp', { email: email.trim(), password: pw, returnSecureToken: true }); return CITY.save(j); },
  async verified() { const j = await CITY.idt('lookup', { idToken: await CITY.token() }); return !!(j.users && j.users[0] && j.users[0].emailVerified); },
  async sendVerify() { return CITY.idt('sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: await CITY.token() }); },
  async sendReset(email) { return CITY.idt('sendOobCode', { requestType: 'PASSWORD_RESET', email: email.trim() }); },
  async changePw(pw) { const j = await CITY.idt('update', { idToken: await CITY.token(), password: pw, returnSecureToken: true }); CITY.save(Object.assign({ email: CITY.U.email }, j)); },
  async deleteMe() { try { await CITY.idt('delete', { idToken: await CITY.token() }); } catch (_) {} CITY.logout(); },
  /* ---------- Firestore ---------- */
  async get(path, tok) { try { return CITY.doc(await CITY.req(`${CITY.base()}/${path}`, {}, tok || await CITY.tok())); } catch (e) { if (e.code === 404) return null; throw e; } },
  async create(coll, id, obj, tok) { return CITY.req(`${CITY.base()}/${coll}?documentId=${encodeURIComponent(id)}`, { method: 'POST', body: JSON.stringify({ fields: CITY.fields(obj) }) }, tok || await CITY.tok()); },
  async set(path, obj, tok) { return CITY.req(`${CITY.base()}/${path}`, { method: 'PATCH', body: JSON.stringify({ fields: CITY.fields(obj) }) }, tok || await CITY.tok()); },
  async patch(path, obj, tok) { const q = Object.keys(obj).map(k => 'updateMask.fieldPaths=' + encodeURIComponent(k)).join('&'); return CITY.req(`${CITY.base()}/${path}?${q}`, { method: 'PATCH', body: JSON.stringify({ fields: CITY.fields(obj) }) }, tok || await CITY.tok()); },
  async del(path, tok) { return CITY.req(`${CITY.base()}/${path}`, { method: 'DELETE' }, tok || await CITY.tok()); },
  async list(coll, tok) { const out = []; let page = ''; do { const j = await CITY.req(`${CITY.base()}/${coll}?pageSize=300${page ? '&pageToken=' + page : ''}`, {}, tok || await CITY.tok()); (j.documents || []).forEach(d => out.push(CITY.doc(d))); page = j.nextPageToken || ''; } while (page); return out; },
  async query(coll, filters, tok) {
    const ff = filters.map(([f, op, v]) => ({ fieldFilter: { field: { fieldPath: f }, op: { '==': 'EQUAL', 'in': 'IN', '>=': 'GREATER_THAN_OR_EQUAL', '<=': 'LESS_THAN_OR_EQUAL' }[op] || op, value: CITY.enc(v) } }));
    const where = ff.length === 1 ? ff[0] : { compositeFilter: { op: 'AND', filters: ff } };
    const j = await CITY.req(`${CITY.base()}:runQuery`, { method: 'POST', body: JSON.stringify({ structuredQuery: { from: [{ collectionId: coll }], where } }) }, tok || await CITY.tok());
    return (Array.isArray(j) ? j : []).filter(x => x.document).map(x => CITY.doc(x.document));
  },
  async commit(writes, tok) { // writes: [{path, obj}] (ghi đè) hoặc {path, del:true}
    tok = tok || await CITY.tok();
    for (let i = 0; i < writes.length; i += 400) {
      const w = writes.slice(i, i + 400).map(x => x.del ? { delete: CITY.full(x.path) } : { update: { name: CITY.full(x.path), fields: CITY.fields(x.obj) } });
      await CITY.req(`${CITY.base()}:commit`, { method: 'POST', body: JSON.stringify({ writes: w }) }, tok);
    }
  },
  /* ---------- hồ sơ & vai trò ---------- */
  isSuper() { return !!(CITY.U && CITY.superEmail() && CITY.U.email === CITY.superEmail()); },
  role() { return CITY.isSuper() ? 'super' : CITY.PROF ? CITY.PROF.role : ''; },
  school() { return CITY.isSuper() ? '*' : CITY.PROF ? CITY.PROF.school : ''; },
  canAdmin(s) { return CITY.isSuper() || (CITY.PROF && CITY.PROF.role === 'school_admin' && CITY.PROF.school === s); },
  async profile() { if (!CITY.U) return null; CITY.PROF = await CITY.get('users/' + CITY.U.uid, await CITY.token()); return CITY.PROF; },
  /* ---------- dữ liệu dùng chung (có bộ nhớ đệm) ---------- */
  _c: {},
  async cached(k, f, ms = 300000) { const c = CITY._c[k]; if (c && Date.now() - c.t < ms) return c.v; const v = await f(); CITY._c[k] = { t: Date.now(), v }; return v; },
  clear(k) { if (k) delete CITY._c[k]; else CITY._c = {}; },
  async schools() { return CITY.cached('schools', async () => (await CITY.list('schools')).sort((a, b) => (a.order || 0) - (b.order || 0) || String(a.name).localeCompare(b.name, 'vi'))); },
  schoolName(id, list) { if (id === TSTD) return 'Thí sinh tự do'; if (id === 'APP') return 'Đề của phần mềm'; const s = (list || (CITY._c.schools && CITY._c.schools.v) || []).find(x => x._id === id); return s ? s.name : id; },
  async dir(sid) { return CITY.cached('dir_' + sid, async () => (await CITY.query('dir', [['school', '==', sid]])).sort((a, b) => a.name.localeCompare(b.name, 'vi'))); },
  async claims(sid) { return CITY.cached('claims_' + sid, async () => CITY.query('claims', [['school', '==', sid]]), 30000); },
  async roster(sid) { return CITY.cached('roster_' + sid, async () => { const d = await CITY.get('roster/' + sid); try { return d ? JSON.parse(d.json) : []; } catch (_) { return []; } }, 120000); },
  async exams(sid) { // sid: mã trường, hoặc null = tất cả trường
    return CITY.cached('exams_' + (sid || 'ALL'), async () => (sid ? await CITY.query('exams', [['school', '==', sid]]) : await CITY.list('exams')).filter(e => e && e.app === 'ai').sort((a, b) => String(b.date).localeCompare(String(a.date))), 60000);
  },
  async examBank(id) { const d = await CITY.get('exambank/' + id); if (!d) throw new Error('Không tìm thấy đề (có thể đã bị xoá).'); return JSON.parse(d.json); }
};
const slugId = s => norm(s).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 60) || 'x';
/* cài đề của trường vào ngân hàng câu hỏi để trộn và chấm */
function installExam(meta, bank) {
  const id = 'EX_' + meta._id; ['mc', 'tf', 'sa'].forEach(p => bank[p] = bank[p] || []);
  bank.title = meta.title; bank.meta = meta; BANKS[id] = bank; return id;
}

