/* =====================================================================
   BỘ CÂU HỎI RUNG CHUÔNG VÀNG – TRÍ TUỆ NHÂN TẠO LỚP 6 (20 câu nhiều lựa chọn, khó dần)
   Viết như ngân hàng câu hỏi: MC(mức, 'câu hỏi', ['ĐÚNG', 'sai', 'sai', 'sai'], 'lời giải', hình?)
   Phần mềm tự trộn thứ tự A–B–C–D mỗi lần tổ chức (có thể tắt trộn khi tạo cuộc thi).
   Thêm bộ mới: sao chép một khối { ten: …, cau: [ … ] } và đặt tên khác.
   ===================================================================== */
window.RCV_BO = window.RCV_BO || [];
window.RCV_BO.push({
  ten: 'Rung chuông vàng – Trí tuệ nhân tạo lớp 6 (20 câu)',
  cau: [
    MC('B', 'AI là viết tắt của cụm từ tiếng Anh nào?', ['Artificial Intelligence (Trí tuệ nhân tạo)', 'Automatic Internet', 'Advanced Information', 'Animal Intelligence'], 'AI = Artificial Intelligence.'),
    MC('B', 'Trí tuệ nhân tạo do ai tạo ra?', ['Con người thiết kế, lập trình, huấn luyện', 'Máy tính tự sinh ra', 'Internet tự tạo ra', 'Rô-bốt tự phát minh'], 'AI không tự sinh ra.'),
    MC('B', 'Thiết bị nào trong hình có ứng dụng AI?', ['(3) Loa thông minh trả lời câu hỏi', '(1) Máy tính bỏ túi', '(2) Đồng hồ cơ', '(4) Đèn bật bằng công tắc'], 'Loa thông minh nhận dạng giọng nói và trả lời.', { k: 'ai_tb', e: [['🧮', 'Máy tính bỏ túi'], ['⏰', 'Đồng hồ cơ'], ['🔊', 'Loa thông minh'], ['💡', 'Đèn công tắc']] }),
    MC('B', 'Hai thành phần chính để huấn luyện AI là', ['Dữ liệu và thuật toán', 'Loa và micro', 'Điện và nước', 'Màn hình và chuột'], 'Dữ liệu là ví dụ; thuật toán là phương pháp học.'),
    MC('B', 'Ô bị che (số 2) trong quy trình của trợ lí ảo là', ['Chuyển giọng nói thành văn bản', 'Tắt máy', 'Chụp ảnh người dùng', 'In câu trả lời ra giấy'], 'Nghe → chuyển thành chữ → hiểu → tìm/tạo trả lời → trả lời.', { k: 'ai_flow', s: ['Nhận câu hỏi bằng giọng nói', 'Chuyển giọng nói thành văn bản', 'Xử lí để hiểu yêu cầu', 'Tìm/tạo câu trả lời', 'Đưa câu trả lời'], an: 2 }),
    MC('B', 'Khi dùng AI, ai là người quyết định cuối cùng và chịu trách nhiệm?', ['Con người', 'Công cụ AI', 'Chiếc điện thoại', 'Mạng Internet'], 'AI chỉ là công cụ hỗ trợ.'),
    MC('H', 'Chatbot trả lời như hình. Theo SGK Toán 6, số nguyên tố nhỏ nhất là', ['2', '1', '0', '3'], 'Số nguyên tố là số tự nhiên lớn hơn 1 ⇒ nhỏ nhất là 2. AI có thể sai!', { k: 'ai_chat', q: 'Số nguyên tố nhỏ nhất là số nào?', a: 'Số nguyên tố nhỏ nhất là 1.' }),
    MC('B', 'Ảnh của em bị ghép chữ trêu chọc trong nhóm lớp. Việc ĐẦU TIÊN em làm là', ['DỪNG: không trả lời, không chia sẻ thêm', 'Đăng ảnh trả đũa', 'Tranh cãi công khai', 'Tự đi điều tra'], 'DỪNG – BÁO – GIỮ – CHẶN.'),
    MC('B', 'Tổng đài quốc gia bảo vệ trẻ em có số', ['111', '113', '114', '115'], '111: tư vấn, hỗ trợ trẻ em (miễn phí, 24/7).'),
    MC('H', 'Bức ảnh nhóm có những chi tiết nào giúp nhận ra người?', ['Cả 4 chi tiết đánh số: khuôn mặt, tên trường, phù hiệu lớp, biển số xe', 'Chỉ khuôn mặt', 'Chỉ tên trường', 'Không có chi tiết nào'], 'Nhiều mẩu dữ liệu ghép lại có thể nhận ra một người.', { k: 'ai_photo' }),
    MC('H', 'Quyền riêng tư là quyền', ['giữ riêng thông tin, hình ảnh của mình và tự quyết định ai được biết, được dùng', 'xem điện thoại của bạn bè', 'đăng ảnh người khác tuỳ ý', 'dùng mạng miễn phí'], 'Được biết – được kiểm soát – được quyết định.'),
    MC('H', 'Việc nào KHÔNG nên nhờ AI?', ['Làm hộ bài tập về nhà rồi chép nộp', 'Luyện phát âm tiếng Anh', 'Tìm đường đến nơi lần đầu tới', 'Chỉ lỗi chính tả bài em tự viết'], 'Mất cơ hội luyện tập, bài sai không phát hiện, thầy cô hiểu sai khả năng của em.'),
    MC('H', 'Muốn chọn một phương án bằng thẻ tương tác (hình), em xoay thẻ để chữ cái của phương án đó nằm ở', ['Phía trên của thẻ', 'Phía dưới của thẻ', 'Bên trái của thẻ', 'Bên phải của thẻ'], 'Chữ ở phía trên là đáp án em chọn (thẻ trong hình đang chọn C).', { k: 'ai_card', so: 99, len: 'C' }),
    MC('H', 'Quy trình học máy: Thu thập dữ liệu → ? → Thử nghiệm mô hình. Bước còn thiếu là', ['Huấn luyện mô hình', 'Mua máy tính', 'Xoá dữ liệu', 'Tắt camera'], 'Ba bước của học máy.'),
    MC('H', 'Theo biểu đồ, thời gian xem video ngày 7 gấp mấy lần ngày 1?', ['3 lần', '2 lần', '4 lần', '90 lần'], '90 : 30 = 3. Tính năng gợi ý dễ kéo dài thời gian xem.', { k: 'ai_bar', t: 'Thời gian xem video (phút)', u: 'phút', l: ['N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7'], v: [30, 35, 45, 50, 60, 75, 90] }),
    MC('H', 'Việc nào con người làm phù hợp hơn AI?', ['An ủi một người bạn đang buồn', 'Kiểm tra chính tả bản tin 8 trang', 'Dịch nhanh thực đơn tiếng Anh', 'Đếm 180 phiếu bình chọn'], 'AI không có trải nghiệm cảm xúc thật.'),
    MC('V', 'Mô hình nhận nhầm táo xanh thành cam (hình). Nguyên nhân hợp lí nhất là', ['Dữ liệu huấn luyện chỉ có táo đỏ', 'Ảnh quá đẹp', 'Máy tính quá mới', 'Quả táo quá nhỏ'], 'Dữ liệu thiếu, thiên lệch ⇒ dự đoán sai; cần bổ sung dữ liệu đa dạng.', { k: 'ai_conf', vat: '🍏', l: ['Táo', 'Chuối', 'Cam'], v: [35, 5, 60], cap: 'Ảnh mới: táo xanh' }),
    MC('V', 'Câu hỏi nào kiểm tra QUYỀN KIỂM SOÁT của em với một ứng dụng AI?', ['Em có thể tắt tính năng hoặc xoá dữ liệu không?', 'Ứng dụng có màu gì?', 'Ứng dụng có bao nhiêu người dùng?', 'Ứng dụng có nhạc nền không?'], 'Quyền kiểm soát: từ chối, tắt, xoá.'),
    MC('V', 'Bà nhận cuộc gọi giọng giống hệt cháu, xin chuyển tiền gấp. Bà nên', ['Không chuyển, gọi lại số quen của người thân, báo người lớn', 'Chuyển tiền ngay', 'Đọc mã OTP cho người gọi', 'Gửi ảnh căn cước cho người gọi'], 'Kẻ xấu có thể dùng AI giả giọng nói để lừa đảo.'),
    MC('V', 'Năm 2016, chương trình AI AlphaGo đã gây chú ý khi', ['đánh bại kì thủ cờ vây Lee Sedol', 'lái xe vòng quanh thế giới', 'viết xong một bộ từ điển', 'lên Mặt Trăng'], 'Một mốc trong lược sử AI (SGK Trí tuệ nhân tạo 6, Bài 1).')
  ]
});
