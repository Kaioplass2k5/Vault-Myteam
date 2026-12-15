# Review độc lập cho PR số 1 của LingoCraft AI

**Ngày 15/12/2026. Người rà soát là tác nhân AI độc lập.** Báo cáo ghi nhận một phát hiện về dữ liệu trả về từ trợ giảng và kết quả kiểm tra lại sau khi người triển khai sửa mã. Quyết định phê duyệt trên GitHub thuộc về người có quyền trong nhóm.

| Phạm vi | Mốc kiểm tra |
| --- | --- |
| [PR số 1](https://github.com/Kaioplass2k5/Vault-Myteam/pull/1) | Đối chiếu [mã gốc `63d8795`](https://github.com/Kaioplass2k5/Vault-Myteam/commit/63d8795527f662e6e80208a6988dfeb74904bf48) với [mã trên nhánh `f9cf6c7`](https://github.com/Kaioplass2k5/Vault-Myteam/commit/f9cf6c72072bfdb957747784ae2c590ffbce3be0). |
| Kiểm tra lại sau khi sửa | Mã đối tượng Git của [ai.js](../supabase/functions/lingocraft-ai/ai.js) là `bdaf9b344a2678cf4afe08f901fc298f3056689b`, của [tutor.test.mjs](../supabase/tests/tutor.test.mjs) là `865f20da64abe1ba46e41ffd22d71359af40d2ae`. Hai tệp này được kiểm tra trong thư mục làm việc, sau mốc `f9cf6c7`. |
| Môi trường | Windows, PowerShell, Node 22.19.0. Kiểm tra bằng dữ liệu tổng hợp trong bộ nhớ, không tạo tài khoản, không gửi bản ghi âm và không ghi vào cơ sở dữ liệu của nhóm. |

## Phát hiện và xử lý

### PR1-01 · Lượt hội thoại tiếp theo có thể bị chặn · Đã sửa trong mã cục bộ

**Tác động** ở mức trung bình. [Hàm tạo nội dung](../supabase/functions/lingocraft-ai/ai.js) ban đầu kiểm tra kiểu chuỗi nhưng vẫn chấp nhận văn bản chỉ chứa khoảng trắng. Khi [màn hình hội thoại](../mobile/Roleplay.tsx) lưu kết quả đó, phần `partner` của lượt kế tiếp bị trống. [Trình xử lý](../supabase/functions/lingocraft-ai/handler.js) từ chối lượt tiếp theo với HTTP 422. Người học không thể tiếp tục đoạn hội thoại này theo cách thông thường.

**Cách tái hiện** dùng một lượt gọi đồ uống hợp lệ và thay phản hồi của mô hình bằng đối tượng có `reply` là hai khoảng trắng, các trường còn lại đúng kiểu. Dùng chính giá trị `reply` cho `partner` ở lượt tiếp theo. Lặp lại phép thử với trường văn bản bắt buộc ở các chức năng khác.

| Phép thử với phản hồi mô phỏng | Trước sửa | Sau sửa |
| --- | --- | --- |
| `dialogue/turn` có `reply` trống | 200, sau đó 422 khi gửi lượt tiếp theo | 502 ngay ở lượt lỗi. App có thể báo lỗi và cho gửi lại trước khi lưu câu trống. |
| `grammar/hint` có `text` trống | 200 | 502 |
| `grammar/writing` có `feedback` trống | 200 | 502 |
| `dictionary/context` có `meaning` trống | 200 | 502 |
| `explain` có `text` trống | 502 | 502 |
| `dialogue/transcribe` gặp im lặng | Cho phép chuỗi trống | 200 với `text` là chuỗi rỗng. Người học có thể thu lại. |

Đã gửi phát hiện cho người triển khai. Bản sửa loại bỏ khoảng trắng hai đầu và từ chối trường văn bản bắt buộc bị rỗng, ngoại trừ văn bản chép lời khi có âm thanh. AI rà soát đã gọi lại `serveTutor` bằng phản hồi giả lập độc lập và chạy [ca hồi quy của dự án](../supabase/tests/tutor.test.mjs). Dữ liệu có `partner` trống do bên gọi chủ động gửi vẫn bị từ chối đúng với HTTP 422. Cần kiểm tra lại sau khi triển khai Edge Function nếu dùng dịch vụ trực tuyến.

### PR1-02 · Phạm vi lint của CI · Kiến nghị theo dõi

[Lệnh lint trong CI](../.github/workflows/qa.yml) và kiểm tra ESLint riêng trên 11 tệp mã mobile thay đổi đều đạt. Khi chạy `eslint . --no-cache` tại `mobile`, phạm vi mở rộng có 6 lỗi và 1 cảnh báo. Đã đối chiếu cả 5 tệp bên dưới với mã gốc, chúng giữ nguyên tại mốc `f9cf6c7`.

| Vị trí tại mốc rà soát | Kết quả |
| --- | --- |
| [ChapterEditor.tsx](../mobile/ChapterEditor.tsx) dòng 50 và [useToeicSession.ts](../mobile/toeic/useToeicSession.ts) dòng 33 | 2 lỗi `react-hooks/set-state-in-effect` |
| [LearningShell.tsx](../mobile/LearningShell.tsx) dòng 36 | 3 lỗi `react-hooks/refs` |
| [ToeicPartPage.tsx](../mobile/toeic/ToeicPartPage.tsx) dòng 95 | 1 lỗi `react-hooks/preserve-manual-memoization` |
| [libraryContent.ts](../mobile/libraryContent.ts) dòng 4 | 1 cảnh báo `import/first` |

Đề nghị theo dõi riêng các tệp này, sửa từng nhóm và chạy lại luồng tương ứng trước khi mở rộng phạm vi lint trong CI. Không suy ra rằng tất cả mã mobile đều đã qua kiểm tra chỉ từ kết quả CI.

## Kiểm tra tích hợp và bằng chứng QA

- **Giải thích lỗi sai.** Đối chiếu [mã ứng dụng](../mobile/Tutor.tsx), [cách gửi phiên](../mobile/tutorClient.ts), [Edge Function](../supabase/functions/lingocraft-ai/handler.js) và [hàm lấy ngữ cảnh](../04-architecture/mistake-context-and-directions.sql). Ứng dụng gửi mã câu hỏi. Hàm SQL lọc theo người đăng nhập và lượt trả lời sai. Phần SQL được đọc tĩnh trong lượt review này.
- **Kết quả trên web.** Đã tính lại SHA-256 cho sáu tệp mã liên quan sau khi chuẩn hóa ký tự xuống dòng về LF. Cả sáu kết quả khớp [hồ sơ Playwright US-03](../qa/reports/evidence/us-03-web.json). Báo cáo gốc ghi 5/5 ca đạt với dịch vụ mô phỏng. Lượt review này kiểm tra tính khớp của hồ sơ, không chạy lại trình duyệt.
- **Ba lộ trình mở rộng.** Đối chiếu thứ tự, tên bài, mã bài trong SQL, số lượng, câu hỏi và lựa chọn giữa [danh mục mobile](../mobile/trackExpansion.json), [dữ liệu nguồn](../content/tracks/), [SQL bổ sung](../04-architecture/track-expansion-1.sql) và kết quả `track/practice`. Có 36 bài, 216 câu. Gửi lần lượt từng phương án tới `track/check` trong bộ nhớ. Cả **648/648** lần chấm khớp với đáp án nguồn. Phép thử này xác nhận tính nhất quán. Đánh giá tính đúng đắn về ngôn ngữ cần người có chuyên môn.
- **Kiểm tra riêng.** TypeScript đạt, 10/10 ca Node cho bài thi và từ vựng đạt, 1/1 ca Node tổng hợp cho Edge Function đạt. Các phép đối chiếu bổ sung và lần chạy lại không được cộng vào [34 ca tự động đã báo cáo](test-execution.md).

## Cách chạy lại

Mở PowerShell từ thư mục gốc với Node 22.19.0 và các gói mobile đã cài. Tạo danh mục cục bộ trước khi chạy nếu dùng bản sao mới.

```powershell
node supabase/prepare-tutor.mjs
node --test supabase/tests/tutor.test.mjs
node --experimental-strip-types --test mobile/tests/*.test.mjs
npm run typecheck --prefix mobile
npm run lint --prefix mobile -- --no-cache
git diff --check origin/main...f9cf6c7
git hash-object supabase/functions/lingocraft-ai/ai.js
git hash-object supabase/tests/tutor.test.mjs
Push-Location mobile
$changed = git diff --name-only --relative origin/main...f9cf6c7 -- '*.ts' '*.tsx' '*.js' '*.cjs'
& .\node_modules\.bin\eslint.cmd --no-cache @changed
& .\node_modules\.bin\eslint.cmd . --no-cache
Pop-Location
```

Để đối chiếu riêng mã băm và chấm mọi phương án, chạy đoạn sau ở gốc kho. Đoạn này thay toàn bộ `fetch` trong tiến trình Node bằng phản hồi xác thực thử.

```powershell
@'
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {serveTutor} from './supabase/functions/lingocraft-ai/handler.js';
const read=f=>JSON.parse(readFileSync(f,'utf8'));
const qa=read('qa/reports/evidence/us-03-web.json');
for(const [file,hash] of Object.entries(qa.sha256Utf8Lf)){
  const text=readFileSync(file,'utf8').replaceAll('\r\n','\n');
  assert.equal(createHash('sha256').update(text).digest('hex'),hash,file);
}
const sql=readFileSync('04-architecture/track-expansion-1.sql','utf8');
const seed=JSON.parse(sql.split('$curriculum$')[1]);
const index=read('mobile/trackExpansion.json');
const vars={SUPABASE_URL:'https://qa.invalid',SUPABASE_ANON_KEY:'qa',SUPABASE_SERVICE_ROLE_KEY:'qa'};
globalThis.Deno={env:{get:k=>vars[k]}};
globalThis.fetch=async url=>{
  assert.equal(url,'https://qa.invalid/auth/v1/user');
  return Response.json({id:'qa'});
};
async function request(path,body){
  const response=await serveTutor(new Request('https://qa.invalid/lingocraft-ai/track/'+path,{
    method:'POST',headers:{Authorization:'Bearer qa'},body:JSON.stringify(body)
  }));
  assert.equal(response.status,200);
  return response.json();
}
let lessons=0,questions=0,checks=0;
for(const [track,chapters] of Object.entries(index)){
  const source=read('content/tracks/'+track+'.json').flatMap(c=>c.lessons);
  const app=chapters.flatMap(c=>c.lessons);
  assert.equal(app.length,source.length);
  for(const [i,row] of app.entries()){
    const lesson=i+1, expected=source[i].questions;
    const stored=seed.find(s=>s.track===track&&s.ordinal===lesson);
    assert.equal(row.id,stored.id);
    assert.equal(row.title,stored.title);
    assert.equal(row.title,source[i].title);
    assert.equal(row.total,expected.length);
    const data=await request('practice',{track,lesson});
    assert.deepEqual(data.questions,expected.map(({prompt,options})=>({prompt,options})));
    lessons++;
    for(const [j,q] of expected.entries()){
      assert(q.options.includes(q.answer));
      assert.equal(new Set(q.options).size,q.options.length);
      questions++;
      for(const choice of q.options){
        const result=await request('check',{track,lesson,position:j+1,choice});
        assert.deepEqual(result,{answer:q.answer,correct:choice===q.answer});
        checks++;
      }
    }
  }
}
console.log({files:Object.keys(qa.sha256Utf8Lf).length,lessons,questions,checks});
'@ | node --input-type=module
```

## Kết luận dành cho nhóm

Đã xác nhận bản sửa PR1-01 ở cấp trình xử lý và đối chiếu được các bằng chứng kỹ thuật trên. Nhóm cần xem [bản thay đổi](https://github.com/Kaioplass2k5/Vault-Myteam/pull/1/files) trước khi quyết định gộp, đồng thời theo dõi PR1-02. Phần phát hành còn cần [kiểm tra Gemini và nghiệm thu với người học](uat.md) trên thiết bị thật. Báo cáo này không xác nhận có thành viên đã bấm duyệt PR hoặc có người học tham gia UAT.
