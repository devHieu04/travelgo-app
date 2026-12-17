# TravelGo – Luồng người dùng chính theo Actor

- **Tài liệu:** Main User Flow / Luồng nghiệp vụ tổng thể
- **Phiên bản:** 1.0 – Bản đề xuất BA
- **Trạng thái:** Đề xuất – cần PO rà soát và xác nhận
- **Nguồn nền:** `docs/ba/BA_TRAVELGO_TIENg_VIET.md`
- **Mục đích:** Mô tả luồng chính theo từng Actor, xác định điểm vào/ra, nhánh thay thế và liên kết sang luồng chi tiết, User Story và Use Case.

> Đây là mô hình nghiệp vụ đề xuất dựa trên tài liệu BA hiện có. Những quy tắc chưa được PO chốt được ghi là cần xác nhận; sơ đồ không hàm ý tích hợp đặt phòng/thanh toán đã sẵn sàng.

## 1. Actor và luồng chính

| Actor | Mục tiêu | Luồng chính |
|---|---|---|
| Guest | Khám phá TravelGo trước khi đăng nhập | Mở ứng dụng → Khám phá/tìm địa điểm → Xem chi tiết → Đăng ký/Đăng nhập khi cần lưu hoặc tạo chuyến |
| User / Member | Tham gia chuyến và phối hợp kế hoạch | Đăng nhập → Nhận lời mời hoặc mở chuyến được cấp quyền → Xem kế hoạch → Tìm/đề xuất địa điểm → Bình chọn → Xem lịch trình và thông tin quỹ được phép |
| Organizer | Tổ chức chuyến đi từ đầu đến cuối | Đăng nhập → Tạo chuyến → Thiết lập thông tin → Mời thành viên → Lập lịch trình → Tạo bình chọn → Chốt kế hoạch → Thiết lập ngân sách/quỹ → Ghi nhận góp/chi → Theo dõi chuyến → Quyết toán → Hoàn tất |
| Editor | Hỗ trợ cập nhật kế hoạch | Đăng nhập → Mở chuyến được cấp quyền → Thêm/sửa/sắp xếp hoạt động → Lưu thay đổi → Thành viên xem cập nhật |
| Admin | Quản trị nền tảng | Đăng nhập Admin → Kiểm tra quyền → Dashboard → Quản lý người dùng/nội dung/nhà cung cấp/báo cáo → Thực hiện thao tác được cấp quyền → Ghi nhật ký kiểm toán → Đăng xuất |
| AI Agent | Hỗ trợ người dùng lên kế hoạch | Nhận đầu vào → Kiểm tra dữ liệu/ràng buộc → Tạo bản nháp và thông tin nguồn/độ tin cậy → Người dùng xem/sửa/từ chối → Chỉ lưu sau xác nhận |

## 2. Luồng chính – Người tổ chức tạo và điều phối chuyến đi

### 2.1 Luồng thành công
1. Người tổ chức mở TravelGo.
2. Đăng nhập hoặc đăng ký tài khoản.
3. Chọn **Tạo chuyến đi**.
4. Nhập tên chuyến, điểm đến, ngày bắt đầu/kết thúc và ngân sách dự kiến (nếu có).
5. Hệ thống kiểm tra dữ liệu: tên chuyến hợp lệ; ngày kết thúc không trước ngày bắt đầu.
6. Hệ thống tạo chuyến và gán người tạo vai trò Người tổ chức.
7. Người tổ chức mời thành viên; người được mời chấp nhận lời mời.
8. Người tổ chức/Người biên tập tạo lịch trình theo ngày, tìm và thêm địa điểm hoặc hoạt động thủ công.
9. Thành viên đề xuất địa điểm và tham gia bình chọn nếu có.
10. Người tổ chức xem kết quả và xác nhận kế hoạch.
11. Người tổ chức thiết lập ngân sách/quỹ và mức góp theo quy tắc đã được PO duyệt.
12. Trong quá trình chuẩn bị và chuyến đi, người tổ chức/người có quyền ghi nhận khoản góp và khoản chi.
13. Hệ thống cập nhật tổng góp, tổng chi, phần chia và số dư/công nợ theo dữ liệu đã xác nhận.
14. Sau chuyến đi, người tổ chức xem báo cáo quyết toán.
15. Hoàn tất chuyến; thành viên có thể lưu nhật ký/ảnh nếu chức năng đã được bật.

