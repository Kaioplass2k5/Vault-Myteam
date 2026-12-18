# Kết quả nghiệm thu với người học (UAT)

**Tuần 5 · Mục 27 · Cần bổ sung · 15/12/2026**

**Chưa đủ dữ liệu để nghiệm thu.** Nhóm xác nhận cả 10 thành viên đều dự [hai buổi họp cuối](../06-showcase/meeting-notes.md). Hiện có **0 phiếu quan sát người học**. Chưa tính được tỷ lệ tự hoàn thành, khả năng vận dụng sau khi xem lời giải hay điểm hài lòng. Hồ sơ chưa có quyết định nghiệm thu của PO.

## Đã kiểm tra được gì trước buổi học thử?

[Bốn kịch bản Playwright](../qa/reports/acceptance.md) đều đạt trên Expo Web với dịch vụ mô phỏng. Trong đợt [kiểm tra tích hợp](integration-evidence.md), hàm chấm bài trên Supabase dev xử lý đúng 22/22 bài và 22 lần gửi trùng. Cả 22 hồ sơ thử đã được hoàn tác. Các kết quả này giúp chọn bước cần quan sát khi người học tự dùng app.

| Mã | Bằng chứng hiện có | Điều cần quan sát với người học |
| --- | --- | --- |
| U1 | SIM-01 lưu đúng lộ trình sau khi tải lại. Với Supabase thật, app hiển thị đúng lỗi khi nhập sai thông tin. | Người học có tự mở bản thử, đăng nhập thành công và chọn lộ trình trên thiết bị của mình được không? |
| U2 | SIM-04 giữ nguyên câu khi gửi lỗi và [hoàn thành 5 câu sau khi thử lại](../qa/reports/acceptance/completed.png). | Ai tự hoàn thành, ai cần trợ giúp và ai dừng ở bước nào? |
| U3 | SIM-02 mở lời giải đã lưu. [TC-06](../qa/reports/US-03.md) giữ được lời giải sau khi đóng và mở lại bảng. | Người học có tìm thấy lời giải và tự nêu đúng quy tắc không? |
| U4 | SIM-02 chọn đúng “plays” theo kịch bản lập trình sẵn. | Sau khi xem lời giải, người học có tự trả lời đúng một câu mới cùng dạng ngay lần đầu không? |
| U5 | SIM-03 [học tiếp từ câu 2](../qa/reports/acceptance/resume.png) sau khi tải lại. SIM-02 [ôn lại câu sai](../qa/reports/acceptance/replay.png) mà không gửi điểm lần nữa. | Khi mở lại ứng dụng, người học có tự tìm được bài dở hoặc câu đã sai không? |
| U6 | Sáu phiếu trên trang **Mô phỏng** chỉ dùng để thử công thức. | Người học chấm trải nghiệm bao nhiêu điểm và muốn thay đổi điều gì? |

## Lịch đề xuất cho nhóm

| Ngày dự kiến | Phụ trách đề xuất | Việc làm và kết quả cần lưu |
| --- | --- | --- |
| 16/12/2026 | QA và Dev | Mở bản thử trên điện thoại thật bằng tài khoản thử, kiểm tra đăng nhập và chạy TC-05. Ghi phiên bản, ảnh đã ẩn thông tin riêng và lỗi cần sửa. |
| 17/12/2026 | PO và QA | Mời sinh viên tự nguyện thử U1–U6. PO đọc yêu cầu, QA quan sát và ghi một dòng cho mỗi người trên bản sao riêng của trang **UAT**. |
| 18/12/2026 | PO, QA và đại diện người học | Nếu đã có phiếu, đối chiếu kết quả và lỗi còn mở, ghi quyết định cùng lý do. Nếu chưa có quan sát, giữ trạng thái **Cần bổ sung** và hẹn đợt thử tiếp. |

## Chuẩn bị một buổi thử

