# Quản lý quỹ nhóm và quyết toán

## Định hướng đã chọn
- Nhóm thường góp vào quỹ chung trước chuyến đi.
- Chỉ Người tổ chức quản lý quỹ.
- Chi phí chung mặc định chia đều.
- Tích hợp thanh toán thực tế mong muốn ở giai đoạn tương lai.

## Vai trò
Người tổ chức: tạo quỹ, xác định thành viên/nghĩa vụ, ghi góp/chi, rà soát quyết toán.
Thành viên: xem nghĩa vụ/trạng thái cá nhân, đóng góp, xem số dư và quyết toán được phép.
Admin: hỗ trợ vận hành với quyền giới hạn và kiểm toán; không quản lý quỹ thường xuyên.

## Luồng chính
1. Người tổ chức tạo một quỹ đang hoạt động cho chuyến, đặt tiền tệ, mục tiêu/quy tắc góp và hạn góp.
2. Hệ thống tạo nghĩa vụ cho thành viên đủ điều kiện được xác định rõ.
3. MVP ghi góp thủ công; trạng thái chờ cho tới khi xác minh.
4. Người tổ chức ghi chi chung kèm người trả, loại chi, ngày và người tham gia.
5. Hệ thống tính phần chia đều/tùy chỉnh và số dư ròng.
6. Người tổ chức rà soát tổng quan quỹ và báo cáo quyết toán.
7. Đóng quỹ/quyết toán theo chính sách dư/thiếu được PO duyệt.

## Mô hình tính
- Số dư tiền quỹ = đóng góp xác nhận − chi quỹ xác nhận − hoàn/rút xác nhận + điều chỉnh xác nhận.
- Số dư ròng thành viên = khoản đã thanh toán xác nhận − phần chi chung được phân bổ +/− điều chỉnh đã duyệt.
- Số dư ròng dương nghĩa là đã trả nhiều hơn phần chịu; âm nghĩa là còn nợ. UI phải diễn đạt rõ.
- Chia đều: chia khoản cho các thành viên được chọn; phần dư do làm tròn được phân bổ theo quy tắc xác định (TBD).

## User Story
- Người tổ chức tạo quỹ và phân nghĩa vụ góp.
- Người tổ chức ghi góp đủ/một phần và bằng chứng/mã tham chiếu.
- Thành viên xem trạng thái đến hạn/đã góp/một phần/chờ.
- Người tổ chức ghi khoản chi và chọn người tham gia.
- Hệ thống chia đều hoặc theo phần tùy chỉnh.
- Thành viên xem số dư cá nhân và quyết toán.
- Người tổ chức đóng quỹ sau khi xử lý bản ghi tồn.

## Tiêu chí chấp nhận
- Baseline chỉ Người tổ chức tạo/cập nhật/đóng quỹ.
- Thành viên xem thông tin được phép, không sửa ledger.
- Khoản góp đang chờ không tính vào số dư xác nhận.
- Tổng phần chia khoản chi bằng đúng số tiền chi.
- Mọi sửa đổi tạo đảo/điều chỉnh và audit log.
- Báo cáo đối soát tổng góp, chi, tiền còn lại và số dư ròng thành viên.
- Cảnh báo/chặn đóng quỹ khi còn giao dịch chờ chưa giải quyết.

## Quyết định PO còn mở
Người tổ chức có góp không? Thành viên vào/rời sau khi tạo quỹ? Trẻ em/đi một phần? Đổi mức góp sau khi trả? Thu thêm? Tiền dư trả đều hay theo tỷ lệ góp? Xử lý thiếu? Ai giữ tiền và chứng minh? Có mở lại quỹ không? Đa tiền tệ?
