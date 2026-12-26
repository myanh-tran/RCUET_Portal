import { useState } from "react";
import { Clock3, LogIn, Pause, Play, RotateCcw, Timer, Trophy, Users, Volume2, VolumeX } from "lucide-react";
import { clampMinutes, formatCountdown, phaseSeconds, MAX_WORK_MINUTES } from "../lib/pomodoro.js";
import { formatStudyTime, rankStudyRows, studyTotal } from "../lib/studyTime.js";
import { skinLevel, skinPosition, SKIN_OPTIONS } from "../lib/studySkin.js";
import { Avatar, Card, Notice, Page, PageHeader, Segmented } from "./ui.jsx";

const FILTERS = [
  { id: "day", label: "Hôm nay" },
  { id: "week", label: "Tuần" },
  { id: "month", label: "Tháng" },
  { id: "all", label: "Tất cả" },
];
const SORTS = [
  { id: "time", label: "Thời gian", icon: Trophy },
  { id: "active", label: "Đang học", icon: Users },
];
const LABELS = { focus: "Đang học", break: "Đang nghỉ", idle: "Không hoạt động" };
const DOTS = { focus: "bg-emerald-500", break: "bg-amber-500", idle: "bg-slate-300 dark:bg-slate-600" };
const RANK_STYLE = [
  "bg-amber-100 text-amber-800 dark:bg-amber-400/20 dark:text-amber-200",
  "bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-slate-200",
  "bg-orange-100 text-orange-800 dark:bg-orange-400/15 dark:text-orange-200",
];

const SKIN_KEY = "rcuet.study.skin-preview.v1";
const SKIN_TEST_ENABLED = import.meta.env.DEV || (
  typeof window !== "undefined" &&
  /^rcuet-portal-git-feature-study-lobby-grid-[a-z0-9-]+\.vercel\.app$/.test(window.location.hostname)
);

function initialSkin() {
  try {
    const value = localStorage.getItem(SKIN_KEY);
    return SKIN_OPTIONS.some((option) => option.id === value) ? value : "duck";
  } catch {
    return "duck";
  }
}

const RADIUS = 108;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function TimerRing({ timer }) {
  const total = phaseSeconds(timer.mode, timer.settings) || 1;
  const progress = Math.min(1, Math.max(0, 1 - timer.remaining / total));
  const running = timer.status === "running";
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[13rem]">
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
        <p className="font-mono text-4xl font-semibold tabular-nums tracking-tight sm:text-5xl">{formatCountdown(timer.remaining)}</p>
        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span className={`h-1.5 w-1.5 rounded-full ${running ? (timer.mode === "work" ? "bg-emerald-500" : "bg-amber-500") : "bg-slate-300 dark:bg-slate-600"}`} />
          {running ? (timer.mode === "work" ? "Đang tập trung" : "Đang nghỉ") : timer.status === "paused" ? "Tạm dừng" : "Sẵn sàng"}
        </p>
      </div>
    </div>
  );
}

