# Điều phối từ yêu cầu đến bản chạy

| Giai đoạn | Prompt có thể dùng | Đầu ra cần rà |
|---|---|---|
| Discovery | “Người ôn TOEIC gặp khó ở bước nào khi quay lại bài dở? Chỉ ra dữ kiện và câu hỏi còn mở.” | Vấn đề có người dùng, tình huống và nguồn. [Skill PO](skill.md) |
| Thiết kế | “Mô tả màn hình Part 7 trên điện thoại, gồm vị trí đoạn đọc, câu hỏi, phiếu trả lời và hành động nộp.” | Có trạng thái chọn, điều hướng và màn hình hẹp. [Skill UI/UX](ui-ux-skill.md) |
| Yêu cầu | “Viết tiêu chí để đổi giữa hai đề mà vẫn giữ đúng đáp án theo tài khoản.” | Kết quả quan sát được sau khi tải lại. [Skill BA](ba-skill.md) |
| Vibe Code | “Theo tiêu chí trên, sửa từ route thật và thử bằng hai lượt làm độc lập.” | Mã, test và giới hạn của môi trường kiểm tra. [Skill implement](implement-skill.md) |

**Mẫu ghi kết quả.** Ghi phiên bản, route, dữ liệu thử, thao tác, kết quả mong đợi/thực tế và thiết bị. Ví dụ, bản web kiểm tra được app gửi đúng từ *wireless* cho bộ đọc; việc nghe bằng loa iPhone là một phép thử riêng. Dùng [biên bản nghiệm thu](../mobile/ACCEPTANCE.md) để đối chiếu với các đợt trước.
