-- Chỉ đọc số liệu tổng hợp trên các bảng học. Không đưa thông tin hồ sơ vào báo cáo.
-- Đổi mốc nếu cần. Chạy lại sẽ phản ánh trạng thái hiện tại của các bản ghi còn lưu.
with cutoff as (
  select timestamptz '2026-12-16 00:00:00+07' as until_time
), answers as (
  select a.user_id, q.lesson_id, a.is_correct, a.answered_at
  from public.lesson_answers a
  join public.questions q on q.id = a.question_id
  cross join cutoff c
  where a.answered_at < c.until_time or a.answered_at is null
), starts as (
  select distinct user_id, lesson_id from answers
), finishes as (
  select distinct user_id, lesson_id from public.user_progress cross join cutoff c
  where completed_at < c.until_time
)
select
  (select count(*) from public.learning_tracks) as tracks,
  (select count(*) from public.lessons) as lessons,
  (select count(*) from public.questions) as questions,
  (select count(distinct user_id) from answers) as accounts_with_answer,
  (select count(*) from answers) as answers,
  (select count(*) from answers where answered_at is null) as undated,
  (select count(*) from answers where not is_correct) as mistakes,
  count(*) as started_pairs,
  count(f.lesson_id) as completed_pairs,
  round(100.0 * count(f.lesson_id) / nullif(count(*), 0), 1) as completion_percent,
  count(distinct f.user_id) as accounts_finished,
  (select count(*) from finishes) as total_finish_pairs
from starts s left join finishes f using (user_id, lesson_id);
