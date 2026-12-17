# TravelGo – Sơ đồ hoạt động theo Actor

- **Tài liệu:** Sơ đồ hoạt động theo Actor
- **Phiên bản:** 1.0 – Đề xuất BA
- **Trạng thái:** Đề xuất – cần PO rà soát
- **Tài liệu tổng thể:** [MAIN_USER_FLOW.md](./MAIN_USER_FLOW.md)
- **Cơ sở:** Use Case và luồng nghiệp vụ, vai trò, quỹ nhóm/quyết toán, trợ lý AI, yêu cầu đặt chỗ trong bộ BA hiện tại.

> Sơ đồ mô tả hành vi nghiệp vụ đề xuất, không xác nhận mọi chức năng/đối tác đã triển khai. Quy tắc chưa chốt được đánh dấu TBD / CẦN PO XÁC NHẬN.

## 1. Khách – Khám phá địa điểm
**Mục tiêu:** Tìm hiểu điểm đến/địa điểm công khai và chỉ đăng nhập khi cần tính năng cá nhân/chuyến đi.

**Luồng chính:** Mở ứng dụng → khám phá/tìm kiếm → lọc → xem chi tiết và nguồn → tiếp tục khám phá hoặc đăng nhập để lưu/tạo chuyến.

```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Mở TravelGo]
 B --> C[Mở Khám phá]
 C --> D[Nhập điểm đến, từ khóa hoặc danh mục]
 D --> E[Tìm kiếm và áp dụng bộ lọc được hỗ trợ]
 E --> F{Có kết quả?}
 F -- Không --> G[Hiển thị trạng thái trống và cho đổi truy vấn]
 G --> D
 F -- Có --> H[Hiển thị kết quả kèm nguồn và thời điểm cập nhật]
 H --> I[Mở chi tiết địa điểm]
 I --> J{Cần tính năng cá nhân/chuyến?}
 J -- Không --> C
 J -- Có --> K[Đăng ký hoặc đăng nhập]
 K --> L{Xác thực thành công?}
 L -- Không --> M[Hiển thị lỗi / thử lại]
 M --> K
 L -- Có --> N[Lưu yêu thích hoặc bắt đầu chuyến]
 N --> Z([Kết thúc])
```

**Ngoại lệ:** Nguồn lỗi/dữ liệu cũ thì thông báo trạng thái; không bịa giá, giờ, đánh giá hay hoạt động. Guest chọn tính năng cần tài khoản thì chuyển đăng nhập/đăng ký; cần xác nhận cách quay lại thao tác trước.

## 2. Người dùng/Thành viên – Tham gia và cộng tác
**Mục tiêu:** Truy cập chuyến được mời/chia sẻ, xem theo quyền và đóng góp.

```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Đăng nhập hoặc đăng ký]
 B --> C[Mở lời mời hoặc liên kết chuyến]
 C --> D{Lời mời/quyền hợp lệ?}
 D -- Không --> E[Hiển thị không hợp lệ, hết hạn hoặc bị từ chối]
 E --> Z([Kết thúc])
 D -- Có --> F{Tư cách thành viên đang hoạt động?}
 F -- Không --> G[Chấp nhận lời mời]
 G --> H[Tạo thành viên với vai trò được gán]
 F -- Có --> H
 H --> I[Xem thông tin chuyến và lịch trình]
 I --> J[Đề xuất địa điểm / góp ý / bình chọn]
 J --> K[Nhận và xem cập nhật chuyến]
 K --> L[Xem nghĩa vụ quỹ và tổng chi được phép]
 L --> M[Theo dõi lịch trình trong chuyến]
 M --> N[Rà soát quyết toán và nhật ký tùy chọn]
 N --> Z
```

**Ngoại lệ:** Link hết hạn/thu hồi hoặc không có quyền thì từ chối. Thành viên chỉ sửa theo vai trò; quyền tự sửa lịch trình cần PO xác nhận. Dữ liệu quỹ chỉ hiển thị theo quyền; baseline không cho Member sửa sổ.

