# Ma trận kiểm thử FE/V và BE

Tài liệu này thực hiện T028. Ma trận dùng cho môi trường kiểm thử riêng, không
chứa mật khẩu, token, OTP thật hoặc dữ liệu người dùng phát hành.

## Vai trò và dữ liệu kiểm thử

| Mã | Chủ thể | Dữ liệu cần có | Mục đích |
| --- | --- | --- | --- |
| GUEST | Khách chưa đăng nhập | Kho Yêu thích cục bộ của thiết bị/trình duyệt | Mở app, Khám phá và Yêu thích; xác nhận không bắt OTP/đăng nhập |
| U-OWNER | Tài khoản cấp sẵn A | Một người dùng, một chuyến đang lập kế hoạch, là chủ chuyến | Tạo/sửa chuyến, lời mời, lịch trình, chi tiêu, hành lý |
| U-MEMBER | Tài khoản cấp sẵn B | Thành viên của cùng chuyến với U-OWNER | Đọc và thực hiện thao tác thành viên được phép |
| U-OUTSIDE | Tài khoản cấp sẵn C | Không thuộc chuyến của U-OWNER | Xác nhận kiểm tra quyền theo tài nguyên |
| CAT-TEST | Danh mục hư cấu | Điểm đến và địa điểm có UUID ổn định, một điểm bị loại khỏi phản hồi | Kiểm tra lọc, ID, lỗi API và trạng thái “Không còn khả dụng” |

Tài khoản U-OWNER/U-MEMBER/U-OUTSIDE được cấp qua kênh riêng bằng cấu hình
`TRAVELGO_TEST_AUTH_ACCOUNTS`; chỉ lưu UUID và dữ liệu đã ẩn danh trong log.

## Quyết định T031 — nguồn và định danh danh mục

- Nguồn chuẩn là ba bảng PostgreSQL `destinations`, `places` và
  `place_opening_hours` do team TravelGo quản lý. Không gọi nguồn bên thứ ba
  trong lúc chạy và không dùng dữ liệu Stitch làm nguồn nghiệp vụ.
- UUID được sinh một lần, giữ nguyên khi sửa, không tái sử dụng. Không có CRUD
  công khai; xóa danh mục là thao tác quản trị riêng theo FK hiện có và không
  được thực hiện trong ca nghiệm thu chung.
- Bộ lọc được giới hạn ở `q`, `destinationId`, `kind`, `limit`, `offset`; thứ tự
  mặc định là tên rồi UUID. Không thêm bộ lọc ngoài hợp đồng.
- Fixture kiểm thử dùng UUID sinh theo phiên e2e, dữ liệu hư cấu và dọn sau ca.
  Bản phát hành không tự chạy seed; dữ liệu phát hành được nạp qua quy trình
  quản trị PostgreSQL riêng.

## Ma trận màn hình và biến thể

| Nhóm | Màn hình/biến thể | Ca thành công | Ca lỗi hoặc ranh giới | Bằng chứng |
| --- | --- | --- | --- | --- |
| Auth/profile | FE-01, FE-02, FE-13, FE-14 | Đăng nhập tài khoản thử nghiệm, đọc/sửa hồ sơ, đăng xuất | Sai/hết phiên; OTP sai, hết hạn, thành công minh họa nhưng không cấp phiên; khách vẫn vào Yêu thích | FE-SC-03 — OTP; FE-SC-03 — Phiên kiểm thử |
| Explore | FE-03, FE-04 | Lọc danh mục, mở chi tiết, nhận biết đã lưu | API lỗi/mất mạng không thay bằng mẫu; ID thiếu chỉ ảnh hưởng địa điểm tương ứng | FE-SC-03 — Địa điểm và chuyến |
| Trip | FE-05, V-01 | Mở chuyến, thêm điểm từ FE-03 và FE-04, đọc lại ngày/thứ tự | Không thuộc chuyến, chuyến chốt/hủy, link mời hết hạn/thu hồi | FE-SC-03 — Địa điểm và chuyến |
| Ledger | FE-06, FE-07, FE-08, V-02, V-03, V-04, V-05, V-06 | Ghi khoản chi hợp lệ, tổng phần chia khớp, đọc số dư/dự trù | Tổng lệch, thành viên khác chuyến, lỗi ghi; thanh toán chỉ minh họa và không đổi sổ | FE-SC-03 — Sổ chi; FE-SC-03 — Ranh giới thanh toán |
| Packing | FE-11, FE-12 | Chủ tạo/phân công, thành viên tích đồ của mình, đọc tiến độ | Thành viên khác chuyến, chuyến đã hủy chỉ xem, dữ liệu sai | FE-SC-03 — Sổ chi và hành lý |
| Payment demo | FE-09, FE-10, V-07 | Hiện QR phi giao dịch, trạng thái minh họa, quay lại sổ | Không gọi nhà cung cấp, không webhook/polling, không sinh giao dịch | FE-SC-03 — Ranh giới thanh toán |

Mỗi hàng được chạy trên Android, iOS và web khi có bản kiểm thử tương ứng.
P-01/P-02 được đối chiếu với màn hình và biến thể trong cùng hàng; tổng mục tiêu
là 21 màn/trạng thái trên mỗi nền tảng (63 lượt).

## Ma trận hợp đồng backend

| Miền | Chủ thể | Kiểm tra chính | Kết quả mong đợi |
| --- | --- | --- | --- |
| Phiên thử nghiệm | U-OWNER/U-MEMBER/U-OUTSIDE | `POST /test-auth/login`, `POST /test-auth/logout` | 200/204 hợp lệ; 400 đầu vào sai; 401 phiên sai; 429 thử quá nhiều; route tắt ngoài `NODE_ENV=test` |
| Hồ sơ | U-OWNER | `GET/PATCH /me` | Chỉ phiên hiện tại; 400 tên sai; 401 phiên vô hiệu; 404 hồ sơ thiếu |
| Khám phá | GUEST | `GET /destinations`, `GET /places`, `GET /places/:placeId` | Đọc công khai, lọc ổn định; không trả dữ liệu riêng; lỗi API không bị hiểu là rỗng |
| Chuyến/lời mời | U-OWNER/U-MEMBER/U-OUTSIDE | Danh sách/chi tiết chuyến, tạo/thu hồi link, nhận lời mời | Chủ chuyến mới cấp/thu hồi; link hết hạn/thu hồi bị từ chối; người ngoài không đọc/ghi |
| Lịch trình | U-MEMBER/U-OWNER | Đọc; chủ thêm/sửa; mẫu/sao chép theo quyền | Thành viên chỉ đọc; giữ ngày tương đối/thứ tự; không sao chép thành viên/tài chính |
| Chi tiêu/sổ chi | U-OWNER/U-MEMBER | Tạo khoản chi, phần chia, số dư | Tổng phần chia bằng khoản chi trong transaction; UUID khoản chi gửi lại an toàn; lỗi không đổi dữ liệu trước đó |
| Hành lý | U-OWNER/U-MEMBER | Tạo, phân công, tích đồ | Chủ quản lý; thành viên chỉ tích mục của mình; chuyến hủy chỉ xem |

## Kết quả kiểm tra nền

- App: `node node_modules/typescript/bin/tsc --noEmit`, ESLint trực tiếp và
  Expo web export đã chạy thành công; export tạo 22 bundle web và manifest cache.
- API: oxlint, Nest build và Vitest unit đạt 13/13; Vitest e2e trên PostgreSQL
  kiểm thử đạt 11/11 sau khi chạy migration sạch.
- Chưa ghi nhận tài khoản, mật khẩu, token hay OTP thật trong tài liệu hoặc log.

## Ca chưa thể kết luận trong môi trường hiện tại

- Các ca FE-SC còn lại trên Android/iOS cần thiết bị hoặc simulator; bản web
  không thay thế được bằng chứng native. T026 đã được người dùng xác nhận hoàn
  tất trên Expo Go.
- Fixture danh mục kiểm thử đã được nạp trong PostgreSQL riêng theo quyết định
  T031: 1 điểm đến và 2 địa điểm, truy cập được qua `GET /destinations` và
  `GET /places` trên URL LAN của backend. T026 đã được người dùng xác nhận
  hoàn tất trên Expo Go; các ca native khác vẫn cần thiết bị hoặc simulator.
