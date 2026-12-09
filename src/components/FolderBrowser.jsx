import { useEffect, useMemo, useState } from "react";
import { Download, ExternalLink, FilePlus2, FolderOpen, Inbox } from "lucide-react";
import { collectZip, downloadSequentially, saveBlob } from "../lib/bundle.js";
import { formatCounts } from "../lib/format.js";
import { readSort, selectionWarning, SORT_OPTIONS, sortItems, writeSort } from "../lib/sort.js";
import { BookmarkButton } from "./BookmarkButton.jsx";
import { EmptyState } from "./EmptyState.jsx";
import { FileList } from "./FileList.jsx";
import { FolderGrid } from "./FolderGrid.jsx";

export function FolderBrowser({ folder, pathLabel = "", summary, summaryFor, onSelect, onOpenFile, isMarked, onToggleMark, onContribute }) {
  const empty = folder.folders.length === 0 && folder.files.length === 0;
  const [sortMode, setSortMode] = useState(readSort);
  const [selected, setSelected] = useState(() => new Set());
  const [progress, setProgress] = useState("");
  const folders = useMemo(() => sortItems(folder.folders, sortMode.startsWith("name") ? sortMode : "name-asc"), [folder.folders, sortMode]);
  const files = useMemo(() => sortItems(folder.files, sortMode), [folder.files, sortMode]);
  const chosen = files.filter((file) => selected.has(file.id));
  const warning = selectionWarning(chosen);

  useEffect(() => {
    setSelected(new Set());
    setProgress("");
  }, [folder.id]);

  const changeSort = (value) => {
    setSortMode(value);
    writeSort(value);
  };

  const toggleSelect = (id) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const downloadSelected = async () => {
    if (!chosen.length || progress) return;
    setProgress(`Đang chuẩn bị 0/${chosen.length}`);
    const { blob, failed } = await collectZip(chosen, (done, total) => setProgress(`Đang lấy ${done}/${total}`));
    if (blob) {
      saveBlob(blob, `${folder.name || "tai-lieu"}.zip`);
      setProgress(failed.length ? `Đã tạo ZIP. ${failed.length} file mở riêng.` : "Đã tải file ZIP.");
    } else {
      setProgress("Drive không cho gói ZIP. Đang mở từng file.");
    }
    if (failed.length) downloadSequentially(failed);
    window.setTimeout(() => setProgress(""), 2500);
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="sr-only">{folder.name}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{formatCounts(summary)}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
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

      {folders.length > 0 && (
        <section className="mb-8" aria-labelledby="subfolders-heading">
          <h2 id="subfolders-heading" className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
            <FolderOpen className="h-4 w-4" aria-hidden="true" />
            Thư mục con
            <span className="font-mono text-xs font-medium normal-case tracking-normal">{folders.length}</span>
          </h2>
          <FolderGrid folders={folders} summaryFor={summaryFor} onOpen={onSelect} isMarked={isMarked} onToggleMark={onToggleMark} />
        </section>
      )}

      {files.length > 0 && (
        <section aria-labelledby="files-heading">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 id="files-heading" className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Tài liệu
              <span className="font-mono text-xs font-medium normal-case tracking-normal">{files.length}</span>
            </h2>
            <div className="flex items-center gap-2">
              <button type="button" className="text-xs font-semibold text-accent-700 dark:text-accent-300" onClick={() => setSelected(new Set(files.map((file) => file.id)))}>
                Chọn tất cả
              </button>
              <button type="button" className="text-xs font-semibold text-slate-500 dark:text-slate-400" onClick={() => setSelected(new Set())}>
                Bỏ chọn
              </button>
              <label className="sr-only" htmlFor="file-sort">Sắp xếp</label>
              <select
                id="file-sort"
                value={sortMode}
                onChange={(event) => changeSort(event.target.value)}
                className="h-9 rounded-xl border border-surface-line bg-surface-card px-2 text-sm"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>{option.label}</option>
                ))}
              </select>
            </div>
          </div>
          <FileList files={files} onOpen={onOpenFile} isMarked={isMarked} onToggleMark={onToggleMark} selected={selected} onToggleSelect={toggleSelect} />
        </section>
      )}

      {empty && (
        <EmptyState
          icon={Inbox}
          title="Thư mục này chưa có tài liệu"
          body="Các mục bên trong sẽ hiện ở đây sau khi được thêm trên Google Drive và bạn bấm Làm mới dữ liệu."
        />
      )}

      {chosen.length > 0 && (
        <div className="fixed inset-x-3 bottom-20 z-40 flex flex-wrap items-center gap-3 rounded-2xl border border-surface-line bg-surface-card px-4 py-3 shadow-card sm:bottom-4 sm:left-auto sm:right-6 sm:w-auto">
          <p className="text-sm font-semibold">{chosen.length} đã chọn</p>
          {warning && <p className="text-xs text-amber-800 dark:text-amber-200">{warning}</p>}
          <button type="button" className="btn-primary" onClick={downloadSelected} disabled={Boolean(progress)}>
            <Download className="h-4 w-4" aria-hidden="true" />
            {progress || "Tải đã chọn"}
          </button>
        </div>
      )}
    </div>
  );
}
