# Hợp đồng giao diện Stitch — Đợt đầu

Dùng [danh mục Stitch](../spec.md#danh-mục-màn-hình-và-biến-thể) để đối chiếu ảnh, HTML và các trạng thái. Các đường dẫn dưới đây là route Expo Router dự kiến. Các màn hoạt động trên Android, iOS và web. Dùng [hợp đồng nghiệp vụ đề xuất](domain-api.md) và [hợp đồng Yêu thích](favorites.md) cho dữ liệu.

| ID | Điểm vào và route | Phản hồi và điểm ra |
| --- | --- | --- |
| FE-01 | Tài khoản hoặc Tổng quan trên bản kiểm thử → `/account/sign-in` | Hiển thị luồng OTP có nhãn “Minh họa”. Người dùng có thể thử mã sai, hết hạn và thành công rồi quay lại hoặc mở FE-02. Kết quả OTP minh họa không gửi SMS hoặc cấp phiên. Trên cấu hình kiểm thử, hiển thị lối riêng “Đăng nhập bằng tài khoản thử nghiệm”. Sau khi backend cấp phiên hợp lệ, tự chuyển tới đích nội bộ đã biết của thao tác đang chờ hoặc về Tổng quan. Nếu có lời mời, mở bước xác nhận với lựa chọn chấp nhận hoặc hủy. |
| FE-02 | FE-01 → `/account/sign-up` | Minh họa nhập thông tin và xác minh OTP bằng dữ liệu thử. Hiển thị lỗi trường, mã sai, hết hạn hoặc thành công minh họa. Sau khi hoàn tất hoặc hủy, quay lại FE-01. Luồng không gửi SMS, tạo tài khoản hoặc cấp phiên. |
| FE-03 | Địa điểm → `/places` | Tìm/lọc danh mục thật, mở FE-04 hoặc Yêu thích. Nút tim dùng kho cục bộ theo ID ổn định. Nút “Thêm lịch trình” trên thẻ Mỹ Khê dùng chung thao tác với FE-04 và mở V-01 sau khi ghi thành công. |
| FE-04 | FE-03 → `/places/[placeId]` | Hiện chi tiết từ danh mục, xử lý dữ liệu thiếu/lỗi. Nút Về Khám phá và Đóng quay lại danh mục, giữ tìm kiếm và bộ lọc khi đi từ FE-03. Thêm vào đúng ngày/chuyến theo quyền, đăng nhập nếu cần. |
| FE-05 | Tổng quan, FE-13 hoặc thêm điểm → `/trip` | Đổi ngày, đọc lịch thật, mở Chi phí/Hành lý. Khi thêm điểm, quay lại từ bộ chọn chuyến trở về danh mục hoặc chi tiết đã mở. Từ chuyến đã chọn có thể quay về bộ chọn chuyến mà chưa ghi dữ liệu. Nối mời và chia sẻ theo quyền, bình luận theo điểm nếu áp dụng thiết kế backlog. |
| FE-06 | Tab Chi phí → `/trip/budget` | Hiện ngân sách, khoản chi, phần chia và số dư thật. Mở FE-07/08, hoặc FE-09/10 với nhãn thanh toán minh họa. |
| FE-07 | FE-06 → `/trip/expense` | Nhập khoản chi, người trả, người chia; trình bày V-02/V-03. Ghi thật khi BE xác nhận, về V-04 hoặc hủy. |
| FE-08 | FE-05/06 → `/trip/estimate` | Hiện dự trù/thực chi từ dữ liệu chuyến. Mở từ lịch trình thì quay lại lịch trình. Mở từ sổ chi thì quay lại danh sách dự trù rồi về sổ chi. Hủy ghi thực chi từ màn dự trù quay lại mục đang xem. Sửa dự trù hoặc ghi thực chi theo nguồn đã duyệt. Phân biệt chưa có dữ liệu và lỗi. |
| FE-09 | FE-06 → `/trip/settlement` | Hiện QR phi giao dịch và xác nhận minh họa. Có thể mở V-07/FE-10 hoặc quay lại FE-06. |
| FE-10 | FE-06/09 hoặc V-07 → `/trip/receipt` | Hiện biên lai ghi rõ minh họa. Quay lại sổ chi. Không xuất hoặc chia sẻ bằng chứng giao dịch thật. |
| FE-11 | FE-05 → `/trip/packing` | Đọc/lọc hành lý thật, đánh dấu đã chuẩn bị theo quyền. Mở FE-12 hoặc quay lại. |
| FE-12 | FE-11 → `/trip/packing/new` | Nhập tên, phân công theo quyền, lưu thật và mở lại danh sách hoặc hủy. Trường mở rộng phụ thuộc quyết định dữ liệu. |
| FE-13 | Tài khoản → `/account` | Khách có thể mở giao diện tài khoản và xem luồng minh họa. Trên môi trường kiểm thử, người đã đăng nhập bằng tài khoản cấp sẵn có thể xem hồ sơ, mở FE-14 hoặc đăng xuất theo quyền. Đăng xuất thành công chuyển về Tổng quan ở chế độ khách. Khi thiếu hoặc hết phiên, dữ liệu riêng không hiển thị. Khách vẫn có thể mở Khám phá và Yêu thích. |
| FE-14 | FE-13 → `/account/edit` | Xác thực quyền chủ hồ sơ, lưu trường được duyệt, đọc lại ở FE-13 hoặc hủy. |
| V-01 | FE-05, sau thao tác từ FE-03 hoặc FE-04 | Hiện mục và phản hồi ở ngày 1 sau ghi thành công. Lỗi/thiếu quyền không sinh mục. Đóng phản hồi hoặc quay lại. |
| V-02 | FE-07, tổng phần chia lệch | Hiện chênh lệch, ngăn lưu ở UI và BE. Sửa hoặc hủy. |
| V-03 | FE-07, tổng phần chia khớp | Hiện trạng thái cân bằng, hủy hoặc lưu qua BE. |
| V-04 | FE-06, sau lưu thành công từ FE-07 | Đọc lại khoản chi và số dư thật. Phân biệt ghi lỗi với lỗi đọc lại. |
| V-05 | FE-06, trạng thái khoản trả riêng | Dữ liệu thật chỉ nhận trạng thái chốt từ sổ chi hợp lệ. Nếu chưa có ca thật, tái hiện bằng dữ liệu minh họa tách riêng. |
| V-06 | FE-06, trạng thái quyết toán xong | Hiển thị theo số dư và sổ chi hợp lệ hoặc qua ca minh họa tách riêng. Không tự chốt nợ khi xem. |
| V-07 | FE-09, ca đối soát | Dùng trạng thái minh họa chờ/nhận diện/lỗi, quay lại FE-06 hoặc mở FE-10. |
| P-01/P-02 | Hai nguồn tham chiếu của cùng prototype | Đối chiếu FE-03/05/06/07/09/11/13, không nhân đôi màn. |

Đường vào của khách, Khám phá và Yêu thích không phụ thuộc phiên. Khi phiên thiếu hoặc hết hạn ở thao tác riêng tư trên bản kiểm thử, đưa người dùng tới lối đăng nhập tài khoản thử nghiệm hoặc cho phép quay lại. Ngoài môi trường kiểm thử, lối đăng nhập thử nghiệm không khả dụng. Quyền của từng tài nguyên luôn kiểm tra ở BE. Trạng thái lỗi backend, không đủ quyền và dữ liệu rỗng phải phân biệt được. Nội dung thanh toán minh họa có nhãn rõ và không sửa dữ liệu nghiệp vụ.
