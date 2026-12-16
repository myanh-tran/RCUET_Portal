import { useMemo } from "react";
import { FolderTree, RefreshCw, Search, X } from "lucide-react";
import { formatUpdatedAt } from "../lib/format.js";
import { Breadcrumb } from "./Breadcrumb.jsx";
import { FolderBrowser } from "./FolderBrowser.jsx";
import { MarkedList } from "./MarkedList.jsx";
import { RecentList } from "./RecentList.jsx";
import { SearchResults } from "./SearchResults.jsx";
import { Sidebar } from "./Sidebar.jsx";
import { SyncBanner } from "./SyncBanner.jsx";

function TitleRow({ searching, results, showingRecent, showingMarks, recentsCount, marksCount, path, onSelect }) {
  if (searching && results) {
    return (
      <div className="min-w-0">
        <h1 className="truncate text-sm font-semibold">Kết quả cho “{results.query}”</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {results.folders.length} thư mục · {results.files.length} tài liệu
        </p>
      </div>
    );
  }
  if (showingRecent || showingMarks) {
    return (
      <div className="min-w-0">
        <h1 className="text-sm font-semibold">{showingRecent ? "Gần đây" : "Đã đánh dấu"}</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">{showingRecent ? recentsCount : marksCount} mục</p>
      </div>
    );
  }
  return <Breadcrumb path={path} onSelect={onSelect} />;
}

export function LibraryPage({
  catalog,
  tree,
  current,
  path,
  index,
  expanded,
  onToggle,
  onSelect,
  wide,
  folderPanelOpen,
  onOpenFolderPanel,
  onCloseFolderPanel,
  summaryFor,
  bookmarks,
  recents,
  markedItems,
  recentItems,
  showingMarks,
  showingRecent,
  searching,
  results,
  query,
  onQuery,
  searchRef,
  onShowMarks,
  onShowRecents,
  onOpenFile,
  onContribute,
  hint,
  onHideHint,
}) {
  const pathIds = useMemo(() => new Set(path.map((node) => node.id)), [path]);
  const updated = formatUpdatedAt(catalog.savedAt);
  const driveUpdated = formatUpdatedAt(catalog.sourceUpdatedAt);
  const refreshTitle = catalog.refreshing
    ? "Đang đồng bộ với Drive…"
    : [updated ? `Cập nhật ${updated}` : "Chưa có dữ liệu", driveUpdated ? `Mốc trên Drive: ${driveUpdated}` : ""].filter(Boolean).join(". ");

  return (
    <div className="motion-page flex min-h-0 flex-1">
      <Sidebar
        tree={tree}
        currentId={current.id}
        pathIds={pathIds}
        expanded={expanded}
        onToggle={onToggle}
        onSelect={onSelect}
        mobileOpen={folderPanelOpen}
        onClose={onCloseFolderPanel}
        desktop={wide}
        summaryFor={summaryFor}
        fileCount={index.files.length}
        folderCount={Math.max(index.folders.length - 1, 0)}
        marksCount={bookmarks.items.length}
        marksActive={showingMarks}
        onShowMarks={onShowMarks}
        recentsCount={recents.items.length}
        recentsActive={showingRecent}
        onShowRecents={onShowRecents}
        onContribute={() => onContribute(path.map((node) => node.name).join(" / "))}
      />
      <main className="scroll-thin min-w-0 flex-1 overflow-y-auto overscroll-contain pb-24 lg:pb-0">
        <div className="panel-header sticky top-0 z-10 border-b border-surface-line bg-surface-page/90 backdrop-blur">
          <div className="flex min-h-[3.25rem] items-center gap-2 px-4 pt-2 sm:px-8">
            <button type="button" className="btn-ghost h-9 shrink-0 px-2 xl:hidden" onClick={onOpenFolderPanel} aria-label="Mở cây thư mục" aria-controls="folder-sidebar">
              <FolderTree className="h-4 w-4" aria-hidden="true" />
              <span className="hidden text-xs sm:inline">Thư mục</span>
            </button>
            <div className="min-w-0 flex-1">
              <TitleRow
                searching={searching}
                results={results}
                showingRecent={showingRecent}
                showingMarks={showingMarks}
                recentsCount={recents.items.length}
                marksCount={bookmarks.items.length}
                path={path}
                onSelect={onSelect}
              />
            </div>
            <button
              type="button"
              className="btn-ghost h-9 w-9 shrink-0 px-0"
              onClick={catalog.refresh}
              disabled={catalog.refreshing}
              aria-busy={catalog.refreshing}
              aria-label={refreshTitle}
              title={refreshTitle}
            >
              <RefreshCw className={`h-4 w-4 ${catalog.refreshing ? "animate-spin" : ""}`} />
            </button>
          </div>
          <form role="search" className="px-4 pb-3 pt-2 sm:px-8" onSubmit={(event) => event.preventDefault()}>
            <label className="sr-only" htmlFor="catalog-search">
              Tìm tài liệu
            </label>
            <div className="relative max-w-2xl">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="catalog-search"
                ref={searchRef}
                value={query}
                onChange={(event) => onQuery(event.target.value)}
                placeholder="Tìm môn, chương, tên tài liệu…"
                autoCapitalize="none"
                autoCorrect="off"
                enterKeyHint="search"
                className="h-10 w-full rounded-lg border border-surface-line bg-surface-card pl-10 pr-16 text-sm shadow-xs"
              />
              {query ? (
                <button
                  type="button"
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                  onClick={() => onQuery("")}
                  aria-label="Xóa từ khóa"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-surface-line px-1.5 py-0.5 font-mono text-[10px] text-slate-400 lg:block">
                  /
                </kbd>
              )}
            </div>
          </form>
        </div>

        <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8">
          {hint && (
            <p className="mb-4 flex items-start gap-3 rounded-lg border border-surface-line bg-surface-card px-4 py-2.5 text-xs leading-5 text-slate-600 dark:text-slate-300">
              <span className="min-w-0 flex-1">{hint}</span>
              <button type="button" className="shrink-0 font-semibold text-accent-700 dark:text-accent-300" onClick={onHideHint}>
                Đóng
              </button>
            </p>
          )}
          <SyncBanner message={catalog.syncError} onRetry={catalog.refresh} refreshing={catalog.refreshing} />
          {searching && results ? (
            <SearchResults results={results} onOpenFile={onOpenFile} onOpenFolder={onSelect} isMarked={bookmarks.has} onToggleMark={bookmarks.toggle} />
          ) : showingRecent ? (
            <RecentList items={recentItems} onOpenFolder={onSelect} onOpenFile={onOpenFile} onRemove={recents.remove} onClear={recents.clear} />
          ) : showingMarks ? (
            <MarkedList items={markedItems} onOpenFolder={onSelect} onOpenFile={onOpenFile} onToggle={bookmarks.toggle} />
          ) : (
            <FolderBrowser
              folder={current}
              pathLabel={path.map((node) => node.name).join(" / ")}
              summary={index.summaryById.get(current.id)}
              summaryFor={summaryFor}
              onSelect={onSelect}
              onOpenFile={onOpenFile}
              isMarked={bookmarks.has}
              onToggleMark={bookmarks.toggle}
              onContribute={onContribute}
            />
          )}
        </div>
      </main>
    </div>
  );
}
