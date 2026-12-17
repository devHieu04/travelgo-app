# UC-02 – Tạo chuyến đi

- **Tác nhân chính:** Người tổ chức
- **Mục tiêu:** Tạo không gian làm việc chung cho chuyến đi.
- **Trạng thái:** Đề xuất; chính sách vòng đời chuyến chưa chốt
- **Liên quan:** FR-03, FR-04, US-04, US-05

## Điều kiện trước
- Người dùng đã xác thực.
- Người dùng có quyền tạo chuyến đi.

## Điểm kích hoạt
Người dùng chọn Tạo chuyến đi.

## Kịch bản thành công chính
1. Hệ thống hiển thị biểu mẫu tạo chuyến.
2. Người tổ chức nhập tiêu đề, điểm đến, ngày bắt đầu/kết thúc và ngân sách dự kiến tùy chọn.
3. Hệ thống kiểm tra trường bắt buộc và khoảng ngày.
4. Người tổ chức gửi biểu mẫu.
5. Hệ thống tạo chuyến và gán vai trò Người tổ chức cho người tạo.
6. Hệ thống mở không gian chuyến và xác nhận thành công.

## Luồng thay thế / ngoại lệ
- A1: Thiếu/không hợp lệ → hiển thị lỗi và giữ lại dữ liệu biểu mẫu an toàn.
- A2: Ngày kết thúc trước ngày bắt đầu → chặn gửi.
- A3: Yêu cầu lỗi hoặc hết thời gian chờ → hiển thị thất bại; thử lại không tạo chuyến trùng.
- A4: Người dùng không có quyền → từ chối và ghi log khi phù hợp.

## Điều kiện sau
- Thành công: chuyến tồn tại và người tạo có quyền Người tổ chức.
- Thất bại: không có chuyến một phần được hiển thị như đã tạo thành công.

## Câu hỏi mở
Trường bắt buộc, quyền riêng tư mặc định, tiền tệ, trạng thái chuyến, xóa/lưu trữ và chuyển quyền sở hữu cần PO quyết định.
