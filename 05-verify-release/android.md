# Biên bản thử khởi động Android

## Bản EAS ngày 04/12/2026

Ngày 15/12 đã tải [APK nội bộ d0b16981](https://expo.dev/accounts/rinpro123s-team/projects/lingocraft-ai/builds/d0b16981-3e36-4458-8550-c4f43ab4a822). Expo báo build hoàn thành, phiên bản 1.0.0, build 1. Cài đặt vào máy ảo Pixel 8 Pro API 35 thành công. Hai lần khởi chạy đều dừng trước bước đăng nhập. Không sử dụng bản cũ này trong buổi báo cáo.

- Android báo ngoại lệ khi tạo `androidx.startup.InitializationProvider` với nguyên nhân `Failed to create an instance of androidx.work.impl.WorkDatabase`.
- Kiểm tra bản đóng gói bằng Android SDK cho thấy `androidx.work.impl.WorkDatabase_Impl` có trong DEX nhưng không còn hàm khởi tạo. Phiên bản thư viện trong APK là WorkManager 2.7.0 và Room 2.2.5.
- [Cấu hình bản mới](../mobile/app.json) dùng `expo-build-properties` để R8 giữ nguyên lớp này. Đã kiểm tra sau khi tạo dự án Android trong thư mục thử riêng, quy tắc xuất hiện trong `android/app/proguard-rules.pro`.

## Bản kiểm tra ngày 15/12

Bản thử dùng mã ứng dụng [b8d8e16](https://github.com/Kaioplass2k5/Vault-Myteam/commit/b8d8e16b41411544c3dad6907c02ce7ebc3cfebf), Node 22, JDK 17 và hai kiến trúc x86_64, arm64-v8a. Lệnh chạy trong bản sao mới của thư mục mobile đã có hai biến Supabase công khai.

```powershell
npm ci --include=dev
npx expo prebuild --platform android --no-install
Set-Location android
.\gradlew.bat :app:assembleRelease "-PreactNativeArchitectures=x86_64,arm64-v8a" --max-workers=2 --no-daemon
```

## Kết quả kiểm tra lại ngày 15/12/2026

**Bản mới đã qua hai lần khởi động nguội trên Pixel 8 Pro giả lập, Android 15, API 35, x86_64.** Cả hai lần Android đều ghi nhận `Status: ok` và `LaunchState: COLD` cho `com.sbtc.lingocraft/.MainActivity`. Trên máy thử này, lỗi `QA-ANDROID-01` ở bản 04/12 không còn tái hiện.

| Bước | Quan sát | Bằng chứng |
| --- | --- | --- |
| Kiểm tra sau khi R8 tối ưu mã | Tệp `classes.dex` trong bản mới có lại hàm khởi tạo công khai không đối số của `WorkDatabase_Impl`. Bản cũ không có hàm này. | So sánh danh sách phương thức `<init>` của cùng lớp ở hai APK. |
| Cài mới và mở ứng dụng | Cài đặt thành công. Android báo `TotalTime` 1.794 ms. Ứng dụng mở tới thẻ Đăng ký. | [Ảnh lần đầu](android-register.png) |
| Dừng tiến trình và mở lại | Android tạo tiến trình mới và báo `TotalTime` 2.656 ms. Chuyển sang thẻ Đăng nhập được. | [Ảnh lần hai](android-login.png) |
| Nhấn Đăng nhập bằng email khi chưa điền dữ liệu | Hiện “Nhập địa chỉ email hợp lệ.” và “Nhập mật khẩu.” ngay dưới các ô tương ứng. | [Ảnh kiểm tra biểu mẫu](android-validation.png) |

Thời gian trên do lệnh `am start -W` trả về, chỉ dùng để tái hiện lần chạy trên máy ảo. Chưa đo thời gian tải bài học. Nhật ký lỗi nghiêm trọng không ghi nhận ứng dụng bị đóng trong phiên thử bản mới.

### Nhận diện bản thử

- APK dung lượng 121.480.492 byte. SHA-256 của tệp là `92610740637e7039792450c051ad03b7e4b8033bcf1321831db0ba394041d2ec`.
- Công cụ `apksigner` xác nhận chữ ký APK v2 với chứng chỉ Android Debug. Đây là bản build cục bộ dùng để thử nội bộ. Bản này chưa được phát hành qua EAS. Không dùng để cập nhật đè lên bản ký bằng khóa khác.
- Đã xác nhận gói cài có thư viện cho cả x86_64 và arm64-v8a. Lần thử này chỉ chạy trên x86_64. Khi thử trên điện thoại, ưu tiên thiết bị thử sạch. Giữ nguyên ứng dụng và dữ liệu cá nhân nếu máy đã có bản ký khác.

### Cách kiểm tra lại

Sau khi cài bản thử trên thiết bị kiểm tra, chạy hai lệnh sau cho mỗi lần mở. Đợi màn hình tài khoản hiển thị, kiểm tra cả hai thẻ rồi mới dừng tiến trình để thử lần tiếp theo.

```powershell
adb shell am force-stop com.sbtc.lingocraft
adb shell am start -W -n com.sbtc.lingocraft/.MainActivity
```

Chưa nhập thông tin xác thực hay tạo tài khoản. Đăng nhập thật, tải bài, lưu tiến độ và lời giải Gemini vẫn cần [TC-05 và UAT](uat.md) trên thiết bị của nhóm.
