# UC-07 – Lập kế hoạch chuyến đi bằng AI

- **Tác nhân chính:** Người dùng / Người tổ chức
- **Tác nhân hỗ trợ:** Tác nhân AI
- **Mục tiêu:** Nhận bản nháp lịch trình có thể chỉnh sửa dựa trên ràng buộc và sở thích.
- **Liên quan:** FR-11, US-11

## Điều kiện trước
- Người dùng đã xác thực nếu cần ngữ cảnh chuyến hoặc lưu kết quả.
- Dịch vụ AI được bật và được phép truy cập dữ liệu.

## Điểm kích hoạt
Người dùng yêu cầu AI lập kế hoạch.

## Kịch bản thành công chính
1. Người dùng nhập điểm đến, ngày đi, quy mô nhóm, ngân sách và sở thích.
2. Hệ thống kiểm tra đầu vào và quyền truy cập chuyến.
3. AI tạo bản nháp kèm nguồn dữ liệu sẵn có và mức độ không chắc chắn.
4. Hệ thống hiển thị bản nháp và cảnh báo.
5. Người dùng xem, chỉnh sửa, tạo lại hoặc từ chối.
6. Người dùng xác nhận lưu một cách rõ ràng.
7. Hệ thống lưu các mục đã chọn vào lịch trình và ngăn tạo trùng ngoài ý muốn.

## Luồng thay thế / ngoại lệ
- A1: Đầu vào sai/thiếu → yêu cầu bổ sung thông tin.
- A2: Hết thời gian chờ/hạn mức/lỗi dịch vụ → hiển thị lỗi và cho phép lập kế hoạch thủ công.
- A3: Gợi ý không hỗ trợ hoặc chưa xác minh → đánh dấu không chắc chắn; người dùng có thể loại bỏ.
- A4: Lưu bị từ chối/xung đột → không khẳng định đã lưu; cho phép rà soát/thử lại.

## Điều kiện sau
- Thành công: bản nháp được người dùng duyệt đã lưu.
- Thất bại/từ chối: không ghi nội dung AI chưa được chấp thuận vào chuyến.

## Nguyên tắc an toàn
AI không được tự đặt chỗ, thanh toán, chia sẻ dữ liệu nhạy cảm hoặc sửa chuyến đi khi chưa có xác nhận của người dùng.
