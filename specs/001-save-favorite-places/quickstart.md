# Quickstart nghiệm thu — Lưu địa điểm yêu thích

## Chuẩn bị sau triển khai

Trong `travelgo-app/`, dùng Node 24 và Yarn theo [README](../../README.md). Chạy `yarn install --frozen-lockfile`, `yarn lint`, `yarn typecheck` và dùng `yarn android`, `yarn ios` hoặc `yarn web` để kiểm tra luồng online. iOS có thể dùng thiết bị hoặc môi trường mô phỏng tương thích. Với offline mobile nên dùng bản cài có bundle, tránh phụ thuộc Metro để mở lại.

Đối với web offline, chạy `yarn expo export --platform web` rồi phục vụ bản server output bằng quy trình Expo Router phù hợp với môi trường. Dùng HTTPS hoặc localhost, giữ nguyên origin trong các lần thử. Mở phiên có mạng, lưu ít nhất một mục, xác minh worker đã kiểm soát trang và cache shell đã sẵn sàng. Ngắt mạng, đóng tab và mở lại bằng URL đã chuẩn bị trong cùng hồ sơ thường. Kiểm tra cả route gốc và /favorites, kể cả mở trực tiếp. Dùng bản export, không dùng dev server làm bằng chứng offline.

## Ma trận chấp nhận

| Truy vết | Thao tác và kết quả |
| --- | --- |
| FR-001, FR-002, FR-003, FR-004, SC-001 | Mở từ trang gốc. Lưu 5 địa điểm gồm cặp trùng tên, thử lưu lặp rồi bỏ 2 mục từ hai màn hình. Còn đúng 3 dòng theo thứ tự, nhãn nhất quán. Bỏ mục cuối cho trạng thái rỗng. Lưu lại một mục đã bỏ đưa mục đó lên đầu. |
| FR-002, FR-003 | Giữ dữ liệu đã lưu và dùng bản mẫu kế tiếp thiếu một ID. Vẫn thấy tên đã lưu và nhãn “Không còn khả dụng”. Có mạng thì bỏ lưu được. Lỗi đọc catalogue/kho không được hiểu thành thiếu địa điểm. Lưu A, đổi tên A trong catalogue khi có mạng và mở lại danh sách. Kiểm tra tên mới hiển thị, thứ tự không đổi. Sau đó dùng bản catalogue bỏ A. Danh sách phải giữ tên mới nhất với nhãn “Không còn khả dụng”, và người dùng vẫn bỏ lưu được A khi có mạng. Chạy ca này trên Android, iOS và web. |
| FR-004 | Hai tab cùng origin/hồ sơ. Lưu ở tab 1 rồi chuyển tab 2, danh sách và trạng thái cập nhật không reload. Lặp lại với bỏ lưu. Ghi hai ID khác nhau ở hai tab gần đồng thời và kiểm tra cả hai cùng tồn tại. |
| FR-005, SC-002 | Lưu A và B, bỏ B rồi làm ba chu kỳ đóng hẳn/mở lại trên từng nền tảng. A vẫn có và B vắng ở cả hai màn hình. |
| FR-006 | Với dữ liệu đã lưu, ngắt mạng rồi đóng và mở lại. Xem danh sách thành công. Lưu/bỏ lưu báo cần mạng, snapshot không đổi. Khôi phục mạng và thử lại bằng tay. Lặp trên Android, iOS và bản export web. |
| FR-006 | Mô phỏng lỗi đọc/ghi kho. Lỗi đọc phân biệt với danh sách rỗng. Lỗi ghi không đổi trạng thái trước đó và cho thử lại. |
| FR-007, SC-003, SC-004 | Thử trên cả ba nền tảng. Tối thiểu 4/5 người dùng lần đầu hoàn thành lưu, tìm lại, nhận biết trạng thái và bỏ lưu trong 60 giây không cần hướng dẫn. Kiểm tất cả nhãn/thông báo tiếng Việt và phân biệt hai trạng thái trong ảnh thang xám. |
| FR-008 và hồi quy | Kiểm tra network/log và ranh giới dữ liệu chia sẻ không xuất hiện thông tin yêu thích. Nếu chưa có luồng chia sẻ ở bản hiện tại, kiểm bằng rà soát điểm tích hợp rồi ghi giới hạn bằng chứng. Trang gốc, Stack, đường dẫn hiện có và quay lại hoạt động. |

Ghi phiên bản, môi trường, loại thiết bị/trình duyệt, lệnh và kết quả mỗi ca vào PR. Kiểm tra backend và hợp đồng gốc theo mục chuẩn bị môi trường bên dưới.

## Nghiệm thu nghiệp vụ và giao diện Stitch

### Chuẩn bị môi trường có backend

Sau khi triển khai thay đổi đã duyệt, trong `travelgo-api/` dùng PostgreSQL kiểm thử theo [README](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/README.md). Chạy `yarn db:up`, áp dụng migration đã duyệt bằng `yarn migration:run`, nạp dữ liệu kiểm thử theo quy trình được duyệt và chạy `yarn start:dev`. FE trỏ `EXPO_PUBLIC_API_URL` tới môi trường kiểm thử. Chuẩn bị khách, hai thành viên cùng chuyến, người ngoài chuyến và danh mục có ID ổn định. Chạy `yarn lint`, `yarn build`, `yarn test` và `yarn test:e2e` cho BE. Xác minh GET / còn tương thích. Nghiệm thu backend trên dữ liệu kiểm thử qua luồng đọc/ghi thật.