- T031 đã chốt nguồn chuẩn và quy tắc seed. Việc nạp dữ liệu phát hành vẫn là
  quy trình quản trị PostgreSQL riêng; ma trận không tự nạp dữ liệu vào môi
  trường dùng chung.

## Bằng chứng web gần nhất

- PostgreSQL kiểm thử chạy fixture gồm một điểm đến và hai địa điểm với UUID ổn
  định tạm thời.
- FE web đọc được `GET /destinations` và `GET /places`, hiển thị đủ hai thẻ;
  lưu một địa điểm thành công, mở `/favorites` thấy đúng bản ghi và mở chi tiết
  `/places/:placeId` theo UUID API.
- Đây chỉ là smoke test FE-03/FE-04 trên web. Chưa đủ để đóng T069 vì còn thiếu
  Android/iOS, ca API lỗi/mất mạng và V-01 qua chuyến thật.

## Bằng chứng T067–T068 gần nhất

- **T067 — route web:** Mở `/trip?tripId=demo` trên Expo web, xác nhận đủ sáu
  tab `Tổng quan`, `Lịch trình`, `Chi phí`, `Địa điểm`, `Yêu thích`, `Tài khoản`;
  chuyển sang `/trip/budget?tripId=demo` rồi dùng `Quay lại` trở về workspace.
  Từ phiên khách, các lối `/account`, `/favorites` và `/places` vẫn mở được.
  Bằng chứng này chỉ kết luận web; back/hủy trên Android và iOS chưa chạy.
- **T068 — API và web:** Với tài khoản thử nghiệm cấp riêng, API đã đạt đăng nhập
  (token đúng định dạng), `GET/PATCH /me`, đăng xuất `204` và phiên cũ bị từ
  chối `401`. Trên web, đã đăng nhập, đọc hồ sơ, sửa tên hiển thị, đọc lại,
  đăng xuất và xác nhận trở về chế độ khách; khách vẫn thấy lối Yêu thích.
  OTP minh họa đã kiểm tra đủ sai, hết hạn và thành công; giao diện nêu rõ
  không gửi SMS và không tạo phiên. Android/iOS, quyền chéo tài nguyên và cấu
  hình phát hành vẫn chưa có bằng chứng.

## Danh sách mục cần kiểm thử tiếp

