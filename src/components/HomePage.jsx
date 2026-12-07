import { Library } from "lucide-react";
import { EventTimeline } from "./EventTimeline.jsx";

export function HomePage({ events, onEnter, notice = "" }) {
  return (
    <main className="scroll-thin min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <section className="rounded-3xl border border-surface-line bg-surface-card px-6 py-8 shadow-card sm:px-10 sm:py-12">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-700 dark:text-accent-300">RCUET Club</p>
          <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">Cổng tài liệu học tập</h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300 sm:text-base">
            Xem lịch hoạt động của câu lạc bộ ngay tại đây. Thư viện tài liệu mở sau khi đăng nhập.
          </p>
          <button type="button" className="btn-primary mt-6 h-12 px-5 text-base" onClick={onEnter}>
            <Library className="h-4 w-4" aria-hidden="true" />
            Vào thư viện
          </button>
          {notice && <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">{notice}</p>}
        </section>
        <EventTimeline events={events.events} loading={events.loading} error={events.error} onRetry={events.reload} />
      </div>
    </main>
  );
}
