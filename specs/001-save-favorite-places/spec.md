# Feature Specification: Lưu địa điểm yêu thích

**Feature Branch**: Chưa tạo nhánh cho đặc tả này

**Created**: 2026-12-11

**Status**: Draft

**Input**: Người dùng muốn lưu, bỏ lưu, xem danh sách và nhận biết địa điểm đã lưu.
Danh sách cần được giữ khi mở lại ứng dụng. Giao diện phải đồng nhất với TravelGo.

## Clarifications

### Session 2026-12-11

- Q: Bản đầu của chức năng yêu thích cần dùng dữ liệu địa điểm nào để người dùng có thể lưu và tìm lại địa điểm? → A: Bản đầu có một màn hình tối thiểu với địa điểm mẫu để người dùng lưu, bỏ lưu và tìm lại. Có thể nghiệm thu trước khi backend cung cấp dữ liệu địa điểm.
- Q: Nếu một địa điểm đã lưu không còn xuất hiện trong danh sách địa điểm sau khi cập nhật app, mục “Yêu thích” nên hiển thị địa điểm đó thế nào? → A: Giữ mục với tên đã lưu gần nhất, hiển thị “Không còn khả dụng” và cho phép bỏ lưu.
- Q: Bản đầu cần vượt qua các kịch bản nghiệm thu trên những nền tảng nào? → A: Android, iOS và web.
- Q: Người dùng cần thực hiện được những thao tác yêu thích nào khi thiết bị mất kết nối mạng? → A: Chỉ xem danh sách đã lưu. Lưu và bỏ lưu cần có mạng.
- Q: Nếu người dùng mở TravelGo ở hai tab trong cùng trình duyệt và lưu hoặc bỏ lưu một địa điểm ở tab thứ nhất, tab thứ hai cần cập nhật khi nào? → A: Cập nhật khi người dùng quay lại tab thứ hai, không cần tải lại trang.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Lưu và nhận biết địa điểm (Priority: P1)

Khi gặp một địa điểm muốn xem lại, người dùng có thể lưu ngay và nhận biết
trạng thái yêu thích khi quay lại địa điểm đó.

**Why this priority** — Người dùng cần lưu được địa điểm và biết thao tác đã thành công.

**Independent Test** — Mở một địa điểm chưa lưu, lưu rồi rời và mở lại màn hình địa điểm.

**Acceptance Scenarios**

1. **Cho trước** địa điểm A chưa được lưu, **khi** người dùng chọn lưu và thao tác
   thành công, **thì** trạng thái của A chuyển sang “Đã lưu” ngay trên màn hình.
2. **Cho trước** A đã được lưu, **khi** người dùng rời màn hình rồi quay lại hoặc
   xem A ở màn hình khác có hiển thị trạng thái yêu thích, **thì** A vẫn hiện
   “Đã lưu”. Trạng thái có thể nhận biết khi xem ở chế độ thang xám.
3. **Cho trước** có hai địa điểm khác nhau trùng tên, **khi** người dùng lưu một
   địa điểm, **thì** chỉ địa điểm đó được đánh dấu đã lưu.
4. **Cho trước** hai tab web của TravelGo đang mở cùng địa chỉ ứng dụng và
   cùng hồ sơ trình duyệt, **khi** người dùng lưu một địa điểm thành công ở
   tab thứ nhất rồi quay lại tab thứ hai, **thì** danh sách và trạng thái yêu
   thích ở tab thứ hai phản ánh thay đổi mà không cần tải lại trang. Lặp lại
   với thao tác bỏ lưu thành công để kiểm tra mục được gỡ và hiện “Chưa lưu”.

---

### User Story 2 - Xem và bỏ lưu từ danh sách (Priority: P2)

Người dùng mở mục “Yêu thích” để tìm lại địa điểm và bỏ những mục không còn quan tâm.

**Why this priority** — Danh sách giúp người dùng tìm lại và quản lý các địa điểm đã chọn.

**Independent Test** — Bắt đầu với danh sách có A và B, mở mục “Yêu thích”, rồi bỏ
lưu A từ danh sách và bỏ lưu B từ màn hình địa điểm.

**Acceptance Scenarios**

1. **Cho trước** danh sách có A và B, **khi** mở mục “Yêu thích”, **thì** mỗi địa
   điểm xuất hiện một lần với tên để nhận biết. Nếu A được lưu sau B, A đứng trước B.
2. **Cho trước** A đã lưu, **khi** người dùng bỏ lưu A từ danh sách hoặc màn hình
   địa điểm, **thì** A biến mất khỏi danh sách và đổi sang “Chưa lưu” ở mọi màn
   hình có hiển thị trạng thái. Các địa điểm đã lưu khác vẫn hiển thị.
3. **Cho trước** danh sách chưa từng có mục hoặc vừa bỏ mục cuối cùng, **khi**
   mục “Yêu thích” hiển thị, **thì** người dùng thấy thông báo chưa có địa điểm
   yêu thích bằng tiếng Việt.
4. **Cho trước** màn hình khởi tạo TravelGo làm mẫu, **khi** duyệt giao diện
   “Yêu thích”, **thì** các thành phần tương đương dùng cùng quy ước chữ,
   khoảng cách và màu chữ. Nhãn và thông báo hiển thị bằng tiếng Việt.

---

### User Story 3 - Xem lại sau khi mở ứng dụng (Priority: P3)

Người dùng tiếp tục xem danh sách đã lưu sau khi đóng hẳn và mở lại TravelGo.

**Why this priority** — Các lựa chọn cần có giá trị qua nhiều lần sử dụng ứng dụng.

**Independent Test** — Lưu A và B, bỏ lưu B, đóng hẳn rồi mở lại TravelGo trong cùng
môi trường quy định tại FR-005.

**Acceptance Scenarios**

1. **Cho trước** A đã lưu và B đã bỏ lưu thành công, **khi** đóng hẳn rồi mở lại,
   **thì** danh sách vẫn có A, B vắng mặt, và trạng thái trên các màn hình địa
   điểm khớp với danh sách.

### Edge Cases

1. **Yêu cầu lưu lặp** — Nếu thao tác lưu cùng một địa điểm được gửi nhiều lần,
   danh sách vẫn chỉ có một mục cho địa điểm đó.
2. **Thao tác thất bại** — Nếu lưu hoặc bỏ lưu thất bại, ứng dụng báo bằng tiếng
   Việt, giữ trạng thái thành công gần nhất và cho phép người dùng thử lại.
3. **Danh sách mở không thành công** — Nếu chưa đọc được danh sách do lỗi,
   ứng dụng thông báo lỗi và cho thử lại. Thông báo rỗng chỉ xuất hiện khi đã
   xác định danh sách thực sự rỗng.
4. **Địa điểm không còn khả dụng** — Cho trước một địa điểm đã lưu, khi mở mục
   “Yêu thích” sau khi cập nhật ứng dụng và dữ liệu hiện hành không còn địa
   điểm đó, mục vẫn hiển thị với tên đã lưu gần nhất và nhãn “Không còn khả
   dụng”. Người dùng vẫn bỏ lưu được mục này. Lỗi đọc dữ liệu không được dùng
   để kết luận rằng địa điểm đã biến mất.
