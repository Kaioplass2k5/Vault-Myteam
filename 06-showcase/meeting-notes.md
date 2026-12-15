# Năm buổi báo cáo của SBTC · LingoCraft AI

**Nhóm bắt đầu họp ngày 14/11/2026.** Bảng điểm danh có 10 thành viên và 5 cột báo cáo. Đề cương học phần có 6 tuần. Một buổi có thể trao đổi công việc của nhiều tuần. Ngày 05/12, nhóm báo cáo cả yêu cầu sản phẩm lẫn bản ứng dụng.

| Buổi | Mốc năm 2026 | Nội dung trên bảng điểm danh | Đã xác nhận có mặt | Chưa có thông tin | Căn cứ cho nội dung |
| --- | --- | --- | ---: | ---: | --- |
| 1 | 14/11 | Research & Discovery | 10/10 | 0 | Bản ghi 1, dài 08:40. Nhóm xác nhận ngày bắt đầu. |
| 2 | 21/11 | Design System & Prototype | 8/10 | 2 | Bản ghi 2, dài 08:08 |
| 3 | 05/12 | Product Requirements | 8/10 | 2 | Bản ghi 3, dài khoảng 11:02 |
| 4 | 12/12, đề xuất | Vibe Code | 10/10 | 0 | Điểm danh do nhóm xác nhận. Nội dung dự thảo dựa trên báo cáo QA ngày 12/12. |
| 5 | 15/12, đề xuất | Present full product | 10/10 | 0 | Điểm danh do nhóm xác nhận. Nội dung dự thảo dựa trên hồ sơ ngày 15/12. |
| **Tổng** | | **5 buổi** | **46/50** | **4** | **92% lượt có xác nhận tham dự** |

Bảng gốc dùng cả “Có” và “Present”. Bốn ô trống được giữ ở trạng thái chưa xác nhận. Hai buổi cuối đã có xác nhận đủ người. **Ngày, nội dung và phân công ở hai phần dự thảo là đề xuất để nhóm đối chiếu**, chưa có bản ghi hay biên bản đã duyệt. Hai ngày trên lấy theo mốc công việc trong kho. Khung 3:15–3:30 là lịch phân bổ cho nhóm.

Ngày của ba bản ghi lấy theo thời điểm tạo trong tệp. Các mốc dưới đây tính từ đầu mỗi bản ghi. Phần tóm tắt diễn đạt lại ý chính. Các tài liệu được liên kết cho biết hiện nay nhóm có thể đưa ra minh chứng nào. Không suy ra mọi thay đổi đã có ngay trong buổi báo cáo.

## Buổi 1 · 14/11 · Kiểm chứng nhu cầu trước khi thiết kế

| Mốc ghi âm | Nội dung trao đổi | Việc cần làm và tài liệu đối chiếu |
| --- | --- | --- |
| 00:10–01:15 | Thầy hỏi đầu vào cho AI khi lập chân dung người dùng và phân tích thị trường. Đại diện nhóm cho biết AI hỗ trợ tạo một phần nội dung, các thành viên đọc và chỉnh sửa. Một số thông tin trình bày khi đó chưa có dữ liệu bên ngoài để đối chiếu. | PO ghi nguồn cho từng con số và tách giả thuyết. [Báo cáo đối chiếu](../01-discovery/07-validation-evidence.md) tính lại bốn tỷ lệ trong kho. Chưa có phiếu gốc để kiểm tra từng phản hồi. |
| 01:32–02:18 | Nhóm mô tả nhịp trao đổi khoảng ba ngày một lần và sprint dài một tuần. Thầy yêu cầu có kế hoạch hành động sau mỗi lần trao đổi. | Cuối mỗi lần trao đổi ghi rõ việc tiếp theo, vai trò phụ trách, hạn và cách kiểm tra. Xem [bảng hành động](retrospective.md). |
| 02:29–03:29 và 05:06–07:00 | Thầy đề nghị rà lại phần khám phá nhu cầu, phối hợp giữa PO và thiết kế. Nhóm trao đổi cách tuổi, thói quen và nhu cầu ảnh hưởng đến giao diện. | Đối chiếu [chân dung sinh viên](../01-discovery/personas/persona-01-student.md) với [bộ thành phần](../02-design-system/component-library.md). Chọn một thao tác thường gặp để giải thích lý do thiết kế. |
| 07:44–07:58 | Nội dung chuẩn bị tiếp theo gồm hệ thống thiết kế, nguyên mẫu và hướng dẫn cho AI. | [Quy trình UI/UX](../00-ai-harness/ui-ux-skill.md) và [luồng màn hình](../02-design-system/prototype-screens.md). |

