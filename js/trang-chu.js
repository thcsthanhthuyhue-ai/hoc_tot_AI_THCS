/* =====================================================================
   TRANG CHỦ "HỌC TỐT AI THCS": 🎒 Học sinh · 🔔 Rung chuông vàng · 👩‍🏫 Giáo viên · 🔐 Quản trị
   ===================================================================== */
let HV = { v: 'home', k: 6, b: 0 };            // trang đang xem trong #home
const KHOI = () => Object.keys(KP).map(Number).sort();
const khoiCua = id => { const m = String(id || '').match(/^(?:L(\d)B|CH(\d))/); return m ? +(m[1] || m[2]) : 0; };

function renderHome() {
  if (APP_GV) { if (!document.querySelector('#home .gvhome')) teacherApp(); return; }
  const h = $('#home');
  if (HV.v === 'kp') h.innerHTML = trangKhamPha();
  else if (HV.v === 'bai') h.innerHTML = trangBai();
  else if (HV.v === 'on' || HV.v === 'kt') h.innerHTML = trangChonBai(HV.v);
  else if (HV.v === 'rcv') h.innerHTML = trangRCV();
  else if (HV.v === 'sn') h.innerHTML = trangSongNgu();
  else h.innerHTML = trangChu();
  ganNut(); window.scrollTo(0, 0);
}
function den(v, o) { HV = Object.assign({}, HV, { v }, o || {}); renderHome(); }

/* ---------- 1. TRANG CHỦ ---------- */
function trangChu() {
  const O = (ic, t, d, go, cls) => `<button class="o8 ${cls}" ${/^the:/.test(go) ? `data-the="${go.slice(4)}"` : `data-go="${go}"`}><span class="o8i">${ic}</span><b>${t}</b><small>${d}</small></button>`;
  const nhom = (id, ic, ten, mo, o) => `<section class="nhom ${id}"><h3><span>${ic}</span> ${ten}<small>${mo}</small></h3><div class="o8grid">${o.join('')}</div></section>`;
  return `<section class="hero8"><div class="h8t"><h2>🌸 Học tốt AI THCS</h2><p>Trí tuệ nhân tạo lớp 6 – 7 – 8 – 9 · ${soBai()} bài theo sách Giáo dục Trí tuệ nhân tạo (NXB Đại học Huế) · luyện tập, kiểm tra thang điểm 10 · thẻ tương tác, nhiều điện thoại quét cùng lúc</p>
      <button class="luot" data-go="vis">👁 Lượt truy cập (tính cả bản trước): <b id="homeVis">${visTotal().toLocaleString('vi-VN')}</b></button></div>
    ${nhom('hs', '🎒', 'HỌC SINH', 'Học và tự kiểm tra, không cần tài khoản', [
      O('🧭', 'Khám phá AI', 'Sơ đồ tư duy và ghi nhớ của 12 bài mỗi khối', 'kp', 'c1'), O('📝', 'Luyện tập', '8 dạng câu hỏi, có lời giải ngay', 'on', 'c2'),
      O('🧪', 'Kiểm tra', 'Tính giờ, chống gian lận, thang điểm 10', 'kt', 'c3'), O('🌐', 'Song ngữ', 'Tiếng Việt – tiếng Anh, từ điển thuật ngữ', 'sn', 'c5')])}
    <section class="nhom rcv"><button class="bigrcv" data-go="rcv"><span class="bell">🔔</span><span><b>RUNG CHUÔNG VÀNG</b><small>Đến 300 học sinh · 2 – 4 điện thoại quét thẻ cùng lúc · biết ngay em nào đã quét, chưa quét</small></span><i>Vào thi ▶</i></button></section>
    ${nhom('gv', '👩‍🏫', 'GIÁO VIÊN', 'Đăng nhập tài khoản giáo viên', [
      O('📋', 'Kiểm tra bằng thẻ', 'Cả lớp giơ thẻ, không cần máy học sinh', 'the:kt', 'g1'), O('📱', 'Điện thoại quét thẻ', 'Mở trên 2 – 4 điện thoại để cùng quét', 'the:dt', 'g2'),
      O('🏫', 'Lớp học tương tác', 'Phiên theo lớp, theo đề của thầy cô', 'lop', 'g3'), O('🖨', 'In thẻ tương tác', 'Thẻ số 1 – 3000, theo danh sách lớp', 'the:in', 'g4'),
      O('📝', 'Chấm phiếu tô Huế Smart 7991', 'Quét phiếu bằng điện thoại, có điểm ngay', 'pt', 'g3'), O('🎲', 'Trộn đề', 'Nhiều mã đề, có sẵn đáp án để chấm', 'tron', 'g1'), O('✏️', 'Đề của giáo viên', 'Soạn, tải đề từ Word, giao đề', 'de', 'g5'), O('📊', 'Kết quả', 'Xem điểm, xuất Excel', 'kq', 'g6')])}
    ${nhom('qt', '🔐', 'QUẢN TRỊ', 'Hai lớp mật khẩu', [
      O('👤', 'Duyệt tài khoản', 'Giáo viên các trường', 'tk', 'q1'), O('👥', 'Danh sách học sinh', 'Nhập từ Excel', 'ds', 'q2'),
      O('⚙️', 'Cài đặt', 'Thời gian, chống gian lận, song ngữ', 'cd', 'q3'), O('❓', 'Hướng dẫn', 'Từng bước cho học sinh, giáo viên', 'hd', 'q4')])}
    ${window.DEMO ? '' : '<p class="center"><button class="luot" data-go="gk">🧑‍⚖️ Ban giám khảo: vào bằng tài khoản demo</button></p>'}
    </section>`;
}
const soBai = () => KHOI().reduce((s, k) => s + KP[k].bai.length, 0);

