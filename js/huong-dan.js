/* =====================================================================
   HƯỚNG DẪN CHO TỪNG CHỨC NĂNG (hiện ở đầu mỗi thẻ trong 🔐 Quản trị)
   Sửa nội dung trực tiếp trên GitHub: mỗi mục là một danh sách bước.
   ===================================================================== */
const HD = {
  res: { t: 'Kết quả – lọc, tìm kiếm, xuất Excel', b: [
    '<b>Lọc theo đề / chế độ / lớp / trường</b>: chọn ở các ô phía trên. Ô có nhiều lựa chọn (ví dụ trường) cho phép <b>gõ vài chữ để tìm</b>, không cần dấu: gõ <i>thcs thanh</i> sẽ hiện THCS Thanh Thủy, THCS Thủy Thanh…',
    '<b>Tìm học sinh</b>: gõ họ tên, số báo danh, lớp hoặc tên đề vào ô 🔎 – bảng lọc ngay khi gõ.',
    '<b>Lọc theo thời gian nộp</b>: chọn <b>Từ ngày</b> và/hoặc <b>Đến ngày</b>. Để trống là không giới hạn.',
    '<b>Lọc theo điểm</b> (thang 10): nhập <b>Điểm từ</b> … <b>đến</b> … Ví dụ 0 đến 4,9 để tìm học sinh chưa đạt.',
    '<b>Sắp xếp</b>: theo thời gian nộp, điểm cao → thấp, lớp, tên…',
    '<b>Xuất Excel</b>: bấm <b>⬇ Excel</b> – file chỉ gồm các bài <b>đang hiện</b> sau khi lọc, đúng thứ tự đang sắp xếp. Mở bằng Excel hoặc Google Sheets.',
    '<b>Xem bài làm</b>: bấm 👁 ở cuối dòng để xem từng câu, đáp án học sinh chọn và đáp án đúng.',
    '<b>Xoá</b>: tích ô đầu dòng rồi bấm 🗑 Xoá đã chọn (cần xác nhận lại mật khẩu).'] },
  exam: { t: 'Đề của trường – đăng đề, mở/đóng đề, phát đề', b: [
    'Bấm <b>⬇ Tải mẫu đề</b> nếu muốn soạn đề theo mẫu. Nếu đã có đề sẵn, không cần sửa theo mẫu.',
    'Bấm <b>⬆ Đăng đề mới (Word / PDF)</b> → chọn file. Phần mềm <b>tự chuẩn hoá</b>: tách câu, tách phương án A–D, xếp vào Phần I (nhiều lựa chọn), Phần II (đúng/sai), Phần III (trả lời ngắn).',
    'Phần mềm nhận đáp án từ: dòng <b>"Đáp án: B"</b>; phương án <b>gạch chân, tô đỏ, tô nền vàng</b> hoặc in đậm riêng chữ cái; <b>bảng đáp án cuối đề</b> (Câu 1 2 3… / Đáp án A C B…; đúng/sai dạng Đ S S Đ; trả lời ngắn dạng số).',
    'Xem lại bảng <b>Kết quả chuẩn hoá</b>: câu nào thiếu đáp án được tô đỏ – chọn đáp án ngay trong bảng rồi bấm <b>Lưu đề</b>.',
    'Điền khối/lớp, môn, ngày, thời gian, phần tiếng Anh (nếu có) → Lưu. Đề xuất hiện cho học sinh của trường.',
    'Cột <b>Mở cho HS</b>: bỏ tích để tạm đóng đề. 🔗 tạo link + mã QR gửi học sinh; ⬇ tải đề ra Word; 🗑 xoá đề (kết quả đã nộp vẫn giữ).',
    'Ô 🔎 phía trên bảng giúp tìm nhanh đề theo tên, môn, lớp, giáo viên.'] },
  ros: { t: 'Danh sách học sinh', b: [
    'Bấm <b>⬇ File mẫu</b> → điền các cột STT, Họ và tên, Số báo danh, Lớp, Trường, Số thẻ (mỗi học sinh một dòng).',
    'Bấm <b>⬆ Tải danh sách lên</b> (Excel .xlsx hoặc .csv). Danh sách mới <b>thay toàn bộ</b> danh sách cũ của trường. Chỉ cần sửa vài em thì không phải tải lại: tìm tên rồi bấm <b>✏️ Sửa</b> hoặc <b>🗑 Xoá</b>, thêm em mới bằng <b>➕ Thêm học sinh</b>.',
    'Khi làm bài, học sinh chọn trường rồi gõ vài chữ của họ tên, chọn đúng tên mình – số báo danh, lớp tự điền.',
    'Cột <b>Số thẻ</b> (không bắt buộc): số thẻ A–B–C–D của học sinh, đánh riêng cho từng khối. Để trống thì phần mềm tự cấp; khi tải danh sách mới, em nào đã có số (cùng họ tên, số báo danh) giữ nguyên số cũ, em mới nhận số kế tiếp – không phải in lại thẻ cũ. Bấm ⬇ Tải danh sách hiện có để xem / lưu số thẻ đã cấp.'] },
  live: { t: 'Lớp học tương tác – chấm bằng thẻ A–B–C–D', b: [
    '<b>In thẻ</b> (một lần): chọn lớp hoặc cả khối → chọn số thẻ/trang → <b>🖨 In thẻ theo danh sách</b>. <b>Mỗi khối một bộ thẻ riêng</b> (tối đa 1000 thẻ/khối), góc thẻ ghi <b>K6·25</b> = khối 6, thẻ số 25. Số thẻ lấy theo cột <b>Số thẻ</b> của danh sách; em chưa có số được cấp tự động và giữ cố định. Học sinh chuyển đến: thêm vào danh sách (để trống cột Số thẻ) rồi in riêng thẻ cho em đó (In thẻ trống – chọn khối – số của em). Có thể in thẻ trống.',
    '<b>Cài app Chấm thẻ</b> trên điện thoại giáo viên: quét mã QR ở đầu trang → mở → <b>Thêm vào Màn hình chính</b> → đăng nhập bằng tài khoản giáo viên.',
    '<b>Tạo phiên</b>: đặt tên, chọn lớp, nguồn câu hỏi (ngân hàng đề để trình chiếu, hoặc đề giấy – nhập dãy đáp án), số câu → <b>Tạo phiên</b>.',
    'Trên máy chiếu bấm <b>🖥 Trình chiếu</b>: câu hỏi hiện lên; học sinh xoay thẻ để chữ cái mình chọn ở <b>phía trên</b> rồi giơ thẻ.',
    'Giáo viên mở app trên điện thoại → chọn phiên → quét cả lớp một lượt. Máy chiếu cập nhật ngay số học sinh đã trả lời và tỉ lệ đúng.',
    '<b>📈 Phân tích</b>: độ khó, độ phân biệt của từng câu, phương án nhiễu. <b>🏁 Điểm</b>: bảng điểm từng học sinh, xuất Excel.'] },
  card: null, // dùng chung nội dung với "live" (chế độ máy đơn)
  pub: { t: 'Phát đề bằng link và mã QR', b: [
    'Nhập <b>địa chỉ web</b> của phần mềm (sau khi đăng GitHub Pages).',
    'Chọn đề và chế độ (Luyện tập / Kiểm tra) → phần mềm tạo <b>link</b> và <b>mã QR</b>.',
    'Gửi link qua Zalo/Facebook hoặc chiếu mã QR – học sinh quét là vào thẳng đề đó.'] },
  acc: { t: 'Duyệt tài khoản giáo viên', b: [
    'Giáo viên tự đăng ký bằng email; tài khoản ở trạng thái <b>chờ duyệt</b>.',
    'Tích chọn giáo viên → <b>✔ Duyệt đã chọn</b>. <b>⛔ Thu hồi quyền</b> khi giáo viên chuyển trường.',
    '<b>⭐ Đặt / bỏ quản trị trường</b>: quản trị trường được duyệt giáo viên và xoá kết quả của trường mình.'] },
  sch: { t: 'Trường và danh sách giáo viên toàn thành phố', b: [
    'Tải <b>⬇ File mẫu</b>, điền danh sách trường (mã trường, tên trường) → <b>⬆ Tải danh sách trường</b>.',
    'Tương tự với danh sách giáo viên (họ tên, trường, email nếu có). Giáo viên chỉ đăng ký được nếu có tên trong danh sách.'] },
  set: { t: 'Cài đặt chung', b: [
    'Thời gian làm bài kiểm tra / luyện tập, số giây được phép rời màn hình, bắt buộc toàn màn hình, cho xem đáp án sau khi nộp.',
    'Bấm <b>💾 Lưu cho toàn hệ thống</b> – mọi máy học sinh dùng chung cài đặt này.'] },
  srv: { t: 'Kết nối máy chủ và đưa lên GitHub', b: [
    'Nhập apiKey, projectId của Firebase và email quản trị tổng → Lưu → Kiểm tra kết nối.',
    'Bấm <b>📦 Tải gói đưa lên GitHub</b>: được file <code>js/cau-hinh.js</code> và các file cài đặt app. Trên GitHub: Add file → Upload files → kéo thả → Commit changes.',
    'Có thể sửa cấu hình trực tiếp trên GitHub: mở <code>js/cau-hinh.js</code> → ✏️ → sửa → Commit changes.'] },
  me: { t: 'Tài khoản của tôi', b: ['Đổi mật khẩu, đăng xuất. Nên đăng xuất khi dùng máy tính chung.'] },
  gv: { t: 'Đề của giáo viên (Word / PDF) – chuẩn hoá đề', b: [
    'Bấm <b>🛠 Định dạng đề theo mẫu</b> → chọn file Word (.docx) hoặc PDF.',
    'Phần mềm tìm đáp án theo thứ tự: bảng đáp án cuối đề → dòng "Đáp án:" → phương án gạch chân / tô màu / in đậm.',
    'Kiểm tra bảng kết quả: ô đỏ là câu chưa có đáp án – chọn đáp án trực tiếp trong bảng.',
    'Bấm <b>Dùng đề này</b> để học sinh làm, hoặc <b>⬇ Tải đề đã chuẩn hoá (Word)</b> để lưu trữ.',
    '<b>Lưu ý với PDF</b>: PDF không lưu được thông tin gạch chân, nên đề PDF cần có bảng đáp án hoặc dòng "Đáp án:".'] },
  sec: { t: 'Bảo mật', b: ['<b>Chế độ một máy</b>: phần mềm không có mật khẩu mặc định. Lần đầu mở 🔐 Quản trị, thầy/cô tự đặt <b>mật khẩu quản trị</b> (xem kết quả, chấm thẻ) và <b>mật khẩu cấp cao</b> (đổi cài đặt, xoá dữ liệu) cho máy đó – hãy đặt ngay sau khi cài.', 'Mật khẩu lưu trên máy dạng mã băm PBKDF2 có muối ngẫu nhiên, không nằm trong mã nguồn; tải lại trang phải đăng nhập lại.', '<b>Chế độ thành phố</b>: quyền do tài khoản giáo viên và <b>luật bảo mật Firebase</b> quyết định. Sau mỗi bản cập nhật, quản trị tổng bấm <b>📋 Sao chép luật bảo mật</b> và dán lại vào Firestore → Rules → Publish.'] }
};
HD.card = HD.live;
function huongDan(key) {
  const h = HD[key]; if (!h) return '';
  return `<details class="howto hd"><summary>📘 Hướng dẫn: ${h.t}</summary><ol>${h.b.map(x => `<li>${x}</li>`).join('')}</ol></details>`;
}

