import { CalendarDays, Library, MapPin, Sparkles } from "lucide-react";
import { eventStatus, formatEventSchedule, sortEvents } from "../lib/events.js";

export function HomePage({ events, onEnter, onOpenCalendar, onOpenShrine, notice = "" }) {
  const upcoming = sortEvents(events.events).filter((event) => eventStatus(event).upcoming).slice(0, 3);
  const featured = upcoming[0];

  return (
    <main className="scroll-thin min-h-0 flex-1 overflow-y-auto pb-16 sm:pb-0">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <section className="grid gap-6 rounded-2xl border border-surface-line bg-surface-card p-6 shadow-card sm:p-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="inline-flex rounded-full bg-accent-700/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-700 dark:bg-accent-400/15 dark:text-accent-300">
              RCUET Club
            </p>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">Cổng tài liệu học tập</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Kho tài liệu học tập của câu lạc bộ, sắp theo môn và năm. Lịch sinh hoạt nằm ngay cạnh, thư viện mở sau khi đăng nhập.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" className="btn-primary px-4" onClick={onEnter}>
                <Library className="h-4 w-4" aria-hidden="true" />
                Vào thư viện
              </button>
              <button type="button" className="btn px-4" onClick={() => onOpenCalendar()}>
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                Mở lịch sự kiện
              </button>
            </div>
            {notice && <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">{notice}</p>}
          </div>
          <div className="lg:col-span-5">
            {featured ? (
              <button
                type="button"
                onClick={() => onOpenCalendar(featured.startsAt)}
                className="flex h-full w-full flex-col justify-between rounded-2xl border border-surface-line bg-black/[0.025] p-5 text-left shadow-sm transition hover:border-accent-700 dark:bg-white/[0.03] dark:shadow-none"
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-accent-700 dark:text-accent-300">Sự kiện gần nhất</p>
                  <p className="mt-3 text-lg font-semibold leading-snug">{featured.title}</p>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{formatEventSchedule(featured)}</p>
                </div>
                <div className="mt-4">
                  {featured.place && (
                    <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <MapPin className="h-3.5 w-3.5 text-accent-700 dark:text-accent-300" aria-hidden="true" />
                      {featured.place}
                    </p>
                  )}
                  <p className="mt-2 text-xs font-semibold text-accent-700 dark:text-accent-300">Xem lịch →</p>
                </div>
              </button>
            ) : (
              <div className="rounded-2xl border border-dashed border-surface-line px-5 py-8 text-sm text-slate-500 dark:text-slate-400">
                Chưa có sự kiện sắp tới.
              </div>
            )}
          </div>
        </section>

        <button
          type="button"
          onClick={onOpenShrine}
          className="mt-6 flex w-full items-center gap-3 rounded-2xl border border-surface-line bg-surface-card px-4 py-3 text-left shadow-sm transition hover:border-accent-700 dark:shadow-none"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent-700/10 text-accent-700 dark:bg-accent-400/15 dark:text-accent-300">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold">Góc xin vía</span>
            <span className="block text-xs text-slate-500 dark:text-slate-400">Xoài Thần và Mèo Thần đang trực trước kỳ thi</span>
          </span>
        </button>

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
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {upcoming.map((event) => (
                <li key={event.id} className="h-full">
                  <button
                    type="button"
                    onClick={() => onOpenCalendar(event.startsAt)}
                    className="flex h-full w-full flex-col justify-between rounded-2xl border border-surface-line bg-surface-card p-4 text-left shadow-card hover:border-accent-700"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-accent-700 dark:text-accent-300">{eventStatus(event).label}</p>
                    <p className="mt-2 font-semibold">{event.title}</p>
                    <p className="mt-auto pt-3 text-xs text-slate-500 dark:text-slate-400">{formatEventSchedule(event)}</p>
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