/* ---------- 🔒 KẾT XUẤT ĐỀ ĐỂ KIỂM DUYỆT (phải nhập mật khẩu quản trị) ---------- */
let KX_HAN = 0;
function xacNhanQuanTri() {
  if (Date.now() < KX_HAN) return Promise.resolve(true);
  return new Promise(res => {
    const mayMot = !CITY.on();
    if (mayMot && !tkAll().some(a => a.role === 'admin')) { toast('Máy này chưa có tài khoản quản trị – vào 🔐 Quản trị để đăng ký trước'); return res(false); }
    const ov = modal('kxPw', '🔒 Mật khẩu quản trị', `<p>Kết xuất đề có kèm <b>đáp án và lời giải</b>, chỉ dành cho <b>quản trị</b> kiểm duyệt.</p><form onsubmit="return false" class="form-grid"><label>Email quản trị<input id="kxEm" type="email" autocomplete="username" value="${esc(gvEmail() || (mayMot ? store.get(LS_EMAIL, '') : (CITY.U && CITY.U.email) || ''))}"></label><label>Mật khẩu quản trị<input id="kxPwI" type="password" autocomplete="current-password"></label></form><div class="fb" id="kxFb"></div>`,
      `<button class="btn ghost" id="kxNo">Huỷ</button><button class="btn main" id="kxOk">Xác nhận</button>`, true);
    const done = v => { closeModal('kxPw'); if (v) KX_HAN = Date.now() + 10 * 60000; res(v); }; ov.querySelector('.x').onclick = () => done(false); $('#kxNo').onclick = () => done(false);
    const go = async () => {
      const em = $('#kxEm').value.trim().toLowerCase(), pw = $('#kxPwI').value; if (!em || !pw) return feedback($('#kxFb'), 'bad', 'Nhập email và mật khẩu quản trị.');
      $('#kxOk').disabled = true;
      try {
        let ok = false;
        if (mayMot) { const a = tkAll().find(x => x.email === em && x.role === 'admin'); ok = !!a && sameStr(await pwDerive(pw, a.rec), a.rec.h); }
        else { const j = await CITY.idt('signInWithPassword', { email: em, password: pw, returnSecureToken: true }); // chỉ xác minh, không đổi tài khoản đang đăng nhập
          ok = em === CITY.superEmail(); if (!ok) { const u = CITY.doc(await CITY.req(`${CITY.base()}/users/${j.localId}`, {}, j.idToken)); ok = !!u && u.approved && u.role === 'school_admin'; }
          if (!ok) { $('#kxOk').disabled = false; return feedback($('#kxFb'), 'bad', '✘ Tài khoản này không phải quản trị.'); } }
        if (ok) return done(true); feedback($('#kxFb'), 'bad', '✘ Sai email hoặc mật khẩu quản trị.');
      } catch (e) { feedback($('#kxFb'), 'bad', '✘ ' + esc(e.message)); }
      if ($('#kxOk')) $('#kxOk').disabled = false;
    };
    $('#kxOk').onclick = go; $('#kxPwI').onkeydown = e => { if (e.key === 'Enter') go(); }; setTimeout(() => { const i = $('#kxEm').value ? $('#kxPwI') : $('#kxEm'); if (i) i.focus(); }, 60);
  });
}
/* bản xem trên màn hình: tiếng Việt, đủ đáp án và lời giải */
function xemDe(B, m) {
  const v = o => (o && typeof o === 'object' && 'vi' in o) ? o.vi : o;
  let h = previewGV({ mc: B.mc.map(q => ({ ...q, q: v(q.q), o: q.o.map(v), e: v(q.e) })), tf: B.tf.map(q => ({ ...q, ctx: v(q.ctx), s: q.s.map(x => [v(x[0]), x[1], x[2], v(x[3])]) })), sa: B.sa.map(q => ({ ...q, q: v(q.q), e: v(q.e) })) });
  return h + (m === 'lt' ? '<p class="note">Các dạng ghép cột, điền khuyết, nhiều đáp án, sắp xếp, phân loại: xem trong file Word.</p>' : '');
}
async function ketXuatDe(id, m) {
  if (!await xacNhanQuanTri()) return;
  const ids = isCH(id) ? chTopics(id).map(t => t.id) : [id], ten = isCH(id) ? 'Lớp ' + id.slice(2) : `Lớp ${khoiCua(id)} – ` + topicName(id, 'vi');
  const dem = ids.reduce((s, x) => s + (m === 'kt' ? ['mc', 'tf', 'sa'] : ['mc', 'tf', 'sa', 'mt', 'fl', 'ms', 'od', 'cl']).reduce((a, p) => a + ((BANKS[x] || {})[p] || []).length, 0), 0);
  modal('kxBox', '🔒 Kết xuất đề – ' + esc(ten), `<p><b>${dem} câu</b> ${m === 'kt' ? 'kiểm tra (3 phần)' : 'luyện tập (8 dạng)'}, kèm đáp án và lời giải để kiểm duyệt.</p>${ids.map(x => `<details class="kxd" ${ids.length === 1 ? 'open' : ''} data-x="${x}"><summary>${esc(topicName(x, 'vi'))}</summary><div></div></details>`).join('')}`,
    `<button class="btn ghost" onclick="closeModal('kxBox')">Đóng</button><button class="btn main" id="kxDoc">⬇ Tải Word (.docx)</button>`);
  const mo = d => { if (d.open && !d.lastElementChild.innerHTML) { const B = BANKS[d.dataset.x]; d.lastElementChild.innerHTML = xemDe(B, m); } };
  $$('#kxBox .kxd').forEach(d => { d.ontoggle = () => mo(d); mo(d); });
  $('#kxDoc').onclick = async e => { const b = e.target; b.disabled = true; b.textContent = '⏳ Đang tạo file…';
    try { const { blob, tong } = await xuatCauHoiDocx(ids, m); download(blob, `${m === 'kt' ? 'KiemTra' : 'LuyenTap'}_AI_${isCH(id) ? 'Lop' + id.slice(2) : id}.docx`); toast(`✔ Đã kết xuất ${tong} câu hỏi`); } catch (x) { toast('✘ ' + x.message); }
    b.disabled = false; b.textContent = '⬇ Tải Word (.docx)'; };
}
const veNha = t => `<div class="navbar8"><button class="btn ghost" data-go="home">⬅ Trang chủ</button><h2>${t}</h2></div>`;
const tabKhoi = v => `<div class="ktab">${KHOI().map(k => `<button class="${HV.k === k ? 'on' : ''}" data-k="${k}" data-v="${v}">Lớp ${k}</button>`).join('')}</div>`;

