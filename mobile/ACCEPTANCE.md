# Nghiệm thu bản demo LingoCraft AI · 28/11/2026

| Phần | Bằng chứng đã kiểm tra | Giới hạn của kết quả |
|---|---|---|
| Tài khoản, hồ sơ | Đăng nhập Supabase thật bằng tài khoản QA từ giao diện web, tải lộ trình, đăng xuất thành công. Hồ sơ khởi tạo từ trigger. | Tài khoản QA đã xác minh sẵn. Chưa thử giao thư xác nhận tới hộp thư của người dùng. |
| Bài học | 5 bài × 5 câu trong ba lộ trình. Mở lại đúng câu 2/5. Đã thử lưu kết quả, Tim, XP và Streak của bài; gửi lặp không cộng hai lần. | Thời lượng thực tế và tỉ lệ hoàn thành cần đo với người học. |
| Giải thích tiếng Việt | Từ một đáp án sai, bấm nút trên web và nhận lời giải thích. Một lần đo truy vấn gợi ý đã chuẩn bị mất 0,31 giây. Câu gọi Qwen chưa có cache mất 3,88 giây trong lần đo. | Chưa đạt cam kết ≤3 giây cho mọi lần suy luận. |
| Luyện nói | Kiểm tra upload từ trình duyệt với micro mô phỏng phát WAV. Thử riêng dịch vụ bằng câu “Good morning. Nice to meet you.”, điểm khớp 100%, khoảng 2 giây sau khi làm nóng. Gửi lại cùng câu trong ngày cho kết quả +10 rồi +0 XP. | Vosk đo khớp từ. Chưa nghiệm thu âm vị bằng Azure hoặc thử giọng người học thật trên điện thoại. |
| Tim và quyền lợi Pro | Ôn đúng một câu sai hồi đúng 1 tim khi gửi lặp. Người dùng thường bị từ chối gọi RPC cộng tim quảng cáo. Kiểm thử chữ ký ECDSA với khóa thử chấp nhận callback hợp lệ và từ chối khi thay người nhận. | Chưa thực hiện giao dịch thật với Google, Apple hoặc RevenueCat. |
| Tính năng hỗ trợ | Web đã thử tạm ẩn luyện nói; giao dịch SQL kiểm tra gửi, nhận lời mời và XP tuần. | Thông báo đúng giờ khi app đóng cần kiểm tra trên Android/iOS thật. |
| Đóng gói | TypeScript thành công. Expo xuất bundle Web, Android và iOS. | Bundle chưa phải bản ký phát hành qua store. |

Tài khoản dùng trong phép thử đã được xóa sau nghiệm thu. Hướng dẫn khởi chạy, cấu hình và các bước kiểm tra thiết bị nằm trong [README](README.md).

## Kiểm thử Expo Go và Android

Đã build APK debug của com.sbtc.lingocraft và cài trên máy ảo Pixel 8 Pro API 35. Trong Expo Go 58.0.5, tài khoản QA đăng nhập Supabase thật và mở bài đang dở đúng câu 2/5. Kiểm tra SQL với hai danh tính xác nhận mỗi người chỉ thấy câu sai của mình. Tạm ẩn Nghe/Nói dùng chung thời hạn 15 phút giữa hai mục học.

Đã lên lịch nhắc học, đưa Expo Go về nền và xác minh Android đăng thông báo của LingoCraft theo mã lịch của tài khoản QA. Kiểm thử này dùng máy ảo, chưa đo độ trễ thông báo trên điện thoại thật ở chế độ tiết kiệm pin. TypeScript, Expo lint và Expo export cho Android, iOS, web đều thành công.
