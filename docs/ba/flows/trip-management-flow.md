# Luồng quản lý chuyến đi

```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Người tổ chức đăng nhập]
 B --> C[Chọn Tạo chuyến đi]
 C --> D[Nhập tên chuyến, điểm đến, ngày đi và ngân sách tùy chọn]
 D --> E{Thông tin và khoảng ngày hợp lệ?}
 E -->|Không| F[Hiển thị lỗi trường dữ liệu] --> D
 E -->|Có| G[Tạo chuyến và gán vai trò Người tổ chức]
 G --> H[Mở không gian quản lý chuyến]
 H --> I[Sửa thông tin / mời thành viên / lưu trữ]
 I --> J{Thao tác có quyền và hợp lệ?}
 J -->|Không| K[Từ chối và giải thích] --> H
 J -->|Có| L[Lưu thay đổi và ghi nhật ký nếu áp dụng]
 L --> M[Hiển thị chuyến đã cập nhật và thông báo người liên quan nếu bật]
 M --> H
```

Hành vi xóa/lưu trữ, chuyển quyền sở hữu và trạng thái vòng đời chuyến cần PO quyết định.
