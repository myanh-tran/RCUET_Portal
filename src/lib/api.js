import { SCRIPT_URL } from "./config.js";
import { normalizeCatalog } from "./catalog.js";

const REQUEST_TIMEOUT_MS = 60000;

let pending = null;

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error("Drive phản hồi quá lâu. Hãy bấm Làm mới dữ liệu."));
    }, ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

async function requestCatalog() {
  let response;
  try {
    // Simple GET only. Do not pass a headers object: Apps Script rejects the CORS preflight.
    response = await withTimeout(fetch(SCRIPT_URL), REQUEST_TIMEOUT_MS);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Drive phản hồi")) throw error;
    throw new Error("Không kết nối được máy chủ tài liệu. Kiểm tra mạng và thử lại.");
  }

  if (!response.ok) {
    throw new Error(`Máy chủ tài liệu trả về lỗi ${response.status}.`);
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error("Dữ liệu trả về không phải JSON hợp lệ.");
  }

  const catalog = normalizeCatalog(payload);
  if (!catalog?.tree?.id) {
    throw new Error("Không đọc được cây thư mục từ Drive.");
  }
  return catalog;
}

export function fetchCatalog() {
  if (!pending) {
    pending = requestCatalog().finally(() => {
      pending = null;
    });
  }
  return pending;
}
