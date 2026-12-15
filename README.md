# LingoCraft AI

LingoCraft AI là ứng dụng học tiếng Anh cho người Việt của nhóm SBTC – VKU. Người học có thể chọn lộ trình giao tiếp hằng ngày, giao tiếp công sở hoặc ôn TOEIC/B1. Kho mã gồm ứng dụng Expo, dịch vụ trợ giảng Python, các tệp SQL cho Supabase và tài liệu thiết kế sản phẩm.

## Hồ sơ báo cáo cuối kỳ

[Mục lục 36 yêu cầu và minh chứng](06-showcase/README.md) nối hồ sơ 6 tuần với tài liệu, mã nguồn, bản thử và kết quả kiểm tra.

- [Slide báo cáo](06-showcase/LingoCraft-AI.pptx), [kịch bản thuyết trình](06-showcase/demo.md) và [video demo trên web với dịch vụ mô phỏng](06-showcase/demo-web-mo-phong.mp4).
- [Hướng dẫn người học](05-verify-release/user-guide.md), [ghi chú bản ứng viên](05-verify-release/release-notes.md) và [kiểm tra Android](05-verify-release/android.md).
- [Bộ skill PO, BA, Developer và QA](00-ai-harness/skills-kit.md), [kiến trúc bản hiện tại](04-architecture/current-architecture.md) và [truy vết 8 user story](03-requirements/mvp-traceability.md).
- [Báo cáo kiểm thử](05-verify-release/test-execution.md), [đánh giá giá trị](06-showcase/product-value.md) và [sổ kiểm tra và phiếu UAT](06-showcase/LingoCraft-Checklist-36-v3.xlsx).
- [Năm buổi báo cáo của SBTC](06-showcase/meeting-notes.md) và [tổng kết nhóm](06-showcase/retrospective.md).

## Các chức năng chính

| Mục trong ứng dụng | Trải nghiệm học |
| --- | --- |
| Bài học | Học theo chặng, tiếp tục bài đang dở, xem giải thích và ôn lại câu từng sai. |
| Thư viện · Ngữ pháp | Học lý thuyết và làm bài áp dụng theo 25 chuyên đề, gồm phát âm, trọng âm và các thì của động từ. |
| Thư viện · Từ vựng | Học 600 từ đơn thuộc 12 chủ đề. Mỗi thẻ có phiên âm IPA, từ loại, nghĩa tiếng Việt, câu ví dụ và nút nghe. Có thể tìm bằng nghĩa tiếng Việt không dấu và lưu từ để ôn lại. |
| Phòng luyện thi TOEIC | Từ lộ trình TOEIC, chọn một trong 6 đề mô phỏng. Luyện riêng từng Part hoặc làm đủ 200 câu trong 120 phút. Mỗi Part nằm trên một trang cuộn; mỗi đề lưu lượt làm riêng theo tài khoản trên thiết bị. |
| Luyện nói | Nghe mẫu, thu âm, xem lời nhận dạng hoặc thực hành hội thoại với trợ giảng. |
| Bạn học và Hồ sơ | Kết nối với bạn, theo dõi XP tuần, cập nhật hồ sơ và thay đổi lộ trình. |

## Chạy ứng dụng trên Windows

Cần có Node.js, npm và một dự án Supabase đã thiết lập schema LingoCraft. Từ thư mục gốc của kho, mở PowerShell và chạy:

```powershell
cd mobile
npm ci
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
```

Trong `.env.local`, đặt `EXPO_PUBLIC_SUPABASE_URL` và `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` của cùng một dự án Supabase. Sau đó chọn cách mở ứng dụng:

- **Trên trình duyệt:** chạy `npm run web`.
- **Trên điện thoại:** kết nối cùng Wi-Fi với máy tính, chạy `npm run go` rồi quét mã QR bằng Expo Go tương thích SDK 58.

## AI và từ điển cho bản EAS

Trợ giảng chạy bằng Gemini qua Supabase Edge Function `lingocraft-ai`. Thành viên dùng chung dự án chỉ cần hai biến Supabase công khai để chạy Expo hoặc tạo bản EAS. Quản trị viên lưu một lần `GEMINI_API_KEY` trong Supabase Edge Function Secrets. Tra từ và câu ví dụ dùng Free Dictionary API và Tatoeba. [Hướng dẫn cấu hình và kiểm tra](mobile/README.md)

## Cấu trúc kho

| Thư mục | Nội dung |
| --- | --- |
| [mobile](mobile) | Ứng dụng React Native dùng Expo Router, học liệu đóng gói và kiểm thử. |
| [tutor](tutor) | Dịch vụ giải thích lỗi, xử lý tiếng nói và hỗ trợ hội thoại. |
| [content](content/README.md) | Công cụ chuẩn bị dữ liệu học và chỉ mục tra cứu. |
| [00-ai-harness](00-ai-harness) | Skill và quy trình điều phối công việc của nhóm. |
| [01-discovery](01-discovery) | Nghiên cứu nhu cầu, chân dung người học và phạm vi sản phẩm. |
| [02-design-system](02-design-system) | Tài liệu về token giao diện, component và màn hình. |
| [03-requirements](03-requirements) | PRD, backlog và user story. |
| [04-architecture](04-architecture) | Kiến trúc hệ thống, mô hình dữ liệu và các script SQL. |
| [supabase](supabase) | Edge Function và migration của trợ giảng. Dùng `node supabase/prepare-tutor.mjs` từ gốc kho để tạo lại học liệu trước khi kiểm thử hoặc đóng gói hàm. |
| [qa](qa) | Kịch bản Playwright và minh chứng của US-03. |
| [05-verify-release](05-verify-release) | Kiểm thử, review, hướng dẫn và ghi chú phát hành. |
| [06-showcase](06-showcase) | Bộ hồ sơ báo cáo và phương pháp đo giá trị. |

## Kiểm tra

Chạy từ thư mục `mobile` bằng phiên bản Node.js hỗ trợ `--experimental-strip-types`:

```powershell
npm run typecheck
npm run lint
node --experimental-strip-types --test tests/*.test.mjs
```

Bộ kiểm thử bao gồm cấu trúc đề TOEIC, cách lưu và chấm lượt thi, tính duy nhất của từ vựng và việc chuyển các cụm từ đã lưu sang thẻ từ đơn. Các kết quả thử giao diện và thiết bị theo từng đợt nằm trong [biên bản nghiệm thu](mobile/ACCEPTANCE.md).
