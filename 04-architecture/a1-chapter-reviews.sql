alter table public.lessons add column path_position numeric;
create or replace function public.my_lesson_catalog(track_code text)
returns table(id uuid,title text,estimated_minutes integer,answered integer,total integer,last_answer_at timestamptz,score_percent integer,xp_earned integer)
language sql stable security invoker set search_path='' as $$
 select l.id,l.title,l.estimated_minutes,count(a.question_id)::integer,count(q.id)::integer,max(a.answered_at),p.score_percent,p.xp_earned
 from public.lessons l join public.learning_tracks t on t.id=l.track_id
 left join public.questions q on q.lesson_id=l.id
 left join public.lesson_answers a on a.question_id=q.id and a.user_id=auth.uid()
 left join public.user_progress p on p.lesson_id=l.id and p.user_id=auth.uid()
 where t.code=track_code group by l.id,p.score_percent,p.xp_earned order by coalesce(l.path_position,l.order_index),l.order_index
$$;
with units as (
 insert into public.lessons(track_id,order_index,path_position,title,estimated_minutes)
 select t.id,v.idx,v.pos,v.title,5 from public.learning_tracks t
 cross join (values(11,3.5,'Tổng ôn · Hẹn gặp ở quán'),(12,7.5,'Tổng ôn · Một vòng thành phố')) v(idx,pos,title)
 where t.code='a1-daily' returning id,order_index
)
insert into public.questions(lesson_id,position,question_type,prompt_text,correct_answer,options_json,exercise)
select u.id,v.pos,'mcq',v.prompt,v.answer,v.options::jsonb,v.exercise::jsonb from units u join (values
 (11,1,'Nghe lời mời. Hai bạn sẽ gặp nhau ở đâu?','At the café.','["At the hotel.","At the café.","At the bank."]','{"kind":"listen","audio":"Let’s meet at the café next to the bank."}'),
 (11,2,'Điền từ: It is nice to ___ you.','meet','["meet","take","pay"]','{"kind":"blank"}'),
 (11,3,'Xếp câu hỏi đường đến quán cà phê.','Where is the café','["Where is the café","When is breakfast","What is the price"]','{"kind":"tiles","words":["the","café","Where","is"]}'),
 (11,4,'Bạn bước vào quán lúc 8 giờ sáng. Chào nhân viên thế nào?','Good morning.','["Good night.","Good evening.","Good morning."]','{"kind":"mcq"}'),
 (11,5,'Nhân viên hỏi “For here or to go?” Bạn muốn ngồi lại.','For here, please.','["No sugar, please.","For here, please.","Two teas, please."]','{"kind":"mcq"}'),
 (12,1,'Nghe lịch xe. Chuyến xe tiếp theo đi lúc nào?','At ten fifteen.','["At ten fifty.","At nine fifteen.","At ten fifteen."]','{"kind":"listen","audio":"The next bus leaves at a quarter past ten."}'),
 (12,2,'Điền từ: I go to work ___ bus.','by','["on","by","at"]','{"kind":"blank"}'),
 (12,3,'Xếp câu đề nghị đi chợ.','Shall we visit the market','["Shall we visit the market","Is the market open","Where is the shop"]','{"kind":"tiles","words":["market","visit","Shall","the","we"]}'),
 (12,4,'Bảng giá ghi “Apples: £3 per kilo”. Bạn mua nửa ký.','£1.50','["£6.00","£3.00","£1.50"]','{"kind":"mcq"}'),
 (12,5,'Xe buýt dừng lúc 6:00. Bạn rời chợ lúc 6:15. Bạn đã lỡ chuyến bao lâu?','Fifteen minutes.','["Five minutes.","Fifteen minutes.","Fifty minutes."]','{"kind":"mcq"}')
) v(idx,pos,prompt,answer,options,exercise) on u.order_index=v.idx;
