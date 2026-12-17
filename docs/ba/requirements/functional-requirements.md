# TravelGo – Yêu cầu chức năng

**Trạng thái:** Bộ yêu cầu BA nền tảng ở mức đề xuất; cần PO xác nhận. ID được giữ ổn định để truy vết.

| ID | Yêu cầu | Tác nhân | Ưu tiên | Ghi chú |
|---|---|---|---|---|
| FR-01 | Người dùng có thể đăng ký và xác thực | Khách/Người dùng | Cao | Nhà cung cấp xác thực chưa chốt |
| FR-02 | Người dùng có thể duyệt và tìm kiếm nội dung điểm đến/địa điểm | Khách/Người dùng | Cao | Hiển thị nguồn và độ mới dữ liệu khi có |
| FR-03 | Người tổ chức có thể tạo chuyến đi với tên, điểm đến và ngày đi | Người tổ chức | Cao | Cần quy tắc kiểm tra dữ liệu |
| FR-04 | Người tổ chức có thể sửa thông tin chuyến trong phạm vi quyền hạn | Người tổ chức | Cao | Chính sách nhật ký/phiên bản chưa chốt |
| FR-05 | Người tổ chức có thể mời thành viên và xem trạng thái lời mời | Người tổ chức | Cao | Cơ chế mời chưa chốt |
| FR-06 | Người được mời có thể chấp nhận lời mời hợp lệ và truy cập chuyến | Thành viên | Cao | Vai trò được gán theo chính sách |
| FR-07 | Thành viên được cấp quyền có thể xem thông tin chuyến và lịch trình | Thành viên | Cao | Backend kiểm soát quyền truy cập |
| FR-08 | Người biên tập được cấp quyền có thể thêm, sửa và sắp xếp lại lịch trình | Người tổ chức/Người biên tập | Cao | Chính sách vai trò Editor chưa chốt |
| FR-09 | Người dùng có thể tìm kiếm và xem chi tiết địa điểm | Người dùng | Cao | Nhà cung cấp dữ liệu chưa chốt |
| FR-10 | Thành viên có thể đề xuất địa điểm và bình chọn khi chức năng được bật | Thành viên | Trung bình | Quy tắc bình chọn chưa chốt |
| FR-11 | Người dùng có thể yêu cầu AI gợi ý lịch trình | Người dùng | Trung bình | Chỉ là bản nháp; cần xác nhận lưu |
| FR-12 | Người tổ chức có thể đặt ngân sách dự kiến và quy tắc quỹ | Người tổ chức | Trung bình | Quy tắc tài chính cần PO quyết định |
| FR-13 | Người tổ chức có thể ghi nhận khoản đóng góp và chi phí | Người tổ chức | Trung bình | Cần bằng chứng/trạng thái và kiểm toán |
| FR-14 | Hệ thống có thể tính phần chia và số dư thành viên theo quy tắc cấu hình | Hệ thống | Trung bình | Chính sách chia chưa chốt |
| FR-15 | Thành viên được cấp quyền có thể xem tổng quan tài chính | Thành viên | Trung bình | Phạm vi hiển thị chưa chốt |
| FR-16 | Người dùng có thể mở liên kết nhà cung cấp đặt chỗ bên ngoài | Người dùng | Đề xuất | Luồng bên ngoài; TravelGo không thể mặc định coi đặt chỗ đã xác nhận |
| FR-17 | Chỉ có thể bắt đầu đặt chỗ trong ứng dụng khi có tích hợp nhà cung cấp phù hợp | Người dùng | Đề xuất | Cần quyết định hợp đồng/API/thanh toán |
| FR-18 | Chuyến đi có thể được đánh giá, lưu trữ và ghi nhật ký | Người tổ chức/Thành viên | Thấp | Giai đoạn và chính sách riêng tư chưa chốt |
| FR-19 | Quản trị viên có thể quản lý nội dung/người dùng với vai trò giới hạn | Quản trị viên | Đề xuất | Cần rà soát kiểm toán và bảo mật |
| FR-20 | Hệ thống có thể thông báo cho người dùng về thay đổi chuyến đi liên quan | Người dùng | Đề xuất | Kênh và tùy chọn chưa chốt |

## Chất lượng yêu cầu
Mỗi yêu cầu cần kiểm thử được, độc lập, có ID duy nhất, có mức ưu tiên và liên kết với User Story, Use Case và Tiêu chí chấp nhận. Các quy tắc TBD không được xem là hành vi đã phê duyệt.
