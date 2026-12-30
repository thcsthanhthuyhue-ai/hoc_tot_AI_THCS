/* =====================================================================
   CHẤM PHIẾU TÔ TRẮC NGHIỆM A4 (3 phần theo Công văn 7991)
   – In phiếu, tải danh sách, nạp đáp án bằng Excel, ra đề kèm đáp án đúng mẫu,
     quét bằng camera / ảnh / PDF, cảnh báo, bảng điểm, xuất Excel và PDF.
   – Ảnh phiếu được xử lí NGAY TRÊN MÁY, không gửi đi đâu.
   Toạ độ đo từ mẫu phiếu A4 dùng chung (đơn vị: 1/300 inch).
   Máy đọc được 2 loại: '8' = Phần III có 8 câu (mẫu mới) · '6' = Phần III có 6 câu (mẫu cũ và mẫu BÀI KIỂM TRA).
   Mẫu in 'BKT' = phiếu BÀI KIỂM TRA khổ A4, ô tô và ô định vị đúng cỡ thật của tờ A3 gốc; máy đọc như loại '6'.
   ===================================================================== */
const ptMaO = n => `${n.k}|${n.c == null ? '' : n.c}|${n.i}`; // tên một cột chọn
const PHIEU = (() => {
  const R = 15.5; // bán kính ô tròn
  const LON = [[326.5, 580.5], [2118.5, 580.5], [2118.5, 3227.5], [326.5, 3227.5], [1650.5, 580.5], [1654.5, 1365], [2118.5, 1365], [326.5, 1397.5]]; // 4 góc đứng đầu
  const NHO = [[1944.5, 1031.5], [1944.5, 1312.5], [801.5, 1492.5], [1223, 1493], [1645, 1493], [802, 1995], [1223, 1995], [1645, 1995], [801.5, 2067.4], [1223, 2067.4], [1644.5, 2067.4], [801.5, 2363.5], [1223, 2363], [1644.5, 2363.5]];
  const NHO3 = { 6: [[682.5, 2399], [953, 2399], [1492, 2399], [1761, 2399], [682.5, 3159.5], [953, 3159.5], [1222, 3159.5], [1492.5, 3159.5], [1761, 3159.5]],
    8: [[821.5, 2399], [1630.5, 2399], [821.5, 3159.5], [1226, 3159.5], [1630.5, 3159.5]] };
  const Y0 = [778.2, 834.5, 890.7, 946.9, 1003.1, 1059.3, 1115.6, 1171.8, 1227.9, 1284.1];
  const XS = [1816.7, 1855.9, 1894.9], XD = [1992.2, 2030.9, 2069.3], XT = [1699.6, 1738.6, 1777.6]; // XT: 3 cột số báo danh đầu của phiếu 6 cột
  const Y1 = [1562.4, 1605.7, 1648.9, 1692.1, 1735.2, 1780.9, 1824.1, 1864.9, 1908.1, 1953.8];
  const X1 = [[485.4, 569.9, 654.1, 737.2], [906.8, 991.2, 1075.5, 1158.7], [1327.3, 1411.8, 1496, 1579.5], [1749.2, 1833.6, 1917.9, 2000.1]];
  const Y2 = [2191.7, 2235, 2278.3, 2321.4];
  const X2 = [[484.8, 569.7], [655.8, 738], [908, 992.2], [1076.5, 1160.8], [1328.1, 1412.5], [1499, 1583.2], [1751.1, 1835.3], [1919.6, 2003.7]];
  const YAM = 2578.8, YPH = 2622, Y3 = [2670.1, 2713.3, 2758.8, 2804.5, 2847.8, 2891, 2936.6, 2979.8, 3025.5, 3071.2];
  const X36 = [[472, 529.6, 588, 646.2], [741, 798.6, 857, 915.1], [1010, 1067.6, 1126, 1184.1], [1279, 1339, 1397.5, 1455.7], [1550.4, 1608, 1666.5, 1724.7], [1819.3, 1877, 1935.4, 1993.6]];
  const B8 = 202.25, X38 = Array.from({ length: 8 }, (_, i) => [47, 89, 131, 173].map(d => 417 + B8 * i + d));
  const X3 = l => +l === 6 ? X36 : X38;
  /* nhóm ô: mỗi nhóm là một "cột chọn 1" – k: phần, c: câu, i: ý / cột, o: [[giá trị, x, y]…] */
  function nhom(loai) {
    const G = [];
    XS.forEach((x, i) => G.push({ k: 'S', i, o: Y0.map((y, d) => [String(d), x, y]) }));
    XD.forEach((x, i) => G.push({ k: 'D', i, o: Y0.map((y, d) => [String(d), x, y]) }));
    X1.forEach((xs, b) => Y1.forEach((y, r) => G.push({ k: 'I', c: b * 10 + r, i: 0, o: xs.map((x, j) => ['ABCD'[j], x, y]) })));
    X2.forEach((xs, c) => Y2.forEach((y, i) => G.push({ k: 'II', c, i, o: [['Đ', xs[0], y], ['S', xs[1], y]] })));
    X3(loai).forEach((xs, c) => xs.forEach((x, i) => { const o = Y3.map((y, d) => [String(d), x, y]); if (i === 0) o.unshift(['-', x, YAM]); else if (i < 3) o.unshift([',', x, YPH]); G.push({ k: 'III', c, i, o }); }));
    return G;
  }
  const NG = { 6: nhom(6), 8: nhom(8) };

  /* ---------- VẼ PHIẾU (SVG khổ A4: 2480 × 3508) ---------- */
  function svg(tt = {}, loai = 8, hs = null) {
    if (loai === 'BKT') return svgBKT(tt, hs);
    const e = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 40}"${o.b ? ' font-weight="700"' : ''}${o.a ? ` text-anchor="${o.a}"` : ''}${o.i ? ' font-style="italic"' : ''}>${e(t)}</text>`;
    const HV = (x, y, w, h, sw = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#000" stroke-width="${sw}"/>`;
    const L = (x1, y1, x2, y2, sw = 3) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#000" stroke-width="${sw}"/>`;
    const O = (x, y, to) => `<circle cx="${x}" cy="${y}" r="${R}" fill="${to ? '#000' : 'none'}" stroke="#000" stroke-width="2"/>`;
    const V = (x, y, c) => `<rect x="${x - c / 2}" y="${y - c / 2}" width="${c}" height="${c}" fill="#000"/>`;
    const dot = (x1, x2, y) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#333" stroke-width="2.5" stroke-dasharray="2.5 7"/>`;
    let s = '';
    /* đầu phiếu (phần rọc phách) */
    s += HV(76, 68, 2294, 356) + L(76, 262, 2370, 262) + L(1550, 68, 1550, 424) + L(730, 262, 730, 424) + L(1060, 262, 1060, 424) + L(1960, 262, 1960, 424);
    s += T(94, 118, '1. ' + (tt.hoiDong || 'Hội đồng coi kiểm tra: ……………………………………………………')) + T(94, 178, '2. Họ và tên thí sinh:') + (hs ? T(490, 178, hs.name, { b: 1 }) : dot(480, 1535, 180)) + T(94, 240, '3. Số báo danh:') + (hs ? T(390, 240, hs.sbd, { b: 1 }) : dot(385, 1035, 242)) + T(1050, 240, '4. Lớp:') + (hs && hs.lop ? T(1190, 240, hs.lop, { b: 1 }) : dot(1185, 1535, 242));
    s += T(1570, 118, '5. Kì kiểm tra: ' + (tt.ki || '')) + (tt.ki ? '' : dot(1855, 2350, 120)) + T(1570, 178, '6. Ngày kiểm tra: ' + (tt.ngay || '')) + (tt.ngay ? '' : dot(1895, 2350, 180)) + T(1570, 240, '7. Phòng số: ' + (tt.phong || '')) + (tt.phong ? '' : dot(1800, 2350, 242));
    s += T(94, 360, 'MÔN: ' + (tt.mon || '')) + (tt.mon ? '' : dot(220, 700, 362)) + T(895, 312, 'Mã đề thi', { a: 'middle' }) + [810, 875, 940].map(x => HV(x, 335, 52, 56)).join('') + T(1190, 312, 'Số phách', { a: 'middle' }) + T(1430, 312, 'STT', { a: 'middle' }) + T(1755, 312, 'Giám thị 1', { a: 'middle' }) + T(2165, 312, 'Giám thị 2', { a: 'middle' });
    s += `<text x="80" y="492" font-size="54">✂</text><line x1="150" y1="474" x2="2370" y2="474" stroke="#000" stroke-width="3" stroke-dasharray="40 18"/>`;
    /* khung điểm */
    s += HV(160, 710, 1412, 556, 5) + L(160, 815, 1572, 815, 4) + L(160, 1102, 1572, 1102, 4) + L(1002, 710, 1002, 1266, 4) + L(1288, 710, 1288, 1102, 4) + L(580, 815, 580, 1102, 4);
    s += T(580, 778, 'Điểm bài thi', { a: 'middle' }) + T(1145, 778, 'Số phách', { a: 'middle' }) + T(1430, 778, 'Số thứ tự', { a: 'middle' }) + T(370, 860, 'Viết bằng số', { a: 'middle' }) + T(790, 860, 'Viết bằng chữ', { a: 'middle' }) + T(410, 1192, 'Giám khảo');
    /* số báo danh, mã đề */
    s += T(1788, 672, 'Số báo danh', { a: 'middle', s: 36 }) + T(2022, 672, 'Mã đề thi', { a: 'middle', s: 36 });
    XS.concat(XD).forEach(x => { s += HV(x - 19.4, 682, 38.8, 58, 2.5) + HV(x - 19.4, 750, 38.8, 562, 2); });
    const so = hs ? String(hs.so || '') : '';
    Y0.forEach((y, d) => { XS.forEach((x, i) => s += O(x, y, so[i] === String(d))); XD.forEach(x => s += O(x, y)); s += T(1770, y + 12, d, { a: 'middle', s: 34, b: 1 }) + T(2118, y + 12, d, { a: 'middle', s: 34, b: 1 }); });
    if (so) XS.forEach((x, i) => s += T(x, 724, so[i] || '', { a: 'middle', s: 38, b: 1 }));
    /* Phần I */
    s += T(415, 1470, 'PHẦN I', { b: 1, s: 36 });
    X1.forEach((xs, b) => { const x0 = xs[0] - 72; s += HV(x0, 1490, 360, 505, 3); xs.forEach((x, j) => s += T(x, 1530, 'ABCD'[j], { a: 'middle', s: 25, b: 1 })); Y1.forEach((y, r) => { s += T(xs[0] - 26, y + 11, b * 10 + r + 1, { a: 'end', s: 32, b: 1 }); xs.forEach(x => s += O(x, y)); }); });
    /* Phần II */
    s += T(415, 2048, 'PHẦN II', { b: 1, s: 36 });
    X2.forEach((xs, c) => { const trai = c % 2 === 0, x0 = trai ? xs[0] - 72 : (X2[c - 1][1] + xs[0]) / 2; if (trai) { const x9 = X2[c + 1][1] + 38, g = (xs[1] + X2[c + 1][0]) / 2; s += HV(x0, 2065, x9 - x0, 298, 3) + L(g, 2065, g, 2363, 3); Y2.forEach((y, i) => s += T(xs[0] - 28, y + 10, 'abcd'[i] + ')', { a: 'end', s: 30, b: 1 })); }
      s += T((xs[0] + xs[1]) / 2, 2108, 'Câu ' + (c + 1), { a: 'middle', s: 29, b: 1 }) + T(xs[0], 2150, 'Đúng', { a: 'middle', s: 27, b: 1 }) + T(xs[1], 2150, 'Sai', { a: 'middle', s: 27, b: 1 }); Y2.forEach(y => xs.forEach(x => s += O(x, y))); });
    /* Phần III */
    s += T(415, 2422, 'PHẦN III', { b: 1, s: 36 });
    const X = X3(loai), n = X.length, w = n === 6 ? 269.7 : B8; s += HV(415, 2443, 1619, 676, 3); for (let i = 1; i < n; i++) s += L(417 + w * i, 2443, 417 + w * i, 3119, 3);
    X.forEach((xs, c) => { const bw = n === 6 ? 52 : 41; s += T((xs[0] + xs[3]) / 2, 2486, 'Câu ' + (c + 1), { a: 'middle', s: 29, b: 1 }); xs.forEach(x => s += HV(x - bw / 2, 2502, bw, 46, 2.5)); const lx = xs[0] - 24;
      s += T(lx, YAM + 9, '–', { a: 'end', s: 32, b: 1 }) + T(lx, YPH + 7, ',', { a: 'end', s: 38, b: 1 }) + O(xs[0], YAM) + O(xs[1], YPH) + O(xs[2], YPH); Y3.forEach((y, d) => { s += T(lx, y + 10, d, { a: 'end', s: 30, b: 1 }); xs.forEach(x => s += O(x, y)); }); });
    LON.forEach(([x, y]) => s += V(x, y, 52)); NHO.concat(NHO3[+loai === 6 ? 6 : 8]).forEach(([x, y]) => s += V(x, y, 26));
    s += T(1223, 3290, 'Dùng bút chì tô kín ô tròn, mỗi câu chỉ tô một ô. Tẩy sạch khi sửa. Không tô, vẽ hay gấp ở các ô vuông đen.', { a: 'middle', s: 32, i: 1 }) + T(1223, 3336, 'Phần III: tô từ trái sang phải, bỏ trống các cột thừa. Ví dụ –1,5 tô lần lượt: –  1  ,  5', { a: 'middle', s: 32, i: 1 });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2480 3508" font-family="'Times New Roman',Times,serif" fill="#000"><rect width="2480" height="3508" fill="#fff"/><g transform="translate(18 50)">${s}</g></svg>`;
  }

  /* PHIẾU "BÀI KIỂM TRA" 6 câu trả lời ngắn, khổ A4. Phần tô giữ đúng cỡ thật của tờ gốc (300 điểm/inch):
     A, B đổi toạ độ tờ gốc sang A4; U, W đổi toạ độ chuẩn (dùng khi đọc) sang A4. */
  function svgBKT(tt, hs) {
    const K = 1938 / 1792, A = x => +(x - 1861.5).toFixed(1), B = y => +(y + 313.5).toFixed(1), U = x => +(271 + (x - 326.5) * K).toFixed(1), W = y => +(545 + (y - 580.5) * K).toFixed(1);
    const e = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 38}"${o.n ? '' : ' font-weight="700"'}${o.a ? ` text-anchor="${o.a}"` : ''}>${e(t)}</text>`, M = { a: 'middle' };
    const HV = (x, y, w, h, sw = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#000" stroke-width="${sw}"/>`;
    const L = (x1, y1, x2, y2, sw = 3) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#000" stroke-width="${sw}"/>`;
    const O = (x, y, to) => `<circle cx="${U(x)}" cy="${W(y)}" r="18" fill="${to ? '#000' : 'none'}" stroke="#000" stroke-width="2"/>`;
    const V = (x, y, c) => `<rect x="${U(x) - c / 2}" y="${W(y) - c / 2}" width="${c}" height="${c}" fill="#000"/>`;
    const dot = (x1, x2, y) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#333" stroke-width="2.5" stroke-dasharray="2.5 7"/>`;
    const muc = (x, y, nhan, x1, x2, v) => T(x, y, nhan) + (v ? T(x1 + 6, y, v, { n: 1 }) : dot(x1, x2, y + 3));
    let s = '';
    /* phần rọc phách */
    s += HV(110, 66, 2260, 384) + L(1470, 66, 1470, 450) + L(1930, 66, 1930, 450) + L(1470, 258, 1930, 258);
    s += T(134, 116, tt.hoiDong || 'TRƯỜNG: ………………………………') + T(1450, 116, tt.ki || 'KIỂM TRA ĐỊNH KỲ', { a: 'end' });
    s += muc(134, 186, 'Họ và tên thí sinh:', 465, 1450, hs && hs.name) + muc(134, 252, 'Số báo danh:', 360, 790, hs && hs.sbd) + muc(820, 252, 'Lớp:', 905, 1450, hs && hs.lop);
    s += muc(134, 318, 'Ngày sinh:', 325, 790) + muc(820, 318, 'Nơi sinh:', 985, 1450) + muc(134, 384, 'Ngày thi:', 300, 790, tt.ngay) + muc(820, 384, 'Phòng số:', 995, 1450, tt.phong);
    s += T(134, 434, 'Tô 3 chữ số cuối của số báo danh và 3 chữ số mã đề. Không viết, vẽ vào các ô vuông đen.', { n: 1, s: 30 });
    s += T(1700, 108, 'Giám thị số 1', M) + T(1700, 300, 'Giám thị số 2', M) + T(2150, 108, 'Số phách', M) + T(2150, 146, '(Do Chủ tịch Hội đồng chấm ghi)', { a: 'middle', n: 1, s: 28 });
    s += `<line x1="110" y1="484" x2="2370" y2="484" stroke="#000" stroke-width="3" stroke-dasharray="40 18"/>`;
    /* khung điểm */
    s += T(A(2280), B(400), 'BÀI KIỂM TRA MÔN:', { s: 57 }) + (tt.mon ? T(A(2925), B(400), tt.mon, { s: 54 }) : dot(A(2915), A(3462), B(400)));
    s += HV(A(2585), B(470), 573, 136) + T(A(2612), B(560), 'Số phách', { s: 47 });
    s += HV(A(2247), B(643), 1206, 434, 6) + L(A(2247), B(749), A(3453), B(749), 4) + L(A(2247), B(856), A(2895), B(856), 4) + L(A(2895), B(643), A(2895), B(1077), 5) + L(A(2515), B(749), A(2515), B(1077), 4);
    s += T(A(2571), B(713), 'Điểm bài thi', { a: 'middle', s: 43 }) + T(A(3174), B(713), 'Họ, tên và chữ ký', { a: 'middle', s: 43 }) + T(A(2381), B(819), 'Bằng số', { a: 'middle', s: 43 }) + T(A(2705), B(819), 'Bằng chữ', { a: 'middle', s: 43 });
    s += T(A(2917), B(819), '- Giám khảo số 1:', { s: 43 }) + dot(A(2919), A(3428), B(888)) + T(A(2917), B(968), '- Giám khảo số 2:', { s: 43 }) + dot(A(2919), A(3428), B(1036));
    /* số báo danh 6 cột (dùng 3 cột cuối), mã đề */
    s += T(A(3714), B(328), 'Số báo danh', { a: 'middle', n: 1 }) + T(A(3965), B(328), 'Mã đề thi', { a: 'middle', n: 1 });
    const so = hs ? String(hs.so || '') : '', cot = (xs, x0) => { let r = HV(x0, B(341), 252, 61, 2) + HV(x0 * 1, B(415), xs.length * 42, 609, 2); for (let i = 1; i < xs.length; i++) r += L(x0 + 42 * i, B(341), x0 + 42 * i, B(402), 2) + L(x0 + 42 * i, B(415), x0 + 42 * i, B(1024), 2); for (let i = 1; i < 10; i++) r += L(x0, B(415 + 60.9 * i), x0 + xs.length * 42, B(415 + 60.9 * i), 2); return r.replace('width="252"', `width="${xs.length * 42}"`); };
    s += cot(XT.concat(XS), A(3598)) + cot(XD, A(3913));
    Y0.forEach((y, d) => { XT.forEach(x => s += O(x, y)); XS.forEach((x, i) => s += O(x, y, so[i] === String(d))); XD.forEach(x => s += O(x, y)); [3565, 4068].forEach(x => s += `<circle cx="${A(x)}" cy="${W(y)}" r="18" fill="none" stroke="#000" stroke-width="2"/>` + T(A(x), W(y) + 12, d, { a: 'middle', s: 34 })); });
    s += `<path d="M${A(3600)} ${B(343)}L${A(3722)} ${B(1022)}M${A(3722)} ${B(343)}L${A(3600)} ${B(1022)}" stroke="#999" stroke-width="3" fill="none"/>`; // 3 cột đầu không dùng
    if (so) XS.forEach((x, i) => s += T(U(x), B(386), so[i], { a: 'middle', s: 40 }));
    /* phần I */
    s += T(A(2225), B(1194), 'PHẦN I');
    X1.forEach((xs, b) => { s += HV(A([2224, 2680, 3137, 3594][b]), B(1217), 390, 547); xs.forEach((x, j) => s += T(U(x), B(1256), 'ABCD'[j], { a: 'middle', s: 26 })); Y1.forEach((y, r) => { s += T(U(xs[0]) - 32, W(y) + 12, b * 10 + r + 1, { a: 'end', s: 35 }); xs.forEach(x => s += O(x, y)); }); });
    /* phần II */
    s += T(A(2228), B(1818), 'PHẦN II');
    [2224, 2680, 3138, 3594].forEach((x, b) => { s += HV(A(x), B(1837), 390, 322) + L(A(x) + 216, B(1837), A(x) + 216, B(2159)); [0, 1].forEach(j => { const xs = X2[b * 2 + j], m = (U(xs[0]) + U(xs[1])) / 2; s += T(m, B(1883), 'Câu ' + (b * 2 + j + 1), { a: 'middle', s: 34 }) + T(U(xs[0]) + (j ? 14 : 12), B(1926), 'Đúng', { a: 'middle', s: 33 }) + T(U(xs[1]) + 1, B(1926), 'Sai', { a: 'middle', s: 33 }); Y2.forEach((y, i) => { if (!j) s += T(U(xs[0]) - 38, W(y) + 11, 'abcd'[i] + ',', { a: 'end', s: 34 }); s += O(xs[0], y) + O(xs[1], y); }); }); });
    /* phần III */
    s += T(A(2228), B(2216), 'PHẦN III') + HV(A(2226), B(2246), 1749, 728);
    X36.forEach((xs, c) => { const x0 = A(2226 + 291.5 * c), h = A([2269, 2560, 2851, 3147, 3435, 3727][c]); if (c) s += L(x0, B(2246), x0, B(2974), 4); s += T(h + 2, B(2296), 'Câu ' + (c + 1), { s: 34 }) + HV(h, B(2312), 232, 49); [58, 116, 174].forEach(d => s += L(h + d, B(2312), h + d, B(2361)));
      const nx = x0 + 20; s += T(nx, W(YAM) + 12, '–', { a: 'middle', s: 36 }) + O(xs[0], YAM) + T(nx, W(YPH) + 8, ',', { a: 'middle', s: 44 }) + O(xs[1], YPH) + O(xs[2], YPH); Y3.forEach((y, d) => { s += T(nx, W(y) + 12, d, { a: 'middle', s: 34 }); xs.forEach(x => s += O(x, y)); }); });
    LON.forEach(([x, y]) => s += V(x, y, 56)); NHO.concat(NHO3[6]).forEach(([x, y]) => s += V(x, y, 28));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2480 3508" font-family="'Times New Roman',Times,serif" fill="#000"><rect width="2480" height="3508" fill="#fff"/>${s}</svg>`;
  }

  /* ---------- TÌM Ô VUÔNG ĐEN ---------- */
  /* làm mịn ảnh (trung bình ô vuông cạnh 2r+1): ô định vị trên tờ photo in nhạt là các chấm xám li ti, làm mịn thì liền lại thành ô đặc */
  function min(g, W, H, r) {
    const t = new Float32Array(W * H), o = new Uint8Array(W * H), n = 2 * r + 1;
    for (let y = 0; y < H; y++) { let s = 0; const k = y * W; for (let x = -r; x <= r; x++) s += g[k + Math.max(0, Math.min(W - 1, x))]; for (let x = 0; x < W; x++) { t[k + x] = s; s += g[k + Math.min(W - 1, x + r + 1)] - g[k + Math.max(0, x - r)]; } }
    for (let x = 0; x < W; x++) { let s = 0; for (let y = -r; y <= r; y++) s += t[Math.max(0, Math.min(H - 1, y)) * W + x]; for (let y = 0; y < H; y++) { o[y * W + x] = s / (n * n); s += t[Math.min(H - 1, y + r + 1) * W + x] - t[Math.max(0, y - r) * W + x]; } }
    return o;
  }
  /* độ sáng nền giấy quanh từng điểm: chia khối, lấy mức sáng cao của khối và các khối kề (mép bàn tối, bóng tối không kéo nền xuống); trả về ảnh nhị phân */
  function nenGiay(g, W, H, ng) {
    const K = Math.max(8, Math.round(Math.max(W, H) / 60)), cw = Math.ceil(W / K), ch = Math.ceil(H / K), a = new Float32Array(cw * ch), b = new Float32Array(cw * ch), h = new Int32Array(256), bin = new Uint8Array(W * H);
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { h.fill(0); let n = 0; for (let y = j * K; y < Math.min(H, j * K + K); y++) for (let x = i * K; x < Math.min(W, i * K + K); x++) { h[g[y * W + x]]++; n++; } let q = n * .25, v = 255; while (v > 0 && (q -= h[v]) > 0) v--; a[j * cw + i] = v; }
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { let m = 0; for (let y = Math.max(0, j - 1); y <= Math.min(ch - 1, j + 1); y++) for (let x = Math.max(0, i - 1); x <= Math.min(cw - 1, i + 1); x++) m = Math.max(m, a[y * cw + x]); b[j * cw + i] = m; }
    for (let y = 0; y < H; y++) { const fy = Math.max(0, Math.min(ch - 1, (y + .5) / K - .5)), j = Math.min(ch - 1, fy | 0), j1 = Math.min(ch - 1, j + 1), v = fy - j;
      for (let x = 0; x < W; x++) { const fx = Math.max(0, Math.min(cw - 1, (x + .5) / K - .5)), i = Math.min(cw - 1, fx | 0), i1 = Math.min(cw - 1, i + 1), u = fx - i; if (g[y * W + x] < ng * ((b[j * cw + i] * (1 - u) + b[j * cw + i1] * u) * (1 - v) + (b[j1 * cw + i] * (1 - u) + b[j1 * cw + i1] * u) * v)) bin[y * W + x] = 1; } }
    return bin;
  }
  /* các mức dò ô định vị: [độ mịn (phần của cạnh ảnh), ngưỡng so với nền]. Phiếu in đậm nhận ngay ở mức đầu; phiếu photo nhạt cần mức sau */
  const MUC = [[0, .72], [.0024, .81], [.0014, .77], [.0034, .84], [.0024, .74], [.0014, .7]]; let mucCu = 0, luot = 0;
  function oVuong(g, W, H, ng = .72, giay = false) {
    let bin; if (giay) bin = nenGiay(g, W, H, ng); else {
    const I = new Float64Array((W + 1) * (H + 1));
    for (let y = 0; y < H; y++) { let rs = 0; for (let x = 0; x < W; x++) { rs += g[y * W + x]; I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + rs; } }
    const RR = Math.max(12, Math.round(Math.max(W, H) / 22));
    bin = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) { const y0 = Math.max(0, y - RR), y1 = Math.min(H, y + RR + 1), a = y1 * (W + 1), b = y0 * (W + 1);
      for (let x = 0; x < W; x++) { const x0 = Math.max(0, x - RR), x1 = Math.min(W, x + RR + 1), m = (I[a + x1] - I[b + x1] - I[a + x0] + I[b + x0]) / ((x1 - x0) * (y1 - y0)); if (g[y * W + x] < m * ng) bin[y * W + x] = 1; } }
    }
    const st = new Int32Array(W * H), out = [], mx = Math.max(W, H), nMax = (mx * .045) ** 2;
    for (let p0 = 0; p0 < W * H; p0++) {
      if (bin[p0] !== 1) continue;
      let sp = 0, n = 0, sx = 0, sy = 0, xx = 0, yy = 0, xy = 0; st[sp++] = p0; bin[p0] = 2; const ox = p0 % W, oy = (p0 - ox) / W;
      while (sp) { const p = st[--sp], x = p % W, y = (p - x) / W, dx = x - ox, dy = y - oy; n++; sx += dx; sy += dy; xx += dx * dx; yy += dy * dy; xy += dx * dy;
        if (x > 0 && bin[p - 1] === 1) { bin[p - 1] = 2; st[sp++] = p - 1; } if (x < W - 1 && bin[p + 1] === 1) { bin[p + 1] = 2; st[sp++] = p + 1; }
        if (y > 0 && bin[p - W] === 1) { bin[p - W] = 2; st[sp++] = p - W; } if (y < H - 1 && bin[p + W] === 1) { bin[p + W] = 2; st[sp++] = p + W; } }
      if (n < 16 || n > nMax) continue;
      const cx = sx / n, cy = sy / n, a = xx / n - cx * cx, b = yy / n - cy * cy, c = xy / n - cx * cy, tr = a + b, d = Math.sqrt((a - b) ** 2 + 4 * c * c);
      const dac = tr / n; // hình vuông đặc: 1/6 = 0,167; đặc tròn: 0,159; khung rỗng lớn hơn nhiều
      if (dac < .145 || dac > .205 || (tr - d) / (tr + d) < .38) continue;
      out.push({ x: ox + cx, y: oy + cy, n });
    }
    return out;
  }
  /* phép chiếu phối cảnh: hình chữ nhật 4 góc phiếu → 4 điểm ảnh q (trên-trái, trên-phải, dưới-phải, dưới-trái) */
  function chieu(q) {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, den = dx1 * dy2 - dx2 * dy1;
    if (Math.abs(den) < 1e-9) return null;
    const gg = (dx3 * dy2 - dx2 * dy3) / den, h = (dx1 * dy3 - dx3 * dy1) / den, a = x1 - x0 + gg * x1, b = x3 - x0 + h * x3, d = y1 - y0 + gg * y1, e = y3 - y0 + h * y3;
    const ax = LON[0][0], ay = LON[0][1], w = LON[1][0] - ax, hh = LON[2][1] - ay;
    return (X, Y) => { const u = (X - ax) / w, v = (Y - ay) / hh, z = gg * u + h * v + 1; return [(a * u + b * v + x0) / z, (d * u + e * v + y0) / z]; };
  }
  function timPhieu(g, W, H, nhanh) {
    let loi = { loi: 'xa' }; const N = MUC.length, T = nhanh ? [mucCu, 0, 1, 1 + (luot = (luot + 1) % (N - 1))] : [mucCu, ...MUC.keys()], gom = [];
    for (const i of new Set(T)) { const [m, ng] = MUC[i], t = timMuc(oVuong(m ? min(g, W, H, Math.max(1, Math.round(Math.max(W, H) * m))) : g, W, H, ng, !!m), W, H); if (!t.loi) { mucCu = i; return t; } if (t.loi === 'goc') loi = t; gom.push(t.V); }
    /* mỗi mức thấy vài ô: gộp lại rồi tìm lần nữa */
    const V = []; gom.flat().sort((a, b) => b.n - a.n).forEach(v => { if (!V.some(u => (u.x - v.x) ** 2 + (u.y - v.y) ** 2 < Math.max(9, u.n * .5))) V.push(v); }); const t = timMuc(V, W, H); return t.loi ? loi : t;
  }
  /* phép chiếu P cộng độ lệch nội suy từ các điểm đã khớp M: [x, y, lệch x, lệch y] */
  const lech = (P, M) => (X, Y) => { const p = P(X, Y); let sw = 0, dx = 0, dy = 0; for (const [mx, my, ex, ey] of M) { const w = 1 / ((mx - X) ** 2 + (my - Y) ** 2 + 900) ** 1.25; sw += w; dx += w * ex; dy += w * ey; } return [p[0] + dx / sw, p[1] + dy / sw]; };
  function timMuc(V, W, H) {
    if (V.length < 8) return { loi: 'xa', V };
    const C = V.slice().sort((a, b) => b.n - a.n).slice(0, 18); let best = null;
    const gan = (p, t, nMin) => { let b = null, bd = t * t; for (const v of V) { if (v.n < nMin) continue; const d = (v.x - p[0]) ** 2 + (v.y - p[1]) ** 2; if (d < bd) { bd = d; b = v; } } return b; };
    const N = C.length, toi = W * H * .1;
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) for (let k = j + 1; k < N; k++) for (let l = k + 1; l < N; l++) {
      const Q = [C[i], C[j], C[k], C[l]], ns = Q.map(q => q.n); if (Math.max(...ns) > 4 * Math.min(...ns)) continue;
      const cx = (Q[0].x + Q[1].x + Q[2].x + Q[3].x) / 4, cy = (Q[0].y + Q[1].y + Q[2].y + Q[3].y) / 4;
      Q.sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx)); // theo chiều kim đồng hồ (trục y hướng xuống)
      let S = 0; for (let t = 0; t < 4; t++) { const a = Q[t], b = Q[(t + 1) % 4]; S += a.x * b.y - b.x * a.y; } if (S / 2 < toi) continue;
      const D = t => Math.hypot(Q[t].x - Q[(t + 1) % 4].x, Q[t].y - Q[(t + 1) % 4].y), e0 = (D(0) + D(2)) / 2, e1 = (D(1) + D(3)) / 2, tl = Math.min(e0, e1) / Math.max(e0, e1);
      if (tl < .48 || tl > .92) continue;
      for (let r = 0; r < 4; r++) {
        const w = r % 2 ? e1 : e0, h = r % 2 ? e0 : e1; if (w > h) continue; // cạnh trên ngắn hơn cạnh bên
        const q = [0, 1, 2, 3].map(t => Q[(t + r) % 4]), P = chieu(q.map(z => [z.x, z.y])); if (!P) continue;
        const tol = h * .016, nm = Math.min(...ns);
        const L = [0, 1, 2, 3].map(t => [LON[t][0], LON[t][1], 0, 0]); for (let t = 4; t < 8; t++) { const p = P(...LON[t]), v = gan(p, h * .034, nm * .45); if (v) L.push([LON[t][0], LON[t][1], v.x - p[0], v.y - p[1]]); } if (L.length < 7) continue;
        const Q2 = lech(P, L); let nho = 0; for (const m of NHO) if (gan(Q2(...m), tol, nm * .06)) nho++;
        const d = (L.length - 4) * 2 + nho; if (nho >= 8 && (!best || d > best.d)) best = { d, P: Q2, h, nm };
      }
    }
    if (!best) return { loi: 'goc', V };
    /* loại phiếu + hiệu chỉnh cong giấy bằng độ lệch của từng ô định vị */
    const dem = l => NHO3[l].filter(m => gan(best.P(...m), best.h * .012, best.nm * .06)).length / NHO3[l].length;
    const d6 = dem(6), d8 = dem(8), loai = d6 > d8 ? 6 : 8; if (Math.max(d6, d8) < .5) return { loi: 'goc', V };
    const M = []; LON.concat(NHO, NHO3[loai]).forEach((m, i) => { const p = best.P(...m), v = gan(p, best.h * .016, best.nm * (i < 8 ? .4 : .06)); if (v) M.push([m[0], m[1], v.x - p[0], v.y - p[1]]); });
    /* ô nào lệch hẳn so với các ô định vị xung quanh là nhận nhầm: bỏ (nhận nhầm một ô có thể làm lệch cả hàng) */
    for (;;) { let x = -1, d = best.h * .0075; M.forEach((m, i) => { if (M.length < 9) return; const p = best.P(m[0], m[1]), q = lech(best.P, M.filter((_, j) => j !== i))(m[0], m[1]), e = Math.hypot(q[0] - p[0] - m[2], q[1] - p[1] - m[3]); if (e > d) { d = e; x = i; } }); if (x < 0) break; M.splice(x, 1); }
    const con = y => M.filter(m => NHO3[loai].some(n => n[0] === m[0] && n[1] === m[1]) && (y ? m[1] > 3000 : m[1] < 3000)).length; if (con(true) < 3 || con(false) < 2) return { loi: 'goc', V };
    const F = lech(best.P, M);
    return { loai, F, M };
  }
  /* ---------- ĐỌC MỘT PHIẾU TRONG ẢNH XÁM ---------- */
  function doc(g, W, H, nhanh) {
    const t = timPhieu(g, W, H, nhanh); if (t.loi) return t;
    const lay = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); if (xi < 0 || yi < 0 || xi >= W - 1 || yi >= H - 1) return -1; const fx = x - xi, fy = y - yi, p = yi * W + xi; return (g[p] * (1 - fx) + g[p + 1] * fx) * (1 - fy) + (g[p + W] * (1 - fx) + g[p + W + 1] * fx) * fy; };
    const DIA = []; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (i * i + j * j <= 10) DIA.push([i * 3.5, j * 3.5]); const SAT = [[-13, -22], [13, -22], [-13, 22], [13, 22]];
    const G = NG[t.loai], B = [];
    /* căn từng cụm ô: dịch nhẹ (tối đa khoảng 1/3 hàng) sao cho vòng tròn in trên giấy trùng vị trí đọc; giấy cong, nhăn vẫn đúng tâm ô */
    const CUM = new Map(); for (const n of G) n.o.forEach(o => { const k = n.k + (n.k === 'I' ? (n.c / 5 | 0) : n.k === 'II' ? n.c : n.k === 'III' ? n.c + (o[2] > 2870 ? 'd' : 't') : o[2] > 1031 ? 'd' : 't'); o[3] = k; if (!CUM.has(k)) CUM.set(k, []); CUM.get(k).push(o); });
    const VT = Array.from({ length: 12 }, (_, i) => [Math.cos(i * Math.PI / 6), Math.sin(i * Math.PI / 6)]), DICH = {};
    for (const [k, L] of CUM) { const E = L.map(o => { const c = t.F(o[1], o[2]), a = t.F(o[1] + 20, o[2]), b = t.F(o[1], o[2] + 20); return [c, (a[0] - c[0]) / 20, (a[1] - c[1]) / 20, (b[0] - c[0]) / 20, (b[1] - c[1]) / 20]; });
      const diem = (dx, dy) => { let q = 0; for (const [c, ax, ay, bx, by] of E) { let v = 0, r = 0; for (const [i, j] of VT) { const X = dx + i * 16.2, Y = dy + j * 16.2, U = dx + i * 22, W1 = dy + j * 22; v += lay(c[0] + ax * X + bx * Y, c[1] + ay * X + by * Y); r += lay(c[0] + ax * U + bx * W1, c[1] + ay * U + by * W1); } q += Math.min(60 * 12, r - v); } return q - (dx * dx + dy * dy) * E.length * .15; };
      let bx = 0, by = 0, bd = diem(0, 0); for (const b of [5, 2.5]) { const x0 = bx, y0 = by, n = b === 5 ? 3 : 1; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (i || j) { const d = diem(x0 + i * b, y0 + j * b); if (d > bd) { bd = d; bx = x0 + i * b; by = y0 + j * b; } } } DICH[k] = [bx, by]; }
    const mau = (X, Y, k) => { if (k) { X += DICH[k][0]; Y += DICH[k][1]; } const c = t.F(X, Y), ux = t.F(X + 20, Y), uy = t.F(X, Y + 20), ax = (ux[0] - c[0]) / 20, ay = (ux[1] - c[1]) / 20, bx = (uy[0] - c[0]) / 20, by = (uy[1] - c[1]) / 20;
      let s = 0; for (const [i, j] of DIA) { const v = lay(c[0] + ax * i + bx * j, c[1] + ay * i + by * j); if (v < 0) return null; s += v; } 
      /* nền giấy ngay sát ô (4 hướng chéo, tránh đường kẻ và ô bên cạnh) – nhờ vậy bóng tay, bóng điện thoại không làm nhầm */
      const nn = []; for (const [i, j] of SAT) { let q = 0; for (const e of [-2.5, 0, 2.5]) q += lay(c[0] + ax * (i + e) + bx * j, c[1] + ay * (i + e) + by * j); nn.push(q / 3); } nn.sort((p, q) => q - p);
      return { v: s / DIA.length, w: (nn[0] + nn[1] + nn[2]) / 3 }; };
    for (const n of G) for (const o of n.o) { const m = mau(o[1], o[2], o[3]); if (!m) return { loi: 'goc' }; B.push(m); }
    /* GẠCH CHÉO: nét gạch thò ra ngoài ô tròn theo đường chéo. Đo vành ngoài ô ở 4 góc, trừ đi mức thường gặp của các ô cùng cột (đường kẻ, chữ in) */
    const GOC = [45, 135, 225, 315].map(a => [22.5, 27].map(r => [-15, -10, -5, 0, 5, 10, 15].map(e => [r * Math.cos((a + e) * Math.PI / 180), r * Math.sin((a + e) * Math.PI / 180)]))), XX = []; { let i = 0; for (const n of G) n.o.forEach((o, j) => { const b = B[i++], X = o[1] + DICH[o[3]][0], Y = o[2] + DICH[o[3]][1], c = t.F(X, Y), ux = t.F(X + 20, Y), uy = t.F(X, Y + 20), ax = (ux[0] - c[0]) / 20, ay = (ux[1] - c[1]) / 20, bx = (uy[0] - c[0]) / 20, by = (uy[1] - c[1]) / 20;
      const v = GOC.map(V => Math.min(...V.map(C => { const D1 = C.map(([p, q]) => (b.w - lay(c[0] + ax * p + bx * q, c[1] + ay * p + by * q)) / Math.max(20, b.w)).sort((p, q) => q - p); return D1[5] > D1[0] * .6 ? 0 : D1[0]; }))); XX.push([n.k + (n.k === 'I' || n.k === 'II' ? j : n.i), v]); }); }
    const NEN = new Map(); XX.forEach(([k, v]) => { if (!NEN.has(k)) NEN.set(k, [[], [], [], []]); v.forEach((q, a) => NEN.get(k)[a].push(q)); }); NEN.forEach(m => m.forEach((a, i) => { a.sort((p, q) => p - q); m[i] = a[a.length >> 1]; }));
    const gx = XX.map(([k, v]) => { const m = NEN.get(k), q = v.map((x, a) => x - m[a]); return Math.max(Math.min(q[0], q[2]), Math.min(q[1], q[3])); });
    const den = LON.concat(NHO).map(([x, y]) => lay(...t.F(x, y))).filter(v => v >= 0).sort((a, b) => a - b), D = den[den.length >> 1];
    const W0 = B.map(b => b.w).sort((a, b) => a - b)[B.length >> 1]; let z = 0; const tuong = [], dam = b => Math.max(0, Math.min(1, (b.w - b.v) / Math.max(20, b.w - Math.max(0, D * b.w / W0))));
    for (const b of B) { const dl = Math.max(0, D * b.w / W0); tuong.push(b.w - dl); b.f = dam(b); b.l = (b.v - b.w) / Math.max(20, b.w - dl); }
    tuong.sort((a, b) => a - b); if (tuong[tuong.length >> 1] < 38) return { loi: 'toi' };
    const f = B.map(b => b.f), r = ketLuan(f, B.map(b => b.l), t.loai, gx);
    /* phiếu 6 cột số báo danh: 3 cột cuối để trống hết mà 3 cột đầu tô rõ → học sinh tô nhầm bên trái, vẫn nhận */
    if (t.loai === 6 && r.S.every(x => !x)) { const T3 = XT.map(x => { const v = Y0.map((y, d) => { const m = mau(x, y); return [String(d), m ? dam(m) : 1]; }).sort((a, b) => b[1] - a[1]); return v[0][1] >= .55 && v[1][1] < .3 ? v[0][0] : ''; }); if (T3.every(Boolean)) { r.S = T3; r.mo.push('S'); } }
    return Object.assign(chuoi(r), { F: t.F, f, l: B.map(b => b.l), gx, T3: r.S });
  }
  const chuoi = r => Object.assign(r, { sbd: r.S.map(x => x || '_').join(''), de: r.D.map(x => x || '_').join(''), II: r.II.map(a => a.map(x => x || '_').join('')), III: r.III.map(a => { const s = a.map(x => x || '_').join('').replace(/_+$/, ''); return s; }) });
  /* Từ độ đậm từng ô → câu trả lời. Chì bóng, lóa làm ô nhạt đi nhưng vẫn nổi hơn hẳn các ô trống cùng cột: nhận và ghi vào "mo" để nhắc xem lại.
     Ô sáng hơn cả giấy (chì phản quang) trong một cột chưa có ô nào: ghi vào "loa". */
  function ketLuan(f, l, loai, gx) {
    const TO = .4, MO = .2, NHE = .11, r = { loai, S: ['', '', ''], D: ['', '', ''], I: Array(40).fill(''), II: Array.from({ length: 8 }, () => ['', '', '', '']), III: Array.from({ length: loai }, () => ['', '', '', '']), mo: [], nhat: [], loa: [], tay: [], hai: [], gach: [] }; let z = 0;
    /* CH: độ đậm thường gặp của nét tô trên chính tờ này. Tẩy rồi tô lại: ô cũ mờ hơn hẳn ô mới → lấy ô đậm, ghi vào "tay" [câu, ô lấy, ô bỏ] */
    const D = []; for (const n of NG[loai]) { let m = 0; n.o.forEach(() => m = Math.max(m, f[z++])); if (m >= TO) D.push(m); } z = 0; D.sort((a, b) => a - b); const CH = D.length > 4 ? D[D.length >> 1] : .8;
    for (const n of NG[loai]) {
      const z0 = z, v0 = n.o.map((o, i) => [o[0], f[z0 + i], gx ? gx[z0 + i] : 0]).sort((a, b) => b[1] - a[1]); z += n.o.length;
      /* ô gạch chéo là ô bỏ: có ô khác đã tô thì lấy ô đó; chỉ có một ô vừa tô vừa gạch thì coi như chưa trả lời */
      const cheo = v0.filter(t => t[2] >= .16 && t[1] >= MO), con = v0.filter(t => !cheo.includes(t)), boX = cheo.length && (con[0] && con[0][1] >= TO || n.k !== 'S' && n.k !== 'D' && cheo.some(t => t[1] >= .55 && t[2] >= .25)) ? cheo : [], v = boX.length ? con.concat([['', 0]], [['', 0]]) : v0, a = v[0], b = v[1]; let kq = '';
      const ma = n.k + (n.c == null ? '' : n.c + 1) + (n.k === 'II' ? 'abcd'[n.i] : ''), ghi = m => { if (!m.includes(ma)) m.push(ma); };
      if (a[1] >= MO) { /* có ô đậm hơn rõ: lấy ô đậm, bỏ ô mờ. Chỉ khi hai ô đậm gần như nhau mới là tô 2 đáp án */ const mo2 = a[1] - b[1] >= .12 && (b[1] < a[1] * .82 || (a[1] >= CH * .8 && b[1] < CH * .7)); if (b[1] >= .3 && !mo2) { kq = '*'; r.hai.push([ptMaO(n), v.filter(t => t[1] >= .3).map(t => t[0]).join('')]); } else { kq = a[0]; if (a[1] < TO) ghi(b[1] < a[1] * .6 ? r.nhat : r.mo); else if (b[1] >= .16) r.tay.push([ma, a[0], b[0], b[1] > a[1] * .68 ? 1 : 0]); } }
      else if (a[1] >= NHE && b[1] < a[1] * .4) { kq = a[0]; ghi(r.mo); }
      else if (n.o.filter((_, i) => l[z0 + i] > .1).length === 1) ghi(r.loa);
      if (boX.length) r.gach.push([ma, kq === '*' ? '2 ô' : kq, boX.map(t => t[0]).join('')]);
      if (n.k === 'S' || n.k === 'D') r[n.k][n.i] = kq; else if (n.k === 'I') r.I[n.c] = kq; else r[n.k][n.c][n.i] = kq;
    }
    return r;
  }
  /* Gộp các khung hình liên tiếp của cùng một phiếu: chỗ lóa đổi theo góc máy nên khung này mất thì khung khác thấy.
     Lấy độ đậm lớn thứ nhì của từng ô để một khung nhiễu không làm sai. */
  function gop(K) {
    const N = K.length, k = K[N - 1]; if (N < 2) return k;
    const top2 = (m, i) => { let a = -9, b = -9; for (const x of K) { const v = x[m][i]; if (v > a) { b = a; a = v; } else if (v > b) b = v; } return b; };
    const f = k.f.map((_, i) => top2('f', i)), l = k.l.map((_, i) => top2('l', i)), gx = k.gx.map((_, i) => top2('gx', i)), r = ketLuan(f, l, k.loai, gx);
    if (r.S.every(x => !x)) { r.S = k.T3.slice(); if (r.S.some(Boolean)) r.mo.push('S'); }
    return Object.assign(chuoi(r), { F: k.F, f, l, gx, T3: k.T3 });
  }
  /* Ảnh đã nắn thẳng (để giáo viên xem lại) */
  function nan(src, F, k = .55) {
    const sw = src.width, sh = src.height, s = src.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, sw, sh).data, W = Math.round(2438 * k), H = Math.round(3390 * k), c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), im = x.createImageData(W, H), d = im.data, B = 24;
    for (let by = 0; by < H; by += B) for (let bx = 0; bx < W; bx += B) { const p = [[0, 0], [B, 0], [0, B], [B, B]].map(([i, j]) => F((bx + i) / k, (by + j) / k));
      for (let j = 0; j < B && by + j < H; j++) for (let i = 0; i < B && bx + i < W; i++) { const u = i / B, v = j / B, fx = (p[0][0] * (1 - u) + p[1][0] * u) * (1 - v) + (p[2][0] * (1 - u) + p[3][0] * u) * v, fy = (p[0][1] * (1 - u) + p[1][1] * u) * (1 - v) + (p[2][1] * (1 - u) + p[3][1] * u) * v, X = Math.floor(fx), Y = Math.floor(fy), o = ((by + j) * W + bx + i) * 4;
        if (X >= 0 && Y >= 0 && X < sw - 1 && Y < sh - 1) { const q = (Y * sw + X) * 4, h = q + sw * 4, a = fx - X, b = fy - Y; for (let z = 0; z < 3; z++) d[o + z] = (s[q + z] * (1 - a) + s[q + 4 + z] * a) * (1 - b) + (s[h + z] * (1 - a) + s[h + 4 + z] * a) * b; } /* pha màu 4 điểm kề nhau: nét chữ mịn như ảnh chụp */ else d[o] = d[o + 1] = d[o + 2] = 235; d[o + 3] = 255; } }
    x.putImageData(im, 0, 0); return c;
  }
  function xam(cv) { const d = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, cv.width, cv.height).data, g = new Uint8Array(cv.width * cv.height); for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8; return g; }
  return { svg, doc, gop, nan, xam, NG, X3, LON };
})();

