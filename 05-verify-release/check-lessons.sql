-- LingoCraft • Chỉ chạy trong môi trường dev với quyền kiểm thử.
-- Mỗi bài dùng một hồ sơ ngẫu nhiên, không có email hay mật khẩu.
-- Luôn hoàn tác ở cuối mỗi vòng, kể cả khi kiểm tra thất bại.
do $qa$
declare
  item record;
  question_row record;
  learner uuid;
  bad_id uuid;
  wrong text;
  outcome jsonb;
  retry jsonb;
  summary record;
  prof record;
  n int := 0;
  total_questions int := 0;
  distribution jsonb := '{}'::jsonb;
begin
  for item in
    select l.id, t.code, l.order_index, count(q.id)::int as size
    from public.learning_tracks t
    join public.lessons l on l.track_id=t.id
    join public.questions q on q.lesson_id=l.id
    group by l.id, t.code, l.order_index
    order by t.code, l.order_index
  loop
    learner := gen_random_uuid();
    begin
      insert into auth.users(id) values (learner);
      update public.profiles set target_track=item.code where id=learner;
      if not found then raise exception 'PROFILE_MISSING'; end if;
      perform set_config('request.jwt.claim.sub', learner::text, true);
      if auth.uid() is distinct from learner then raise exception 'INCORRECT_TEST_SUBJECT'; end if;
      select x.id, option.value into strict bad_id, wrong
      from public.questions x
      cross join lateral jsonb_array_elements_text(x.options_json) as option(value)
      where x.lesson_id=item.id and x.exercise->>'kind'='mcq' and option.value<>x.correct_answer
      order by x.position, option.value limit 1;

      outcome := public.check_lesson_answer(bad_id,wrong);
      if (outcome->>'correct')::boolean is distinct from false then raise exception 'WRONG_CHOICE'; end if;
      retry := public.check_lesson_answer(bad_id,outcome->>'answer');
      if outcome is distinct from retry then raise exception 'RETRY_CHANGED_RESULT'; end if;
      select * into strict summary from public.my_lesson_catalog(item.code) where id=item.id;
      if summary.answered is distinct from 1 or summary.score_percent is not null then raise exception 'RESUME'; end if;

      for question_row in select id, correct_answer from public.questions where lesson_id=item.id and id<>bad_id order by position loop
        outcome := public.check_lesson_answer(question_row.id,question_row.correct_answer);
        if (outcome->>'correct')::boolean is distinct from true then raise exception 'CORRECT_CHOICE'; end if;
      end loop;
      select * into strict summary from public.my_lesson_catalog(item.code) where id=item.id;
      select xp_total, hearts_current, streak_current into strict prof from public.profiles where id=learner;
      if summary.answered is distinct from item.size
          or summary.score_percent is distinct from round(100.0*(item.size-1)/item.size)::int
          or summary.xp_earned is distinct from (item.size-1)*10
          or prof.xp_total is distinct from (item.size-1)*10
          or prof.hearts_current is distinct from 4 or prof.streak_current is distinct from 1
          or (select count(*) from public.my_lesson_mistakes(item.id) where id=bad_id)<>1
      then raise exception 'INCONSISTENT_PROGRESS % / %',item.code,item.order_index; end if;

      -- Hoàn tác dữ liệu của ca thử, chỉ giữ bộ đếm cục bộ.
      raise exception using errcode='LC001', message='ROLLBACK_TEST_CASE';
    exception when sqlstate 'LC001' then
      if sqlerrm <> 'ROLLBACK_TEST_CASE' then raise; end if;
    end;
    if exists(select from auth.users where id=learner)
       or exists(select from public.profiles where id=learner)
       or exists(select from public.lesson_answers where user_id=learner)
       or exists(select from public.user_progress where user_id=learner)
       or exists(select from public.streak_logs where user_id=learner)
    then raise exception 'FIXTURE_REMAINS'; end if;
    n := n + 1;
    total_questions := total_questions + item.size;
    distribution := jsonb_set(distribution,array[item.code],to_jsonb(coalesce((distribution->>item.code)::int,0)+1));
  end loop;
  if n=0 then raise exception 'NO_LESSONS'; end if;
  perform set_config('lingocraft.qa_counts', jsonb_build_object('passed_lessons',n,
    'questions',total_questions,'repeat_submissions',n,'rollbacks_verified',n,'tracks',distribution)::text,true);
end
$qa$;
select current_setting('lingocraft.qa_counts')::jsonb as results;
