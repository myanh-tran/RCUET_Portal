import { useEffect, useRef } from "react";
import { formatBytes, formatModified } from "../lib/format.js";
import { columnOfSort } from "../lib/sort.js";
import { BookmarkButton } from "./BookmarkButton.jsx";
import { FileBadge, FileTypeTile } from "./FileType.jsx";

const COLUMNS = [
  { id: "name", label: "Tên", align: "start" },
  { id: "type", label: "Loại", align: "start" },
  { id: "size", label: "Kích thước", align: "end" },
  { id: "date", label: "Ngày cập nhật", align: "end" },
];

const CELL = {
  check: "px-3 text-left",
  name: "px-3 text-left",
  type: "px-3 text-left",
  size: "px-3 text-right tabular-nums",
  date: "px-3 text-right tabular-nums",
  mark: "px-1 text-center",
};

function sortButtonClass(align, active) {
  return `flex w-full items-center gap-1 whitespace-nowrap py-2.5 text-xs font-semibold uppercase tracking-wide ${
    align === "end" ? "justify-end text-right" : "justify-start text-left"
  } ${active ? "text-accent-700 dark:text-accent-300" : "text-slate-500 hover:text-accent-700 dark:hover:text-accent-300"}`;
}

function SortHeading({ column, label, align, sortMode, onSort }) {
  const active = columnOfSort(sortMode) === column;
  const ascending = !String(sortMode).endsWith("-desc");
  return (
    <th scope="col" aria-sort={active ? (ascending ? "ascending" : "descending") : "none"} className={CELL[column]}>
      <button type="button" onClick={() => onSort(column)} className={sortButtonClass(align, active)}>
        {align === "end" && active && (
          <span aria-hidden="true" className="font-sans text-sm normal-case tracking-normal">
            {ascending ? "↑" : "↓"}
          </span>
        )}
        {label}
        {align !== "end" && active && (
          <span aria-hidden="true" className="font-sans text-sm normal-case tracking-normal">
            {ascending ? "↑" : "↓"}
          </span>
        )}
      </button>
    </th>
  );
}

function SelectAllBox({ checked, indeterminate, onChange }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <input
      ref={ref}
      type="checkbox"
      className="h-4 w-4 accent-accent-700"
      checked={checked}
      onChange={onChange}
      aria-label={checked ? "Bỏ chọn tất cả" : "Chọn tất cả"}
    />
  );
}

function SortButton({ column, label, sortMode, onSort }) {
  const active = columnOfSort(sortMode) === column;
  const ascending = !String(sortMode).endsWith("-desc");
  return (
    <button
      type="button"
      onClick={() => onSort(column)}
      aria-pressed={active}
      className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold ${
        active ? "bg-accent-500/12 text-accent-700 dark:text-accent-300" : "text-slate-500 hover:text-accent-700 dark:hover:text-accent-300"
      }`}
    >
      {label}
      {active && <span aria-hidden="true">{ascending ? "↑" : "↓"}</span>}
    </button>
  );
}

export function FileList({ files, onOpen, isMarked, onToggleMark, selected, onToggleSelect, onToggleAll, sortMode, onSort }) {
  const allSelected = files.length > 0 && files.every((file) => selected.has(file.id));
  const someSelected = files.some((file) => selected.has(file.id));

  return (
    <div className="panel overflow-hidden rounded-2xl border border-surface-line bg-surface-card">
      <div className="flex gap-1 overflow-x-auto border-b border-surface-line px-3 py-2 sm:hidden">
        {COLUMNS.map((column) => (
          <SortButton key={column.id} column={column.id} label={column.label} sortMode={sortMode} onSort={onSort} />
        ))}
      </div>
      <ul className="sm:hidden">
        {files.map((file) => {
          const when = formatModified(file.modifiedTime);
          return (
            <li key={file.id} className="flex items-center gap-3 border-b border-surface-line/70 px-3 py-2.5 last:border-b-0">
              <input
                type="checkbox"
                className="h-4 w-4 accent-accent-700"
                checked={selected.has(file.id)}
                onChange={() => onToggleSelect(file.id)}
                aria-label={`Chọn ${file.name}`}
              />
              <button type="button" onClick={() => onOpen(file)} className="flex min-w-0 flex-1 items-center gap-3 text-left" title={file.name}>
                <FileTypeTile file={file} className="h-8 w-8" />
                <span className="min-w-0">
                  <span className="block truncate font-medium">{file.name}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <FileBadge file={file} />
                    <span className="font-mono tabular-nums">{file.size != null ? formatBytes(file.size) : "—"}</span>
                    <span className="tabular-nums">{when || "—"}</span>
                  </span>
                </span>
              </button>
              <BookmarkButton marked={isMarked(file.id)} label={file.name} onToggle={() => onToggleMark({ id: file.id, kind: "file" })} />
            </li>
          );
        })}
      </ul>
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[44rem] table-fixed border-collapse text-sm">
          <colgroup>
            <col className="w-11" />
            <col />
            <col className="w-[6.5rem]" />
            <col className="w-[8rem]" />
            <col className="w-[9.5rem]" />
            <col className="w-11" />
          </colgroup>
          <thead className="border-b border-surface-line bg-surface-card">
            <tr>
              <th scope="col" className={CELL.check}>
                <SelectAllBox checked={allSelected} indeterminate={someSelected && !allSelected} onChange={onToggleAll} />
              </th>
              {COLUMNS.map((column) => (
                <SortHeading key={column.id} column={column.id} label={column.label} align={column.align} sortMode={sortMode} onSort={onSort} />
              ))}
              <th scope="col" className={CELL.mark}>
                <span className="sr-only">Đánh dấu</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {files.map((file) => {
              const when = formatModified(file.modifiedTime);
              return (
                <tr key={file.id} className="border-b border-surface-line/70 last:border-b-0 hover:bg-accent-50/80 dark:hover:bg-accent-500/10">
                  <td className={`py-2 ${CELL.check}`}>
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-accent-700"
                      checked={selected.has(file.id)}
                      onChange={() => onToggleSelect(file.id)}
                      aria-label={`Chọn ${file.name}`}
                    />
                  </td>
                  <td className={`py-2 ${CELL.name}`}>
                    <button type="button" onClick={() => onOpen(file)} className="flex w-full min-w-0 items-center gap-3 text-left" title={file.name}>
                      <FileTypeTile file={file} className="h-8 w-8" />
                      <span className="truncate font-medium">{file.name}</span>
                    </button>
                  </td>
                  <td className={`py-2 ${CELL.type}`}>
                    <FileBadge file={file} />
                  </td>
                  <td className={`py-2 font-mono text-xs text-slate-500 dark:text-slate-400 ${CELL.size}`}>
                    {file.size != null ? formatBytes(file.size) : "—"}
                  </td>
                  <td className={`py-2 text-xs text-slate-500 dark:text-slate-400 ${CELL.date}`}>{when || "—"}</td>
                  <td className={`py-1 ${CELL.mark}`}>
                    <BookmarkButton marked={isMarked(file.id)} label={file.name} onToggle={() => onToggleMark({ id: file.id, kind: "file" })} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
