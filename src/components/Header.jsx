import { CalendarDays, Home, Library, Menu, Moon, Palette, RefreshCw, Search, Sparkles, Sun, Timer, X } from "lucide-react";
import { AccountMenu } from "./AccountMenu.jsx";
import { Logo } from "./Logo.jsx";
import { formatUpdatedAt } from "../lib/format.js";

const tabClass = (active) =>
  `inline-flex h-auto min-h-9 flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[10px] font-semibold leading-tight sm:h-9 sm:flex-row sm:gap-1.5 sm:px-3 sm:text-sm ${
    active
      ? "bg-accent-700/10 text-accent-700 dark:bg-accent-400/15 dark:text-accent-300"
      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5"
  }`;

export function Header({
  theme,
  onToggleTheme,
  onCustomize,
  onPomodoro,
  pomodoroOpen,
  pomodoroLabel,
  auth,
  query,
  onQuery,
  savedAt,
  sourceUpdatedAt,
  refreshing,
  onRefresh,
  onMenu,
  mobileOpen,
  searchDisabled,
  inputRef,
  browsing = false,
  onHome,
  area = "home",
  onLibrary,
  onCalendar,
  onShrine,
}) {
  const updated = formatUpdatedAt(savedAt);
  const driveUpdated = formatUpdatedAt(sourceUpdatedAt);
  const themeLabel = theme === "dark" ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối";
  const refreshTitle = refreshing
    ? "Đang đồng bộ với Drive…"
    : [updated ? `Cập nhật ${updated}` : "Chưa có dữ liệu", driveUpdated ? `Mốc trên Drive: ${driveUpdated}` : ""]
        .filter(Boolean)
        .join(". ");
  const libraryActive = area === "library" || area === "gate";

  const renderTabs = () => (
    <>
      <button type="button" className={tabClass(area === "home")} onClick={onHome} aria-label="Trang chủ" aria-current={area === "home" ? "page" : undefined}>
        <Home className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Trang chủ</span>
      </button>
      <button type="button" className={tabClass(libraryActive)} onClick={onLibrary} aria-label="Thư viện" aria-current={libraryActive ? "page" : undefined}>
        <Library className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Thư viện</span>
      </button>
      <button type="button" className={tabClass(area === "calendar")} onClick={onCalendar} aria-label="Lịch sự kiện" aria-current={area === "calendar" ? "page" : undefined}>
        <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Lịch sự kiện</span>
      </button>
      <button type="button" className={tabClass(area === "shrine")} onClick={onShrine} aria-label="Xin vía" aria-current={area === "shrine" ? "page" : undefined}>
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Xin vía</span>
      </button>
      <button type="button" className={tabClass(area === "study")} onClick={onPomodoro} aria-label="Pomodoro" aria-current={area === "study" ? "page" : undefined}>
        <Timer className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Pomodoro</span>
      </button>
    </>
  );

  return (
    <>
    <header className="panel-header shrink-0 border-b border-surface-line bg-surface-header sm:backdrop-blur-md">
      <div className="h-0.5 bg-accent-700/80 dark:bg-accent-400/70" />
      <div className="flex flex-wrap items-center gap-2 px-3 py-2 sm:gap-3 sm:px-4">
        {browsing && (
          <button
            type="button"
            className="btn h-9 w-9 shrink-0 px-0 lg:hidden"
            onClick={onMenu}
            aria-label="Mở danh sách thư mục"
            aria-expanded={mobileOpen}
            aria-controls="folder-sidebar"
          >
            <Menu className="h-4 w-4" />
          </button>
        )}
        <button type="button" className="flex min-w-0 shrink-0 items-center gap-2 text-left" onClick={onHome} aria-label="Về trang chủ">
          <Logo />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold leading-tight">RCUET Portal</span>
            <span className="hidden truncate text-[11px] text-slate-500 dark:text-slate-400 sm:block">Cổng tài liệu học tập</span>
          </span>
        </button>

        <nav className="hidden shrink-0 items-center rounded-xl border border-surface-line bg-surface-card p-0.5 sm:flex" aria-label="Chuyển trang">
          {renderTabs()}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          {browsing && (
            <button
              type="button"
              className="btn h-9 w-9 px-0"
              onClick={onRefresh}
              disabled={refreshing}
              aria-busy={refreshing}
              aria-label={refreshTitle}
              title={refreshTitle}
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            </button>
          )}
          <AccountMenu auth={auth} />
          <button
            type="button"
            className="btn h-9 px-2"
            onClick={onPomodoro}
            aria-pressed={pomodoroOpen}
            aria-label="Pomodoro"
            title={pomodoroLabel || "Pomodoro"}
          >
            <Timer className="h-4 w-4" />
            <span className="hidden font-mono text-xs tabular-nums sm:inline">{pomodoroLabel}</span>
          </button>
          <button type="button" className="btn h-9 w-9 px-0" onClick={onCustomize} aria-label="Tùy chỉnh giao diện">
            <Palette className="h-4 w-4" />
          </button>
          <button type="button" className="btn h-9 w-9 px-0" onClick={onToggleTheme} aria-label={themeLabel}>
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {browsing && (
        <form role="search" className="px-3 pb-2 sm:px-4" onSubmit={(event) => event.preventDefault()}>
          <label className="sr-only" htmlFor="catalog-search">
            Tìm tài liệu
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="catalog-search"
              ref={inputRef}
              value={query}
              disabled={searchDisabled}
              onChange={(event) => onQuery(event.target.value)}
              placeholder="Tìm môn, chương, tên tài liệu…"
              autoCapitalize="none"
              autoCorrect="off"
              enterKeyHint="search"
              className="h-9 w-full rounded-xl border border-surface-line bg-surface-card pl-10 pr-16 text-sm disabled:opacity-60"
            />
            {query ? (
              <button
                type="button"
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                onClick={() => onQuery("")}
                aria-label="Xóa từ khóa"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-surface-line px-1.5 py-0.5 font-mono text-[10px] text-slate-400 lg:block">
                /
              </kbd>
            )}
          </div>
        </form>
      )}
    </header>
    <nav
      className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-surface-line bg-surface-header/95 py-1.5 backdrop-blur sm:hidden"
      aria-label="Chuyển trang"
    >
      {renderTabs()}
    </nav>
    </>
  );
}
