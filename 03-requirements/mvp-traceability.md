> **Liên kết ngữ cảnh** · [Cơ hội](../01-discovery/06-opportunity-backlog.md) · [PRD](./prd.md) · [Product Backlog](./product-backlog.md) · [Prototype](../02-design-system/prototype-screens.md) · [Thiết kế dữ liệu](../04-architecture/db-schema.md) · [Biên bản 28/11](../mobile/ACCEPTANCE.md) · [Kết quả kiểm thử US-03](../qa/reports/US-03.md)

# Truy vết yêu cầu MVP LingoCraft AI

Ngày rà soát 15/12/2026. Bảng nối 8 user story trong backlog với tiêu chí nghiệm thu (AC), mã triển khai và cách kiểm tra. US-06 dùng chung đặc tả với US-02. US-07 và US-08 cùng nằm trong AC-03 của US-05. Phần bên dưới tách ba story này để có thể kiểm tra độc lập. Mức ưu tiên gốc giữ theo backlog.

**Phạm vi trình diễn đề xuất** gồm đăng nhập, chọn bài, trả lời sai, đọc giải thích, làm tiếp và xem lại tiến độ. Chọn bài lưu trong Supabase cho luồng này. Một số [bài mở rộng](../mobile/TrackPracticePreview.tsx) và [lượt thi TOEIC](../mobile/toeic/useToeicSession.ts) lưu trên thiết bị, vì vậy không dùng chúng để chứng minh khả năng đồng bộ giữa hai máy.

## Từ yêu cầu đến kiểm thử

Bằng chứng ngày 28/11 chỉ áp dụng cho bản đã thử khi đó. Những dòng có chữ “cần” mô tả kiểm tra còn phải thực hiện trên bản nhóm chọn. Cột cuối nêu cả khoảng cách với đặc tả. Trạng thái của từng ca US-03 lấy theo lần chạy mới nhất có ghi môi trường trong [báo cáo QA](../qa/reports/US-03.md).

