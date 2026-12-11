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

T026 đã được người dùng xác nhận trên Expo Go. Các mục dưới đây vẫn cần bằng
chứng trước khi đóng đợt triển khai:

| Task | Phạm vi cần kiểm thử | Nền tảng / điều kiện | Kết quả cần ghi nhận |
| --- | --- | --- | --- |
| T067 | Ghép route, đủ sáu tab, back/hủy, V-01 từ FE-03 và FE-04, giữ lối khách và Yêu thích | Android, iOS, web; online và phiên khách | Route mở đúng, quay lại đúng màn, không mất điểm vào hiện có |
| T068 | Đăng nhập/đăng xuất tài khoản thử nghiệm, `GET/PATCH /me`, hết phiên, quyền chéo tài nguyên, OTP minh họa | Android, iOS, web; cấu hình kiểm thử và phát hành | Không gửi SMS, không tạo phiên từ OTP demo, bản phát hành không lộ lối test |
| T069 | Danh mục thật, hai lối thêm điểm, V-01, lỗi quyền, lời mời hết hạn/thu hồi, mất mạng/API lỗi | Android, iOS, web; online, API lỗi và offline | Không hiển thị dữ liệu mẫu khi danh mục lỗi; Yêu thích đã lưu vẫn xem được |
| T070 | Lịch trình, khoản chi, dự trù riêng, tổng chia, thành viên sai chuyến, số dư/tất toán | Android, iOS, web; dữ liệu sổ thật và ca lỗi | Tổng phần chia hợp lệ; không làm thay đổi sổ khi chạy ca minh họa |
| T071 | VietQR/biên lai minh họa, chờ/nhận diện/lỗi, hủy và lối ra | Android, iOS, web; trước/sau thao tác | Có nhãn minh họa, không gọi nhà cung cấp và không sinh giao dịch |
| T072 | Tạo, phân công, tích và đọc lại tiến độ hành lý; dữ liệu sai và thành viên khác chuyến | Android, iOS, web | Quyền đúng theo chuyến, trạng thái đọc lại nhất quán |
| T073 | FR-001–FR-008, SC-001–SC-004, Clarify, khách, mất địa điểm, offline chỉ xem, chuyển tab và ghi đồng thời | Web production cuối cùng, sau đó Android/iOS | Yêu thích giữ nguyên sau đóng/mở, không ghi khi offline, đồng bộ đúng khi có mạng |
| T075 | Lint/typecheck FE, lint/build/unit/e2e BE, đối chiếu 2 prototype và 63 lượt màn/trạng thái | Hai repo; Android, iOS, web | Có bằng chứng từng nhóm FE-SC, hồi quy và điểm chờ; chỉ đóng khi đủ ca bắt buộc |

### Thứ tự chạy đề nghị

1. T067 để khóa điều hướng và điểm vào.
2. T068–T072 có thể chạy song song sau T067, theo từng nền tảng.
3. T073 chạy sau khi các luồng trên đã có bằng chứng, bao gồm hồi quy T026.
4. T075 chạy cuối để tổng hợp chất lượng và quyết định đóng đợt.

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
