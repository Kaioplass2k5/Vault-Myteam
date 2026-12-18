# Diễn tập nghiệm thu bằng dữ liệu mô phỏng

**Ngày 15/12/2026, cả 4 kịch bản mới đều đạt trên Expo Web.** Trình duyệt đã thực hiện các thao tác trên ứng dụng LingoCraft. Playwright cung cấp tài khoản, câu hỏi, kết quả chấm và lời giải giả lập. Số người học tham gia đợt chạy này là **0**. Nhóm vẫn cần [thử với người học và ghi nhận quyết định nghiệm thu](../../05-verify-release/uat.md).

## Kết quả quan sát

| Ca kiểm tra | Nhiệm vụ liên quan | Kết quả trên giao diện và yêu cầu gửi đi |
| --- | --- | --- |
| SIM-01 | U1 · Đăng nhập và chọn mục tiêu | Khi email có dấu chấm ngay trước @ và mật khẩu trống, ứng dụng báo cả hai lỗi và chưa gửi yêu cầu đăng nhập. Sau khi sửa, kịch bản chọn lộ trình công sở và lưu. Tải lại trang vẫn thấy lộ trình đã chọn. Chỉ có một lần đăng nhập. |
| SIM-02 | U2, U3, U4, U5 · Làm bài và ôn lỗi | Kịch bản chọn sai câu đầu, mở lời giải đã lưu rồi chọn đúng câu tương tự. Kết quả lần đầu là [50% và 10 XP](acceptance/mistakes.png). Sau khi luyện lại, ứng dụng hiển thị [đúng 2/2 và chỉ rõ câu đã sửa](acceptance/replay.png). Tổng cộng có hai lần gửi đáp án để chấm trong lượt đầu. Lượt luyện lại không gửi thêm lần nào. |
| SIM-03 | U5 · Khôi phục tiến độ | Sau khi trả lời đúng câu 1 rồi tải lại trang, ứng dụng hiển thị [10 XP và nút Học tiếp từ câu 2](acceptance/resume.png). Hoàn thành câu 2 được 100% và 20 XP. Tải lại lần nữa vẫn thấy một bài hoàn thành và 20 XP. Mỗi câu được gửi chấm đúng một lần. |
| SIM-04 | U2 · Hoàn thành bài khi đồng bộ gặp lỗi | Dịch vụ thử trả lỗi HTTP 400 ở lần nộp đầu. Ứng dụng báo lỗi, giữ nguyên câu 1 và cho bấm lại. Sau lần thử lại, kịch bản hoàn thành [bài 5 câu với 100% và 50 XP](acceptance/completed.png). Danh sách ôn lỗi trống. |

**Cách đọc kết quả SIM-02.** Tình huống dùng đúng cặp câu đã nêu trong [phiếu quan sát U3–U4](../../05-verify-release/uat.md). Câu đầu là “She ___ to school every day.” với lựa chọn sai “go”. Sau khi đọc lời giải mẫu, kịch bản chọn “plays” cho “My brother ___ football on Sundays.” Vì thao tác và đáp án đã được lập trình, kết quả không cho biết người học có hiểu quy tắc hay không.

## Phạm vi minh chứng

- **Đã kiểm tra** thao tác trên giao diện web, thông báo lỗi, dữ liệu ứng dụng gửi khi chấm bài, hiển thị điểm, tải lại trong cùng trình duyệt và ôn lỗi. Dữ liệu mô phỏng tồn tại trong tiến trình kiểm thử giữa các lần tải trang. Mỗi ca bắt đầu với trạng thái riêng.
- **Cần kiểm tra riêng** đăng nhập trên dịch vụ thật, lưu dữ liệu lâu dài, đồng bộ giữa hai thiết bị, quyền truy cập, phát sinh lời giải Gemini và chất lượng lời giải trên điện thoại. Xem [TC-05](../../05-verify-release/uat.md).
- **Chỉ người học mới trả lời được** họ có cần hỗ trợ để hoàn thành bài, giải thích được quy tắc theo cách riêng hay không và mức hài lòng U6. Không nhập điểm từ bốn kịch bản này vào phiếu người học hoặc chỉ số sản phẩm.

## Tái hiện đợt chạy

Mã ứng dụng [f9cf6c7](https://github.com/Kaioplass2k5/Vault-Myteam/commit/f9cf6c72072bfdb957747784ae2c590ffbce3be0) cùng [bốn ca bổ sung](../tests/acceptance.spec.js). Môi trường Windows, Node 22.19.0, Playwright 1.66.0, Microsoft Edge 159.0.4402.55. Bốn ca mới dùng khung nhìn 390 × 844. [Cấu hình Playwright](../playwright.config.js) mở Expo Web trên cổng 8197 và dùng miền `qa.invalid` cho dịch vụ mô phỏng.

Ảnh ở trên được chụp ở lần chạy bốn ca đầu tiên. Lần chạy lại bổ sung kiểm tra 10 XP và 20 XP sau khi tải trang, đồng thời chạy cả [năm ca US-03](US-03.md). [Kết quả trích từ báo cáo Playwright](acceptance/results.json) ghi nhận **9/9 ca web đạt** trong khoảng 28,3 giây, không bỏ qua ca nào. Thời gian này là thời gian chạy kiểm thử tự động. Khi tổng hợp cùng báo cáo trước, chỉ cộng thêm bốn ca mới.

Trong PowerShell tại thư mục gốc kho mã, sau khi đã cài phụ thuộc của `mobile` và `qa` theo [hướng dẫn kiểm thử](../../05-verify-release/test-execution.md), chạy riêng bốn ca mới bằng các lệnh sau.

```powershell
$env:QA_BROWSER_CHANNEL = 'msedge'
npm test --prefix qa -- acceptance.spec.js
```

Để tái hiện cả chín ca và xuất báo cáo Playwright đầy đủ vào thư mục tạm, dùng cùng môi trường rồi chạy tiếp.

```powershell
$env:PLAYWRIGHT_JSON_OUTPUT_FILE = Join-Path $env:TEMP 'lc-playwright-acceptance-15dec.json'
npm test --prefix qa -- --reporter=list,json
```

Biến `QA_CAPTURE_EVIDENCE=1` cho phép ghi lại ảnh khi chạy riêng bốn ca. Nếu chỉ muốn kiểm tra lại mà vẫn giữ ảnh của lần trước, để trống biến này.