## 3. Người tổ chức – Tạo và điều phối chuyến
**Mục tiêu:** Tạo chuyến, mời nhóm, chuẩn bị kế hoạch, quản lý quỹ/chi phí và rà soát quyết toán.

```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Đăng nhập]
 B --> C[Chọn Tạo chuyến]
 C --> D[Nhập tên, điểm đến, ngày, tiền tệ và ngân sách tùy chọn]
 D --> E{Dữ liệu hợp lệ?}
 E -- Không --> F[Hiển thị lỗi kiểm tra]
 F --> D
 E -- Có --> G[Tạo chuyến và gán Người tổ chức]
 G --> H[Mời thành viên]
 H --> I[Thành viên chấp nhận / cập nhật lời mời]
 I --> J[Lập lịch trình theo ngày]
 J --> K[Tìm, chọn hoặc thêm thủ công địa điểm/hoạt động]
 K --> L[Thu thập đề xuất và bình chọn]
 L --> M[Rà soát và xác nhận kế hoạch]
 M --> N[Cấu hình ngân sách và quy tắc quỹ]
 N --> O[Ghi nhận / xác minh đóng góp]
 O --> P[Ghi khoản chi và người tham gia]
 P --> Q[Tính phần chia, số dư và sổ giao dịch]
 Q --> R[Thực hiện chuyến và cập nhật chi phí thực]
 R --> S[Rà soát báo cáo quyết toán]
 S --> T{Có quy tắc dư/thiếu được PO duyệt?}
 T -- Không --> U[Hiển thị khoản chưa giải quyết; xin quyết định]
 T -- Có --> V[Áp dụng chính sách quyết toán đã duyệt]
 U --> W[Đóng chuyến sau rà soát]
 V --> W
 W --> X[Nhật ký tùy chọn / lưu trữ]
 X --> Z([Kết thúc])
```

**Ngoại lệ:** Ngày/dữ liệu sai thì chặn tạo chuyến; lỗi mời hiển thị trạng thái; thao tác trái quyền bị backend từ chối; góp đang chờ không tính số dư xác nhận; booking/payment chưa rõ phải đối soát trước thử lại. Người tổ chức có góp không, thành viên vào/rời, thiếu/dư quỹ và xử lý dư/thiếu cần PO xác nhận.

## 4. Người biên tập – Cập nhật lịch trình
**Mục tiêu:** Hỗ trợ Organizer chỉnh lịch trong quyền được cấp.

```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Đăng nhập]
 B --> C[Mở chuyến]
 C --> D{Vai trò Editor và quyền truy cập hợp lệ?}
 D -- Không --> E[Từ chối thao tác]
 E --> Z([Kết thúc])
 D -- Có --> F[Chọn ngày chuyến]
 F --> G[Thêm / sửa / sắp xếp mục lịch trình]
 G --> H[Kiểm tra ngày, giờ và trường bắt buộc]
 H --> I{Hợp lệ?}
 I -- Không --> J[Hiển thị lỗi kiểm tra]
 J --> G
 I -- Có --> K[Lưu thay đổi]
 K --> L[Cập nhật lịch và lịch sử/audit nếu cần]
 L --> M[Thông báo thành viên liên quan theo tùy chọn]
 M --> Z
```

Quyền Editor: baseline cho phép sửa lịch trình; mặc định không có quyền mời thành viên, quản lý quỹ, chốt booking hay quyết toán. Mở rộng cần PO xác nhận.

## 5. Tác nhân AI – Tạo lịch trình nháp
**Mục tiêu:** Tạo bản nháp có thể sửa; AI chỉ tư vấn, không tự ghi dữ liệu hoặc thực hiện booking/payment.

