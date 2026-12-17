# Yêu cầu API và tích hợp

## Nguyên tắc API
- Xác thực client và kiểm tra quyền phía server cho mọi thao tác được bảo vệ.
- Có thể dùng REST/Edge Functions hoặc backend service; Tech Lead cần xác nhận stack/nhà cung cấp.
- Dùng phân trang, lọc, kiểm tra dữ liệu, rate limit và idempotency key cho tiền/booking.
- Chuẩn hóa lỗi nhà cung cấp; không làm lộ secret.
- Webhook cần xác minh chữ ký, loại sự kiện trùng và đối soát trạng thái.

## Danh mục API theo miền (minh họa, chưa phải route cuối)
| Miền | Thao tác | Tóm tắt đầu vào/đầu ra | Giai đoạn |
|---|---|---|---|
| Auth/Profile | đăng ký/đăng nhập/hồ sơ | danh tính/hồ sơ/tùy chọn | MVP |
| Trips | tạo/liệt kê/lấy/cập nhật/lưu trữ | chuyến và thành viên | MVP |
| Members | mời/chấp nhận/thu hồi/đổi vai trò | lời mời và trạng thái thành viên | MVP |
| Places | tìm kiếm/chi tiết/yêu thích | truy vấn, bộ lọc, nguồn dữ liệu | MVP |
| Itinerary | ngày/mục CRUD/sắp xếp | chuyến/ngày/mục | MVP |
| Polls | tạo/lựa chọn/bình chọn/đóng/kết quả | trạng thái poll và phiếu | MVP |
| Funds | tạo/quỹ thành viên/đóng góp/chi phí | sổ quỹ | MVP |
| Split | tính/lưu phần chia/quyết toán | người tham gia, phần chia, số dư | MVP |
| AI | tạo bản nháp/hội thoại | ràng buộc, bản nháp cấu trúc, cảnh báo | MVP/GĐ3 |
| Notifications | danh sách/đọc/tùy chọn | trạng thái thông báo | MVP |
| Accommodation | tìm lựa chọn/chi tiết nơi ở | ngày, khách, bộ lọc | GĐ2 |
| Booking | tạo/lấy/hủy/đồng bộ trạng thái | dịch vụ, thông tin khách, mã nhà cung cấp | GĐ2 |
| Payment | tạo hướng dẫn/QR/trạng thái/hoàn | số tiền, tiền tệ, trạng thái giao dịch | GĐ2/3 |
| Admin | dashboard/người dùng/nội dung/nhà cung cấp/kiểm toán | thao tác theo vai trò | GĐ2 |
| Offline | tải/đồng bộ/xử lý xung đột | phiên bản/con trỏ/delta | GĐ2 |
| Journal | CRUD/tải media | chuyến/ngày/nhật ký | GĐ2 |
| Location | bật/cập nhật/dừng/hết hạn chia sẻ | đồng ý, người xem, TTL | GĐ2 |
| Image search | tải/đối chiếu/xác nhận | token ảnh và kết quả tiềm năng | GĐ2 |

## Ví dụ dạng endpoint (phụ thuộc kiến trúc)
- POST /trips; GET /trips; GET /trips/{tripId}
- POST /trips/{tripId}/members/invitations
- GET /places?query=&category=&lat=&lng=&radius=
- POST /trips/{tripId}/itinerary/items
- POST /trips/{tripId}/polls; POST /polls/{pollId}/votes
- POST /trips/{tripId}/funds; POST /funds/{fundId}/contributions
- POST /funds/{fundId}/expenses; POST /expenses/{expenseId}/shares
- POST /ai/itinerary-drafts
- GET /accommodations/offers?destination=&checkIn=&checkOut=&guests=
- POST /bookings; GET /bookings/{bookingId}; POST /bookings/{bookingId}/cancel
- POST /payments/instructions; GET /payments/{transactionId}
- POST /webhooks/{provider} (chỉ server-to-server)
- GET /admin/dashboard; CRUD /admin/places, /admin/users, /admin/providers
- POST /trips/{tripId}/offline-package; POST /sync
- POST /location-shares; POST /location-shares/{id}/stop
- POST /image-search-jobs

## Các tích hợp có thể xem xét (chưa chọn nhà cung cấp)
| Tích hợp | Mục đích | Điểm cần kiểm tra |
|---|---|---|
| Maps/Places | bản đồ, geocoding, địa điểm, tuyến | giấy phép, quota, chi phí, độ mới |
| Accommodation/OTA | lựa chọn và đặt chỗ | hợp đồng, tồn chỗ, hủy, callback, affiliate |
| Nhà cung cấp thanh toán/ngân hàng | QR, thanh toán, hoàn tiền | đăng ký merchant, chữ ký, đối soát, pháp lý |
| Nhà cung cấp AI | lịch trình/hội thoại/hiểu ảnh | riêng tư, chi phí, độ trễ, an toàn, schema đầu ra |
| Push/email | thông báo/lời mời | đồng ý, khả năng gửi, quota |
| Object storage | media nhật ký/ảnh/ngoại tuyến | phân quyền, lưu giữ, chi phí CDN |

## Bảo mật và độ tin cậy
- Service role/secret nhà cung cấp chỉ ở server.
- RLS và kiểm tra vai trò trên mọi bản ghi.
- Webhook xác minh chữ ký + idempotency + chống phát lại.
- Booking/payment chưa rõ trạng thái phải đối soát trước khi thử lại.
- Kiểm toán thay đổi tài chính/Admin.
- Khả năng quan sát: request ID, độ trễ/lỗi provider, trạng thái job; che PII.
- Xác định timeout/thử lại/backoff/circuit breaker theo từng provider.
- Route/hợp đồng API cụ thể được tài liệu hóa sau khi chọn nhà cung cấp.
