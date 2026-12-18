# Kiểm chứng vấn đề của người học

**Tuần 1 · Mục 04 · Đối chiếu ngày 15/12/2026**

Trong báo cáo khảo sát của nhóm, **25/36 sinh viên** cho biết họ dễ chán, thiếu động lực hoặc bỏ dở. Con số này đủ để ưu tiên quan sát xem sinh viên gặp khó khăn ở bước nào trong một bài ngắn. Câu hỏi còn mở là **sau một đáp án sai, điều gì giúp người học làm tiếp?**

## Dữ liệu đến từ đâu?

| Mốc trong kho | Tài liệu | Kết quả đối chiếu |
| --- | --- | --- |
| 14/11 | [Hồ sơ nghiên cứu của PO, dòng 31–40](https://github.com/Kaioplass2k5/Vault-Myteam/blob/cf53073f049aebb678043e3118cc4c86a06b250c/product_owner_research_discovery_agent_skill.md#L31-L40) | Bản tổng hợp sớm nhất tìm thấy trong lịch sử Git có đủ bốn số đếm. Nguồn ghi Google Forms, mẫu gồm 36 sinh viên. |
| 18/11 | [Phân tích thị trường và nhu cầu, mục 1.1](https://github.com/Kaioplass2k5/Vault-Myteam/blob/ac11d2d23d2f3a4c869c6299c57bbde5fb74865a/01-discovery/01-market-and-needs.md#L7-L25) | Cả bốn số đếm và tỷ lệ trùng bản ngày 14/11. |
| 15/12 | [Báo cáo trong kho](01-market-and-needs.md) và [danh sách cơ hội](06-opportunity-backlog.md) | Báo cáo giữ nguyên nội dung bản ngày 18/11. Mỗi vấn đề đã có mã ưu tiên và cách kiểm tra riêng. |

Các mốc trên là ngày ghi tài liệu vào Git. Cả ba dòng cùng dẫn về **một khảo sát**. Chưa có phiếu phản hồi ẩn danh, nguyên văn câu hỏi, ngày thu thập, cách chọn mẫu hay số phiếu bỏ trống để kiểm tra độc lập từng phản hồi.

Trong [buổi báo cáo ngày 14/11/2026](../06-showcase/meeting-notes.md), đại diện nhóm cho biết AI hỗ trợ tạo một phần nội dung khi chưa có đủ thông tin đối chiếu bên ngoài. Nhóm chưa xác định rõ những con số nào thuộc phần đó. Vì vậy, khi báo cáo, hãy ghi “theo bản tổng hợp của nhóm” và nêu rõ mức độ đã kiểm tra. Việc số liệu khớp qua các bản Git chỉ xác nhận tính nhất quán của tài liệu.

## Tính lại bốn tỷ lệ

Lấy số người báo gặp từng khó khăn, chia cho 36 rồi nhân 100. Làm tròn đến một chữ số sau dấu phẩy.

| Mã | Khó khăn do sinh viên tự báo cáo | Số người | Tỷ lệ trong hồ sơ | Tính lại |
| --- | --- | ---: | ---: | ---: |
| OP-01 | Dễ chán, thiếu động lực, dễ bỏ dở | 25 | 69,4% | 69,4% |
| OP-02 | Mau quên từ vựng | 24 | 66,7% | 66,7% |
| OP-03 | Sợ nói hoặc phát âm sai | 23 | 63,9% | 63,9% |
| OP-04 | Thiếu môi trường thực hành giao tiếp | 23 | 63,9% | 63,9% |

**Cả bốn phép tính đều khớp.** Một người có thể gặp nhiều khó khăn. Tổng 95 lượt ghi nhận không cho biết có bao nhiêu người đồng thời gặp hai vấn đề. OP-01 hơn OP-02 đúng một người. Lý do thử OP-01 trước là có thể quan sát trọn một bài học trong một buổi. Đo trí nhớ cần thêm một lần kiểm tra sau đó.

### Ba lưu ý khi thuyết trình

- **Tỷ lệ bỏ ứng dụng cũ** được báo cáo là 50,0% toàn mẫu và 66,7% trong nhóm từng dùng ứng dụng có Streak hoặc XP. Đó là hai mẫu số khác nhau. Tỷ lệ 66,7% của OP-02 lại nói về 24 sinh viên mau quên từ.
- **Sở thích bài học ngắn** được báo cáo là 59,3%. Nếu dùng 36 làm mẫu số thì 21/36 bằng 58,3%, còn 22/36 bằng 61,1%. Cần biết số người thực sự trả lời câu hỏi này trước khi quy đổi thành số sinh viên.
- **Phạm vi mẫu** chỉ gồm sinh viên. [Chân dung người đi làm](personas/persona-02-working-pro.md) vẫn cần khảo sát riêng. Chưa có dữ liệu để quy việc bỏ học cho một nguyên nhân cụ thể như thiếu lời giải hay hết tim.

## Đối chiếu với hành vi trong LingoCraft

Theo [kết quả tổng hợp ngày 15/12](../06-showcase/product-value.md) và [truy vấn dùng để đếm](../06-showcase/learning-metrics.sql), bốn tài khoản đã trả lời 14 câu, trong đó có ba câu sai. Có bảy cặp tài khoản và bài học đã trả lời ít nhất một câu. Một cặp đã có kết quả hoàn thành, tương ứng **1/7 = 14,3%**.

Sáu cặp còn lại có thể đang học dở. Dữ liệu có thể bao gồm tài khoản thử và chưa cho biết ai đọc lời giải hay bỏ bài ngay sau khi sai. Không thể ghép bốn tài khoản này với 36 sinh viên khảo sát. Vì vậy, kết quả hiện tại giúp chọn bước cần quan sát, chưa đủ để khẳng định hiệu quả của AI.

**Quyết định cho lần thử tiếp theo.** Dùng [US-02 và US-03](../03-requirements/mvp-traceability.md) cùng [nhiệm vụ U1–U5](../05-verify-release/uat.md). Ghi riêng người không vào được ứng dụng, người bắt đầu bài và người gặp câu sai. Nếu bị chặn trước bài học, ưu tiên sửa đường vào. Nếu người học đọc lời giải nhưng vẫn sai câu mới cùng quy tắc, kiểm tra cách giải thích và ví dụ. Người trả lời đúng ngay từ đầu vẫn được tính khi đo hoàn thành bài.

## Cách tái kiểm tra

Đã chạy đoạn PowerShell dưới đây từ thư mục gốc của kho có lịch sử Git đầy đủ. Cả ba phiên bản trả về cùng dãy số `25, 24, 23, 23`. Đoạn kiểm tra đối chiếu các số đã công bố, không tạo dữ liệu người trả lời.

```powershell
$sources = @(
  'cf53073:product_owner_research_discovery_agent_skill.md'
  'ac11d2d:01-discovery/01-market-and-needs.md'
  'HEAD:01-discovery/01-market-and-needs.md'
)
foreach ($source in $sources) {
  $rows = @(git show $source | Select-String '^\s*[1-4]\..*?(\d+),(\d)%.*?(\d+)/36')
  if ($rows.Count -ne 4) { throw $source }
  $counts = foreach ($row in $rows) {
    $g = $row.Matches[0].Groups
    $tenth = 10 * [int]$g[1].Value + [int]$g[2].Value
    $n = [int]$g[3].Value
    if ([math]::Round(1000 * $n / 36) -ne $tenth) { throw $source }
    $n
  }
  if (($counts -join ',') -ne '25,24,23,23') { throw $source }
  Write-Output "$source OK ($($counts -join ', '))"
}
```
