# RCUET Portal

Cổng tra cứu tài liệu học tập công khai của CLB. Ứng dụng đọc cây thư mục Google Drive qua Google Apps Script, lưu bản gần nhất trên trình duyệt và cho phép tìm kiếm tiếng Việt có dấu hoặc không dấu.

## Chạy local

```bash
npm install
npm test
npm run dev
```

Mở `http://127.0.0.1:5173`. Bản production:

```bash
npm run build
npm run preview
```

## Dữ liệu

Mọi danh mục lấy bằng một request GET thuần tới Apps Script, không gửi custom header, để trình duyệt tự đi theo redirect 302 và không vướng preflight CORS.

API đang trả về `{ updatedAt, data: { id, name, folders, files } }`. Mỗi file có `previewUrl`, `viewUrl`, `downloadUrl`, `mimeType` và `size`. Ứng dụng cũng nhận cây thư mục đặt ngay ở gốc JSON, cùng field `url` như mô tả ban đầu. File hệ thống `.DS_Store`, `desktop.ini` và `Thumbs.db` bị loại khi chuẩn hóa.

Xem trước và tải xuống đi thẳng tới Google Drive. Khách không đăng nhập chỉ xem được khi thư mục Drive để quyền **Bất kỳ ai có đường liên kết**. Nếu quyền còn ở chế độ riêng tư, khung xem trước sẽ hiện trang đăng nhập của Google.

## Đăng nhập Google

File công khai vẫn xem được khi chưa đăng nhập. File Drive chỉ chia sẻ cho thành viên cần Firebase Authentication và quyền `drive.readonly`.

