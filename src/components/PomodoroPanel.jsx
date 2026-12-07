import { Pause, Play, RotateCcw, Trash2 } from "lucide-react";
import { formatCountdown, listHistory } from "../lib/pomodoro.js";

export function PomodoroPanel({ timer, onClose }) {
  const rows = listHistory(timer.history);
  const today = rows.find((row) => row.label === "Hôm nay")?.count || 0;
  const running = timer.status === "running";
  const locked = running;

  return (
    <section
      className="panel fixed right-3 top-[4.75rem] z-[65] w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl border border-surface-line bg-surface-card p-4 shadow-card"
      aria-label="Đồng hồ Pomodoro"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{timer.mode === "work" ? "Làm việc" : "Nghỉ"}</p>
          <p className="font-mono text-4xl font-semibold tabular-nums tracking-tight" aria-live="polite">
            {formatCountdown(timer.remaining)}
          </p>
        </div>
        <button type="button" className="btn h-9 px-2 text-xs" onClick={onClose}>
          Đóng
        </button>
      </div>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Hôm nay: {today} phiên</p>
      <div className="mt-3 flex gap-2">
        {running ? (
          <button type="button" className="btn-primary flex-1" onClick={timer.pause}>
            <Pause className="h-4 w-4" aria-hidden="true" />
            Pause
          </button>
        ) : (
          <button type="button" className="btn-primary flex-1" onClick={timer.start}>
            <Play className="h-4 w-4" aria-hidden="true" />
            Start
          </button>
        )}
        <button type="button" className="btn" onClick={timer.reset}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Làm việc (phút)
          <input
            type="number"
            min="1"
            max="120"
            disabled={locked}
            value={timer.settings.workMinutes}
            onChange={(event) => timer.setWorkMinutes(event.target.value)}
            className="mt-1 w-full rounded-lg border border-surface-line bg-surface-page px-2 py-1.5 text-sm disabled:opacity-60"
          />
        </label>
        <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Nghỉ (phút)
          <input
            type="number"
            min="1"
            max="60"
            disabled={locked}
            value={timer.settings.breakMinutes}
            onChange={(event) => timer.setBreakMinutes(event.target.value)}
            className="mt-1 w-full rounded-lg border border-surface-line bg-surface-page px-2 py-1.5 text-sm disabled:opacity-60"
          />
        </label>
      </div>
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={timer.settings.sound} onChange={(event) => timer.setSound(event.target.checked)} />
        Âm thanh khi hết giờ
      </label>
      <div className="mt-4 border-t border-surface-line pt-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold">Lịch sử</p>
          <button type="button" className="btn h-8 px-2 text-xs" onClick={timer.clearHistory} disabled={!rows.length}>
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Xóa lịch sử
          </button>
        </div>
        {rows.length ? (
          <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto text-sm">
            {rows.map((row) => (
              <li key={row.key} className="flex items-center justify-between gap-3 rounded-lg px-1 py-1">
                <span>{row.label}</span>
                <span className="font-mono tabular-nums text-slate-500">{row.count} phiên</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Chưa có phiên nào được hoàn thành.</p>
        )}
      </div>
    </section>
  );
}
