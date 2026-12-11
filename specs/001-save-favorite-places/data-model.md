# Data Model — Lưu địa điểm yêu thích

| Thực thể | Trường | Ràng buộc |
| --- | --- | --- |
| Địa điểm mẫu | placeId, displayName | ID duy nhất, ổn định qua các bản phát hành. Hai địa điểm có thể trùng tên. ID cũ không tái sử dụng cho địa điểm khác. |
| Mục yêu thích | placeId, lastKnownName, savedOrder | Một dòng mỗi ID. Tên khác rỗng và là văn bản thường. savedOrder là số nguyên tăng trong giao dịch. |
| Metadata kho | schemaVersion, nextOrder | Nâng version có chủ đích, giữ mục cũ. Cập nhật bộ đếm trong cùng giao dịch thêm mục mới. |

Native lưu trong sandbox của app bằng SQLite. Web lưu IndexedDB theo origin và hồ sơ. Không tạo FK tới catalogue vì bản ghi phải tồn tại cả khi địa điểm biến mất. Trạng thái khả dụng được suy ra khi đối chiếu catalogue đọc thành công. Khi tên hiện hành thay đổi, hiển thị tên mới và cập nhật snapshot tên theo nhịp xử lý phù hợp khi có mạng, không đổi thứ tự, không tạo mục mới. Khi thiếu ID, hiển thị lastKnownName.

## Thao tác và tính toàn vẹn

- **Đọc** — Khởi tạo từ kho, sắp giảm dần theo savedOrder, kết hợp catalogue. Đọc thất bại không thay snapshot thành công gần nhất bằng danh sách rỗng.
- **Lưu** — Xác thực ID trong catalogue thành công và trạng thái mạng trước khi ghi. Trong cùng giao dịch, kiểm tra tồn tại, cấp savedOrder và thêm dòng. Lưu lặp không thay đổi thứ tự. UI chỉ xác nhận sau commit.
- **Bỏ lưu** — Xoá theo placeId, kể cả khi vắng trong catalogue. Xoá mục đã vắng không có tác dụng phụ. Lưu lại sau khi xoá được nhận thứ tự mới.
- **Ghi đồng thời** — SQLite dùng giao dịch ghi độc quyền với tham số SQL. IndexedDB đưa bảng mục và metadata vào cùng giao dịch readwrite. Hai thay đổi khác ID phải được giữ. Các lệnh đối nghịch cùng ID phản ánh thứ tự commit.
- **Mất mạng/hỏng kho** — Đọc nếu kho khả dụng. Thao tác người dùng bị chặn khi offline hoặc chưa biết kết nối. Lỗi giao dịch không thay dữ liệu, không tự xoá hay tự đồng bộ. Không ghi PII, token, nội dung chuyến hoặc lịch sử hoạt động vào kho yêu thích.

## Dữ liệu nghiệp vụ trên backend

| Nhóm | Entity và trường dùng lại | Ràng buộc và điểm chờ |
| --- | --- | --- |
| Tài khoản | users với định danh, hiển thị, liên hệ và vai trò hiện có | Phiên/challenge và trường hồ sơ bổ sung cần duyệt theo phương thức xác thực và quyền riêng tư. Trường ngân hàng nằm ngoài kế hoạch chạy thật. |
| Danh mục | destinations, places, place_opening_hours và holiday_periods nếu có ca cảnh báo | ID địa điểm ổn định. Dữ liệu nguồn và bộ lọc được duyệt. Lỗi truy cập không hàm ý địa điểm biến mất. |
| Chuyến đi và lời mời | trips, trip_members, trip_invites | Quyền theo tài nguyên, thành viên cùng chuyến, token không lộ log, hết hạn/thu hồi không cấp quyền, gia nhập lặp không sinh bản ghi. |
| Lịch trình | itinerary_items, itinerary_templates, itinerary_template_items, vote/comment theo từng điểm | Ghi đúng chuyến, ngày, vị trí và nguồn. Kiểm tra ngày không vượt số ngày chuyến. Phạm vi mẫu, sao chép và dịp lễ theo điểm vào đã duyệt. |
| Dự trù | Dự trù mỗi người ở mục lịch trình, ngân sách chuyến và khoản chi hợp lệ | Đọc từ mô hình hiện có. Chốt cách chỉnh dự trù và liên kết với thực chi, tránh tính hai lần. Nếu cần trạng thái dự trù bền vững mới, duyệt schema riêng. |
| Sổ chi | expenses, expense_shares và các settlements hợp lệ đã có | VND nguyên, tổng phần chia bằng số tiền, cùng chuyến, ghi nguyên tử. Số dư suy ra từ khoản chi, phần chia và khoản trả hợp lệ chưa xoá mềm. Chưa thêm đường ghi khoản trả thủ công. |
| Hành lý | packing_items với tiêu đề, người mang, trạng thái, thứ tự | Người mang nếu có phải cùng chuyến. Các trường nhóm, số lượng/đơn vị cần chốt và duyệt nếu lưu. |

| Trường | Ràng buộc cần giữ |
| --- | --- |
| `ItineraryItem.dayIndex`, `Trip.daysCount` | Ngày của mục lịch trình phải nằm trong số ngày của chuyến chứa mục đó. |
| `Expense.amount`, `ExpenseShare.amount` | Số tiền là số nguyên VND. Khoản chi lớn hơn 0, mỗi phần chia từ 0 trở lên và tổng phần chia bằng khoản chi. Ghi khoản chi và các phần chia trong cùng giao dịch. |
| `PackingItem.assigneeMemberId` | Có thể để trống. Khi có giá trị, người mang phải là thành viên của đúng chuyến chứa vật dụng. |

## Dữ liệu thanh toán minh họa

Ca FE-09/10 và V-07 dùng QR phi giao dịch, tên hư cấu, mã minh họa và trạng thái cục bộ. V-05/V-06 có thể dùng ca riêng để kiểm giao diện khi thiếu dữ liệu tất toán hợp lệ. Không ghi dữ liệu minh họa vào PostgreSQL, sổ chi, kho Yêu thích hoặc dịch vụ thanh toán. [Thiết kế CSDL](https://github.com/devHieu04/travelgo-api/blob/5049b7d9baadb71183610bfaaeee459412fffeee/docs/database.md) · [Hợp đồng nghiệp vụ](contracts/domain-api.md)