- Mở [sổ theo dõi](../06-showcase/LingoCraft-Checklist-36-v3.xlsx), lưu một bản riêng và chọn trang **UAT**. Chỉ nhập quan sát thật vào trang này. Giữ phiếu cá nhân ngoài GitHub.
- Ghi ngày, phiên bản hoặc commit, thiết bị, loại tài khoản thử và môi trường. Mỗi người dùng một mã riêng, chẳng hạn U01. Chọn sinh viên đúng đối tượng và hỏi họ có đồng ý tham gia hay không. Không lấy tên, địa chỉ email, mật khẩu, mã OTP hay bản thu.
- Dùng cùng một bài ngắn đã đồng bộ, cùng hướng dẫn và tiêu chí. Người điều phối quan sát, ghi thời gian và chỉ giúp khi người tham gia yêu cầu. Tách trường hợp không vào được app khỏi người đã bắt đầu học.
- Có thể bắt đầu với 10–15 người theo điều kiện nhóm. Đây là đề xuất tổ chức. Ghi đúng số người thực tế, cả những người bỏ dở.

> Bạn có thể thử một bài tiếng Anh ngắn và nói cho mình biết chỗ nào gây khó khăn không? Nhóm đang đánh giá ứng dụng. Bạn có thể dừng bất kỳ lúc nào. Mình chỉ ghi lại thao tác và nhận xét ẩn danh.

## Các nhiệm vụ quan sát

| Mã | Yêu cầu nói với người học | Tiêu chí quan sát | Nơi ghi |
| --- | --- | --- | --- |
| U1 | Mở app, vào tài khoản thử và chọn lộ trình. | Tự đăng nhập và chọn được lộ trình. Nếu bị chặn trước khi bắt đầu bài, để trống cột E. | B–D ghi mã, ngày và thiết bị kèm phiên bản. J ghi kết quả U1 và bước bị chặn nếu có. |
| U2 | Tìm một bài chưa làm và học đến hết. | Tự làm xong, làm xong nhờ hỗ trợ hoặc dừng giữa chừng. | E chọn “Tự hoàn thành”, “Có hỗ trợ” hoặc “Chưa xong”. J ghi bước vướng. |
| U3 | Nếu gặp câu sai, hãy tìm lý do và nói lại theo cách của bạn. | Ghi nhận có xem lời giải hay không. Nếu có, hỏi người học về quy tắc vừa gặp. | F ghi đã xem lời giải, G ghi có tự nêu đúng quy tắc hay không. |
| U4 | Tự làm một câu mới cùng dạng. | Ghi lựa chọn đầu tiên trước khi gợi ý. Nếu chưa xem lời giải hoặc chưa thử câu mới, để trống. | H chọn “Đúng” hoặc “Sai”. |
| U5 | Thoát bài, mở lại để kiểm tra tiến độ hoặc ôn lỗi. | Thấy bài đã xong, trở lại đúng câu đang dở hoặc tìm được câu sai. | J ghi kết quả U5, bước gặp lỗi và mã lỗi nếu có. |
| U6 | Chấm trải nghiệm từ 1 đến 5 và kể một điểm bạn muốn thay đổi. | 1 là rất không hài lòng, 5 là rất hài lòng. | I ghi điểm, J ghi nhận xét đã ẩn danh. |

### Gợi ý chấm U3 và U4 cho QA

Với câu “She ___ to school every day.”, người học cần giải thích được vì sao “she” đi với “goes” ở thì hiện tại đơn. Đưa câu mới “My brother ___ football on Sundays.” với hai lựa chọn “play” và “plays”. Chỉ cho biết đáp án “plays” sau khi đã ghi nhận. Nếu người học trả lời đúng hết bài, bỏ qua U3–U4 và ghi lý do vào J.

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

1. QA kiểm tra mã trùng, đếm riêng số được mời, số vào được app và số bắt đầu bài. Tổng hợp kết quả U1 và U5 từ ghi chú ở J. Ghi từng lỗi chặn vào [nhật ký](../qa/reports/defect-log.md) kèm phiên bản và kết quả kiểm tra lại sau sửa.
2. Đọc dòng 25–29 trên trang **UAT**. Báo cả số đạt và số được quan sát. Mẫu số U4 chỉ gồm người đã xem lời giải rồi tự trả lời câu mới. U6 chỉ tính điểm hợp lệ từ 1 đến 5. Khi chưa có quan sát, ghi “Chưa đo” thay cho 0%.
3. PO đối chiếu với [mục tiêu sản phẩm](../06-showcase/product-value.md). Tách số liệu của buổi thử khỏi lịch sử sử dụng, kết quả tự động và điểm danh. Cùng đại diện người học ghi kết luận **chấp nhận**, **chấp nhận có điều kiện** hoặc **cần sửa**, kèm lý do, lỗi còn mở, người phụ trách và ngày kiểm tra lại.
