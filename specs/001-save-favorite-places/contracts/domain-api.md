# Hợp đồng FE–BE đề xuất

Đợt đầu có API nghiệp vụ thật cho các nhóm dưới đây. Tên đường dẫn, payload cụ thể, quyền chi tiết, phiên bản và mã lỗi cần được duyệt trước khi thêm vào API. Giữ GET / hiện có. Dùng dữ liệu giả lập ở **môi trường kiểm thử**, qua đường ghi/đọc thật. OTP và thanh toán trong giao diện phát hành dùng trạng thái minh họa.

| Năng lực | HTTP đề xuất | Dữ liệu và kiểm soát |
| --- | --- | --- |
| **Phiên tài khoản thử nghiệm** | `POST /test-auth/login`, `POST /test-auth/logout`. **Đã duyệt** tại T029/T034. | Chỉ backend kiểm thử cung cấp các thao tác này. Đăng nhập chỉ xác minh tài khoản cấp sẵn và cấp phiên kiểm thử. Đăng xuất thu hồi phiên. Các API riêng tư kiểm tra phiên và quyền trên từng tài nguyên. Môi trường phát hành không mở các route này và không chấp nhận phiên kiểm thử. |
| Hồ sơ | `GET /me`, `PATCH /me`. **Đã duyệt** theo T034. | Đọc `{id,displayName,avatarUrl}` và chỉ sửa `{displayName}` của chủ phiên thử nghiệm. |
| Khám phá | `GET /destinations`, `GET /places`, `GET /places/:placeId`. **Đã duyệt** theo T034 và T031. | Đọc công khai dữ liệu do team quản lý trong các bảng danh mục hiện có. Giữ UUID khi chỉnh sửa; không có CRUD công khai. Seed hư cấu chỉ dùng trong PostgreSQL kiểm thử tách biệt. |
| Chuyến và mời | `GET /trips`, `GET /trips/:tripId`, `POST /trips/:tripId/invites`, `DELETE /trips/:tripId/invites/:inviteId`, `POST /invites/accept`. **Đã duyệt** theo T034. | Kiểm tra tư cách thành viên và quyền thao tác. Link hết hạn/thu hồi bị từ chối. Gia nhập lặp không tạo thêm thành viên. Giữ luồng khách khi không thao tác dữ liệu riêng. |
| Lịch trình và góp ý | GET/POST /trips/:tripId/itinerary, PATCH /trips/:tripId/itinerary/:itemId. **Đã duyệt phần cơ sở và FE-08**. | ID chuyến, ngày, vị trí, placeId, giờ, dự trù, ghi chú. Kiểm tra mục thuộc chuyến và ngày trong khoảng hợp lệ. Xem thêm phần hợp đồng đã duyệt cho #4, #5, #6 và #8. |
| Dự trù và sổ chi | GET /trips/:tripId/budget, GET/POST /trips/:tripId/expenses, PATCH /trips/:tripId/expenses/:expenseId. **Đã duyệt**. | Người trả, ngày, tiền VND, danh mục, thành viên và phần chia. Kiểm tra cùng chuyến và tổng khớp, ghi nguyên tử và đọc lại số dư. Khoản dự trù và thực chi có nguồn rõ ràng để tránh tính hai lần. |
| Hành lý | GET/POST /trips/:tripId/packing-items, PATCH /trips/:tripId/packing-items/:itemId. **Đã duyệt**. | Tên, người mang nếu có, trạng thái chuẩn bị. Kiểm tra người mang thuộc chuyến và quyền đọc/sửa. |
| Yêu thích | [Hợp đồng cục bộ](favorites.md) | Không yêu cầu đăng nhập hay API ghi danh sách. |
| Thanh toán | Không có HTTP nghiệp vụ trong đợt đầu | Không phát hành QR thanh toán, thực thi chuyển tiền, xác nhận ngân hàng, tự đối soát, webhook hoặc phát hành biên lai. Chỉ bổ sung đường ghi đã trả thủ công nếu được duyệt riêng. |

## Kỳ vọng dùng chung

- OTP minh họa chỉ chạy ở giao diện. Đợt đầu hoãn gửi SMS, xác minh OTP, đăng ký công khai và khôi phục tài khoản thật. Thông tin đăng nhập thử nghiệm được cấp riêng cho người kiểm thử và không đưa vào mã nguồn, bản dựng hoặc log. Yêu thích lưu cục bộ và không yêu cầu phiên.