/* ---------- 2. KHÁM PHÁ AI ---------- */
function trangKhamPha() {
  const K = KP[HV.k];
  return veNha('🧭 Khám phá AI') + tabKhoi('kp') + `<p class="note center">${esc(K.ten)} – bấm vào một bài để xem <b>sơ đồ tư duy</b>, hình minh hoạ và điều cần ghi nhớ.</p>
    <div class="kpgrid">${K.bai.map(b => `<button class="kpb" data-b="${b.so}"><span class="kpn">Bài ${b.so}</span><span class="kpi">${b.ic}</span><b>${esc(b.ten)}</b><small>${esc((b.tt[1] || []).map(x => x[0]).slice(0, 4).join(' · '))}</small></button>`).join('')}</div>
    <div class="sumk"><h3>⭐ Tóm tắt nhanh Lớp ${HV.k}</h3><ol>${K.bai.map(b => `<li><b>Bài ${b.so}. ${esc(b.ten)}:</b> ${esc(b.nho)}</li>`).join('')}</ol></div>`;
}
function trangBai() {
  const K = KP[HV.k], b = K.bai.find(x => x.so === HV.b), id = `L${HV.k}B${b.so}`, i = K.bai.indexOf(b);
  return veNha(`🧭 Lớp ${HV.k} · Bài ${b.so}. ${esc(b.ten)}`) + `<div class="baiv">
    <div class="sdbox">${soDoTuDuy(b.tt[0], b.tt[1])}</div>
    <div class="nho8"><b>📌 Ghi nhớ:</b> ${esc(b.nho)}</div>
    ${b.hinh ? `<div class="card"><h3>🖼 Hình minh hoạ</h3>${IMG(b.hinh)}</div>` : ''}
    <div class="row center"><button class="btn" data-pv="${i - 1}" ${i ? '' : 'disabled'}>◀ Bài trước</button><button class="btn main" data-p="${id}">📝 Luyện tập bài này</button><button class="btn warm" data-x="${id}">🧪 Kiểm tra bài này</button><button class="btn ghost" data-in="1">🖨 In sơ đồ</button><button class="btn" data-pv="${i + 1}" ${i < K.bai.length - 1 ? '' : 'disabled'}>Bài sau ▶</button></div>
    <p class="note center">Phiên bản tiếng Anh: <i>Lesson ${b.so}. ${esc(b.en || '')}</i></p></div>`;
}

