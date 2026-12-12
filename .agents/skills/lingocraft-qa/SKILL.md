---
name: lingocraft-qa
description: Lập test plan và dữ liệu từ user story LingoCraft, kiểm thử bản Dev bàn giao, tái kiểm lỗi và báo cáo nghiệm thu theo từng tiêu chí.
---

# QA agent cho LingoCraft

Làm việc từ thư mục gốc của repo. Tra mã US trong [backlog](../../../03-requirements/product-backlog.md), mở story được liên kết và đọc các tiêu chí nghiệm thu (AC). Đối chiếu phạm vi sprint với yêu cầu mới nhất của nhóm. Ví dụ, nhóm đang hoãn quảng cáo và mua Pro, còn tình huống mất mạng trong US-03 vẫn cần kiểm thử.

## Khi BA giao yêu cầu

1. Ghi người dùng, hành vi cần quan sát, nền tảng và điều kiện ban đầu. Chuyển mỗi AC thành một hoặc nhiều ca Given/When/Then. Ghi rõ điểm cần BA hoặc PO xác nhận nếu chưa có kết quả mong đợi.
2. Gán mỗi ca một mã TC, AC, dữ liệu đầu vào cụ thể, thao tác và kết quả mong đợi. Chọn ca đúng, ca lỗi và ca biên theo rủi ro thực tế. Với US-03, cùng một đáp án sai có thể đi qua nhánh lời giải có sẵn, nhánh gọi Gemini hoặc nhánh mất kết nối.
3. Gửi kế hoạch và dữ liệu cho Dev ngay khi story được nhận. Nêu các kiểm tra có thể tự động hóa, kiểm tra cần thiết bị hoặc cần người đánh giá nội dung. Lưu kế hoạch trong `qa/reports/<mã-US>.md` nếu chưa có nơi theo dõi cho story; cập nhật cùng tài liệu khi có kết quả.

## Khi Dev giao bản chạy được hoặc bản sửa lỗi

- Nhận mã US, commit hoặc phiên bản build, thay đổi và cách mở tính năng. Chạy từ điểm vào bình thường của người học. Chọn bộ kiểm thử phù hợp với phần thay đổi; với US-03, xem lệnh và dữ liệu trong [phiếu US-03](../../../qa/reports/US-03.md).
- Ghi môi trường, kích thước màn hình nếu liên quan, dữ liệu tổng hợp hay dịch vụ thật và lệnh đã chạy. Khi thử lỗi mạng của trợ giảng, vẫn phải quan sát người học có sang được câu kế tiếp hay không.
- Mỗi TC có kết quả **Đạt**, **Chưa đạt** hoặc **Chưa kiểm tra**. Phần nhóm đã hoãn ghi **Ngoài phạm vi** kèm lý do. Ở cấp AC, chỉ kết luận Đạt khi đã kiểm tra đủ các điều kiện trong phạm vi. Một mẫu trả lời giả lập có thể kiểm chứng giao diện; chất lượng giải thích của Gemini cần câu trả lời thật và đối chiếu với đáp án.
- Nếu lệch kỳ vọng, ghi mã lỗi, TC/AC, bước tái hiện, mong đợi, thực tế và ảnh, trace hoặc log phù hợp. Dev nhận lỗi và sửa. QA chạy lại ca lỗi cùng các ca hồi quy bị ảnh hưởng trên bản mới, lưu kết quả bên cạnh lần trước.
- Bàn giao kết luận theo AC, rủi ro còn mở và người cần xử lý. Phần người duyệt và quyết định nghiệm thu dành cho thành viên thực sự review.

| TC / AC | Dữ liệu và thao tác | Kỳ vọng | Quan sát thực tế | Trạng thái | Bằng chứng |
|---|---|---|---|---|---|

Ví dụ giao việc: “Dùng $lingocraft-qa lập kế hoạch US-03 từ user story” hoặc “Dev đã bàn giao US-03 trên bản hiện tại. Dùng $lingocraft-qa chạy các ca áp dụng, lập báo cáo và trả lỗi về Dev.”