/* =====================================================================
   DỮ LIỆU MỘT BÀI CHẤM PHIẾU
   { id, title, hs: [{ so, sbd, name, lop, truong }], de: { '101': { I: 'ABCD…', II: ['ĐSĐS'], III: ['1,5'] } },
     diem: { n1, t1, n2, tf: [0, 1 ý, 2 ý, 3 ý, 4 ý], n3, t3 }, bai: [{ id, sbd, de, loai, I: [], II: [], III: [], mo: [], sua, t }] }
   ===================================================================== */
/* LOẠI GIẤY: mẫu in và số câu trả lời ngắn máy đọc được trên mẫu đó */
const PT_GIAY = { '8': ['Phiếu Huế Smart 7991 – 8 câu trả lời ngắn', 8], BKT: ['Phiếu BÀI KIỂM TRA – 6 câu trả lời ngắn', 6], '6': ['Phiếu mẫu cũ – 6 câu trả lời ngắn', 6] };
const ptGiay = b => PT_GIAY[b && b.giay] ? b.giay : '8';
/* điện thoại, máy tính bảng (iPad tự xưng là máy Mac nên nhận qua màn hình cảm ứng) */
const ptDiDong = () => /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
/* iPhone chỉ cho phát âm thanh sau khi người dùng chạm màn hình: mở sẵn đường tiếng ở mỗi lần chạm */
let PT_AC = null; const ptMoTieng = () => { try { PT_AC = PT_AC || new (window.AudioContext || window.webkitAudioContext)(); if (PT_AC.state !== 'running') PT_AC.resume(); } catch (_) {} };
['touchend', 'click'].forEach(k => document.addEventListener(k, ptMoTieng, true));
/* GIỌNG NÓI khi quét: "Next" – xong, đưa phiếu tiếp theo · "Again" – chưa được, làm lại. Máy không có giọng đọc thì phát tiếng chuông thay */
let PT_TAT = !!store.get('HTAI_ptTatTieng', false); /* giáo viên tắt tiếng khi quét phiếu; nhớ cho lần sau */
let PT_MOI = false; const ptNoi = (chu, thay) => { if (PT_TAT) return; try { const S = window.speechSynthesis; if (!S) return thay(); const u = new SpeechSynthesisUtterance(chu); let da = false; u.lang = 'en-US'; const g = S.getVoices().find(v => /^en[-_]US/i.test(v.lang)) || S.getVoices().find(v => /^en/i.test(v.lang)); if (g) u.voice = g; u.rate = 1; u.volume = 1; u.onstart = () => da = true; S.cancel(); S.speak(u); ptNoi.u = u; setTimeout(() => { if (!da) { S.cancel(); thay(); } }, 900); } catch (_) { thay(); } };
['touchend', 'click'].forEach(k => document.addEventListener(k, () => { if (PT_MOI) return; PT_MOI = true; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (_) {} }, true)); /* iPhone chỉ cho nói sau lần chạm đầu */
const LS_PHIEU = 'HTAI_THCS_phieuTo';
const PT = {
  all: () => store.get(LS_PHIEU, []),
  get: id => PT.all().find(x => x.id === id) || null,
  /* cau: lúc sửa tên, đáp án, điểm, danh sách; u: lúc sửa từng phiếu; xoa: phiếu đã bỏ – để gộp đúng giữa máy tính và điện thoại */
  put(b) { const cu = PT.get(b.id), nay = Date.now(), cfg = x => JSON.stringify([x.title, x.de, x.diem, x.hs, x.giay]); if (!cu || cfg(cu) !== cfg(b)) b.cau = nay;
    const M = new Map(((cu || {}).bai || []).map(x => [x.id, JSON.stringify(x)])); b.bai.forEach(x => { if (M.get(x.id) !== JSON.stringify(x)) x.u = nay; M.delete(x.id); }); /* phiếu bỏ đi vào thùng rác của bài, không mất */ if (M.size) b.rac = [...(b.rac || []).filter(x => !M.has(x.id)), ...[...M.values()].map(t => Object.assign(JSON.parse(t), { bo: nay, u: nay, nguoi: typeof CITY !== 'undefined' && CITY.U ? (CITY.PROF && CITY.PROF.name) || CITY.U.email || '' : '' }))].slice(-500);
    PT.ghi(b); if (b.bai.length || (b.xoa || []).length || (b.rac || []).length || b.hs.length || Object.keys(b.de).length) PTM.hen(b.id, b.bai.length ? 5000 : 1500) /* khai báo xong trên máy tính là điện thoại thấy ngay */; return b; },
  ghi(b) { b.upd = new Date().toISOString(); const L = PT.all().filter(x => x.id !== b.id); L.unshift(b); store.set(LS_PHIEU, L.slice(0, 80)); return b; },
  del(id) { const b = PT.get(id); store.set(LS_PHIEU, PT.all().filter(x => x.id !== id)); if (b) b.bai.forEach(x => PT.anhXoa(x.id)); },
  /* ảnh phiếu: lưu trong bộ nhớ trình duyệt của máy này (IndexedDB) */
  _db: null,
  db() { return PT._db || (PT._db = new Promise(r => { try { const q = indexedDB.open('HTAI_phieu', 1); q.onupgradeneeded = () => q.result.createObjectStore('anh'); q.onsuccess = () => r(q.result); q.onerror = () => r(null); } catch (_) { r(null); } })); },
  async anhLuu(id, blob) { const d = await PT.db(); if (!d) return; try { d.transaction('anh', 'readwrite').objectStore('anh').put(blob, id); } catch (_) {} },
  async anhLay(id) { const d = await PT.db(); if (!d) return null; return new Promise(r => { try { const q = d.transaction('anh').objectStore('anh').get(id); q.onsuccess = () => r(q.result || null); q.onerror = () => r(null); } catch (_) { r(null); } }); },
  /* bỏ phiếu: ảnh giữ thêm 30 ngày để khôi phục được, sau đó mới xoá thật */
  anhXoa(id) { const C = store.get(LS_PHIEU + '_anhCho', {}); C[id] = Date.now(); store.set(LS_PHIEU + '_anhCho', C); },
  async donAnh() { const C = store.get(LS_PHIEU + '_anhCho', {}), co = new Set(PT.all().flatMap(b => b.bai.map(x => x.id))); let doi = false; for (const id of Object.keys(C)) { if (co.has(id)) { delete C[id]; doi = true; } else if (Date.now() - C[id] > 30 * 864e5) { await PT.anhBo(id); delete C[id]; doi = true; } } if (doi) store.set(LS_PHIEU + '_anhCho', C); },
  async anhBo(id) { const d = await PT.db(); if (!d) return; try { d.transaction('anh', 'readwrite').objectStore('anh').delete(id); d.transaction('anh', 'readwrite').objectStore('anh').delete('T:' + id); } catch (_) {} }
};
/* =====================================================================
   ĐỒNG BỘ: phiếu quét ở điện thoại tự lên máy chủ của trường, máy tính mở cùng bài là thấy (không gửi ảnh phiếu).
   Tài liệu live/PT_<mã bài>; ghi có điều kiện nên nhiều máy quét cùng lúc không đè nhau. Giáo viên cùng trường xem, tải được; chỉ người tạo sửa.
   ===================================================================== */