/* ---------- 3, 4. ÔN TẬP / KIỂM TRA ---------- */
function trangChonBai(v) {
  const K = KP[HV.k], on = v === 'on', m = on ? 'p' : 'x';
  const info = on
    ? `<div class="info8 g">📝 <b>Luyện tập</b>: được <b>xem lại tài liệu, sơ đồ tư duy</b>, có đáp án và lời giải ngay sau mỗi câu. 8 dạng: nhiều lựa chọn · đúng sai · trả lời ngắn · ghép cột · điền khuyết · chọn nhiều đáp án · sắp xếp thứ tự · phân loại (kéo thả). Không tính điểm thi.</div>`
    : `<div class="info8 r">🧪 <b>Kiểm tra</b>: làm bài <b>độc lập, không dùng tài liệu</b>; có <b>chống gian lận</b> (toàn màn hình, rời màn hình quá thời gian cho phép sẽ tự thu bài, mỗi lần một câu, có nút câu trước, câu sau). <b>Chấm theo thang điểm 10</b>; kết quả gửi về cho giáo viên ngay khi nộp bài.</div>`;
  return veNha(on ? '📝 Luyện tập' : '🧪 Kiểm tra') + tabKhoi(v) + info + `<div class="lbgrid">
    <button class="lb all" data-${m}="CH${HV.k}"><span>🏆</span><b>${on ? 'Luyện tập' : 'Kiểm tra'} tổng hợp Lớp ${HV.k}</b><small>Trộn câu hỏi từ cả 12 bài</small></button>
    ${K.bai.map(b => `<button class="lb" data-${m}="L${HV.k}B${b.so}"><span>${b.ic}</span><b>Bài ${b.so}. ${esc(b.ten)}</b><small>${on ? 'Luyện tập có lời giải' : 'Kiểm tra bài'}</small></button>`).join('')}</div>
    <div class="ketxuat"><div><b>🔒 Kết xuất đề ${on ? 'luyện tập' : 'kiểm tra'} để kiểm duyệt</b><small>Dành cho quản trị: xem hoặc tải Word toàn bộ câu hỏi kèm đáp án, lời giải. Cần mật khẩu quản trị.</small></div>
      <select class="sel" id="kxT"><option value="CH${HV.k}">Cả Lớp ${HV.k} (12 bài)</option>${K.bai.map(b => `<option value="L${HV.k}B${b.so}">Bài ${b.so}. ${esc(b.ten)}</option>`).join('')}</select><button class="btn main" id="kxGo" data-m="${on ? 'lt' : 'kt'}">🔒 Kết xuất đề</button></div>
    ${on && typeof OCHU !== 'undefined' && OCHU[HV.k] ? `<div class="tgrid">${oChuCard(HV.k)}</div>` : ''}
    ${on ? '' : `<h3 class="chhead">🪪 Giáo viên: kiểm tra cả lớp, cả hội trường bằng thẻ tương tác</h3><div class="tgrid">
      <div class="tcard thecard"><div class="ti">📋</div><h3>Kiểm tra / luyện tập bằng thẻ</h3><p>Học sinh không cần máy: giơ thẻ A–B–C–D; điện thoại giáo viên quét cả lớp. Khai báo số học sinh, số câu; <b>2 – 4 điện thoại quét cùng lúc</b>; nút 🟩🟥 cho biết em nào đã quét, chưa quét.</p><div class="row"><button class="btn main" data-the="kt">▶ Bắt đầu</button><button class="btn ghost" data-the="ktTiep">↻ Tiếp tục</button><button class="btn" data-the="dt">📱 Điện thoại quét</button></div></div>
      <div class="tcard thecard"><div class="ti">🖨</div><h3>In thẻ tương tác</h3><p>Thẻ số 1 – 3000, in theo danh sách lớp hoặc theo dãy số; 1, 2, 4 hoặc 6 thẻ mỗi trang A4.</p><div class="row"><button class="btn" data-the="in">🖨 In thẻ</button><button class="btn ghost" data-the="thu">🧪 Thử quét</button></div></div></div>`}`;
}

