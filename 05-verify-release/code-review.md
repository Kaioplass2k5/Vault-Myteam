# Rà soát mã trước khi mở pull request

Ngày 15/12/2026. Đây là lần **review độc lập bằng AI** trên các thay đổi cục bộ so với `63d8795`. Người rà soát chỉ đọc mã, thử một số hàm và gửi phát hiện cho người triển khai. Chưa có đồng đội phê duyệt trên GitHub.

**Phạm vi** gồm [bảng phản hồi](../mobile/FeedbackBottomSheet.tsx), [luồng làm bài](../mobile/LessonPractice.tsx), [lời giải](../mobile/Tutor.tsx), [kiểm thử US-03](../qa/tests/us-03.spec.js), [cấu hình Playwright](../qa/playwright.config.js), [kết nối trợ giảng](../mobile/tutorClient.ts), [hàm xử lý trên Supabase](../supabase/functions/lingocraft-ai/handler.js), [giao tiếp với mô hình](../supabase/functions/lingocraft-ai/ai.js) và [tra cứu công khai](../mobile/publicReference.ts). Phần học liệu tự sinh nằm ngoài phạm vi đọc nội dung.

## Phát hiện và cách xác minh

| Mã và mức | Phát hiện khi nhận mã | Thay đổi đề nghị và điều kiện kiểm tra lại |
|---|---|---|
| CR-01 · Trung bình | Khi bấm đóng, Modal gỡ nội dung khỏi cây giao diện. Ở bản đầu, thành phần Explain giữ cả lời giải và trạng thái chờ bên trong Modal. Mở lại có thể mất nội dung hoặc cho bấm yêu cầu lần hai khi lần đầu chưa xong. TC-06 lúc đó chỉ đóng trước khi bấm giải thích. | Giữ trạng thái bên ngoài Modal, tách theo mã câu hỏi. Đóng rồi mở lại cả lúc đang chờ và sau khi đã có kết quả. Phải thấy đúng lời giải, chỉ một yêu cầu và không hiện lời giải cũ ở câu kế. |
| CR-02 · Trung bình | Playwright đặt địa chỉ trợ giảng riêng trùng đường dẫn mặc định. Vì vậy TC-03 đi qua nhánh cấu hình riêng, bỏ qua đoạn tự ghép URL từ Supabase và gắn khóa công khai của ứng dụng. | Để trống biến ghi đè trong ca kiểm tra mặc định. Xác nhận đúng đường dẫn, mã câu hỏi, thông tin phiên và khóa công khai bằng dữ liệu mô phỏng. Không in giá trị khóa hoặc token ra báo cáo. |
| CR-03 · Thấp | Với phản hồi giả lập có trường text chỉ chứa dấu cách, hàm generate nhận đúng kiểu chuỗi nhưng người học có thể không thấy lời giải hay thông báo lỗi. Luồng đầu cũng chấp nhận chuỗi trống từ lời giải có sẵn. | Bỏ qua lời giải sẵn nếu chỉ có khoảng trắng. Khi dịch vụ giải thích trả chuỗi trống, hiện thông báo cho phép thử lại hoặc tiếp tục. Áp dụng riêng cho tính năng giải thích vì bản chép lời có thể rỗng khi người học im lặng. |

## Kết quả đọc lại mã sau sửa

| Mã | Quan sát trên bản sửa ngày 15/12 | Ca kiểm tra liên quan |
|---|---|---|
| CR-01 | Đã chuyển trạng thái sang `useExplanation(qid)` ở cấp FeedbackBottomSheet. Phần hiển thị bên trong Modal nhận lại trạng thái từ cha. Khóa theo câu ngăn lời giải cũ đi sang câu mới. | TC-06 đóng và mở lại trước khi gọi, trong thời gian chờ và sau khi có lời giải. Kiểm tra chỉ gọi một lần và không còn lời giải khi đổi câu. |
| CR-02 | Đã bỏ giá trị ghi đè trong cấu hình QA. Ca kiểm tra so sánh hai tiêu đề HTTP với giá trị của phiên thử và xác nhận mã câu hỏi. | TC-03 đi qua đường dẫn mặc định. Phép thử Node riêng bên dưới đối chiếu cả hai cấu hình. |
| CR-03 | Đã xử lý ở ứng dụng. Hook bỏ chuỗi trống sau khi loại khoảng trắng ở hai nguồn. Tải lời giải mới nếu cache trống, hiển thị lỗi nếu phản hồi mới vẫn trống. | TC-03 dùng cache có dấu cách. TC-04 dùng phản hồi trống, cho phép thử lại rồi tiếp tục khi mất mạng. |

Đã đối chiếu ba ảnh của QA trên khung nhìn 320 × 568. [Trước khi sửa](../qa/reports/evidence/reopen-before-fix.png), nút cho phép bấm lại trong lúc chờ. Sau khi sửa, mở lại bảng vẫn thấy [nút bị khóa trong lúc chờ](../qa/reports/evidence/reopened-pending.png) hoặc [lời giải đã nhận](../qa/reports/evidence/reopened.png) tùy thời điểm.

