<!--
Sync Impact Report
Version: scaffold (unversioned) → 1.0.0
Modified principles: replaced five generic example slots with TravelGo principles I–V.
Added sections: Technology and Repository Conventions, Development Workflow and Verification.
Removed sections: none.
Follow-up TODOs: none.
-->

# TravelGo Constitution

## Core Principles

### I. Giữ kiến trúc và công nghệ hiện có

- BẮT BUỘC phát triển trong cấu trúc hiện hành của `travelgo-app` và `travelgo-api`.
  Kiểm tra `package.json`, lockfile, cấu hình và `AGENTS.md` của phần liên quan
  trước khi đề xuất thay đổi.
- Việc thêm, thay thế, loại bỏ hoặc nâng phiên bản framework và thư viện BẮT BUỘC
  được người phụ trách dự án thống nhất trước. Đề xuất phải nêu lý do, phạm vi ảnh
  hưởng, khả năng tương thích và cách xác minh.

### II. Tái sử dụng và tuân thủ tổ chức mã nguồn

- BẮT BUỘC rà soát component, hook, tiện ích, dịch vụ, entity và cấu hình liên quan
  trước khi viết mới. Dùng lại hoặc mở rộng phần hiện có nếu đáp ứng yêu cầu và giữ
  được hành vi mà các nơi gọi đang dựa vào. Nếu cần tạo phần mới, ghi rõ lý do
  trong mô tả thay đổi.
- BẮT BUỘC đặt mã theo miền nghiệp vụ và theo quy ước của các tệp lân cận. Dùng
  `PascalCase` cho component và lớp, `camelCase` cho hàm, biến và thuộc tính
  TypeScript. Giữ tên tệp route theo Expo Router và tên tệp backend theo mẫu hiện
  có, ví dụ `trip-member.entity.ts` và `app.controller.spec.ts`.

### III. Bảo toàn hành vi và kiểm soát thay đổi API, cơ sở dữ liệu

- BẮT BUỘC giữ hành vi đang hoạt động của các luồng, dữ liệu hiện có và các nơi
  gọi ngoài phạm vi thay đổi đã thống nhất. Khi sửa chức năng dùng chung, xác định
  các nơi gọi bị ảnh hưởng và kiểm thử qua điểm vào thực tế của chức năng.
- BẮT BUỘC có thống nhất được ghi lại trước khi thêm, sửa hoặc xoá hợp đồng API
  hay schema cơ sở dữ liệu, hoặc khi sửa trực tiếp dữ liệu ở môi trường dùng chung.
  Đề xuất phải
  nêu endpoint, phương thức, dữ liệu vào/ra và mã trạng thái bị ảnh hưởng nếu đổi
  API, hoặc bảng, ràng buộc và dữ liệu bị ảnh hưởng nếu đổi cơ sở dữ liệu. Ghi rõ
  tác động tới app, thứ tự triển khai và phương án quay lui hoặc khôi phục.
- Mọi thay đổi schema đã được duyệt BẮT BUỘC đi qua migration TypeORM. Rà soát SQL,
  kiểm tra áp dụng và hoàn tác hoặc khôi phục trên PostgreSQL kiểm thử trước khi
  triển khai. Duy trì `synchronize: false` và `migrationsRun: false`.

### IV. Bảo vệ thông tin người dùng

- BẮT BUỘC kiểm tra đầu vào ở biên API và xác thực, phân quyền phía máy chủ đối
  với thao tác trên dữ liệu riêng. Với tài nguyên chuyến đi, kiểm tra quyền trên
  chính chuyến hoặc tài nguyên được yêu cầu theo vai trò và tư cách thành viên.
- BẮT BUỘC giới hạn dữ liệu thu thập và trả về theo nhu cầu của từng luồng.
  Bảo vệ số điện thoại, email, lịch trình và chi tiêu riêng tư. Tuyệt đối tránh
  ghi OTP, token phiên, token mời, mật khẩu hoặc dữ liệu định danh đầy đủ vào log
  và thông báo lỗi. Dùng dữ liệu giả lập hoặc đã ẩn danh để kiểm thử.
- BẮT BUỘC quản lý bí mật phía máy chủ theo môi trường, giữ bí mật ngoài Git và
  bản dựng app, và dùng HTTPS khi truyền dữ liệu người dùng ngoài môi trường
  phát triển cục bộ. Biến `EXPO_PUBLIC_*` chỉ chứa cấu hình công khai.

### V. Kiểm thử trước khi bàn giao

- BẮT BUỘC sau khi triển khai mã kiểm thử chức năng mới hoặc đã sửa theo tiêu chí
  chấp nhận và kiểm thử hồi quy các luồng liên quan. Bao phủ ca thành công, đầu
  vào không hợp lệ và ca bị từ chối quyền khi thay đổi có liên quan.
- BẮT BUỘC ghi lại lệnh đã chạy, môi trường, luồng đã kiểm và kết quả trong PR
  hoặc phiếu công việc. Kiểm tra bắt buộc bị lỗi hoặc chưa chạy phải được xử lý
  trước khi hợp nhất thay đổi.

## Technology and Repository Conventions