/* ---------- 5. RUNG CHUÔNG VÀNG ---------- */
function trangRCV() {
  const S = store.get(LS_RCV, null);
  return veNha('🔔 Rung chuông vàng') + `<div class="rcvhero"><div class="bell">🔔</div><div><h3>Thi Rung chuông vàng bằng thẻ – đến 300 thí sinh, 2 – 4 điện thoại quét cùng lúc</h3>
    <p>10 – 30 câu lấy từ câu hỏi soạn theo sách, khó dần · kết quả các điện thoại gộp ngay trên màn chiếu · nút <b>🟩 đã quét / 🟥 chưa quét</b> · đồng hồ đếm ngược 15 – 20 – 25 – 30 giây (cho từng câu hoặc từng nhóm câu), luôn hiện trên màn hình, có âm thanh · máy <b>không nhận thẻ của thí sinh đã bị loại</b> · theo dõi mỗi em đúng bao nhiêu câu · cứu trợ, cho thêm thí sinh vào, chọn đối tượng tham gia.</p></div></div>
    <div class="tgrid">
      <div class="tcard"><div class="ti">▶</div><h3>Tổ chức cuộc thi mới</h3><p>Khai báo số học sinh, số câu, số điện thoại quét, thời gian, số mạng, cứu trợ.</p><div class="row"><button class="btn main big" data-the="rcv">🔔 Bắt đầu</button></div></div>
      <div class="tcard"><div class="ti">📱</div><h3>Điện thoại quét thẻ</h3><p>Mở trên từng điện thoại (2 – 4 máy) sau khi máy tính đã bấm Bắt đầu; hoặc quét mã QR trên màn chiếu.</p><div class="row"><button class="btn main" data-the="dt">📱 Vào quét thẻ</button></div></div>
      <div class="tcard"><div class="ti">↻</div><h3>Tiếp tục cuộc thi</h3><p>${S ? `Đang có: <b>${esc(S.title)}</b> – câu ${S.k + 1}/${S.qs.length}.` : 'Chưa có cuộc thi đang dở trên máy này.'}</p><div class="row"><button class="btn" data-the="rcvTiep" ${S ? '' : 'disabled'}>↻ Tiếp tục</button></div></div>
      <div class="tcard"><div class="ti">🖨</div><h3>Thẻ thi</h3><p>In thẻ cho thí sinh (số 1 – 3000) và thử quét trước giờ thi.</p><div class="row"><button class="btn" data-the="in">🖨 In thẻ</button><button class="btn ghost" data-the="thu">🧪 Thử quét</button></div></div>
    </div>
    <div class="info8 g">👉 Ban tổ chức cần <b>tài khoản giáo viên</b> (đã được quản trị phê duyệt). Thí sinh chỉ cần cầm đúng thẻ số của mình. Xem chi tiết ở ❓ Hướng dẫn → 🔔 Rung chuông vàng.</div>`;
}

