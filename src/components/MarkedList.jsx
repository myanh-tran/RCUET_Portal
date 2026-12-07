import { useMemo, useState } from "react";
import { Folder, SearchX, Star } from "lucide-react";
import { filterBookmarks } from "../lib/bookmarks.js";
import { formatBytes, formatCounts } from "../lib/format.js";
import { BookmarkButton } from "./BookmarkButton.jsx";
import { EmptyState } from "./EmptyState.jsx";
import { FileBadge, FileTypeTile } from "./FileType.jsx";
import { PathLine } from "./PathLine.jsx";

export function MarkedList({ items, onOpenFolder, onOpenFile, onToggle }) {
  const [filter, setFilter] = useState("");
  const visible = useMemo(() => filterBookmarks(items, filter), [items, filter]);
  const folders = visible.filter((item) => item.kind === "folder");
  const files = visible.filter((item) => item.kind === "file");

  if (!items.length) {
    return (
      <EmptyState
        icon={Star}
        title="Chưa có mục nào được đánh dấu"
        body="Bấm ngôi sao trên một thư mục hoặc tài liệu để giữ lại và mở nhanh từ mục Đã đánh dấu."
      />
    );
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <p className="text-sm text-slate-500 dark:text-slate-400">{items.length} mục được lưu trên trình duyệt này</p>
        <label className="relative block w-full sm:w-72">
          <span className="sr-only">Lọc mục đã đánh dấu</span>
          <input
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Lọc trong mục đã đánh dấu…"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-[#141416]"
          />
        </label>
      </div>

      {!visible.length && (
        <EmptyState
          icon={SearchX}
          title="Không có mục khớp bộ lọc"
          body={`Không thấy “${filter.trim()}” trong các mục đã đánh dấu. Thử từ không dấu.`}
        />
      )}

      {folders.length > 0 && (
        <section className="mb-8" aria-labelledby="marked-folders">
          <h2 id="marked-folders" className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Thư mục
            <span className="ml-2 font-mono text-xs font-medium normal-case tracking-normal">{folders.length}</span>
          </h2>
          <ul className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#1c1c1f]">
            {folders.map((item) => (
              <li key={item.id} className="border-b border-slate-100 px-2 py-2 last:border-b-0 hover:bg-accent-50/80 dark:border-white/5 dark:hover:bg-accent-500/10">
                <div className="flex items-start gap-1">
                  <button
                    type="button"
                    disabled={item.missing}
                    onClick={() => onOpenFolder(item.id)}
                    className="flex min-w-0 flex-1 items-start gap-3 px-1 py-1 text-left disabled:cursor-default"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-50 text-accent-700 dark:bg-accent-500/15 dark:text-accent-300">
                      <Folder className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-medium" title={item.name}>
                        {item.name}
                      </span>
                      {!item.missing && (
                        <span className="mt-1 block text-xs text-slate-500">{formatCounts(item.summary)}</span>
                      )}
                    </span>
                  </button>
                  <BookmarkButton marked label={item.name} onToggle={() => onToggle({ id: item.id, kind: "folder" })} />
                </div>
                {!item.missing && item.path.length > 1 && (
                  <div className="pl-[3.25rem]">
                    <PathLine path={item.path.slice(0, -1)} onSelect={onOpenFolder} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {files.length > 0 && (
        <section aria-labelledby="marked-files">
          <h2 id="marked-files" className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Tài liệu
            <span className="ml-2 font-mono text-xs font-medium normal-case tracking-normal">{files.length}</span>
          </h2>
          <ul className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#1c1c1f]">
            {files.map((item) => (
              <li key={item.id} className="border-b border-slate-100 px-2 py-2 last:border-b-0 hover:bg-accent-50/80 dark:border-white/5 dark:hover:bg-accent-500/10">
                <div className="flex items-start gap-1">
                  <button
                    type="button"
                    disabled={item.missing}
                    onClick={() => item.file && onOpenFile(item.file)}
                    className="flex min-w-0 flex-1 items-start gap-3 px-1 py-1 text-left disabled:cursor-default"
                  >
                    {item.file ? (
                      <FileTypeTile file={item.file} />
                    ) : (
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-white/10" />
                    )}
                    <span className="min-w-0">
                      <span className="block truncate font-medium" title={item.name}>
                        {item.name}
                      </span>
                      {item.file && (
                        <span className="mt-1 flex flex-wrap items-center gap-2">
                          <FileBadge file={item.file} />
                          {item.file.size != null && (
                            <span className="font-mono text-[11px] text-slate-500">{formatBytes(item.file.size)}</span>
                          )}
                        </span>
                      )}
                    </span>
                  </button>
                  <BookmarkButton marked label={item.name} onToggle={() => onToggle({ id: item.id, kind: "file" })} />
                </div>
                {!item.missing && <div className="pl-[3.25rem]"><PathLine path={item.path} onSelect={onOpenFolder} /></div>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
