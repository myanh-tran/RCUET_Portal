import { useEffect, useRef, useState } from "react";
import { LogIn, LogOut, Menu, Moon, Palette, PanelLeftClose, PanelLeftOpen, Search, SlidersHorizontal, Sun, Timer, X } from "lucide-react";
import { Avatar } from "./ui.jsx";
import { Logo } from "./Logo.jsx";

const NAV_KEY = "rcuet-nav-collapsed";

function readCollapsed() {
  try {
    return localStorage.getItem(NAV_KEY) === "1";
  } catch {
    return false;
  }
}

function NavItem({ item, rail, onNavigate }) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      onClick={() => onNavigate(item)}
      aria-current={item.active ? "page" : undefined}
      title={rail ? item.label : undefined}
      className={`group flex h-9 w-full items-center gap-2.5 rounded-lg text-sm transition-colors duration-150 ease-out ${rail ? "justify-center px-0" : "px-2.5"} ${
        item.active
          ? "bg-surface-card font-medium text-slate-900 shadow-xs ring-1 ring-surface-line dark:bg-white/[0.07] dark:text-white dark:ring-white/5"
          : "text-slate-600 hover:bg-black/[0.04] hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.04] dark:hover:text-white"
      }`}
    >
      <Icon
        className={`h-[18px] w-[18px] shrink-0 ${item.active ? "text-accent-700 dark:text-accent-300" : "text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300"}`}
        aria-hidden="true"
      />
      <span className={rail ? "sr-only" : "min-w-0 flex-1 truncate text-left"}>{item.label}</span>
      {!rail && item.badge != null && (
        <span className="rounded-md bg-black/[0.04] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-slate-500 dark:bg-white/[0.06] dark:text-slate-400">
          {item.badge}
        </span>
      )}
    </button>
  );
}