/* ---------- 6. SONG NGỮ ---------- */
const TU_AI = [['Trí tuệ nhân tạo', 'Artificial Intelligence (AI)'], ['Học máy', 'Machine learning'], ['Dữ liệu', 'Data'], ['Thuật toán', 'Algorithm'], ['Mô hình', 'Model'], ['Huấn luyện', 'Training'], ['Lớp (phân loại)', 'Class'], ['Nhận dạng hình ảnh', 'Image recognition'], ['Nhận dạng giọng nói', 'Speech recognition'], ['Chuyển văn bản thành giọng nói', 'Text to Speech'], ['Trợ lí ảo', 'Virtual assistant'], ['Biến', 'Variable'], ['Danh sách', 'List'], ['Tìm kiếm', 'Search'], ['Sắp xếp', 'Sorting'], ['Dữ liệu cá nhân', 'Personal data'], ['Quyền riêng tư', 'Privacy'], ['Thiên lệch', 'Bias'], ['Minh bạch', 'Transparency'], ['Trách nhiệm', 'Accountability'], ['Mạng nơ-ron', 'Neural network'], ['Học sâu', 'Deep learning'], ['Mô hình ngôn ngữ lớn', 'Large Language Model (LLM)'], ['Câu lệnh (gợi ý)', 'Prompt'], ['Dự đoán', 'Prediction'], ['Độ chính xác', 'Accuracy'], ['Hệ gợi ý', 'Recommender system'], ['Thị giác máy tính', 'Computer vision'], ['Xử lí ngôn ngữ tự nhiên', 'Natural Language Processing'], ['AI tạo sinh', 'Generative AI']];
function trangSongNgu() {
  const en = SET.en && SET.en.mode && SET.en.mode !== 'none' ? (SET.en.mode === 'points' ? `${SET.en.value} điểm` : `${SET.en.value} câu`) : 'chưa bật';
  return veNha('🌐 Song ngữ Việt – Anh') + `<div class="snrow">
    <div class="card"><h3>1. Ngôn ngữ hiển thị</h3><p>Chọn ngôn ngữ cho câu hỏi ôn tập, kiểm tra và giao diện:</p><div class="row">${[['vi', '🇻🇳 Tiếng Việt'], ['en', '🇬🇧 English'], ['fr', '🇫🇷 Français']].map(([l, t]) => `<button class="btn ${LANG === l ? 'main' : 'ghost'}" data-lang="${l}">${t}</button>`).join('')}</div><p class="note">Các câu nhiều lựa chọn và trả lời ngắn có bản tiếng Anh; các dạng ôn tập khác hiển thị tiếng Việt.</p></div>
    <div class="card"><h3>2. Ôn tập bằng tiếng Anh</h3><p>Chọn khối để ôn toàn bộ câu hỏi bằng tiếng Anh (English practice):</p><div class="row">${KHOI().map(k => `<button class="btn main" data-enp="${k}">🇬🇧 Grade ${k}</button>`).join('')}</div></div>
    <div class="card"><h3>3. Phần tiếng Anh trong đề kiểm tra</h3><p>Giáo viên đặt ở <b>🔐 Quản trị → ⚙️ Cài đặt</b>: <i>theo số điểm</i> (ví dụ 1 điểm tiếng Anh) hoặc <i>theo số câu</i>. Những câu đó hiện nhãn 🇬🇧 ENGLISH SECTION.</p><p>Hiện tại: <b>${en}</b>.</p></div></div>
    <div class="card"><h3>📖 Từ điển thuật ngữ AI Việt – Anh</h3><input class="inp" id="snQ" placeholder="🔎 Gõ để tìm thuật ngữ…"><table class="adm-table sn" id="snT">${TU_AI.map(([v, e]) => `<tr><td>${v}</td><td><b>${e}</b></td></tr>`).join('')}</table></div>`;
}

