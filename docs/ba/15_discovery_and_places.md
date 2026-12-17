# Yêu cầu khám phá và địa điểm

## Phạm vi
Khám phá điểm tham quan, nhà hàng, quán cà phê, địa điểm ăn uống, khu vui chơi và hoạt động.

## Luồng chức năng
1. Người dùng chọn danh mục/điểm đến/khu vực hoặc nhập từ khóa.
2. Nhà cung cấp tìm kiếm trả kết quả ứng viên kèm mã nhà cung cấp và metadata nguồn.
3. Người dùng lọc theo tiêu chí được hỗ trợ (danh mục, khoảng giá, đánh giá, khoảng cách, trạng thái mở cửa).
4. Trang chi tiết hiển thị tên, mô tả, địa chỉ, bản đồ, ảnh, giờ, giá, đánh giá, liên hệ và nguồn/thời điểm lấy dữ liệu nếu có.
5. Người dùng lưu yêu thích, chia sẻ địa điểm hoặc thêm vào chuyến/ngày.
6. Người dùng có thể gửi chỉnh sửa/báo cáo; áp dụng quy tắc kiểm duyệt.

## User Story
- Với tư cách khách du lịch, tôi muốn khám phá địa điểm nổi bật theo điểm đến/danh mục để tìm ý tưởng chuyến đi.
- Với tư cách khách du lịch, tôi muốn lọc nhà hàng theo món ăn và ngân sách để chọn bữa phù hợp.
- Với tư cách khách du lịch, tôi muốn xem lựa chọn giải trí theo loại/độ tuổi/giá khi có để chọn hoạt động.
- Với tư cách khách du lịch, tôi muốn xem nguồn và độ mới dữ liệu để đánh giá độ tin cậy.
- Với tư cách Người tổ chức, tôi muốn thêm địa điểm đã tìm vào một ngày trong lịch trình.
- Với tư cách Admin, tôi muốn quản lý danh mục và bộ sưu tập biên tập nội bộ.

## Tiêu chí chấp nhận
- Tìm kiếm hỗ trợ trạng thái trống/đang tải/thành công/không có kết quả/lỗi.
- Kết quả chỉ hiển thị trường do nhà cung cấp trả hoặc được biên tập nội bộ.
- Không tự tạo đánh giá, giá hoặc giờ mở cửa còn thiếu.
- Dữ liệu cũ được đánh dấu; giữ mã nhà cung cấp để cập nhật/khử trùng lặp.
- Thêm vào chuyến cần quyền thành viên và ngày chuyến hợp lệ.
- Thay đổi của Admin có kiểm toán và không ghi đè dữ liệu nguồn của nhà cung cấp khi thiếu provenance.

## Quy tắc nghiệp vụ
- Taxonomy danh mục và xếp hạng “xu hướng” là quyết định của PO.
- “Phổ biến/nổi bật” phải có chỉ số xác định (lượt xem, lưu, mức phổ biến từ provider hoặc biên tập); không hàm ý xu hướng trực tiếp nếu không có dữ liệu.
- Đánh giá từ provider và do người dùng tạo phải được gắn nhãn riêng.
- Tuân thủ giấy phép và ghi công hình ảnh/media.
- Quyền vị trí là tùy chọn; tìm điểm đến thủ công vẫn có.

## Trường biên tập Admin
Danh mục, điểm đến, tiêu đề biên tập, tham chiếu địa điểm, thứ tự hiển thị, khoảng thời gian xuất bản, trạng thái, ngôn ngữ, người tạo, updated_at, nguồn và lịch sử kiểm toán.

## Phụ thuộc/câu hỏi mở
Chọn provider, giấy phép dữ liệu, quota/chi phí API, độ phủ địa lý, chính sách đánh giá, kiểm duyệt, quy trình biên tập và xếp hạng tìm kiếm.
