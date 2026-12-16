/* =====================================================================
   THẺ TƯƠNG TÁC – TRỌNG TÂM CỦA ĐỀ TÀI
   "Tạo thẻ tương tác và câu hỏi để hỗ trợ học trí tuệ nhân tạo cấp THCS"
   © 2026 Võ Khôi Nguyên (9/7) & Phan Văn Hậu (9/12) – Bảo trợ khoa học: ThS. Nguyễn Văn Cần
   Hai lựa chọn:
     🔔 RUNG CHUÔNG VÀNG: chọn số thí sinh, số câu được sai (số "mạng"), thời gian mỗi câu;
        máy quét chỉ nhận thẻ của thí sinh CÒN THI – thẻ của em đã bị loại có giơ lên máy cũng không nhận;
        theo dõi mỗi em đúng mấy câu; cứu trợ; bảng vinh danh các em trả lời đúng nhiều câu nhất.
     📋 KIỂM TRA – LUYỆN TẬP BẰNG THẺ: câu nhiều lựa chọn (A–D), câu đúng sai (A = Đúng, B = Sai),
        câu trả lời ngắn tối đa 4 kí tự 0–9 , - (mỗi kí tự quét 2 lượt theo bảng mã: lượt 1 hàng, lượt 2 cột).
   Mã thẻ: 3000 thẻ khác nhau (js/ma-the.js) – một hội trường đến 3000 học sinh.
   ===================================================================== */
const LS_THE = 'HTAI_THCS_theSession', LS_RCV = 'HTAI_THCS_rcvSession';
/* QUY ƯỚC CHẤM BẰNG THẺ
   – Nhiều lựa chọn: 1 lượt quét, đúng 0,25 điểm.
   – Đúng sai: 4 ý a, b, c, d = 4 lượt quét (A = Đúng, B = Sai); 1 ý đúng 0,0625 – 2 ý 0,125 – 3 ý 0,25 – 4 ý 0,5 điểm.
   – Trả lời ngắn: tối đa 4 kí tự (0–9, dấu phẩy, dấu trừ); mỗi kí tự 2 lượt (lượt 1 chọn HÀNG A/B/C, lượt 2 chọn CỘT A–D);
     đúng toàn bộ kí tự 0,25 điểm, sai một kí tự 0 điểm. Ví dụ 1,5 → A B / C C / B B (6 lượt). */
const DIEM_THE = { mc: 0.25, tf: [0, 0.0625, 0.125, 0.25, 0.5], sa: 0.25 };
const SO_NHOM = [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, ',', '-']]; // bảng mã kí tự: lượt 1 chọn hàng (A, B, C), lượt 2 chọn cột (A–D)
const KI_TU_THE = '0123456789,-';
const maKiTu = ch => { const v = KI_TU_THE.indexOf(ch); return v < 0 ? null : ['ABC'[v >> 2], 'ABCD'[v & 3]]; };
const kiTuTu = (a, b) => { const r = 'ABC'.indexOf(a), c = 'ABCD'.indexOf(b); return r < 0 || c < 0 ? null : KI_TU_THE[r * 4 + c]; };
const dapAnTL = a => String(a == null ? '' : a).replace(/\s+/g, '').replace(/\./g, ',').replace(/[−–]/g, '-');
const hopLeTL = a => /^-?[0-9,]{1,4}$/.test(a);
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
const hienDA = (p, keys) => chamCauThe(p, keys, keys).hien; // đáp án dạng dễ đọc: A · ĐSĐS · 1,5
const vnDiem = v => String(Math.round(v * 10000) / 10000).replace('.', ',');

/* ================== TRANG CHỦ: các khối mới ================== */
function homeTop() {
  const H = (ic, t, d, btn) => `<div class="tcard aihome"><div class="ti">${ic}</div><h3>${t}</h3><p>${d}</p><div class="row">${btn}</div></div>`;
  return `<section class="ai-hero">
    <div class="ai-hero-t"><b>Đề tài:</b> Tạo thẻ tương tác và câu hỏi để hỗ trợ học trí tuệ nhân tạo cấp THCS</div>
    <div class="tgrid">
      ${H('📘', '1. Kiến thức chung', 'Tóm tắt kiến thức 7 bài Trí tuệ nhân tạo lớp 6, sơ đồ, ví dụ và trò chơi nhỏ.', '<button class="btn main" data-pg="kt">📘 Xem kiến thức</button>')}
      ${H('❓', '2. Hướng dẫn sử dụng', 'Hướng dẫn chi tiết từng bước cho học sinh và giáo viên: luyện tập, kiểm tra, giơ thẻ, quét thẻ, Rung chuông vàng.', '<button class="btn main" data-pg="hd">❓ Đọc hướng dẫn</button>')}
      ${H('📝', '3. Luyện tập', 'Tự học có chấm ngay và lời giải chi tiết; có thêm ghép đôi, điền từ, sắp xếp, phân loại.', '<button class="btn" data-go="practice">📝 Luyện tập</button>')}
      ${H('🧪', '4. Kiểm tra', 'Đề 23 câu theo 3 phần (nhiều lựa chọn – đúng sai – trả lời ngắn), có chống gian lận, tự chấm điểm.', '<button class="btn warm" data-go="test">🧪 Kiểm tra</button>')}
    </div></section>
  <h2 class="chhead" id="theHead">🪪 Thẻ tương tác – trả lời cả lớp, cả hội trường bằng một chiếc điện thoại</h2>
  <div class="tgrid">
    <div class="tcard thecard rcv"><div class="ti">🔔</div><h3>Rung chuông vàng</h3><p>20 câu nhiều lựa chọn. Chọn số thí sinh (tới 3000 em), số câu được sai; máy <b>chỉ nhận thẻ của em còn thi</b>, em đã bị loại giơ thẻ máy cũng không nhận. Có cứu trợ, bảng vinh danh.</p><div class="row"><button class="btn main" data-the="rcv">🔔 Tổ chức thi</button><button class="btn ghost" data-the="rcvTiep">↻ Tiếp tục cuộc thi</button></div></div>
    <div class="tcard thecard"><div class="ti">📋</div><h3>Kiểm tra – Luyện tập bằng thẻ</h3><p>Trình chiếu câu hỏi, học sinh giơ thẻ, điện thoại quét một lượt: câu A–B–C–D, câu Đúng/Sai (4 lượt, A = Đúng, B = Sai), câu trả lời ngắn tối đa 4 kí tự (mỗi kí tự 2 lượt). Tự chấm, xuất Excel.</p><div class="row"><button class="btn main" data-the="kt">📋 Tạo phiên</button><button class="btn ghost" data-the="ktTiep">↻ Tiếp tục phiên</button></div></div>
    <div class="tcard thecard"><div class="ti">🖨</div><h3>In thẻ tương tác</h3><p>Mỗi em một thẻ có mã riêng (số 1 – 3000). In theo danh sách lớp hoặc in thẻ trống theo dãy số. Thẻ số 1 – 1000 dùng chung với thẻ của Phòng học đa năng KHTN 6.</p><div class="row"><button class="btn" data-the="in">🖨 In thẻ</button><button class="btn ghost" data-the="thu">🧪 Thử quét</button></div></div>
  </div>`;
}
function homeBottom() {
  return `<h2 class="chhead">🔐 Quản trị · 👁 Lượt truy cập · © Bản quyền</h2><div class="tgrid">
    <div class="tcard"><div class="ti">🔐</div><h3>5. Quản trị</h3><p>Giáo viên: xem, lọc, xuất Excel kết quả; tải danh sách học sinh (có cột Số thẻ); cài đặt thời gian; đề Word/PDF; phát đề bằng link, mã QR; nơi lưu trữ (máy này, Google Sheets, Firebase).</p><div class="row"><button class="btn" data-adm="1">🔐 Vào quản trị</button></div></div>
    <div class="tcard"><div class="ti">👁</div><h3>6. Lượt truy cập</h3><p class="bigvis"><b id="homeVis">…</b> lượt truy cập</p><div class="row"><button class="btn ghost" data-vis="1">Xem chi tiết</button></div></div>
    <div class="tcard credcard"><div class="ti">©</div><h3>7. Bản quyền</h3><p>© 2026 nhóm tác giả <b>Võ Khôi Nguyên</b> (lớp 9/7) và <b>Phan Văn Hậu</b> (lớp 9/12).<br>Bảo trợ khoa học: <b>ThS. Nguyễn Văn Cần</b>.<br>Trường THCS Thanh Thủy – Thành phố Huế.</p><div class="row"><button class="btn ghost" data-cr="1">Thông tin đề tài</button></div></div>
  </div>`;
}
function homeBind() {
  $$('#home [data-pg]').forEach(b => b.onclick = () => b.dataset.pg === 'kt' ? openPage('lop6/tong-quan.html', '📘 Kiến thức chung – Trí tuệ nhân tạo lớp 6') : openPage('huong-dan.html', '❓ Hướng dẫn sử dụng'));
  $$('#home [data-go]').forEach(b => b.onclick = () => openStart(b.dataset.go, 'CH6'));
  $$('#home [data-the]').forEach(b => b.onclick = () => THE[b.dataset.the]());
  $$('#home [data-adm]').forEach(b => b.onclick = openAdmin);
  $$('#home [data-vis]').forEach(b => b.onclick = showVisits);
  $$('#home [data-cr]').forEach(b => b.onclick = banQuyen);
  const v = $('#homeVis'); if (v) v.textContent = visTotal().toLocaleString('vi-VN');
}
/* cập nhật số lượt truy cập trên trang chủ mỗi khi bộ đếm đổi */
const _updVis0 = updVisits;
updVisits = function () { _updVis0(); const v = document.getElementById('homeVis'); if (v) v.textContent = visTotal().toLocaleString('vi-VN'); };
function banQuyen() {
  modal('crBox', '© Bản quyền – Thông tin đề tài', `<div class="help">
    <p><b>Tên đề tài:</b> Tạo thẻ tương tác và câu hỏi để hỗ trợ học trí tuệ nhân tạo cấp THCS.</p>
    <p><b>Nhóm tác giả:</b> Võ Khôi Nguyên (lớp 9/7) · Phan Văn Hậu (lớp 9/12).</p>
    <p><b>Bảo trợ khoa học:</b> ThS. Nguyễn Văn Cần.</p>
    <p><b>Đơn vị:</b> Trường THCS Thanh Thủy – Thành phố Huế. Năm 2026.</p>
    <p><b>Nội dung:</b> 7 bài Trí tuệ nhân tạo lớp 6 (12 tiết, nội dung cốt lõi theo Quyết định 2422/QĐ-BGDĐT và Công văn 5588/BGDĐT-GDPT): 161 câu hỏi (12 câu nhiều lựa chọn, 5 câu đúng sai, 6 câu trả lời ngắn mỗi bài; hơn 40% câu có hình ảnh, hình động), bài tập luyện tập thêm, ô chữ, bộ 20 câu Rung chuông vàng.</p>
    <p><b>Thẻ tương tác:</b> 3000 mã thẻ 25 bit khác nhau (mỗi cặp mã khác nhau ít nhất 5 ô, kể cả khi xoay thẻ) – một điện thoại quét được cả hội trường. Không cần mạng khi quét.</p>
    <p class="note">Mọi quyền thuộc về nhóm tác giả. Được phép sử dụng miễn phí cho mục đích giáo dục, giữ nguyên dòng bản quyền.</p></div>`, `<button class="btn main" onclick="closeModal('crBox')">Đóng</button>`, true);
}

