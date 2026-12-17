# TravelGo – Yêu cầu phi chức năng (NFR)

**Trạng thái:** Đề xuất; các mục tiêu đo lường cần PO/Tech Lead xác nhận.

| ID | Thuộc tính chất lượng | Yêu cầu / mục tiêu cần xác định | Cách kiểm chứng |
|---|---|---|---|
| NFR-01 | Bảo mật | Xác thực người dùng và kiểm tra quyền ở backend cho mọi thao tác được bảo vệ | Kiểm thử bảo mật |
| NFR-02 | Quyền riêng tư | Chỉ thu thập dữ liệu cá nhân/vị trí cần thiết; xác định đồng ý, lưu giữ và xóa dữ liệu | Rà soát quyền riêng tư |
| NFR-03 | Toàn vẹn tài chính | Ngăn ghi giao dịch trùng; bảo toàn lịch sử kiểm toán sổ giao dịch | Kiểm thử tích hợp/đối soát |
| NFR-04 | Tính sẵn sàng | Thống nhất mục tiêu thời gian hoạt động và chính sách bảo trì | Giám sát/SLA |
| NFR-05 | Hiệu năng | Thống nhất mục tiêu độ trễ p95 cho luồng chính với tải được xác định | Kiểm thử tải |
| NFR-06 | Khả dụng | Tác vụ cốt lõi cần dễ hiểu và kiểm thử được trên thiết bị di động; xác định tiêu chí thành công | Kiểm thử khả dụng có điều phối |
| NFR-07 | Khả năng tiếp cận | Hỗ trợ độ tương phản dễ đọc, cỡ chữ thay đổi, điều khiển ngữ nghĩa và công nghệ hỗ trợ | Rà soát khả năng tiếp cận |
| NFR-08 | Tương thích | Xác định danh sách hệ điều hành/trình duyệt/thiết bị hỗ trợ | Kiểm thử thiết bị/trình duyệt |
| NFR-09 | Độ tin cậy | Xử lý timeout, thử lại, lỗi một phần và trạng thái nhà cung cấp chưa rõ một cách an toàn | Kiểm thử lỗi/tích hợp |
| NFR-10 | Chất lượng dữ liệu | Hiển thị nguồn và thời điểm cập nhật của nội dung ngoài khi có | Rà soát dữ liệu |
| NFR-11 | Hành vi ngoại tuyến | Xác định dữ liệu cache, cảnh báo dữ liệu cũ và chính sách đồng bộ/xung đột trước khi triển khai | Kiểm thử ngoại tuyến |
| NFR-12 | Khả năng quan sát | Ghi lỗi và sự kiện vận hành có ích nhưng không làm lộ secret/PII | Rà soát log/bảo mật |
| NFR-13 | Khả năng bảo trì | Thống nhất quy chuẩn code, điều kiện kiểm thử và quy ước tài liệu | CI/Review code |
| NFR-14 | Bản địa hóa | Đề xuất ưu tiên tiếng Việt; cần đặc tả tiền tệ, ngày/giờ và hành vi theo locale | Kiểm thử bản địa hóa |

Không tự đặt mục tiêu SLA, độ trễ, thời gian lưu dữ liệu hoặc độ phủ. Chủ sở hữu sản phẩm/kỹ thuật phải xác định.
