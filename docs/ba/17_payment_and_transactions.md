# Yêu cầu thanh toán và giao dịch

## Định hướng
Hỗ trợ theo giai đoạn: ghi nhận chuyển khoản thủ công, QR/hướng dẫn thanh toán và đối soát nhà cung cấp; sau đó mới tích hợp cổng thanh toán online. “Hỗ trợ tất cả” là định hướng roadmap, không có nghĩa mọi phương thức phải ra mắt trong MVP.

## Loại giao dịch
- Đóng góp quỹ nhóm.
- Thanh toán đặt chỗ (chỉ khi mô hình nhà cung cấp/merchant hỗ trợ).
- Hoàn tiền/đảo giao dịch.
- Bút toán điều chỉnh/quyết toán.

## Vòng đời
Tạo → chờ → đang xử lý/chờ xác minh → thành công hoặc thất bại/hủy; giao dịch thành công có thể chuyển sang hoàn một phần/hoàn toàn theo nhà cung cấp. Chuyển trạng thái phải rõ ràng và có kiểm toán.

## User Story
- Người tổ chức tạo yêu cầu đóng góp với số tiền và hạn góp.
- Thành viên xem hướng dẫn thanh toán và gửi mã tham chiếu/bằng chứng chuyển khoản.
- Người tổ chức/hệ thống xác minh chuyển khoản thủ công và xác nhận.
- Thành viên thanh toán qua QR/nhà cung cấp được hỗ trợ.
- Người dùng xem trạng thái và biên nhận/mã tham chiếu.
- Admin/hỗ trợ xem sự kiện giao dịch và đối soát nhưng không sửa sổ quỹ âm thầm.
- Người dùng xem trạng thái hoàn tiền liên kết giao dịch gốc.

## Tiêu chí chấp nhận
- Hiển thị số tiền/tiền tệ/người nhận/hạn trước khi thanh toán.
- Bằng chứng thủ công ở trạng thái chờ cho tới khi được xác minh có quyền.
- QR chỉ tạo theo định dạng ngân hàng/provider được duyệt; tạo QR không phải bằng chứng đã trả.
- Webhook provider được xác minh chữ ký ở server.
- Event ID/idempotency key trùng không tạo bút toán trùng.
- Giao dịch lỗi/chờ/hủy không tăng số dư quỹ xác nhận.
- Hoàn tiền liên kết giao dịch gốc và tạo bút toán riêng sau khi xác nhận.
- Trạng thái có thể đối soát với nguồn provider/ngân hàng.

## Quy tắc nghiệp vụ
- Không lưu dữ liệu thẻ thô hoặc thông tin bí mật trong app mobile.
- Client không thể tự đánh dấu giao dịch thành công.
- Thanh toán booking và quỹ nhóm là mục đích/sổ riêng.
- TravelGo không giữ tiền/vận hành ví nếu chưa được duyệt pháp lý/provider.
- Cần chính sách tranh chấp, hoàn tiền, chargeback, đối soát và lưu trữ trước khi phát hành.

## Bảo mật/vận hành
TLS; xác minh chữ ký ở server; idempotency; chống replay; quyền tối thiểu; audit log; cảnh báo giao dịch chưa khớp; che PII; quy trình đối soát định kỳ khi áp dụng.

## Câu hỏi mở
Merchant of record; provider/phương thức; phí; thời gian settlement; chuẩn QR; quyền truy cập sao kê/webhook; trách nhiệm hoàn tiền; KYC/AML và rà soát pháp lý; xử lý chargeback/tranh chấp.
