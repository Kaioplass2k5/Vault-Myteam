-- Apply after lingocraft-init.sql.
alter table public.questions add column position integer;
create unique index questions_lesson_position on public.questions(lesson_id, position);
create table public.lesson_answers (
  user_id uuid not null references public.profiles(id) on delete cascade,
  question_id uuid not null references public.questions(id),
  choice text not null, is_correct boolean not null,
  primary key(user_id,question_id)
);
alter table public.lesson_answers enable row level security;
revoke all on public.lesson_answers from public,anon,authenticated;
grant select on public.lesson_answers,public.lessons,public.user_progress to authenticated;
grant select(id,lesson_id,position,prompt_text,options_json,question_type) on public.questions to authenticated;
create policy own_answers on public.lesson_answers for select to authenticated using(user_id=(select auth.uid()));
create policy own_progress on public.user_progress for select to authenticated using(user_id=(select auth.uid()));
create policy read_lessons on public.lessons for select to authenticated using(true);
create policy read_questions on public.questions for select to authenticated using(true);

create function public.check_lesson_answer(qid uuid, selected text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  learner public.profiles;
  item public.questions;
  saved public.lesson_answers;
  day_vn date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  answered integer; correct integer; total integer;
begin
  select * into strict learner from public.profiles where id=auth.uid() for update;
  select q.* into strict item from public.questions q join public.lessons l on l.id=q.lesson_id
    join public.learning_tracks t on t.id=l.track_id where q.id=qid and t.code=learner.target_track and q.question_type='mcq';
  select * into saved from public.lesson_answers where user_id=learner.id and question_id=qid;
  if not found then
    if not learner.is_pro and learner.hearts_current=0 then raise exception 'NO_HEARTS'; end if;
    if selected is null or not (item.options_json ? selected) then raise exception 'INVALID_CHOICE'; end if;
    insert into public.lesson_answers values (learner.id,qid,selected,selected=item.correct_answer) returning * into saved;
    update public.profiles set xp_total=xp_total+case when saved.is_correct then 10 else 0 end,
      hearts_current=hearts_current-case when saved.is_correct or is_pro then 0 else 1 end where id=learner.id;
    select count(*),count(*) filter(where a.is_correct),count(a.question_id) into total,correct,answered
      from public.questions q left join public.lesson_answers a on a.question_id=q.id and a.user_id=learner.id where q.lesson_id=item.lesson_id;
    if total=answered then
      insert into public.user_progress(user_id,lesson_id,score_percent,xp_earned) values(learner.id,item.lesson_id,round(correct*100.0/total),correct*10);
      if not exists(select from public.streak_logs where user_id=learner.id and study_date=day_vn) then
        update public.profiles set streak_current=case when exists(select from public.streak_logs where user_id=learner.id and study_date=day_vn-1)
          then streak_current+1 else 1 end where id=learner.id;
      end if;
      insert into public.streak_logs(user_id,study_date,xp_day) values(learner.id,day_vn,correct*10)
        on conflict(user_id,study_date) do update set xp_day=public.streak_logs.xp_day+excluded.xp_day;
    end if;
  end if;
  return jsonb_build_object('correct',saved.is_correct,'answer',item.correct_answer,'choice',saved.choice);
end;
$$;
revoke all on function public.check_lesson_answer(uuid,text) from public,anon;
grant execute on function public.check_lesson_answer(uuid,text) to authenticated;
insert into public.lessons(track_id,title,order_index,estimated_minutes) select id,'Chào hỏi và làm quen',1,5 from public.learning_tracks where code='a1-daily';
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json) select l.id,1,'mcq','Chào ai đó vào buổi sáng','Good morning','["Good night","Good morning","See you"]'::jsonb from public.lessons l join public.learning_tracks t on t.id=l.track_id where t.code='a1-daily' and l.order_index=1;
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json) select l.id,2,'mcq','Hỏi tên một người','What is your name?','["What is your name?","How old are you?","Where are you?"]'::jsonb from public.lessons l join public.learning_tracks t on t.id=l.track_id where t.code='a1-daily' and l.order_index=1;
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json) select l.id,3,'mcq','Giới thiệu tên mình','My name is An.','["I see An.","I like An.","My name is An."]'::jsonb from public.lessons l join public.learning_tracks t on t.id=l.track_id where t.code='a1-daily' and l.order_index=1;
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json) select l.id,4,'mcq','Đáp lời “Nice to meet you.”','Nice to meet you too.','["Good night.","Nice to meet you too.","Here you are."]'::jsonb from public.lessons l join public.learning_tracks t on t.id=l.track_id where t.code='a1-daily' and l.order_index=1;
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json) select l.id,5,'mcq','Tạm biệt và hẹn gặp ngày mai','See you tomorrow.','["See you tomorrow.","Thank you.","Welcome home."]'::jsonb from public.lessons l join public.learning_tracks t on t.id=l.track_id where t.code='a1-daily' and l.order_index=1;
insert into public.lessons(track_id,title,order_index,estimated_minutes) select id,'Gọi món ở quán cà phê',2,5 from public.learning_tracks where code='a1-daily';
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json) select l.id,1,'mcq','Gọi một cốc trà','A cup of tea, please.','["A table for two.","A cup of tea, please.","The bill is wrong."]'::jsonb from public.lessons l join public.learning_tracks t on t.id=l.track_id where t.code='a1-daily' and l.order_index=2;
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json) select l.id,2,'mcq','Hỏi giá','How much is it?','["How much is it?","What time is it?","How far is it?"]'::jsonb from public.lessons l join public.learning_tracks t on t.id=l.track_id where t.code='a1-daily' and l.order_index=2;
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json) select l.id,3,'mcq','Gọi đồ mang đi','To go, please.','["Come in, please.","Sit down, please.","To go, please."]'::jsonb from public.lessons l join public.learning_tracks t on t.id=l.track_id where t.code='a1-daily' and l.order_index=2;
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json) select l.id,4,'mcq','Yêu cầu không thêm đường','No sugar, please.','["More milk, please.","No sugar, please.","Extra ice, please."]'::jsonb from public.lessons l join public.learning_tracks t on t.id=l.track_id where t.code='a1-daily' and l.order_index=2;
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json) select l.id,5,'mcq','Xin hóa đơn','The bill, please.','["The bill, please.","A seat, please.","A spoon, please."]'::jsonb from public.lessons l join public.learning_tracks t on t.id=l.track_id where t.code='a1-daily' and l.order_index=2;
insert into public.lessons(track_id,title,order_index,estimated_minutes) select id,'Ngày đầu ở văn phòng',1,5 from public.learning_tracks where code='office';
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json) select l.id,1,'mcq','Giới thiệu đồng nghiệp','This is my colleague.','["This is my office.","This is my colleague.","This is my desk."]'::jsonb from public.lessons l join public.learning_tracks t on t.id=l.track_id where t.code='office' and l.order_index=1;
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json) select l.id,2,'mcq','Hẹn họp lúc chín giờ','Let''s meet at nine.','["Let''s meet at nine.","Let''s skip the meeting.","Let''s finish at noon."]'::jsonb from public.lessons l join public.learning_tracks t on t.id=l.track_id where t.code='office' and l.order_index=1;
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json) select l.id,3,'mcq','Xin nhắc lại','Could you repeat that?','["Are you free tomorrow?","Can you sign here?","Could you repeat that?"]'::jsonb from public.lessons l join public.learning_tracks t on t.id=l.track_id where t.code='office' and l.order_index=1;
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json) select l.id,4,'mcq','Thông báo đã gửi email','I sent the email.','["I read the report.","I sent the email.","I printed the file."]'::jsonb from public.lessons l join public.learning_tracks t on t.id=l.track_id where t.code='office' and l.order_index=1;
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json) select l.id,5,'mcq','Cảm ơn sự giúp đỡ','Thanks for your help.','["Thanks for your help.","Welcome to the team.","Sorry for the delay."]'::jsonb from public.lessons l join public.learning_tracks t on t.id=l.track_id where t.code='office' and l.order_index=1;
insert into public.lessons(track_id,title,order_index,estimated_minutes) select id,'Đọc thông báo nơi làm việc',1,5 from public.learning_tracks where code='toeic-b1';
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json) select l.id,1,'mcq','“The meeting has been postponed.” Cuộc họp đã…','bị hoãn','["bị hủy","bị hoãn","kết thúc"]'::jsonb from public.lessons l join public.learning_tracks t on t.id=l.track_id where t.code='toeic-b1' and l.order_index=1;
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json) select l.id,2,'mcq','“Submit the form by Friday.” Hạn cuối là khi nào?','Thứ Sáu','["Thứ Sáu","Thứ Hai","Thứ Năm"]'::jsonb from public.lessons l join public.learning_tracks t on t.id=l.track_id where t.code='toeic-b1' and l.order_index=1;
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json) select l.id,3,'mcq','“Staff only” chỉ đối tượng nào?','Nhân viên','["Nhà cung cấp","Khách hàng","Nhân viên"]'::jsonb from public.lessons l join public.learning_tracks t on t.id=l.track_id where t.code='toeic-b1' and l.order_index=1;
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json) select l.id,4,'mcq','“The entrance is closed.” Nơi nào đang đóng?','Lối vào','["Nhà kho","Lối vào","Phòng họp"]'::jsonb from public.lessons l join public.learning_tracks t on t.id=l.track_id where t.code='toeic-b1' and l.order_index=1;
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json) select l.id,5,'mcq','“Please confirm your attendance.” Người nhận cần làm gì?','Xác nhận tham dự','["Xác nhận tham dự","Gửi hóa đơn","Đổi lịch họp"]'::jsonb from public.lessons l join public.learning_tracks t on t.id=l.track_id where t.code='toeic-b1' and l.order_index=1;
