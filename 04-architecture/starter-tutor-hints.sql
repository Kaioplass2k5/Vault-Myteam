create table public.tutor_hints(question_id uuid references public.questions on delete cascade, choice text, correct_answer text not null, explanation text not null, primary key(question_id,choice));
alter table public.tutor_hints enable row level security;
revoke all on public.tutor_hints from public,anon,authenticated;
insert into public.tutor_hints select q.id,v.choice,v.answer,v.hint from (values
('“Across from the bank” nghĩa là ở đâu?','Đối diện ngân hàng','Bên trong ngân hàng','Bên trong là inside. Across from là đối diện, ở phía bên kia đường.'),
('“Across from the bank” nghĩa là ở đâu?','Đối diện ngân hàng','Sau ngân hàng','Phía sau là behind. Across from là đối diện, ở phía bên kia đường.'),
('“At the traffic lights” chỉ vị trí nào?','Chỗ đèn giao thông','Trong bãi xe','Bãi xe là car park. Traffic lights là đèn giao thông.'),
('“At the traffic lights” chỉ vị trí nào?','Chỗ đèn giao thông','Trước nhà ga','Nhà ga là station. Traffic lights là đèn giao thông.'),
('“Please confirm your attendance.” Người nhận cần làm gì?','Xác nhận tham dự','Gửi hóa đơn','Hóa đơn là invoice. Confirm your attendance nghĩa là xác nhận mình sẽ có mặt.'),
('“Please confirm your attendance.” Người nhận cần làm gì?','Xác nhận tham dự','Đổi lịch họp','Đổi lịch là reschedule. Confirm your attendance nghĩa là xác nhận mình sẽ có mặt.'),
('“Staff only” chỉ đối tượng nào?','Nhân viên','Nhà cung cấp','Nhà cung cấp là supplier. Staff là nhân viên; only nghĩa là chỉ dành cho.'),
('“Staff only” chỉ đối tượng nào?','Nhân viên','Khách hàng','Khách hàng là customer. Staff là nhân viên; only nghĩa là chỉ dành cho.'),
('“Submit the form by Friday.” Hạn cuối là khi nào?','Thứ Sáu','Thứ Hai','Thứ Hai là Monday. By Friday nghĩa là chậm nhất vào thứ Sáu.'),
('“Submit the form by Friday.” Hạn cuối là khi nào?','Thứ Sáu','Thứ Năm','Thứ Năm là Thursday. By Friday nghĩa là chậm nhất vào thứ Sáu.'),
('“The entrance is closed.” Nơi nào đang đóng?','Lối vào','Nhà kho','Nhà kho là warehouse. Entrance là lối vào.'),
('“The entrance is closed.” Nơi nào đang đóng?','Lối vào','Phòng họp','Phòng họp là meeting room. Entrance là lối vào.'),
('“The meeting has been postponed.” Cuộc họp đã…','bị hoãn','bị hủy','Bị hủy là cancelled. Postponed nghĩa là dời sang lúc khác.'),
('“The meeting has been postponed.” Cuộc họp đã…','bị hoãn','kết thúc','Đã kết thúc là finished. Postponed nghĩa là dời sang lúc khác.'),
('Cảm ơn sự giúp đỡ','Thanks for your help.','Welcome to the team.','Welcome dùng để chào đón. Thanks for your help là lời cảm ơn người giúp mình.'),
('Cảm ơn sự giúp đỡ','Thanks for your help.','Sorry for the delay.','Sorry dùng để xin lỗi. Thanks for your help là lời cảm ơn người giúp mình.'),
('Chào ai đó vào buổi sáng','Good morning','Good night','Good night dùng để chúc ngủ ngon. Good morning dùng để chào vào buổi sáng.'),
('Chào ai đó vào buổi sáng','Good morning','See you','See you dùng khi tạm biệt. Good morning dùng để chào vào buổi sáng.'),
('Chỉ đường rẽ trái','Turn left.','Go straight.','Go straight là đi thẳng. Turn left nghĩa là rẽ trái.'),
('Chỉ đường rẽ trái','Turn left.','Turn right.','Turn right là rẽ phải. Turn left nghĩa là rẽ trái.'),
('Đáp lời “Nice to meet you.”','Nice to meet you too.','Good night.','Good night là lời chúc ngủ ngon. Thêm too để đáp lại: mình cũng vui được gặp bạn.'),
('Đáp lời “Nice to meet you.”','Nice to meet you too.','Here you are.','Here you are dùng khi đưa đồ. Thêm too để đáp lại: mình cũng vui được gặp bạn.'),
('Giới thiệu đồng nghiệp','This is my colleague.','This is my office.','Office là văn phòng. Colleague là đồng nghiệp.'),
('Giới thiệu đồng nghiệp','This is my colleague.','This is my desk.','Desk là bàn làm việc. Colleague là đồng nghiệp.'),
('Giới thiệu tên mình','My name is An.','I see An.','I see là tôi nhìn thấy. My name is… dùng để giới thiệu tên mình.'),
('Giới thiệu tên mình','My name is An.','I like An.','I like là tôi thích. My name is… dùng để giới thiệu tên mình.'),
('Gọi đồ mang đi','To go, please.','Come in, please.','Come in là mời vào. To go dùng khi đặt đồ mang đi.'),
('Gọi đồ mang đi','To go, please.','Sit down, please.','Sit down là mời ngồi. To go dùng khi đặt đồ mang đi.'),
('Gọi một cốc trà','A cup of tea, please.','A table for two.','A table for two là bàn cho hai người. A cup of tea là một cốc trà.'),
('Gọi một cốc trà','A cup of tea, please.','The bill is wrong.','The bill is wrong là hóa đơn bị sai. A cup of tea là một cốc trà.'),
('Hẹn họp lúc chín giờ','Let''s meet at nine.','Let''s skip the meeting.','Skip là bỏ qua cuộc họp. Meet at nine nghĩa là gặp nhau lúc chín giờ.'),
('Hẹn họp lúc chín giờ','Let''s meet at nine.','Let''s finish at noon.','Finish at noon là kết thúc lúc trưa. Meet at nine nghĩa là gặp nhau lúc chín giờ.'),
('Hỏi đường đến nhà ga','How do I get to the station?','When does it open?','When hỏi về thời gian. How do I get to…? dùng để hỏi đường.'),
('Hỏi đường đến nhà ga','How do I get to the station?','Where do you work?','Where do you work hỏi nơi làm việc. How do I get to…? dùng để hỏi đường.'),
('Hỏi giá','How much is it?','What time is it?','What time hỏi giờ. How much dùng để hỏi giá.'),
('Hỏi giá','How much is it?','How far is it?','How far hỏi khoảng cách. How much dùng để hỏi giá.'),
('Hỏi tên một người','What is your name?','How old are you?','How old hỏi tuổi. What is your name? hỏi tên của người nghe.'),
('Hỏi tên một người','What is your name?','Where are you?','Where hỏi địa điểm. What is your name? hỏi tên của người nghe.'),
('Hỏi xem có đi bộ được không','Can I walk there?','Can I help you?','Help là giúp đỡ. Walk there nghĩa là đi bộ đến đó.'),
('Hỏi xem có đi bộ được không','Can I walk there?','Can I pay here?','Pay là thanh toán. Walk there nghĩa là đi bộ đến đó.'),
('Tạm biệt và hẹn gặp ngày mai','See you tomorrow.','Thank you.','Thank you là cảm ơn. See you tomorrow nghĩa là hẹn gặp lại ngày mai.'),
('Tạm biệt và hẹn gặp ngày mai','See you tomorrow.','Welcome home.','Welcome home là mừng bạn về nhà. See you tomorrow nghĩa là hẹn gặp lại ngày mai.'),
('Thông báo đã gửi email','I sent the email.','I read the report.','Read the report là đọc báo cáo. Sent là quá khứ của send: đã gửi.'),
('Thông báo đã gửi email','I sent the email.','I printed the file.','Printed là đã in. Sent là quá khứ của send: đã gửi.'),
('Xin hóa đơn','The bill, please.','A seat, please.','A seat là chỗ ngồi. The bill là hóa đơn cần thanh toán.'),
('Xin hóa đơn','The bill, please.','A spoon, please.','A spoon là một chiếc thìa. The bill là hóa đơn cần thanh toán.'),
('Xin nhắc lại','Could you repeat that?','Are you free tomorrow?','Are you free hỏi người kia có rảnh. Repeat là nói lại điều vừa nói.'),
('Xin nhắc lại','Could you repeat that?','Can you sign here?','Sign here là ký vào đây. Repeat là nói lại điều vừa nói.'),
('Yêu cầu không thêm đường','No sugar, please.','More milk, please.','More milk là thêm sữa. No sugar nghĩa là không đường.'),
('Yêu cầu không thêm đường','No sugar, please.','Extra ice, please.','Extra ice là thêm đá. No sugar nghĩa là không đường.')
) v(prompt,answer,choice,hint) join public.questions q on q.prompt_text=v.prompt and q.correct_answer=v.answer;
create function public.explain_my_answer(qid uuid) returns text language plpgsql security definer set search_path='' as $$
declare hint text; given text;
begin
 select h.explanation,a.choice into hint,given from public.lesson_answers a join public.tutor_hints h on h.question_id=a.question_id and h.choice=a.choice join public.questions q on q.id=h.question_id and q.correct_answer=h.correct_answer
 where a.user_id=auth.uid() and a.question_id=qid and not a.is_correct;
 if hint is not null then
 perform pg_advisory_xact_lock(hashtext(auth.uid()::text),hashtext(qid::text));
 if not exists(select from public.ai_explanation_logs where user_id=auth.uid() and question_id=qid and user_answer=given) then
 insert into public.ai_explanation_logs(user_id,question_id,user_answer,ai_vietnamese_explanation) values(auth.uid(),qid,given,hint);
 end if;end if;
 return hint;
end $$;
revoke all on function public.explain_my_answer(uuid) from public,anon;
grant execute on function public.explain_my_answer(uuid) to authenticated;
