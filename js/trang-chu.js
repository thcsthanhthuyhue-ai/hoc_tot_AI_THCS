/* =====================================================================
   TRANG CHỦ "HỌC TỐT AI THCS": 8 mục – Khám phá AI · Ôn tập · Kiểm tra · Rung chuông vàng ·
   Song ngữ · Hướng dẫn · Admin · Lượt truy cập (+ Bản quyền ở chân trang)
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
  const O = (ic, t, d, go, cls) => `<button class="o8 ${cls || ''}" data-go="${go}"><span class="o8i">${ic}</span><b>${t}</b><small>${d}</small></button>`;
  return `<section class="hero8"><div class="h8t"><h2>🌸 Học tốt AI THCS</h2><p>Trí tuệ nhân tạo lớp 6 – 7 – 8 – 9 · 52 bài · sơ đồ tư duy · ôn tập đa dạng · kiểm tra chống gian lận · Rung chuông vàng bằng thẻ tương tác</p></div>
    <div class="o8grid">
      ${O('🧭', 'Khám phá AI', 'Tóm tắt 13 bài mỗi khối bằng sơ đồ tư duy, đồ hoạ', 'kp', 'c1')}
      ${O('📝', 'Ôn tập', '8 dạng câu hỏi: chọn, đúng sai, ghép cột, kéo thả…', 'on', 'c2')}
      ${O('🧪', 'Kiểm tra', 'Tính giờ, chống gian lận, lưu điểm', 'kt', 'c3')}
      ${O('🔔', 'Rung chuông vàng', 'Thi cả hội trường bằng thẻ tương tác', 'rcv', 'c4')}
      ${O('🌐', 'Song ngữ', 'Học, làm bài bằng tiếng Việt – tiếng Anh', 'sn', 'c5')}
      ${O('❓', 'Hướng dẫn', 'Từng bước cho học sinh và giáo viên', 'hd', 'c6')}
      ${O('🔐', 'Admin', '2 lớp mật khẩu, tài khoản giáo viên', 'ad', 'c7')}
      <button class="o8 c8" data-go="vis"><span class="o8i">👁</span><b>Lượt truy cập</b><small class="bigvis"><b id="homeVis">${visTotal().toLocaleString('vi-VN')}</b> lượt</small></button>
    </div></section>
    ${chanTrang()}`;
}
function chanTrang() {
  return ''; `<div class="cr8" data-go="cr">© 2026 <b>Học tốt AI THCS</b> – Đề tài “Tạo thẻ tương tác và câu hỏi để hỗ trợ học trí tuệ nhân tạo cấp THCS” · Nhóm tác giả: <b>Võ Khôi Nguyên</b> (9/7), <b>Phan Văn Hậu</b> (9/12) · Bảo trợ khoa học: <b>ThS. Nguyễn Văn Cần</b> · Trường THCS Thanh Thủy – TP Huế</div>`;
}
const veNha = t => `<div class="navbar8"><button class="btn ghost" data-go="home">⬅ Trang chủ</button><h2>${t}</h2></div>`;
const tabKhoi = v => `<div class="ktab">${KHOI().map(k => `<button class="${HV.k === k ? 'on' : ''}" data-k="${k}" data-v="${v}">Lớp ${k}</button>`).join('')}</div>`;

/* ---------- 2. KHÁM PHÁ AI ---------- */
function trangKhamPha() {
  const K = KP[HV.k];
  return veNha('🧭 Khám phá AI') + tabKhoi('kp') + `<p class="note center">${esc(K.ten)} – bấm vào một bài để xem <b>sơ đồ tư duy</b>, hình minh hoạ và điều cần ghi nhớ.</p>
    <div class="kpgrid">${K.bai.map(b => `<button class="kpb" data-b="${b.so}"><span class="kpn">Bài ${b.so}</span><span class="kpi">${b.ic}</span><b>${esc(b.ten)}</b><small>${esc((b.tt[1] || []).map(x => x[0]).slice(0, 4).join(' · '))}</small></button>`).join('')}</div>
    <div class="sumk"><h3>⭐ Tóm tắt nhanh Lớp ${HV.k}</h3><ol>${K.bai.map(b => `<li><b>Bài ${b.so}. ${esc(b.ten)}:</b> ${esc(b.nho)}</li>`).join('')}</ol></div>` + chanTrang();
}
function trangBai() {
  const K = KP[HV.k], b = K.bai.find(x => x.so === HV.b), id = `L${HV.k}B${b.so}`, i = K.bai.indexOf(b);
  return veNha(`🧭 Lớp ${HV.k} · Bài ${b.so}. ${esc(b.ten)}`) + `<div class="baiv">
    <div class="sdbox">${soDoTuDuy(b.tt[0], b.tt[1])}</div>
    <div class="nho8"><b>📌 Ghi nhớ:</b> ${esc(b.nho)}</div>
    ${b.hinh ? `<div class="card"><h3>🖼 Hình minh hoạ</h3>${IMG(b.hinh)}</div>` : ''}
    <div class="row center"><button class="btn" data-pv="${i - 1}" ${i ? '' : 'disabled'}>◀ Bài trước</button><button class="btn main" data-p="${id}">📝 Ôn tập bài này</button><button class="btn warm" data-x="${id}">🧪 Kiểm tra bài này</button><button class="btn ghost" data-in="1">🖨 In sơ đồ</button><button class="btn" data-pv="${i + 1}" ${i < K.bai.length - 1 ? '' : 'disabled'}>Bài sau ▶</button></div>
    <p class="note center">Phiên bản tiếng Anh: <i>Lesson ${b.so}. ${esc(b.en || '')}</i></p></div>` + chanTrang();
}

