> **Liên kết ngữ cảnh** · [Quy ước sản phẩm](./skill.md) · [Nhật ký prompt và review](./prompts-and-reviews.md) · [Truy vết MVP](../03-requirements/mvp-traceability.md) · [Kế hoạch và kết quả QA](../qa/reports/US-03.md)

# AI Skills Kit cho PO, BA, Dev và QA

Bộ hướng dẫn này dùng một tình huống xuyên suốt để minh họa cách giao việc giữa bốn vai trò. Một sinh viên vừa chọn sai đáp án. Nhóm muốn biết liệu người đó có hiểu lý do và tự làm tiếp được hay không.

**Cách dùng.** Mở kho mã từ thư mục gốc. Giao cho trợ lý AI một prompt ở vai trò phù hợp bên dưới, thay phần trong ngoặc nhọn bằng tài liệu, story hoặc bản chạy thực tế. Giữ mã US và AC khi chuyển việc. Nếu dùng dự án khác, thay cả quy ước, nguồn dữ liệu, vai trò người dùng và giới hạn của LingoCraft.

**Cách đọc minh chứng.** Các prompt ở đây là mẫu có thể dùng lại. [Nhật ký của nhóm](./prompts-and-reviews.md) ghi các lần áp dụng trước. Các tệp được liên kết bên dưới là hiện vật có thể mở để kiểm tra. Một bản nháp do AI tạo vẫn cần người phụ trách đối chiếu và ra quyết định.

```mermaid
flowchart TD
  PO["PO chọn vấn đề và tiêu chí đo"] --> BA["BA soạn story và tiêu chí nghiệm thu"]
  BA --> DEV["Dev đọc thiết kế và viết mã"]
  BA --> QA["QA chuẩn bị ca thử và dữ liệu"]
  DEV --> RUN["QA thử đúng bản Dev giao"]
  QA --> RUN
  RUN --> CHECK{"Kết quả từng tiêu chí"}
  CHECK -->|Sai khác| DEV
  CHECK -->|Thiếu chứng cứ| MORE["Kiểm tra trên thiết bị hoặc với người học"]
  MORE --> RUN
  CHECK -->|Đủ bằng chứng| REVIEW["Người duyệt quyết định nghiệm thu"]
```

## 1. PO chọn vấn đề có thể kiểm chứng

**Hướng dẫn** gồm [PO Kit](./po-kit.md) và [quy ước sản phẩm](./skill.md). **Đầu vào ví dụ** là [bản tổng hợp 36 sinh viên](../01-discovery/01-market-and-needs.md), [persona](../01-discovery/personas/persona-01-student.md) và [mục tiêu O2](../01-discovery/03-product-vision.md).

```text
Đọc 00-ai-harness/po-kit.md cùng {nguồn khảo sát} và {mục tiêu}.
Nêu ít nhất ba vấn đề của {nhóm người dùng}. Với mỗi vấn đề, dẫn số đếm
và mẫu số nếu nguồn có, ghi giới hạn và cách kiểm tra bằng hành vi thực.
Chọn một vấn đề để thử trước. Giải thích lý do và điều gì sẽ khiến
nhóm đổi ưu tiên. Tách dữ liệu đã có khỏi giả thuyết và mục tiêu.
```

**Đầu ra ví dụ.** [Danh sách cơ hội](../01-discovery/06-opportunity-backlog.md) nêu OP-01 có 25/36 sinh viên phản ánh dễ bỏ dở. Thử quan sát lúc họ trả lời sai và quyết định có học tiếp. Việc họ bỏ dở do thiếu lời giải vẫn là giả thuyết.

**Người duyệt.** PO đối chiếu số đếm với nguồn, chọn nhóm người học thử và chốt cách tính tỷ lệ hoàn thành. Nếu thiếu bằng chứng gốc, ghi rõ phần cần bổ sung. Bàn giao mã cơ hội, hành vi cần thay đổi và điều chưa biết cho BA.

## 2. BA biến giả thuyết thành hành vi kiểm thử được

Đọc [BA Skill](./ba-skill.md), [PRD](../03-requirements/prd.md), [backlog](../03-requirements/product-backlog.md) và [thư viện thành phần](../02-design-system/component-library.md). Ví dụ dùng OP-01, luồng [US-02](../03-requirements/user-stories/us-02-micro-learning-skill-tree.md) và yêu cầu giải thích ở [US-03](../03-requirements/user-stories/us-03-ai-error-explanation.md).

```text
Dùng 00-ai-harness/ba-skill.md để soạn hoặc rà {mã US} từ {mã cơ hội}.
Viết mục tiêu người dùng và AC theo Given, When, Then. Nêu rõ các trường
hợp thành công, không được phép gọi dịch vụ, dịch vụ lỗi và thao tác tiếp.
Chỉ ra tiêu chí đo được, nội dung phải nhờ người duyệt và phần đã hoãn.
Trả một bản bàn giao chung cho Dev và QA. Ghi riêng các đề xuất thay đổi AC.
```

**Đầu ra ví dụ.** US-03 AC-01 yêu cầu bảng phản hồi sau câu sai. Với dữ liệu thử “She ___ to school every day.”, chọn **go** rồi nộp phải thấy **goes** và nút giải thích. QA cần kiểm tra thêm trường hợp chọn **goes** ngay từ đầu để phát hiện nút xuất hiện sai lúc.

**Người duyệt.** BA kiểm tra cách mô tả với [prototype](../02-design-system/prototype-screens.md) và [skill UI/UX](./ui-ux-skill.md). PO xác nhận các phần hoãn. Ở US-03, vẫn kiểm tra mất mạng và học tiếp dù nhóm đã hoãn quảng cáo và mua Pro. Bàn giao cùng phiên bản đặc tả cho Dev và QA.

