# UC-03 – Mời thành viên

- **Tác nhân chính:** Người tổ chức
- **Tác nhân phụ:** Người được mời
- **Mục tiêu:** Mời mọi người cộng tác trong chuyến đi.
- **Liên quan:** FR-05, FR-06, US-06, US-07

## Điều kiện trước
- Người tổ chức đã xác thực và có quyền truy cập chuyến.
- Chức năng mời được bật.

## Điểm kích hoạt
Người tổ chức chọn Mời thành viên.

## Kịch bản thành công chính
1. Người tổ chức chọn cách mời và nhập thông tin người được mời.
2. Hệ thống kiểm tra dữ liệu mời và quyền Người tổ chức.
3. Hệ thống tạo lời mời và hiển thị trạng thái/liên kết theo chính sách.
4. Người được mời mở lời mời.
5. Hệ thống kiểm tra trạng thái và thời hạn lời mời.
6. Người được mời chấp nhận.
7. Hệ thống tạo tư cách thành viên với vai trò được phép.
8. Chuyến đi xuất hiện với người được mời và trạng thái lời mời được cập nhật.

## Luồng thay thế / ngoại lệ
- A1: Lời mời sai/hết hạn/đã thu hồi → từ chối và giải thích bước tiếp theo an toàn.
- A2: Người được mời đã là thành viên → hiển thị tư cách hiện tại.
- A3: Gửi lời mời thất bại → hiển thị trạng thái và cho phép thử lại có quyền.
- A4: Người tổ chức thu hồi trước khi chấp nhận → không cho chấp nhận lời mời.

## Điều kiện sau
- Thành công: tư cách thành viên hoạt động với vai trò được gán.
- Thất bại: không tạo tư cách thành viên trái phép.

## Câu hỏi mở
Kênh mời, thời hạn, gửi lại/thu hồi, giới hạn thành viên, gán vai trò và việc tham gia/rời chuyến sau khi thiết lập quỹ cần PO xác nhận.
