alter table public.questions add column exercise jsonb not null default '{"kind":"mcq"}';
grant select(exercise) on public.questions to authenticated;

CREATE OR REPLACE FUNCTION public.check_lesson_answer(qid uuid, selected text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  learner public.profiles;
  item public.questions;
  saved public.lesson_answers;
  day_vn date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  answered integer; correct integer; total integer;
begin
  select * into strict learner from public.profiles where id=auth.uid() for update;
  if learner.pro_expires_at is not null and learner.pro_expires_at<=now() then
    update public.profiles set is_pro=false, pro_expires_at=null where id=learner.id;
    learner.is_pro:=false;
  end if;
  select q.* into strict item from public.questions q join public.lessons l on l.id=q.lesson_id
    join public.learning_tracks t on t.id=l.track_id where q.id=qid and t.code=learner.target_track and q.question_type='mcq';
  select * into saved from public.lesson_answers where user_id=learner.id and question_id=qid;
  if not found then
    if not learner.is_pro and learner.hearts_current=0 then raise exception 'NO_HEARTS'; end if;
    if selected is null or length(trim(selected)) not between 1 and 240 or (item.exercise->>'kind' not in ('tiles','blank') and not (item.options_json ? selected)) then raise exception 'INVALID_CHOICE'; end if;
    insert into public.lesson_answers values (learner.id,qid,selected,case when item.exercise->>'kind' in ('tiles','blank') then lower(trim(regexp_replace(translate(selected,'’',''''), '[[:punct:][:space:]]+', ' ', 'g'))) = lower(trim(regexp_replace(translate(item.correct_answer,'’',''''), '[[:punct:][:space:]]+', ' ', 'g'))) else selected=item.correct_answer end) returning * into saved;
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
$function$
;

update public.questions q set exercise=case q.position
  when 1 then '{"kind":"listen","audio":"A cup of tea, please."}'::jsonb
  when 2 then '{"kind":"tiles","words":["it","How","is","much"]}'::jsonb
  when 4 then '{"kind":"tiles","words":["please","sugar","No"]}'::jsonb end
from public.lessons l join public.learning_tracks t on t.id=l.track_id
where q.lesson_id=l.id and t.code='a1-daily' and l.order_index=2 and q.position in (1,2,4);

update public.questions set exercise='{"kind":"blank"}' where prompt_text like 'Điền vào câu:%';

with lesson as (
  insert into public.lessons(track_id,order_index,title,estimated_minutes)
  select id,8,'Một buổi sáng ở khu phố',5 from public.learning_tracks where code='a1-daily' returning id
)
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json,exercise)
select lesson.id,v.pos,'mcq',v.prompt,v.answer,v.options,v.exercise from lesson cross join (values
  (1,'Nhân viên hỏi bạn muốn uống gì. Nghe câu hỏi.','What would you like to drink?','["What would you like to drink?","Where would you like to sit?","When would you like to leave?"]'::jsonb,'{"kind":"listen","audio":"What would you like to drink?"}'::jsonb),
  (2,'Xếp lời gọi một ly nước cam.','Orange juice please','["Orange juice please","Apple tea please","Water please"]'::jsonb,'{"kind":"tiles","words":["please","juice","Orange"]}'::jsonb),
  (3,'Điền một từ: How ___ is this sandwich?','much','["many","much","long"]'::jsonb,'{"kind":"blank"}'::jsonb),
  (4,'“Breakfast ends at ten.” Bạn đến lúc 9:45. Bạn có thể làm gì?','Order breakfast.','["Buy a train ticket.","Order breakfast.","Check in at a hotel."]'::jsonb,'{"kind":"mcq"}'::jsonb),
  (5,'Bạn hỏi đường đến chợ sau khi ăn sáng.','How do I get to the market?','["Where is my order?","What time is breakfast?","How do I get to the market?"]'::jsonb,'{"kind":"mcq"}'::jsonb)
) v(pos,prompt,answer,options,exercise);

with lesson as (
  insert into public.lessons(track_id,order_index,title,estimated_minutes)
  select id,9,'Từ khu phố đến nhà ga',5 from public.learning_tracks where code='a1-daily' returning id
)
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json,exercise)
select lesson.id,v.pos,'mcq',v.prompt,v.answer,v.options,v.exercise from lesson cross join (values
  (1,'Nghe chỉ dẫn. Bạn cần rẽ về phía nào?','Left','["Right","Left","Straight ahead"]'::jsonb,'{"kind":"listen","audio":"Turn left after the bakery."}'::jsonb),
  (2,'Xếp câu hỏi vị trí trạm xe buýt.','Where is the bus stop','["Where is the bus stop","When is the bus due","How much is the fare"]'::jsonb,'{"kind":"tiles","words":["bus","the","stop","Where","is"]}'::jsonb),
  (3,'Điền từ còn thiếu: The train leaves ___ half past eight.','at','["in","on","at"]'::jsonb,'{"kind":"blank"}'::jsonb),
  (4,'Vé ghi “Single journey”. Vé dùng cho mấy lượt?','One journey.','["Two journeys.","One journey.","Unlimited journeys."]'::jsonb,'{"kind":"mcq"}'::jsonb),
  (5,'Chuyến xe khởi hành 8:45. Bạn tới bến lúc 8:35. Còn bao lâu?','Ten minutes.','["Five minutes.","Fifteen minutes.","Ten minutes."]'::jsonb,'{"kind":"mcq"}'::jsonb)
) v(pos,prompt,answer,options,exercise);

with lesson as (
  insert into public.lessons(track_id,order_index,title,estimated_minutes)
  select id,10,'Tổng ôn A1 · Một ngày đi chơi',5 from public.learning_tracks where code='a1-daily' returning id
)
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json,exercise)
select lesson.id,v.pos,'mcq',v.prompt,v.answer,v.options,v.exercise from lesson cross join (values
  (1,'Nghe tin nhắn của bạn. Hai người hẹn ở đâu?','Outside the station.','["Inside the café.","Outside the station.","Behind the market."]'::jsonb,'{"kind":"listen","audio":"Meet me outside the station at nine."}'::jsonb),
  (2,'Xếp lời đề nghị đi bộ đến chợ.','Let us walk to the market','["Let us walk to the market","Let us take the train","Let us meet tomorrow"]'::jsonb,'{"kind":"tiles","words":["walk","market","to","us","the","Let"]}'::jsonb),
  (3,'Điền một từ: Two ___ of tea, please.','cups','["cups","cup","cupful"]'::jsonb,'{"kind":"blank"}'::jsonb),
  (4,'Trên thực đơn, trà giá £2 và bánh giá £3. Hai ly trà và một bánh hết bao nhiêu?','Seven pounds.','["Five pounds.","Seven pounds.","Eight pounds."]'::jsonb,'{"kind":"mcq"}'::jsonb),
  (5,'Bạn muốn biết chuyến xe cuối về nhà. Chọn câu hỏi phù hợp.','When does the last bus leave?','["Where is my bus ticket?","How much is lunch?","When does the last bus leave?"]'::jsonb,'{"kind":"mcq"}'::jsonb)
) v(pos,prompt,answer,options,exercise);

create table public.review_schedule(
  user_id uuid not null references public.profiles(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  streak integer not null default 0,
  due_at timestamptz not null,
  primary key(user_id,question_id)
);
alter table public.review_schedule enable row level security;
revoke all on public.review_schedule from public,anon,authenticated;
create function public.review_due() returns table(id uuid,prompt text,options jsonb,exercise jsonb)
language sql stable security definer set search_path='' as $$
  select q.id,q.prompt_text,q.options_json,q.exercise from public.lesson_answers a
  join public.questions q on q.id=a.question_id
  left join public.review_schedule s on s.user_id=a.user_id and s.question_id=q.id
  where a.user_id=auth.uid() and not a.is_correct and coalesce(s.due_at,'-infinity')<=now()
  order by coalesce(s.due_at,coalesce(a.answered_at,'-infinity')),q.id limit 5
$$;
create function public.review_reply(qid uuid, reply text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare item public.questions; prev public.review_schedule; right_answer boolean; level integer;
begin
  perform 1 from public.profiles where id=auth.uid() for update;
  select q.* into strict item from public.lesson_answers a join public.questions q on q.id=a.question_id
    where a.user_id=auth.uid() and not a.is_correct and q.id=qid;
  if reply is null or not(item.options_json ? reply) then raise exception 'INVALID_CHOICE'; end if;
  select * into prev from public.review_schedule where user_id=auth.uid() and question_id=qid;
  right_answer:=reply=item.correct_answer;
  if prev.due_at is null or prev.due_at<=now() then
    level:=case when right_answer then least(4,coalesce(prev.streak,0)+1) else 0 end;
    insert into public.review_schedule values(auth.uid(),qid,level,now()+(array[interval '10 minutes',interval '1 day',interval '3 days',interval '7 days',interval '14 days'])[level+1])
    on conflict(user_id,question_id) do update set streak=excluded.streak,due_at=excluded.due_at;
  end if;
  return jsonb_build_object('correct',right_answer,'answer',item.correct_answer);
end $$;
revoke all on function public.review_due(),public.review_reply(uuid,text) from public,anon;
grant execute on function public.review_due(),public.review_reply(uuid,text) to authenticated;
