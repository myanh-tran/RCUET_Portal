import { useEffect, useRef } from "react";
import { Download, ExternalLink, X } from "lucide-react";
import { formatBytes } from "../lib/format.js";
import { DRIVE_ACCESS_NOTE } from "../lib/firebaseConfig.js";
import { BookmarkButton } from "./BookmarkButton.jsx";
import { FileBadge, FileTypeTile } from "./FileType.jsx";
import { FileViewer } from "./FileViewer.jsx";

export function PreviewModal({ file, onClose, marked, onToggleMark, accessToken = "" }) {
  const closeRef = useRef(null);

  useEffect(() => {
    const previous = document.activeElement;
    closeRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [file.id]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/80" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="preview-title"
        className="panel flex h-dvh w-full flex-col overflow-hidden bg-surface-card shadow-2xl sm:h-[calc(100dvh-1rem)] sm:w-[calc(100vw-1rem)] sm:rounded-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex shrink-0 items-center gap-3 border-b border-surface-line px-3 py-2.5 sm:px-4">
          <FileTypeTile file={file} className="h-10 w-10" />
          <div className="min-w-0 flex-1">
            <h2 id="preview-title" className="truncate text-sm font-semibold sm:text-base" title={file.name}>
              {file.name}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <FileBadge file={file} />
              {file.size != null && (
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{formatBytes(file.size)}</span>
              )}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <BookmarkButton marked={marked} label={file.name} onToggle={() => onToggleMark({ id: file.id, kind: "file" })} />
            <a
              className="btn h-10 px-2.5 sm:px-3"
              href={file.viewUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Mở trong Drive"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Mở trong Drive</span>
            </a>
            <a
              className="btn h-10 px-2.5 sm:px-3"
              href={file.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Tải xuống"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Tải xuống</span>
            </a>
            <button ref={closeRef} type="button" className="btn h-10 px-2.5 sm:px-3" onClick={onClose} aria-label="Đóng">
              <X className="h-4 w-4" />
              <span className="hidden sm:inline">Đóng</span>
            </button>
          </div>
        </header>
        <p className="border-b border-surface-line px-4 py-2 text-xs text-slate-500 dark:text-slate-400">{DRIVE_ACCESS_NOTE}</p>
        <div className="min-h-0 flex-1">
          <FileViewer file={file} accessToken={accessToken} />
        </div>
      </div>
    </div>
  );
}