function MinutesField({ label, value, max, disabled, onChange }) {
  const [draft, setDraft] = useState(null);
  return (
    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
      {label}
      <input
        className="mt-1 h-9 w-full rounded-lg border border-surface-line bg-surface-page px-3 text-sm font-medium text-slate-900 disabled:opacity-60 dark:text-white"
        type="number"
        min="1"
        max={max}
        step="1"
        disabled={disabled}
        value={draft ?? value}
        onFocus={() => setDraft(String(value))}
        onChange={(event) => {
          const next = event.target.value;
          setDraft(next);
          const number = Number(next);
          if (next !== "" && Number.isInteger(number) && number >= 1 && number <= Number(max)) onChange(number);
        }}
        onBlur={() => {
          if (draft !== null && !disabled) onChange(clampMinutes(draft, value, Number(max)));
          setDraft(null);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
      />
    </label>
  );
}

export function StudyPage({ room, auth }) {
  const [period, setPeriod] = useState("day");
  const [sort, setSort] = useState("active");
  const [skin, setSkin] = useState(initialSkin);
  const [testHours, setTestHours] = useState("real");
  function changeSkin(value) {
    setSkin(value);
    try { localStorage.setItem(SKIN_KEY, value); } catch { /* Storage may be blocked. */ }
  }
  const { timer, rows, now, busy, error, notice, boardError, loading, afk, confirmAfk, testAfk, notificationPermission, enableAfkNotifications } = room;
  const running = timer.status === "running";
  const ranked = rankStudyRows(rows, period, now, sort);
  const active = ranked.filter((row) => row.presence === "focus").length;
  const me = rows.find((row) => row.id === auth.user?.uid);
  const editable = !busy && !afk && !running && timer.status === "idle";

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
    <Page wide>
      <PageHeader
        title="Phòng học Pomodoro"
        description="Học cùng các thành viên RCUET."
        actions={
          <span className="inline-flex h-9 items-center gap-2 rounded-lg border border-surface-line bg-surface-card px-3 text-sm shadow-xs">
            <Users className="h-4 w-4 text-emerald-500" aria-hidden="true" />
            <span className="font-semibold tabular-nums">{active}</span> đang học
          </span>
        }
      />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(250px,310px)_minmax(0,1fr)]">
        <Card className="lg:sticky lg:top-4" bodyClassName="p-4 sm:p-5">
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

          <div className="my-4">
            <TimerRing timer={timer} />
          </div>

          <div className="flex justify-center gap-2">
            <button type="button" className="btn-primary h-11 min-w-0 flex-1 px-3" disabled={busy || !!afk} onClick={running ? timer.pause : timer.start}>
              {running ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
              {running ? "Tạm dừng" : timer.status === "paused" ? "Tiếp tục" : "Bắt đầu"}
            </button>
            <button type="button" className="btn h-11 px-3" disabled={busy || !!afk} onClick={timer.reset}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Đặt lại
            </button>
          </div>
          {afk && (
            <div role="alert" className="mt-4 rounded-xl border border-amber-500/50 bg-amber-500/10 p-3 text-center">
              <p className="font-semibold text-sm">Bạn vẫn đang học chứ?</p>
              <p className="mt-1 text-xs">Timer tạm dừng; xác nhận để tiếp tục. Thời gian chờ không được tính.</p>
              <p className="my-2 font-mono text-2xl font-semibold tabular-nums">{formatCountdown(afk.remaining)}</p>
              <button type="button" className="btn-primary w-full h-10" disabled={busy} onClick={confirmAfk}>Tôi vẫn đang học</button>
            </div>
          )}
          {notificationPermission === "default" && (
            <button type="button" className="btn-ghost mt-2 w-full text-xs" onClick={enableAfkNotifications}>Bật thông báo kiểm tra AFK</button>
          )}
          {SKIN_TEST_ENABLED && running && timer.mode === "work" && !afk && (
            <button type="button" className="btn-ghost mt-2 w-full text-xs" disabled={busy} onClick={testAfk}>Test kiểm tra AFK</button>
          )}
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

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-surface-line pt-5">
            <MinutesField label="Tập trung (phút)" value={timer.settings.workMinutes} max={MAX_WORK_MINUTES} disabled={!editable} onChange={timer.setWorkMinutes} />
            <MinutesField label="Nghỉ (phút)" value={timer.settings.breakMinutes} max="60" disabled={!editable} onChange={timer.setBreakMinutes} />
          </div>
          <p className="mt-4 text-xs leading-5 text-slate-500 dark:text-slate-400">
            Hôm nay bạn đã học <strong className="font-semibold text-slate-700 dark:text-slate-200">{formatStudyTime(studyTotal(me || {}, "day", now))}</strong>. Khi bắt
            đầu, tên Google của bạn hiện với những người đã đăng nhập.
          </p>
        </Card>

        <section className="min-w-0" aria-labelledby="study-members-heading">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 id="study-members-heading" className="flex items-center gap-2 text-lg font-semibold">
              <Users className="h-5 w-5 text-accent-700 dark:text-accent-300" aria-hidden="true" />
              Thành viên học tập
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">{ranked.length} thành viên</span>
          </div>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Segmented className="max-w-full flex-1" items={FILTERS} value={period} onChange={setPeriod} label="Khoảng thời gian" size="sm" />
            <Segmented className="max-w-full flex-1" items={SORTS} value={sort} onChange={setSort} label="Sắp xếp thành viên" size="sm" />
          </div>
          <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2">
            <label htmlFor="study-skin" className="text-xs font-medium text-slate-500 dark:text-slate-400">Skin hiển thị</label>
            <select id="study-skin" value={skin} onChange={(event) => changeSkin(event.target.value)} className="h-8 rounded-lg border border-surface-line bg-surface-card px-2 text-xs font-medium">
              {SKIN_OPTIONS.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
            </select>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Lên cấp theo giờ học hôm nay · Chỉ áp dụng trên trình duyệt này</span>
            {SKIN_TEST_ENABLED && skin !== "avatar" && (
              <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-surface-line bg-surface-card px-3 py-2">
                <label htmlFor="study-skin-test-hours" className="text-xs font-medium">Giờ học giả lập</label>
                <select
                  id="study-skin-test-hours"
                  value={testHours}
                  onChange={(event) => setTestHours(event.target.value)}
                  className="h-8 rounded-lg border border-surface-line bg-surface-page px-2 text-xs font-medium"
                >
                  <option value="real">Thời gian thật</option>
                  {Array.from({ length: 13 }, (_, hours) => <option key={hours} value={String(hours)}>{hours} giờ</option>)}
                </select>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Chỉ đổi skin, không cộng giờ vào bảng xếp hạng.</span>
              </div>
            )}
          </div>
          {boardError ? (
            <Card bodyClassName="p-5"><p role="alert" className="text-sm text-rose-600 dark:text-rose-300">{boardError}</p></Card>
          ) : loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {[0, 1, 2, 3].map((key) => <div key={key} className="skeleton h-40 rounded-2xl" />)}
            </div>
          ) : !ranked.length ? (
            <Card bodyClassName="p-8 text-center">
              <Users className="mx-auto mb-3 h-8 w-8 text-slate-400" aria-hidden="true" />
              <p className="text-sm font-medium">Chưa có ai bắt đầu học</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Hãy là người đầu tiên!</p>
            </Card>
          ) : (
            <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4" aria-label={sort === "time" ? "Bảng xếp hạng theo thời gian" : "Thành viên đang học trước"}>
              {ranked.map((row) => {
                const mine = row.id === auth.user.uid;
                const focused = row.presence === "focus";
                const resting = row.presence === "break";
                const level = skinLevel(SKIN_TEST_ENABLED && testHours !== "real" ? Number(testHours) * 3600000 : studyTotal(row, "day", now));
                return (
                  <li key={row.id} className={`relative flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-surface-card text-center shadow-xs transition-colors ${focused ? "border-emerald-500/60" : resting ? "border-amber-400/50" : "border-surface-line"}`}>
                    <div className={`relative flex items-center justify-center px-2 pt-5 pb-3 ${skin === "avatar" ? "min-h-[102px]" : "min-h-[132px]"} ${focused ? "bg-emerald-500/10" : resting ? "bg-amber-500/10" : "bg-surface-page"}`}>
                      <span title="Hạng theo thời gian học" className={`absolute left-2 top-2 grid h-6 min-w-6 place-items-center rounded-full px-1 text-[11px] font-semibold tabular-nums ${RANK_STYLE[row.rank - 1] || "bg-surface-card text-slate-500 dark:text-slate-300"}`}>#{row.rank}</span>
                      {mine && <span className="absolute right-2 top-2 rounded-full bg-accent-700 px-2 py-0.5 text-[10px] font-semibold text-white">Bạn</span>}
                      {skin === "avatar" ? (
                        <div className={`rounded-full p-1.5 [&>span]:text-xl ${focused ? "ring-2 ring-emerald-500" : resting ? "ring-2 ring-amber-400" : "ring-1 ring-surface-line"}`}>
                          <Avatar user={mine ? auth.user : { displayName: row.name }} size="h-14 w-14" />
                        </div>
                      ) : (
                        <div className="flex min-w-0 flex-col items-center gap-0.5">
                          <div
                            role="img"
                            aria-label={`${SKIN_OPTIONS.find((option) => option.id === skin)?.label} cấp ${level}`}
                            className="aspect-square w-24 max-w-full bg-no-repeat sm:w-28"
                            style={{ backgroundImage: `url(/skins/${skin}.webp)`, backgroundSize: "400% 300%", backgroundPosition: skinPosition(level) }}
                          />
                          <span className="text-[10px] font-medium tabular-nums text-slate-500 dark:text-slate-400">Lv. {level}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col items-center gap-1 px-2.5 py-3">
                      <p title={row.name} className="w-full flex-1 whitespace-normal break-words text-xs font-semibold leading-snug [overflow-wrap:anywhere] sm:text-sm">{row.name}</p>
                      <p className="flex items-center gap-1 font-mono text-xs font-semibold tabular-nums sm:text-sm">
                        <Clock3 className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                        {formatStudyTime(row.score)}
                      </p>
                      <span className={`mt-1 inline-flex items-center gap-1 text-[10px] font-medium sm:text-xs ${focused ? "text-emerald-700 dark:text-emerald-300" : resting ? "text-amber-700 dark:text-amber-300" : "text-slate-500 dark:text-slate-400"}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${DOTS[row.presence]}`} />
                        {LABELS[row.presence]}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </Page>
  );
}