```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Người dùng mở lập kế hoạch AI]
 B --> C[Nhập điểm đến, ngày, ngân sách, quy mô nhóm, sở thích và ràng buộc]
 C --> D[Kiểm tra đầu vào và quyền ngữ cảnh chuyến]
 D --> E{Đầu vào hợp lệ?}
 E -- Không --> F[Hiển thị lỗi dữ liệu/quyền]
 F --> C
 E -- Có --> G[Tạo bản nháp lịch trình]
 G --> H{Phản hồi AI dùng được?}
 H -- Không --> I[Hiển thị lỗi/hạn mức/timeout]
 I --> J[Đề nghị lập kế hoạch thủ công]
 J --> Z([Kết thúc])
 H -- Có --> K[Hiển thị bản nháp, nguồn và cảnh báo không chắc chắn]
 K --> L{Người dùng quyết định}
 L -- Sửa --> M[Sửa mục hoặc tạo lại]
 M --> K
 L -- Từ chối --> Z
 L -- Chấp nhận --> N[Xác nhận lưu rõ ràng]
 N --> O[Lưu vào lịch trình, tránh mục trùng]
 O --> Z
```

**Nguyên tắc:** Gắn nhãn bản nháp; nguồn thiếu ghi chưa xác minh; không tự đặt, trả tiền, chia sẻ vị trí hay truy cập dữ liệu thành viên khác; không tự ghi vào lịch trước khi xác nhận; timeout/output sai phải có phương án dự phòng và tránh trùng.

## 6. Admin – Quản trị nền tảng
**Mục tiêu:** Thao tác quản trị theo quyền giới hạn và có audit.

```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Admin đăng nhập]
 B --> C[Xác thực và kiểm tra vai trò Admin]
 C --> D{Xác thực/vai trò hợp lệ?}
 D -- Không --> E[Từ chối và ghi sự kiện bảo mật]
 E --> Z([Kết thúc])
 D -- Có --> F[Mở bảng điều khiển Admin]
 F --> G[Chọn mô-đun user, nội dung, provider hoặc báo cáo]
 G --> H[Chọn thao tác và đối tượng]
 H --> I{Quyền/chính sách cho phép?}
 I -- Không --> J[Từ chối và ghi log]
 J --> G
 I -- Có --> K[Xác nhận thao tác nhạy cảm nếu cần]
 K --> L[Thực hiện thao tác]
 L --> M[Ghi audit: người làm, thao tác, đối tượng, thời gian, lý do, kết quả]
 M --> N[Hiển thị kết quả]
 N --> G
```

Admin không được truy cập quỹ cá nhân, vị trí trực tiếp hay dữ liệu riêng tư ngoài quyền hỗ trợ có phạm vi và audit. Phạm vi Admin cần PO/Tech Lead xác nhận.

## 7. Booking – Tìm và đặt dịch vụ
**Mục tiêu:** Tách luồng chuyển đối tác và đặt trong app khi API/hợp đồng provider hỗ trợ.

### 7.1 Nhà cung cấp bên ngoài / deep link
```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Nhập điểm đến, ngày và số khách]
 B --> C[Tìm lựa chọn nhà cung cấp]
 C --> D{Có lựa chọn?}
 D -- Không --> E[Hiển thị không có kết quả / thử bộ lọc khác]
 E --> B
 D -- Có --> F[Hiển thị provider, thời điểm giá và điều kiện]
 F --> G[Chọn lựa chọn]
 G --> H[Mở website/ứng dụng provider]
 H --> I[Người dùng hoàn tất đặt chỗ tại provider]
 I --> J{TravelGo nhận được xác nhận?}
 J -- Không --> K[Hiển thị đặt ngoài; không mặc định xác nhận]
 J -- Có --> L[Lưu mã/trạng thái đã được provider xác nhận]
 K --> Z([Kết thúc])
 L --> Z
```

### 7.2 Đặt trong ứng dụng (chỉ khi được hỗ trợ)
```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Chọn lựa chọn provider hỗ trợ]
 B --> C[Backend xác minh lại giá và tình trạng còn chỗ]
 C --> D{Lựa chọn còn hợp lệ?}
 D -- Không --> E[Làm mới và yêu cầu người dùng xem lại]
 E --> B
 D -- Có --> F[Nhập thông tin khách và xem tổng/điều kiện hủy]
 F --> G[Người dùng xác nhận rõ]
 G --> H[Tạo booking với idempotency key]
 H --> I{Provider phản hồi có thẩm quyền?}
 I -- Xác nhận --> J[Lưu mã provider và trạng thái xác nhận]
 I -- Chờ/chưa rõ --> K[Đánh dấu chờ và đối soát trước thử lại]
 I -- Thất bại --> L[Hiển thị lỗi; không khẳng định đã đặt]
 J --> Z([Kết thúc])
 K --> Z
 L --> Z
```