T067 và T068 đã đóng theo [xác nhận của người dùng](#xác-nhận-t067t068-và-ghi-chú-thanh-tab). Các kết quả web và kịch bản riêng của hai task vẫn được giữ bên dưới để truy vết.

T026 đã được người dùng xác nhận trên Expo Go. Các mục dưới đây vẫn cần bằng
chứng trước khi đóng đợt triển khai:

| Task | Phạm vi cần kiểm thử | Nền tảng / điều kiện | Kết quả cần ghi nhận |
| --- | --- | --- | --- |
| T069 | Danh mục thật, hai lối thêm điểm, V-01, lỗi quyền, lời mời hết hạn/thu hồi, mất mạng/API lỗi | Android, iOS, web; online, API lỗi và offline | Không hiển thị dữ liệu mẫu khi danh mục lỗi; Yêu thích đã lưu vẫn xem được |
| T070 | Lịch trình, khoản chi, dự trù riêng, tổng chia, thành viên sai chuyến, số dư/tất toán | Android, iOS, web; dữ liệu sổ thật và ca lỗi | Tổng phần chia hợp lệ; không làm thay đổi sổ khi chạy ca minh họa |
| T071 | VietQR/biên lai minh họa, chờ/nhận diện/lỗi, hủy và lối ra | Android, iOS, web; trước/sau thao tác | Có nhãn minh họa, không gọi nhà cung cấp và không sinh giao dịch |
| T072 | Tạo, phân công, tích và đọc lại tiến độ hành lý; dữ liệu sai và thành viên khác chuyến | Android, iOS, web | Quyền đúng theo chuyến, trạng thái đọc lại nhất quán |
| T073 | FR-001–FR-008, SC-001–SC-004, Clarify, khách, mất địa điểm, offline chỉ xem, chuyển tab và ghi đồng thời | Web production cuối cùng, sau đó Android/iOS | Yêu thích giữ nguyên sau đóng/mở, không ghi khi offline, đồng bộ đúng khi có mạng |
| T075 | Lint/typecheck FE, lint/build/unit/e2e BE, đối chiếu 2 prototype và 63 lượt màn/trạng thái | Hai repo; Android, iOS, web | Có bằng chứng từng nhóm FE-SC, hồi quy và điểm chờ; chỉ đóng khi đủ ca bắt buộc |

### Thứ tự chạy đề nghị

1. T069–T072 tiếp tục theo từng nền tảng.
2. T073 chạy sau khi các luồng trên đã có bằng chứng, bao gồm hồi quy T026.
3. T075 chạy cuối để tổng hợp chất lượng, kiểm lỗi thanh điều hướng và quyết định đóng đợt.

## Chi tiết thực hiện và bằng chứng cần lưu

Mỗi ca phải ghi `task`, `case`, commit/build, nền tảng, thiết bị hoặc trình
duyệt, môi trường API, tài khoản/role, thời điểm, kết quả mong đợi, kết quả
thực tế và ảnh chụp/log đã loại bỏ token, mật khẩu, OTP hoặc dữ liệu riêng.

### Lượt đầu T067 trên web — 2026-12-11

Môi trường: Expo web dev server trên `http://localhost:8082`, backend kiểm
thử PostgreSQL đang chạy, Chrome trên Windows, phiên khách. Không kiểm Android
hoặc iOS trong lượt này.

| Ca | Kết quả | Bằng chứng / ghi chú |
| --- | --- | --- |
| Trang gốc và điểm vào khách | **Đạt** | `/` tải được; có lối `Địa điểm`, `Yêu thích`, `Tài khoản` và các shortcut Stitch. `/favorites` và `/account` mở được khi chưa đăng nhập. |
| Workspace chuyến | **Đạt một phần** | `/trip?tripId=demo` tải được, hiển thị lịch trình, thành viên, ngân sách, hành lý và navigation 6 link `Tổng quan`, `Lịch trình`, `Chi phí`, `Địa điểm`, `Yêu thích`, `Tài khoản`. UI phân đoạn phía trên hiện 3 mục `Lịch trình`, `Chi phí`, `Hành lý`. |
| Route Chi phí | **Không đạt / blocker** | `/trip/budget?tripId=demo` tái hiện `Server Error: Requiring unknown module "921"` từ Expo Router sau khi restart Metro sạch. Chưa thể kiểm nút `Quay lại`, thêm khoản chi và các đường ra từ màn này. |
| Route Hành lý và quay lại | **Đạt** | `/trip/packing?tripId=demo` tải được; các bộ lọc `Tất cả`, `Chưa chuẩn bị`, `Đã chuẩn bị`, nút thêm/sửa hiển thị. `Quay lại` trở về Workspace. |
| Route Dự trù và nút lưu | **Đạt** | `/trip/estimate?tripId=demo&itemId=demo-item-1` tải được; `Lưu dự trù` tạo alert `Đã lưu dự trù theo người.`; thực chi hiển thị riêng. |
| Route Khoản chi | **Đạt một phần** | `/trip/expense?tripId=demo` tải được; form, người trả, danh mục, chia đều/nhập từng phần và `Hủy` hiển thị. Nút `Lưu khoản chi` bị vô hiệu khi chưa nhập dữ liệu. `Hủy` trỏ về `/trip/budget`, route đích hiện đang lỗi. |
| Route thêm hành lý | **Đạt** | `/trip/packing/new?tripId=demo` tải được; trường tên, người mang, `Lưu đồ dùng`, `Hủy` và navigation hiển thị. |
| Route VietQR minh họa | **Đạt giao diện** | `/trip/settlement?tripId=demo` tải được; hiển thị nhãn thanh toán minh họa, QR không thanh toán, mã `DEMO-TRAVELGO`, nút mở biên lai và mô phỏng nhận diện. Chưa kết luận thao tác nút do giới hạn tọa độ cửa sổ. |
| FE-03 Khám phá | **Đạt** | `/places` đọc được fixture 2 địa điểm; tìm kiếm, bộ lọc loại, công tắc đang mở, nút lưu, `Xem chi tiết` và `Thêm vào lịch trình` đều hiện. |
| FE-04 Chi tiết và V-01 | **Đạt điểm vào** | Chi tiết Bãi biển Mỹ Khê tải được; `Thêm vào lịch trình` dẫn tới `/trip?placeId=...`, hiển thị cổng khách và link `Mở đăng nhập` thay vì tự ghi dữ liệu riêng tư. Cần lặp cùng ca từ thẻ FE-03. |
| Tài khoản/đăng nhập | **Đạt điểm vào** | `/account` hiển thị chế độ khách; `/account/sign-in` hiển thị OTP minh họa, trường tài khoản thử nghiệm và cảnh báo không gửi SMS. Chưa chạy đăng nhập thật trong T067. |

**Kết luận T067:** Chưa đóng task. Điều hướng khách, Workspace, Hành lý,
Dự trù, Khoản chi, thêm Hành lý, VietQR minh họa, Khám phá và cổng V-01 đã
được quan sát trên web. Blocker cần xử lý trước là lỗi module `921` của route
Chi phí; sau đó phải chạy lại các đường `Quay lại`/`Hủy` trỏ về Chi phí và lặp
V-01 từ cả FE-03 lẫn FE-04.

### Kiểm thử lại T067 trên web sau khi sửa Chi phí — 2026-12-11

Chrome trên Windows, Expo dev tại `localhost:8084`, API NestJS và PostgreSQL
kiểm thử riêng. Expo Router tải route đồng bộ trên web theo `asyncRoutes.web: false`.

| Ca | Kết quả quan sát |
| --- | --- |
| Workspace → Chi phí → Quay lại | Mở đúng sổ chi của chuyến demo và chuyến kiểm thử. URL trực tiếp và tải lại Chi phí hiển thị nội dung sổ chi. Nút `Quay lại` trong app về Workspace, giữ đúng chuyến. |
| Chi phí → Thêm khoản chi → Quay lại/Hủy | `Quay lại` từ form về sổ chi. Nhập tiêu đề nháp rồi bấm `Hủy`, màn trở về sổ chi của cùng chuyến. PostgreSQL kiểm thử có 0 khoản chi sau ca. |
| FE-03 → V-01 | Bấm `Thêm vào lịch trình` trên thẻ Mỹ Khê ở chế độ khách. Sau khi đăng nhập thử nghiệm, `Tiếp tục thêm địa điểm` giữ đúng địa điểm đã chọn. Chọn chuyến và bấm `Thêm vào ngày 1`. UI báo thành công và hiển thị Mỹ Khê. |
| FE-04 → V-01 | Mở chi tiết Năm Đảnh. `Đóng` về Khám phá. Mở lại, bấm `Thêm vào lịch trình`, chọn chuyến và bấm `Thêm vào ngày 1`. UI báo thành công và hiển thị Năm Đảnh. |
| Đọc lại lịch trình | Ra Chi phí rồi quay lại Workspace, hai mục vẫn hiển thị. Truy vấn PostgreSQL xác nhận đúng hai dòng trong ngày 1 theo thứ tự Mỹ Khê, Năm Đảnh. |
| Thanh điều hướng | Workspace có đủ sáu tab. Khi vào Yêu thích, Chi phí vẫn là mục riêng. Các liên kết tab dùng `replace`, nên Chrome Back bỏ qua lần chuyển tab. |

TypeScript, ESLint trên `src` và `expo export --platform web` đều đạt.
Các ca web trong lượt kiểm này đạt. T067 còn mở để nghiệm thu Android và iOS.

### Kết quả web và backend cho T068–T075 — 2026-12-11

Chạy Chrome headless trên bản Expo export, gồm build kiểm thử, build phát hành
đọc danh mục API và build fixture Yêu thích. Ca ghi dùng NestJS và PostgreSQL
kiểm thử riêng. Bộ kiểm tra FE đạt ESLint trên `src`, `tsc --noEmit` và ba bản
export web. BE đạt `lint`, `build`, 13 unit test và 11 E2E sau migration hiện có.

| Task | Bằng chứng web hoặc backend | Phần nghiệm thu còn mở |
| --- | --- | --- |
| T068 | Chrome kiểm tra sai mật khẩu, đăng nhập, tên hồ sơ không hợp lệ, lưu tên hợp lệ, đọc lại, đăng xuất và mở Yêu thích ở phiên khách. OTP minh họa đủ sai/hết hạn/thành công; build phát hành ẩn lối tài khoản thử nghiệm. Backend có ca giới hạn thử, hết hạn/thu hồi phiên, quyền hồ sơ và chặn endpoint phiên thử nghiệm trong production. | Nghiệm thu trên Android/iOS. |
| T069 | Chrome đọc danh mục thật và chạy V-01 từ cả FE-03/FE-04. Bản phát hành xử lý mất kết nối và phản hồi 503 mô phỏng, không hiện danh mục mẫu. Yêu thích vẫn đọc mục đã lưu. Trên Chrome, khách theo link, đăng nhập, tiếp tục lời mời hết hạn hoặc đã thu hồi, thấy lỗi và có thể hủy. Không thêm thành viên. E2E cũng kiểm tra quyền chuyến, mã 410 và không thêm trùng thành viên. | Nghiệm thu trên Android/iOS. |
| T070 | Chrome kiểm dự trù riêng, chặn tổng chia lệch, ghi đúng phần chia và đọc lại sổ chi. Ca hai thành viên kiểm tổng ngân sách 1.000.000 đ, thực chi 100.000 đ và còn lại 900.000 đ. V-05/V-06 đọc các khoản trả nạp sẵn vào CSDL kiểm thử. Backend kiểm toàn vẹn, thành viên khác chuyến, quyền và gửi lại cùng ID. | Nghiệm thu trên Android/iOS. |
| T071 | Chrome chạy chờ, quay lại mã, hết hạn, thử lại, nhận diện mẫu và mở biên lai. Lượt chạy minh họa không gọi origin ngoài, không tạo bản ghi thanh toán, sổ chi và số dư trước/sau bằng nhau. | Nghiệm thu trên Android/iOS. |
| T072 | Chủ chuyến tạo, phân công và sửa mục trên Chrome. Thành viên được giao tích và đọc lại tiến độ 1/1. UI chặn tên rỗng. E2E kiểm tra thao tác sai quyền và người được giao thuộc chuyến khác. | Nghiệm thu trên Android/iOS. |
| T073 | Chrome kiểm tra lưu theo UUID kể cả trùng tên, thứ tự, trạng thái rỗng, bỏ lưu, cập nhật hai tab, ghi đồng thời, lỗi IndexedDB và giữ kho khi nâng phiên bản cache. Build fixture mở lại offline ba lượt từ `/` và `/favorites`. Build phát hành cũng mở trực tiếp `/favorites` khi offline và chặn ghi. Ca danh mục thật giữ tên mới khi địa điểm bị xóa. | Hồi quy Android/iOS và ca khả dụng có 5 người dùng lần đầu theo SC-003. |
| T075 | Đã lưu ảnh 14 màn và 7 biến thể của web ở 390×844 trong `travelgo-app/.expo/qa-remaining-evidence/`. P-01/P-02 có cùng SHA-256 với nhau. Đối chiếu mẫu cho thấy FE-06 web vẫn khác bố cục thẻ quyết toán trong prototype, FE-12 web là form route riêng còn Stitch là bảng nổi từ dưới. Ảnh web ghi nhận trạng thái, chưa dùng để kết luận đạt toàn bộ đối chiếu thiết kế. | Còn 42 lượt Android/iOS và rà soát độ khớp Stitch trước khi chốt. |

Đã sửa FE-06 để số dưới nhãn “Ngân sách tổng thể” là tổng dự kiến, giữ thực
chi và phần còn lại ở dòng riêng, bỏ nhãn “Chia 3” cố định ở phần quyết toán.

### Kiểm thử lại luồng tài khoản và đối chiếu Stitch — 2026-12-11

| Task | Kết quả chạy tự động | Còn chờ |
| --- | --- | --- |
| T067 | Chrome mở Chi phí, quay lại sổ chi và thêm địa điểm vào ngày 1 từ cả thẻ Khám phá và Chi tiết. Ca Chi tiết đã đi qua cổng đăng nhập từ chế độ khách. | Điều hướng và nút quay lại trên Android/iOS. |
| T068 | Chrome chặn đăng ký thiếu đồng ý điều khoản, chạy OTP sai/hết hạn/đúng, thử hiện/ẩn mật khẩu và từ chối thông tin đăng nhập sai. Phiên thử nghiệm hợp lệ quay lại đúng ngân sách hoặc hồ sơ. Đã sửa tên, đọc lại, hoàn nguyên và đăng xuất. Bản phát hành ẩn form tài khoản thử nghiệm. | Nghiệm thu Android/iOS. |
| T069 | Chrome và PostgreSQL kiểm thử đi qua lời mời hết hạn/thu hồi, thêm địa điểm và xử lý lỗi danh mục/mất mạng. | Nghiệm thu Android/iOS. |
| T070 | Chrome kiểm dự trù tách thực chi, tổng chia lệch/khớp, đọc lại khoản chi, số dư và trạng thái quyết toán lấy từ dữ liệu kiểm thử. | Nghiệm thu Android/iOS và đối chiếu bố cục sổ chi. |
| T071 | Chrome chạy QR minh họa, hết hạn, thử lại, nhận diện mẫu và biên lai. Sổ chi giữ nguyên. | Nghiệm thu Android/iOS. |
| T072 | Chrome kiểm tên rỗng, tạo/phân công/sửa đồ, thành viên tích và đọc lại. Bộ test tổng chạy chạm giới hạn số lần đăng nhập vì các ca dùng cùng IP. Ca hành lý chạy riêng đạt với cấu hình giới hạn hiện có. | Nghiệm thu Android/iOS. |
| T073 | Bản web cấu hình phát hành giữ Yêu thích khi danh mục lỗi, cập nhật tên, báo địa điểm bị gỡ và chặn ghi khi offline. | Hồi quy Android/iOS và ca 5 người dùng lần đầu. |
| T075 | ESLint và TypeScript của FE đạt. BE qua lint, build, 13 unit test, 11 e2e sau khi áp dụng migration hiện có vào database kiểm thử riêng. Đã chụp lại 14 màn và các biến thể trên web, đối chiếu với Stitch theo nhóm. | 42 lượt Android/iOS và các sai khác giao diện bên dưới. |

Nhánh tài khoản đã kiểm qua điểm vào thực tế:

- Khách mở được danh mục công khai. Nếu mở hồ sơ sửa hoặc chuyến riêng tư, bản kiểm thử dẫn sang đăng nhập và giữ đích nội bộ hợp lệ.
- Sau đăng nhập, lời mời chờ xác nhận được ưu tiên. Các điểm vào từ lịch trình, chi phí, dự trù, hành lý và hồ sơ có lối tiếp tục đến đúng màn. Backend vẫn kiểm tra quyền thành viên trên từng chuyến.
- Đăng ký và OTP dùng bộ mẫu. Tài khoản thử nghiệm được cấp riêng trong PostgreSQL kiểm thử, mật khẩu băm phía backend. VietQR, đối soát và biên lai ở chế độ minh họa.

Kết quả đối chiếu [ảnh và HTML Stitch](sources.md#export-stitch) với web 390×844, ngoài phạm vi giao diện Yêu thích:

| Nhóm | Phần đã chỉnh hoặc còn lệch |
| --- | --- |
| FE-01/02 | Cụm nhận diện, tiêu đề phụ, các ô form và thao tác hiện/ẩn mật khẩu đã gần cấu trúc Stitch hơn. Vẫn khác logo, icon và typography. Ghi nhớ phiên, khôi phục mật khẩu và đăng nhập bằng nhà cung cấp thuộc phần hoãn. |
| FE-03/04, FE-05, V-01 | Thẻ địa điểm có luồng chính. Còn lệch vùng lọc, cụm bản đồ/giờ, ảnh đầu chuyến, cụm thành viên và timeline. |
| FE-06/07/08, V-02–V-06 | Còn lệch cách phân nhóm quyết toán, bố cục chia tiền và dự trù. Màn khoản chi còn thiếu ô ngày chi theo Stitch. |
| FE-09/10, V-07 | Các nhánh trạng thái chạy được. Còn lệch vị trí thẻ QR, phân cấp thông tin và bố cục biên lai. |
| FE-11/12 | Form thêm/sửa đã chuyển xuống bảng ở đáy, có tay nắm và nút đóng. Nền danh sách và thẻ thành viên còn giản lược. Nhóm đồ, số lượng và đơn vị vẫn theo phạm vi hoãn. |
| FE-13/14 | Có đọc và sửa tên hiển thị. Còn khác cụm danh tính và thông tin hồ sơ. Dữ liệu ngân hàng và hồ sơ mở rộng thuộc phần hoãn. |

### Rà soát web sau khi chỉnh Tổng quan, Chuyến đi, Chi phí và Hồ sơ — 2026-12-11

| Phạm vi | Kiểm tra trên Chrome 390×844 với tài khoản thử nghiệm cấp riêng |
| --- | --- |
| Tổng quan và T067 | Khách thấy ảnh Mỹ Khê, chuyến mẫu và sáu tab. Yêu thích vẫn mở từ thanh điều hướng. Sau khi đăng nhập, Tổng quan hiển thị chuyến thật của tài khoản. |
| FE-05 · T069 | Chuyến Đà Nẵng hiển thị ảnh bìa từ asset có sẵn, cụm thành viên và lịch theo ngày. Ngày 1 hiển thị mục từ backend. Ngày 2 có trạng thái rỗng và quay về ngày 1 được. [Stitch FE-05](sources.md#fe-05) |
| FE-06/07 · T070 | Sổ chi có quyết toán, phân bổ và lọc danh mục. Tạo hai khoản chi ở hai danh mục rồi kiểm bộ lọc ẩn đúng khoản. Ngày `31/02/2026` bị chặn. Tạo với `19/06/2026`, sửa thành `20/06/2026` và xác nhận ngày trong PostgreSQL lẫn giao diện. Đổi sang ngày 21 rồi Hủy vẫn giữ ngày 20. Bản ghi kiểm thử đã được dọn. [Stitch FE-06](sources.md#fe-06) · [Stitch FE-07](sources.md#fe-07) |
| FE-13/14 · T068 | Đọc hồ sơ, chặn tên rỗng, sửa tên và đọc lại, hoàn nguyên rồi đăng xuất về chế độ khách. Thẻ danh tính và thẻ chuyến chỉ dùng trường từ API đã duyệt. [Stitch FE-13](sources.md#fe-13) · [Stitch FE-14](sources.md#fe-14) |

ESLint, TypeScript và `expo export --platform web` đều đạt. Hàm ngày chi được kiểm thêm với năm nhuận, ngày ngoài lịch và ranh giới ngày theo giờ Việt Nam. Ảnh web ở `.expo/qa-stitch-polish-evidence/` trong máy kiểm thử. Lượt này bổ sung bằng chứng web. Android/iOS vẫn chờ nghiệm thu theo các task tương ứng.

### Rà soát điểm đến sau đăng nhập và Tổng quan — 2026-12-11

- Chrome 390×844 với tài khoản thử nghiệm. Mật khẩu sai giữ nguyên màn đăng nhập. Sau đăng nhập thường, app tự về Tổng quan và hiển thị tên, chuyến thật và lối mở Sổ chi/Hành lý theo đúng chuyến. Đăng xuất từ Tài khoản trở về Tổng quan ở chế độ khách.
- Sau đăng nhập từ Sổ chi hoặc Sửa hồ sơ, app tự mở đúng màn đang chờ. Tham số trỏ ra ngoài app đưa về Tổng quan. Lời mời giữ bước xác nhận riêng và có thể hủy. [Hợp đồng giao diện](contracts/stitch-ui.md)
- Khách mở được Yêu thích từ Tổng quan. Bỏ đánh dấu và đánh dấu lại món đã tích sẵn trong hành lý mẫu cập nhật đúng tiến độ `1/3 → 0/3 → 1/3`.
- ESLint, TypeScript và build Expo web đạt. Ảnh web nằm ở `.expo/qa-home-flows-evidence/`. T067, T068 và T072 có thêm bằng chứng web. Android/iOS vẫn chờ nghiệm thu.

### Kiểm tra các nút và đường quay lại trên web — 2026-12-11

Chạy Chrome với tài khoản kiểm thử cấp riêng và PostgreSQL kiểm thử. Các ca hồi quy đi qua điểm vào thực tế trên giao diện.

| Nhóm | Kết quả |
| --- | --- |
| T067/T069 · Khám phá và thêm địa điểm | Về Khám phá/Đóng giữ từ khóa và bộ lọc. Từ bộ chọn chuyến có thể quay đúng về thẻ hoặc chi tiết. Từ chuyến đã chọn có thể chọn chuyến khác. Thêm từ cả hai điểm vào ghi đúng ngày đã chọn. |
| T069 · Lời mời | Tạo link, mở ở phiên khách và đăng nhập. Link hợp lệ mở đúng chuyến, hiện thông báo thành công và không tạo thành viên lặp. Link thu hồi hiển thị lỗi ngay tại khối xác nhận. Hủy trở lại danh sách chuyến. |
| T069/T070 · Lịch trình và nguồn mẫu | Kiểm Hủy sửa, giờ không hợp lệ, lưu và đọc lại hoạt động, bình chọn/bỏ phiếu, thêm/sửa/xóa bình luận. Áp dụng mẫu công bố trong chuyến trống, sao chép lịch và đọc cảnh báo dịp lễ giao ngày biên. Chuyến mẫu công khai không hiển thị nút gọi nguồn lịch trình thật. |
| T070 · Dự trù và khoản chi | Dự trù mở từ Sổ chi quay lại danh sách dự trù rồi về Sổ chi. Dự trù mở từ Lịch trình quay lại chuyến. Hủy ghi thực chi trở lại mục dự trù. Ca khoản chi kiểm Hủy, tổng chia lệch, ngày không hợp lệ, lưu và sửa ngày trên PostgreSQL. |
| T071 · VietQR và biên lai | Kiểm chờ, hết hạn, thử lại, nhận diện và mở biên lai minh họa. Nút Quay lại ở biên lai về đúng Sổ chi, không sinh bản ghi thanh toán. |
| T072 · Hành lý | Đóng bảng, Hủy, tạo, phân công, sửa, bỏ đánh dấu và đánh dấu lại đều đạt. Kiểm cả trạng thái sau khi API hoàn tất. |

ESLint, TypeScript và build Expo web đạt. Dữ liệu tạo riêng cho lượt kiểm thử được dọn, giá trị của mục mẫu được hoàn nguyên. Các ca nghiệm thu Android/iOS vẫn mở.

### Xác nhận T067/T068 và ghi chú thanh tab

Người dùng xác nhận hoàn thành T067 và T068. Ghi nhận này cập nhật trạng thái trong [tasks.md](tasks.md) và giữ nguyên bằng chứng web đã ghi. Chưa có biên bản mới tách riêng theo từng thiết bị trong lượt cập nhật này.

Người dùng ghi nhận một số nút mở màn con trong tab có hiện tượng tải lại cả trang. Theo dõi tại [T075](tasks.md#việc-cần-sửa-về-thanh-điều-hướng--t075): khi đổi tab, giữ thanh điều hướng dưới cùng và chỉ thay nội dung; mở màn con trong tab rồi Quay lại/Hủy vẫn giữ đúng tab. Cần ghi màn gốc, nút bấm và màn đích của từng trường hợp tái hiện.

### Khắc phục điều hướng nội bộ trong tab — 2026-12-11

- Navbar sáu tab và nhóm tab `Lịch trình`/`Chi phí`/`Hành lý` đã chuyển sang `router.replace` của Expo Router; thanh tab được giữ ngoài vùng cuộn nội dung.
- Các nút con chính trong Chuyến đi, Sổ chi, Dự trù, Hành lý, Hồ sơ, Khám phá và VietQR/biên lai dùng component `InternalLink` hoặc `router` để không tạo điều hướng tài liệu mới trên web.
- `tsc --noEmit`, ESLint trực tiếp trên các tệp đã sửa và `expo export --platform web --output-dir .expo/qa-navbar` đều đạt; bản export được phục vụ thành công và có thanh điều hướng Tổng quan.
- Chưa đóng T075: cần lặp lại thao tác trên Android/iOS, kiểm tra back gesture/refresh web và đối chiếu toàn bộ 14 màn, 7 biến thể.

### Nghiệm thu web T069–T072 — 2026-12-11

Môi trường: bản Expo web kiểm thử được build với `EXPO_PUBLIC_TRAVELGO_ENV=test`, backend NestJS trên cổng QA riêng và PostgreSQL database cô lập `travelgo_qa_remaining_1211`. Mỗi ca tạo fixture mới rồi dọn dữ liệu sau khi chạy.

| Task | Kết quả web | Phạm vi đã kiểm |
| --- | --- | --- |
| T069 | **Đạt trên web** | Khách/phiên thử nghiệm mở Khám phá, chọn đúng địa điểm theo UUID dù trùng tên, đi qua V-01 và thêm vào ngày 1; lời mời hết hạn/thu hồi bị từ chối, không tạo thành viên lặp. |
| T070 | **Đạt trên web** | Dự trù theo người tách khỏi thực chi; tổng phần chia lệch bị khóa; tổng khớp ghi khoản chi, đọc lại Sổ chi, số dư và V-04; V-05/V-06 ghi nhận một phần và tất toán. |
| T071 | **Đạt trên web** | VietQR/biên lai chỉ minh họa: chờ, hết hạn, thử lại, nhận diện mẫu, quay lại Sổ chi; không tạo settlement/payment và không gọi nhà cung cấp bên ngoài. |
| T072 | **Đạt trên web** | Chủ chuyến tạo, phân công và sửa hành lý; thành viên được giao đọc lại, tích đồ và tiến độ cập nhật; dữ liệu API xác nhận đúng thành viên và trạng thái. |

Kết quả này chỉ bổ sung bằng chứng web. T069–T072 vẫn chưa đóng cho đến khi lặp lại các ca tương ứng trên Android và iOS theo ma trận nghiệm thu.

### Hồi quy web T073 và T075 — 2026-12-11

Đã build lại từ cây mã hiện tại và chạy Chrome headless trên Expo web export. Ca phát hành của T073 dùng danh mục PostgreSQL QA `travelgo_qa_remaining_1211`. Ca mẫu dùng bản export riêng với backend đã tắt. Ảnh màn hình ở 390×844. Dữ liệu tạo cho từng lượt được dọn sau ca.

| T073 | Đã kiểm chứng trên web | Còn thiếu |
| --- | --- | --- |
| FR-001–FR-004, SC-001 | Khách lưu năm mục QA, có hai mục trùng tên nhưng khác UUID. Bỏ hai mục từ Khám phá và Yêu thích, còn đúng ba mục theo thứ tự. Lưu trùng qua hai tab chỉ tạo một mục. Hai thao tác gần đồng thời với hai ID khác nhau đều được giữ. Quay lại tab cập nhật cả lưu và bỏ lưu, không tải lại tài liệu. Bỏ mục cuối hiển thị danh sách rỗng. Ca mẫu độc lập lưu và bỏ lưu được khi backend tắt. | Lặp ca trên Android/iOS. |
| FR-002/003 và Clarify | Trên bản phát hành, đã đổi tên địa điểm, kiểm tên mới trong kho rồi gỡ khỏi danh mục. Tên mới nhất và nhãn “Không còn khả dụng” vẫn hiển thị, có thể bỏ lưu. API 503 hoặc mất mạng không thay bằng dữ liệu mẫu và không gắn nhầm nhãn cho mục đã lưu. | Lặp ca trên Android/iOS. |
| FR-005/006, SC-002 | Sau khi service worker sẵn sàng, đóng hết tab ứng dụng và mở lại ba lượt cùng profile Chrome, lần lượt từ `/favorites`, `/` rồi `/favorites`, với Chrome mô phỏng mất mạng. Cả ba lượt giữ ba mục đúng thứ tự. Lưu/bỏ lưu khi offline bị chặn, sau khi có mạng thử lại được. Lỗi đọc IndexedDB có thông báo và nút Thử lại. Lỗi ghi giữ snapshot trước đó. | Lặp đóng/mở và lỗi kho trên bản cài đặt Android/iOS. |
| FR-007, SC-003/004 | Các nhãn trạng thái và thông báo trong ca chạy hiển thị tiếng Việt. Hai ảnh thang xám thể hiện “Đã lưu” và “Chưa lưu”, với tim đặc và tim rỗng. | Chưa chạy thử khả dụng SC-003. Cần ít nhất 4/5 người dùng lần đầu hoàn thành kịch bản trong 60 giây, không hướng dẫn. Chưa duyệt nhãn và ảnh thang xám trên thiết bị. |
| FR-008 | Các thao tác Yêu thích trên bản phát hành chỉ phát sinh request đọc danh mục. Ca link mời trên bản kiểm thử có sẵn mục trong IndexedDB: yêu cầu phát hành link không mang dữ liệu Yêu thích, link chỉ có tham số `invite`. | Chưa thử hộp chia sẻ hệ điều hành Android/iOS. |

| T075 | Đã kiểm chứng trên web | Còn thiếu |
| --- | --- | --- |
| Kiểm tra hai repo | ESLint chạy trực tiếp trên repo app, TypeScript và Expo web export đạt. Backend qua lint/build, 13 unit test và 11 E2E trên PostgreSQL QA. | Trên máy này, lệnh `expo lint` gọi `yarnpkg` không có trong PATH. Đã kiểm bằng ESLint cài trong repo. |
| FE-SC-01 | Có đủ **21 ảnh mới** cho FE-01–FE-14 và V-01–V-07. Các màn gốc mở bằng bản dữ liệu mẫu, các biến thể chạy qua thao tác hoặc trạng thái sổ trên backend kiểm thử. P-01/P-02 có SHA-256 HTML giống nhau. Đã đối chiếu bảy chức năng trong bộ chọn prototype với FE-03/05/06/07/09/11/13 và dùng ảnh P-02 để so phần Chi phí. | Cần 21 lượt Android và 21 lượt iOS. Đủ ảnh web xác nhận khả năng mở màn và tái hiện trạng thái. Độ khớp thiết kế còn các điểm bên dưới. |
| FE-SC-02 | Sáu tab hiện đầy đủ và thanh dưới cùng giữ vị trí tại 390×844. Chuyển tab, Back của Chrome từ Yêu thích về Tổng quan và Hủy ở Thêm khoản chi về Sổ chi đều giữ tài liệu hiện tại. F5 tại Sổ chi yêu cầu đăng nhập vì phiên FE chỉ lưu trong bộ nhớ. Đăng nhập lại mở đúng chuyến. | Chưa có bằng chứng thoát và tải/lỗi/rỗng cho từng màn trong toàn bộ danh mục ở lượt này. Còn back gesture và điều hướng trên thiết bị. |
| FE-SC-03 | Chạy lại V-01, V-02–V-07, ghi khoản chi, đọc phần chia/số dư và nhánh VietQR minh họa. Kết quả tài khoản/OTP, lời mời và Hành lý dùng thêm bằng chứng ở các lượt T068–T072 trên. | Cần ghép đủ ca bắt buộc theo từng nền tảng trước khi chốt. |
| FE-SC-04 | Khách dùng Yêu thích trực tiếp. Ca phát hành đạt mở lại offline và đồng bộ đa tab theo bảng T073. | Còn SC-003 và hồi quy thiết bị của T073. |

Các sai khác web khi đặt cạnh [ảnh và HTML Stitch](sources.md#export-stitch):

- FE-01/02 và FE-13/14 còn lệch logo, phân cấp nội dung và bố cục thẻ hồ sơ. Các trường xác thực thật, thông tin ngân hàng và hồ sơ mở rộng theo phạm vi đã duyệt.
- FE-03/04, FE-05 và V-01 còn khác vùng lọc, khối giờ/bản đồ, ảnh đầu chuyến và thẻ trên dòng thời gian.
- FE-06–FE-08 và V-02–V-06 còn khác nhóm thẻ quyết toán, bố cục chia tiền và dự trù. FE-07 đã có ô ngày chi. FE-09/10 và V-07 còn khác phân cấp khối QR và biên lai.
- FE-11/12 đã có bảng thêm đồ nổi từ dưới. Màn nền, nhóm mục và thẻ phân công còn giản lược so với Stitch.

Ảnh và bảng so sánh cục bộ ở `.expo/qa-t075-web-evidence/`. T073 và T075 vẫn mở theo [checklist](tasks.md#nghiệm-thu-trước-khi-cập-nhật-pr).

### T075 — Sổ chi, Dự trù và Hồ sơ trên web (2026-12-11)

Chrome headless 390×844 chạy bản Expo web export sau chỉnh sửa, với tài khoản cấp riêng và PostgreSQL QA. Ca lỗi dùng phản hồi 503 ở request đang kiểm, riêng hồ sơ không tồn tại dùng 404. Ca rỗng dùng chuyến hoặc danh sách không có dữ liệu. Bằng chứng ảnh cục bộ ở `.expo/qa-t075-polish-evidence/`.

| Màn | Điều chỉnh theo Stitch | Kết quả web |
| --- | --- | --- |
| FE-06/07 | Thẻ tổng ngân sách có tiến độ, đã chi/còn lại và các lối vào gần nhau. Quyết toán có thẻ từng thành viên, khoản chờ và nhãn minh họa. Phân bổ có tỷ lệ và danh sách chi có thẻ số tiền, người thanh toán, phần chia. Cụm Hủy/Lưu của form nằm cùng hàng khi đủ chỗ. [Stitch FE-06](sources.md#fe-06) · [Stitch FE-07](sources.md#fe-07) | Trì hoãn GET cho thấy đang tải, 503 có Thử tải lại và không bị báo rỗng, tải thành công mới hiện sổ trống. Hủy và Quay lại từ form trả đúng Sổ chi, giữ tài liệu hiện tại và không ghi khoản chi. Form cũng phục hồi sau lỗi tải chuyến. |
| FE-08 | Có thẻ tổng ngân sách, thẻ dự trù theo ngày và danh sách thực chi riêng. Hiển thị số tiền theo người từ lịch trình, lấy khoản chi từ sổ. [Stitch FE-08](sources.md#fe-08) | Kiểm đường về từ Sổ chi qua danh sách/mục và từ Lịch trình. Hủy và Quay lại khi mở Ghi khoản thực chi giữ đúng mục/nguồn. Ca GET chậm, GET 503 và thử lại đạt. Chuyến trống hiện thông báo riêng. PATCH 503 giữ dữ liệu cũ, thử lại lưu đúng dự trù và không đổi thực chi. |
| FE-13/14 | Thẻ danh tính có avatar/chữ cái, nhãn phiên và nút chỉnh sửa. Màn sửa có ảnh bìa, ảnh đại diện, khối Thông tin cá nhân và cụm Hủy/Lưu. Hồ sơ nghiệm thu dùng tên và chuyến thật trong QA. [Stitch FE-13](sources.md#fe-13) · [Stitch FE-14](sources.md#fe-14) | Kiểm tải hồ sơ, 503, 404 và Thử tải lại. Tài khoản không tham gia chuyến có thông báo rỗng. Hủy/Quay lại bỏ bản nháp, về Hồ sơ trong cùng tài liệu. PATCH 503 giữ tên cũ, thử lại lưu và đọc lại tên mới. |

- Hồi quy T070/T071 đạt trên bản mới. Chặn tổng chia lệch, lưu và đọc V-04, đọc V-05/V-06 từ sổ, minh họa VietQR/biên lai quay về đúng Sổ chi, không thay đổi số dư hoặc tạo khoản trả.
- `npm.cmd run typecheck`, `node node_modules/eslint/bin/eslint.js .` và `node node_modules/expo/bin/cli export --platform web --output-dir .expo/qa-t075-polish` đạt.
- Bằng chứng trên áp dụng cho FE-06/07/08 và FE-13/14. Các phần Stitch như nhắc/thanh toán thật, dự trù từng dòng, đổi ảnh hồ sơ, trường hồ sơ mở rộng và tích hợp ngân hàng vẫn theo phạm vi tính năng đã duyệt. T075 còn nghiệm thu Android/iOS và các tiêu chí tổng hợp ngoài nhóm màn này.

### T075 — Kiểm nốt các màn web (2026-12-11)

Chrome headless 390×844 chạy bản export `.expo/qa-t075-last`, dùng tài khoản tạm và PostgreSQL QA `travelgo_qa_remaining_1211`. Kiểm riêng bản phát hành `.expo/qa-t075-last-release`. Ca tải/lỗi dùng trì hoãn request hoặc phản hồi 503, 404 theo tình huống. Ca rỗng dùng dữ liệu QA trống hoặc tìm kiếm không có kết quả. Ảnh bằng chứng ở `.expo/qa-t075-last-evidence/`.

| Màn và truy vết | Quay lại/Hủy và kết quả xử lý | Tải, lỗi và rỗng |
| --- | --- | --- |
| FE-01 · Phiên kiểm thử và OTP minh họa. [Stitch](sources.md#fe-01) | Từ Tổng quan, nút về đúng Tổng quan. Lời mời bỏ ở màn đăng nhập không tự mở lại khi đăng nhập thường. Tài khoản kiểm thử hợp lệ từ Tổng quan quay về Tổng quan có phiên. | Form báo thiếu dữ liệu, đang xử lý khi API chậm, lỗi 503 và sai mật khẩu. Thử lại hợp lệ thành công. OTP minh họa sai, hết hạn, xin mã mới và xác minh thành công đều có phản hồi. |
| FE-02 · Đăng ký minh họa. [Stitch](sources.md#fe-02) | Về đăng nhập khi đang nhập OTP và sau Hoàn tất minh họa đều đúng FE-01. Sau minh họa, màn vẫn ở chế độ khách. | Thử form trống, thiếu đồng ý điều khoản, mã sai/hết hạn/đúng. Luồng giả lập xử lý ngay, không cần trạng thái tải API hoặc danh sách rỗng. |
| FE-03/04 · Danh mục, chi tiết và điểm vào #1. [Stitch FE-03](sources.md#fe-03) · [Stitch FE-04](sources.md#fe-04) | Nút Về Khám phá và Đóng giữ điểm đến và từ khóa. Hủy chọn chuyến từ thẻ hoặc chi tiết trả về đúng điểm vào, giữ bộ lọc và không ghi lịch trình. | Đã phân biệt GET chậm, 503, thử lại và tìm không ra kết quả. Chi tiết trả 404 có thông báo riêng. Bộ chọn điểm đến báo đang tải hoặc lỗi và cho thử lại độc lập. Khi lỗi tải danh mục không hiện đếm rỗng hay dùng dữ liệu mẫu thay thế. |
| FE-05/V-01 · Chuyến, lời mời và #1 thêm điểm. [Stitch FE-05](sources.md#fe-05) · [Stitch V-01](sources.md#v-01) | Về đúng Tổng quan hoặc Trang cá nhân khi vào từ hai nguồn. Chọn chuyến khác trả về bộ chọn. Hủy lời mời trả về danh sách và không thêm thành viên. Thêm điểm thành công từ cả thẻ và chi tiết. Đóng thông báo không làm mất mục đã lưu. | Phân biệt tải chuyến và tải lịch, lỗi 503 và ngày rỗng. Thử tải lại phục hồi. Lỗi ghi không tạo mục, thử lại đọc được mục ở đúng ngày từ backend. |
| FE-09/10/V-07 · Thanh toán minh họa và #3 đọc số dư. [Stitch FE-09](sources.md#fe-09) · [Stitch FE-10](sources.md#fe-10) · [Stitch V-07](sources.md#v-07) | Quay lại từ QR và biên lai về đúng Sổ chi; nút Về sổ chi cũng về đúng chuyến. Quay lại mã minh họa hủy trạng thái đang mô phỏng. | Đã kiểm chờ, hết hạn, thử lại, nhận diện và biên lai. Biên lai dùng dữ liệu cục bộ nên không có ca tải API/rỗng riêng. Hồi quy xác nhận không gọi nhà cung cấp hay tạo khoản trả, sổ và số dư giữ nguyên. |
| FE-11/12 · Hành lý theo phạm vi đã duyệt. [Stitch FE-11](sources.md#fe-11) · [Stitch FE-12](sources.md#fe-12) | Hủy, Đóng bảng và Quay lại từ form về danh sách, không ghi bản nháp; Quay lại từ danh sách về Lịch trình. Chủ chuyến tạo, phân công và sửa. Thành viên được giao đánh dấu, trạng thái đọc lại đúng từ backend. | Đã thử tải chậm, 503, Thử tải lại, chuyến chưa có đồ, bộ lọc rỗng, tên trống và lỗi khi lưu. Lỗi ghi giữ dữ liệu cũ, thử lại lưu được. Lỗi hiển thị nút cho người không được giao phát hiện sau lượt này đã được sửa và kiểm lại ở mục bên dưới. |

- Hồi quy bản phát hành đạt ca danh mục thật, API lỗi/mất mạng, đọc Yêu thích cục bộ và đổi tên/gỡ địa điểm. Hồi quy T070–T072 đạt, kết hợp biên bản ngay trên cho FE-06/07/08, FE-13/14 và V-02–V-06. Không sửa mã chức năng Yêu thích.
- ESLint, TypeScript và cả hai bản export web đạt. Backend qua lint, build, 13 unit test và 11 E2E. Script chạy Chrome nằm trong `.expo/qa-t075-last.mjs` ở máy kiểm thử.
- Đã ghi đủ bằng chứng web cho các nhóm màn trong danh mục, gồm trạng thái phù hợp với từng loại luồng. T075 vẫn mở để nghiệm thu 42 lượt Android/iOS và các tiêu chí tổng hợp còn phụ thuộc. SC-003 vẫn cần thử với người dùng lần đầu.

### Hồi quy web Quay lại và quyền Hành lý (2026-12-11)

Chạy Chrome headless với Expo web export `.expo/qa-web-nav-packing` và PostgreSQL QA. Ảnh cục bộ ở `.expo/qa-web-nav-packing-evidence/`.

| Task | Ca kiểm | Kết quả |
| --- | --- | --- |
| T067/T075 · FE-01/02/06 | Từ Sổ chi khi chưa đăng nhập, mở đăng nhập rồi bấm **Về sổ chi**. Lặp qua màn Đăng ký và kiểm đăng nhập thành công, cùng ca Quay lại từ Tổng quan. | Đạt. Về đúng `/trip/budget` và giữ `tripId`, vẫn ở chế độ khách nếu hủy. Đăng nhập thành công mở lại đúng Sổ chi. Đi từ Tổng quan vẫn quay về Tổng quan. |
| T056/T072/T075 · FE-11/12 | Dùng hai thành viên trùng tên hiển thị với ba mục: giao chủ chuyến, giao thành viên và chưa phân công. Thử đánh dấu, bỏ đánh dấu và chuyến đã hủy. | Đạt. Chủ chuyến thấy nút ở cả ba mục. Thành viên chỉ thấy nút ở mục giao cho mình theo UUID. Đánh dấu và bỏ đánh dấu cập nhật API và tiến độ. Chuyến đã hủy chỉ xem cho cả hai vai trò. Hồi quy tải, lỗi, rỗng, Hủy/Đóng/Quay lại và tạo đồ dùng vẫn đạt. |
| T040/T044 · Hợp đồng chi tiết chuyến | Kiểm `GET /trips/:tripId` bằng phiên chủ chuyến, thành viên và người ngoài chuyến. | Đạt. Hai phiên hợp lệ nhận `currentMemberId` của chính mình. Người ngoài vẫn nhận 404. [Hợp đồng](contracts/domain-api.md#chuyến-và-lời-mời) |

TypeScript, ESLint, Expo web export, backend lint/build, 13 unit test và 11 E2E đều đạt. Android và iOS chờ nghiệm thu riêng.

**Hồi quy trước PR** — Bản Expo kiểm thử `.expo/qa-web-nav-packing` và bản phát hành `.expo/qa-web-regression-release` đạt 26 nhóm ca web sau khi chạy lại bằng dữ liệu QA riêng. Bao phủ Đăng nhập/OTP, Hồ sơ, Khám phá, lời mời, lịch trình và góp ý, mẫu/sao chép/cảnh báo dịp lễ, Sổ chi/Dự trù, VietQR minh họa, Hành lý, Yêu thích offline/đa tab và điều hướng sáu tab. T069–T073 và T075 tiếp tục mở cho Android/iOS và SC-003. Với thay đổi Hành lý, cập nhật backend trước app để FE-11 nhận `currentMemberId`.

### T067 — Điều hướng và ghép route

1. Mở app từ trang gốc ở chế độ khách; xác nhận các lối **Khám phá** và
   **Yêu thích** không chuyển qua đăng nhập.
2. Mở một chuyến kiểm thử rồi kiểm đủ sáu tab: `Tổng quan`, `Lịch trình`,
   `Chi phí`, `Địa điểm`, `Yêu thích`, `Tài khoản`.
3. Từ từng tab mở màn con, dùng `Quay lại`, đóng và hủy; xác nhận trở về
   đúng màn trước và không mất tab đang chọn.
4. Mở V-01 lần lượt từ thẻ FE-03 và chi tiết FE-04; xác nhận điểm vào/ra
   giống nhau và lỗi ghi không tạo mục lịch trình.
5. Lặp trên Android, iOS và web; ghi riêng các sai khác back gesture, URL
   trực tiếp và refresh web.

**Đạt khi:** không có route mồ côi, không phá điểm vào hiện có, sáu tab
hiển thị ổn định và V-01 đi đúng hai đường đã quy định.

### T068 — Tài khoản thử nghiệm, hồ sơ và OTP minh họa

1. Trên backend kiểm thử, đăng nhập tài khoản cấp sẵn; ghi nhận phản hồi
   thành công nhưng không lưu access token vào bằng chứng.
2. Thử payload thiếu/sai để xác nhận `400`, thông tin sai hoặc phiên vô hiệu
   để xác nhận `401`, và vượt giới hạn thử để xác nhận `429` theo hợp đồng.
3. Mở hồ sơ, đọc `GET /me`, sửa `displayName`, đọc lại; thử tên rỗng,
   khoảng trắng và vượt giới hạn entity để xác nhận lỗi hợp lệ.
4. Đăng xuất, gọi lại route riêng tư bằng phiên cũ và xác nhận bị từ chối;
   khởi động lại backend hoặc tắt cờ test rồi lặp lại.
5. Dùng hai người cùng chuyến và một người ngoài chuyến để kiểm tra đọc/ghi
   trái quyền; ghi mã phản hồi thực tế nếu hợp đồng chưa chốt mã riêng.
6. Trên FE-01/02 thử OTP sai, hết hạn và thành công minh họa; xác nhận không
   gửi SMS, không tạo tài khoản mới và không cấp phiên từ OTP.
7. Kiểm tra bản phát hành không có lối đăng nhập thử nghiệm; khách vẫn mở
   Khám phá và Yêu thích.

### T069 — Khám phá, lời mời và V-01

1. Nạp fixture PostgreSQL kiểm thử; gọi `GET /destinations`, `GET /places`
   và mở `GET /places/:placeId`, đối chiếu UUID, tên và điểm đến với FE-03/04.
2. Tìm, lọc, mở chi tiết; thử thêm vào lịch trình từ FE-03 và FE-04 với ngày
   hợp lệ, đọc lại mục vừa ghi ở V-01.
3. Thử ngày ngoài khoảng chuyến, place không tồn tại, thành viên ngoài chuyến
   và chuyến đã chốt/hủy; xác nhận thao tác bị từ chối hoặc chỉ xem theo
   hợp đồng, không tạo bản ghi rác.
4. Tạo link mời, mở link hết hạn và link đã thu hồi; xác nhận không gia nhập.
   Thử chấp nhận lặp để đảm bảo không tạo thêm thành viên.
5. Tắt API hoặc mô phỏng `503`/mất mạng; FE-03/04 không hiện dữ liệu mẫu,
   còn danh sách Yêu thích đã lưu vẫn đọc được.
6. Lặp trên Android, iOS và web; web phải thử cả URL trực tiếp và refresh.

### T070 — Lịch trình, chi phí, dự trù và số dư

1. Với thành viên đang hoạt động, đọc lịch trình và ngân sách; xác nhận dự
   trù theo người hiển thị riêng với thực chi.
2. Tạo khoản chi hợp lệ; kiểm tra người trả, thành viên cùng chuyến, tổng
   phần chia và số dư sau khi đọc lại.
3. Thử tổng phần chia lệch, thiếu thành viên, thành viên khác chuyến, khoản
   chi trùng `id` và lỗi ghi; xác nhận không lưu một phần và dữ liệu trước đó
   không đổi.
4. Sửa khoản chi theo quyền; thành viên không có quyền phải bị từ chối.
   Chuyến đã hủy chỉ đọc.
5. Chạy ca minh họa dự trù/chuyển sang thực chi nếu có; xác nhận không tính
   trùng và không làm sai số dư thật.

### T071 — Thanh toán và biên lai minh họa

1. Mở FE-09, FE-10 và V-07 từ Chi phí; kiểm tra nhãn `Minh họa`, trạng thái
   chờ/nhận diện/lỗi, nút hủy và đường quay lại.
2. Dùng công cụ mạng/log để xác nhận không có request ngân hàng, webhook,
   giao dịch chuyển tiền, tự đối soát hoặc biên lai giao dịch thật.
3. So sánh sổ chi và số dư trước/sau; hai giá trị phải không đổi sau mọi ca
   minh họa.
4. Lặp trên ba nền tảng và ghi ảnh từng trạng thái V-07.

### T072 — Hành lý

1. Chủ chuyến tạo mục, phân công cho thành viên và sửa mục; đọc lại danh sách
   để xác nhận `assigneeMemberId`, `isPacked` và thứ tự.
2. Thành viên được giao thử tích đồ; thành viên khác thử tích/sửa đồ không
   được giao và ghi kết quả quyền.
3. Thử tiêu đề rỗng, mục không thuộc chuyến và thành viên khác chuyến; không
   được tạo hoặc cập nhật dữ liệu sai.
4. Chuyến đã hủy chỉ cho xem; lặp trên Android, iOS và web.

### T073 — Hồi quy Yêu thích và tiêu chí nghiệp vụ

1. Chạy lại FR-001–FR-008, SC-001–SC-004 theo ma trận đầu tài liệu: lưu lặp,
   cặp trùng tên, bỏ lưu từ hai màn, trạng thái rỗng và thứ tự.
2. Đổi tên địa điểm khi online rồi bỏ địa điểm khỏi catalogue; danh sách giữ
   tên mới nhất, hiện `Không còn khả dụng` và vẫn cho bỏ lưu khi có mạng.
3. Đóng/mở app ba chu kỳ trên Android, iOS và web; sau đó ngắt mạng, đóng/mở
   lại, xem được dữ liệu nhưng thao tác ghi bị chặn và snapshot không đổi.
4. Mở hai tab web cùng origin; lưu/bỏ lưu và ghi hai ID gần đồng thời, xác
   nhận trạng thái hai tab hội tụ không reload thủ công.
5. Kiểm tra khách không cần đăng nhập; kiểm tra dữ liệu yêu thích không lọt
   vào log hoặc phản hồi của người dùng khác.

### T075 — Kiểm tra phát hành và hồi quy cuối

1. Chạy `yarn lint`, `yarn typecheck` cho FE; `yarn lint`, `yarn build`,
   `yarn test`, `yarn test:e2e` cho BE trên môi trường kiểm thử tách biệt.
2. Đối chiếu 14 màn, 7 biến thể và hai prototype P-01/P-02; lưu 63 ảnh hoặc
   biên bản đối chiếu theo cùng kích thước và trạng thái.
3. Kiểm tra lại cờ test auth, origin, log và cấu hình phát hành; không để lộ
   tài khoản, mật khẩu, token, OTP hoặc route test.
4. Tổng hợp pass/fail của T067–T074, liên kết từng bằng chứng; chỉ đóng T075
   khi không còn ca bắt buộc hoặc điểm chờ chưa được team chấp thuận.
