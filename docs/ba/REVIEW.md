# Đối chiếu TravelGo với BA · 17/12/2026

**Kết luận:** Nhóm đã có thể lập lịch, mời bạn, ghi chi phí và tính ai trả ai. Chưa thể hoàn thành kịch bản [MVP trong lộ trình đề xuất](22_delivery_roadmap.md) vì thiếu bước tạo quỹ, ghi góp và đối chiếu cuối chuyến. Ngay cả khi chưa triển khai quỹ, vẫn cần xử lý gửi trùng khi tạo chuyến, nguồn dữ liệu địa điểm và lịch sử sửa số tiền.

Đối chiếu mã trên [app 69602b8](https://github.com/devHieu04/travelgo-app/tree/69602b8/src) và [API 098d75d](https://github.com/devHieu04/travelgo-api/tree/098d75d/src). Dùng [20 FR chuẩn](requirements/functional-requirements.md) cùng [36 FR theo nhóm](04_functional_requirements.md). Hai danh sách có phần trùng nhau. “Có” chỉ xác nhận luồng chính trong mã. “Một phần” ghi rõ bước còn thiếu. Ưu tiên dưới đây là đề xuất để PO xem xét.

## Nên xử lý theo thứ tự nào?

| Ưu tiên | Việc cần làm | Cách nghiệm thu đề xuất |
|---|---|---|
| 1 · Trước khi dùng dữ liệu thật | Chống tạo trùng chuyến, lưu đồng ý điều khoản, kết nối SMS thật và hiển thị độ tin cậy của dữ liệu | Gửi lại cùng yêu cầu sau mất mạng chỉ có một chuyến. Người dùng mới đi cả hai luồng xác thực đều có bằng chứng đồng ý. Giá chưa xác minh có nhãn rõ ràng. |
| 1 · Trước khi dùng sổ chi cho tiền thật | Tách quyền ghi chi cá nhân và quyền quản lý quỹ. Lưu lịch sử điều chỉnh, bằng chứng và xác minh khoản trả | Truy được người sửa, thời điểm, lý do, số tiền trước và sau. Giao dịch chờ chưa làm giảm nợ đã xác nhận. |
| 2 · Nếu chọn góp trước | Tạo quỹ, phân nghĩa vụ, ghi góp, xác minh, chi từ quỹ, báo cáo và đóng quỹ | Hai người mỗi người phải góp 500.000 đồng. Một người đã xác minh 500.000 đồng, người kia chờ xác minh 200.000 đồng. Chi quỹ 150.000 đồng thì quỹ xác nhận còn 350.000 đồng và phải cảnh báo khoản chờ trước khi đóng. |
| 3 · Điều phối nhóm | Mời Editor, đề xuất địa điểm, mở và đóng bình chọn, thông báo và bản đồ | Thành viên đề xuất hai điểm, nhóm bỏ phiếu, chủ chuyến chốt một điểm. Phiếu sau hạn bị từ chối. Người có quyền mở thông báo tới đúng ngày và thấy điểm trên bản đồ. |

## Đối chiếu theo chức năng

| FR chuẩn | Mã chi tiết và UC chuẩn | Trạng thái | Bằng chứng và khoảng trống |
|---|---|---|---|
| FR-01 | FR-AUTH-01, FR-AUTH-02 · UC-01 | Một phần | Đăng ký, đăng nhập OTP, phiên, đăng xuất, sửa tên và tài khoản ngân hàng. [SMS](https://github.com/devHieu04/travelgo-api/blob/098d75d/src/auth/sms-sender.ts) chỉ có log hoặc tắt. [Form](../../src/features/account/PhoneOtpForm.tsx) kiểm tra đồng ý ở màn đăng ký. Luồng tạo tài khoản từ đăng nhập chưa yêu cầu tương tự, API chưa lưu phiên bản điều khoản và thời điểm đồng ý. |
| FR-02, FR-09 | FR-PLC-01, FR-PLC-02, FR-PLC-03, FR-PLC-04, FR-MAP-01 · UC-05 | Một phần | Có tìm từ khóa, điểm đến, danh mục, đang mở, chi tiết, yêu thích cục bộ và thêm vào ngày. Thiếu bản đồ, lọc giá/khoảng cách/đánh giá, báo sai và chia sẻ địa điểm. [API](https://github.com/devHieu04/travelgo-api/blob/098d75d/src/places/catalogue.controller.ts) trả sourceUrl và dataVerifiedAt nhưng [app](../../src/app/places/%5BplaceId%5D.tsx) chưa hiển thị. [Dữ liệu mẫu](https://github.com/devHieu04/travelgo-api/blob/098d75d/src/database/seed-data.ts) chưa xác minh. Chưa thấy đồng bộ nhà cung cấp, mã ngoài, thời điểm lấy và cảnh báo cũ. |
| FR-03, FR-04 | FR-TRIP-01 · UC-02 | Một phần | Tạo, sửa, chốt, mở lại, hủy, khôi phục. [API tạo chuyến](https://github.com/devHieu04/travelgo-api/blob/098d75d/src/trips/trips.service.ts#L102-L148) yêu cầu tên và số ngày, cho để trống ngày đi và điểm đến. Chưa có khóa chống tạo trùng khi gửi lại sau timeout theo AC-04.4. Chưa có lưu trữ riêng. |
| FR-05, FR-06 | FR-TRIP-02 · UC-03 | Một phần | [Mời chung/riêng](../../src/app/trip/members.tsx), xem trước, nhận lời, hết hạn, thu hồi và gắn tài khoản vào thành viên có sẵn. Danh sách chỉ trả liên kết còn hiệu lực. Chưa có lịch sử trạng thái từng người nhận hoặc gán Editor. |
| FR-07 | FR-TRIP-02 · UC-04 | Có | Thành viên xem chuyến và lịch. [Backend](https://github.com/devHieu04/travelgo-api/blob/098d75d/src/trips/trip-access.ts) kiểm tra tư cách thành viên đang hoạt động. |
| FR-08 | FR-ITN-01 · UC-04 | Một phần | [Chủ chuyến](../../src/app/trip/index.tsx) thêm địa điểm hoặc nhập tay, sửa, xóa, đổi thứ tự theo ngày. Có [mẫu và sao chép](../../src/features/trips/TripSources.tsx). [API](https://github.com/devHieu04/travelgo-api/blob/098d75d/src/trips/trip-items.service.ts) chỉ cho chủ chuyến sửa khi đang lập kế hoạch. Có khóa khi ghi, chưa thấy kiểm tra phiên bản cũ từ thiết bị khác. |
| FR-10 | FR-VOTE-01 · UC-06 | Một phần | [Góp ý](../../src/features/trips/ItemFeedback.tsx) gồm bình luận và phiếu đồng ý/không thích trên hoạt động đã có. Thiếu đề xuất độc lập, nhiều phương án, hạn, quy tắc chọn, đóng riêng từng cuộc và ghi quyết định cuối. |
| FR-11 | FR-AI-01, FR-AI-02, FR-AI-03 · UC-07 | Loại | [Quyết định sản phẩm](README.md) áp dụng cho toàn bộ tài liệu. |
| FR-12 | FR-BUD-01, FR-FUND-01 · UC-08 | Một phần | Có dự toán mỗi người, so sánh với thực chi và cảnh báo dịp lễ. Thiếu trần ngân sách theo danh mục, mục tiêu quỹ, mức góp và hạn từng người. Phân loại khoản chi hiện có chỉ mô tả chi phí. |
| FR-13 | FR-FUND-02 · UC-08, UC-09 | Một phần | [Ghi chi](../../src/app/trip/expense.tsx) có người trả, ngày, loại, ghi chú và người tham gia. Chưa có tiền góp, chứng từ đính kèm, xác minh từng phần, chi từ quỹ. [API](https://github.com/devHieu04/travelgo-api/blob/098d75d/src/expenses/expenses.service.ts) sửa trực tiếp, thay các phần chia và xóa mềm. Chưa lưu bút toán đảo hay lịch sử đầy đủ. |
| FR-14 | FR-SPLIT-01 · UC-09 | Có | Chia đều theo người tham gia hoặc nhập số tiền từng người, kiểm tra tổng, [tính số dư và gợi ý chuyển](https://github.com/devHieu04/travelgo-api/blob/098d75d/src/expenses/ledger.ts). Phạm vi hiện có là VND và khoản chi cá nhân ứng trước. |
| FR-15 | FR-PAY-01, FR-PAY-02, FR-PAY-03 · UC-10 | Một phần | [Sổ chi](../../src/app/trip/budget.tsx) có số dư, trả nợ thủ công, VietQR, biên lai và [webhook thử nghiệm](https://github.com/devHieu04/travelgo-api/blob/098d75d/src/expenses/sepay.controller.ts). Thiếu tổng góp, tiền còn lại, khoản chờ, tranh chấp, đóng quỹ, đối soát thật và hoàn tiền gắn giao dịch gốc. |
| FR-16, FR-17 | FR-ACC-01, FR-BOOK-01, FR-BOOK-02, FR-BOOK-03 · UC-11 | Tạm dừng | Chưa có tìm phòng theo ngày/số khách, so sánh, liên kết affiliate có theo dõi, đặt qua nhà cung cấp, đồng bộ trạng thái, hủy và hoàn. |
| FR-18 | FR-JRN-01, FR-REV-01 | Để sau | Có danh sách chuyến đã đi. Chưa có nhật ký, ảnh, lưu trữ riêng hay đánh giá có kiểm duyệt. |
| FR-19 | FR-ADMIN-01, FR-ADMIN-02, FR-ADMIN-03, FR-ADMIN-04 | Để sau | Có giá trị Admin trong enum. Chưa thấy giao diện và API vận hành cho phân quyền, người dùng, nội dung, nhà cung cấp, báo cáo, thanh toán và kiểm toán trong hai repo. |
| FR-20 | FR-NOTI-01 | Thiếu | Chưa có hộp thông báo, trạng thái đã đọc, nhắc hạn, tùy chọn, chống gửi trùng và điều hướng theo quyền cho lời mời, lịch trình, bình chọn và quỹ. Push/email thuộc giai đoạn sau. |
| Chuyên đề | FR-OFF-01, FR-LOC-01, FR-IMG-01, FR-TRANS-01 | Để sau | Có [yêu thích cục bộ](../../src/features/favorites/). Thiếu bộ chuyến ngoại tuyến có thời điểm đồng bộ, chia sẻ vị trí có hạn, tìm bằng ảnh và vé phương tiện. Loại mọi phương án phụ thuộc AI. |

## Những điểm cần chốt về tiền

1. [Quỹ nhóm](18_group_fund_and_settlement.md) yêu cầu chỉ chủ chuyến quản lý. Hiện thành viên có thể ghi chi do mình trả. Nên giữ chi cá nhân riêng và chỉ cấp quyền ghi quỹ cho chủ chuyến nếu triển khai.
2. [Quyết toán](use-cases/UC-10-settlement.md) cần phân biệt trả nợ trực tiếp và góp quỹ. Nếu cùng một giao dịch vừa giảm nợ vừa tăng quỹ, nhóm sẽ tính tiền hai lần. Cần chốt ai giữ quỹ, xử lý thành viên vào/rời, thu thiếu và hoàn dư.
3. [Xác nhận thủ công](https://github.com/devHieu04/travelgo-api/blob/098d75d/src/expenses/settlements.service.ts) hiện cho phép người trả, người nhận hoặc chủ chuyến ghi nhận ngay. Nếu cần bằng chứng và xác minh độc lập như [BA thanh toán](17_payment_and_transactions.md), cần thêm trạng thái chờ và luồng từ chối. Sandbox chỉ kiểm thử webhook trên tài khoản chung, chưa kiểm chứng luồng tiền thật đến từng thành viên.

## Kiểm chứng và giới hạn

- Đã chạy lại 36 kiểm thử đơn vị và 30 kiểm thử đầu cuối API trên PostgreSQL thử nghiệm, tất cả đạt. App đạt typecheck và lint. Xem [bộ test API](https://github.com/devHieu04/travelgo-api/tree/098d75d/test) và [ma trận Yêu thích](../../specs/001-save-favorite-places/test-matrix.md).
- [NFR](requirements/non-functional-requirements.md) 01–03, 09–10 và 12 cần chú ý quyền truy cập, đồng ý/lưu giữ, lịch sử tiền, giao dịch chưa rõ, nguồn dữ liệu và che thông tin trong log. Kiểm tra quyền hiện ở API. Chưa thấy chính sách RLS trong migration. Cần thống nhất có bắt buộc RLS riêng hay không.
- NFR-04 đến 08, 11, 13 và 14 cần kế hoạch đo SLA, độ trễ, khả dụng, tiếp cận, thiết bị, ngoại tuyến, CI và định dạng ngày tiền. Chưa đánh giá đầy đủ các tiêu chí này. Đợt rà soát không kiểm thử lại thiết bị, SMS thật hoặc tài khoản nhà cung cấp. Không suy ra tỷ lệ hoàn thành sản phẩm từ số test đạt.
