# Kho tra cứu tiếng Anh của LingoCraft

Thư viện ngữ pháp được đóng gói trong Expo. Mục **Tra cứu** đọc chỉ mục SQLite qua dịch vụ HTTP riêng. Máy phát triển cần Python 3 có SQLite FTS5. Dịch vụ dùng FastAPI và uvicorn đã có trong môi trường tutor.

Chạy từ thư mục gốc Vault-Myteam trong PowerShell.

```powershell
python content/build_reference.py
tutor/.venv/Scripts/python.exe -m uvicorn reference_api:app --app-dir content --host 0.0.0.0 --port 8094
```

Ở chế độ Expo qua LAN, điện thoại kết nối đến cổng 8094 trên máy chạy Metro. Khi dùng bản phát hành hoặc Expo qua tunnel, đặt `EXPO_PUBLIC_REFERENCE_URL` thành địa chỉ HTTPS của dịch vụ mà điện thoại truy cập được. Thử `/reference?kind=word&q=passport` hoặc `/reference?kind=sentence&q=have%20been`. Mỗi trang trả tối đa 12 kết quả; gửi giá trị `next` trong tham số `after` để lấy trang kế tiếp.

Trình nhập giữ các bản tải gốc và chỉ mục trong `content/corpus-cache`. Chạy lại sẽ dùng các bản tải đã lưu. Để cập nhật toàn bộ sang một đợt xuất mới, khi dịch vụ ngừng đọc, di chuyển thư mục cache cũ sang vị trí dự phòng trước khi chạy lại lệnh. Chỉ mục mới thay bản đang dùng sau khi xử lý thành công.

## Chỉ mục trên máy chủ

Có thể sao chép trực tiếp `content/corpus-cache/reference.sqlite` đã tạo sang máy chủ Linux. Nếu triển khai trên máy mới chưa có bản sao, chạy `python content/build_reference.py` một lần để tạo chỉ mục từ hai nguồn bên dưới. Kiểm tra tệp đã chép hoàn tất trước khi khởi động dịch vụ.

Khi build Docker từ thư mục `content`, image chạy uvicorn ở cổng `8094`. Gắn tệp SQLite vào `/data/reference.sqlite` ở chế độ chỉ đọc, với quyền đọc cho UID `65532`. Nếu chạy Python trực tiếp, biến `REFERENCE_INDEX` cho phép chọn đường dẫn tới tệp. `GET /health` trả `200` khi đọc được mục từ và tìm kiếm được câu ví dụ trong chỉ mục, hoặc `503` khi chỉ mục chưa sẵn sàng.

## Nguồn và phạm vi

- Toàn bộ bản xuất câu tiếng Anh chi tiết của Tatoeba, kèm danh sách ID CC0 cùng đợt. Kết quả giữ nguyên câu, liên kết ID, người đóng góp khi có và giấy phép CC BY 2.0 FR hoặc CC0. [Tatoeba](https://tatoeba.org/en/downloads)
- Bản JSONL tiếng Anh của Kaikki trích xuất từ English Wiktionary. Chức năng tra cứu lấy các nghĩa tiếng Anh có định nghĩa, ghép các lớp nghĩa theo thứ tự nguồn. Kết quả có từ loại và liên kết đến mục từ gốc. Phần định nghĩa được cung cấp theo CC BY-SA 4.0. [Kaikki](https://kaikki.org/dictionary/English/) · [Giấy phép](https://creativecommons.org/licenses/by-sa/4.0/)
