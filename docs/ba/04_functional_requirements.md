# Yêu cầu chức năng

> Bộ yêu cầu nền tảng mở rộng theo định hướng đã chọn. Mức ưu tiên là đề xuất; PO xác nhận trước Sprint.

| ID | Yêu cầu | Giai đoạn | Ưu tiên |
|---|---|---|---|
| FR-AUTH-01 | Đăng ký/đăng nhập/đăng xuất | MVP | Bắt buộc |
| FR-AUTH-02 | Quản lý hồ sơ và sự đồng ý | MVP | Bắt buộc |
| FR-TRIP-01 | Tạo/sửa/xem/lưu trữ chuyến | MVP | Bắt buộc |
| FR-TRIP-02 | Quản lý thành viên và vai trò | MVP | Bắt buộc |
| FR-ITN-01 | Tạo lịch theo ngày; thêm/sửa/xóa/sắp xếp hoạt động | MVP | Bắt buộc |
| FR-PLC-01 | Tìm địa điểm, quán ăn, cà phê, vui chơi theo từ khóa/khu vực | MVP | Bắt buộc |
| FR-PLC-02 | Lọc theo danh mục, giá, đánh giá, khoảng cách khi nhà cung cấp hỗ trợ | MVP | Nên có |
| FR-PLC-03 | Xem chi tiết, nguồn, thời điểm cập nhật và trạng thái dữ liệu | MVP | Bắt buộc |
| FR-PLC-04 | Lưu yêu thích và thêm địa điểm vào lịch | MVP | Nên có |
| FR-MAP-01 | Hiển thị địa điểm/lịch trình trên bản đồ | MVP | Nên có |
| FR-VOTE-01 | Tạo bình chọn cho lựa chọn địa điểm/lịch trình; đóng và xem kết quả | MVP | Nên có |
| FR-BUD-01 | Đặt ngân sách dự kiến theo chuyến/danh mục | MVP | Bắt buộc |
| FR-FUND-01 | Người tổ chức tạo quỹ, đặt nghĩa vụ góp và hạn góp | MVP | Nên có |
| FR-FUND-02 | Người tổ chức ghi nhận góp/chi thủ công và lịch sử | MVP | Nên có |
| FR-SPLIT-01 | Chia đều hoặc chia theo người tham gia; tính công nợ | MVP | Nên có |
| FR-AI-01 | Sinh lịch trình nháp từ điểm đến/ngày/ngân sách/sở thích | MVP | Nên có |
| FR-AI-02 | Người dùng xem, sửa, xác nhận trước khi lưu | MVP | Bắt buộc |
| FR-NOTI-01 | Thông báo trong ứng dụng cho lời mời, bình chọn, lịch và quỹ | MVP | Nên có |
| FR-ACC-01 | Tìm khách sạn theo điểm đến/ngày/số khách/tiêu chí | Giai đoạn 2 | Nên có |
| FR-BOOK-01 | Hiển thị lựa chọn/giá/điều kiện từ nhà cung cấp kèm thời điểm cập nhật | Giai đoạn 2 | Bắt buộc |
| FR-BOOK-02 | Chuyển sang nhà cung cấp qua affiliate/deep link và lưu lượt click/mã tham chiếu | Giai đoạn 2 | Nên có |
| FR-BOOK-03 | Đặt trong ứng dụng qua API nhà cung cấp nếu được cấp quyền; lưu mã tham chiếu/trạng thái | Giai đoạn 2 | Nên có |
| FR-PAY-01 | Hướng dẫn ghi nhận chuyển khoản thủ công | MVP | Nên có |
| FR-PAY-02 | Tạo QR/hướng dẫn thanh toán và đối soát theo khả năng nhà cung cấp | Giai đoạn 2 | Nên có |
| FR-PAY-03 | Tích hợp cổng thanh toán, webhook, hoàn tiền/đối soát | Giai đoạn 3 | Có thể |
| FR-ADMIN-01 | Bảng điều khiển quản trị, quản lý người dùng/vai trò/quyền | Giai đoạn 2 | Bắt buộc |
| FR-ADMIN-02 | Quản lý phân loại, nội dung địa điểm, kiểm duyệt, báo cáo | Giai đoạn 2 | Bắt buộc |
| FR-ADMIN-03 | Quản lý tích hợp nhà cung cấp, tác vụ đồng bộ, nhật ký kiểm toán, cờ tính năng | Giai đoạn 2 | Nên có |
| FR-ADMIN-04 | Quản lý bản ghi đặt chỗ/thanh toán ở mức vận hành, không tùy tiện sửa sổ giao dịch | Giai đoạn 2 | Bắt buộc |
| FR-OFF-01 | Lưu bộ dữ liệu chuyến, địa điểm yêu thích, mã đặt chỗ để xem ngoại tuyến | Giai đoạn 2 | Nên có |
| FR-JRN-01 | Tạo nhật ký, ảnh và ghi chú theo ngày/chuyến | Giai đoạn 2 | Có thể |
| FR-LOC-01 | Chia sẻ vị trí tạm thời với sự đồng ý, thời hạn và nút dừng | Giai đoạn 2 | Nên có |
| FR-IMG-01 | Tìm địa điểm bằng ảnh; hiển thị độ tin cậy/nguồn và cho người dùng xác nhận | Giai đoạn 2 | Có thể |
| FR-TRANS-01 | Tìm/lưu thông tin vé xe/tàu/máy bay | Giai đoạn 3 | Có thể |
| FR-AI-03 | Hỏi đáp trợ lý, tối ưu tuyến đường/ngân sách, phương án thay thế | Giai đoạn 3 | Có thể |
| FR-REV-01 | Đánh giá sau chuyến và kiểm duyệt | Giai đoạn 3 | Có thể |

## Các khu vực chức năng Admin Web
Bảng điều khiển; quản lý người dùng/vai trò; kiểm duyệt chuyến/nội dung; quản lý địa điểm/danh mục; danh mục nhà cung cấp và trạng thái đồng bộ; màn hình vận hành đặt chỗ/thanh toán; báo cáo; nhật ký kiểm toán; cấu hình/cờ tính năng. Quyền Admin phải theo nguyên tắc tối thiểu và mọi thao tác đều được ghi nhật ký.

## Ghi chú
- “Đặt trong ứng dụng” phụ thuộc API/hợp đồng nhà cung cấp, tồn chỗ, thanh toán và hỗ trợ hủy. Nếu không đủ điều kiện, chỉ bật chuyển sang nhà cung cấp.
- Đánh giá, giá, giờ mở cửa, tình trạng còn chỗ phải hiển thị nguồn/thời điểm cập nhật; không được bịa.
- Ngoại tuyến ở Giai đoạn 2 ưu tiên chỉ đọc; chỉnh sửa ngoại tuyến an toàn xung đột cần thiết kế riêng.
- Chia sẻ vị trí phải tự nguyện và giới hạn thời gian.
