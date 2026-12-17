# UC-08 – Quản lý quỹ nhóm

- **Tác nhân chính:** Người tổ chức
- **Mục tiêu:** Thiết lập và duy trì sổ quỹ chuyến đi.
- **Trạng thái:** Đề xuất; chính sách tài chính TBD
- **Liên quan:** FR-12, FR-13, US-12, US-13

## Điều kiện trước
- Người tổ chức đã xác thực và có quyền tài chính.
- Tính năng tài chính chuyến đi được bật.

## Điểm kích hoạt
Người tổ chức mở Quỹ/Tài chính.

## Kịch bản thành công chính
1. Người tổ chức cấu hình tiền tệ, ngân sách dự kiến, thành viên đủ điều kiện và quy tắc đóng góp.
2. Hệ thống hiển thị nghĩa vụ đóng góp dự kiến.
3. Người tổ chức ghi nhận khoản đóng góp nhận được kèm mã tham chiếu/bằng chứng.
4. Hệ thống đánh dấu chờ xác minh theo chính sách.
5. Khoản đóng góp đã xác minh được ghi vào sổ quỹ.
6. Người tổ chức ghi các khoản chi chung và thông tin phân bổ.
7. Hệ thống kiểm tra tổng phần chia và cập nhật sổ/số dư.
8. Hệ thống hiển thị tổng quan tài chính và nhật ký kiểm toán.

## Luồng thay thế / ngoại lệ
- A1: Số tiền/tiền tệ không hợp lệ → từ chối.
- A2: Khoản đóng góp chưa xác minh → giữ trạng thái chờ, không tính vào số dư xác nhận.
- A3: Mã giao dịch trùng → cảnh báo và ngăn ghi trùng.
- A4: Thành viên không có quyền sửa → từ chối.
- A5: Cần chỉnh sửa → dùng điều chỉnh/đảo giao dịch có nhật ký thay vì xóa lịch sử âm thầm.

## Câu hỏi mở
Khoản góp của người tổ chức, điều chỉnh khi vào/rời nhóm, chia đều hay theo người tham gia, làm tròn, tích hợp thanh toán và chính sách dư/thiếu/hoàn tiền cần PO xác nhận.
