---
description: "Danh sách công việc triển khai chức năng yêu thích TravelGo"
---

# Tasks: Giao diện Stitch và lưu địa điểm yêu thích

**Đầu vào** — [Đặc tả](spec.md), [kế hoạch](plan.md), [hiến chương](../../.specify/memory/constitution.md), [nghiên cứu](research.md), [mô hình dữ liệu](data-model.md), [hợp đồng](contracts/favorites.md) và [hướng dẫn nghiệm thu](quickstart.md).

**Phạm vi** — 14 màn Stitch và 7 biến thể trên Android, iOS, web. Hai prototype trùng dùng để đối chiếu. OTP và thanh toán ở mức minh họa. Tài khoản thử nghiệm cấp sẵn dùng để chạy nghiệp vụ trên backend kiểm thử. Khách vào app, khám phá và dùng Yêu thích. Quyền theo tài nguyên áp dụng cho dữ liệu riêng.

**Kiểm thử** — Chuẩn bị ca kiểm thử theo hợp đồng trước khi sửa luồng tương ứng và chạy lại sau tích hợp. Dùng phương án kiểm thử đã ghi trong quickstart, không yêu cầu thêm thư viện.

**Mốc dừng để review** — Hai repo dùng nhánh `feature/travelgo-implementation`. Người dùng xác nhận T067 và T068 hoàn thành, nâng tổng số lên **69/75 task đã đóng**. T069–T073 và T075 còn mở theo [bảng nghiệm thu trước khi cập nhật PR](#nghiệm-thu-trước-khi-cập-nhật-pr). T026 giữ kết quả nghiệm thu đã ghi trên Expo Go. T074 giữ kết quả rà soát riêng tư, cache và quyền. FE đã qua lint, typecheck và build web. BE đã qua lint, build, 13 unit test và 11 e2e trên PostgreSQL kiểm thử riêng.

**Tình trạng giao diện Stitch** — Có mã React Native cho 14 màn và cách tái hiện 7 biến thể. Dấu hoàn thành ở các task dựng và tích hợp ghi nhận phần mã đã triển khai. Kết quả đối chiếu ở các mốc trước và bằng chứng mới được theo dõi tại [Rà soát giao diện Stitch](#rà-soát-giao-diện-stitch) và [biên bản kiểm thử](test-matrix.md#kiểm-tra-các-nút-và-đường-quay-lại-trên-web--2026-12-11).

[Mục lục Spec Kit](../README.md) liên kết đến hợp đồng, nguồn tham chiếu và bằng chứng kiểm thử để dùng trong PR.

## Format

`- [ ] Tnnn [P?] [USn?] Nội dung và đường dẫn`

- `[P]` cho phép chạy song song khi các phụ thuộc của nhiệm vụ đã xong và không có xung đột tệp.
- `[US1]`, `[US2]`, `[US3]` tương ứng ba kịch bản trong spec.
- Đường dẫn tính từ gốc workspace. Các mục kiểm thử dùng quickstart làm tài liệu chuẩn và ghi kết quả trong PR.

## Phase 1: Setup (Shared Infrastructure)

**Mục tiêu** — Xác nhận điều kiện triển khai và ghi kết quả nền.

- [X] T001 Đối chiếu phiên bản Node, Yarn, Expo và cách chạy Android/iOS/web trong `travelgo-app/package.json`, `travelgo-app/yarn.lock` và `travelgo-app/AGENTS.md`. Chạy lint/typecheck nền và ghi lỗi có sẵn vào PR.
- [X] T002 Kiểm tra và ghi nhận duyệt hai dependency theo [.specify/memory/constitution.md](../../.specify/memory/constitution.md). Sau khi được duyệt, cài `expo-network` và `expo-sqlite` bằng Expo CLI, kiểm tra thay đổi chỉ tương ứng trong `travelgo-app/package.json` và `travelgo-app/yarn.lock`. Phụ thuộc T001.

**Mốc kiểm tra** — Lint và typecheck nền đã được ghi. Việc cài package có quyết định duyệt được ghi lại.

## Phase 2: Foundational (Blocking Prerequisites)

**Mục tiêu** — Chuẩn bị hợp đồng, dữ liệu mẫu, kho cục bộ và điểm tích hợp dùng chung.

- [X] T003 [P] Tạo `travelgo-app/src/features/favorites/types.ts` cho kiểu dữ liệu, giao diện kho `list/save/remove`, trạng thái đọc và kiểu lỗi dùng chung theo [hợp đồng](contracts/favorites.md).
- [X] T004 [P] Tạo `travelgo-app/src/features/favorites/samplePlaces.ts` với năm mục mẫu, gồm một cặp trùng tên. Lấy ràng buộc từ [data-model.md](data-model.md) cho `Địa điểm mẫu.placeId` và `Địa điểm mẫu.displayName`.
- [X] T005 [P] Tạo `travelgo-app/src/features/favorites/connectivity.native.ts` dùng Expo Network để đọc trạng thái mới ngay trước thao tác ghi, xử lý offline/chưa xác định theo phương án A. Phụ thuộc T002.
- [X] T006 [P] Tạo `travelgo-app/src/features/favorites/connectivity.web.ts` dùng tín hiệu trình duyệt, đọc lại trước thao tác ghi và chỉ truy cập browser API phía client.
- [X] T007 [P] Tạo `travelgo-app/src/features/favorites/favoritesRepository.native.ts` với khởi tạo/nâng phiên bản SQLite giữ dữ liệu, truy vấn có tham số và giao dịch ghi độc quyền. Áp dụng định nghĩa tại [data-model.md](data-model.md) cho `Mục yêu thích.placeId`, `Mục yêu thích.lastKnownName`, `Mục yêu thích.savedOrder`, `Metadata kho.schemaVersion`, `Metadata kho.nextOrder`. Phụ thuộc T002, T003.
- [X] T008 [P] Tạo `travelgo-app/src/features/favorites/favoritesRepository.web.ts` với IndexedDB và giao dịch readwrite cùng phạm vi mục/metadata. Hoàn tất ghi tại transaction complete. Áp dụng định nghĩa tại [data-model.md](data-model.md) cho `Mục yêu thích.placeId`, `Mục yêu thích.lastKnownName`, `Mục yêu thích.savedOrder`, `Metadata kho.schemaVersion`, `Metadata kho.nextOrder`. Phụ thuộc T003.
- [X] T009 Tạo `travelgo-app/src/features/favorites/FavoritesProvider.tsx` để đọc snapshot khi mở, xác thực ID đầu vào theo catalogue, chặn ghi khi mất mạng/chưa rõ kết nối, gọi lệnh rõ ý định và chỉ xác nhận sau commit. Giữ snapshot khi lỗi, phân biệt lỗi đọc sau commit với lỗi ghi, bỏ kết quả đọc cũ và cho thử lại thủ công. Phụ thuộc T003–T008.
- [X] T010 Nối provider vào Stack sẵn có trong `travelgo-app/src/app/_layout.tsx`. Kiểm tra render server của web và trang gốc vẫn mở được. Phụ thuộc T009.

**Mốc kiểm tra** — Cả hai adapter trả cùng kiểu kết quả. Provider dùng được trên Android, iOS và web, và không truy cập API trình duyệt khi render server.

## Phase 3: User Story 1 — Lưu và nhận biết địa điểm (Priority: P1)

**Mục tiêu** — Lưu từ danh sách địa điểm mẫu và nhận biết trạng thái sau khi quay lại.

### Tests for User Story 1

- [X] T011 [US1] Chuẩn bị ca hợp đồng `save/list` và ca lưu lặp, trùng tên, rời màn hình rồi quay lại theo `specs/001-save-favorite-places/quickstart.md`. Ghi kỳ vọng và xác nhận luồng chưa đạt trên bản nền trước khi sửa UI. FR-001, FR-004.

### Implementation for User Story 1

- [X] T012 [P] [US1] Tạo `travelgo-app/src/features/favorites/FavoriteAction.tsx` dùng thành phần tương tác React Native, có nhãn/trạng thái trợ năng tiếng Việt, chữ hoặc biểu tượng ngoài màu và trạng thái đang ghi. Phụ thuộc T009, T011.
- [X] T013 [P] [US1] Thêm lối vào “Địa điểm” trong `travelgo-app/src/app/index.tsx` bằng Expo Router, giữ nội dung chào và lối điều hướng gốc. Phụ thuộc T011.
- [X] T014 [US1] Tạo `travelgo-app/src/app/places/index.tsx` cho FE-03 bằng React Native, hiển thị năm địa điểm mẫu, chọn điểm đến, tìm/lọc/sắp xếp theo mẫu, trạng thái tải/rỗng/lỗi, lối mở FE-04 hoặc Yêu thích. FavoriteAction gọi provider theo ID ổn định để lưu/bỏ lưu thật. Đặt điểm vào “Thêm lịch trình” trên thẻ FE-03. Nối danh mục và thao tác thật trong phần tích hợp Stitch. Phụ thuộc T004, T010, T012.
- [X] T015 [US1] Chạy lại ca US1 trong `specs/001-save-favorite-places/quickstart.md` qua `travelgo-app/src/app/index.tsx` và `travelgo-app/src/app/places/index.tsx`. Kiểm tra lưu lặp, cặp trùng tên và hiển thị sau khi quay lại. Phụ thuộc T013, T014.

**Mốc kiểm tra** — Từ trang gốc, lưu một mục trong cặp trùng tên và mở lại màn hình. Chỉ đúng ID được lưu, thao tác lặp không sinh bản ghi và nhãn nhận biết được bằng thang xám.

## Phase 4: User Story 2 — Xem và bỏ lưu từ danh sách (Priority: P2)

**Mục tiêu** — Cung cấp mục yêu thích, thứ tự lưu và thao tác bỏ lưu, kể cả địa điểm không còn trong catalogue.

### Tests for User Story 2

- [X] T016 [US2] Chuẩn bị ca hợp đồng `list/remove`, ca thứ tự, mục mất khỏi catalogue, lỗi đọc và dữ liệu rỗng trong `specs/001-save-favorite-places/quickstart.md`. Ghi kỳ vọng từ [contracts/favorites.md](contracts/favorites.md) trước khi triển khai màn hình. FR-002, FR-003, FR-004, FR-006, SC-001.

### Implementation for User Story 2

- [X] T017 [P] [US2] Mở rộng `travelgo-app/src/features/favorites/FavoritesProvider.tsx` để ghép mục với catalogue theo ID, giữ snapshot khi đọc lỗi, suy ra “Không còn khả dụng” chỉ khi catalogue đọc thành công. Hiển thị tên hiện hành từ catalogue và gọi `refreshSavedName` khi tên thay đổi và có kết nối. Bổ sung thao tác này vào hợp đồng kho dùng chung và cả hai adapter theo [`contracts/favorites.md`](contracts/favorites.md). Kiểm tra cập nhật tên không đổi thứ tự, không tạo mục mới và không khôi phục mục đã bỏ lưu. Áp dụng [data-model.md](data-model.md) cho `Mục yêu thích.lastKnownName`, `Mục yêu thích.placeId` và `Mục yêu thích.savedOrder`. Phụ thuộc T003, T007, T008, T009, T016.
- [X] T018 [P] [US2] Thêm lối vào “Yêu thích” tại `travelgo-app/src/app/index.tsx` bằng Expo Router, giữ lối “Địa điểm”. Phụ thuộc T013, T016.
- [X] T019 [US2] Tạo `travelgo-app/src/app/favorites/index.tsx` dùng FavoriteAction, hiển thị thứ tự mới nhất, tên snapshot và “Không còn khả dụng” khi phù hợp. Hiện các trạng thái đang tải, rỗng, lỗi đọc và “Thử lại”. Cho bỏ lưu cả mục không khả dụng khi có mạng. Phụ thuộc T012, T017.
- [X] T020 [US2] Chạy ca US2 trong `specs/001-save-favorite-places/quickstart.md` qua `travelgo-app/src/app/favorites/index.tsx` và `travelgo-app/src/app/places/index.tsx`. Xác minh 5 lưu trừ 2 còn 3, thứ tự, bỏ mục cuối, lưu lại đưa lên đầu, lỗi không bị hiểu là rỗng, và bỏ được địa điểm không còn khả dụng. Phụ thuộc T014, T018, T019.

**Mốc kiểm tra** — Khởi tạo A, B bằng dữ liệu kiểm thử hoặc US1. Bỏ một mục từ danh sách và mục còn lại từ màn địa điểm. Kiểm chứng rỗng, lỗi đọc và địa điểm đã mất khỏi catalogue.

## Phase 5: User Story 3 — Xem lại sau khi mở ứng dụng (Priority: P3)

**Mục tiêu** — Khôi phục sau khi đóng hẳn, dùng web offline và đọc thay đổi khi quay lại tab.

### Tests for User Story 3

- [X] T021 [US3] Chuẩn bị ca cold reopen, mất kết nối và hai tab web theo `specs/001-save-favorite-places/quickstart.md`. Ghi kỳ vọng đọc sau commit và báo lỗi tiếng Việt, kiểm tra luồng chưa đạt trên bản nền trước phần tích hợp web. FR-004, FR-005, FR-006, SC-002.

### Implementation for User Story 3

- [X] T022 [P] [US3] Thêm xử lý quay lại tab cho `travelgo-app/src/features/favorites/FavoritesProvider.tsx` hoặc adapter `travelgo-app/src/features/favorites/favoritesRepository.web.ts`. Khi tab visible, nạp snapshot IndexedDB đã commit và bỏ kết quả đọc cũ đến muộn, không reload trang. Dọn listener khi unmount. Phụ thuộc T008, T017, T021.
- [X] T023 [P] [US3] Tạo `travelgo-app/public/favorites-sw.js` để cache có phiên bản cho HTML theo từng route và bundle công khai cùng origin. Chỉ kích hoạt cache đã chuẩn bị đủ, giữ cache hợp lệ trước khi thay thế và giới hạn dọn cache của tính năng. Phụ thuộc T021.
- [X] T024 [P] [US3] Tạo bước sinh manifest cache từ kết quả export ở `travelgo-app/scripts/build-favorites-web-cache.mjs` theo plan. Kiểm tra /, /places, /favorites cùng bundle chia nhỏ và tài nguyên phụ, không gắn cứng tên hash. Phụ thuộc T021.
- [X] T025 [US3] Tạo `travelgo-app/src/features/favorites/offlineBootstrap.web.ts` để đăng ký worker trên client và báo cache sẵn sàng, cùng `travelgo-app/src/features/favorites/offlineBootstrap.native.ts` cho native. Nối ở `travelgo-app/src/app/_layout.tsx`, phối hợp với `travelgo-app/src/features/favorites/FavoritesProvider.tsx` để lần lưu web đầu chỉ xác nhận sau shell sẵn sàng và ghi thành công; lỗi chuẩn bị có thể thử lại. Phụ thuộc T010, T022–T024.
- [X] T026 [P] [US3] Nghiệm thu trên Android/iOS bằng bản đã có bundle theo `specs/001-save-favorite-places/quickstart.md`: ba lần đóng/mở lại, sau đó mất mạng và mở lại để xem, thử ghi bị chặn, có mạng thì chủ động thử lại. Phụ thuộc T015, T020, T025. **Đã nghiệm thu theo xác nhận của người dùng trên Expo Go;** fixture backend trả 1 điểm đến và 2 địa điểm qua `GET /destinations`/`GET /places`.
- [X] T027 [P] [US3] Nghiệm thu bản export web theo `specs/001-save-favorite-places/quickstart.md`: kiểm tra mở lại thành công tại từng URL đã chuẩn bị khi offline, ghi bị chặn, cache nâng cấp giữ kho. Chạy hai tab với lưu/bỏ lưu, hai ghi đồng thời khác ID, lỗi ghi và kết quả đọc trả về sai thứ tự. Phụ thuộc T015, T020, T025.

**Mốc kiểm tra** — Lưu A, bỏ B, đóng và mở lại trong cùng môi trường. A còn, B vắng. Lặp khi mất mạng và kiểm tra đồng bộ khi chuyển tab.

**Kết quả đợt triển khai Yêu thích** — Đã chạy lint, kiểm tra kiểu và nghiệm thu luồng Yêu thích trên bản export web bằng Chrome. Đã xuất bundle Android và iOS. T026 đã được người dùng nghiệm thu trên Expo Go. T014 đã có tìm, lọc, sắp xếp và lưu/bỏ lưu trên danh mục kiểm thử. Danh mục thật, điều hướng FE-04 và thao tác “Thêm lịch trình” thuộc đợt tích hợp Stitch.

## Phase 6: Phê duyệt nghiệp vụ và hợp đồng

Các task quyết định được tách khỏi triển khai. Các gói độc lập có thể tiếp tục khi đã có phê duyệt theo miền. Không có yêu cầu đợi quyết định ghi nhận trả nợ để triển khai số dư.

- [X] T028 [P] Lập ma trận FE/V và các ca BE từ `specs/001-save-favorite-places/quickstart.md`, `specs/001-save-favorite-places/contracts/stitch-ui.md` và `specs/001-save-favorite-places/contracts/domain-api.md`. Chuẩn bị khách, tài khoản cấp sẵn của hai thành viên cùng chuyến, người ngoài chuyến và dữ liệu kiểm thử tách khỏi dữ liệu phát hành. Dùng ca OTP minh họa và ca phiên kiểm thử trong plan thay cho ca xác thực công khai ở tài liệu tham chiếu. Ghi kết quả nền trước khi tích hợp. Phụ thuộc T001. Bằng chứng: [`test-matrix.md`](test-matrix.md).
- [X] T029 [P] Ghi quyết định OTP chỉ minh họa và dùng tài khoản thử nghiệm theo `specs/001-save-favorite-places/plan.md`. Chốt cách cấp và thu hồi thông tin đăng nhập, vòng đời phiên thử nghiệm, tách môi trường và tiếp tục từ lời mời trước T037. Hoãn gửi SMS, đăng ký công khai, nhà cung cấp và khôi phục tài khoản thật.
- [X] T030 [P] Chốt ma trận quyền theo tài nguyên, thao tác và trạng thái, nhất là thành viên, lời mời, hồ sơ, khoản chi và hành lý. Ghi vào quyết định duyệt `specs/001-save-favorite-places/contracts/domain-api.md`; giữ quyền khách đối với Khám phá và Yêu thích.
- [X] T031 [P] Chốt nguồn dữ liệu danh mục, ID khi cập nhật/xóa, bộ lọc và seed kiểm thử/phát hành cho `travelgo-api/src/places/place.entity.ts`, theo `specs/001-save-favorite-places/plan.md`. Không nạp dữ liệu vào môi trường dùng chung trước khi được duyệt. Bằng chứng: quyết định T031 tại [`contracts/domain-api.md`](contracts/domain-api.md#khám-phá), quy trình fixture tại [`test-matrix.md`](test-matrix.md) và hướng dẫn môi trường tại [`quickstart.md`](quickstart.md).
- [X] T032 [P] Chốt quy tắc chia tiền lẻ, dữ liệu dự trù và chuyển sang thực chi, trường hồ sơ/hành lý mở rộng và các điểm vào Stitch chưa khớp backlog (#4/#5/#6/#8) theo `specs/001-save-favorite-places/plan.md` và `travelgo-api/docs/database.md`. Điểm vào ngoài danh mục cần duyệt riêng.
- [X] T033 [P] Ghi quyết định về nhập thủ công khoản trả ngoài app theo `specs/001-save-favorite-places/plan.md` và `specs/001-save-favorite-places/contracts/domain-api.md`. Trong phương án cơ sở chưa mở đường ghi. Nếu được duyệt, cập nhật hợp đồng, quyền, kiểm thử và task riêng trước khi làm. Điểm này chỉ chặn phần ghi nhận trả nợ mới.
- [X] T034 Ghi phê duyệt riêng cho từng miền trong `specs/001-save-favorite-places/contracts/domain-api.md`, gồm phạm vi, quyết định tiền đề, payload, mã lỗi, tương thích, rollback, schema và seed nếu có. Mỗi miền có trạng thái **Chờ duyệt** hoặc **Đã duyệt**, kèm tham chiếu đến quyết định. Chỉ bắt đầu thay đổi API, schema hoặc seed của miền có trạng thái **Đã duyệt**. Giữ `GET /`, `synchronize` và `migrationsRun` theo cấu hình đã chốt. Phụ thuộc T001.

**Mốc kiểm tra** — Có bằng chứng duyệt cho từng gói sắp triển khai. Hợp đồng/DTO/schema mới chưa duyệt tiếp tục là điểm chờ.

**Còn mở khi review** — Danh mục đã chốt nguồn chuẩn, ID, bộ lọc và cách seed theo T031. Việc nạp dữ liệu phát hành là quy trình quản trị PostgreSQL riêng, không tự động trong migration ứng dụng.

## Phase 7: Backend và tích hợp nghiệp vụ

Chuẩn bị và thực thi các ca hợp đồng trên môi trường kiểm thử. Dùng [mô hình dữ liệu](data-model.md#dữ-liệu-nghiệp-vụ-trên-backend) và [hợp đồng](contracts/domain-api.md) để xác định ràng buộc theo miền.

- [X] T035 Chuẩn bị wiring NestJS trong `travelgo-api/src/app.module.ts`, giữ `travelgo-api/src/app.controller.ts` và dùng cấu hình `travelgo-api/src/database/database.config.ts`. Thiết lập kiểm tra payload, lỗi và log không chứa dữ liệu nhạy cảm theo hợp đồng được duyệt. Chỉ áp dụng migration TypeORM đã duyệt; kiểm tra upgrade/rollback trên PostgreSQL thử nghiệm. Phụ thuộc T028, T034.
- [X] T036 [P] Tạo lớp gọi API và ánh xạ lỗi ở `travelgo-app/src/features/account/`, dùng cấu hình môi trường app. Phân biệt lỗi mạng, thiếu phiên, thiếu quyền và dữ liệu rỗng. Tránh ghi token/OTP vào log hoặc cache; giữ shell khách. Phụ thuộc T034.
- [X] T037 [P] Triển khai cơ chế xác thực tài khoản cấp sẵn tại `travelgo-api/src/auth/` chỉ trên backend kiểm thử. Máy chủ xác minh thông tin, cấp và thu hồi phiên khi đăng nhập/đăng xuất theo hợp đồng được duyệt. Tách dữ liệu và bí mật kiểm thử, không nhúng vào app hay Git, mặc định tắt ngoài môi trường kiểm thử. Không mở API gửi hoặc xác minh SMS, đăng ký công khai hoặc cấp phiên từ OTP minh họa. Phụ thuộc T035, T029, T030, T034.
- [X] T038 [P] Tạo API đọc công khai tại `travelgo-api/src/places/`, tái sử dụng destination/place/opening hour và ID ổn định, xử lý bộ lọc, dữ liệu thiếu và lỗi tạm thời. Nạp dữ liệu kiểm thử qua quy trình được duyệt; kiểm tra lỗi backend khác với xác nhận không còn địa điểm. Phụ thuộc T035, T031, T034.
- [X] T039 [P] Tạo đọc/sửa hồ sơ tại `travelgo-api/src/users/`, kiểm tra chỉ chủ hồ sơ sửa trường được duyệt, loại quyền/định danh xác thực và dữ liệu ngân hàng khỏi payload sửa. Phụ thuộc T037, T030, T032, T034.
- [X] T040 [P] Tạo tài nguyên chuyến và lời mời trong `travelgo-api/src/trips/`. Kiểm tra tư cách thành viên, hết hạn/thu hồi, lặp gia nhập không tạo thành viên trùng và giữ ngữ cảnh sau xác thực. Phụ thuộc T037, T030, T034.
- [X] T041 Mở rộng `travelgo-api/src/trips/` để đọc/ghi lịch trình theo ngày/vị trí, placeId và quyền. Chỉ mở thao tác góp ý theo điểm, chọn mẫu, sao chép hoặc cảnh báo dịp lễ ở điểm vào đã duyệt. Áp dụng ràng buộc `ItineraryItem.dayIndex` và `Trip.daysCount` tại [data-model.md](data-model.md#dữ-liệu-nghiệp-vụ-trên-backend). Kiểm tra đầu vào khi tạo hoặc sửa mục lịch trình và từ chối ghi khi thiếu quyền. Phụ thuộc T040, T038, T032, T034.
- [X] T042 [P] Tạo dịch vụ chi tiêu và dự trù tại `travelgo-api/src/expenses/`. Áp dụng ràng buộc `Expense.amount` và `ExpenseShare.amount` tại [data-model.md](data-model.md#dữ-liệu-nghiệp-vụ-trên-backend). Kiểm tra số tiền và tổng phần chia khi tạo hoặc sửa khoản chi. Kiểm tra cùng chuyến, tránh trùng khi thử lại và không tính hai lần dự trù/thực chi. Tính số dư từ bản ghi hợp lệ, bỏ bản ghi xoá mềm và không tạo đường ghi trả nợ trong phương án cơ sở. Phụ thuộc T040, T032, T034.
- [X] T043 Tạo đọc/ghi hành lý ở `travelgo-api/src/trips/` theo quyền. Áp dụng ràng buộc `PackingItem.assigneeMemberId` tại [data-model.md](data-model.md#dữ-liệu-nghiệp-vụ-trên-backend). Kiểm tra cả trường hợp chưa phân công và trường hợp người mang thuộc chuyến khác. Kiểm tra tiêu đề, trạng thái và thứ tự. Trường số lượng/đơn vị chỉ lưu khi đã duyệt. Tuần tự sau phần lịch trình vì cùng miền. Phụ thuộc T041, T032, T034.
- [X] T044 Chạy unit và e2e trong `travelgo-api/test/` và các miền tương ứng. Kiểm tra quyền chéo tài khoản/chuyến, hết phiên, mời hết hạn, tổng lệch, lỗi ghi/rollback, số dư, hành lý, hồi quy GET /, ranh giới không ghi thanh toán và việc cơ chế đăng nhập thử bị tắt ngoài môi trường kiểm thử. Kiểm tra mã minh họa không tạo phiên hoặc tài khoản. Phụ thuộc T038, T039, T043, T042.

**Mốc kiểm tra** — Các gói được duyệt có API thật, quyền được kiểm tra ở BE và giữ GET / tương thích.

## Phase 8: Màn Stitch và biến thể

Dùng nguồn trong [đặc tả](spec.md#danh-mục-màn-hình-và-biến-thể) và [hợp đồng Stitch](contracts/stitch-ui.md). Task dùng chung tệp chỉ chạy sau bản gốc và theo phụ thuộc ghi rõ.

- [X] T045 [P] Chuẩn bị dữ liệu hư cấu và nhãn minh họa tại `travelgo-app/src/features/stitch-preview/`, giới hạn cho OTP minh họa tại FE-01/02, FE-09/10, V-07 và ca tất toán minh họa khi cần. Không dùng thông tin tài khoản có thật hoặc mã minh họa để yêu cầu cấp phiên. Tách khỏi kho Yêu thích và sổ chi thật. Không có payload giao dịch khả dụng. Phụ thuộc T028.
- [X] T046 [P] Triển khai FE-01 — Đăng nhập trong `travelgo-app/src/app/account/sign-in.tsx`. Tách demo OTP (gửi/nhập mã, sai, hết hạn, thành công không cấp phiên) khỏi lối đăng nhập bằng tài khoản cấp sẵn chỉ có trên cấu hình kiểm thử. Với phiên kiểm thử hợp lệ, tiếp tục thao tác riêng hoặc trở về điểm vào. Phụ thuộc T037, T036, T045.
- [X] T047 [P] Triển khai FE-02 — Đăng ký trong `travelgo-app/src/app/account/sign-up.tsx`. Minh họa đăng ký và OTP, kiểm tra trường nhập và cho quay lại FE-01. Không gọi SMS, tạo tài khoản hay cấp phiên. Phụ thuộc T045.
- [X] T048 [P] Triển khai FE-03 — Khám phá điểm đến và địa điểm trong `travelgo-app/src/app/places/index.tsx`. Nối danh mục thật vào giao diện T014, tìm/lọc, mở chi tiết/Yêu thích, có thao tác thêm lịch trình theo quyền. Giữ thao tác tim cục bộ và không kết luận thiếu địa điểm chỉ do lỗi API. Tách nguồn catalogue API của bản phát hành khỏi bộ mẫu của T014. Chỉ cấu hình nghiệm thu được phép chọn nguồn mẫu. Áp dụng cùng quy tắc cho lối mở FE-04. Phụ thuộc T038, T036, T014.
- [X] T049 [P] Triển khai FE-04 — Chi tiết Bãi biển Mỹ Khê trong `travelgo-app/src/app/places/[placeId].tsx`. Đọc chi tiết thật qua ID, xử lý thiếu/lỗi, quay lại hoặc thêm vào ngày/chuyến theo quyền. Phụ thuộc T041, T036.
- [X] T050 [P] Triển khai FE-05 — Workspace chuyến Đà Nẵng trong `travelgo-app/src/app/trip/index.tsx`. Đọc chuyến/lịch theo ngày, mở chi phí và hành lý, nối mời/chia sẻ theo quyền và bình luận từng điểm theo phạm vi được duyệt. Phụ thuộc T041, T036.
- [X] T051 [P] Triển khai FE-06 — Ngân sách và chia tiền trong `travelgo-app/src/app/trip/budget.tsx`. Đọc ngân sách, khoản chi, phần chia và số dư thật; mở FE-07/08 hoặc giao diện thanh toán minh họa. Phụ thuộc T042, T036.
- [X] T052 [P] Triển khai FE-07 — Thêm khoản chi mới trong `travelgo-app/src/app/trip/expense.tsx`. Nhập tiền/trường/người chia, ghi thật sau xác nhận server, hủy về ngân sách hoặc mở V-04. Phụ thuộc T042, T036.
- [X] T053 [P] Triển khai FE-08 — Dự trù kinh phí Mỹ Khê trong `travelgo-app/src/app/trip/estimate.tsx`. Đọc/sửa dự trù hoặc ghi thực chi theo quy tắc đã duyệt, không tính hai lần, quay về màn trước. Phụ thuộc T042, T036.
- [X] T054 [P] Triển khai FE-09 — Quét mã chuyển khoản VietQR trong `travelgo-app/src/app/trip/settlement.tsx`. Dựng giao diện minh họa QR phi giao dịch, hiển thị chờ/xác nhận mẫu, nối V-07 hoặc FE-10 và quay lại FE-06. Phụ thuộc T045.
- [X] T055 [P] Triển khai FE-10 — Biên lai giao dịch trong `travelgo-app/src/app/trip/receipt.tsx`. Dựng biên lai có nhãn minh họa, dữ liệu hư cấu và đường về sổ chi. Không phát hành hoặc chia sẻ chứng từ thật. Phụ thuộc T045.
- [X] T056 [P] Triển khai FE-11 — Danh sách hành lý trong `travelgo-app/src/app/trip/packing/index.tsx`. Đọc/lọc thật, tích trạng thái theo quyền, mở FE-12 hoặc về FE-05. Phụ thuộc T043, T036.
- [X] T057 [P] Triển khai FE-12 — Thêm đồ dùng vào hành lý trong `travelgo-app/src/app/trip/packing/new.tsx`. Nhập tên, chọn người mang cùng chuyến, lưu thật hay hủy về FE-11. Phụ thuộc T043, T036.
- [X] T058 [P] Triển khai FE-13 — Trang cá nhân trong `travelgo-app/src/app/account/index.tsx`. Khách thấy điểm vào tài khoản. Trên môi trường kiểm thử, người có phiên xem hồ sơ và chuyến được phép, đăng xuất hoặc mở sửa. Mục ngân hàng thuộc phần hoãn. Phụ thuộc T039, T036, T040.
- [X] T059 [P] Triển khai FE-14 — Chỉnh sửa hồ sơ trong `travelgo-app/src/app/account/edit.tsx`. Sửa trường được duyệt, xác nhận thành công sau BE, đọc lại ở FE-13 hoặc hủy. Phụ thuộc T039, T036.
- [X] T060 [P] Triển khai V-01 trong `travelgo-app/src/app/trip/index.tsx` theo hợp đồng Stitch. Hiện điểm thật tại ngày 1 và toast sau ghi thành công, từ thẻ FE-03 hoặc chi tiết FE-04. Lỗi quyền/ghi không sinh mục; thao tác thêm điểm không đổi Yêu thích. Phụ thuộc T048, T049, T050.
- [X] T061 [P] Triển khai V-02 trong `travelgo-app/src/app/trip/expense.tsx` theo hợp đồng Stitch. Hiện tổng phần chia lệch và chặn lưu kể cả khi vượt kiểm tra UI. Có cách sửa hoặc hủy. Phụ thuộc T052.
- [X] T062 [P] Triển khai V-03 trong `travelgo-app/src/app/trip/expense.tsx` theo hợp đồng Stitch. Hiện tổng khớp, gửi yêu cầu lưu thật hoặc hủy. Phụ thuộc T061.
- [X] T063 [P] Triển khai V-04 trong `travelgo-app/src/app/trip/budget.tsx` theo hợp đồng Stitch. Sau thành công ở FE-07, nạp lại khoản chi, số dư và phân biệt lỗi tải lại với lỗi ghi. Phụ thuộc T051, T062.
- [X] T064 [P] Triển khai V-05 trong `travelgo-app/src/app/trip/budget.tsx` theo hợp đồng Stitch. Hiện trạng thái khoản trả riêng khi có căn cứ sổ chi hợp lệ. Dùng ca tách biệt có nhãn nếu cần minh họa và giữ nguyên sổ thật. Phụ thuộc T063, T045.
- [X] T065 [P] Triển khai V-06 trong `travelgo-app/src/app/trip/budget.tsx` theo hợp đồng Stitch. Hiện trạng thái quyết toán từ sổ chi hợp lệ hoặc ca minh họa tách biệt. Nối sổ chi/biên lai, không tự chốt nợ. Phụ thuộc T064.
- [X] T066 [P] Triển khai V-07 trong `travelgo-app/src/app/trip/settlement.tsx` theo hợp đồng Stitch. Tái hiện chờ, nhận diện, lỗi/hết hạn minh họa rồi mở FE-10 hoặc quay về FE-06. Không có webhook hay polling thật. Phụ thuộc T054, T055.
- [X] T067 Ghép route tại `travelgo-app/src/app/_layout.tsx` và `travelgo-app/src/app/index.tsx`. Giữ trang gốc, scheme, điểm vào khách và Yêu thích. Chỉ dẫn tới đăng nhập tài khoản thử nghiệm khi cần thao tác riêng tư trên môi trường kiểm thử. Bản phát hành không có lối đăng nhập thử nghiệm. Kiểm tra back/hủy trên ba nền tảng và đường V-01 từ cả FE-03 lẫn FE-04. Phụ thuộc T027, T046, T047, T048, T049, T050, T051, T052, T053, T054, T055, T056, T057, T058, T059, T060, T063, T065, T066. **Đã đóng theo xác nhận của người dùng.** [Bằng chứng web và ghi nhận nghiệm thu](test-matrix.md#xác-nhận-t067t068-và-ghi-chú-thanh-tab).

**Mốc kiểm tra** — Đủ 14 màn và 7 biến thể truy cập được, với ranh giới minh họa thanh toán.

## Phase 9: Polish & Cross-Cutting Concerns

Nghiệm thu lần cuối trên cả ba nền tảng, sau khi đã ghép điều hướng và dữ liệu.

[Biên bản web và backend](test-matrix.md#kết-quả-web-và-backend-cho-t068t075--2026-12-11) ghi các ca đã đạt của T068–T073 cùng 21 ảnh web tại mốc đối chiếu T075. [Lượt kiểm nút và đường quay lại](test-matrix.md#kiểm-tra-các-nút-và-đường-quay-lại-trên-web--2026-12-11) bổ sung bằng chứng cho bản web sau chỉnh sửa. Các mốc khác nhau được ghi riêng trong biên bản.

- [X] T068 [P] Nghiệm thu FE-01, FE-02, FE-13, FE-14 trên Android, iOS và web theo `specs/001-save-favorite-places/quickstart.md`. Trên môi trường kiểm thử, đăng nhập và đăng xuất bằng tài khoản cấp sẵn, sửa hồ sơ rồi đọc lại, kiểm tra hết phiên và quyền chéo tài nguyên; tiếp tục lời mời khi áp dụng. Tái hiện OTP sai, hết hạn và thành công minh họa. Xác nhận không gửi SMS, không cấp phiên từ demo và không có lối đăng nhập thử nghiệm trên bản phát hành. Phụ thuộc T067. **Đã đóng theo xác nhận của người dùng.** [Ghi nhận nghiệm thu](test-matrix.md#xác-nhận-t067t068-và-ghi-chú-thanh-tab).
- [ ] T069 [P] Nghiệm thu FE-03, FE-04, FE-05, V-01 trên Android, iOS và web theo `specs/001-save-favorite-places/quickstart.md`. Kiểm tra danh mục thật và hai lối thêm điểm đúng ngày, lỗi quyền, lời mời hết hạn/thu hồi khi áp dụng. Trên bản cấu hình phát hành của Android, iOS và web, kiểm tra khi API hoạt động, khi API trả lỗi và khi mất mạng. Khi lỗi hoặc mất mạng, FE-03/04 không hiển thị địa điểm mẫu. Khách vẫn xem được danh sách Yêu thích đã lưu và mục đã lưu không bị báo “Không còn khả dụng” chỉ do lỗi API. Phụ thuộc T067. **Bằng chứng gần nhất** — Chrome đã kiểm hai lối thêm vào lịch trình, mất mạng/503 mô phỏng, đọc Yêu thích đã lưu và từ chối lời mời hết hạn/thu hồi qua đăng nhập. E2E đã kiểm quyền chuyến và mã 410. Còn chờ Android/iOS.
- [ ] T070 [P] Nghiệm thu FE-06, FE-07, FE-08, V-02, V-03, V-04, V-05, V-06 trên Android, iOS và web theo `specs/001-save-favorite-places/quickstart.md`. Kiểm tra tổng lệch/khớp, khoản chi ghi lại được, dự trù, sai thành viên, số dư và trạng thái tất toán có căn cứ. Nếu chạy ca minh họa, xác minh sổ thật giữ nguyên. Phụ thuộc T067.
- [ ] T071 [P] Nghiệm thu FE-09, FE-10, V-07 trên Android, iOS và web theo `specs/001-save-favorite-places/quickstart.md`. Kiểm tra nhãn minh họa, QR phi giao dịch, chờ/nhận diện/lỗi, hủy và lối ra. So sánh sổ chi trước/sau, xác minh không gọi nhà cung cấp hoặc sinh giao dịch. Phụ thuộc T067.
- [ ] T072 [P] Nghiệm thu FE-11, FE-12 trên Android, iOS và web theo `specs/001-save-favorite-places/quickstart.md`. Kiểm tra tạo/phân công/tích và đọc lại tiến độ. Thử dữ liệu sai và thành viên khác chuyến. Phụ thuộc T067.
- [ ] T073 [P] Chạy lại FR-001–FR-008, SC-001–SC-004 và ca Clarify ở `specs/001-save-favorite-places/quickstart.md` sau ghép route và API. Kiểm thử khách, rename rồi mất địa điểm, mất mạng chỉ xem, trạng thái giữ nguyên khi bị chặn. Dùng bản web production cuối để đóng/mở offline từ trang gốc và /favorites, rồi thử chuyển tab và ghi đồng thời. Phụ thuộc T067, T026, T027.
- [X] T074 [P] Rà soát riêng tư, cache, HTTPS, log và quyền tài nguyên tại `travelgo-api/src/auth/`, `travelgo-api/src/trips/`, `travelgo-app/public/favorites-sw.js` theo `specs/001-save-favorite-places/contracts/domain-api.md`. Kiểm chứng kho Yêu thích không đồng bộ khi đăng nhập; dữ liệu riêng không vào cache hay payload chia sẻ. Kiểm tra OTP minh họa không tạo phiên, và backend ngoài kiểm thử không chấp nhận cơ chế đăng nhập hay phiên thử nghiệm. Phụ thuộc T067, T044. Bằng chứng: phiên thử nghiệm bị chặn nếu không đồng thời có `NODE_ENV=test` và `TRAVELGO_TEST_AUTH_ENABLED=true`; service worker chỉ cache shell cùng origin với `credentials: omit`; kho Yêu thích dùng SQLite/IndexedDB cục bộ và không gửi token.
- [ ] T075 Chạy lint/typecheck FE, lint/build/unit/e2e BE theo `specs/001-save-favorite-places/quickstart.md`. Đối chiếu hai prototype P-01/P-02 và 63 lượt màn/trạng thái. Ghi bằng chứng từng nhóm FE-SC-01–FE-SC-04, giới hạn minh họa, kết quả hồi quy và tình trạng các điểm chờ; không đánh dấu đạt nếu thiếu ca bắt buộc. Phụ thuộc T068, T069, T070, T071, T072, T073, T074, T044.

**Mốc kiểm tra** — Có bằng chứng cho 63 lượt màn/trạng thái, FR/SC và FE-SC. Yêu thích dùng được khi chưa đăng nhập và chỉ xem khi offline.

## Nghiệm thu trước khi cập nhật PR

**Kết luận** — T067 và T068 đã đóng theo xác nhận của người dùng. T069–T072 cần kết quả riêng trên **cả Android và iOS**. T073 và T075 còn tiêu chí bổ sung ngoài nghiệm thu trên thiết bị.

### Việc cần sửa về thanh điều hướng — T075

Khi chuyển giữa sáu tab, thanh điều hướng dưới cùng phải đứng yên và chỉ vùng nội dung thay đổi. Chrome 390×844 đã kiểm sáu tab, Back từ Yêu thích về Tổng quan và Hủy khoản chi về Sổ chi. Các thao tác này giữ tài liệu hiện tại. F5 tại Sổ chi yêu cầu đăng nhập lại và sau đó mở đúng chuyến. Còn xác minh Quay lại/Hủy và back gesture trên thiết bị. [Biên bản web](test-matrix.md#hồi-quy-web-t073-và-t075--2026-12-11)

| Task còn mở | Bằng chứng hiện có | Phải chạy trên từng nền tảng Android và iOS |
| --- | --- | --- |
| T069 — Khám phá, chuyến và lời mời | Chrome đã kiểm danh mục thật, hai lối thêm điểm, quay lại đúng dữ liệu, lời mời hợp lệ/hết hạn/thu hồi. Có ca web phát hành API `503` và mất mạng ở lượt trước. | Kiểm tìm/lọc, Chi tiết và hai đường thêm điểm đúng ngày; xác nhận mục đọc lại được. Mở link mời từ ngoài app với phiên khách, thử hợp lệ, hết hạn, thu hồi và gửi lại. Dùng tài khoản ngoài chuyến kiểm từ chối quyền. Ở cấu hình phát hành, thử API bình thường, `503` và offline. Danh mục lỗi không hiện dữ liệu mẫu và Yêu thích đã lưu vẫn đọc được. |
| T070 — Sổ chi và dự trù | Chrome và PostgreSQL kiểm Hủy, ngày chi sai/hợp lệ, tạo/sửa khoản chi, chia lệch/khớp, dự trù riêng, số dư, V-05/V-06 theo dữ liệu kiểm thử. | Kiểm FE-06/07/08 và V-02–V-06, gồm ngày chi sai/hợp lệ, Hủy về đúng nguồn, chia lệch/khớp, tạo/sửa rồi đọc lại và dữ liệu thành viên sai chuyến. Đối chiếu dự trù tách thực chi, số dư và quyết toán. |
| T071 — VietQR và biên lai | Chrome đi qua chờ, hết hạn, thử lại, nhận diện mẫu và biên lai quay về đúng Sổ chi. Lượt kiểm ghi nhận không sinh bản ghi thanh toán. | Chạy FE-09/10 và V-07, kiểm nhãn minh họa, QR phi giao dịch, trạng thái chờ/nhận diện/lỗi và lối ra Sổ chi. Đối chiếu sổ chi, số dư và log mạng trước/sau. |
| T072 — Hành lý | Chrome kiểm Đóng/Hủy, tạo/phân công/sửa và bật/tắt trạng thái. Lượt trước có ca thành viên được giao tích thành công và BE từ chối quyền sai. | Chủ chuyến tạo/sửa/phân công; người được giao tích/bỏ tích rồi đọc lại tiến độ. Thử Hủy/Đóng, dữ liệu rỗng, người được giao khác chuyến, người không được giao và chuyến đã hủy chỉ xem. |
| T073 — Hồi quy Yêu thích | Bản export phát hành đạt ca khách, mở lại offline ba lượt từ `/` và `/favorites`, chuyển tab, ghi đồng thời, lỗi kho, giữ tên khi gỡ địa điểm và riêng tư qua link mời. Bản dữ liệu mẫu cũng mở lại offline khi backend tắt. [Biên bản web](test-matrix.md#hồi-quy-web-t073-và-t075--2026-12-11) | Trên bản cài đặt có bundle cục bộ, thử khách lưu/bỏ lưu, mục trùng tên, đổi tên rồi gỡ địa điểm, giữ thứ tự và nhãn. Đóng hẳn/mở lại ba chu kỳ, sau đó đóng/mở khi mất mạng. Danh sách phải đọc được, ghi bị chặn và dữ liệu giữ nguyên. Có mạng thì thử lại bằng tay. Bổ sung bài kiểm thử SC-003 theo quickstart. |
| T075 — Tổng nghiệm thu | FE qua ESLint trực tiếp, typecheck và build web. BE qua lint/build, 13 unit test và 11 E2E. Đã chụp mới 21 màn/trạng thái web, đối chiếu P-01/P-02 và ghi sai khác Stitch theo nhóm. [Biên bản web](test-matrix.md#hồi-quy-web-t073-và-t075--2026-12-11) | Thu đủ **21 lượt Android + 21 lượt iOS** cho FE-01–FE-14 và V-01–V-07. Đối chiếu từng nhóm FE-SC-01–FE-SC-04, kiểm cấu hình phát hành và kết thúc các phụ thuộc T067–T074 trước khi đóng. |

**Phần cần chốt ngoài Android/iOS** — SC-003 cần tối thiểu **4/5 người dùng lần đầu** hoàn thành trong 60 giây theo [quickstart](quickstart.md#ma-trận-chấp-nhận). T075 đã bổ sung đối chiếu Stitch và ca Quay lại, Hủy, tải/lỗi/rỗng trên web cho FE-06/07/08 và FE-13/14. Các bằng chứng của nhóm màn còn lại xem theo FE-SC-02. [Lượt chỉnh và test T075 trên web](test-matrix.md#t075--sổ-chi-dự-trù-và-hồ-sơ-trên-web-2026-12-11)

**Cách ghi bằng chứng** — Với mỗi ca, ghi nền tảng, thiết bị hoặc simulator, phiên bản app hoặc commit, cấu hình kiểm thử/phát hành, mã màn/trạng thái, kết quả và ảnh hoặc clip khi cần. Dùng tài khoản cấp riêng và fixture giả; bỏ thông tin đăng nhập, token và link mời thật khỏi ảnh hoặc log. Cập nhật [test-matrix.md](test-matrix.md) trước khi đánh dấu hoàn thành.

## Bảng đối chiếu màn hình và biến thể

| Mã đặc tả | Task dựng hoặc tích hợp | Task nghiệm thu trên Android, iOS và web |
| --- | --- | --- |
| FE-01 — Đăng nhập | T046 | T068 |
| FE-02 — Đăng ký | T047 | T068 |
| FE-03 — Khám phá điểm đến và địa điểm | T048 (tích hợp T014) | T069 |
| FE-04 — Chi tiết Bãi biển Mỹ Khê | T049 | T069 |
| FE-05 — Workspace chuyến Đà Nẵng | T050 | T069 |
| FE-06 — Ngân sách và chia tiền | T051 | T070 |
| FE-07 — Thêm khoản chi mới | T052 | T070 |
| FE-08 — Dự trù kinh phí Mỹ Khê | T053 | T070 |
| FE-09 — Quét mã chuyển khoản VietQR | T054 | T071 |
| FE-10 — Biên lai giao dịch | T055 | T071 |
| FE-11 — Danh sách hành lý | T056 | T072 |
| FE-12 — Thêm đồ dùng vào hành lý | T057 | T072 |
| FE-13 — Trang cá nhân | T058 | T068 |
| FE-14 — Chỉnh sửa hồ sơ | T059 | T068 |
| V-01 | T060 | T069 |
| V-02 | T061 | T070 |
| V-03 | T062 | T070 |
| V-04 | T063 | T070 |
| V-05 | T064 | T070 |
| V-06 | T065 | T070 |
| V-07 | T066 | T071 |

## Rà soát giao diện Stitch

**Bản kiểm tra** — Bản web cục bộ dùng danh mục mẫu, trên nhánh `codex/travelgo-task-commits` tại commit `dcf2b40` của `travelgo-app`. Kiểm tra trực tiếp màn Đăng ký ở bản review. Các hàng còn lại dựa trên đối chiếu mã React Native với ảnh, HTML và mô tả trong [danh mục Stitch](spec.md#danh-mục-màn-hình-và-biến-thể).

### Đã thực hiện

- Đã dựng route React Native cho FE-01–FE-14, thêm bố cục và trạng thái V-01–V-07 vào màn tương ứng. Đã áp dụng bảng màu, kiểu thẻ, nút và thanh điều hướng dùng chung. FE-03/04 có ảnh Mỹ Khê lấy từ export. Hai prototype giữ vai trò tham chiếu. [Khung giao diện](../../src/features/stitch-preview/PreviewLayout.tsx) · [Ảnh và HTML theo mã màn](spec.md#danh-mục-màn-hình-và-biến-thể)
- Đã nối các luồng Khám phá, Hồ sơ, Chuyến, Lịch trình, Sổ chi, Dự trù và Hành lý với API hiện có. Khách có thể dùng Yêu thích. OTP và VietQR có luồng minh họa riêng. [Hợp đồng UI](contracts/stitch-ui.md) · [Hợp đồng API](contracts/domain-api.md)
- Đã qua lint và kiểm tra kiểu, xuất bundle Expo cho Android, iOS và web. Cả 14 route trả HTTP 200 trên web. Đã thao tác thử đổi điểm đến, lọc loại, mở chi tiết Mỹ Khê, lưu Yêu thích và đọc lại sau khi tải trang, OTP hết hạn/thành công và VietQR hết hạn/nhận diện/mở biên lai. [Ca kiểm tra](quickstart.md)

### Chưa hoàn tất

| Mã và task rà soát | Điểm còn lệch hoặc thiếu |
| --- | --- |
| FE-01/02 · T068 | **FE-02 đã đối chiếu trực tiếp.** Bản hiện tại đã bổ sung thanh độ mạnh mật khẩu, điều khoản và các nút Google/Apple chỉ minh họa; vẫn dùng tiêu đề, tab và dữ liệu mẫu để giữ luồng OTP demo. Stitch có vùng nhận diện ở đầu, icon, gợi ý trong ô nhập và phân cấp chữ/spacing chi tiết hơn. FE-01 ở cấu hình khách ưu tiên lối OTP minh họa. Form email/mật khẩu chỉ xuất hiện ở cấu hình tài khoản thử nghiệm. Cần tiếp tục xử lý bố cục theo ảnh; các lối xác thực bên ngoài, đăng ký thật và SMS ở phạm vi hoãn. [Màn FE-02 của Stitch](sources.md#fe-02) · [Mã OTP](../../src/features/stitch-preview/OtpPreview.tsx) |
| FE-03/04 · T069 | Đã có chọn điểm đến, bộ lọc, thẻ và nút tim. Bố cục cụm tìm/lọc, lớp phủ ảnh và phân cấp thông tin chi tiết còn đơn giản. Bộ mẫu hiện chỉ gắn ảnh Stitch cho Mỹ Khê. Lọc theo giờ mở áp dụng trên các kết quả đã tải từ API, còn sắp xếp theo tên hiện chỉ có trên cấu hình mẫu. Các điểm vào bản đồ, tiện ích và đánh giá cần theo quyết định phạm vi. [Mã FE-03](../../src/app/places/index.tsx) · [Nguồn Stitch FE-03](sources.md#fe-03) |
| FE-05 và V-01 · T069 | Khung đầu chuyến dùng nền màu. Bản Stitch có ảnh phủ, cụm thành viên và timeline giàu hình ảnh hơn. V-01 hiện phản hồi bằng banner thành công. Cần đối chiếu vị trí phản hồi, thẻ mục vừa thêm và hai đường vào FE-03/04 với dữ liệu có phiên. Góp ý theo từng điểm đã được duyệt. Khung bình luận cả chuyến thuộc phần cần chốt riêng. [Mã workspace](../../src/app/trip/index.tsx) · [Nguồn Stitch FE-05](sources.md#fe-05) |
| FE-06 và V-04–V-06 · T070 | Sổ chi có tổng thực chi, số dư, phần chia và banner theo dữ liệu. Còn thiếu bộ lọc khoản chi và bố cục phân bổ chi tiêu như Stitch. Chưa đối chiếu trạng thái tài chính của từng biến thể với dữ liệu kiểm thử qua giao diện. V-05/V-06 phụ thuộc bản ghi sổ chi hợp lệ. [Mã ngân sách](../../src/app/trip/budget.tsx) · [Nguồn Stitch FE-06](sources.md#fe-06) |
| FE-07 và V-02/V-03 · T070 | Form hiện có chia đều, nhập số tiền từng người, cảnh báo lệch và xác nhận khớp. Bố cục thẻ người trả, người chia và cụm thao tác còn khác ảnh. Chưa có điều khiển chọn ngày chi trên UI dù đặc tả liệt kê ngày và API đã duyệt trường tùy chọn này. Chia phần trăm và chứng từ còn chờ chốt. [Mã khoản chi](../../src/app/trip/expense.tsx) · [Nguồn Stitch FE-07](sources.md#fe-07) |
| FE-08 · T070 | Có dự trù theo người, tổng thực chi riêng và cảnh báo dịp lễ. Màn hiện dùng thẻ tổng và danh sách hoạt động đơn giản. Cần đối chiếu phân nhóm dự trù, thực chi và phân cấp số tiền theo ảnh. [Mã FE-08](../../src/app/trip/estimate.tsx) · [Nguồn Stitch FE-08](sources.md#fe-08) |
| FE-09/10 và V-07 · T071 | Đã thử các nhánh QR minh họa và biên lai. Cụm trạng thái, thẻ QR và bố cục chứng từ còn khác ảnh. Giữ mã phi giao dịch và nhãn minh họa. Giao dịch, tự đối soát và chứng từ thật thuộc phạm vi hoãn. [Mã VietQR](../../src/app/trip/settlement.tsx) · [Nguồn Stitch FE-09](sources.md#fe-09) |
| FE-11/12 · T072 | Có thanh tiến độ, bộ lọc và form tên/người mang. FE-12 đang là một khối form trên route riêng, trong ảnh Stitch là một bảng nổi từ dưới lên trên nền danh sách. Các nhóm đồ, số lượng và đơn vị thuộc phần mở rộng chưa duyệt. [Mã FE-12](../../src/app/trip/packing/new.tsx) · [Nguồn Stitch FE-12](sources.md#fe-12) |
| FE-13/14 · T068 | Có thẻ danh tính, chuyến và sửa tên hiển thị theo API đã duyệt. Bố cục thẻ hồ sơ và các nhóm thông tin còn khác ảnh. Thống kê hành trình, hồ sơ mở rộng, ngân hàng và sở thích cần quyết định riêng. [Mã FE-14](../../src/app/account/edit.tsx) · [Nguồn Stitch FE-14](sources.md#fe-14) |

- Còn phải đối chiếu bố cục theo từng màn ở cùng kích thước và bổ sung bằng chứng cho 63 lượt màn/trạng thái. Các ca còn mở được theo dõi ở T069–T073 và T075. [Tiêu chí FE](spec.md#tiêu-chí-nghiệm-thu-phạm-vi-fe) · [Kịch bản nghiệm thu](quickstart.md)

## Dependencies & Execution Order

- **Yêu thích [US1]–[US3]** — Giữ T001–T027 và ca kiểm độc lập. Chạy bằng bộ mẫu nghiệm thu, sau đó xác minh lại cổng khách và dữ liệu catalogue thật tại T073.
- **Các quyết định đã ghi** — Xem hồ sơ duyệt theo miền trong [hợp đồng API](contracts/domain-api.md). Điểm vào đã duyệt gồm mẫu, sao chép và góp ý tại FE-05, cảnh báo dịp lễ tại FE-06/08. Ghi thủ công khoản trả ngoài app T033 được hoãn và số dư tiếp tục tính từ sổ chi hợp lệ.
- **Tích hợp và bàn giao** — Chuẩn bị môi trường và ca trước. Gói BE/UI đi theo phụ thuộc từng task. Ghép route tại T067. Nghiệm thu nhóm và bảo mật trước T075.

- **Phê duyệt từng miền** — T035 chỉ thực hiện phần thiết lập hoặc migration thuộc nền tảng chung đã được duyệt. T036 chỉ tích hợp hợp đồng của miền đã duyệt. T037–T043 chờ phê duyệt của miền tương ứng bên cạnh các phụ thuộc kỹ thuật đã liệt kê. Phê duyệt một miền không mở quyền thay đổi miền khác. Trong các phụ thuộc này, T034 được đáp ứng khi có bản ghi “Đã duyệt” cho đúng phần công việc, kể cả khi miền khác còn chờ.

## Parallel Examples

- **US1** — T012 và T013 làm song song sau T011; T014 nối điều khiển sau T012.
- **US2** — T017 và T018 có thể tách người sau phụ thuộc; T019 dùng kết quả T017.
- **US3** — T022, T023, T024 tách theo adapter, worker và bước đóng gói. T026, T027 tách theo thiết bị và web.
- **Phạm vi mới** — Các quyết định T029, T030, T031, T032, T033 và giao diện thanh toán minh họa có thể chuẩn bị độc lập. Khi nền tảng được duyệt, T037, T038 có thể triển khai song song. Các biến thể cùng route làm tuần tự theo các phụ thuộc.

## Implementation Strategy

1. Demo Yêu thích theo từng story để bảo toàn lựa chọn Clarify, gồm test cô lập với bộ mẫu.
2. Bổ sung các luồng dữ liệu địa điểm, hồ sơ, chuyến, chi tiêu và hành lý theo phê duyệt từng miền. Chạy thao tác riêng bằng tài khoản cấp sẵn trên backend kiểm thử. Giữ OTP và thanh toán ở luồng minh họa tách biệt.
3. Nối thanh toán minh họa và nghiệm thu Android/iOS/web. Phạm vi bàn giao gồm toàn bộ danh mục đã duyệt và các luồng thật ngoài thanh toán.