/* ---------- 3, 4. ÔN TẬP / KIỂM TRA ---------- */
function trangChonBai(v) {
  const K = KP[HV.k], on = v === 'on', m = on ? 'p' : 'x';
  const info = on
    ? `<div class="info8 g">📝 <b>Ôn tập</b>: được <b>xem lại tài liệu, sơ đồ tư duy</b>, có đáp án và lời giải ngay sau mỗi câu. 8 dạng: nhiều lựa chọn · đúng sai · trả lời ngắn · ghép cột · điền khuyết · chọn nhiều đáp án · sắp xếp thứ tự · phân loại (kéo thả). Không tính điểm thi.</div>`
    : `<div class="info8 r">🧪 <b>Kiểm tra</b>: làm bài <b>độc lập, không dùng tài liệu</b>; có <b>chống gian lận</b> (toàn màn hình, rời màn hình quá thời gian cho phép sẽ tự thu bài, mỗi lần một câu, không quay lại). Kết quả được lưu để giáo viên xem.</div>`;
  return veNha(on ? '📝 Ôn tập' : '🧪 Kiểm tra') + tabKhoi(v) + info + `<div class="lbgrid">
    <button class="lb all" data-${m}="CH${HV.k}"><span>🏆</span><b>${on ? 'Ôn tập' : 'Kiểm tra'} tổng hợp Lớp ${HV.k}</b><small>Trộn câu hỏi từ cả 13 bài</small></button>
    ${K.bai.map(b => `<button class="lb" data-${m}="L${HV.k}B${b.so}"><span>${b.ic}</span><b>Bài ${b.so}. ${esc(b.ten)}</b><small>${on ? 'Ôn tập có lời giải' : 'Kiểm tra bài'}</small></button>`).join('')}</div>
    ${on && typeof OCHU !== 'undefined' && OCHU[HV.k] ? `<div class="tgrid">${oChuCard(HV.k)}</div>` : ''}
    ${on ? '' : `<h3 class="chhead">🪪 Giáo viên: kiểm tra cả lớp, cả hội trường bằng thẻ tương tác</h3><div class="tgrid">
      <div class="tcard thecard"><div class="ti">📋</div><h3>Kiểm tra / luyện tập bằng thẻ</h3><p>Học sinh không cần máy: giơ thẻ A–B–C–D; điện thoại giáo viên quét cả lớp. Có câu đúng sai (A = Đúng, B = Sai) và trả lời ngắn (mã 2 lượt).</p><div class="row"><button class="btn main" data-the="kt">▶ Bắt đầu</button><button class="btn ghost" data-the="ktTiep">↻ Tiếp tục</button></div></div>
      <div class="tcard thecard"><div class="ti">🖨</div><h3>In thẻ tương tác</h3><p>Thẻ số 1 – 3000, in theo danh sách lớp hoặc theo dãy số; 1, 2, 4 hoặc 6 thẻ mỗi trang A4.</p><div class="row"><button class="btn" data-the="in">🖨 In thẻ</button><button class="btn ghost" data-the="thu">🧪 Thử quét</button></div></div></div>`}` + chanTrang();
}

