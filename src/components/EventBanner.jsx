import { useEffect, useState } from "react";
import { CalendarClock, X } from "lucide-react";
import { EVENT_BANNER_KEY } from "../lib/config.js";
import { formatEventSchedule } from "../lib/events.js";

function readDismissed() {
  try {
    return localStorage.getItem(EVENT_BANNER_KEY) || "";
  } catch {
    return "";
  }
}

export function EventBanner({ event, onOpen }) {
  const [dismissed, setDismissed] = useState(() => readDismissed());

  useEffect(() => {
    setDismissed(readDismissed());
  }, [event?.id]);

  if (!event || dismissed === event.id) return null;

  const close = () => {
    try {
      localStorage.setItem(EVENT_BANNER_KEY, event.id);
    } catch {
      /* Closing still hides the banner for this visit. */
    }
    setDismissed(event.id);
  };

  return (
    <div className="border-b border-accent-700/15 bg-accent-50 dark:border-accent-300/20 dark:bg-accent-800/40">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:px-6">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent-700 text-white">
            <CalendarClock className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-accent-800 dark:text-accent-300">Sắp diễn ra</p>
            <p className="truncate text-sm font-semibold">{event.title}</p>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {formatEventSchedule(event)}
              {event.place ? ` · ${event.place}` : ""}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" className="btn-primary h-10 flex-1 sm:flex-none" onClick={onOpen}>
            Xem chi tiết
          </button>
          <button type="button" className="btn h-10 w-10 px-0" onClick={close} aria-label="Đóng thông báo">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
