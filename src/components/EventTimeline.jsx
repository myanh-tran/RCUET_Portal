import { CalendarDays, Clock, MapPin } from "lucide-react";
import { eventStatus, formatEventSchedule, sortEvents } from "../lib/events.js";

export function EventTimeline({ events, loading, error, onRetry, now = Date.now(), activeId = "", embedded = false }) {
  const ordered = sortEvents(events, now);
  const upcoming = ordered.filter((event) => eventStatus(event, now).upcoming);
  const past = ordered.filter((event) => !eventStatus(event, now).upcoming);

  return (
    <section
      id="su-kien"
      aria-labelledby={embedded ? undefined : "events-heading"}
      aria-label={embedded ? "Timeline sự kiện" : undefined}
      className={embedded ? "" : "mt-10 scroll-mt-6 border-t border-surface-line pt-8"}
    >
      {!embedded && (
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <h2 id="events-heading" className="flex items-center gap-2 text-xl font-semibold tracking-tight">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent-700 text-white">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
            </span>
            Sự kiện
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Lịch hoạt động của CLB</p>
        </div>
      </div>
      )}

      {loading && ordered.length === 0 && (
        <div className="space-y-3" aria-hidden="true">
          <div className="skeleton h-28 rounded-2xl" />
          <div className="skeleton h-28 rounded-2xl" />
        </div>
      )}

      {error && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-100">
          <p className="min-w-0 flex-1">{error}</p>
          <button type="button" className="btn" onClick={onRetry}>
            Thử lại
          </button>
        </div>
      )}

      {!loading && ordered.length === 0 && !error && (
        <p className="rounded-2xl border border-dashed border-surface-line px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
          Chưa có sự kiện.
        </p>
      )}

      {ordered.length > 0 && (
        <div className="space-y-6">
          {upcoming.length > 0 && <EventGroup label="Sắp tới" events={upcoming} now={now} activeId={activeId} />}
          {past.length > 0 && <EventGroup label="Đã diễn ra" events={past} now={now} activeId={activeId} muted />}
        </div>
      )}
    </section>
  );
}

function EventGroup({ label, events, now, activeId, muted = false }) {
  return (
    <div>
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</h3>
      <ol className={`relative ml-4 border-l-2 border-accent-400 dark:border-accent-300 ${muted ? "opacity-80" : ""}`}>
        {events.map((event) => {
          const status = eventStatus(event, now);
          const active = event.id === activeId;
          return (
            <li key={event.id} id={`event-${event.id}`} className="relative scroll-mt-24 pb-4 pl-6 last:pb-0 sm:pl-8">
              <span
                className={`absolute left-0 top-4 grid h-8 w-8 -translate-x-1/2 place-items-center rounded-full border-2 border-surface-page shadow-sm ${
                  status.upcoming ? "bg-accent-700 text-white" : "border-surface-line bg-surface-card text-accent-700 dark:text-accent-300"
                }`}
              >
                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <article
                className={`rounded-2xl border bg-surface-card p-4 shadow-card ${
                  status.upcoming ? "border-accent-300 dark:border-accent-700/50" : "border-surface-line"
                } ${active ? "ring-2 ring-accent-700 dark:ring-accent-300" : ""}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      status.upcoming
                        ? "bg-accent-50 text-accent-800 dark:bg-accent-500/15 dark:text-accent-300"
                        : "bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-300"
                    }`}
                  >
                    {status.label}
                  </span>
                  <p className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <time dateTime={new Date(event.startsAt).toISOString()}>{formatEventSchedule(event)}</time>
                  </p>
                </div>
                <h4 className="mt-2 text-base font-semibold leading-snug">{event.title}</h4>
                {event.description && <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{event.description}</p>}
                {event.place && (
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-accent-700 dark:text-accent-300" aria-hidden="true" />
                    {event.place}
                  </p>
                )}
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