### 2.2 Nhánh lỗi và ngoại lệ
- Nếu ngày kết thúc trước ngày bắt đầu: hệ thống báo lỗi, không tạo chuyến.
- Nếu người dùng chưa đăng nhập: chuyển sang đăng nhập/đăng ký; sau thành công quay lại thao tác dự định nếu phiên còn hợp lệ.
- Nếu mời thành viên thất bại: hiển thị trạng thái lỗi và cho phép gửi lại/thu hồi theo quyền.
- Nếu người dùng không có quyền sửa chuyến/lịch trình/quỹ: từ chối thao tác ở máy chủ.
- Nếu nguồn địa điểm không trả kết quả: hiển thị trạng thái không có dữ liệu; không tự bịa địa điểm/giá/đánh giá.
- Nếu AI lỗi hoặc hết hạn mức: cho phép tiếp tục lập lịch thủ công.
- Nếu khoản góp chưa xác minh: không cộng vào số dư quỹ đã nhận.
- Nếu giao dịch/đặt dịch vụ có trạng thái không rõ: hiển thị đang xác minh và đối soát trước khi thử lại.
- Quy tắc tiền dư/thiếu, thành viên vào/rời nhóm và người tổ chức có phải góp hay không: **CẦN PO XÁC NHẬN**.

### 2.3 Sơ đồ hoạt động – Người tổ chức
```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Mở TravelGo]
 B --> C{Đã đăng nhập?}
 C -- Không --> D[Đăng ký / Đăng nhập]
 D --> E[Tạo chuyến]
 C -- Có --> E
 E --> F[Nhập thông tin chuyến]
 F --> G{Ngày và dữ liệu hợp lệ?}
 G -- Không --> H[Hiển thị lỗi kiểm tra]
 H --> F
 G -- Có --> I[Tạo chuyến và gán Người tổ chức]
 I --> J[Mời thành viên]
 J --> K[Thành viên chấp nhận lời mời]
 K --> L[Lập lịch trình theo ngày]
 L --> M[Tìm / thêm địa điểm và hoạt động]
 M --> N[Đề xuất và bình chọn]
 N --> O[Người tổ chức xác nhận kế hoạch]
 O --> P[Thiết lập ngân sách và quy tắc quỹ]
 P --> Q[Ghi nhận đóng góp và chi phí]
 Q --> R[Tính phần chia và số dư]
 R --> S[Thực hiện chuyến và cập nhật chi phí]
 S --> T[Rà soát báo cáo quyết toán]
 T --> U[Đóng chuyến / lưu nhật ký tùy chọn]
 U --> V([Kết thúc])
```

## 3. Luồng chính – Thành viên tham gia chuyến đi
1. Thành viên đăng nhập TravelGo.
2. Mở lời mời hoặc chuyến đi được chia sẻ.
3. Hệ thống kiểm tra lời mời/quyền truy cập còn hiệu lực.
4. Thành viên chấp nhận lời mời nếu cần.
5. Thành viên xem thông tin chuyến, lịch trình, ngân sách và thông tin quỹ trong phạm vi quyền.
6. Thành viên tìm/đề xuất địa điểm, bình chọn hoặc gửi góp ý.
7. Thành viên theo dõi thay đổi lịch trình và thông báo.
8. Thành viên xem nghĩa vụ góp, khoản chi được phân bổ và số dư cá nhân nếu được phép.
9. Trong chuyến đi, thành viên xem lịch trình và cập nhật thông tin/chi phí theo quyền được cấp.
10. Sau chuyến đi, thành viên xem kết quả quyết toán và lưu nhật ký nếu chức năng có sẵn.

### Sơ đồ hoạt động – Thành viên
```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Đăng nhập]
 B --> C[Mở lời mời / chuyến được chia sẻ]
 C --> D{Quyền truy cập hợp lệ?}
 D -- Không --> E[Hiển thị lỗi truy cập]
 E --> Z([Kết thúc])
 D -- Có --> F[Chấp nhận lời mời nếu cần]
 F --> G[Xem chuyến và lịch trình]
 G --> H[Đề xuất địa điểm / bình chọn / góp ý]
 H --> I[Xem cập nhật và thông báo]
 I --> J[Xem thông tin quỹ và chi phí được phép]
 J --> K[Theo dõi lịch trình trong chuyến]
 K --> L[Rà soát quyết toán / lưu nhật ký tùy chọn]
 L --> Z
```

