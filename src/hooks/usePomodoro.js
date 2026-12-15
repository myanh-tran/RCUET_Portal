import { useCallback, useEffect, useRef, useState } from "react";
import { POMODORO_HISTORY_KEY, POMODORO_SETTINGS_KEY } from "../lib/config.js";
import { startTicker } from "../lib/ticker.js";
import {
  addWorkSession,
  defaultSettings,
  emptyHistory,
  parseHistory,
  parseSettings,
  phaseSeconds,
} from "../lib/pomodoro.js";

function readJson(key, fallback) {
  try {
    return localStorage.getItem(key);
  } catch {
    return fallback;
  }
}

function chime() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  const context = new Context();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = 660;
  gain.gain.setValueAtTime(0.0001, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.03, context.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.35);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.36);
  oscillator.onended = () => context.close();
}

export function usePomodoro() {
  const [settings, setSettings] = useState(() => parseSettings(readJson(POMODORO_SETTINGS_KEY)));
  const [history, setHistory] = useState(() => parseHistory(readJson(POMODORO_HISTORY_KEY)));
  const [mode, setMode] = useState("work");
  const [status, setStatus] = useState("idle");
  const [remaining, setRemaining] = useState(() => parseSettings(readJson(POMODORO_SETTINGS_KEY)).workMinutes * 60);
  const endsAt = useRef(0);
  const finishing = useRef(false);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const persistSettings = useCallback((next) => {
    setSettings(next);
    try {
      localStorage.setItem(POMODORO_SETTINGS_KEY, JSON.stringify(next));
    } catch {
      /* Settings still apply for this visit. */
    }
  }, []);

  const finishPhase = useCallback(() => {
    if (finishing.current) return;
    finishing.current = true;
    endsAt.current = 0;
    setStatus("paused");
    if (settingsRef.current.sound) chime();
    setMode((current) => {
      if (current === "work") {
        setHistory((previous) => {
          const next = addWorkSession(previous);
          try {
            localStorage.setItem(POMODORO_HISTORY_KEY, JSON.stringify(next));
          } catch {
            /* The count still updates on screen. */
          }
          return next;
        });
        setRemaining(phaseSeconds("break", settingsRef.current));
        return "break";
      }
      setRemaining(phaseSeconds("work", settingsRef.current));
      return "work";
    });
  }, []);

  useEffect(() => {
    if (status !== "running") return undefined;
    // A worker-driven tick keeps the phase end (and its chime) on time in background tabs.
    return startTicker(() => {
      const left = Math.ceil((endsAt.current - Date.now()) / 1000);
      if (left > 0) {
        setRemaining(left);
        return;
      }
      finishPhase();
    }, 250);
  }, [status, finishPhase]);

  const start = useCallback(() => {
    finishing.current = false;
    setRemaining((current) => {
      endsAt.current = Date.now() + current * 1000;
      return current;
    });
    setStatus("running");
  }, []);

  const pause = useCallback(() => {
    if (endsAt.current) {
      setRemaining(Math.max(0, Math.ceil((endsAt.current - Date.now()) / 1000)));
    }
    endsAt.current = 0;
    setStatus("paused");
  }, []);

  const reset = useCallback(() => {
    endsAt.current = 0;
    setStatus("idle");
    setMode("work");
    setRemaining(phaseSeconds("work", settingsRef.current));
  }, []);

  const setWorkMinutes = useCallback(
    (value) => {
      const next = { ...settingsRef.current, workMinutes: parseSettings(JSON.stringify({ ...settingsRef.current, workMinutes: value })).workMinutes };
      persistSettings(next);
      if (status === "idle" && mode === "work") setRemaining(next.workMinutes * 60);
    },
    [mode, persistSettings, status],
  );

  const setBreakMinutes = useCallback(
    (value) => {
      const next = { ...settingsRef.current, breakMinutes: parseSettings(JSON.stringify({ ...settingsRef.current, breakMinutes: value })).breakMinutes };
      persistSettings(next);
      if (status === "idle" && mode === "break") setRemaining(next.breakMinutes * 60);
    },
    [mode, persistSettings, status],
  );

  const setSound = useCallback(
    (sound) => {
      persistSettings({ ...settingsRef.current, sound: Boolean(sound) });
    },
    [persistSettings],
  );

  const clearHistory = useCallback(() => {
    const next = emptyHistory();
    setHistory(next);
    try {
      localStorage.setItem(POMODORO_HISTORY_KEY, JSON.stringify(next));
    } catch {
      /* The list still clears on screen. */
    }
  }, []);

  return {
    settings,
    history,
    mode,
    status,
    remaining,
    start,
    pause,
    reset,
    setWorkMinutes,
    setBreakMinutes,
    setSound,
    clearHistory,
  };
}
