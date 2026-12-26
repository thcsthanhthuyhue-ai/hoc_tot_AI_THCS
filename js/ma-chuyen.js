/* ĐÁP ÁN VÀ DANH SÁCH LỚP BẰNG MÃ QR.
   Nội dung mã: <địa chỉ phần mềm>#ma=<loại>.<mã bộ>.<phần thứ i>.<tổng số phần>.<dữ liệu nén>; loại: da = đáp án, ds = danh sách lớp.
   Dữ liệu dài thì chia nhiều mã nhỏ cho dễ quét; máy quét tự gom đủ. Bốn phần mềm (KHTN 6, Học tốt AI) đọc được mã của nhau. */
const MA_TEN = { da: 'đáp án', ds: 'danh sách lớp' }, MA_DAI = 620;
const maTach = t => { const m = String(t).match(/#ma=(da|ds)\.(\w+)\.(\d+)\.(\d+)\.([\w.-]+)$/); return m && +m[3] >= 1 && +m[3] <= +m[4] && +m[4] <= 60 ? { loai: m[1], bo: m[2], i: +m[3], n: +m[4], d: m[5] } : null; };
async function maChia(loai, o) {
  const base = pubBase(); if (!base) throw new Error('Hãy nhập địa chỉ web của phần mềm ở thẻ 🔗 Phát đề trước'); const t = await ptNen(o), n = Math.ceil(t.length / MA_DAI), bo = Math.random().toString(36).slice(2, 7); if (n > 60) throw new Error('Dữ liệu quá dài cho mã QR: hãy chọn ít lớp hơn, hoặc dùng file Excel');
  return Array.from({ length: n }, (_, i) => `${base.split('#')[0]}#ma=${loai}.${bo}.${i + 1}.${n}.${t.slice(i * MA_DAI, (i + 1) * MA_DAI)}`);
}
/* gom các phần; đủ thì trả về nội dung */
function maGom() { const K = new Map(); return { them(p) { const k = p.loai + p.bo, M = K.get(k) || new Map(); M.set(p.i, p.d); K.set(k, M); return { co: M.size, n: p.n, thieu: Array.from({ length: p.n }, (_, i) => i + 1).filter(i => !M.has(i)), xong: M.size === p.n ? Array.from({ length: p.n }, (_, i) => M.get(i + 1)).join('') : '' }; } }; }
/* hiện mã: nhiều phần thì tự lật từng mã */
async function maHien(loai, o, ten, tenFile, ghi) {
  let L; try { L = await maChia(loai, o); } catch (e) { return toast('✘ ' + e.message); } let i = 0, chay = true, t = null;
  modal('maBox', '📱 ' + esc(ten), `<div class="qrwrap" id="maQ"></div><p class="center" id="maN" style="font-size:20px;font-weight:700;margin:6px 0"></p>${L.length > 1 ? '<div class="row" style="justify-content:center"><button class="btn" id="maT">◀ Trước</button><button class="btn" id="maD">⏸ Dừng</button><button class="btn" id="maS">Sau ▶</button></div>' : ''}<p class="note">${ghi}</p>`, `<button class="btn" id="maA">⬇ Tải ảnh mã QR</button><button class="btn main" id="maX">Đóng</button>`, true);
  const ve = () => { $('#maQ').innerHTML = QR.svg(L[i], 340); $('#maN').textContent = L.length > 1 ? `Mã ${i + 1} / ${L.length}: giữ máy quét trước màn hình đến khi đủ` : ''; }, het = () => { clearInterval(t); closeModal('maBox'); };
  ve(); $('#maX').onclick = het; $('#maBox .ph .x').onclick = het; if (L.length > 1) { const di = k => { i = (i + k + L.length) % L.length; ve(); }; t = setInterval(() => { if (!$('#maBox.show')) return clearInterval(t); if (chay) di(1); }, 1800); $('#maT').onclick = () => { chay = false; $('#maD').textContent = '▶ Chạy'; di(-1); }; $('#maS').onclick = () => { chay = false; $('#maD').textContent = '▶ Chạy'; di(1); }; $('#maD').onclick = () => { chay = !chay; $('#maD').textContent = chay ? '⏸ Dừng' : '▶ Chạy'; }; }
  $('#maA').onclick = async () => { for (let k = 0; k < L.length; k++) { const im = new Image(); im.src = URL.createObjectURL(new Blob([QR.svg(L[k], 900).replace('<svg ', '<svg width="900" height="900" ')], { type: 'image/svg+xml' })); try { await im.decode(); } catch (_) { return toast('✘ Máy này không tạo được ảnh'); } const c = document.createElement('canvas'); c.width = 940; c.height = 1010; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 940, 1010); g.drawImage(im, 20, 10, 900, 900); URL.revokeObjectURL(im.src); g.fillStyle = '#000'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText(ten.slice(0, 52), 470, 950); if (L.length > 1) g.fillText(`Mã ${k + 1} / ${L.length}`, 470, 992); download(await new Promise(ok => c.toBlob(ok, 'image/png')), `${tenFile}${L.length > 1 ? '_' + (k + 1) : ''}.png`); await new Promise(ok => setTimeout(ok, 350)); } };
}
const maDapAn = b => Object.keys(b.de).length ? maHien('da', { t: b.title, g: b.giay, d: b.diem, k: Object.keys(b.de).sort().map(m => [m, b.de[m].I, b.de[m].II.join(' '), b.de[m].III.join(' ')]) }, 'Mã QR đáp án: ' + b.title, 'QR_DapAn_' + ptTenF(b), '⚠️ Mã này có đáp án, <b>không cho học sinh thấy</b>. Máy khác: mục ③ Đáp án → <b>📷 Quét mã QR đáp án</b>, hoặc bấm nút 📷 Quét mã QR ở trang đầu của điện thoại.') : toast('Bài này chưa có đáp án');
/* L: [{ truong, lop, hs: [{ name, sbd }] }] */
const maDanhSach = (L, ten) => L.some(x => x.hs.length) ? maHien('ds', { l: L.map(x => [x.truong || '', x.lop || '', x.hs.map(h => [h.name, String(h.sbd || '')])]) }, 'Mã QR danh sách: ' + ten, 'QR_DanhSach_' + ptTenF({ title: ten }), 'Mã này có họ tên học sinh, đừng đăng lên mạng. Máy khác: thẻ 🏫 Lớp hoặc mục ② → <b>📷 Quét mã QR danh sách</b>.') : toast('Chưa có học sinh nào');
const maNhomLop = hs => { const M = new Map(); hs.forEach(h => { const k = (h.truong || '') + '|' + (h.lop || ''); if (!M.has(k)) M.set(k, { truong: h.truong || '', lop: h.lop || '', hs: [] }); M.get(k).hs.push(h); }); return [...M.values()]; };
/* đáp án dạng chữ thường từ phần mềm khác: mỗi dòng "101: ABCD…" hoặc "101;ABCD…" */
function maChuDapAn(t) { const de = {}; String(t).split(/[\r\n]+/).forEach(l => { const m = l.trim().match(/^(?:m[ãa]\s*đề\s*)?(\d{1,3})\s*[:;,|\t ]\s*([A-D](?:[\s,;]*[A-D]){0,39})$/i); if (m) de[maDe3(m[1])] = { I: m[2].toUpperCase().replace(/[^A-D]/g, ''), II: [], III: [] }; }); return Object.keys(de).length ? de : null; }
async function maLoi(loai, t) { let o; try { o = JSON.parse(await ptGiaiNen(t)); } catch (_) { throw new Error('Mã QR bị hỏng, hãy quét lại'); } if (loai === 'da' ? !Array.isArray(o.k) || !o.k.length : !Array.isArray(o.l) || !o.l.length) throw new Error('Mã QR không có dữ liệu'); return o; }
/* đưa đáp án vào bài b (không có b: tạo bài mới) */
async function maNhanDA(o, b) {
  const de = {}, loi = []; if (o.de) Object.assign(de, o.de); else o.k.forEach(([m, a, d, s]) => { m = maDe3(String(m)); if (m) de[m] = { I: String(a || ''), II: d ? String(d).split(' ') : [], III: s ? String(s).split(' ') : [] }; }); const chuan = ptChuanDe(de, loi), so = Object.keys(chuan).length; if (!so) throw new Error('Mã QR không có đáp án dùng được');
  if (b && Object.keys(b.de).length && !await confirmBox('Thay đáp án cũ?', `Bài <b>${esc(b.title)}</b> đã có đáp án${b.bai.length ? ` và <b>${b.bai.length}</b> phiếu đã chấm, điểm sẽ tính lại` : ''}. Thay bằng đáp án vừa quét (${so} mã đề)?`, 'Thay đáp án')) return null;
  b = b ? PT.get(b.id) : ptBaiMoi(o.t || 'Bài từ mã QR'); if (PT_GIAY[o.g] && !b.bai.length) b.giay = o.g; const D = o.d, sn = x => typeof x === 'number' && isFinite(x) && x >= 0; if (D && ['n1', 't1', 'n2', 'n3', 't3'].every(k => sn(D[k])) && Array.isArray(D.tf) && D.tf.length === 5 && D.tf.every(sn)) b.diem = Object.assign({}, D, { tay: true });
  ptNapDA(b, chuan); toast(`✔ Đã nhận đáp án ${so} mã đề${loi.length ? `, có ${loi.length} chỗ cần xem lại` : ''}`); return PT.get(b.id);
}
const maLopTu = o => o.l.map(([truong, lop, hs]) => ({ truong: String(truong || ''), lop: String(lop || ''), hs: (Array.isArray(hs) ? hs : []).map(h => ({ name: String(h[0] || '').trim(), sbd: String(h[1] || '').replace(/[^\w.-]/g, '') })).filter(h => h.name) })).filter(x => x.hs.length);
/* lưu thành lớp dùng chung */
async function maLuuLop(o) {
  const L = maLopTu(o).filter(x => x.lop); if (!L.length) throw new Error('Mã QR không có lớp nào'); const cu = L.filter(x => lopThe.get(lopThe.id(x.truong, x.lop)));
  if (cu.length && !await confirmBox('Thay danh sách cũ?', `Đã có lớp <b>${cu.map(x => esc(x.lop)).join(', ')}</b>. Thay bằng danh sách vừa quét?`, 'Thay danh sách')) return false;
  L.forEach(x => lopThe.put({ truong: x.truong, lop: x.lop, hs: x.hs.map((h, i) => ({ stt: i + 1, name: h.name, sbd: h.sbd || String(i + 1) })) })); toast(`✔ Đã lưu ${L.length} lớp, ${L.reduce((a, x) => a + x.hs.length, 0)} học sinh`); return true;
}
/* đưa danh sách vào một bài */
async function maDSBai(o, b) {
  const hs = maLopTu(o).flatMap(x => x.hs.map(h => ({ name: h.name, sbd: h.sbd, lop: x.lop, truong: x.truong }))); if (!hs.length) throw new Error('Mã QR không có học sinh nào'); if (b.hs.length && !await confirmBox('Thay danh sách cũ?', `Bài này đang có <b>${b.hs.length}</b> học sinh. Thay bằng <b>${hs.length}</b> học sinh vừa quét?`, 'Thay danh sách')) return null;
  b = PT.get(b.id); b.hs = ptDanhSo(hs); b.lops = []; PT.put(b); toast(`✔ Đã nhận danh sách ${hs.length} học sinh`); return b;
}
/* quét từ nút chung hoặc bằng máy ảnh điện thoại: tự biết là đáp án hay danh sách */
async function maNhanChung(loai, t) {
  try { const o = loai ? await maLoi(loai, t) : t; if (CITY.on()) { if (!await ptNhoDN() && !await cityLogin()) return; } else if (!await adminLogin()) return;
    if (loai === 'ds') { if (await maLuuLop(o)) { moPhieu(); const n = $('#ptTab [data-pt="lop"]'); if (n) n.click(); } } else { const b = await maNhanDA(o, null); if (b) moPhieu(b.id); }
  } catch (e) { toast('✘ ' + e.message); }
}
