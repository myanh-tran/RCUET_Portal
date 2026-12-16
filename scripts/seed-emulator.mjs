// Seeds the local Firebase Emulator with test accounts and sample data.
// Usage: start `npm run emulators` first, then `npm run seed:emulators`.
// It talks only to 127.0.0.1 (project demo-rcuet) and is safe to run again.

const PROJECT = "demo-rcuet";
const AUTH = `http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/${PROJECT}`;
const FIRESTORE = `http://127.0.0.1:8080/v1/projects/${PROJECT}/databases/(default)/documents`;
// "Bearer owner" is the emulator's admin token: it bypasses Security Rules, like the Firebase Console.
const HEADERS = { "Content-Type": "application/json", Authorization: "Bearer owner" };

const ADMIN = { uid: "test-admin", email: "admin@rcuet.test", name: "Admin Thử" };
const MEMBER = { uid: "test-member", email: "thanhvien@rcuet.test", name: "Thành viên Thử" };

async function call(url, method, body) {
  const response = await fetch(url, { method, headers: HEADERS, body: JSON.stringify(body) });
  if (!response.ok) throw new Error(`${method} ${url} -> ${response.status} ${await response.text()}`);
  return response.json();
}

function fields(data) {
  const out = {};
  for (const [key, value] of Object.entries(data)) {
    if (value instanceof Date) out[key] = { timestampValue: value.toISOString() };
    else out[key] = { stringValue: String(value) };
  }
  return { fields: out };
}

async function putDoc(path, data) {
  await call(`${FIRESTORE}/${path}`, "PATCH", fields(data));
}

async function seedUsers() {
  // Google-provider accounts, so the emulator's Google sign-in popup lists them.
  const users = [ADMIN, MEMBER].map((user) => ({
    localId: user.uid,
    email: user.email,
    emailVerified: true,
    displayName: user.name,
    providerUserInfo: [{ providerId: "google.com", rawId: `${user.uid}-google`, email: user.email, displayName: user.name }],
  }));
  for (const user of users) {
    await fetch(`${AUTH}/accounts:delete`, { method: "POST", headers: HEADERS, body: JSON.stringify({ localId: user.localId }) });
  }
  const result = await call(`${AUTH}/accounts:batchCreate`, "POST", { users });
  if (result.error?.length) throw new Error(`Could not create users: ${JSON.stringify(result.error)}`);
}

async function seedData() {
  const now = new Date();
  const inDays = (days) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };
  const audit = { createdBy: ADMIN.uid, createdByName: ADMIN.name, createdAt: now, updatedAt: now, updatedBy: ADMIN.name };

  await putDoc(`coreMembers/${encodeURIComponent(ADMIN.email)}`, { name: "Admin thử nghiệm", addedBy: "seed@rcuet.test", addedAt: now });
  await putDoc("posts/welcome", {
    title: "Chào mừng đến cổng thông tin mới",
    body: "Đây là bài đăng mẫu trong môi trường thử nghiệm.\nBan core có thể sửa hoặc xóa bài này trong Khu core.",
    ...audit,
  });
  // A comment and two reactions, so the feed shows its thread straight away.
  await putDoc("posts/welcome/comments/sample", {
    body: "Giao diện mới đẹp quá!",
    createdBy: MEMBER.uid,
    createdByName: MEMBER.name,
    createdAt: now,
  });
  await putDoc(`posts/welcome/reactions/${MEMBER.uid}`, { reaction: "love", name: MEMBER.name, updatedAt: now });
  await putDoc(`posts/welcome/reactions/${ADMIN.uid}`, { reaction: "party", name: ADMIN.name, updatedAt: now });
  await putDoc("clubEvents/sample", {
    title: "Họp ban core (thử nghiệm)",
    date: inDays(2),
    time: "19:30",
    place: "Phòng 301-G2",
    description: "Sự kiện mẫu tạo từ web, không có trong Google Sheet.",
    ...audit,
  });
  await putDoc("coreFiles/sample", {
    name: "Danh sách nhân sự (mẫu)",
    url: "https://docs.google.com/spreadsheets/",
    category: "Nhân sự",
    note: "Link mẫu, thay bằng file thật trên Drive của CLB.",
    ...audit,
  });
}

try {
  await seedUsers();
  await seedData();
  console.log("Đã tạo dữ liệu thử trên Firebase Emulator:");
  console.log(`  Core:       ${ADMIN.email}`);
  console.log(`  Thành viên: ${MEMBER.email}`);
  console.log("Mở web bằng `npm run dev:emulator`, bấm Đăng nhập và chọn một tài khoản trong cửa sổ Google giả.");
} catch (reason) {
  console.error("Không seed được. Emulator đã chạy chưa? (npm run emulators)");
  console.error(reason.message);
  process.exitCode = 1;
}