## 4. Luồng chính – Khách khám phá
1. Khách mở TravelGo.
2. Xem trang khám phá.
3. Tìm điểm đến, địa điểm, nhà hàng, quán ăn, cà phê hoặc hoạt động.
4. Lọc kết quả theo tiêu chí mà nguồn dữ liệu hỗ trợ.
5. Mở chi tiết để xem thông tin, ảnh, bản đồ, nguồn và thời điểm cập nhật.
6. Khách tiếp tục khám phá hoặc đăng ký/đăng nhập để lưu yêu thích/tạo chuyến.
7. Không yêu cầu đăng nhập cho thao tác khám phá công khai trừ khi PO/thiết kế quyết định khác.

### Sơ đồ hoạt động – Khách
```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Mở TravelGo]
 B --> C[Khám phá / Tìm kiếm]
 C --> D[Lọc kết quả]
 D --> E[Xem chi tiết địa điểm và nguồn]
 E --> F{Cần tính năng lưu hoặc chuyến đi?}
 F -- Không --> C
 F -- Có --> G[Đăng ký / Đăng nhập]
 G --> H[Lưu yêu thích / Tạo chuyến]
 H --> Z([Kết thúc])
```

## 5. Luồng chính – AI tạo lịch trình nháp
1. Người dùng mở tính năng lập kế hoạch AI.
2. Nhập điểm đến, ngày đi, ngân sách, số người, sở thích và ràng buộc.
3. Hệ thống xác thực dữ liệu đầu vào và quyền truy cập ngữ cảnh chuyến.
4. AI tạo lịch trình nháp; dữ liệu ngoài phải có nguồn/thời điểm hoặc được đánh dấu chưa xác minh.
5. TravelGo hiển thị bản nháp, cảnh báo và thông tin cần kiểm tra.
6. Người dùng xem, sửa, tạo lại hoặc từ chối bản nháp.
7. Chỉ khi người dùng xác nhận, hệ thống mới lưu lịch trình vào chuyến.
8. Nếu AI lỗi/hết hạn mức, người dùng tiếp tục lập lịch thủ công.

### Sơ đồ hoạt động – Lập kế hoạch AI
```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Nhập điểm đến, ngày, ngân sách, sở thích]
 B --> C{Đầu vào hợp lệ và có quyền?}
 C -- Không --> D[Hiển thị lỗi dữ liệu / quyền]
 D --> B
 C -- Có --> E[Yêu cầu AI tạo bản nháp]
 E --> F{Có phản hồi AI?}
 F -- Không --> G[Hiển thị lỗi; đề nghị lập kế hoạch thủ công]
 G --> Z([Kết thúc])
 F -- Có --> H[Hiển thị bản nháp, nguồn và cảnh báo]
 H --> I{Người dùng chấp nhận?}
 I -- Sửa --> J[Chỉnh sửa bản nháp]
 J --> H
 I -- Từ chối --> Z
 I -- Chấp nhận --> K[Lưu lịch trình vào chuyến]
 K --> Z
```

## 6. Luồng chính – Quản trị viên
1. Quản trị viên đăng nhập Admin Web.
2. Hệ thống xác minh danh tính và quyền quản trị.
3. Quản trị viên mở Dashboard.
4. Chọn mô-đun: tài khoản, nội dung, danh mục, nhà cung cấp, đặt phòng/thanh toán hoặc báo cáo.
5. Hệ thống kiểm tra quyền đối với thao tác cụ thể.
6. Quản trị viên thực hiện thao tác được cấp quyền.
7. Hệ thống lưu nhật ký kiểm toán gồm người thao tác, hành động, đối tượng, thời gian, lý do và kết quả.
8. Quản trị viên xem kết quả/lỗi rồi đăng xuất.

### Sơ đồ hoạt động – Quản trị viên
```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Quản trị viên đăng nhập]
 B --> C{Xác thực và vai trò hợp lệ?}
 C -- Không --> D[Từ chối truy cập]
 D --> Z([Kết thúc])
 C -- Có --> E[Mở bảng điều khiển]
 E --> F[Chọn mô-đun quản trị]
 F --> G{Có quyền thao tác?}
 G -- Không --> H[Từ chối và ghi log thao tác bị chặn]
 H --> F
 G -- Có --> I[Thực hiện thao tác quản trị]
 I --> J[Ghi nhật ký kiểm toán]
 J --> K[Hiển thị kết quả]
 K --> F
```