## 3. Dev triển khai từ điểm người học bắt đầu

Đọc [Implement Skill](./implement-skill.md), story, [luồng làm bài](../mobile/LessonPractice.tsx), [nút giải thích](../mobile/Tutor.tsx), [kết nối trợ giảng](../mobile/tutorClient.ts) và [tiêu chí kiểm thử](../qa/reports/US-03.md).

```text
Đọc 00-ai-harness/implement-skill.md. Triển khai {US và AC} từ {điểm vào}.
Xem thay đổi có sẵn trước khi sửa. Chia việc theo phụ thuộc giao diện,
dịch vụ và dữ liệu. Giữ nguyên các phần ngoài phạm vi. Xử lý thao tác lặp,
trạng thái chờ và mất kết nối. Kiểm tra bằng {lệnh phù hợp}.
Bàn giao bản chạy, thay đổi theo AC, cách tái hiện, kết quả kiểm tra và rủi ro.
```

**Đầu ra ví dụ.** Từ bài trong Supabase, nộp câu sai rồi bấm **Giải thích lỗi sai bằng AI**. Ứng dụng tra lời giải có sẵn. Nếu chưa có thì gửi mã câu hỏi để dịch vụ lấy ngữ cảnh. Khi mạng lỗi, người học vẫn có thể sang câu kế tiếp.

**Người duyệt.** Dev khác đọc thay đổi qua [mẫu pull request](../.github/PULL_REQUEST_TEMPLATE.md), thử từ màn hình bài học và kiểm tra nút khi yêu cầu đang chờ. Ghi góp ý trên PR thật, dẫn bản sửa và kết quả chạy lại. Đính kèm mã commit hoặc mã build để QA tái hiện.

## 4. QA chuẩn bị song song và kiểm tra độc lập

Đọc [QA Skill](../.agents/skills/lingocraft-qa/SKILL.md), [cấu hình agent](../.codex/agents/lingocraft-qa.toml), story và phạm vi đã thống nhất. Có thể giao trực tiếp bằng đường dẫn skill nếu công cụ chưa nạp tên agent.

```text
Dùng .agents/skills/lingocraft-qa/SKILL.md lập kế hoạch cho {mã US}.
Từ mỗi AC, viết mã TC, điều kiện, dữ liệu, thao tác và kỳ vọng trước
khi nhận bản chạy. Khi có {commit hoặc build}, chạy qua giao diện người học.
Ghi môi trường, kết quả thực, loại dịch vụ thật hoặc giả lập và bằng chứng.
Nếu sai khác, ghi mã lỗi và bước tái hiện. Khi có bản sửa, chạy lại đúng
ca lỗi và các ca bị ảnh hưởng. Để phần chưa chạy ở trạng thái chưa kiểm tra.
```

**Đầu ra ví dụ.** [Kịch bản Playwright](../qa/tests/us-03.spec.js) và [báo cáo US-03](../qa/reports/US-03.md) phân biệt TC-01 trả lời đúng, TC-02 có lời giải, TC-03 gọi trợ giảng, TC-04 mạng lỗi và TC-05 cần điện thoại với Gemini thật. Ngày 12/12, bốn ca hành vi trên web đã chạy đạt nhưng QA ghi riêng lỗi **QA-US03-01** về vị trí phản hồi. Đối chiếu phần tái kiểm trong báo cáo khi trình bày phiên bản mới.

**Người duyệt.** QA đối chiếu ảnh và kết quả từng AC. Thành viên có chuyên môn tiếng Anh đọc lời giải thật, kiểm tra vì sao đáp án đúng và lựa chọn kia sai. PO hoặc người được phân công quyết định nghiệm thu dựa trên bằng chứng. [Workflow QA](../.github/workflows/qa.yml) hỗ trợ chạy lại trên PR phù hợp. Kết quả CI chỉ có giá trị khi có liên kết lần chạy.

## Phân biệt trợ giảng trong app và các vai trò phát triển

Trong luồng US-03, người học chủ động yêu cầu giải thích. [Hàm chấm bài](../04-architecture/lesson-practice.sql) xác định đúng sai. [Ứng dụng](../mobile/Tutor.tsx) gọi `explain_my_answer` để lấy lời giải sẵn. Nếu chưa lấy được nội dung, ứng dụng gọi `/explain` với `question_id`. Trong cấu hình mặc định dùng [Supabase Edge Function](../supabase/functions/lingocraft-ai/handler.js), dịch vụ xác thực người dùng và dùng [my_mistake_context](../04-architecture/mistake-context-and-directions.sql) lấy câu hỏi, lựa chọn sai và đáp án của học viên. Gemini được yêu cầu diễn giải bằng tối đa hai câu tiếng Việt. Kiểm tra riêng giới hạn bốn dòng trên màn hình.

Đây là chức năng tạo lời giải theo yêu cầu. Mã ứng dụng điều khiển trình tự gọi dịch vụ. Các skill của PO, BA, Dev và QA hướng dẫn trợ lý trong quá trình xây dựng sản phẩm, còn người học tương tác với AI Tutor trong buổi học.

## Phiếu lưu một lần áp dụng

Chép một dòng cho mỗi lần bàn giao thực tế vào nhật ký hoặc PR. Chỉ lưu đầu vào đã loại thông tin cá nhân và khóa truy cập.

| Ngày và người phụ trách | Vai trò, mã yêu cầu | Nguồn và prompt đã dùng | Kết quả AI đề xuất | Điểm người duyệt giữ hoặc sửa và lý do | Liên kết bản sửa, lần chạy và kết luận |
|---|---|---|---|---|---|
| | | | | | |
