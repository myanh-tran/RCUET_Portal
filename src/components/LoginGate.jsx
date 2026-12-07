import { LIBRARY_LOGIN_NOTE } from "../lib/gate.js";

export function LoginGate({ auth, onHome }) {
  return (
    <main className="grid min-h-0 flex-1 place-items-center overflow-y-auto px-4 pt-10 pb-16 sm:py-10">
      <section className="w-full max-w-md rounded-3xl border border-surface-line bg-surface-card p-6 shadow-card sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-700 dark:text-accent-300">Thư viện</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Đăng nhập để xem tài liệu</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{LIBRARY_LOGIN_NOTE}</p>
        <button
          type="button"
          className="btn-primary mt-6 h-11 w-full"
          onClick={auth.signIn}
          disabled={!auth.ready || auth.busy}
        >
          {auth.busy ? "Đang mở Google…" : "Đăng nhập bằng Google"}
        </button>
        {auth.error && (
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300" role="status">
            {auth.error}
          </p>
        )}
        <button type="button" className="btn mt-3 h-11 w-full" onClick={onHome}>
          Về trang chủ
        </button>
      </section>
    </main>
  );
}
