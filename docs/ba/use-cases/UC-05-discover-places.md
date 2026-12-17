# UC-05 – Khám phá địa điểm

- **Tác nhân chính:** Khách / Người dùng
- **Mục tiêu:** Tìm điểm đến và địa điểm phù hợp.
- **Liên quan:** FR-02, FR-09, US-03

## Điều kiện trước
- Tính năng khám phá/tìm kiếm khả dụng; nội dung công khai có thể xem mà không cần xác thực.

## Điểm kích hoạt
Người dùng mở Khám phá hoặc gửi yêu cầu tìm kiếm.

## Kịch bản thành công chính
1. Người dùng nhập điểm đến, từ khóa hoặc danh mục.
2. Hệ thống lấy kết quả và bộ lọc được hỗ trợ.
3. Hệ thống hiển thị kết quả kèm nguồn/thông tin cập nhật khi có.
4. Người dùng mở một kết quả.
5. Hệ thống hiển thị chi tiết địa điểm và bản đồ/thông tin sẵn có.
6. Người dùng quay lại, thay đổi truy vấn hoặc bắt đầu thao tác chuyến đi được phép.

## Luồng thay thế / ngoại lệ
- A1: Không có kết quả → hiển thị trạng thái trống và cho phép đổi truy vấn.
- A2: Nhà cung cấp hết thời gian chờ → hiển thị trạng thái thử lại/dự phòng.
- A3: Dữ liệu cũ/không chắc chắn → ghi rõ thời điểm cập nhật; không khẳng định tình trạng hiện tại.
- A4: Thao tác được bảo vệ yêu cầu tài khoản → đề nghị đăng nhập và tiếp tục nếu hỗ trợ.

## Điều kiện sau
Người dùng có thể xem thông tin địa điểm công khai; không thay đổi chuyến đi nếu chưa có thao tác xác nhận rõ ràng.
