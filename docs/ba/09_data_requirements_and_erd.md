# Yêu cầu dữ liệu và ERD khái niệm

> Chỉ là mô hình khái niệm; không phải schema/migration production. Tech Lead cần rà soát chuẩn hóa, RLS, index, lưu giữ dữ liệu và hợp đồng nhà cung cấp.

## Thực thể cốt lõi
| Thực thể | Trường chính / mục đích |
|---|---|
| profiles | id, display_name, avatar_url, preferences |
| trips | id, owner_id, title, destination, start_date, end_date, budget_amount, currency, status |
| trip_members | id, trip_id, user_id, role, status, joined_at |
| itinerary_days | id, trip_id, date, day_order |
| places | id, provider, provider_place_id, category, name, address, lat, lng, source_url, fetched_at |
| place_media | id, place_id, media_url, attribution, license/source |
| favorites | id, user_id, place_id |
| itinerary_items | id, itinerary_day_id, place_id nullable, title, start/end, note, sort_order |
| polls | id, trip_id, created_by, title, selection_mode, closes_at, status |
| poll_options | id, poll_id, option_ref, label |
| poll_votes | id, poll_id, option_id, user_id, created_at |
| trip_funds | id, trip_id, manager_id, target_per_member, currency, due_at, status |
| trip_fund_members | id, fund_id, user_id, required_amount, status |
| fund_contributions | id, fund_member_id, amount, method, status, reference, recorded_by |
| fund_expenses | id, fund_id, title, amount, category, payer_id, status, spent_at |
| expense_shares | id, expense_id, user_id, share_amount |
| ledger_entries | id, fund_id, entry_type, amount, source_type, source_id, status, created_by |
| payment_transactions | id, contribution_id nullable, booking_id nullable, provider, provider_reference, idempotency_key, amount, currency, status |
| refunds | id, payment_transaction_id, amount, provider_reference, status |
| accommodation_offers | id, provider, provider_offer_id, property_id, price, currency, terms_snapshot, fetched_at, expires_at |
| bookings | id, trip_id, provider, provider_booking_ref, offer_id, status, guest_summary, total_amount, currency |
| provider_events | id, provider, event_id, event_type, payload_hash, processed_at, status |
| notifications | id, user_id, type, payload, read_at, created_at |
| offline_sync_state | id, user_id, trip_id, last_synced_at, cursor |
| journals | id, trip_id, author_id, itinerary_day_id, body, visibility |
| journal_media | id, journal_id, storage_key, attribution |
| location_shares | id, trip_id, user_id, audience, started_at, expires_at, stopped_at |
| location_points | id, share_id, lat, lng, recorded_at, expires_at |
| image_search_jobs | id, user_id, storage_key, status, result_metadata |
| ai_sessions | id, user_id, trip_id nullable, input_json, output_json, provider, status, created_at |
| admin_roles | id, name, permissions |
| admin_audit_logs | id, admin_id, action, target_type, target_id, before_json, after_json, created_at |
| provider_configs | id, provider, capability, enabled, secret_reference, config_json |

## Tổng quan quan hệ
- profiles 1:N trips (owner); trips 1:N members/days/polls/journals.
- itinerary_days 1:N itinerary_items; places 1:N itinerary_items/favorites.
- polls 1:N options/votes; ràng buộc phiếu duy nhất theo chính sách bình chọn.
- trips 1:0..1 quỹ đang hoạt động; quỹ 1:N nghĩa vụ/đóng góp/chi phí/bút toán.
- expenses 1:N expense_shares; payment_transactions có thể liên kết đóng góp hoặc booking.
- accommodation_offers 1:N bookings; bookings 1:N payment/refund nếu mô hình nhà cung cấp hỗ trợ.
- trips 1:N location_shares; shares 1:N location_points có thời hạn.
- Thao tác người dùng/Admin tạo bản ghi notification/audit.

## ERD Mermaid – giản lược
```mermaid
erDiagram
 PROFILES ||--o{ TRIPS : owns
 TRIPS ||--o{ TRIP_MEMBERS : has
 TRIPS ||--o{ ITINERARY_DAYS : contains
 ITINERARY_DAYS ||--o{ ITINERARY_ITEMS : contains
 PLACES ||--o{ ITINERARY_ITEMS : referenced_by
 TRIPS ||--o{ POLLS : has
 POLLS ||--o{ POLL_OPTIONS : contains
 POLLS ||--o{ POLL_VOTES : receives
 TRIPS ||--o| TRIP_FUNDS : has
 TRIP_FUNDS ||--o{ TRIP_FUND_MEMBERS : includes
 TRIP_FUND_MEMBERS ||--o{ FUND_CONTRIBUTIONS : owes
 TRIP_FUNDS ||--o{ FUND_EXPENSES : records
 FUND_EXPENSES ||--o{ EXPENSE_SHARES : allocates
 TRIP_FUNDS ||--o{ LEDGER_ENTRIES : posts
 TRIPS ||--o{ BOOKINGS : has
 BOOKINGS ||--o{ PAYMENT_TRANSACTIONS : paid_by
 TRIPS ||--o{ JOURNALS : documents
 TRIPS ||--o{ LOCATION_SHARES : shares
```

## Quy tắc dữ liệu/bảo mật
- Dùng UUID/khóa chính; unique provider+object ID; unique provider event ID để chống ghi trùng.
- Tiền lưu bằng đơn vị nguyên nhỏ nhất hoặc decimal cố định kèm tiền tệ; không dùng float.
- Timestamp lưu UTC; hiển thị theo múi giờ chuyến/người dùng.
- RLS theo thành viên/vai trò chuyến; quyền Admin tách riêng và có kiểm toán.
- Secret ở server/secret manager; không đặt trong Flutter.
- Điểm vị trí và ảnh tải lên cần chính sách lưu giữ/xóa.
- Không lưu dữ liệu thẻ thô. Payload nhà cung cấp giảm PII và che secret.
- Booking/payment/ledger cần lịch sử bất biến và đối soát.
- Điều khoản/giấy phép nhà cung cấp chi phối media và nội dung cache.
- PO/pháp lý xác nhận lưu giữ dữ liệu, quyền riêng tư, dữ liệu trẻ em và xử lý xuyên biên giới.
