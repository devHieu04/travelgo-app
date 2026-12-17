# UC-01 – Đăng ký / Đăng nhập

- **Tác nhân chính:** Khách / Người dùng
- **Mục tiêu:** Tạo tài khoản hoặc xác thực để truy cập tính năng TravelGo.
- **Trạng thái:** Đề xuất; nhà cung cấp xác thực và chính sách khôi phục TBD
- **Liên quan:** FR-01, US-01, US-02

## Điều kiện trước
- Người dùng đã mở TravelGo.
- Mạng/dịch vụ xác thực sẵn sàng cho xác thực trực tuyến.

## Điểm kích hoạt
Người dùng chọn Đăng ký hoặc Đăng nhập.

## Kịch bản thành công chính
1. Người dùng chọn Đăng ký hoặc Đăng nhập.
2. Hệ thống hiển thị trường bắt buộc hoặc nhà cung cấp danh tính được hỗ trợ.
3. Người dùng gửi thông tin.
4. Hệ thống kiểm tra và xác thực/tạo tài khoản.
5. Hệ thống tạo phiên và tải hồ sơ được cấp quyền.
6. Hệ thống mở trang chủ hoặc tiếp tục thao tác được bảo vệ đã yêu cầu.

## Luồng thay thế / ngoại lệ
- A1: Thiếu dữ liệu/không hợp lệ → hiển thị lỗi và cho phép sửa.
- A2: Xác thực thất bại → hiển thị lỗi an toàn và cho phép thử lại/khôi phục.
- A3: Dịch vụ không khả dụng → giải thích lỗi tạm thời; không tạo trạng thái thành công giả.
- A4: Phiên hết hạn → yêu cầu xác thực và quay lại đích được phép.

## Điều kiện sau
- Thành công: tồn tại phiên đã xác thực.
- Thất bại: không tạo phiên đã xác thực.

## Quy tắc nghiệp vụ / câu hỏi mở
- Chính sách mật khẩu, xác minh, MFA, đăng nhập mạng xã hội và khôi phục chưa chốt.
- Thông báo lỗi không được tiết lộ thông tin tài khoản nhạy cảm trừ khi được duyệt.

## Tiêu chí chấp nhận
- Xác thực hợp lệ mở được tính năng được bảo vệ.
- Dữ liệu không hợp lệ bị từ chối với hướng dẫn sửa rõ ràng.
- API được bảo vệ kiểm tra quyền độc lập với giao diện client.