- Xác thực và phân quyền ở máy chủ. Kiểm tra quyền với ID tài nguyên thật, cả khi client sửa route hoặc payload. Kiểm tra thành viên thuộc đúng chuyến trên các dữ liệu liên quan.
- Quy ước HTTP đề xuất để duyệt gồm 400 cho đầu vào sai, 401 khi thiếu hoặc hết phiên, 403 khi thiếu quyền, 404 khi tài nguyên vắng hoặc cần che sự tồn tại, 409 cho xung đột nghiệp vụ. UI phản hồi tiếng Việt và giữ dữ liệu trước đó khi ghi thất bại.
- Tạo hoặc sửa khoản chi và phần chia trong transaction. Tránh ghi trùng khi gửi lại bằng cơ chế được duyệt; khi không rõ thao tác đã thành công, đọc lại nguồn trước khi cho thử lại.
- Ghi log có mã tương quan, giới hạn payload và không ghi mật khẩu, OTP, token mời hoặc dữ liệu riêng không cần thiết. Mọi thay đổi API và migration cần phê duyệt theo [hiến chương](../../../.specify/memory/constitution.md).

## Quyết định đã duyệt theo miền

### Phiên tài khoản thử nghiệm

- Người dùng duyệt nguyên tắc phiên và hợp đồng T037 trong phiên triển khai. `POST /test-auth/login` nhận `{email,password}` và trả `200 {accessToken,expiresAt}`. `POST /test-auth/logout` dùng Bearer, trả 204 sau khi thu hồi phiên. Trả 400 cho dữ liệu sai, 401 cho thông tin hoặc phiên không hợp lệ và 429 khi vượt giới hạn thử đăng nhập.
- Backend chỉ mở khi `NODE_ENV=test` và `TRAVELGO_TEST_AUTH_ENABLED=true`. Danh sách cấp sẵn trỏ tới UUID người dùng đã tồn tại trong PostgreSQL kiểm thử. Cấu hình bí mật trên server giữ `userId`, email, salt và băm scrypt. Cấp thông tin đăng nhập qua kênh riêng. Phiên ngẫu nhiên có hạn 8 giờ và chỉ sống trong tiến trình backend. Đăng xuất hay khởi động lại backend làm mất hiệu lực. FE giữ phiên trong bộ nhớ của bản kiểm thử. Chỉ tiếp tục điều hướng nội bộ sau đăng nhập.
- Gói này giữ schema, seed và `GET /` hiện có. Triển khai backend kiểm thử trước, sau đó bật cấu hình kiểm thử của app. Quay lui bằng tắt cờ thử nghiệm ở hai phía, xóa cấu hình cấp sẵn và khởi động lại backend. Luồng OTP vẫn minh họa, Khám phá và Yêu thích mở cho khách.

### Hồ sơ

- Người dùng duyệt hợp đồng `GET /me` và `PATCH /me` trong phiên triển khai. Cả hai trả `200 {id,displayName,avatarUrl}` và lấy người dùng từ phiên thử nghiệm. PATCH nhận đúng `{displayName}`, cắt khoảng trắng đầu cuối và áp dụng giới hạn 100 ký tự của entity. Trả 400 khi tên hoặc payload không hợp lệ, 401 khi phiên vô hiệu và 404 khi hồ sơ không còn.
- Giữ schema và seed hiện có. Triển khai API trước khi bật sửa tên trên FE. Quay lui bằng gỡ hai route và lối sửa hồ sơ. Danh sách chuyến tại FE-13 theo hợp đồng Chuyến riêng.

### Dự trù FE-08

- Người dùng duyệt lưu dự trù theo người tại `ItineraryItem.estCostPerPerson` và hiển thị riêng với thực chi. Hai số liệu lấy từ lịch trình và sổ chi tương ứng. Ghi một khoản thực chi qua FE-07 không sửa dự trù và không cộng dự trù vào số dư. Đường ghi, quy tắc chia tiền và API sổ chi theo hợp đồng đã duyệt bên dưới.

### Khám phá

