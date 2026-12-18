# Ghi chú phát hành LingoCraft AI

**Ngày rà soát 15/12/2026.** Ứng dụng khai báo phiên bản `1.0.0` trong [app.json](../mobile/app.json). Hồ sơ này mô tả **bản ứng viên trên máy**, chưa xác nhận phát hành bản sửa mới qua Expo hoặc nghiệm thu trên điện thoại thật.

Xem [hướng dẫn người học](user-guide.md), [kiến trúc hiện tại](../04-architecture/current-architecture.md) và [báo cáo kiểm thử US-03](../qa/reports/US-03.md).

## Xác định đúng bản cần kiểm tra

| Mốc | Cách nhận diện | Giới hạn của minh chứng |
| --- | --- | --- |
| Expo Go ngày 04/12/2026 | [Nhóm cập nhật 999d34e1](https://expo.dev/accounts/rinpro123s-team/projects/lingocraft-ai/updates/999d34e1-931e-4373-8d75-62eef758974d) cho Android và iOS, runtime SDK 58. | Một số tài khoản từng gặp lỗi 403. Cần kiểm tra quyền thành viên Expo và khả năng mở lại trên máy dùng để trình bày. |
| Bản Android ngày 04/12 | [Trang build d0b16981](https://expo.dev/accounts/rinpro123s-team/projects/lingocraft-ai/builds/d0b16981-3e36-4458-8550-c4f43ab4a822). Bản cài nội bộ đã tải và cài thành công ngày 15/12. | Gặp lỗi khởi động trên Android 15 giả lập. Không dùng bản này cho buổi báo cáo. Xem [biên bản Android](android.md). |
| Bản ứng viên ngày 15/12/2026 | [Mã b8d8e16](https://github.com/Kaioplass2k5/Vault-Myteam/commit/b8d8e16b41411544c3dad6907c02ce7ebc3cfebf) và [kết quả CI](https://github.com/Kaioplass2k5/Vault-Myteam/actions/runs/49436314364). | Bổ sung quy tắc R8 cho WorkManager, sửa 3 lỗi US-03 và kiểm tra nội dung AI trống. Chưa có bản iOS riêng đã ký. |

[Mã QR nhánh expo-go-demo](https://qr.expo.dev/eas-update?projectId=16200f55-dc0d-4e01-bd96-501e46e993ba&branchId=01a2403e-f730-74b8-a286-ca56cbf3faa3) trỏ tới bản tương thích trên nhánh. Nội dung mở từ mã này có thể thay đổi khi nhóm đăng bản tiếp theo. Muốn tái hiện kết quả kiểm thử, hãy lưu ID phiên bản đã chạy.

## Các thay đổi có trong mã ứng viên

- **Phản hồi khi trả lời sai.** Trong lượt học mới của bài đã đồng bộ, app mở [bảng phản hồi](../mobile/FeedbackBottomSheet.tsx) ở dưới màn hình. Học viên có thể xem đáp án, yêu cầu giải thích, đóng rồi mở lại bảng hoặc học tiếp. Đây là thay đổi cho lỗi `QA-US03-01`. Xem [ảnh phản hồi mẫu](../qa/reports/evidence/wrong-answer.png).
- **Trợ giảng dùng chung.** App mặc định gửi yêu cầu có phiên học viên tới [Supabase Edge Function](../supabase/functions/lingocraft-ai/handler.js). Với lỗi sai, app ưu tiên lời giải soạn sẵn trước khi gọi Gemini. Trợ giảng còn hỗ trợ gợi ý ngữ pháp, nhận xét bài viết, tra theo câu và hội thoại. Khóa Gemini được cấu hình tại dịch vụ.
- **Tra cứu thông thường.** Khi giữ cấu hình mặc định, [mục từ và câu ví dụ](../mobile/publicReference.ts) lấy từ Free Dictionary API và Tatoeba. Người học không cần khởi động máy chủ Python riêng. Dịch vụ trực tuyến vẫn cần kết nối Internet.
- **Mở trên điện thoại.** [Mã đăng nhập Google](../mobile/googleAuth.ts) chọn đường dẫn quay về theo môi trường. Dự án có [cấu hình EAS](../mobile/eas.json) cho bản nội bộ và bản phân phối. Nhóm phải đối chiếu đường dẫn chuyển hướng của bản đã cài với dự án Supabase.

Các điểm trên mô tả mã đã kiểm tra. Hồ sơ chưa có đối chiếu từng tệp với gói Expo ngày 04/12 để xác định thay đổi nào đã xuất hiện trong bản đó.

## Phạm vi sử dụng

- Ba lộ trình học gồm giao tiếp hằng ngày, giao tiếp công sở và ôn TOEIC/B1. Bài đã đồng bộ lưu câu trả lời và tiến độ vào Supabase. Bài có nhãn luyện trên thiết bị lưu cục bộ và không cộng XP.
- [Thư viện](../mobile/src/app/library.tsx) có 25 chuyên đề ngữ pháp, trong đó có phát âm, trọng âm và 12 thì động từ. [Từ vựng](../mobile/vocabulary/) có 600 từ đơn thuộc 12 chủ đề. Từ đã lưu và lịch ôn ngữ pháp gắn với tài khoản trên máy.
- [Phòng luyện thi](../mobile/toeic/ToeicHub.tsx) có 6 đề mô phỏng, mỗi đề 200 câu trong 7 Part. Học viên luyện từng phần hoặc thi đủ 120 phút. Kết quả là số câu đúng. Đề và điểm mô phỏng không có giá trị chứng nhận. Xem [nguồn học liệu](../mobile/toeic/SOURCES.md).
- Bản thu trong **Luyện nói** được gửi để nhận dạng khi dùng cấu hình Gemini. Chỉ số khớp lời đọc so sánh chuỗi từ nhận dạng được với câu mẫu. Khả năng đánh giá phát âm theo âm vị chưa được xác nhận.
- Quảng cáo thưởng và mua Pro nằm ngoài phạm vi nghiệm thu của đợt này.

## Kết quả kiểm tra và điều kiện trình diễn

| Hạng mục | Bằng chứng hoặc việc còn lại |
| --- | --- |
| Android 15 giả lập | [Bản APK cục bộ ngày 15/12](android.md) đã mở thành công hai lần, chuyển được sang Đăng nhập và hiển thị lỗi khi bỏ trống biểu mẫu. Bản này ký bằng chứng chỉ thử nghiệm. Cần kiểm tra đăng nhập và luồng học trên điện thoại thật. |
| Kiểm thử trên máy ngày 15/12 | 10/10 ca trong [bộ kiểm thử TOEIC và từ vựng](../mobile/tests/) đạt. 1/1 ca tổng hợp trong [bộ kiểm thử Edge Function](../supabase/tests/tutor.test.mjs) đạt với phản hồi dịch vụ mô phỏng. |
| Giao diện US-03 | [5/5 ca tự động đạt trên Expo Web ngày 15/12](../qa/reports/evidence/us-03-web.json) với các dịch vụ mô phỏng. Đã kiểm tra lại [lỗi QA-US03-01](../qa/reports/defect-log.md) trên web. [Báo cáo QA](../qa/reports/US-03.md) ghi kết quả theo từng tiêu chí. |
| Diễn tập và cơ sở dữ liệu | [Bốn ca bổ sung](../qa/reports/acceptance.md) đều đạt với dữ liệu thử. [Kịch bản kiểm tra trực tiếp](integration-evidence.md) đã thử lưu tiến độ của 22 bài trên Supabase và xác nhận hoàn tác. |
| Trợ giảng | Mã trên nhánh PR đã chặn nội dung toàn khoảng trắng ở các trường văn bản bắt buộc. Khi âm thanh im lặng, phần chép lời vẫn cho phép kết quả rỗng. [Đã thử lại cục bộ](pr-review-independent.md), chưa triển khai thay đổi này lên Edge Function dùng chung. |
| Máy thật và Gemini | TC-05 còn mở. Cần chọn câu sai chưa có lời giải soạn sẵn, mở lời giải trên điện thoại, đối chiếu tính đúng, độ trễ và giới hạn hiển thị. |
| Quyền và kết nối | Dùng tài khoản khác chủ dự án để mở đúng bản. Kiểm tra đăng nhập, lưu tiến độ, tra cứu, phát âm thanh, quyền micro và nhắc học. |
| Nghiệm thu của người học | Chưa có kết quả thực tế kèm phiên bản trong hồ sơ này. Cần ghi thiết bị, số người thử, kết quả từng nhiệm vụ, ý kiến ẩn danh và quyết định của nhóm. |

Trước buổi báo cáo, thử mở lại đúng phiên bản từ đầu đến cuối trên thiết bị trình chiếu. Nếu người xem chưa có quyền Expo, dùng máy của nhóm đã kiểm tra. Khi trình chiếu video dự phòng, ghi rõ phiên bản và cho biết đó là bản ghi. Nếu có lỗi mới, lưu các bước tái hiện cùng ảnh đã che thông tin cá nhân.
