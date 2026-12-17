# Luồng quản lý quỹ nhóm

**Đề xuất nền tảng:** Người tổ chức quản lý sổ quỹ; chỉ giao dịch đã xác minh mới được tính là đã xác nhận.

```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Người tổ chức mở phần tài chính chuyến đi]
 B --> C[Thiết lập tiền tệ, ngân sách, quy tắc đóng góp và thành viên đủ điều kiện]
 C --> D[Tạo khoản đóng góp dự kiến]
 D --> E[Ghi nhận khoản đóng góp nhận được]
 E --> F{Đã xác minh bằng chứng/giao dịch?}
 F -->|Không| G[Đánh dấu Chờ xác minh; chưa tính vào số dư xác nhận] --> E
 F -->|Có| H[Ghi khoản đóng góp đã xác nhận vào sổ]
 H --> I[Người tổ chức ghi khoản chi chung]
 I --> J[Nhập số tiền, người trả, loại chi, ngày và người chia khoản]
 J --> K{Tổng phần chia bằng khoản chi?}
 K -->|Không| L[Điều chỉnh phần chia] --> J
 K -->|Có| M[Ghi khoản chi và tính số dư]
 M --> N[Rà soát tổng quan tài chính]
 N --> O[Tiếp tục ghi nhận hoặc chuẩn bị quyết toán]
 O --> Z([Kết thúc])
```

Khoản đóng góp của người tổ chức, chia đều hay theo người tham gia, thay đổi thành viên, tích hợp thanh toán, tiền dư/thiếu, hoàn tiền và làm tròn đều **CẦN PO XÁC NHẬN**. Không tự động hoàn tiền/thu tiền trước khi quy tắc được duyệt.