- `GET /destinations` trả danh sách `id`, `slug`, `name`, `region` và `province`. `GET /places` nhận `q`, `destinationId`, `kind`, `limit` và `offset` tùy chọn, trả `{items,total,limit,offset}`. Mặc định 20 mục, tối đa 100, thứ tự theo tên và ID. Mỗi mục trả ID, loại, tên, điểm đến, vị trí, giá, ảnh và giờ mở cửa có trong nguồn.
- `GET /places/:placeId` trả chi tiết công khai và dùng 404 khi ID hợp lệ không còn bản ghi. Đầu vào sai trả 400. Lỗi đọc nguồn trả 503, không được suy ra địa điểm đã biến mất. UUID không đổi khi sửa và không tái sử dụng cho địa điểm khác. Dữ liệu phát hành do team cung cấp qua các bảng danh mục hiện có. Bản nghiệm thu độc lập Yêu thích dùng cờ riêng để chọn bộ mẫu.
- **Quyết định T031** — Nguồn chuẩn của danh mục là PostgreSQL do team TravelGo quản lý qua `destinations`, `places` và `place_opening_hours`; không gọi nguồn bên thứ ba lúc chạy và không dùng dữ liệu Stitch làm nguồn nghiệp vụ. `sourceUrl` và `dataVerifiedAt` lưu dấu vết biên tập khi có.
- UUID được sinh một lần và giữ nguyên qua chỉnh sửa. Không có endpoint CRUD công khai. Xóa khỏi danh mục chỉ là thao tác quản trị có kiểm soát ngoài API đợt đầu: xóa `places` làm giờ mở cửa bị cascade và các tham chiếu lịch trình cho phép `place_id` thành `NULL` theo migration hiện có; không tái sử dụng UUID. Xóa `destinations` vẫn bị ràng buộc `RESTRICT` nếu còn địa điểm/lịch trình tham chiếu.
- Bộ lọc giữ đúng hợp đồng hiện có: `q` (tối đa 120 ký tự, tìm tên địa điểm/điểm đến), `destinationId` (UUID), `kind` (`attraction|restaurant|cafe|lodging|other`), `limit` (mặc định 20, 1–100) và `offset` (mặc định 0, không âm). Kết quả sắp xếp `name ASC, id ASC`; không bổ sung bộ lọc mới trong đợt này.
- Seed kiểm thử dùng fixture hư cấu, UUID sinh cho từng phiên e2e và dọn sau test; dữ liệu thủ công tích hợp phải nằm trong PostgreSQL kiểm thử tách biệt. Không có seed tự động cho bản phát hành trong đợt đầu; dữ liệu phát hành được nạp qua quy trình quản trị PostgreSQL riêng, không nằm trong migration ứng dụng và không tự nạp vào môi trường dùng chung.
- Giữ schema và `GET /`. Triển khai API trước FE. Quay lui bằng gỡ module mới và dùng phiên bản FE trước.

### Chuyến và lời mời

| Thao tác | Đầu vào và kết quả đề xuất |
| --- | --- |
| `GET /trips` | 200 danh sách chuyến mà người gọi đang là thành viên. Mỗi mục gồm `id`, `title`, `startDate`, `daysCount`, `destinationId`, `budgetPerPerson`, `status` và `membershipRole`. |
| `GET /trips/:tripId` | 200 dữ liệu chuyến tương tự danh sách, thêm `members` gồm `id`, `displayName`, `role` và `joined`, cùng `currentMemberId` là UUID dòng thành viên của chính người gọi trong chuyến. Thành viên đang hoạt động được xem, không trả UUID tài khoản hoặc thông tin liên hệ của người khác. |
| `POST /trips/:tripId/invites` | Chủ chuyến gửi `{targetMemberId?}` và nhận `201 {id,token,expiresAt}`. Link chung dùng nhiều lần trong 24 giờ. Link đích chỉ để nhận dòng thành viên thêm sẵn thuộc chuyến. |
| `DELETE /trips/:tripId/invites/:inviteId` | Chủ chuyến thu hồi bằng `revokedAt`, trả 204 cho link thuộc đúng chuyến, kể cả khi đã thu hồi. |
| `POST /invites/accept` | Người có phiên gửi `{token}` và nhận `200 {tripId,memberId}`. Gia nhập hợp lệ xử lý trong một giao dịch. Link chung thêm thành viên mới nếu cần. Link đích gắn tài khoản vào dòng thành viên đã được chọn, giữ ID và lịch sử liên quan. |

