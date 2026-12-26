import { useCallback, useEffect, useRef, useState } from "react";
import { claimStudySession, listenToStudyRoom, updateStudySession } from "../lib/studyStore.js";
import { afkCheckDue, afkCredit, afkRemaining, AFK_GRACE_MS, newAfkBudget, parseAfkBudget, syncAction } from "../lib/studyTime.js";
import { startTicker } from "../lib/ticker.js";

const RETRY_MS = 5000;
const AFK_KEY = "rcuet.study.afk-budget.v1:";
const AFK_TIMEOUT = "Hết thời gian xác nhận AFK. Timer đã tạm dừng; hãy xác nhận để tiếp tục học.";

function loadBudget(uid, fallback) {
  try {
    const saved = localStorage.getItem(AFK_KEY + uid);
    if (saved !== null) return parseAfkBudget(saved);
  } catch { /* Use the in-memory budget when storage is unavailable. */ }
  return fallback ?? newAfkBudget();
}

const AFK_SOUND_URL = "/sounds/vine-boom.mp3";
const AFK_SOUND_VOLUME = 0.6;
let afkAudioContext;
let afkAudioBuffer;
let afkAudioLoading;

// Unlock audio and preload the short MP3 while Start is a user gesture.
// The same context can be used when a background AFK check appears later.
function prepareAfkSound() {
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!afkAudioContext || afkAudioContext.state === "closed") {
      afkAudioContext = new Context();
      afkAudioBuffer = null;
      afkAudioLoading = null;
    }
    const context = afkAudioContext;
    if (context.state === "suspended") void context.resume().catch(() => {});
    if (!afkAudioBuffer && !afkAudioLoading) {
      afkAudioLoading = fetch(AFK_SOUND_URL)
        .then((response) => {
          if (!response.ok) throw new Error("AFK sound unavailable");
          return response.arrayBuffer();
        })
        .then((bytes) => context.decodeAudioData(bytes))
        .then((buffer) => { if (afkAudioContext === context) afkAudioBuffer = buffer; })
        .catch(() => { /* The HTML audio path below can still play. */ })
        .finally(() => { if (afkAudioContext === context) afkAudioLoading = null; });
    }
  } catch { /* The in-app confirmation is always available. */ }
}

function fallbackAfkBeep() {
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    const context = new Context();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = 880;
    gain.gain.setValueAtTime(0.06, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.7);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.75);
    oscillator.onended = () => { void context.close(); };
    void context.resume().catch(() => {});
  } catch { /* In-app confirmation still works. */ }
}

function playAfkSound() {
  try {
    if (afkAudioContext?.state === "running" && afkAudioBuffer) {
      const source = afkAudioContext.createBufferSource();
      const gain = afkAudioContext.createGain();
      gain.gain.value = AFK_SOUND_VOLUME;
      source.buffer = afkAudioBuffer;
      source.connect(gain);
      gain.connect(afkAudioContext.destination);
      source.start();
      return;
    }
    const audio = new Audio(AFK_SOUND_URL);
    audio.volume = AFK_SOUND_VOLUME;
    void audio.play().catch(fallbackAfkBeep);
  } catch {
    fallbackAfkBeep();
  }
}

