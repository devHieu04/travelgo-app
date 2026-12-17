# UC-04 – Quản lý lịch trình

- **Tác nhân chính:** Người tổ chức / Người biên tập được cấp quyền
- **Mục tiêu:** Xây dựng và cập nhật kế hoạch chuyến đi theo ngày.
- **Liên quan:** FR-07, FR-08, US-08, US-09

## Điều kiện trước
- Tác nhân đã xác thực và là thành viên chuyến.
- Tác nhân có quyền chỉnh sửa lịch trình.

## Điểm kích hoạt
Tác nhân mở lịch trình và chọn thêm/sửa/sắp xếp lại.

## Kịch bản thành công chính
1. Hệ thống hiển thị lịch trình chuyến và ngày được chọn.
2. Tác nhân tìm/chọn địa điểm hoặc nhập thông tin mục lịch trình.
3. Tác nhân đặt ngày/giờ, thứ tự và ghi chú tùy chọn.
4. Hệ thống kiểm tra dữ liệu mục và lịch trình.
5. Tác nhân lưu.
6. Hệ thống cập nhật lịch trình và hiển thị phiên bản mới nhất cho thành viên được cấp quyền.

## Luồng thay thế / ngoại lệ
- A1: Thời gian/ngày hoặc trường bắt buộc không hợp lệ → hiển thị lỗi và giữ bản nháp.
- A2: Tác nhân không có quyền chỉnh sửa → từ chối thay đổi.
- A3: Chỉnh sửa đồng thời → áp dụng chính sách xung đột đã định nghĩa hoặc yêu cầu tải lại.
- A4: Nhà cung cấp địa điểm không khả dụng → cho phép nhập thủ công nếu chính sách sản phẩm hỗ trợ.

## Điều kiện sau
- Thành công: cập nhật lịch trình được lưu và kiểm soát truy cập.
- Thất bại: lịch trình hợp lệ trước đó vẫn nguyên vẹn.

## Câu hỏi mở
Quyền chỉnh sửa của thành viên, xác nhận qua bình chọn, phát hiện trùng giờ và tính thời gian di chuyển cần PO quyết định.