| Story và mức ưu tiên | Tiêu chí và thao tác cần quan sát | Mã có thể kiểm tra | Bằng chứng hoặc phần còn thiếu |
|---|---|---|---|
| [US-01](./user-stories/us-01-auth-and-onboarding.md) · Must | AC-01. Đăng ký với email hợp lệ và mật khẩu từ 6 ký tự. Chọn lộ trình, kiểm tra 5 tim, chuỗi và XP bằng 0. | [Tài khoản](../mobile/App.tsx), [khởi tạo hồ sơ](../04-architecture/lingocraft-init.sql) | Bản 28/11 đã đăng nhập với tài khoản có sẵn. Cần thử đăng ký mới. Nếu cần xác nhận email, ghi riêng thời gian chờ thư và thời gian vào app sau xác thực. BA cần làm rõ mốc 2 giây. |
| US-01 | AC-02. Thử email trống, sai định dạng và sai vị trí dấu chấm. Thông báo tiếng Việt hiện dưới trường lỗi. | [Kiểm tra nhập liệu](../mobile/App.tsx) | Cần ghi ảnh lỗi từng trường trên máy thử, kiểm tra lại sau khi sửa địa chỉ. |
| US-01 | AC-03. Học xong một bài, ghi XP, tim, chuỗi và bài kế tiếp. Đóng mở lại, sau đó đăng nhập trên máy khác. | [Hồ sơ](../mobile/LearnerProfile.tsx), [danh mục và tiến độ](../04-architecture/resume-and-review.sql) | Bản 28/11 mở lại tới câu 2/5. Cần so cả bốn giá trị giữa hai máy cùng tài khoản. Đổi tài khoản để kiểm tra tách dữ liệu. |
| [US-02](./user-stories/us-02-micro-learning-skill-tree.md) · Must | AC-01. Một câu mỗi màn hình, tiến độ đúng, chữ 18–22 px và nút Kiểm tra cao ít nhất 48 dp. | [Bài học](../mobile/LessonPractice.tsx), [khung câu hỏi](../mobile/TrackPracticePreview.tsx) | [Bộ thử US-03](../qa/tests/us-03.spec.js) đi từ câu 1 tới câu 2. Cần đo cỡ chữ, vùng chạm và xem màn hình nhỏ. Phòng thi TOEIC trình bày cả Part nên kiểm tra riêng. |
| US-02 | AC-02. Bài A1 có 5–8 câu. Đo thời gian từ lúc mở tới khi hoàn thành, đối chiếu mục tiêu 5–10 phút. | [Danh mục](../04-architecture/resume-and-review.sql), [luồng làm bài](../mobile/LessonPractice.tsx) | Có dữ liệu bài 5 câu trong biên bản cũ. Cần kiểm tra danh mục sử dụng thực tế và tính thời gian từ các lượt đã hoàn thành. AC-03 xem US-06. |
| [US-03](./user-stories/us-03-ai-error-explanation.md) · Must | AC-01. Chọn đúng không hiện nút AI. Chọn sai mở bảng phản hồi dưới màn hình, có đáp án đúng và nút giải thích. | [Nộp bài](../mobile/LessonPractice.tsx), [nút giải thích](../mobile/Tutor.tsx) | TC-01 và TC-02. Lỗi QA-US03-01 ghi nhận ngày 12/12 liên quan vị trí phản hồi. Khi đánh giá bản sửa, dùng dòng tái kiểm trong báo cáo, kèm ảnh và phiên bản. |
| US-03 | AC-02. Bấm nút sau câu sai. Lời giải tiếng Việt đúng ngữ cảnh, cỡ 15–16 px, trọn ý trong tối đa 4 dòng. | [Tra lời giải](../mobile/Tutor.tsx), [ngữ cảnh](../04-architecture/mistake-context-and-directions.sql), [hàm xử lý](../supabase/functions/lingocraft-ai/handler.js) | TC-02 và TC-03 dùng dữ liệu mô phỏng. TC-05 cần Gemini thật trên điện thoại. Đọc cả nội dung để phát hiện câu bị cắt ở dòng cuối. |
| US-03 | AC-03. Khi tải lời giải lỗi, người học nhận thông báo và sang được câu kế tiếp. | [Xử lý lỗi](../mobile/Tutor.tsx) | TC-04 thử lỗi mạng. Nhánh quảng cáo để đổi lượt hỏi đang hoãn. |
| [US-04](./user-stories/us-04-ai-pronunciation-practice.md) · Must | AC-01. Cho phép micro, đọc mẫu, dừng, ghi thời gian phản hồi, điểm và từ khớp. | [Luyện nói](../mobile/Tutor.tsx), [đối chiếu từ](../supabase/functions/lingocraft-ai/ai.js) | Bản Gemini đối chiếu bản chép lời với câu mẫu theo thứ tự từ. Còn thiếu bằng chứng đánh giá âm vị và phản hồi trong 3 giây trên máy thật. Phép đo Vosk cũ không áp dụng cho Gemini. |
| US-04 | AC-02. Thử một câu dưới 70% và câu thiếu âm cuối. Kiểm tra lời khuyên cụ thể và quyền đọc lại. | [Phản hồi luyện nói](../mobile/Tutor.tsx) | Mã hiện có gợi ý chung về từ chưa khớp. Chưa đủ để kết luận người học phát âm sai /s/, /t/ hay /d/. |
| US-04 | AC-03. Từ chối micro hoặc tạm ẩn luyện nói. Quan sát có thể tiếp tục học bằng văn bản hay không. | [Quyền micro](../mobile/Tutor.tsx), [bài nghe](../mobile/GuidedPractice.tsx) | Khi từ chối quyền, ứng dụng gợi ý trở về trắc nghiệm. Chưa thấy tự chuyển sang câu thay thế như mô tả trong story. |
| [US-05](./user-stories/us-05-gamification-streak-xp-hearts.md) · Must | AC-01. Hoàn thành bài sau một ngày đã học. Thử gửi lặp và hoàn thành thêm bài cùng ngày. | [Chấm câu và cập nhật chuỗi](../04-architecture/lesson-practice.sql) | Bản 28/11 đã thử không cộng XP lần hai. Cần đối chiếu trường hợp qua ngày và bài thứ hai. Ghi XP cộng theo câu đúng, chuỗi theo ngày hoàn thành bài. |
| US-05 | AC-02. Khi hết tim, giữ tiến độ. Ôn đúng câu sai để hồi 1 tim, gửi lặp không hồi thêm. | [Ôn hồi tim](../mobile/LessonPractice.tsx), [heart_review](../04-architecture/practice-and-friends.sql) | Đã thử hồi 1 tim ở bản cũ. Đây là luồng dự kiến demo. Hai lựa chọn thương mại trong AC gốc được hoãn. AC-03 xem US-07 và US-08. |
| US-06 · Should | US-02 AC-03. Tạm ẩn Nghe/Nói 15 phút, bật lại hoặc chờ hết hạn. | [Bộ hẹn giờ](../mobile/useQuietStudy.ts), [lời thoại](../mobile/GuidedPractice.tsx) | Đã thử cùng thời hạn giữa hai màn hình ở bản cũ. Cần chạy lại khi app về nền và khi đổi tài khoản. |
| US-07 · Should | US-05 AC-03. Gửi và phản hồi lời mời, xem thứ hạng XP tuần. | [Bạn học](../mobile/StudyTools.tsx), [lời mời và bảng điểm](../04-architecture/practice-and-friends.sql) | Bản cũ có kiểm tra SQL. Cần thử giao diện với hai tài khoản. Phạm vi thấy trong mã là kết bạn và so XP tuần. |
| US-08 · Should | US-05 AC-03. Lưu giờ hợp lệ, cấp hoặc từ chối quyền, đổi giờ và tắt nhắc. | [Giờ nhắc](../mobile/StudyTools.tsx), [nhắc khi mở web](../mobile/LearningShell.tsx) | Biên bản cũ có máy ảo Android. Cần thử trên điện thoại, ghi giờ đặt và giờ nhận. Khi dùng web phải giữ trang mở. |

