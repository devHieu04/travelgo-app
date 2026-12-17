# Luồng ghi chi phí và quyết toán

```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Người tổ chức mở phần tài chính chuyến đi]
 B --> C[Rà soát khoản đóng góp đã xác nhận và chi phí]
 C --> D[Kiểm tra sổ giao dịch đầy đủ và quy tắc chia]
 D --> E{Có bản ghi thiếu/không nhất quán?}
 E -->|Có| F[Điều chỉnh có quyền và ghi nhật ký] --> C
 E -->|Không| G[Tính số tiền mỗi thành viên đã trả, phần chịu và số dư ròng]
 G --> H[Tạo bản nháp quyết toán]
 H --> I[Người tổ chức và thành viên được phép rà soát]
 I --> J{Đã có chính sách dư/thiếu và thanh toán được PO duyệt?}
 J -->|Không| K[Đánh dấu khoản chưa giải quyết; không tự động hoàn/thu tiền]
 J -->|Có| L[Áp dụng chính sách đã duyệt và ghi giao dịch]
 K --> M[Đóng/rà soát quỹ theo trạng thái]
 L --> M
 M --> Z([Kết thúc])
```

Báo cáo quyết toán là kết quả tính toán, không phải bằng chứng tiền thật đã chuyển. Xác nhận thanh toán phải đến từ nhà cung cấp/giao dịch đã xác minh.
