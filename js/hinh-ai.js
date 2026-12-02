/* =====================================================================
   HÌNH MINH HOẠ CHO CÂU HỎI – TRÍ TUỆ NHÂN TẠO LỚP 6
   Mọi hình vẽ bằng SVG (không cần mạng, in rõ trên máy chiếu). Câu hỏi gắn hình bằng
   tham số cuối: { k: 'ai_tb', e: [['🤖', 'Rô-bốt'], …] }. Thêm video: true để có hình động.
   Các mẫu hình:
     ai_tb     – dãy ô biểu tượng đánh số (1), (2)…          e: [[biểu tượng, nhãn], …]
     ai_flow   – sơ đồ các bước nối bằng mũi tên               s: [bước…], an: số thứ tự ô bị che (1, 2…)
     ai_chat   – màn hình hỏi đáp với chatbot                  q: câu hỏi, a: câu trả lời
     ai_bar    – biểu đồ cột                                   l: [nhãn], v: [giá trị], t: tiêu đề, u: đơn vị
     ai_table  – bảng số liệu                                  h: [tiêu đề cột], r: [[ô…], …]
     ai_app    – thẻ thông tin ứng dụng                        ten, icon, r: [dòng…]
     ai_phone  – thông báo trên điện thoại                     t: tiêu đề, m: nội dung, icon
     ai_ipo    – sơ đồ đầu vào – xử lí – đầu ra               i, p, o, ng: việc của con người
     ai_conf   – kết quả dự đoán kèm độ tự tin (%)            vat: biểu tượng, l: [lớp], v: [%]
     ai_train  – các lớp dữ liệu huấn luyện                   c: [[tên, biểu tượng, số mẫu], …]
     ai_card   – thẻ tương tác được giơ lên                    so: số thẻ, len: 'A'|'B'|'C'|'D' (chữ ở phía trên)
     ai_photo  – bức ảnh nhóm trước cổng trường (dữ liệu cá nhân trong ảnh)
     ai_map    – bản đồ gợi ý đường đi có biển cấm / đoạn ngập   ghi: chú thích
     ai_loop   – vòng lặp của tính năng gợi ý video (hình động)
   ===================================================================== */
