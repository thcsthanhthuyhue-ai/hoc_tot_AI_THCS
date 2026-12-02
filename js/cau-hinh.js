/* =====================================================================
   CẤU HÌNH PHẦN MỀM "HỌC TỐT AI THCS" – quản trị viên sửa trực tiếp trên GitHub
   (bấm biểu tượng ✏️ "Edit this file" → sửa → Commit changes).
   - backend: 'local' (chỉ máy này) | 'firebase' (gom kết quả, đếm lượt truy cập toàn hệ thống) | 'sheets'
   - fb: cấu hình Firebase (apiKey, projectId, email quản trị tổng) – điền khi dùng Firebase
   - settings: testMinutes (phút làm bài kiểm tra), practiceMinutes, graceSec (số giây được rời
     màn hình trước khi bị thu bài), fullscreen, showAnswers, source
   - pubUrl: địa chỉ trang web sau khi đăng GitHub Pages (dùng cho mã QR mở máy quét trên điện thoại)
   ===================================================================== */
window.APP_CFG = {
  "backend": "local",
  "sheetUrl": "",
  "fb": {
    "apiKey": "",
    "projectId": "",
    "super": ""
  },
  "settings": {
    "testMinutes": 30,
    "showAnswers": true,
    "graceSec": 6,
    "fullscreen": true,
    "practiceMinutes": 45,
    "source": "both"
  },
  "pubUrl": ""
};

/* Đề do giáo viên soạn (null = không có) và danh sách học sinh nhúng sẵn */
window.GV_BANK_EMB = null;
window.ROSTER_EMB = [];