const PTM = {
  tt: {}, _h: {}, _dang: {}, ve: null,
  on: () => typeof CITY !== 'undefined' && CITY.on() && !!(CITY.U || CITY.load()),
  truong: b => b.truongId || lopThe.sid() || PTM.timTruong((b.hs.find(h => h.truong) || {}).truong) || TSTD,
  timTruong(ten) { try { const S = (CITY._c.schools && CITY._c.schools.v) || [], x = ten && S.find(s => norm(s.name) === norm(ten)); return x ? x._id : ''; } catch (_) { return ''; } },
  hen(id, ms = 5000) { if (!PTM.on()) return; clearTimeout(PTM._h[id]); PTM._h[id] = setTimeout(() => PTM.dongBo(id), ms); },
  gop(a, r) {
    const m = Object.assign({}, a, (a.cau || 0) > (r.cau || 0) ? {} : { title: r.title, de: r.de, map: r.map, chu: r.chu, lops: r.lops, diem: r.diem, hs: r.hs, giay: r.giay, cau: r.cau, boBai: r.boBai }); if (!m.hs.length) m.hs = a.hs.length ? a.hs : r.hs || [];
    m.created = [a.created, r.created].filter(Boolean).sort()[0] || ''; m.xoa = [...new Set([...(a.xoa || []), ...(r.xoa || [])])].sort(); const X = new Set(m.xoa), B = new Map(); [...(r.bai || []), ...(r.rac || []), ...a.bai, ...(a.rac || [])].forEach(x => { const y = B.get(x.id); if (!X.has(x.id) && (!y || (x.u || 0) > (y.u || 0))) B.set(x.id, x); }); const T = [...B.values()].sort((x, y) => String(x.t).localeCompare(String(y.t)) || x.id.localeCompare(y.id)); m.bai = T.filter(x => !x.bo); m.rac = T.filter(x => x.bo).slice(-500); m.truongId = r.truongId || a.truongId; return m;
  },
  goi: b => JSON.stringify({ id: b.id, title: b.title, de: b.de, map: b.map, chu: b.chu, lops: b.lops, diem: b.diem, hs: b.hs, giay: b.giay, cau: b.cau || 0, xoa: b.xoa || [], rac: b.rac || [], bai: b.bai, created: b.created, truongId: b.truongId, boBai: b.boBai }),
  async dongBo(id) {
    clearTimeout(PTM._h[id]); if (!PTM.on() || !PT.get(id)) return false; if (PTM._dang[id]) { PTM.hen(id, 3000); return false; } PTM._dang[id] = true; let doi = false;
    try {
      const tok = await CITY.token(), url = `${CITY.base()}/live/PT_${id}`; if (!tok) throw new Error('chưa đăng nhập'); if (!CITY.PROF && !CITY.isSuper()) await CITY.profile();
      for (let lan = 0; ; lan++) {
        let raw = null; try { raw = await CITY.req(url, {}, tok); } catch (e) { if (e.code !== 404 && e.code !== 403) throw e; } /* chưa có tài liệu thì máy chủ trả 404 hoặc 403 */
        const d = raw ? CITY.doc(raw) : null, r = d ? JSON.parse(d.json) : null, a = PT.get(id); if (!a) return false; if (r && r.xoaHan) { PT.del(id); if (PTM.ve) PTM.ve(id, true); return true; } /* máy khác đã xoá vĩnh viễn */ if (d && d.owner && d.owner !== CITY.U.uid) { a.chu = d.ownerName || 'giáo viên khác'; }
        const m = r ? PTM.gop(a, r) : a; if (!m.truongId) m.truongId = d ? d.school : PTM.truong(m); const moi = PTM.goi(m);
        if (moi !== PTM.goi(a)) { doi = true; PT.ghi(m); }
        if (d && moi === d.json) break;
        const o = { school: d ? d.school : m.truongId, owner: d ? d.owner : CITY.U.uid, ownerName: d ? d.ownerName : (CITY.PROF && CITY.PROF.name) || CITY.U.email || '', app: 'phieu', kieu: 'phieu', title: m.title, created: m.created || new Date().toISOString(), n: m.bai.length, json: moi, upd: Date.now() };
        try { await CITY.req(`${url}?currentDocument.${raw ? 'updateTime=' + encodeURIComponent(raw.updateTime) : 'exists=false'}`, { method: 'PATCH', body: JSON.stringify({ fields: CITY.fields(o) }) }, tok); break; }
        catch (e) { if (lan < 5 && (e.code === 409 || e.code === 412 || (e.code === 400 && /FAILED_PRECONDITION/.test(e.status || '')))) { await new Promise(k => setTimeout(k, 200 + Math.random() * 400)); continue; } throw e; }
      }
      PTM.tt[id] = { ok: true, t: new Date(), n: PT.get(id).bai.length }; if (PT.get(id).boBai) { PT.del(id); doi = true; } /* đã xoá ở máy khác */
    } catch (e) { PTM.tt[id] = { ok: false, loi: e.code === 403 ? 'tài khoản này không có quyền với bài này – hãy đăng nhập cùng tài khoản (hoặc cùng trường) với máy kia' : e.message || 'mất mạng' }; }
    finally { PTM._dang[id] = false; }
    if (PTM.ve) PTM.ve(id, doi); return PTM.tt[id].ok;
  },
  /* quản trị tổng sửa thẳng bài của giáo viên khác trên máy chủ (thùng rác) */
  async suaMay(id, fn) { const tok = await CITY.token(), url = `${CITY.base()}/live/PT_${id}`; for (let lan = 0; ; lan++) { const raw = await CITY.req(url, {}, tok), d = CITY.doc(raw), r = JSON.parse(d.json); r.bai = r.bai || []; r.rac = r.rac || []; fn(r); const o = { school: d.school, owner: d.owner, ownerName: d.ownerName || '', app: 'phieu', kieu: 'phieu', title: r.xoaHan ? '' : d.title, created: d.created, n: r.bai.length, json: JSON.stringify(r), upd: Date.now() };
    try { await CITY.req(`${url}?currentDocument.updateTime=${encodeURIComponent(raw.updateTime)}`, { method: 'PATCH', body: JSON.stringify({ fields: CITY.fields(o) }) }, tok); return r; } catch (e) { if (lan > 4 || ![400, 409, 412].includes(e.code)) throw e; await new Promise(k => setTimeout(k, 300)); } } },
  dong(id) { const x = PTM.tt[id], b = PT.get(id); if (!PTM.on()) return '⚠️ Chưa đăng nhập nên phiếu chỉ nằm trên máy này.'; return !x ? '☁ Đang đồng bộ với máy chủ…' : x.ok ? `☁ Đã đồng bộ lúc ${pad2(x.t.getHours())}:${pad2(x.t.getMinutes())} – ${x.n} phiếu. Máy tính và điện thoại mở cùng bài đều thấy.` : `⚠️ Chưa đồng bộ được: ${esc(x.loi)}`; },
  async danhSach() { const tok = await CITY.token(), sup = CITY.isSuper(); if (!CITY.PROF && !sup) await CITY.profile(); const X = [], L = (sup ? await CITY.list('live', tok) : await CITY.query('live', [['school', '==', CITY.school()]], tok)).filter(d => d && d.kieu === 'phieu').sort((a, b) => (b.upd || 0) - (a.upd || 0)).filter(d => { if (!String(d.json).includes('"boBai":')) return true; const r = JSON.parse(d.json); if (!r.boBai) return true; const a = PT.get(r.id); if (a && (r.xoaHan || (a.cau || 0) <= r.boBai)) PT.del(r.id); if (!r.xoaHan) X.push(d); return false; }); PTM.daXoa = X.filter(d => sup || d.owner === CITY.U.uid); return L; },
  daXoa: []
};
setInterval(() => { if (document.hidden || $('#ptCam') || !PT_CUR || !PTM.on()) return; const o = $('#ptKQ'); if (o && o.offsetParent) PTM.dongBo(PT_CUR); }, 25000); /* đang mở bài thì cứ 25 giây lấy phiếu mới một lần */
/* ---------- CHỌN LỚP ĐỂ XEM, XUẤT: tất cả, cả khối, hoặc vài lớp ---------- */
const PT_LOP = {};
const ptKhoi = l => (String(l).match(/\d+/) || [''])[0];
const ptCacLop = (b, R) => [...new Set([...b.hs.map(h => h.lop), ...R.map(r => r.lop)].filter(Boolean))].sort((x, y) => x.localeCompare(y, 'vi', { numeric: true }));
function ptLocLop(b, R) { const S = PT_LOP[b.id]; if (!S || !S.size) return R; const X = R.filter(r => S.has(r.lop)); X.vang = R.vang.filter(h => S.has(h.lop)); return X; }
/* bài kèm tên lớp đã chọn, để ghi vào tiêu đề và tên file */
function ptBaiLop(b, R) { const S = PT_LOP[b.id]; if (!S || !S.size) return b; const C = ptCacLop(b, R), L = C.filter(l => S.has(l)), K = [...new Set(L.map(ptKhoi))], het = K.length && K.every(k => C.filter(l => ptKhoi(l) === k).every(l => S.has(l))); return Object.assign({}, b, { title: b.title + ' – ' + (het && L.length > K.length ? 'Khối ' + K.join(', ') : 'Lớp ' + L.join(', ')) }); }
function ptChipHTML(b, R) { const C = ptCacLop(b, R); if (!C.length) return ''; const S = PT_LOP[b.id] || new Set(), K = [...new Set(C.map(ptKhoi).filter(Boolean))], n = l => R.filter(r => r.lop === l).length;
  return `<div class="pt-chip"><b>Chọn lớp để xem và xuất:</b> <button class="btn sm${S.size ? '' : ' main'}" data-lk="*">Tất cả</button>${K.map(k => { const L = C.filter(l => ptKhoi(l) === k); return L.length > 1 || K.length > 1 ? `<button class="btn sm${L.every(l => S.has(l)) ? ' main' : ''}" data-lk="${esc(k)}">Khối ${esc(k)}</button>` : ''; }).join('')}${C.map(l => `<button class="btn sm${S.has(l) ? ' main' : ''}" data-ll="${esc(l)}">${esc(l)} (${n(l)})</button>`).join('')}<small>Bấm được nhiều lớp cùng lúc, ví dụ 6/1, 6/3, 6/5.</small></div>`; }
function ptChipGan(box, b, R, ve) { const C = ptCacLop(b, R), S = PT_LOP[b.id] = PT_LOP[b.id] || new Set(); $$('[data-ll]', box).forEach(n => n.onclick = () => { const l = n.dataset.ll; S.has(l) ? S.delete(l) : S.add(l); ve(); }); $$('[data-lk]', box).forEach(n => n.onclick = () => { const k = n.dataset.lk; if (k === '*') S.clear(); else { const L = C.filter(l => ptKhoi(l) === k), het = L.every(l => S.has(l)); L.forEach(l => het ? S.delete(l) : S.add(l)); } ve(); }); }
const ptDuoi = () => '_' + (PT_KX[PT_XEP] || PT_KX.sbd)[1];
/* file vừa xuất: gửi thẳng sang Zalo, Messenger… bằng bảng chia sẻ của điện thoại, hoặc tải về.
   blob.anh (nếu có): từng trang dạng ảnh JPEG, vì Messenger thường không nhận PDF từ bảng chia sẻ; mỗi lượt gửi tối đa 10 ảnh.
   Chỉ truyền files, không kèm title/text: có ứng dụng thấy chữ là gửi chữ, bỏ mất file. */
