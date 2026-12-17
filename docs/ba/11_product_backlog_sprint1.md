# Product Backlog và lộ trình bàn giao

> Ưu tiên/giai đoạn là đề xuất. PO chịu trách nhiệm sắp xếp; Developers ước lượng và chọn phạm vi Sprint sau refinement/năng lực.

## Epic
EPIC-01 Danh tính & Hồ sơ; EPIC-02 Chuyến đi; EPIC-03 Lịch trình; EPIC-04 Khám phá; EPIC-05 Cộng tác/Bình chọn; EPIC-06 Ngân sách/Quỹ/Chia; EPIC-07 AI; EPIC-08 Đặt chỗ; EPIC-09 Thanh toán; EPIC-10 Admin Web; EPIC-11 Thông báo; EPIC-12 Ngoại tuyến; EPIC-13 Nhật ký; EPIC-14 Vị trí; EPIC-15 Tìm ảnh; EPIC-16 Bảo mật/Chất lượng.

## Backlog ứng viên MVP
| ID | User Story | Ưu tiên | Phụ thuộc |
|---|---|---|---|
| US-01 | Người dùng đăng nhập để quản lý chuyến | Bắt buộc | Auth |
| US-02 | Organizer tạo/sửa chuyến | Bắt buộc | Schema/RLS |
| US-03 | Organizer mời thành viên và gán vai trò cơ bản | Bắt buộc | Membership |
| US-04 | Thành viên xem chuyến chung theo quyền | Bắt buộc | RLS |
| US-05 | Người dùng tìm địa điểm/ăn uống/giải trí | Bắt buộc | Provider địa điểm |
| US-06 | Người dùng xem nguồn/độ mới và lưu địa điểm | Nên có | Provider |
| US-07 | Organizer lập lịch trình theo ngày | Bắt buộc | Trip |
| US-08 | Thành viên bình chọn địa điểm/kế hoạch | Nên có | Poll |
| US-09 | Organizer đặt ngân sách và mục tiêu quỹ | Nên có | Fund |
| US-10 | Organizer ghi góp/chi thủ công | Nên có | Ledger |
| US-11 | Thành viên xem trạng thái góp/chi cá nhân | Nên có | Membership |
| US-12 | Organizer chia khoản chi và xem số dư | Nên có | Quy tắc chia |
| US-13 | Người dùng tạo/chỉnh sửa bản nháp lịch trình AI | Nên có | Provider AI |
| US-14 | Người dùng nhận thông báo trong app về chuyến/quỹ | Nên có | Notification |
| US-15 | Người dùng xem vị trí địa điểm trên bản đồ | Nên có | Maps |

## Backlog Giai đoạn 2
US-21 Tìm nơi lưu trú và so sánh lựa chọn; US-22 chuyển sang nhà cung cấp affiliate; US-23 đặt trong app khi API/hợp đồng cho phép; US-24 quản lý trạng thái/hủy đặt chỗ; US-25 tạo hướng dẫn đóng góp QR; US-26 đối soát chuyển khoản/thanh toán; US-27 Admin Web dashboard và vận hành người dùng/vai trò/nội dung/provider; US-28 tải chuyến ngoại tuyến; US-29 nhật ký kèm media; US-30 chia sẻ vị trí tự nguyện có thời hạn; US-31 tìm địa điểm bằng ảnh; US-32 thông báo push/email.

## Backlog Giai đoạn 3
US-41 cổng thanh toán đa nhà cung cấp và tự động hoàn tiền; US-42 trợ lý du lịch AI nâng cao; US-43 tối ưu tuyến và ngân sách; US-44 tích hợp tìm/đặt phương tiện; US-45 đánh giá/cộng đồng có kiểm duyệt; US-46 phân tích và cá nhân hóa nâng cao.

## Đề xuất mục tiêu Sprint 1
Người dùng đã đăng nhập có thể tạo chuyến, thêm mục lịch trình và lưu dữ liệu có kiểm tra quyền. Không đưa đặt chỗ/thanh toán vào trước khi luồng chuyến cốt lõi và bảo mật ổn định.

## Trình tự Sprint gợi ý
- Sprint 1: xác thực, CRUD chuyến, RLS, giao diện cơ bản.
- Sprint 2: lịch trình, tích hợp khám phá và bản đồ nền.
- Sprint 3: thành viên/lời mời, bình chọn, thông báo.
- Sprint 4: ngân sách, ghi quỹ thủ công, tính chia.
- Sprint 5: bản nháp lịch trình AI và chất lượng/bảo mật.

Độ dài Sprint/năng lực/ước lượng do nhóm quyết định; trình tự chỉ minh họa, không phải cam kết.

## Definition of Ready (Điều kiện sẵn sàng)
Story có người dùng/giá trị, phạm vi, tiêu chí chấp nhận, phụ thuộc, tác động dữ liệu/quyền riêng tư, trạng thái UX, trường hợp lỗi và ước lượng.

## Definition of Done (Điều kiện hoàn thành)
Code được review; test đạt; test RLS/quyền đạt; analytics/logging khi cần; tài liệu cập nhật; tiêu chí chấp nhận đạt; không có lỗi bảo mật nghiêm trọng đã biết; Increment có thể demo.
