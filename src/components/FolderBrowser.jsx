import { ExternalLink, FolderOpen, Inbox } from "lucide-react";
import { formatCounts } from "../lib/format.js";
import { BookmarkButton } from "./BookmarkButton.jsx";
import { EmptyState } from "./EmptyState.jsx";
import { FileList } from "./FileList.jsx";
import { FolderGrid } from "./FolderGrid.jsx";

export function FolderBrowser({ folder, summary, summaryFor, onSelect, onOpenFile, isMarked, onToggleMark }) {
  const empty = folder.folders.length === 0 && folder.files.length === 0;
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div className="flex min-w-0 items-start gap-1">
          <div className="min-w-0">
            <h1 className="break-words text-2xl font-semibold tracking-tight">{folder.name}</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{formatCounts(summary)}</p>
          </div>
          <BookmarkButton marked={isMarked(folder.id)} label={folder.name} onToggle={() => onToggleMark({ id: folder.id, kind: "folder" })} />
        </div>
        {folder.url && (
          <a className="btn" href={folder.url} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Mở thư mục trên Drive
          </a>
        )}
      </div>

      {folder.folders.length > 0 && (
        <section className="mb-8" aria-labelledby="subfolders-heading">
          <h2 id="subfolders-heading" className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
            <FolderOpen className="h-4 w-4" aria-hidden="true" />
            Thư mục con
            <span className="font-mono text-xs font-medium normal-case tracking-normal">{folder.folders.length}</span>
          </h2>
          <FolderGrid folders={folder.folders} summaryFor={summaryFor} onOpen={onSelect} isMarked={isMarked} onToggleMark={onToggleMark} />
        </section>
      )}

      {folder.files.length > 0 && (
        <section aria-labelledby="files-heading">
          <h2 id="files-heading" className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Tài liệu
            <span className="ml-2 font-mono text-xs font-medium normal-case tracking-normal">{folder.files.length}</span>
          </h2>
          <FileList files={folder.files} onOpen={onOpenFile} isMarked={isMarked} onToggleMark={onToggleMark} />
        </section>
      )}

      {empty && (
        <EmptyState
          icon={Inbox}
          title="Thư mục này chưa có tài liệu"
          body="Các mục bên trong sẽ hiện ở đây sau khi được thêm trên Google Drive và bạn bấm Làm mới dữ liệu."
        />
      )}

      <p className="mt-10 text-center text-xs text-slate-400">RCUET Portal · tài liệu học tập công khai</p>
    </div>
  );
}