- Dùng 400 cho payload hoặc ID sai, 401 cho phiên thiếu/vô hiệu, 403 cho thao tác ngoài vai trò hoặc thành viên đã bị loại, 404 khi không thấy tài nguyên được phép hoặc không thấy link, 409 khi link đích đã gắn tài khoản khác hay thành viên đã có dòng khác, 410 khi link hết hạn/thu hồi. Mở lại cùng link hợp lệ bằng cùng tài khoản trả cùng kết quả. Chuyến đã hủy không nhận thành viên mới.
- Lưu bản băm token trong `trip_invites.token`. Token gửi đi mang mã ngẫu nhiên và đích nếu có, cùng nằm trong bản băm được đối chiếu. Cách này tái sử dụng bảng hiện có. Điểm vào link dùng FE-05 với tham số lời mời, tạm giữ trong bộ nhớ khi chuyển qua FE-01 và kiểm tra lại tại server trước khi gia nhập. Không mở màn riêng ngoài danh mục.
- Người dùng duyệt hợp đồng và đường ghi này trong phiên triển khai. Dùng dữ liệu hư cấu trên PostgreSQL kiểm thử riêng. Giữ GET `/`, schema và dữ liệu phát hành. Triển khai endpoint trước phần điều hướng. Quay lui bằng tắt route/điểm vào mới, thu hồi link tạo trong đợt kiểm thử và giữ các dòng thành viên đã ghi để bảo toàn tham chiếu.
- Người dùng duyệt bổ sung `currentMemberId` ngày 2026-12-11 để FE-11 đối chiếu `assigneeMemberId` theo UUID. Thay đổi chỉ bổ sung trường vào phản hồi 200 của chi tiết chuyến, giữ đầu vào, mã lỗi, quyền và schema. Cập nhật backend trước app. App cũ bỏ qua trường mới. Khi app mới đọc từ backend cũ, thành viên thường vẫn xem được nhưng nút đánh dấu chỉ hiện khi xác định được người được giao. Khi quay lui, có thể bỏ trường bổ sung mà không cần phục hồi dữ liệu.

## Hợp đồng Lịch trình cơ sở, Hành lý và Sổ chi đã duyệt

| Gói | Endpoint, dữ liệu và quyền đề xuất |
| --- | --- |
| Lịch trình cơ sở và FE-08 | `GET /trips/:tripId/itinerary` cho thành viên đang hoạt động, trả `id`, `dayIndex`, `position`, `placeId`, `title`, `startTime`, `durationMinutes`, `estCostPerPerson` và `note`. Chủ chuyến ghi trên chuyến đang lập kế hoạch. `POST` cùng đường dẫn nhận `{dayIndex,placeId}` và tự lấy tên, xếp cuối ngày, trả 201. `PATCH /trips/:tripId/itinerary/:itemId` nhận một hoặc nhiều trường `{dayIndex,position,startTime,durationMinutes,estCostPerPerson,note}` và trả 200 mục đã cập nhật. Các điểm vào mở rộng được ghi theo từng story ở mục sau. |
| Hành lý | `GET /trips/:tripId/packing-items` cho thành viên đang hoạt động, trả `id`, `title`, `assigneeMemberId`, `isPacked`, `position`. `POST` cùng đường dẫn nhận `{title,assigneeMemberId?}` và trả 201. `PATCH /trips/:tripId/packing-items/:itemId` nhận các trường cần đổi và trả 200. Chủ chuyến có quyền tạo và sửa, thành viên được đổi `isPacked` của đồ được giao cho mình. Chuyến đã hủy chỉ xem. Dùng các trường hiện có, hoãn số lượng và đơn vị. |
| Sổ chi, phần chia và số dư | `GET /trips/:tripId/expenses` trả khoản chi và phần chia, `GET /trips/:tripId/budget` trả `{budgetPerPerson,estimatedPerPerson,spentTotal,balances}` từ dữ liệu hợp lệ. Thành viên đang hoạt động đọc. Chủ chuyến hoặc thành viên ghi khoản chi cho chính mình, chủ chuyến hoặc người tạo sửa, chuyến đã hủy chỉ xem. `POST /trips/:tripId/expenses` nhận `{id,title,amount,paidByMemberId,memberIds,splitMethod,shares?,category?,spentAt?,note?}` trả 201. `PATCH /trips/:tripId/expenses/:expenseId` nhận cùng dữ liệu nghiệp vụ trừ `id` và trả 200. Hai thao tác trả khoản chi kèm phần chia. `id` là UUID do client cấp để gửi lại cùng dữ liệu an toàn. Chia đều chia phần dư 1 đồng theo thứ tự UUID thành viên. Chia chính xác kiểm tổng và yêu cầu toàn bộ thành viên cùng chuyến. Dự trù theo người đứng riêng; sổ chi trả số dư thật, hoãn đường ghi khoản trả. |

