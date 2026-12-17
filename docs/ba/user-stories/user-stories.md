# TravelGo – User Story (Câu chuyện người dùng)

**Trạng thái:** Dữ liệu khởi tạo backlog ở mức đề xuất; cần PO ưu tiên và kiểm chứng qua nghiên cứu.

Cấu trúc: Với tư cách [vai trò], tôi muốn [khả năng], để [giá trị].

| ID | Epic | User Story | Ưu tiên | FR liên quan |
|---|---|---|---|---|
| US-01 | Tài khoản | Với tư cách Khách, tôi muốn đăng ký để sử dụng các tính năng cá nhân và nhóm. | Cao | FR-01 |
| US-02 | Tài khoản | Với tư cách Người dùng, tôi muốn đăng nhập để truy cập các chuyến đi của mình. | Cao | FR-01 |
| US-03 | Khám phá | Với tư cách Người dùng, tôi muốn tìm kiếm địa điểm để khám phá lựa chọn cho chuyến đi. | Cao | FR-02, FR-09 |
| US-04 | Chuyến đi | Với tư cách Người tổ chức, tôi muốn tạo chuyến đi để bắt đầu lên kế hoạch. | Cao | FR-03 |
| US-05 | Chuyến đi | Với tư cách Người tổ chức, tôi muốn chỉnh sửa thông tin chuyến để kế hoạch phản ánh quyết định mới nhất. | Cao | FR-04 |
| US-06 | Cộng tác | Với tư cách Người tổ chức, tôi muốn mời thành viên để cả nhóm cùng lên kế hoạch. | Cao | FR-05 |
| US-07 | Cộng tác | Với tư cách Người được mời, tôi muốn chấp nhận lời mời hợp lệ để truy cập chuyến đi dùng chung. | Cao | FR-06 |
| US-08 | Lịch trình | Với tư cách thành viên được cấp quyền, tôi muốn xem lịch trình để nắm kế hoạch hiện tại. | Cao | FR-07 |
| US-09 | Lịch trình | Với tư cách Người tổ chức/Người biên tập, tôi muốn thêm và sắp xếp lại các mục lịch trình để tổ chức từng ngày. | Cao | FR-08 |
| US-10 | Cộng tác | Với tư cách Thành viên, tôi muốn đề xuất và bình chọn địa điểm để nhóm cùng lựa chọn. | Trung bình | FR-10 |
| US-11 | AI | Với tư cách Người dùng, tôi muốn AI tạo bản nháp ý tưởng lịch trình để giảm công sức lên kế hoạch. | Trung bình | FR-11 |
| US-12 | Tài chính | Với tư cách Người tổ chức, tôi muốn đặt ngân sách và quy tắc quỹ để nhóm hiểu chi phí dự kiến. | Trung bình | FR-12 |
| US-13 | Tài chính | Với tư cách Người tổ chức, tôi muốn ghi nhận khoản đóng góp và chi phí để sổ quỹ được cập nhật. | Trung bình | FR-13 |
| US-14 | Tài chính | Với tư cách Thành viên, tôi muốn xem số dư và tổng kết quyết toán được phép xem để hiểu nghĩa vụ của mình. | Trung bình | FR-15 |
| US-15 | Đặt chỗ | Với tư cách Người dùng, tôi muốn mở nhà cung cấp đặt chỗ cho dịch vụ đã chọn để tiếp tục đặt bên ngoài ứng dụng. | Đề xuất | FR-16 |
| US-16 | Nhật ký | Với tư cách Thành viên, tôi muốn lưu kỷ niệm chuyến đi để xem lại và chia sẻ trải nghiệm. | Thấp | FR-18 |

## Bộ tiêu chí chấp nhận khởi đầu – US-04 Tạo chuyến đi
- AC-04.1: Với một Người tổ chức đã xác thực, khi các trường bắt buộc hợp lệ và được gửi, hệ thống tạo chuyến đi và gán vai trò Người tổ chức cho người đó.
- AC-04.2: Nếu thiếu trường bắt buộc hoặc dữ liệu không hợp lệ, hệ thống giải thích lỗi kiểm tra và không tạo chuyến.
- AC-04.3: Chuyến vừa tạo chỉ hiển thị với người dùng có quyền truy cập được phép.
- AC-04.4: Yêu cầu thất bại không được tạo chuyến trùng khi thử lại.

## Ghi chú
- User Story chưa phải bản cuối cho tới khi được PO/nhóm tinh chỉnh và chấp nhận.
- Tách Story lớn; giữ từng Story có thể kiểm thử độc lập và mang lại giá trị.
- Liên kết mỗi Story với Use Case, FR, Business Rule và AC trong ma trận truy vết.
- Không trình bày proto-persona hoặc giả định chưa kiểm chứng như kết quả phỏng vấn.
