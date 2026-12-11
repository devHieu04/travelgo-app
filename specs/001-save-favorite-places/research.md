# Research — Lưu địa điểm yêu thích

## Quyết định 1 — Backend và mạng

- **Quyết định** — Theo phương án A đã chọn, dùng tín hiệu nền tảng để cho phép ghi. Kiểm tra ngay trước lệnh ghi, chặn khi báo offline hoặc chưa xác định. Đọc cục bộ luôn đi được qua cùng giao diện kho. Không có request kiểm tra riêng tới backend hoặc bên thứ ba.
- **Lý do** — Bản đầu nghiệm thu với dữ liệu mẫu, giữ danh sách trong cùng phạm vi thiết bị và không cần tài khoản. Backend hiện chỉ có GET / và chưa cung cấp địa điểm qua API.
- **Đã cân nhắc** — Gọi health endpoint gắn nghiệp vụ yêu thích với thời gian hoạt động của BE. Đồng bộ server đòi hỏi định danh, quyền và schema chưa thuộc đặc tả.
- [Expo Network SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/network/) · [AppController](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/src/app.controller.ts) · [Đặc tả](spec.md)

## Quyết định 2 — Lưu bền vững và nhiều tab

- **Quyết định** — Expo SQLite đề xuất cho native, IndexedDB cho web. Kho web ghi theo ID trong giao dịch, cùng kho trên các tab cùng origin và hồ sơ. Khi tab trở lại visible, đọc lại dữ liệu đã commit. Dùng focus/pageshow bổ sung nếu cần từ kiểm thử.
- **Lý do** — Giao dịch hỗ trợ ghi đồng thời mà không thay thế toàn bộ danh sách. Cả hai nền tảng giữ dữ liệu qua lần khởi động lại.
- **Đã cân nhắc** — Một JSON trong localStorage có nguy cơ mất thay đổi do ghi đè cả snapshot giữa các tab. Expo SQLite web dẫn đến thêm cấu hình WASM và header. Kho chỉ giữ trong bộ nhớ không đạt yêu cầu mở lại.
- [Expo SQLite SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/) · [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) · [visibilitychange](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event)

## Quyết định 3 — Mở lại web khi mất mạng

- **Quyết định** — Giữ web output hiện tại. Worker cùng origin lưu HTML app shell và các tài nguyên công khai thực tế cần thiết để render trang gốc và hai route chức năng. Chuẩn bị cache trong lượt dùng có mạng và chỉ chuyển cache sang trạng thái sẵn sàng khi các tài nguyên cần thiết đã có. Khi offline từ lần mở sau, render shell rồi đọc IndexedDB phía client.
- **Lý do** — Kho dữ liệu cục bộ tự nó không tải được HTML hay JS ở lần mở lại. Cần nghiệm thu trên HTTPS hoặc localhost với một phiên đã lưu thành công và cache đã được chuẩn bị. Trong triển khai thực tế, xác minh quá trình chuẩn bị shell trong lượt dùng có mạng đầu tiên để ca lưu rồi mở lại offline đạt được.
- **Đã cân nhắc** — Dựa vào HTTP cache ngẫu nhiên không đủ tin cậy. Thay chế độ xuất Expo hoặc thêm framework PWA vượt quá nhu cầu hiện tại.
- [Cấu hình Expo của dự án](../../app.json) · [Service workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers) · [Expo web offline](https://docs.expo.dev/guides/progressive-web-apps/)

## Quyết định 4 — Tách sổ chi thật khỏi thanh toán minh họa

- **Quyết định** — Dùng module BE và PostgreSQL hiện có cho hồ sơ, danh mục, chuyến đi, lịch trình, chi tiêu và hành lý. Tính số dư từ sổ chi thật. Giữ FE-09/10 và V-07 trong lớp hiển thị minh họa; V-05/06 đọc tình trạng sổ chi hoặc dùng ca minh họa tách biệt.
- **Lý do** — Trạng thái trình bày không đủ để xác nhận giao dịch. Schema có thể đọc các khoản chuyển đã được ghi nhận hợp lệ. Đường ghi thủ công là quyết định riêng đang chờ team.
- **Đã cân nhắc** — Chạy demo cho toàn bộ màn không còn đáp ứng phạm vi. Nối QR, ngân hàng hoặc webhook sẽ kích hoạt nghiệp vụ đang hoãn.
- [Đặc tả](spec.md) · [Thiết kế cơ sở dữ liệu](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md)

## Quyết định 5 — Điều hướng khách và xác thực theo tài nguyên

- **Quyết định** — Giữ Expo Router và shell khách. Yêu cầu phiên ở thao tác dữ liệu riêng, giữ ngữ cảnh điều hướng và kiểm tra quyền ở BE. Đặt giao diện xác thực sau hợp đồng độc lập với phương thức xác thực.
- **Lý do** — Yêu thích vẫn cục bộ. Nguồn backend mô tả OTP, Stitch mô tả các điều khiển email/mật khẩu và đăng nhập xã hội. Cần duyệt phương thức và phục hồi tài khoản trước khi chốt payload, nhà cung cấp và schema phiên.
- **Đã cân nhắc** — Bắt đăng nhập ở route gốc làm mất luồng khách đã chốt. Chọn mặc định nhiều nhà cung cấp tạo thêm nghĩa vụ xác thực và mở rộng phạm vi tích hợp.
- [Đặc tả](spec.md) · [Điều hướng hiện có](../../src/app/_layout.tsx)

## Quyết định 6 — Kho Yêu thích và danh mục thật

- **Quyết định** — Giữ SQLite/IndexedDB, các ca mẫu của Yêu thích và `refreshSavedName`. App phát hành dùng ID từ danh mục thật. Với mục lưu, đọc tên snapshot khi mất mạng; chỉ đánh dấu không khả dụng khi danh mục xác nhận vắng mặt. Dùng bộ mẫu trong nghiệm thu độc lập và ID riêng cho dữ liệu kiểm thử.
- **Lý do** — Lỗi danh mục không làm mất mục đã lưu. Giữ tên và thứ tự qua cập nhật như hợp đồng đã duyệt.
- **Đã cân nhắc** — Đồng bộ theo tài khoản hoặc dùng lỗi fetch như kết quả vắng mặt đều không phù hợp với yêu cầu.
- [Hợp đồng Yêu thích](contracts/favorites.md) · [Mô hình dữ liệu](data-model.md)
