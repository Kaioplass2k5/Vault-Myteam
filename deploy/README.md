# Tùy chọn tự vận hành AI và từ điển

Expo và EAS mặc định dùng Gemini qua Supabase, Free Dictionary API và Tatoeba. Hướng dẫn dưới đây chỉ áp dụng khi nhóm muốn thay các dịch vụ mặc định bằng backend Python. [Cấu hình mặc định](../mobile/README.md)

Điện thoại kết nối đến hai địa chỉ HTTPS trên tên miền của nhóm. Caddy chuyển các yêu cầu ở `/tutor` đến dịch vụ Qwen và Vosk, và các yêu cầu ở `/dictionary` đến chỉ mục Wiktionary và Tatoeba. Trợ giảng xác thực phiên đăng nhập của người học với cùng dự án Supabase mà ứng dụng sử dụng.

## 1. Chuẩn bị máy chủ và dữ liệu

Dùng một máy Linux x86-64 chạy thường trực, có Docker Engine và Docker Compose. Với mô hình Qwen 4B chạy bằng CPU, nhóm có thể bắt đầu thử với 4 vCPU, 8 GB RAM và 20 GB đĩa trống. Đây là cấu hình ước tính cho nhóm nhỏ, tốc độ trả lời phụ thuộc CPU và số người dùng đồng thời.

