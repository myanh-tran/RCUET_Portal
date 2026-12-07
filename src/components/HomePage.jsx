import { CalendarDays, Library } from "lucide-react";
import { eventStatus, formatEventSchedule, sortEvents } from "../lib/events.js";

export function HomePage({ events, onEnter, onOpenCalendar, notice = "" }) {
  const upcoming = sortEvents(events.events).filter((event) => eventStatus(event).upcoming).slice(0, 3);

  return (
    <main className="scroll-thin min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <section className="rounded-3xl border border-surface-line bg-surface-card px-6 py-8 shadow-card sm:px-10 sm:py-12">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-700 dark:text-accent-300">RCUET Club</p>
          <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">Cổng tài liệu học tập</h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300 sm:text-base">
            Xem lịch hoạt động của câu lạc bộ, rồi vào thư viện khi bạn đã đăng nhập.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <button type="button" className="btn-primary h-12 px-5 text-base" onClick={onEnter}>
              <Library className="h-4 w-4" aria-hidden="true" />
              Vào thư viện
            </button>
            <button type="button" className="btn h-12 px-5 text-base" onClick={() => onOpenCalendar()}>
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              Mở lịch sự kiện
            </button>
          </div>
          {notice && <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">{notice}</p>}
        </section>

        <section className="mt-8" aria-labelledby="upcoming-heading">
          <div className="mb-3 flex items-end justify-between gap-3">
            <h2 id="upcoming-heading" className="text-lg font-semibold">Sự kiện sắp tới</h2>
            <button type="button" className="text-sm font-semibold text-accent-700 dark:text-accent-300" onClick={() => onOpenCalendar()}>
              Xem lịch đầy đủ
            </button>
          </div>
          {upcoming.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-surface-line px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Chưa có sự kiện sắp tới.
            </p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-3">
              {upcoming.map((event) => (
                <li key={event.id}>
                  <button
                    type="button"
                    onClick={() => onOpenCalendar(event.startsAt)}
                    className="h-full w-full rounded-2xl border border-surface-line bg-surface-card p-4 text-left shadow-card hover:border-accent-700"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-accent-700 dark:text-accent-300">{eventStatus(event).label}</p>
                    <p className="mt-2 font-semibold">{event.title}</p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{formatEventSchedule(event)}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