/* HƯỚNG DẪN CHẤM PHIẾU TÔ HUẾ SMART 7991 (hiện ở đầu phần chấm phiếu và trong trang Hướng dẫn) */
const HD_PHIEU = `<h3>🖥 Việc 1. Chuẩn bị trên máy tính</h3>
<ol class="buoc"><li>Đăng nhập tài khoản giáo viên → Trang chủ, khu <b>Giáo viên</b> → <b>📝 Chấm phiếu tô Huế Smart 7991</b>.</li>
<li>Có 4 thẻ ở đầu trang: <b>📝 Bài kiểm tra</b>, <b>🏫 Lớp</b>, <b>📘 Hướng dẫn</b>, <b>ℹ️ Giới thiệu</b>. Vào <b>🏫 Lớp</b> tạo danh sách từng lớp một lần (Excel hoặc gõ tay), dùng cho mọi bài.</li>
<li><b>① Tạo bài</b>: gõ tên bài rồi bấm <b>💾 Tạo bài</b> (để trống thì máy tự đặt tên theo ngày giờ).</li>
<li><b>📄 Loại giấy</b>: bấm vào hình đúng mẫu học sinh dùng: <b>Phiếu Huế Smart 7991</b> (8 câu trả lời ngắn) hoặc <b>Phiếu BÀI KIỂM TRA</b> (6 câu trả lời ngắn).</li>
<li><b>② Lớp và danh sách</b>: bấm chọn một hoặc nhiều lớp làm bài này. Các lớp trùng số báo danh thì máy cấp số mới, bấm <b>⬇ Tải danh sách về</b> để báo cho học sinh. Hoặc bấm <b>⬇ Tải file mẫu</b>, điền họ tên, số báo danh, lớp rồi <b>⬆ Tải danh sách lên</b>.</li>
<li><b>📱 Mã QR</b>: ở mục ② và ③ có nút <b>Tạo mã QR</b> và <b>Quét mã QR</b> cho danh sách lớp và đáp án. Danh sách dài thì có nhiều mã tự lật, giữ máy quét đến khi báo đủ. Trộn đề xong cũng có nút <b>📱 Mã QR đáp án</b>. Máy không có camera thì bấm 🖼 Chọn ảnh mã.</li>
<li><b>③ Đáp án</b>, chọn một trong các cách:<br>– <b>✍️ Nhập bằng tay</b>: gõ mã đề, chạm A, B, C, D; chạm Đúng, Sai; phần III gõ số. Đang nhập dở đóng lại vẫn còn.<br>– Đã có đề: <b>⬇ Tải mẫu đáp án</b>, điền vào Excel (mỗi mã đề một cột) rồi <b>⬆ Tải đáp án lên</b>.<br>– Chưa trộn đề: vào mục <b>🎲 Trộn đề</b> (cạnh mục chấm phiếu), tải đề Word lên hoặc lấy câu từ ngân hàng, chọn số lượng đề (1 – 100), mã đề ngẫu nhiên hoặc tự khai báo, bấm <b>🎲 Trộn đề và nạp đáp án</b>, rồi tải đề Word về in. Đáp án đã nạp sẵn.</li>
<li><b>Khai báo điểm</b>: nhập số câu và điểm cả phần của Phần I, II, III. Phần II nhập riêng điểm cho đúng 1 ý, 2 ý, 3 ý, 4 ý. Điểm giữ đúng như khai báo, không quy về thang 10 (ví dụ trắc nghiệm 7 điểm thì điểm cao nhất là 7).</li>
<li><b>④ In phiếu</b>: phiếu in ra theo loại giấy đã chọn; ô tên trường để trống hoặc tự điền; in phiếu trống hoặc phiếu có sẵn tên và số báo danh. In giấy A4, <b>tỉ lệ 100%</b>, một mặt.</li>
</ol><h3>✏️ Việc 2. Dặn học sinh khi tô</h3>
<ul><li>Tô <b>3 chữ số cuối</b> của số báo danh và đủ 3 chữ số mã đề.</li>
<li>Tô <b>kín, đậm</b> bằng bút chì, mỗi câu một ô; sửa thì tẩy thật sạch rồi tô ô khác. Không có tẩy thì <b>gạch chéo (✕) thật rõ, nét gạch dài ra ngoài ô</b> vừa tô sai rồi tô ô khác; máy bỏ ô bị gạch.</li>
<li>Phần III: tô từ trái sang phải, mỗi cột một kí tự. Ví dụ –1,5 tô lần lượt: dấu trừ, 1, dấu phẩy, 5.</li>
<li>Không tô, vẽ hay gấp vào các <b>ô vuông đen</b> (máy dùng để định vị).</li>
</ul><h3>📱 Việc 3. Quét bằng điện thoại</h3>
<ol class="buoc"><li>Trên máy tính, ở mục ⑤ bấm <b>📱 Quét bằng điện thoại (hiện mã QR)</b>. Trên điện thoại, mở phần mềm bằng Chrome hoặc biểu tượng ngoài màn hình, bấm <b>📷 Quét mã QR</b> rồi đưa vào mã. <b>Không dùng Zalo để quét</b>, vì sẽ không xuất được PDF ảnh. Lần đầu đăng nhập tài khoản giáo viên, <b>cho phép dùng camera</b>. Bài, đáp án, điểm và danh sách lớp sang theo; danh sách quá dài thì tải lên ở điện thoại. <b>Mã QR có chứa đáp án, không cho học sinh xem.</b></li>
<li>Đặt phiếu phẳng, đủ sáng, đưa máy lên sao cho thấy <b>hết các ô vuông đen</b>. Máy tự nhận, không cần bấm chụp; nghe tiếng báo thì đổi phiếu khác.</li>
<li><b>Chì bị bóng, lóa</b>: tắt 🔦 đèn, tránh đèn rọi thẳng từ trên, <b>nghiêng nhẹ</b> điện thoại qua lại. Máy gộp nhiều khung hình nên chỗ lóa ở góc này sẽ thấy ở góc khác. Nên dùng bút chì 2B.</li>
<li><b>Âm thanh</b>: “ping pong” là đã ghi xong; “ping pong” thêm một tiếng nhỏ là đã ghi, có lưu ý; hai tiếng trầm là có lỗi phải xử lí; ba tiếng “tút” gấp là trùng số báo danh, phải chọn.</li>
<li>Màu <b>xanh</b>: ổn. Màu <b>vàng</b>: có lưu ý. Màu <b>đỏ</b>: phải xử lí, bấm <b>👁 Xem, sửa</b> để xem ảnh phiếu và sửa.</li>
<li>Có máy scan: scan thành ảnh hoặc PDF nhiều trang rồi bấm <b>🖼 Chọn ảnh hoặc PDF</b>.</li>
</ol><h3>⚠️ Các cảnh báo</h3>
<table class="kt"><tr><th>Máy báo</th><th>Cách xử lí</th></tr><tr><td>Trùng số báo danh</td><td>Xem ảnh từng phiếu, sửa lại số của em tô nhầm</td></tr><tr><td>Số báo danh không có trong danh sách</td><td>Sửa số, hoặc bổ sung em đó vào danh sách</td></tr><tr><td>Sai mã đề</td><td>Bấm mã đề đúng ngay dưới camera, hoặc 👁 Xem, sửa → Sửa nhanh mã đề; điểm tính lại ngay</td></tr><tr><td>Bỏ trống, tô 2 đáp án</td><td>Câu đó không có điểm; mở ảnh kiểm tra khi cần</td></tr><tr><td>Tẩy sửa, máy lấy ô đậm hơn</td><td>Học sinh tẩy ô cũ, tô ô mới: máy chọn ô đậm và ghi rõ ô lấy, ô bỏ. Hai ô đậm gần như nhau thì vẫn tính là tô 2 đáp án</td></tr><tr><td>Tô mờ, bị lóa hoặc tẩy chưa sạch</td><td>Mở ảnh xem máy nhận đúng ý học sinh chưa</td></tr><tr><td>Chưa có phiếu</td><td>Em vắng hoặc phiếu chưa quét</td></tr></table><h3>📊 Việc 4. Lấy kết quả</h3>
<ul><li>Quét hết, bấm <b>✕ Xong</b>: mục ⑥ liệt kê <b>các phiếu cần sửa</b> (sai số báo danh, sai mã đề, trùng). Sửa ngay trên điện thoại, bấm <b>💾 Lưu</b>, rồi mới xuất.</li>
<li>Mục ⑥: xếp theo <b>số báo danh</b>, <b>thời gian quét</b>, <b>điểm</b>, <b>lớp</b>, <b>tên</b>; ô <b>Xem</b> lọc riêng bài lỗi số báo danh, lỗi mã đề, tô thiếu, tô 2 đáp án… → <b>⬇ Xuất Excel</b> hoặc <b>📋 PDF bảng điểm</b>: hiện bảng điểm để xem trước; bấm một em để xem phiếu, sửa, <b>💾 Lưu bài này</b>, rồi bấm <b>⬇ Tải PDF</b>.</li>
<li>File Excel có 4 sheet: <b>Điểm</b> (từng phần, tổng trắc nghiệm, ô nhập điểm tự luận, điểm toàn bài tự tính và làm tròn một chữ số thập phân, từng câu, từng ý) và <b>Bài làm từng câu</b> (em trả lời gì, đáp án đúng là gì, đúng hay sai), <b>Thống kê</b> (phổ điểm, biểu đồ; cột điểm toàn bài tự tính khi thầy cô nhập tự luận), <b>Phân tích câu hỏi</b> (đánh giá và gợi ý sửa từng câu).</li>
<li><b>📈 Thống kê, phân tích câu hỏi</b>: <b>độ khó</b> là tỉ lệ làm đúng (nên 30 – 80%); <b>độ phân biệt D</b> là tỉ lệ đúng của nhóm điểm cao trừ nhóm điểm thấp (từ 0,30 là tốt, âm là câu có vấn đề: em giỏi sai mà em yếu đúng). Máy chỉ ra phương án nhiễu không ai chọn và gợi ý cách sửa. Dưới khoảng 30 bài mỗi mã đề thì chỉ nên tham khảo; gợi ý do máy tính từ số liệu, thầy cô quyết định cuối cùng.</li>
<li><b>Đang chấm mà tắt máy, hết pin</b>: mở lại phần mềm bằng đúng trình duyệt đó, bấm nút <b>📝 Chấm tiếp</b> ở cuối màn hình, không cần quét lại mã QR.</li>
<li><b>☁ Đồng bộ</b>: quét bằng điện thoại, bấm Xong là phiếu tự lên máy chủ; máy tính mở cùng bài đó (cùng tài khoản) là thấy và xuất được. Ảnh phiếu chỉ nằm trên máy đã quét.</li>
<li><b>📷 PDF ảnh bài đã chấm</b>: mỗi em một trang là ảnh chụp thật của phiếu, có ô xanh, đỏ, cam và điểm. Xuất trên điện thoại đã quét, vì ảnh chỉ nằm ở máy đó. Câu đúng không đánh dấu; câu sai có dấu <b>đỏ</b>; tô 2 đáp án hoặc bỏ trống có dấu <b>cam</b>.</li>
<li><b>📤 Gửi Zalo, Messenger</b>: xuất trên điện thoại xong, bấm <b>Gửi file PDF</b> rồi chọn Zalo. Không thấy Messenger thì bấm <b>🖼 Gửi dạng ảnh</b> (mỗi lượt tối đa 10 ảnh). Trên máy tính: kéo file từ thư mục Tải xuống thả vào khung chat. Nên mở phần mềm bằng Chrome.</li>
<li><b>Chọn lớp để xuất</b>: tất cả, cả khối, hoặc bấm vài lớp mình dạy.</li>
<li><b>☁ Bài trên máy chủ</b> (mục ①): giáo viên cùng trường xem và tải được bài của người khác, không sửa được.</li>
<li>Lần đầu dùng, nên quét thử 5 – 10 phiếu và so với chấm tay trước khi chấm cả khối.</li>
</ul>`;
