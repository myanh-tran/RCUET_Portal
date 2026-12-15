import { useEffect, useRef, useState } from "react";
import { ChevronRight, Clock, Folder, FolderOpen, PanelLeftClose, PanelLeftOpen, Star, X } from "lucide-react";
import { SIDEBAR_KEY } from "../lib/config.js";

function readCollapsed() {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === "1";
  } catch {
    return false;
  }
}

function TreeNode({ node, depth, currentId, expanded, onToggle, onSelect, summaryFor, rail }) {
  const hasChildren = node.folders.length > 0;
  const open = expanded.has(node.id);
  const active = node.id === currentId;
  const fileCount = summaryFor(node.id)?.files || 0;
  const canToggle = hasChildren && !rail;

  const activate = () => {
    onSelect(node.id);
    if (canToggle) onToggle(node.id);
  };

  return (
    <div>
      <button
        type="button"
        onClick={activate}
        aria-current={active ? "page" : undefined}
        aria-expanded={canToggle ? open : undefined}
        aria-label={canToggle ? `${open ? "Thu gọn" : "Mở rộng"} ${node.name}` : undefined}
        title={node.name}
        className={`group flex w-full min-w-0 items-center rounded-lg py-1.5 text-left text-sm ${
          rail ? "justify-center px-2" : ""
        } ${
          active
            ? "bg-accent-500/12 font-semibold text-accent-700 dark:bg-accent-400/15 dark:text-accent-300"
            : "text-slate-700 hover:bg-accent-50 dark:text-slate-200 dark:hover:bg-accent-500/10"
        }`}
      >
        {!rail && (
          <span className="flex w-7 shrink-0 items-center justify-center text-slate-400 group-hover:text-accent-700 dark:group-hover:text-accent-300">
            {hasChildren && (
              <ChevronRight className={`h-4 w-4 transition-transform ${open ? "rotate-90" : ""}`} aria-hidden="true" />
            )}
          </span>
        )}
        <span className={`flex min-w-0 flex-1 items-center gap-2 ${rail ? "" : "px-2"}`}>
          {open && hasChildren ? (
            <FolderOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <Folder className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span className={rail ? "sr-only" : "truncate"}>{node.name}</span>
          {fileCount > 0 && !rail && (
            <span className={`ml-auto font-mono text-[11px] tabular-nums ${active ? "text-accent-700/70 dark:text-accent-300/80" : "text-slate-400"}`}>
              {fileCount}
            </span>
          )}
        </span>
      </button>
      {!rail && open && hasChildren && (
        <div className="ml-4 border-l border-surface-line/70">
          {node.folders.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              depth={depth + 1}
              currentId={currentId}
              expanded={expanded}
              onToggle={onToggle}
              onSelect={onSelect}
              summaryFor={summaryFor}
              rail={false}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function Sidebar({
  tree,
  currentId,
  expanded,
  onToggle,
  onSelect,
  mobileOpen,
  onClose,
  desktop,
  summaryFor,
  fileCount,
  folderCount,
  marksCount,
  marksActive,
  onShowMarks,
  recentsCount,
  recentsActive,
  onShowRecents,
  onContribute,
}) {
  const asideRef = useRef(null);
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const rail = desktop && collapsed;

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_KEY, collapsed ? "1" : "0");
    } catch {
      /* The rail still collapses for this visit. */
    }
  }, [collapsed]);

  useEffect(() => {
    const node = asideRef.current;
    if (!node) return;
    node.inert = !desktop && !mobileOpen;
  }, [desktop, mobileOpen]);

  const rootActive = !marksActive && !recentsActive && currentId === tree.id;
  const itemClass = rail ? "justify-center px-2" : "px-3";

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="motion-fade fixed inset-0 z-40 bg-slate-950/50 xl:hidden"
          aria-label="Đóng danh sách thư mục"
          onClick={onClose}
        />
      )}
      <aside
        id="folder-sidebar"
        ref={asideRef}
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(20.5rem,calc(100vw-3rem))] flex-col overflow-x-hidden border-r border-surface-line bg-surface-card panel-side transition-[transform,width] duration-200 ease-out motion-reduce:transition-none xl:static xl:z-auto xl:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full xl:translate-x-0"
        } ${collapsed ? "xl:w-[4.25rem]" : "xl:w-72"}`}
      >
        <div className="flex items-center justify-between px-4 py-3 xl:hidden">
          <p className="text-sm font-semibold">Thư mục</p>
          <button type="button" className="btn h-9 w-9 px-0" onClick={onClose} aria-label="Đóng danh sách thư mục">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className={`hidden items-center xl:flex ${rail ? "justify-center px-2 py-3" : "justify-between px-3 pb-2 pt-4"}`}>
          {!rail && <p className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-400">Thư mục</p>}
          <button
            type="button"
            className="btn h-9 w-9 px-0"
            onClick={() => setCollapsed((current) => !current)}
            aria-expanded={!collapsed}
            aria-controls="folder-sidebar"
            aria-label={collapsed ? "Mở rộng thanh thư mục" : "Thu gọn thanh thư mục"}
            title={collapsed ? "Mở rộng" : "Thu gọn"}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>
        <nav aria-label="Thư mục tài liệu" className="scroll-thin flex-1 overflow-y-auto overscroll-contain px-2 pb-3">
          <button
            type="button"
            onClick={onShowMarks}
            aria-current={marksActive ? "page" : undefined}
            title="Đã đánh dấu"
            className={`mb-2 flex w-full items-center gap-2 rounded-lg py-2 text-left text-sm ${itemClass} ${
              marksActive
                ? "bg-accent-500/12 font-semibold text-accent-700 dark:bg-accent-400/15 dark:text-accent-300"
                : "text-slate-700 hover:bg-accent-50 dark:text-slate-200 dark:hover:bg-accent-500/10"
            }`}
          >
            <Star className={`h-4 w-4 shrink-0 ${marksActive ? "fill-current" : ""}`} aria-hidden="true" />
            <span className={rail ? "sr-only" : "truncate"}>Đã đánh dấu</span>
            {!rail && (
              <span className={`ml-auto font-mono text-[11px] tabular-nums ${marksActive ? "text-accent-700/70 dark:text-accent-300/80" : "text-slate-400"}`}>
                {marksCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={onShowRecents}
            aria-current={recentsActive ? "page" : undefined}
            title="Gần đây"
            className={`mb-2 flex w-full items-center gap-2 rounded-lg py-2 text-left text-sm ${itemClass} ${
              recentsActive
                ? "bg-accent-500/12 font-semibold text-accent-700 dark:bg-accent-400/15 dark:text-accent-300"
                : "text-slate-700 hover:bg-accent-50 dark:text-slate-200 dark:hover:bg-accent-500/10"
            }`}
          >
            <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className={rail ? "sr-only" : "truncate"}>Gần đây</span>
            {!rail && (
              <span className={`ml-auto font-mono text-[11px] tabular-nums ${recentsActive ? "text-white/80" : "text-slate-400"}`}>
                {recentsCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => onSelect(tree.id)}
            aria-current={rootActive ? "page" : undefined}
            title={tree.name}
            className={`mb-1 flex w-full items-center gap-2 rounded-lg py-2 text-left text-sm ${itemClass} ${
              rootActive
                ? "bg-accent-500/12 font-semibold text-accent-700 dark:bg-accent-400/15 dark:text-accent-300"
                : "text-slate-700 hover:bg-accent-50 dark:text-slate-200 dark:hover:bg-accent-500/10"
            }`}
          >
            <FolderOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className={rail ? "sr-only" : "truncate"}>{tree.name}</span>
          </button>
          {tree.folders.map((node) => (
            <TreeNode
              key={node.id}
              node={node}
              depth={0}
              currentId={marksActive || recentsActive ? "" : currentId}
              expanded={expanded}
              onToggle={onToggle}
              onSelect={onSelect}
              summaryFor={summaryFor}
              rail={rail}
            />
          ))}
        </nav>
        {!rail && (
          <footer className="shrink-0 border-t border-surface-line px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
            <p>
              <span className="font-mono tabular-nums">{fileCount}</span> tài liệu ·{" "}
              <span className="font-mono tabular-nums">{folderCount}</span> thư mục
            </p>
            <button type="button" className="mt-2 font-semibold text-accent-700 dark:text-accent-300" onClick={onContribute}>
              Gửi tài liệu / Báo thiếu
            </button>
          </footer>
        )}
      </aside>
    </>
  );
}
