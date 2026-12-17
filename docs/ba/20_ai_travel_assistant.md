# Yêu cầu trợ lý du lịch AI

## Phạm vi
Định hướng trợ lý AI đầy đủ: lập kế hoạch chuyến đi, tạo lịch trình, gợi ý địa điểm/ẩm thực, phân tích ngân sách, hỏi đáp theo ngữ cảnh, phương án tuyến đường và lựa chọn thay thế theo thời tiết khi có tích hợp đáng tin.

## Chế độ
- MVP: tạo bản nháp lịch trình có thể chỉnh sửa từ điểm đến, ngày, ngân sách, sở thích, quy mô nhóm và ràng buộc.
- Giai đoạn 3: trợ lý hội thoại theo ngữ cảnh chuyến; tối ưu tuyến/ngân sách; gợi ý thay thế; tóm tắt chuyến và trả lời câu hỏi.

## User Story
- Người tổ chức yêu cầu AI tạo lịch trình từng ngày trong ngân sách.
- Khách du lịch hỏi lý do đề xuất và xem nguồn.
- Người dùng yêu cầu hoạt động trong nhà thay thế khi thời tiết đổi, nếu có dữ liệu dự báo.
- Người dùng tạo lại/chỉnh từng phần mà không mất nội dung đã chấp nhận.
- Người dùng từ chối gợi ý AI và giữ kế hoạch ban đầu.

## Tiêu chí chấp nhận
- Đầu vào được kiểm tra; người dùng kiểm soát sở thích/ràng buộc.
- Đầu ra theo schema và gắn nhãn bản nháp AI.
- Gợi ý dẫn nguồn provider/record khi có; nguồn thiếu ghi chưa xác minh.
- AI không bịa giá, giờ mở cửa, tồn chỗ, điều kiện tuyến đường hoặc trạng thái booking hiện tại.
- Người dùng xác nhận rõ trước khi ghi lịch trình hoặc bắt đầu booking/payment.
- Prompt injection từ mô tả/review địa điểm được coi là nội dung không đáng tin.
- Quota, timeout, output sai định dạng và lỗi provider có phương án dự phòng an toàn.
- Giảm thiểu dữ liệu cá nhân; lưu giữ/cài đặt huấn luyện của provider cần rà soát.

## Quy tắc nghiệp vụ
- AI tư vấn, không quyết định an toàn, thanh toán hay đặt chỗ.
- Không tự đặt, trả tiền, chia sẻ vị trí hoặc lộ dữ liệu thành viên khác dựa trên đầu ra AI.
- Tối ưu tuyến tôn trọng ràng buộc và dữ liệu; ước lượng khoảng cách/thời gian chỉ là ước lượng trừ khi provider tuyến trực tiếp cung cấp.
- Gợi ý nêu độ không chắc chắn và cho phép ghi đè thủ công.

## Câu hỏi mở
Provider/model AI; ngân sách; context window; ngôn ngữ; lưu dữ liệu; nguồn grounding; model ảnh; chính sách an toàn; bộ đánh giá và ngưỡng chất lượng.