Cần xác nhận OTA/provider, API/hợp đồng, bên thu tiền, hủy/hoàn/hỗ trợ khách hàng và đối soát trạng thái booking.

## 8. Quỹ nhóm – Góp quỹ, ghi chi và quyết toán
**Mục tiêu:** Theo baseline, chỉ Người tổ chức quản lý ledger; Thành viên xem thông tin được phép.

```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Người tổ chức tạo quỹ chuyến]
 B --> C[Đặt tiền tệ, quy tắc góp, hạn và thành viên đủ điều kiện]
 C --> D[Hệ thống tạo nghĩa vụ thành viên]
 D --> E[Ghi khoản góp và bằng chứng/mã tham chiếu]
 E --> F{Đã xác minh?}
 F -- Không --> G[Đánh dấu chờ; loại khỏi số dư xác nhận]
 G --> E
 F -- Có --> H[Ghi đóng góp xác nhận vào sổ]
 H --> I[Người tổ chức ghi khoản chi chung]
 I --> J[Chọn người trả, loại chi, ngày, người tham gia và cách chia]
 J --> K{Phần chia khớp tổng khoản chi?}
 K -- Không --> L[Sửa phần chia]
 L --> J
 K -- Có --> M[Cập nhật sổ và số dư ròng thành viên]
 M --> N[Rà soát báo cáo quyết toán]
 N --> O{Có chính sách dư/thiếu đã duyệt?}
 O -- Không --> P[Đánh dấu quyết định còn mở; không tự hoàn/thu]
 O -- Có --> Q[Áp dụng chính sách và ghi điều chỉnh/hoàn]
 P --> R[Người tổ chức rà soát và đóng quỹ]
 Q --> R
 R --> Z([Kết thúc])
```

**Công thức trong tài liệu nền**
- Số dư quỹ = góp xác nhận − chi quỹ xác nhận − hoàn/rút xác nhận + điều chỉnh xác nhận.
- Số dư ròng thành viên = khoản thanh toán xác nhận − phần chi phân bổ +/− điều chỉnh đã duyệt.
- Quy tắc làm tròn và xử lý dư/thiếu: TBD / CẦN PO XÁC NHẬN.

## 9. Quy tắc xuyên luồng
- Mọi thao tác ghi dữ liệu kiểm tra authentication, role và membership phía server.
- UI không thay thế authorization backend.
- Trạng thái pending không hiển thị như confirmed.
- Sửa thao tác tài chính cần lịch sử/audit; ưu tiên reversal/adjustment thay vì xóa sổ.
- Dữ liệu ngoài cần source/fetched-at hoặc đánh dấu chưa xác minh.
- Khi offline, cache ghi thời điểm; xung đột sync cần quy tắc.
- Notification có thể cấu hình; không mặc định mọi sự kiện đều push nếu chưa chọn kênh.
- Quyết định TBD/CẦN PO XÁC NHẬN phải đưa vào decision log trước phát triển.

## 10. Checklist rà soát
- [ ] Actor, mục tiêu và trigger rõ.
- [ ] Luồng thành công và lỗi chính có trong sơ đồ.
- [ ] Quyền kiểm tra tại backend.
- [ ] Validation và trạng thái empty/loading/error được mô tả.
- [ ] Pending/confirmed/failed/unknown phân biệt rõ.
- [ ] AI/provider không tự quyết giao dịch thay người dùng.
- [ ] Quy tắc chưa chốt có người phụ trách/PO decision.
- [ ] Flow liên kết UC, User Story, FR và AC.
- [ ] PO và nhóm rà soát trước khi đưa vào Sprint.