/* ================== TIỆN ÍCH CHUNG ================== */
const gateGV = async () => CITY.on() ? await cityLogin() : await superOK('Tổ chức kiểm tra bằng thẻ / Rung chuông vàng / chấm bằng máy quét cần <b>tài khoản cao cấp</b> đã được phê duyệt.');
const tenHS = (ds, id) => { const r = ds.get(id); return r ? r.name : 'Thẻ số ' + id; };
/* Danh sách thí sinh: từ danh sách học sinh (theo lớp/khối) hoặc theo dãy số thẻ */
function chonThiSinhHTML(pre) {
  const R = rosterAll(), lops = [...new Set(R.map(r => r.lop).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi', { numeric: true })), KH = dsKhoi(R).filter(Boolean);
  return `<fieldset class="fs"><legend>👥 Thí sinh / học sinh tham gia</legend>
    <label class="chk"><input type="radio" name="${pre}Src" value="range" ${R.length ? '' : 'checked'}> Theo <b>số thẻ</b>: từ <input type="number" class="num" id="${pre}A" value="1" min="1" max="${CARD.MAXID}"> đến <input type="number" class="num" id="${pre}B" value="${R.length ? 40 : 400}" min="1" max="${CARD.MAXID}"> <small>(tối đa ${CARD.MAXID} em)</small></label>
    <label class="chk"><input type="radio" name="${pre}Src" value="ros" ${R.length ? 'checked' : ''} ${R.length ? '' : 'disabled'}> Theo <b>danh sách học sinh</b> ${R.length ? `(${R.length} em đã tải)` : '(chưa tải – vào 🔐 Quản trị → 👥 Danh sách HS)'}:
      <select class="sel" id="${pre}Lop" ${R.length ? '' : 'disabled'}><option value="ALL">Tất cả</option>${KH.map(k => `<option value="K:${k}">Cả khối ${k}</option>`).join('')}${lops.map(l => `<option value="${esc(l)}">Lớp ${esc(l)}</option>`).join('')}</select></label>
    <p class="note">Dãy số thẻ phù hợp với hội trường lớn: phát thẻ số 1, 2, 3… theo số báo danh. Danh sách học sinh giúp hiện họ tên khi quét.</p></fieldset>`;
}
function docThiSinh(pre) {
  const src = (document.querySelector(`input[name="${pre}Src"]:checked`) || {}).value || 'range';
  if (src === 'list') return { src, list: docDanhSach(($('#' + pre + 'DS') || {}).value || '') };
  if (src === 'ros') { const l = $('#' + pre + 'Lop').value; return { src, lop: l }; }
  const a = clamp(+$('#' + pre + 'A').value || 1, 1, CARD.MAXID), b = clamp(+$('#' + pre + 'B').value || a, a, CARD.MAXID);
  return { src, a, b };
}
function dsThiSinh(cfg) { // → Map(id → {id, name, lop})
  const m = new Map();
  if (cfg.src === 'list') { (cfg.list || []).forEach(r => m.set(r.id, { id: r.id, name: r.name, lop: r.lop || '', sbd: '', truong: '' })); return m; }
  if (cfg.src === 'ros' && !rosterAll().length && cfg.n) { for (let i = 1; i <= cfg.n; i++) m.set(i, { id: i, name: 'Thẻ số ' + i, lop: '', sbd: '', truong: '' }); return m; }
  if (cfg.src === 'ros') {
    const l = cfg.lop || 'ALL', all = soThe(rosterAll());
    const K = /^K:/.test(l) ? l.slice(2) : null;
    const pickd = all.filter(r => l === 'ALL' || (K ? r.khoi === K : r.lop === l));
    const khoiSet = new Set(pickd.map(r => r.khoi));
    if (khoiSet.size > 1) { // nhiều khối trùng số thẻ → dùng dãy số liên tục toàn danh sách
      pickd.forEach((r, i) => m.set(i + 1, { id: i + 1, name: r.name, lop: r.lop, sbd: r.sbd || '', truong: r.truong || '' }));
      m.renum = true;
    } else pickd.forEach(r => m.set(r.id, { id: r.id, name: r.name, lop: r.lop, sbd: r.sbd || '', truong: r.truong || '' }));
  } else for (let i = cfg.a; i <= cfg.b; i++) m.set(i, { id: i, name: 'Thẻ số ' + i, lop: '', sbd: '', truong: '' });
  return m;
}
const tron = (n, on) => on ? shuffledIdx(n) : [...Array(n).keys()];
const dongHo = s => `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;
function amBao(kieu) { try { if (MUTE) return; const A = window.AudioContext || window.webkitAudioContext; const c = new A(), o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination);
  const f = { tick: 880, nhe: 520, het: 330, dung: 1046, chuong: 1318 }[kieu] || 660; o.frequency.value = f; g.gain.value = kieu === 'nhe' ? .05 : .15; o.start(); o.stop(c.currentTime + (kieu === 'het' ? .6 : kieu === 'chuong' ? 1.2 : .12)); } catch (_) {} }

/* ================== MÁY QUÉT THẺ DÙNG CHUNG ==================
   opt: { title, sub() → chữ phụ, check(id) → {ok, nm, why}, read(id, ans) → true nếu ghi nhận mới,
          list() → html danh sách, foot: [{t, f, cls}], onClose() } */
let QUET = null;
async function moMayQuet(opt) {
  if (QUET) return;
  const el = document.createElement('div'); el.id = 'scanner'; el.className = 'aiscan'; document.body.appendChild(el); document.body.style.overflow = 'hidden';
  el.innerHTML = `<div class="sc-top"><button class="btn ghost sm" id="qX">✕</button><div class="sc-t"><b>${esc(opt.title)}</b><span id="qSub"></span></div><button class="btn sm" id="qTay" title="Nhập tay khi thẻ bị che, mờ">✍</button></div>
  <div class="sc-cam"><video id="qV" playsinline muted autoplay></video><canvas id="qC"></canvas><div class="sc-msg" id="qMsg">Đang mở camera…</div><div class="sc-big" id="qBig"></div></div>
  <div class="sc-bar" id="qBar"></div><div class="sc-list" id="qList"></div>`;
  QUET = { stop: false, hist: {}, stream: null, last: 0 };
  const v = $('#qV'), cv = $('#qC'), ctx = cv.getContext('2d'), work = document.createElement('canvas'), wctx = work.getContext('2d', { willReadFrequently: true });
  const ve = () => {
    $('#qSub').textContent = ' · ' + opt.sub();
    $('#qList').innerHTML = opt.list();
    const ft = typeof opt.foot === 'function' ? opt.foot() : (opt.foot || []); // nút có thể đổi theo trạng thái (chờ quét câu mới)
    $('#qBar').innerHTML = ft.map((b, i) => `<button class="btn ${b.cls || ''}" data-i="${i}">${b.t}</button>`).join('');
    $$('#qBar button').forEach(b => b.onclick = () => ft[+b.dataset.i].f(dong, ve));
    const bg = opt.big ? opt.big() : ''; $('#qBig').innerHTML = bg; $('#qBig').hidden = !bg;
  };
  const dong = () => { if (!QUET) return; QUET.stop = true; if (QUET.stream) QUET.stream.getTracks().forEach(t => t.stop()); el.remove(); QUET = null; if (!document.querySelector('.ov.show')) document.body.style.overflow = ''; opt.onClose && opt.onClose(); };
  QUET.ve = ve; QUET.dong = dong;
  $('#qX').onclick = dong;
  $('#qTay').onclick = async () => {
    const s = prompt('Nhập tay: số thẻ và chữ cái, ví dụ 25C (nhiều thẻ cách nhau bằng dấu cách: 25C 31A 102B)');
    if (!s) return; let n = 0;
    s.toUpperCase().split(/[\s,;]+/).forEach(t => { const m = t.match(/^(\d{1,4})([ABCD])$/); if (!m) return; const id = +m[1], c = opt.check(id); if (c.ok && opt.read(id, m[2])) n++; });
    toast(`✍ Đã ghi ${n} thẻ`); ve();
  };
  ve();
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('Trình duyệt không cho dùng camera. Hãy mở trang bằng link https (đã đăng lên GitHub Pages) trong Chrome hoặc Safari.');
    QUET.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
    v.srcObject = QUET.stream; await v.play();
    $('#qMsg').textContent = 'Hướng camera về phía học sinh đang giơ thẻ – lia chậm từng khu vực';
  } catch (e) { $('#qMsg').innerHTML = '⚠️ ' + esc(e.message || 'Không mở được camera') + '<br><small>Vẫn có thể bấm ✍ để nhập tay. Cần cho phép quyền camera; trang phải mở qua https.</small>'; return; }
  const loop = t => {
    if (!QUET || QUET.stop) return; requestAnimationFrame(loop);
    if (t - QUET.last < 140 || !v.videoWidth) return; QUET.last = t;
    if (QUET.cho) { if (cv.width) cv.width = 0; return; } // vừa sang câu mới: tạm dừng nhận thẻ đến khi giáo viên bấm 📷 Quét
    const vw = v.videoWidth, vh = v.videoHeight, sc = Math.min(1, 1600 / Math.max(vw, vh)), W = Math.round(vw * sc), H = Math.round(vh * sc);
    if (work.width !== W) { work.width = W; work.height = H; }
    wctx.drawImage(v, 0, 0, W, H); const d = wctx.getImageData(0, 0, W, H).data, g = new Uint8Array(W * H);
    for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8;
    const found = CARD.detect(g, W, H);
    const r = cv.getBoundingClientRect(); cv.width = r.width * devicePixelRatio; cv.height = r.height * devicePixelRatio;
    const k = Math.max(cv.width / W, cv.height / H), ox = (cv.width - W * k) / 2, oy = (cv.height - H * k) / 2;
    ctx.clearRect(0, 0, cv.width, cv.height); ctx.lineWidth = 4 * devicePixelRatio; ctx.font = `bold ${15 * devicePixelRatio}px Arial`;
    let changed = false;
    found.forEach(f => {
      const c = opt.check(f.id); if (c.an) return;
      let mau = '#ffd600', lab = `${f.ans} · ${c.nm || 'Thẻ ' + f.id}`;
      if (!c.ok) { mau = '#ff1744'; lab = `✖ ${c.why || 'Không nhận'} · ${c.nm || 'Thẻ ' + f.id}`; }
      else { const h = QUET.hist[f.id] = (QUET.hist[f.id] || []).concat(f.ans).slice(-3); if (h.filter(x => x === f.ans).length >= 2) { mau = '#00e676'; if (opt.read(f.id, f.ans)) changed = true; } }
      ctx.strokeStyle = mau; ctx.beginPath(); f.q.forEach(([x, y], i) => i ? ctx.lineTo(ox + x * k, oy + y * k) : ctx.moveTo(ox + x * k, oy + y * k)); ctx.closePath(); ctx.stroke();
      const [cx, cy] = f.q[0], tw = ctx.measureText(lab).width; ctx.fillStyle = c.ok ? 'rgba(0,0,0,.72)' : 'rgba(183,28,28,.85)';
      ctx.fillRect(ox + cx * k, oy + cy * k - 24 * devicePixelRatio, tw + 10 * devicePixelRatio, 22 * devicePixelRatio); ctx.fillStyle = '#fff'; ctx.fillText(lab, ox + cx * k + 5 * devicePixelRatio, oy + cy * k - 7 * devicePixelRatio);
    });
    if (changed) { ping(); if (navigator.vibrate) navigator.vibrate(25); ve(); }
  };
  requestAnimationFrame(loop);
}
/* hội trường lớn (> 300 em): danh sách chỉ hiện 80 thẻ vừa đọc gần nhất để máy chạy nhanh; lưu bộ nhớ thưa hơn */
let GAN_DAY = [];
const ganDay = id => { GAN_DAY = [id].concat(GAN_DAY.filter(x => x !== id)).slice(0, 80); };
function* dsHien(ds) { if (ds.size <= 300) { yield* ds.values(); return; } for (const id of GAN_DAY) if (ds.has(id)) yield ds.get(id); }
let LUU_T = 0; const luuCham = (k, S) => { const n = Date.now(); if (n - LUU_T > 1500) { LUU_T = n; store.set(k, S); } else setTimeout(() => store.set(k, S), 1600); };
const quetVe = () => { if (QUET && QUET.ve) QUET.ve(); };

/* ================== IN THẺ ================== */
function hopInThe() {
  const R = rosterAll(), lops = [...new Set(R.map(r => r.lop).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }));
  modal('inThe', '🖨 In thẻ tương tác', `<p>Mỗi học sinh giữ <b>một thẻ có số riêng</b>. In trên giấy bìa cứng, tỉ lệ 100%. Thẻ to (1–2 thẻ/trang) dùng cho hội trường lớn – điện thoại đọc được từ xa hơn.</p>
    <fieldset class="fs"><legend>① In thẻ trống theo dãy số (hội trường, Rung chuông vàng)</legend>
      <div class="row"><label>Từ số <input type="number" class="num" id="itA" value="1" min="1" max="${CARD.MAXID}"></label><label>đến <input type="number" class="num" id="itB" value="40" min="1" max="${CARD.MAXID}"></label>
      <label>Ghi chú trên thẻ <input class="inp" id="itG" value="Rung chuông vàng AI" style="max-width:220px"></label></div></fieldset>
    <fieldset class="fs"><legend>② In thẻ có họ tên theo danh sách học sinh</legend>${R.length ? `<select class="sel" id="itL"><option value="">— không dùng —</option>${lops.map(l => `<option value="${esc(l)}">Lớp ${esc(l)}</option>`).join('')}</select>` : '<p class="note">Chưa có danh sách – vào 🔐 Quản trị → 👥 Danh sách HS để tải lên (có cột Số thẻ).</p>'}</fieldset>
    <label>Số thẻ trên một trang A4 <select class="sel" id="itP"><option value="1">1 thẻ (17 cm – hội trường rất lớn, kèm bảng mã ở dưới)</option><option value="2" selected>2 thẻ (12,6 cm – hội trường)</option><option value="4">4 thẻ (9,2 cm – lớp học)</option><option value="6">6 thẻ (8,4 cm – lớp nhỏ)</option></select></label>
    <p class="note">💡 Mặt sau thẻ có thể dán <b>bảng mã kí tự</b> (0–9, dấu phẩy, dấu trừ – nút bên dưới) để học sinh trả lời câu trả lời ngắn.</p>`,
    `<button class="btn" id="itMa">🔢 In bảng mã chữ số</button><button class="btn main" id="itGo">🖨 In thẻ</button>`, true);
  $('#itMa').onclick = inBangMa;
  $('#itGo').onclick = () => {
    const per = +$('#itP').value, l = $('#itL') ? $('#itL').value : '';
    if (l) { const ds = soThe(R).filter(r => r.lop === l); return printCards({ ids: ds.map(r => ({ id: r.id, r })), per }); }
    const a = clamp(+$('#itA').value || 1, 1, CARD.MAXID), b = clamp(+$('#itB').value || a, a, CARD.MAXID);
    if (b - a > 1500 && !confirm(`In ${b - a + 1} thẻ một lần có thể làm trình duyệt chậm. Nên in từng đợt khoảng 500 thẻ. Vẫn in?`)) return;
    printCardsGhi(a, b, per, $('#itG').value.trim());
  };
}
function printCardsGhi(a, b, per, ghi) {
  const sz = { 1: '17cm', 2: '12.6cm', 4: '9.2cm', 6: '8.4cm' }[per] || '12.6cm', cols = per >= 4 ? 2 : 1;
  const cards = []; for (let id = a; id <= b; id++) cards.push(`<div class="cd">${CARD.svg(id, (ghi ? ghi + ' – ' : '') + 'Thẻ số ' + id)}</div>`);
  const html = `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Thẻ tương tác ${a}–${b}</title><style>@page{size:A4;margin:10mm}body{margin:0;font-family:Arial,sans-serif}
.bar{padding:10px;background:#c2185b;color:#fff;display:flex;gap:10px;align-items:center;flex-wrap:wrap}.bar button{font-size:16px;padding:8px 14px;border:0;border-radius:8px;cursor:pointer}
.grid{display:grid;grid-template-columns:repeat(${cols},${sz});gap:${per >= 4 ? '4mm' : '8mm'};justify-content:center;padding:6mm 0}.cd{width:${sz};height:${sz};break-inside:avoid;page-break-inside:avoid}.cd svg{width:100%;height:100%}
${CSS_MOT_THE}
@media print{.bar{display:none}}</style></head><body><div class="bar"><b>🪪 Thẻ số ${a} – ${b} (${b - a + 1} thẻ)</b><button onclick="print()">🖨 In</button><span>Giấy bìa cứng, tỉ lệ 100%, không co giãn.${per === 1 ? ' Mỗi trang: thẻ ở trên, bảng mã hàng – cột ở dưới.' : ''}</span></div>${gopTrang(cards, per)}</body></html>`;
  const w = window.open('', '_blank'); if (!w) { download(new Blob([html], { type: 'text/html;charset=utf-8' }), `The_tuong_tac_${a}-${b}.html`); return toast('Đã tải file thẻ về máy – mở file để in.'); }
  w.document.open(); w.document.write(html); w.document.close();
}
function bangMaHTML(to) {
  return `<table class="bangma${to ? ' to' : ''}"><tr><th>Lượt 1 ↓ \\ Lượt 2 →</th><th>A</th><th>B</th><th>C</th><th>D</th></tr>${SO_NHOM.map((h, i) => `<tr><th>${'ABC'[i]}</th>${[0, 1, 2, 3].map(j => `<td>${h[j] === undefined ? '' : h[j]}</td>`).join('')}</tr>`).join('')}</table>`;
}
function inBangMa() {
  const one = `<div class="o"><h3>🔢 BẢNG MÃ KÍ TỰ – trả lời ngắn bằng thẻ</h3>${bangMaHTML(true)}<p>Mỗi kí tự (chữ số, dấu phẩy, dấu trừ) giơ thẻ <b>2 lượt</b>. Lượt 1: chọn <b>HÀNG</b> (A, B hoặc C). Lượt 2: chọn <b>CỘT</b> (A, B, C hoặc D).<br>Ví dụ: <b>6</b> → B rồi C; <b>1,5</b> → A B / C C / B B; <b>-2</b> → C D / A C.</p></div>`;
  const html = `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Bảng mã chữ số</title><style>@page{size:A4;margin:10mm}body{font-family:Arial,sans-serif;margin:0}
.g{display:grid;grid-template-columns:1fr 1fr;gap:8mm;padding:6mm}.o{border:1px dashed #999;padding:4mm;break-inside:avoid}.o h3{margin:0 0 3mm;font-size:15px}
table{border-collapse:collapse;width:100%}th,td{border:2px solid #c2185b;text-align:center;font-size:20px;padding:4px}th{background:#fce4ec}p{font-size:12px;margin:3mm 0 0}
.bar{padding:10px;background:#c2185b;color:#fff}@media print{.bar{display:none}}</style></head><body><div class="bar"><button onclick="print()">🖨 In</button> In và dán vào mặt sau thẻ (6 bảng/trang).</div><div class="g">${one.repeat(6)}</div></body></html>`;
  const w = window.open('', '_blank'); if (!w) { download(new Blob([html], { type: 'text/html;charset=utf-8' }), 'Bang_ma_chu_so.html'); return; }
  w.document.open(); w.document.write(html); w.document.close();
}

/* ================== THỬ QUÉT (không cần tổ chức phiên) ================== */
function thuQuet() {
  const da = new Map();
  moMayQuet({ title: '🧪 Thử quét thẻ', sub: () => `${da.size} thẻ đã đọc`, check: id => ({ ok: true, nm: 'Thẻ ' + id }),
    read: (id, a) => { if (da.get(id) === a) return false; da.set(id, a); return true; },
    big: () => '', list: () => [...da].sort((x, y) => x[0] - y[0]).map(([id, a]) => `<div class="sc-s got"><span class="n">${id}</span><span class="nm">Thẻ số ${id}</span><b>${a}</b></div>`).join('') || '<p class="note" style="padding:8px">Giơ một vài thẻ trước camera để thử. Khung vàng: đang đọc; khung xanh: đã ghi nhận.</p>',
    foot: [{ t: '🧹 Xoá', f: (d, ve) => { da.clear(); ve(); } }, { t: '✔ Xong', cls: 'main', f: d => d() }] });
}

/* =====================================================================
   📋 KIỂM TRA – LUYỆN TẬP BẰNG THẺ
   ===================================================================== */
const coTheSA = q => q.type === 'num' && hopLeTL(dapAnTL(q.a));
function kiemTraTheMoi() {
  const tops = CHAPS.flatMap(c => [{ id: c.id, name: '🏆 Cả 13 bài – Trí tuệ nhân tạo Lớp ' + c.n }].concat(TOPICS.filter(t => t.ch === c.n).map(t => ({ id: t.id, name: 'Lớp ' + c.n + ' · ' + tr(t.name) }))));
  modal('ktNew', '📋 Kiểm tra – Luyện tập bằng thẻ tương tác', `<div class="form-grid">
    <label>Bài / chủ đề<select class="sel" id="ktT">${tops.map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select></label>
    <label>Chế độ<select class="sel" id="ktM"><option value="practice">📝 Luyện tập – hiện đáp án, lời giải sau mỗi câu</option><option value="test">🧪 Kiểm tra – chấm điểm, lưu kết quả</option></select></label>
    <label>Số câu nhiều lựa chọn (A–D)<input type="number" id="ktN1" value="8" min="0" max="40"></label>
    <label>Số câu đúng sai (mỗi câu 4 ý = 4 lượt quét)<input type="number" id="ktN2" value="1" min="0" max="10"></label>
    <label>Số câu trả lời ngắn (tối đa 4 kí tự, mỗi kí tự 2 lượt quét)<input type="number" id="ktN3" value="2" min="0" max="10"></label>
    <label>Thời gian mỗi lượt (giây, 0 = không đếm)<input type="number" id="ktS" value="30" min="0" max="300"></label></div>
    <label class="chk"><input type="checkbox" id="ktTron" checked> Trộn thứ tự phương án A–B–C–D</label>
    ${chonThiSinhHTML('kt')}
    <p class="note">🔢 Câu trả lời ngắn: đáp án tối đa <b>4 kí tự</b> (0–9, dấu phẩy, dấu trừ); <b>mỗi kí tự 2 lượt</b> giơ thẻ theo bảng mã (lượt 1 chọn hàng A/B/C, lượt 2 chọn cột A–D). Đúng toàn bộ 0,25 điểm, sai một kí tự 0 điểm. Câu đúng sai: 4 lượt (A = Đúng, B = Sai), 1 ý đúng 0,0625 – 2 ý 0,125 – 3 ý 0,25 – 4 ý 0,5 điểm. Nhiều lựa chọn: 0,25 điểm/câu.</p>${bangMaHTML()}`,
    `<button class="btn ghost" onclick="closeModal('ktNew')">Huỷ</button><button class="btn main" id="ktGo">▶ Bắt đầu</button>`);
  $('#ktGo').onclick = () => {
    const topic = $('#ktT').value, TT = isCH(topic) ? chTopics(topic) : TOPICS.filter(t => t.id === topic);
    const pool = p => TT.flatMap(t => BANKS[t.id][p].map((q, i) => ({ t: t.id, p, i })));
    const n1 = clamp(+$('#ktN1').value || 0, 0, 40), n2 = clamp(+$('#ktN2').value || 0, 0, 10), n3 = clamp(+$('#ktN3').value || 0, 0, 10), on = $('#ktTron').checked;
    const mc = pick(pool('mc'), n1), tf = pick(pool('tf'), n2), sa = pick(pool('sa').filter(x => coTheSA(item(x))), n3);
    if (!mc.length && !tf.length && !sa.length) return toast('Chọn ít nhất 1 câu hỏi');
    const qs = [...mc.map(x => ({ ...x, perm: tron(4, on) })), ...tf, ...sa];
    const steps = []; qs.forEach((x, qi) => {
      const it = item(x);
      if (x.p === 'mc') steps.push({ qi, key: 'ABCD'[x.perm.indexOf(it.a || 0)] });
      if (x.p === 'tf') it.s.forEach((s, j) => steps.push({ qi, j, key: s[1] ? 'A' : 'B' }));
      if (x.p === 'sa') [...dapAnTL(it.a)].forEach((ch, ci) => maKiTu(ch).forEach((c, j) => steps.push({ qi, ci, j, key: c })));
    });
    const ts = docThiSinh('kt'); ts.n = dsThiSinh(ts).size; if (!ts.n) return toast('Chưa có học sinh nào trong danh sách đã chọn');
    const S = { gv: typeof gvEmail === 'function' ? gvEmail() : '', id: 'K' + Date.now().toString(36), kind: 'kt', mode: $('#ktM').value, topic, title: ($('#ktM').value === 'test' ? 'Kiểm tra bằng thẻ – ' : 'Luyện tập bằng thẻ – ') + (isCH(topic) ? 'AI lớp ' + topic.slice(2) : 'Lớp ' + khoiCua(topic) + ' – ' + tr(TOPICS.find(t => t.id === topic).name).split('.')[0]), created: new Date().toISOString(), qs, steps, ts, sec: +$('#ktS').value || 0, k: 0, ans: steps.map(() => ({})), show: false };
    store.set(LS_THE, S); closeModal('ktNew'); bangDieuKhien(S);
  };
}
function ktQuet(S) {
  const ds = dsThiSinh(S.ts);
  moMayQuet({ title: S.title, sub: () => `Lượt ${S.k + 1}/${S.steps.length} · ${Object.keys(S.ans[S.k]).length}/${ds.size} thẻ` + (S.show ? ` · Đáp án ${S.steps[S.k].key}` : ''),
    check: id => ds.has(id) ? { ok: true, nm: tenHS(ds, id).split(' ').slice(-2).join(' ') } : { ok: false, an: true },
    read: (id, a) => { if (S.ans[S.k][id] === a) return false; S.ans[S.k][id] = a; ganDay(id); luuCham(LS_THE, S); return true; },
    big: () => { const st = S.steps[S.k], p = S.qs[st.qi].p; return `<b>Câu số ${st.qi + 1}</b>${p === 'tf' ? ` · ý ${'abcd'[st.j]})` : p === 'sa' ? ` · kí tự ${(st.ci || 0) + 1} · lượt ${st.j + 1}/2 (${st.j ? 'CỘT' : 'HÀNG'})` : ''}${S.show ? ` · ✔ ${st.key}` : ''}${QUET && QUET.cho ? '<br>Học sinh hạ thẻ – khi các em giơ thẻ câu này, bấm 📷 Quét' : ''}`; },
    list: () => { const a = S.ans[S.k], st = S.steps[S.k], truoc = S.qs[st.qi].p === 'sa' && st.j === 1 ? S.ans[S.k - 1] : null; return [...dsHien(ds)].map(r => { const x = a[r.id], ok = S.show && x ? (x === S.steps[S.k].key ? ' ok' : ' no') : ''; return `<div class="sc-s${x ? ' got' : ''}${ok}"><span class="n">${r.id}</span><span class="nm">${esc(r.name.split(' ').slice(-2).join(' '))}</span><b>${x ? (truoc ? kiTuTu(truoc[r.id], x) || '?' : x) : '–'}</b></div>`; }).join(''); },
    /* không tự chuyển câu: giáo viên bấm "Câu tiếp ▶" → máy tạm dừng nhận thẻ (học sinh hạ thẻ) → bấm 📷 Quét khi các em giơ thẻ câu mới */
    foot: () => { const cuoi = S.k >= S.steps.length - 1, cungCau = !cuoi && S.steps[S.k + 1].qi === S.steps[S.k].qi, doi = (ve, k) => { S.k = k; S.show = false; QUET.cho = true; QUET.hist = {}; store.set(LS_THE, S); ve(); };
      return [{ t: '◀', f: (d, ve) => { if (S.k > 0) doi(ve, S.k - 1); } }, { t: '👁 Đáp án', f: (d, ve) => { S.show = !S.show; ve(); } },
        QUET && QUET.cho ? { t: `📷 Quét câu ${S.steps[S.k].qi + 1}`, cls: 'warm', f: (d, ve) => { QUET.cho = false; QUET.hist = {}; ve(); } }
          : { t: cuoi ? 'Hết câu' : cungCau ? 'Lượt tiếp ▶' : 'Câu tiếp ▶', cls: 'warm', f: (d, ve) => { if (cuoi) return toast('Đã là lượt cuối – bấm 🏁 Kết quả'); doi(ve, S.k + 1); } },
        { t: '🏁 Kết quả', cls: 'main', f: d => { d(); ketQuaKT(S); } }]; },
    onClose: () => { if (document.getElementById('ttDK')) veDK(S); } });
}
/* chấm phiên kiểm tra bằng thẻ – điểm theo DIEM_THE (đầu file) */
function chamKT(S) {
  const ds = dsThiSinh(S.ts), rows = [];
  const cau = S.qs.map((x, qi) => { const st = S.steps.map((s, k) => ({ s, k })).filter(o => o.s.qi === qi); return { p: x.p, ks: st.map(o => o.k), keys: st.map(o => o.s.key) }; });
  const maxP = cau.reduce((t, c) => t + chamCauThe(c.p, c.keys, c.keys).max, 0);
  ds.forEach(r => {
    let pts = 0, done = 0; const chi = [], ct = [];
    cau.forEach(c => { const got = c.ks.map(k => S.ans[k][r.id] || ''); if (got.some(Boolean)) done++; const o = chamCauThe(c.p, c.keys, got); pts += o.pts; chi.push(o.hien); ct.push(o); });
    pts = Math.round(pts * 10000) / 10000;
    rows.push({ ...r, pts, done, chi, ct, s10: r1(maxP ? pts / maxP * 10 : 0) });
  });
  rows.maxP = maxP; return rows;
}
function ketQuaKT(S) {
  const rows = chamKT(S), N = S.qs.length, maxP = rows.maxP, avg = rows.length ? rows.reduce((a, r) => a + r.s10, 0) / rows.length : 0;
  const keyStr = S.qs.map((x, qi) => hienDA(x.p, S.steps.filter(s => s.qi === qi).map(s => s.key)));
  const loai = i => ({ tf: ' ĐS', sa: ' TLN' })[S.qs[i].p] || '';
  const oCT = (r, i) => S.qs[i].p === 'tf' ? `<br><small>${r.ct[i].dung} đúng · ${r.ct[i].sai} sai</small>` : '';
  const tb = `<div class="adm-wrap"><table class="adm-table"><thead><tr><th>Thẻ</th><th>Họ và tên</th><th>SBD</th><th>Lớp</th>${keyStr.map((k, i) => `<th>C${i + 1}${loai(i)}<br><small>${esc(k)}</small></th>`).join('')}<th>Điểm/${vnDiem(maxP)}</th><th>Thang 10</th></tr></thead><tbody>` +
    rows.map(r => `<tr><td>${r.id}</td><td class="l">${esc(r.name)}</td><td>${esc(r.sbd || '')}</td><td>${esc(r.lop)}</td>${r.chi.map((c, i) => `<td class="mono ${c === keyStr[i] ? 'rv-ok' : c.replace(/[–_]/g, '') ? 'rv-no' : ''}">${esc(c)}${oCT(r, i)}</td>`).join('')}<td>${vnDiem(r.pts)}</td><td><b>${vn1(r.s10)}</b></td></tr>`).join('') + '</tbody></table></div>';
  modal('ktRes', '🏁 Kết quả – ' + esc(S.title), `<p>${rows.length} học sinh · điểm trung bình <b>${vn1(r1(avg))}</b> · ${N} câu (${S.steps.length} lượt quét) · tối đa ${vnDiem(maxP)} điểm. Nhiều lựa chọn 0,25 điểm/câu. Đúng sai (A = Đúng, B = Sai): 1 ý đúng 0,0625 – 2 ý 0,125 – 3 ý 0,25 – 4 ý 0,5 điểm. Trả lời ngắn: đúng toàn bộ kí tự 0,25 điểm, sai một kí tự 0 điểm (dấu ? = cặp thẻ không thành kí tự, _ = thiếu lượt).</p>
    <div class="qdist">${keyStr.map((k, i) => { const co = rows.filter(r => r.chi[i].replace(/[–_]/g, '')), ok = co.filter(r => r.chi[i] === k).length; return `<span>C${i + 1}: ${co.length ? Math.round(ok / co.length * 100) : 0}% đúng</span>`; }).join('')}</div>${tb}`,
    `<button class="btn" id="krX">⬇ Excel</button><button class="btn" id="krB">📷 Quét tiếp</button>${S.mode === 'test' ? `<button class="btn main" id="krS">💾 Lưu vào bảng kết quả</button>` : '<button class="btn main" onclick="closeModal(\'ktRes\')">Đóng</button>'}`);
  $('#krB').onclick = () => { closeModal('ktRes'); bangDieuKhien(S); };
  $('#krX').onclick = () => download(buildXlsx({ name: 'ChamThe', title: 'KẾT QUẢ ' + S.title.toUpperCase(), sub: ['Học tốt AI THCS · Xuất lúc ' + fmtStamp(new Date().toISOString())],
    head: ['Thẻ', 'Họ và tên', 'Số báo danh', 'Lớp', ...keyStr.map((k, i) => 'C' + (i + 1) + loai(i) + ' (' + k + ')'), 'Điểm', 'Thang 10'], widths: [6, 26, 12, 8, ...keyStr.map((k, i) => S.qs[i].p === 'tf' ? 20 : 9), 8, 10],
    rows: rows.map(r => [r.id, r.name, r.sbd, r.lop, ...r.chi.map((c, i) => S.qs[i].p === 'tf' ? `${c} (${r.ct[i].dung} đúng, ${r.ct[i].sai} sai)` : c), r.pts, r.s10]) }), 'KetQua_The_' + S.id + '.xlsx');
  if ($('#krS')) $('#krS').onclick = () => {
    const now = new Date().toISOString(), cur = store.get(LS_RES, []); let n = 0;
    rows.forEach(r => { if (!r.done) return; const rec = { id: 'C' + S.id + '_' + r.id, mode: 'card', topic: 'CARD', topicName: S.title, lang: 'vi', name: r.name, sbd: r.sbd, lop: r.lop, truong: r.truong, p1: r.pts, p2: 0, p3: 0, score: r.pts, score10: r.s10, max: maxP, dur: 0, startAt: S.created, submitAt: now, warns: 0, auto: '', card: r.id, answers: r.chi.join(' '), keyStr: keyStr.join(' '), gv: S.gv || '' };
      const i = cur.findIndex(x => x.id === rec.id); if (i >= 0) cur[i] = rec; else cur.push(rec); n++; try { NET.addResult(rec); } catch (_) {} });
    store.set(LS_RES, cur); toast(`✔ Đã lưu ${n} bài vào bảng kết quả (🔐 Quản trị → 📊 Kết quả)`); closeModal('ktRes');
  };
}

/* =====================================================================
   🔔 RUNG CHUÔNG VÀNG
   ===================================================================== */
function rcvMoi() {
  const bo = window.RCV_BO || [];
  modal('rcvNew', '🔔 Tổ chức Rung chuông vàng bằng thẻ tương tác', `<div class="form-grid">
    <label>Bộ câu hỏi<select class="sel" id="rvBo">${bo.map((b, i) => `<option value="${i}">${esc(b.ten)}</option>`).join('')}${(typeof KHOI === 'function' ? KHOI() : []).map(k => `<option value="k${k}">Ngẫu nhiên – câu nhiều lựa chọn Lớp ${k} (13 bài)</option>`).join('')}<option value="kall">Ngẫu nhiên – cả 4 khối 6, 7, 8, 9</option></select></label>
    <label>Số câu thi<select class="sel" id="rvN">${[15, 20, 25, 30].map(v => `<option value="${v}" ${v === 20 ? 'selected' : ''}>${v} câu</option>`).join('')}</select></label>
    <label>⏱ Đồng hồ đếm ngược mỗi câu<select class="sel" id="rvS">${[15, 20, 25, 30].map(v => `<option value="${v}" ${v === 20 ? 'selected' : ''}>${v} giây</option>`).join('')}</select></label>
    <label>⏱ Thời gian theo <b>nhóm câu</b> (tuỳ chọn)<input class="inp" id="rvG" placeholder="Ví dụ: 1-10:15; 11-20:20; 21-30:30"><small>Để trống = mọi câu dùng thời gian ở trên.</small></label>
    <label>❤️ Số câu được trả lời sai trước khi bị loại (số "mạng")<input type="number" id="rvM" value="0" min="0" max="10"><small>0 = sai một câu là bị loại.</small></label>
    <label>⭐ Số em trong bảng vinh danh (trả lời đúng nhiều câu nhất)<input type="number" id="rvTop" value="10" min="1" max="100"></label>
    <label>🛟 Gợi ý số em được cứu trợ mỗi lần<input type="number" id="rvCuu" value="5" min="1" max="500"></label></div>
    <label class="chk"><input type="checkbox" id="rvTron" checked> Trộn thứ tự phương án A–B–C–D</label>
    <label class="chk"><input type="checkbox" id="rvAll" checked> Nếu ở một câu <b>tất cả</b> thí sinh còn lại đều bị loại thì các em đó được thi tiếp</label>
    <label class="chk"><input type="checkbox" id="rvKhong" checked> Không giơ thẻ (máy không đọc được) cũng tính là trả lời sai</label>
    ${chonThiSinhHTML('rv')}
    <fieldset class="fs"><legend>📥 Hoặc nhập danh sách thí sinh của cuộc thi</legend><label class="chk"><input type="radio" name="rvSrc" value="list"> Dùng danh sách dán vào ô dưới (mỗi dòng một em: <b>Số thẻ, Họ và tên, Lớp</b> – có thể dán thẳng từ Excel; nếu không có cột số thẻ, máy tự đánh số 1, 2, 3…)</label>
      <textarea class="inp" id="rvDS" rows="4" placeholder="1	Nguyễn Văn An	9/1&#10;2	Trần Thị Bình	9/2"></textarea><small id="rvDSn"></small></fieldset>`,
    `<button class="btn ghost" onclick="closeModal('rcvNew')">Huỷ</button><button class="btn main" id="rvGo">🔔 Bắt đầu cuộc thi</button>`);
  $('#rvDS').oninput = () => { const l = docDanhSach($('#rvDS').value); $('#rvDSn').textContent = l.length ? `✔ Đọc được ${l.length} thí sinh` : ''; if (l.length) document.querySelector('input[name="rvSrc"][value="list"]').checked = true; };
  $('#rvGo').onclick = () => {
    const src = $('#rvBo').value, on = $('#rvTron').checked, n = clamp(+$('#rvN').value || 20, 1, 40);
    let qs;
    if (src === 'bank' || /^k/.test(src)) { const kk = src === 'kall' || src === 'bank' ? 0 : +src.slice(1); const pool = TOPICS.filter(t => !kk || t.ch === kk).flatMap(t => BANKS[t.id].mc.map((q, i) => ({ t: t.id, p: 'mc', i }))); qs = pick(pool, n); }
    else { const b = bo[+src]; qs = b.cau.slice(0, n).map((q, i) => ({ rcv: +src, i })); }
    qs = qs.map(x => ({ ...x, perm: tron(4, on) }));
    const ts = docThiSinh('rv'), ds = dsThiSinh(ts); ts.n = ds.size;
    if (!ds.size) return toast('Chưa có thí sinh nào');
    const sec0 = +$('#rvS').value || 20, secs = qs.map(() => sec0);
    String($('#rvG').value || '').split(/[;\n]+/).forEach(g => { const m = g.trim().match(/^(\d+)\s*-\s*(\d+)\s*:\s*(\d+)$/); if (m) for (let i = +m[1]; i <= +m[2] && i <= secs.length; i++) secs[i - 1] = clamp(+m[3], 5, 120); });
    const S = { gv: typeof gvEmail === 'function' ? gvEmail() : '', id: 'R' + Date.now().toString(36), kind: 'rcv', title: 'Rung chuông vàng – ' + (src === 'kall' ? 'AI lớp 6 – 9' : /^k\d/.test(src) ? 'AI lớp ' + src.slice(1) : 'AI'), created: new Date().toISOString(), qs, ts, sec: sec0, secs, mang: +$('#rvM').value || 0, top: +$('#rvTop').value || 10, cuu: +$('#rvCuu').value || 5,
      cuuAll: $('#rvAll').checked, khongLaSai: $('#rvKhong').checked, k: 0, phase: 'cho', ans: qs.map(() => ({})), ts2: {}, log: [] };
    ds.forEach(r => S.ts2[r.id] = { d: 0, s: 0, out: 0 }); // d: đúng, s: sai, out: bị loại ở câu số (0 = còn thi)
    store.set(LS_RCV, S); closeModal('rcvNew'); bangDieuKhien(S);
  };
}
const rcvCau = (S, x) => x.rcv !== undefined ? window.RCV_BO[x.rcv].cau[x.i] : item(x);
const rcvKey = (S, k) => { const x = S.qs[k], q = rcvCau(S, x); return 'ABCD'[x.perm.indexOf(q.a || 0)]; };
const conThi = S => Object.keys(S.ts2).filter(id => !S.ts2[id].out).length;
function rcvQuet(S) {
  const ds = dsThiSinh(S.ts);
  moMayQuet({ title: '🔔 ' + S.title, sub: () => `Câu ${S.k + 1}/${S.qs.length} · còn ${conThi(S)} em · đã nhận ${Object.keys(S.ans[S.k]).length}` + (S.phase !== 'mo' ? ' · ĐÃ KHOÁ' : ''),
    check: id => { const t = S.ts2[id]; if (!t) return { ok: false, an: true }; const nm = tenHS(ds, id).split(' ').slice(-2).join(' ');
      if (t.out) return { ok: false, nm, why: 'Đã bị loại' }; if (S.phase !== 'mo') return { ok: false, nm, why: 'Đã khoá câu' }; return { ok: true, nm }; },
    read: (id, a) => { if (S.ans[S.k][id] === a) return false; S.ans[S.k][id] = a; ganDay(id); luuCham(LS_RCV, S); return true; },
    big: () => S.phase === 'mo' ? `<b>${Object.keys(S.ans[S.k]).length}</b>/${conThi(S)}` : '<b>🔒</b>',
    list: () => { const a = S.ans[S.k]; return [...dsHien(ds)].filter(r => !S.ts2[r.id].out).map(r => `<div class="sc-s${a[r.id] ? ' got' : ''}"><span class="n">${r.id}</span><span class="nm">${esc(r.name.split(' ').slice(-2).join(' '))}</span><b>${a[r.id] || '–'}</b></div>`).join('') || '<p class="note" style="padding:8px">Chưa đọc được thẻ nào ở câu này.</p>'; },
    foot: [{ t: '🔒 Khoá thẻ (chưa hiện đáp án)', cls: 'main', f: d => { d(); rcvKhoa(S); } }],
    onClose: () => { if (document.getElementById('ttDK')) veDK(S); } });
}
function rcvChot(S) {
  if (S.phase === 'xong' || S.phase === 'chot') return veDK(S);
  const k = S.k, key = rcvKey(S, k), a = S.ans[k], alive = Object.keys(S.ts2).filter(id => !S.ts2[id].out);
  const moiLoai = [];
  alive.forEach(id => { const t = S.ts2[id], x = a[id];
    if (x === key) t.d++; else if (x || S.khongLaSai) { t.s++; if (t.s > S.mang) { t.out = k + 1; moiLoai.push(id); } } });
  let cuuHet = false;
  if (S.cuuAll && moiLoai.length && moiLoai.length === alive.length) { moiLoai.forEach(id => { S.ts2[id].out = 0; S.ts2[id].s = Math.min(S.ts2[id].s, S.mang); }); cuuHet = true; }
  S.log[k] = { key, tl: Object.keys(a).length, dung: alive.filter(id => a[id] === key).length, loai: cuuHet ? 0 : moiLoai.length, con: conThi(S), cuuHet };
  S.phase = 'chot'; store.set(LS_RCV, S); amBao(S.log[k].loai ? 'het' : 'dung'); veDK(S);
}
function rcvCuuTro(S) {
  const out = Object.keys(S.ts2).filter(id => S.ts2[id].out).sort((x, y) => (S.ts2[y].d - S.ts2[x].d) || (S.ts2[y].out - S.ts2[x].out));
  if (!out.length) return toast('Chưa có em nào bị loại');
  const n = prompt(`🛟 Cứu trợ: cho bao nhiêu em quay lại thi? (đang có ${out.length} em bị loại; ưu tiên em đúng nhiều câu nhất, bị loại muộn nhất)`, Math.min(S.cuu, out.length));
  if (n === null) return; const m = clamp(parseInt(n) || 0, 0, out.length);
  out.slice(0, m).forEach(id => { S.ts2[id].out = 0; S.ts2[id].s = S.mang; });
  S.log.push({ cuu: m, sau: S.k + 1 }); store.set(LS_RCV, S); toast(`🛟 ${m} em được cứu trợ, quay lại thi`); veDK(S);
}
function rcvThem(S) {
  const ids = Object.keys(S.ts2).map(Number), mx = Math.max(0, ...ids);
  const n = prompt(`➕ Cho thêm bao nhiêu em vào thi? (thẻ số ${mx + 1} trở đi)`, '10'); if (n === null) return;
  const m = clamp(parseInt(n) || 0, 0, CARD.MAXID - mx); if (!m) return;
  if (S.ts.src === 'range') S.ts.b = mx + m; for (let i = mx + 1; i <= mx + m; i++) S.ts2[i] = { d: 0, s: 0, out: 0 };
  store.set(LS_RCV, S); toast(`➕ Đã thêm ${m} thí sinh (thẻ ${mx + 1}–${mx + m})`); veDK(S);
}
function rcvBang(S, chiTop) {
  const ds = dsThiSinh(S.ts);
  return Object.keys(S.ts2).map(id => ({ id: +id, ...S.ts2[id], name: tenHS(ds, +id), lop: (ds.get(+id) || {}).lop || '' }))
    .sort((x, y) => ((x.out ? 1 : 0) - (y.out ? 1 : 0)) || (y.d - x.d) || ((y.out || 999) - (x.out || 999)) || x.id - y.id).slice(0, chiTop || 1e9);
}
function rcvKetQua(S) {
  const all = rcvBang(S), con = all.filter(r => !r.out), top = rcvBang(S, S.top);
  modal('rcvRes', '🏆 Kết quả Rung chuông vàng', `<div class="rcv-win">${con.length ? `🔔 <b>${con.length}</b> em trụ lại đến cuối: ${con.slice(0, 30).map(r => `<span class="chip">${r.id} · ${esc(r.name)}</span>`).join(' ')}${con.length > 30 ? ' …' : ''}` : 'Không còn em nào trụ lại đến cuối.'}</div>
    <h3>⭐ Vinh danh ${S.top} em trả lời đúng nhiều câu nhất</h3><div class="adm-wrap"><table class="adm-table"><thead><tr><th>Hạng</th><th>Thẻ</th><th>Họ và tên</th><th>Lớp</th><th>Số câu đúng</th><th>Tình trạng</th></tr></thead><tbody>${top.map((r, i) => `<tr><td>${i + 1}</td><td>${r.id}</td><td class="l">${esc(r.name)}</td><td>${esc(r.lop)}</td><td><b>${r.d}</b>/${S.qs.length}</td><td>${r.out ? 'Bị loại ở câu ' + r.out : '<b class="rv-ok">Còn thi</b>'}</td></tr>`).join('')}</tbody></table></div>
    <h3>📊 Diễn biến từng câu</h3><div class="qdist">${S.log.map((l, i) => l && l.key ? `<span>C${i + 1} (${l.key}): ${l.dung} đúng · loại ${l.loai}${l.cuuHet ? ' (cả lượt sai – thi tiếp)' : ''} · còn ${l.con}</span>` : l && l.cuu !== undefined ? `<span>🛟 Cứu trợ ${l.cuu} em sau câu ${l.sau}</span>` : '').join('')}</div>`,
    `<button class="btn" id="rrX">⬇ Excel toàn bộ thí sinh</button><button class="btn main" onclick="closeModal('rcvRes')">Đóng</button>`);
  $('#rrX').onclick = () => download(buildXlsx({ name: 'RungChuongVang', title: 'KẾT QUẢ RUNG CHUÔNG VÀNG – TRÍ TUỆ NHÂN TẠO', sub: ['Học tốt AI THCS · ' + S.qs.length + ' câu · số mạng ' + S.mang + ' · xuất lúc ' + fmtStamp(new Date().toISOString())],
    head: ['Hạng', 'Thẻ', 'Họ và tên', 'Lớp', 'Số câu đúng', 'Số câu sai', 'Tình trạng', ...S.qs.map((_, i) => 'C' + (i + 1))], widths: [6, 6, 26, 8, 10, 10, 18, ...S.qs.map(() => 5)],
    rows: all.map((r, i) => [i + 1, r.id, r.name, r.lop, r.d, r.s, r.out ? 'Bị loại ở câu ' + r.out : 'Còn thi', ...S.qs.map((_, k) => S.ans[k][r.id] || '')]) }), 'RungChuongVang_' + S.id + '.xlsx');
}

/* =====================================================================
   BẢNG ĐIỀU KHIỂN – TRÌNH CHIẾU (dùng chung cho 2 chế độ)
   ===================================================================== */
let DK_TIMER = null;
function bangDieuKhien(S) {
  let el = document.getElementById('ttDK');
  if (!el) { el = document.createElement('div'); el.id = 'ttDK'; document.body.appendChild(el); }
  document.body.style.overflow = 'hidden'; veDK(S);
}
function dongDK() { clearInterval(DK_TIMER); DK_TIMER = null; const el = document.getElementById('ttDK'); if (el) el.remove(); if (!document.querySelector('.ov.show')) document.body.style.overflow = ''; }
function demNguoc(S, onEnd) {
  clearInterval(DK_TIMER); const SEC = secOf(S); if (!SEC) return;
  S.t0 = Date.now(); S.timerFor = S.k + (S.phase || ''); const tick = () => { const left = Math.max(0, SEC - Math.floor((Date.now() - S.t0) / 1000)), e = document.getElementById('dkClock');
    if (e) { e.textContent = left; e.classList.toggle('warn', left <= 5); } if (left <= 5 && left > 0) amBao('tick'); else if (left > 5) amBao('nhe'); if (!left) { clearInterval(DK_TIMER); DK_TIMER = null; amBao('het'); onEnd && onEnd(); } };
  tick(); DK_TIMER = setInterval(tick, 1000);
}
function linkPhien(S) { const base = pubBase(); if (!base) return ''; const o = Object.assign({}, S); delete o.ans; delete o.ts2; delete o.log; return base.split('#')[0] + '#the=' + b64u(JSON.stringify(o)); }
function veDK(S) {
  const el = document.getElementById('ttDK'); if (!el) return;
  const rcv = S.kind === 'rcv', N = rcv ? S.qs.length : S.steps.length, k = S.k;
  let qhtml = '', opts = '', nhan = '', ghi = '';
  if (rcv) {
    const x = S.qs[k], q = rcvCau(S, x);
    qhtml = `<div class="dk-qn">Câu số ${k + 1}<small> / ${N}</small></div><p class="pj-q">${texify(tr(q.q))}</p>${IMG(q.img)}`;
    const key = rcvKey(S, k), lo = S.phase === 'chot' || S.phase === 'xong';
    opts = `<div class="pj-os">${x.perm.map((oi, j) => `<div class="pj-o${lo && 'ABCD'[j] === key ? ' on' : ''}"><b>${'ABCD'[j]}</b><span>${texify(tr(q.o[oi]))}</span></div>`).join('')}</div>`;
    if (S.phase === 'khoa') ghi = `<div class="dk-kq khoa">🔒 Đã khoá nhận thẻ – nhận được <b>${Object.keys(S.ans[k]).length}</b> thẻ. Đáp án đang <b>ẩn</b>; bấm <b>👁 Hiện đáp án</b> để công bố và chấm.</div>`;
    if (lo) { const l = S.log[k] || {}; ghi = `<div class="dk-kq">✔ Đáp án: <b>${key}</b> · ${l.dung || 0} em đúng · <b class="rv-no">${l.loai || 0}</b> em bị loại${l.cuuHet ? ' (cả lượt đều sai nên các em được thi tiếp)' : ''} · còn <b>${conThi(S)}</b> em</div><p class="note">${texify(tr(q.e || ''))}</p>`; }
    nhan = `<div class="dk-stat"><div>👥 Còn thi<b>${conThi(S)}</b></div><div>🪪 Đã nhận<b>${Object.keys(S.ans[k]).length}</b></div><div>❤️ Mạng<b>${S.mang}</b></div><div>⏱<b id="dkClock">${S.phase === 'mo' ? secOf(S) : S.phase === 'cho' ? secOf(S) : 0}</b></div></div>`;
  } else {
    const st = S.steps[k], x = S.qs[st.qi], it = item(x), sl = S.qs.length;
    qhtml = `<div class="dk-qn">Câu số ${st.qi + 1}<small> / ${sl} · lượt quét ${k + 1}/${N}</small></div>`;
    if (x.p === 'mc') { qhtml += `<p class="pj-q">${texify(tr(it.q))}</p>${IMG(it.img)}`; opts = `<div class="pj-os">${x.perm.map((oi, j) => `<div class="pj-o${S.show && 'ABCD'[j] === st.key ? ' on' : ''}"><b>${'ABCD'[j]}</b><span>${texify(tr(it.o[oi]))}</span></div>`).join('')}</div>`; }
    if (x.p === 'tf') { qhtml += `<p class="pj-q">${texify(tr(it.ctx))}</p>${IMG(it.img)}<p class="pj-q tfy">Ý ${'abcd'[st.j]}) ${texify(tr(it.s[st.j][0]))}</p>`; opts = `<div class="pj-os two"><div class="pj-o${S.show && st.key === 'A' ? ' on' : ''}"><b>A</b><span>ĐÚNG</span></div><div class="pj-o${S.show && st.key === 'B' ? ' on' : ''}"><b>B</b><span>SAI</span></div></div>`; }
    if (x.p === 'sa') { qhtml += `<p class="pj-q">${texify(tr(it.q))}</p>${IMG(it.img)}<p class="pj-q tfy">🔢 Kí tự thứ <b>${(st.ci || 0) + 1}/${dapAnTL(it.a).length}</b> – <b>lượt ${st.j + 1}/2</b>: chọn <b>${st.j ? 'CỘT (A, B, C, D)' : 'HÀNG (A, B, C)'}</b> chứa kí tự đó (0–9, dấu phẩy, dấu trừ).</p>`; opts = bangMaHTML(true); }
    if (S.show) { const sub = x.p === 'tf' ? it.s[st.j][3] : it.e; ghi = `<div class="dk-kq">✔ Đáp án lượt này: <b>${st.key}</b>${x.p === 'sa' ? ` (đáp án: <b>${dapAnTL(it.a)}</b>)` : ''}</div><p class="note">${texify(tr(sub || ''))}</p>`; }
    const a = S.ans[k], n = Object.keys(a).length, ok = Object.values(a).filter(v => v === st.key).length;
    nhan = `<div class="dk-stat"><div>🪪 Đã nhận<b>${n}</b></div>${S.show ? `<div>✔ Đúng<b>${n ? Math.round(ok / n * 100) : 0}%</b></div>` : ''}<div>⏱<b id="dkClock">${secOf(S) || '–'}</b></div></div>`;
  }
  const link = linkPhien(S);
  const nut = rcv
    ? (S.phase === 'cho' ? `<button class="btn main big" id="dkMo">▶ Bắt đầu câu ${k + 1} (mở nhận thẻ)</button>`
      : S.phase === 'mo' ? `<button class="btn main big" id="dkQuet">📷 Quét thẻ</button><button class="btn warm" id="dkKhoa">🔒 Khoá thẻ (chưa hiện đáp án)</button>`
      : S.phase === 'khoa' ? `<button class="btn main big" id="dkChot">👁 Hiện đáp án &amp; chấm</button><button class="btn ghost" id="dkMoLai">🔓 Mở lại nhận thẻ</button>`
      : S.phase === 'chot' ? (k < N - 1 ? `<button class="btn main big" id="dkTiep">Câu ${k + 2} ▶</button>` : `<button class="btn main big" id="dkHet">🏆 Kết thúc & vinh danh</button>`)
      : `<button class="btn main big" id="dkHet">🏆 Xem kết quả</button>`) + `<button class="btn" id="dkCuu">🛟 Cứu trợ</button><button class="btn" id="dkThem">➕ Thêm thí sinh</button><button class="btn" id="dkBang">⭐ Bảng xếp hạng</button><button class="btn" id="dkTS">👥 Quản lí thí sinh</button>`
    : `<button class="btn" id="dkTruoc" ${k ? '' : 'disabled'}>◀</button><button class="btn main big" id="dkQuet">📷 Quét thẻ</button><button class="btn" id="dkDA">👁 ${S.show ? 'Ẩn' : 'Hiện'} đáp án</button><button class="btn warm big" id="dkSau" ${k < N - 1 ? '' : 'disabled'}>${k < N - 1 && S.steps[k + 1].qi === S.steps[k].qi ? 'Lượt tiếp ▶' : 'Câu tiếp ▶'}</button><button class="btn warm" id="dkKQ">🏁 Kết quả</button>`;
  el.innerHTML = `<div class="dk-top"><button class="btn ghost sm" id="dkX">✕ Thoát</button><b>${rcv ? '🔔 ' : '📋 '}${esc(S.title)}</b><span class="dk-sp"></span>${link ? '<button class="btn sm" id="dkQR">📱 Mở trên điện thoại</button>' : ''}<button class="btn sm" id="dkFull">⛶</button></div>
    <div class="dk-main"><div class="dk-q">${qhtml}${opts}${ghi}<p class="pj-hint">🪪 Xoay thẻ để chữ cái em chọn nằm ở <b>phía trên</b>, giơ thẳng về phía thầy cô, không che khung đen.</p></div><div class="dk-side">${nhan}${rcv ? rcvMini(S) : ''}</div></div>
    <div class="dk-bar">${nut}</div>`;
  $('#dkX').onclick = async () => { if (await confirmBox('Thoát bảng điều khiển?', 'Phiên được lưu trên máy này – bấm "↻ Tiếp tục" ở trang chủ để quay lại.', 'Thoát')) dongDK(); };
  $('#dkFull').onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen(); } catch (_) {} };
  if (link) $('#dkQR').onclick = () => showQR(link, 'Mở phiên này trên điện thoại', rcv ? 'Điện thoại làm "trọng tài": quét thẻ, loại thí sinh, giữ kết quả. Máy tính chỉ trình chiếu câu hỏi – hai máy cùng chuyển câu.' : 'Điện thoại quét thẻ và giữ kết quả; máy tính trình chiếu – hai máy cùng chuyển lượt.');
  const on = (id, f) => { const b = document.getElementById(id); if (b) b.onclick = f; };
  if (rcv) {
    on('dkMo', () => { S.phase = 'mo'; store.set(LS_RCV, S); veDK(S); demNguoc(S, () => { amBao('chuong'); toast('⏰ Hết giờ suy nghĩ! Học sinh GIƠ THẺ – bấm 📷 Quét thẻ, quét xong bấm 🔒 Khoá thẻ. Đáp án chỉ hiện khi bấm 👁 Hiện đáp án.', 6000); }); });
    on('dkKhoa', () => rcvKhoa(S)); on('dkMoLai', () => { S.phase = 'mo'; store.set(LS_RCV, S); veDK(S); });
    on('dkQuet', () => rcvQuet(S)); on('dkChot', () => rcvChot(S));
    on('dkTiep', () => { S.k++; S.phase = 'cho'; store.set(LS_RCV, S); clearInterval(DK_TIMER); veDK(S); });
    on('dkHet', () => { S.phase = 'xong'; store.set(LS_RCV, S); amBao('chuong'); try { confetti(true); } catch (_) {} rcvKetQua(S); });
    on('dkCuu', () => rcvCuuTro(S)); on('dkTS', () => rcvQuanLi(S)); on('dkThem', () => rcvThem(S)); on('dkBang', () => rcvKetQua(S));
  } else {
    on('dkQuet', () => ktQuet(S)); on('dkDA', () => { S.show = !S.show; store.set(LS_THE, S); veDK(S); });
    on('dkTruoc', () => { S.k--; S.show = false; store.set(LS_THE, S); veDK(S); }); on('dkSau', () => { S.k++; S.show = false; store.set(LS_THE, S); veDK(S); });
    on('dkKQ', () => ketQuaKT(S));
    if (S.sec && S.timerFor !== S.k + '') demNguoc(S);
  }
}
function rcvMini(S) {
  const top = rcvBang(S, 8);
  return `<div class="dk-top8"><b>⭐ Dẫn đầu</b>${top.map((r, i) => `<div class="${r.out ? 'out' : ''}"><span>${i + 1}. ${esc(r.name.split(' ').slice(-2).join(' '))}</span><b>${r.d}</b></div>`).join('')}</div>`;
}

/* ================== MỞ PHIÊN TỪ LINK (điện thoại quét mã QR) ================== */
async function moPhienTuLink(h) {
  let o; try { o = JSON.parse(unb64u(h)); } catch (_) { return toast('Link phiên không hợp lệ'); }
  if (!await gateGV()) return;
  const key = o.kind === 'rcv' ? LS_RCV : LS_THE, old = store.get(key, null);
  let S = old && old.id === o.id ? old : o;
  if (S === o) { if (o.kind === 'rcv') { S.ans = o.qs.map(() => ({})); S.log = []; S.ts2 = {}; dsThiSinh(o.ts).forEach(r => S.ts2[r.id] = { d: 0, s: 0, out: 0 }); } else S.ans = o.steps.map(() => ({})); }
  store.set(key, S); await loadRoster(); bangDieuKhien(S);
}
const _deepLink0 = deepLink;
deepLink = async function () { const m = location.hash.match(/^#the=(.+)$/); if (m) { history.replaceState(null, '', location.pathname + location.search); return moPhienTuLink(m[1]); } return _deepLink0(); };

/* ================== ĐẦU MỐI ================== */
const THE = {
  rcv: async () => { if (await gateGV()) rcvMoi(); },
  rcvTiep: async () => { const S = store.get(LS_RCV, null); if (!S) return toast('Chưa có cuộc thi nào đang dở trên máy này'); if (await gateGV()) bangDieuKhien(S); },
  kt: async () => { if (await gateGV()) kiemTraTheMoi(); },
  ktTiep: async () => { const S = store.get(LS_THE, null); if (!S) return toast('Chưa có phiên nào đang dở trên máy này'); if (await gateGV()) bangDieuKhien(S); },
  in: async () => { if (await gateGV()) hopInThe(); },
  thu: () => thuQuet()
};

/* ===== bổ sung: thời gian theo câu / nhóm câu, danh sách nhập tay, quản lí thí sinh ra vào ===== */
function secOf(S) { return (S.secs && S.kind === 'rcv' ? S.secs[S.k] : 0) || S.sec || 0; }
function docDanhSach(txt) {
  const out = [], used = new Set(); let auto = 1;
  String(txt || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean).forEach(l => {
    const c = l.split(/\t|;|,(?=\s*\S)/).map(x => x.trim()).filter(x => x !== '');
    if (!c.length || /^(stt|số thẻ|so the|họ|ho ten)/i.test(c[0])) return;
    let id, name, lop;
    if (/^\d{1,4}$/.test(c[0]) && c[1]) { id = +c[0]; name = c[1]; lop = c[2] || ''; } else { while (used.has(auto)) auto++; id = auto; name = c[0]; lop = c[1] || ''; }
    if (id < 1 || id > CARD.MAXID || used.has(id)) return; used.add(id); out.push({ id, name, lop });
  });
  return out;
}
function rcvQuanLi(S) {
  const ds = dsThiSinh(S.ts);
  const ve = () => {
    const q = norm(($('#qlQ') || {}).value || ''), loc = ($('#qlL') || {}).value || 'all';
    const ids = Object.keys(S.ts2).map(Number).sort((a, b) => a - b).filter(id => { const t = S.ts2[id], nm = tenHS(ds, id); return (loc === 'all' || (loc === 'in' ? !t.out : t.out)) && (!q || norm(nm + ' ' + id).includes(q)); });
    $('#qlSum').innerHTML = `👥 Tổng <b>${Object.keys(S.ts2).length}</b> · ✅ Còn thi <b>${conThi(S)}</b> · ❌ Bị loại <b>${Object.keys(S.ts2).length - conThi(S)}</b>`;
    $('#qlT').innerHTML = `<tr><th>Thẻ</th><th>Họ và tên</th><th>Lớp</th><th>Đúng</th><th>Sai</th><th>Trạng thái</th><th></th></tr>` + ids.slice(0, 400).map(id => { const t = S.ts2[id], r = ds.get(id) || {}; return `<tr><td>${id}</td><td class="l">${esc(tenHS(ds, id))}</td><td>${esc(r.lop || '')}</td><td><b>${t.d}</b></td><td>${t.s}</td><td>${t.out ? `❌ Loại ở câu ${t.out}` : '✅ Đang thi'}</td><td>${t.out ? `<button class="btn sm main" data-vao="${id}">Cho vào lại</button>` : `<button class="btn sm ghost" data-ra="${id}">Cho ra</button>`}</td></tr>`; }).join('') + (ids.length > 400 ? `<tr><td colspan="7">… còn ${ids.length - 400} em – hãy lọc để xem.</td></tr>` : '');
    $$('#qlT [data-vao]').forEach(b => b.onclick = () => { const t = S.ts2[b.dataset.vao]; t.out = 0; t.s = Math.min(t.s, S.mang); store.set(LS_RCV, S); ve(); });
    $$('#qlT [data-ra]').forEach(b => b.onclick = () => { S.ts2[b.dataset.ra].out = S.k + 1; store.set(LS_RCV, S); ve(); });
  };
  modal('qlTS', '👥 Quản lí thí sinh ra – vào', `<p id="qlSum"></p><div class="row"><input class="inp" id="qlQ" placeholder="🔎 Tìm theo tên hoặc số thẻ" style="max-width:260px"><select class="sel" id="qlL"><option value="all">Tất cả</option><option value="in">Đang thi</option><option value="out">Bị loại</option></select>
    <label>Cho vào lại các em đúng ≥ <input type="number" class="num" id="qlN" value="${Math.max(1, S.k)}" min="0" max="40"> câu</label><button class="btn warm" id="qlGo">↩ Cho vào</button></div>
    <div class="adm-wrap"><table class="adm-table" id="qlT"></table></div><p class="note">Thí sinh bị loại: máy <b>không nhận thẻ</b> (khung đỏ “Đã bị loại”). Bấm <b>Cho vào lại</b> để em đó thi tiếp; <b>Cho ra</b> để loại một em (ví dụ vi phạm quy chế).</p>`,
    `<button class="btn" id="qlX">⬇ Excel</button><button class="btn main" onclick="closeModal('qlTS')">Xong</button>`, true);
  $('#qlQ').oninput = ve; $('#qlL').onchange = ve;
  $('#qlGo').onclick = () => { const n = +$('#qlN').value || 0; let c = 0; Object.values(S.ts2).forEach(t => { if (t.out && t.d >= n) { t.out = 0; t.s = Math.min(t.s, S.mang); c++; } }); store.set(LS_RCV, S); toast(`↩ Đã cho ${c} em vào thi tiếp`); ve(); };
  $('#qlX').onclick = () => download(buildXlsx({ name: 'ThiSinh', title: 'DANH SÁCH THÍ SINH – ' + S.title.toUpperCase(), sub: ['Học tốt AI THCS · câu ' + (S.k + 1) + '/' + S.qs.length], head: ['Thẻ', 'Họ và tên', 'Lớp', 'Số câu đúng', 'Số câu sai', 'Trạng thái'], widths: [7, 28, 9, 12, 10, 18],
    rows: Object.keys(S.ts2).map(Number).sort((a, b) => a - b).map(id => { const t = S.ts2[id], r = ds.get(id) || {}; return [id, tenHS(ds, id), r.lop || '', t.d, t.s, t.out ? 'Loại ở câu ' + t.out : 'Đang thi']; }) }), 'ThiSinh_' + S.id + '.xlsx');
  ve();
}

/* khoá nhận thẻ nhưng CHƯA công bố đáp án – tránh học sinh đổi thẻ ở giây cuối */
function rcvKhoa(S) { if (S.phase !== 'mo') return veDK(S); S.phase = 'khoa'; clearInterval(DK_TIMER); store.set(LS_RCV, S); if (QUET && QUET.dong) QUET.dong(); amBao('het'); veDK(S); }