Phản hồi lỗi dùng 400 cho đầu vào và quy tắc dữ liệu sai, 401 khi phiên vô hiệu, 403 khi thiếu quyền hoặc chuyến không chấp nhận ghi, 404 khi mục không tồn tại hoặc bên gọi không được xem chuyến, 409 khi gửi lại UUID khoản chi với dữ liệu khác. Các gói dùng schema hiện có. Thử với dữ liệu hư cấu trên PostgreSQL kiểm thử. Triển khai backend trước FE. Quay lui bằng gỡ route mới và dùng lại FE trước đó, giữ các bản ghi nghiệp vụ đã lưu để tránh mất dữ liệu.

## Hợp đồng đã duyệt cho #4, #5, #6 và #8

Người dùng duyệt ba nhóm quyết định về mẫu và sao chép, góp ý từng điểm và cảnh báo dịp lễ trong phiên triển khai. Dùng lại các màn FE-05/06/08 và schema hiện có.

| Story | Điểm vào, HTTP và dữ liệu đề xuất |
| --- | --- |
| #4 — Lịch trình mẫu | Trong FE-05, `GET /trips/:tripId/itinerary-templates` trả mẫu đã công bố khớp điểm đến và số ngày, gồm `id`, `title`, `summary`, `daysCount`, `estCostPerPerson` và các mục xem trước với ngày, thứ tự, địa điểm, giờ, thời lượng, dự trù và ghi chú. `POST /trips/:tripId/itinerary/from-template` nhận `{templateId}` và trả 201 danh sách mục đã sao lại. Chỉ chủ chuyến đang lập kế hoạch với lịch trống và chưa có nguồn được áp dụng. Giữ `sourceTemplateId` và `sourceTemplateItemId`. |
| #8 — Sao chép chuyến | Nút trên chuyến nguồn ở FE-05. `POST /trips/:tripId/copy` nhận `{title,startDate?,daysCount?}` và trả `201 {id}` của chuyến mới. Chỉ chủ chuyến nguồn được sao chép. Giữ điểm đến, ngày tương đối, thứ tự, giờ, thời lượng và dự trù. Nếu chưa nhập ngày bắt đầu, chuyến mới chưa chốt ngày. Ngày rút ngắn làm mất mục bị từ chối. Tạo chuyến và dòng chủ mới trong một giao dịch. Giữ `sourceTripId` và bỏ ghi chú riêng, thành viên cũ, hành lý, góp ý, chi tiêu và số dư. |
| #5 — Góp ý từng điểm | Trong thẻ hoạt động FE-05, `GET /trips/:tripId/itinerary/:itemId/feedback` trả `{yes,no,myVote,comments}`. Mỗi bình luận trả `id`, `body`, `displayName`, `createdAt`, `editable`. `PUT .../vote` nhận `{value:1|-1|null}` và trả 204 sau đặt, đổi hoặc bỏ phiếu của chính mình. `POST .../comments` nhận `{body}` trả 201 bình luận. `PATCH .../comments/:commentId` nhận `{body}` trả 200 bình luận và `DELETE` cùng route trả 204 sau xóa mềm. Chỉ tác giả đang là thành viên được sửa/xóa. Thành viên đang hoạt động được đọc. Chuyến đang lập kế hoạch cho phép ghi, chuyến đã chốt/hủy chỉ xem. |
| #6 — Cảnh báo dịp lễ | Trong FE-06/08, `GET /trips/:tripId/holiday-advisories` trả `{hasStartDate,periods}` chỉ cho thành viên đang hoạt động. Mỗi kỳ gồm `id`, tên, ngày đầu/cuối, tỷ lệ min/max, ghi chú và nguồn. Giao khoảng tính cả ngày biên và trả từng dịp trùng. Chỉ hiện tỷ lệ khi có nguồn hợp lệ. Team cung cấp bảng dịp lễ theo năm. Mức tăng dùng để tham khảo, không sửa dự trù hoặc số dư. |

Dùng 400 cho đầu vào sai, 401 khi thiếu phiên, 403 khi thiếu vai trò hoặc trạng thái chỉ xem, 404 cho nguồn hay mục ngoài quyền đọc, 409 khi áp dụng mẫu lên lịch đã có hoặc ngày sao chép không đủ. Dùng bảng đang có và điểm vào trong FE-05/06/08. Kiểm tra với dữ liệu hư cấu trên PostgreSQL kiểm thử. Triển khai HTTP trước giao diện. Quay lui bằng gỡ endpoint và điểm vào mới, giữ nguyên các bản ghi nghiệp vụ đã tạo.
