-- Existing attempts have no known timestamp. New attempts use server time.
alter table public.lesson_answers add column answered_at timestamptz;
alter table public.lesson_answers alter column answered_at set default now();

create function public.my_lesson_catalog(track_code text)
returns table(id uuid,title text,estimated_minutes integer,answered integer,total integer,last_answer_at timestamptz,score_percent integer,xp_earned integer)
language sql stable security invoker set search_path='' as $$
 select l.id,l.title,l.estimated_minutes,count(a.question_id)::integer,count(q.id)::integer,max(a.answered_at),p.score_percent,p.xp_earned
 from public.lessons l join public.learning_tracks t on t.id=l.track_id
 left join public.questions q on q.lesson_id=l.id
 left join public.lesson_answers a on a.question_id=q.id and a.user_id=auth.uid()
 left join public.user_progress p on p.lesson_id=l.id and p.user_id=auth.uid()
 where t.code=track_code group by l.id,p.score_percent,p.xp_earned order by l.order_index
$$;
create function public.my_lesson_mistakes(lesson uuid)
returns table(id uuid,prompt text,choice text,answer text)
language sql stable security definer set search_path='' as $$
 select q.id,q.prompt_text,a.choice,q.correct_answer from public.lesson_answers a join public.questions q on q.id=a.question_id
 where a.user_id=auth.uid() and q.lesson_id=lesson and not a.is_correct order by q.position
$$;
revoke all on function public.my_lesson_catalog(text),public.my_lesson_mistakes(uuid) from public,anon;
grant execute on function public.my_lesson_catalog(text),public.my_lesson_mistakes(uuid) to authenticated;
