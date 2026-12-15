# Kiến trúc LingoCraft AI trên bản ứng viên ngày 15/12/2026

Tài liệu mô tả mã trong thư mục làm việc, bao gồm các thay đổi tích hợp Gemini. [Thiết kế ban đầu](software-architecture.md) ghi lại ý tưởng ở giai đoạn định nghĩa sản phẩm. Khi đối chiếu các tuyến API, lấy đường dẫn trong mã của phiên bản đang chạy làm căn cứ. Nhóm cần xác nhận lại biến cấu hình, phiên bản đã triển khai và phản hồi trên thiết bị trước khi nghiệm thu.

## Các thành phần và đường đi dữ liệu

```mermaid
flowchart LR
    Learner["Người học"] --> App["Expo + React Native<br/>Expo Router"]
    App <-->|"Phiên đăng nhập, dữ liệu theo tài khoản"| Store["AsyncStorage trên thiết bị"]
    App -->|"Email hoặc Google qua PKCE"| Auth["Supabase Auth"]
    Auth -->|"Phiên học viên"| App
    App -->|"Đọc dữ liệu và gọi RPC với phiên học viên"| Data["Supabase Data API"]
    Data <--> DB[("PostgreSQL<br/>Bảng, quyền, RLS và hàm SQL")]
    App -->|"POST với Bearer token"| Edge["Edge Function<br/>lingocraft-ai"]
    Edge -->|"Xác minh người học"| Auth
    Edge -->|"Ngữ cảnh, hạn mức, thưởng và biên tập"| Data
    Edge -->|"Chỉ dẫn, ngữ cảnh và bản thu khi cần"| Gemini["Gemini API"]
    Gemini -->|"JSON theo cấu trúc yêu cầu"| Edge
    Edge -->|"Kết quả hoặc lỗi"| App
    App -->|"Tra một từ"| Words["Free Dictionary API"]
    App -->|"Tìm câu ví dụ"| Examples["Tatoeba"]
```

Đây là cấu hình mặc định khi hai biến địa chỉ dịch vụ tùy chọn để trống. [Ứng dụng](../mobile/App.tsx) và [các màn hình](../mobile/src/app/) chạy trên thiết bị. Supabase thực hiện xác thực, lưu dữ liệu và chạy mã máy chủ. Gemini xử lý những tác vụ ngôn ngữ được chỉ định. Bản cài EAS và bản cập nhật Expo chuyển mã ứng dụng tới người học. Việc triển khai SQL và Edge Function diễn ra riêng.

## Dữ liệu nào được đồng bộ?

