# Luồng lập kế hoạch chuyến đi

```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Mở chuyến và chọn ngày]
 B --> C[Tìm địa điểm, duyệt gợi ý hoặc yêu cầu AI tạo bản nháp]
 C --> D[Xem chi tiết địa điểm, nguồn và thời điểm cập nhật]
 D --> E{Thêm lựa chọn vào kế hoạch?}
 E -->|Không| C
 E -->|Có| F[Thêm mục lịch trình kèm ngày/giờ/ghi chú]
 F --> G[Kiểm tra thời gian, thứ tự và trường bắt buộc]
 G --> H{Hợp lệ?}
 H -->|Không| I[Hiển thị xung đột hoặc lỗi kiểm tra] --> F
 H -->|Có| J[Lưu bản nháp / cập nhật lịch trình]
 J --> K[Sắp xếp lại hoặc chỉnh sửa mục]
 K --> L[Rà soát kế hoạch chung và ngân sách ước tính]
 L --> M{Người tổ chức xác nhận kế hoạch?}
 M -->|Không| K
 M -->|Có| N[Phát hành/đánh dấu kế hoạch đã xác nhận nếu được hỗ trợ]
 N --> Z([Kết thúc])
```

Bình chọn, phát hiện xung đột, tính thời gian di chuyển và nội dung do AI tạo cần quyết định chính sách/nguồn dữ liệu.
