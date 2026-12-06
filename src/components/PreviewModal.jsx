import { useEffect, useRef, useState } from "react";
import { Download, ExternalLink, Loader2, X } from "lucide-react";
import { formatBytes } from "../lib/format.js";
import { FileBadge, FileTypeTile } from "./FileType.jsx";

export function PreviewModal({ file, onClose }) {
  const closeRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
  }, [file.id]);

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
    <div
      className="fixed inset-0 z-[60] flex items-stretch justify-center bg-slate-950/70 p-2 sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="preview-title"
        className="flex h-full w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-[#151c19] sm:h-[min(900px,100%)]"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-start gap-3 border-b border-slate-200 px-3 py-3 dark:border-white/10 sm:px-4">
          <FileTypeTile file={file} />
          <div className="min-w-0 flex-1">
            <h2 id="preview-title" className="truncate text-base font-semibold" title={file.name}>
              {file.name}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <FileBadge file={file} />
              {file.size != null && (
                <span className="font-mono text-[11px] text-slate-500">{formatBytes(file.size)}</span>
              )}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a className="btn hidden sm:inline-flex" href={file.viewUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              Mở trong Drive
            </a>
            <a className="btn hidden sm:inline-flex" href={file.downloadUrl} target="_blank" rel="noopener noreferrer">
              <Download className="h-4 w-4" aria-hidden="true" />
              Tải xuống
            </a>
            <button ref={closeRef} type="button" className="btn h-10 w-10 px-0" onClick={onClose} aria-label="Đóng xem trước">
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>
        <div className="flex gap-2 border-b border-slate-200 px-3 py-2 dark:border-white/10 sm:hidden">
          <a className="btn flex-1" href={file.viewUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Mở trong Drive
          </a>
          <a className="btn flex-1" href={file.downloadUrl} target="_blank" rel="noopener noreferrer">
            <Download className="h-4 w-4" aria-hidden="true" />
            Tải xuống
          </a>
        </div>
        <p className="px-4 py-2 text-xs text-slate-500 dark:text-slate-400">
          Khung này nhúng Google Drive. Nếu hiện trang đăng nhập, hãy chia sẻ thư mục Drive cho “Bất kỳ ai có đường liên kết” rồi bấm Làm mới dữ liệu.
        </p>
        <div className="relative min-h-0 flex-1 bg-slate-100 dark:bg-black/30">
          {!loaded && (
            <div className="absolute inset-0 grid place-items-center">
              <Loader2 className="h-6 w-6 animate-spin text-teal-700 dark:text-teal-300" aria-label="Đang tải xem trước" />
            </div>
          )}
          <iframe
            title={`Xem trước ${file.name}`}
            src={file.previewUrl}
            className="h-full w-full"
            allow="fullscreen"
            onLoad={() => setLoaded(true)}
          />
        </div>
      </div>
    </div>
  );
}
