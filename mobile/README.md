# LingoCraft AI · Expo

## Trợ giảng và biên tập nội dung

- Trong **Thư viện → Ngữ pháp**, mở một chuyên đề và chọn **Tập viết với trợ giảng AI**. Trong bài trắc nghiệm, sau một lần trả lời sai, chọn **Gợi ý cho mình** để nhận hướng dẫn trước khi xem đáp án.
- **Ôn lỗi ngữ pháp · 5 phút** chọn tối đa năm chủ điểm đến hạn sau 24 giờ. Lịch ôn và kết quả được lưu theo tài khoản trên thiết bị.
- Trong **Tra cứu → Tra theo câu**, nhập một câu tiếng Anh, chạm vào từ rồi lưu cụm để ôn lại trên thiết bị.
- Trong **Luyện nói**, chọn hội thoại AI và làm nhiệm vụ của lộ trình bằng bàn phím hoặc micro. Người học có thể kết thúc để xem nhận xét hoặc chuyển sang hội thoại mẫu.
- Bản nháp và câu hỏi đã duyệt được lưu trong bảng `tutor_editor_exercises`. Quyền biên tập lấy từ `app_metadata.role = content_editor` của tài khoản hoặc danh sách UUID trong Supabase Secret `LINGOCRAFT_EDITOR_IDS`.

### Kết nối Gemini

Quản trị viên mở **Edge Functions → Secrets** của dự án Supabase và lưu khóa Google AI Studio dưới tên `GEMINI_API_KEY`. Có thể đặt `GEMINI_MODEL` để chọn model Gemini hỗ trợ cả văn bản, âm thanh và JSON có cấu trúc. Model mặc định là `gemini-3.1-flash-lite`. Nhóm dùng chung một khóa qua phiên đăng nhập Supabase. Bản thu cho tính năng nhận dạng, hội thoại và nội dung học được xử lý qua Gemini.

Khi triển khai từ đầu sang dự án Supabase khác, áp dụng schema nền của LingoCraft (gồm speech-rewards.sql), sau đó migration trong `supabase/migrations`. Từ gốc kho chạy `node supabase/prepare-tutor.mjs` để tạo catalog từ học liệu, rồi `npx supabase functions deploy lingocraft-ai --project-ref <project-ref>`. Cấu hình trong `supabase/config.toml` cho phép function tự xác minh access token bằng Supabase Auth. Mỗi học viên được gọi Gemini tối đa 12 lượt/phút. Kiểm tra `/functions/v1/lingocraft-ai/health` để biết đã có secret, sau đó đăng nhập và gửi một câu hội thoại để kiểm tra phản hồi thật.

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

Để mở trên điện thoại, kết nối cùng Wi-Fi với máy phát triển, chạy `npm run go` rồi quét mã QR bằng Expo Go tương thích SDK 58. Nếu máy có nhiều card mạng, đặt REACT_NATIVE_PACKAGER_HOSTNAME bằng IPv4 Wi-Fi trước khi khởi động. Quảng cáo và thanh toán cần bản native có SDK nhà cung cấp.

Khi Android SDK đã được cài, mở máy ảo rồi chạy `npm run android` để build và cài app Android riêng của nhóm. Dùng `npm run typecheck` và `npx expo lint` để kiểm tra mã.

## Mở LingoCraft trong Expo Go