function remindAfk(sound) {
  if (typeof Notification !== "undefined" && Notification.permission === "granted") {
    try { new Notification("RCUET · Bạn vẫn đang học chứ?", { body: "Mở phòng học và xác nhận trong 3 phút để tiếp tục.", tag: "rcuet-afk" }); } catch { /* Some mobile browsers do not support notifications here. */ }
  }
  if (sound) playAfkSound();
}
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
  const budget = useRef({ uid: null, ms: null });
  const pending = useRef(null);
  const [afk, setAfk] = useState(null);
  const [notificationPermission, setNotificationPermission] = useState(() => typeof Notification !== "undefined" ? Notification.permission : "unsupported");

  function persistBudget(userId, ms) {
    budget.current = { uid: userId, ms };
    try { localStorage.setItem(AFK_KEY + userId, String(ms)); } catch { /* Keep the in-memory value. */ }
  }

  function getBudget(userId) {
    if (budget.current.uid !== userId || budget.current.ms == null) persistBudget(userId, loadBudget(userId));
    return budget.current.ms;
  }

  async function enableAfkNotifications() {
    if (typeof Notification === "undefined") return;
    try { setNotificationPermission(await Notification.requestPermission()); } catch { /* Permission may be unavailable. */ }
  }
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
    let unsubscribe = null;
    let disposed = false;
    const refresh = () => {
      if (disposed) return;
      if (document.visibilityState !== "visible") {
        unsubscribe?.();
        unsubscribe = null;
        return;
      }
      if (unsubscribe) return;
      setLoading(true);
      setBoardError("");
      try {
        unsubscribe = listenToStudyRoom(
          next => { if (!disposed) { setRows(next); setLoading(false); } },
          reason => { if (!disposed) { setBoardError(explain(reason)); setLoading(false); } },
        );
      } catch (reason) {
        setBoardError(explain(reason));
        setLoading(false);
      }
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      disposed = true;
      unsubscribe?.();
      document.removeEventListener("visibilitychange", refresh);
    };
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
        const credit = run.mode === "work" ? afkCredit(run, at, getBudget(run.user.uid)) : 0;
        await updateStudySession(run.user, run.id, credit, stop);
        if (run.mode === "work" && budget.current.uid === run.user.uid) persistBudget(run.user.uid, Math.max(0, budget.current.ms - credit));
        if (current.current === run) {
          if (stop) current.current = null;
          else {
            run.last = performance.now();
            run.lastWall = Date.now();
            run.retryAt = 0;
          }
          if (!pending.current) setNotice("");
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

  const openAfk = useCallback((run, at = performance.now()) => {
    if (pending.current) return;
    const deadline = Date.now() + AFK_GRACE_MS;
    pending.current = { deadline, monotonicDeadline: performance.now() + AFK_GRACE_MS };
    setAfk({ remaining: AFK_GRACE_MS / 1000 });
    setNotice("");
    if (run) {
      latest.current.timer.pause();
      void sync(true, at);
      // A challenge cannot be avoided by reloading, even if the final write fails.
      // sync computes the eligible credit before its first await.
      persistBudget(run.user.uid, 0);
    }
    remindAfk(latest.current.timer.settings.sound);
  }, [sync]);

  const start = useCallback(async () => {
    if (current.current || writing.current || pending.current) return;
    const { timer: active, auth: account } = latest.current;
    if (!account.user) {
      setError("Hãy đăng nhập để bắt đầu.");
      return;
    }
    if (active.remaining <= 0) return;
    if (active.settings.sound && active.mode === "work") prepareAfkSound();
    if (active.mode === "work") {
      // Refresh on each claim so another tab's last successful stop is respected.
      persistBudget(account.user.uid, loadBudget(account.user.uid, budget.current.uid === account.user.uid ? budget.current.ms : undefined));
      if (getBudget(account.user.uid) <= 0) {
        openAfk(null);
        return;
      }
    }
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
  }, [openAfk]);

  const stop = useCallback(
    (reset = false) => {
      const active = latest.current.timer;
      if (writing.current || pending.current) return;
      if (reset) active.reset();
      else active.pause();
      setNotice("");
      if (current.current) void sync(true, performance.now());
    },
    [sync],
  );

  function checkCountdown() {
    const challenge = pending.current;
    if (!challenge) return 0;
    return Math.min(afkRemaining(challenge.deadline, Date.now()), afkRemaining(challenge.monotonicDeadline, performance.now()));
  }

  const confirmAfk = useCallback(() => {
    if (!pending.current || writing.current || current.current) return;
    if (!checkCountdown()) {
      pending.current = null;
      setAfk(null);
      setNotice(AFK_TIMEOUT);
      return;
    }
    const user = latest.current.auth.user;
    if (!user) return;
    persistBudget(user.uid, newAfkBudget());
    pending.current = null;
    setAfk(null);
    setNotice("");
    void start();
  }, [start]);

  const testAfk = useCallback(() => {
    const run = current.current;
    if (run?.mode === "work" && !writing.current && !pending.current && performance.now() < run.deadline) openAfk(run);
  }, [openAfk]);

  const tick = useCallback(() => {
    if (pending.current) {
      const remaining = checkCountdown();
      if (!remaining) {
        pending.current = null;
        setAfk(null);
        setNotice(AFK_TIMEOUT);
      } else setAfk((previous) => previous?.remaining === remaining ? previous : { remaining });
      return;
    }
    const run = current.current;
    if (!run || writing.current) return;
    const at = performance.now();
    const action = syncAction(run, at, Date.now());
    if (action === "finish") void sync(true, run.deadline);
    else if (action === "renew") void renew(run);
    else if (action !== "wait" && afkCheckDue(run, at, getBudget(run.user.uid))) openAfk(run, at);
    else if (action === "heartbeat") void sync(false, at);
  }, [sync, renew, openAfk]);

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
    if (budget.current.uid && budget.current.uid !== uid) {
      budget.current = { uid: null, ms: null };
      pending.current = null;
      setAfk(null);
    }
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
    afk,
    confirmAfk,
    testAfk,
    notificationPermission,
    enableAfkNotifications,
  };
}

