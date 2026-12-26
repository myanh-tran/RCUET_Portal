import { collection, doc, onSnapshot, runTransaction, serverTimestamp } from "firebase/firestore";
import { getFirebaseAuth, getFirebaseDb } from "./firebaseApp.js";
import { compactStudyDays, dayKey, LEASE_MS } from "./studyTime.js";

const COLLECTION = "studyLeaderboard";

// During a rolling deployment, older rules still reject pruning. Retry the
// same atomic transaction without pruning only if the first tried to prune.
async function writeStudyTransaction(db, write) {
  let pruned = false;
  const run = prune => runTransaction(db, tx => write(tx, days => {
    const original = days || {};
    if (!prune) return { ...original };
    const compact = compactStudyDays(original);
    if (Object.keys(compact).length < Object.keys(original).length) pruned = true;
    return compact;
  }));
  try {
    return await run(true);
  } catch (error) {
    if (pruned && error?.code === "permission-denied") return run(false);
    throw error;
  }
}

function database() {
  const auth = getFirebaseAuth();
  if (!auth?.currentUser) throw new Error("Hãy đăng nhập bằng Google.");
  return getFirebaseDb();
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
  await writeStudyTransaction(db, async (transaction, compact) => {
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
      days: compact(row?.days),
      startedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
}

export async function updateStudySession(user, sessionId, credit, stop = false) {
  const db = database();
  const ref = doc(db, COLLECTION, user.uid);
  await writeStudyTransaction(db, async (transaction, compact) => {
    const snapshot = await transaction.get(ref);
    const row = snapshot.data();
    if (!row || row.sessionId !== sessionId || row.status === "idle") {
      throw new Error("Phiên học đã kết thúc hoặc đang chạy ở thiết bị khác.");
    }
    const day = dayKey();
    const days = compact(row.days);
    if (credit > 0) days[day] = (days[day] || 0) + credit;
    transaction.update(ref, {
      days,
      totalMs: row.totalMs + credit,
      updatedAt: serverTimestamp(),
      status: stop ? "idle" : row.status,
    });
  });
}
