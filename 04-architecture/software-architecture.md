# Kiến trúc LingoCraft AI

| Thành phần | Trách nhiệm | Điểm vào |
|---|---|---|
| Expo SDK 58, React Native, Expo Router | Điều hướng, hiển thị bài, phát âm, thu âm, quản lý phiên học | [Các route](../mobile/src/app) |
| Supabase Auth và Postgres | Xác thực, hồ sơ, câu hỏi theo lộ trình, tiến độ, lịch ôn và bạn học | [Schema và RPC](db-schema.md) |
| Học liệu đóng gói | Ngữ pháp, từ vựng, đề mô phỏng kèm ảnh và MP3 | [Thư viện](../mobile/src/app/library.tsx), [ngân hàng đề](../mobile/toeic) |
| AsyncStorage | Từ đã lưu và lượt làm đề theo tài khoản trên thiết bị; đề có khóa riêng | [Lưu lượt thi](../mobile/toeic/useToeicSession.ts) |
| Dịch vụ Python | Nhận yêu cầu kèm phiên đăng nhập, giải thích, xử lý tiếng nói và hội thoại | [Tutor](../tutor/server.py) |
| Kho tra cứu | Chuẩn bị chỉ mục từ nguồn dữ liệu ngoài cho tra từ và câu ví dụ | [Công cụ dữ liệu](../content/README.md) |

**Khi trả lời bài theo chặng**, app gọi RPC để đối chiếu đáp án và trả tiến độ. **Khi làm TOEIC**, app đọc ngân hàng của đề đang chọn, lưu lựa chọn trên thiết bị và tính kết quả khi nộp. **Khi cần trợ giảng**, client gọi dịch vụ Python; trong Expo Go, Metro chuyển tiếp qua `/lingocraft-api` đến tutor ở cổng 8091 trên máy phát triển. Kiểm tra địa chỉ dịch vụ khi chuyển sang bản cài riêng.

[Cách chạy từng dịch vụ và cấu hình OAuth](../mobile/README.md) · [Nguồn học liệu TOEIC](../mobile/toeic/SOURCES.md)
