import { ArrowRight, Bookmark, CalendarDays, ChevronRight, Clock, FileText, LogIn, MapPin, Sparkles, Timer } from "lucide-react";
import { eventStatus, formatEventSchedule, sortEvents } from "../lib/events.js";
import { PostFeed } from "./PostFeed.jsx";
import { Card, DateBlock, IconTile, LinkButton, Page, PageHeader } from "./ui.jsx";

function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 11) return "Chào buổi sáng";
  if (hour < 14) return "Chào buổi trưa";
  if (hour < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
}

// Vietnamese names put the given name last: "Nguyễn Văn An" -> "An".
function givenName(user) {
  const name = String(user?.displayName || "").trim();
  return name ? name.split(/\s+/).pop() : "";
}

function todayLine(date = new Date()) {
  const text = new Intl.DateTimeFormat("vi-VN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(date);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function timeLabel(event) {
  if (!event.hasTime) return "Cả ngày";
  const date = new Date(event.startsAt);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function StatTile({ icon, tone, label, value, hint, onClick }) {
  return (
    <button type="button" onClick={onClick} className="card-link group flex min-w-0 flex-col items-start gap-3 p-4 text-left sm:flex-row">
      <IconTile icon={icon} tone={tone} />
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">{label}</span>
        <span className="mt-0.5 block text-2xl font-semibold tabular-nums tracking-tight">{value}</span>
        {hint && <span className="mt-0.5 block truncate text-xs text-slate-400 dark:text-slate-500">{hint}</span>}
      </span>
      <ChevronRight
        className="mt-1 hidden h-4 w-4 shrink-0 text-slate-300 transition-transform sm:block duration-150 ease-out group-hover:translate-x-0.5 group-hover:text-accent-700 dark:text-slate-600 dark:group-hover:text-accent-300"
        aria-hidden="true"
      />
    </button>
  );
}

function UpcomingCard({ events, onOpenCalendar }) {
  const upcoming = sortEvents(events.events).filter((event) => eventStatus(event).upcoming).slice(0, 4);
  return (
    <Card title="Sự kiện sắp tới" action={<LinkButton onClick={() => onOpenCalendar()}>Mở lịch</LinkButton>}>
      {events.loading && upcoming.length === 0 ? (
        <div className="space-y-3 p-4">
          <div className="skeleton h-12 rounded-lg" />
          <div className="skeleton h-12 rounded-lg" />
        </div>
      ) : upcoming.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-slate-500 dark:text-slate-400">Chưa có sự kiện sắp tới.</p>
      ) : (
        <ul className="divide-y divide-surface-line">
          {upcoming.map((event) => {
            const status = eventStatus(event);
            return (
              <li key={event.id}>
                <button
                  type="button"
                  onClick={() => onOpenCalendar(event.startsAt)}
                  title={formatEventSchedule(event)}
                  className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors duration-150 ease-out hover:bg-black/[0.02] dark:hover:bg-white/[0.03] sm:px-5"
                >
                  <DateBlock startsAt={event.startsAt} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="truncate text-sm font-semibold">{event.title}</span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                          status.days <= 1 ? "bg-brand/10 text-brand" : "bg-accent-50 text-accent-700 dark:bg-accent-500/15 dark:text-accent-300"
                        }`}
                      >
                        {status.label}
                      </span>
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {timeLabel(event)}
                      </span>
                      {event.place && (
                        <span className="inline-flex min-w-0 items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{event.place}</span>
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function StudyCard({ pomodoro, onOpen }) {
  const running = pomodoro.status === "running";
  const idle = pomodoro.status === "idle";
  return (
    <Card title="Phòng học" action={<LinkButton onClick={onOpen}>Vào phòng</LinkButton>}>
      <div className="flex items-center gap-4 p-4 sm:p-5">
        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-[3px] border-accent-700/15 dark:border-accent-300/20">
          <Timer className={`h-6 w-6 ${running ? "text-accent-700 dark:text-accent-300" : "text-slate-400"}`} aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-2xl font-semibold tabular-nums">{pomodoro.label}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {idle ? "Sẵn sàng cho một phiên tập trung" : running ? (pomodoro.mode === "work" ? "Đang tập trung" : "Đang nghỉ") : "Đang tạm dừng"}
            {pomodoro.today > 0 ? ` · ${pomodoro.today} phiên hôm nay` : ""}
          </p>
        </div>
      </div>
    </Card>
  );
}

function ShrineCard({ onOpen }) {
  return (
    <button type="button" onClick={onOpen} className="card-link group relative w-full overflow-hidden p-5 text-left">
      <span
        className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-amber-300/25 blur-2xl dark:bg-amber-400/10"
        aria-hidden="true"
      />
      <span className="relative flex items-start gap-3">
        <IconTile icon={Sparkles} tone="amber" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">Góc xin vía</span>
          <span className="mt-1 block text-xs leading-5 text-slate-500 dark:text-slate-400">
            Mèo Thần và Xoài Thần đang trực. Rút một quẻ trước giờ thi cho nhẹ lòng.
          </span>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-accent-700 dark:text-accent-300">
            Xin quẻ
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 ease-out group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </span>
      </span>
    </button>
  );
}

export function HomePage({ auth, canModerate, events, posts, stats, pomodoro, onNavigate, onOpenCalendar }) {
  const name = givenName(auth.user);
  const title = auth.user ? `${greeting()}${name ? `, ${name}` : ""}` : "Chào mừng đến RCUET Portal";

  return (
    <Page>
      <PageHeader
        eyebrow={todayLine()}
        title={title}
        description="Tài liệu học tập, lịch sinh hoạt và thông báo của câu lạc bộ, gom về một nơi."
        actions={
          <>
            <button type="button" className="btn" onClick={() => onOpenCalendar()}>
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              Lịch sự kiện
            </button>
            <button type="button" className="btn-primary" onClick={() => onNavigate("library")}>
              Vào thư viện
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        }
      />

      {!auth.user && auth.ready && (
        <div className="motion-pop mb-6 flex flex-col gap-3 rounded-xl border border-accent-700/20 bg-accent-50 px-4 py-4 dark:border-accent-300/15 dark:bg-accent-500/10 sm:flex-row sm:items-center sm:px-5">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-accent-800 dark:text-accent-300">Đăng nhập để dùng đầy đủ cổng thông tin</p>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">Dùng Gmail VNU đã được duyệt để mở thư viện tài liệu và phòng học Pomodoro.</p>
            {auth.error && <p className="mt-1 text-sm text-rose-600 dark:text-rose-300">{auth.error}</p>}
          </div>
          <button type="button" className="btn-primary shrink-0" onClick={auth.signIn} disabled={auth.busy}>
            <LogIn className="h-4 w-4" aria-hidden="true" />
            {auth.busy ? "Đang mở Google…" : "Đăng nhập bằng Google"}
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          icon={FileText}
          label="Tài liệu"
          value={stats.files ?? "—"}
          hint={stats.folders != null ? `${stats.folders} thư mục` : "Đang tải thư viện…"}
          onClick={() => onNavigate("library")}
        />
        <StatTile
          icon={CalendarDays}
          tone="brand"
          label="Sự kiện tháng này"
          value={stats.eventsThisMonth}
          hint={stats.nextEventHint}
          onClick={() => onOpenCalendar()}
        />
        <StatTile
          icon={Timer}
          tone="slate"
          label="Phiên Pomodoro hôm nay"
          value={pomodoro.today}
          hint={`Mỗi phiên ${stats.workMinutes} phút`}
          onClick={() => onNavigate("study")}
        />
        <StatTile
          icon={Bookmark}
          tone="amber"
          label="Đã đánh dấu"
          value={stats.marks}
          hint="Tài liệu và thư mục"
          onClick={() => onNavigate("marks")}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">{posts && <PostFeed posts={posts} auth={auth} canModerate={canModerate} />}</div>
        <div className="space-y-6">
          <UpcomingCard events={events} onOpenCalendar={onOpenCalendar} />
          <StudyCard pomodoro={pomodoro} onOpen={() => onNavigate("study")} />
          <ShrineCard onOpen={() => onNavigate("shrine")} />
        </div>
      </div>
    </Page>
  );
}