| Phần | Nguồn dữ liệu và cách xử lý | Hệ quả khi đổi thiết bị |
| --- | --- | --- |
| Đăng nhập và hồ sơ | [Supabase client](../mobile/supabase.ts) lưu phiên bằng AsyncStorage, dùng PKCE và làm mới phiên. [Đăng nhập Google](../mobile/googleAuth.ts) chọn địa chỉ quay về theo môi trường. App đọc `profiles` và `learning_tracks` sau khi đăng nhập. | Đăng nhập cùng tài khoản để tải hồ sơ và lộ trình. Quyền mở dự án Expo được kiểm tra riêng. |
| Bài học đồng bộ | [LessonPractice](../mobile/LessonPractice.tsx) gọi `my_lesson_catalog`, đọc `questions` và `lesson_answers`. Hàm [check_lesson_answer](guided-practice.sql) đối chiếu lựa chọn, lưu lượt trả lời và cập nhật XP, tim, tiến độ cùng chuỗi ngày theo điều kiện. | Đọc số câu đã trả lời từ máy chủ để học tiếp. Khi luyện lại, app lấy dữ liệu đã chấm để đối chiếu tại máy. |
| Bài mở rộng chưa có trong danh mục máy chủ | [TrackPracticePreview](../mobile/TrackPracticePreview.tsx) gọi `/track/practice` và `/track/check` với lộ trình, thứ tự bài, vị trí câu và lựa chọn tương ứng. Hàm xử lý đọc đáp án trong danh mục, không gọi Gemini. | Tiến độ theo tài khoản, lộ trình và bài trên thiết bị. Lượt này không cộng XP. |
| Ngữ pháp, từ vựng và tra theo câu | [Thư viện](../mobile/src/app/library.tsx) đọc học liệu đóng gói. Danh sách từ đã lưu, [cụm từ](../mobile/ContextDictionary.tsx) và [lịch ôn ngữ pháp](../mobile/grammarReview.ts) nằm trên thiết bị theo tài khoản. | Các mục này không tự chuyển sang máy khác. |
| TOEIC | [Bộ xử lý bài thi](../mobile/toeic/engine.ts) điều khiển phần thi, hạn giờ, lượt nghe và chấm số câu đúng. [Phiên làm bài](../mobile/toeic/useToeicSession.ts) lưu theo cặp tài khoản và mã đề. | Mỗi đề lưu một lượt riêng trên máy. Đồng hồ thi tiếp tục tính khi rời màn hình. |
| Bạn học và nhắc học | [StudyTools](../mobile/StudyTools.tsx) dùng `friend_board`, `invite_friend`, `answer_invite` và lưu giờ ở `profiles.reminder_time`. Thiết bị lên lịch nhắc tại chỗ. | Cần kiểm tra quyền thông báo và lịch nhắc trên từng thiết bị. |

Các hàm SQL và chính sách truy cập có thể xem tại [schema nền](lingocraft-init.sql), [thực hành](lesson-practice.sql), [tiếp tục học và xem lỗi](resume-and-review.sql), [bạn học và hồi tim](practice-and-friends.sql). Các liên kết này dùng để tra cứu, không phải thứ tự chạy lại SQL trên hệ thống đã có dữ liệu.

## US-03. Điều gì xảy ra khi người học yêu cầu giải thích?

```mermaid
sequenceDiagram
    actor U as Người học
    participant A as Ứng dụng
    participant D as Supabase Data API
    participant F as lingocraft-ai
    participant S as Supabase Auth
    participant G as Gemini
    U->>A: Kiểm tra đáp án trong bài đồng bộ
    A->>D: check_lesson_answer(qid, selected)
    D-->>A: Đúng hoặc sai và phản hồi
    alt Câu đúng
        A-->>U: Cho phép học tiếp
    else Câu sai
        A-->>U: Hiện đáp án và nút yêu cầu giải thích
        U->>A: Giải thích lỗi sai bằng AI
        A->>D: explain_my_answer(qid)
        alt Đã có lời giải phù hợp
            D-->>A: Lời giải soạn sẵn
        else RPC không có lời giải sau khi bỏ khoảng trắng
            A->>F: POST /explain với question_id
            F->>S: Xác minh Bearer token
            S-->>F: Danh tính học viên
            F->>D: my_mistake_context(qid) theo phiên học viên
            D-->>F: Đề bài, lựa chọn sai và đáp án
            F->>D: reserve_tutor_call theo người học
            alt Có ngữ cảnh hợp lệ và còn lượt
                F->>G: Yêu cầu giải thích ngắn bằng tiếng Việt
                G-->>F: JSON chứa trường text
                F-->>A: Nội dung đã kiểm tra cấu trúc
            else Hết lượt
                F-->>A: HTTP 429
            end
        end
        A-->>U: Xem lời giải hoặc thử lại và học tiếp
    end
```

