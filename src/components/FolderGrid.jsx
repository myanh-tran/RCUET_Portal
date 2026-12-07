import { Folder } from "lucide-react";
import { formatCounts } from "../lib/format.js";
import { BookmarkButton } from "./BookmarkButton.jsx";

export function FolderGrid({ folders, summaryFor, onOpen, isMarked, onToggleMark }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {folders.map((folder) => {
        const summary = summaryFor(folder.id) || {
          folders: folder.folders.length,
          files: folder.files.length,
        };
        return (
          <div
            key={folder.id}
            className="flex items-start gap-2 rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-card transition hover:-translate-y-0.5 hover:border-accent-600 dark:border-white/10 dark:bg-[#1c1c1f] dark:hover:border-accent-400"
          >
            <button type="button" onClick={() => onOpen(folder.id)} className="flex min-w-0 flex-1 items-start gap-3 p-1 text-left">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-50 text-accent-700 ring-1 ring-inset ring-accent-700/10 dark:bg-accent-500/15 dark:text-accent-300 dark:ring-accent-300/20">
                <Folder className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="line-clamp-2 break-words text-sm font-semibold">{folder.name}</span>
                <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{formatCounts(summary)}</span>
              </span>
            </button>
            <BookmarkButton
              marked={isMarked(folder.id)}
              label={folder.name}
              onToggle={() => onToggleMark({ id: folder.id, kind: "folder" })}
            />
          </div>
        );
      })}
    </div>
  );
}
