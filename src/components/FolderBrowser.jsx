import { ExternalLink, FilePlus2, FolderOpen, Inbox } from "lucide-react";
import { formatCounts } from "../lib/format.js";
import { BookmarkButton } from "./BookmarkButton.jsx";
import { EmptyState } from "./EmptyState.jsx";
import { FileList } from "./FileList.jsx";
import { FolderGrid } from "./FolderGrid.jsx";

export function FolderBrowser({ folder, pathLabel = "", summary, summaryFor, onSelect, onOpenFile, isMarked, onToggleMark, onContribute }) {
  const empty = folder.folders.length === 0 && folder.files.length === 0;
  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="sr-only">{folder.name}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{formatCounts(summary)}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <BookmarkButton marked={isMarked(folder.id)} label={folder.name} onToggle={() => onToggleMark({ id: folder.id, kind: "folder" })} />
          <button type="button" className="btn" onClick={() => onContribute(pathLabel || folder.name)}>
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            Đóng góp tài liệu
          </button>
          {folder.url && (
            <a className="btn" href={folder.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              Mở trên Drive
            </a>
          )}
        </div>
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
    </div>
  );
}