1. Tạo project trên [Firebase console](https://console.firebase.google.com/).
2. Vào **Authentication** và bấm **Get started** nếu trang còn trống, rồi bật **Sign-in method → Google**. Nếu bỏ qua bước này, nút đăng nhập báo project chưa bật Authentication.
3. Trong Google Cloud (cùng project), bật **Google Drive API**.
4. **OAuth consent screen**: thêm scope `https://www.googleapis.com/auth/drive.readonly`. Trong lúc app chưa được Google verify, để chế độ Testing và thêm Gmail VNU vào **Test users**. Người dùng có thể gặp cảnh báo unverified app, bấm **Advanced** rồi tiếp tục.
5. **Authorized JavaScript origins**: `http://127.0.0.1:5173` và domain Vercel.
6. Copy cấu hình web app vào biến môi trường:

```bash
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=
```

Trên Vercel, thêm các biến này trong Project Settings → Environment Variables rồi deploy lại. Không có các biến này, nút đăng nhập báo chưa cấu hình và phần còn lại của portal vẫn chạy.

## Deploy Vercel

1. Đưa nhánh này lên `main` của `myanh-tran/RCUET_Portal`.
2. Vào [vercel.com/new](https://vercel.com/new) và import repository đó.
3. Framework Preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. Thêm biến `VITE_FIREBASE_*` nếu bật đăng nhập Google. Bấm **Deploy**.

`vercel.json` đã khai báo build Vite và rewrite mọi đường dẫn về `index.html`. Vercel ưu tiên file tĩnh có sẵn (JS, CSS, favicon) trước khi áp rewrite, nên deep link `?folder=` và `?q=` vẫn mở được ứng dụng.

## Phòng học Pomodoro

- Mở tab Pomodoro hoặc `?study=1`, đăng nhập Google rồi bắt đầu một phiên học.
- Bảng xếp hạng chỉ tạo hồ sơ khi bắt đầu phiên tập trung. Tên lấy từ tài khoản Google, không lưu email. Mọi người đã đăng nhập có thể đọc bảng.
- Thời gian tập trung được cộng theo heartbeat khoảng 20 giây và khi dừng/đặt lại; thời gian nghỉ và mất kết nối dài không tính. Ngày/tuần/tháng dùng giờ Việt Nam, tuần bắt đầu thứ Hai.
- Bản phát hành này chưa bật kiểm tra AFK; thời gian timer chạy liên tục vẫn được tính. Không theo dõi bàn phím/chuột.
- Một tài khoản chỉ có một phiên đang hoạt động; tài khoản mất kết nối sẽ hết hạn sau 65 giây. Không thể chống hoàn toàn người cố ý sửa client hoặc để timer chạy khi không học; cần xác thực phía máy chủ nếu dùng cho mục đích có thưởng.
- Đóng/reload tab hoặc mất mạng đột ngột có thể mất phần thời gian chưa gửi heartbeat cuối; không tự bù thời gian offline. Đồng hồ tiếp tục khi chuyển giữa các trang trong cùng Portal.

### Bật Firestore trước khi merge/deploy

1. Mở Firebase Console của project hiện có → Firestore Database → Create database (production mode).
2. Mở Rules và dán nội dung `firestore.rules` (gồm bảng xếp hạng Pomodoro và khu core). Nếu database đã có luật cho collection khác, giữ lại các khối đó; không giữ luật wildcard cho phép ghi tùy ý.
3. Publish Rules, kiểm tra bằng Firebase Emulator/Rules Playground và hai tài khoản thử: không được sửa điểm người khác, tăng thời gian vượt heartbeat hoặc chạy hai phiên đồng thời.
4. Kiểm tra bản Vercel Preview: Start → Pause → Resume; reset giữa phiên; chạy hai tab/tài khoản; ngắt mạng; đổi tab nội bộ; lọc ngày/tuần/tháng. Chỉ merge khi các kiểm tra đạt.

Không cần thêm biến môi trường: web dùng cùng Firebase project như Authentication. Chỉ tạo database/rules khi đã xác nhận quyền truy cập và chính sách dữ liệu của CLB.

## Khu core

Trang `?core=1` (tab **Core** hiện ra khi tài khoản là core) cho ban core:

- **Bài đăng**: viết, sửa, xóa. Bài hiện công khai ở trang chủ.
- **Sự kiện**: thêm, sửa, xóa. Hiện trên lịch cùng sự kiện từ Google Sheet; sự kiện trong Sheet vẫn sửa trong Sheet.
- **File nội bộ**: lưu link file quan trọng (nhân sự, biên bản, kế hoạch, tài chính…). Chỉ core đọc được danh sách. File vẫn nằm trên Drive, nên chia sẻ file trên Drive cho riêng ban core.
- **Thành viên core**: thêm hoặc gỡ email core. Không tự gỡ được chính mình.

Quyền được kiểm tra bằng Firestore Rules trong `firestore.rules`, không chỉ ẩn nút trên giao diện.

### Thêm core đầu tiên

1. Publish `firestore.rules` như mục trên.
2. Firebase Console → Firestore → Start collection `coreMembers`.
3. Document ID là email Google viết thường (ví dụ `ten@vnu.edu.vn`), thêm field `name` (string), `addedBy` (string), `addedAt` (timestamp).
4. Đăng nhập web bằng email đó, mở `?core=1`. Từ đây core thêm người khác ngay trên web.

### Thử trên máy với Firebase Emulator

Chạy Firebase giả ngay trên máy (đăng nhập và Firestore, dùng đúng `firestore.rules`), không đụng tới project thật của CLB. Cần Java 21 trở lên.

```bash
npm run emulators         # cửa sổ 1: Auth 9099, Firestore 8080, giao diện quản lý http://127.0.0.1:4000
npm run seed:emulators    # cửa sổ 2, chạy một lần mỗi khi bật emulator
npm run dev:emulator      # web dùng emulator, mở http://127.0.0.1:5173
```

Bấm **Đăng nhập**, cửa sổ Google giả hiện ra, chọn một tài khoản:

- `admin@rcuet.test`: thành viên core, vào được Khu core.
- `thanhvien@rcuet.test`: thành viên thường, bị chặn khỏi Khu core.

Dữ liệu emulator mất khi tắt; chạy lại `npm run seed:emulators` để có bài đăng, sự kiện và file mẫu. `npm run dev` vẫn dùng cấu hình Firebase thật trong `.env`.
