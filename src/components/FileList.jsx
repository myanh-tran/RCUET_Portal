import { ChevronRight } from "lucide-react";
import { formatBytes, formatModified } from "../lib/format.js";
import { BookmarkButton } from "./BookmarkButton.jsx";
import { FileBadge, FileTypeTile } from "./FileType.jsx";

export function FileList({ files, onOpen, isMarked, onToggleMark, selected, onToggleSelect }) {
  return (
    <ul className="panel overflow-hidden rounded-2xl border border-surface-line bg-surface-card">
      {files.map((file) => {
        const when = formatModified(file.modifiedTime);
        return (
          <li key={file.id} className="grid grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-surface-line/70 px-3 py-2.5 last:border-b-0 hover:bg-accent-50/80 dark:hover:bg-accent-500/10 sm:grid-cols-[auto_auto_minmax(0,1fr)_9.5rem_auto]">
            <input
              type="checkbox"
              className="h-4 w-4 accent-accent-700"
              checked={selected.has(file.id)}
              onChange={() => onToggleSelect(file.id)}
              aria-label={`Chọn ${file.name}`}
            />
            <button type="button" onClick={() => onOpen(file)} className="col-span-2 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 text-left sm:contents">
              <FileTypeTile file={file} />
              <span className="min-w-0">
                <span className="block truncate font-medium" title={file.name}>
                  {file.name}
                </span>
                <span className="mt-1 flex flex-wrap items-center gap-2 sm:hidden">
                  <FileBadge file={file} />
                  {file.size != null && <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{formatBytes(file.size)}</span>}
                  {when && <span className="text-[11px] text-slate-500 dark:text-slate-400">{when}</span>}
                </span>
              </span>
            </button>
            <span className="hidden items-center gap-2 sm:flex">
              <FileBadge file={file} />
              {file.size != null && <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{formatBytes(file.size)}</span>}
              {when && <span className="text-[11px] text-slate-500 dark:text-slate-400">{when}</span>}
            </span>
            <span className="flex items-center justify-end gap-1">
              <ChevronRight className="hidden h-4 w-4 text-slate-300 sm:block" aria-hidden="true" />
              <BookmarkButton marked={isMarked(file.id)} label={file.name} onToggle={() => onToggleMark({ id: file.id, kind: "file" })} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}
