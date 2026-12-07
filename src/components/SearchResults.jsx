import { Folder, SearchX } from "lucide-react";
import { formatBytes, formatCounts } from "../lib/format.js";
import { BookmarkButton } from "./BookmarkButton.jsx";
import { EmptyState } from "./EmptyState.jsx";
import { FileBadge, FileTypeTile } from "./FileType.jsx";
import { PathLine } from "./PathLine.jsx";

export function SearchResults({ results, onOpenFile, onOpenFolder, isMarked, onToggleMark }) {
  if (!results.folders.length && !results.files.length) {
    return (
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy tài liệu"
        body={`Không có thư mục hoặc tệp khớp với “${results.query}”. Thử từ không dấu, ví dụ “mang khong day”.`}
      />
    );
  }

  return (
    <div className="space-y-8">
      {results.folders.length > 0 && (
        <section aria-labelledby="search-folders">
          <h2 id="search-folders" className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Thư mục
            <span className="ml-2 font-mono text-xs font-medium normal-case tracking-normal">{results.folders.length}</span>
          </h2>
          <ul className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#1c1c1f]">
            {results.folders.map((folder) => (
              <li key={folder.id} className="border-b border-slate-100 px-3 py-3 last:border-b-0 hover:bg-accent-50/80 dark:border-white/5 dark:hover:bg-accent-500/10">
                <div className="flex items-start gap-1">
                <button type="button" onClick={() => onOpenFolder(folder.id)} className="flex min-w-0 flex-1 items-start gap-3 text-left">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-50 text-accent-700 ring-1 ring-inset ring-accent-700/10 dark:bg-accent-500/15 dark:text-accent-300">
                    <Folder className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium" title={folder.name}>
                      {folder.name}
                    </span>
                    <span className="mt-1 block text-xs text-slate-500">{formatCounts(folder.summary)}</span>
                  </span>
                </button>
                <BookmarkButton
                  marked={isMarked(folder.id)}
                  label={folder.name}
                  onToggle={() => onToggleMark({ id: folder.id, kind: "folder" })}
                />
                </div>
                <div className="pl-[3.25rem]">
                  <PathLine path={folder.path} onSelect={onOpenFolder} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {results.files.length > 0 && (
        <section aria-labelledby="search-files">
          <h2 id="search-files" className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Tài liệu
            <span className="ml-2 font-mono text-xs font-medium normal-case tracking-normal">{results.files.length}</span>
          </h2>
          <ul className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#1c1c1f]">
            {results.files.map((file) => (
              <li key={file.id} className="border-b border-slate-100 px-3 py-3 last:border-b-0 hover:bg-accent-50/80 dark:border-white/5 dark:hover:bg-accent-500/10">
                <div className="flex items-start gap-1">
                <button type="button" onClick={() => onOpenFile(file)} className="flex min-w-0 flex-1 items-start gap-3 text-left">
                  <FileTypeTile file={file} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium" title={file.name}>
                      {file.name}
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-2">
                      <FileBadge file={file} />
                      {file.size != null && (
                        <span className="font-mono text-[11px] text-slate-500">{formatBytes(file.size)}</span>
                      )}
                    </span>
                  </span>
                </button>
                <BookmarkButton
                  marked={isMarked(file.id)}
                  label={file.name}
                  onToggle={() => onToggleMark({ id: file.id, kind: "file" })}
                />
                </div>
                <div className="pl-[3.25rem]">
                  <PathLine path={file.path} onSelect={onOpenFolder} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