const AIW = (w, h, bg = '#fff5f9') => svgOpen(w, h) + `<rect width="${w}" height="${h}" rx="14" fill="${bg}"/>`;
const aiT = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 15}" font-weight="${o.b ? 700 : 400}" fill="${o.c || '#1d2433'}" text-anchor="${o.a || 'middle'}"${o.st ? ` font-style="italic"` : ''}>${esc(String(t))}</text>`;
/* chữ nhiều dòng: cắt theo số kí tự tối đa mỗi dòng */
function aiWrap(x, y, t, max, o = {}) {
  const words = String(t).split(/\s+/), lines = []; let cur = '';
  words.forEach(w => { if ((cur + ' ' + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); });
  if (cur) lines.push(cur);
  const lh = (o.s || 15) * 1.25, y0 = y - (lines.length - 1) * lh / 2;
  return lines.map((l, i) => aiT(x, y0 + i * lh, l, o)).join('');
}
const aiNum = (x, y, n, c = '#880e4f') => `<circle cx="${x}" cy="${y}" r="13" fill="${c}"/><text x="${x}" y="${y + 5}" font-size="14" font-weight="800" fill="#fff" text-anchor="middle">${n}</text>`;

/* 1. Dãy ô biểu tượng đánh số */
IMGK.ai_tb = ({ e = [] }) => {
  const n = e.length, per = n > 4 ? Math.ceil(n / 2) : n, rows = Math.ceil(n / per), cw = 540 / per, H = rows * 150 + 16;
  let s = AIW(560, H);
  e.forEach(([ic, lb], i) => {
    const r = Math.floor(i / per), c = i % per, x = 10 + c * cw, y = 10 + r * 150;
    s += `<rect x="${x + 4}" y="${y}" width="${cw - 8}" height="138" rx="14" fill="#fff" stroke="#f4b6cc" stroke-width="2"/>`;
    s += `<text x="${x + cw / 2}" y="${y + 66}" font-size="50" text-anchor="middle">${ic}</text>`;
    s += aiWrap(x + cw / 2, y + 104, lb || '', Math.max(10, Math.floor(cw / 8.2)), { s: 13.5, b: 1 });
    s += aiNum(x + 22, y + 20, i + 1);
  });
  return s + '</svg>';
};

/* 2. Sơ đồ các bước */
IMGK.ai_flow = ({ s: st = [], an = 0, t = '', video }) => {
  const n = st.length, gap = 26, bw = (540 - gap * (n - 1)) / n, H = t ? 150 : 124, y = t ? 40 : 14;
  let s = AIW(560, H);
  if (t) s += aiT(280, 26, t, { s: 16, b: 1, c: '#880e4f' });
  st.forEach((lb, i) => {
    const x = 10 + i * (bw + gap), hid = an === i + 1;
    const anim = video ? `<animate attributeName="fill" values="#fff;#fff;#ffe082;#c8e6c9;#c8e6c9" keyTimes="0;${(i / n).toFixed(2)};${((i + .5) / n).toFixed(2)};${((i + 1) / n).toFixed(2)};1" dur="${n * 1.4}s" repeatCount="indefinite"/>` : '';
    s += `<rect x="${x}" y="${y}" width="${bw}" height="96" rx="12" fill="${hid ? '#fff3e0' : '#fff'}" stroke="${hid ? '#ff8f00' : '#ec407a'}" stroke-width="2.5"${hid ? ' stroke-dasharray="6 4"' : ''}>${anim}</rect>`;
    s += aiNum(x + 16, y + 16, i + 1, hid ? '#ff8f00' : '#880e4f');
    s += hid ? aiT(x + bw / 2, y + 62, '?', { s: 34, b: 1, c: '#ff8f00' }) : aiWrap(x + bw / 2, y + 56, lb, Math.max(8, Math.floor(bw / 7.6)), { s: 13 });
    if (i < n - 1) s += `<path d="M${x + bw + 4} ${y + 48} h${gap - 10}" stroke="#880e4f" stroke-width="3"/><path d="M${x + bw + gap - 4} ${y + 48} l-8 -6 v12z" fill="#880e4f"/>`;
  });
  return s + '</svg>';
};

/* 3. Hỏi đáp với chatbot */
IMGK.ai_chat = ({ q = '', a = '', ten = 'Chatbot AI' }) => {
  let s = AIW(560, 230, '#eef3fb');
  s += `<rect x="10" y="10" width="540" height="34" rx="10" fill="#c2185b"/>` + aiT(30, 33, '🤖 ' + ten, { s: 15, b: 1, c: '#fff', a: 'start' });
  s += `<rect x="190" y="56" width="350" height="56" rx="16" fill="#ec407a"/>` + aiWrap(365, 84, q, 44, { s: 14, c: '#fff' }) + aiT(530, 128, '👦 Người dùng', { s: 11, c: '#5b6478', a: 'end' });
  s += `<rect x="20" y="140" width="400" height="74" rx="16" fill="#fff" stroke="#f4b6cc" stroke-width="2"/>` + aiWrap(220, 177, a, 52, { s: 14 });
  return s + '</svg>';
};

/* 4. Biểu đồ cột */
IMGK.ai_bar = ({ l = [], v = [], t = '', u = '' }) => {
  const n = l.length, mx = Math.max(...v, 1), W = 560, H = 250, x0 = 50, y0 = 205, bw = (W - x0 - 20) / n;
  let s = AIW(W, H) + aiT(W / 2, 24, t, { s: 15, b: 1, c: '#880e4f' }) + `<path d="M${x0} 36 V${y0} H${W - 12}" stroke="#5b6478" stroke-width="2" fill="none"/>`;
  v.forEach((val, i) => {
    const h = val / mx * 150, x = x0 + i * bw + bw * .18;
    s += `<rect x="${x}" y="${y0 - h}" width="${bw * .64}" height="${h}" rx="4" fill="${i === n - 1 ? '#ff8f00' : '#ec407a'}"/>` + aiT(x + bw * .32, y0 - h - 6, val, { s: 13, b: 1 }) + aiT(x + bw * .32, y0 + 18, l[i], { s: 12.5 });
  });
  return s + aiT(14, 44, u, { s: 12, a: 'start', c: '#5b6478' }) + '</svg>';
};

/* 5. Bảng số liệu */
IMGK.ai_table = ({ h = [], r = [], t = '' }) => {
  const nc = h.length, cw = 540 / nc, rh = 30, top = t ? 34 : 8, H = top + rh * (r.length + 1) + 10;
  let s = AIW(560, H, '#fff');
  if (t) s += aiT(280, 23, t, { s: 15, b: 1, c: '#880e4f' });
  h.forEach((c, j) => { s += `<rect x="${10 + j * cw}" y="${top}" width="${cw}" height="${rh}" fill="#c2185b" stroke="#fff"/>` + aiT(10 + j * cw + cw / 2, top + 20, c, { s: 13, b: 1, c: '#fff' }); });
  r.forEach((row, i) => row.forEach((c, j) => { s += `<rect x="${10 + j * cw}" y="${top + rh * (i + 1)}" width="${cw}" height="${rh}" fill="${i % 2 ? '#fff6fa' : '#fff'}" stroke="#f6d3e0"/>` + aiT(10 + j * cw + cw / 2, top + rh * (i + 1) + 20, c, { s: 13 }); }));
  return s + '</svg>';
};

/* 6. Thẻ thông tin ứng dụng */
IMGK.ai_app = ({ ten = '', icon = '📱', r = [], nen = '#ffffff' }) => {
  const H = 70 + r.length * 30;
  let s = AIW(560, H, '#eef3fb') + `<rect x="10" y="10" width="540" height="${H - 20}" rx="14" fill="${nen}" stroke="#f4b6cc" stroke-width="2"/>`;
  s += `<text x="44" y="52" font-size="34" text-anchor="middle">${icon}</text>` + aiT(74, 46, ten, { s: 18, b: 1, c: '#880e4f', a: 'start' });
  r.forEach((ln, i) => { s += aiT(36, 84 + i * 30, '• ' + ln, { s: 14, a: 'start' }); });
  return s + '</svg>';
};

/* 7. Thông báo trên điện thoại */
IMGK.ai_phone = ({ t = '', m = '', icon = '🔔', gio = '17:00' }) => {
  let s = AIW(560, 250, '#e8eef7') + `<rect x="170" y="8" width="220" height="234" rx="26" fill="#1d2433"/><rect x="180" y="30" width="200" height="200" rx="10" fill="#cfe3ff"/>`;
  s += aiT(280, 24, gio, { s: 12, c: '#fff', b: 1 }) + `<rect x="188" y="62" width="184" height="120" rx="12" fill="#fff"/>` + `<text x="206" y="90" font-size="22" text-anchor="middle">${icon}</text>` + aiT(222, 88, t, { s: 13, b: 1, a: 'start' });
  s += aiWrap(280, 136, m, 24, { s: 13 });
  return s + '</svg>';
};

/* 8. Đầu vào – xử lí – đầu ra */
IMGK.ai_ipo = ({ i = '', p = '', o = '', ng = '', video }) => {
  const box = (x, c, tt, tx, k) => `<rect x="${x}" y="30" width="160" height="120" rx="14" fill="#fff" stroke="${c}" stroke-width="3">${video ? `<animate attributeName="fill" values="#fff;#fff;#fff9c4;#fff;#fff" keyTimes="0;${k / 3};${(k + .5) / 3};${(k + 1) / 3};1" dur="4.5s" repeatCount="indefinite"/>` : ''}</rect>` + aiT(x + 80, 52, tt, { s: 14, b: 1, c }) + aiWrap(x + 80, 100, tx, 19, { s: 13 });
  let s = AIW(560, ng ? 215 : 170) + box(10, '#ad1457', 'ĐẦU VÀO', i, 0) + box(200, '#6a1b9a', 'XỬ LÍ', p, 1) + box(390, '#2e7d32', 'ĐẦU RA', o, 2);
  s += `<path d="M172 90 h22 M362 90 h22" stroke="#880e4f" stroke-width="3"/><path d="M196 90 l-8 -6 v12z M386 90 l-8 -6 v12z" fill="#880e4f"/>`;
  if (ng) s += `<rect x="60" y="162" width="440" height="42" rx="10" fill="#fff8e1" stroke="#ff8f00" stroke-width="2"/>` + aiT(280, 189, '👤 ' + ng, { s: 13.5, b: 1, c: '#e65100' });
  return s + '</svg>';
};

/* 9. Kết quả dự đoán và độ tự tin */
IMGK.ai_conf = ({ vat = '🍏', l = [], v = [], cap = 'Ảnh mới đưa vào mô hình' }) => {
  const H = 60 + l.length * 40;
  let s = AIW(560, Math.max(H, 170)) + `<rect x="14" y="14" width="150" height="140" rx="12" fill="#fff" stroke="#f4b6cc" stroke-width="2"/><text x="89" y="100" font-size="70" text-anchor="middle">${vat}</text>` + aiT(89, 168, cap, { s: 11.5, c: '#5b6478' });
  s += aiT(190, 30, 'Kết quả của mô hình (độ tự tin):', { s: 14, b: 1, a: 'start', c: '#880e4f' });
  l.forEach((lb, k) => {
    const y = 50 + k * 40, w = 250 * v[k] / 100;
    s += aiT(190, y + 20, lb, { s: 14, b: 1, a: 'start' }) + `<rect x="270" y="${y + 4}" width="250" height="22" rx="6" fill="#e3ebf6"/><rect x="270" y="${y + 4}" width="${w}" height="22" rx="6" fill="${v[k] === Math.max(...v) ? '#ff8f00' : '#90a4ae'}"/>` + aiT(526, y + 21, v[k] + '%', { s: 13, b: 1, a: 'end' });
  });
  return s + '</svg>';
};

/* 10. Các lớp dữ liệu huấn luyện */
IMGK.ai_train = ({ c = [], t = 'Dữ liệu dùng để huấn luyện mô hình' }) => {
  const H = 46 + c.length * 62;
  let s = AIW(560, H) + aiT(280, 26, t, { s: 15, b: 1, c: '#880e4f' });
  c.forEach(([ten, ic, so], k) => {
    const y = 40 + k * 62;
    s += `<rect x="12" y="${y}" width="536" height="54" rx="10" fill="#fff" stroke="#f4b6cc" stroke-width="2"/>` + aiT(26, y + 33, ten, { s: 14, b: 1, a: 'start' }) + aiT(150, y + 33, `${so} mẫu`, { s: 12, c: '#5b6478', a: 'start' });
    const m = Math.min(so, 9); for (let j = 0; j < m; j++) s += `<text x="${236 + j * 34}" y="${y + 38}" font-size="26" text-anchor="middle">${Array.isArray(ic) ? ic[j % ic.length] : ic}</text>`;
    if (so > 9) s += aiT(540, y + 34, '…', { s: 18, b: 1, a: 'end' });
  });
  return s + '</svg>';
};

/* 11. Thẻ tương tác được giơ lên (dùng chính bộ mã thẻ của phần mềm) */
IMGK.ai_card = ({ so = 25, len = 'A' }) => {
  const g = { A: 0, B: -90, C: 180, D: 90 }[len] || 0;
  let c = ''; try { c = CARD.svg(so, 'Thẻ số ' + so, { cut: false }); } catch (_) { c = '<b>[thẻ]</b>'; }
  return `<div style="display:flex;align-items:center;justify-content:center;gap:18px;flex-wrap:wrap"><div style="width:190px;height:190px;transform:rotate(${g}deg)">${c}</div><div style="font-size:15px;max-width:230px">✋ Học sinh giơ thẻ thẳng về phía giáo viên.<br>⬆️ Phía trên của thẻ hướng lên trần nhà.</div></div>`;
};

/* 12. Ảnh nhóm trước cổng trường (giả định) */
IMGK.ai_photo = () => {
  let s = AIW(560, 250, '#bfe0ff') + `<rect y="190" width="560" height="60" fill="#9e9e9e"/><rect x="60" y="40" width="440" height="40" rx="6" fill="#c62828"/>` + aiT(280, 67, 'TRƯỜNG THCS HOA SEN', { s: 20, b: 1, c: '#fff' });
  s += `<rect x="70" y="80" width="18" height="110" fill="#795548"/><rect x="472" y="80" width="18" height="110" fill="#795548"/>`;
  ['🧒', '👧', '👦', '👧'].forEach((f, i) => { s += `<text x="${150 + i * 70}" y="170" font-size="54" text-anchor="middle">${f}</text><rect x="${130 + i * 70}" y="178" width="40" height="16" rx="3" fill="#fff" stroke="#c2185b"/>` + aiT(150 + i * 70, 191, '6/2', { s: 11, b: 1, c: '#c2185b' }); });
  s += `<text x="470" y="225" font-size="56" text-anchor="middle">🛵</text><rect x="438" y="228" width="66" height="18" rx="3" fill="#fff" stroke="#333"/>` + aiT(471, 242, '75-B1 234.56', { s: 10, b: 1 });
  s += aiNum(150, 110, 1, '#ff8f00') + aiNum(280, 34, 2, '#ff8f00') + aiNum(190, 214, 3, '#ff8f00') + aiNum(520, 222, 4, '#ff8f00');
  return s + '</svg>';
};

/* 13. Bản đồ gợi ý đường đi */
IMGK.ai_map = ({ ghi = 'Đường AI gợi ý: nhanh hơn 4 phút', vat = '⛔' }) => {
  let s = AIW(560, 240, '#e8f5e9');
  s += `<path d="M60 200 C 160 200, 200 60, 300 60 S 470 60, 500 40" stroke="#ec407a" stroke-width="10" fill="none" stroke-dasharray="2 0"/>`;
  s += `<path d="M60 200 L 260 200 L 500 200 L 500 40" stroke="#9e9e9e" stroke-width="10" fill="none"/>`;
  s += `<text x="45" y="214" font-size="30">🏠</text><text x="490" y="40" font-size="30">🏫</text><text x="268" y="76" font-size="34">${vat}</text>`;
  s += `<rect x="120" y="100" width="190" height="26" rx="6" fill="#ec407a"/>` + aiT(215, 118, ghi, { s: 11.5, b: 1, c: '#fff' }) + aiT(330, 226, 'Đường quen thuộc (có đèn tín hiệu)', { s: 12, c: '#424242' });
  return s + '</svg>';
};

/* 14. Vòng lặp của tính năng gợi ý video (hình động) */
IMGK.ai_loop = () => {
  const st = ['Dữ liệu em để lại (video đã xem, giờ xem)', 'AI tìm điểm giống với điều em thích', 'Gợi ý, tự động phát video tiếp theo', 'Em xem thêm → thêm dữ liệu'];
  const P = [[280, 46], [470, 125], [280, 204], [90, 125]];
  let s = AIW(560, 250) + `<ellipse cx="280" cy="125" rx="190" ry="79" fill="none" stroke="#f4b6cc" stroke-width="4" stroke-dasharray="8 6"/>`;
  st.forEach((t, i) => { const [x, y] = P[i]; s += `<rect x="${x - 88}" y="${y - 30}" width="176" height="60" rx="12" fill="#fff" stroke="#ec407a" stroke-width="2"/>` + aiWrap(x, y, t, 24, { s: 12.5 }) + aiNum(x - 80, y - 26, i + 1); });
  s += `<circle r="9" fill="#ff8f00"><animateMotion dur="6s" repeatCount="indefinite" path="M280 46 A190 79 0 0 1 470 125 A190 79 0 0 1 280 204 A190 79 0 0 1 90 125 A190 79 0 0 1 280 46"/></circle>`;
  return s + '</svg>';
};

/* Khối lệnh kiểu lập trình trực quan (Scratch): b: [['khi bấm cờ xanh', 'su'], ['>lặp lại mãi', 'dk'], …]; dấu > đầu dòng = thụt vào */
IMGK.ai_khoi = ({ b = [], t = '' }) => {
  const C = { su: '#ffbf00', dk: '#ffab19', cb: '#5cb1d6', bien: '#ff8c1a', nd: '#9966ff', mr: '#0fbd8c', cd: '#4c97ff', am: '#cf63cf', pt: '#59c059' };
  const H = (t ? 40 : 14) + b.length * 40 + 12;
  let s = AIW(560, H, '#f9f9fb'); if (t) s += aiT(280, 26, t, { s: 15, b: 1, c: '#880e4f' });
  b.forEach(([tx, ty], i) => {
    const ind = (tx.match(/^>+/) || [''])[0].length, txt = tx.replace(/^>+/, ''), x = 20 + ind * 26, y = (t ? 40 : 14) + i * 40, w = Math.min(520 - ind * 26, 40 + txt.length * 8.2);
    s += `<rect x="${x}" y="${y}" width="${w}" height="34" rx="${ty === 'su' ? 14 : 6}" fill="${C[ty] || '#4c97ff'}" stroke="rgba(0,0,0,.15)"/>` + aiT(x + 12, y + 22, txt, { s: 14, b: 1, c: '#fff', a: 'start' });
  });
  return s + '</svg>';
};

/* Biểu đồ tán xạ (Scatter): x: [..], y: [..], tx, ty: tên trục, t: tiêu đề, trend: true = vẽ đường xu hướng, hoi: [x, '?'] điểm cần dự đoán */
IMGK.ai_scatter = ({ x = [], y = [], tx = '', ty = '', t = '', trend, hoi }) => {
  const W = 560, H = 300, L0 = 60, B0 = 250, Rr = 530, T0 = t ? 46 : 20;
  const xs = x.concat(hoi ? [hoi[0]] : []), mx = Math.max(...xs) * 1.1, my = Math.max(...y) * 1.15;
  const px = v => L0 + v / mx * (Rr - L0), py = v => B0 - v / my * (B0 - T0);
  let s = AIW(W, H, '#fff');
  if (t) s += aiT(W / 2, 24, t, { s: 15, b: 1, c: '#880e4f' });
  s += `<path d="M${L0} ${T0} V${B0} H${Rr}" stroke="#555" stroke-width="2" fill="none"/>`;
  for (let k = 1; k <= 4; k++) { const vx = mx / 1.1 * k / 4, vy = my / 1.15 * k / 4; s += aiT(px(vx), B0 + 18, (Math.round(vx * 10) / 10 + '').replace('.', ','), { s: 11, c: '#555' }) + aiT(L0 - 8, py(vy) + 4, (Math.round(vy * 10) / 10 + '').replace('.', ','), { s: 11, c: '#555', a: 'end' }) + `<path d="M${L0} ${py(vy)} H${Rr}" stroke="#eee"/>`; }
  s += aiT((L0 + Rr) / 2, H - 8, tx, { s: 12, b: 1 }) + `<text x="16" y="${(T0 + B0) / 2}" font-size="12" font-weight="700" text-anchor="middle" transform="rotate(-90 16 ${(T0 + B0) / 2})">${ty}</text>`;
  if (trend && x.length > 1) { const n = x.length, ax = x.reduce((a, b) => a + b) / n, ay = y.reduce((a, b) => a + b) / n; let sxy = 0, sxx = 0; x.forEach((v, i) => { sxy += (v - ax) * (y[i] - ay); sxx += (v - ax) ** 2; }); const m = sxy / sxx, c = ay - m * ax, x1 = 0, x2 = mx / 1.1; s += `<path d="M${px(x1)} ${py(Math.max(0, m * x1 + c))} L${px(x2)} ${py(m * x2 + c)}" stroke="#e53935" stroke-width="2.5" stroke-dasharray="7 5"/>`; }
  x.forEach((v, i) => { s += `<circle cx="${px(v)}" cy="${py(y[i])}" r="7" fill="#ec407a" stroke="#880e4f" stroke-width="2"/>`; });
  if (hoi) s += `<path d="M${px(hoi[0])} ${B0} V${T0 + 10}" stroke="#ff8f00" stroke-width="2" stroke-dasharray="4 4"/>` + aiT(px(hoi[0]), T0 + 6, hoi[1], { s: 16, b: 1, c: '#ff8f00' });
  return s + '</svg>';
};
