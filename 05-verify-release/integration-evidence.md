# Bằng chứng tích hợp LingoCraft ngày 15/12/2026

Mã ứng dụng trên nhánh [f9cf6c7](https://github.com/Kaioplass2k5/Vault-Myteam/commit/f9cf6c72072bfdb957747784ae2c590ffbce3be0). App đã kết nối tới Supabase Auth. Chấm điểm và lưu tiến độ được kiểm tra bằng hàm đang chạy trên cơ sở dữ liệu dev. Từng lớp có kết quả riêng dưới đây. Chưa thực hiện một phiên đăng nhập thành công rồi dùng Gemini trên điện thoại thật.

## Những gì có thể trình diễn

| Lớp kiểm tra | Kết quả | Phạm vi |
| --- | --- | --- |
| [Bản Android đã cài](android.md) | Mở nguội thành công 2/2 lần, chuyển thẻ và chặn biểu mẫu trống | Máy ảo Android 15 x86_64, chứng chỉ thử nghiệm. Không dùng bản EAS 04/12 bị lỗi. |
| Bản web xuất từ mã ứng dụng | Expo xuất thành công bản web. Edge nạp các tệp tĩnh của bản này trên khung 390 × 844, gửi yêu cầu đăng nhập tới Supabase thật. Dịch vụ trả HTTP 400, mã `invalid_credentials`, app hiện “Email hoặc mật khẩu chưa đúng.” | Dùng địa chỉ ngẫu nhiên thuộc miền dành cho kiểm thử `example.invalid`. Không tạo tài khoản hoặc gửi email. Playwright cung cấp tệp tĩnh trong trình duyệt, không mở máy chủ công cộng. |
| [Đăng nhập, làm bài, ôn lỗi và khôi phục](../qa/reports/acceptance.md) | 4/4 kịch bản bổ sung đạt, có ảnh và số lần gửi yêu cầu | Giao diện Expo Web và dữ liệu tự tạo. Các phản hồi mạng của bốn kịch bản này đều được mô phỏng. |
| [Hàm chấm trên Supabase dev](check-lessons.sql) | 22/22 bài, 110 câu, 22 lượt gửi trùng và 22 lần kiểm tra hoàn tác đều đạt | Gọi trực tiếp hàm SQL. Học viên thử chỉ tồn tại bên trong từng giao dịch con. |
| Trợ giảng | Đường dẫn `/functions/v1/lingocraft-ai/health` trả HTTP 200 và `configured`. [Review độc lập](pr-review-independent.md) kiểm tra 648 lựa chọn trong 216 câu mở rộng. | Trạng thái cấu hình và tính nhất quán của dữ liệu. Chưa đánh giá chất lượng phản hồi Gemini thực tế. |

## Kiểm tra 22 bài trên cơ sở dữ liệu

| Lộ trình | Bài đã đạt | Câu đã nộp | Lần gửi lại | Lần xác nhận hoàn tác |
| --- | ---: | ---: | ---: | ---: |
| Đời sống · a1-daily | 12 | 60 | 12 | 12 |
| Công sở · office | 5 | 25 | 5 | 5 |
| TOEIC · toeic-b1 | 5 | 25 | 5 | 5 |
| **Tổng** | **22** | **110** | **22** | **22** |

Mỗi bài có năm câu. Ca thử chọn sai một câu trắc nghiệm, gửi lại đáp án đúng cho chính câu đó rồi kiểm tra hệ thống vẫn giữ lựa chọn ban đầu. Danh mục phải báo đã trả lời một câu và chưa có điểm cuối bài. Tiếp theo, ca thử nộp đúng bốn câu còn lại.

**Kết quả trên từng hồ sơ tạm** là 80%, 40 XP, 4 tim, chuỗi 1 ngày và một câu cần ôn. Kịch bản kiểm tra cả điểm trong danh mục lẫn XP trong hồ sơ. Đáp án dùng để kiểm tra do chương trình đọc từ ngân hàng câu hỏi. Phép thử đo hành vi phần mềm, không đánh giá năng lực tiếng Anh.

Phản hồi của lệnh SQL khi chạy trên `lingocraft-dev` đã lược bỏ thông tin kết nối.

```json
{"tracks":{"office":5,"a1-daily":12,"toeic-b1":5},"questions":110,"passed_lessons":22,"repeat_submissions":22,"rollbacks_verified":22}
```

**Đối chiếu sau khi chạy.** Không còn hồ sơ thử trong năm bảng mà kịch bản kiểm tra. [Truy vấn số liệu](../06-showcase/learning-metrics.sql) vẫn trả về 4 tài khoản có câu trả lời, 14 đáp án, 7 cặp tài khoản và bài học, 1 cặp hoàn thành. Không cộng bất kỳ lượt thử nào vào [đánh giá giá trị sản phẩm](../06-showcase/product-value.md).

## Cách chạy lại

1. Dùng môi trường dev đã có dữ liệu và quyền kiểm thử. Chạy toàn bộ [check-lessons.sql](check-lessons.sql) trong cùng một phiên. Mỗi ca có hàm kiểm tra kết quả và tự hoàn tác. Không tách các lệnh tạo hồ sơ thành truy vấn độc lập.
2. Chạy [truy vấn tổng hợp](../06-showcase/learning-metrics.sql) trước và sau. Nếu đang có người học khác thao tác, tổng dùng chung có thể thay đổi. Kiểm tra riêng số `rollbacks_verified` so với số bài.
3. Với giao diện, làm theo [hướng dẫn kiểm thử](test-execution.md) và [bốn kịch bản mới](../qa/reports/acceptance.md). Khi trình bày, ghi rõ nguồn dữ liệu của từng phép thử.
4. Muốn đánh giá trải nghiệm thực, thực hiện [TC-05 và UAT](uat.md) bằng tài khoản được phép sử dụng. Xác nhận đúng bản phát hành, thiết bị, đăng nhập, kết quả bài, lưu tiến độ và lời giải trên cùng một phiên.
