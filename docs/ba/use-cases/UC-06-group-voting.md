# UC-06 – Bình chọn nhóm

- **Tác nhân chính:** Thành viên
- **Tác nhân hỗ trợ:** Người tổ chức
- **Mục tiêu:** Giúp nhóm lựa chọn địa điểm/hoạt động được đề xuất.
- **Trạng thái:** Hạng mục dự kiến; quy tắc bình chọn TBD
- **Liên quan:** FR-10, US-10

## Điều kiện trước
- Người dùng là thành viên đang hoạt động của chuyến.
- Bình chọn được bật và cuộc bình chọn đang mở.

## Điểm kích hoạt
Thành viên mở cuộc bình chọn và gửi phiếu.

## Kịch bản thành công chính
1. Hệ thống hiển thị lựa chọn, thời gian kết thúc và quy tắc áp dụng.
2. Thành viên chọn lựa chọn.
3. Hệ thống kiểm tra tư cách thành viên, trạng thái cuộc bình chọn và giới hạn phiếu.
4. Hệ thống ghi nhận phiếu.
5. Hệ thống cập nhật kết quả được phép hiển thị.
6. Người tổ chức xem kết quả và quyết định bước tiếp theo theo chính sách sản phẩm.

## Luồng thay thế / ngoại lệ
- A1: Cuộc bình chọn đã đóng → từ chối phiếu và hiển thị trạng thái cuối.
- A2: Phiếu trùng/đổi phiếu → hành vi phụ thuộc chính sách được PO duyệt.
- A3: Người dùng không phải thành viên → từ chối truy cập.
- A4: Hòa phiếu/không đủ số người tham gia → hiển thị kết quả, không tự đặt người thắng.

## Câu hỏi mở
Chọn một/nhiều đáp án, bình chọn ẩn/công khai, đổi phiếu, hạn chót, xử lý hòa và việc kết quả tự xác nhận lịch trình cần PO xác nhận.
