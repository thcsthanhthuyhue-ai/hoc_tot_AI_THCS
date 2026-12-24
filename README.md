# Học tốt AI THCS

Phần mềm hỗ trợ học, luyện tập, kiểm tra Trí tuệ nhân tạo lớp 6 – 9 và tổ chức Rung chuông vàng bằng thẻ tương tác.

Địa chỉ: https://thcsthanhthuyhue-ai.github.io/hoc_tot_AI_THCS/

- **Nhóm tác giả:** Phạm Văn Giáp, Nguyễn Văn Cần, Lê Thị Lệ Mỹ
- **Những người tham gia:** Phan Văn Hậu, Võ Khôi Nguyên
- **Đơn vị:** Trường THCS Thanh Thủy – Thành phố Huế

## Trang chủ

| Khu | Mục |
|---|---|
| 🎒 Học sinh | Khám phá AI (sơ đồ tư duy), Luyện tập (8 dạng), Kiểm tra (thang điểm 10, chống gian lận), Song ngữ |
| 🔔 Rung chuông vàng | Đến 300 học sinh, 1 – 4 điện thoại quét cùng lúc |
| 👩‍🏫 Giáo viên | Kiểm tra bằng thẻ, Điện thoại quét thẻ, Lớp học tương tác, In thẻ, Đề của giáo viên, Kết quả |
| 🔐 Quản trị | Duyệt tài khoản, Danh sách học sinh, Cài đặt, Hướng dẫn |

Lượt truy cập bắt đầu từ 12.243.

## Nội dung

- 48 bài (4 khối × 12 bài), theo bộ sách *Giáo dục Trí tuệ nhân tạo (Nội dung cốt lõi)* lớp 6, 7, 8, 9 (NXB Đại học Huế, 2026).
- 528 câu soạn trực tiếp theo sách (336 nhiều lựa chọn, 96 đúng sai, 96 trả lời ngắn). `boSungBai` trong `js/khoi.js` tạo thêm câu từ sơ đồ tư duy, bài ghép cột, phân loại, sắp xếp của chính bài đó để mỗi bài đủ 23 câu (12 – 5 – 6). Tổng 1104 câu, cùng 240 bài luyện tập dạng khác.
- Rung chuông vàng chỉ dùng câu soạn trực tiếp, xếp Biết → Hiểu → Vận dụng.
- Quản trị kiểm duyệt đề bằng nút **🔒 Kết xuất đề** ở cuối trang Luyện tập, Kiểm tra (cần mật khẩu quản trị).

## Nhiều điện thoại quét cùng lúc (`js/nhieu-may.js`)

Mỗi phiên là một tài liệu Firestore `live/AI_…`. Máy tính ghi trạng thái (`st`) và danh sách (`ds`). Mỗi điện thoại nhận một ô `d1` … `d4` và chỉ ghi vào ô của mình nên không đè dữ liệu của nhau. Máy tính đọc khoảng mỗi giây và gộp. Đáp án đúng không được gửi xuống điện thoại.

## Tài khoản demo cho ban giám khảo (`js/ban-demo.js`)

Mở địa chỉ phần mềm thêm `#giamkhao`, hoặc bấm nút *Ban giám khảo* ở cuối trang chủ. Demo có đủ quyền Học sinh, Giáo viên, Quản trị trên dữ liệu mẫu lưu trong trình duyệt; không đọc, không ghi máy chủ thật. Mật khẩu do nhóm tác giả cung cấp, kho này chỉ lưu mã băm.

## Firebase

`js/cau-hinh.js` đang dùng chung dự án Firebase với *Phòng học đa năng KHTN 6* (cùng tài khoản giáo viên, trường, danh sách lớp). Dữ liệu của phần mềm này có trường `app = "ai"`; lượt truy cập ở `stats/ai_visits`, cài đặt ở `config/ai_settings`. Muốn tách riêng: tạo dự án Firebase mới, dán `firestore.rules`, thay `apiKey`, `projectId`, `super` trong `js/cau-hinh.js`.

## Cấu trúc

```
lop6 … lop9/          du-lieu.js, bai-1-6.js, bai-7-12.js, xong.js
js/khoi.js            khai báo khối, sơ đồ tư duy, sinh câu bổ sung
js/trang-chu.js       trang chủ, các trang học sinh, kết xuất đề
js/the-tuong-tac.js   kiểm tra bằng thẻ, Rung chuông vàng
js/nhieu-may.js       2 – 4 điện thoại quét, bảng đã quét / chưa quét
js/lop-tuong-tac.js   nhận dạng thẻ, lớp học tương tác, kết nối Firestore
js/thanh-pho.js       tài khoản giáo viên, quản trị
```

Sửa câu hỏi: trong khối `BAI({ … })`, phương án **đầu tiên** của `MC(...)` là đáp án đúng. Sau khi sửa, tăng số `V` trong `index.html`.

## Bảo mật

- Không ghi mật khẩu vào kho này. Mật khẩu vòng ngoài chỉ lưu dạng mã băm (hằng `OUTER` trong `js/tai-khoan.js`).
- Câu hỏi và đáp án có sẵn nằm trong mã nguồn công khai. Với bài kiểm tra lấy điểm quan trọng, nên dùng **Đề của giáo viên**.
- Không đưa danh sách học sinh lên kho công khai.
