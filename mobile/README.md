# LingoCraft AI · Expo

## Chạy thử trên Windows

Trong thư mục mobile, chạy npm ci và sao chép .env.example thành .env.local.
Trong Supabase Dashboard của lingocraft-dev, mở Connect hoặc Settings → API Keys.
Điền publishable key của project vào EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY trong .env.local. Chỉ dùng khóa client công khai.

```powershell
npm ci
Copy-Item .env.example .env.local
# Điền publishable key vào .env.local trước khi chạy Expo
npm run web
```

Để mở trên điện thoại, kết nối cùng Wi-Fi với máy phát triển, chạy `npm run go` rồi quét mã QR bằng Expo Go tương thích SDK 58. Nếu máy có nhiều card mạng, đặt REACT_NATIVE_PACKAGER_HOSTNAME bằng IPv4 Wi-Fi trước khi khởi động. Với Expo Go, Metro chuyển các yêu cầu trợ giảng qua đường dẫn /lingocraft-api đến cổng 8091 trên máy phát triển. Khởi động tutor/run.py như hướng dẫn bên dưới. Quảng cáo và thanh toán cần bản native có SDK nhà cung cấp.

Khi Android SDK đã được cài, mở máy ảo rồi chạy `npm run android` để build và cài app Android riêng của nhóm. Dùng `npm run typecheck` và `npx expo lint` để kiểm tra mã.

## Kiểm tra US-01

1. Bấm Bắt đầu học ngay khi email trống. Kiểm tra lỗi tiếng Việt dưới ô email.
2. Đăng ký bằng email thử và chọn lộ trình. Nếu Supabase yêu cầu xác nhận email, xác nhận trong hộp thư rồi đăng nhập lại.
3. Đối chiếu tên lộ trình, XP, chuỗi ngày và tim với hàng tương ứng trong public.profiles. Đăng xuất rồi đăng nhập lại để kiểm tra khôi phục.

## Chạy thử bài học

Sau khi đăng nhập, chọn bài trong lộ trình, trả lời từng câu rồi bấm **Kiểm tra**. Thoát bài giữa chừng và mở lại để tiếp tục ở câu chưa trả lời. Sau câu cuối, kiểm tra kết quả trong user_progress và chỉ số XP, Tim, Streak trên màn hình.

Database lingocraft-dev đã áp dụng lesson-practice.sql và có 4 bài mẫu. Khi dựng database mới, chạy 04-architecture/lingocraft-init.sql trước, rồi chạy 04-architecture/lesson-practice.sql một lần. Thời điểm chuyển ngày cho Streak là nửa đêm theo giờ Việt Nam.


## Bản demo Vibe Code

Database mẫu có 5 bài, 25 câu hỏi, 3 lộ trình. Với database mới, sau hai script ban đầu chạy lần lượt các file trong 04-architecture: practice-and-friends.sql, mistake-context-and-directions.sql, starter-tutor-hints.sql. Các script là migration chạy một lần.

- **Ôn và nhận phản hồi:** Khi trả lời sai, chọn “Giải thích lỗi sai bằng AI”. 50 tình huống sai của bộ câu hỏi đầu có lời giải thích tiếng Việt soạn sẵn, trả về qua RPC có kiểm tra người học. Câu mới dùng mô hình ngôn ngữ cục bộ. Hết tim có thể ôn lại một câu sai để nhận 1 tim.
- **Luyện nói:** Nghe mẫu, thu âm tối đa 15 giây rồi kiểm tra các từ nhận dạng được. Điểm là độ khớp với câu mẫu, không đánh giá riêng từng âm vị. Chế độ im lặng tạm ẩn phần luyện nói trong 15 phút.
- **Bạn học:** Chia sẻ mã cá nhân, gửi và chấp nhận lời mời để xem bảng XP tuần. Tuần bắt đầu thứ Hai theo giờ Việt Nam. XP trên bảng tính từ các bài đã hoàn thành.
- **Nhắc học:** Bật quyền thông báo rồi lưu giờ theo thiết bị. Trên web, giữ trang học mở. Trên điện thoại dùng thông báo cục bộ.

### Khởi chạy trợ giảng cục bộ trên Windows

Tại thư mục gốc Vault-Myteam:

```powershell
python -m venv tutor/.venv
tutor/.venv/Scripts/python -m pip install -r tutor/requirements.txt
python tutor/setup_model.py
python tutor/setup_text.py
tutor/.venv/Scripts/python tutor/run.py
```

