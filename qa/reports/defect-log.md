# Nhật ký lỗi LingoCraft AI

## QA-US03-01. Đáp án sai hiển thị sai vị trí

**Đã sửa và kiểm tra lại trên Expo Web ngày 15/12/2026.** Còn chờ xác nhận trên điện thoại dùng để trình diễn.

| Nội dung | Ghi nhận |
|---|---|
| Yêu cầu | [US-03, AC-01](../../03-requirements/user-stories/us-03-ai-error-explanation.md) |
| Phát hiện | Ngày 12/12/2026 khi đối chiếu ảnh Playwright với đặc tả trên Edge, khung 390 × 844 CSS px. Bản cục bộ dựa trên `d01adb9`. |
| Cách tái hiện | Vào bài hiện tại đơn, chọn `go` cho “She ___ to school every day.” rồi bấm **Kiểm tra đáp án**. |
| Mong đợi | Bảng phản hồi sát đáy màn hình hiện đáp án đúng, nút giải thích bằng AI và nút đi tiếp. |
| Thực tế ban đầu | Đáp án và nút AI nằm trong nội dung bài, người học có thể phải cuộn xuống mới thấy. |
| Mức ảnh hưởng | Trung bình. Người học vẫn làm tiếp được, nhưng cách hiển thị chưa đáp ứng AC-01. |
| Phân công theo vai trò | Dev sửa giao diện, QA kiểm tra lại, BA đối chiếu với AC-01 trên điện thoại. |
| Nguyên nhân | [Màn hình bài học](../../mobile/LessonPractice.tsx) dùng chung phản hồi trong trang cho cả đáp án đúng và sai. Ca tự động cũ chỉ xác nhận có nút. |
| Cách sửa | Mở [FeedbackBottomSheet](../../mobile/FeedbackBottomSheet.tsx) cho đáp án sai ở lượt học mới. Tách nút đi tiếp khỏi phần nội dung cuộn, cho phép mở lại bảng. Giữ luồng trả lời đúng và luyện lại. |
| Kiểm tra lại | Trên bản cục bộ dựa trên `63d8795`, TC-02 kiểm tra vị trí, màu, kích thước nút và đáp án. TC-06 kiểm tra đóng, mở lại và đi tiếp ở 320 × 568 CSS px. Cả hai đạt. |
| Bằng chứng | [Ảnh bảng báo sai](evidence/wrong-answer.png), [ảnh có lời giải mô phỏng](evidence/explained.png), [kết quả Playwright](evidence/us-03-web.json) và [báo cáo kiểm thử](US-03.md). |
| Việc còn lại | Kiểm tra vị trí bảng, vùng an toàn, thao tác đóng và đi tiếp trên điện thoại. Ghi ngày, thiết bị, phiên bản và kết luận của người kiểm tra. Đánh giá nội dung thực của Gemini riêng theo TC-05. |

## QA-US03-02. Mở lại bảng làm mất trạng thái của trợ giảng

**Đã tái hiện, sửa và kiểm tra lại trên Expo Web ngày 15/12/2026.** Lỗi được ghi nhận khi rà soát bản sửa QA-US03-01, mã nhận xét M1.

| Nội dung | Ghi nhận |
|---|---|
| Yêu cầu | [US-03, AC-01 và AC-02](../../03-requirements/user-stories/us-03-ai-error-explanation.md) |
| Môi trường và phân công | Edge, 320 × 568 CSS px, bản làm việc dựa trên `63d8795`. Dev sửa cách lưu trạng thái, QA kiểm tra tình huống mở lại bảng. |
| Cách tái hiện | Trả lời sai, bấm nút AI. Giữ phản hồi dịch vụ ở trạng thái chờ, đóng bảng rồi bấm **Xem lại đáp án và giải thích**. |
| Mong đợi | Nút tiếp tục báo đang chờ. Khi nhận được lời giải, người học có thể đóng và mở lại mà vẫn đọc được kết quả cho câu này. |
| Thực tế ban đầu | TC-06 mở rộng thất bại khi kiểm tra nút “Đang giải thích…”. [Ảnh trước khi sửa](evidence/reopen-before-fix.png) cho thấy nút hỏi lại đã bật dù yêu cầu cũ đang chờ. |
| Mức ảnh hưởng | Trung bình. Người học có thể mất lời giải trong lúc xem lại và gửi thêm yêu cầu cho cùng câu hỏi. |
| Nguyên nhân | Trạng thái yêu cầu nằm trong phần nội dung của Modal. Khi đóng, Modal có thể hủy phần nội dung này. |
| Cách sửa | Đưa [trạng thái lời giải](../../mobile/Tutor.tsx) lên [bảng phản hồi](../../mobile/FeedbackBottomSheet.tsx) theo từng mã câu hỏi. Trạng thái tồn tại cho đến khi chuyển câu. |
| Kiểm tra lại | TC-06 đạt. Chỉ một lần tra lời giải và một yêu cầu tới trợ giảng. Xem [nút khi đang chờ](evidence/reopened-pending.png), [bảng sau khi mở lại](evidence/reopened.png) và [báo cáo Playwright](evidence/us-03-web.json). |
| Việc còn lại | Đóng và mở bằng nút trên máy thật, thử thêm nút quay lại của Android khi có thiết bị. |

