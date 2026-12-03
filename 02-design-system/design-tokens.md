# Token giao diện

[theme.ts](../mobile/theme.ts) định nghĩa bảng màu sáng/tối, typography, spacing, radius và layout. Component nhận `theme` từ màn hình để theo đúng chế độ của tài khoản.

| Khi thiết kế | Token cần dùng |
|---|---|
| Văn bản và thẻ | `colors.textPrimary`, `textSecondary`, `surface`, `border` |
| Nhấn theo tính năng | Các cặp `ink` và `surface` của sky, grape, mango, melon, mint, rose |
| Khoảng cách | 4, 8, 16, 24, 32 theo thang spacing |
| Bo góc | 8, 14, 20 và full |
| Vùng chạm | Mục tiêu 48, lề màn hình cơ bản 16 |

Ví dụ, tab Từ vựng dùng mint; thẻ vẫn cần chữ “Lưu từ” hoặc “Bỏ lưu” để trạng thái có nghĩa khi người học khó phân biệt màu. Kiểm tra cả chữ tiếng Việt có dấu và IPA dài ở màn hình hẹp.