## Bổ sung ba story có chung đặc tả

Các ca dưới đây là **đề xuất cho BA, Dev và QA đối chiếu**. Mã ca dùng để lưu kết quả khi chạy. Mỗi ca cần ghi phiên bản, thiết bị, dữ liệu thử, kết quả thực tế, bằng chứng và người kiểm tra.

### US-06. Tạm học trong im lặng

Là người đang ở nơi công cộng, tôi muốn học bằng văn bản trong 15 phút để tiếp tục bài mà không cần bật loa hay micro.

| Ca | Điều kiện ban đầu | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| 06-A | Có câu nghe, đã ghi số tim và vị trí bài | Bật tạm ẩn, quay lại bài nghe rồi mở Luyện nói | Lời thoại hiện thay nút phát. Micro chưa bật. Thao tác chuyển chế độ giữ nguyên số tim và tiến độ. |
| 06-B | Đang tạm ẩn | Mở lại trước hạn, sau đó đưa app về nền và trở lại sau hạn | Trước hạn vẫn im lặng. Sau hạn có thể nghe và nói lại. Mở app không gia hạn thêm 15 phút. |
| 06-C | Tài khoản A vừa bật tạm ẩn, B chưa bật | Chuyển sang B, sau đó quay lại A và chủ động bật lại | B giữ thiết lập riêng. A có thể kết thúc chế độ sớm. |

### US-07. Học cùng bạn

Là sinh viên, tôi muốn mời bạn và xem XP trong tuần của những người đã kết nối để cùng duy trì thói quen học.