5. **Mất kết nối mạng** — Cho trước đã có ít nhất một địa điểm yêu thích, khi
   mất mạng rồi đóng và mở lại TravelGo trong cùng môi trường theo FR-005,
   người dùng vẫn xem được danh sách đã lưu. Thao tác lưu và bỏ lưu không làm
   thay đổi danh sách hoặc trạng thái yêu thích. Ứng dụng thông báo bằng tiếng
   Việt rằng các thao tác đó cần kết nối mạng. Khi có mạng, người dùng có thể
   chủ động thực hiện lại.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — Người dùng phải lưu được địa điểm từ màn hình hiển thị địa điểm đó.
  Mỗi địa điểm chỉ xuất hiện một lần trong danh sách, kể cả khi thao tác lưu lặp.
  Hai địa điểm trùng tên vẫn có trạng thái riêng.
  Bản đầu phải có màn hình tối thiểu với các địa điểm mẫu để thao tác lưu.
- **FR-002** — Người dùng phải bỏ lưu được từ màn hình địa điểm và mục “Yêu thích”.
  Bỏ lưu áp dụng cả với mục không còn khả dụng và chỉ gỡ mục khỏi danh sách cá nhân.
- **FR-003** — Người dùng phải mở được mục “Yêu thích” từ điều hướng của ứng dụng.
  Danh sách hiển thị tên từng địa điểm, mục lưu gần nhất đứng trước, và có
  thông báo tiếng Việt khi danh sách rỗng. Với địa điểm đã lưu không còn trong dữ liệu hiện hành, giữ tên đã lưu gần nhất và hiển thị “Không còn khả dụng”.
- **FR-004** — Các màn hình có hiển thị trạng thái yêu thích phải phản ánh cùng
  trạng thái sau thao tác thành công. Dấu hiệu phân biệt hai trạng thái phải
  đọc hoặc nhận biết được khi không có màu.
  Trên web, khi quay lại một tab đã mở trong cùng hồ sơ trình duyệt và cùng
  địa chỉ ứng dụng, danh sách và trạng thái yêu thích phải phản ánh các lần
  lưu hoặc bỏ lưu thành công từ tab khác mà không cần tải lại trang.
- **FR-005** — Ứng dụng phải khôi phục danh sách và trạng thái từ các thao tác
  đã thành công sau khi đóng hẳn và mở lại trên cùng bản cài đặt Android hoặc
  iOS. Trên web, áp dụng khi đóng rồi mở lại TravelGo bằng cùng hồ sơ trình
  duyệt thông thường và cùng địa chỉ web của ứng dụng. Danh sách đã lưu vẫn
  phải xem được khi mở lại mà không có mạng.
- **FR-006** — Lưu và bỏ lưu cần có kết nối mạng. Khi mất mạng, ứng dụng thông
  báo điều kiện này bằng tiếng Việt và giữ danh sách cùng trạng thái đã lưu.
  Người dùng có thể chủ động thực hiện lại khi có mạng. Khi mở danh sách, lưu
  hoặc bỏ lưu thất bại, ứng dụng phải thông
  báo bằng tiếng Việt và cho thử lại. Thao tác ghi thất bại phải giữ trạng thái
  thành công gần nhất. Lỗi đọc phải được phân biệt với danh sách rỗng.
- **FR-007** — Giao diện phải dùng tiếng Việt và bám kiểu chữ, khoảng cách và
  màu chữ của các thành phần tương đương đang có trong TravelGo.
- **FR-008** — Nội dung chia sẻ của chuyến đi không tiết lộ danh sách hoặc
  trạng thái yêu thích cá nhân.

### Key Entities *(include if feature involves data)*

- **Địa điểm du lịch** — Địa điểm mà người dùng có thể nhận biết qua tên.
  Các địa điểm khác nhau có thể trùng tên.
- **Mục yêu thích** — Liên kết một địa điểm với danh sách cá nhân, có thứ tự lưu và tên đã lưu gần nhất.
- **Danh sách yêu thích** — Tập hợp các địa điểm của người dùng trong môi trường quy định tại FR-005, có thể rỗng. Danh sách là riêng tư và không xuất hiện trong dữ liệu
  chia sẻ của chuyến đi.

## Success Criteria *(mandatory)*

### Measurable Outcomes

Chạy các kịch bản nghiệm thu và kiểm tra các tiêu chí SC-001–SC-004 riêng
trên Android, iOS và web. Chạy thêm ca mất kết nối trên từng nền tảng.

- **SC-001** — Trên bản đầu với 5 địa điểm mẫu khác nhau, gồm một cặp trùng tên, sau khi lưu cả 5,
  thử lưu lặp một mục và bỏ lưu 2 mục, danh sách hiển thị đúng 3 mục còn lại,
  đúng thứ tự và khớp với trạng thái trên màn hình địa điểm.
- **SC-002** — Qua 3 lần đóng hẳn và mở lại liên tiếp trong cùng môi trường quy định tại FR-005,
  100% mục đã lưu thành công còn hiển thị và 0 mục đã bỏ lưu xuất hiện lại.
- **SC-003** — Trong bài kiểm thử khả dụng, ít nhất 4 trên 5 người dùng lần đầu
  hoàn thành việc lưu một địa điểm, tìm lại trong mục “Yêu thích”, nhận biết
  trạng thái và bỏ lưu trong 60 giây mà không cần hướng dẫn của người điều phối.
- **SC-004** — Khi duyệt giao diện, 100% nhãn và thông báo của chức năng bằng
  tiếng Việt. Hai trạng thái yêu thích vẫn phân biệt được trong ảnh thang xám.

## Assumptions

- Bản đầu hỗ trợ Android, iOS và web, kể cả khi chưa đăng nhập. Danh sách
  thuộc từng bản cài đặt ứng dụng di động hoặc từng hồ sơ trình duyệt và địa
  chỉ web của ứng dụng. Đồng bộ theo tài khoản, đồng bộ giữa thiết bị, khôi phục sau khi gỡ
  ứng dụng hoặc xoá dữ liệu, và chia sẻ danh sách nằm ngoài phạm vi.
- Bản đầu cung cấp màn hình địa điểm tối thiểu với dữ liệu mẫu, đủ để phân biệt
  từng địa điểm và chạy các kịch bản nghiệm thu yêu thích. Màn hình khởi tạo
  hiện tại là mốc giao diện. Danh mục, tìm kiếm và khám phá địa điểm là các
  luồng riêng.
- Mặc định mục lưu gần nhất đứng trước để người dùng tìm lại nhanh. Lưu lại
  sau khi đã bỏ lưu đưa địa điểm về đầu danh sách.

## Nguồn nghiệp vụ và hiện trạng