/* taoPDF (nếu có): tạo bảng điểm PDF để gửi thay, vì Chrome trên Android không cho trang web gửi thẳng file Excel */
function ptXuat(blob, ten, taoPDF) {
  const dt = ptDiDong(), pdf = /\.pdf$/i.test(ten), F = (() => { try { return new File([blob], ten, { type: pdf ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); } catch (_) { return null; } })();
  const chiaDuoc = f => !!(f && f.length && f[0] && navigator.share && navigator.canShare && navigator.canShare({ files: f })), duoc = dt && chiaDuoc([F]), A = blob.anh || [], L = 10; let tu = 0; if (!dt) download(blob, ten);
  const khoaXl = dt && !pdf && !duoc && !TRONG_APP; let P = null;
  const nhanAnh = () => A.length === 1 ? '🖼 Gửi dạng ảnh: Messenger, Zalo…' : A.length <= L ? `🖼 Gửi ${A.length} ảnh: Messenger, Zalo…` : `🖼 Gửi ảnh ${tu + 1}–${Math.min(tu + L, A.length)} trong ${A.length}`;
  const cach = dt ? 'Mở Zalo hoặc Messenger → chọn người nhận → bấm dấu <b>⋯</b> hoặc <b>+</b> → <b>Tài liệu / File</b> → mục <b>Tải về (Download)</b> → chọn file.' : 'Mở <b>Zalo</b> hoặc <b>Messenger</b> trên máy tính → mở khung chat người nhận → <b>kéo file</b> từ thư mục <b>Tải xuống (Downloads)</b> thả vào khung chat, hoặc bấm nút đính kèm 📎 rồi chọn file.';
  modal('ptCS', dt ? '📤 File đã sẵn sàng' : '✔ Đã tải file về máy', `<p style="word-break:break-all">${pdf ? '📄' : '📊'} <b>${esc(ten)}</b> (${blob.size > 1048576 ? (blob.size / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(blob.size / 1024)) + ' KB'})</p>${khoaXl ? '<p class="note">Chrome trên điện thoại <b>không cho gửi thẳng file Excel</b> sang Zalo, Messenger. Gửi <b>bảng điểm PDF</b> thì được ngay; cần đúng file Excel thì tải về máy rồi đính kèm.</p>' : ''}<div class="row">${khoaXl ? (taoPDF ? '<button class="btn main" id="ptCS5" disabled>⏳ Đang tạo bảng điểm PDF…</button>' : '') : dt ? `<button class="btn main" id="ptCS1">📤 Gửi file ${pdf ? 'PDF' : 'Excel'}: Zalo…</button>` : ''}${A.length ? `<button class="btn warm" id="ptCS4">${dt ? nhanAnh() : '🖼 Tải dạng ảnh'}</button>` : ''}<button class="btn" id="ptCS2">⬇ Tải ${khoaXl ? 'file Excel ' : ''}về${khoaXl ? ' máy' : dt ? '' : ' lần nữa'}</button></div>${dt && A.length ? '<p class="note">Bấm gửi PDF mà không thấy Messenger thì dùng nút <b>gửi dạng ảnh</b>.</p>' : ''}${dt ? '' : `<p class="note">Để gửi: ${cach}</p>`}<div class="fb" id="ptCS3"></div>`, `<button class="btn ghost" onclick="closeModal('ptCS')">Đóng</button>`);
  const bao = (t, k) => feedback($('#ptCS3'), k || 'info', t), taiRoi = t => { download(blob, ten); bao(t + ' File đã được tải về máy. ' + cach); };
  $('#ptCS2').onclick = () => { download(blob, ten); if (dt) bao('✔ Đã tải về. ' + cach); };
  if ($('#ptCS5')) { const n = $('#ptCS5'); (async () => { try { const p = await taoPDF(); P = new File([p], ten.replace(/\.xlsx$/i, '.pdf'), { type: 'application/pdf' }); n.disabled = false; n.textContent = '📤 Gửi bảng điểm PDF: Zalo, Messenger…'; } catch (e) { n.remove(); bao('Chưa tạo được bảng điểm PDF: ' + esc(e.message)); } })();
    n.onclick = async () => { const tai = t => { download(P, P.name); bao(t + ' Bảng điểm PDF đã được tải về máy. ' + cach); }; if (!chiaDuoc([P])) return tai('Trình duyệt này không có nút chia sẻ.'); try { await navigator.share({ files: [P] }); } catch (e) { if (e.name !== 'AbortError') tai(`Chưa mở được bảng chia sẻ (${e.name}).`); } }; }
  if ($('#ptCS1')) $('#ptCS1').onclick = async () => { if (!duoc && TRONG_APP) { download(blob, ten); return bao('Phần mềm đang mở <b>bên trong Zalo hoặc Facebook</b> nên không gửi thẳng được, và file có thể không lưu được về máy. Hãy mở phần mềm bằng <b>Chrome</b> rồi quét lại phiếu ở đó: ảnh chụp ở đây không chuyển sang Chrome được.', 'bad'); } if (!duoc) return taiRoi(pdf ? 'Trình duyệt này không có nút chia sẻ (nên mở phần mềm bằng Chrome).' : 'Trình duyệt này không cho gửi thẳng file Excel.'); try { await navigator.share({ files: [F] }); } catch (e) { if (e.name !== 'AbortError') taiRoi(`Chưa mở được bảng chia sẻ (${e.name}).${blob.size > 45e6 ? ' File quá lớn: hãy chọn từng lớp rồi xuất.' : ''}`); } };
  if ($('#ptCS4')) $('#ptCS4').onclick = async () => { const f = A.slice(tu, tu + L), taiAnh = () => f.forEach((x, i) => setTimeout(() => download(x, x.name), i * 350)), tiep = () => { tu = tu + L < A.length ? tu + L : 0; const n = $('#ptCS4'); if (n && dt) n.textContent = nhanAnh(); };
    if (!dt || !chiaDuoc(f)) { taiAnh(); bao(`Đang tải ${f.length} ảnh về máy${A.length > L ? ` (ảnh ${tu + 1}–${tu + f.length} trong ${A.length}, bấm lần nữa để tải tiếp)` : ''}. ${dt ? 'Mở Messenger hoặc Zalo → chọn ảnh trong thư viện.' : cach}`); return tiep(); }
    try { await navigator.share({ files: f }); if (A.length > L) bao(tu + L < A.length ? '✔ Xong lượt này, bấm lần nữa để gửi các ảnh tiếp theo.' : '✔ Đã gửi đến ảnh cuối.', 'good'); tiep(); } catch (e) { if (e.name !== 'AbortError') { taiAnh(); bao(`Chưa mở được bảng chia sẻ (${e.name}). Ảnh đã tải về máy: mở Messenger hoặc Zalo → chọn ảnh trong thư viện.`); } } };
}
/* bài trên máy chủ: của mình thì mở để sửa; của người khác thì chỉ xem và tải */
async function ptMayChu(mo) {
  if (!PTM.on()) { if (typeof CITY === 'undefined' || !CITY.on()) return toast('Phần mềm chưa nối máy chủ'); if (!await cityLogin()) return; }
  modal('ptMC', '☁ Bài chấm trên máy chủ', '<div id="ptMCb"><p class="note">⏳ Đang tải…</p></div>', `<button class="btn main" onclick="closeModal('ptMC')">Đóng</button>`); let L = [];
  try { L = await PTM.danhSach(); } catch (e) { $('#ptMCb').innerHTML = `<p class="rv-no">✘ ${esc(e.message)}</p>`; return; }
  $('#ptMCb').innerHTML = L.length ? L.map((d, i) => `<div class="pt-t"><b>${esc(d.title)}</b> · ${d.n || 0} phiếu<br><small>${esc(d.owner === CITY.U.uid ? 'Bài của tôi' : 'Người chấm: ' + (d.ownerName || '?'))}${CITY.isSuper() ? ' · ' + esc(CITY.schoolName(d.school)) : ''} · cập nhật ${fmtStamp(new Date(d.upd || 0).toISOString())}</small><div class="row"><button class="btn main" data-mc="${i}">${d.owner === CITY.U.uid ? '📂 Mở' : '👁 Xem và tải (không sửa)'}</button></div></div>`).join('') : '<p class="note">Chưa có bài nào trên máy chủ.</p>';
  $$('#ptMCb [data-mc]').forEach(n => n.onclick = () => { const d = L[+n.dataset.mc], r = JSON.parse(d.json); r.bai = r.bai || []; r.hs = r.hs || []; if (d.owner === CITY.U.uid) { const a = PT.get(r.id); PT.ghi(a ? PTM.gop(a, r) : r); closeModal('ptMC'); PT_CUR = r.id; mo && mo(); } else ptXemNgoai(r, d); });
}
function ptXemNgoai(b, d) {
  modal('ptNG', '👁 ' + esc(b.title), '<div id="ptNGb"></div>', `<button class="btn ghost" id="ptNG0">Đóng</button><button class="btn main" id="ptNG1">⬇ Excel</button><button class="btn main" id="ptNG2">⬇ PDF</button>`); const R = chamPhieu(b), v2 = x => String(Math.round(x * 100) / 100).replace('.', ',');
  const ve = () => { const X = ptXep(ptLocLop(b, R), PT_XEP); $('#ptNGb').innerHTML = `<p class="note">Người chấm: ${esc(d.ownerName || '?')}. Chỉ xem và tải, không sửa được.${CITY.isSuper() && (b.rac || []).length ? ` <button class="btn sm" id="ptNGr">🗑 Thùng rác (${b.rac.length})</button>` : ''}</p>${ptChipHTML(b, R)}<table class="adm-table pt-bd"><thead><tr><th>TT</th><th>SBD</th><th>Họ và tên</th><th>Lớp</th><th>Mã đề</th><th class="r">I</th><th class="r">II</th><th class="r">III</th><th>Tổng</th></tr></thead><tbody>${X.map((r, i) => `<tr class="${r.nang.length ? 'do' : ''}"><td>${i + 1}</td><td>${esc(r.sbd)}</td><td class="l">${esc(r.name || '?')}</td><td>${esc(r.lop)}</td><td>${esc(r.de)}</td><td class="r">${v2(r.p1)}</td><td class="r">${v2(r.p2)}</td><td class="r">${v2(r.p3)}</td><td><b>${r.co ? v2(r.tong) : '–'}</b></td></tr>`).join('')}</tbody></table>`; ptChipGan($('#ptNGb'), b, R, ve); if ($('#ptNGr')) $('#ptNGr').onclick = () => ptThungRac(b, r => { closeModal('ptNG'); ptXemNgoai(r, d); }, true); }; ve();
  $('#ptNG0').onclick = () => closeModal('ptNG'); $('#ptNG1').onclick = () => { const q = ptBaiLop(b, R); ptXuat(PT_XL.kq(q, ptLocLop(b, R), PT_XEP), 'KetQua_' + ptTenF(q) + ptDuoi() + '.xlsx', () => ptPDF(q, ptLocLop(b, R), PT_XEP)); }; $('#ptNG2').onclick = async () => { const q = ptBaiLop(b, R); ptXuat(await ptPDF(q, ptLocLop(b, R), PT_XEP), 'KetQua_' + ptTenF(q) + ptDuoi() + '.pdf'); };
}
/* 3 chữ số tô trên phiếu: lấy 3 chữ số cuối của số báo danh (ví dụ 060123 → 123; 7 → 007) */
const so3 = v => { const d = String(v == null ? '' : v).replace(/\D/g, ''); return d ? d.slice(-3).padStart(3, '0') : ''; };
const maDe3 = v => { const d = String(v == null ? '' : v).trim().replace(/\.0+$/, '').replace(/\D/g, ''); return d && d.length <= 3 ? d.padStart(3, '0') : ''; };
/* đáp án trả lời ngắn có tô được trên phiếu không: dấu trừ chỉ ở cột 1, dấu phẩy chỉ ở cột 2 hoặc 3, tối đa 4 kí tự */
const toDuoc = a => /^-?[0-9,]+$/.test(a) && a.length <= 4 && [...a].every((c, i) => c !== ',' || i === 1 || i === 2) && (a.match(/,/g) || []).length <= 1 && !/,$/.test(a);

/* ---------- CHẤM + CẢNH BÁO ---------- */
/* KHAI BÁO ĐIỂM: n1 câu Phần I được tổng t1 điểm; n2 câu Phần II, mỗi câu đúng 1–4 ý được tf[1..4] điểm; n3 câu Phần III được tổng t3 điểm */
const tron4 = x => Math.round(x * 10000 + 1e-6) / 10000, PT_TL = [0, .125, .25, .5, 1]; // tỉ lệ gợi ý khi chỉ khai báo tổng điểm Phần II
const ptDiem = b => { const d = b.diem; return { mc: d.n1 > 0 ? d.t1 / d.n1 : 0, tf: d.tf, sa: d.n3 > 0 ? d.t3 / d.n3 : 0 }; };
const ptSoCau = b => { const D = Object.values(b.de), m = p => Math.max(0, ...D.map(d => d[p].length)); return [m('I'), m('II'), m('III')]; };
/* chưa khai báo thì lấy mức sẵn có của phần mềm: 0,25 điểm/câu; đúng sai tối đa 0,5 điểm/câu */
function ptDiemMacDinh(b) { const [n1, n2, n3] = ptSoCau(b); b.diem = { n1, t1: tron4(n1 * DIEM_THE.mc), n2, tf: DIEM_THE.tf.slice(), n3, t3: tron4(n3 * DIEM_THE.sa) }; return b; }
const ptTongDiem = d => tron4((+d.t1 || 0) + (+d.n2 || 0) * (+d.tf[4] || 0) + (+d.t3 || 0));
const ptLechCau = b => { if (!Object.keys(b.de).length) return []; const d = b.diem, out = []; Object.entries(b.de).forEach(([m, k]) => [['I', k.I.length, d.n1], ['II', k.II.length, d.n2], ['III', k.III.length, d.n3]].forEach(([p, co, kb]) => { if (co !== kb) out.push(`Mã đề ${m}, phần ${p}: đáp án có ${co} câu, khai báo điểm ${kb} câu`); })); if (b.giay) Object.entries(b.de).forEach(([m, k]) => { const n = PT_GIAY[ptGiay(b)][1]; if (k.III.length > n) out.push(`Mã đề ${m} có ${k.III.length} câu trả lời ngắn, loại giấy đã chọn chỉ có ${n} câu`); }); return out; };
const ptTenCau = t => t === 'S' ? 'số báo danh' : t === 'D' ? 'mã đề' : t.replace(/^(I+)(\d)/, '$1.$2');
function chamPhieu(b) {
  const DE = Object.keys(b.de), dem = {}; b.bai.forEach(x => dem[x.sbd] = (dem[x.sbd] || 0) + 1);
  const HS = new Map(b.hs.map(h => [h.so, h])), DM = ptDiem(b);
  const rows = b.bai.map(x => {
    const h = HS.get(x.sbd), nang = [], nhe = [];
    let ma = x.de; if (DE.length === 1 && ma === '___') { ma = DE[0]; nhe.push('Không tô mã đề (chấm theo đề ' + ma + ')'); }
    const K = b.de[ma];
    if (x.sbd === '___') nang.push('Không tô số báo danh'); else if (/\*/.test(x.sbd)) nang.push('Số báo danh tô 2 ô trong một cột'); else if (/_/.test(x.sbd)) nang.push('Số báo danh tô thiếu: ' + x.sbd);
    else { if (b.hs.length && !h) nang.push('Số báo danh ' + x.sbd + ' không có trong danh sách'); if (dem[x.sbd] > 1) nang.push('TRÙNG số báo danh ' + x.sbd + ' (' + dem[x.sbd] + ' phiếu)'); }
    if (!K) nang.push(x.de === '___' ? 'Không tô mã đề' : /\*/.test(x.de) ? 'Mã đề tô 2 ô trong một cột' : /_/.test(x.de) ? 'Mã đề tô thiếu: ' + x.de : 'SAI mã đề ' + x.de + ' (không có đáp án)');
    const r = { x, id: x.id, so: x.sbd, sbd: h ? h.sbd : x.sbd, tin: [], name: h ? h.name : '', lop: h ? h.lop : '', truong: h ? h.truong : '', de: x.de, ct: [], p1: 0, p2: 0, p3: 0, dung: 0, nang, nhe, co: !!K };
    if (K) {
      const trong = [], hai = [], n1 = K.I.length;
      for (let i = 0; i < n1; i++) { const a = x.I[i] || ''; if (!a) trong.push('I.' + (i + 1)); if (a === '*') hai.push('I.' + (i + 1)); const d = K.I[i] === '#' || (a && a === K.I[i]) ? DM.mc : 0; r.p1 += d; if (d) r.dung++; r.ct.push(['I.' + (i + 1), a === '*' ? '2 ô' : a || '–', K.I[i], d, null]); }
      K.II.forEach((k, i) => { const a = x.II[i] || '____'; let y = 0; [...k].forEach((c, j) => { const t = a[j]; if (t === '_') trong.push('II.' + (i + 1) + 'abcd'[j]); if (t === '*') hai.push('II.' + (i + 1) + 'abcd'[j]); if (t === c) y++; }); const d = DM.tf[y]; r.p2 += d; if (y === 4) r.dung++; r.ct.push(['II.' + (i + 1), a.replace(/_/g, '–'), k, d, y]); });
      K.III.forEach((k, i) => { const a = x.III[i] || '', s = a.replace(/_/g, ''); if (!s) trong.push('III.' + (i + 1)); if (/\*/.test(a)) hai.push('III.' + (i + 1)); else if (/_\S/.test(a.replace(/^_+/, ''))) nhe.push('III.' + (i + 1) + ' bỏ trống cột ở giữa'); const ok = s && !/\*/.test(s) && k.split('|').includes(s); const d = ok ? DM.sa : 0; r.p3 += d; if (ok) r.dung++; r.ct.push(['III.' + (i + 1), s || '–', k, d, null]); });
      if (hai.length) nhe.push('Tô 2 đáp án: ' + hai.join(', ')); if (trong.length) nhe.push('Bỏ trống: ' + (trong.length > 12 ? trong.length + ' câu/ý' : trong.join(', ')));
      const ngoai = []; x.I.forEach((a, i) => { if (a && i >= n1) ngoai.push('I.' + (i + 1)); }); x.II.forEach((a, i) => { if (i >= K.II.length && /[^_]/.test(a)) ngoai.push('II.' + (i + 1)); }); x.III.forEach((a, i) => { if (i >= K.III.length && /[^_]/.test(a)) ngoai.push('III.' + (i + 1)); });
      if (ngoai.length) nhe.push('Tô thừa câu không có trong đề: ' + (ngoai.length > 8 ? ngoai.length + ' câu' : ngoai.join(', ')));
    }
    if (b.giay && x.loai && x.loai !== PT_GIAY[ptGiay(b)][1]) nhe.push(`Phiếu ${x.loai} câu trả lời ngắn, khác loại giấy đã chọn`);
    if (x.mo && x.mo.length && !x.sua) { const m = x.mo.map(t => t === 'S' ? 'số báo danh' : t === 'D' ? 'mã đề' : t.replace(/^(I+)(\d)/, '$1.$2')); nhe.push('Tô mờ, bị lóa hoặc tẩy chưa sạch: ' + m.join(', ')); }
    if (x.tay && x.tay.length && !x.sua && K) { const m = x.tay.filter(t => { const q = t[0].match(/^(I+)(\d+)/); return !q || +q[2] <= K[q[1]].length; }).map(t => `${t[0] === 'S' ? 'số báo danh' : t[0] === 'D' ? 'mã đề' : t[0].replace(/^(I+)(\d)/, '$1.$2')} lấy ${t[1]}, bỏ ${t[2]}`); if (m.length) r.tin.push('Có ô mờ, máy lấy ô đậm: ' + m.join('; ')); const g = x.tay.filter(t => t[3]).map(t => ptTenCau(t[0])); if (g.length) nhe.push('Hai ô đậm gần bằng nhau, máy lấy ô đậm hơn, thầy cô xem lại: ' + [...new Set(g)].join(', ')); }
    if (x.nhat && x.nhat.length && !x.sua) r.tin.push('Tô nhạt, vẫn nhận: ' + x.nhat.map(ptTenCau).join(', '));
    if (x.viet && x.viet.length && !x.sua) r.tin.push('Ô tô mờ hoặc tô 2 ô, nhận theo chữ số viết ở trên: ' + [...new Set(x.viet.map(t => ptTenCau(t[0])))].join(', '));
    if (x.lech && x.lech.length && !x.sua) { const m = x.lech.filter(t => t[0] === 'S' ? b.hs.length && !h : t[0] === 'D' ? !K : K && r.ct.some(c => c[0] === t[0].replace(/^III/, 'III.') && !c[3])).map(t => `${ptTenCau(t[0])}: viết ${t[2]}, tô ${t[3]}`); if (m.length) nhe.push('Chữ số viết khác ô tô (chấm theo ô tô): ' + m.join('; ')); }
    if (x.gach && x.gach.length && !x.sua) { const m = x.gach.filter(t => { const q = t[0].match(/^(I+)(\d+)/); return !q || K && +q[2] <= K[q[1]].length; }).map(t => `${t[0] === 'S' ? 'số báo danh' : t[0] === 'D' ? 'mã đề' : t[0].replace(/^(I+)(\d)/, '$1.$2')} bỏ ${t[2]}${t[1] ? ', lấy ' + t[1] : ', chưa thấy ô tô lại'}`); if (m.length) nhe.push('Gạch chéo: ' + m.join('; ')); }
    if (x.loa && x.loa.length && !x.sua && K) { const m = x.loa.filter(t => { const q = t.match(/^(I+)(\d+)/); return !q || +q[2] <= K[q[1]].length; }).map(t => t === 'S' ? 'số báo danh' : t === 'D' ? 'mã đề' : t.replace(/^(I+)(\d)/, '$1.$2')); if (m.length) nhe.push('Nghi bị lóa, chưa đọc được: ' + m.join(', ')); }
    ['p1', 'p2', 'p3'].forEach(k => r[k] = tron4(r[k])); r.max = K ? tron4(K.I.length * DM.mc + K.II.length * DM.tf[4] + K.III.length * DM.sa) : 0;
    r.tong = Math.round((r.p1 + r.p2 + r.p3) * 10000) / 10000; r.s10 = Math.round(r.tong * 100 + 1e-7) / 100; /* điểm hiện ra: đúng điểm đạt được, KHÔNG quy về thang 10 */ r.q10 = r.max ? Math.round(r.tong / r.max * 1000 + 1e-7) / 100 : 0; /* chỉ để ghi vào cột thang 10 của mục Kết quả chung */
    r.cb = nang.concat(nhe).join('; '); return r;
  });
  rows.vang = b.hs.filter(h => !dem[h.so]); return rows;
}
/* CÁCH XẾP và LỌC khi xem lại, khi xuất */
const PT_KX = { sbd: ['số báo danh', 'theo_SBD'], tg: ['thời gian quét: cũ nhất trước', 'theo_thoi_gian'], tg2: ['thời gian quét: mới nhất trước', 'moi_nhat_truoc'], diem: ['điểm cao → thấp', 'theo_diem'], diem2: ['điểm thấp → cao', 'diem_thap_truoc'], lop: ['lớp', 'theo_lop'], ten: ['tên A → Z', 'theo_ten'] };
const ptTen = n => { const p = String(n).trim().split(/\s+/); return p[p.length - 1] + ' ' + n; };
const ptXep = (rows, kieu) => { const so = (a, b) => a.so.localeCompare(b.so), tg = r => String((r.x || {}).t || ''); return rows.slice().sort({ sbd: so, tg: (a, b) => tg(a).localeCompare(tg(b)) || so(a, b), tg2: (a, b) => tg(b).localeCompare(tg(a)) || so(a, b), diem: (a, b) => b.s10 - a.s10 || so(a, b), diem2: (a, b) => a.s10 - b.s10 || so(a, b), lop: (a, b) => String(a.lop).localeCompare(String(b.lop), 'vi', { numeric: true }) || so(a, b), ten: (a, b) => ptTen(a.name).localeCompare(ptTen(b.name), 'vi') || so(a, b) }[kieu] || so); };
const ptGio = r => { const d = new Date((r.x || {}).t || NaN); return isNaN(d) ? '' : `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`; };
const PT_KL = { all: ['tất cả bài', () => true], loi: ['⚠️ mọi bài có lỗi, lưu ý', r => r.nang.length || r.nhe.length], nang: ['⛔ bài phải sửa trước khi lưu', r => r.nang.length], sbd: ['lỗi số báo danh', r => r.nang.some(t => /báo danh/i.test(t))], trung: ['trùng số báo danh', r => r.nang.some(t => /^TRÙNG/.test(t))], ma: ['lỗi mã đề', r => [...r.nang, ...r.nhe].some(t => /mã đề/i.test(t) && !/^Tô mờ|^Nghi|^Tẩy|^Gạch/.test(t))], thieu: ['tô thiếu, bỏ trống câu', r => r.nhe.some(t => /^Bỏ trống|bỏ trống cột/.test(t))], hai: ['tô 2 đáp án một câu', r => r.nhe.some(t => /^Tô 2 đáp án/.test(t))], tay: ['tẩy sửa hoặc gạch chéo, tô lại ô khác', r => r.nhe.some(t => /^Tẩy sửa|^Gạch chéo/.test(t))], mo: ['tô mờ, bị lóa, tẩy chưa sạch', r => r.nhe.some(t => /^Tô mờ|^Nghi/.test(t))] };

/* ---------- EXCEL: danh sách, đáp án, kết quả ---------- */
const PT_XL = {
  mauDS() { return buildXlsx({ name: 'DanhSach', title: 'DANH SÁCH HỌC SINH CHẤM PHIẾU TÔ', sub: ['Số báo danh: học sinh tô 3 chữ số cuối trên phiếu, nên 3 chữ số cuối không được trùng nhau. Để trống thì phần mềm tự đánh 001, 002, 003…'], head: ['STT', 'Họ và tên', 'Số báo danh', 'Lớp', 'Trường'], widths: [6, 30, 14, 9, 28], rows: [[1, 'Nguyễn Văn An', '001', '6/1', 'THCS Thanh Thủy'], [2, 'Trần Thị Bình', '002', '6/1', 'THCS Thanh Thủy']] }); },
  ds(b) { return buildXlsx({ name: 'DanhSach', title: 'DANH SÁCH HỌC SINH CHẤM PHIẾU TÔ', head: ['STT', 'Họ và tên', 'Số báo danh', 'Lớp', 'Trường'], widths: [6, 30, 14, 9, 28], rows: b.hs.map((h, i) => [i + 1, h.name, h.sbd, h.lop, h.truong]) }); },
  /* MẪU ĐÁP ÁN: mỗi cột một mã đề, mỗi hàng một câu – đề do phần mềm ra cũng xuất đúng mẫu này */
  dapAn(de, ten) {
    const D = Object.keys(de).sort(), n = p => Math.max(0, ...D.map(d => de[d][p].length)), R = [];
    for (let i = 0; i < n('I'); i++) R.push(['I', i + 1, ...D.map(d => de[d].I[i] || '')]);
    for (let i = 0; i < n('II'); i++) R.push(['II', i + 1, ...D.map(d => de[d].II[i] || '')]);
    for (let i = 0; i < n('III'); i++) R.push(['III', i + 1, ...D.map(d => de[d].III[i] || '')]);
    return buildXlsx({ name: 'DapAn', title: 'ĐÁP ÁN' + (ten ? ' – ' + ten : ''), sub: ['Phần I: A, B, C, D. Phần II: 4 ý viết liền, ví dụ ĐSĐS. Phần III: tối đa 4 kí tự, ví dụ 1,5 hoặc -2. Mỗi cột một mã đề (3 chữ số). Câu không có thì để trống.'], head: ['Phần', 'Câu', ...D.map(d => 'Mã đề ' + d)], widths: [8, 8, ...D.map(() => 14)], rows: R });
  },
  mauDA() { const a = 'ABCDABCDABCD'; return PT_XL.dapAn({ 101: { I: a, II: ['ĐSĐS', 'ĐĐSS', 'SĐĐS', 'SSĐĐ'], III: ['1,5', '-2', '135', '0,25'] }, 102: { I: 'BCDABCDABCDA', II: ['SSĐĐ', 'ĐSĐS', 'ĐĐSS', 'SĐĐS'], III: ['-2', '1,5', '0,25', '135'] } }, 'MẪU (sửa lại theo đề của thầy cô)'); },
  async docDA(f) {
    const rows = ghepHoTen(/\.csv$/i.test(f.name) ? parseCSV(await f.text()) : await readXlsx(await f.arrayBuffer())), S = v => String(v == null ? '' : v).trim();
    const hi = rows.findIndex(r => r.some(c => norm(S(c)) === 'phan') && r.some(c => norm(S(c)) === 'cau')); if (hi < 0) throw new Error('Không thấy dòng tiêu đề có cột "Phần" và "Câu" – hãy dùng file mẫu đáp án');
    const H = rows[hi], cp = H.findIndex(c => norm(S(c)) === 'phan'), cc = H.findIndex(c => norm(S(c)) === 'cau'), cot = [], de = {}, loi = [];
    H.forEach((h, i) => { if (i === cp || i === cc || !S(h)) return; const m = maDe3(S(h).replace(/m[ãa]\s*đề/i, '')); if (!m) return loi.push('Cột "' + S(h) + '": mã đề phải là 1 đến 3 chữ số'); if (de[m]) return loi.push('Mã đề ' + m + ' bị trùng cột'); de[m] = { I: [], II: [], III: [] }; cot.push([i, m]); });
    if (!cot.length) throw new Error('Chưa có cột mã đề nào');
    let p = ''; rows.slice(hi + 1).forEach(r => { const q = S(r[cp]).toUpperCase().replace(/^PHẦN\s*/, ''); if (q) p = { 1: 'I', 2: 'II', 3: 'III' }[q] || q; const c = parseInt(S(r[cc]), 10); if (!/^I{1,3}$/.test(p) || !(c >= 1)) return; cot.forEach(([i, m]) => { const v = S(r[i]); if (v) de[m][p][c - 1] = v; }); });
    return { de: ptChuanDe(de, loi), loi };
  },
  /* Sheet 1: điểm từng phần, tổng, rồi điểm từng câu, từng ý. Sheet 2: bài làm từng học sinh, đối chiếu đáp án */
  kq(b, rows, kieu) {
    const X = ptXep(rows, kieu), n = p => Math.max(0, ...Object.values(b.de).map(d => d[p].length)), [n1, n2, n3] = ['I', 'II', 'III'].map(n), day = (k, f) => Array.from({ length: k }, (_, i) => f(i + 1)), ma = r => r.de.replace(/_/g, '–'), y4 = ['a', 'b', 'c', 'd'], TL = [{ v: null, s: 8 }, { f: r => `IF(J${r}="","",ROUND(SUM(I${r},J${r}),1))`, s: 10 }]; // I: tổng trắc nghiệm, J: tự luận
    const sub = [`Xếp theo ${(PT_KX[kieu] || PT_KX.sbd)[0]} · ${rows.length} phiếu · ${rows.vang.length} học sinh chưa có phiếu · Xuất lúc ${fmtStamp(new Date().toISOString())}`];
    const H1 = [...day(n1, i => 'I.' + i), ...day(n2, i => [...y4.map(c => `II.${i}${c}`), `Điểm II.${i}`]).flat(), ...day(n3, i => 'III.' + i)], H2 = [...day(n1, i => 'I.' + i), ...day(n2, i => y4.map(c => `II.${i}${c}`)).flat(), ...day(n3, i => 'III.' + i)];
    const v = X.map((r, i) => { const m = new Map(); r.ct.forEach(c => { if (c[4] == null) m.set(c[0], c[3]); else { y4.forEach((t, j) => m.set(c[0] + t, c[1][j] === c[2][j] ? 'Đúng' : 'Sai')); m.set('Điểm ' + c[0], c[3]); } });
      return [i + 1, r.lop, r.sbd, r.name, ma(r), ...(r.co ? [r.p1, r.p2, r.p3, r.tong] : ['', '', '', '']), ...TL, r.cb, r.truong, b.title, ...H1.map(c => m.has(c) ? m.get(c) : '')]; });
    rows.vang.forEach(h => v.push([v.length + 1, h.lop, h.sbd, h.name, '', '', '', '', '', ...TL, 'Chưa có phiếu (vắng hoặc chưa quét)', h.truong, b.title, ...H1.map(() => '')]));
    const w = []; X.filter(r => r.co).forEach(r => { const A = new Map(), K = new Map(), Q = new Map(), dat = (c, a, k, ok) => { const trong = a === '–'; A.set(c, { v: trong ? 'Bỏ trống' : a, s: ok ? 6 : trong ? 8 : 7 }); K.set(c, k === '#' ? 'Cho điểm' : k.split('|').join(' hoặc ')); Q.set(c, { v: ok ? 'ĐÚNG' : trong ? 'Bỏ trống' : 'SAI', s: ok ? 6 : trong ? 8 : 7 }); };
      r.ct.forEach(c => { if (c[4] == null) dat(c[0], c[1], c[2], c[2] === '#' || (c[0].startsWith('III') ? c[2].split('|').includes(c[1]) : c[1] === c[2])); else y4.forEach((t, j) => dat(c[0] + t, c[1][j] === '*' ? '2 ô' : c[1][j], c[2][j], c[1][j] === c[2][j])); });
      [['Em trả lời', A], ['Đáp án đúng', K], ['Kết quả', Q]].forEach(([t, m]) => w.push([b.title, r.name, r.sbd, r.lop, ma(r), r.tong, t, ...H2.map(c => m.has(c) ? typeof m.get(c) === 'string' ? { v: m.get(c), s: 9 } : m.get(c) : '')])); });
    return buildXlsx([{ name: 'Điểm', cot: 4, title: 'KẾT QUẢ CHẤM PHIẾU TÔ – ' + b.title, sub: [...sub, 'Nhập điểm vào cột Điểm tự luận (ô vàng): cột Điểm toàn bài tự cộng trắc nghiệm với tự luận và làm tròn đến một chữ số thập phân.'], head: ['TT', 'Lớp', 'Số báo danh', 'Họ và tên', 'Mã đề', 'Điểm phần I', 'Điểm phần II', 'Điểm phần III', 'Tổng trắc nghiệm', 'Điểm tự luận', 'Điểm toàn bài', 'Cảnh báo', 'Trường', 'Bài kiểm tra', ...H1], widths: [6, 8, 12, 28, 8, 10, 10, 10, 13, 11, 11, 44, 24, 26, ...H1.map(c => /Điểm/.test(c) ? 9 : 8)], rows: v },
      { name: 'Bài làm từng câu', cot: 7, title: 'BÀI LÀM CỦA HỌC SINH – ' + b.title, sub: ['Mỗi học sinh có 3 dòng: em trả lời, đáp án đúng, kết quả. Xanh: đúng. Đỏ: sai. Vàng: bỏ trống.'], head: ['Bài kiểm tra', 'Họ và tên', 'Số báo danh', 'Lớp', 'Mã đề', 'Tổng trắc nghiệm', '', ...H2], widths: [22, 26, 12, 8, 8, 13, 14, ...H2.map(() => 10)], rows: w }, ...ptSheetTK(b, rows, 6, 5 + v.length)]);
  }
};
/* kiểm tra và chuẩn hoá đáp án; loi: mảng nhận thông báo */
function ptChuanDe(de, loi) {
  Object.keys(de).forEach(m => { const d = de[m], bao = (p, i, t) => loi.push(`Mã đề ${m}, phần ${p} câu ${i + 1}: ${t}`);
    const day = (p, a) => { a = Array.from(a, x => x == null ? '' : String(x)); while (a.length && !a[a.length - 1]) a.pop(); a.forEach((x, i) => { if (!x) bao(p, i, 'còn thiếu đáp án'); }); return a; };
    d.I = day('I', typeof d.I === 'string' ? [...d.I] : d.I).map((x, i) => { x = x.toUpperCase().trim(); if (x && !/^[ABCD#]$/.test(x)) { bao('I', i, `"${x}" không phải A, B, C, D`); return '?'; } return x || '?'; }).join('');
    d.II = day('II', d.II).map((x, i) => { const v = x.toUpperCase().replace(/ĐÚNG/g, 'Đ').replace(/SAI/g, 'S').replace(/[DT]/g, 'Đ').replace(/[F]/g, 'S').replace(/[^ĐS]/g, ''); if (x && v.length !== 4) bao('II', i, `"${x}" phải đủ 4 ý, ví dụ ĐSĐS`); return v.length === 4 ? v : '????'; });
    d.III = day('III', d.III).map((x, i) => x.split('|').map(dapAnTL).map(v => { if (v && !toDuoc(v)) bao('III', i, `"${v}" không tô được trên phiếu (tối đa 4 kí tự, dấu trừ ở ô đầu, dấu phẩy ở ô 2 hoặc 3)`); return v; }).join('|') || '?');
    if (d.I.length > 40) bao('I', 40, 'phiếu chỉ có 40 câu'); if (d.II.length > 8) bao('II', 8, 'phiếu chỉ có 8 câu'); if (d.III.length > 8) bao('III', 8, 'phiếu chỉ có 8 câu');
    if (!d.I.length && !d.II.length && !d.III.length) { delete de[m]; loi.push(`Mã đề ${m} chưa có đáp án nào`); } });
  return de;
}
async function ptDocDS(f) {
  const rows = ghepHoTen(/\.csv$/i.test(f.name) ? parseCSV(await f.text()) : await readXlsx(await f.arrayBuffer())), hi = rows.findIndex(r => r.some(c => /ho va ten|ho ten/.test(norm(c)))); if (hi < 0) throw new Error('Không thấy cột "Họ và tên" – hãy dùng file mẫu danh sách');
  const H = rows[hi].map(norm), c = re => H.findIndex(h => re.test(h)), k = { name: c(/ho va ten|ho ten/), sbd: c(/bao danh|^sbd/), lop: c(/^lop/), truong: c(/truong/) }, S = (r, i) => i < 0 ? '' : String(r[i] == null ? '' : r[i]).trim();
  return ptDanhSo(rows.slice(hi + 1).filter(r => S(r, k.name)).map(r => ({ name: S(r, k.name).replace(/\s+/g, ' '), sbd: S(r, k.sbd), lop: S(r, k.lop), truong: S(r, k.truong) })));
}
function ptDanhSo(L) { const thieu = L.some(h => !so3(h.sbd)); return L.map((h, i) => { const sbd = thieu ? String(i + 1).padStart(3, '0') : h.sbd; return Object.assign({ name: h.name, sbd, so: so3(sbd), lop: h.lop || '', truong: h.truong || '' }, h.stt ? { stt: h.stt } : {}); }); }
let PT_HEN = 0;   /* hoãn vẽ lại bảng để cú bấm nút ngay sau khi gõ điểm không bị mất */
const ptTenF = b => b.title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^\w]+/g, '_').replace(/^_+|_+$/g, '') || 'BaiCham';
const ptTrung = hs => { const d = {}; hs.forEach(h => (d[h.so] = d[h.so] || []).push(h.name)); return Object.keys(d).filter(k => d[k].length > 1).map(k => k + ' (' + d[k].join(', ') + ')'); };

/* ---------- RA ĐỀ TỪ NGÂN HÀNG: Word nhiều mã đề + đáp án đúng mẫu ---------- */
/* Phương án nhắc tới chữ cái phương án khác ("Cả A và B") → giữ nguyên thứ tự cả câu.
   "Tất cả các phương án trên", "Không có phương án nào" ở cuối → giữ ở cuối, chỉ đảo các phương án còn lại. */
function ptDaoPA(o) {
  const n = o.length, g = o.map((_, i) => i), t = o.map(x => String(x).replace(/<[^>]+>/g, ' ').trim());
  if (t.some(x => /^(cả|chỉ|gồm|đáp án|phương án|câu)?\s*\(?[A-D]\)?\s*(,|và|hoặc|;|&|\+)\s*\(?[A-D]\b/i.test(x) && x.length < 40 || /(phương án|đáp án|câu|ý)\s+[A-D]\b/.test(x))) return g;
  if (/^(tất cả|cả (ba|bốn|3|4)|không (có )?(phương án|đáp án|ý|câu) nào|cả hai|(phương án|đáp án|ý kiến) khác)/i.test(t[n - 1])) return xaoTron(g.slice(0, -1)).concat(n - 1);
  return xaoTron(g);
}
/* danh sách mã đề: chữ "101 102 105-110" → ['101','102','105',…] */
function ptDocMa(s) {
  const r = []; for (const x of String(s).split(/[\s,;]+/).filter(Boolean)) { const m = x.match(/^(\d{1,3})\s*[-–]\s*(\d{1,3})$/); if (m) { for (let i = +m[1]; i <= +m[2] && r.length < 200; i++) r.push(maDe3(String(i))); } else r.push(/^\d{1,3}$/.test(x) ? maDe3(x) : ''); }
  return { ma: [...new Set(r.filter(Boolean))], sai: r.some(x => !x), trung: r.filter(Boolean).length !== new Set(r.filter(Boolean)).size };
}
const ptMaNgauNhien = n => { const S = new Set(); while (S.size < n) S.add(String(100 + Math.floor(Math.random() * 900))); return [...S].sort(); };
let PT_DE = null; // đề Word/PDF giáo viên tải lên để trộn
/* Trộn đề: lấy câu một lần, rồi mỗi mã đề đảo câu trong từng phần, đảo A–D, đảo a–d. Trả về nội dung Word từng mã và đáp án. */
async function ptRaDe({ topic, n1, n2, n3, ma, ten, dau = {}, daoCau = true, daoPA = true, daoY = true, goc = false }) {
  const rieng = topic === 'PTDE'; let mc, tf, sa, boSA = 0;
  if (rieng) { if (!PT_DE) throw new Error('Hãy tải đề Word hoặc PDF lên trước'); const S = PT_DE.sa.filter(q => toDuoc(dapAnTL(q.a))); boSA = PT_DE.sa.length - S.length; mc = PT_DE.mc.slice(0, 40); tf = PT_DE.tf.slice(0, 8); sa = S.slice(0, 8); }
  else { const TT = isCH(topic) ? chTopics(topic) : [{ id: topic }], pool = (p, f) => TT.flatMap(t => ((BANKS[t.id] || {})[p] || [])).filter(q => !f || f(q)), chon = (a, n) => shuffledIdx(a.length).slice(0, n).map(i => a[i]);
    mc = chon(pool('mc'), n1); tf = chon(pool('tf'), n2); sa = chon(pool('sa', q => toDuoc(dapAnTL(q.a))), n3); }
  if (!mc.length && !tf.length && !sa.length) throw new Error('Chưa có câu hỏi phù hợp');
  const old = LANG, oldT = TEX_DEC, de = {}, png = new Map();
  const anh = async q => { if (!q.img) return []; if (!png.has(q)) { const A = q.img.html ? [...String(q.img.html).matchAll(/src="(data:image\/[^"]+)"/g)].map(m => m[1]) : []; if (!A.length) { const s = await hinhPNG(q.img); if (s) A.push(s); } png.set(q, A); } return png.get(q); };
  const T = o => texChu(tr(o)).replace(/ ?\(video mô phỏng\)/g, '');
  /* xếp trước thứ tự cho từng mã */
  LANG = 'vi'; const KH = ma.map((m, k) => { const giu = goc && !k, x = a => daoCau && !giu ? xaoTron(a) : a, d = de[m] = { I: '', II: [], III: [] };
    const M = x(mc).map(q => { const o = daoPA && !giu ? ptDaoPA(q.o.map(v => T(v))) : q.o.map((_, i) => i); d.I += 'ABCD'[o.indexOf(q.a || 0)]; return [q, o]; });
    const F = x(tf).map(q => { const o = daoY && !giu ? xaoTron([0, 1, 2, 3]) : [0, 1, 2, 3]; d.II.push(o.map(j => q.s[j][1] ? 'Đ' : 'S').join('')); return [q, o]; });
    const S = x(sa).map(q => { d.III.push(dapAnTL(q.a)); return q; }); return { m, M, F, S }; });
  /* map[mã]: câu và phương án gốc ở từng vị trí, để phân tích gộp các mã; chu: trích câu dẫn */
  const map = {}, chu = {}, trich = t => String(t).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90); KH.forEach(k => map[k.m] = { I: k.M.map(([q, o]) => [mc.indexOf(q), o]), II: k.F.map(([q, o]) => [tf.indexOf(q), o]), III: k.S.map(q => sa.indexOf(q)) }); chu.I = mc.map(q => trich(T(q.q))); chu.II = tf.map(q => trich(T(q.ctx))); chu.III = sa.map(q => trich(T(q.q))); LANG = old;
  let hid = 5000;
  const viet = (ds) => async ({ P, PL, run, pic }) => {
    const nho = new Map(), hinh = async q => { let s = ''; for (const a of await anh(q)) { if (!nho.has(a)) nho.set(a, await pic(a)); const i = ++hid; s += nho.get(a).replace(/<wp:docPr id="\d+"/, `<wp:docPr id="${i}"`).replace(/<pic:cNvPr id="\d+"/, `<pic:cNvPr id="${i}"`); } return s; };
    const o1 = (w, x) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/></w:tcPr>${x}</w:tc>`, cham = (v, d) => v || d;
    const dauDe = m => `<w:tbl><w:tblPr><w:tblW w:w="9354" w:type="dxa"/><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid><w:gridCol w:w="4100"/><w:gridCol w:w="5254"/></w:tblGrid><w:tr>${o1(4100, P(cham(dau.truong, 'TRƯỜNG …………………………').toUpperCase(), { b: true, center: true, sz: 24 }) + P('(Đề có ' + [mc.length, tf.length, sa.length].filter(Boolean).join(' + ') + ' câu)', { i: true, center: true, sz: 22 }))}${o1(5254, P(cham(ten, 'ĐỀ KIỂM TRA').toUpperCase(), { b: true, center: true, sz: 24 }) + P('Môn: ' + cham(dau.mon, '……………………'), { b: true, center: true, sz: 24 }) + P('Thời gian: ' + cham(dau.tg, '……') + ' phút' + (/\d/.test(dau.tg || '') ? ' (không kể thời gian phát đề)' : ''), { i: true, center: true, sz: 22 }))}</w:tr></w:tbl>` + P('MÃ ĐỀ ' + m, { b: true, center: true, sz: 28 }) + P('Họ và tên: ………………………………………… Lớp: ………… SBD: …………', { sz: 24 });
    /* bốn phương án: ngắn thì xếp 1 hàng, vừa thì 2 hàng, dài thì 4 hàng */
    const pa = A => { const L = Math.max(...A.map(x => x.replace(/<br>/g, '    ').length)), c = A.some(x => /<br>/.test(x)) ? 1 : L <= 17 ? 4 : L <= 38 ? 2 : 1, tab = c === 4 ? [2340, 4680, 7020] : c === 2 ? [4680] : []; let s = '';
      for (let i = 0; i < A.length; i += c) s += `<w:p><w:pPr>${tab.length ? `<w:tabs>${tab.map(t => `<w:tab w:val="left" w:pos="${t}"/>`).join('')}</w:tabs>` : ''}<w:spacing w:after="60"/></w:pPr>${A.slice(i, i + c).map((x, j) => (j ? '<w:r><w:tab/></w:r>' : '') + run('ABCD'[i + j] + '. ', { b: true }) + run(x)).join('')}</w:p>`; return s; };
    let b = '';
    for (const [k, { m, M, F, S }] of ds.entries()) {
      if (k) b += '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'; b += dauDe(m);
      if (M.length) { b += P(`PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn. Học sinh trả lời từ câu 1 đến câu ${M.length}. Mỗi câu hỏi chỉ chọn một phương án.`, { b: true }); for (const [i, [q, o]] of M.entries()) b += PL(`Câu ${i + 1}. `, T(q.q)) + await hinh(q) + pa(o.map(j => T(q.o[j]))); }
      if (F.length) { b += P(`PHẦN II. Câu trắc nghiệm đúng sai. Học sinh trả lời từ câu 1 đến câu ${F.length}. Trong mỗi ý a), b), c), d) ở mỗi câu, chọn đúng hoặc sai.`, { b: true }); for (const [i, [q, o]] of F.entries()) b += PL(`Câu ${i + 1}. `, T(q.ctx)) + await hinh(q) + o.map((j, z) => P(`${'abcd'[z]}) ${T(q.s[j][0])}`)).join(''); }
      if (S.length) { b += P(`PHẦN III. Câu trắc nghiệm trả lời ngắn. Học sinh trả lời từ câu 1 đến câu ${S.length}. Đáp án tối đa 4 kí tự.`, { b: true }); for (const [i, q] of S.entries()) b += PL(`Câu ${i + 1}. `, T(q.q)) + await hinh(q); }
      b += P('– HẾT –', { center: true, b: true });
    } return b; };
  const lam = async ds => { LANG = 'vi'; TEX_DEC = ','; try { return await bankToDocx({ title: ten, mc: [], tf: [], sa: [], _dauRieng: true, _them: viet(ds) }); } finally { LANG = old; TEX_DEC = oldT; } };
  return { de, map, chu, so: [mc.length, tf.length, sa.length], boSA, gop: () => lam(KH), le: async bao => { const F = []; for (const [i, x] of KH.entries()) { bao && bao(i + 1); F.push({ name: `De_${x.m}.docx`, data: new Uint8Array(await (await lam([x])).arrayBuffer()) }); } return new Blob([zipStore(F)], { type: 'application/zip' }); } };
}

/* ---------- IN PHIẾU ---------- */
function ptIn(tt, loai, hs) {
  const trang = (hs && hs.length ? hs : [null]).map(h => `<div class="tr">${PHIEU.svg(tt, loai, h)}</div>`).join('');
  const html = `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu trả lời trắc nghiệm</title><style>@page{size:A4 portrait;margin:0}body{margin:0;background:#999}.bar{position:sticky;top:0;padding:10px;background:#8e1f8f;color:#fff;font-family:Arial;display:flex;gap:12px;align-items:center;flex-wrap:wrap}.bar button{font-size:16px;padding:8px 14px;border:0;border-radius:8px;cursor:pointer}.tr{width:210mm;height:296.8mm;background:#fff;margin:8px auto;overflow:hidden;break-after:page}.tr:last-child{break-after:auto}.tr svg{width:210mm;height:297mm;display:block}@media print{.bar{display:none}body{background:#fff}.tr{margin:0}}</style></head><body><div class="bar"><b>📝 ${hs && hs.length ? hs.length + ' phiếu có tên' : 'Phiếu trống'}</b><button onclick="print()">🖨 In phiếu</button><span>Giấy A4, tỉ lệ 100%, một mặt. Phiếu trống: in 1 tờ rồi photocopy đủ số lượng.</span></div>${trang}</body></html>`;
  const w = window.open('', '_blank'); if (!w) { download(new Blob([html], { type: 'text/html;charset=utf-8' }), 'Phieu_tra_loi_trac_nghiem.html'); return toast('Trình duyệt chặn cửa sổ mới – đã tải file phiếu về máy, hãy mở file đó để in.'); }
  w.document.open(); w.document.write(html); w.document.close();
}

/* ---------- GIAO DIỆN ---------- */
let PT_CUR = null; // id bài đang mở
function phieuHTML() {
  const loc = [...new Set(rosterAll().map(r => r.lop).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }));
  const L = PT.all();
  return `${ptCaiHTML()}<p><b>Chấm phiếu tô Huế Smart 7991</b> đủ 3 phần theo Công văn 7991: 40 câu nhiều lựa chọn, 8 câu đúng sai, 8 hoặc 6 câu trả lời ngắn tuỳ loại giấy. Học sinh tô bằng bút chì; giáo viên quét bằng camera điện thoại, hoặc tải ảnh, file PDF từ máy scan. Ảnh được xử lí ngay trên máy này, không gửi lên mạng.</p><p class="note">Huế: thành phố Huế · Smart: thông minh · 7991: thể thức ra đề theo Công văn 7991.</p><div class="pt-tab" id="ptTab">${[['bai', '📝 Bài kiểm tra'], ['lop', '🏫 Lớp'], ['hd', '📘 Hướng dẫn'], ['gt', 'ℹ️ Giới thiệu']].map((x, i) => `<button class="btn${i ? '' : ' main'}" data-pt="${x[0]}">${x[1]}</button>`).join('')}</div>
  <div id="ptT_lop" hidden></div><div id="ptT_hd" hidden><div class="help">${HD_PHIEU}</div></div><div id="ptT_gt" hidden>${PT_GT}</div><div id="ptT_bai">
  <fieldset class="fs"><legend>① Bài kiểm tra</legend><div class="row"><select class="sel" id="ptB"><option value="">➕ Bài mới…</option>${L.map(b => `<option value="${esc(b.id)}" ${b.id === PT_CUR ? 'selected' : ''}>${esc(b.title)} (${b.bai.length} phiếu)</option>`).join('')}</select><input class="inp" id="ptTen" placeholder="Tên bài, ví dụ: Cuối kì I – Giáo dục AI" style="max-width:360px"><button class="btn main" id="ptLuu">💾 Tạo bài</button><button class="btn ghost" id="ptXoa" hidden>🗑 Xoá bài</button><button class="btn" id="ptMCn">☁ Bài trên máy chủ</button><button class="btn ghost" id="ptBXn">🗑 Bài đã xoá</button></div></fieldset>
  <fieldset class="fs"><legend>📄 Loại giấy</legend><div class="row"><select class="sel" id="ptPL" style="max-width:100%">${Object.entries(PT_GIAY).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select><button class="btn" id="ptPX">🖨 In phiếu trống loại này</button></div><div class="pt-gh" id="ptGH"></div><p class="note">Chọn đúng loại giấy học sinh dùng để tô. Cả ba loại theo cấu trúc ba phần của Công văn 7991, đều có 40 câu nhiều lựa chọn và 8 câu đúng sai. Phiếu BÀI KIỂM TRA: bản in A4 và tờ A3 đều chấm được.</p></fieldset>
  <div id="ptThan" hidden>
  <fieldset class="fs"><legend>② Lớp và danh sách học sinh</legend><div id="ptLops"></div><div class="row"><button class="btn" id="ptDsM">⬇ Tải file mẫu</button><label class="btn main">⬆ Tải danh sách lên<input type="file" id="ptDsF" accept=".xlsx,.csv" hidden></label>${loc.length ? `<select class="sel" id="ptDsL"><option value="">hoặc lấy lớp có sẵn…</option>${loc.map(l => `<option value="R${esc(l)}">Lớp ${esc(l)} (danh sách của phần mềm)</option>`).join('')}</select>` : ''}<button class="btn" id="ptDsX">⬇ Tải danh sách về</button></div><div class="row"><button class="btn warm" id="ptDsQ">📷 Quét mã QR danh sách</button><button class="btn" id="ptDsR">📱 Tạo mã QR danh sách</button></div><div class="fb" id="ptDsT"></div></fieldset>
  <fieldset class="fs"><legend>③ Đáp án</legend><div class="row"><button class="btn main" id="ptDaN">✍️ Nhập đáp án bằng tay</button><button class="btn warm" id="ptDaQ">📷 Quét mã QR đáp án</button><button class="btn" id="ptDaR">📱 Tạo mã QR đáp án</button></div><p class="note">hoặc dùng file Excel:</p><div class="row"><button class="btn" id="ptDaM">⬇ Tải mẫu đáp án</button><label class="btn main">⬆ Tải đáp án lên<input type="file" id="ptDaF" accept=".xlsx,.csv" hidden></label><button class="btn" id="ptDaX">⬇ Tải đáp án về</button></div><div class="fb" id="ptDaT"></div>
    <div class="pt-diem"><b>Khai báo điểm</b><table class="adm-table"><thead><tr><th>Phần</th><th>Số câu</th><th>Điểm</th><th>Cả phần</th></tr></thead><tbody>
    <tr><td class="l">I. Nhiều lựa chọn</td><td><input class="num" id="pdN1" type="number" min="0" max="40"></td><td id="pdM1"></td><td><input class="num" id="pdT1" type="number" step="0.25" min="0"></td></tr>
    <tr><td class="l">II. Đúng sai</td><td><input class="num" id="pdN2" type="number" min="0" max="8"></td><td>${[1, 2, 3, 4].map(i => `<label>đúng ${i} ý <input class="num" id="pdY${i}" type="number" step="any" min="0"></label>`).join(' ')}</td><td><input class="num" id="pdT2" type="number" step="0.25" min="0"></td></tr>
    <tr><td class="l">III. Trả lời ngắn</td><td><input class="num" id="pdN3" type="number" min="0" max="8"></td><td id="pdM3"></td><td><input class="num" id="pdT3" type="number" step="0.25" min="0"></td></tr></tbody></table><div class="fb" id="pdF"></div><p class="note">Sửa “Cả phần” của phần II thì phần mềm gợi ý điểm từng ý theo tỉ lệ 12,5% – 25% – 50% – 100%; thầy cô sửa lại từng ô được. Điểm của học sinh là tổng điểm đạt được theo khai báo này, không quy về thang 10.</p></div>
    <div class="row"><button class="btn" id="ptMT">🎲 Trộn đề nhiều mã</button></div></fieldset>
  <fieldset class="fs"><legend>④ In phiếu</legend><div class="form-grid"><label>Trường hoặc hội đồng coi kiểm tra<input id="ptP1" placeholder="Ví dụ: TRƯỜNG THCS A"></label><label>Kì kiểm tra<input id="ptP2" placeholder="Cuối học kì I"></label><label>Ngày kiểm tra<input id="ptP3"></label><label>Phòng số<input id="ptP5"></label><label>Môn<input id="ptP4" placeholder="Để trống để học sinh tự ghi"></label></div><div class="row"><button class="btn main" id="ptPT">🖨 In phiếu trống</button><button class="btn" id="ptPN">🖨 In phiếu có sẵn tên và số báo danh</button></div></fieldset>
  <fieldset class="fs"><legend>⑤ Quét và chấm</legend>${ptDiDong() ? `<div style="margin-bottom:10px">${nutQR('ptQM')}</div>` : ''}<div class="row"><button class="btn warm" id="ptQ">📷 Quét bằng camera</button><label class="btn main">🖼 Chọn ảnh hoặc PDF<input type="file" id="ptF" accept="image/*,application/pdf" multiple hidden></label><button class="btn" id="ptQR">📱 Quét bằng điện thoại (hiện mã QR)</button></div><div class="fb" id="ptFT"></div></fieldset>
  <fieldset class="fs"><legend>⑥ Kết quả và cảnh báo</legend><div id="ptKQ"></div></fieldset></div></div>`;
}
function phieuBind() {
  if (!$('#ptB')) return; const cur = () => PT.get(PT_CUR), fb = (id, k, m) => { const e = $(id); if (e) feedback(e, k, m); }, tenF = ptTenF;
  const veDS = b => { if (PT_VELOP) PT_VELOP(); const t = ptTrung(b.hs); fb('#ptDsT', !b.hs.length ? '' : t.length ? 'bad' : 'good', !b.hs.length ? 'Chưa có danh sách: vẫn chấm được, kết quả hiện theo số báo danh.' : `✔ ${b.hs.length} học sinh · số tô trên phiếu từ ${esc(b.hs.map(h => h.so).sort()[0])} đến ${esc(b.hs.map(h => h.so).sort().slice(-1)[0])}` + (t.length ? `<br>⚠️ Trùng 3 chữ số cuối: ${esc(t.slice(0, 8).join('; '))}${t.length > 8 ? '…' : ''}. <button class="btn sm" id="ptDsS">Đánh lại 001, 002, 003…</button>` : '')); if ($('#ptDsS')) $('#ptDsS').onclick = () => { const x = cur(); x.hs = ptDanhSo(x.hs.map(h => Object.assign({}, h, { sbd: '' }))); PT.put(x); veDS(x); veKQ(); toast('Đã đánh lại số báo danh – hãy tải danh sách về để phát cho học sinh'); }; };
  const veDA = (b, loi) => { const D = Object.keys(b.de).sort(); fb('#ptDaT', loi && loi.length ? 'bad' : D.length ? 'good' : '', (D.length ? `✔ ${D.length} mã đề: ` + D.map(d => `<b>${d}</b> (${b.de[d].I.length} + ${b.de[d].II.length} + ${b.de[d].III.length} câu)`).join(', ') : 'Chưa có đáp án.') + (loi && loi.length ? '<br>⚠️ ' + loi.slice(0, 10).map(esc).join('<br>⚠️ ') + (loi.length > 10 ? `<br>… và ${loi.length - 10} lỗi khác` : '') : '')); };
  const vd = x => String(tron4(x)).replace('.', ','), veDiem = b => { const d = b.diem, D = ptDiem(b), g = (i, v) => $(i).value = tron4(v); g('#pdN1', d.n1); g('#pdT1', d.t1); g('#pdN2', d.n2); g('#pdT2', d.n2 * d.tf[4]); [1, 2, 3, 4].forEach(k => g('#pdY' + k, d.tf[k])); g('#pdN3', d.n3); g('#pdT3', d.t3); $('#pdM1').textContent = d.n1 ? vd(D.mc) + ' điểm/câu' : '–'; $('#pdM3').textContent = d.n3 ? vd(D.sa) + ' điểm/câu' : '–';
    const l = ptLechCau(b), g4 = d.tf.some((x, i) => i && x < d.tf[i - 1]); feedback($('#pdF'), l.length || g4 ? 'bad' : 'good', `Tổng điểm khai báo: <b>${vd(ptTongDiem(d))}</b>` + (g4 ? '<br>⚠️ Điểm đúng nhiều ý đang thấp hơn điểm đúng ít ý' : '') + l.slice(0, 6).map(t => '<br>⚠️ ' + esc(t)).join('')); };
  const napDA = (b, de, r) => { ptNapDA(b, de, r); veDiem(b); };
  const veKQ = () => { const b = cur(); if (b && $('#ptKQ')) ptBang(b, $('#ptKQ')); };
  $('#ptPL').onchange = e => { store.set('HTAI_phieuGiay', e.target.value); const b = cur(); if (!b) return; b.giay = e.target.value; PT.put(b); mo(); };
  $('#ptPX').onclick = () => ptIn(tt(), $('#ptPL').value);
  const mo = () => { const b = cur(); setTimeout(ptGiayHinh, 0); $('#ptPL').value = b ? ptGiay(b) : ptGiay({ giay: store.get('HTAI_phieuGiay', '8') }); $('#ptThan').hidden = !b; $('#ptXoa').hidden = !b; $('#ptLuu').textContent = b ? '💾 Đổi tên' : '💾 Tạo bài'; $('#ptTen').value = b ? b.title : ''; if (!b) return; veDS(b); veDA(b); veDiem(b); veKQ(); if (b.bai.length || PTM.on()) PTM.hen(b.id, 300); };
  const lamMoi2 = () => { const b = cur(); if (!b) return; const n = $('#ptB').selectedOptions[0]; if (n) n.textContent = `${b.title} (${b.bai.length} phiếu)`; veDS(b); veDA(b); veDiem(b); veKQ(); };
  const lamMoi = () => { const s = $('#ptB'); s.innerHTML = '<option value="">➕ Bài mới…</option>' + PT.all().map(b => `<option value="${esc(b.id)}" ${b.id === PT_CUR ? 'selected' : ''}>${esc(b.title)} (${b.bai.length} phiếu)</option>`).join(''); mo(); themMay(); };
  /* bài khai ở máy khác (cùng tài khoản) tự hiện trong danh sách, không cần quét mã QR */
  let MAY = []; const locMay = L => L.filter(d => d.owner === CITY.U.uid).map(d => { try { return Object.assign(d, { _pt: JSON.parse(d.json).id }); } catch (_) { return null; } }).filter(Boolean), themMay = () => { const s = $('#ptB'); if (!s) return; $$('optgroup', s).forEach(o => o.remove()); const co = new Set(PT.all().map(b => b.id)), X = MAY.filter(d => !co.has(d._pt)); if (!X.length) return; const g = document.createElement('optgroup'); g.label = '☁ Bài của tôi trên máy chủ'; X.forEach(d => { const o = document.createElement('option'); o.value = 'M:' + d._pt; o.textContent = `☁ ${d.title} (${d.n || 0} phiếu)`; g.appendChild(o); }); s.appendChild(g); };
  if (PTM.on()) PTM.danhSach().then(L => { MAY = locMay(L); themMay(); }).catch(() => {});
  $('#ptB').onchange = e => { const v = e.target.value; if (v.startsWith('M:')) { const d = MAY.find(x => x._pt === v.slice(2)), r = JSON.parse(d.json); r.bai = r.bai || []; r.hs = r.hs || []; r.de = r.de || {}; PT.ghi(r); PT_CUR = r.id; return lamMoi(); } PT_CUR = v || null; mo(); }; $('#ptMCn').onclick = () => ptMayChu(lamMoi); $('#ptBXn').onclick = async () => { if (!PTM.on() && !(typeof CITY !== 'undefined' && CITY.on() && await cityLogin())) return toast('Cần đăng nhập máy chủ'); ptBaiXoa(async () => { MAY = locMay(await PTM.danhSach()); lamMoi(); }); };
  PTM.ve = (id, doi) => { if (id !== PT_CUR || !$('#ptKQ')) return; const o = $('#ptDBt'); if (o) o.innerHTML = PTM.dong(id); if (doi && !$('#ptCam') && !document.querySelector('#ptX.show, #cfBox.show') && !$('#ptThan').contains(document.activeElement && document.activeElement.matches('input, select') ? document.activeElement : null)) { lamMoi2(); toast('☁ Đã lấy phiếu mới từ máy khác'); } };
  $('#ptLuu').onclick = () => { let b = cur(); const nay = new Date(), t = $('#ptTen').value.trim() || (b ? b.title : `Bài chấm ${nay.getDate()}-${nay.getMonth() + 1} ${nay.getHours()}h${String(nay.getMinutes()).padStart(2, '0')}`); if (b) b.title = t; else { b = ptBaiMoi(t, $('#ptPL').value); PT_CUR = b.id; } PT.put(b); if (!PT.get(b.id)) return toast('✘ Máy này không lưu được dữ liệu: hãy tắt chế độ ẩn danh hoặc giải phóng bộ nhớ trình duyệt'); const moi = $('#ptThan').hidden; lamMoi(); toast(moi ? '✔ Đã tạo bài – làm tiếp mục ② và ③' : '✔ Đã đổi tên bài'); if (moi) setTimeout(() => $('#ptThan') && $('#ptThan').scrollIntoView({ behavior: 'smooth', block: 'start' }), 150); };
  $('#ptXoa').onclick = () => { const b = cur(); ptXoaBai(b.id, b.title, b.bai.length, () => { MAY = MAY.filter(d => d._pt !== b.id); lamMoi(); }); };
  ptMoRong(cur, () => { const b = cur(); if (b) lamMoi2(); });
  $('#ptDsM').onclick = () => download(PT_XL.mauDS(), 'Mau_danh_sach_cham_phieu.xlsx');
  $('#ptDsQ').onclick = () => quetQR({ loai: 'ds', nhan: async o => { if (await maDSBai(o, cur())) lamMoi2(); } }); $('#ptDsR').onclick = () => { const b = cur(); maDanhSach(maNhomLop(b.hs), b.title); };
  $('#ptDaQ').onclick = () => quetQR({ loai: 'da', nhan: async o => { if (await maNhanDA(o, cur())) lamMoi2(); } }); $('#ptDaR').onclick = () => maDapAn(cur());
  $('#ptDsX').onclick = () => { const b = cur(); b.hs.length ? download(PT_XL.ds(b), 'DanhSach_' + tenF(b) + '.xlsx') : toast('Bài này chưa có danh sách'); };
  $('#ptDsF').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const b = cur(); b.hs = await ptDocDS(f); if (!b.hs.length) throw new Error('File chưa có học sinh nào'); b.lops = []; PT.put(b); veDS(b); veKQ(); } catch (er) { fb('#ptDsT', 'bad', '✘ ' + esc(er.message)); } };
  if ($('#ptDsL')) $('#ptDsL').onchange = e => { const v = e.target.value; if (!v) return; const b = cur(), o = v[0] === 'T' ? lopThe.get(v.slice(1)) : null; b.hs = ptDanhSo(o ? o.hs.map(h => ({ name: h.name, sbd: h.sbd || h.stt, lop: o.lop, truong: o.truong })) : rosterAll().filter(r => r.lop === v.slice(1)).map(r => ({ name: r.name, sbd: r.sbd, lop: r.lop, truong: r.truong }))); b.lops = []; PT.put(b); veDS(b); veKQ(); };
  $('#ptDaM').onclick = () => download(PT_XL.mauDA(), 'Mau_dap_an_phieu_to.xlsx');
  $('#ptDaX').onclick = () => { const b = cur(); Object.keys(b.de).length ? download(PT_XL.dapAn(b.de, b.title), 'DapAn_' + tenF(b) + '.xlsx') : toast('Bài này chưa có đáp án'); };
  $('#ptDaF').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const b = cur(), r = await PT_XL.docDA(f); napDA(b, r.de); veDA(b, r.loi); veKQ(); } catch (er) { fb('#ptDaT', 'bad', '✘ ' + esc(er.message)); } };
  const PDS = ['#pdN1', '#pdT1', '#pdN2', '#pdT2', '#pdY1', '#pdY2', '#pdY3', '#pdY4', '#pdN3', '#pdT3'];
  PDS.forEach(i => $(i).onchange = () => { const b = cur(), d = b.diem, v = (q, m = 1e9) => clamp(parseFloat($(q).value) || 0, 0, m); d.n1 = Math.round(v('#pdN1', 40)); d.t1 = v('#pdT1'); d.n2 = Math.round(v('#pdN2', 8)); d.n3 = Math.round(v('#pdN3', 8)); d.t3 = v('#pdT3');
    if (i === '#pdT2') { const m = d.n2 ? v('#pdT2') / d.n2 : 0; d.tf = PT_TL.map(t => tron4(t * m)); } else d.tf = [0, 1, 2, 3, 4].map(k => k ? v('#pdY' + k) : 0); d.tay = true; PT.put(b); veDiem(b); clearTimeout(PT_HEN); PT_HEN = setTimeout(() => $('#ptKQ') && veKQ(), 450); });
  $('#ptMT').onclick = () => moTron(PT_CUR);
  const tt = () => ({ hoiDong: $('#ptP1').value.trim(), ki: $('#ptP2').value.trim(), ngay: $('#ptP3').value.trim(), mon: $('#ptP4').value.trim(), phong: $('#ptP5').value.trim() });
  { const O = ['#ptP1', '#ptP2', '#ptP3', '#ptP4', '#ptP5'], N = store.get('HTAI_phieuThongTin', {}); O.forEach(i => { $(i).value = N[i] || ''; $(i).oninput = () => { N[i] = $(i).value; store.set('HTAI_phieuThongTin', N); }; }); }
  $('#ptPT').onclick = () => ptIn(tt(), $('#ptPL').value); $('#ptPN').onclick = () => { const b = cur(); if (!b.hs.length) return toast('Hãy tải danh sách học sinh ở mục ② trước'); if (ptTrung(b.hs).length) return toast('Danh sách còn trùng số báo danh – hãy sửa ở mục ② trước'); ptIn(tt(), $('#ptPL').value, b.hs); };
  const sanSang = () => { const b = cur(); if (!Object.keys(b.de).length) { toast('Hãy tải đáp án lên ở mục ③ trước'); return null; } return b; };
  $('#ptQ').onclick = () => { if (sanSang()) ptCamera(PT_CUR, veKQ); };
  $('#ptF').onchange = async e => { const F = [...e.target.files]; e.target.value = ''; if (!F.length || !sanSang()) return; await ptTuFile(PT_CUR, F, m => fb('#ptFT', '', m)); lamMoi(); };
  if ($('#ptQM')) $('#ptQM').onclick = () => quetQR();
  $('#ptQR').onclick = async () => { const b = sanSang(); if (!b) return; const base = pubBase(); if (!base) return toast('Hãy nhập địa chỉ web của phần mềm ở thẻ 🔗 Phát đề trước'); const o = { i: b.id, t: b.title, g: b.giay, s: b.truongId || lopThe.sid() || undefined, d: b.diem, k: Object.entries(b.de).map(([m, d]) => [m, d.I, d.II.join(' '), d.III.join(' ')]) }, L = base + '#phieu=', h = b.hs.map(x => [x.sbd, x.name, x.lop]);
    if (PTM.on() && await PTM.dongBo(b.id)) return showQR(base + '#quet=' + b.id, 'Quét phiếu bằng điện thoại', CANH_BAO_ZALO + 'Quét xong, điện thoại vào thẳng bài <b>' + esc(b.title) + '</b> và mở camera để chấm. Đăng nhập cùng tài khoản với máy tính này. Phiếu quét được tự hiện lại trên máy tính.');
    let l = L + await ptNen(Object.assign({ h }, o)), gon = false; if (l.length > 2300) { l = L + await ptNen(o); gon = true; } if (l.length > 2800) return toast('Đáp án quá dài cho mã QR – hãy mở phần mềm trên điện thoại và tải file đáp án lên'); showQR(l, 'Quét phiếu bằng điện thoại', CANH_BAO_ZALO + 'Mã này có chứa đáp án, không cho học sinh xem.' + (gon && h.length ? ' Danh sách dài nên không nằm trong mã: trên điện thoại hãy tải file danh sách lên ở mục ②.' : '') + ' Kết quả nằm trên điện thoại, xuất Excel hoặc lưu vào 📊 Kết quả từ đó.'); };
  mo();
}

