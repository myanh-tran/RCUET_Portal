import { useState } from "react";
import { Pause, Play, RotateCcw, Timer, Trophy, Users } from "lucide-react";
import { formatCountdown } from "../lib/pomodoro.js";
import { formatStudyTime, sessionStatus, studyTotal } from "../lib/studyTime.js";

const filters = [["day", "Hôm nay"], ["week", "Tuần này"], ["month", "Tháng này"], ["all", "Tất cả"]];
const labels = { focus: "Đang học", break: "Đang nghỉ", idle: "Không hoạt động" };
const dots = { focus: "bg-emerald-500", break: "bg-amber-500", idle: "bg-slate-400" };

export function StudyPage({ room, auth }) {
  const [period, setPeriod] = useState("day");
  const { timer, rows, now, busy, error, boardError, loading } = room;
  const running = timer.status === "running";
  const ranked = rows.map((row) => ({
    ...row, score: studyTotal(row, period, now), presence: sessionStatus(row, now),
  })).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, "vi") || a.id.localeCompare(b.id));
  const active = ranked.filter((row) => row.presence === "focus").length;
  const me = rows.find((row) => row.id === auth.user?.uid);
  const locked = busy || running || room.checking;

  if (!auth.user) return (
    <main className="grid min-h-0 flex-1 place-items-center overflow-y-auto px-4 pb-20 pt-8">
      <section className="w-full max-w-md rounded-3xl border border-surface-line bg-surface-card p-8 text-center shadow-card">
        <Timer className="mx-auto mb-4 h-10 w-10 text-accent-700 dark:text-accent-300" />
        <h1 className="text-2xl font-semibold">Phòng học Pomodoro</h1>
        <p className="mt-3 text-sm text-slate-500">Đăng nhập để học cùng CLB và tham gia bảng xếp hạng.</p>
        <button className="btn-primary mt-6 h-11 w-full" onClick={auth.signIn} disabled={!auth.ready || auth.busy}>
          {auth.busy ? "Đang mở Google…" : "Đăng nhập bằng Google"}
        </button>
        {auth.error && <p role="alert" className="mt-3 text-sm text-rose-600 dark:text-rose-300">{auth.error}</p>}
      </section>
    </main>
  );

  return (
    <main className="scroll-thin min-h-0 flex-1 overflow-y-auto px-4 pb-24 pt-6 sm:px-6 sm:pb-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div><h1 className="text-2xl font-semibold tracking-tight">Phòng học Pomodoro</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Tập trung cùng các thành viên RCUET.</p></div>
          <span className="flex items-center gap-2 rounded-xl border border-surface-line bg-surface-card px-3 py-2 text-sm">
            <Users className="h-4 w-4 text-emerald-500" /> {active} đang học
          </span>
        </div>
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <section className="rounded-3xl border border-surface-line bg-surface-card p-5 shadow-card sm:p-8">
            <div className="text-center">
              <p className="text-sm font-semibold text-accent-700 dark:text-accent-300">{timer.mode === "work" ? "Tập trung" : "Nghỉ ngơi"}</p>
              <div className="mx-auto my-6 flex aspect-square w-full max-w-[17rem] flex-col items-center justify-center rounded-full border-4 border-accent-400/40 bg-surface-page">
                <p className="font-mono text-5xl font-semibold tabular-nums tracking-tight sm:text-6xl">{formatCountdown(timer.remaining)}</p>
                <p className="mt-2 text-xs text-slate-500">{room.checking ? "Chờ xác nhận" : running ? "Đang chạy" : "Tạm dừng / sẵn sàng"}</p>
              </div>
              <div className="flex justify-center gap-2">
                <button type="button" className="btn-primary min-w-32" disabled={busy || room.checking}
                  onClick={running ? timer.pause : timer.start}>
                  {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {running ? "Tạm dừng" : "Bắt đầu"}
                </button>
                <button type="button" className="btn" disabled={busy || room.checking} onClick={timer.reset}><RotateCcw className="h-4 w-4" /> Đặt lại</button>
              </div>
              {error && <p role="alert" className="mt-3 text-sm text-rose-600 dark:text-rose-300">{error}</p>}
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <label className="text-sm">Học (phút)
                <input className="mt-1 w-full rounded-xl border border-surface-line bg-surface-page px-3 py-2" type="number" min="1" max="120" disabled={locked || timer.status !== "idle"} value={timer.settings.workMinutes} onChange={(e) => timer.setWorkMinutes(e.target.value)} />
              </label>
              <label className="text-sm">Nghỉ (phút)
                <input className="mt-1 w-full rounded-xl border border-surface-line bg-surface-page px-3 py-2" type="number" min="1" max="60" disabled={locked || timer.status !== "idle"} value={timer.settings.breakMinutes} onChange={(e) => timer.setBreakMinutes(e.target.value)} />
              </label>
            </div>
            <label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={timer.settings.sound} onChange={(e) => timer.setSound(e.target.checked)} /> Âm thanh khi hết giờ</label>
            <p className="mt-4 border-t border-surface-line pt-4 text-sm text-slate-500">Hôm nay: <strong>{formatStudyTime(studyTotal(me || {}, "day", now))}</strong> học đã đồng bộ. Khi bắt đầu, tên Google của bạn xuất hiện với những người đã đăng nhập. Timer sẽ yêu cầu xác nhận ngẫu nhiên sau 8–12 phút tập trung.</p>
          </section>
          <section className="rounded-3xl border border-surface-line bg-surface-card p-4 shadow-card sm:p-6">
            <h2 className="flex items-center gap-2 text-xl font-semibold"><Trophy className="h-5 w-5 text-accent-700 dark:text-accent-300" /> Bảng xếp hạng</h2>
            <div className="my-4 grid grid-cols-4 gap-1 rounded-xl border border-surface-line bg-surface-page p-1">
              {filters.map(([id, label]) => <button key={id} type="button" aria-pressed={period === id} className={`rounded-lg px-1 py-2 text-xs font-semibold ${period === id ? "bg-accent-700/10 text-accent-700 dark:text-accent-300" : "text-slate-500"}`} onClick={() => setPeriod(id)}>{label}</button>)}
            </div>
            {boardError ? <p role="alert" className="py-6 text-sm text-rose-600 dark:text-rose-300">{boardError}</p> : loading ? <p className="py-6 text-center text-sm text-slate-500">Đang tải bảng xếp hạng…</p> : !ranked.length ? <p className="py-10 text-center text-sm text-slate-500">Chưa có ai bắt đầu học. Hãy là người đầu tiên!</p> : (
              <ol className="divide-y divide-surface-line">
                {ranked.map((row, index) => (
                  <li key={row.id} className={`flex items-center gap-3 rounded-lg px-2 py-3 ${row.id === auth.user.uid ? "bg-accent-700/5" : ""}`}>
                    <span className="w-7 shrink-0 text-center font-semibold tabular-nums">{["🥇", "🥈", "🥉"][index] || index + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{row.name}{row.id === auth.user.uid ? " (Bạn)" : ""}</p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><span className={`h-2 w-2 rounded-full ${dots[row.presence]}`} />{labels[row.presence]}</p>
                    </div>
                    <span className="shrink-0 text-right text-xs font-semibold tabular-nums sm:text-sm">{formatStudyTime(row.score)}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export function AfkCheck({ room }) {
  if (!room.checking) return null;
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="afk-title">
      <section className="w-full max-w-sm rounded-3xl border border-surface-line bg-surface-card p-6 text-center shadow-card">
        <Timer className="mx-auto mb-3 h-10 w-10 text-accent-700 dark:text-accent-300" />
        <h2 id="afk-title" className="text-xl font-semibold">Bạn vẫn đang học chứ?</h2>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Timer đã tạm dừng. Xác nhận để tiếp tục; thời gian chờ sẽ không được cộng.</p>
        <button className="btn-primary mt-6 w-full" onClick={room.confirm} disabled={room.busy}>Mình vẫn đang học</button>
        <button className="btn mt-2 w-full" onClick={room.dismiss} disabled={room.busy}>Dừng học</button>
      </section>
    </div>
  );
}