Trỏ bản ghi DNS A của tên miền API về IP công khai của máy chủ. Nếu có bản ghi AAAA, địa chỉ IPv6 cũng cần tới đúng máy. Cho phép TCP 80 và 443 đến Caddy. Caddy tự xin và gia hạn chứng chỉ. [Caddy Automatic HTTPS](https://caddyserver.com/docs/automatic-https)

Ví dụ dưới đây dùng bí danh SSH `lingocraft-host` và thư mục `~/lingocraft` trên máy chủ. Nếu dùng **gói triển khai** kèm chỉ mục, chạy hai lệnh sau từ thư mục chứa gói trên máy phát triển. Giải nén vào một thư mục mới ở lần cài đầu.

```sh
scp lingocraft-backend.tar.gz lingocraft-host:lingocraft-backend.tar.gz
ssh lingocraft-host "mkdir -p ~/lingocraft && tar -xzf ~/lingocraft-backend.tar.gz -C ~/lingocraft"
```

Nếu dùng **bản sao từ Git**, đặt phiên bản mã nguồn chứa `deploy/compose.yaml` ở `~/lingocraft`. Chỉ mục `content/corpus-cache/reference.sqlite` nằm ngoài Git. Chạy từ thư mục gốc dự án trên máy phát triển để chép tệp đã có.

```sh
ssh lingocraft-host "mkdir -p ~/lingocraft/content/corpus-cache"
scp content/corpus-cache/reference.sqlite lingocraft-host:lingocraft/content/corpus-cache/reference.sqlite.next
ssh lingocraft-host "mv ~/lingocraft/content/corpus-cache/reference.sqlite.next ~/lingocraft/content/corpus-cache/reference.sqlite"
```

Tệp chỉ mục cần có quyền đọc cho các dịch vụ. Có thể dùng `chmod 0644 ~/lingocraft/content/corpus-cache/reference.sqlite` trên máy chủ. Nếu cần dựng lại chỉ mục, xem [hướng dẫn dữ liệu](../content/README.md).

## 2. Khởi chạy hai dịch vụ

Trên máy phát triển của nhóm, nếu đã có `deploy/.env`, điền `API_DOMAIN` rồi chuyển riêng tệp này qua SSH vào `~/lingocraft/deploy/.env` với quyền đọc/ghi của chủ sở hữu (`chmod 600`). Tệp chứa cấu hình máy chủ và nằm ngoài gói triển khai.

Khi cài mới từ tệp mẫu, thao tác trên máy chủ từ thư mục gốc chứa `deploy/`.

```sh
cd deploy
umask 077
cp -n .env.example .env
nano .env
```

| Biến trong `deploy/.env` | Giá trị |
| --- | --- |
| `API_DOMAIN` | Tên miền đã trỏ DNS, chỉ nhập tên máy chủ. |
| `SUPABASE_URL` | Cùng giá trị với `EXPO_PUBLIC_SUPABASE_URL` của ứng dụng. |
| `SUPABASE_PUBLISHABLE_KEY` | Cùng publishable key với `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. |
| `SPEECH_REWARD_TOKEN` | Nếu nhóm đã cấu hình cộng XP khi luyện nói, dùng cùng giá trị trong `tutor/.env` đang chạy. |
| `LINGOCRAFT_EDITOR_IDS` | Nếu dùng chức năng duyệt bài AI, nhập danh sách ID biên tập viên đã cấp quyền. |

Hai biến Azure Speech trong tệp mẫu dành cho nhóm dùng chấm phát âm bằng Azure. Chế độ nhận dạng mặc định dùng Vosk. Các biến của máy chủ được lưu ở `deploy/.env`. Chỉ đưa các biến dành cho ứng dụng vào EAS.

```sh
docker compose config --quiet
docker compose up -d --build
docker compose ps
docker compose logs --tail=40 tutor reference gateway
```

Lần khởi động đầu tiên cần tải mô hình. Các lần khởi động sau dùng lại volume mô hình, dữ liệu biên tập và chứng chỉ. Chỉ mục SQLite được gắn chỉ đọc vào cả hai dịch vụ. Khi thay tệp bằng một bản mới, chạy `docker compose up -d --force-recreate reference tutor` để các container đọc đúng tệp mới.

## 3. Kiểm tra trước khi build

Từ máy phát triển, nhập tên miền thật. Lệnh sau xác minh chứng chỉ HTTPS, trạng thái sẵn sàng của cả hai dịch vụ, một lượt tra từ, một lượt tìm câu ví dụ và phản hồi HTTP 401 khi gọi trợ giảng lúc chưa đăng nhập.

```powershell
$apiDomain = Read-Host 'Tên miền API'
python deploy/check_services.py "https://$apiDomain/tutor" "https://$apiDomain/dictionary"
```

Trên điện thoại, tắt Wi-Fi và mở `https://<tên-miền>/dictionary/reference?kind=word&q=passport` và `https://<tên-miền>/tutor/health`. Kết quả cần hiển thị mục từ và trạng thái `ok`.

## 4. Gắn địa chỉ vào bản cài EAS

Mở **Environment variables** của [dự án EAS LingoCraft của nhóm](https://expo.dev/accounts/rinpro123s-team/projects/lingocraft-ai). Chọn môi trường `preview` cho bản nhóm dùng thử hoặc `production` cho bản phát hành. Mỗi môi trường cần đủ bốn biến với visibility **Plain text**. Thay `<tên-miền>` bằng tên thật đã kiểm tra ở bước 3. [Biến môi trường EAS](https://docs.expo.dev/eas/environment-variables/usage/)

| Biến công khai | Giá trị |
| --- | --- |
| `EXPO_PUBLIC_TUTOR_URL` | `https://<tên-miền>/tutor` |
| `EXPO_PUBLIC_REFERENCE_URL` | `https://<tên-miền>/dictionary` |
| `EXPO_PUBLIC_SUPABASE_URL` | URL dự án Supabase dùng ở bước 2. |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key của cùng dự án. |

Từ thư mục `mobile/`, kiểm tra tài khoản bằng `npx eas-cli@latest whoami` và kiểm tra dự án bằng `npx eas-cli@latest project:info`. Kho mã đã liên kết với `@rinpro123s-team/lingocraft-ai`. Sau khi lưu biến, chạy lệnh cho nền tảng cần thử.

```sh
npx eas-cli@latest build --profile preview --platform android
# Hoặc cho iPhone đã đăng ký trong hồ sơ phân phối nội bộ của nhóm
npx eas-cli@latest build --profile preview --platform ios
```

Cài bản preview, đăng nhập bằng tài khoản học viên, tắt Wi-Fi, tra từ **passport** rồi gửi một lượt hội thoại trong **Luyện nói**. Phản hồi do AI tạo cho tài khoản đã đăng nhập xác nhận cả đường truyền HTTPS, xác thực và suy luận trên máy chủ. Khi đổi địa chỉ dịch vụ, tạo lại bản build cho môi trường tương ứng để đóng gói giá trị mới.