## Buổi 2 · 21/11 · Giải thích được quyết định giao diện

| Mốc ghi âm | Nội dung trao đổi | Việc cần làm và tài liệu đối chiếu |
| --- | --- | --- |
| 00:12–01:59 | Nhóm trình bày cách dùng hướng dẫn UI/UX, đọc yêu cầu và tiêu chí, xác định màn hình, trạng thái và thành phần. | Đối chiếu [quy ước màu, chữ, khoảng cách](../02-design-system/design-tokens.md) với [thư viện thành phần](../02-design-system/component-library.md). |
| 02:10–04:45 | Thầy hỏi vì sao chọn các thông số giao diện. Mỗi thành viên cần hiểu người dùng gặp khó khăn gì và giải thích được phần AI hỗ trợ. | Ví dụ để luyện trả lời là sinh viên học ngắt quãng cần tìm lại câu dở. Cho xem thao tác **Học tiếp** và [ca SIM-03](../qa/reports/acceptance.md) kiểm tra tải lại ở câu thứ hai. |
| 04:49–06:02 | Nhóm và thầy trao đổi sự khác nhau giữa sơ đồ các màn hình và bản có thể bấm thử. | Trình bày [thiết kế ban đầu](../02-design-system/prototype-screens.md) rồi mở [video chạy trên web với dữ liệu mô phỏng](demo-web-mo-phong.mp4). |
| 06:17–07:57 | Buổi tiếp theo cần PRD, user story và hướng dẫn BA dùng lại kết quả khám phá và thiết kế. Chuẩn bị kiến trúc để triển khai. | [BA skill](../00-ai-harness/ba-skill.md) → [PRD](../03-requirements/prd.md) → [tiêu chí kiểm thử](../03-requirements/mvp-traceability.md) → [kiến trúc triển khai](../04-architecture/current-architecture.md). |

## Buổi 3 · 05/12 · Từ yêu cầu tới bản chạy và QA

| Mốc ghi âm | Nội dung trao đổi | Cách nhóm có thể chứng minh |
| --- | --- | --- |
| 00:42–03:36 | Nhóm báo cáo công việc hai tuần, đề cập 5 user story, PRD và giới thiệu ứng dụng. Có đăng nhập Google, ba lộ trình, đề luyện 200 câu và thư viện 25 chuyên đề. Thầy hỏi cách quản lý nguồn học liệu. | Bảng [truy vết hiện tại](../03-requirements/mvp-traceability.md) có 8 story. [Tài liệu TOEIC](../mobile/toeic/SOURCES.md) mô tả đề mô phỏng và nguồn đối chiếu. |
| 03:37–08:22 | Thầy yêu cầu xem kiến trúc và hỏi khi nào AI Tutor chạy, nhận dữ liệu gì, gọi công cụ nào, có tự quyết định các bước tiếp theo không. | Mở [sơ đồ xử lý câu sai](../04-architecture/current-architecture.md) và [mã hiển thị lời giải](../mobile/Tutor.tsx). Chỉ rõ phần chấm điểm và phần tạo lời giải. |
| 08:34–09:30 | Trao đổi cách chuyển yêu cầu nghiệp vụ thành kế hoạch dữ liệu, API, giao diện, sau đó dùng AI triển khai và con người kiểm tra. | Dùng [skill triển khai](../00-ai-harness/implement-skill.md) và một tiêu chí của US-03 để giải thích vòng sửa lỗi. |
| 09:30–10:09 | Thầy đề nghị QA chuẩn bị ca kiểm thử và dữ liệu song song với Dev. Khi có bản chạy, QA thực thi rồi báo cáo sai lệch. | [QA Agent](../.agents/skills/lingocraft-qa/SKILL.md), [ca thử](../qa/tests/us-03.spec.js) và [báo cáo US-03](../qa/reports/US-03.md) cho phép kiểm tra lại cùng yêu cầu. |
| 10:15–10:47 | Thầy nhắc đến checklist báo cáo cuối kỳ. | [Mục lục 36 yêu cầu](README.md) nối từng mục với hồ sơ và phạm vi đã kiểm tra. |

**Câu trả lời cho phần AI Tutor.** Khi người học trả lời sai và bấm xem giải thích, ứng dụng gọi `explain_my_answer` để tìm lời giải soạn sẵn. Nếu thiếu, Edge Function nhận mã câu hỏi và dùng `my_mistake_context` kiểm tra lượt sai của chính tài khoản đang đăng nhập. Khi đủ điều kiện, Gemini nhận đề, lựa chọn và đáp án để giải thích bằng tiếng Việt. Hệ thống chấm điểm và tính XP theo quy tắc đã lập trình. QA Agent là công cụ hỗ trợ nhóm phát triển kiểm thử. [TC-05](../05-verify-release/uat.md) còn cần kiểm tra lời giải thật trên điện thoại.

