# Cộng tác và trải nghiệm chuyến đi

## Bình chọn
Người tổ chức/Editor tạo poll cho địa điểm, nơi ở hoặc lịch trình; đặt lựa chọn, thời hạn và chính sách chọn một/nhiều. Thành viên đủ điều kiện bình chọn; kết quả hỗ trợ quyết định nhưng không tự đổi chuyến.
Tiêu chí: một phiếu hợp lệ mỗi poll theo chính sách; poll đóng từ chối thay đổi; Người tổ chức xác nhận lựa chọn cuối.

## Thông báo
MVP: thông báo trong ứng dụng cho lời mời, đóng poll, thay đổi lịch trình, hạn góp và nhắc lịch. Giai đoạn 2: push/email khi có sự đồng ý và provider hỗ trợ.
Tiêu chí: tôn trọng tùy chọn; loại sự kiện trùng; deep link kiểm tra quyền; mặc định không hiển thị chi tiết tài chính nhạy cảm trên màn hình khóa.

## Chuyến đi ngoại tuyến
Giai đoạn 2 ưu tiên cache chỉ đọc lịch trình, địa điểm đã lưu, địa chỉ cần thiết và mã booking. Hiển thị thời điểm đồng bộ và cảnh báo dữ liệu cũ. Thao tác tài chính, booking và cập nhật vị trí cần mạng.
Tiêu chí: nội dung cache mở được offline; cache tuân thủ quyền/hạn; xung đột sync được hiển thị và xử lý; logout xóa dữ liệu local được bảo vệ theo chính sách.

## Nhật ký du lịch
Thành viên thêm bài/ảnh theo ngày chuyến; phạm vi riêng tư/nhóm/công khai chỉ khi chính sách hỗ trợ. Media kiểm tra loại/kích thước và ghi nguồn.
Tiêu chí: chỉ thành viên có quyền đọc nhật ký nhóm; chủ bài xóa bài theo chính sách lưu giữ/kiểm duyệt; upload lỗi có thể thử lại an toàn.

## Chia sẻ vị trí
Tự nguyện, giới hạn người xem và thời gian. Người dùng có thể tạm dừng/dừng bất kỳ lúc nào. Hiển thị trạng thái chia sẻ và thời hạn.
Tiêu chí: không gửi vị trí trước khi đồng ý; người nhận là thành viên được phép; hết hạn/dừng thì không cập nhật; áp dụng chính sách lưu trữ. Mặc định không theo dõi nền liên tục.

## Tìm địa điểm bằng ảnh
Người dùng chụp/tải ảnh; backend phân tích và trả các địa điểm có thể khớp. Hiển thị độ tin cậy/lý do; người dùng xác nhận.
Tiêu chí: kiểm tra quyền, loại/kích thước file, an toàn nội dung; upload bảo mật; độ tin cậy thấp thì báo không khớp/yêu cầu vị trí; xóa ảnh theo chính sách lưu trữ.

## User Story
- Thành viên bình chọn lựa chọn chuyến đi.
- Thành viên nhận nhắc nhở liên quan.
- Khách du lịch xem thông tin chuyến ngoại tuyến.
- Thành viên ghi kỷ niệm bằng ảnh.
- Thành viên chia sẻ vị trí trực tiếp tạm thời với nhóm.
- Khách du lịch tìm địa điểm bằng ảnh.
