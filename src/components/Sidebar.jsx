import { useEffect, useRef } from "react";
import { ChevronRight, Clock, Folder, FolderOpen, Star, X } from "lucide-react";

function TreeNode({ node, depth, currentId, expanded, onToggle, onSelect, summaryFor }) {
  const hasChildren = node.folders.length > 0;
  const open = expanded.has(node.id);
  const active = node.id === currentId;
  const fileCount = summaryFor(node.id)?.files || 0;

  return (
    <div>
      <div className="flex items-stretch" style={{ paddingLeft: depth * 12 }}>
        {hasChildren ? (
          <button
            type="button"
            className="flex w-7 shrink-0 items-center justify-center text-slate-400 hover:text-accent-700 dark:hover:text-accent-300"
            aria-label={open ? `Thu gọn ${node.name}` : `Mở rộng ${node.name}`}
            aria-expanded={open}
            onClick={() => onToggle(node.id)}
          >
            <ChevronRight className={`h-4 w-4 transition-transform ${open ? "rotate-90" : ""}`} />
          </button>
        ) : (
          <span className="w-7 shrink-0" />
        )}
        <button
          type="button"
          onClick={() => onSelect(node.id)}
          aria-current={active ? "page" : undefined}
          title={node.name}
          className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm ${
            active
              ? "bg-accent-700 font-medium text-white"
              : "text-slate-700 hover:bg-accent-50 dark:text-slate-200 dark:hover:bg-accent-500/10"
          }`}
        >
          {open && hasChildren ? (
            <FolderOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <Folder className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span className="truncate">{node.name}</span>
          {fileCount > 0 && (
            <span className={`ml-auto font-mono text-[11px] tabular-nums ${active ? "text-white/80" : "text-slate-400"}`}>
              {fileCount}
            </span>
          )}
        </button>
      </div>
      {open &&
        hasChildren &&
        node.folders.map((child) => (
          <TreeNode
            key={child.id}
            node={child}
            depth={depth + 1}
            currentId={currentId}
            expanded={expanded}
            onToggle={onToggle}
            onSelect={onSelect}
            summaryFor={summaryFor}
          />
        ))}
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
}) {
  const asideRef = useRef(null);

  useEffect(() => {
    const node = asideRef.current;
    if (!node) return;
    node.inert = !desktop && !mobileOpen;
  }, [desktop, mobileOpen]);

  const rootActive = !marksActive && !recentsActive && currentId === tree.id;

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          aria-label="Đóng danh sách thư mục"
          onClick={onClose}
        />
      )}
      <aside
        id="folder-sidebar"
        ref={asideRef}
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(20.5rem,calc(100vw-3rem))] flex-col border-r border-slate-200 bg-[#fafafa] transition-transform duration-200 motion-reduce:transition-none dark:border-white/10 dark:bg-[#18181b] lg:static lg:z-auto lg:w-80 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between px-4 py-3 lg:hidden">
          <p className="text-sm font-semibold">Thư mục</p>
          <button type="button" className="btn h-9 w-9 px-0" onClick={onClose} aria-label="Đóng danh sách thư mục">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="hidden px-4 pb-2 pt-4 lg:block">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Danh mục</p>
        </div>
        <nav aria-label="Thư mục tài liệu" className="scroll-thin flex-1 overflow-y-auto overscroll-contain px-2 pb-3">
          <button
            type="button"
            onClick={onShowMarks}
            aria-current={marksActive ? "page" : undefined}
            className={`mb-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm ${
              marksActive
                ? "bg-accent-700 font-medium text-white"
                : "text-slate-700 hover:bg-accent-50 dark:text-slate-200 dark:hover:bg-accent-500/10"
            }`}
          >
            <Star className={`h-4 w-4 shrink-0 ${marksActive ? "fill-current" : ""}`} aria-hidden="true" />
            <span className="truncate">Đã đánh dấu</span>
            <span className={`ml-auto font-mono text-[11px] tabular-nums ${marksActive ? "text-white/80" : "text-slate-400"}`}>
              {marksCount}
            </span>
          </button>
          <button
            type="button"
            onClick={onShowRecents}
            aria-current={recentsActive ? "page" : undefined}
            className={`mb-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm ${
              recentsActive
                ? "bg-accent-700 font-medium text-white"
                : "text-slate-700 hover:bg-accent-50 dark:text-slate-200 dark:hover:bg-accent-500/10"
            }`}
          >
            <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Gần đây</span>
            <span className={`ml-auto font-mono text-[11px] tabular-nums ${recentsActive ? "text-white/80" : "text-slate-400"}`}>
              {recentsCount}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onSelect(tree.id)}
            aria-current={rootActive ? "page" : undefined}
            className={`mb-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm ${
              rootActive
              ? "bg-accent-700 font-medium text-white"
              : "text-slate-700 hover:bg-accent-50 dark:text-slate-200 dark:hover:bg-accent-500/10"
            }`}
          >
            <FolderOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{tree.name}</span>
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
            />
          ))}
        </nav>
        <footer className="shrink-0 border-t border-slate-200 px-4 py-3 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
          <span className="font-mono tabular-nums">{fileCount}</span> tài liệu ·{" "}
          <span className="font-mono tabular-nums">{folderCount}</span> thư mục
        </footer>
      </aside>
    </>
  );
}
