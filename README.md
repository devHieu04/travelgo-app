# TravelGo App

App di động của **TravelGo**, giúp người "gánh team" lên lịch trình và ngân sách chung cho chuyến đi trong nước của nhóm bạn. Backend ở repo [travelgo-api](https://github.com/devHieu04/travelgo-api) (thiết kế database: [docs/database.md](https://github.com/devHieu04/travelgo-api/blob/main/docs/database.md)).

- Expo SDK 58, React Native 0.88, React 19, TypeScript
- Expo Router (định tuyến theo file trong `src/app/`)

## Chạy trên máy

Cần Node 24 (`nvm use` đọc `.nvmrc`) và Yarn 1. Chạy trên điện thoại thật bằng Expo Go, hoặc máy ảo iOS / Android.

```bash
nvm use
yarn install
cp .env.example .env   # sửa EXPO_PUBLIC_API_URL nếu API không chạy ở localhost:3000
yarn start             # rồi bấm i (iOS), a (Android) hoặc quét QR bằng Expo Go
```

Đăng nhập bằng số điện thoại. Khi API chạy với `SMS_PROVIDER=log`, mã OTP in ra log của API (dòng `[dev] Mã OTP cho …`).

Máy ảo iOS dùng được `localhost`; máy ảo Android dùng `http://10.0.2.2:3000`; điện thoại thật dùng IP LAN của máy chạy API.

### Biến môi trường

| Biến | Ý nghĩa |
|---|---|
| `EXPO_PUBLIC_API_URL` | Địa chỉ travelgo-api. Bắt buộc; ngoài localhost / IP LAN khi phát triển thì phải là HTTPS |
| `EXPO_PUBLIC_INVITE_BASE_URL` | Gốc của link mời gửi qua Zalo/Messenger (mặc định `<API>/i`, trang này mở app bằng `travelgo://invite/<token>`) |
| `EXPO_PUBLIC_FAVORITES_DEMO` | `1` để mở danh mục mẫu khi nghiệm thu Yêu thích; bản phát hành không bật |

## Lệnh

| Lệnh | Việc |
|---|---|
| `yarn start` | Dev server của Expo |
| `yarn ios` / `yarn android` / `yarn web` | Mở thẳng trên máy ảo iOS / Android / trình duyệt |
| `yarn lint` | ESLint (`eslint-config-expo`) |
| `yarn typecheck` | Kiểm tra kiểu TypeScript |
| `yarn doctor` | `expo-doctor`: kiểm tra phiên bản thư viện và cấu hình |

Thêm thư viện bằng `npx expo install <tên>` để lấy đúng phiên bản hợp với SDK.

## Cấu trúc

```
src/app/              màn hình và layout (Expo Router); mỗi file là một route
  (tabs)/             Tổng quan, Chuyến đi, Địa điểm, Yêu thích, Tài khoản
  trip/               lịch trình, thành viên, sổ chi, VietQR, biên lai, hành lý
  invite/[token].tsx  mở link mời
  account/            đăng nhập, đăng ký, sửa hồ sơ
src/features/         component và hook theo tính năng (account, trips, places, favorites)
src/lib/              gọi API, tiền và ngày (VND, DD/MM/YYYY), VietQR
assets/               icon, splash
```

Phiên đăng nhập lưu bằng `expo-secure-store` (web: `localStorage`). Mã VietQR tạo trên máy theo chuẩn NAPAS/EMVCo từ tài khoản nhận tiền của người nhận; TravelGo không chuyển tiền và không kiểm tra giao dịch với ngân hàng.

## Tài liệu dự án

[Tài liệu BA chính](docs/ba/README.md) quy định phạm vi nghiệp vụ dùng chung cho app và API.
Xem [đối chiếu chức năng](docs/ba/REVIEW.md) trước khi lên kế hoạch Sprint.
[Spec Kit](specs/README.md) lưu đặc tả triển khai, hợp đồng FE–BE và kết quả nghiệm thu.

## Nghiệm thu Yêu thích

Dùng `EXPO_PUBLIC_FAVORITES_DEMO=1` trong cấu hình kiểm thử để mở danh mục
mẫu khi chạy app. Biến này chỉ là cờ công khai. Bản phát hành không bật cờ.
Khi chưa có API danh mục, bản phát hành hiển thị trạng thái chưa có danh mục
và vẫn mở được danh sách Yêu thích đã lưu.

Đối với web, chạy `yarn export:favorites:web` rồi `yarn expo serve` trên
localhost với cờ kiểm thử đã đặt khi export. Bước export tạo manifest cache từ
tệp do Expo sinh. Dùng bản export để thử đóng và mở lại khi mất mạng.

## Chia tiền thử với SePay

Bật [SePay Sandbox trên API](https://github.com/devHieu04/travelgo-api#chia-tiền-với-sepay-sandbox) và dùng database thử nghiệm riêng. App đọc cờ sepaySandbox từ sổ chi. Trong chế độ này, chọn **Thử với SePay Sandbox**, sao chép mã và mô phỏng tiền vào trong SePay Test Mode. App kiểm tra trạng thái mỗi 4 giây khi màn hình đang mở và hiện biên lai thử nghiệm sau khi API xác nhận. Không chuyển tiền thật. Tắt sandbox trên API để dùng lại VietQR và xác nhận thủ công.

Xem [phạm vi giai đoạn 4–9](docs/ba/PHASES_4_9.md). Dựng lại bản native sau khi thêm mô-đun ảnh và vị trí.