/* ---------- 5. RUNG CHUÔNG VÀNG ---------- */
function trangRCV() {
  const S = store.get(LS_RCV, null);
  return veNha('🔔 Rung chuông vàng') + `<div class="rcvhero"><div class="bell">🔔</div><div><h3>Thi Rung chuông vàng bằng thẻ tương tác</h3>
    <p>15 / 20 / 25 / 30 câu · đồng hồ đếm ngược 15 – 20 – 25 – 30 giây (cho từng câu hoặc từng nhóm câu), luôn hiện trên màn hình, có âm thanh · máy <b>không nhận thẻ của thí sinh đã bị loại</b> · theo dõi mỗi em đúng bao nhiêu câu · cứu trợ, cho thêm thí sinh vào, chọn đối tượng tham gia.</p></div></div>
    <div class="tgrid">
      <div class="tcard"><div class="ti">▶</div><h3>Tổ chức cuộc thi mới</h3><p>Nhập danh sách thí sinh, chọn khối, số câu, thời gian, số mạng, cứu trợ.</p><div class="row"><button class="btn main big" data-the="rcv">🔔 Bắt đầu</button></div></div>
      <div class="tcard"><div class="ti">↻</div><h3>Tiếp tục cuộc thi</h3><p>${S ? `Đang có: <b>${esc(S.title)}</b> – câu ${S.k + 1}/${S.qs.length}.` : 'Chưa có cuộc thi đang dở trên máy này.'}</p><div class="row"><button class="btn" data-the="rcvTiep" ${S ? '' : 'disabled'}>↻ Tiếp tục</button></div></div>
      <div class="tcard"><div class="ti">🖨</div><h3>Thẻ thi</h3><p>In thẻ cho thí sinh (số 1 – 3000) và thử quét trước giờ thi.</p><div class="row"><button class="btn" data-the="in">🖨 In thẻ</button><button class="btn ghost" data-the="thu">🧪 Thử quét</button></div></div>
    </div>
    <div class="info8 g">👉 Ban tổ chức cần <b>tài khoản cao cấp</b> (đã được quản trị phê duyệt). Thí sinh chỉ cần cầm đúng thẻ số của mình. Xem chi tiết ở ❓ Hướng dẫn → 🔔 Rung chuông vàng.</div>` + chanTrang();
}

/* ---------- 6. SONG NGỮ ---------- */
const TU_AI = [['Trí tuệ nhân tạo', 'Artificial Intelligence (AI)'], ['Học máy', 'Machine learning'], ['Dữ liệu', 'Data'], ['Thuật toán', 'Algorithm'], ['Mô hình', 'Model'], ['Huấn luyện', 'Training'], ['Lớp (phân loại)', 'Class'], ['Nhận dạng hình ảnh', 'Image recognition'], ['Nhận dạng giọng nói', 'Speech recognition'], ['Chuyển văn bản thành giọng nói', 'Text to Speech'], ['Trợ lí ảo', 'Virtual assistant'], ['Biến', 'Variable'], ['Danh sách', 'List'], ['Tìm kiếm', 'Search'], ['Sắp xếp', 'Sorting'], ['Dữ liệu cá nhân', 'Personal data'], ['Quyền riêng tư', 'Privacy'], ['Thiên lệch', 'Bias'], ['Minh bạch', 'Transparency'], ['Trách nhiệm', 'Accountability'], ['Mạng nơ-ron', 'Neural network'], ['Học sâu', 'Deep learning'], ['Mô hình ngôn ngữ lớn', 'Large Language Model (LLM)'], ['Câu lệnh (gợi ý)', 'Prompt'], ['Dự đoán', 'Prediction'], ['Độ chính xác', 'Accuracy'], ['Hệ gợi ý', 'Recommender system'], ['Thị giác máy tính', 'Computer vision'], ['Xử lí ngôn ngữ tự nhiên', 'Natural Language Processing'], ['AI tạo sinh', 'Generative AI']];
function trangSongNgu() {
  const en = SET.en && SET.en.mode && SET.en.mode !== 'none' ? (SET.en.mode === 'points' ? `${SET.en.value} điểm` : `${SET.en.value} câu`) : 'chưa bật';
  return veNha('🌐 Song ngữ Việt – Anh') + `<div class="snrow">
    <div class="card"><h3>1. Ngôn ngữ hiển thị</h3><p>Chọn ngôn ngữ cho câu hỏi ôn tập, kiểm tra và giao diện:</p><div class="row">${[['vi', '🇻🇳 Tiếng Việt'], ['en', '🇬🇧 English'], ['fr', '🇫🇷 Français']].map(([l, t]) => `<button class="btn ${LANG === l ? 'main' : 'ghost'}" data-lang="${l}">${t}</button>`).join('')}</div><p class="note">Các câu nhiều lựa chọn và trả lời ngắn có bản tiếng Anh; các dạng ôn tập khác hiển thị tiếng Việt.</p></div>
    <div class="card"><h3>2. Ôn tập bằng tiếng Anh</h3><p>Chọn khối để ôn toàn bộ câu hỏi bằng tiếng Anh (English practice):</p><div class="row">${KHOI().map(k => `<button class="btn main" data-enp="${k}">🇬🇧 Grade ${k}</button>`).join('')}</div></div>
    <div class="card"><h3>3. Phần tiếng Anh trong đề kiểm tra</h3><p>Giáo viên đặt ở <b>🔐 Admin → ⚙️ Cài đặt</b> (cần tài khoản cao cấp): <i>theo số điểm</i> (ví dụ 1 điểm tiếng Anh) hoặc <i>theo số câu</i>. Những câu đó hiện nhãn 🇬🇧 ENGLISH SECTION.</p><p>Hiện tại: <b>${en}</b>.</p></div></div>
    <div class="card"><h3>📖 Từ điển thuật ngữ AI Việt – Anh</h3><input class="inp" id="snQ" placeholder="🔎 Gõ để tìm thuật ngữ…"><table class="adm-table sn" id="snT">${TU_AI.map(([v, e]) => `<tr><td>${v}</td><td><b>${e}</b></td></tr>`).join('')}</table></div>` + chanTrang();
}

