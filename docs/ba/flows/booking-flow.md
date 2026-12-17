# Luồng đặt dịch vụ

## Đặt chỗ bên ngoài
```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Tìm dịch vụ và ngày]
 B --> C[Hiển thị lựa chọn nhà cung cấp, giá, thời điểm và điều kiện]
 C --> D{Đã chọn dịch vụ?}
 D -->|Không| B
 D -->|Có| E[Mở website/ứng dụng nhà cung cấp]
 E --> F[Người dùng hoàn tất đặt chỗ với nhà cung cấp]
 F --> G{TravelGo nhận được xác nhận đáng tin cậy?}
 G -->|Không| H[Đánh dấu đặt bên ngoài; không khẳng định đã đặt]
 G -->|Có| I[Lưu mã tham chiếu/trạng thái nhà cung cấp]
 H --> Z([Kết thúc])
 I --> Z
```

## Đặt chỗ trong ứng dụng (chỉ khi có tích hợp nhà cung cấp)
Xác minh lại lựa chọn và giá → hiển thị thông tin khách, tổng tiền và điều kiện hủy → người dùng xác nhận rõ ràng → tạo đặt chỗ với khóa chống trùng → đối soát phản hồi có thẩm quyền → lưu trạng thái đã xác nhận/đang chờ/thất bại.

Hợp đồng/API nhà cung cấp, trách nhiệm thanh toán, hoàn tiền, hủy, hỗ trợ khách hàng và đối soát là các quyết định còn bỏ ngỏ. Không thử lại mù quáng khi trạng thái đặt chỗ chưa rõ.
