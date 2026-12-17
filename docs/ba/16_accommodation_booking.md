# Yêu cầu lưu trú và đặt chỗ

## Định hướng do người dùng chọn
Hỗ trợ **cả luồng đặt qua nhà cung cấp bên ngoài và đặt trong ứng dụng** khi API/hợp đồng nhà cung cấp thực sự hỗ trợ. Đây là định hướng sản phẩm, không xác nhận rằng OTA nào đã cấp quyền truy cập.

## Yêu cầu tìm kiếm
Tìm theo điểm đến, ngày nhận/trả phòng, số khách/phòng, ngân sách, loại nơi ở, tiện ích và bộ lọc đánh giá được hỗ trợ. Kiểm tra ngày trả sau ngày nhận và giới hạn khách. Kết quả hiển thị nơi ở, phòng/lựa chọn, tổng giá, tiền tệ, thuế/phí nếu có, điều kiện hủy, nhà cung cấp và fetched_at/hạn hết hiệu lực.

## Hai luồng đặt chỗ
### Luồng A – affiliate/deep link
1. Người dùng chọn lựa chọn.
2. TravelGo hiển thị nhà cung cấp, thời điểm giá và điều kiện chính.
3. Người dùng chuyển sang website/ứng dụng nhà cung cấp.
4. TravelGo ghi lượt giới thiệu/click nếu được phép.
5. Không mặc định xác nhận booking nếu callback/ghi nhận từ nhà cung cấp không xác nhận.

### Luồng B – đặt trong ứng dụng
1. Người dùng chọn lựa chọn được nhà cung cấp hỗ trợ.
2. Backend xác minh lại tình trạng còn chỗ/giá.
3. Người dùng nhập thông tin khách và xem tổng tiền/chính sách hủy.
4. Người dùng xác nhận đặt chỗ rõ ràng.
5. Backend tạo booking với idempotency key.
6. Lưu mã tham chiếu và trạng thái nhà cung cấp; xử lý thanh toán theo mô hình provider.
7. Truy vấn/đối soát trạng thái khi timeout hoặc webhook.
8. Chỉ hiển thị đã xác nhận khi nhà cung cấp xác nhận có thẩm quyền.

## User Story
- Với tư cách khách du lịch, tôi có thể tìm nơi ở theo ngày và số khách.
- Với tư cách khách du lịch, tôi có thể so sánh lựa chọn và điều kiện hủy.
- Với tư cách khách du lịch, tôi có thể chuyển sang nhà cung cấp bên ngoài để hoàn tất đặt chỗ.
- Với tư cách khách du lịch, tôi có thể đặt trong ứng dụng nếu provider hỗ trợ.
- Với tư cách Người tổ chức, tôi có thể gắn thông tin booking đã xác nhận vào chuyến.
- Với tư cách khách du lịch, tôi có thể xem mã đặt chỗ, trạng thái và điều kiện hủy.

## Tiêu chí chấp nhận
- Kiểm tra ngày/số khách trước khi tìm kiếm.
- Mỗi lựa chọn có provider và metadata độ mới.
- Hiển thị tổng giá/điều kiện hủy khi được trả; trường chưa rõ ghi rõ.
- Click-out được ghi là bên ngoài; không xác nhận booking giả.
- Booking trong app cần năng lực provider và xác nhận phía server.
- Timeout/trạng thái chưa rõ được đối soát trước khi thử lại; ngăn booking trùng.
- Trạng thái hủy/hoàn theo phản hồi provider và có thể kiểm toán.

## Quy tắc nghiệp vụ / loại trừ
- Tồn kho, giá và tình trạng còn chỗ không được bảo đảm cho tới khi provider xác nhận.
- TravelGo không bịa lựa chọn hoặc coi dữ liệu cache là trực tiếp.
- Cửa sổ hủy, phí, thuế và chính sách khách tùy provider.
- Admin không sửa thủ công trạng thái booking đã xác nhận; dùng quy trình đối soát/hỗ trợ.
- Provider booking, điều khoản affiliate, hoa hồng, độ phủ, hỗ trợ và nghĩa vụ pháp lý cần PO/pháp lý/Tech Lead quyết định.

## Câu hỏi mở
Nhà cung cấp nào? Độ phủ thị trường/nơi ở? OTA thu tiền hay TravelGo dùng merchant account? Ai xử lý hỗ trợ khách hàng, hủy, hoàn, hóa đơn/thuế và tranh chấp?
