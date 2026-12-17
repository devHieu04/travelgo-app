# Luồng xác thực

**Trạng thái:** Đề xuất; nhà cung cấp xác thực và chính sách khôi phục tài khoản chưa chốt.

```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Mở ứng dụng]
 B --> C{Chọn thao tác}
 C -->|Đăng ký| D[Nhập thông tin đăng ký]
 C -->|Đăng nhập| E[Nhập thông tin / phương thức đăng nhập được hỗ trợ]
 D --> F[Kiểm tra dữ liệu]
 F --> G{Hợp lệ?}
 G -->|Không| H[Hiển thị lỗi kiểm tra] --> D
 G -->|Có| I[Tạo tài khoản qua dịch vụ xác thực]
 E --> J[Xác thực]
 I --> K{Thành công?}
 J --> K
 K -->|Không| L[Hiển thị lỗi an toàn và thử lại/khôi phục] --> C
 K -->|Có| M[Tạo phiên và tải hồ sơ được cấp quyền]
 M --> N[Mở trang chủ / quay lại nơi người dùng yêu cầu]
 N --> Z([Kết thúc])
```

Các trường hợp thay thế: tài khoản chưa xác minh, phiên hết hạn, giới hạn tần suất, dịch vụ xác thực không khả dụng, đặt lại mật khẩu hoặc đăng nhập qua nhà cung cấp—đều cần chính sách rõ ràng. Không tiết lộ tài khoản riêng tư có tồn tại hay không trừ khi chính sách cho phép.
