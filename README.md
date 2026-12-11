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
src/app/       màn hình và layout (Expo Router); mỗi file là một route
assets/        icon, splash
```

Code không phải màn hình (component, hook, gọi API) đặt trong `src/` nhưng ngoài `src/app/`.

## Tài liệu dự án

[Tài liệu Spec Kit](specs/README.md) là nguồn chính cho đặc tả, kế hoạch,
hợp đồng FE–BE và kết quả nghiệm thu của cả hai repo TravelGo.

## Nghiệm thu Yêu thích

Dùng `EXPO_PUBLIC_FAVORITES_DEMO=1` trong cấu hình kiểm thử để mở danh mục
mẫu khi chạy app. Biến này chỉ là cờ công khai. Bản phát hành không bật cờ.
Khi chưa có API danh mục, bản phát hành hiển thị trạng thái chưa có danh mục
và vẫn mở được danh sách Yêu thích đã lưu.

Đối với web, chạy `yarn export:favorites:web` rồi `yarn expo serve` trên
localhost với cờ kiểm thử đã đặt khi export. Bước export tạo manifest cache từ
tệp do Expo sinh. Dùng bản export để thử đóng và mở lại khi mất mạng.
