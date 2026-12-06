import { AlertCircle } from "lucide-react";

export function ErrorScreen({ message, onRetry, refreshing }) {
  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="max-w-md text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-amber-600" aria-hidden="true" />
        <h1 className="mt-3 text-xl font-semibold">Chưa tải được tài liệu</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{message || "Không kết nối được Google Drive."}</p>
        <button type="button" className="btn-primary mt-5" onClick={onRetry} disabled={refreshing}>
          {refreshing ? "Đang thử lại…" : "Thử lại"}
        </button>
      </div>
    </div>
  );
}
