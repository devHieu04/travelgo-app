# Lộ trình bàn giao và cổng phát hành

> Lộ trình là đề xuất lập kế hoạch, không phải cam kết mọi tính năng sẽ phát hành trong một đồ án. PO chọn phạm vi MVP theo năng lực nhóm.

## MVP – kiểm chứng giá trị cốt lõi
- Tài khoản/hồ sơ, CRUD chuyến, thành viên/lời mời.
- Khám phá địa điểm, nhà hàng, cà phê, vui chơi với metadata provider.
- Lịch trình, bản đồ nền và yêu thích.
- Bình chọn cơ bản.
- Ngân sách, quỹ nhóm thủ công, xác minh góp thủ công, nhập chi phí và chia hóa đơn.
- Thông báo trong ứng dụng.
- Bản nháp lịch trình AI có người dùng rà soát.
- Có thể cần quyền vận hành Admin tối thiểu nội bộ; Admin Web đầy đủ thuộc Giai đoạn 2.

**Cổng hoàn tất MVP:** demo xuyên suốt tạo chuyến → khám phá/thêm địa điểm → cộng tác/bình chọn → lịch trình → ghi góp/chi → xem số dư; kiểm thử quyền/bảo mật đạt; nguồn/thời điểm cập nhật provider hiển thị; không còn lỗi nghiêm trọng chưa xử lý.

## Giai đoạn 2 – thương mại và trợ lý chuyến đi
- Tìm/so sánh nơi lưu trú.
- Click-out affiliate và đặt trong app khi hợp đồng/API provider cho phép.
- Hướng dẫn thanh toán QR và đối soát.
- Admin Web đầy đủ.
- Ngoại tuyến chỉ đọc, nhật ký, chia sẻ vị trí tự nguyện, tìm ảnh.
- Push/email và đồng bộ trạng thái booking.

**Cổng Giai đoạn 2:** hợp đồng provider và sandbox đã kiểm thử; trách nhiệm hủy/hoàn/hỗ trợ được ghi rõ; đối soát thanh toán và idempotency đã test; RBAC/audit Admin đạt; quyền riêng tư/lưu giữ được duyệt.

## Giai đoạn 3 – trí tuệ nâng cao và mở rộng
- Cổng thanh toán và tự động hoàn tiền với provider hỗ trợ.
- Trợ lý AI hội thoại đầy đủ, tối ưu tuyến/ngân sách và lựa chọn thay thế.
- Tích hợp phương tiện, cá nhân hóa/phân tích nâng cao, cộng đồng/đánh giá.

**Cổng Giai đoạn 3:** kinh tế đơn vị/chi phí provider được kiểm chứng; đánh giá AI và ngưỡng an toàn đạt; có giám sát/hỗ trợ vận hành; rà soát pháp lý/bảo mật hoàn tất.

## Phụ thuộc và rủi ro
- Booking trong app phụ thuộc API OTA/provider, tồn chỗ, dữ liệu khách, thanh toán/hủy và hợp đồng thương mại.
- QR/payment phụ thuộc đối soát ngân hàng/provider, đăng ký merchant và mô hình pháp lý.
- Admin đầy đủ cần RBAC, audit, chính sách hỗ trợ và quản trị dữ liệu.
- Chỉnh sửa ngoại tuyến cần chiến lược xung đột; chỉ đọc ít rủi ro hơn.
- Chia sẻ vị trí/tìm ảnh cần đồng ý rõ, lưu giữ và kiểm soát quyền.
- AI cần dữ liệu grounding, kiểm soát chi phí, rà soát riêng tư và đánh giá.

## Lập kế hoạch phát hành
PO chịu trách nhiệm phạm vi MVP và thứ tự backlog. Developers ước lượng/chọn việc theo Sprint. BA duy trì truy vết và quyết định còn bỏ ngỏ. Không đưa Story vào Sprint khi phụ thuộc/tiêu chí chấp nhận chưa rõ.
