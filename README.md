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
- Thời gian tập trung được cộng theo heartbeat khoảng 20 giây và khi dừng/đặt lại; thời gian nghỉ, chờ xác nhận AFK và mất kết nối dài không tính. Ngày/tuần/tháng dùng giờ Việt Nam, tuần bắt đầu thứ Hai.
- Sau 8–12 phút tập trung, timer tạm dừng và yêu cầu xác nhận. Người học có thể đọc tài liệu hoặc học trên giấy giữa các lần xác nhận; không theo dõi bàn phím/chuột.
- Một tài khoản chỉ có một phiên đang hoạt động; tài khoản mất kết nối sẽ hết hạn sau 65 giây. Không thể chống hoàn toàn người cố ý sửa client hoặc tự động bấm xác nhận; cần xác thực phía máy chủ nếu dùng cho mục đích có thưởng.
- Đóng/reload tab hoặc mất mạng đột ngột có thể mất phần thời gian chưa gửi heartbeat cuối; không tự bù thời gian offline. Đồng hồ tiếp tục khi chuyển giữa các trang trong cùng Portal.

### Bật Firestore trước khi merge/deploy

1. Mở Firebase Console của project hiện có → Firestore Database → Create database (production mode).
2. Mở Rules, tích hợp riêng khối `match /studyLeaderboard/{uid}` trong `firestore.study.rules` vào bên trong `match /databases/{database}/documents` hiện tại. Không xóa luật của các collection đang dùng, không giữ luật wildcard cho phép ghi tùy ý. Với database mới chỉ dùng bảng này, có thể dùng toàn bộ file.
3. Publish Rules, kiểm tra bằng Firebase Emulator/Rules Playground và hai tài khoản thử: không được sửa điểm người khác, tăng thời gian vượt heartbeat hoặc chạy hai phiên đồng thời.
4. Kiểm tra bản Vercel Preview: Start → Pause → Resume; reset giữa phiên; AFK; chạy hai tab/tài khoản; ngắt mạng; đổi tab nội bộ; lọc ngày/tuần/tháng. Chỉ merge khi các kiểm tra đạt.

Không cần thêm biến môi trường: web dùng cùng Firebase project như Authentication. Chỉ tạo database/rules khi đã xác nhận quyền truy cập và chính sách dữ liệu của CLB.
