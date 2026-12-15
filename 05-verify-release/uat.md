# Nghiệm thu với người học và kiểm tra thiết bị

**Trạng thái ngày 15/12/2026**. Nhóm đã kiểm tra kỹ thuật trên web. Chưa có phiếu quan sát của người học thực hoặc kết luận nghiệm thu của PO. Số liệu từ [bảng tiến độ](../06-showcase/product-value.md) và [kiểm thử tự động](../qa/reports/US-03.md) được báo cáo riêng.

## Kết quả diễn tập trước UAT

[Playwright đã chạy 4/4 kịch bản bổ sung](../qa/reports/acceptance.md) trên giao diện thật với dịch vụ mô phỏng. [Kiểm tra tích hợp riêng](integration-evidence.md) sử dụng 22 hồ sơ tạm đã hoàn tác. Cả hai đợt có 0 người học tham gia.

Trong [sổ theo dõi](../06-showcase/LingoCraft-Checklist-36-v2.xlsx), trang **Mô phỏng** có sáu phiếu giả định để thử phép tính khi có người cần hỗ trợ, bỏ dở hoặc chưa xem lời giải. Điểm hài lòng ở đó do kịch bản đặt trước. Không dùng các dòng này làm phản hồi hoặc trích dẫn của người thật. Trang **UAT** giữ riêng dữ liệu quan sát trực tiếp.

## Chuẩn bị một buổi thử

- Người điều phối mở [sổ theo dõi](../06-showcase/LingoCraft-Checklist-36-v2.xlsx), lưu một bản riêng và chọn trang **UAT**. Không đưa phiếu có thông tin nhận dạng lên GitHub.
- Ghi ngày, phiên bản hoặc commit, thiết bị, loại tài khoản thử và môi trường. Mỗi người dùng một mã riêng, chẳng hạn U01. Chọn sinh viên đúng đối tượng và hỏi họ có đồng ý tham gia hay không. Không lấy tên, địa chỉ email, mật khẩu, mã OTP hay bản thu.
- Dùng cùng một bài ngắn đã đồng bộ, cùng hướng dẫn và tiêu chí. Người điều phối quan sát, ghi thời gian và chỉ giúp khi người tham gia yêu cầu. Tách trường hợp không vào được app khỏi người đã bắt đầu học.
- Có thể bắt đầu với 10–15 người theo điều kiện nhóm. Đây là đề xuất tổ chức. Ghi đúng số người thực tế, cả những người bỏ dở.

**Lời mời gợi ý**. “Bạn có thể thử một bài tiếng Anh ngắn và nói cho mình biết chỗ nào gây khó khăn không? Nhóm đang đánh giá ứng dụng. Bạn có thể dừng bất kỳ lúc nào. Mình chỉ ghi lại thao tác và nhận xét ẩn danh.”

## Các nhiệm vụ quan sát

| Mã | Yêu cầu nói với người học | Tiêu chí quan sát | Nơi ghi |
| --- | --- | --- | --- |
| U1 | Mở app và vào tài khoản thử. | Đăng nhập, chọn được lộ trình, không cần quyền của chủ dự án. | Thiết bị, phiên bản và số người bị chặn trước bài học |
| U2 | Tìm một bài chưa làm và học đến hết. | Người học tự thực hiện, cần trợ giúp hoặc dừng giữa chừng. | Kết quả bài học, bước bị vướng |
| U3 | Nếu gặp câu sai, hãy tìm lý do và nói lại theo cách của bạn. | Có xem lời giải hay không. Nếu có, diễn đạt đúng một quy tắc phù hợp với câu vừa làm. | Đã xem lời giải và tự giải thích đúng quy tắc |
| U4 | Tự làm một câu mới cùng dạng. | Chọn đúng trước khi nhận gợi ý. Nếu không xem lời giải hoặc không có câu phù hợp thì để trống. | Câu tương tự |
| U5 | Thoát bài, mở lại để kiểm tra tiến độ hoặc ôn lỗi. | Thấy bài đã xong hoặc trở lại đúng câu đang dở. | Ghi bước lỗi hoặc xác nhận thành công |
| U6 | Chấm trải nghiệm từ 1 đến 5 và kể một điểm bạn muốn thay đổi. | 1 là rất không hài lòng, 5 là rất hài lòng. | Điểm và nguyên văn ý kiến đã ẩn danh |

**Mẫu đối chiếu cho U3 và U4**. Nếu câu gốc là “She ___ to school every day.”, quy tắc cần hiểu là chủ ngữ ngôi thứ ba số ít ở hiện tại đơn làm động từ đổi dạng. Đưa câu mới “My brother ___ football on Sundays.” với lựa chọn “play” và “plays”. Đáp án dành cho người chấm là “plays”. Không hiển thị đáp án trước khi ghi nhận. Nếu người học trả lời đúng hết bài, đừng ép họ làm sai để có số liệu.

| Mã thử | Kết quả vào app | Phiên bản và thời gian | Nhiệm vụ dừng lại hoặc nhận xét | Mã lỗi liên quan |
| --- | --- | --- | --- | --- |
| | | | | |

## TC-05 trên điện thoại thật

Phần này do QA thực hiện riêng. Dùng tài khoản QA có quyền, không dùng dữ liệu cá nhân của sinh viên. Chọn một câu chưa có lời giải soạn sẵn, nộp sai và bấm **Giải thích lỗi sai bằng AI**. Xác nhận bằng dấu vết yêu cầu đã ẩn dữ liệu rằng ứng dụng thật sự đi qua dịch vụ tạo lời giải. Trạng thái cấu hình khóa không chứng minh Gemini đã phản hồi.

| Nội dung cần xác nhận | Kết quả hiện tại |
| --- | --- |
| Thiết bị vật lý, hệ điều hành, phiên bản app và ngày giờ | Chưa kiểm tra |
| Câu hỏi, lựa chọn sai và đáp án đúng | Chưa ghi nhận |
| Nhánh gọi thật, thời gian phản hồi và lời giải đã bỏ thông tin cá nhân | Chưa ghi nhận |
| Giải thích bằng tiếng Việt, đúng quy tắc, không quá 4 dòng ở cỡ chữ chuẩn, không che nút tiếp tục | Chưa đối chiếu |
| Ảnh minh chứng, người kiểm tra, kết luận AC-02 | Chờ QA |

## Chốt kết quả

Đọc số đạt, số quan sát và tỷ lệ trên trang **UAT**. Lưu riêng trường hợp người tham gia không vào được ứng dụng, không gộp vào người đã làm bài. Đối chiếu với [phương pháp đánh giá](../06-showcase/product-value.md). Tạo lỗi trong [nhật ký](../qa/reports/defect-log.md) cho từng bước không thể hoàn tất, gắn phiên bản và kiểm thử lại sau sửa.

| Số được mời | Số vào app | Số bắt đầu bài | Tự hoàn thành | Câu mới đúng / số đã thử | Điểm trung bình và số phiếu |
| --- | --- | --- | --- | --- | --- |
| Chưa ghi | Chưa ghi | Chưa ghi | Chưa ghi | Chưa ghi | Chưa ghi |

**Quyết định của PO và đại diện người học** còn chờ. Khi có đủ dữ liệu, ghi chấp nhận, chấp nhận có điều kiện hoặc cần sửa, kèm lý do, lỗi còn mở, người chịu trách nhiệm và ngày kiểm tra lại.
