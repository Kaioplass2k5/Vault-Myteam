# Kịch bản bảo vệ LingoCraft AI

Dàn ý cho nhóm SBTC, VKU. Gợi ý diễn tập khoảng 9 phút, điều chỉnh theo thời lượng thầy giao. Mỗi vai trò có thể do một hoặc nhiều thành viên đảm nhiệm.

- [Mở slide có ghi chú từng trang](LingoCraft-AI.pptx)
- [Mở video minh họa khoảng 20 giây](demo-web-mo-phong.mp4). Đây là bản ghi ứng dụng Expo Web chạy kịch bản US-03 với tài khoản thử, Supabase và lời giải AI mô phỏng.
- [Mở danh sách bằng chứng](README.md) và [bảng 36 mục](LingoCraft-Checklist-36-v2.xlsx)

## Trình tự

| Thời lượng | Người nói | Slide | Ý chính |
| --- | --- | --- | --- |
| 1 phút | PO | 1–3 | “Khi chọn sai giữa go và goes, người học có thể vẫn chưa hiểu vì sao. Nhóm em muốn giúp bạn ấy sửa lỗi ngay trong bài.” Trình bày nhu cầu khảo sát của 36 sinh viên và phạm vi mẫu. |
| 1 phút | BA | 4–5 | Nêu lý do ưu tiên học tiếp, giải thích lỗi và ôn lại. Mở một quyết định trong backlog và lịch sử thay đổi liên quan. |
| 1 phút 30 giây | BA và Dev | 6–8 | Đưa ra cùng một yêu cầu cho Dev và QA. Mở bộ skill, cho xem tiêu chí US-03, cách chấm đáp án, tra lời giải và điều kiện gọi Gemini. |
| 2 phút | Dev | 9 | Mở bài đã chuẩn bị, chọn sai, xem lời giải và tiếp tục. Mời người xem trả lời câu thứ hai. |
| 1 phút 30 giây | QA | 10–11 | Mở ảnh lỗi trước và sau. Trong 38 ca tự động có 9 ca web mô phỏng. Nêu riêng kết quả 22 bài chạy trên Supabase, đã hoàn tác. |
| 1 phút | PO | 12–13 | Giải thích cách đếm 7 lượt bài. Nếu có UAT, trình bày riêng số đã thử và số vận dụng đúng, nêu giới hạn. |
| 1 phút | Đại diện nhóm | 14 | Chọn một cải tiến dựa trên bằng chứng và nêu ai sẽ làm gì. Nêu đúng tình trạng xác nhận của nhóm. |

## Trước khi mở màn hình

1. Thử trước bằng thiết bị sẽ dùng, tài khoản được phép vào bản Expo hoặc bản cài đã kiểm tra. Ẩn thông báo, thông tin đăng nhập, khóa và đường dẫn riêng tư. Để sẵn video trong máy.
2. Giữ một tài khoản thử với bài chưa hoàn tất. Chọn câu trong bài học đồng bộ. Nếu đã có lời giải soạn sẵn, giải thích rằng lần đó ứng dụng đọc từ dữ liệu đã lưu. Để minh họa Gemini phải có ca thật chưa có lời giải.
3. Sau khi trả lời sai, chỉ ra nút giải thích, xem nội dung, đóng và mở lại, bấm tiếp tục. Kiểm tra câu cũ đã biến mất. Khi mạng lỗi, cho thấy cách đi tiếp hoặc phát video có ghi chú mô phỏng.
4. Trước khi dùng slide 12–14, bổ sung kết quả UAT và quyết định họp nhóm nếu có. Nếu chưa có, báo rõ đây là kế hoạch đo và đề xuất cải tiến.

## Câu hỏi thường gặp

**Nhóm vibe code như thế nào?**

“Nhóm em đưa user story kèm tiêu chí nghiệm thu và giới hạn phạm vi vào skill cho Dev. QA dựa trên cùng tiêu chí để chuẩn bị tình huống thử. Khi kiểm tra, nhóm phát hiện bấm tiếp tục vẫn còn câu cũ. Nhóm sửa khóa hiển thị, bổ sung kiểm tra câu cũ đã biến mất và chạy lại trên web. Thay đổi và bằng chứng nằm trong PR.”

**AI Tutor là agent hay API?**

“Ứng dụng chấm đáp án bằng hàm dữ liệu. Sau câu sai, học viên có thể bấm xem giải thích. Ứng dụng tra câu trả lời có sẵn trước. Khi thiếu, Edge Function lấy ngữ cảnh đúng người học và gọi Gemini qua API. Đây là trợ giảng theo yêu cầu, với các bước do nhóm lập trình. QA Agent là công cụ riêng trong quy trình phát triển.”

**Ứng dụng đã tạo giá trị gì?**

“Nhóm đã kiểm chứng được chức năng đưa ra lời giải và cho học tiếp trong ca thử. Dữ liệu hiện có một lượt hoàn thành trong bảy lượt đã bắt đầu. Mẫu còn nhỏ và có thể gồm tài khoản thử. Để biết học viên có hiểu, nhóm dùng một câu mới cùng quy tắc và ghi lại số người tự làm đúng.”

**Nguồn đề thi là gì?**

“Nhóm dùng sáu đề mô phỏng, mỗi đề 200 câu. Các nguồn đối chiếu cấu trúc và phạm vi học liệu nằm trong [tài liệu TOEIC](../mobile/toeic/SOURCES.md). Điểm của bài mô phỏng phục vụ luyện tập.”

**Ai đã review và ai chịu trách nhiệm nghiệm thu?**

“Đã có [báo cáo review bằng AI](../05-verify-release/code-review.md) và [PR nháp](https://github.com/Kaioplass2k5/Vault-Myteam/pull/1). Người duyệt trong nhóm kiểm tra mã trước khi gộp, còn PO và đại diện người học xác nhận kết quả UAT.”
