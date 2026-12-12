# Implementation Plan — Giao diện Stitch và nghiệp vụ TravelGo

**Mã feature** `001-save-favorite-places` · **Ngày** 2026-12-11 · [Đặc tả](spec.md)

## Summary

Bàn giao 14 màn hình và 7 biến thể trên Android, iOS và web. P-01/P-02 là hai bản trùng dùng để đối chiếu. OTP đăng ký/đăng nhập chỉ minh họa. Tài khoản thử nghiệm cấp sẵn dùng để nghiệm thu hồ sơ, chuyến đi, lịch trình, dự trù, ghi và chia khoản chi, tính số dư và hành lý trên backend kiểm thử. Khám phá đọc danh mục và Yêu thích dùng được khi chưa đăng nhập. FE-09, FE-10 và V-07 thể hiện thanh toán minh họa. V-05/V-06 chỉ phản ánh tất toán thật nếu sổ chi có căn cứ hợp lệ. Dữ liệu minh họa thanh toán tách khỏi sổ chi.

## Technical Context

| Hạng mục | Thiết kế |
| --- | --- |
| FE | React Native, Expo SDK 58, Expo Router, TypeScript, Node 24 và Yarn hiện có. Màn Stitch dùng primitive React Native và thành phần dùng lại theo miền. |
| BE | NestJS ESM, PostgreSQL và TypeORM, giữ nguyên GET / hiện có. Tái sử dụng entity trước khi đề xuất schema mới. Các năng lực và biên API ở mức đề xuất trong [hợp đồng nghiệp vụ](contracts/domain-api.md). |
| Truy cập | Khách vào app, khám phá và dùng Yêu thích. Khi nghiệm thu dữ liệu riêng, dùng tài khoản cấp sẵn và phiên hợp lệ do BE kiểm thử cấp. BE kiểm tra quyền trên tài nguyên. Luồng mời giữ ngữ cảnh qua đăng nhập và kiểm tra lại lời mời. OTP minh họa không tham gia cấp phiên. |
| Lưu trữ | PostgreSQL giữ dữ liệu nghiệp vụ dùng chung. SQLite native và IndexedDB web theo thiết kế Yêu thích trước đó. Kho cục bộ không gửi hoặc đồng bộ danh sách khi đăng nhập. |
| Web offline | Giữ chế độ Expo web server và cache có phiên bản cho shell Yêu thích. Cache chỉ lấy tài nguyên công khai cần để mở lại. Khôi phục danh sách từ kho cục bộ ngay cả khi danh mục API không truy cập được. |
| Kiểm tra kết nối | Phương án A cho Yêu thích. Chặn lưu/bỏ lưu khi mất mạng hoặc chưa rõ trạng thái, đọc kho bình thường. Các thao tác BE chỉ xác nhận thành công sau khi phía máy chủ chấp nhận và ghi xong. |
| Nghiệm thu | 21 màn/trạng thái trên mỗi nền tảng, 63 lượt đối chiếu. Chạy ca dữ liệu thật trên môi trường kiểm thử, kèm các ca FR-001–FR-008, SC-001–SC-004 và FE-SC-01–FE-SC-04. |

Hiện app có [Stack](../../src/app/_layout.tsx) và [trang khởi tạo](../../src/app/index.tsx). API có [AppModule](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/app.module.ts), [AppController](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/app.controller.ts) và [thiết kế CSDL](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md). Kế hoạch không xem giao diện Stitch hoặc migration khởi tạo là bằng chứng nghiệp vụ đã chạy.

## Constitution Check

| Nguyên tắc | Kiểm tra trước và sau thiết kế |
| --- | --- |
| I. Kiến trúc | Giữ hai dự án hiện hữu. Việc cài `expo-network`, `expo-sqlite` hoặc package mới phía BE/FE cần quyết định duyệt theo hiến chương. |
| II. Tái sử dụng | Dùng Expo Router, cấu hình app, cấu hình database, entity và bộ kiểm thử hiện hành. Tái sử dụng thành phần biểu mẫu, danh sách và trạng thái khi các màn có cùng hành vi. |
| III. API và dữ liệu | Thêm nghiệp vụ bằng hợp đồng mới sau khi duyệt. Giữ GET /, scheme `travelgo://` và dữ liệu cũ. Chỉ thay schema qua migration TypeORM được duyệt và rà soát. Giữ `synchronize: false`, `migrationsRun: false`. |
| IV. Bảo mật | Chặn truy cập trái quyền ở BE, giới hạn DTO, giữ bí mật phía server và dùng HTTPS ngoài phát triển cục bộ. Không ghi thông tin xác thực vào log hoặc cache. Không đưa Yêu thích vào nội dung chia sẻ. |
| V. Kiểm thử | Chạy lint/typecheck FE, lint/build/unit/e2e BE với PostgreSQL kiểm thử, và nghiệm thu cả ba nền tảng. Ghi lệnh, môi trường và kết quả trong PR. |