1. Chương trình xác định đúng sai trước khi người học yêu cầu lời giải. Trong lượt học mới của bài đồng bộ, [LessonPractice](../mobile/LessonPractice.tsx) mở [bảng phản hồi](../mobile/FeedbackBottomSheet.tsx) có nút giải thích nếu người học trả lời sai. Màn hình xem lại các câu sai cũng có nút này.
2. [Thành phần Explain](../mobile/Tutor.tsx) gọi [explain_my_answer](starter-tutor-hints.sql). Hàm tìm lời giải có sẵn trong `tutor_hints` theo câu, lựa chọn sai và đáp án chuẩn, đối chiếu với lượt trả lời của `auth.uid()`. Khi khớp, hàm ghi nhận lần xem trong `ai_explanation_logs`. Đây là kho lời giải soạn sẵn. Nhánh Gemini hiện không tự ghi nội dung vừa sinh vào kho này.
3. Nếu RPC không trả về chuỗi có nội dung sau khi bỏ khoảng trắng, [tutorClient](../mobile/tutorClient.ts) gửi mã câu hỏi đến `/functions/v1/lingocraft-ai/explain`. [Hàm xử lý](../supabase/functions/lingocraft-ai/handler.js) gọi [my_mistake_context](mistake-context-and-directions.sql) bằng phiên của học viên. Chỉ lượt sai của chính tài khoản đó được trả về. Không có bản ghi phù hợp thì hàm trả 404 và dừng trước khi gọi mô hình.
4. [Mã gọi Gemini](../supabase/functions/lingocraft-ai/ai.js) gửi đề, lựa chọn và đáp án kèm yêu cầu giải thích bằng tiếng Việt trong tối đa hai câu. Mã kiểm tra phản hồi theo cấu trúc JSON, ứng dụng hiển thị tối đa bốn dòng. Chỉ dẫn về độ dài không bảo đảm nội dung đúng hoặc vừa trên mọi cỡ màn hình. TC-05 cần kiểm tra điều này với phản hồi thật.
5. Khi gặp lỗi, nút giải thích cho phép thử lại, người học vẫn có thể chuyển câu. Mô hình chỉ sinh lời giải theo yêu cầu. Việc chọn hàm, truy vấn dữ liệu, chấm điểm và tính XP do mã ứng dụng, Edge Function và SQL quyết định.

## Những tác vụ còn lại của trợ giảng

Các đường dẫn sau là phần đuôi của `/functions/v1/lingocraft-ai`. Các màn hình dùng chung [hàm gửi yêu cầu](../mobile/tutorClient.ts). [Chương trình chuẩn bị danh mục](../supabase/prepare-tutor.mjs) tổng hợp câu hỏi ngữ pháp, đề viết, lộ trình và nhiệm vụ hội thoại từ học liệu trong kho. Khi đổi học liệu, cần tạo lại danh mục trước khi triển khai Edge Function tương ứng.

| Khi người học hoặc biên tập viên thao tác | Dữ liệu gửi và tuyến xử lý | Kết quả và lựa chọn khi gặp lỗi |
| --- | --- | --- |
| [Xin gợi ý ngữ pháp](../mobile/GrammarTutor.tsx) | `/grammar/hint` nhận mã câu, lựa chọn sai và mã câu trước nếu có. Máy chủ đối chiếu danh mục. | Gợi ý tiếng Việt. Có thể chọn lại hoặc xem lời giải trong bài. |
| [Gửi bài viết](../mobile/GrammarTutor.tsx) | `/grammar/writing` nhận mã nhiệm vụ và bài viết tối đa 1.200 ký tự. | Nhận xét và phân loại đúng, cần sửa hoặc lạc đề. Có thể đối chiếu bài mẫu. |
| [Tra nghĩa trong câu](../mobile/ContextDictionary.tsx) | `/dictionary/context` nhận câu tối đa 500 ký tự và chỉ số từ. | Nghĩa, từ loại, lý do và cụm trong câu. Nếu cụm trả về không chứa đúng vị trí từ, mã dùng lại từ đã chọn. |
| [Hội thoại](../mobile/Roleplay.tsx) | `/dialogue/transcribe` chuyển bản thu thành chữ. Người học có thể sửa rồi gửi từ 1 đến 6 lượt kèm mã tình huống đến `/dialogue/turn`. | Lời đáp, nhận xét, ví dụ và trạng thái nhiệm vụ. Có thể chuyển sang hội thoại mẫu bằng bàn phím. |
| [Đọc theo mẫu](../mobile/Tutor.tsx) | `/speech/daily`, `/speech/office` hoặc `/speech/exam` gửi bản thu. Gemini nhận dạng lời nói. Mã so khớp các từ theo thứ tự với mẫu. | Điểm đo mức khớp lời đọc, không đánh giá chi tiết từng âm vị. Từ 70% có thể nhận 10 XP một lần mỗi câu mẫu trong ngày theo giờ Việt Nam. |
| [Biên tập câu hỏi](../mobile/ChapterEditor.tsx) | `/editor/generate` dùng chuyên đề, trọng tâm và trình độ để tạo bản nháp. Người có quyền xử lý qua `/editor/review`. | Học viên chỉ đọc câu đã duyệt qua `/editor/published`. Danh mục đóng gói vẫn dùng được khi chưa tải được câu bổ sung. |

