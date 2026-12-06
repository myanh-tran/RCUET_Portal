import { AlertCircle } from "lucide-react";

export function SyncBanner({ message, onRetry, refreshing }) {
  if (!message) return null;
  return (
    <div
      role="status"
      className="mb-4 flex flex-wrap items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-100"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <p className="min-w-0 flex-1">{message}</p>
      <button type="button" className="btn" onClick={onRetry} disabled={refreshing}>
        Thử lại
      </button>
    </div>
  );
}
