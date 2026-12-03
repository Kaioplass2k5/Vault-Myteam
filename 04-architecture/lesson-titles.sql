with names(track_code, lesson_order, title) as (values
  ('a1-daily', 1, 'Chào hỏi và giới thiệu bản thân'),
  ('a1-daily', 2, 'Gọi đồ uống và yêu cầu thanh toán'),
  ('a1-daily', 3, 'Hỏi đường và chỉ đường'),
  ('a1-daily', 4, 'Hỏi giá và thanh toán khi mua sắm'),
  ('a1-daily', 5, 'Mô tả thói quen và giờ giấc sinh hoạt'),
  ('a1-daily', 6, 'Hỏi thông tin tuyến xe và mua vé'),
  ('a1-daily', 7, 'Đưa ra lời mời và thống nhất lịch hẹn'),
  ('a1-daily', 8, 'Thực hành gọi món, hỏi giá và hỏi đường'),
  ('a1-daily', 9, 'Nghe chỉ dẫn và đọc giờ khởi hành'),
  ('a1-daily', 10, 'Ôn tập A1: Hẹn gặp, ăn uống và đi lại'),
  ('a1-daily', 11, 'Ôn tập: Giao tiếp khi gặp mặt tại quán cà phê'),
  ('a1-daily', 12, 'Ôn tập: Đi xe buýt và mua sắm'),
  ('office', 1, 'Trao đổi thông tin với đồng nghiệp'),
  ('office', 2, 'Sắp xếp và điều chỉnh lịch họp'),
  ('office', 3, 'Viết và phản hồi thư điện tử công việc'),
  ('office', 4, 'Báo cáo tiến độ và đề nghị gia hạn'),
  ('office', 5, 'Giải đáp thắc mắc về đơn hàng'),
  ('toeic-b1', 1, 'Đọc hiểu thông báo nội bộ'),
  ('toeic-b1', 2, 'Đọc hiểu lịch trình và thông tin hành khách'),
  ('toeic-b1', 3, 'Đọc hiểu thông báo tuyển dụng'),
  ('toeic-b1', 4, 'Đọc hiểu thông tin đặt phòng khách sạn'),
  ('toeic-b1', 5, 'Đọc hiểu đơn hàng và điều khoản thanh toán')
)
update public.lessons l set title = n.title
from names n join public.learning_tracks t on t.code = n.track_code
where l.track_id = t.id and l.order_index = n.lesson_order and l.title is distinct from n.title;
