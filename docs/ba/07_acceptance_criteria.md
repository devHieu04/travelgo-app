# Tiêu chí chấp nhận – Bộ nền tảng

Sử dụng cấu trúc Given/When/Then; QA cần mở rộng thành kiểm thử tích cực, tiêu cực, biên và phân quyền.

## Chuyến đi và lịch trình
- Với người dùng đã xác thực, khi gửi ngày/thông tin chuyến hợp lệ, hệ thống tạo chuyến và liên kết với Owner.
- Với ngày kết thúc trước ngày bắt đầu, khi lưu, hệ thống chặn và giải thích lỗi.
- Với người dùng không có quyền sửa, khi thay đổi lịch trình, server từ chối yêu cầu.
- Với kết quả địa điểm có nguồn/fetched_at, khi hiển thị chi tiết, nguồn và thời điểm cập nhật được thể hiện khi có.

## Khám phá
- Với từ khóa/danh mục/khu vực, khi tìm kiếm, kết quả phù hợp bộ lọc mà nhà cung cấp hỗ trợ.
- Khi nhà cung cấp không có kết quả/lỗi, hiển thị trạng thái trống/lỗi và thử lại.
- Khi kết quả thiếu đánh giá/giá/giờ mở cửa, giao diện không bịa hoặc ngụ ý các trường đó.
- Khi người dùng thêm địa điểm, địa điểm liên kết với chuyến/ngày được chọn và vẫn chỉnh sửa được.

## Bình chọn
- Với bình chọn đang mở và thành viên đủ điều kiện, khi gửi phiếu hợp lệ, phiếu được lưu một lần và số liệu cập nhật.
- Với bình chọn đã đóng hoặc người không đủ điều kiện, thao tác bị từ chối kèm lý do.
- Kết quả bình chọn không được coi là lịch trình cuối cho tới khi Người tổ chức xác nhận.

## Ngân sách/quỹ/chia khoản
- Khi Người tổ chức tạo quỹ với thành viên đủ điều kiện, nghĩa vụ được tạo theo quy tắc đã duyệt.
- Khi ghi khoản góp thủ công, trạng thái và bằng chứng/mã tham chiếu được lưu; chờ xác minh không tính vào số dư xác nhận.
- Khi chia khoản chi, tổng phần phân bổ bằng tổng chi sau làm tròn.
- Khi khoản chi đã xác nhận được sửa/hủy, hệ thống tạo đảo/điều chỉnh và lịch sử kiểm toán thay vì xóa lịch sử sổ.
- Khi quyết toán chuyến, báo cáo hiển thị đóng góp, chi phí, số dư và khoản chưa xử lý; dư/hoàn tiền theo chính sách PO duyệt.

## Đặt chỗ
- Khi nhà cung cấp trả lựa chọn, người dùng thấy tiền tệ, điều kiện, nhà cung cấp và thời điểm cập nhật khi có.
- Với click-out affiliate, ứng dụng ghi rõ đặt chỗ bên ngoài và không hiển thị trạng thái đã xác nhận.
- Khi yêu cầu đặt trong ứng dụng thành công ở nhà cung cấp, mã booking/trạng thái được lưu ở server.
- Khi timeout/phản hồi chưa rõ, ứng dụng hiển thị chờ xác minh và kiểm tra trạng thái trước khi cho thử lại.
- Khi nhà cung cấp không hỗ trợ đặt trong ứng dụng, thao tác mua trong app không khả dụng; có thể cung cấp click-out.

## Thanh toán
- Khi thanh toán đang chờ/thất bại/hủy, số dư quỹ xác nhận không thay đổi.
- Khi sự kiện thanh toán hợp lệ đã xác minh, khoản đóng góp được xác nhận đúng một lần.
- Khi webhook trùng, sổ quỹ không tăng hai lần.
- Khi hoàn tiền, khoản hoàn liên kết giao dịch gốc và chỉ phản ánh sau khi trạng thái được xác minh.

## Admin
- Với người không phải Admin, khi mở route/API quản trị, quyền truy cập bị từ chối ở server.
- Khi Admin thực hiện thay đổi nhạy cảm, người thao tác, hành động, đối tượng, thời gian và kết quả được ghi nhật ký.
- Khi vai trò Admin không có quyền, thay đổi bị từ chối.
- Khi Admin xem bản ghi tài chính, sổ giao dịch không được sửa âm thầm.

## Ngoại tuyến/vị trí/nhật ký/ảnh/AI
- Khi xem chuyến cache ngoại tuyến, lịch trình và mã booking đã lưu xem được kèm thời điểm đồng bộ cuối.
- Khi thao tác tài chính ngoại tuyến, ứng dụng chặn và yêu cầu kết nối lại.
- Khi chia sẻ vị trí tắt/hết hạn/dừng, người nhận không thấy vị trí mới.
- Khi tải ảnh, áp dụng kiểm tra/đồng ý; kết quả được gắn nhãn gợi ý kèm độ tin cậy khi có.
- Khi AI trả bản nháp, người dùng có thể sửa/từ chối; không đặt chỗ/thanh toán nếu chưa xác nhận.
- Khi AI/nhà cung cấp lỗi, người dùng nhận thông báo rõ và phương án dự phòng; không tạo bản ghi trùng.
