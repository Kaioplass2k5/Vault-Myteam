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

Khi kiểm tra bản mới, đối chiếu thư viện đã đóng gói, cài trên máy thử sạch và thực hiện khởi động nguội. Chỉ xác nhận đến màn hình thực sự quan sát. Dùng [TC-05 và UAT](uat.md) cho đăng nhập, giải thích AI và nghiệm thu người học. Không xóa dữ liệu hay gỡ ứng dụng trên máy của thành viên để thử bản ký khác.
