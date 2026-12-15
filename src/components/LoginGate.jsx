import { Library, LogIn } from "lucide-react";
import { LIBRARY_LOGIN_NOTE } from "../lib/gate.js";
import { Notice } from "./ui.jsx";

export function LoginGate({ auth, onHome }) {
  return (
    <Notice
      icon={Library}
      title="Đăng nhập để xem tài liệu"
      actions={
        <>
          <button type="button" className="btn-primary h-11 w-full" onClick={auth.signIn} disabled={!auth.ready || auth.busy}>
            <LogIn className="h-4 w-4" aria-hidden="true" />
            {auth.busy ? "Đang mở Google…" : "Đăng nhập bằng Google"}
          </button>
          {auth.error && (
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300" role="status">
              {auth.error}
            </p>
          )}
          <button type="button" className="btn h-11 w-full" onClick={onHome}>
            Về trang chủ
          </button>
        </>
      }
    >
      {LIBRARY_LOGIN_NOTE}
    </Notice>
  );
}