## QA-US03-03. Câu trước còn hiển thị sau khi bấm Tiếp tục

**Đã sửa và kiểm tra lại trên Expo Web ngày 15/12/2026.** Phát hiện từ video demo sau khi mở lời giải ở câu đầu.

| Nội dung | Ghi nhận |
|---|---|
| Yêu cầu | [US-03](../../03-requirements/user-stories/us-03-ai-error-explanation.md), bước đi tiếp câu kế sau phản hồi. |
| Môi trường và phân công | Edge, Expo Web, dữ liệu thử của TC-03 trên bản cục bộ dựa trên `63d8795`. Dev sửa khóa React, QA kiểm tra lại sau chuyển câu. |
| Cách tái hiện | Chọn sai ở câu “She ___ to school every day.”, mở lời giải và bấm **Tiếp tục**. |
| Mong đợi | Nội dung chuyển thành câu “They ___ football on Sundays.” cùng hai đáp án mới. |
| Thực tế ban đầu | [Ảnh từ video trước sửa](evidence/next-before-fix.png) cho thấy hai câu cùng xuất hiện, kèm cảnh báo trùng khóa. |
| Mức ảnh hưởng | Cao. Người học thấy hai bộ đáp án và khó xác định câu đang làm. |
| Nguyên nhân | Trong [LessonPractice](../../mobile/LessonPractice.tsx), `Arrival` và `FeedbackBottomSheet` là hai phần tử cùng cấp có cùng khóa là mã câu hỏi. |
| Cách sửa | Tách khóa của bảng phản hồi bằng tiền tố `feedback-` và giữ mã câu để trạng thái vẫn gắn đúng câu. |
| Kiểm tra lại | [Cả 5 ca web](evidence/us-03-web.json) kiểm tra sau 500 ms. Câu cũ đã biến mất, [câu 2](evidence/next-question.png) chỉ xuất hiện một lần và không ghi nhận cảnh báo trùng khóa. |
| Việc còn lại | Kiểm tra lại thao tác chuyển câu trong lúc chạy TC-05 trên điện thoại. |

## QA-ANDROID-01. APK cũ đóng ngay khi khởi động

**Mức chặn trình diễn trên bản Android 04/12.** Ngày 15/12, cài APK này trên Pixel 8 Pro giả lập API 35 và mở ứng dụng hai lần. Hệ thống dừng khi khởi tạo WorkDatabase trước khi tới màn hình tài khoản. Dev đã bổ sung quy tắc giữ lớp Room trong cấu hình Expo. Xem [bản thử Android và cách tái kiểm](../../05-verify-release/android.md) để phân biệt trạng thái từng phiên bản. Việc phát hành lại và xác nhận trên điện thoại của nhóm cần theo dõi riêng.

## Theo dõi lỗi mới

Mỗi lỗi cần có bước tái hiện, kết quả mong đợi và thực tế, tác động, người xử lý, phiên bản sửa cùng bằng chứng kiểm tra lại.

| Mã lỗi và AC | Môi trường, ngày | Tái hiện và tác động | Mong đợi và thực tế | Người xử lý | Bản sửa | Trạng thái và bằng chứng |
|---|---|---|---|---|---|---|
| | | | | | | |
