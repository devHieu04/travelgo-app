# TravelGo – Tài liệu yêu cầu sản phẩm (PRD)

- Phiên bản: 1.0 – Đề xuất BA
- Trạng thái: Đề xuất; cần PO xác nhận
- Sản phẩm: TravelGo – lập kế hoạch và cộng tác cho các chuyến du lịch nội địa theo nhóm

## 1. Tổng quan sản phẩm
TravelGo hướng tới tập trung việc lên kế hoạch chuyến đi nhóm: khám phá điểm đến, lập lịch trình chung, theo dõi ngân sách/quỹ và thông tin chuyến đi trong một không gian làm việc.

## 2. Phát biểu vấn đề
Thông tin lập kế hoạch có thể bị phân tán trên bản đồ, mạng xã hội, tin nhắn, bảng tính và dịch vụ đặt chỗ. Thành viên nhóm có thể gặp khó khăn khi thống nhất kế hoạch, theo dõi chi phí và nắm lịch trình mới nhất. Đây là các giả thuyết cần kiểm chứng bằng nghiên cứu thực tế, không phải kết quả khảo sát đã xác lập.

## 3. Tầm nhìn sản phẩm
Giúp người tổ chức chuyến du lịch nội địa theo nhóm tạo lịch trình dùng chung và quản lý ngân sách dự kiến mà không phải mất nhiều ngày điều phối thông tin.

## 4. Người dùng mục tiêu
- Người tổ chức: tạo và điều phối chuyến đi, quản lý lịch trình và sổ quỹ.
- Thành viên: tham gia chuyến đi, xem kế hoạch, đề xuất địa điểm, bình chọn và xem thông tin tài chính được phép.
- Khách/Người dùng: khám phá điểm đến và địa điểm.
- Quản trị viên: vận hành công cụ nền tảng với quyền truy cập giới hạn và nhật ký kiểm toán.
- Trợ lý AI: đề xuất bản nháp lịch trình/địa điểm; người dùng vẫn là người quyết định.

Thông tin Persona là giả thuyết nếu chưa được kiểm chứng qua phỏng vấn.

## 5. Mục tiêu và chỉ số thành công
Các chỉ số đề xuất: tỷ lệ hoàn tất tạo chuyến, chấp nhận lời mời, hoàn thành lịch trình, mức tham gia của thành viên, độ đầy đủ của bản ghi ngân sách/chi phí và tỷ lệ hoàn thành tác vụ trong kiểm thử khả dụng. Cần PO/nhóm thống nhất giá trị nền và mục tiêu.

## 6. Phạm vi
### MVP đề xuất
- Tài khoản và tạo chuyến đi
- Mời/tham gia thành viên và phân quyền
- Khám phá điểm đến/địa điểm
- Lịch trình chung theo ngày
- Ngân sách dự kiến cơ bản và theo dõi chi phí

### Các giai đoạn sau có thể xem xét
- Bình chọn nhóm và cộng tác nâng cao
- Gợi ý lịch trình bằng AI
- Quy trình góp quỹ nhóm và quyết toán
- Tích hợp đặt chỗ/thanh toán với nhà cung cấp
- Hỗ trợ ngoại tuyến, nhật ký, thông báo nâng cao và tính năng vị trí

Ranh giới MVP cần PO phê duyệt.

## 7. Yêu cầu chức năng
Xem [Yêu cầu chức năng](./requirements/functional-requirements.md).

## 8. Yêu cầu phi chức năng
Xem [Yêu cầu phi chức năng](./requirements/non-functional-requirements.md).

## 9. User Story và Use Case
- [User Story](./user-stories/user-stories.md)
- [Use Case](./use-cases/README.md)

## 10. Luồng chính
Xem [Luồng người dùng chính](./flows/MAIN_USER_FLOW.md) và các tài liệu luồng riêng.

## 11. Ràng buộc và phụ thuộc
- Đặt chỗ và thanh toán bên ngoài cần quyền truy cập nhà cung cấp/API, hợp đồng, hỗ trợ vận hành và quyết định chính sách.
- Giá, tình trạng còn chỗ, đánh giá và thông tin địa điểm cần hiển thị nguồn/thời điểm cập nhật.
- Dữ liệu tài chính cần phân quyền, truy vết và đối soát.
- Nội dung AI là bản nháp; không được tự động đặt chỗ, thanh toán hoặc ghi vào chuyến đi khi chưa có xác nhận.
- Công nghệ chưa được cố định trong PRD cho tới khi PO/Tech Lead xác nhận.

## 12. Các quyết định còn bỏ ngỏ
Khoản đóng góp của người tổ chức; thay đổi thành viên sau khi thiết lập quỹ; chia đều hay theo người tham gia; quy tắc làm tròn; tiền dư/thiếu và hoàn tiền; nhà cung cấp thanh toán; nhà cung cấp đặt chỗ; nguồn dữ liệu AI; xử lý xung đột khi ngoại tuyến; phạm vi MVP.

## 13. Phê duyệt
| Vai trò | Tên | Trạng thái | Ngày |
|---|---|---|---|
| Product Owner (PO) | TBD | Chờ duyệt | TBD |
| BA | TBD | Đã soạn bản nháp | TBD |
| Tech Lead | TBD | Chờ đánh giá tính khả thi | TBD |
| UX / QA | TBD | Chờ rà soát | TBD |
