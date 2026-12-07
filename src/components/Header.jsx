import { Menu, Moon, Palette, RefreshCw, Search, Sun, Timer, X } from "lucide-react";
import { AccountMenu } from "./AccountMenu.jsx";
import { Logo } from "./Logo.jsx";
import { formatUpdatedAt } from "../lib/format.js";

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
}) {
  const updated = formatUpdatedAt(savedAt);
  const driveUpdated = formatUpdatedAt(sourceUpdatedAt);
  const themeLabel = theme === "dark" ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối";

  return (
    <header className="panel-header shrink-0 border-b border-surface-line bg-surface-header backdrop-blur-md">
      <div className="h-1.5 bg-accent-700 dark:bg-accent-600" />
      <div className="flex flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center">
        <div className="flex min-w-0 items-center gap-3">
          {browsing && (
          <button
            type="button"
            className="btn h-10 w-10 px-0 lg:hidden"
            onClick={onMenu}
            aria-label="Mở danh sách thư mục"
            aria-expanded={mobileOpen}
            aria-controls="folder-sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          )}
          <button type="button" className="flex min-w-0 items-center gap-3 text-left" onClick={onHome} aria-label="Về trang chủ">
            <Logo />
            <div className="min-w-0">
              <p className="truncate text-base font-semibold leading-tight">RCUET Portal</p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">Cổng tài liệu học tập</p>
            </div>
          </button>
          <div className="ml-auto lg:hidden">
            <AccountMenu auth={auth} />
          </div>
          <button
            type="button"
            className="btn h-10 w-10 px-0 lg:hidden"
            onClick={onPomodoro}
            aria-pressed={pomodoroOpen}
            aria-label="Pomodoro"
            title={pomodoroLabel || "Pomodoro"}
          >
            <Timer className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="btn h-10 w-10 px-0 lg:hidden"
            onClick={onCustomize}
            aria-label="Tùy chỉnh giao diện"
          >
            <Palette className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="btn h-10 w-10 px-0 lg:hidden"
            onClick={onToggleTheme}
            aria-label={themeLabel}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        {browsing && (
        <form role="search" className="relative min-w-0 flex-1" onSubmit={(event) => event.preventDefault()}>
          <label className="sr-only" htmlFor="catalog-search">
            Tìm tài liệu
          </label>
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
            className="w-full rounded-xl border border-surface-line bg-surface-card py-2.5 pl-10 pr-16 text-sm disabled:opacity-60"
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
        </form>
        )}

        <div className={`flex items-center gap-2 ${browsing ? "justify-between lg:justify-end" : "ml-auto justify-end"}`}>
          {browsing && (
          <p
            className="min-w-0 truncate text-xs text-slate-500 dark:text-slate-400"
            aria-live="polite"
            title={driveUpdated ? `Mốc trên Drive: ${driveUpdated}` : undefined}
          >
            {refreshing ? "Đang đồng bộ với Drive…" : updated ? `Cập nhật ${updated}` : "Chưa có dữ liệu"}
          </p>
          )}
          {browsing && (
          <button
            type="button"
            className="btn shrink-0"
            onClick={onRefresh}
            disabled={refreshing}
            aria-busy={refreshing}
            title="Làm mới dữ liệu từ Google Drive"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            <span>Làm mới dữ liệu</span>
          </button>
          )}
          <div className="hidden lg:block">
            <AccountMenu auth={auth} />
          </div>
          <button
            type="button"
            className="btn hidden h-10 px-2 lg:inline-flex"
            onClick={onPomodoro}
            aria-pressed={pomodoroOpen}
            aria-label="Pomodoro"
            title={pomodoroLabel || "Pomodoro"}
          >
            <Timer className="h-4 w-4" />
            <span className="font-mono text-xs tabular-nums">{pomodoroLabel}</span>
          </button>
          <button type="button" className="btn hidden h-10 w-10 px-0 lg:inline-flex" onClick={onCustomize} aria-label="Tùy chỉnh giao diện">
            <Palette className="h-4 w-4" />
          </button>
          <button type="button" className="btn hidden h-10 w-10 px-0 lg:inline-flex" onClick={onToggleTheme} aria-label={themeLabel}>
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
      <nav className="flex gap-2 px-4 pb-3" aria-label="Chuyển trang">
        <button
          type="button"
          onClick={onLibrary}
          aria-current={area === "library" || area === "gate" ? "page" : undefined}
          className={`rounded-xl px-3 py-2 text-sm font-semibold ${
            area === "library" || area === "gate"
              ? "bg-accent-700 text-white"
              : "border border-surface-line bg-surface-card text-slate-700 hover:border-accent-700 dark:text-slate-100"
          }`}
        >
          Thư viện tài liệu
        </button>
        <button
          type="button"
          onClick={onCalendar}
          aria-current={area === "calendar" ? "page" : undefined}
          className={`rounded-xl px-3 py-2 text-sm font-semibold ${
            area === "calendar"
              ? "bg-accent-700 text-white"
              : "border border-surface-line bg-surface-card text-slate-700 hover:border-accent-700 dark:text-slate-100"
          }`}
        >
          Lịch sự kiện
        </button>
      </nav>
    </header>
  );
}