Cài Expo Go tương thích SDK 58. Trên Android, chọn **Scan QR code** trong Expo Go. Trên iPhone, mở Camera, quét mã và chọn Expo Go. Thành viên có thể dùng Wi-Fi hoặc dữ liệu di động và đăng nhập bằng tài khoản LingoCraft của mình. [Mã QR của nhóm](https://qr.expo.dev/eas-update?projectId=16200f55-dc0d-4e01-bd96-501e46e993ba&branchId=01a2403e-f730-74b8-a286-ca56cbf3faa3)

Mã QR mở bản mới nhất tương thích trên nhánh `expo-go-demo`. Để đăng bản tiếp theo từ thư mục `mobile`, dùng PowerShell:

```powershell
$env:LINGOCRAFT_EXPO_GO_BRANCH_ID = '01a2403e-f730-74b8-a286-ca56cbf3faa3'
try {
  npx eas-cli@latest update --branch expo-go-demo --platform all --environment preview --message "Cập nhật bản Expo Go"
} finally {
  Remove-Item Env:LINGOCRAFT_EXPO_GO_BRANCH_ID
}
```

Để Google trả người dùng Android về đúng bản Expo Go, thêm địa chỉ bên dưới vào **Supabase → Authentication → URL Configuration → Redirect URLs**. Trên iPhone, dùng `exp://lingocraft/auth/callback`.

```text
exp://u.expo.dev/16200f55-dc0d-4e01-bd96-501e46e993ba/branch/01a2403e-f730-74b8-a286-ca56cbf3faa3/--/auth/callback
```

## Cài bản EAS trên điện thoại

Trong **Environment variables** của dự án Expo, mỗi môi trường `preview` và `production` cần `EXPO_PUBLIC_SUPABASE_URL` và `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Giữ khóa Gemini riêng ở Supabase. [Dự án Expo của nhóm](https://expo.dev/accounts/rinpro123s-team/projects/lingocraft-ai)

Để dùng mặc định, để trống `EXPO_PUBLIC_TUTOR_URL` và `EXPO_PUBLIC_REFERENCE_URL`. Hai biến này chỉ dành cho nhóm muốn dùng dịch vụ tự triển khai. [Cấu hình backend Python tùy chọn](../deploy/README.md)

Profile `preview` lấy biến từ môi trường **preview** và tạo bản cài nội bộ. Profile `production` lấy biến từ **production** và tạo bản phân phối qua store. Trong thư mục `mobile`, kiểm tra cấu hình trước rồi chạy lệnh build cho hệ điều hành cần thử.

```powershell
# Kiểm tra biến của preview trước khi gửi yêu cầu build
npx eas-cli@latest env:exec preview "node scripts/check-build-env.cjs" --non-interactive

# Android dành cho nhóm thử trên điện thoại
npx eas-cli@latest build --profile preview --platform android

# iPhone đã đăng ký cho bản cài nội bộ của nhóm
npx eas-cli@latest build --profile preview --platform ios
```

Mỗi bản build đóng gói giá trị `EXPO_PUBLIC_*` tại thời điểm tạo bundle. Khi đổi địa chỉ dịch vụ, cập nhật biến trong môi trường tương ứng rồi build lại. Trên điện thoại dùng 4G/5G, đăng nhập, tra một từ và một câu ví dụ trong **Thư viện**, sau đó thử **Tra theo câu** để kiểm tra cả yêu cầu AI có xác thực. [Biến môi trường trong EAS Build](https://docs.expo.dev/eas/environment-variables/usage/)

## Bật đăng nhập Google

1. Trong Google Cloud → Google Auth Platform, cấu hình Branding và Audience. Nếu ứng dụng ở chế độ Testing, thêm email người thử vào Test users.
2. Tạo OAuth client loại **Web application**. Trong **Authorized redirect URIs**, thêm `https://jjgirecuxjrrxarwfvfb.supabase.co/auth/v1/callback`.
3. Trong Supabase của **lingocraft-dev**, mở **Authentication → Sign In / Providers → Google**, bật provider, nhập Client ID và Client Secret rồi lưu. Client Secret chỉ lưu trong cấu hình provider.
4. Trong **Authentication → URL Configuration → Redirect URLs**, thêm `lingocraft://auth/callback` cho bản native và URL gốc chính xác của bản web có dấu / cuối, ví dụ `http://localhost:8081/`. Với web đã triển khai, dùng tên miền HTTPS thật.
5. Với Expo Go trên iPhone, thêm `exp://lingocraft/auth/callback` vào Redirect URLs trong Supabase. Mở dự án bằng QR của Metro, nhấn **Tiếp tục với Google** và hoàn tất trong cửa sổ đăng nhập đang mở. Khi cần, nút **Dùng mã ghép nối với máy tính** vẫn mở luồng dự phòng. Thêm `http://localhost:<cổng Metro>/expo-login/callback` cho luồng dự phòng và nhập mã tám chữ số tại địa chỉ máy tính hiển thị trong app.
6. Bản web dùng Google trực tiếp. Bản cài riêng trên iOS hoặc Android dùng scheme `lingocraft` và mở Google trên cùng thiết bị.

## Kiểm tra US-01

1. Bấm Tạo tài khoản khi email trống. Kiểm tra lỗi tiếng Việt dưới ô email.
2. Đăng ký bằng email thử và chọn lộ trình. Nếu Supabase yêu cầu xác nhận email, xác nhận trong hộp thư rồi đăng nhập lại.
3. Đối chiếu tên lộ trình, XP, chuỗi ngày và tim với hàng tương ứng trong public.profiles. Đăng xuất rồi đăng nhập lại để kiểm tra khôi phục.

## Chạy thử bài học

Sau khi đăng nhập, chọn bài trong lộ trình, trả lời từng câu rồi bấm **Kiểm tra**. Thoát bài giữa chừng và mở lại để tiếp tục ở câu chưa trả lời. Sau câu cuối, kiểm tra kết quả trong user_progress và chỉ số XP, Tim, Streak trên màn hình.

Database lingocraft-dev đã áp dụng lesson-practice.sql và có 4 bài mẫu. Khi dựng database mới, chạy 04-architecture/lingocraft-init.sql trước, rồi chạy 04-architecture/lesson-practice.sql một lần. Thời điểm chuyển ngày cho Streak là nửa đêm theo giờ Việt Nam.


## Bản demo Vibe Code

Với cơ sở dữ liệu mới, áp dụng các migration nền và `resume-and-review.sql`. Sau `starter-tutor-hints.sql`, cần chạy `verified-rewards.sql` để tạo cột `pro_expires_at` trước `guided-practice.sql`. Nạp `expanded-curriculum.sql`, sau đó chạy `guided-practice.sql`, `a1-chapter-reviews.sql` và `lesson-titles.sql`. Giữ phiên bản `check_lesson_answer` trong `guided-practice.sql` để chấm được cả bài xếp từ và điền khuyết. Với dự án đã có dữ liệu, kiểm tra những migration đã áp dụng trước khi chạy thêm. Không chạy lại script khởi tạo.

Chạy tiếp `04-architecture/track-expansion-1.sql` trong SQL Editor của dự án để thêm 12 chặng, 36 bài và 216 câu vào cuối ba lộ trình. Có thể chạy lại tệp này. Với đủ dữ liệu nền, Giao tiếp hằng ngày có 24 bài, Giao tiếp công sở và Ôn TOEIC/B1 mỗi lộ trình có 17 bài. Khi Supabase đã có các bài mới, app dùng cách lưu tiến độ và tính XP như các bài trước. Trong lúc chờ nhập dữ liệu, bản Expo cho luyện qua dịch vụ tutor và lưu riêng kết quả theo tài khoản trên thiết bị. Các lượt luyện trên thiết bị không được nhập vào bảng XP.

Trong tab Bài học, ba chặng A1 đầu kết thúc bằng bài tổng ôn. Nút **Ôn 5 phút** chọn tối đa năm câu từng sai đến hạn. Trả lời sai sẽ gặp lại sau 10 phút. Mỗi lần nhớ đúng kéo dài khoảng cách thành 1, 3, 7 rồi 14 ngày. Luyện hội thoại trong tab Luyện nói hỗ trợ nhập văn bản và thu tối đa 15 giây mỗi lượt. Gemini nhận dạng bản thu, người học có thể sửa lời nhận dạng trước khi gửi.

- **Ôn và nhận phản hồi:** Khi trả lời sai, chọn “Giải thích lỗi sai bằng AI”. 50 tình huống sai của bộ câu hỏi đầu có lời giải thích tiếng Việt soạn sẵn, trả về qua RPC có kiểm tra người học. Câu mới dùng Gemini qua Edge Function. Hết tim có thể ôn lại một câu sai để nhận 1 tim.
- **Luyện nói:** Nghe mẫu, thu âm tối đa 15 giây rồi kiểm tra các từ nhận dạng được. Điểm là độ khớp với câu mẫu, không đánh giá riêng từng âm vị. Chế độ im lặng tạm ẩn phần luyện nói trong 15 phút.
- **Bạn học:** Chia sẻ mã cá nhân, gửi và chấp nhận lời mời để xem bảng XP tuần. Tuần bắt đầu thứ Hai theo giờ Việt Nam. XP trên bảng tính từ các bài đã hoàn thành.
- **Nhắc học:** Bật quyền thông báo rồi lưu giờ theo thiết bị. Trên web, giữ trang học mở. Trên điện thoại dùng thông báo cục bộ.

### Tùy chọn chạy backend Python trên Windows

Tại thư mục gốc Vault-Myteam:

```powershell
python -m venv tutor/.venv
tutor/.venv/Scripts/python -m pip install -r tutor/requirements.txt
python tutor/setup_model.py
python tutor/setup_text.py
tutor/.venv/Scripts/python tutor/run.py
```

Hai script tải mô hình Vosk tiếng Anh, Qwen3-4B-Instruct-2507 Q4_K_M và llama.cpp cho Windows x64. Mô hình và môi trường ảo nằm trong thư mục bị Git bỏ qua. Trợ giảng dùng URL và publishable key ở mobile/.env.local để xác thực phiên Supabase của người học. Âm thanh được xử lý trong bộ nhớ. Khi dùng thiết bị thật qua mạng nội bộ tin cậy, đặt TUTOR_HOST thành địa chỉ LAN của máy chạy trợ giảng rồi khởi động lại dịch vụ; đặt EXPO_PUBLIC_TUTOR_URL=http://<IP-LAN>:8091 cho Expo. Với bản phân phối, dùng HTTPS. Hai dịch vụ Python này chỉ dành cho cấu hình tự vận hành.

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
