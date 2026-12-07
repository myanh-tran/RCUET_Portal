import { useEffect, useState } from "react";
import { Clock, Folder, X } from "lucide-react";
import { formatRelativeTime } from "../lib/recents.js";
import { EmptyState } from "./EmptyState.jsx";
import { FileTypeTile } from "./FileType.jsx";
import { PathLine } from "./PathLine.jsx";

export function RecentList({ items, onOpenFolder, onOpenFile, onRemove, onClear }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  if (!items.length) {
    return (
      <EmptyState
        icon={Clock}
        title="Chưa có mục gần đây"
        body="Các thư mục bạn mở và tài liệu bạn xem sẽ xuất hiện ở đây, mục mới nhất ở trên cùng."
      />
    );
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500 dark:text-slate-400">{items.length} mục gần nhất trên trình duyệt này</p>
        <button type="button" className="btn" onClick={onClear}>
          Xóa hết
        </button>
      </div>
      <ul className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#1c1c1f]">
        {items.map((item) => (
          <li
            key={item.id}
            className="border-b border-slate-100 px-2 py-2 last:border-b-0 hover:bg-accent-50/80 dark:border-white/5 dark:hover:bg-accent-500/10"
          >
            <div className="flex items-start gap-1">
              <button
                type="button"
                disabled={item.missing}
                onClick={() => (item.kind === "folder" ? onOpenFolder(item.id) : item.file && onOpenFile(item.file))}
                className="flex min-w-0 flex-1 items-start gap-3 px-1 py-1 text-left disabled:cursor-default"
              >
                {item.kind === "folder" ? (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-50 text-accent-700 dark:bg-accent-500/15 dark:text-accent-300">
                    <Folder className="h-5 w-5" aria-hidden="true" />
                  </span>
                ) : item.file ? (
                  <FileTypeTile file={item.file} />
                ) : (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-white/10" />
                )}
                <span className="min-w-0">
                  <span className="block truncate font-medium" title={item.name}>
                    {item.name}
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{item.kind === "folder" ? "Thư mục" : "Tài liệu"}</span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={new Date(item.savedAt).toISOString()}>{formatRelativeTime(item.savedAt, now)}</time>
                  </span>
                </span>
              </button>
              <button
                type="button"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-accent-50 hover:text-accent-700 dark:hover:bg-accent-500/10 dark:hover:text-accent-300"
                aria-label={`Xóa ${item.name} khỏi gần đây`}
                onClick={() => onRemove(item.id)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {!item.missing && item.path?.length > 0 && (
              <div className="pl-[3.25rem]">
                <PathLine path={item.kind === "folder" ? item.path.slice(0, -1) : item.path} onSelect={onOpenFolder} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
