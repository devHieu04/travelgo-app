# Kiểm thử theo tài liệu BA (18/12/2026)

Kiểm thử các use case UC-01 → UC-10 trong [`docs/ba`](../../ba) trên bản dev chạy ở máy: API local và app Android trên emulator.

| File | Nội dung |
|---|---|
| [`test-case-and-result.docx`](test-case-and-result.docx) | Test case (bước, mong đợi, thực tế, kết quả) và phụ lục kiểm tra phía server |
| [`evidence/`](evidence) | 44 ảnh chụp màn hình, đặt tên theo ID test case, ví dụ `BA-01-01_dang_ky_thieu_du_lieu.png` |
| [`ba-api.mjs`](ba-api.mjs) | Script kiểm tra quy tắc BA phía server qua API (BA-API-01 → 14) |
| [`ba-api-results.json`](ba-api-results.json) | Kết quả lần chạy script |

## Kết quả

- Ca theo use case: 38/38 Pass.
- Script phía server: 13/14 Pass. **BA-API-14 Fail**: sửa một khoản chi đã ghi thì API ghi đè trực tiếp, không tạo bút toán điều chỉnh và không giữ số tiền cũ (BR-FUND-11; đã nêu trong [`docs/ba/REVIEW.md`](../../ba/REVIEW.md)). Phụ lục của file docx chỉ liệt kê 13 ca đạt.

Tài khoản trong ảnh và kết quả là tài khoản thử (Linh, Phương, một người ngoài chuyến). Link mời trong ảnh trỏ tới API trên máy dev (`10.0.2.2`), không dùng được ở nơi khác.

## Chạy lại script

Cần chuẩn bị:

- API chạy ở `http://localhost:3000`, database trong container Docker `travelgo-api-db-1` (user và database `travelgo`).
- Trong thư mục này, hai file không đưa lên repo vì chứa token (đã có trong `.gitignore`):
  - `data.json`: `{ "linh": "<access token>", "outsider": "<access token>" }`
  - `ba.json`: `{ "tripId": "<id chuyến thử>", "inviteAll": "<token lời mời đã thu hồi>" }`
- Dữ liệu có sẵn từ phần kiểm thử trên app: tài khoản "Phương" đã đăng ký, chuyến có bình chọn "Chiều ngày 1 đi đâu?", khoản chi "Khách sạn đêm 1" 600.000 đ, quỹ còn khoản chờ.

Script đọc mã OTP từ log của API, nên truyền đường dẫn file log làm tham số:

```bash
node ba-api.mjs /đường/dẫn/api.log
```

Script ghi đè `ba-api-results.json`.