/* ---------- gắn sự kiện ---------- */
function ganNut() {
  $$('#home [data-go]').forEach(b => b.onclick = () => {
    const g = b.dataset.go;
    if (g === 'hd') return openPage('huong-dan.html', '❓ Hướng dẫn sử dụng');
    if (g === 'ad') return openAdmin();
    if (g === 'vis') return showVisits();
    if (g === 'cr') return banQuyen();
    den(g);
  });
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
/* nút "Trang chủ" ở thanh trên: luôn về trang 8 mục */
const _goHome0 = goHome;
goHome = function () { HV.v = 'home'; _goHome0(); };
function banQuyen() {
  const n = KHOI().reduce((s, k) => s + KP[k].bai.length, 0);
  let q = 0, img = 0; Object.keys(BANKS).filter(id => /^L\dB/.test(id)).forEach(id => ['mc', 'tf', 'sa'].forEach(p => BANKS[id][p].forEach(x => { q++; if (x.img) img++; })));
  modal('crBox', '© Bản quyền – Học tốt AI THCS', `<div class="help">
    <p><b>Tên phần mềm:</b> Học tốt AI THCS.</p>
    <p><b>Đề tài:</b> Tạo thẻ tương tác và câu hỏi để hỗ trợ học trí tuệ nhân tạo cấp THCS.</p>
    <p><b>Nhóm tác giả:</b> Võ Khôi Nguyên (lớp 9/7) · Phan Văn Hậu (lớp 9/12).</p>
    <p><b>Bảo trợ khoa học:</b> ThS. Nguyễn Văn Cần.</p>
    <p><b>Đơn vị:</b> Trường THCS Thanh Thủy – Thành phố Huế. Năm 2026.</p>
    <p><b>Nội dung:</b> Trí tuệ nhân tạo lớp 6 – 9: ${n} bài có sơ đồ tư duy; ${q} câu hỏi kiểm tra (${Math.round(img / Math.max(q, 1) * 100)}% có hình), thêm 5 dạng ôn tập mỗi bài; song ngữ Việt – Anh; Rung chuông vàng; 3000 thẻ tương tác.</p>
    <p class="note">Mọi quyền thuộc về nhóm tác giả. Được phép sử dụng miễn phí cho mục đích giáo dục, giữ nguyên dòng bản quyền.</p></div>`, `<button class="btn main" onclick="closeModal('crBox')">Đóng</button>`, true);
}
