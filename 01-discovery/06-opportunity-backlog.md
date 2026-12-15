> **Liên kết ngữ cảnh** · [Tổng hợp khảo sát](./01-market-and-needs.md) · [Vấn đề](./02-problem-statement.md) · [Chân dung sinh viên](./personas/persona-01-student.md) · [Tầm nhìn](./03-product-vision.md) · [Canvas](./04-product-canvas.md) · [Phạm vi ban đầu](./05-mvp-moscow.md)

# Những vấn đề đáng giải quyết của người học

**Đề xuất ưu tiên cho LingoCraft AI** là giúp sinh viên hoàn thành một bài ngắn ngay cả khi vừa trả lời sai. Để kiểm tra chủ đích này, quan sát xem người học có hiểu cách sửa, sang câu tiếp theo và hoàn thành bài hay không.

Bảng dưới đây tổng hợp lại tài liệu khám phá của nhóm để chuẩn bị báo cáo cuối kỳ. Thứ tự ưu tiên là đề xuất khi rà soát ngày 15/12/2026. Các số đếm đến từ phần 1.1 của [báo cáo khảo sát Google Forms với 36 sinh viên](./01-market-and-needs.md). Mỗi dòng thể hiện một vấn đề của người dùng. Cột cuối là phép thử đề xuất.

| Mã | Vấn đề | Người báo gặp | Ưu tiên và lý do | Quan sát để kiểm tra giả thuyết |
|---|---|---:|---|---|
| OP-01 | Nhanh chán, thiếu động lực, dễ bỏ dở | 25/36 (69,4%) | 1. Phổ biến nhất trong mẫu. Việc tiếp tục hay dừng lại có thể quan sát ngay trong một buổi. | Giao một bài mới. Ghi điểm dừng, lần cần trợ giúp và kết quả hoàn thành. Hỏi vì sao họ dừng hoặc tiếp tục. |
| OP-02 | Vừa học xong đã quên từ vựng | 24/36 (66,7%) | 2. Có thể thử ôn từ trong cùng lộ trình. Để đánh giá khả năng nhớ lâu, cần hẹn lần sau. | Đưa một từ đã học vào câu mới, sau đó kiểm tra lại trong buổi khác. Ghi số từ nhớ đúng ở từng lần và khoảng cách giữa hai lần. |
| OP-03 | Sợ nói hoặc phát âm sai | 23/36 (63,9%) | 3. Có thể thử nói riêng, nhưng cần kiểm tra quyền micro, chất lượng phản hồi và cảm giác của người học. | Mời người học thử một câu nếu thấy thoải mái. Ghi họ có tự nói lại hay không và điều gì khiến họ ngần ngại. |
| OP-04 | Thiếu môi trường thực hành giao tiếp | 23/36 (63,9%) | 4. Cần xem người học có tự phản hồi theo tình huống sau khi đã luyện nói một câu hay chưa. | Đổi một chi tiết của tình huống gọi món. Quan sát xem họ có hoàn thành yêu cầu mà không cần đọc câu gợi ý hay không. |

## Lựa chọn cho buổi kiểm chứng

Trong mẫu khảo sát, 44,4% cho biết họ dành 15–30 phút mỗi ngày để tự học, còn 16,7% dành dưới 15 phút. Một bài ngắn phù hợp để kiểm tra trong quỹ thời gian đó. Chênh lệch giữa hai vấn đề đầu chỉ là một người. Lý do thử OP-01 trước là nhóm có thể quan sát trọn quá trình học trong một buổi. Hiệu quả ghi nhớ của OP-02 cần đo lại sau một khoảng thời gian.

Giả thuyết cụ thể là một lời giải tiếng Việt đúng lúc sẽ giúp người học hiểu vì sao mình sai và tự làm tiếp. Khảo sát chưa xác định nguyên nhân bỏ học có phải do thiếu lời giải hay không. Sau khi thử, hãy hỏi mở **“Lúc thấy đáp án sai, bạn muốn làm gì tiếp theo? Vì sao?”** trước khi đề xuất cách sửa giao diện.

```mermaid
flowchart LR
  A["OP-01 · Dễ bỏ dở"] --> B["US-02 · Mở bài ngắn"]
  B --> C["Gặp câu sai"]
  C --> D["US-03 · Xem lời giải nếu muốn"]
  C --> E["Làm tiếp"]
  D --> E
  E --> F["Ghi kết quả hoàn thành"]
  D --> G["Kiểm tra cùng quy tắc bằng câu mới"]
```

- **Đo hoàn thành bài** bằng số người hoàn thành, bao gồm cả những người cần hỗ trợ, chia cho số người đã bắt đầu và có kết quả quan sát. Ghi riêng số tự hoàn thành, số bỏ dở và số thiếu dữ liệu. Mục tiêu O2 là ít nhất 70%. Ghi cả tử số và mẫu số khi đối chiếu.
- **Đo vận dụng ngay** bằng số người trả lời đúng câu mới chia cho số người đã đọc lời giải và tự trả lời câu mới. Chọn câu cùng quy tắc với câu sai. Nếu chưa có người đủ điều kiện, ghi “Chưa có dữ liệu”.
- Nếu nhiều người cần trợ giúp **trước** khi mở bài, rà lại đăng nhập và chọn lộ trình trước. Nếu họ đọc lời giải rồi vẫn chọn sai câu tương tự, xem lại tính chính xác và cách diễn đạt của lời giải. Nếu họ tự học xong, hẹn một lần thử sau để đo ghi nhớ và quay lại học.

Xem [truy vết yêu cầu và cách kiểm tra](../03-requirements/mvp-traceability.md). Một buổi thử ngắn chỉ mô tả hành vi trong buổi đó. Để kết luận về tác động của riêng AI cần có phép so sánh phù hợp.

## Giới hạn và hồ sơ gốc

- Mẫu gồm sinh viên, trong đó 58,3% học năm nhất và 27,8% học năm tư. [Chân dung người đi làm](./personas/persona-02-working-pro.md) cần được kiểm chứng riêng.
- Các vấn đề có thể cùng xuất hiện ở một người. Không cộng bốn tỷ lệ thành tỷ lệ người gặp khó khăn. Mẫu số của câu hỏi về yếu tố thúc đẩy quay lại học cần đối chiếu biểu mẫu gốc trước khi quy đổi sang số người.
- Thông tin hiện có là báo cáo tổng hợp. Chưa thấy bản xuất ẩn danh, ngày thu thập, cách tuyển người tham gia hoặc nguyên văn câu hỏi trong kho. Không dùng 36 người được khảo sát ban đầu làm mẫu nghiệm thu ứng dụng nếu chưa có bằng chứng họ đã dùng thử.

| Bằng chứng cần đối chiếu | Việc của PO hoặc BA | Tình trạng |
|---|---|---|
| Câu hỏi Google Forms | Ghi thời gian khảo sát và cách mời sinh viên. Chép đúng câu hỏi về khó khăn, các lựa chọn và khả năng chọn nhiều đáp án. | Chờ hồ sơ gốc |
| Bản tổng hợp ẩn danh | Xuất bảng đếm hoặc ảnh biểu đồ chỉ có tên lựa chọn và số người. Bỏ tên, email, mã sinh viên và thông tin nhận diện trước khi chia sẻ. | Chờ hồ sơ gốc |
| Đối chiếu số liệu | Một thành viên khác kiểm tra mẫu số, bốn số đếm, cách xử lý câu bỏ trống và ghi ngày kiểm tra cùng liên kết tệp đã ẩn danh vào bảng này. | Chờ xác nhận |
