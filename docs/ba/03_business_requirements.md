# Yêu cầu nghiệp vụ (BRD)

## Mục tiêu nghiệp vụ
- BR-01: Tạo và quản lý kế hoạch chuyến du lịch nội địa.
- BR-02: Tập trung lịch trình theo ngày và thông tin chuyến.
- BR-03: Chia sẻ kế hoạch với thành viên được mời.
- BR-04: Theo dõi ngân sách dự kiến và chi phí đã ghi nhận.
- BR-05: Hỗ trợ tạo bản nháp lịch trình nhanh hơn nếu AI khả thi.

## Nhu cầu và cơ hội
| ID | Nhu cầu giả định | Cơ hội | Bằng chứng | Trạng thái |
|---|---|---|---|---|
| BN-01 | Gom lịch trình/ngân sách | Công cụ lập kế hoạch chuyến | Nghiên cứu thứ cấp; cần phỏng vấn | Giả định |
| BN-02 | Cùng nhóm xem/chỉnh kế hoạch | Cộng tác | Chưa phỏng vấn người dùng TravelGo | Giả định |
| BN-03 | Tìm địa điểm | Khám phá địa điểm | Cần chọn nhà cung cấp | Giả định |
| BN-04 | Theo dõi chi phí | Theo dõi khoản chi | Cần hỏi quy trình thực tế | Giả định |
| BN-05 | Tạo bản nháp nhanh | Lịch trình AI | Cần kiểm chứng/kiểm thử | Giả định |

## Yêu cầu nghiệp vụ
| ID | Yêu cầu | Ưu tiên | Đầu ra |
|---|---|---|---|
| BR-01 | Tạo chuyến | Bắt buộc | Lưu chuyến hợp lệ |
| BR-02 | Lập lịch theo ngày | Bắt buộc | Thêm/sửa/xóa/sắp xếp mục |
| BR-03 | Chia sẻ kế hoạch | Nên có | Thành viên có quyền xem |
| BR-04 | Quản lý ngân sách | Nên có | Tổng dự kiến/chi đã nhập |
| BR-05 | Tìm địa điểm | Nên có | Chọn từ nguồn đã xác định |
| BR-06 | AI tạo lịch nháp | Có thể có | Bản nháp chỉnh sửa được |
| BR-07 | Đặt chỗ/thanh toán trực tiếp | Hoãn | Chỉ xem xét khi có đối tác/API/quy trình |

## Ràng buộc
Dữ liệu địa điểm phụ thuộc nhà cung cấp; bản đồ/địa điểm có thể tốn phí; AI có thể sai; RLS phải bảo vệ dữ liệu; phạm vi phụ thuộc năng lực nhóm và quyết định của PO.
