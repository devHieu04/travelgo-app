# UC-09 – Ghi nhận khoản chi

- **Tác nhân chính:** Người tổ chức
- **Mục tiêu:** Ghi khoản chi chuyến đi và phân bổ theo quy tắc chia đã duyệt.
- **Liên quan:** FR-13, FR-14, US-13

## Điều kiện trước
- Người tổ chức có quyền tài chính của chuyến.
- Chức năng ghi khoản chi được bật.

## Điểm kích hoạt
Người tổ chức chọn Thêm khoản chi.

## Kịch bản thành công chính
1. Người tổ chức nhập số tiền, tiền tệ, ngày, loại chi, người trả, mô tả và bằng chứng nếu cần.
2. Người tổ chức chọn thành viên/người tham gia và phương pháp chia.
3. Hệ thống kiểm tra số tiền, tiền tệ, quyền và tổng phần phân bổ.
4. Người tổ chức xác nhận.
5. Hệ thống ghi khoản chi vào sổ cùng dữ liệu kiểm toán.
6. Hệ thống tính lại số dư thành viên được phép xem và hiển thị tổng quan mới.

## Luồng thay thế / ngoại lệ
- A1: Số tiền không hợp lệ hoặc bằng 0/âm → từ chối.
- A2: Tổng phần chia khác khoản chi → hiển thị sai lệch và yêu cầu sửa.
- A3: Gửi trùng → dùng cơ chế chống trùng/phát hiện trùng.
- A4: Sửa sau khi ghi → quy trình điều chỉnh/đảo giao dịch được duyệt.
- A5: Chưa xác định thành viên tham gia hoặc quy tắc chia → dừng và yêu cầu chọn theo chính sách PO cho phép.

## Điều kiện sau
- Thành công: khoản chi và phân bổ có thể truy vết.
- Thất bại: sổ quỹ không thay đổi.
