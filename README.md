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
2. Bật **Authentication → Sign-in method → Google**.
3. Trong Google Cloud (cùng project), bật **Google Drive API**.
4. **OAuth consent screen**: thêm scope `https://www.googleapis.com/auth/drive.readonly`. Trong lúc app chưa được Google verify, để chế độ Testing và thêm Gmail VNU vào **Test users**. Người dùng có thể gặp cảnh báo unverified app, bấm **Advanced** rồi tiếp tục.
5. **Authorized JavaScript origins**: `http://127.0.0.1:5173` và domain Vercel.
6. Copy cấu hình web app vào biến môi trường:

```bash
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
```

Trên Vercel, thêm các biến này trong Project Settings → Environment Variables rồi deploy lại. Không có các biến này, nút đăng nhập báo chưa cấu hình và phần còn lại của portal vẫn chạy.

## Lịch sự kiện

Mục Sự kiện đọc Google Sheet công khai bằng một GET CSV, không gửi header. Cột đang dùng: Tên, Ngày, Giờ, Mô tả, Địa điểm. Sự kiện sắp tới xếp trên sự kiện đã qua. Banner dưới header chỉ hiện khi có sự kiện trong 7 ngày tới và có thể đóng.

## Deploy Vercel

1. Đưa nhánh này lên `main` của `myanh-tran/RCUET_Portal`.
2. Vào [vercel.com/new](https://vercel.com/new) và import repository đó.
3. Framework Preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. Thêm biến `VITE_FIREBASE_*` nếu bật đăng nhập Google. Bấm **Deploy**.

`vercel.json` đã khai báo build Vite và rewrite mọi đường dẫn về `index.html`. Vercel ưu tiên file tĩnh có sẵn (JS, CSS, favicon) trước khi áp rewrite, nên deep link `?folder=` và `?q=` vẫn mở được ứng dụng.
