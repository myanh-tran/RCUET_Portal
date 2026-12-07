import { ChevronRight } from "lucide-react";
import { formatBytes } from "../lib/format.js";
import { BookmarkButton } from "./BookmarkButton.jsx";
import { FileBadge, FileTypeTile } from "./FileType.jsx";

export function FileList({ files, onOpen, isMarked, onToggleMark }) {
  return (
    <ul className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#1c1c1f]">
      {files.map((file) => (
        <li key={file.id} className="flex items-center border-b border-slate-100 last:border-b-0 hover:bg-accent-50/80 dark:border-white/5 dark:hover:bg-accent-500/10">
          <button type="button" onClick={() => onOpen(file)} className="flex min-w-0 flex-1 items-center gap-3 px-3 py-3 text-left">
            <FileTypeTile file={file} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium" title={file.name}>
                {file.name}
              </span>
              <span className="mt-1 flex flex-wrap items-center gap-2">
                <FileBadge file={file} />
                {file.size != null && (
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{formatBytes(file.size)}</span>
                )}
              </span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" aria-hidden="true" />
          </button>
          <BookmarkButton marked={isMarked(file.id)} label={file.name} onToggle={() => onToggleMark({ id: file.id, kind: "file" })} className="mr-1" />
        </li>
      ))}
    </ul>
  );
}
