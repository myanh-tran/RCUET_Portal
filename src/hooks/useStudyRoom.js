import { useCallback, useEffect, useRef, useState } from "react";
import { claimStudySession, listenToStudyRoom, updateStudySession } from "../lib/studyStore.js";
import { afkDelay, creditFor, HEARTBEAT_MS, LEASE_MS } from "../lib/studyTime.js";

function explain(error) {
  if (error?.code === "permission-denied") return "Không thể đồng bộ phiên học. Kiểm tra Firestore Rules hoặc thử lại sau.";
  if (error?.code === "unavailable") return "Mất kết nối. Timer đã tạm dừng để không cộng sai thời gian.";
  return error?.message || "Không thể đồng bộ phiên học. Hãy thử lại.";
}

export function useStudyRoom(timer, auth, visible) {
  const latest = useRef({ timer, auth });
  latest.current = { timer, auth };
  const current = useRef(null);
  const writing = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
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
      return listenToStudyRoom((next) => {
        setRows(next);
        setLoading(false);
      }, (reason) => {
        setBoardError(explain(reason));
        setLoading(false);
      });
    } catch (reason) {
      setBoardError(explain(reason));
      setLoading(false);
    }
  }, [uid, visible]);

  const sync = useCallback(async (stop = false, at = performance.now()) => {
    const run = current.current;
    if (!run || writing.current) return;
    writing.current = true;
    setBusy(true);
    try {
      // Never credit a long offline or suspended interval.
      if (at - run.last >= LEASE_MS) throw new Error("Phiên học mất kết nối quá lâu. Hãy bấm Start để tiếp tục.");
      await updateStudySession(run.user, run.id, creditFor(run, at), stop);
      if (current.current === run) {
        if (stop) current.current = null;
        else run.last = performance.now();
      }
    } catch (reason) {
      if (current.current === run) {
        current.current = null;
        latest.current.timer.pause();
        setError(explain(reason));
      }
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }, []);

  const start = useCallback(async () => {
    if (current.current || writing.current) return;
    const { timer: active, auth: account } = latest.current;
    if (!account.user) { setError("Hãy đăng nhập để bắt đầu."); return; }
    if (active.remaining <= 0) return;
    writing.current = true;
    setBusy(true);
    setChecking(false);
    setError("");
    try {
      const id = crypto.randomUUID();
      const user = account.user;
      await claimStudySession(user, id, active.mode);
      if (latest.current.auth.user?.uid !== user.uid) return;
      const at = performance.now();
      current.current = {
        id, user, mode: active.mode, last: at,
        deadline: at + active.remaining * 1000,
        checkAt: active.mode === "work" ? at + afkDelay() : Infinity,
      };
      active.start();
    } catch (reason) {
      setError(explain(reason));
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }, []);

  const stop = useCallback((reset = false) => {
    const active = latest.current.timer;
    if (writing.current) return;
    if (reset) active.reset();
    else active.pause();
    if (current.current) void sync(true, performance.now());
    setChecking(false);
  }, [sync]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const run = current.current;
      if (!run || writing.current) return;
      const at = performance.now();
      if (at >= run.deadline) {
        void sync(true, run.deadline);
      } else if (at >= run.checkAt) {
        latest.current.timer.pause();
        setChecking(true);
        void sync(true, run.checkAt);
      } else if (at - run.last >= HEARTBEAT_MS) {
        void sync(false, at);
      }
    }, 250);
    return () => window.clearInterval(interval);
  }, [sync]);

  useEffect(() => {
    if (current.current && current.current.user.uid !== uid) {
      current.current = null;
      timer.reset();
      setChecking(false);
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
    rows, now, busy, error, boardError, loading, checking,
    confirm: start,
    dismiss: () => setChecking(false),
  };
}