[Hiến chương](../../.specify/memory/constitution.md) áp dụng đầy đủ. Các mục phê duyệt dưới đây chặn triển khai phần liên quan.

## Project Structure

### Tài liệu thiết kế

- [Research](research.md) — quyết định và giới hạn.
- [Data model](data-model.md) — dữ liệu nghiệp vụ, kho Yêu thích và dữ liệu thanh toán minh họa.
- [Stitch UI](contracts/stitch-ui.md) · [Hợp đồng nghiệp vụ](contracts/domain-api.md) · [Hợp đồng Yêu thích](contracts/favorites.md).
- [Quickstart](quickstart.md) — hướng dẫn nghiệm thu.

**Ưu tiên phạm vi xác thực đợt đầu** — Với FE-01/02 và nghiệm thu tài khoản, áp dụng quyết định trong plan này và [spec](spec.md#phạm-vi-đợt-đầu-đã-duyệt). Các đoạn đăng ký/xác thực công khai trong hợp đồng và quickstart là tham chiếu cho đợt sau. Kiểm thử xác thực đợt này dùng luồng tài khoản cấp sẵn và ca OTP minh họa tách biệt.

### Đường dẫn triển khai dự kiến

| Tệp hoặc thư mục | Phạm vi |
| --- | --- |
| `travelgo-app/src/app/index.tsx`, `travelgo-app/src/app/_layout.tsx` | Shell khách, provider Yêu thích, điểm vào và chuyển tiếp xác thực cho thao tác riêng tư. |
| `travelgo-app/src/app/places/index.tsx`, `travelgo-app/src/app/places/[placeId].tsx`, `travelgo-app/src/app/favorites/index.tsx` | FE-03/04 và Yêu thích, dùng ID ổn định. |
| `travelgo-app/src/app/account/` | `sign-in.tsx`, `sign-up.tsx`, `index.tsx`, `edit.tsx` cho FE-01/02/13/14. |
| `travelgo-app/src/app/trip/` | `index.tsx`, `budget.tsx`, `expense.tsx`, `estimate.tsx`, `settlement.tsx`, `receipt.tsx`, `packing/index.tsx`, `packing/new.tsx` cho FE-05–FE-12. Biến thể dùng trạng thái màn gốc. |
| `travelgo-app/src/features/favorites/` | Kho native/web, provider, kiểm tra mạng, điều khiển trợ năng và bootstrap offline. Giữ `refreshSavedName` đã duyệt. |
| `travelgo-app/src/features/account/`, `travelgo-app/src/features/places/`, `travelgo-app/src/features/trips/`, `travelgo-app/src/features/expenses/` | Mô hình hiển thị, gọi API theo miền và xử lý lỗi. Đặt mã dùng chung ngoài thư mục route. |
| `travelgo-app/src/features/stitch-preview/`, `travelgo-app/public/favorites-sw.js` | Giữ dữ liệu minh họa riêng cho OTP và thanh toán. Worker phục vụ shell Yêu thích, dùng danh sách tài nguyên từ bản export. |
| `travelgo-api/src/auth/`, `travelgo-api/src/users/`, `travelgo-api/src/places/`, `travelgo-api/src/trips/`, `travelgo-api/src/expenses/` | Module, controller, service và kiểm thử theo miền. Auth nghiệm thu chỉ dùng tài khoản cấp sẵn trên backend kiểm thử. Các tính năng mẫu lịch trình dùng lại `travelgo-api/src/itinerary-templates/` nếu được nối vào đợt này. |
| `travelgo-api/src/database/entities.ts`, `travelgo-api/src/database/migrations/`, `travelgo-api/test/` | Đăng ký entity mới và migration khi có duyệt, kiểm thử e2e và hồi quy GET /. |

## Trình tự triển khai

1. Chốt hợp đồng cấp/huỷ phiên cho tài khoản cấp sẵn, quyền và cách tách môi trường kiểm thử. Xác minh dữ liệu seed kiểm thử và phương án migration trước khi thực hiện thay đổi schema hoặc API.
2. Dựng điều hướng khách và luồng dùng danh mục thật. Giữ kho Yêu thích độc lập với phiên. Bộ địa điểm mẫu chỉ được chọn qua cấu hình nghiệm thu Yêu thích. FE-03 và FE-04 trong bản phát hành đọc danh mục API. Khi API lỗi hoặc mất mạng, Khám phá hiển thị trạng thái phù hợp và cho thử lại, không chuyển sang bộ mẫu. Yêu thích vẫn đọc danh sách và tên đã lưu từ kho cục bộ. Lỗi danh mục không được dùng để kết luận một địa điểm không còn khả dụng.
3. Tạo tài khoản thử nghiệm cấp sẵn và phiên trên backend kiểm thử. Tách dữ liệu, thông tin đăng nhập và điểm vào khỏi môi trường phát hành. Backend kiểm thử xác minh thông tin và cấp/thu hồi phiên; cơ chế này mặc định tắt ngoài môi trường kiểm thử. FE-01/02 mô phỏng nhập, sai, hết hạn và thành công OTP mà không gửi SMS hay cấp phiên. Tích hợp hồ sơ, lời mời, lịch trình, chi tiêu và hành lý qua API có quyền thật. Thử khách, thành viên hợp lệ và người ngoài chuyến.
4. Tích hợp dự trù, ghi khoản chi, phần chia và đọc số dư. Lưu khoản chi và phần chia trong cùng transaction. Số dư tính từ bản ghi nghiệp vụ hợp lệ. Chưa đưa thao tác ghi nhận trả nợ thủ công vào đường ghi của phương án cơ sở trong khi chờ xác nhận.
5. Dựng FE-09, FE-10 và V-07 bằng trạng thái minh họa rõ ràng. Nếu dùng ca minh họa V-05/V-06, tách khỏi số liệu thật. Không gọi ngân hàng hoặc phát sinh thay đổi nghiệp vụ từ các ca này.
6. Chạy ma trận nghiệm thu trên Android/iOS/web. Xác nhận bản phát hành không mở lối đăng nhập thử nghiệm, mã OTP minh họa không cấp phiên và tài khoản thử nghiệm không truy cập dữ liệu phát hành. Trên bản web production sau lần ghép route cuối, kiểm tra mở lại offline, chỉ xem và làm mới khi trở lại tab. Đối chiếu hành vi cũ, lỗi quyền, giao dịch ghi thất bại và rollback migration được duyệt.

## Rủi ro và quyết định cần chốt

| Hạng mục | Phương án cơ sở và điều kiện tiếp tục |
| --- | --- |
| Xác thực | Hoãn chọn nhà cung cấp SMS, xác thực công khai và khôi phục tài khoản thật. Chốt cách cấp, giới hạn và thu hồi phiên kiểm thử, cách cấp thông tin đăng nhập và kiểm tra cơ chế thử nghiệm tắt ngoài môi trường kiểm thử trước khi mở nghiệm thu. |
| Quyền và danh mục | Ma trận quyền đã chốt tại T030. T031 chốt PostgreSQL team-managed làm nguồn chuẩn, UUID ổn định, bộ lọc hiện có, xóa quản trị theo FK hiện tại và không có seed tự động cho bản phát hành. Các điều khiển Stitch chưa có căn cứ vẫn xử lý theo phạm vi đã duyệt. |
| Sổ chi và thanh toán | Đọc số dư thật từ dữ liệu hiện có và dữ liệu phát sinh hợp lệ. Phương án cơ sở không mở API ghi đã trả tiền. Chỉ thêm ghi nhận thủ công sau khi team xác nhận phạm vi, quyền và ảnh hưởng tới sổ. |
| Thiết kế còn thiếu | Chức năng mẫu lịch trình, dịp lễ, chọn chuyến để sao chép và màn nhận lời mời cần đối chiếu mục đã ghi trong spec. Nếu cần điểm vào ngoài danh mục, duyệt trước khi mở rộng. |
| Khác biệt Stitch và schema | Tái sử dụng trường đã có. Trình bày đề xuất thay đổi cho dự trù, hồ sơ, hành lý hoặc chế độ chia mới nếu cần dữ liệu bền vững mà schema chưa hỗ trợ. |
| Web và dữ liệu cũ | Dùng cache cùng origin có version, không cache API phiên/dữ liệu riêng. Kiểm tra cache sẵn sàng trước lần lưu web đầu tiên và khôi phục đúng qua bản mới, đồng thời giữ schema cục bộ và ID ổn định. |

## Complexity Tracking

Không cần ngoại lệ hiến chương. Các đề xuất API, migration và dependency cần được duyệt trước khi triển khai. Hợp đồng phiên kiểm thử, quyền chi tiết và ghi nhận trả nợ thủ công là các điểm chờ, được khoanh theo miền để các phần Yêu thích, duyệt UI và mô hình dùng chung vẫn có thể lập kế hoạch.