Hai script tải mô hình Vosk tiếng Anh, Qwen2.5-1.5B-Instruct Q4 và llama.cpp cho Windows x64. Mô hình và môi trường ảo nằm trong thư mục bị Git bỏ qua. Trợ giảng dùng URL và publishable key ở mobile/.env.local để xác thực phiên Supabase của người học. Âm thanh được xử lý trong bộ nhớ. Khi dùng thiết bị thật qua mạng nội bộ tin cậy, đặt TUTOR_HOST thành địa chỉ LAN của máy chạy trợ giảng rồi khởi động lại dịch vụ; đặt EXPO_PUBLIC_TUTOR_URL=http://<IP-LAN>:8091 cho Expo. Với bản phân phối, dùng HTTPS. Mặc định hai dịch vụ chỉ nghe trên localhost.

### Phạm vi nghiệm thu

Đã kiểm thử web với tài khoản QA, SQL với hai người học, giải thích bằng Qwen và đối chiếu lời đọc bằng Vosk. Xuất bundle khác với cài đặt trên thiết bị thật. Cần nghiệm thu quyền micro, nhận thông báo lúc app đóng và độ trễ trên máy mục tiêu. Quảng cáo thưởng và thanh toán Pro cần tài khoản nhà phát hành cùng xác minh giao dịch phía server trước khi mở bán.

### Cấu hình tích hợp trước khi phân phối

Sau starter-tutor-hints.sql, áp dụng verified-rewards.sql và speech-rewards.sql. Trên máy trợ giảng mới, chạy python tutor/setup_grader.py rồi chạy câu SQL chứa mã băm mà script in ra trong Supabase SQL Editor. Khóa gốc nằm trong tutor/.env. Điểm luyện nói đạt 70% trở lên nhận 10 XP tối đa một lần mỗi câu mỗi ngày. Với dữ liệu thực tế của lingocraft-dev, các migration này đã được áp dụng.

| Tích hợp | Cấu hình trên server | Cấu hình app |
|---|---|---|
| Chấm phát âm Azure (tùy chọn) | AZURE_SPEECH_REGION, AZURE_SPEECH_KEY trong tutor/.env. Nếu bật, bản thu được gửi đến Azure để lấy điểm PronScore và độ chính xác từng từ. | Cùng màn hình thu âm. Khi chưa bật Azure, nhãn hiển thị “Khớp lời đọc” từ mô hình Vosk. |
| Quảng cáo thưởng | Đưa tutor lên HTTPS; đăng ký callback /billing/admob cho ad unit, reward_amount=1. ADMOB_REWARD_UNITS chứa các mã ad_unit đúng như trong callback, ngăn cách bằng dấu phẩy. SUPABASE_SERVICE_ROLE_KEY chỉ nằm trên server. | Development build hoặc bản store. Đặt ADMOB_ANDROID_APP_ID / ADMOB_IOS_APP_ID khi build và EXPO_PUBLIC_ADMOB_ANDROID_UNIT / EXPO_PUBLIC_ADMOB_IOS_UNIT. Mỗi transaction_id đã xác minh chỉ được cộng 1 tim. |
| LingoCraft Pro | REVENUECAT_V1_KEY, REVENUECAT_ENTITLEMENT (mặc định pro), SUPABASE_SERVICE_ROLE_KEY. Đồng bộ khi mua/khôi phục. | Đặt EXPO_PUBLIC_RC_ANDROID_KEY / EXPO_PUBLIC_RC_IOS_KEY cho từng store, cấu hình gói monthly trong current offering và liên kết entitlement. Màn hình thanh toán của store hiển thị giá. |

Nếu dùng quảng cáo cho bản phân phối, hoàn tất quy trình đồng ý quảng cáo áp dụng cho khu vực phát hành và cấu hình tài khoản quảng cáo thật. Gói mua cần thử mua, hủy, hoàn tiền, hết hạn và khôi phục trong sandbox của store; đăng ký webhook /billing/revenuecat và đặt cùng giá trị Authorization vào REVENUECAT_WEBHOOK_AUTH để đồng bộ hoàn tiền, thu hồi hoặc chuyển giao thuê bao. Khi chưa cấu hình store, người học dùng cách miễn phí ôn một câu để hồi tim.

### Học tiếp và ôn tập

Áp dụng 04-architecture/resume-and-review.sql sau các migration ở trên cho database mới. Trang Bài học ưu tiên bài dở có câu trả lời gần nhất. Sau khi hoàn thành bài, người học có thể xem lại lựa chọn đã sai và giải thích, không cộng hoặc trừ điểm lần nữa. Chế độ im lặng dùng chung cho hai mục Bài học và Luyện nói.
