# Nguồn học liệu phòng luyện thi

## Học liệu mở trên trang của nhà cung cấp

- **ETS** công bố tài liệu mẫu Listening & Reading. App mở PDF gốc trong trình xem của thiết bị. Các nút theo Part lần lượt dẫn tới trang PDF 4, 6, 7, 9, 12, 13 và 14. [Tài liệu ETS](https://www.ets.org/toeic/test-takers/prepare.html) · [Chính sách cấp phép](https://www.ets.org/legal/permissions/licensing.html)
- **IIG Việt Nam** cung cấp bộ đề thi thử trên IIG eLearning. Người học làm bài và xem kết quả của IIG trên nền tảng của nhà cung cấp. [Bộ thi thử của IIG](https://elearning.iigvietnam.com/vi/chuong-trinh-hoc/luyen-thi-toeic/bo-de-thi-thu)

## Đề mô phỏng LingoCraft 01

`listening.json` và `reading.json` chứa hội thoại, bài đọc, câu hỏi, lựa chọn và lời giải soạn cho ứng dụng. Các nhóm câu có định danh cố định để lưu đáp án trên thiết bị. Khi thay đổi thứ tự câu hoặc đáp án của đề đã phát hành, cập nhật `PAPER_ID` trong `engine.ts`. Điểm trả về là số câu đúng. [Cấu trúc Listening & Reading dùng làm tham chiếu](https://www.iibc-global.org/english/toeic/test/lr/about/format.html)

**Ảnh Part 1.** Sáu ảnh được xuất lại dưới dạng JPEG từ bộ dữ liệu scikit-image. Nguồn và ghi công theo hồ sơ từng ảnh. [Danh mục ảnh của scikit-image](https://scikit-image.org/docs/stable/api/skimage.data.html)

| Câu | Ảnh | Tác giả hoặc bộ sưu tập |
|---|---|---|
| 1 | camera | Lav Varshney, CC0 |
| 2 | coffee | Rachel Michetti, Pikolo Espresso Bar, CC0 |
| 3 | astronaut | NASA, ảnh Eileen Collins, public domain |
| 4 | coins | Brooklyn Museum, *Greek coins from Pompeii*, bộ sưu tập ghi “no known copyright restrictions” |
| 5 | rocket | SpaceX Photos, ảnh Falcon 9/DSCOVR, public domain theo hồ sơ nguồn |
| 6 | brick | CC0Textures, Bricks25, CC0 |

**Audio.** 54 tệp MP3 được tổng hợp cục bộ từ nội dung tiếng Anh của đề bằng Piper. Hai giọng Anh-Mỹ dùng bộ dữ liệu được trang mô hình ghi là public domain. Tệp xây lại âm thanh nằm tại `content/build_toeic_audio.py`. [Bryce](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/bryce/medium/MODEL_CARD) · [LJ Speech](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD)

## Đề mô phỏng LingoCraft 02–06

Mỗi thư mục trong `papers/` chứa phần Nghe, phần Đọc và học liệu riêng của một đề. Các đoạn hội thoại, bài nói, bài đọc, câu hỏi và lời giải được soạn cho LingoCraft. Các tệp MP3 dùng cùng hai giọng Piper như đề 01. Mỗi đề có mã phiên bản riêng để lưu lượt làm theo tài khoản trên thiết bị.

**Ảnh Part 1** dùng trong bài tập mô tả ảnh theo [giấy phép Pexels](https://www.pexels.com/license/). Các liên kết dưới đây dẫn tới trang ảnh gốc theo đúng thứ tự trong đề.

| Đề | Câu 1 | Câu 2 | Câu 3 | Câu 4 | Câu 5 | Câu 6 |
|---|---|---|---|---|---|---|
| 02 | [Ảnh 1](https://www.pexels.com/photo/3184291/) | [Ảnh 2](https://www.pexels.com/photo/262978/) | [Ảnh 3](https://www.pexels.com/photo/261949/) | [Ảnh 4](https://www.pexels.com/photo/4483610/) | [Ảnh 5](https://www.pexels.com/photo/358220/) | [Ảnh 6](https://www.pexels.com/photo/276583/) |
| 03 | [Ảnh 1](https://www.pexels.com/photo/3184317/) | [Ảnh 2](https://www.pexels.com/photo/302899/) | [Ảnh 3](https://www.pexels.com/photo/279810/) | [Ảnh 4](https://www.pexels.com/photo/70912/) | [Ảnh 5](https://www.pexels.com/photo/534220/) | [Ảnh 6](https://www.pexels.com/photo/264636/) |
| 04 | [Ảnh 1](https://www.pexels.com/photo/380769/) | [Ảnh 2](https://www.pexels.com/photo/2760243/) | [Ảnh 3](https://www.pexels.com/photo/1267320/) | [Ảnh 4](https://www.pexels.com/photo/416405/) | [Ảnh 5](https://www.pexels.com/photo/323780/) | [Ảnh 6](https://www.pexels.com/photo/260887/) |
| 05 | [Ảnh 1](https://www.pexels.com/photo/1108101/) | [Ảnh 2](https://www.pexels.com/photo/3182773/) | [Ảnh 3](https://www.pexels.com/photo/256150/) | [Ảnh 4](https://www.pexels.com/photo/271639/) | [Ảnh 5](https://www.pexels.com/photo/257700/) | [Ảnh 6](https://www.pexels.com/photo/3846554/) |
| 06 | [Ảnh 1](https://www.pexels.com/photo/210158/) | [Ảnh 2](https://www.pexels.com/photo/4481326/) | [Ảnh 3](https://www.pexels.com/photo/753626/) | [Ảnh 4](https://www.pexels.com/photo/256219/) | [Ảnh 5](https://www.pexels.com/photo/210604/) | [Ảnh 6](https://www.pexels.com/photo/4489702/) |