function PomodoroChip({ pomodoro, rail, onOpen }) {
  if (pomodoro.status === "idle") return null;
  const running = pomodoro.status === "running";
  const label = pomodoro.mode === "work" ? "Tập trung" : "Nghỉ";
  return (
    <button
      type="button"
      onClick={onOpen}
      title={`${label} · ${pomodoro.label}`}
      className={`motion-pop flex w-full items-center gap-2.5 rounded-lg border border-surface-line bg-surface-card text-left shadow-xs transition-colors duration-150 ease-out hover:border-accent-400 ${
        rail ? "justify-center p-2" : "px-3 py-2"
      }`}
    >
      <span className="relative grid h-7 w-7 shrink-0 place-items-center rounded-md bg-accent-50 text-accent-700 dark:bg-accent-500/15 dark:text-accent-300">
        <Timer className="h-4 w-4" aria-hidden="true" />
        {running && <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-surface-card" aria-hidden="true" />}
      </span>
      {!rail && (
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {label}
            {running ? "" : " · tạm dừng"}
          </span>
          <span className="block font-mono text-sm font-semibold tabular-nums">{pomodoro.label}</span>
        </span>
      )}
    </button>
  );
}

function AccountBlock({ auth, rail }) {
  const { user, ready, busy, signIn, logOut, error } = auth;
  if (!user) {
    return (
      <button
        type="button"
        className={`btn-primary w-full ${rail ? "px-0" : ""}`}
        onClick={signIn}
        disabled={!ready || busy}
        title={error || (rail ? "Đăng nhập" : undefined)}
      >
        <LogIn className="h-4 w-4" aria-hidden="true" />
        {!rail && (busy ? "Đang mở Google…" : "Đăng nhập")}
      </button>
    );
  }
  const name = user.displayName || user.email || "Tài khoản";
  return (
    <div className={`flex items-center gap-2.5 ${rail ? "flex-col" : ""}`}>
      <Avatar user={user} />
      {!rail && (
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{name}</span>
          {user.email && <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">{user.email}</span>}
        </span>
      )}
      <button type="button" className="btn-ghost h-8 w-8 shrink-0 px-0" onClick={logOut} disabled={busy} aria-label="Đăng xuất" title="Đăng xuất">
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  );
}

function SidebarBody({ nav, auth, pomodoro, onNavigate, onSearch, onSettings, theme, onToggleTheme, rail, onToggleRail, onClose }) {
  const themeLabel = theme === "dark" ? "Giao diện sáng" : "Giao diện tối";
  return (
    <div className="flex h-full flex-col">
      <div className={`flex h-14 shrink-0 items-center gap-2.5 ${rail ? "justify-center px-2" : "px-4"}`}>
        {!rail && (
          <>
            <Logo className="h-8 w-8" />
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block text-sm font-bold tracking-tight">RCUET</span>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">Cổng thông tin CLB</span>
            </span>
          </>
        )}
        {onToggleRail && (
          <button
            type="button"
            className="btn-ghost h-8 w-8 shrink-0 px-0 text-slate-400"
            onClick={onToggleRail}
            aria-label={rail ? "Mở rộng thanh điều hướng" : "Thu gọn thanh điều hướng"}
            title={rail ? "Mở rộng" : "Thu gọn"}
          >
            {rail ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        )}
        {onClose && (
          <button type="button" className="btn-ghost h-8 w-8 shrink-0 px-0" onClick={onClose} aria-label="Đóng menu">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className={rail ? "px-2" : "px-3"}>
        <button
          type="button"
          onClick={onSearch}
          title={rail ? "Tìm tài liệu" : undefined}
          className={`flex h-9 w-full items-center gap-2 rounded-lg border border-surface-line bg-surface-card text-sm text-slate-400 shadow-xs transition-colors duration-150 ease-out hover:border-accent-400 hover:text-slate-600 dark:hover:text-slate-300 ${
            rail ? "justify-center" : "px-2.5"
          }`}
        >
          <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
          {rail ? (
            <span className="sr-only">Tìm tài liệu</span>
          ) : (
            <>
              <span className="flex-1 text-left">Tìm tài liệu…</span>
              <kbd className="rounded border border-surface-line px-1.5 font-mono text-[10px]">/</kbd>
            </>
          )}
        </button>
      </div>

      <nav className={`scroll-thin mt-4 flex-1 space-y-5 overflow-y-auto ${rail ? "px-2" : "px-3"}`} aria-label="Điều hướng chính">
        {nav.map((group, index) => (
          <div key={group.label || index}>
            {group.label && !rail && (
              <p className="mb-1 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">{group.label}</p>
            )}
            {group.label && rail && index > 0 && <div className="mx-2 mb-2 border-t border-surface-line" aria-hidden="true" />}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavItem key={item.id} item={item} rail={rail} onNavigate={onNavigate} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className={`mt-auto space-y-3 border-t border-surface-line pb-3 pt-3 ${rail ? "px-2" : "px-3"}`}>
        <PomodoroChip pomodoro={pomodoro} rail={rail} onOpen={pomodoro.onOpen} />
        <div className={`flex gap-1 ${rail ? "flex-col items-center" : ""}`}>
          <button type="button" className={`btn-ghost h-8 ${rail ? "w-8 px-0" : "flex-1 justify-start px-2 text-xs"}`} onClick={onSettings} title="Tùy chỉnh giao diện">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            {rail ? <span className="sr-only">Tùy chỉnh giao diện</span> : "Giao diện"}
          </button>
          <button type="button" className="btn-ghost h-8 w-8 px-0" onClick={onToggleTheme} aria-label={themeLabel} title={themeLabel}>
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
        <AccountBlock auth={auth} rail={rail} />
      </div>
    </div>
  );
}

export function AppSidebar({ desktop, mobileOpen, onCloseMobile, onNavigate, ...rest }) {
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const drawerRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(NAV_KEY, collapsed ? "1" : "0");
    } catch {
      /* The rail still collapses for this visit. */
    }
  }, [collapsed]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen, onCloseMobile]);

  const navigate = (item) => {
    onCloseMobile();
    onNavigate(item);
  };

  if (desktop) {
    return (
      <aside
        className={`panel-side hidden shrink-0 border-r border-surface-line bg-surface-sidebar transition-[width] duration-200 ease-out motion-reduce:transition-none lg:block ${
          collapsed ? "w-[4.25rem]" : "w-[15.5rem]"
        }`}
      >
        <SidebarBody {...rest} onNavigate={navigate} rail={collapsed} onToggleRail={() => setCollapsed((value) => !value)} />
      </aside>
    );
  }

  if (!mobileOpen) return null;
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button type="button" className="motion-fade absolute inset-0 bg-slate-950/50" aria-label="Đóng menu" onClick={onCloseMobile} />
      <aside ref={drawerRef} className="motion-drawer panel-side absolute inset-y-0 left-0 w-[17rem] border-r border-surface-line bg-surface-sidebar shadow-pop">
        <SidebarBody {...rest} onNavigate={navigate} rail={false} onClose={onCloseMobile} />
      </aside>
    </div>
  );
}

export function MobileTopBar({ title, onMenu, auth, theme, onToggleTheme }) {
  return (
    <header className="panel-header flex h-14 shrink-0 items-center gap-2 border-b border-surface-line bg-surface-header px-3 lg:hidden">
      <button type="button" className="btn-ghost h-9 w-9 px-0" onClick={onMenu} aria-label="Mở menu">
        <Menu className="h-5 w-5" />
      </button>
      <Logo className="h-7 w-7" />
      <span className="min-w-0 flex-1 truncate text-sm font-semibold">{title}</span>
      <button type="button" className="btn-ghost h-9 w-9 px-0" onClick={onToggleTheme} aria-label={theme === "dark" ? "Giao diện sáng" : "Giao diện tối"}>
        {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
      {auth.user ? (
        <button type="button" onClick={onMenu} aria-label="Tài khoản" className="rounded-full">
          <Avatar user={auth.user} size="h-8 w-8" />
        </button>
      ) : (
        <button type="button" className="btn-primary h-8 px-3 text-xs" onClick={auth.signIn} disabled={!auth.ready || auth.busy}>
          Đăng nhập
        </button>
      )}
    </header>
  );
}

export function MobileTabBar({ tabs, onNavigate }) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-surface-line bg-surface-header/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      aria-label="Chuyển trang"
    >
      {tabs.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item)}
            aria-current={item.active ? "page" : undefined}
            className={`relative flex min-w-0 flex-1 flex-col items-center gap-1 px-1 pb-1.5 pt-2 text-[10.5px] font-medium transition-colors duration-150 ease-out ${
              item.active ? "text-accent-700 dark:text-accent-300" : "text-slate-500 dark:text-slate-400"
            }`}
          >
            {item.active && <span className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-accent-700 dark:bg-accent-300" aria-hidden="true" />}
            <Icon className="h-5 w-5" aria-hidden="true" />
            <span className="max-w-full truncate">{item.short || item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

// ---- Floating island layout ----
// The other layout option: no sidebar, a see-through top bar whose groups float as
// separate rounded "islands" (logo, page tabs, account, timer, settings).

const ISLAND = "panel rounded-2xl border border-surface-line bg-surface-card shadow-card";

function IslandTab({ item, onNavigate }) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      onClick={() => onNavigate(item)}
      aria-current={item.active ? "page" : undefined}
      className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-sm font-semibold transition-colors duration-150 ease-out ${
        item.active
          ? "bg-accent-700/10 text-accent-700 dark:bg-accent-400/15 dark:text-accent-300"
          : "text-slate-600 hover:bg-black/[0.04] hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
      }`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {item.label}
    </button>
  );
}

function IslandAccount({ auth }) {
  const { user, ready, busy, signIn, logOut, error } = auth;
  if (!user) {
    return (
      <button type="button" className={`${ISLAND} btn-island px-3 text-sm font-semibold text-accent-700 dark:text-accent-300`} onClick={signIn} disabled={!ready || busy} title={error || undefined}>
        <LogIn className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">{busy ? "Đang mở Google…" : "Đăng nhập"}</span>
      </button>
    );
  }
  const name = user.displayName || user.email || "Tài khoản";
  return (
    <div className={`${ISLAND} flex h-11 items-center gap-2 pl-1.5 pr-1`}>
      <Avatar user={user} />
      <span className="hidden max-w-[11rem] truncate text-sm font-semibold md:block" title={user.email || name}>
        {name}
      </span>
      <button type="button" className="btn-ghost h-8 w-8 px-0" onClick={logOut} disabled={busy} aria-label="Đăng xuất" title="Đăng xuất">
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  );
}

export function IslandHeader({ tabs, auth, pomodoro, theme, onToggleTheme, onSettings, onNavigate, onHome, onMenu }) {
  const running = pomodoro.status === "running";
  const themeLabel = theme === "dark" ? "Giao diện sáng" : "Giao diện tối";
  return (
    <header className="flex shrink-0 items-center gap-2 px-3 pb-1 pt-3 sm:gap-3 sm:px-4">
      <button type="button" className="btn-ghost h-11 w-11 shrink-0 px-0 lg:hidden" onClick={onMenu} aria-label="Mở menu">
        <Menu className="h-5 w-5" />
      </button>
      <button type="button" className="flex min-w-0 shrink-0 items-center gap-2.5 text-left" onClick={onHome} aria-label="Về trang chủ">
        <Logo className="h-11 w-11" />
        <span className="hidden min-w-0 leading-tight sm:block">
          <span className="on-backdrop block truncate text-base font-bold tracking-tight">RCUET Portal</span>
          <span className="on-backdrop block truncate text-[11px] text-slate-500 dark:text-slate-400">Cổng tài liệu học tập</span>
        </span>
      </button>

      <nav className={`${ISLAND} hidden items-center gap-0.5 p-1 lg:flex`} aria-label="Chuyển trang">
        {tabs.map((item) => (
          <IslandTab key={item.id} item={item} onNavigate={onNavigate} />
        ))}
      </nav>

      <div className="ml-auto flex shrink-0 items-center gap-2">
        <IslandAccount auth={auth} />
        <button
          type="button"
          className={`${ISLAND} btn-island px-3`}
          onClick={pomodoro.onOpen}
          title={running ? "Đang tập trung" : "Phòng học"}
          aria-label={`Phòng học, ${pomodoro.label}`}
        >
          <span className="relative">
            <Timer className="h-4 w-4" aria-hidden="true" />
            {running && <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />}
          </span>
          <span className="hidden font-mono text-sm font-semibold tabular-nums sm:inline">{pomodoro.label}</span>
        </button>
        <button type="button" className={`${ISLAND} btn-island w-11 px-0`} onClick={onSettings} aria-label="Tùy chỉnh giao diện" title="Tùy chỉnh giao diện">
          <Palette className="h-4 w-4" />
        </button>
        <button type="button" className={`${ISLAND} btn-island hidden w-11 px-0 sm:inline-flex`} onClick={onToggleTheme} aria-label={themeLabel} title={themeLabel}>
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