Dùng backend và cơ sở dữ liệu kiểm thử tách khỏi môi trường phát hành. Chuẩn bị tài khoản cấp sẵn cho hai thành viên cùng chuyến và một người ngoài chuyến. Cấp thông tin đăng nhập qua kênh riêng. Dùng lối tài khoản thử nghiệm để chạy các ca dữ liệu riêng. Danh mục kiểm thử dùng fixture hư cấu trong PostgreSQL kiểm thử tách biệt, UUID có thể sinh mới cho mỗi phiên và phải dọn sau ca. Bản phát hành không tự chạy seed danh mục; dữ liệu phát hành được nạp bằng quy trình quản trị PostgreSQL riêng. Ca OTP sử dụng luồng minh họa tách biệt.

### Bật phiên tài khoản thử nghiệm

Trong môi trường riêng, đặt `NODE_ENV=test` và `TRAVELGO_TEST_AUTH_ENABLED=true`. Qua cấu hình bí mật `TRAVELGO_TEST_AUTH_ACCOUNTS`, truyền một mảng JSON gồm `email`, `userId`, `salt` và `hash`. UUID và email phải khớp bản ghi `users` hiện có trong PostgreSQL kiểm thử. Tạo salt ngẫu nhiên 16 byte và dẫn xuất 64 byte bằng `crypto.scrypt` với tham số mặc định của Node.js. Mã hóa cả hai giá trị thành chuỗi hex. Cấp mật khẩu qua kênh riêng và giữ ngoài Git, bản dựng và log.

Ở app kiểm thử, đặt `EXPO_PUBLIC_TRAVELGO_ENV=test` và `EXPO_PUBLIC_API_URL` trỏ đến backend này. Nếu chạy FE web khác origin, đặt `TRAVELGO_TEST_WEB_ORIGIN` bằng đúng origin của FE. Dùng HTTPS ngoài môi trường phát triển cục bộ. HTTP dùng được với loopback, máy ảo Android và IP LAN riêng khi dùng bản phát triển. Kiểm tra đăng nhập và đăng xuất tại **Tài khoản**. Sau khi tắt cờ thử nghiệm hay khởi động lại backend, kiểm tra phiên cũ bị từ chối. [Hợp đồng phiên thử nghiệm](contracts/domain-api.md#phiên-tài-khoản-thử-nghiệm)

### Ma trận trên Android, iOS và web

| Tiêu chí | Cách kiểm và kết quả |
| --- | --- |
| FE-SC-01 | Kiểm đủ FE-01–FE-14 và V-01–V-07 trên từng nền tảng theo [hợp đồng Stitch](contracts/stitch-ui.md). Đối chiếu P-01/P-02 với bảy màn tương ứng, tổng cộng 63 lượt đối chiếu màn/trạng thái. |
| FE-SC-02 | Ghi điểm vào/ra, đường quay lại/hủy, nguồn HTML/ảnh, story hoặc lý do phạm vi. Thử tải, lỗi, rỗng và phản hồi tiếng Việt ở từng luồng áp dụng. |
| FE-SC-03 — OTP minh họa | Trên Android, iOS và web, mở FE-01/02 và thử mã sai, hết hạn, thành công minh họa. Xác nhận không có yêu cầu gửi SMS, tài khoản mới hoặc phiên đăng nhập. Từ trạng thái khách, mở và dùng Yêu thích mà không qua bước OTP. |
| FE-SC-03 — Phiên kiểm thử và quyền | Thử đăng nhập sai rồi đăng nhập hợp lệ từ Tổng quan. Xác nhận app về Tổng quan sau đăng nhập thường và tự quay lại đúng tài nguyên nếu bắt đầu từ thao tác riêng tư. Từ lời mời, kiểm tra bước xác nhận sau đăng nhập và thử cả chấp nhận lẫn hủy. Sửa hồ sơ và đọc lại thay đổi. Dùng người ngoài chuyến để xác minh đọc/ghi trái quyền bị từ chối. Kiểm tra phiên hết hạn và đăng xuất về Tổng quan ở chế độ khách. Trên cấu hình ngoài kiểm thử, xác nhận app không hiển thị lối đăng nhập thử nghiệm và backend từ chối phiên thử nghiệm. |
| FE-SC-03 — Địa điểm và chuyến | Lọc danh mục thật. Mở V-01 từ thẻ Khám phá và chi tiết, ghi điểm đúng ngày/chuyến và đọc lại. Kiểm tra thành viên ngoài chuyến và link hết hạn/thu hồi khi dùng luồng mời. Chạy riêng ca catalogue trên bản cấu hình phát hành ở cả ba nền tảng. Khi API hoạt động, đối chiếu ID và tên với danh mục của môi trường kiểm thử. Khi API lỗi hoặc mất mạng, xác nhận FE-03/04 không hiện bộ mẫu và Yêu thích vẫn đọc được dữ liệu đã lưu. Chạy bộ mẫu riêng trong ca nghiệm thu độc lập của Yêu thích. |
| FE-SC-03 — Sổ chi và hành lý | Thử tổng lệch, thành viên khác chuyến và lỗi ghi, xác minh dữ liệu trước đó không đổi. Lưu hợp lệ, mở lại và kiểm tra khoản chi, dự trù và số dư. Xác minh khi một dự trù được ghi thành thực chi theo quy tắc đã duyệt, tổng không tính trùng. Thêm, phân công, đánh dấu hành lý và đọc lại. |
| FE-SC-03 — Ranh giới thanh toán | Chạy FE-09/10 và V-07. Nếu dùng ca minh họa V-05/06, đối chiếu với sổ chi thật trước/sau. UI có nhãn minh họa, mã không thanh toán được, không có request ngân hàng hoặc thay đổi giao dịch/số dư. |
| FE-SC-04 | Chưa đăng nhập vẫn vào app và dùng Yêu thích. Chạy toàn bộ ca FR/SC và Clarify ở trên. Lặp đóng/mở offline và chuyển tab sau lần ghép route cuối trên bản web production. |