**Kết luận rà soát**. Ba phát hiện đã được xử lý ở phạm vi Expo Web dùng dữ liệu mô phỏng. [Bản trích kết quả Playwright của QA](../qa/reports/evidence/us-03-web.json) ghi nhận 5/5 ca đạt. Người review đã tính lại SHA-256 của sáu tệp mã nguồn và kiểm thử sau khi chuẩn hóa ký tự xuống dòng về LF. Cả sáu khớp với bản trích. Xem [báo cáo QA](../qa/reports/US-03.md) và [nhật ký lỗi](../qa/reports/defect-log.md) để kiểm tra từng ca. Chất lượng lời giải Gemini trên thiết bị thật còn chờ TC-05.

## Ngữ cảnh người học và bản cài mới

- Mỗi câu trong [LessonPractice](../mobile/LessonPractice.tsx) dùng khóa theo `question.id`. Luồng luyện lại có chấm cục bộ riêng. Nhánh gửi yêu cầu giải thích trong bài học mới chỉ gửi mã câu, còn [my_mistake_context](../04-architecture/mistake-context-and-directions.sql) dùng phiên của người học, mã câu và điều kiện đã trả lời sai. [TC-05](../qa/reports/US-03.md) vẫn cần đối chiếu nội dung thật trên điện thoại.
- [Bộ thử dịch vụ](../supabase/tests/tutor.test.mjs) và hàm xử lý cần tệp học liệu sinh ra từ [prepare-tutor.mjs](../supabase/prepare-tutor.mjs). Git bỏ qua tệp được sinh. Khi kiểm tra trên bản tải mới, chạy hai lệnh dưới đây theo thứ tự từ thư mục gốc. [Hướng dẫn triển khai](../mobile/README.md) cũng yêu cầu sinh học liệu trước khi triển khai Edge Function.

```powershell
node supabase/prepare-tutor.mjs
node --test supabase/tests/tutor.test.mjs
```

- Đã kiểm tra danh sách tệp nguồn học liệu bằng `git ls-files` và quy tắc bỏ qua bằng `git check-ignore -v supabase/functions/lingocraft-ai/catalog.json`. Các tệp đầu vào của trình tạo đang được theo dõi. Khi mở PR, kiểm tra có [script EAS](../mobile/scripts/check-build-env.cjs), [cấu hình EAS](../mobile/eas.json), mã ứng dụng mới, migration và mã hàm Supabase trong danh sách thay đổi. Việc rà soát tệp không xác nhận bản cài EAS trên thiết bị.

## Các phép thử do người rà soát thực hiện

| Phép thử | Quan sát |
|---|---|
| Đọc mã Modal của React Native và React Native Web đã cài, đối chiếu với trạng thái thành phần | Android trả về null khi ẩn. Trên web, nội dung bị gỡ khi hiệu ứng đóng kết thúc. Đây là căn cứ của CR-01. |
| Dùng Node, thay fetch trong tiến trình thử bằng phản hồi mô phỏng có text toàn dấu cách | Hàm generate chấp nhận chuỗi này ở lần rà soát đầu. Không gọi Gemini thật. |
| Chạy `tutorClient.ts` bằng Node 22 với phiên và fetch giả lập trong bộ nhớ. Kiểm tra địa chỉ tự suy ra và địa chỉ do nhóm tự cấu hình. | Hai nhánh đạt. Cả hai dùng POST, đúng mã câu và thông tin phiên giả lập. Chỉ nhánh Supabase mặc định đính kèm khóa công khai. |
| Chạy publicReference bằng Node với tham số `word`, từ `cafe` | Nhận 3 định nghĩa. Dòng đầu có phiên âm, danh từ và tên giấy phép. |
| Chạy publicReference với tham số `sentence`, từ `coffee`, rồi truyền giá trị next cho lượt kế | Hai trang có 12 câu mỗi trang, mã câu đầu khác nhau. |

Dữ liệu từ điển có thể thay đổi. Để thử lại, chạy từ thư mục gốc với Node 22.19 hoặc mới hơn. Đoạn này chỉ dùng hai từ mẫu công khai.

```powershell
@'
import {publicReference} from './mobile/publicReference.ts'
const lookup = (kind, term, after = 0) =>
  publicReference(kind, term, after, AbortSignal.timeout(5000))
const words = await lookup('word', 'cafe')
const page1 = await lookup('sentence', 'coffee')
console.log(words.results.length, words.results[0]?.pos, words.results[0]?.ipa)
if (page1.next) {
  const page2 = await lookup('sentence', 'coffee', page1.next)
  console.log(page1.results.length, page2.results.length,
    page1.results[0]?.id !== page2.results[0]?.id)
}
'@ | node --experimental-strip-types --input-type=module
```

## Việc cần người trong nhóm xác nhận

[PR số 1](https://github.com/Kaioplass2k5/Vault-Myteam/pull/1) có [kết quả CI thành công](https://github.com/Kaioplass2k5/Vault-Myteam/actions/runs/49436314364) trên mã `b8d8e16`. Bản này có thêm kiểm tra phản hồi trắng trong Edge Function. Nhóm cũng đã sửa lỗi trùng mã khi chuyển câu và thêm kiểm tra sau 500 ms, xem [QA-US03-03](../qa/reports/defect-log.md). Đề nghị một thành viên khác người triển khai xem dưới mục Files changed, để lại nhận xét cụ thể và ghi kết quả review thực tế. Chưa có bằng chứng duyệt PR của thành viên tại thời điểm rà soát.
