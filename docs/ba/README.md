# TravelGo · Tài liệu nghiệp vụ chính

Dùng chung cho app và API. Bắt đầu bằng [bảng đối chiếu chức năng](REVIEW.md) để biết tính năng nào đã có, phần nào cần quyết định và tiêu chí nào còn thiếu. Các đề xuất trong tài liệu nguồn chưa mặc nhiên được duyệt vào Sprint.

## Phạm vi áp dụng

- Trọng tâm là người tổ chức chuyến đi nhóm trong nước, lịch trình chung và chi phí minh bạch.
- **TravelGo không tích hợp AI** theo quyết định ngày 14/11/2026. FR-11, US-11 trong bộ chuẩn, UC-07, FR-AI-01 đến 03 và các đề xuất tương tự trong bản nguồn không áp dụng. Dùng lịch trình mẫu do nhóm biên soạn và sao chép chuyến. Không đưa phần loại trừ vào backlog hay tiêu chí phát hành.
- Đặt chỗ, cộng đồng và đánh giá tạm dừng trong MVP. Việc lưu chi phí lưu trú không xác nhận đặt phòng.
- SePay Sandbox chỉ mô phỏng trả nợ giữa thành viên. Tạo quỹ chung, giữ tiền, chuyển tiền thật và hoàn tiền cần quyết định riêng.
- Các giả định nghiên cứu vẫn là giả thuyết. Đọc [kế hoạch phỏng vấn](13_interview_research_plan.md) và [câu hỏi mở](14_glossary_and_open_questions.md) trước khi đưa ra kết luận về người dùng.

## Cách tra cứu

| Khi cần | Tài liệu |
|---|---|
| Hiểu mục tiêu | [PRD](PRD.md) · [Vai trò](02_stakeholders_and_roles.md) · [Yêu cầu nghiệp vụ](03_business_requirements.md) |
| Tra mã dùng cho công việc mới | [FR](requirements/functional-requirements.md) · [NFR](requirements/non-functional-requirements.md) · [User Story](user-stories/user-stories.md) · [Use Case](use-cases/README.md) |
| Kiểm tra luồng và ngoại lệ | [Luồng chính](flows/MAIN_USER_FLOW.md) · [Sơ đồ theo vai trò](flows/ACTOR_ACTIVITY_DIAGRAMS.md) · [Quy tắc](06_business_rules.md) · [Tiêu chí nghiệm thu](07_acceptance_criteria.md) |
| Tra phạm vi chi tiết | [36 yêu cầu theo nhóm](04_functional_requirements.md) · [Lộ trình đề xuất](22_delivery_roadmap.md) · [Mục lục gốc](README_BA.md) |
| Triển khai và nghiệm thu | [Spec Kit](../../specs/README.md) · [Thiết kế CSDL hiện hành](https://github.com/devHieu04/travelgo-api/blob/main/docs/database.md) |

**Tránh nhầm mã.** [Ma trận cũ](12_traceability_matrix.md) dùng số UC và US của các tệp 05 và 11. Ví dụ UC-10 ở đó là thông báo, còn [UC-10 chuẩn](use-cases/UC-10-settlement.md) là quyết toán. Khi tạo issue, dẫn trực tiếp tệp chuẩn, ghi mã FR và tiêu chí nghiệm thu. Nếu thay đổi phạm vi, cập nhật quyết định tại đây và trạng thái trong bảng đối chiếu.

## Nguồn

Nhập nguyên văn 49 tệp từ [ADINEBAN/travel · docs/ba tại 3afa4e1](https://github.com/ADINEBAN/travel/tree/3afa4e17334e13bfa6d62e21f1c55328cf692168/docs/ba) ngày 17/12/2026. Bản gốc được giữ để truy vết các đề xuất, kể cả nội dung đã loại. Khi có mâu thuẫn về phạm vi, áp dụng quyết định ở trang này. Từ thời điểm nhập, nhóm duy trì một bộ BA tại travelgo-app/docs/ba.
