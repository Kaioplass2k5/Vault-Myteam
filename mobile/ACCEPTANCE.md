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

## Đợt thử hành trình A1, ôn tập và hội thoại

Kho hiện tại có 22 bài và 110 câu. Trong 12 bài đời sống, mỗi chặng kết thúc bằng một bài tổng ôn. Kiểm thử trình duyệt 390 px với một tài khoản QA trên Supabase thật đã hoàn thành bài “Một buổi sáng ở khu phố”, nhận 40 XP khi đúng 4/5 câu và ôn lại câu sai. Kiểm thử SQL trong giao dịch rollback đã xác nhận gửi lại đáp án không cộng XP lần hai, ôn sai hẹn lại sau 10 phút, ôn đúng lần đầu hẹn sau một ngày và lịch của hai người học được tách riêng. Với âm thanh tiếng Anh tổng hợp qua micro mô phỏng, trợ giảng trả về lời nhận dạng; giao diện phát lại bản thu và hoàn thành hội thoại ba lượt.

### Phiếu quan sát khi thử với sinh viên

Dành khoảng 10 phút cho mỗi người. Ghi mã người thử, loại máy và phiên bản ứng dụng. Để người học tự thao tác trước khi hỗ trợ; chỉ ghi thời gian, kết quả và điểm vướng, tránh ghi email hoặc nội dung bản thu.

| Nhiệm vụ | Dấu hiệu hoàn thành | Kết quả cần ghi |
|---|---|---|
| Đăng nhập bằng Google trên bản cài và chọn A1 | Trở về LingoCraft, thấy hành trình | Thiết bị, thời gian từ lúc bấm Google đến phòng học |
| Tìm bài “Thực hành gọi món, hỏi giá và hỏi đường” và hoàn thành | Nghe được câu hỏi, xếp từ, nhập từ, thấy điểm | Thời gian học, bước phải nhờ giúp |
| Ôn một câu từng sai, đóng rồi mở lại ứng dụng | XP được giữ nguyên, câu vừa ôn được dời lịch | Câu nào gây nhầm, có gặp lại ngay hay không |
| Gọi món bằng giọng nói và nghe lại bản thu | Người học hoàn thành ba lượt và hiểu lời đối thoại | Có cấp được quyền micro, có phải sửa bản chép lời |
| Đặt giờ nhắc ít phút sau rồi khóa máy | Thông báo tới ở giờ đã chọn | Giờ đặt, giờ nhận, thiết bị, trạng thái tiết kiệm pin |

Sau buổi thử, hỏi người học có biết nên học bài nào tiếp theo và họ muốn thay đổi một điều gì. Tách kết quả người thật khỏi kết quả kiểm thử tự động ở trên.