- Nguồn ưu tiên cho phạm vi Sprint 1 là mục “Backlog Sprint 1 → bảng”. Dùng các mục “Các bảng” và “Vì sao thiết kế như vậy” để truy vết dữ liệu và bất biến. Các story dưới đây phục vụ lập kế hoạch backend cho MVP, tách khỏi phạm vi nghiệm thu FR-001–FR-008 và SC-001–SC-004 của chức năng yêu thích. [thiết kế CSDL](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md#backlog-sprint-1--bảng) · [database.md](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md)
- Backend hiện đăng ký AppController, AppService và TypeORM. Endpoint hiện có là `GET /`, trả về “Hello World!”. Entity và migration mô tả schema, gồm các khoá ngoại, CHECK và chỉ mục. Các luồng #1–#6 và #8 chưa có controller/service nghiệp vụ trong mã nguồn hiện tại. OTP, phiên đăng nhập và seed còn được ghi là phần chưa làm. [README API](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/README.md) · [AGENTS API](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/AGENTS.md) · [AppModule](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/app.module.ts) · [AppController](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/app.controller.ts) · [AppService](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/app.service.ts) · [InitSchema](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/database/migrations/1795179895581-InitSchema.ts) · [database.md](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md)
- App hiện có layout và màn hình khởi tạo. Các màn hình Stitch là bằng chứng về thiết kế, dữ liệu hiển thị và thao tác dự kiến. [README app](../../README.md) · [AGENTS app](../../AGENTS.md) · [layout](../../src/app/_layout.tsx) · [màn hình khởi tạo](../../src/app/index.tsx)

## Thiết kế FE

- Đối chiếu dùng `code.html` và `screen.png` của [bản export local](sources.md#export-stitch). Dự án Stitch trực tuyến chưa mở được khi rà soát. Bảng bên dưới chỉ rõ màn hình có luồng trực tiếp và màn hình dùng làm tham chiếu gần nhất. [Dự án Stitch](https://stitch.google.com/projects/15581632118227462965)
- Với yêu thích, thẻ địa điểm ở màn Khám phá có nút hình tim có nhãn “Yêu thích”. Chi tiết Mỹ Khê dùng tên, địa chỉ, ảnh, trạng thái mở cửa và chi phí tham khảo. Thao tác “Thêm vào lịch trình” ở chi tiết là thao tác của chuyến đi. Các trạng thái lưu, bỏ lưu, rỗng, lỗi và khôi phục danh sách tiếp tục theo FR hiện có. Lấy màu sắc, hình thức thẻ và điều khiển từ export để tham khảo khi thiết kế. Khám phá ([nguồn FE-03](sources.md#fe-03)) · Chi tiết Mỹ Khê ([nguồn FE-04](sources.md#fe-04)) · [quy ước thiết kế Stitch](sources.md#quy-ước-thiết-kế-và-bản-đồ-ui)

## Công nghệ và quy trình Agent

- **Quy trình Agile** — TravelGo là dự án Agile. Nhóm quản lý phạm vi theo backlog,
  ưu tiên story cho từng sprint, làm rõ tiêu chí nghiệm thu trước khi triển khai
  và dùng kết quả kiểm thử cùng phản hồi cuối sprint để cập nhật backlog.
  Giữ mã story gốc để truy vết từ backlog đến đặc tả, kế hoạch và công việc.
  [Backlog Sprint 1](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md#backlog-sprint-1--bảng)

- **FE** dùng React Native, Expo, Expo Router và TypeScript. **BE** dùng NestJS, TypeScript ESM, PostgreSQL và TypeORM. Tuân thủ quy trình phê duyệt thay đổi dependency và kiểm thử trong hiến chương. [Manifest app](../../package.json) · [Manifest API](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/package.json) · [Hiến chương](../../.specify/memory/constitution.md)
- **Tài liệu tham khảo** gồm Astryx cho design system và Twenty cho kiến trúc ứng dụng SaaS. Đây là nguồn tham khảo khi lập kế hoạch. [Astryx](https://github.com/meta/astryx) · [Twenty](https://github.com/twentyhq/twenty)

| Công việc | Command | Vị trí skill |
| --- | --- | --- |
| Viết đặc tả | `$speckit-specify` | `.agents/skills/speckit-specify/SKILL.md` |
| Làm rõ yêu cầu | `$speckit-clarify` | `.agents/skills/speckit-clarify/SKILL.md` |
| Lập kế hoạch kỹ thuật | `$speckit-plan` | `.agents/skills/speckit-plan/SKILL.md` |
| Chia công việc | `$speckit-tasks` | `.agents/skills/speckit-tasks/SKILL.md` |
| Rà soát tính nhất quán giữa spec, plan và tasks | `$speckit-analyze` | `.agents/skills/speckit-analyze/SKILL.md` |
| Lập checklist chất lượng yêu cầu | `$speckit-checklist` | `.agents/skills/speckit-checklist/SKILL.md` |

## Đối chiếu story MVP để lập kế hoạch backend

Các tiêu chí dưới đây áp dụng khi team triển khai story tương ứng. Quyền truy cập dữ liệu riêng phải kiểm tra theo tài nguyên và tư cách thành viên. Các quyền chi tiết theo vai trò và hợp đồng giao tiếp được chốt trong plan sau khi làm rõ các câu hỏi bên dưới. [Hiến chương](../../.specify/memory/constitution.md) · [thiết kế CSDL](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md#backlog-sprint-1--bảng)

| Story MVP | Màn hình Stitch liên quan | Hành vi cần hỗ trợ | Dữ liệu và quyền truy cập | Tiêu chí nghiệm thu | Nguồn |
| --- | --- | --- | --- | --- | --- |
| #1 — Mời bạn vào chuyến bằng link | Workspace ([nguồn FE-05](sources.md#fe-05)) có “Mời bạn”, chia sẻ và danh sách tên. Đăng nhập ([nguồn FE-01](sources.md#fe-01)) chỉ minh hoạ đăng nhập, chưa thể hiện màn nhận lời mời, link lỗi hoặc hết hạn. | Mở link từ bên ngoài app, đăng nhập để gia nhập. Khi xác định được thành viên đã được thêm tên trước, gắn tài khoản vào dòng đó để giữ lịch sử. | Chuyến, token, người tạo link, thời hạn, thời điểm thu hồi, tài khoản và trạng thái thành viên. Người nhận cần đăng nhập để vào chuyến. Quyền tạo/thu hồi và cách chọn dòng thành viên cần xác nhận. | Link hợp lệ đưa người đã đăng nhập vào đúng chuyến. Link hết hạn/thu hồi không cấp quyền. Mở lại link không tạo thêm thành viên cho cùng tài khoản trong chuyến. Khi gắn vào dòng có sẵn, các phần chi liên quan vẫn thuộc dòng đó. | [thiết kế CSDL](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md#backlog-sprint-1--bảng) · [TripInvite](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/trips/trip-invite.entity.ts) · [TripMember](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/trips/trip-member.entity.ts) |
| #2 — Ghi khoản chi, chọn ai trả, chia cho ai | Thêm khoản chi ([nguồn FE-07](sources.md#fe-07)) · Chia chưa khớp ([nguồn V-02](sources.md#v-02)) · Chia đã cân bằng ([nguồn V-03](sources.md#v-03)) | Nhập tên/mô tả, số tiền, danh mục, người trả, ngày ghi và người chia. Hỗ trợ chia đều hoặc nhập số tiền. Hiển thị số đã phân bổ và chênh lệch. | Tiền nguyên VND. Người trả và người chia là thành viên của đúng chuyến, kể cả người chưa có tài khoản. Lưu từng phần chia trong cùng giao dịch với khoản chi. Quyền ghi/chỉnh theo vai trò cần xác nhận. | Tổng phần chia phải bằng khoản chi. Từ chối số tiền chi không dương, phần chia âm, thành viên trùng hoặc thuộc chuyến khác. Khi tổng lệch, không ghi khoản chi hay phần chia dở dang. | [thiết kế CSDL](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md#backlog-sprint-1--bảng) · [Expense](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/expenses/expense.entity.ts) · [ExpenseShare](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/expenses/expense-share.entity.ts) · [Quan hệ tiền](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/database/relation-options.ts) |
| #3 — Xem ai còn nợ ai, chốt tiền | Ngân sách & chia tiền ([nguồn FE-06](sources.md#fe-06)) · Còn nợ 300.000 đ ([nguồn V-05](sources.md#v-05)) · Đã quyết toán ([nguồn V-06](sources.md#v-06)) | Xem khoản đã ứng, phần phải chịu, số dư cần trả/nhận và gợi ý chuyển khoản. Ghi nhận lần trả nợ để cập nhật số dư. Hiển thị trạng thái còn nợ hoặc không còn nợ. | Tính từ khoản chi, phần chia, lần chuyển khoản. Cần người gửi, người nhận, số tiền, thời điểm. Cả hai thuộc đúng chuyến. Quyền xem, ghi nhận và hoàn tác cần chốt. | Số dư bằng tiền đã trả trừ phần phải chịu, cộng khoản đã chuyển đi và trừ khoản đã nhận. Bỏ qua khoản chi và chuyển khoản đã xoá mềm. Từ chối người gửi trùng người nhận, thành viên khác chuyến và số tiền không dương. | [thiết kế CSDL](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md#backlog-sprint-1--bảng) · [database.md](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md) · [Settlement](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/expenses/settlement.entity.ts) |
| #4 — Chọn lịch trình mẫu rồi tự chỉnh | Workspace ([nguồn FE-05](sources.md#fe-05)) minh hoạ lịch trình sau khi tạo. Thêm vào ngày 1 ([nguồn V-01](sources.md#v-01)) minh hoạ thêm điểm. Chưa thấy màn chọn hoặc xem trước mẫu. | Chọn lịch trình mẫu do nhóm biên soạn theo điểm đến/số ngày rồi chỉnh lịch trình của chuyến. Dữ liệu hiển thị gồm ngày, thứ tự, tên điểm, giờ, thời lượng, dự trù và ghi chú nếu có. | Mẫu có trạng thái nháp, công bố, lưu trữ. Chỉ mục hỗ trợ mẫu đã công bố. Chuyến và từng mục giữ tham chiếu nguồn theo thiết kế. Quyền công bố và quyền chỉnh chuyến cần xác nhận. | Tạo lịch trình từ mẫu giữ đúng ngày/thứ tự và dấu vết nguồn. Sửa lịch trình chuyến không sửa mẫu. Kiểm tra ngày hợp lệ theo số ngày chuyến. Chốt cách xử lý mẫu nháp, đã lưu trữ hoặc lệch số ngày trước khi nghiệm thu. | [thiết kế CSDL](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md#backlog-sprint-1--bảng) · [ItineraryTemplate](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/itinerary-templates/itinerary-template.entity.ts) · [ItineraryItem](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/trips/itinerary-item.entity.ts) |
| #5 — Thả tim / bình luận từng điểm | Workspace ([nguồn FE-05](sources.md#fe-05)) và Thêm vào ngày 1 ([nguồn V-01](sources.md#v-01)) có mục bình luận chuyến đi. Chưa thấy điều khiển bình chọn hoặc bình luận gắn với từng điểm lịch trình. | Bình chọn và bình luận trên một điểm thuộc lịch trình chuyến. Hiển thị trạng thái phiếu và nội dung bình luận của điểm đó. | Phiếu và bình luận gắn với điểm lịch trình và thành viên cùng chuyến. Schema có hai giá trị phiếu và xoá mềm bình luận. Quyền sửa/xoá và cách hiển thị trên FE cần xác nhận. | Mỗi thành viên có tối đa một phiếu mỗi điểm. Đổi lựa chọn cập nhật phiếu hiện có. Không nhận phiếu ngoài tập giá trị schema, bình luận chỉ có khoảng trắng hoặc thao tác từ thành viên chuyến khác. Bình luận xoá mềm không hiện trong danh sách thường. | [thiết kế CSDL](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md#backlog-sprint-1--bảng) · [ItineraryItemVote](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/trips/itinerary-item-vote.entity.ts) · [ItineraryItemComment](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/trips/itinerary-item-comment.entity.ts) |
| #6 — Cảnh báo ngân sách dịp lễ | Dự trù Mỹ Khê ([nguồn FE-08](sources.md#fe-08)) và Ngân sách & chia tiền ([nguồn FE-06](sources.md#fe-06)) là vị trí hiển thị dự trù tham khảo. Chưa thấy trạng thái cảnh báo theo khoảng ngày lễ. | So khoảng ngày chuyến với dữ liệu dịp lễ theo năm. Hiển thị tên dịp, khoảng ngày và mức tăng tham khảo nếu có, kèm nguồn. | Dùng ngày bắt đầu và số ngày chuyến, khoảng ngày lễ, mức tăng min/max, ghi chú và nguồn. Ngày bắt đầu và mức tăng có thể chưa có. Dữ liệu chuyến riêng tuân thủ quyền xem chuyến. | Có cảnh báo khi ngày chuyến giao khoảng lễ, kể cả tại ngày biên. Không hiện cảnh báo khi không giao. Thiếu ngày khởi hành thì chưa kết luận. Thiếu mức tăng thì không suy ra mức tăng cụ thể. | [thiết kế CSDL](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md#backlog-sprint-1--bảng) · [HolidayPeriod](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/places/holiday-period.entity.ts) · [Trip](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/trips/trip.entity.ts) |
| #8 — Sao chép lịch trình của chuyến khác | Trang cá nhân ([nguồn FE-13](sources.md#fe-13)) có lối xem chuyến cũ. Workspace ([nguồn FE-05](sources.md#fe-05)) minh hoạ lịch trình đích. Chưa thấy màn chọn chuyến nguồn hoặc xác nhận sao chép. | Chọn chuyến nguồn và tạo lịch trình cho chuyến mới. Giữ ngày tương đối và thứ tự để có thể đổi ngày khởi hành. | Chuyến đích lưu nguồn chuyến và các mục lịch trình. Cần kiểm tra quyền đọc và sao chép chuyến nguồn trước khi lộ dữ liệu. Schema chỉ cho tối đa một nguồn giữa chuyến khác và mẫu. | Chuyến mới giữ ngày/thứ tự của các mục và tham chiếu chuyến nguồn. Đổi ngày khởi hành hoặc chỉnh mục ở đích không đổi chuyến nguồn. Từ chối khi không có quyền nguồn hoặc khi khai cả hai nguồn. | [thiết kế CSDL](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md#backlog-sprint-1--bảng) · [database.md](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md) · [Trip](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/trips/trip.entity.ts) · [ItineraryItem](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/trips/itinerary-item.entity.ts) |

## Phạm vi FE theo bản export Google Stitch

### Kiểm kê và cách đếm đã duyệt

- Mục tiêu là bao phủ 100% giao diện trong bản export đã duyệt trong dự án React Native + Expo hiện hữu. Mã app đang có Stack và trang khởi tạo. Kiểm kê dưới đây là yêu cầu về giao diện và trạng thái quan sát được. Nguồn dữ liệu, mức tích hợp và phương án triển khai cho từng luồng sẽ được quyết định sau khi duyệt đặc tả. [Export](sources.md#export-stitch) · [Layout](../../src/app/_layout.tsx) · [Trang khởi tạo](../../src/app/index.tsx) · [Manifest](../../package.json) · [Hiến chương](../../.specify/memory/constitution.md)
- Bản export có **23 thư mục giao diện chứa HTML**, **22 ảnh** và **1 mục chỉ có HTML** (P-01). Danh mục đã duyệt gồm **14 giao diện riêng** (FE-01–FE-14, gồm modal có nhiệm vụ riêng), **7 biến thể** (V-01–V-07), và **2 bản export của cùng một prototype** (P-01/P-02 có cùng SHA-256 của HTML). Biến thể được nghiệm thu trên màn gốc tương ứng. Các modal phụ và trạng thái nội tuyến đã được ghi vào dòng màn hình chứa chúng. Cách đếm chưa xác định số route.
- Mục “Yêu thích” là yêu cầu TravelGo đã chốt. Bản export có nút tim trên thẻ địa điểm nhưng chưa có tệp thiết kế riêng cho danh sách yêu thích. Danh sách vẫn nằm trong nghiệm thu FR-001–FR-008 và nằm ngoài số đếm hiện vật Stitch. [Khám phá](sources.md#fe-03) · [Yêu cầu chức năng](#functional-requirements)
- Bản đồ UI và các tệp `src_*` trong export cung cấp ngữ cảnh thiết kế. Các schema, role, dữ liệu minh họa và nhãn AI trong export phải đối chiếu với nguồn dự án trước khi được xác nhận là nghiệp vụ. [Bản đồ UI](sources.md#quy-ước-thiết-kế-và-bản-đồ-ui) · [Design](sources.md#quy-ước-thiết-kế-và-bản-đồ-ui) · [Backlog Sprint 1](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md#backlog-sprint-1--bảng)

### Danh mục màn hình và biến thể

Các điểm nối trong bảng mô tả luồng dự kiến để duyệt, kể cả nơi export chỉ cho thấy nút. Với FE-01/02, điều khiển email, mật khẩu và nhà cung cấp trong ảnh Stitch là tham chiếu giao diện. Phạm vi xác thực đợt đầu áp dụng theo quyết định tài khoản thử nghiệm bên dưới. Các trạng thái tải/rỗng/lỗi chưa có trong ảnh được ghi để thống nhất trải nghiệm. Mã # truy vết story liên quan. Mức hoạt động của từng nhóm tuân theo phạm vi đợt đầu ở dưới. Nội dung HTML và ảnh là nguồn đối chiếu giao diện.

| Mã và tên | Nguồn Stitch | Nhóm luồng | Điểm vào → điểm ra | Thao tác chính | Dữ liệu nhập hoặc hiển thị | Trạng thái cần xử lý | Backlog hoặc phạm vi |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **FE-01** — Đăng nhập | [Nguồn FE-01](sources.md#fe-01) | Tài khoản | Tài khoản hoặc một thao tác riêng tư → đăng nhập bằng tài khoản thử nghiệm, mở OTP minh họa hoặc quay lại | Đăng nhập tài khoản cấp sẵn trên backend kiểm thử. OTP minh họa riêng gồm nhập số, gửi/nhập mã và xem phản hồi | Thông tin tài khoản thử nghiệm hoặc dữ liệu OTP hư cấu | Sai thông tin/hết phiên kiểm thử. OTP sai, hết hạn hoặc thành công minh họa, không cấp phiên | #1 gián tiếp. Hoãn xác thực người dùng thật |
| **FE-02** — Đăng ký | [Nguồn FE-02](sources.md#fe-02) | Tài khoản | FE-01 → trải nghiệm đăng ký minh họa hoặc quay lại FE-01 | Diễn lại nhập thông tin, yêu cầu và nhập OTP minh họa | Dữ liệu thử cho biểu mẫu và phản hồi minh họa | Thiếu trường, sai mã, hết hạn hoặc thành công minh họa. Không tạo tài khoản hay cấp phiên | #1 gián tiếp. Hoãn đăng ký công khai |
| **FE-03** — Khám phá điểm đến và địa điểm | [Nguồn FE-03](sources.md#fe-03) | Khám phá | Tab Địa điểm → FE-04, chọn điểm đến, hoặc mục Yêu thích đã đặc tả | Tìm, đổi nơi, lọc loại/giờ mở, sắp xếp, lưu yêu thích, mở chi tiết hoặc yêu cầu thêm lịch trình | Điểm đến, từ khóa, bộ lọc, tên/ảnh/địa chỉ/giờ mở/giá | Đang tải, không có kết quả, lỗi, đã/chưa lưu | FR-001–FR-008 cho yêu thích. Danh mục/tìm kiếm chưa có story riêng |
| **FE-04** — Chi tiết Bãi biển Mỹ Khê | [Nguồn FE-04](sources.md#fe-04) | Khám phá | FE-03 → quay lại hoặc thêm vào lịch trình FE-05/V-01 | Xem chi tiết, mở bản đồ, yêu cầu thêm điểm | Ảnh, tên, địa chỉ, tọa độ, giờ mở, tiện ích và giá | Mở/đóng cửa, dữ liệu thiếu, xác nhận/lỗi khi thêm nếu được duyệt | Điểm vào lịch trình liên quan #4, #8. Điểm đánh giá và bản đồ cần xác nhận phạm vi |
| **FE-05** — Workspace chuyến Đà Nẵng | [Nguồn FE-05](sources.md#fe-05) | Chuyến đi | Tổng quan hoặc FE-13 → các ngày, FE-06, FE-11, mời/thành viên | Đổi ngày/tab, xem/thêm hoạt động, mở điểm vào mời và chia sẻ, xem khung bình luận | Tên, điểm đến, ngày, thành viên, mục lịch trình và ghi chú | Ngày rỗng, đang tải, lỗi, thay đổi thành công; lỗi/hạn/thu hồi link nếu luồng mời được duyệt | #1, #4, #8; #5 theo từng điểm, khung bình luận cả chuyến cần chốt |
| **FE-06** — Ngân sách và chia tiền | [Nguồn FE-06](sources.md#fe-06) | Chi phí | Tab Chi phí từ FE-05 → FE-07/FE-08, FE-09, FE-10 | Xem/lọc khoản chi, chọn thêm chi hoặc quyết toán | Ngân sách, đã chi/còn lại, khoản chi, người trả, phần chia và số dư | Rỗng, lỗi đọc, có nợ/đã chốt, cập nhật sau thao tác | #2, #3 |
| **FE-07** — Thêm khoản chi mới | [Nguồn FE-07](sources.md#fe-07) | Chi phí | FE-06 → V-02/V-03, rồi cập nhật FE-06 hoặc hủy | Nhập chi phí, chọn người trả/người chia, chia đều hoặc nhập tiền, lưu | Số tiền VND, mô tả, danh mục, ngày, các phần chia | Thiếu trường, lệch/khớp tổng, đang lưu, lỗi, hủy | #2. Chia theo % và đính kèm chứng từ cần chốt |
| **FE-08** — Dự trù kinh phí Mỹ Khê | [Nguồn FE-08](sources.md#fe-08) | Chi phí | Từ lịch trình/FE-06 → chi phí thực tế hoặc quay lại | Xem dự trù, chỉnh, yêu cầu xác nhận đã chi | Hoạt động, số tiền dự trù/thực chi, ngân sách, ghi chú | Chưa có dự trù, dự trù, đã chi, lỗi cập nhật | Liên quan #2 và vị trí tham khảo #6. Dự trù tổng quát và chuyển thành khoản chi cần chốt |
| **FE-09** — Quét mã chuyển khoản VietQR | [Nguồn FE-09](sources.md#fe-09) | Quyết toán | FE-06 → xác nhận đã chuyển, V-07 nếu được duyệt, hoặc hủy/quay lại | Xem QR, sao chép thông tin, lưu mã, xác nhận đã chuyển | QR, số tiền, người nhận, tài khoản, nội dung và khoản nợ | Chờ, QR lỗi/hết hạn nếu áp dụng, đã gửi xác nhận, hủy | #3 chỉ xác nhận nghiệp vụ ghi nhận trả nợ. VietQR cần chốt |
| **FE-10** — Biên lai giao dịch | [Nguồn FE-10](sources.md#fe-10) | Quyết toán | Từ trạng thái thành công hoặc mục Biên lai → sổ chi tiêu/quay lại | Xem biên lai, lưu ảnh, gửi vào nhóm | Mã và thời điểm giao dịch, người gửi/nhận, số tiền, khoản nợ, trạng thái | Biên lai có/không có, lỗi tải/chia sẻ, lưu thành công | Liên quan #3. Biên lai, xuất ảnh và gửi nhóm cần chốt |
| **FE-11** — Danh sách hành lý | [Nguồn FE-11](sources.md#fe-11) | Hành lý | Tab Hành lý của FE-05 → FE-12 hoặc quay lại | Xem tiến độ, lọc, đánh dấu đã chuẩn bị, mở thêm món | Tên vật dụng, thành viên, trạng thái, tiến độ; danh mục ở bản thiết kế | Rỗng, theo bộ lọc, đã/chưa chuẩn bị, lỗi ghi | Có packing_items. Hành lý không có mã trong danh sách Sprint 1 này |
| **FE-12** — Thêm đồ dùng vào hành lý | [Nguồn FE-12](sources.md#fe-12) | Hành lý | FE-11 → lưu vào danh sách hoặc hủy | Nhập tên, chọn người mang, đánh dấu trạng thái; điều khiển nhóm/số lượng/đơn vị theo Stitch | Tên, người mang, trạng thái; ghi chú, số lượng, đơn vị và nhóm theo mẫu | Thiếu tên, không phân công, đang lưu, lỗi, thành công | Có packing_items cho dữ liệu cơ bản. Trường mở rộng, giọng nói, thời tiết/nhắc cần chốt |
| **FE-13** — Trang cá nhân | [Nguồn FE-13](sources.md#fe-13) | Hồ sơ | Tab Tài khoản → FE-14, chuyến hiện tại/chuyến cũ hoặc đăng xuất | Xem thông tin, mở chỉnh sửa, xem chuyến và cài đặt | Tên/ảnh, liên hệ, thống kê, lịch sử, mục ngân hàng và cài đặt | Không có chuyến, lỗi tải, trạng thái đăng xuất | Có users cơ bản; #8 gián tiếp qua chuyến cũ. Cài đặt/ngân hàng/thống kê cần chốt |
| **FE-14** — Chỉnh sửa hồ sơ | [Nguồn FE-14](sources.md#fe-14) | Hồ sơ | FE-13 → lưu và quay lại hoặc hủy | Sửa trường hồ sơ, đổi ảnh, chọn sở thích; điểm vào đổi ngân hàng theo Stitch | Tên, username, bio, email, điện thoại, ngày sinh, giới tính, nơi ở, sở thích | Thiếu trường, không hợp lệ, đang lưu, lỗi, thành công/hủy | Có users cơ bản. Các trường mở rộng và ngân hàng cần chốt |
| **V-01** — Đã thêm Mỹ Khê vào ngày 1 | [Nguồn V-01](sources.md#v-01) | Biến thể FE-05 | FE-04 sau thao tác thêm → ngày 1/tiếp tục hoặc đóng toast | Nhận biết phản hồi, xem mục mới | Tên địa điểm, ngày và mục lịch trình | Đã thêm; lỗi thêm cần tách khỏi trạng thái này | Liên quan lịch trình #4, #8 |
| **V-02** — Tổng phần chia chưa khớp | [Nguồn V-02](sources.md#v-02) | Biến thể FE-07 | Nhập phần chia → sửa chênh lệch hoặc hủy | Xem chênh lệch, điều chỉnh số tiền | Tổng khoản chi, tổng đã phân bổ và phần thiếu/dư | Chưa khớp, chặn lưu; cách tự phân bổ cần chốt | #2 |
| **V-03** — Tổng phần chia đã cân bằng | [Nguồn V-03](sources.md#v-03) | Biến thể FE-07 | Sau điều chỉnh → lưu hoặc hủy | Xem tổng khớp và lưu | Số tiền cuối, người trả, phần chia | Khớp, đang lưu, lỗi hoặc thành công | #2 |
| **V-04** — Ngân sách sau khi cập nhật khoản chi | [Nguồn V-04](sources.md#v-04) | Biến thể FE-06 | FE-07 sau lưu → tiếp tục xem hoặc ghi khoản chi mới | Xem phản hồi thành công và số liệu đã cập nhật | Khoản chi mới, số tiền, phần chia, số dư/tổng mới | Thành công và lỗi tải lại cần phân biệt | #2, #3 |
| **V-05** — Đã xử lý khoản nợ 300.000 đ | [Nguồn V-05](sources.md#v-05) | Biến thể FE-06 | Sau xác nhận một khoản → xem số dư hoặc biên lai nếu có | Xem phản hồi, đối chiếu khoản vừa chốt | Số tiền vừa quyết toán, các khoản còn lại và số dư | Đã xử lý khoản cụ thể; các khoản còn lại giữ đúng trạng thái | #3. Biên lai cần chốt |
| **V-06** — Ngân sách ở trạng thái quyết toán xong | [Nguồn V-06](sources.md#v-06) | Biến thể FE-06 | Sau quyết toán → xem sổ chi, biên lai hoặc thêm khoản chi | Xem trạng thái chốt và số dư mới | Các khoản chi, các số dư và lịch sử | Đã quyết toán, còn nghĩa vụ khác nếu có, lỗi tải lại | #3. Biên lai cần chốt |
| **V-07** — VietQR đang theo dõi và đã nhận diện | [Nguồn V-07](sources.md#v-07) | Biến thể FE-09 | FE-09 ở chế độ tự nhận diện → FE-06/FE-10 hoặc để sau | Xem QR/trạng thái chờ, xác nhận hoặc thử nút mô phỏng trong prototype | Thông tin QR, số tiền, hạn, trạng thái đối soát | Đang chờ, nhận diện thành công, hết hạn/lỗi nếu được duyệt | Liên quan #3. Webhook, polling và tự gạch nợ cần chốt |
| **P-01** — Prototype tương tác 1 | [Nguồn P-01](sources.md#p-01) · Không có screen.png | Tham chiếu luồng | Bộ chọn bản demo → các tab tương ứng trong danh mục | Chuyển 7 mục demo, reset và thử các thao tác minh họa | Dữ liệu minh họa chuyến Đà Nẵng | Trạng thái demo và reset; không có ảnh riêng | Tham chiếu #1–#3 và các luồng liên quan |
| **P-02** — Prototype tương tác 2 | [Nguồn P-02](sources.md#p-02) | Trùng P-01 | Điểm vào/ra như P-01 | Bảy mục demo như P-01. Ảnh chụp đang ở phần chi phí | Cùng HTML và dữ liệu như P-01 | Dùng để đối chiếu trạng thái demo, không cộng thêm màn hình vào danh mục đã duyệt | Tham chiếu #1–#3 và các luồng liên quan |

### Ranh giới giao diện và nghiệp vụ

- **Nghiệp vụ đã ghi** — Backlog #1–#6 và #8 quy định các story chuyến đi, lịch trình và chi tiêu. Ví dụ #2 yêu cầu tổng phần chia bằng khoản chi và #3 yêu cầu ghi nhận trả nợ. Bảng hiện trạng backend phía trên mô tả phần đã có trong mã. Trong đợt đầu, các luồng ngoài thanh toán của danh mục phải xử lý dữ liệu nghiệp vụ thật. Với #3, hiển thị số dư và nghĩa vụ trả/nhận từ sổ chi thật. Xem mục Thanh toán để biết phần chưa kích hoạt. [Backlog Sprint 1](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md#backlog-sprint-1--bảng) · [Đối chiếu MVP](#đối-chiếu-story-mvp-để-lập-kế-hoạch-backend)
- **Đăng nhập và hồ sơ** — FE-01/02 thể hiện luồng OTP ở mức minh họa. App không gửi SMS, tạo tài khoản thật hoặc cấp phiên từ kết quả OTP minh họa. Để nghiệm thu hồ sơ, chuyến đi và các dữ liệu riêng, dùng tài khoản thử nghiệm cấp sẵn với phiên do backend kiểm thử cấp và quyền theo tài nguyên. Lối đăng nhập thử nghiệm chỉ khả dụng trên môi trường kiểm thử dùng dữ liệu thử. Khách vẫn có thể vào app, khám phá địa điểm và sử dụng Yêu thích khi chưa đăng nhập.
- **Thanh toán** — FE-09, FE-10 và V-07 tiếp tục nghiệm thu ở mức giao diện. Tạm hoãn QR có thể thanh toán, chuyển tiền, kết nối ngân hàng, xác nhận thanh toán, đối soát tự động, tự gạch nợ và phát hành biên lai thật. Các ca thanh toán minh họa phải được nhận biết rõ, không tạo bản ghi thanh toán hoặc làm thay đổi khoản nợ thật. Với V-05 và V-06, trạng thái trên sổ chi phải phản ánh số liệu nghiệp vụ đã ghi nhận hợp lệ. Nếu cần tái hiện việc tất toán bằng ca minh họa, ca đó phải tách khỏi dữ liệu thật. Việc cho phép ghi nhận thủ công một khoản đã trả ngoài app để cập nhật sổ chi là quyết định còn mở.
- **Khám phá và cộng tác** — Màn Stitch có đánh giá, khung chat chuyến, nút nhắc, dự trù gắn nhãn AI, hồ sơ mở rộng và dữ liệu ngân hàng. Backlog #5 nói về từng điểm lịch trình. AGENTS giới hạn AI, đặt chỗ, đánh giá và cộng đồng. Các luồng khám phá, lịch trình, hồ sơ và hành lý phải chạy thật. Những điều khiển khác với backlog hoặc giới hạn trong AGENTS cần duyệt cách thể hiện và quy tắc trước khi lập kế hoạch. Bản thiết kế không tự kích hoạt tích hợp AI, đánh giá, đặt chỗ, cộng đồng hoặc thông báo. [AGENTS app](../../AGENTS.md) · [AGENTS API](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/AGENTS.md)
- **Yêu thích** — Giữ nguyên yêu cầu bản đầu dùng màn hình địa điểm mẫu, dùng được khi chưa đăng nhập, chỉ xem khi mất mạng, phạm vi Android/iOS/web, trạng thái “Không còn khả dụng” và cập nhật khi trở lại tab web. Giữ bộ địa điểm mẫu cho ca nghiệm thu Yêu thích đã chốt. Luồng Khám phá của bản phát hành dùng dữ liệu địa điểm thật đã được quản lý. Địa điểm thật hiển thị trong Khám phá và khi được lưu phải có định danh ổn định để truy vết cùng một địa điểm.

### Tiêu chí nghiệm thu phạm vi FE

- **FE-SC-01** — Trên từng nền tảng Android, iOS và web, 100% mục trong danh mục đã duyệt có bằng chứng giao diện tương ứng. Mỗi FE có thể mở và rời theo luồng đã duyệt. Mỗi V có cách tái hiện trên màn gốc. P-01/P-02 được truy vết đến các màn và chuyển trạng thái tương ứng.
- **FE-SC-02** — 100% luồng giao diện trong danh mục đợt đầu có kiểm tra đường vào, đường ra/quay lại hoặc hủy, thao tác chính và trạng thái dữ liệu. Từng ca ghi ID màn hình, nguồn Stitch và story nếu có. Với màn không có story Sprint 1, ghi căn cứ phê duyệt phạm vi.
- **FE-SC-03** — Trên cả ba nền tảng, các luồng nghiệp vụ ngoài thanh toán và OTP phải đạt ca thành công và ca lỗi qua backend kiểm thử hoặc kho cục bộ theo từng luồng. Thao tác riêng tư dùng tài khoản thử nghiệm và kiểm tra quyền tại backend. Các thay đổi được phép phải đọc lại được sau khi mở màn hoặc đăng nhập lại. OTP minh họa không gửi SMS hoặc cấp phiên. Thanh toán minh họa có nhãn rõ và không làm đổi sổ chi, số dư hay trạng thái giao dịch.
- **FE-SC-04** — Chức năng yêu thích vẫn vượt qua toàn bộ SC-001–SC-004 và các ca Clarify trên Android, iOS, web. Mở và sử dụng luồng Yêu thích trực tiếp khi chưa đăng nhập trên cả ba nền tảng.

### Phạm vi đợt đầu đã duyệt

- Dựng đủ **14 giao diện riêng và 7 biến thể** trên **Android, iOS và web**. Hai bản prototype trùng được dùng để đối chiếu luồng. Danh sách Yêu thích tiếp tục được nghiệm thu theo yêu cầu đã chốt.
- **Nghiệm thu các luồng nghiệp vụ trên backend kiểm thử bằng tài khoản thử nghiệm cấp sẵn.** Hồ sơ, khám phá, chuyến đi và lịch trình, chi tiêu và chia tiền, hành lý thực hiện đọc/ghi theo quyền hiện hành. OTP chỉ minh họa. Người dùng vào ứng dụng và dùng Yêu thích khi chưa đăng nhập.
- **Thanh toán tạm thời ở mức giao diện.** Giữ nguyên các mục FE-09, FE-10, V-07 và các trạng thái liên quan để nghiệm thu giao diện. Việc ghi khoản chi, phân bổ tiền, dự trù và tính số dư từ sổ chi thật thuộc phạm vi chạy thật.
- Chốt hợp đồng dữ liệu, quyền và phương án tích hợp trong bước lập kế hoạch. Các luồng ngoài danh mục hoặc chưa có thiết kế Stitch trực tiếp cần được duyệt riêng trước khi bổ sung.

| Luồng | Mã màn và biến thể | Kết quả nghiệp vụ cần nghiệm thu |
| --- | --- | --- |
| Tài khoản và hồ sơ | FE-01, FE-02, FE-13, FE-14 | FE-01/02 nghiệm thu OTP minh họa với ca sai, hết hạn và thành công, không gửi SMS hoặc cấp phiên. Tài khoản thử nghiệm cấp sẵn dùng để đăng nhập backend kiểm thử, đọc/sửa hồ sơ và đọc lại thay đổi. Kiểm tra từ chối truy cập chéo hồ sơ. Các trường ngân hàng thuộc phần thanh toán hoãn. |
| Khám phá và Yêu thích | FE-03, FE-04, mục Yêu thích | Tìm/lọc/xem chi tiết bằng dữ liệu địa điểm được quản lý. Lưu và bỏ lưu theo định danh địa điểm. Lặp lại các ca khách, offline và web nhiều tab đã chốt. |
| Chuyến đi và lịch trình | FE-05, V-01 | Đọc lịch theo ngày/chuyến. Người có quyền thêm địa điểm vào đúng ngày và xem lại mục sau khi tải lại. Kiểm tra quyền xem/sửa và các trường hợp link mời hết hạn hoặc thu hồi nếu dùng điểm vào mời. |
| Chi tiêu và dự trù | FE-06–FE-08, V-02–V-06 | Lưu khoản chi và phần chia khi tổng khớp, giữ dữ liệu khi mở lại, cập nhật số liệu dự trù và số dư từ dữ liệu thật. Từ chối tổng sai hoặc thành viên khác chuyến. V-05/V-06 chỉ hiển thị tình trạng chốt thật khi có căn cứ từ sổ chi hợp lệ. |
| Hành lý | FE-11, FE-12 | Thêm vật dụng, phân công trong chuyến, đánh dấu chuẩn bị và mở lại để kiểm tra dữ liệu cùng tiến độ. Kiểm thử quyền và đầu vào không hợp lệ. |
| Thanh toán | FE-09, FE-10, V-07 | Mở và rời đúng luồng, tái hiện trạng thái chờ/nhận diện/biên lai có nhãn minh họa. Không gọi nhà cung cấp, ghi giao dịch, tự chốt nợ hoặc phát hành biên lai thật. |

## Cần xác nhận để lập kế hoạch

- **Thanh toán và chứng từ** — Nếu triển khai nghiệp vụ thanh toán ở đợt sau, cần chốt phạm vi VietQR, webhook/polling, tự động đối soát, biên lai điện tử, tài khoản ngân hàng và tải ảnh chứng từ. Backlog #2–#3 xác nhận khoản chi, phần chia, số dư và ghi nhận trả nợ. Schema chỉ có chia đều và nhập số tiền, trong khi Stitch có chia theo phần trăm. [thiết kế CSDL](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md#backlog-sprint-1--bảng) · [enum chia tiền](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/database/enums.ts) · Thêm khoản chi ([nguồn FE-07](sources.md#fe-07)) · VietQR tự đối soát ([nguồn V-07](sources.md#v-07)) · Biên lai ([nguồn FE-10](sources.md#fe-10))
- **Danh tính và hồ sơ** — Đợt đầu dùng tài khoản thử nghiệm cấp sẵn, kiểm tra quyền thật trên backend kiểm thử và tiếp tục từ link mời sau khi có phiên hợp lệ. Đăng ký công khai, SMS OTP thật, lựa chọn nhà cung cấp và khôi phục tài khoản người dùng được hoãn; các điều khiển chưa tích hợp trong Stitch chỉ là tham chiếu giao diện. Đăng nhập ([nguồn FE-01](sources.md#fe-01)) · Đăng ký ([nguồn FE-02](sources.md#fe-02)) · Trang cá nhân ([nguồn FE-13](sources.md#fe-13)) · [database.md](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md) · [User](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/users/user.entity.ts)
- **Tương tác và tính năng phụ** — Story #5 ghi bình luận từng điểm, trong khi Stitch có bình luận cả chuyến. Hành lý cơ bản có entity nhưng không có mã trong nhóm story yêu cầu rà soát. Chốt cách hiển thị bình luận theo từng điểm trong workspace, quyền sử dụng và quy tắc cho trường hồ sơ/hành lý mở rộng. Các bước dùng giọng nói, thời tiết hoặc dịch vụ ngoài cần được xác nhận riêng. Nhãn AI, đặt chỗ, đánh giá, cộng đồng và thông báo trong prototype không mở rộng phạm vi đã ghi trong AGENTS và tài liệu CSDL. Workspace ([nguồn FE-05](sources.md#fe-05)) · Hành lý ([nguồn FE-11](sources.md#fe-11)) · Prototype ([nguồn P-02](sources.md#p-02)) · [AGENTS API](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/AGENTS.md) · [AGENTS app](../../AGENTS.md) · [database.md](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md)

## Cần xác nhận với team khi lập kế hoạch backend cho các story riêng

1. **#1, lời mời và quyền** — Ai được tạo hoặc thu hồi link? Link hết hạn sau bao lâu, dùng được mấy lần, và ghép tài khoản với dòng thành viên thêm sẵn bằng bằng chứng nào? Khi thành viên đã rời quay lại bằng link, xử lý dòng cũ thế nào? [TripInvite](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/trips/trip-invite.entity.ts) · [TripMember](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/trips/trip-member.entity.ts)
2. **#2, khoản chi** — Ai được ghi/sửa/xoá? Chia đều số tiền lẻ theo quy tắc nào và thành viên đã rời chuyến có được chọn cho khoản mới không? Stitch hiển thị ngân sách nhóm, schema hiện lưu ngân sách mỗi người. Chốt cách hiển thị tổng và nguồn số thành viên để tính. Ngân sách & chia tiền ([nguồn FE-06](sources.md#fe-06)) · [Expense](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/expenses/expense.entity.ts) · [Trip](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/trips/trip.entity.ts) · [database.md](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md)
3. **#3, ranh giới sổ chi và thanh toán** — Số dư chạy thật. Cần xác nhận có cho ghi thủ công khoản đã trả bên ngoài để điều chỉnh sổ chi trong đợt đầu hay hoãn cùng thanh toán. Nếu cho phép, chốt quyền ghi/hoàn tác, cơ chế xác nhận và cách xử lý gửi lại thao tác. [Settlement](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/expenses/settlement.entity.ts) · Ngân sách & chia tiền ([nguồn FE-06](sources.md#fe-06))
4. **#4 và #8, nguồn lịch trình** — Ai thấy mẫu nháp/lưu trữ và ai được sao chép chuyến riêng? Khi số ngày mới ngắn hơn lịch nguồn, xử lý các mục bị vượt ngày thế nào? Chốt trường được sao chép, đặc biệt ghi chú riêng, và việc giữ hay loại thành viên, phiếu, bình luận và chi tiêu. [thiết kế CSDL](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md#backlog-sprint-1--bảng) · [ItineraryTemplate](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/itinerary-templates/itinerary-template.entity.ts) · [Trip](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/trips/trip.entity.ts)
5. **#5, phiếu và bình luận** — FE hiển thị một nút tim hay cả hai giá trị đồng ý/không thích? Có bỏ phiếu cũ được không? Ai được sửa/xoá bình luận và thao tác khi chuyến đã chốt hoặc thành viên đã rời? [database.md](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md) · [ItineraryItemVote](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/trips/itinerary-item-vote.entity.ts) · [ItineraryItemComment](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/trips/itinerary-item-comment.entity.ts)
6. **#6, dữ liệu lễ** — Ai cung cấp và cập nhật dữ liệu theo năm? Xử lý nhiều dịp trùng, dịp thiếu nguồn trong schema và chọn vị trí hiển thị cảnh báo thế nào? Mức tăng chỉ để tham khảo hay được tính vào số dự trù? [HolidayPeriod](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/places/holiday-period.entity.ts) · Dự trù Mỹ Khê ([nguồn FE-08](sources.md#fe-08))
7. **Hợp đồng backend và điểm nối với yêu thích** — T031 đã chốt PostgreSQL do team quản lý (`destinations`, `places`, `place_opening_hours`) là nguồn chuẩn cho Khám phá; UUID giữ ổn định khi sửa, không có CRUD công khai, xóa quản trị tuân theo FK hiện có. Bộ lọc là `q`, `destinationId`, `kind`, `limit`, `offset`; fixture hư cấu chỉ dùng trong PostgreSQL kiểm thử tách biệt và bản phát hành không tự seed. Giữ bộ mẫu riêng cho ca nghiệm thu Yêu thích. Bản đầu của yêu thích dùng dữ liệu mẫu để nghiệm thu. Đặc tả yêu thích hiện yêu cầu duy trì trong cùng môi trường quy định tại FR-005, nên chưa có căn cứ đặt endpoint đồng bộ. [AppController](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/app.controller.ts) · [database.md](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md) · Khám phá ([nguồn FE-03](sources.md#fe-03)) · [Hiến chương](../../.specify/memory/constitution.md)