## Buổi 4 · Vibe Code · Dự thảo theo mốc 12/12

**Điểm danh đã xác nhận 10/10.** Nội dung đề xuất tập trung vào câu hỏi vì sao người học vẫn khó tìm lời giải khi các ca tự động đều đạt.

| Vấn đề để thảo luận | Hành động đề xuất | Vai trò và mốc đối chiếu | Kết quả kỹ thuật có trong kho |
| --- | --- | --- | --- |
| [Báo cáo 12/12](https://github.com/Kaioplass2k5/Vault-Myteam/blob/63d8795527f662e6e80208a6988dfeb74904bf48/qa/reports/US-03.md) ghi 4 ca web đạt nhưng vị trí phản hồi còn lệch AC-01. | Mở ảnh và tiêu chí cạnh nhau. Kiểm tra bảng phản hồi ở đáy màn hình sau khi chọn sai. | BA và QA · đối chiếu 15/12 | [US-03](../qa/reports/US-03.md) đã có kiểm tra vị trí và 5 ca web đạt. |
| Đóng bảng khi đang chờ lời giải rồi mở lại có thể làm mất trạng thái. | Giữ lời giải theo mã câu hỏi. Kiểm tra số lần gửi yêu cầu và bảo đảm câu cũ biến mất sau khi tiếp tục. | Dev và QA · đối chiếu 15/12 | [Nhật ký lỗi và ảnh trước, sau sửa](../qa/reports/defect-log.md). |
| Một lời giải hiển thị thành công chưa cho biết nguồn phản hồi. | Khi demo, nêu rõ đang đọc lời giải sẵn, đang dùng mô phỏng hay đã gọi Gemini. | Dev và QA · đề xuất kiểm tra 16/12 | [Kiểm tra tích hợp](../05-verify-release/integration-evidence.md) ghi rõ giới hạn từng môi trường. TC-05 còn mở. |

## Buổi 5 · Present full product · Dự thảo theo mốc 15/12

**Điểm danh đã xác nhận 10/10.** Đề xuất dành 9 phút trình bày theo [kịch bản có chia vai](demo.md), 4 phút cho câu hỏi và 2 phút để chốt việc tiếp theo.

| Thời lượng | Nội dung dự kiến | Tài liệu mở khi báo cáo |
| --- | --- | --- |
| 2 phút | PO và BA nêu khó khăn khi học bị gián đoạn, lý do ưu tiên học tiếp và giải thích câu sai. | [Nguồn số liệu và giới hạn](../01-discovery/07-validation-evidence.md), [US-03](../03-requirements/mvp-traceability.md) |
| 3 phút 30 giây | BA và Dev nối yêu cầu với AI Tutor. Demo một câu sai, mở lời giải, làm tiếp và quay lại bài. | [Kiến trúc](../04-architecture/current-architecture.md), [video dự phòng](demo-web-mo-phong.mp4) |
| 1 phút 30 giây | QA nêu 38 ca tự động, tách riêng phép kiểm tra 22 bài trên Supabase và kết quả mở ứng dụng Android. | [Báo cáo kiểm thử](../05-verify-release/test-execution.md), [Android trên máy ảo](../05-verify-release/android.md) |
| 2 phút | PO và đại diện nhóm phân biệt chỉ số sử dụng với kết quả học. Chọn một cải tiến có thể kiểm tra lại. | [Giá trị sản phẩm](product-value.md), [tổng kết nhóm](retrospective.md) |
| 4 phút | Trả lời câu hỏi về dữ liệu đầu vào, lý do chọn giao diện, ranh giới của AI và cách QA phát hiện lỗi. | Các mốc ghi âm ở trên và [bộ skill](../00-ai-harness/skills-kit.md) |
| 2 phút | Đề xuất lịch thử thiết bị, quan sát người học và xem lại kết quả. | [Kế hoạch UAT](../05-verify-release/uat.md) |

**Giới hạn của hồ sơ.** Nhóm xác nhận hai buổi cuối đủ thành viên và chưa có số liệu học thử. Không dùng 10 người dự họp, 6 phiếu mô phỏng hoặc số ca kỹ thuật để tính tỷ lệ nghiệm thu. Bản ghi gốc và danh sách có họ tên được giữ riêng.
