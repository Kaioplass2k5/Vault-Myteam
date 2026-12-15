# Nhìn lại sáu tuần làm LingoCraft AI

**Tuần 6 · Mục 36 · Nhóm SBTC · 15/12/2026**

Ngày 12/12, cả bốn ca kiểm thử web đều đạt nhưng người học vẫn phải tìm lời giải ở sai vị trí. Sau đó, bản Android được báo đóng gói thành công lại dừng ngay khi mở. **Bài học chung là kiểm tra điều người học thực sự thấy và làm được ở từng bước.**

Bản tổng kết này dựa trên lịch sử Git, kết quả kiểm thử và ba lần chạy CI đầu tiên của [PR số 1](https://github.com/Kaioplass2k5/Vault-Myteam/pull/1), đến mã `f9cf6c7`. Phần cuối dành cho ý kiến và cam kết của thành viên trong buổi họp thực tế.

## Điều đã thay đổi trong sáu tuần

| Giai đoạn | Việc đã làm và căn cứ | Điều cần rút kinh nghiệm |
| --- | --- | --- |
| 1 · Tìm vấn đề | [Hồ sơ nhu cầu ban đầu](https://github.com/Kaioplass2k5/Vault-Myteam/commit/64e9bdc4d210d90c2c74774ddb61a913899527d1) và [đối chiếu khảo sát](../01-discovery/07-validation-evidence.md) cho thấy 25/36 sinh viên dễ bỏ dở. | Giữ cả câu hỏi, số người trả lời từng câu và dữ liệu tổng hợp ẩn danh khi chốt khảo sát. |
| 2 · Xác định phạm vi | [Thiết kế và user story](https://github.com/Kaioplass2k5/Vault-Myteam/commit/ca06b36a2a5a9f0e792bcd1fff17bb9b734db90b) mô tả cách phản hồi sau đáp án sai. | Với tiêu chí giao diện, BA, Dev và QA cần thống nhất cả vị trí lẫn thao tác tiếp theo để kiểm tra. |
| 3 · Xây luồng đầu tiên | [Bản học với Supabase](https://github.com/Kaioplass2k5/Vault-Myteam/commit/73a741fbab674ffa9fcecdedf8e9e673485fff7d) đã có [bước học tiếp và ôn lỗi](https://github.com/Kaioplass2k5/Vault-Myteam/commit/e6ab7a4168f8e1fb8f6b4578d98f876b389661a7). | Giữ một bài ngắn làm mẫu kiểm tra từ lúc bắt đầu đến khi xem lại tiến độ. |
| 4 · Mở rộng sản phẩm | [Kho học liệu ngày 04/12](https://github.com/Kaioplass2k5/Vault-Myteam/commit/c12fb37a28b17958c6944770645a0598ed2c1c0e) thêm lộ trình, đề thi và từ đơn. Cùng ngày có [một lần hoàn tác tài liệu](https://github.com/Kaioplass2k5/Vault-Myteam/commit/945d6ef024cb677353d07605cf650ba035a258f2) liên quan 26 tệp. | Tách bản thiết kế ban đầu và tài liệu mô tả sản phẩm hiện hành. Nêu rõ phần học nào được đồng bộ và phần nào lưu trên máy. |
| 5 · Kiểm thử và phát hành | [Báo cáo 12/12](https://github.com/Kaioplass2k5/Vault-Myteam/blob/63d8795527f662e6e80208a6988dfeb74904bf48/qa/reports/US-03.md) phát hiện chênh lệch với tiêu chí AC-01 dù các ca tự động trên web đều đạt. | Đối chiếu ảnh, đặc tả và kết quả kiểm thử trước khi đóng lỗi. |
| 6 · Đánh giá và trình diễn | [Nhật ký lỗi](../qa/reports/defect-log.md) ghi ba lỗi web và lỗi khởi động Android. [Báo cáo giá trị](product-value.md) ghi một lượt hoàn thành trên bảy cặp tài khoản và bài học đã bắt đầu. | Mỗi kết luận cần đi kèm bản ứng dụng, môi trường và loại dữ liệu. Số ca kỹ thuật đạt chưa cho biết người học hiểu bài đến đâu. |

## Ba thay đổi đã kiểm tra lại

| Điều khiến người học bị vướng | Thay đổi và cách kiểm tra | Kết quả quan sát |
| --- | --- | --- |
| **Không thấy phản hồi đúng chỗ, mở lại bị mất lời giải**. Ca cũ chỉ kiểm tra có nút. Khi đóng bảng, giao diện có thể hủy trạng thái đang chờ. | Dev đưa phản hồi vào [bảng dưới màn hình](../mobile/FeedbackBottomSheet.tsx), giữ trạng thái theo mã câu hỏi. QA bổ sung kiểm tra vị trí và thao tác đóng, mở lại. | TC-02 và TC-06 đạt trên web. Khi mở lại, chỉ ghi nhận một yêu cầu tới trợ giảng mô phỏng. So sánh [trước sửa](../qa/reports/evidence/reopen-before-fix.png), [lúc chờ](../qa/reports/evidence/reopened-pending.png) và [sau khi có lời giải](../qa/reports/evidence/reopened.png). |
| **Hai câu xuất hiện cùng lúc**. Khi quay demo, câu cũ còn ở lại vì hai thành phần React dùng trùng khóa. | Dev tách khóa của bảng phản hồi. [Kịch bản Playwright](../qa/tests/us-03.spec.js) đợi hoạt ảnh kết thúc rồi kiểm tra cả câu mới lẫn việc câu cũ đã biến mất. | [Trước sửa](../qa/reports/evidence/next-before-fix.png) và [sau sửa](../qa/reports/evidence/next-question.png). Cả [5 ca US-03 trên web](../qa/reports/US-03.md) đều đạt trong đợt kiểm tra ngày 15/12. |
| **APK đã cài nhưng mở ra bị đóng**. Lớp cơ sở dữ liệu của WorkManager bị mất hàm khởi tạo sau tối ưu mã. | Dev bổ sung [quy tắc giữ lớp](../mobile/app.json). Kiểm tra lại hàm khởi tạo trong gói cài, mở ứng dụng hai lần trên Pixel 8 Pro giả lập Android 15. | [Bản 04/12 mở được 0/2 lần, bản thử cục bộ 15/12 mở được 2/2 lần](../05-verify-release/android.md). Đã chuyển thẻ và thử biểu mẫu trống. Chưa kiểm tra phiên đăng nhập thật trong lần này. |

[Đợt kiểm thử trên Windows với mã b8d8e16](../05-verify-release/test-execution.md) ghi nhận 34/34 ca tự động đạt. Trên GitHub Actions, ba lần chạy đầu tiên của quy trình [LingoCraft QA](../.github/workflows/qa.yml) đều thành công, gồm [b8d8e16](https://github.com/Kaioplass2k5/Vault-Myteam/actions/runs/49436314364), [ae94882](https://github.com/Kaioplass2k5/Vault-Myteam/actions/runs/49437555913) và [f9cf6c7](https://github.com/Kaioplass2k5/Vault-Myteam/actions/runs/49474311145). CI cài lại phụ thuộc trên Linux, chạy Node, kiểm tra kiểu, lint và Chromium. Các ca Python chạy riêng trên Windows. Ba lượt CI kiểm tra lặp lại cùng quy trình nên được theo dõi riêng với số ca.

**Bổ sung ngày 15/12.** Bốn [kịch bản trình duyệt](../qa/reports/acceptance.md) mới đều đạt, nâng số ca riêng biệt lên 38. Kiểm tra riêng [22 bài trên Supabase](../05-verify-release/integration-evidence.md) xác nhận gửi lại cùng câu không làm thay đổi kết quả. [Review bằng AI](../05-verify-release/pr-review-independent.md) cũng phát hiện lời thoại trống có thể chặn lượt tiếp theo. Mã đã được sửa và thử lại ở môi trường cục bộ. Khi kiểm tra bản phát hành, cần ghi rõ môi trường nào đã có bản sửa.

## Giữ, bỏ và thử cho vòng tiếp theo

**Giữ** việc dùng cùng một [tiêu chí nghiệm thu](../03-requirements/mvp-traceability.md) khi giao việc cho Dev và QA. Khi phát hiện lỗi, lưu bằng chứng trước và sau sửa. Việc quay luồng học đã giúp phát hiện câu cũ còn hiển thị dù phép thử ban đầu xác nhận câu mới đã xuất hiện.

**Bỏ** cách chốt trạng thái chỉ dựa vào kết quả đóng gói hoặc thông báo kiểm thử đạt. Trước khi chia sẻ mã QR hoặc APK, cần mở đúng bản trên thiết bị sẽ trình diễn. Phân biệt kiểm thử với dữ liệu giả lập, kiểm tra dịch vụ thật và quan sát sinh viên sử dụng.

**Thử** chia thay đổi lớn thành PR theo từng hành vi. Từ `63d8795` tới `f9cf6c7` có 85 tệp thay đổi, gồm ứng dụng, dịch vụ, bằng chứng và hồ sơ. Có thể kiểm tra lại bằng `git diff --shortstat 63d8795 f9cf6c7`. Đề xuất tách các thay đổi độc lập để người khác dễ xem lại nguyên nhân, sửa đổi và ca thử tương ứng.

| Hành động đề xuất | Phụ trách đề xuất | Lần xem lại | Cách ghi kết quả và xử lý |
| --- | --- | --- | --- |
| 1. Diễn tập trên máy khác máy phát triển | Dev và QA | Trước buổi bảo vệ | Ghi phiên bản, thiết bị, số lần mở thành công trên hai lần thử và kết quả đăng nhập, làm bài, xem lại tiến độ. Nếu vướng, ghi bước lỗi, dùng [video có dữ liệu mô phỏng](demo-web-mo-phong.mp4) dự phòng và nêu rõ giới hạn. |
| 2. Quan sát khả năng tự sửa lỗi | PO và QA | Ngay sau buổi thử với người học | Theo [U2–U4](../05-verify-release/uat.md), ghi tỷ lệ tự hoàn thành và số câu mới đúng trên số người đã xem lời giải rồi tự trả lời. Nếu chưa có người đủ điều kiện, ghi thiếu dữ liệu. Nếu sai lặp lại, rà soát lời giải và ví dụ. |
| 3. Tách PR theo hành vi | Dev và người duyệt | Khi xem PR tiếp theo | So sánh số tệp đổi, số hành vi cần kiểm tra và thời gian đến nhận xét đầu tiên. Ghi quyết định giữ hoặc đổi cách chia sau khi có phản hồi từ người duyệt. |

## Phần nhóm xác nhận trong buổi họp

Các đề xuất trên chưa có xác nhận phân công của thành viên. Gợi ý dành 15 phút để mỗi người nêu một ví dụ cụ thể, sau đó chọn tối đa hai việc có thể đo lại. Ghi cả ý kiến chưa thống nhất nếu ảnh hưởng tới phạm vi sản phẩm.

| Ngày họp | Người tham dự | Người ghi | Liên kết tới bảng công việc |
| --- | --- | --- | --- |
| | | | |

| Ý kiến thực tế và ví dụ | Quyết định của nhóm | Người nhận | Hạn hoàn thành | Kết quả khi xem lại |
| --- | --- | --- | --- | --- |
| | | | | |
| | | | | |
