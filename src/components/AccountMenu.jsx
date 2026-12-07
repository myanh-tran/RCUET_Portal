import { LogOut } from "lucide-react";

export function AccountMenu({ auth }) {
  const { ready, user, error, busy, signIn, logOut } = auth;

  if (user) {
    const label = user.displayName || user.email || "Tài khoản";
    return (
      <button type="button" className="btn h-10 max-w-[12rem] px-2" onClick={logOut} disabled={busy} title={user.email || label}>
        {user.photoURL && <img src={user.photoURL} alt="" className="h-6 w-6 rounded-full" />}
        <span className="hidden truncate text-xs sm:inline">{label}</span>
        <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="sr-only">Đăng xuất</span>
      </button>
    );
  }

  return (
    <button type="button" className="btn h-10 px-2.5" onClick={signIn} disabled={!ready || busy} title={error || undefined}>
      <span className="hidden lg:inline">{busy ? "Đang mở Google…" : "Đăng nhập bằng Google"}</span>
      <span className="lg:hidden">{busy ? "…" : "Đăng nhập"}</span>
    </button>
  );
}
