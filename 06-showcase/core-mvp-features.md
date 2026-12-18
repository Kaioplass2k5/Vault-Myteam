# Core MVP features của LingoCraft AI

**Nhóm SBTC · Tuần 4 – Develop II · Mục 20**

**Khi chọn sai một đáp án, người học có thể hiểu vì sao sai, làm tiếp và tự sửa ở lượt sau không?** Đây là tình huống nhóm chọn để trình bày các chức năng cốt lõi. Trong [bản tổng hợp khảo sát](../01-discovery/07-validation-evidence.md), 25/36 sinh viên cho biết họ dễ chán hoặc thiếu động lực. Vì vậy, nhóm ưu tiên bài ngắn, phản hồi ngay tại câu sai và khả năng quay lại đúng chỗ đang học.

[Xem video demo với dữ liệu mô phỏng](demo-web-mo-phong.mp4) · [Xem 8 yêu cầu và tiêu chí nghiệm thu](../03-requirements/mvp-traceability.md) · [Về danh mục 36 mục](README.md)

## Một lượt học từ câu sai đến câu tiếp theo

| 1. Chọn sai | 2. Mở lời giải | 3. Làm tiếp |
| :---: | :---: | :---: |
| <img src="../qa/reports/evidence/wrong-answer.png" width="220" alt="Chọn go, bảng phản hồi hiện đáp án đúng goes và nút giải thích"> | <img src="../qa/reports/evidence/explained.png" width="220" alt="Lời giải tiếng Việt nêu vì sao she đi với goes"> | <img src="../qa/reports/evidence/next-question.png" width="220" alt="Câu thứ hai dùng chủ ngữ They và hai lựa chọn play, plays"> |
| Chọn **go** trong câu *She ___ to school every day.* | Bấm **Giải thích lỗi sai bằng AI** để đọc quy tắc dùng **goes** với *she*. | Bấm **Tiếp tục**. Với chủ ngữ *They*, người học cần chọn **play**. |

*Ảnh từ [kiểm thử US-03 trên Expo Web](../qa/reports/US-03.md) với dữ liệu mô phỏng. Ví dụ trên minh họa giao diện và thao tác. Lời giải trong ảnh là mẫu kiểm thử.*

### Cách trình bày trên ứng dụng

