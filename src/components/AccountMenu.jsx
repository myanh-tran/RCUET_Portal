import { LogOut } from "lucide-react";
import { DRIVE_ACCESS_NOTE } from "../lib/firebaseConfig.js";

export function AccountMenu({ auth }) {
  const { ready, user, accessToken, error, busy, signIn, logOut } = auth;

  if (user) {
    const label = user.displayName || user.email || "Tài khoản";
    return (
      <div className="relative flex items-center gap-1">
        <button type="button" className="btn h-10 max-w-[12rem] px-2" onClick={logOut} disabled={busy} title={user.email || label}>
          {user.photoURL && <img src={user.photoURL} alt="" className="h-6 w-6 rounded-full" />}
          <span className="hidden truncate text-xs sm:inline">{label}</span>
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="sr-only">Đăng xuất</span>
        </button>
        {!accessToken && (
          <p className="absolute right-3 top-full z-30 mt-2 w-72 rounded-xl border border-surface-line bg-surface-card p-3 text-xs leading-5 shadow-card">
            {DRIVE_ACCESS_NOTE} Phiên xem Drive đã hết hạn. Đăng xuất rồi đăng nhập lại để cấp quyền.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="relative">
      <button type="button" className="btn h-10 px-2.5" onClick={signIn} disabled={!ready || busy}>
        <span className="hidden lg:inline">{busy ? "Đang mở Google…" : "Đăng nhập bằng Google"}</span>
        <span className="lg:hidden">{busy ? "…" : "Đăng nhập"}</span>
      </button>
      {error && (
        <p className="absolute right-0 z-30 mt-2 w-72 rounded-xl border border-surface-line bg-surface-card p-3 text-xs leading-5 shadow-card">
          {DRIVE_ACCESS_NOTE} {error}
        </p>
      )}
    </div>
  );
}
