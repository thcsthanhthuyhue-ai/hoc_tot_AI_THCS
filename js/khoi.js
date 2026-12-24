/* =====================================================================
   KHỐI LỚP 6 – 9: khai báo bài học, sơ đồ tư duy, ngân hàng câu hỏi
   themKhoi({ so: 7, ten: 'Lớp 7 …', bai: [ BAI({...}), … ] })
   Một bài:
     so, ten, en (tên tiếng Anh), ic (biểu tượng)
     tt: ['Chủ đề trung tâm', [['Nhánh 1', 'ý', 'ý'], ['Nhánh 2', 'ý', …], …]]   – sơ đồ tư duy
     nho: 'Điều cần ghi nhớ'                                                      – khung ghi nhớ
     hinh: { k: 'ai_flow', … }                                                    – hình minh hoạ (tuỳ chọn)
     mc, tf, sa: câu hỏi nhiều lựa chọn / đúng sai / trả lời ngắn (song ngữ ['vi', 'en'])
     mt, fl, ms, od, cl: dạng ôn tập thêm (ghép cột, điền khuyết, nhiều đáp án, sắp xếp, phân loại)
   ===================================================================== */
window.KP = window.KP || {};
function themKhoi(k) {
  const so = k.so;
  KP[so] = { so, ten: k.ten, bai: k.bai };
  themChuong({ so, thuMuc: 'lop' + so, ten: L(k.ten, k.en || k.ten, k.en || k.ten),
    kiemTra: { name: L(`Kiểm tra tổng hợp Lớp ${so} (12 bài)`, `Grade ${so} review test (12 lessons)`, `Contrôle de synthèse – niveau ${so}`), desc: L(`Câu hỏi trộn ngẫu nhiên từ cả 12 bài AI lớp ${so}.`, `Questions mixed from all 12 grade ${so} AI lessons.`, `Questions mélangées des 12 leçons.`) },
    bai: k.bai.map(b => ({ id: `L${so}B${b.so}`, icon: b.ic || '🤖', name: L(`Bài ${b.so}. ${b.ten}`, `Lesson ${b.so}. ${b.en || b.ten}`, `Leçon ${b.so}. ${b.en || b.ten}`), desc: L(b.nho || '', b.nho || '', b.nho || '') })) });
  k.bai.forEach(b => {
    const arr = v => v ? (Array.isArray(v) ? v : [v]) : [];
    BANKS[`L${so}B${b.so}`] = { mc: arr(b.mc), tf: arr(b.tf), sa: arr(b.sa), mt: arr(b.mt), fl: arr(b.fl), ms: arr(b.ms), od: arr(b.od), cl: arr(b.cl) };
    BANKS[`L${so}B${b.so}`].mc.forEach(q => { if (q.a === undefined) q.a = 0; });
    ['mc', 'tf', 'sa'].forEach(p => BANKS[`L${so}B${b.so}`][p].forEach(q => q.tay = 1)); // câu soạn trực tiếp theo sách giáo khoa
    boSungBai(BANKS[`L${so}B${b.so}`], b, so);
    /* câu đúng sai chưa có hình: dùng hình minh hoạ của bài làm hình quan sát (cùng chủ đề bài học) */
    if (b.hinh) BANKS[`L${so}B${b.so}`].tf.forEach(t => { if (!t.img) t.img = b.hinh; });
  });
}
const BAI = b => b;
/* có bản tiếng Anh thật (không phải bản sao tiếng Việt) – dùng cho phần song ngữ */
const coTiengAnh = it => { const q = it.q || it.ctx; return !!(q && q.en && q.en !== q.vi); };

