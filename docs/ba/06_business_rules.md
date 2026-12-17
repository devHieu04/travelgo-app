# Quy tắc nghiệp vụ

> Bộ quy tắc đề xuất nền tảng; các quy tắc đánh dấu TBD cần PO/pháp lý/nhà cung cấp xác nhận.

## Chuyến đi và cộng tác
- BR-TRIP-01: Ngày kết thúc >= ngày bắt đầu.
- BR-TRIP-02: Mỗi chuyến có một Owner/Người tổ chức tại một thời điểm.
- BR-TRIP-03: Dữ liệu chuyến riêng tư chỉ hiển thị với thành viên được cấp quyền.
- BR-TRIP-04: Kiểm tra quyền chạy ở backend; ẩn giao diện không phải là phân quyền.
- BR-COL-01: Token mời ngẫu nhiên, có hạn, thu hồi được và dùng một lần hoặc tái sử dụng theo chính sách.
- BR-VOTE-01: Chỉ thành viên đang hoạt động mới được bình chọn.
- BR-VOTE-02: Điều kiện bình chọn, chọn một/nhiều và thời điểm đóng được lưu cùng poll.
- BR-VOTE-03: Kết quả bình chọn chỉ mang tính tham khảo; Người tổ chức ghi quyết định cuối.

## Khám phá và nội dung
- BR-PLC-01: Dữ liệu do nhà cung cấp quản lý giữ mã nhà cung cấp/nguồn và fetched_at.
- BR-PLC-02: Giá, giờ mở cửa, đánh giá và tình trạng còn chỗ hiển thị thời điểm cập nhật khi biết.
- BR-PLC-03: Không trình bày dữ liệu nhà cung cấp là TravelGo đã xác minh nếu không có quy trình xác minh.
- BR-PLC-04: Nội dung do người dùng gửi được kiểm duyệt theo chính sách công bố.
- BR-IMG-01: Kết quả nhận diện ảnh là gợi ý, không phải nhận diện chắc chắn; người dùng xác nhận.

## Đặt chỗ
- BR-BOOK-01: Chỉ hiển thị lựa chọn đặt chỗ khi nhà cung cấp trả dữ liệu.
- BR-BOOK-02: Giá/tình trạng còn chỗ có thể thay đổi cho tới khi nhà cung cấp xác nhận.
- BR-BOOK-03: Đặt trong ứng dụng cần API/hợp đồng nhà cung cấp được duyệt và luồng hủy/hoàn được hỗ trợ.
- BR-BOOK-04: Trạng thái booking dựa trên phản hồi/truy vấn nhà cung cấp, không dựa vào khai báo client.
- BR-BOOK-05: Lưu mã booking và bản chụp điều kiện khi hợp đồng cho phép.
- BR-BOOK-06: Click-out affiliate không phải đặt chỗ đã xác nhận.
- BR-BOOK-07: Timeout/trạng thái chưa rõ cần đối soát trước khi thử lại.

## Quỹ, chi phí và chia khoản
- BR-FUND-01: Tối đa một quỹ đang hoạt động mỗi chuyến, trừ khi PO duyệt nhiều quỹ.
- BR-FUND-02: Theo baseline, chỉ Người tổ chức quản lý quỹ.
- BR-FUND-03: Đóng góp đều là mặc định; nhóm thành viên đủ điều kiện và ngoại lệ phải rõ ràng.
- BR-FUND-04: Nghĩa vụ đóng góp của Người tổ chức chưa chốt.
- BR-FUND-05: Trạng thái đóng góp: đến hạn, một phần, đã trả, chờ xác minh, thất bại, hoàn tiền, vô hiệu.
- BR-FUND-06: Chỉ khoản đóng góp xác nhận mới tăng số dư quỹ đã xác nhận.
- BR-FUND-07: Khoản chi chung chỉ phân bổ cho người được chọn tham gia.
- BR-FUND-08: Tổng phần chia phải bằng chính xác tổng chi sau điều chỉnh làm tròn.
- BR-FUND-09: Chi phí cá nhân không đưa vào quỹ nhóm trừ khi được xác định là chi chung.
- BR-FUND-10: Số dư = đóng góp xác nhận − chi phí quỹ xác nhận − hoàn/điều chỉnh xác nhận, tính theo sổ giao dịch.
- BR-FUND-11: Bút toán tài chính đã xác nhận là bất biến; sửa bằng đảo/điều chỉnh có nhật ký.
- BR-FUND-12: Chính sách dư/thiếu cuối chuyến TBD; không tự động hoàn tiền/thu thêm khi chưa duyệt.
- BR-FUND-13: Mọi thay đổi tài chính có người thực hiện, thời gian, lý do và nhật ký kiểm toán.

## Thanh toán
- BR-PAY-01: Client không tự đánh dấu thanh toán online thành công.
- BR-PAY-02: Backend xác minh callback/chữ ký nhà cung cấp và truy vấn trạng thái khi cần.
- BR-PAY-03: Xử lý webhook/sự kiện theo cơ chế idempotent.
- BR-PAY-04: Giao dịch đang chờ/thất bại/hủy không tăng số dư xác nhận.
- BR-PAY-05: Hoàn tiền tham chiếu giao dịch gốc và có trạng thái riêng.
- BR-PAY-06: Không lưu thông tin thẻ thô hoặc secret nhà cung cấp trong client.
- BR-PAY-07: TravelGo không mặc định được phép giữ tiền khách/vận hành ví; mô hình pháp lý/nhà cung cấp cần rà soát.
- BR-PAY-08: QR chuyển khoản không tự động xác nhận nếu nhà cung cấp/ngân hàng không hỗ trợ đối soát.

## Admin và quyền riêng tư
- BR-ADM-01: Vai trò Admin theo nguyên tắc quyền tối thiểu và phân tách trách nhiệm.
- BR-ADM-02: Thao tác nhạy cảm cần nhật ký; thao tác rủi ro cao có thể cần xác thực lại/phê duyệt.
- BR-ADM-03: Admin truy cập dữ liệu riêng tư theo mục đích giới hạn và có kiểm toán.
- BR-LOC-01: Chia sẻ vị trí tự nguyện, giới hạn người xem/thời gian và có thể dừng.
- BR-LOC-02: Không mặc định chia sẻ vị trí chính xác với thành viên/Admin không được phép.
- BR-OFF-01: Dữ liệu cache ghi thời điểm đồng bộ cuối; server là nguồn dữ liệu chính.
- BR-OFF-02: Chỉnh sửa ngoại tuyến phải xử lý xung đột; thao tác tài chính/thanh toán chỉ online.
- BR-AI-01: AI chỉ tư vấn; người dùng xem xét trước khi lưu/thực hiện.
- BR-AI-02: AI không được bịa giá hiện hành, tình trạng còn chỗ, giờ mở cửa hoặc xác nhận booking.
- BR-AI-03: Tôn trọng ràng buộc an toàn/sở thích người dùng và nêu mức độ không chắc chắn.

## Quyết định còn bỏ ngỏ
Người tổ chức có góp không; thành viên vào/rời; trẻ em/ngoại lệ; dư/thiếu; thay đổi khoản góp sau thanh toán; tiền tệ/làm tròn; nhà cung cấp đặt chỗ/hủy; nhà cung cấp thanh toán/mô hình pháp lý; phân loại vai trò Admin; lưu vị trí; lưu ảnh; xử lý xung đột ngoại tuyến; nhà cung cấp AI/chi phí/lưu dữ liệu.
