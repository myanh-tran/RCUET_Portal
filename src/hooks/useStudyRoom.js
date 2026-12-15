import { useCallback, useEffect, useRef, useState } from "react";
import { claimStudySession, listenToStudyRoom, updateStudySession } from "../lib/studyStore.js";
import { creditFor, syncAction } from "../lib/studyTime.js";
import { startTicker } from "../lib/ticker.js";

const RETRY_MS = 5000;
const OFFLINE_NOTICE = "Mất kết nối. Timer vẫn chạy và sẽ đồng bộ lại khi có mạng.";
const LAPSE_NOTICE = "Trang vừa bị tạm ngưng (máy ngủ hoặc tab nền), phần thời gian đó không được tính. Timer vẫn chạy tiếp.";

function explain(error) {
  if (error?.code === "permission-denied") return "Không thể đồng bộ phiên học. Kiểm tra Firestore Rules hoặc thử lại sau.";
  return error?.message || "Không thể đồng bộ phiên học. Hãy thử lại.";
}

// Network trouble that should not end a session: keep the timer running and retry.
function isTransient(error) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return true;
  return ["unavailable", "deadline-exceeded", "aborted", "resource-exhausted", "internal", "cancelled"].includes(error?.code);
}

function newRun(id, user, mode, remainingSeconds) {
  const at = performance.now();
  return { id, user, mode, last: at, lastWall: Date.now(), deadline: at + remainingSeconds * 1000, retryAt: 0, lapsed: false };
}

export function useStudyRoom(timer, auth, visible) {
  const latest = useRef({ timer, auth });
  latest.current = { timer, auth };
  const current = useRef(null);
  const writing = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [rows, setRows] = useState([]);
  const [boardError, setBoardError] = useState("");
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(Date.now);
  const uid = auth.user?.uid;

  useEffect(() => {
    if (!uid || !visible) {
      setRows([]);
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    setBoardError("");
    try {
      return listenToStudyRoom(
        (next) => {
          setRows(next);
          setLoading(false);
        },
        (reason) => {
          setBoardError(explain(reason));
          setLoading(false);
        },
      );
    } catch (reason) {
      setBoardError(explain(reason));
      setLoading(false);
    }
  }, [uid, visible]);

  const fail = useCallback((run, reason) => {
    if (current.current !== run) return;
    current.current = null;
    latest.current.timer.pause();
    setNotice("");
    setError(explain(reason));
  }, []);

  // Credit the time since the last write. stop also ends the session (pause, reset, phase end).
  const sync = useCallback(
    async (stop = false, at = performance.now()) => {
      const run = current.current;
      if (!run || writing.current) return;
      const action = syncAction(run, at, Date.now());
      if (action === "wait" || action === "renew") {
        // Lapsed: nothing more can be credited. A stop just lets the old lease expire.
        if (stop) current.current = null;
        return;
      }
      writing.current = true;
      setBusy(true);
      try {
        await updateStudySession(run.user, run.id, creditFor(run, at), stop);
        if (current.current === run) {
          if (stop) current.current = null;
          else {
            run.last = performance.now();
            run.lastWall = Date.now();
            run.retryAt = 0;
          }
          setNotice("");
        }
      } catch (reason) {
        if (current.current !== run) return;
        if (stop) {
          current.current = null;
        } else if (isTransient(reason)) {
          run.retryAt = performance.now() + RETRY_MS;
          setNotice(OFFLINE_NOTICE);
        } else if (reason?.code === "permission-denied") {
          // Usually the server already let this session's lease expire: start a new one.
          run.lapsed = true;
        } else {
          fail(run, reason);
        }
      } finally {
        writing.current = false;
        setBusy(false);
      }
    },
    [fail],
  );

  // After a lapse, keep the timer running on a fresh session. The gap is not credited.
  const renew = useCallback(
    async (run) => {
      if (writing.current || current.current !== run) return;
      writing.current = true;
      setBusy(true);
      try {
        const id = crypto.randomUUID();
        await claimStudySession(run.user, id, run.mode);
        if (current.current === run) {
          const remaining = Math.max(0, (run.deadline - performance.now()) / 1000);
          current.current = newRun(id, run.user, run.mode, remaining);
          setNotice(LAPSE_NOTICE);
        }
      } catch (reason) {
        if (current.current !== run) return;
        if (isTransient(reason)) {
          run.retryAt = performance.now() + RETRY_MS;
          setNotice(OFFLINE_NOTICE);
        } else {
          fail(run, reason);
        }
      } finally {
        writing.current = false;
        setBusy(false);
      }
    },
    [fail],
  );

  const start = useCallback(async () => {
    if (current.current || writing.current) return;
    const { timer: active, auth: account } = latest.current;
    if (!account.user) {
      setError("Hãy đăng nhập để bắt đầu.");
      return;
    }
    if (active.remaining <= 0) return;
    writing.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const id = crypto.randomUUID();
      const user = account.user;
      await claimStudySession(user, id, active.mode);
      if (latest.current.auth.user?.uid !== user.uid) return;
      current.current = newRun(id, user, active.mode, active.remaining);
      active.start();
    } catch (reason) {
      setError(explain(reason));
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }, []);

  const stop = useCallback(
    (reset = false) => {
      const active = latest.current.timer;
      if (writing.current) return;
      if (reset) active.reset();
      else active.pause();
      setNotice("");
      if (current.current) void sync(true, performance.now());
    },
    [sync],
  );

  const tick = useCallback(() => {
    const run = current.current;
    if (!run || writing.current) return;
    const at = performance.now();
    const action = syncAction(run, at, Date.now());
    if (action === "finish") void sync(true, run.deadline);
    else if (action === "renew") void renew(run);
    else if (action === "heartbeat") void sync(false, at);
  }, [sync, renew]);

  useEffect(() => {
    const stopTicker = startTicker(tick, 500);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", tick);
    return () => {
      stopTicker();
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", tick);
    };
  }, [tick]);

  useEffect(() => {
    if (current.current && current.current.user.uid !== uid) {
      current.current = null;
      timer.reset();
    }
  }, [uid, timer.reset]);

  useEffect(() => {
    if (!visible) return undefined;
    setNow(Date.now());
    const interval = window.setInterval(() => setNow(Date.now()), 5000);
    return () => window.clearInterval(interval);
  }, [visible]);

  return {
    timer: { ...timer, start, pause: () => stop(), reset: () => stop(true) },
    rows,
    now,
    busy,
    error,
    notice,
    boardError,
    loading,
  };
}

