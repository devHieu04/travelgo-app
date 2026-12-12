# Contract — Giao diện và thao tác yêu thích

| Điểm vào | Hành vi |
| --- | --- |
| Trang gốc | Giữ nội dung chào và thêm lối vào “Địa điểm”, “Yêu thích”. |
| /places | Danh sách mẫu. Hành động lưu/bỏ lưu theo ID, có nhãn tiếng Việt đọc được và phân biệt trạng thái bằng chữ hoặc ký hiệu ngoài màu. |
| /favorites | Hiện tên, thứ tự mới nhất và thao tác bỏ lưu. Mục thiếu có nhãn “Không còn khả dụng”. Có trạng thái đang tải, danh sách rỗng, lỗi đọc và “Thử lại”. |
| Web quay lại tab | Đọc lại bản đã commit từ IndexedDB mà không reload trang. Bỏ kết quả đọc lỗi thời nếu có một lần refresh mới hơn. |

## Hợp đồng nội bộ

- **list** trả snapshot theo thứ tự hoặc lỗi đọc. Phân biệt rỗng thực sự với chưa đọc hoặc lỗi.
- **save(placeId)** và **remove(placeId)** là lệnh idempotent. Thành công chỉ sau commit, sau đó refresh snapshot. Một lỗi refresh sau commit là lỗi đọc, không được thông báo rằng giao dịch ghi đã bị rollback.
- **`refreshSavedName(placeId, displayName)`** chỉ cập nhật `lastKnownName` của mục đang tồn tại khi catalogue đã đọc thành công, tên hiện hành khác tên đã lưu và thiết bị có kết nối. Thao tác thực hiện trong một giao dịch trên SQLite hoặc IndexedDB. Giữ nguyên `savedOrder` và `nextOrder`. Nếu mục đã bị bỏ lưu trước khi giao dịch cập nhật tên chạy, thao tác không tạo lại mục. Nếu ghi thất bại, giữ tên đã lưu gần nhất. `save(placeId)` lặp vẫn giữ nguyên mục hiện có.
- **Lỗi cho UI** gồm chưa xác định/offline, địa điểm đầu vào không hợp lệ, lỗi đọc và lỗi ghi. Hiển thị tiếng Việt, dữ liệu không đổi khi lệnh ghi thất bại và cho phép người dùng thử lại. Không hiện SQL, stack trace hay dữ liệu nhạy cảm.
- **Ranh giới HTTP** — Các route trên là màn hình Expo Router. Không có REST API cho yêu thích, không gọi `GET /` để cho phép ghi, không có mã trạng thái HTTP nghiệp vụ mới. Trong luồng Yêu thích, kho cục bộ không gọi API để ghi hoặc đồng bộ danh sách. Luồng Khám phá đọc catalogue công khai từ API nghiệp vụ. Khi offline hoặc API lỗi, vẫn đọc kho cục bộ; chỉ đánh dấu địa điểm không còn khả dụng khi danh mục xác nhận.
- **Chia sẻ** — Không đưa ID yêu thích, tên snapshot hay trạng thái cá nhân vào payload, deep link chia sẻ chuyến hoặc thông tin log. Chức năng chia sẻ của các story khác có kế hoạch riêng.

Xem [mô hình dữ liệu](../data-model.md) và [ma trận kiểm thử](../quickstart.md).
