# UC-11 – Đặt dịch vụ

- **Tác nhân chính:** Người dùng
- **Tác nhân hỗ trợ:** Nhà cung cấp dịch vụ đặt chỗ bên ngoài
- **Mục tiêu:** Tiếp tục đặt dịch vụ đã chọn với nhà cung cấp
- **Trạng thái:** Đề xuất liên kết ngoài; đặt trong ứng dụng phụ thuộc tích hợp
- **Liên quan:** FR-16, FR-17, US-15

## Điều kiện trước
Người dùng đã chọn dịch vụ và ngày/thông tin liên quan; có lựa chọn nhà cung cấp.

## Điểm kích hoạt
Người dùng chọn Đặt / Tiếp tục với nhà cung cấp.

## Kịch bản thành công chính – Bên ngoài
1. Hệ thống hiển thị nhà cung cấp và thông tin dịch vụ, thời điểm giá và điều kiện khi có.
2. Người dùng chọn dịch vụ.
3. TravelGo mở website/ứng dụng nhà cung cấp.
4. Người dùng hoàn tất đặt chỗ với nhà cung cấp.
5. TravelGo chỉ lưu trạng thái nếu nhận được xác nhận đáng tin cậy hoặc người dùng ghi chú rõ là chưa xác minh.

## Kịch bản trong ứng dụng – Có điều kiện
1. Backend xác minh lại tình trạng còn chỗ và giá.
2. Hệ thống hiển thị thông tin khách, tổng tiền, điều kiện hủy và trách nhiệm thanh toán.
3. Người dùng xác nhận rõ ràng.
4. Hệ thống gửi yêu cầu đặt chỗ có cơ chế chống trùng.
5. Hệ thống đối soát phản hồi của nhà cung cấp.
6. Lưu trạng thái đã xác nhận; trạng thái chờ/chưa rõ được gắn nhãn và đối soát trước khi thử lại.

## Luồng thay thế / ngoại lệ
- Dịch vụ hết hạn hoặc giá thay đổi → làm mới và yêu cầu người dùng rà soát.
- Nhà cung cấp không khả dụng → hiển thị lỗi; không khẳng định đã đặt.
- Phản hồi đang chờ/chưa rõ → không thử lại mù quáng.
- Thanh toán/đặt chỗ thất bại → hiển thị đúng trạng thái và kênh hỗ trợ nhà cung cấp.

## Câu hỏi mở
Hợp đồng/API nhà cung cấp, thu tiền, hủy/hoàn, trách nhiệm hỗ trợ và đồng bộ trạng thái cần PO/Tech Lead xác nhận.