/* ---------- gắn sự kiện ---------- */
function ganNut() {
  $$('#home [data-go]').forEach(b => b.onclick = () => {
    const g = b.dataset.go;
    if (g === 'hd') return openPage('huong-dan.html', '❓ Hướng dẫn sử dụng');
    if (g === 'ad') return openAdmin();
    if (g === 'gk') return moDemo();
    if (g === 'vis') return showVisits();
    if (g === 'cr') return banQuyen();
    if (g === 'lop') return openAdmin('live');
    if (g === 'pt') return openAdmin('phieu');
    if (g === 'tron') return openAdmin('tron');
    if (g === 'de') return openAdmin('exam');
    if (g === 'kq') return openAdmin('res');
    if (g === 'tk') return openAdmin(CITY.on() ? 'acc' : 'tk');
    if (g === 'cd') return openAdmin('set');
    if (g === 'ds') return openAdmin('ros');
    den(g);
  });
  const kx = $('#kxGo'); if (kx) kx.onclick = () => ketXuatDe($('#kxT').value, kx.dataset.m);
  $$('#home [data-k]').forEach(b => b.onclick = () => den(b.dataset.v, { k: +b.dataset.k }));
  $$('#home [data-b]').forEach(b => b.onclick = () => den('bai', { b: +b.dataset.b }));
  $$('#home [data-pv]').forEach(b => b.onclick = () => { const x = KP[HV.k].bai[+b.dataset.pv]; if (x) den('bai', { b: x.so }); });
  $$('#home [data-p]').forEach(b => b.onclick = () => openStart('practice', b.dataset.p));
  $$('#home [data-x]').forEach(b => b.onclick = () => openStart('test', b.dataset.x));
  $$('#home [data-the]').forEach(b => b.onclick = () => THE[b.dataset.the]());
  $$('#home [data-oc]').forEach(b => b.onclick = () => moOChu(+b.dataset.oc));
  $$('#home [data-lang]').forEach(b => b.onclick = () => { setLang(b.dataset.lang); renderHome(); });
  $$('#home [data-enp]').forEach(b => b.onclick = () => { setLang('en'); openStart('practice', 'CH' + b.dataset.enp); });
  $$('#home [data-in]').forEach(b => b.onclick = () => inSoDo());
  const q = $('#snQ'); if (q) q.oninput = () => { const s = norm(q.value); $$('#snT tr').forEach(r => r.hidden = !!s && !norm(r.textContent).includes(s)); };
}
function inSoDo() {
  const b = KP[HV.k].bai.find(x => x.so === HV.b), w = window.open('', '_blank'); if (!w) return toast('Hãy cho phép mở cửa sổ mới để in');
  w.document.write(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Sơ đồ tư duy – Lớp ${HV.k} Bài ${b.so}</title><style>@page{size:A4 landscape;margin:8mm}body{font-family:Arial,sans-serif;margin:0}h2{text-align:center;color:#ad1457;margin:4mm 0}.n{border:2px solid #f48fb1;border-radius:10px;padding:3mm 5mm;margin:3mm 6mm}</style></head><body><h2>Lớp ${HV.k} – Bài ${b.so}. ${esc(b.ten)}</h2>${soDoTuDuy(b.tt[0], b.tt[1])}<div class="n"><b>Ghi nhớ:</b> ${esc(b.nho)}</div><p style="text-align:center;font-size:11px;color:#777">Học tốt AI THCS – Trường THCS Thanh Thủy, Huế</p><script>setTimeout(()=>print(),400)<\/script></body></html>`);
  w.document.close();
}
/* nút "Trang chủ" ở thanh trên: luôn về trang chủ */
const _goHome0 = goHome;
goHome = function () { HV.v = 'home'; _goHome0(); };
function banQuyen() {
  const n = KHOI().reduce((s, k) => s + KP[k].bai.length, 0);
  let q = 0, img = 0; Object.keys(BANKS).filter(id => /^L\dB/.test(id)).forEach(id => ['mc', 'tf', 'sa'].forEach(p => BANKS[id][p].forEach(x => { q++; if (x.img) img++; })));
  modal('crBox', '© Bản quyền – Học tốt AI THCS', `<div class="help">
    <p><b>Tên phần mềm:</b> Học tốt AI THCS.</p>
    <p><b>Đề tài:</b> Tạo thẻ tương tác và câu hỏi để hỗ trợ học trí tuệ nhân tạo cấp THCS.</p>
    <p><b>Nhóm tác giả:</b> Phạm Văn Giáp, Nguyễn Văn Cần, Lê Thị Lệ Mỹ.</p>
    <p><b>Những người tham gia:</b> Phan Văn Hậu, Võ Khôi Nguyên.</p>
    <p><b>Đơn vị:</b> Trường THCS Thanh Thủy – Thành phố Huế. Năm 2026.</p>
    <p><b>Nội dung:</b> Trí tuệ nhân tạo lớp 6 – 9: ${n} bài có sơ đồ tư duy; ${q} câu hỏi kiểm tra (${Math.round(img / Math.max(q, 1) * 100)}% có hình), thêm 5 dạng ôn tập mỗi bài; song ngữ Việt – Anh; Rung chuông vàng; 3000 thẻ tương tác.</p>
    <p class="note">Mọi quyền thuộc về nhóm tác giả. Được phép sử dụng miễn phí cho mục đích giáo dục, giữ nguyên dòng bản quyền.</p></div>`, `<button class="btn main" onclick="closeModal('crBox')">Đóng</button>`, true);
}
