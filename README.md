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

## Deploy Vercel

1. Đưa nhánh này lên `main` của `myanh-tran/RCUET_Portal`.
2. Vào [vercel.com/new](https://vercel.com/new) và import repository đó.
3. Framework Preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. Không cần biến môi trường. Bấm **Deploy**.

`vercel.json` đã khai báo build Vite và rewrite mọi đường dẫn về `index.html`. Vercel ưu tiên file tĩnh có sẵn (JS, CSS, favicon) trước khi áp rewrite, nên deep link `?folder=` và `?q=` vẫn mở được ứng dụng.
