# UC-10 – Quyết toán

- **Tác nhân chính:** Người tổ chức; Thành viên xem tổng quan được phép
- **Mục tiêu:** Rà soát số dư ròng và kết thúc tài chính chuyến đi minh bạch
- **Trạng thái:** Đề xuất; chính sách TBD
- **Liên quan:** FR-14, FR-15, US-14

## Điều kiện trước
Sổ giao dịch tồn tại; trạng thái và phần phân bổ đã có; tác nhân có quyền truy cập.

## Điểm kích hoạt
Người tổ chức chọn Chuẩn bị quyết toán.

## Kịch bản thành công chính
1. Hệ thống lấy các khoản đóng góp, chi phí, phân bổ và điều chỉnh đã xác nhận.
2. Hệ thống kiểm tra tính đầy đủ và nhất quán.
3. Hệ thống tính số tiền đã trả, phần chịu chi và số dư ròng.
4. Hệ thống hiển thị bản nháp quyết toán và tách các khoản đang chờ.
5. Người tổ chức và thành viên được phép rà soát.
6. Nếu có chính sách được duyệt, khoản hoàn/thu/điều chỉnh được ghi cùng bằng chứng.
7. Người tổ chức đánh dấu hoàn tất rà soát tài chính hoặc đóng quỹ.

## Luồng thay thế / ngoại lệ
- Thiếu bản ghi hoặc tổng chia sai → quay lại bước điều chỉnh.
- Giao dịch đang chờ → loại khỏi tổng xác nhận và đánh dấu.
- Chưa có chính sách dư/thiếu được duyệt → hiển thị khoản chưa giải quyết; không tự động hoàn/thu.
- Trạng thái thanh toán chưa rõ → đối soát trước khi thử lại.
- Có tranh chấp → đánh dấu để xử lý theo chính sách.

## Điều kiện sau
Báo cáo đã rà soát và nhật ký kiểm toán được lưu. Bản báo cáo tự nó không chứng minh tiền đã chuyển.

## Câu hỏi mở
Hoàn tiền, dư/thiếu, kênh thanh toán, xử lý tranh chấp và làm tròn cần PO phê duyệt.
