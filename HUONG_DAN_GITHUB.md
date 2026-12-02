# Đưa phần mềm lên GitHub Pages

Chỉ cần một trình duyệt và một tài khoản GitHub, không phải cài thêm gì.

Ví dụ dưới đây dùng tài khoản `thcsthanhthuyhue-ai`, giống như *Phòng học đa năng KHTN 6*.

## 1. Tạo kho (repository)

1. Đăng nhập https://github.com và bấm **+** → **New repository**.
2. Đặt **Repository name**, ví dụ `hoc-tot-ai-thcs`.
3. Chọn **Public**, vì GitHub Pages miễn phí yêu cầu kho công khai.
4. Bấm **Create repository**.

## 2. Tải các tệp lên

1. Giải nén tệp `hoc-tot-ai-thcs.zip` ra máy tính.
2. Trong kho vừa tạo, bấm **uploading an existing file** (hoặc **Add file → Upload files**).
3. Mở thư mục đã giải nén, chọn **toàn bộ nội dung bên trong** (index.html, huong-dan.html, các thư mục css, js, lib, lop6 và các tệp còn lại) rồi kéo thả vào trang GitHub.
   - Không kéo cả thư mục cha. `index.html` phải nằm ngay ở gốc kho.
   - Tệp `.nojekyll` bị ẩn trên một số máy. Nếu không thấy, bấm **Add file → Create new file**, đặt tên `.nojekyll`, để trống nội dung rồi bấm Commit.
4. Bấm **Commit changes**.

## 3. Bật GitHub Pages

1. Vào **Settings** → **Pages**.
2. Ở **Source**, chọn **Deploy from a branch**.
3. Ở **Branch**, chọn `main` và thư mục `/ (root)`, rồi bấm **Save**.
4. Chờ 1 – 2 phút rồi tải lại trang. Địa chỉ phần mềm sẽ hiện ra, ví dụ:
   `https://thcsthanhthuyhue-ai.github.io/hoc-tot-ai-thcs/`

## 4. Sau khi có địa chỉ

- Mở địa chỉ trên điện thoại bằng Chrome hoặc Safari. Camera chỉ hoạt động khi trang chạy qua **https**, nên phải dùng địa chỉ GitHub Pages, không mở tệp trực tiếp.
- Bấm **Thêm vào màn hình chính** để dùng như một ứng dụng.
- Có thể ghi địa chỉ vào `js/cau-hinh.js`, mục `pubUrl: "..."`. Khi đó mã QR “📱 Mở trên điện thoại” luôn trỏ đúng địa chỉ này.

## 5. Cập nhật về sau

1. Mở tệp trên GitHub, bấm ✏️ để sửa (hoặc tải tệp mới lên đè tệp cũ), rồi **Commit**.
2. Mở `index.html` và tăng số phiên bản ở dòng `const V = '?v=…'`, ví dụ `20261203h2` → `20261203h3`, để máy học sinh tải bản mới thay vì dùng bản cũ trong bộ nhớ đệm.

## 6. Lưu kết quả chung (tuỳ chọn)

Mặc định, kết quả lưu **trên máy đang dùng**, đủ cho một giáo viên cầm một điện thoại chấm thẻ.

Nếu muốn nhiều máy cùng gửi kết quả về một nơi, xem hướng dẫn kết nối Firebase của dự án *Phòng học đa năng KHTN 6*. Cách làm giống hệt: điền cấu hình vào `js/cau-hinh.js` và dùng tệp `firestore.rules` có sẵn.
