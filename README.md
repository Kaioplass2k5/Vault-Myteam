# LingoCraft AI

Ứng dụng học tiếng Anh cho người Việt của nhóm SBTC – VKU. Người học chọn lộ trình giao tiếp hằng ngày, công sở hoặc TOEIC/B1, làm bài theo chặng và quay lại ôn lỗi. Phòng thi TOEIC có cách điều hướng riêng để người học đọc hoặc nghe một nhóm câu cùng nhau.

## Chạy ứng dụng Expo

Từ thư mục gốc, trên PowerShell có Node.js và npm:

```powershell
cd mobile
npm ci
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
```

Điền URL dự án Supabase và khóa publishable tương ứng vào `EXPO_PUBLIC_SUPABASE_URL` và `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` trong `.env.local`. Dùng dự án đã có schema LingoCraft. Chạy `npm run web` để mở trình duyệt hoặc `npm run go` để quét QR bằng Expo Go tương thích SDK 58 trên cùng Wi-Fi. Đăng nhập để mở các mục học. Xem [hướng dẫn cấu hình Google, database và tutor](mobile/README.md).

## Học gì trong ứng dụng?

| Nơi mở | Người học có thể làm gì? |
|---|---|
| Bài học | Học theo chặng, tiếp tục bài đang dở, xem đáp án và ôn câu sai. |
| Bài học → lộ trình TOEIC → phòng thi | Chọn một trong 6 đề mô phỏng, luyện từng Part hoặc thi thử 200 câu trong 120 phút. Mỗi Part là một trang cuộn. |
| Thư viện → Ngữ pháp | Học 25 chuyên đề, bắt đầu với phát âm và trọng âm, rồi luyện bài áp dụng. |
| Thư viện → Từ vựng | Học 600 từ đơn thuộc 12 chủ đề. Mỗi thẻ có IPA, từ loại, nghĩa, ví dụ, nút nghe và lưu từ. |
| Thư viện → Tra cứu | Tìm mục từ, câu ví dụ hoặc tra một từ trong ngữ cảnh. |
| Luyện nói · Bạn học · Hồ sơ | Luyện nói, theo dõi XP cùng bạn, chỉnh thông tin cá nhân và đổi lộ trình. |

## Cấu trúc kho

- [Quy trình và skill của nhóm](00-ai-harness/prompts-and-reviews.md) hướng dẫn bàn giao từ discovery đến triển khai.
- [Nghiên cứu người học](01-discovery/01-market-and-needs.md), [thiết kế giao diện](02-design-system/prototype-screens.md) và [yêu cầu sản phẩm](03-requirements/prd.md) giải thích các quyết định sản phẩm.
- [Kiến trúc](04-architecture/software-architecture.md) và [schema](04-architecture/db-schema.md) xác định dữ liệu nằm trên thiết bị, Supabase hoặc dịch vụ tutor.
- [mobile](mobile) chứa ứng dụng Expo và học liệu đóng gói. [tutor](tutor) chứa dịch vụ Python. [content](content/README.md) mô tả công cụ chuẩn bị dữ liệu tra cứu.

## Kiểm tra trước khi bàn giao

Trong `mobile`, chạy `npm run typecheck`, `npm run lint` và `node --experimental-strip-types --test tests/*.test.mjs` bằng Node hỗ trợ strip-types. Khi thử micro, OAuth hoặc thông báo, ghi rõ thiết bị và môi trường đã thử. Xem [biên bản nghiệm thu theo đợt](mobile/ACCEPTANCE.md).
