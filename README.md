# Học tốt AI THCS

**Đề tài:** Tạo thẻ tương tác và câu hỏi để hỗ trợ học trí tuệ nhân tạo cấp THCS

- **Nhóm tác giả:** Võ Khôi Nguyên (lớp 9/7), Phan Văn Hậu (lớp 9/12)
- **Bảo trợ khoa học:** ThS. Nguyễn Văn Cần
- **Đơn vị:** Trường THCS Thanh Thủy – Thành phố Huế

Phần mềm là trang web tĩnh (HTML, CSS, JavaScript), chạy trên GitHub Pages, máy tính hoặc điện thoại. Tông màu chủ đạo: hồng.

## Trang chủ – 8 mục

| Mục | Nội dung |
|---|---|
| 🧭 Khám phá AI | Lớp 6, 7, 8, 9 – mỗi khối 13 bài, tóm tắt bằng sơ đồ tư duy, hình minh hoạ, ghi nhớ; in sơ đồ |
| 📝 Ôn tập | Theo khối/bài; 8 dạng: nhiều lựa chọn, đúng sai, trả lời ngắn, ghép cột, điền khuyết, chọn nhiều đáp án, sắp xếp (kéo thả), phân loại (kéo thả); có lời giải, được dùng tài liệu |
| 🧪 Kiểm tra | Theo khối/bài; chống gian lận như Phòng học đa năng KHTN 6; kiểm tra bằng thẻ tương tác |
| 🔔 Rung chuông vàng | Hết giờ → học sinh giơ thẻ → quét → 🔒 khoá thẻ (đáp án vẫn ẩn) → 👁 hiện đáp án; 15/20/25/30 câu; đồng hồ 15/20/25/30 giây cho từng câu hoặc nhóm câu, có âm thanh; nhập danh sách thí sinh; quản lí thí sinh ra – vào; thẻ bị loại không được nhận |
| 🌐 Song ngữ | Việt – Anh (– Pháp); ôn tập bằng tiếng Anh; từ điển thuật ngữ AI; phần tiếng Anh trong đề theo số điểm hoặc số câu |
| ❓ Hướng dẫn | `huong-dan.html`, 9 mục |
| 🔐 Admin | 2 lớp mật khẩu (vòng ngoài chỉ xem/tải; cao cấp đăng kí bằng email, quản trị phê duyệt); ghi nhớ đăng nhập 30 ngày; 🏫 danh sách trường (tải Excel/dán, thêm trường khác, xuất `js/danh-sach-truong.js`) |
| 👁 Lượt truy cập | Bắt đầu từ 3.143 lượt |

## Số liệu nội dung

- 52 bài (4 khối × 13 bài). Mỗi bài có đủ đề 23 câu theo CV 7991 (12 nhiều lựa chọn, 5 đúng sai, 6 trả lời ngắn): tổng 1196 câu, trong đó 364 câu soạn tay và 832 câu sinh tự động, cố định từ sơ đồ tư duy và bài ghép cột, sắp xếp, phân loại của chính bài đó (`boSungBai` trong `js/khoi.js`). Thêm 260 câu ôn tập dạng khác.
- Khoảng 45% câu có hình (sơ đồ tư duy bị che nhánh, sơ đồ quy trình, biểu đồ, bảng, khối lệnh Scratch…).
- Ôn tập và kiểm tra mỗi bài, mỗi khối: đúng 23 câu. Ôn tập có ô tích để làm thêm 5 dạng kéo thả, ghép cột….
- 312 câu có bản tiếng Anh (nhiều lựa chọn và trả lời ngắn).
- Thẻ tương tác: 3000 mã; thẻ 1 – 1000 dùng chung với Phòng học đa năng KHTN 6.

## Cấu trúc

```
index.html            trang chính        huong-dan.html   hướng dẫn
lop6/du-lieu.js       13 bài lớp 6 (sơ đồ tư duy + câu hỏi)
lop7|lop8|lop9/       du-lieu.js, bai-1-4.js, bai-5-8.js, bai-9-13.js, xong.js
lop6/rung-chuong-vang.js   bộ 20 câu Rung chuông vàng có sẵn
js/khoi.js            khai báo khối, vẽ sơ đồ tư duy
js/trang-chu.js       trang chủ 8 mục, Khám phá, Ôn tập, Kiểm tra, RCV, Song ngữ
js/tai-khoan.js       hai lớp mật khẩu, tài khoản giáo viên
js/the-tuong-tac.js   thẻ tương tác, Rung chuông vàng, kiểm tra bằng thẻ
js/hinh-ai.js         hình vẽ SVG cho câu hỏi
```

## Sửa câu hỏi

Mỗi bài là một khối `BAI({ … })`. Câu nhiều lựa chọn: `MC('B', ['Câu hỏi', 'Question'], [['Đúng', 'Right'], ['Sai', 'Wrong'], …], ['Lời giải', 'Explanation'], hình?)` – phương án **đầu tiên** là đáp án đúng. Sơ đồ tư duy: `tt: ['Chủ đề', [['Nhánh', 'ý', 'ý'], …]]`.

## Bảo mật – lưu ý quan trọng

- Mật khẩu vòng ngoài được lưu dưới dạng **mã băm PBKDF2-SHA256 (310 000 vòng, có muối)**, không có mật khẩu gốc trong mã nguồn. Tuy vậy mật khẩu `112233@@` ngắn và dễ đoán; trên kho GitHub công khai, người có kĩ thuật có thể thử đoán. Nên đổi mật khẩu mạnh hơn: tạo mã băm mới và thay hằng `OUTER` trong `js/tai-khoan.js`.
- Ở chế độ **một máy**, tài khoản cao cấp và phê duyệt chỉ có trên thiết bị đó. Để nhiều giáo viên, nhiều trường dùng chung và tách dữ liệu thật sự, bật **Firebase – chế độ thành phố** (quy tắc máy chủ không cho tự duyệt tài khoản).
- Không đưa danh sách học sinh có thông tin cá nhân lên kho công khai.

© 2026 Võ Khôi Nguyên & Phan Văn Hậu – Trường THCS Thanh Thủy, Huế.
