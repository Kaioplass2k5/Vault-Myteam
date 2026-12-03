# Schema Supabase và ranh giới lưu trữ

| Quan hệ | Dữ liệu và người ghi |
|---|---|
| auth.users → profiles | Trigger tạo hồ sơ khi đăng ký. Hồ sơ chứa lộ trình, tên hiển thị, giờ nhắc và các chỉ số XP, chuỗi ngày, tim |
| learning_tracks → lessons → questions | Bài theo chặng và câu hỏi của bài. Thứ tự bài được xác định trong từng lộ trình |
| profiles, questions → lesson_answers | Ghi đáp án qua RPC chấm bài; có thể dùng lại để tìm lỗi của người học |
| profiles, lessons → user_progress | Lưu kết quả hoàn thành bài và XP đạt được |
| review_schedule, streak_logs | Lịch ôn và hoạt động theo ngày |
| friend_challenges | Lời mời giữa hai tài khoản, dùng cho luồng bạn học |

### Đọc SQL theo tác vụ

- [Khởi tạo](lingocraft-init.sql) định nghĩa bảng nền, trigger, quyền truy cập và chính sách RLS. [Lesson practice](lesson-practice.sql) thêm lượt trả lời và RPC chấm.
- [Resume and review](resume-and-review.sql) trả danh mục và lỗi để học tiếp. [Guided practice](guided-practice.sql) cập nhật chấm đáp án và lịch ôn. [Tổng ôn A1](a1-chapter-reviews.sql) cập nhật danh mục.
- [Bạn học và hồi tim](practice-and-friends.sql), [thưởng luyện nói](speech-rewards.sql) và [phần thưởng đã xác minh](verified-rewards.sql) xử lý các hiệu ứng cần kiểm soát ở máy chủ.
- [Mở rộng lộ trình](track-expansion-1.sql) và [tên bài học](lesson-titles.sql) chứa thay đổi học liệu. Xem [hướng dẫn chạy](../mobile/README.md) trước khi dựng môi trường mới; một số script có lệnh tạo đối tượng chỉ chạy một lần.

Danh sách từ đã lưu và lượt thi mô phỏng dùng AsyncStorage của thiết bị. Ngân hàng đề và thẻ từ được đóng gói cùng app. Trạng thái biên tập nội dung của tutor dùng SQLite riêng. Khi điều tra lỗi thiếu dữ liệu, xác định loại dữ liệu trước khi truy vấn Postgres.
