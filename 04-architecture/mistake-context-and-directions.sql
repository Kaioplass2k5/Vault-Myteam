create function public.my_mistake_context(qid uuid) returns table(prompt text,choice text,answer text)
language sql stable security definer set search_path='' as $$
 select q.prompt_text,a.choice,q.correct_answer from public.lesson_answers a join public.questions q on q.id=a.question_id
 where a.user_id=auth.uid() and q.id=qid and not a.is_correct
$$;
revoke all on function public.my_mistake_context(uuid) from public,anon;
grant execute on function public.my_mistake_context(uuid) to authenticated;
with new_lesson as (
 insert into public.lessons(track_id,title,order_index,estimated_minutes)
 select id,'Hỏi đường trong thành phố',3,5 from public.learning_tracks where code='a1-daily' returning id
)
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json)
select l.id,v.idx,'mcq',v.prompt,v.answer,to_jsonb(v.choices) from new_lesson l cross join (values
(1,'Hỏi đường đến nhà ga','How do I get to the station?',array['When does it open?','How do I get to the station?','Where do you work?']),
(2,'Chỉ đường rẽ trái','Turn left.',array['Go straight.','Turn right.','Turn left.']),
(3,'“Across from the bank” nghĩa là ở đâu?','Đối diện ngân hàng',array['Đối diện ngân hàng','Bên trong ngân hàng','Sau ngân hàng']),
(4,'Hỏi xem có đi bộ được không','Can I walk there?',array['Can I help you?','Can I walk there?','Can I pay here?']),
(5,'“At the traffic lights” chỉ vị trí nào?','Chỗ đèn giao thông',array['Chỗ đèn giao thông','Trong bãi xe','Trước nhà ga'])
) as v(idx,prompt,answer,choices);