- App dùng Expo, React Native, TypeScript và Expo Router. Đặt màn hình và
  `_layout.tsx` trong `travelgo-app/src/app/`. Đặt component, hook và tiện ích
  ngoài thư mục route. Theo phiên bản SDK trong manifest và dùng `expo install`
  cho package Expo đã được duyệt. Dùng `app.json` và config plugin cho cấu hình
  native do Expo sinh. Giữ giao diện tiếng Việt, deep link `travelgo://` và địa
  chỉ API qua `EXPO_PUBLIC_API_URL`.
- Backend dùng NestJS, TypeScript ESM, TypeORM và PostgreSQL. Giữ các miền
  `users`, `places`, `itinerary-templates`, `trips`, `expenses` dưới
  `travelgo-api/src/` và cấu hình dữ liệu dùng chung trong `src/database/`.
  Import tương đối kết thúc bằng `.js`. Dùng `import.meta.dirname` khi cần đường
  dẫn thư mục module. Entity nằm trong miền tương ứng và đăng ký tại
  `src/database/entities.ts`. Nest và TypeORM CLI dùng chung `buildDatabaseOptions`.
- Theo `travelgo-api/docs/database.md`: bảng và cột dùng `snake_case` qua
  `SnakeNamingStrategy`, khoá chính dùng UUID, thời điểm dùng `timestamptz`,
  ngày dùng `date`, tiền dùng số nguyên đồng VND với `bigint` và
  `moneyTransformer`. Khai báo cột khoá ngoại `xxxId` cùng quan hệ
  `@ManyToOne`, `@JoinColumn()` và kiểu `Relation<>` theo mẫu hiện có.
- Giữ các bất biến của miền nghiệp vụ. Lịch trình dùng `dayIndex` và
  `position`. Chi tiêu, phần chia và chuyển khoản tham chiếu `trip_members`
  qua `MEMBER_MONEY_FK`, kể cả thành viên chưa có tài khoản. Khi triển khai ghi
  khoản chi, kiểm tra tổng phần chia bằng số tiền trong cùng transaction.
- Giữ phạm vi MVP trong hai tệp `AGENTS.md` và tài liệu thiết kế cơ sở dữ liệu.
  Gợi ý dùng quy tắc cố định và lịch trình mẫu do nhóm biên soạn. AI, đặt chỗ,
  đánh giá, cộng đồng và thông báo nằm ngoài phạm vi MVP hiện hành.

## Development Workflow and Verification

1. Khi lập đặc tả hoặc kế hoạch, xác định phần mã có thể dùng lại, luồng hiện
   hữu cần bảo toàn và tác động tới dependency, API, dữ liệu và quyền truy cập.
   Ghi lại sự thống nhất trước khi thực hiện các thay đổi cần phê duyệt.
2. Với thay đổi app, chạy `yarn lint` và `yarn typecheck` trong
   `travelgo-app`, rồi kiểm thử luồng bị tác động trên nền tảng liên quan.
   Kiểm tra khởi động và điều hướng nếu sửa cấu hình, route hoặc layout.
3. Với thay đổi backend, chạy `yarn lint`, `yarn build` và `yarn test` trong
   `travelgo-api`. Chạy `yarn test:e2e` với PostgreSQL kiểm thử khi thay đổi
   endpoint, khởi động ứng dụng hoặc tích hợp cơ sở dữ liệu. Dùng bộ công cụ
   Vitest hiện có, đặt unit test `*.spec.ts` cạnh mã và e2e trong `test/`.
4. Với thay đổi ảnh hưởng cả app và API, kiểm thử luồng từ app qua API với dữ
   liệu kiểm thử. Với migration được duyệt, dùng cả cơ sở dữ liệu sạch và dữ
   liệu đại diện cho phiên bản trước. Sau khi đưa thay đổi lên môi trường đích,
   kiểm tra nhanh điểm vào và luồng bị tác động bằng tài khoản kiểm thử khi cần.

## Governance

- Hiến chương áp dụng cho cả app và API. Dùng các tệp `AGENTS.md`, cấu hình và
  tài liệu miền nghiệp vụ của từng repo để thực hiện các nguyên tắc tại đây.
- Mỗi kế hoạch và PR BẮT BUỘC được rà soát theo các nguyên tắc liên quan. Khi
  duyệt PR, đối chiếu các thống nhất cần thiết, hành vi tương thích, bảo mật và
  bằng chứng kiểm thử trước khi hợp nhất.
- Sửa hiến chương bằng đề xuất ghi rõ điều khoản, lý do, tác động và cách áp dụng
  cho công việc đang thực hiện. Người phụ trách dự án phải duyệt đề xuất trước
  khi thay đổi có hiệu lực. Cập nhật phiên bản, ngày sửa và báo cáo tác động.
- Dùng SemVer cho hiến chương. Tăng MAJOR khi bỏ hoặc định nghĩa lại nguyên tắc
  theo cách không tương thích. Tăng MINOR khi thêm nguyên tắc hoặc mở rộng
  nghĩa vụ. Tăng PATCH khi làm rõ câu chữ mà giữ nguyên nghĩa vụ.

**Version**: 1.0.0 | **Ratified**: 2026-12-11 | **Last Amended**: 2026-12-11
