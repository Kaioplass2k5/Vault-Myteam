# Hồ sơ cuối kỳ LingoCraft AI

Nhóm SBTC, VKU. Đợt rà soát ngày 15/12/2026 dựa trên 36 mục của học phần Agile Project Management. Mã ứng dụng dùng cho kiểm thử là [b8d8e16](https://github.com/Kaioplass2k5/Vault-Myteam/commit/b8d8e16b41411544c3dad6907c02ce7ebc3cfebf). [PR số 1](https://github.com/Kaioplass2k5/Vault-Myteam/pull/1) tập hợp mã và hồ sơ. Bản nháp cần thành viên trong nhóm review.

## Mở trước buổi bảo vệ

1. [Slide PowerPoint có ghi chú](LingoCraft-AI.pptx) và [kịch bản chia vai](demo.md).
2. [Video trình diễn khi không có mạng](demo-web-mo-phong.mp4). Luồng web thật, dữ liệu cùng dịch vụ AI mô phỏng.
3. [Bảng theo dõi 36 yêu cầu](LingoCraft-Checklist-36.xlsx). Dùng trang Checklist để cập nhật người phụ trách. Điền phiếu UAT vào bản sao riêng, chỉ đưa kết quả tổng hợp đã ẩn danh vào báo cáo.

## Đối chiếu sáu tuần

| STT | Yêu cầu | Minh chứng và điểm cần chú ý |
| ---: | --- | --- |
| 1 | Opportunity Backlog | [Bốn vấn đề và lý do chọn](../01-discovery/06-opportunity-backlog.md) |
| 2 | Problem Statement | [Vấn đề của người học](../01-discovery/02-problem-statement.md) |
| 3 | Target User / Persona | [Sinh viên](../01-discovery/personas/persona-01-student.md) và [người đi làm](../01-discovery/personas/persona-02-working-pro.md) |
| 4 | Evidence of problem validation | [Tổng hợp khảo sát 36 sinh viên](../01-discovery/01-market-and-needs.md). Cần đối chiếu nguồn khảo sát gốc đã ẩn danh. |
| 5 | Business Goal & Expected Outcome | [Mục tiêu của sản phẩm](../01-discovery/03-product-vision.md) |
| 6 | Initial Product Opportunity Canvas | [Product Canvas](../01-discovery/04-product-canvas.md) |
| 7 | Product Vision | [Tầm nhìn](../01-discovery/03-product-vision.md) |
| 8 | Value Proposition | [Giá trị đề xuất](../01-discovery/04-product-canvas.md) |
| 9 | PRD | [Đặc tả yêu cầu](../03-requirements/prd.md) |
| 10 | User Journey Map | [Hành trình ở phần 3 của Canvas](../01-discovery/04-product-canvas.md) |
| 11 | Product Backlog | [Backlog](../03-requirements/product-backlog.md) và [ưu tiên MoSCoW](../01-discovery/05-mvp-moscow.md) |
| 12 | User Stories and Acceptance Criteria | [Đặc tả ban đầu](../03-requirements/user-stories/) và [bảng truy vết 8 story](../03-requirements/mvp-traceability.md) |
| 13 | UI/UX Prototype | [Màn hình và luồng mẫu](../02-design-system/prototype-screens.md) và [giao diện đã chạy](../qa/reports/evidence/home.png) |
| 14 | Solution Architecture and Database Design | [Kiến trúc hiện tại](../04-architecture/current-architecture.md) và [thiết kế dữ liệu](../04-architecture/db-schema.md) |
| 15 | Development environment | [Cách chạy](../mobile/README.md) và [CI](../.github/workflows/qa.yml) |
| 16 | Repository and project structure | [Cấu trúc kho](../README.md) |
| 17 | Database and API foundation | [Hàm SQL làm bài](../04-architecture/lesson-practice.sql), [Edge Function](../supabase/functions/lingocraft-ai/) và [migration](../supabase/migrations/) |
| 18 | Initial working application | [Phiên bản đầu ngày 28/11](https://github.com/Kaioplass2k5/Vault-Myteam/commit/73a741fbab674ffa9fcecdedf8e9e673485fff7d) và [biên bản cũ](../mobile/ACCEPTANCE.md) |
| 19 | Pull Requests and code review records | [PR số 1](https://github.com/Kaioplass2k5/Vault-Myteam/pull/1) và [review bằng AI](../05-verify-release/code-review.md). Chưa có phê duyệt của thành viên. |
| 20 | Core MVP features | [Ứng dụng](../mobile/) và [phạm vi](../03-requirements/mvp-traceability.md) |
| 21 | Integrated frontend and backend | [Luồng làm bài](../mobile/LessonPractice.tsx), [trợ giảng](../mobile/Tutor.tsx), [kết quả kỹ thuật](../05-verify-release/test-execution.md). Cần kiểm tra lời giải trực tiếp trên máy thật. |
| 22 | Test Cases and Test Data | [Kịch bản và dữ liệu thử](../qa/tests/us-03.spec.js) |
| 23 | Unit and Integration Test Results | [Kết quả cục bộ](../05-verify-release/test-execution.md) và [CI trên Linux](https://github.com/Kaioplass2k5/Vault-Myteam/actions/runs/49436314364) |
| 24 | Updated technical documentation | [Cấu hình ứng dụng](../mobile/README.md) và [luồng dữ liệu](../04-architecture/current-architecture.md) |
| 25 | Test Execution Report | [Báo cáo 34 ca](../05-verify-release/test-execution.md) và [chi tiết US-03](../qa/reports/US-03.md) |
| 26 | Defect Log | [Ba lỗi web và kiểm tra khởi động](../qa/reports/defect-log.md) |
| 27 | UAT Results | [Kịch bản và biểu mẫu](../05-verify-release/uat.md). Chưa có kết quả người học thật. |
| 28 | Deployed MVP | [Các phiên bản](../05-verify-release/release-notes.md) và [biên bản Android](../05-verify-release/android.md). Bản thử cục bộ 15/12 đã mở được trên máy ảo. Bản sửa chưa phát hành lại qua EAS. |
| 29 | Release Notes | [Ghi chú phát hành](../05-verify-release/release-notes.md) |
| 30 | Product Usage Guide | [Hướng dẫn sử dụng](../05-verify-release/user-guide.md) |
| 31 | Final Working Product | [Luồng minh họa](demo-web-mo-phong.mp4). Cần thử toàn bộ trên thiết bị trình chiếu. |
| 32 | Complete SDLC Artifact Repository | [Kho hồ sơ](../README.md) và [sổ rà soát](LingoCraft-Checklist-36.xlsx). Những phần cần xác nhận nêu bên dưới. |
| 33 | AI Skills Kit | [Bộ skill cho PO, BA, Dev và QA](../00-ai-harness/skills-kit.md) |
| 34 | Product Value Assessment | [Phân tích 7 lượt bài](product-value.md) và [truy vấn tổng hợp](learning-metrics.sql) |
| 35 | Final Presentation | [14 slide](LingoCraft-AI.pptx) và [lời dẫn](demo.md) |
| 36 | Team Retrospective | [Sự kiện và đề xuất cải tiến](retrospective.md). Cần biên bản xác nhận của nhóm. |

## Việc cần xác nhận trước khi nộp

- **PO và BA** đối chiếu số liệu khảo sát gốc. Chỉ lưu bản đã ẩn danh. Mục tiêu 70% và 4/5 là ngưỡng đánh giá trong kế hoạch.
- **Dev và người review** xác nhận [bản trình diễn](../05-verify-release/android.md) khởi động được trên máy sẽ sử dụng và hoàn thành review PR bằng tài khoản của mình.
- **QA và người học** chạy TC-05, sau đó thực hiện UAT. Ghi số đã quan sát kèm kết quả, kể cả khi có lỗi chặn.
- **Cả nhóm** chốt biên bản họp, cập nhật số liệu trên slide 12–14 và thống nhất người trả lời cho từng vai trò.