/* ---------- BẢNG KẾT QUẢ ---------- */
/* ghép các trang ảnh JPEG thành một file PDF khổ A4 */
function ptGhep(anh, W, HH) {
  const P = [], VT = []; let dai = 0; const ghi = x => { const u = typeof x === 'string' ? new TextEncoder().encode(x) : x; P.push(u); dai += u.length; }, vat = (n, ...x) => { VT[n] = dai; ghi(n + ' 0 obj\n'); x.forEach(ghi); ghi('\nendobj\n'); };
  ghi('%PDF-1.4\n'); vat(1, '<</Type/Catalog/Pages 2 0 R>>'); vat(2, `<</Type/Pages/Count ${anh.length}/Kids[${anh.map((_, i) => 3 + i * 3 + ' 0 R').join(' ')}]>>`);
  anh.forEach((a, i) => { const k = 3 + i * 3, l = 'q 595 0 0 842 0 0 cm /A Do Q'; vat(k, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</A ${k + 1} 0 R>>>>/Contents ${k + 2} 0 R>>`); vat(k + 1, `<</Type/XObject/Subtype/Image/Width ${W}/Height ${HH}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${a.length}>>\nstream\n`, a, '\nendstream'); vat(k + 2, `<</Length ${l.length}>>\nstream\n${l}\nendstream`); });
  const x0 = dai; ghi(`xref\n0 ${VT.length}\n0000000000 65535 f \n${VT.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${VT.length}/Root 1 0 R>>\nstartxref\n${x0}\n%%EOF`); return new Blob(P, { type: 'application/pdf' });
}
/* ---------- PHIẾU ĐÃ CHẤM: vẽ dấu lên ảnh phiếu ----------
   Ô học sinh tô: XANH = đúng, ĐỎ = sai, CAM = tô 2 đáp án · vòng xanh mảnh: đáp án đúng mà em chưa tô · câu đúng: không đánh dấu ở số câu
   Câu sai: số câu (phần I) nền đỏ, ô vuông đỏ cạnh chữ "Câu" (phần II, III) · tô sai quy cách (2 đáp án, bỏ trống): màu cam */
function ptLoiCau(r) {
  const o = []; r.ct.forEach(c => { const [p, i] = c[0].split('.'), a = c[1], k = c[2]; let m = '';
    if (p === 'I') m = k === '#' || a === k ? '' : a === '2 ô' || a === '–' ? 'cam' : 'do';
    else if (p === 'II') { const S = [...k].map((x, j) => a[j] === x ? '' : /[*–]/.test(a[j] || '–') ? 'cam' : 'do'); m = S.includes('do') ? 'do' : S.includes('cam') ? 'cam' : ''; }
    else m = k.split('|').includes(a) ? '' : a === '–' || /\*/.test(a) ? 'cam' : 'do';
    if (m) o.push([p, +i - 1, m]); }); return o;
}
function ptVeCham(g, x, K, r, k) {
  const NG = PHIEU.NG[x.loai || 8], tron = (X, Y, mau) => { g.beginPath(); g.arc(X * k, Y * k, 17 * k, 0, 7); g.globalAlpha = .5; g.fillStyle = mau; g.fill(); g.globalAlpha = 1; vong(X, Y, mau, 7.5); }, vong = (X, Y, mau, w = 4) => { g.lineWidth = Math.max(1.5, w * k); g.strokeStyle = mau; g.beginPath(); g.arc(X * k, Y * k, 20.5 * k, 0, 7); g.stroke(); }, [S0, D0] = ptGocTo(x), XANH = '#00a152', DO = '#e02020', CAM = '#ff8f00', HAI = ptHaiO(g, x, k), loiO = p => !!r && r.nang.some(t => (p === 'S' ? /báo danh/i : /mã đề/i).test(t)); g.save();
  NG.forEach(n => { if (n.k === 'S' || n.k === 'D') { const d = (n.k === 'S' ? S0 : D0)[n.i]; n.o.forEach(([v, X, Y]) => { if (d === '*' ? HAI(n).includes(v) : v === d) d === '*' || loiO(n.k) ? tron(X, Y, DO) : vong(X, Y, '#1565c0', 6); }); return; }
    if (!K || n.c >= K[n.k].length) return; const bai = n.k === 'I' ? x.I[n.c] || '' : x[n.k][n.c] || '', hs = n.k === 'I' ? bai : bai[n.i] || '', T3 = n.k === 'III' ? K.III[n.c].split('|') : null, da = n.k === 'I' ? K.I[n.c] : n.k === 'II' ? K.II[n.c][n.i] : (T3.includes(bai.replace(/_/g, '')) ? bai : T3[0])[n.i] || '', hai = hs === '*' ? HAI(n) : '';
    n.o.forEach(([v, X, Y]) => { if (hs === '*' ? hai.includes(v) : v === hs) tron(X, Y, hs === '*' ? CAM : v === da || da === '#' ? XANH : DO); else if (v === da) vong(X, Y, XANH); }); });
  g.lineWidth = Math.max(2, 7.5 * k);
  ['S', 'D'].forEach(p => { if (!loiO(p)) return; const X = NG.filter(n => n.k === p).map(n => n.o[0][1]); g.strokeStyle = DO; g.strokeRect((X[0] - 27) * k, 672 * k, (X[2] - X[0] + 54) * k, 645 * k); }); /* số báo danh, mã đề sai: khung đỏ */
  if (r && r.co) ptLoiCau(r).forEach(([p, i, m]) => { const n = NG.find(z => z.k === p && z.c === i), mau = m === 'do' ? DO : CAM, X = n.o[0][1]; if (p === 'I') { const cx = X - 45, cy = n.o[0][2]; g.globalAlpha = .42; g.fillStyle = mau; g.fillRect((cx - 25) * k, (cy - 18) * k, 50 * k, 36 * k); g.globalAlpha = 1; g.strokeStyle = mau; g.strokeRect((cx - 25) * k, (cy - 18) * k, 50 * k, 36 * k); }
    else { let cx, cy; if (p === 'II') { cx = (n.o[0][1] + n.o[1][1]) / 2 + 56; cy = 2097; } else { const L = NG.filter(z => z.k === 'III' && z.c === i), a = L[0].o[1][1], b = L[3].o[0][1]; cx = (a + b) / 2 + 58; cy = 2475; } g.fillStyle = mau; g.fillRect((cx - 13) * k, (cy - 13) * k, 26 * k, 26 * k); } });
  g.restore();
}
/* những ô đã tô ở một cột bị tô 2 đáp án: lấy theo lúc quét; phiếu quét từ bản cũ thì đo lại độ đậm ngay trên ảnh */
function ptHaiO(g, x, k) {
  const M = new Map(x.hai || []); let d = null; const W = g.canvas.width, H = g.canvas.height;
  return n => { const m = ptMaO(n); if (M.has(m)) return M.get(m); if (n.k === 'II') return 'ĐS'; if (!d) d = g.getImageData(0, 0, W, H).data; const V = n.o.map(([v, X, Y]) => { let s = 0, c = 0; for (let j = -9; j <= 9; j += 3) for (let i = -9; i <= 9; i += 3) { const q = (Math.round((Y + j) * k) * W + Math.round((X + i) * k)) * 4; s += d[q] + d[q + 1] + d[q + 2]; c += 3; } return [v, s / c]; }), a = Math.min(...V.map(t => t[1])), b = Math.max(...V.map(t => t[1])), S = V.slice().sort((p, q) => p[1] - q[1]);
    const o = b - a < 25 ? '' : S.filter((t, i) => i < 2 || t[1] < a + (b - a) * .5).map(t => t[0]).join(''); M.set(m, o); return o; };
}
/* ảnh nền một phiếu: ảnh đã quét; máy này không có ảnh thì dựng lại phiếu từ những ô đã đọc */
async function ptNenPhieu(x) {
  const bl = await PT.anhLay(x.id), im = new Image(), c = document.createElement('canvas'), k = .4; c.width = 975; c.height = 1356; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  if (bl) { const u = URL.createObjectURL(bl); try { await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = u; }); c.width = im.width; c.height = im.height; g.drawImage(im, 0, 0); return [c, im.width / 2438, true]; } catch (_) {} finally { URL.revokeObjectURL(u); } }
  const u = URL.createObjectURL(new Blob([PHIEU.svg({}, x.loai || 8, null).replace('<svg ', '<svg width="2480" height="3508" ')], { type: 'image/svg+xml' })); try { await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = u; }); g.drawImage(im, -18 * k, -50 * k, 2480 * k, 3508 * k); } finally { URL.revokeObjectURL(u); }
  g.fillStyle = '#555'; const [S0, D0] = ptGocTo(x); PHIEU.NG[x.loai || 8].forEach(n => { const v = n.k === 'S' ? S0[n.i] : n.k === 'D' ? D0[n.i] : n.k === 'I' ? x.I[n.c] : (x[n.k][n.c] || '')[n.i]; const h = v === '*' ? (new Map(x.hai || [])).get(ptMaO(n)) || '' : ''; n.o.forEach(([t, X, Y]) => { if (t === v || h.includes(t)) { g.beginPath(); g.arc(X * k, Y * k, 15 * k, 0, 7); g.fill(); } }); }); return [c, k, false];
}
/* PDF trả học sinh CHỈ dùng ảnh chụp thật, không bao giờ xuất phiếu vẽ lại. Trả về các phiếu có ảnh trên máy này; thiếu thì mời quét lại */
async function ptCoAnh(rows, b) {
  const co = await Promise.all(rows.map(r => PT.anhLay(r.x.id))), A = rows.filter((_, i) => co[i]), T = rows.length - A.length; if (!T) return A;
  const vi = `Ảnh chỉ nằm ở nơi đã quét. Phiếu quét trong Zalo hoặc ở máy khác thì ở đây chỉ có điểm, không có ảnh. <b>Quét lại các phiếu này</b> là có ảnh ngay, điểm và phần đã sửa vẫn giữ nguyên, không bị tính trùng.`;
  if (A.length) return await confirmBox('Có phiếu chưa có ảnh chụp', `<b>${T}/${rows.length}</b> phiếu chưa có ảnh chụp trên máy này. ${vi}`, `Xuất ${A.length} phiếu có ảnh`) ? A : null;
  if (await confirmBox('Chưa có ảnh chụp', `Cả <b>${T}</b> phiếu chưa có ảnh chụp trên máy này nên chưa xuất được. ${vi}`, '📷 Quét lại để lấy ảnh')) ptCamera(b.id, () => { if ($('#ptBox.show') || !ptDiDong()) { const o = $('#ptKQ'); if (o && PT.get(b.id)) ptBang(PT.get(b.id), o); } else moPhieu(b.id); }); return null;
}
/* HỎI TRƯỚC KHI XOÁ: trả về 'han' (vĩnh viễn), 'tam' (còn khôi phục được) hoặc null (huỷ) */
function hoiXoa(ten, gi, coTam = true) {
  return new Promise(ok => { const xong = v => { closeModal('hxBox'); ok(v); };
    const ov = modal('hxBox', '⚠️ Cảnh báo xoá', `<p>${gi}</p><div style="border:3px solid #d00000;background:#fff0f0;color:#b00000;border-radius:12px;padding:14px;display:flex;gap:12px;align-items:center"><span style="flex:none;width:44px;height:44px;border-radius:50%;background:#d00000;color:#fff;font-size:32px;font-weight:900;line-height:44px;text-align:center">!</span><b>Nếu xoá vĩnh viễn thì sẽ KHÔNG BAO GIỜ khôi phục lại được. Bạn chắc chắn chứ?</b></div><div style="display:flex;flex-direction:column;gap:10px;margin-top:16px"><button class="btn" id="hxY" style="background:#d00000;color:#fff">YES – Xoá vĩnh viễn</button>${coTam ? '<button class="btn main" id="hxT">NO – Chỉ xoá tạm (còn khôi phục được)</button>' : ''}<button class="btn" id="hxN">HUỶ (Cancel) – Không xoá</button></div>`, ' ', true);
    ov.style.zIndex = 2300; $('#hxY').onclick = () => xong('han'); if ($('#hxT')) $('#hxT').onclick = () => xong('tam'); $('#hxN').onclick = () => xong(null); const x = ov.querySelector('.x'); if (x) x.onclick = () => xong(null); });
}
/* xoá phiếu: tạm thì vào Thùng rác của bài; vĩnh viễn thì xoá cả bài làm, điểm và ảnh, trên mọi máy */
async function ptXoaPhieu(bid, ids, ten, gi) {
  if (!await canMK('Xoá phiếu đã chấm.')) return false; const k = await hoiXoa(ten, gi); if (!k) return false; const b = PT.get(bid), S = new Set(ids); b.bai = b.bai.filter(z => !S.has(z.id));
  if (k === 'tam') { PT.put(b); ids.forEach(i => PT.anhXoa(i)); toast('✔ Đã chuyển vào 🗑 Thùng rác'); }
  else { b.rac = (b.rac || []).filter(z => !S.has(z.id)); b.xoa = [...new Set([...(b.xoa || []), ...ids])]; PT.ghi(b); PTM.hen(bid, 300); ids.forEach(i => PT.anhBo(i)); toast('✔ Đã xoá vĩnh viễn'); }
  return true;
}
/* xoá cả bài chấm trên mọi máy. Vĩnh viễn: máy chủ chỉ còn dấu "đã xoá" không có dữ liệu, để máy khác không gửi lại bài cũ lên */
const ptRong = r => { const id = r.id; Object.keys(r).forEach(k => delete r[k]); Object.assign(r, { id, title: '', bai: [], rac: [], hs: [], de: {}, xoaHan: 1, boBai: Date.now(), cau: Date.now() }); };
async function ptXoaBai(id, ten, n, xong) {
  if (!await canMK(`Xoá bài chấm <b>${esc(ten)}</b>.`)) return; const may = PTM.on(), k = await hoiXoa(ten, `Xoá bài <b>${esc(ten)}</b> cùng danh sách, đáp án và <b>${n}</b> phiếu đã quét, trên cả điện thoại và máy tính.${may ? '' : ' <b>Chưa đăng nhập máy chủ nên không xoá tạm được.</b>'}`, may); if (!k) return;
  if (may) { try { if (k === 'tam' && PT.get(id)) await PTM.dongBo(id); await PTM.suaMay(id, k === 'han' ? ptRong : r => { r.boBai = r.cau = Date.now(); }); } catch (e) { if (![403, 404].includes(e.code)) return toast('✘ Chưa xoá được: ' + (e.message || 'mất mạng')); if (k === 'tam') return toast('✘ Bài này chưa lên máy chủ nên không xoá tạm được'); } }
  clearTimeout(PTM._h[id]); const b = PT.get(id); PT.del(id); if (k === 'han' && b) [...b.bai, ...(b.rac || [])].forEach(x => PT.anhBo(x.id)); if (PT_CUR === id) PT_CUR = null; toast(k === 'han' ? '✔ Đã xoá vĩnh viễn ' + ten : '✔ Đã xoá tạm – lấy lại ở 🗑 Bài đã xoá'); xong && xong();
}
async function ptBaiXoa(xong) {
  modal('ptBX', '🗑 Bài đã xoá', '<div id="ptBXb"><p class="note">⏳</p></div>', `<button class="btn ghost" onclick="closeModal('ptBX')">Đóng</button>`); try { await PTM.danhSach(); } catch (e) { $('#ptBXb').innerHTML = `<p class="rv-no">✘ ${esc(e.message)}</p>`; return; }
  const L = PTM.daXoa; $('#ptBXb').innerHTML = L.map((d, i) => `<div class="pt-t"><b>${esc(d.title)}</b> · ${d.n || 0} phiếu<div class="row"><button class="btn main" data-kb="${i}">↩ Khôi phục</button><button class="btn ghost" data-kh="${i}">Xoá vĩnh viễn</button></div></div>`).join('') || '<p class="note">Không có bài nào.</p>';
  $$('#ptBXb [data-kh]').forEach(n => n.onclick = async () => { const d = L[+n.dataset.kh]; if (!await canMK('Xoá vĩnh viễn bài chấm.') || !await hoiXoa(d.title, `Xoá bài <b>${esc(d.title)}</b> cùng ${d.n || 0} phiếu.`, false)) return; try { await PTM.suaMay(String(d._id).replace(/^PT_/, ''), ptRong); toast('✔ Đã xoá vĩnh viễn'); closeModal('ptBX'); xong && xong(); } catch (e) { toast('✘ ' + e.message); } });
  $$('#ptBXb [data-kb]').forEach(n => n.onclick = async () => { n.disabled = true; const d = L[+n.dataset.kb]; try { await PTM.suaMay(String(d._id).replace(/^PT_/, ''), r => { delete r.boBai; r.cau = Date.now(); }); toast('✔ Đã khôi phục ' + d.title); closeModal('ptBX'); xong && xong(); } catch (e) { n.disabled = false; toast('✘ ' + e.message); } });
}
/* nén JPEG ở luồng riêng (nhiều ảnh cùng lúc, không khựng màn hình); máy cũ không có thì nén kiểu thường */
let PT_THO = null; const ptNenAnh = (() => {
  const co = typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' && typeof createImageBitmap !== 'undefined'; let so = 0; const cho = new Map();
  const thuong = c => new Promise(ok => c.toBlob(ok, 'image/jpeg', .72));
  const mo = () => { const u = URL.createObjectURL(new Blob(["onmessage=async e=>{const [n,b]=e.data;try{const c=new OffscreenCanvas(b.width,b.height);c.getContext('2d',{willReadFrequently:true}).drawImage(b,0,0);b.close();postMessage([n,await c.convertToBlob({type:'image/jpeg',quality:.72})])}catch(_){postMessage([n,null])}}"], { type: 'text/javascript' }));
    const xong = (n, z) => { const f = cho.get(n); cho.delete(n); if (f) f(z); };
    PT_THO = Array.from({ length: Math.max(2, Math.min(4, (navigator.hardwareConcurrency || 4) - 1)) }, () => { const w = new Worker(u); w.onmessage = e => xong(...e.data); w.onerror = () => { PT_THO = []; [...cho.keys()].forEach(n => xong(n, null)); }; return w; }); };
  return async c => { if (!co) return thuong(c); try { if (!PT_THO) mo(); if (!PT_THO.length) return thuong(c); const b = await createImageBitmap(c), n = ++so, z = await new Promise(ok => { cho.set(n, ok); setTimeout(() => { if (cho.has(n)) { cho.delete(n); ok(null); } }, 15000); PT_THO[n % PT_THO.length].postMessage([n, b], [b]); }); return z || thuong(c); } catch (_) { return thuong(c); } };
})();
/* một trang phiếu đã chấm (JPEG). Vẽ xong thì cất lại trên máy: lần sau xuất là có ngay; sửa điểm, đáp án, tên thì tự vẽ lại */
const PT_DANGVE = new Map();
async function ptTrang(b, r) {
  const g0 = PT.get(b.id), ten = g0 ? g0.title : b.title, K = b.de[r.de] || (r.co && Object.keys(b.de).length === 1 ? Object.values(b.de)[0] : null), x = r.x, khoa = JSON.stringify([2, ten, r.name, r.lop, r.sbd, r.de, r.co, r.p1, r.p2, r.p3, r.tong, r.nang, K, x.sbd, x.de, x.loai, x.I, x.II, x.III, x.hai, x.goc, x.gach]);
  const cu = PT_DANGVE.get(r.id); if (cu && cu.khoa === khoa) return cu.p;
  const p = (async () => { const co = await PT.anhLay('T:' + r.id); if (co && co.khoa === khoa && co.b) return co.b;
    const W = 1000, HH = 1414, Z = 1.3, v2 = x => String(Math.round(x * 100) / 100).replace('.', ','), [nen, k, that] = await ptNenPhieu(x); ptVeCham(nen.getContext('2d'), x, K, r, k);
    const c = document.createElement('canvas'); c.width = W * Z; c.height = Math.round(HH * Z); const g = c.getContext('2d'), chu = (t, x, y, s, d, a = 'left', m = '#000') => { g.font = `${d ? 'bold ' : ''}${s}px "Times New Roman", Times, serif`; g.textAlign = a; g.fillStyle = m; g.fillText(t, x, y); }; g.scale(Z, Z); g.imageSmoothingQuality = 'medium'; g.fillStyle = '#fff'; g.fillRect(0, 0, W, HH); g.drawImage(nen, 32, 82, 936, 1302);
    chu(`${r.name || 'Chưa rõ tên'}${r.lop ? ' – lớp ' + r.lop : ''} – SBD ${r.sbd}`, 32, 34, 25, 1); r.nang.length ? chu('⚠ ' + r.nang.join('; '), 32, 64, 20, 1, 'left', '#d00000') : chu(`${ten} · mã đề ${r.de}`, 32, 64, 20); chu(r.co ? `Điểm: ${v2(r.tong)}` : 'Chưa chấm được', W - 32, 36, 30, 1, 'right', '#c00000'); if (r.co) chu(`Phần I: ${v2(r.p1)} · Phần II: ${v2(r.p2)} · Phần III: ${v2(r.p3)}`, W - 32, 66, 19, 0, 'right');
    chu((that ? '' : '(Phiếu vẽ lại, không phải ảnh chụp) ') + 'Ô XANH: tô đúng · ĐỎ: tô sai · CAM: tô 2 đáp án · Vòng xanh mảnh: đáp án đúng' + (that ? ' · Số câu CAM: 2 đáp án hoặc bỏ trống' : ''), W / 2, HH - 10, 17, 0, 'center');
    const z = await ptNenAnh(c); nen.width = c.width = 0; if (that && z) PT.anhLuu('T:' + r.id, { khoa, b: z }); return z; })();
  PT_DANGVE.set(r.id, { khoa, p }); try { return await p; } finally { if ((PT_DANGVE.get(r.id) || {}).p === p) PT_DANGVE.delete(r.id); }
}
/* chuẩn bị sẵn các trang lúc máy rảnh (đang xem bảng điểm), để bấm xuất là có ngay */
let PT_CB = 0; function ptChuanBi(bid) { const lan = ++PT_CB; setTimeout(async () => { const b = PT.get(bid); if (!b) return; for (const r of chamPhieu(b)) { if (lan !== PT_CB || document.hidden || $('#ptCam')) return; try { if (await PT.anhLay(r.id)) await ptTrang(b, r); } catch (_) {} await new Promise(ok => setTimeout(ok, 40)); } }, 1200); }
/* PDF phiếu đã chấm: mỗi học sinh một trang; 4 trang làm song song */
async function ptPDFPhieu(b, rows, bao) {
  PT_CB++; const W = 1300, HH = 1838, anh = Array(rows.length); let i = 0, xong = 0;
  await Promise.all(Array.from({ length: Math.min(4, rows.length) }, async () => { while (i < rows.length) { const j = i++; anh[j] = new Uint8Array(await (await ptTrang(b, rows[j])).arrayBuffer()); xong++; bao && bao(xong); } }));
  const pdf = ptGhep(anh, W, HH); try { pdf.anh = anh.map((a, i) => new File([a], `${String(i + 1).padStart(2, '0')}_${rows[i].sbd}_${ptTenF({ title: rows[i].name || 'hoc sinh' })}.jpg`.replace(/[^\w.]+/g, '_'), { type: 'image/jpeg' })); } catch (_) {} return pdf; /* kèm từng trang dạng ảnh để gửi Messenger */
}
/* BẢNG ĐIỂM PDF khổ A4: vẽ từng trang rồi ghép thành một file, không cần thư viện */
async function ptPDF(b, rows, kieu) {
  const X = ptXep(rows, kieu).map(r => [r.sbd, r.name || '?', r.lop, r.de.replace(/_/g, '–'), ...(r.co ? [r.p1, r.p2, r.p3, r.tong].map(x => String(Math.round(x * 100) / 100).replace('.', ',')) : ['', '', '', '']), r.nang.length ? 'Cần xem lại' : '']).concat(rows.vang.map(h => [h.sbd, h.name, h.lop, '', '', '', '', '', 'Chưa có phiếu']));
  const COT = [['TT', 50], ['Số báo danh', 132], ['Họ và tên', 278], ['Lớp', 70], ['Mã đề', 78], ['Phần I', 86], ['Phần II', 92], ['Phần III', 98], ['Tổng điểm', 128], ['Ghi chú', 228]], W = 1360, HH = 1924, N = 40, tong = Math.max(1, Math.ceil(X.length / N)), anh = [], hs = rows.filter(r => r.co), tb = hs.length ? hs.reduce((a, r) => a + r.s10, 0) / hs.length : 0;
  for (let t = 0; t < tong; t++) { const c = document.createElement('canvas'); c.width = W; c.height = HH; const g = c.getContext('2d'), F = (s, d) => g.font = `${d ? 'bold ' : ''}${s}px "Times New Roman", Times, serif`, vua = (s, w) => { s = String(s); if (g.measureText(s).width <= w) return s; while (s && g.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; };
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, HH); g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle'; F(34, 1); g.fillText(vua('BẢNG ĐIỂM – ' + b.title, W - 120), W / 2, 70); F(23); g.fillText(`${rows.length} phiếu · điểm trung bình ${tb.toFixed(2).replace('.', ',')} · ${rows.vang.length} học sinh chưa có phiếu · Xuất lúc ${fmtStamp(new Date().toISOString())}`, W / 2, 112);
    g.lineWidth = 1.5; const dong = (y, h, o, d) => { let x = 60; COT.forEach(([, w], i) => { if (d) { g.fillStyle = '#e8e8e8'; g.fillRect(x, y, w, h); g.fillStyle = '#000'; } g.strokeRect(x, y, w, h); F(d ? 22 : 24, d || i === 8); const trai = i === 2 && !d; g.textAlign = trai ? 'left' : 'center'; g.fillText(vua(o[i] == null ? '' : o[i], w - 12), trai ? x + 8 : x + w / 2, y + h / 2 + 1); x += w; }); };
    dong(146, 46, COT.map(k => k[0]), true); X.slice(t * N, t * N + N).forEach((r, i) => dong(192 + i * 41, 41, [t * N + i + 1, ...r])); F(20); g.textAlign = 'center'; g.fillText(`Trang ${t + 1}/${tong}`, W / 2, HH - 36);
    anh.push(new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/jpeg', .92))).arrayBuffer())); }
  return ptGhep(anh, W, HH);
}
/* bảng điểm đúng như sẽ in ra PDF; bấm một em để xem phiếu, sửa, lưu riêng bài đó – bảng và file PDF đổi theo */
function ptXemPDF(bid, lai) {
  const v2 = x => String(Math.round(x * 100) / 100).replace('.', ','), ve = () => { const b0 = PT.get(bid), R0 = chamPhieu(b0), R = ptLocLop(b0, R0), b = ptBaiLop(b0, R0), X = ptXep(R, PT_XEP), o = $('#ptBD'); if (!o) return;
    o.innerHTML = `<h3 style="text-align:center;margin:4px 0">BẢNG ĐIỂM – ${esc(b.title)}</h3><p class="note" style="text-align:center">${R.length} phiếu · bấm vào một em để xem phiếu và sửa</p><table class="adm-table pt-bd"><thead><tr><th>TT</th><th>SBD</th><th>Họ và tên</th><th>Mã đề</th><th class="r">I</th><th class="r">II</th><th class="r">III</th><th>Tổng</th><th>✏️</th></tr></thead><tbody>${X.map((r, i) => `<tr data-bd="${esc(r.id)}" class="${r.nang.length ? 'do' : r.nhe.length ? 'vang' : ''}"><td>${i + 1}</td><td>${esc(r.sbd.replace(/_/g, '–'))}</td><td class="l">${esc(r.name || '?')}</td><td>${esc(r.de.replace(/_/g, '–'))}</td>${r.co ? `<td class="r">${v2(r.p1)}</td><td class="r">${v2(r.p2)}</td><td class="r">${v2(r.p3)}</td><td><b>${v2(r.tong)}</b></td>` : '<td class="r"></td><td class="r"></td><td class="r"></td><td>–</td>'}<td>✏️</td></tr>`).join('')}</tbody></table>`;
    $$('[data-bd]', o).forEach(n => n.onclick = () => ptXem(bid, n.dataset.bd, () => { ve(); lai(); })); };
  modal('ptPDF', '📄 Xem bảng điểm trước khi tải', '<div id="ptBD"></div>', `<button class="btn ghost" id="ptBD0">Đóng</button><button class="btn main" id="ptBD1">⬇ Tải PDF</button>`); ve();
  $('#ptBD0').onclick = () => closeModal('ptPDF'); $('#ptBD1').onclick = async () => { const b = PT.get(bid), R = chamPhieu(b), q = ptBaiLop(b, R); ptXuat(await ptPDF(q, ptLocLop(b, R), PT_XEP), 'KetQua_' + ptTenF(q) + ptDuoi() + '.pdf'); };
}
let PT_XEP = 'sbd', PT_LOC = 'all', PT_TIM = '';
function ptBang(b, box) {
  const R = chamPhieu(b), nang = R.filter(r => r.nang.length), nhe = R.filter(r => !r.nang.length && r.nhe.length), hs = R.filter(r => r.co), tb = hs.length ? hs.reduce((a, r) => a + r.s10, 0) / hs.length : 0;
  const RL = ptLocLop(b, R), X = ptXep(RL, PT_XEP).filter(r => (PT_KL[PT_LOC] || PT_KL.all)[1](r)), v2 = x => String(Math.round(x * 100) / 100).replace('.', ',');
  box.innerHTML = `<p><b>${R.length}</b> phiếu · điểm trung bình <b>${v2(tb)}</b> · <span class="${nang.length ? 'rv-no' : ''}"><b>${nang.length}</b> phiếu cần xử lí</span> · ${nhe.length} phiếu có lưu ý · ${b.hs.length ? `<b>${R.vang.length}</b> học sinh chưa có phiếu` : 'chưa có danh sách'}</p>
  ${nang.length ? `<div class="pt-sua" id="ptSua"><h3>⛔ ${nang.length} phiếu cần sửa trước khi xuất</h3><p class="note">Sửa số báo danh, mã đề ngay tại đây rồi bấm Lưu. Sửa xong em nào thì em đó tự ra khỏi danh sách.</p>${nang.map((r, i) => `<div class="pt-t do" data-sua="${esc(r.id)}"><b>${i + 1}. ${esc(r.name || 'Chưa rõ tên')}</b>${r.co ? ` · ${v2(r.tong)} điểm` : ''}<br><small>${r.nang.map(t => '⛔ ' + esc(t)).join('<br>')}</small><div class="pt-s1"><canvas data-soi="${esc(r.id)}" hidden></canvas><div><label>Số báo danh<input class="inp" data-s="sbd" value="${esc(r.x.sbd.replace(/[_*]/g, ''))}" maxlength="3" inputmode="numeric" list="ptSL" placeholder="3 số"></label><label>Mã đề<select class="sel" data-s="de">${b.de[r.x.de] ? '' : `<option value="">${esc(r.x.de.replace(/_/g, '–'))} (chọn mã đúng)</option>`}${Object.keys(b.de).sort().map(m => `<option value="${m}" ${m === r.x.de ? 'selected' : ''}>${m}</option>`).join('')}</select></label></div></div><div class="row"><button class="btn main" data-sl="${esc(r.id)}">💾 Lưu</button><button class="btn" data-px="${esc(r.id)}">👁 Xem cả phiếu</button>${r.nang.some(t => /^TRÙNG/.test(t)) ? `<button class="btn" data-pg="${esc(r.id)}">✔ Giữ phiếu này</button>` : ''}</div></div>`).join('')}<datalist id="ptSL">${R.vang.map(h => `<option value="${esc(h.so)}">${esc(h.name + (h.lop ? ' – ' + h.lop : ''))}</option>`).join('')}</datalist></div>` : ''}
  <p class="note"><span id="ptDBt">${PTM.dong(b.id)}</span> <button class="btn sm" id="ptDBn">↻ Đồng bộ ngay</button>${(b.rac || []).length ? ` <button class="btn sm" id="ptRac">🗑 Thùng rác (${b.rac.length})</button>` : ''}</p>
  ${ptChipHTML(b, R)}
  <div class="row"><label>Xếp theo <select class="sel" id="ptX1">${Object.entries(PT_KX).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label><label>Xem <select class="sel" id="ptX2">${Object.entries(PT_KL).map(([k, v]) => `<option value="${k}">${v[0]} (${RL.filter(v[1]).length})</option>`).join('')}</select></label></div><div class="row"><button class="btn warm" id="ptXA">📷 PDF ảnh bài đã chấm (ô xanh, đỏ, cam)</button><button class="btn main" id="ptXL">⬇ Xuất Excel</button><button class="btn" id="ptXP">📋 PDF bảng điểm</button><button class="btn" id="ptPC">📈 Thống kê, phân tích câu hỏi</button><button class="btn" id="ptLK">💾 Lưu vào 📊 Kết quả</button>${R.length ? '<button class="btn ghost" id="ptXH">🗑 Xoá hết phiếu đã quét</button>' : ''}</div><div id="ptTA"></div>
  ${X.length ? `<input class="inp" id="ptTim" placeholder="🔎 Tìm tên hoặc số báo danh để sửa" value="${esc(PT_TIM)}" style="width:100%;margin:8px 0">` : ''}
  ${X.length && innerWidth <= 760 ? `<div class="pt-the">${X.map(r => `<div class="pt-t ${r.nang.length ? 'do' : r.nhe.length ? 'vang' : ''}" data-tim="${esc(norm(r.sbd + ' ' + r.so + ' ' + r.name))}"><div><b>${esc(r.name || 'Chưa rõ tên')}</b> ${r.co ? `<b class="pt-d">${v2(r.tong)} điểm</b>` : '<b class="rv-no">chưa chấm được</b>'}<br>SBD <b>${esc(r.sbd.replace(/_/g, '–'))}</b> · mã đề <b>${esc(r.de.replace(/_/g, '–'))}</b>${r.lop ? ' · lớp ' + esc(r.lop) : ''}${ptGio(r) ? ` · <small>quét ${ptGio(r)}</small>` : ''}${r.co ? `<br><small>I: ${v2(r.p1)} · II: ${v2(r.p2)} · III: ${v2(r.p3)}</small>` : ''}${r.nang.concat(r.nhe).length ? `<br><small>${r.nang.map(t => '⛔ ' + esc(t)).concat(r.nhe.map(t => '⚠️ ' + esc(t))).join('<br>')}</small>` : ''}</div><div class="row"><button class="btn warm" data-px="${esc(r.id)}">👁 Xem bài đã chấm (ô xanh, đỏ, cam)</button><button class="btn" data-px="${esc(r.id)}" data-sx="1">✏️ Sửa</button><button class="btn ghost" data-xp="${esc(r.id)}">🗑 Xoá</button>${r.nang.some(t => /^TRÙNG/.test(t)) ? `<button class="btn" data-pg="${esc(r.id)}">✔ Giữ phiếu này</button>` : ''}</div></div>`).join('')}</div>` : X.length ? `<div class="adm-wrap" style="max-height:60vh"><table class="adm-table"><thead><tr><th>SBD</th><th>Họ và tên</th><th>Lớp</th><th>Mã đề</th><th>I</th><th>II</th><th>III</th><th>Tổng điểm</th><th>Cảnh báo</th><th>Quét lúc</th><th></th></tr></thead><tbody>${X.map(r => `<tr data-tim="${esc(norm(r.sbd + ' ' + r.so + ' ' + r.name))}"${r.nang.length ? ' style="background:#ffe9e9"' : r.nhe.length ? ' style="background:#fff8e1"' : ''}><td>${esc(r.sbd)}</td><td class="l">${esc(r.name || '?')}</td><td>${esc(r.lop)}</td><td>${esc(r.de)}</td>${r.co ? `<td>${v2(r.p1)}</td><td>${v2(r.p2)}</td><td>${v2(r.p3)}</td><td><b>${v2(r.tong)}</b></td>` : '<td colspan="4" class="rv-no">chưa chấm được</td>'}<td class="l">${r.nang.map(t => `<b class="rv-no">⛔ ${esc(t)}</b>`).concat(r.nhe.map(t => '⚠️ ' + esc(t))).join('<br>') || '✔'}</td><td>${ptGio(r)}</td><td><button class="btn sm" data-px="${esc(r.id)}">👁 Xem, sửa</button> <button class="btn sm" data-xp="${esc(r.id)}">🗑</button>${r.nang.some(t => /^TRÙNG/.test(t)) ? `<button class="btn sm" data-pg="${esc(r.id)}">✔ Giữ phiếu này</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : `<p class="note">${RL.length ? 'Không có bài nào thuộc loại này.' : 'Chưa có phiếu nào.'}</p>`}
  ${b.hs.length && R.length && R.vang.length ? `<details class="howto"><summary>🔎 ${R.vang.length} học sinh chưa có phiếu</summary><p>${R.vang.map(h => esc(h.sbd + ' – ' + h.name + (h.lop ? ' (' + h.lop + ')' : ''))).join('; ')}</p></details>` : ''}`;
  const lai = () => ptBang(PT.get(b.id), box); $('#ptX1', box).value = PT_XEP; $('#ptX2', box).value = PT_LOC; $('#ptX1', box).onchange = e => { PT_XEP = e.target.value; lai(); }; $('#ptX2', box).onchange = e => { PT_LOC = e.target.value; lai(); };
  $('#ptXL', box).onclick = async () => { if (!RL.length) return toast('Chưa có phiếu nào'); if (!await duocXuat()) return; const q = ptBaiLop(b, R); ptXuat(PT_XL.kq(q, RL, PT_XEP), 'KetQua_' + ptTenF(q) + ptDuoi() + '.xlsx', () => ptPDF(q, RL, PT_XEP)); };
  ptChipGan(box, b, R, () => ptBang(PT.get(b.id), box)); $('#ptDBn', box).onclick = async e => { e.target.disabled = true; if (!PTM.on() && typeof CITY !== 'undefined' && CITY.on() && !await cityLogin()) { e.target.disabled = false; return; } await PTM.dongBo(b.id); const n = $('#ptDBn'); if (n) n.disabled = false; };
  $('#ptXA', box).onclick = async e => { if (!X.length) return toast('Chưa có phiếu nào'); const Y = await ptCoAnh(X, b); if (!Y) return; const n = e.target, cu = n.textContent; n.disabled = true; try { const q = ptBaiLop(b, R), bl = await ptPDFPhieu(q, Y, i => n.textContent = `⏳ Đang ghép ${i}/${Y.length} em`); ptXuat(bl, 'PhieuDaCham_' + ptTenF(q) + ptDuoi() + '.pdf'); } catch (er) { toast('✘ ' + er.message); } n.disabled = false; n.textContent = cu; };
  ptChuanBi(b.id);
  Promise.all(R.map(r => PT.anhLay(r.id))).then(A => { const o = $('#ptTA', box), T = A.filter(a => !a).length; if (!o || !T) return; o.innerHTML = `<div class="fb bad" style="display:block">📷 <b>${T}/${R.length}</b> phiếu chưa có ảnh chụp trên máy này nên chưa xuất PDF ảnh được. Quét lại các phiếu đó là có ảnh, điểm giữ nguyên.<br><button class="btn warm" id="ptTAq" style="margin-top:8px">📷 Quét lại để lấy ảnh</button></div>`; $('#ptTAq', o).onclick = () => ptCamera(b.id, () => { if ($('#ptKQ')) lai(); else moPhieu(b.id); }); });
  $$('[data-xp]', box).forEach(n => n.onclick = async () => { const r = R.find(z => z.id === n.dataset.xp); if (await ptXoaPhieu(b.id, [r.id], r.name, `Xoá phiếu của <b>${esc(r.name || 'SBD ' + r.sbd)}</b>.`)) lai(); });
  if ($('#ptXH', box)) $('#ptXH', box).onclick = async () => { if (await ptXoaPhieu(b.id, PT.get(b.id).bai.map(z => z.id), b.title, `Xoá hết <b>${R.length}</b> phiếu đã quét của bài <b>${esc(b.title)}</b>. Danh sách lớp và đáp án giữ nguyên, quét lại được ngay.`)) lai(); };
  $('#ptXP', box).onclick = async () => R.length ? await duocXuat() && ptXemPDF(b.id, lai) : toast('Chưa có phiếu nào');
  $('#ptPC', box).onclick = () => ptXemTK(ptBaiLop(b, R), RL);
  $('#ptLK', box).onclick = async () => { const ok = R.filter(r => r.co && !r.nang.length), bo = R.length - ok.length; if (!ok.length) return toast('Chưa có phiếu nào đủ điều kiện để lưu'); if (bo && !await confirmBox('Còn phiếu cần sửa', `<b>${bo}</b> phiếu bị trùng số báo danh, sai mã đề hoặc chưa rõ học sinh, chưa lưu được. Bấm <b>Quay lại</b> để sửa ngay các phiếu này rồi lưu đủ cả lớp, hoặc lưu trước ${ok.length} phiếu đã đúng (sửa xong bấm Lưu lần nữa, máy chỉ gửi thêm phiếu mới).`, `💾 Lưu ${ok.length} phiếu đúng`)) { if ($('#ptSua', box)) $('#ptSua', box).scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const res = store.get(LS_RES, []), da = new Set(store.get('HTAI_THCS_cardSent', [])), sc = PTM.on() ? PTM.truong(b) : lopThe.sid(), uid = typeof CITY !== 'undefined' && CITY.U ? CITY.U.uid : '', now = new Date().toISOString(); const cho = [];
    ok.forEach(r => { const rec = { id: 'F' + r.id, mode: 'card', topic: 'CARD', topicName: b.title, lang: 'vi', name: r.name, sbd: r.sbd, lop: r.lop, truong: r.truong, p1: r.p1, p2: r.p2, p3: r.p3, score: r.tong, score10: r1(r.q10), max: r.max, dur: 0, startAt: b.created, submitAt: now, warns: 0, auto: '', card: 'phiếu tô', answers: '', keyStr: '', chiTiet: r.ct, sesId: b.id, schoolId: sc, examSchool: sc, examOwner: uid }; const i = res.findIndex(x => x.id === rec.id); if (i >= 0) res[i] = rec; else res.push(rec); if (NET.kind() !== 'local' && !da.has(rec.id)) cho.push(rec); });
    store.set(LS_RES, res); let gui = 0, treo = 0; if (cho.length) toast(`⏳ Đang gửi ${cho.length} bài lên máy chủ…`);
    for (let i = 0; i < cho.length; i += 6) (await Promise.all(cho.slice(i, i + 6).map(x => NET.addResult(x)))).forEach((k, n) => { da.add(cho[i + n].id); k === 'sent' ? gui++ : treo++; });
    if (cho.length) store.set('HTAI_THCS_cardSent', [...da].slice(-5000)); PTM.dongBo(b.id);
    modal('ptLKq', '💾 Lưu vào Kết quả', `<p>✔ Đã lưu <b>${ok.length}</b> bài trên máy này.</p>${NET.kind() === 'local' ? '<p>Phần mềm chưa nối máy chủ nên máy khác không xem được.</p>' : treo ? `<p class="rv-no">⚠️ Máy chủ nhận ${gui} bài, còn <b>${treo}</b> bài chưa gửi được (mạng yếu hoặc máy chủ từ chối). Máy tự gửi lại lần sau khi mở phần mềm.</p>` : `<p>☁ Máy chủ đã nhận đủ${gui ? ` (${gui} bài mới)` : ''}. Trên máy tính: Quản trị → 📊 Kết quả → ↻ Tải lại.</p>`}`, `<button class="btn main" onclick="closeModal('ptLKq')">Đóng</button>`); };
  $$('[data-soi]', box).forEach(z => PT.anhLay(z.dataset.soi).then(bl => { if (!bl) return; const im = new Image(), u = URL.createObjectURL(bl); im.onload = () => { const k = im.width / 2438; z.width = 500; z.height = 700; z.getContext('2d').drawImage(im, 1660 * k, 630 * k, 500 * k, 700 * k, 0, 0, 500, 700); z.hidden = false; URL.revokeObjectURL(u); }; im.src = u; }));
  $$('[data-sl]', box).forEach(n => n.onclick = async () => { if (!await canMK('Sửa số báo danh, mã đề của phiếu.')) return; const o = n.closest('[data-sua]'), b2 = PT.get(b.id), y = b2.bai.find(z => z.id === n.dataset.sl), v = $('[data-s="sbd"]', o).value.replace(/\D/g, ''), m = $('[data-s="de"]', o).value; if (!y) return; if (!v) return toast('Hãy nhập số báo danh (3 số)');
    y.sbd = v.padStart(3, '0'); if (m) y.de = m; PT.put(b2); const r = chamPhieu(b2).find(z => z.id === y.id); toast(r.nang.length ? '⚠️ ' + r.nang[0] : `✔ Đã sửa: ${r.sbd} ${r.name} · mã đề ${r.de} · ${v2(r.tong)} điểm`); lai(); });
  /* còn phiếu lỗi thì hỏi trước khi xuất */
  const duocXuat = async () => { if (!nang.length) return true; const di = await confirmBox('Còn phiếu chưa sửa', `Còn <b>${nang.length}</b> phiếu sai số báo danh hoặc mã đề. Nên quay lại sửa trước. Vẫn xuất luôn?`, 'Vẫn xuất'); if (!di && $('#ptSua', box)) $('#ptSua', box).scrollIntoView({ behavior: 'smooth' }); return di; };
  if ($('#ptRac', box)) $('#ptRac', box).onclick = () => ptThungRac(PT.get(b.id), () => lai());
  $('#ptX2', box).value = PT_KL[PT_LOC] ? PT_LOC : 'all';
  if ($('#ptTim', box)) { const loc = () => { PT_TIM = $('#ptTim', box).value; const q = norm(PT_TIM); $$('[data-tim]', box).forEach(n => n.style.display = !q || n.dataset.tim.includes(q) ? '' : 'none'); }; $('#ptTim', box).oninput = loc; loc(); }
  $$('[data-px]', box).forEach(n => n.onclick = () => { ptXem(b.id, n.dataset.px, () => { PT_TIM = ''; lai(); }); if (n.dataset.sx) setTimeout(() => $('#ptE1') && $('#ptE1').scrollIntoView({ block: 'center' }), 500); });
  $$('[data-pg]', box).forEach(n => n.onclick = async () => { if (!await canMK('Bỏ các phiếu trùng số báo danh.')) return; const b2 = PT.get(b.id), g = b2.bai.find(x => x.id === n.dataset.pg), L = b2.bai.filter(x => x.sbd === g.sbd && x.id !== g.id); if (!await confirmBox('Giữ phiếu này?', `Bỏ ${L.length} phiếu khác cùng số báo danh <b>${esc(g.sbd)}</b>.`, '✔ Giữ phiếu này')) return; b2.bai = b2.bai.filter(x => !L.includes(x)); PT.put(b2); L.forEach(x => PT.anhXoa(x.id)); lai(); });
}
/* xem ảnh phiếu đã chấm, sửa số báo danh, mã đề và câu trả lời */
/* số báo danh, mã đề đúng như ô học sinh đã tô (trước khi thầy cô sửa) */
const ptGocTo = x => { try { const g = JSON.parse(x.goc); if (typeof g[0] === 'string' && typeof g[1] === 'string') return [g[0], g[1]]; } catch (_) {} return [x.sbd, x.de]; };
const ptDocSo = t => [...t].map(c => c === '_' ? 'trống' : c === '*' ? '2 ô' : c).join(' · ');
async function ptXem(bid, id, xong) {
  const b = PT.get(bid), DM = ptDiem(b), x = b.bai.find(z => z.id === id); if (!x) return; const r = chamPhieu(b).find(z => z.id === id), K = b.de[r.de] || (Object.keys(b.de).length === 1 ? Object.values(b.de)[0] : null);
  modal('ptX', '📝 ' + esc(r.name || 'Phiếu ' + x.sbd) + (r.co ? ' – ' + String(r.s10).replace('.', ',') + ' điểm' : ''), `<div class="pt-xem"><div class="pt-anh" id="ptA"><p class="note">⏳ Đang mở ảnh…</p></div><div><div class="fb ${r.cb ? 'bad' : 'good'}" style="display:block">${r.nang.map(t => '⛔ ' + esc(t)).concat(r.nhe.map(t => '⚠️ ' + esc(t))).join('<br>') || '✔ Không có cảnh báo'}${r.tin.length ? '<br><small>ℹ️ ' + r.tin.map(esc).join('<br>ℹ️ ') + '</small>' : ''}</div><div class="pt-so"><canvas id="ptSo" hidden style="width:100%;max-width:300px;border:1px solid #ccc;border-radius:8px"></canvas><p>Máy đọc ô học sinh tô:<br>số báo danh <b>${ptDocSo(ptGocTo(x)[0])}</b><br>mã đề <b>${ptDocSo(ptGocTo(x)[1])}</b></p></div><div class="form-grid"><label>Số báo danh (3 số)<input id="ptE1" value="${esc(x.sbd.replace(/[_*]/g, ''))}" maxlength="3" inputmode="numeric" list="ptE1L"><datalist id="ptE1L">${b.hs.filter(h => h.so === x.sbd || !b.bai.some(z => z.sbd === h.so)).map(h => `<option value="${esc(h.so)}">${esc(h.name + (h.lop ? ' – ' + h.lop : ''))}</option>`).join('')}</datalist></label><label>Mã đề (3 số)<input id="ptE2" value="${esc(x.de.replace(/[_*]/g, ''))}" maxlength="3" inputmode="numeric"></label></div><div class="row">Sửa nhanh mã đề: ${Object.keys(b.de).sort().map(m => `<button class="btn sm${m === x.de ? ' main' : ''}" data-md="${m}">${m}</button>`).join(' ')}</div>
    <p class="note">Sửa câu trả lời khi máy đọc chưa đúng: nhiều lựa chọn gõ A–D, đúng sai gõ 4 chữ Đ/S (dấu _ là bỏ trống, dấu * là tô 2 ô), trả lời ngắn gõ như học sinh tô.</p><div class="adm-wrap" style="max-height:44vh"><table class="adm-table"><thead><tr><th>Câu</th><th>Học sinh tô</th><th>Đáp án</th><th>Điểm</th></tr></thead><tbody>${K ? ['I', 'II', 'III'].flatMap(p => Array.from({ length: K[p].length }, (_, i) => { const c = r.ct.find(t => t[0] === p + '.' + (i + 1)); return `<tr><td>${p}.${i + 1}</td><td><input class="inp" data-e="${p}|${i}" value="${esc(x[p][i] || '')}" style="width:90px;text-align:center;${c && c[3] < (p === 'I' ? DM.mc : p === 'II' ? DM.tf[4] : DM.sa) - 1e-9 ? 'background:#ffe9e9' : ''}"></td><td class="mono">${esc(K[p][i])}</td><td>${c ? String(Math.round(c[3] * 10000) / 10000).replace('.', ',') : ''}</td></tr>`; })).join('') : '<tr><td colspan="4">Sửa đúng mã đề rồi bấm Lưu để hiện các câu.</td></tr>'}</tbody></table></div></div></div>`,
    `<button class="btn ghost" id="ptE9">🗑 Bỏ phiếu</button>${$('#ptCam') ? '' : '<button class="btn" id="ptP1">📤 Phiếu này</button><button class="btn" id="ptTr">◀ Trước</button><button class="btn" id="ptSa">Sau ▶</button>'}<button class="btn main" id="ptE8">💾 Lưu bài này</button>`);
  { const chup = () => JSON.stringify([$('#ptE1').value, $('#ptE2').value, ...$$('#ptX [data-e]').map(n => n.value)]), dau = chup(), R0 = chamPhieu(b), L0 = ptXep(ptLocLop(b, R0), PT_XEP).filter(r => (PT_KL[PT_LOC] || PT_KL.all)[1](r)), L = (L0.some(z => z.id === id) ? L0 : ptXep(R0, PT_XEP)).map(z => z.id), di = k => { const n = L[L.indexOf(id) + k]; if (!n) return toast(k > 0 ? 'Đã hết bài' : 'Đây là bài đầu tiên'); if (chup() !== dau) return toast('Bài này đang sửa dở – bấm 💾 Lưu bài này trước'); closeModal('ptX'); setTimeout(() => ptXem(bid, n, xong), 60); };
    if ($('#ptP1')) $('#ptP1').onclick = async () => await ptCoAnh([r], b) && ptXuat(await ptPDFPhieu(b, [r]), 'Phieu_' + (r.sbd + '_' + ptTenF({ title: r.name || 'hoc sinh' })).replace(/[^\w]+/g, '_') + '.pdf');
    if ($('#ptTr')) { $('#ptTr').onclick = () => di(-1); $('#ptSa').onclick = () => di(1); } }
  PT.anhLay(id).then(bl => { const o = $('#ptA'); if (!o) return; if (!bl) { ptNenPhieu(x).then(([c, k]) => { ptVeCham(c.getContext('2d'), x, K, r, k); c.style.width = '100%'; o.innerHTML = '<p class="note">Ảnh chụp nằm ở máy đã quét. Đây là phiếu dựng lại từ các ô máy đọc được. Ô xanh: tô đúng · đỏ: tô sai · cam: tô 2 đáp án.</p>'; o.appendChild(c); }); return; }
    const im = new Image(), u = URL.createObjectURL(bl); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'), k = im.width / 2438; g.drawImage(im, 0, 0); URL.revokeObjectURL(u); g.lineWidth = 3; ptVeCham(g, x, K, r, k);
      { const z = $('#ptSo'); if (z) { const q = [1660 * k, 660 * k, 500 * k, 670 * k]; z.width = q[2] * 2; z.height = q[3] * 2; z.getContext('2d').drawImage(c, ...q, 0, 0, z.width, z.height); z.hidden = false; } }
      c.style.width = '100%'; o.innerHTML = '<p class="note">Ô <b style="color:#00a152">xanh</b>: tô đúng · ô <b style="color:#e02020">đỏ</b>: tô sai · ô <b style="color:#e67e00">cam</b>: tô 2 đáp án · Vòng xanh mảnh: đáp án đúng · Số câu hoặc ô vuông <b style="color:#e02020">đỏ</b>: câu sai · <b style="color:#e67e00">cam</b>: tô 2 đáp án, bỏ trống · Vòng xanh dương: số báo danh, mã đề máy đọc.</p>'; o.appendChild(c); }; im.src = u; });
  $$('#ptX [data-md]').forEach(n => n.onclick = () => { ptSuaDe(bid, id, n.dataset.md); closeModal('ptX'); xong && xong(); ptXem(bid, id, xong); const o = $('#ptX'); if (o && $('#ptCam')) o.style.zIndex = 2200; });
  $('#ptE8').onclick = async () => { if (!await canMK('Sửa bài đã chấm.') || !$('#ptE1')) return; const b2 = PT.get(bid), y = b2.bai.find(z => z.id === id), s = $('#ptE1').value.replace(/\D/g, ''), d = $('#ptE2').value.replace(/\D/g, ''); y.sbd = s ? s.padStart(3, '0') : '___'; y.de = d ? d.padStart(3, '0') : '___';
    $$('#ptX [data-e]').forEach(n => { const [p, i] = n.dataset.e.split('|'); let v = n.value.trim().toUpperCase(); if (p === 'I') v = /^[ABCD*]$/.test(v) ? v : ''; else if (p === 'II') v = v.replace(/D/g, 'Đ').replace(/[^ĐS_*]/g, '').padEnd(4, '_').slice(0, 4); else v = dapAnTL(v).replace(/[^0-9,\-_*]/g, '').slice(0, 4); y[p][+i] = v; }); y.sua = true; PT.put(b2); closeModal('ptX'); xong && xong(); toast('✔ Đã lưu'); };
  $('#ptE9').onclick = async () => { if (await ptXoaPhieu(bid, [id], r.name, `Xoá phiếu của <b>${esc(r.name || 'SBD ' + x.sbd)}</b>.`)) { closeModal('ptX'); xong && xong(); } };
}

/* học sinh tô nhầm mã đề: thầy cô chọn mã đúng, điểm tính lại ngay */
function ptSuaDe(bid, id, ma) { const b = PT.get(bid), y = b.bai.find(z => z.id === id); if (!y || !b.de[ma]) return; y.de = ma; PT.put(b); toast('✔ Đã sửa thành mã đề ' + ma); }

/* ---------- NHẬN PHIẾU ---------- */
/* cùng một phiếu còn nằm trước camera, chỉ lệch vài ô do rung tay */
const ptGan = (a, b) => { if (a.sbd !== b.sbd || a.de !== b.de) return false; const x = [...a.I, ...a.II.join(''), ...a.III], y = [...b.I, ...b.II.join(''), ...b.III]; return x.length === y.length && x.filter((v, i) => v !== y[i]).length <= 4; };
const ptVan = k => JSON.stringify([k.sbd, k.de, k.I, k.II, k.III]);
const ptCungTo = (x, k) => { if (x.loai !== k.loai || x.sbd !== k.sbd || /[_*]/.test(k.sbd)) return false; let giong = 0, thieu = 0; const Q = p => [...p.de, ...p.I, ...p.II.join(''), ...p.III], A = Q(x), B = Q(k), tr = v => !v || v === '_'; if (A.length !== B.length) return false;
  for (let i = 0; i < A.length; i++) { if (tr(A[i]) && tr(B[i])) continue; if (tr(A[i]) || tr(B[i])) thieu++; else if (A[i] === B[i]) giong++; else if (i >= A.length - x.III.length && (A[i].startsWith(B[i]) || B[i].startsWith(A[i]))) thieu++; else return false; } return giong >= 8 && giong >= thieu * 2; };
/* thêm phiếu vừa đọc vào bài; trả về { moi, phieu } – cùng một tờ quét lại thì không thêm */
function ptThem(bid, k, src, anh) {
  const luu = id => { try { const [s, F] = anh || [src, k.F]; PHIEU.nan(s, F).toBlob(bl => bl && PT.anhLuu(id, bl), 'image/jpeg', .78); } catch (_) {} }, bu = id => PT.anhLay(id).then(a => { if (!a) luu(id); }); /* quét lại phiếu mà máy này chưa có ảnh: bổ sung ảnh */
  const b = PT.get(bid), v = ptVan(k), cu = b.bai.find(x => (x.goc || ptVan(x)) === v); if (cu) { bu(cu.id); return { moi: false, phieu: cu }; }
  k = ptDoiChieu(k, ...(anh || [src, k.F])); /* ô tô mờ: đối chiếu chữ số viết ở trên */
  /* quét lại đúng tờ cũ nhưng lần trước (hoặc lần này) có chỗ bị lóa: không ô nào mâu thuẫn, chỉ khác ở chỗ trống → bổ sung vào phiếu cũ, không báo trùng */
  const cung = b.bai.find(x => ptCungTo(x, k)); if (cung) { if (!cung.sua) { const day = (a, c) => [...a].map((v, i) => v === '_' ? c[i] || v : v).join(''); cung.de = day(cung.de, k.de); cung.I = cung.I.map((v, i) => v || k.I[i]); cung.II = cung.II.map((v, i) => day(v, k.II[i])); cung.III = cung.III.map((v, i) => k.III[i].length > v.length ? k.III[i] : v); cung.mo = [...new Set([...(cung.mo || []), ...k.mo])]; cung.nhat = [...new Set([...(cung.nhat || []), ...(k.nhat || [])])]; cung.viet = [...(cung.viet || []), ...(k.viet || [])]; { const T = new Map([...(cung.tay || []), ...(k.tay || [])].map(t => [t[0], t])); cung.tay = [...T.values()]; } cung.loa = (cung.loa || []).filter(t => k.loa.includes(t)); PT.put(b); } bu(cung.id); return { moi: false, phieu: cung }; }
  const p = { id: b.id + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), sbd: k.sbd, de: k.de, loai: k.loai, I: k.I, II: k.II, III: k.III, mo: k.mo, nhat: k.nhat || [], viet: k.viet || [], lech: k.lech || [], loa: k.loa, tay: k.tay, hai: k.hai || [], gach: k.gach || [], goc: v, t: new Date().toISOString() };
  b.bai.push(p); PT.put(b); luu(p.id); return { moi: true, phieu: p };
}
const PT_LOI = { xa: 'chưa thấy phiếu', goc: 'chưa thấy đủ các ô vuông đen ở 4 góc', toi: 'ảnh quá tối hoặc quá mờ' };
/* mở ảnh: ưu tiên createImageBitmap, máy không hỗ trợ (Safari cũ) thì dùng thẻ ảnh */
async function ptAnh(f) { try { return await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch (_) {} const u = URL.createObjectURL(f), im = new Image(); try { await new Promise((ok, no) => { im.onload = ok; im.onerror = () => no(new Error('không đọc được ảnh')); im.src = u; }); const c = document.createElement('canvas'), k = Math.min(1, 3000 / Math.max(im.naturalWidth, im.naturalHeight)); c.width = im.naturalWidth * k; c.height = im.naturalHeight * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c; } finally { URL.revokeObjectURL(u); } }
async function ptTuFile(bid, F, bao) {
  let n = 0, lap = 0; const hong = [], cv = document.createElement('canvas'), doc1 = (ve, w, h, ten) => { let kq = null; for (const mx of [1700, 2300, 1200]) { const s = Math.min(1, mx / Math.max(w, h)); cv.width = Math.round(w * s); cv.height = Math.round(h * s); ve(cv.getContext('2d', { willReadFrequently: true }), cv.width, cv.height); kq = PHIEU.doc(PHIEU.xam(cv), cv.width, cv.height); if (!kq.loi) break; if (s === 1 && mx > 1700) break; } if (kq.loi) return hong.push(ten + ': ' + PT_LOI[kq.loi]); ptThem(bid, kq, cv).moi ? n++ : lap++; };
  for (const [i, f] of F.entries()) { bao(`⏳ Đang đọc ${i + 1}/${F.length}: ${esc(f.name)}`); await new Promise(r => setTimeout(r, 20));
    try { if (/pdf$/i.test(f.type) || /\.pdf$/i.test(f.name)) { const lib = await loadPdfJs(), pdf = await lib.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise;
      for (let t = 1; t <= pdf.numPages; t++) { bao(`⏳ ${esc(f.name)}: trang ${t}/${pdf.numPages}`); const pg = await pdf.getPage(t), v0 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: 2000 / Math.max(v0.width, v0.height) }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); await pg.render({ canvasContext: x, viewport: vp, canvas: c }).promise; doc1((g, w, h) => g.drawImage(c, 0, 0, w, h), c.width, c.height, f.name + ' trang ' + t); } }
    else { const bm = await ptAnh(f); doc1((g, w, h) => g.drawImage(bm, 0, 0, w, h), bm.width, bm.height, f.name); bm.close && bm.close(); } } catch (er) { hong.push(f.name + ': không mở được (' + er.message + ')'); } }
  bao(`✔ Đã đọc ${n} phiếu mới${lap ? `, ${lap} phiếu đã có (bỏ qua)` : ''}` + (hong.length ? `<br><span class="rv-no">✘ ${hong.length} ảnh chưa đọc được:</span><br>${hong.slice(0, 15).map(esc).join('<br>')}` : ''));
}
/* ---------- QUÉT BẰNG CAMERA ---------- */
async function ptCamera(bid, xong) {
  if ($('#ptCam')) return; const el = document.createElement('div'); el.id = 'ptCam'; el.innerHTML = `<div class="pc-top"><b>📝 ${esc(PT.get(bid).title)}${ptLopTen(PT.get(bid))}</b><span id="pcN"></span><button class="btn sm" id="pcD" hidden>🔦 Đèn</button><button class="btn sm" id="pcA"></button><button class="btn sm" id="pcX">✕ Xong</button></div><div class="pc-v"><video id="pcV" playsinline muted autoplay></video><canvas id="pcC"></canvas><div class="pc-m" id="pcM">Đang mở camera…</div></div><div class="pc-kq" id="pcK"><p>Đặt phiếu phẳng, đủ sáng, sao cho thấy hết các ô vuông đen. Máy tự nhận, không cần bấm chụp.</p></div>`;
  document.body.appendChild(el); document.body.style.overflow = 'hidden'; let dung = false, st = null, khoa = null, kCuoi = null, truoc = '', cuoi = '', ac = null; const v = $('#pcV'), cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true }), ov = $('#pcC');
  const dem = () => $('#pcN').textContent = PT.get(bid).bai.length + (PT.get(bid).hs.length ? '/' + PT.get(bid).hs.length : '') + ' phiếu', am = loai => { if (PT_TAT) return; try { ptMoTieng(); ac = PT_AC; let t = ac.currentTime + .02;
    /* xong: "ping pong"; vang: ping pong rồi một tiếng nhỏ (đã ghi, có lưu ý); loi: hai tiếng trầm rè; trung: ba tiếng "tút" gấp – mỗi nốt [tần số, giây, dạng sóng, độ to] */
    const N = { xong: [[1319, .16, 'triangle', .85], [988, .32, 'triangle', .85]], vang: [[1319, .16, 'triangle', .85], [988, .24, 'triangle', .85], [660, .14, 'triangle', .6]], loi: [[220, .28, 'square', .5], [165, .42, 'square', .5]], trung: [[784, .11, 'square', .5], [784, .11, 'square', .5], [784, .22, 'square', .5]] }[loai];
    for (const [f, d, w, to] of N) { const o = ac.createOscillator(), g = ac.createGain(); o.type = w; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(to, t + .01); g.gain.setValueAtTime(to, t + d * .5); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .02); t += d + (loai === 'trung' ? .07 : .02); } } catch (_) {} };
  const dong = () => { if (dung) return; dung = true; if (khoa) khoa.release().catch(() => {}); if (st) st.getTracks().forEach(t => t.stop()); el.remove(); if (!document.querySelector('.ov.show')) document.body.style.overflow = ''; navDrop('ptCam'); xong && xong(); PTM.dongBo(bid); setTimeout(() => { const o = $('#ptKQ'); if (o && o.offsetParent && PT.get(bid).bai.length) o.closest('fieldset').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 250); }; navPush('ptCam', dong); $('#pcX').onclick = dong; dem();
  const veTieng = () => { const n = $('#pcA'); n.textContent = PT_TAT ? '🔇 Bật tiếng' : '🔊 Tắt tiếng'; n.title = PT_TAT ? 'Đang tắt âm thanh' : 'Đang bật âm thanh'; }; veTieng(); $('#pcA').onclick = () => { PT_TAT = !PT_TAT; store.set('HTAI_ptTatTieng', PT_TAT); try { if (PT_TAT) speechSynthesis.cancel(); } catch (_) {} veTieng(); if (!PT_TAT) am('xong'); };
  try { st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } } }); if (dung) return st.getTracks().forEach(t => t.stop()); v.srcObject = st; await v.play(); const tk = st.getVideoTracks()[0], cap = tk.getCapabilities ? tk.getCapabilities() : {}; if (cap.torch) { let on = false; $('#pcD').hidden = false; $('#pcD').onclick = () => { on = !on; tk.applyConstraints({ advanced: [{ torch: on }] }).catch(() => {}); }; } $('#pcM').textContent = 'Đưa phiếu vào khung hình'; if (navigator.wakeLock) navigator.wakeLock.request('screen').then(w => { if (dung) w.release(); else khoa = w; }).catch(() => {}); }
  catch (e) { $('#pcM').innerHTML = 'Không mở được camera: ' + esc(e.message || e.name) + '.<br>Trang phải mở bằng https và được phép dùng camera. Có thể chụp ảnh rồi bấm "🖼 Chọn ảnh hoặc PDF".'; return; }
  let hoi = false; /* trùng số báo danh: dừng nhận phiếu, hỏi có thay bài trước không */
  const hoiTrung = p => { const b = PT.get(bid), cu = /[_*]/.test(p.sbd) ? [] : b.bai.filter(x => x.id !== p.id && x.sbd === p.sbd); if (!cu.length) return false; hoi = true;
    const R = chamPhieu(b), r = R.find(x => x.id === p.id), d = x => x && x.co ? String(x.tong).replace('.', ',') + ' điểm' : 'chưa chấm được', bo = L => { const b2 = PT.get(bid); b2.bai = b2.bai.filter(x => !L.includes(x.id)); PT.put(b2); L.forEach(x => PT.anhXoa(x)); };
    $('#pcM').textContent = '⏸ Chờ thầy cô chọn'; $('#pcK').className = 'pc-kq do'; $('#pcK').innerHTML = `<b>Số báo danh ${esc(r.sbd)} ${esc(r.name)} đã có bài rồi.</b><br>Bài trước: ${cu.map(x => d(R.find(y => y.id === x.id))).join('; ')}. Vừa quét: ${d(r)}.<br><b>Có thay bài trước không?</b><div class="row"><button class="btn sm main" id="pcT1">✔ Thay bài trước</button> <button class="btn sm" id="pcT2">Giữ bài trước</button> <button class="btn sm" id="pcT3">Để cả hai, xem sau</button></div>`;
    const xong1 = (L, t) => { bo(L); hoi = false; dem(); ptNoi('Next', () => am('xong')); $('#pcM').textContent = ''; $('#pcK').className = 'pc-kq xanh'; $('#pcK').innerHTML = '<b>' + t + '</b><br>Đưa phiếu tiếp theo.'; };
    $('#pcT1').onclick = () => xong1(cu.map(x => x.id), '✔ Đã thay bằng bài vừa quét'); $('#pcT2').onclick = () => xong1([p.id], '✔ Đã giữ bài trước'); $('#pcT3').onclick = () => xong1([], 'Đã giữ cả hai – xử lí ở mục ⑥'); navigator.vibrate && navigator.vibrate([120, 80, 120]); am('trung'); return true; };
  const hien = (p, moi) => { if (moi && hoiTrung(p)) return; const r = chamPhieu(PT.get(bid)).find(x => x.id === p.id); if (!r) return; $('#pcK').className = 'pc-kq ' + (r.nang.length ? 'do' : r.nhe.length ? 'vang' : 'xanh'); $('#pcK').innerHTML = `<b>SBD ${esc(r.sbd.replace(/_/g, '–'))} ${esc(r.name)} ${r.lop ? '· ' + esc(r.lop) : ''} · mã đề ${esc(r.de.replace(/_/g, '–'))}${r.co ? ` · ${String(r.s10).replace('.', ',')} điểm` : ''}</b>${moi ? '' : ' (đã quét rồi)'}<br>${r.nang.map(t => '⛔ ' + esc(t)).concat(r.nhe.map(t => '⚠️ ' + esc(t))).join('<br>') || '✔ Không có cảnh báo – đưa phiếu tiếp theo'}${r.tin.length ? '<br><small>ℹ️ ' + r.tin.map(esc).join('<br>ℹ️ ') + '</small>' : ''}${r.co ? '' : `<div class="row"><b>Em này làm mã đề nào?</b> ${Object.keys(PT.get(bid).de).sort().slice(0, 24).map(m => `<button class="btn sm main" data-pm="${m}">${m}</button>`).join(' ')}</div>`}<br><button class="btn sm" id="pcS">👁 Xem, sửa</button>`; $$('#pcK [data-pm]').forEach(n => n.onclick = () => { ptSuaDe(bid, p.id, n.dataset.pm); hien(PT.get(bid).bai.find(x => x.id === p.id), true); }); $('#pcS').onclick = () => { ptXem(bid, p.id, () => { dem(); const q = PT.get(bid).bai.find(x => x.id === p.id); if (q && !hoiTrung(q)) hien(q, true); else if (!q) { $('#pcK').className = 'pc-kq'; $('#pcK').innerHTML = '<p>Đã bỏ phiếu. Đưa phiếu tiếp theo.</p>'; } }); const o = $('#ptX'); if (o) o.style.zIndex = 2200; }; navigator.vibrate && navigator.vibrate(r.nang.length ? [120, 80, 120] : 60); { const l = r.nang.length ? 'loi' : r.nhe.length ? 'vang' : 'xong'; ptNoi(l === 'loi' ? 'Again' : 'Next', () => am(l)); } };
  /* gộp khung hình: giữ tối đa 16 khung của phiếu đang đặt trước máy; thấy phiếu khác thì bỏ hết làm lại */
  const anhNet = () => { try { const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; if (c.width <= cv.width) return null; c.getContext('2d', { willReadFrequently: true }).drawImage(v, 0, 0); const q = PHIEU.doc(PHIEU.xam(c), c.width, c.height); return q.loi ? null : [c, q.F]; } catch (_) { return null; } };
  /* phần họ tên học sinh viết phải nằm trong khung hình; chờ tối đa khoảng 3 giây (phiếu đã rọc phách thì vẫn nhận) */
  let choTen = 0, chuaDoc = 0; const matTen = k => [[90, 110], [2380, 110]].some(p => { const [x, y] = k.F(...p); return x < 0 || y < 0 || x >= cv.width || y >= cv.height; });
  let KH = []; const thieu = k => { const b = PT.get(bid), K = b.de[k.de] || (Object.keys(b.de).length === 1 ? Object.values(b.de)[0] : null); return /_/.test(k.sbd + k.de) || !!K && ([...K.I].some((_, i) => !k.I[i]) || K.II.some((_, i) => /_/.test(k.II[i] || '_')) || K.III.some((_, i) => !k.III[i])); };
  const khacPhieu = (g, k) => { if (g.loai !== k.loai) return true; let n = 0; const so = (a, b, h) => { if (a && b && !/[_*]/.test(a + b) && a !== b) n += h; }; [0, 1, 2].forEach(i => { so(g.sbd[i], k.sbd[i], 9); so(g.de[i], k.de[i], 9); }); k.I.forEach((x, i) => so(x, g.I[i], 1)); k.II.forEach((x, i) => [...x].forEach((c, j) => so(c, g.II[i][j], 1))); return n > 2; };
  const themKhung = k => { if (KH.some(g => khacPhieu(g, k))) KH = []; KH.push(k); if (KH.length > 16) KH.shift(); return PHIEU.gop(KH); };
  const vong = () => { if (dung) return; const w = v.videoWidth, h = v.videoHeight; if (w && !hoi && !document.querySelector('#ptX.show')) { const s = Math.min(1, 1500 / Math.max(w, h)); cv.width = Math.round(w * s); cv.height = Math.round(h * s); cx.drawImage(v, 0, 0, cv.width, cv.height); let k = null; try { k = PHIEU.doc(PHIEU.xam(cv), cv.width, cv.height, true); } catch (_) { k = { loi: 'xa' }; }
      ov.width = cv.width; ov.height = cv.height; const o = ov.getContext('2d');
      if (k.loi) { truoc = ''; choTen = 0; /* thấy phiếu mà mãi chưa đọc được: nhắc "Again" */ if (k.loi === 'xa') chuaDoc = 0; else if (!chuaDoc) chuaDoc = Date.now(); else if (Date.now() - chuaDoc > 5000) { chuaDoc = Date.now() + 3000; ptNoi('Again', () => am('loi')); } if (k.loi === 'xa') { cuoi = ''; KH = []; } $('#pcM').textContent = k.loi === 'xa' ? 'Đưa phiếu vào khung hình' : k.loi === 'toi' ? 'Hơi tối – thêm ánh sáng' : 'Đang tìm các ô vuông đen – để máy cách phiếu 30 – 40 cm, thấy trọn phần tô'; }
      else { chuaDoc = 0; k = themKhung(k); if (!matTen(k)) choTen = 0; else if (!choTen) choTen = Date.now(); const xaTen = choTen && Date.now() - choTen < 3000, cho = xaTen || KH.length < 8 && thieu(k), t0 = ptVan(k), t = cuoi && kCuoi && ptGan(k, kCuoi) ? cuoi : t0, khop = t === truoc; o.strokeStyle = khop ? '#00e676' : '#ffc400'; o.lineWidth = 6; o.beginPath(); PHIEU.LON.slice(0, 4).forEach((p, i) => { const q = k.F(...p); i ? o.lineTo(...q) : o.moveTo(...q); }); o.closePath(); o.stroke(); $('#pcM').textContent = t === cuoi ? '✔ Đã ghi – đưa phiếu tiếp theo' : xaTen ? 'Lùi máy ra một chút để thấy cả phần họ tên ở đầu phiếu' : cho && khop ? 'Có câu chưa thấy nét tô – nghiêng nhẹ điện thoại để tránh lóa' : khop ? '' : 'Giữ yên máy…'; if (khop && !cho && t !== cuoi) { cuoi = t; kCuoi = k; choTen = 0; const r = ptThem(bid, k, cv, anhNet()); dem(); hien(r.phieu, r.moi); } truoc = t; } }
    setTimeout(vong, 90); }; vong();
}
/* mở bài từ mã QR / liên kết #phieu=… */
/* nén nội dung mã QR để chứa được cả danh sách lớp; 'z.' = đã nén */
async function ptNen(o) { const t = JSON.stringify(o); if (typeof CompressionStream === 'undefined') return b64u(t); const u = new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); return 'z.' + btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
async function ptGiaiNen(h) { if (!h.startsWith('z.')) return unb64u(h); const u = Uint8Array.from(atob(h.slice(2).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); return new TextDecoder().decode(await giaiNenRaw(u)); }
async function phieuTuLink(h) { try { const o = JSON.parse(await ptGiaiNen(h)); let b = PT.get(o.i); const de = {}; o.k.forEach(([m, a, d, s]) => de[m] = { I: a, II: d ? d.split(' ') : [], III: s ? s.split(' ') : [] }); if (!b) b = { id: o.i, title: o.t, hs: [], bai: [], created: new Date().toISOString() }; b.title = o.t; b.de = de; b.diem = o.d; if (PT_GIAY[o.g]) b.giay = o.g; if (o.s) b.truongId = o.s; if (o.h && o.h.length) b.hs = o.h.map(a => ({ sbd: a[0], so: so3(a[0]), name: a[1], lop: a[2], truong: '' })); PT.put(b); return b; } catch (_) { return null; } }
/* điện thoại đã đăng nhập từ trước (còn thẻ đăng nhập hợp lệ, tài khoản đã duyệt) thì vào thẳng, không hỏi lại mật khẩu */
async function ptNhoDN() {
  if (!ptDiDong() || !CITY.load()) return false;
  try { await CITY.token(); await CITY.profile(); if (CITY.U && (CITY.isSuper() || (CITY.PROF && CITY.PROF.approved && !CITY.PROF.mustChange))) { sessionStorage.setItem(LS_CU.replace('user', 'ok'), CITY.U.uid); return true; } } catch (_) {} return false;
}
/* vào từ mã QR (#phieu=…) hoặc mở lại bài đang chấm (#cham=…). Địa chỉ đổi thành #cham=mã bài (không chứa đáp án): tải lại trang hay mở lại vẫn về đúng bài */
async function ptLayMay(id) { try { const d = await CITY.get('live/PT_' + id, await CITY.token()), r = d && JSON.parse(d.json); if (!r || r.boBai) return null; r.bai = r.bai || []; r.hs = r.hs || []; r.de = r.de || {}; const a = PT.get(id); PT.ghi(a ? PTM.gop(a, r) : r); return PT.get(id); } catch (_) { return null; } }
async function ptVao(ma, id, quet) {
  if (CITY.on()) { if (!await ptNhoDN() && !await cityLogin()) return; } else if (!await adminLogin()) return;
  await loadRoster(); const b = ma ? await phieuTuLink(ma) : (quet && CITY.on() && await ptLayMay(id)) || PT.get(id) || (CITY.on() ? await ptLayMay(id) : null), sach = location.pathname + location.search;
  if (!b) { history.replaceState(null, '', sach); return toast(quet ? 'Không lấy được bài này: hãy đăng nhập đúng tài khoản (hoặc cùng trường) với máy tính, và kiểm tra mạng' : 'Mã bài chấm phiếu không hợp lệ'); }
  history.replaceState(null, '', sach + '#cham=' + b.id);
  if (ptDiDong()) { try { teacherApp(); } catch (_) {} /* thoát khỏi bài thì về trang chấm của giáo viên */
    const giu = () => navPush('ptGiu', () => { toast('Bấm quay lại lần nữa để thoát phần mềm'); setTimeout(giu, 3000); }); giu(); }
  moPhieu(b.id); if (ma || quet) $('#ptQ').click();
}
/* điện thoại giáo viên đang chấm dở (tắt máy, hết pin, thoát ra): mở phần mềm là có nút chấm tiếp, không cần quét lại mã QR */
function ptChamTiep() {
  const cu = $('#ptTiep'); if (cu) cu.remove(); if (APP_CHAM || !ptDiDong() || /^#(cham|quet|phieu|scan|go|ma)=/.test(location.hash) || !PTM.on()) return;
  const b = PT.all()[0]; if (!b || !Object.keys(b.de).length || Date.now() - new Date(b.upd || 0) > 14 * 864e5) return;
  const o = document.createElement('div'); o.id = 'ptTiep'; o.innerHTML = `<button class="btn main">📝 Chấm tiếp: ${esc(b.title)} (${b.bai.length} phiếu)</button><button class="btn" aria-label="Ẩn">✕</button>`; document.body.appendChild(o);
  const [m, x] = $$('button', o); m.onclick = () => { o.remove(); ptVao(null, b.id, true); /* mở thẳng camera, không phải quét lại mã QR */ }; x.onclick = () => o.remove();
}
window.addEventListener('load', () => { let n = 0; const t = setInterval(() => { if (!document.getElementById('bootMsg') || ++n > 40) { clearInterval(t); try { ptChamTiep(); } catch (_) {} } }, 300); });
if (document.readyState === 'complete') setTimeout(() => { if (!document.getElementById('bootMsg')) ptChamTiep(); }, 1500);
/* mở riêng phần chấm phiếu trong một cửa sổ (dùng cho điện thoại) */
function moPhieu(id) { if (id) PT_CUR = id; else if (!PT.get(PT_CUR) && PT.all().length) PT_CUR = PT.all()[0].id; /* mở lại bài làm gần nhất */ const cu = $('#thePhieu'); if (cu) cu.innerHTML = ''; modal('ptBox', '📝 Chấm phiếu tô Huế Smart 7991', phieuHTML()); phieuBind(); const x = $('#ptBox .ph .x'); x.onclick = () => { closeModal('ptBox'); $('#ptBox .pb').innerHTML = ''; if (cu) { cu.innerHTML = phieuHTML(); phieuBind(); } if (APP_CHAM || PT_DSBAI) chamApp(); }; }