/* ---------- SƠ ĐỒ TƯ DUY (SVG) ---------- */
const MAU_NHANH = ['#d81b60', '#00897b', '#f57c00', '#5e35b1', '#1e88e5', '#7cb342', '#e53935'];
function chiaDong(t, max) { const w = String(t).split(/\s+/), out = []; let c = ''; w.forEach(x => { if ((c + ' ' + x).trim().length > max && c) { out.push(c); c = x; } else c = (c + ' ' + x).trim(); }); if (c) out.push(c); return out; }
function soDoTuDuy(goc, nhanh) {
  const W = 1040, n = nhanh.length, cols = [[], []];
  nhanh.forEach((b, i) => cols[i < Math.ceil(n / 2) ? 0 : 1].push({ b, i }));
  const hOf = b => 44 + (b.length - 1) * 0;
  const leafH = t => chiaDong(t, 28).length * 17 + 10;
  const blockH = b => Math.max(46, b.slice(1).reduce((s, t) => s + leafH(t) + 6, 0)) + 22;
  const colH = c => c.reduce((s, o) => s + blockH(o.b), 0);
  const H = Math.max(420, Math.max(colH(cols[0]), colH(cols[1])) + 40), cx = W / 2, cy = H / 2;
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" class="sdtd" role="img" style="width:100%;height:auto;font-family:Arial,sans-serif"><rect width="${W}" height="${H}" rx="18" fill="#fff8fb"/>`;
  let edges = '', nodes = '';
  cols.forEach((col, side) => {
    let y = (H - colH(col)) / 2;
    col.forEach(({ b, i }) => {
      const c = MAU_NHANH[i % MAU_NHANH.length], bh = blockH(b), by = y + bh / 2, dir = side ? 1 : -1;
      const bx = cx + dir * 185, bw = 140;
      edges += `<path d="M${cx} ${cy} C ${cx + dir * 110} ${cy}, ${bx - dir * 110} ${by}, ${bx - dir * bw / 2} ${by}" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      const tl = chiaDong(b[0], 15);
      nodes += `<rect x="${bx - bw / 2}" y="${by - 12 - tl.length * 9}" width="${bw}" height="${24 + tl.length * 18}" rx="14" fill="${c}"/>` + tl.map((l, k) => `<text x="${bx}" y="${by + 5 - (tl.length - 1) * 9 + k * 18}" font-size="15" font-weight="700" fill="#fff" text-anchor="middle">${esc(l)}</text>`).join('');
      let ly = y + 11;
      const leaves = b.slice(1), tot = leaves.reduce((s2, t) => s2 + leafH(t) + 6, 0) - 6; ly = by - tot / 2;
      leaves.forEach(t => {
        const lh = leafH(t), lw = 222, lx = side ? bx + bw / 2 + 18 : bx - bw / 2 - 18 - lw, my = ly + lh / 2;
        edges += `<path d="M${bx + dir * bw / 2} ${by} C ${bx + dir * (bw / 2 + 18)} ${by}, ${(side ? lx : lx + lw) - dir * 14} ${my}, ${side ? lx : lx + lw} ${my}" stroke="${c}" stroke-width="2.2" fill="none" opacity=".8"/>`;
        const ls = chiaDong(t, 28);
        nodes += `<rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" rx="9" fill="#fff" stroke="${c}" stroke-width="1.6"/>` + ls.map((l, k) => `<text x="${lx + 10}" y="${ly + 19 + k * 17}" font-size="13.5" fill="#1d2433">${esc(l)}</text>`).join('');
        ly += lh + 6;
      });
      y += bh;
    });
  });
  const gl = chiaDong(goc, 14);
  nodes += `<ellipse cx="${cx}" cy="${cy}" rx="98" ry="${34 + gl.length * 10}" fill="#ad1457" stroke="#f8bbd0" stroke-width="6"/>` + gl.map((l, k) => `<text x="${cx}" y="${cy + 6 - (gl.length - 1) * 10 + k * 20}" font-size="17" font-weight="800" fill="#fff" text-anchor="middle">${esc(l)}</text>`).join('');
  return s + edges + nodes + '</svg>';
}

/* =====================================================================
   BỔ SUNG CÂU HỎI CHO ĐỦ ĐỀ 23 CÂU MỖI BÀI (CV 7991: 12 nhiều lựa chọn – 5 đúng sai – 6 trả lời ngắn)
   Câu bổ sung được SINH TỰ ĐỘNG, CỐ ĐỊNH (cùng hạt giống → mọi máy giống nhau) từ chính nội dung bài:
   sơ đồ tư duy, bài ghép cột, sắp xếp, phân loại, chọn nhiều đáp án. Không cần mạng.
   ===================================================================== */
