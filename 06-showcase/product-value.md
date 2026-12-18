# Người học có đi tiếp khi trả lời sai?

**Đánh giá ngày 15/12/2026 của nhóm SBTC.** LingoCraft đã có cơ chế cho người học xem giải thích tiếng Việt rồi làm tiếp. Dữ liệu sử dụng còn quá ít để kết luận lời giải giúp tăng tỷ lệ hoàn thành bài hoặc giúp ghi nhớ lâu hơn.

## Vấn đề và quyết định sản phẩm

Theo [bản tổng hợp khảo sát](../01-discovery/07-validation-evidence.md) ghi mẫu 36 sinh viên, 25 người cho biết họ nhanh chán hoặc thiếu động lực, 24 người mau quên từ và 23 người sợ nói sai. Một người có thể gặp nhiều khó khăn. Báo cáo gốc chưa kèm tệp phản hồi ẩn danh. Nhóm ưu tiên bài ngắn, giải thích đúng lúc và cho phép học tiếp ngay cả khi trợ giảng gián đoạn.

| Chức năng đã có | Thay đổi mong đợi ở người học | Cách kiểm tra |
| --- | --- | --- |
| Lưu câu đã trả lời và cho học tiếp | Người học trở lại được đúng bài và kết thúc bài | Đếm cặp tài khoản và bài có kết quả trong số cặp đã trả lời ít nhất một câu |
| Giải thích bằng tiếng Việt sau đáp án sai | Người học tự nêu được quy tắc và dùng được trong tình huống mới | Ghi riêng hai kết quả ngay sau khi đọc lời giải |
| Ôn lỗi và thẻ từ | Người học nhớ lại sau một khoảng thời gian | Hẹn làm một câu khác cùng quy tắc sau 24 giờ, ghi số người quay lại |
| Luyện thi TOEIC mô phỏng | Người học biết phần cần cải thiện | Theo dõi đúng/tổng theo từng Part trên hai đề khác nhau, cùng điều kiện thời gian |

## Dữ liệu quan sát được

Ngày 15/12/2026, [truy vấn tổng hợp](learning-metrics.sql) trên Supabase của dự án ghi nhận 3 lộ trình, 22 bài và 110 câu trong các bảng bài học chính. Con số này không tính kho ngữ pháp, thẻ từ, đề thi hoặc bài mở rộng lưu riêng trên thiết bị.

| Chỉ số | Kết quả | Phạm vi |
| --- | ---: | --- |
| Tài khoản đã trả lời | 4 | Gồm cả tài khoản dùng thử nếu có |
| Câu đã ghi nhận | 14 | Có 3 câu sai. Không có bản ghi thiếu thời gian trả lời |
| Cặp tài khoản và bài đã bắt đầu | 7 | Mỗi tài khoản làm một bài tính một lần, bất kể số lần mở |
| Cặp đã hoàn thành | 1 | Có bản ghi tương ứng trong bảng kết quả |
| Tỷ lệ hoàn thành quan sát được | 1/7 = 14,3% | Tính trên các bài đã có câu trả lời, gồm cả bài đang học dở |

Mốc lọc là trước 00 giờ ngày 16/12/2026 theo giờ Việt Nam, tại thời điểm truy vấn ngày 15/12. Bảng lưu trạng thái hiện tại nên số liệu có thể khác khi chạy lại. Chỉ lưu kết quả tổng hợp. Mẫu chưa tách tài khoản QA, không theo dõi các lần mở bài rồi rời đi trước khi trả lời. Không dùng 4 tài khoản này làm danh sách người tham gia UAT hoặc gộp với 36 sinh viên trong khảo sát đầu kỳ.

## Đánh giá và quyết định tiếp theo

[Mục tiêu O2 và O5](../01-discovery/03-product-vision.md) lần lượt đặt tỷ lệ hoàn thành bài từ 70% và điểm hài lòng từ 4/5 theo lộ trình sản phẩm. Tỷ lệ quan sát hiện thấp hơn ngưỡng 70%. Với mẫu nhỏ, có thể gồm dữ liệu QA và các bài đang làm, chưa thể suy ra nguyên nhân hay kết luận nhóm đã đạt mục tiêu dài hạn. Chưa có điểm hài lòng sau sử dụng.

**Ưu tiên vòng kế tiếp** là quan sát người học ở sáu lượt bài chưa có kết quả hoặc tổ chức thử mới với người tự nguyện. Tìm bước họ dừng lại trước khi quyết định thêm nội dung.

| Điều quan sát trong buổi thử | Hành động đề xuất | Cách đo lại |
| --- | --- | --- |
| Không vào được app từ QR | Kiểm tra quyền truy cập Expo, chuẩn bị bản cài đã thử | Một người khác chủ dự án tự mở được ứng dụng |
| Bỏ bài sau câu sai | Xem lại vị trí nút tiếp tục, độ dài phản hồi và tình trạng mạng | Tỷ lệ tự hoàn thành, số người phải nhờ trợ giúp |
| Nêu đúng quy tắc nhưng làm sai câu mới | Thêm ví dụ đối chiếu và cho luyện ngay | Số đúng trên số tự trả lời câu mới |
| Làm đúng ngay nhưng quên hôm sau | So sánh hai lịch ôn ở lần thử tiếp theo | Số trả lời đúng sau 24 giờ và số vắng mặt |

## Phép thử còn cần người học

Dùng [kịch bản nghiệm thu](../05-verify-release/uat.md) và trang **UAT** trong [sổ theo dõi](LingoCraft-Checklist-36-v3.xlsx). Báo cáo cả số đạt và mẫu số của từng chỉ số. Người chưa xem lời giải không tham gia mẫu số cho câu chuyển giao. Một lần làm đúng sau khi xem lời giải chỉ cho thấy khả năng vận dụng tức thời. Muốn đánh giá tác dụng riêng của AI, cần so sánh với nhóm đọc lời giải soạn sẵn trên bài tương đương.
