import { getFirestore, collection, doc, onSnapshot, runTransaction, serverTimestamp } from "firebase/firestore";
import { getFirebaseAuth } from "./firebaseApp.js";
import { dayKey, LEASE_MS } from "./studyTime.js";

const COLLECTION = "studyLeaderboard";

function database() {
  const auth = getFirebaseAuth();
  if (!auth?.currentUser) throw new Error("Hãy đăng nhập bằng Google.");
  return getFirestore(auth.app);
}

export function listenToStudyRoom(onChange, onError) {
  return onSnapshot(collection(database(), COLLECTION), (snapshot) => {
    onChange(snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() })));
  }, onError);
}

export async function claimStudySession(user, sessionId, mode) {
  const db = database();
  const ref = doc(db, COLLECTION, user.uid);
  const { claims } = await user.getIdTokenResult();
  const name = typeof claims.name === "string" ? claims.name : "Thành viên";
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ref);
    const row = snapshot.data();
    if (row && row.status !== "idle" && Date.now() - row.updatedAt.toMillis() < LEASE_MS) {
      throw new Error("Tài khoản đang chạy timer ở một tab hoặc thiết bị khác. Hãy dừng timer đó hoặc chờ khoảng một phút.");
    }
    if (!row && mode !== "work") throw new Error("Hãy bắt đầu một phiên học trước.");
    transaction.set(ref, {
      name,
      sessionId,
      status: mode === "work" ? "focus" : "break",
      totalMs: row?.totalMs || 0,
      days: row?.days || {},
      startedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
}

export async function updateStudySession(user, sessionId, credit, stop = false) {
  const db = database();
  const ref = doc(db, COLLECTION, user.uid);
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ref);
    const row = snapshot.data();
    if (!row || row.sessionId !== sessionId || row.status === "idle") {
      throw new Error("Phiên học đã kết thúc hoặc đang chạy ở thiết bị khác.");
    }
    const day = dayKey();
    const days = { ...row.days };
    if (credit > 0) days[day] = (days[day] || 0) + credit;
    transaction.update(ref, {
      days,
      totalMs: row.totalMs + credit,
      updatedAt: serverTimestamp(),
      status: stop ? "idle" : row.status,
    });
  });
}
