# Use Case và luồng nghiệp vụ

## MVP cốt lõi
### UC-01 Tạo chuyến
Tác nhân: người dùng đã xác thực. Nhập tên chuyến, điểm đến, ngày, tiền tệ và ngân sách tùy chọn; kiểm tra dữ liệu; tạo chuyến liên kết với chủ chuyến.

### UC-02 Lập lịch trình
Tác nhân: Owner/Editor. Chọn ngày chuyến; tìm/chọn địa điểm hoặc thêm hoạt động tùy chỉnh; đặt giờ/ghi chú; lưu và sắp xếp. Từ chối ngày ngoài chuyến hoặc chỉnh sửa trái quyền.

### UC-03 Khám phá địa điểm
Tác nhân: Người dùng. Tìm danh mục/từ khóa/khu vực; lọc; xem nguồn/thời điểm cập nhật, giá/đánh giá/giờ mở khi có; lưu yêu thích hoặc thêm vào chuyến.

### UC-04 Mời thành viên
Tác nhân: Người tổ chức. Tạo lời mời qua kênh được duyệt; người nhận xác thực/chấp nhận; tư cách thành viên và vai trò được kích hoạt. Thu hồi lời mời sẽ vô hiệu hóa quyền truy cập.

### UC-05 Bình chọn kế hoạch
Người tổ chức/Editor tạo bình chọn; thành viên bỏ phiếu theo quy tắc; bình chọn đóng; hiển thị kết quả; Người tổ chức ghi quyết định cuối. Mỗi thành viên đủ điều kiện một phiếu, trừ khi bật chọn nhiều đáp án rõ ràng.

### UC-06 Tạo quỹ nhóm
Tác nhân: Người tổ chức. Đặt khoản góp mục tiêu, tiền tệ, hạn góp và thành viên đủ điều kiện; hệ thống tạo nghĩa vụ. Người tổ chức ghi nhận khoản góp thủ công kèm bằng chứng/mã tham chiếu và trạng thái.

### UC-07 Ghi khoản chi và chia
Tác nhân: Người tổ chức. Nhập số tiền, loại chi, người trả, ngày, người tham gia và cách chia; kiểm tra tổng phần chia bằng tổng chi; cập nhật số dư và nhật ký.

### UC-08 Quyết toán chuyến
Tác nhân: Người tổ chức. Rà soát khoản góp/chi đã xác nhận và số dư thành viên; tạo báo cáo quyết toán; chỉ đánh dấu đã quyết toán sau khi rà soát. Chính sách hoàn tiền/số dư còn lại cần PO quyết định.

### UC-09 Tạo lịch trình bằng AI
Tác nhân: Người dùng. Nhập điểm đến, ngày, ngân sách, sở thích và ràng buộc; AI trả bản nháp kèm cảnh báo/nguồn; người dùng chỉnh sửa và xác nhận lưu. Lỗi/hết thời gian chờ không được tạo chuyến/mục trùng.

### UC-10 Thông báo
Hệ thống tạo thông báo trong ứng dụng cho lời mời, bình chọn, thay đổi lịch, hạn góp và nhắc lịch trình; người dùng có thể quản lý tùy chọn.

## Giai đoạn 2
### UC-11 Tìm nơi lưu trú
Người dùng nhập điểm đến, ngày nhận/trả phòng, số khách và bộ lọc; nhà cung cấp trả lựa chọn; giao diện hiển thị nguồn, tiền tệ, thời điểm và điều kiện.

### UC-12 Đặt qua nhà cung cấp bên ngoài
Người dùng chọn dịch vụ; ứng dụng mở deep link nhà cung cấp có theo dõi; ứng dụng ghi lượt giới thiệu/click khi được phép. Có thể không có xác nhận đặt chỗ nếu nhà cung cấp không gửi callback.

### UC-13 Đặt trong ứng dụng
Người dùng chọn lựa chọn được nhà cung cấp hỗ trợ; nhập thông tin khách; xem tổng giá/điều kiện hủy; xác nhận; backend tạo booking; lưu mã tham chiếu/trạng thái; xử lý timeout/chống trùng/đối soát. Không khẳng định đã xác nhận nếu phản hồi nhà cung cấp chưa rõ.

### UC-14 Đóng góp qua QR
Người tổ chức tạo yêu cầu đóng góp; hệ thống tạo QR/hướng dẫn tương thích nhà cung cấp; thành viên thanh toán bên ngoài; hệ thống đối soát webhook/sao kê hoặc người tổ chức xác minh thủ công; sự kiện trùng được xử lý idempotent.

### UC-15 Chuyến đi ngoại tuyến
Người dùng tải bộ dữ liệu chuyến; ứng dụng hiển thị lịch trình/địa điểm/mã đặt chỗ đã cache khi ngoại tuyến; đánh dấu dữ liệu cũ; đồng bộ khi có mạng và xử lý xung đột.

### UC-16 Nhật ký du lịch
Thành viên thêm ghi chú/ảnh theo ngày chuyến; áp dụng quyền và giới hạn lưu trữ; phạm vi chia sẻ theo vai trò chuyến.

### UC-17 Chia sẻ vị trí
Thành viên tự nguyện bật, chọn người xem/thời lượng, chia sẻ; có thể tạm dừng/dừng; hết hạn thì xóa hoặc ngừng cập nhật theo chính sách lưu trữ.

### UC-18 Tìm địa điểm bằng ảnh
Người dùng tải/chụp ảnh; kiểm tra đồng ý/quyền và giới hạn tải; hệ thống trả kết quả có thể phù hợp kèm độ tin cậy; người dùng xác nhận trước khi lưu.

### UC-19 Vận hành Admin
Admin đăng nhập với vai trò nâng cao; xem bảng điều khiển; quản lý người dùng/nội dung/cấu hình nhà cung cấp; thao tác nhạy cảm cần xác nhận và nhật ký kiểm toán.

## Ngoại lệ / luồng thay thế
- Nhà cung cấp không khả dụng, dữ liệu cũ, vượt quota, timeout mạng.
- Booking/thanh toán phản hồi chưa rõ: truy vấn trạng thái nhà cung cấp trước khi thử lại; không tạo trùng.
- Thanh toán đang chờ/thất bại/hủy/hoàn.
- Bình chọn đóng hoặc thành viên không đủ điều kiện.
- Phần chia khoản chi không bằng tổng.
- Xung đột thay đổi ngoại tuyến với server.
- Người dùng thu hồi quyền vị trí/ảnh.
- Admin không đủ quyền hoặc thực hiện thao tác bị cấm.

## Đề xuất ma trận quyền
| Thao tác | Organizer | Editor | Member | Viewer | Admin |
|---|---|---|---|---|---|
| Xem chuyến chung | Có | Có | Có | Có | Chỉ hỗ trợ khi có nhật ký |
| Sửa lịch trình | Có | Có | TBD | Không | Không sửa thường xuyên |
| Quản lý quỹ | Có | Mặc định không | Không | Không | Đọc/hỗ trợ vận hành có kiểm toán |
| Bình chọn | Có | Có | Có | TBD theo chính sách | Không |
| Chia sẻ vị trí cá nhân | Theo đồng ý của chính người đó | Theo đồng ý của chính người đó | Theo đồng ý của chính người đó | Theo đồng ý của chính người đó | Không truy cập âm thầm |
| Admin console | Không | Không | Không | Không | Theo vai trò giới hạn |

Ma trận vai trò và quyền thành viên vẫn là quyết định của PO.