## Xác thực, cấu hình và phạm vi kiểm tra

- **Xác thực.** Hai biến công khai của app là `EXPO_PUBLIC_SUPABASE_URL` và `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Lệnh POST mặc định gửi publishable key cùng access token của phiên. [Cấu hình](../supabase/config.toml) giao việc xác minh token cho hàm xử lý qua `/auth/v1/user`. POST thiếu phiên hợp lệ hoặc dùng tài khoản ẩn danh bị từ chối. Quyền biên tập dựa trên vai trò trong `app_metadata` hoặc danh sách do quản trị viên cấu hình.
- **Hạn mức và khóa.** `GEMINI_API_KEY` chỉ nằm trong Supabase Secrets ở cấu hình mặc định. Tên model có thể thay bằng `GEMINI_MODEL`. [Hàm giới hạn lượt](../supabase/migrations/20261204000000_gemini_tutor.sql) cho phép tối đa 12 lần đặt lượt gọi Gemini trong mỗi phút theo đồng hồ máy chủ cho mỗi học viên. Các yêu cầu chỉ đọc danh mục hoặc lời giải sẵn không chiếm lượt Gemini. [Quyền cộng thưởng](../supabase/migrations/20261204000001_tutor_speech_privileges.sql) và [quy tắc chống cộng trùng](speech-rewards.sql) nằm trong SQL.
- **Tra cứu trực tiếp.** [ReferenceSearch](../mobile/ReferenceSearch.tsx) dùng [publicReference](../mobile/publicReference.ts) để gửi từ đến Free Dictionary API hoặc truy vấn câu ví dụ đến Tatoeba. Tính năng đọc từ dùng giọng thiết bị. Đây là hai đường tra cứu riêng với **Tra theo câu**, vốn gửi ngữ cảnh qua trợ giảng.
- **Cấu hình khác.** Khi đặt `EXPO_PUBLIC_TUTOR_URL` hoặc `EXPO_PUBLIC_REFERENCE_URL`, ứng dụng dùng dịch vụ tương ứng tại địa chỉ đã chỉ định. Mỗi biến thay thế độc lập. Ứng dụng không tự chuyển sang máy chủ Python khi Gemini lỗi. Xem [cấu hình Expo](../mobile/README.md) và [phương án tự triển khai](../deploy/README.md).
- **Kiểm chứng.** GET `/health` của Edge Function chỉ kiểm tra sự hiện diện của khóa. [Kiểm thử trình xử lý](../supabase/tests/tutor.test.mjs) thay thế dịch vụ bên ngoài bằng phản hồi mô phỏng. Để xác nhận luồng thật, chạy [TC-05](../qa/reports/US-03.md) trên thiết bị của nhóm với câu chưa có lời giải sẵn, ghi lại bản ứng dụng, tình huống, độ trễ và nội dung hiển thị đã ẩn danh.
