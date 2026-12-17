# Yêu cầu phi chức năng

Mục tiêu định lượng cần nhóm xác nhận sau khi thiết lập baseline.

| ID | Nhóm | Yêu cầu | Cách kiểm chứng |
|---|---|---|---|
| NFR-SEC-01 | Bảo mật | Chuyến riêng tư được truy cập theo quyền thành viên | Kiểm thử RLS/API |
| NFR-SEC-02 | Bảo mật | Không commit secret | Quét secret |
| NFR-SEC-03 | Bảo mật | Kiểm tra dữ liệu ở server và client | Kiểm thử dữ liệu sai |
| NFR-PRIV-01 | Quyền riêng tư | Chỉ thu thập dữ liệu cần thiết | Kiểm kê dữ liệu |
| NFR-PERF-01 | Hiệu năng | Màn hình chính trong ngưỡng nhóm thống nhất | Đo trên thiết bị mục tiêu |
| NFR-REL-01 | Độ tin cậy | Có trạng thái tải/rỗng/lỗi/thử lại | Kiểm thử UI/API |
| NFR-UX-01 | Khả dụng | Người mới tạo chuyến không cần hướng dẫn | Kiểm thử khả dụng |
| NFR-ACC-01 | Khả năng tiếp cận | Nhãn, độ tương phản, kích thước vùng chạm | Rà soát khả năng tiếp cận |
| NFR-COMP-01 | Tương thích | Kiểm thử Android/iOS được cam kết | Ma trận thiết bị |
| NFR-MAINT-01 | Khả năng bảo trì | Module, quy ước, tài liệu setup | Rà soát code |
| NFR-AI-01 | Chất lượng AI | Đầu ra theo schema và chỉnh sửa được | Kiểm thử hợp đồng |
| NFR-COST-01 | Chi phí | Quota/chi phí AI/bản đồ | Giám sát sử dụng |

Cần chốt: OS tối thiểu, thiết bị kiểm thử, ngưỡng tải, ngân sách API, thời gian lưu dữ liệu và chế độ ngoại tuyến.
