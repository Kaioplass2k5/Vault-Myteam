alter table public.profiles add column pro_expires_at timestamptz;
create table public.ad_rewards(transaction_id text primary key,user_id uuid references public.profiles on delete cascade,created_at timestamptz not null default now());
alter table public.ad_rewards enable row level security;
revoke all on public.ad_rewards from public,anon,authenticated;
create function public.credit_ad_heart(tx text, learner uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 insert into public.ad_rewards(transaction_id,user_id) values(tx,learner) on conflict do nothing;
 if found then update public.profiles set hearts_current=least(5,hearts_current+1) where id=learner; end if;
end $$;
revoke all on function public.credit_ad_heart(text,uuid) from public,anon,authenticated;
grant execute on function public.credit_ad_heart(text,uuid) to service_role;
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
$function$;
