/* =====================================================================
   CẤU HÌNH PHẦN MỀM "HỌC TỐT AI THCS" – quản trị viên sửa trực tiếp trên GitHub
   (bấm biểu tượng ✏️ "Edit this file" → sửa → Commit changes).
   - backend: 'local' (chỉ máy này) | 'firebase' (gom kết quả, nhiều điện thoại quét cùng lúc, đếm lượt truy cập toàn hệ thống) | 'sheets'
   - fb: cấu hình Firebase (apiKey, projectId, email quản trị tổng) – đang DÙNG CHUNG dự án
     Firebase với Phòng học đa năng KHTN 6 (cùng tài khoản giáo viên, trường, danh sách lớp); dữ liệu của phần mềm
     này được đánh dấu app = 'ai'. apiKey của ứng dụng web Firebase là mã công khai, không phải mật khẩu
   - settings: testMinutes (phút làm bài kiểm tra), practiceMinutes, graceSec (số giây được rời
     màn hình trước khi bị thu bài), fullscreen, showAnswers, source
   - pubUrl: địa chỉ trang web sau khi đăng GitHub Pages (dùng cho mã QR mở máy quét trên điện thoại)
   ===================================================================== */
window.APP_CFG = {
  "backend": "firebase",
  "sheetUrl": "",
  "fb": {
    "apiKey": "AIzaSyDlqS0xIrho6yMHujr622qYtLtdEmT2wLE",
    "projectId": "khtn6-99d16",
    "super": "cannv1974@gmail.com"
  },
  "settings": {
    "testMinutes": 30,
    "showAnswers": false,
    "graceSec": 6,
    "fullscreen": true,
    "practiceMinutes": 45,
    "source": "both"
  },
  "pubUrl": "https://thcsthanhthuyhue-ai.github.io/hoc_tot_AI_THCS/"
};

/* Đề do giáo viên soạn (null = không có) và danh sách học sinh nhúng sẵn */
window.GV_BANK_EMB = null;
window.ROSTER_EMB = [];
