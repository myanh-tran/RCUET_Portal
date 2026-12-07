import { useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Clock, MapPin } from "lucide-react";
import { EventTimeline } from "./EventTimeline.jsx";
import { eventsOnDay, monthCells, periodLabel, sameDay, shiftCursor, startOfDay, weekCells, weekdayLabels } from "../lib/calendar.js";
import { formatEventSchedule } from "../lib/events.js";

const MODES = [
  { id: "month", label: "Tháng" },
  { id: "week", label: "Tuần" },
  { id: "day", label: "Ngày" },
  { id: "timeline", label: "Timeline" },
];

const MODE_KEY = "rcuet-calendar-mode";

function readMode() {
  try {
    const stored = sessionStorage.getItem(MODE_KEY);
    return MODES.some((mode) => mode.id === stored) ? stored : "month";
  } catch {
    return "month";
  }
}

export function CalendarPage({ events, focusAt = 0 }) {
  const [mode, setMode] = useState(readMode);
  const [cursor, setCursor] = useState(() => startOfDay(focusAt || Date.now()));
  const today = useMemo(() => startOfDay(Date.now()), []);

  useEffect(() => {
    if (!focusAt) return;
    setCursor(startOfDay(focusAt));
    setMode((current) => (current === "timeline" ? "day" : current));
  }, [focusAt]);

  useEffect(() => {
    try {
      sessionStorage.setItem(MODE_KEY, mode);
    } catch {
      /* The chosen view still lasts for this visit. */
    }
  }, [mode]);

  const selectedEvents = eventsOnDay(events.events, cursor);

  return (
    <main className="scroll-thin min-h-0 flex-1 overflow-y-auto pb-16 sm:pb-0">
      <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Lịch sự kiện</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Lịch hoạt động của CLB</p>
          </div>
          <div className="flex rounded-xl border border-surface-line bg-surface-card p-1" role="tablist" aria-label="Kiểu xem lịch">
            {MODES.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={mode === item.id}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold sm:px-3 sm:text-sm ${
                  mode === item.id ? "bg-accent-700 text-white" : "text-slate-600 hover:bg-accent-50 dark:text-slate-300 dark:hover:bg-accent-500/10"
                }`}
                onClick={() => setMode(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {events.error && (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-100">
            <p className="min-w-0 flex-1">{events.error}</p>
            <button type="button" className="btn" onClick={events.reload}>
              Thử lại
            </button>
          </div>
        )}

        {mode !== "timeline" && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="min-w-0 truncate text-base font-semibold capitalize sm:text-lg">{periodLabel(cursor, mode)}</h2>
            <div className="inline-flex overflow-hidden rounded-xl border border-surface-line bg-surface-card shadow-sm dark:shadow-none">
              <button type="button" className="inline-flex h-9 w-9 items-center justify-center border-r border-surface-line hover:bg-accent-50 dark:hover:bg-white/5" onClick={() => setCursor((value) => shiftCursor(value, mode, -1))} aria-label="Kỳ trước">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button type="button" className="h-9 px-3 text-sm font-medium hover:bg-accent-50 dark:hover:bg-white/5" onClick={() => setCursor(today)}>
                Hôm nay
              </button>
              <button type="button" className="inline-flex h-9 w-9 items-center justify-center border-l border-surface-line hover:bg-accent-50 dark:hover:bg-white/5" onClick={() => setCursor((value) => shiftCursor(value, mode, 1))} aria-label="Kỳ sau">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        <div className="mt-4">
          {events.loading && events.events.length === 0 ? (
            <div className="skeleton h-80 rounded-2xl" />
          ) : mode === "timeline" ? (
            <EventTimeline embedded events={events.events} loading={events.loading} error="" onRetry={events.reload} />
          ) : mode === "day" ? (
            <DayDetail day={cursor} events={selectedEvents} />
          ) : (
            <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-5">
              <div className="lg:col-span-8">
                {mode === "month" ? (
                  <MonthGrid cursor={cursor} today={today} events={events.events} onSelect={setCursor} />
                ) : (
                  <WeekGrid cursor={cursor} today={today} events={events.events} onSelect={setCursor} />
                )}
              </div>
              <div className="lg:sticky lg:top-4 lg:col-span-4">
                <DayDetail day={cursor} events={selectedEvents} />
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function MonthGrid({ cursor, today, events, onSelect }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-surface-line bg-surface-line shadow-card">
      <div className="grid grid-cols-7 bg-surface-card text-center text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-200">
        {weekdayLabels().map((label) => (
          <div key={label} className="px-1 py-2">
            {label}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-px">
        {monthCells(cursor).map((day) => {
          const items = eventsOnDay(events, day);
          const outside = day.getMonth() !== cursor.getMonth();
          const selected = sameDay(day, cursor);
          const isToday = sameDay(day, today);
          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => onSelect(day)}
              className={`flex min-h-16 flex-col items-start justify-start bg-surface-card p-1 text-left sm:min-h-24 sm:p-1.5 ${
                outside ? "opacity-40" : ""
              } ${selected ? "ring-1 ring-inset ring-accent-600" : "hover:bg-accent-50/70 dark:hover:bg-white/5"}`}
            >
              <span
                className={`inline-grid h-6 w-6 place-items-center rounded-full text-xs font-semibold ${
                  selected
                    ? "bg-accent-700 text-white"
                    : isToday
                      ? "text-accent-700 ring-1 ring-accent-600 dark:text-accent-300"
                      : ""
                }`}
              >
                {day.getDate()}
              </span>
              <span className="mt-1 hidden w-full min-w-0 space-y-1 sm:block">
                {items.slice(0, 2).map((event) => (
                  <span key={event.id} className="block truncate rounded-md bg-accent-700/10 px-1 py-0.5 text-[10px] font-medium text-accent-800 dark:text-accent-300">
                    {event.title}
                  </span>
                ))}
                {items.length > 2 && <span className="block text-[10px] text-slate-500">+{items.length - 2}</span>}
              </span>
              {items.length > 0 && (
                <span className="mt-1 flex gap-0.5 sm:hidden" aria-hidden="true">
                  {items.slice(0, 3).map((event) => (
                    <span key={event.id} className="h-1.5 w-1.5 rounded-full bg-accent-700" />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function WeekGrid({ cursor, today, events, onSelect }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-surface-line bg-surface-line shadow-card">
      <div className="grid min-w-[44rem] grid-cols-7 gap-px">
        {weekCells(cursor).map((day, index) => {
          const items = eventsOnDay(events, day);
          const selected = sameDay(day, cursor);
          const isToday = sameDay(day, today);
          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => onSelect(day)}
              className={`flex min-h-48 flex-col items-start justify-start bg-surface-card p-2 text-left ${
                selected ? "ring-1 ring-inset ring-accent-600" : ""
              }`}
            >
              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">{weekdayLabels()[index]}</span>
              <span
                className={`mt-1 inline-grid h-7 w-7 place-items-center rounded-full text-sm font-semibold ${
                  selected ? "bg-accent-700 text-white" : isToday ? "text-accent-700 ring-1 ring-accent-600 dark:text-accent-300" : ""
                }`}
              >
                {day.getDate()}
              </span>
              <span className="mt-2 block w-full min-w-0 space-y-1">
                {items.map((event) => (
                  <span key={event.id} className="block truncate rounded-lg bg-accent-700/10 px-1.5 py-1 text-[11px] font-medium leading-4 text-accent-800 dark:text-accent-300">
                    {event.title}
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DayDetail({ day, events }) {
  return (
    <section className="mt-4 rounded-2xl border border-surface-line bg-surface-card p-4 shadow-card lg:mt-0">
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <CalendarDays className="h-4 w-4 text-accent-700 dark:text-accent-300" aria-hidden="true" />
        {periodLabel(day, "day")}
      </h3>
      {events.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Không có sự kiện trong ngày này.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {events.map((event) => (
            <li key={event.id} className="rounded-xl border border-surface-line px-3 py-3">
              <p className="font-semibold">{event.title}</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {formatEventSchedule(event)}
              </p>
              {event.description && <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{event.description}</p>}
              {event.place && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-accent-700 dark:text-accent-300" aria-hidden="true" />
                  {event.place}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
