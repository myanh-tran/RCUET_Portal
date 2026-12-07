export const LIBRARY_LOGIN_NOTE =
  "Vui lòng đăng nhập bằng tài khoản Gmail VNU (đã được duyệt quyền Drive CLB) để xem tài liệu.";

export function libraryHint(email) {
  const host = String(email || "").toLowerCase().split("@")[1] || "";
  if (!host || host === "vnu.edu.vn" || host.endsWith(".vnu.edu.vn")) return "";
  return "Tài khoản này không phải Gmail VNU. Bạn vẫn xem được thư viện; file khóa chỉ mở khi Drive đã chia sẻ cho tài khoản này.";
}