| Ca | Điều kiện ban đầu | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| 07-A | Hai tài khoản thử A và B chưa kết nối | A mời B bằng mã, B xem lời mời rồi chấp nhận. Tải lại trên cả hai máy. | Trước khi đồng ý chưa có XP của bạn trong bảng. Sau khi đồng ý mỗi tài khoản thấy cả hai người. |
| 07-B | Hai tài khoản thử khác chưa kết nối | Gửi lại cùng lời mời rồi từ chối phía nhận | Chỉ một lời mời đang chờ. Từ chối xong không còn người đó trong bảng. |
| 07-C | Hai người đã kết nối, có XP tuần khác nhau | Hoàn thành một bài, mở lại bảng | Thứ hạng giảm dần theo XP từ đầu tuần theo giờ Việt Nam. So với dữ liệu tuần, tránh dùng tổng XP cả đời. |

### US-08. Nhắc học đúng giờ

Là người học có giờ tự học cố định, tôi muốn đặt và tắt nhắc hằng ngày để chủ động quản lý thời gian học.

| Ca | Điều kiện ban đầu | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| 08-A | Máy thử đã cấp quyền, ghi giờ địa phương | Lưu một giờ sau thời điểm thử vài phút. Đưa app về nền. | Thông báo đến đúng lịch đã chọn. Ghi giờ nhận thực tế và tình trạng tiết kiệm pin. |
| 08-B | Có giờ nhắc đã lưu | Nhập 25:61 rồi lưu. Thử tiếp với quyền thông báo bị từ chối. | Hiện thông báo phù hợp cho từng lỗi. Không báo lưu thành công hoặc ghi đè giờ hợp lệ khi thao tác thất bại. |
| 08-C | Đã lưu giờ nhắc gần nhất | Đổi giờ rồi tắt nhắc trước giờ mới | Không còn nhắc trùng giờ cũ hoặc giờ mới sau khi tắt. Hồ sơ hiển thị đúng khi mở lại. |

## Phạm vi phát sinh và quyết định cần lưu

| Nội dung | Cách trình bày trong buổi báo cáo | Minh chứng |
|---|---|---|
| Quảng cáo và mua Pro | Hoãn theo yêu cầu của nhóm. Đánh dấu ngoài phạm vi khi báo cáo US-03 AC-03 và US-05 AC-02. Giữ kiểm thử khả năng học tiếp. | [Hướng dẫn QA](../.agents/skills/lingocraft-qa/SKILL.md) |
| TOEIC | Dùng từ “đề mô phỏng”. Phân biệt nội dung của nhóm với liên kết tham khảo chính thức. Kiểm tra 6 đề, 200 câu mỗi đề, chuyển Part và lưu lượt làm. | [Nguồn đề](../mobile/toeic/SOURCES.md), [ngân hàng đề](../mobile/tests/toeic-papers.test.mjs), [luồng làm bài](../mobile/tests/toeic-engine.test.mjs) |
| Thư viện | Minh họa một chuyên đề lý thuyết rồi luyện tập. Mở một thẻ từ đơn, nghe mẫu, lưu và tìm lại. Kiểm tra từ vựng tự động chỉ bao phủ một phần thao tác này. | [Chuyên đề](../mobile/GrammarChapter.tsx), [thẻ từ](../mobile/vocabulary/WordCard.tsx), [test từ vựng](../mobile/tests/vocabulary.test.mjs) |
| Trợ giảng Gemini | Trình bày riêng kiểm thử với dữ liệu mô phỏng và lượt dùng thật. | [Kiểm thử dịch vụ với fetch giả lập](../supabase/tests/tutor.test.mjs), [kịch bản TC-05](../qa/reports/US-03.md) |

Khi chốt bản, BA ghi lại thay đổi phạm vi được nhóm thống nhất. Dev ghi mã commit hoặc build. QA ghi bằng chứng tái kiểm bên cạnh kết quả cũ. PO đối chiếu với quan sát người học trước khi quyết định nghiệm thu.
