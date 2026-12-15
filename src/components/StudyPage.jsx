import { useState } from "react";
import { LogIn, Pause, Play, RotateCcw, Timer, Trophy, Users, Volume2, VolumeX } from "lucide-react";
import { formatCountdown, phaseSeconds } from "../lib/pomodoro.js";
import { formatStudyTime, sessionStatus, studyTotal } from "../lib/studyTime.js";
import { Avatar, Card, Notice, Page, PageHeader, Segmented } from "./ui.jsx";

const FILTERS = [
  { id: "day", label: "Hôm nay" },
  { id: "week", label: "Tuần" },
  { id: "month", label: "Tháng" },
  { id: "all", label: "Tất cả" },
];
const LABELS = { focus: "Đang học", break: "Đang nghỉ", idle: "Không hoạt động" };
const DOTS = { focus: "bg-emerald-500", break: "bg-amber-500", idle: "bg-slate-300 dark:bg-slate-600" };
const RANK_STYLE = [
  "bg-amber-100 text-amber-800 dark:bg-amber-400/20 dark:text-amber-200",
  "bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-slate-200",
  "bg-orange-100 text-orange-800 dark:bg-orange-400/15 dark:text-orange-200",
];

const RADIUS = 108;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function TimerRing({ timer }) {
  const total = phaseSeconds(timer.mode, timer.settings) || 1;
  const progress = Math.min(1, Math.max(0, 1 - timer.remaining / total));
  const running = timer.status === "running";
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[16rem]">
      <svg viewBox="0 0 240 240" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="120" cy="120" r={RADIUS} fill="none" strokeWidth="10" className="stroke-black/[0.06] dark:stroke-white/[0.08]" />
        <circle
          cx="120"
          cy="120"
          r={RADIUS}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
          className={`transition-[stroke-dashoffset] duration-300 ease-linear ${timer.mode === "work" ? "stroke-accent-700 dark:stroke-accent-400" : "stroke-amber-500"}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="font-mono text-5xl font-semibold tabular-nums tracking-tight sm:text-[56px]">{formatCountdown(timer.remaining)}</p>
        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span className={`h-1.5 w-1.5 rounded-full ${running ? (timer.mode === "work" ? "bg-emerald-500" : "bg-amber-500") : "bg-slate-300 dark:bg-slate-600"}`} />
          {running ? (timer.mode === "work" ? "Đang tập trung" : "Đang nghỉ") : timer.status === "paused" ? "Tạm dừng" : "Sẵn sàng"}
        </p>
      </div>
    </div>
  );
}

function MinutesField({ label, value, max, disabled, onChange }) {
  return (
    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
      {label}
      <input
        className="mt-1 h-9 w-full rounded-lg border border-surface-line bg-surface-page px-3 text-sm font-medium text-slate-900 disabled:opacity-60 dark:text-white"
        type="number"
        min="1"
        max={max}
        disabled={disabled}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export function StudyPage({ room, auth }) {
  const [period, setPeriod] = useState("day");
  const { timer, rows, now, busy, error, notice, boardError, loading } = room;
  const running = timer.status === "running";
  const ranked = rows
    .map((row) => ({ ...row, score: studyTotal(row, period, now), presence: sessionStatus(row, now) }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, "vi") || a.id.localeCompare(b.id));
  const active = ranked.filter((row) => row.presence === "focus").length;
  const me = rows.find((row) => row.id === auth.user?.uid);
  const editable = !busy && !running && timer.status === "idle";

  if (!auth.user) {
    return (
      <Notice
        icon={Timer}
        title="Phòng học Pomodoro"
        actions={
          <>
            <button type="button" className="btn-primary h-11 w-full" onClick={auth.signIn} disabled={!auth.ready || auth.busy}>
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {auth.busy ? "Đang mở Google…" : "Đăng nhập bằng Google"}
            </button>
            {auth.error && (
              <p role="alert" className="text-sm text-rose-600 dark:text-rose-300">
                {auth.error}
              </p>
            )}
          </>
        }
      >
        Đăng nhập để học cùng thành viên câu lạc bộ và tham gia bảng xếp hạng.
      </Notice>
    );
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Học tập"
        title="Phòng học"
        description="Tập trung theo Pomodoro cùng các thành viên. Thời gian tập trung được cộng vào bảng xếp hạng."
        actions={
          <span className="inline-flex h-9 items-center gap-2 rounded-lg border border-surface-line bg-surface-card px-3 text-sm shadow-xs">
            <Users className="h-4 w-4 text-emerald-500" aria-hidden="true" />
            <span className="font-semibold tabular-nums">{active}</span> đang học
          </span>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7" bodyClassName="p-5 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                timer.mode === "work" ? "bg-accent-50 text-accent-700 dark:bg-accent-500/15 dark:text-accent-300" : "bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300"
              }`}
            >
              {timer.mode === "work" ? "Phiên tập trung" : "Giờ nghỉ"}
            </span>
            <button
              type="button"
              className="btn-ghost h-8 px-2 text-xs"
              onClick={() => timer.setSound(!timer.settings.sound)}
              aria-pressed={timer.settings.sound}
              title="Âm thanh khi hết giờ"
            >
              {timer.settings.sound ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
              {timer.settings.sound ? "Có âm báo" : "Tắt âm báo"}
            </button>
          </div>

          <div className="my-6">
            <TimerRing timer={timer} />
          </div>

          <div className="flex justify-center gap-2">
            <button type="button" className="btn-primary h-11 min-w-36 px-6" disabled={busy} onClick={running ? timer.pause : timer.start}>
              {running ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
              {running ? "Tạm dừng" : timer.status === "paused" ? "Tiếp tục" : "Bắt đầu"}
            </button>
            <button type="button" className="btn h-11 px-4" disabled={busy} onClick={timer.reset}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Đặt lại
            </button>
          </div>
          {error && (
            <p role="alert" className="mt-3 text-center text-sm text-rose-600 dark:text-rose-300">
              {error}
            </p>
          )}
          {!error && notice && (
            <p role="status" className="mx-auto mt-3 max-w-md text-center text-xs leading-5 text-amber-700 dark:text-amber-300">
              {notice}
            </p>
          )}

          <div className="mt-8 grid grid-cols-2 gap-3 border-t border-surface-line pt-5">
            <MinutesField label="Tập trung (phút)" value={timer.settings.workMinutes} max="120" disabled={!editable} onChange={timer.setWorkMinutes} />
            <MinutesField label="Nghỉ (phút)" value={timer.settings.breakMinutes} max="60" disabled={!editable} onChange={timer.setBreakMinutes} />
          </div>
          <p className="mt-4 text-xs leading-5 text-slate-500 dark:text-slate-400">
            Hôm nay bạn đã học <strong className="font-semibold text-slate-700 dark:text-slate-200">{formatStudyTime(studyTotal(me || {}, "day", now))}</strong>. Khi bắt
            đầu, tên Google của bạn hiện với những người đã đăng nhập.
          </p>
        </Card>

        <Card
          className="lg:col-span-5"
          title={
            <span className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-500" aria-hidden="true" />
              Bảng xếp hạng
            </span>
          }
        >
          <div className="p-3 sm:p-4">
            <Segmented items={FILTERS} value={period} onChange={setPeriod} label="Khoảng thời gian" size="sm" />
          </div>
          {boardError ? (
            <p role="alert" className="px-5 pb-6 text-sm text-rose-600 dark:text-rose-300">
              {boardError}
            </p>
          ) : loading ? (
            <div className="space-y-2 px-4 pb-4">
              {[0, 1, 2].map((key) => (
                <div key={key} className="skeleton h-11 rounded-lg" />
              ))}
            </div>
          ) : !ranked.length ? (
            <p className="px-5 pb-10 pt-4 text-center text-sm text-slate-500 dark:text-slate-400">Chưa có ai bắt đầu học. Hãy là người đầu tiên!</p>
          ) : (
            <ol className="divide-y divide-surface-line border-t border-surface-line">
              {ranked.map((row, index) => {
                const mine = row.id === auth.user.uid;
                return (
                  <li key={row.id} className={`flex items-center gap-3 px-4 py-2.5 sm:px-5 ${mine ? "bg-accent-50/60 dark:bg-accent-500/10" : ""}`}>
                    <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold tabular-nums ${RANK_STYLE[index] || "text-slate-400"}`}>{index + 1}</span>
                    <Avatar user={mine ? auth.user : { displayName: row.name }} size="h-7 w-7" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {row.name}
                        {mine ? " (Bạn)" : ""}
                      </p>
                      <p className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className={`h-1.5 w-1.5 rounded-full ${DOTS[row.presence]}`} />
                        {LABELS[row.presence]}
                      </p>
                    </div>
                    <span className="shrink-0 text-right text-xs font-semibold tabular-nums">{formatStudyTime(row.score)}</span>
                  </li>
                );
              })}
            </ol>
          )}
        </Card>
      </div>
    </Page>
  );
}
