# Báo cáo chạy kiểm thử LingoCraft AI

**Cập nhật ngày 15/12/2026.** Tổng hợp các lần chạy trên Windows có **38/38 ca tự động đạt**. Đợt đầu có 34 ca. Lần mở rộng chạy lại 5 ca giao diện cũ cùng 4 ca mới, nên chỉ cộng 4 vào tổng. Mã mobile dùng cho hai đợt giống nhau. Phần Edge đã chạy lại sau khi sửa lỗi nội dung trống. [Bản cài Android và kiểm tra 22 bài trên Supabase](integration-evidence.md) được báo cáo riêng.

| Bộ kiểm thử | Đạt / đã chạy | Môi trường và dữ liệu |
| --- | ---: | --- |
| [Bài thi và từ vựng](../mobile/tests/) | 10/10 | Node 22.19.0. Kiểm tra ngân hàng 6 đề, chọn câu theo Part, giới hạn thời gian, khôi phục lượt thi và thẻ từ đơn. |
| [Trợ giảng Edge](../supabase/tests/tutor.test.mjs) | 1/1 | Một ca gồm nhiều kiểm tra. Thay thế HTTP tới Supabase và Gemini bằng phản hồi mẫu, gồm phản hồi toàn khoảng trắng. |
| [Dịch vụ trợ giảng Python](../tutor/) | 16/16 | Kiểm thử gói dịch vụ tùy chọn bằng unittest. |
| [Tra cứu Python](../content/test_reference_health.py) | 2/2 | Kiểm tra trạng thái chỉ mục bằng dữ liệu tạm. |
| [Kịch bản US-03](../qa/tests/us-03.spec.js) | 5/5 | Expo Web và Microsoft Edge, dịch vụ giả lập, màn hình 390 × 844 và 320 × 568. Dùng cổng 8198 cho lần chạy cục bộ. |
| [Kịch bản diễn tập bổ sung](../qa/reports/acceptance.md) | 4/4 | Edge, Expo Web, dịch vụ giả lập. Đăng nhập và chọn mục tiêu, làm bài và ôn lại, khôi phục tiến độ, thử lại khi đồng bộ lỗi. |

[Chi tiết 5 ca US-03](../qa/reports/US-03.md) và [dữ liệu Playwright](../qa/reports/evidence/us-03-web.json) lưu trạng thái, thời gian, mã băm nguồn và ảnh. [Nhật ký lỗi](../qa/reports/defect-log.md) có bằng chứng trước và sau sửa. Số lần chạy lại, thao tác quay minh họa và kết quả CI không cộng vào 38 ca. [Kết quả cả 9 ca web](../qa/reports/acceptance/results.json) và [review bổ sung](pr-review-independent.md) lưu phạm vi kiểm tra. Lint theo cấu hình dự án đạt. ESLint quét rộng hơn vẫn phát hiện 6 lỗi và 1 cảnh báo tại 5 tệp có từ trước PR.

## Phép kiểm tra độc lập với bộ mô phỏng

- Kết nối Supabase đã hoạt động. Truy vấn tổng hợp và kết quả nằm trong [đánh giá sản phẩm](../06-showcase/product-value.md).
- Trên dự án hiện có, chức năng `lingocraft-ai` phiên bản 3 có trạng thái `ACTIVE`. Đường dẫn `/functions/v1/lingocraft-ai/health` trả về `configured`. Đây là kiểm tra cấu hình, chưa chứng minh chất lượng phản hồi thật. Mã Edge cục bộ có thêm kiểm tra đầu ra rỗng và chưa được triển khai lại trong đợt này.
- Bản cài Android ngày 04/12 dừng trước màn hình tài khoản. Với bản ngày 15/12, nhóm đã kiểm tra khởi động, chuyển thẻ và gửi biểu mẫu trống trên Android 15 giả lập. Xem [biên bản cùng ba ảnh minh chứng](android.md).
- [TC-05 và UAT](uat.md) vẫn cần điện thoại thật và người học tham gia. Chưa có chữ ký nghiệm thu của PO hay phản hồi người học đủ cơ sở để kết luận chất lượng giảng dạy.

## Chạy lại từ kho mới

Trong PowerShell tại thư mục gốc, dùng Node 22.19.0 trở lên và trình duyệt Edge hoặc Chromium. Các ca tự động sử dụng cấu hình thử riêng.

```powershell
npm ci --prefix mobile
npm ci --prefix qa
npm run lint --prefix mobile
npm run typecheck --prefix mobile
node --experimental-strip-types --test mobile/tests/*.test.mjs
node supabase/prepare-tutor.mjs
node --test supabase/tests/tutor.test.mjs
$env:QA_BROWSER_CHANNEL = 'msedge'
npm test --prefix qa
```

Nếu dùng Chromium của Playwright, bỏ biến môi trường chọn Edge và chạy `npx playwright install chromium` từ thư mục `qa` trước khi thử. [Quy trình CI](../.github/workflows/qa.yml) cài trình duyệt và tạo lại học liệu trên Linux. [PR số 1](https://github.com/Kaioplass2k5/Vault-Myteam/pull/1) chứa thay đổi cần review.

Để chạy thêm 18 ca Python, dùng môi trường Python của dịch vụ có các thư viện theo [requirements](../tutor/requirements.txt). Lần kiểm tra này dùng môi trường cục bộ của tutor.

```powershell
& .\tutor\.venv\Scripts\python.exe -m unittest discover -s tutor -p "test_*.py"
& .\tutor\.venv\Scripts\python.exe -m unittest discover -s content -p "test_*.py"
```

## Quyết định trước khi demo

**Kiểm tra độc lập trên Linux.** [Lần chạy GitHub Actions số 1](https://github.com/Kaioplass2k5/Vault-Myteam/actions/runs/49436314364) trên mã `b8d8e16` và [lần số 2](https://github.com/Kaioplass2k5/Vault-Myteam/actions/runs/49437555913) trên `ae94882` đều thành công. Quy trình cài lại phụ thuộc, chạy kiểm tra kiểu, lint, các ca Node và giao diện trên Chromium. Hai gói Python chỉ chạy cục bộ trong đợt này.

Có thể trình diễn luồng US-03 trên web với dữ liệu thử và công bố đúng phạm vi. Khi trình diễn trực tiếp cần kiểm tra quyền mở bằng tài khoản của thành viên, chọn bài đồng bộ chưa có lời giải và đối chiếu câu trả lời thật với tiêu chí AC-02. Chỉ xác nhận một nền tảng sau khi đã thử đúng bản đó.