## 7. Luồng tài chính rút gọn
```mermaid
flowchart TD
 A([Bắt đầu]) --> B[Người tổ chức thiết lập ngân sách / quỹ chuyến]
 B --> C[Đặt quy tắc đóng góp và thành viên đủ điều kiện]
 C --> D[Thành viên đóng góp]
 D --> E{Đóng góp đã xác minh?}
 E -- Không --> F[Đánh dấu chờ; không tính là đã nhận]
 F --> D
 E -- Có --> G[Ghi đóng góp đã xác nhận]
 G --> H[Người tổ chức ghi khoản chi]
 H --> I[Chọn người trả, loại chi, người tham gia và cách chia]
 I --> J{Tổng phân bổ bằng khoản chi?}
 J -- Không --> K[Điều chỉnh phân bổ]
 K --> I
 J -- Có --> L[Cập nhật sổ và số dư thành viên]
 L --> M[Rà soát quyết toán]
 M --> N{Đã duyệt chính sách dư / thiếu?}
 N -- Không --> O[Hiển thị số dư chưa giải quyết; hỏi Người tổ chức/PO]
 N -- Có --> P[Áp dụng quy tắc quyết toán đã duyệt]
 O --> Q([Kết thúc])
 P --> Q
```

> Không mô tả chuyển khoản/hoàn tiền tự động là khả năng đã có. Luồng tích hợp thực tế phụ thuộc nhà cung cấp, đối soát và phê duyệt pháp lý.

## 8. Liên kết với Use Case và User Story

| Luồng | Use Case liên quan | User Story đề xuất |
|---|---|---|
| Người tổ chức tạo chuyến | UC-01 Create Trip | US-02 Tạo/sửa chuyến |
| Mời thành viên | UC-04 Invite Member | US-03 Mời và phân quyền |
| Khám phá địa điểm | UC-03 Discover Place | US-05 Tìm địa điểm, US-06 Xem nguồn/lưu yêu thích |
| Lập lịch trình | UC-02 Manage Itinerary | US-07 Lập lịch trình |
| Bình chọn | UC-05 Group Voting | US-08 Bình chọn |
| Quỹ và khoản chi | UC-06, UC-07, UC-08 | US-09 đến US-12 |
| Lập kế hoạch AI | UC-09 AI Itinerary Draft | US-13 Tạo/chỉnh sửa bản nháp AI |
| Đặt phòng | UC-10, UC-11 | US-21 đến US-24 |
| Quản trị | UC-15 Admin Management | User Story Admin – cần phân rã backlog |
| Nhật ký/ngoại tuyến/vị trí | UC-13, UC-14 | US-28 đến US-31 |

## 9. Câu hỏi cần PO xác nhận
1. Khách có thể xem toàn bộ nội dung khám phá mà không đăng nhập không?
2. Người tổ chức có phải góp quỹ như các thành viên khác không?
3. Thành viên được phép thêm/sửa lịch trình hay chỉ đề xuất/bình chọn?
4. Người biên tập có quyền mời thành viên và quản lý quỹ không?
5. Thành viên mới/rời nhóm được tính góp và chia chi phí thế nào?
6. Chi phí chia đều toàn bộ thành viên hay chỉ người tham gia khoản chi?
7. Tiền dư/thiếu cuối chuyến xử lý theo quy tắc nào?
8. Đặt phòng MVP là liên kết ngoài hay tích hợp trong ứng dụng?
9. Thao tác quản trị nhạy cảm nào cần phê duyệt kép?
10. AI được phép sử dụng dữ liệu chuyến và dữ liệu thành viên nào?

## 10. Điều kiện sẵn sàng của luồng
- Actor và mục tiêu được xác định.
- Điểm bắt đầu/kết thúc rõ ràng.
- Luồng thành công và nhánh lỗi chính được mô tả.
- Quyền truy cập và dữ liệu liên quan được xác định.
- Quy tắc nghiệp vụ và câu hỏi chưa quyết định được đánh dấu.
- Có liên kết sang Use Case, User Story và Tiêu chí chấp nhận.
- PO/nhóm xác nhận trước khi dùng làm đặc tả triển khai.

## 11. Tài liệu liên quan
- `docs/ba/BA_TRAVELGO_TIENg_VIET.md` – Bộ tài liệu BA nền
- `docs/ba/11_product_backlog_sprint1.md` – Backlog đề xuất
- `docs/ba/05_use_cases_and_flows.md` – Use Case/Flow bản cũ, cần rà soát đồng bộ với tài liệu này
- `docs/ba/07_acceptance_criteria.md` – Tiêu chí chấp nhận
- `docs/ba/14_glossary_and_open_questions.md` – Thuật ngữ và câu hỏi nghiệp vụ
