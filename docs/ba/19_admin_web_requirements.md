# Yêu cầu Admin Web

## Mục tiêu
Cung cấp bảng điều khiển vận hành an toàn cho nền tảng TravelGo. Admin Web đầy đủ là định hướng sản phẩm, nhưng giai đoạn và ranh giới vai trò cần PO phê duyệt.

## Vai trò đề xuất
- Super Admin: quản lý vai trò Admin, cấu hình nền tảng và thao tác rủi ro cao.
- Content Admin: danh mục, điểm đến, bộ sưu tập biên tập và kiểm duyệt.
- Support Admin: xem ngữ cảnh hỗ trợ user/trip/booking/payment với trường nhạy cảm được che.
- Finance/Ops Admin: đối soát và điều tra giao dịch; không sửa sổ quỹ âm thầm.
- Analyst: chỉ xem báo cáo tổng hợp.
Tên vai trò và phân tách nhiệm vụ cần PO/bảo mật duyệt.

## Mô-đun chức năng
1. Dashboard: người dùng, chuyến đang hoạt động, lượt khám phá, tình trạng booking/payment và sự cố.
2. Quản lý người dùng: tìm kiếm, trạng thái, hỗ trợ tài khoản, quy trình role/ban kèm lý do/audit.
3. Kiểm duyệt chuyến/nội dung: nội dung bị báo cáo, ảnh, review và nội dung gửi từ user.
4. Quản lý danh mục: category, destination, bộ sưu tập tuyển chọn, xếp hạng biên tập.
5. Quản lý provider: bật/tắt, tham chiếu credentials, job đồng bộ, quota/sức khỏe.
6. Vận hành booking: tra mã/trạng thái provider, đối soát, ghi chú hỗ trợ; không tự ghi đè trạng thái.
7. Vận hành payment: tra giao dịch, webhook, đối soát, quy trình yêu cầu refund.
8. Báo cáo: sử dụng, funnel, chuyển đổi booking, đối soát thanh toán, kiểm duyệt và KPI vận hành.
9. RBAC: gán vai trò/quyền tối thiểu; có thể yêu cầu phê duyệt thao tác rủi ro cao.
10. Audit/cấu hình: log thao tác Admin, feature flag và cấu hình có kiểm soát.

## User Story
- Super Admin gán quyền Admin theo vai trò.
- Content Admin quản lý danh mục và địa điểm nổi bật.
- Support Admin điều tra vấn đề người dùng với PII giới hạn.
- Finance/Ops Admin đối soát event provider với giao dịch.
- Analyst xem báo cáo tổng hợp không cần dữ liệu cá nhân dư thừa.

## Tiêu chí chấp nhận
- Route/API Admin từ chối user thường ở server.
- Mọi thay đổi đặc quyền ghi actor, target, action, timestamp, reason và outcome.
- Trường nhạy cảm bị che trừ khi quyền/mục đích cho phép.
- Thao tác rủi ro cao cần xác nhận và có thể xác thực lại/phê duyệt thứ hai.
- Admin không xóa/ghi đè bản ghi payment/quỹ bất biến.
- Secret provider lưu trong secret manager; UI chỉ hiện trạng thái đã che.
- Báo cáo hiển thị độ mới và định nghĩa dữ liệu.

## Câu hỏi mở
Ai được khóa user? Có cần phê duyệt kép refund/gán role? Lưu dữ liệu bao lâu? Quyền export? Mặc định cấm giả danh hỗ trợ; nếu cho phép thì phải có thời hạn, đồng ý phù hợp và audit.
