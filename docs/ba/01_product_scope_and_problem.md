# Phạm vi sản phẩm và xác định vấn đề

## Ý tưởng sản phẩm
TravelGo hỗ trợ người dùng khám phá, lập kế hoạch, phối hợp nhóm, đặt dịch vụ và quản lý tài chính cho chuyến du lịch. Điểm khác biệt đề xuất: kết nối lịch trình – thành viên – ngân sách/quỹ trong một hành trình thống nhất.

## Phát biểu vấn đề – giả thuyết
Người tổ chức chuyến đi phải tổng hợp địa điểm, lưu trú, di chuyển, lịch trình, ý kiến thành viên và tiền bạc từ nhiều nguồn/công cụ. Điều này làm tăng công sức điều phối, khó kiểm soát ngân sách và khó cập nhật khi kế hoạch thay đổi.

**Trạng thái:** Giả thuyết từ nghiên cứu thứ cấp; cần phỏng vấn/kiểm thử nghiên cứu sơ cấp.

## Tầm nhìn sản phẩm – đề xuất
Giúp nhóm bạn và gia đình khám phá, thống nhất và thực hiện chuyến đi phù hợp sở thích/ngân sách, giảm việc chuyển qua lại giữa nhiều công cụ.

## Persona / JTBD
Proto-persona và JTBD trong tài liệu Discovery trước đây là giả định, không phải Persona đã xác thực. Cần kiểm tra với người tổ chức chuyến đi, thành viên, gia đình và người đặt dịch vụ.

## Phạm vi theo giai đoạn
### MVP – đề xuất
- Tài khoản/hồ sơ; tạo chuyến và mời thành viên.
- Khám phá địa điểm/nhà hàng/vui chơi từ nhà cung cấp được duyệt; tìm kiếm, lọc, xem chi tiết, lưu yêu thích.
- Lịch trình theo ngày, thêm địa điểm vào lịch; bản đồ cơ bản nếu nhà cung cấp/chi phí cho phép.
- Ngân sách dự kiến, quỹ nhóm và ghi nhận góp/chi thủ công.
- Chia hóa đơn cơ bản và tính số dư/công nợ.
- Bình chọn đơn giản cho địa điểm/lịch trình.
- Thông báo trong ứng dụng cơ bản.
- AI tạo bản nháp lịch trình; người dùng phải xem lại trước khi lưu.

### Giai đoạn 2 – đề xuất
- Tìm khách sạn và luồng booking affiliate/deep-link.
- Đặt trong ứng dụng qua nhà cung cấp/API/hợp đồng đủ điều kiện; không tự giả định có dữ liệu phòng trống.
- QR chuyển khoản và đối soát phù hợp năng lực nhà cung cấp.
- Admin Web quản trị hệ thống đầy đủ.
- Chuyến đi ngoại tuyến, nhật ký du lịch, chia sẻ vị trí tự nguyện, tìm kiếm bằng ảnh.
- Thông báo nâng cao, đồng bộ trạng thái đặt chỗ.

### Giai đoạn 3 – đề xuất
- Mở rộng cổng thanh toán, hoàn tiền/đối soát tự động.
- Trợ lý du lịch AI toàn diện, tối ưu tuyến đường/ngân sách và đề xuất thay thế.
- Tích hợp đặt chỗ/phương tiện mở rộng, phân tích nâng cao, cộng đồng/đánh giá có kiểm duyệt.

## Ngoài phạm vi cho tới khi có quyết định
- TravelGo tự nắm giữ tiền/vận hành ví điện tử.
- Cam kết phòng trống/giá thực nếu không có API/hợp đồng.
- Tự xác minh đánh giá khi không có nguồn đáng tin.
- Chia sẻ vị trí nền liên tục mặc định.
- AI tự đặt dịch vụ hoặc tự thanh toán mà không có xác nhận rõ ràng.

## Chỉ số thành công – cần PO đặt mục tiêu
- Kích hoạt: tỷ lệ người dùng tạo chuyến và lưu lịch trình đầu tiên.
- Cộng tác: tỷ lệ chuyến có ít nhất 2 thành viên hoạt động.
- Lập kế hoạch: thời gian từ tạo chuyến đến lưu lịch trình.
- Tài chính: tỷ lệ khoản chi có người trả và phân bổ rõ.
- Khám phá: tỷ lệ xem chi tiết địa điểm → thêm vào lịch trình.
- Đặt chỗ: click-out/chuyển đổi hoặc đặt thành công theo nhà cung cấp.
- Chất lượng: phiên không crash, lỗi đồng bộ, tỷ lệ chấp nhận/chỉnh sửa bản nháp AI.

Không đặt mục tiêu số khi chưa có baseline.

## Quyết định sản phẩm
Định hướng tính năng đã được người dùng chọn trong hội thoại; chi tiết mô hình kinh doanh, nhà cung cấp, thanh toán/pháp lý, năng lực MVP và mục tiêu vẫn cần PO/Tech Lead xác nhận.
