# TravelGo · Quyết định ngày 17/12/2026

Áp dụng cho cả app và API. Bảng này cập nhật các điểm còn mở trong [đối chiếu ban đầu](REVIEW.md). Chạy migration và cập nhật API trước app.

| Giai đoạn | Quy tắc và cách kiểm tra |
|---|---|
| [4 · Quỹ nhóm](https://github.com/devHieu04/travelgo-app/issues/19) | Chủ giữ quỹ. Mặc định mọi người góp đều, chủ điều chỉnh riêng được. Thử góp nhiều lần, xác nhận thủ công hoặc qua SePay Sandbox với mã QG. Chi quỹ tách khỏi khoản ứng cá nhân. Chặn đóng khi còn khoản chờ. Chia đều dư hoặc thiếu cho thành viên hiện tại kể cả chủ, phần lẻ từng đồng phân bổ theo thứ tự ID. |
| [5 · Cộng tác](https://github.com/devHieu04/travelgo-app/issues/20) | Editor sửa lịch và mở bình chọn khi lên kế hoạch. Thành viên đề xuất và đổi phiếu trước hạn. Chỉ chủ chốt. Kiểm tra trạng thái đọc thông báo trong app. |
| [6 · Khám phá](https://github.com/devHieu04/travelgo-app/issues/21) | Xem điểm theo ngày trên OpenStreetMap, lọc trên các trang đã tải, chia sẻ và báo sai. Quản trị viên bổ sung nguồn và xác minh. |
| [7 · Tài khoản](https://github.com/devHieu04/travelgo-app/issues/22) | Ghi nhận đồng ý phiên bản v1 khi đăng ký. Avatar dùng URL HTTPS. CLI tại máy API kết nối tài khoản Zalo riêng. Cho thử lại trên cùng kênh khi gửi lỗi. |
| [8 · Quản trị](https://github.com/devHieu04/travelgo-app/issues/23) | Trang /admin của API hiển thị cấu hình kênh, báo cáo, lịch sử tài chính và thao tác. Kiểm tra người vận hành không thể đổi quyền hoặc khóa người dùng. |
| [9 · Trong chuyến](https://github.com/devHieu04/travelgo-app/issues/24) | Lịch chỉ đọc lưu theo phiên trong 24 giờ. Nhật ký ảnh riêng hoặc chia sẻ nhóm. Vị trí tự nguyện 15 hoặc 60 phút, dừng khi rời màn hình hoặc app vào nền. Tự ẩn sau 60 giây mất cập nhật. |

## Trước khi phát hành

Kiểm tra SePay Test Mode với tài khoản và webhook môi trường thử. Xác minh quyền ảnh, vị trí và mở lịch khi mất mạng trên thiết bị iOS và Android. Cần nội dung điều khoản và chính sách bảo mật được duyệt cho phiên bản v1. Thư viện Zalo cá nhân không chính thức, chỉ dùng tài khoản thử đã được phép.