1. **Chọn bài.** Đăng nhập bằng tài khoản thử, mở **Bài học** và chọn một bài đồng bộ chưa hoàn thành. Dùng bài có câu trắc nghiệm và còn tim để thử. Câu hỏi trên bản chạy có thể khác ví dụ trong ảnh.
2. **Thử một câu sai.** Chọn đáp án sai rồi nhấn **Kiểm tra đáp án**. Chỉ cho người xem vị trí đáp án đúng và hai nút ở cuối màn hình. Người học có thể mở lời giải hoặc tiếp tục ngay.
3. **Giải thích lúc nào cần AI.** Khi người học bấm nút, ứng dụng [tra lời giải đã lưu](../mobile/Tutor.tsx#L19-L29). Nếu chưa có nội dung phù hợp, ứng dụng gửi mã câu đến [dịch vụ giải thích](../supabase/functions/lingocraft-ai/handler.js#L99-L106). Khi dịch vụ gặp lỗi, người học [vẫn có thể làm tiếp](../qa/reports/evidence/offline.png).
4. **Đối chiếu hai lượt làm.** Hoàn thành bài, chọn **Xem kết quả**, **Xem lại câu đã sai** rồi **Luyện lại toàn bài**. So sánh [lượt đầu có câu sai](../qa/reports/acceptance/mistakes.png) với [lượt sau đã sửa đúng](../qa/reports/acceptance/replay.png). Lượt luyện lại đối chiếu tại máy và không cộng XP lần hai.

## Năm chức năng ưu tiên của MVP

| Yêu cầu | Người học làm được gì? | Nhóm kiểm tra bằng cách nào? |
| --- | --- | --- |
| **US-01. Tài khoản và lộ trình** | Chọn giao tiếp hằng ngày, giao tiếp công sở hoặc TOEIC/B1. Có thể đổi mục tiêu trong [Hồ sơ](../mobile/LearnerProfile.tsx). | [SIM-01](../qa/reports/acceptance.md) lưu lộ trình công sở rồi tải lại trang. Lộ trình đã chọn vẫn hiển thị. |
| **US-02. Bài học ngắn và học tiếp** | Trả lời từng câu, tạm dừng rồi trở lại câu chưa làm. [Màn hình bài học](../mobile/LessonPractice.tsx#L127-L136) đọc các câu đã trả lời của tài khoản. | Sau câu 1, tải lại trang và kiểm tra [nút Học tiếp từ câu 2](../qa/reports/acceptance/resume.png). Đây là thử nghiệm trên cùng trình duyệt. |
| **US-03. Giải thích lỗi sai** | Xem lý do bằng tiếng Việt ngay trong bài, đóng rồi mở lại bảng phản hồi. | [TC-01 đến TC-04 và TC-06](../qa/reports/US-03.md) kiểm tra câu đúng, câu sai, phản hồi trống, lỗi mạng và màn hình nhỏ. |
| **US-04. Luyện nói** | [Nghe và đọc theo câu mẫu](../mobile/src/app/speaking.tsx), xem lời được nhận dạng và những từ chưa khớp để đọc lại. | [Bộ xử lý lời đọc](../supabase/functions/lingocraft-ai/ai.js) so khớp từ theo thứ tự. Điểm này chưa cho biết học viên phát âm sai âm vị nào. Cần thử trên điện thoại thật. |
| **US-05. Điểm, tim và chuỗi ngày học** | Nhận XP khi trả lời đúng, theo dõi tim và duy trì chuỗi ngày khi hoàn thành bài. Có thể ôn câu sai để hồi tim. | [Hàm chấm bài](../04-architecture/guided-practice.sql#L17-L43) kiểm tra lượt đã lưu. [Ca thử gửi lại](../05-verify-release/check-lessons.sql#L39-L59) kiểm tra kết quả, XP, tim và chuỗi ngày của hồ sơ thử. |

**Ba tính năng hỗ trợ** trong [backlog](../03-requirements/product-backlog.md) gồm [tạm ẩn nghe và nói 15 phút](../mobile/useQuietStudy.ts) (US-06), [kết bạn, so sánh XP tuần và nhắc học](../mobile/StudyTools.tsx) (US-07 và US-08). Quảng cáo thưởng và mua Pro nằm ngoài phạm vi trình diễn.

## Học liệu và phần mở rộng

| Người học cần gì? | Cách sử dụng | Nguồn và nơi lưu |
| --- | --- | --- |
| Củng cố một quy tắc vừa làm sai | Vào **Thư viện**, mở **Ngữ pháp** rồi chọn **Thì động từ**. Đọc cách dùng hiện tại đơn và ví dụ trước khi luyện tập. | [Thư viện](../mobile/src/app/library.tsx) có 25 chuyên đề, gồm phát âm và trọng âm. Học liệu đi kèm ứng dụng. |
| Ghi nhớ một từ | Chọn chủ đề, nghe cách đọc, xem phiên âm, từ loại, nghĩa và câu ví dụ rồi lưu từ để ôn lại. | [Bộ từ vựng](../mobile/vocabulary/catalog.ts) có 600 từ đơn thuộc 12 chủ đề. Danh sách đã lưu gắn với tài khoản trên thiết bị. |
| Tự luyện theo cấu trúc TOEIC | Chọn lộ trình **TOEIC/B1** và mở phòng luyện thi. Có thể luyện theo Part hoặc làm một trong 6 đề mô phỏng, mỗi đề 200 câu trong 120 phút. | [Nguồn đề và âm thanh](../mobile/toeic/SOURCES.md) do nhóm ghi rõ. [Lượt thi](../mobile/toeic/useToeicSession.ts) lưu riêng trên máy. Kết quả là số câu đúng trong đề mô phỏng. |

## Nhóm đã kiểm chứng đến đâu?

| Minh chứng ngày 15/12/2026 | Kết quả quan sát được | Phạm vi kết luận |
| --- | --- | --- |
| [Giao diện Expo Web](../qa/reports/acceptance.md) | 9/9 ca đạt, gồm 5 ca US-03 và 4 kịch bản học thử tự động. Trong SIM-02, lượt đầu đạt 50% và 10 XP. Lượt luyện lại đúng 2/2 câu, không gửi thêm yêu cầu chấm điểm. | Dữ liệu và dịch vụ mô phỏng. Đáp án do kịch bản chọn. |
| [Chấm bài trên Supabase dev](../05-verify-release/integration-evidence.md) | 22/22 bài với 110 câu. Cả 22 lần gửi trùng đều giữ kết quả ban đầu. Nhóm hoàn tác dữ liệu sau mỗi bài. | Kiểm tra trực tiếp hàm SQL, tách biệt với thử nghiệm giao diện. |
| [Học liệu và thi thử](../05-verify-release/test-execution.md) | 10/10 ca kiểm tra đề thi và thẻ từ đạt. | Kiểm tra dữ liệu và cách tính kết quả. |

**Câu hỏi còn mở** là liệu người học có tự vận dụng được quy tắc vào một câu mới. Theo [kế hoạch nghiệm thu](../05-verify-release/uat.md), nhóm cần kiểm tra phản hồi Gemini thật trên điện thoại (TC-05), sau đó quan sát người học tự giải thích lỗi và chọn *play* hoặc *plays* trong câu *My brother ___ football on Sundays.* Ghi lựa chọn đầu tiên trước khi gợi ý. Hồ sơ hiện chưa có phiếu học thử thực tế.