const CAN = { mc: 12, tf: 5, sa: 6 };
IMGK.ai_sodo = ({ g = '', n = [] }) => soDoTuDuy(g, n);
function sinhRng(seed) { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function boSungBai(B, b, so) {
  const R = sinhRng(so * 1000 + b.so * 37 + 11), tron = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const vi = x => (x && typeof x === 'object' && 'vi' in x) ? x.vi : String(x);
  const nh = (b.tt && b.tt[1]) || [], la = []; nh.forEach((n, i) => n.slice(1).forEach(t => la.push([i, t])));
  const mt = B.mt[0], od = B.od[0], cl = B.cl[0], ms = B.ms[0];
  const dsOD = od ? od.o.map(vi) : [], qOD = od ? vi(od.q).replace(/^Sắp xếp\s*/i, '').replace(/\.$/, '') : '';
  const mc = [], tf = [], sa = [];
  /* ---- nhiều lựa chọn ---- */
  if (mt) { const ps = mt.pairs.map(p => [vi(p[0]), vi(p[1])]); tron(ps.map((_, i) => i)).forEach(i => { const sai = tron([...new Set(ps.map(p => p[1]))].filter(x => x !== ps[i][1])).slice(0, 3); if (sai.length < 3) return;
    mc.push(MC('B', `${vi(mt.q).replace(/\.$/, '')}: "${ps[i][0]}" tương ứng với`, [ps[i][1]].concat(sai), `"${ps[i][0]}" – "${ps[i][1]}".`)); }); }
  if (cl) cl.g.forEach((g, k) => { const cua = cl.o.filter(o => o[1] === k).map(o => vi(o[0])), khac = cl.o.filter(o => o[1] !== k).map(o => vi(o[0])); if (!cua.length || khac.length < 3) return;
    cua.forEach(c => mc.push(MC('H', `${vi(cl.q).replace(/\?$/, '')} – mục nào thuộc nhóm "${vi(g)}"?`, [c].concat(tron(khac).slice(0, 3)), `Nhóm "${vi(g)}": ${cua.join('; ')}.`))); });
  if (dsOD.length >= 4) [1, 2].forEach(z => { const k = Math.min(dsOD.length, z === 1 ? 2 : dsOD.length - 1) - 1; const sai = tron(dsOD.filter((_, i) => i !== k)).slice(0, 3);
    mc.push(MC('H', `Sơ đồ thể hiện ${qOD}. Bước bị che (số ${k + 1}) là`, [dsOD[k]].concat(sai), `Thứ tự đúng: ${dsOD.join(' → ')}.`, { k: 'ai_flow', s: dsOD.slice(0, 6), an: k + 1 })); });
  tron(nh.map((_, i) => i)).forEach(i => { const cua = nh[i].slice(1), khac = [...new Set(la.filter(l => l[0] !== i).map(l => l[1]))]; if (!cua.length || khac.length < 3) return;
    const an = nh.map((n, j) => j === i ? [n[0]].concat(n.slice(1).map(() => '❓')) : n);
    mc.push(MC('H', `Quan sát sơ đồ tư duy "${b.tt[0]}". Các ý của nhánh "${nh[i][0]}" đang bị che. Ý nào thuộc nhánh này?`, [cua[Math.floor(R() * cua.length)]].concat(tron(khac).slice(0, 3)), `Nhánh "${nh[i][0]}": ${cua.join('; ')}.`, { k: 'ai_sodo', g: b.tt[0], n: an })); });
  nh.forEach((n, i) => { const cua = n.slice(1), khac = [...new Set(la.filter(l => l[0] !== i).map(l => l[1]))]; if (cua.length < 2 || khac.length < 3) return;
    mc.push(MC('B', `Trong bài "${b.ten}", ý nào thuộc nội dung "${n[0]}"?`, [cua[cua.length - 1]].concat(tron(khac).slice(0, 3)), `"${n[0]}": ${cua.join('; ')}.`)); });
  /* ---- đúng sai (4 ý) ---- */
  if (ms && ms.o.length >= 4) { const idx = tron(ms.o.map((_, i) => i)).slice(0, 4).sort((x, y) => x - y);
    tf.push(TF(`${vi(ms.q).replace(/\.$/, '')}. Mỗi ý sau đúng hay sai?`, idx.map(i => [vi(ms.o[i]), ms.a.includes(i), 'B', ms.a.includes(i) ? 'Đúng – thuộc nội dung bài.' : 'Sai – không thuộc nội dung bài.']))); }
  if (cl && cl.o.length >= 4 && cl.g.length >= 2) { const it = tron(cl.o).slice(0, 4);
    tf.push(TF(`${vi(cl.q)} Xét các nhận định:`, it.map(([t, g]) => { const dung = R() < .5, gg = dung ? g : (g + 1) % cl.g.length; return [`"${vi(t)}" thuộc nhóm "${vi(cl.g[gg])}".`, dung, 'H', `"${vi(t)}" thuộc nhóm "${vi(cl.g[g])}".`]; }))); }
  if (mt && mt.pairs.length >= 4) { const ps = mt.pairs.map(p => [vi(p[0]), vi(p[1])]);
    tf.push(TF(`${vi(mt.q).replace(/\.$/, '')}. Các cặp ghép sau đúng hay sai?`, tron(ps.map((_, i) => i)).slice(0, 4).map(i => { let dung = R() < .5, j = i; if (!dung) { j = ps.findIndex(p => p[1] !== ps[i][1]); if (j < 0) { j = i; dung = true; } } return [`"${ps[i][0]}" – "${ps[j][1]}"`, dung, 'H', `Ghép đúng: "${ps[i][0]}" – "${ps[i][1]}".`]; }))); }
  if (nh.length >= 2 && la.length >= 4) { const cs = tron(la).slice(0, 4);
    tf.push(TF(`Dựa vào kiến thức bài "${b.ten}":`, cs.map(([i, t]) => { const dung = R() < .5; let j = i; if (!dung) j = (i + 1) % nh.length; return [`Ý "${t}" thuộc nhánh "${nh[j][0]}".`, dung, 'H', `Ý này thuộc nhánh "${nh[i][0]}".`]; }))); }
  if (dsOD.length >= 3) { tf.push(TF(`Về thứ tự ${qOD}:`, [0, 1, 2, 3].map(z => { const i = Math.floor(R() * dsOD.length), dung = R() < .5, pos = dung ? i : (i + 1 + Math.floor(R() * (dsOD.length - 1))) % dsOD.length; return [`"${dsOD[i]}" là bước thứ ${pos + 1}.`, dung, 'H', `"${dsOD[i]}" là bước thứ ${i + 1}.`]; }))); }
  /* ---- trả lời ngắn (đáp án 1 chữ số – dùng được cả với thẻ tương tác) ---- */
  if (cl) cl.g.forEach((g, k) => { const n = cl.o.filter(o => o[1] === k).length; if (n > 9) return;
    sa.push(SA('H', 'num', String(n), `Trong các mục: ${cl.o.map(o => '"' + vi(o[0]) + '"').join(', ')}. Có bao nhiêu mục thuộc nhóm "${vi(g)}"?`, `Các mục thuộc nhóm "${vi(g)}": ${cl.o.filter(o => o[1] === k).map(o => vi(o[0])).join('; ')}.`)); });
  if (ms) sa.push(SA('H', 'num', String(ms.a.length), `${vi(ms.q).replace(/\.$/, '')}: ${ms.o.map(o => '"' + vi(o) + '"').join(', ')}. Có bao nhiêu phương án đúng?`, `Phương án đúng: ${ms.a.map(i => vi(ms.o[i])).join('; ')}.`));
  tron(dsOD.map((_, i) => i)).forEach(i => { if (dsOD.length > 9) return;
    sa.push(SA('V', 'num', String(i + 1), `Xét thứ tự đúng của ${qOD}: ${tron(dsOD).map(t => '"' + t + '"').join(', ')}. Bước "${dsOD[i]}" là bước thứ mấy?`, `Thứ tự đúng: ${dsOD.join(' → ')}.`)); });
  nh.forEach(n => { if (n.length - 1 <= 9 && n.length > 1) sa.push(SA('B', 'num', String(n.length - 1), `Trong sơ đồ tư duy bài "${b.ten}", nhánh "${n[0]}" gồm mấy ý chi tiết?`, `${n.slice(1).join('; ')}.`)); });
  /* ---- ghép vào ngân hàng cho đủ số câu ---- */
  [['mc', mc], ['tf', tf], ['sa', sa]].forEach(([p, ds]) => { let k = 0; while (B[p].length < CAN[p] && k < ds.length) B[p].push(ds[k++]); });
  B.mc.forEach(q => { if (q.a === undefined) q.a = 0; });
}
