import { useEffect, useId, useLayoutEffect, useRef } from "react";
import { AlarmClock } from "lucide-react";
import { formatCountdown } from "../lib/pomodoro.js";

export function AfkDialog({ remaining, busy, onConfirm }) {
  const dialogRef = useRef(null);
  const confirmRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  // A native modal lives in the browser's top layer, above file previews and
  // settings dialogs, and makes the rest of this document inert.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, []);

  useEffect(() => {
    if (!busy) confirmRef.current?.focus();
  }, [busy]);

  return (
    <dialog
      ref={dialogRef}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => event.preventDefault()}
      onKeyDown={(event) => event.stopPropagation()}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-2xl border border-surface-line bg-surface-card p-6 text-center text-slate-900 shadow-pop backdrop:bg-slate-950/80 backdrop:backdrop-blur-sm dark:text-slate-100 sm:p-8"
    >
      <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300">
        <AlarmClock className="h-7 w-7" aria-hidden="true" />
      </div>
      <h2 id={titleId} className="text-xl font-semibold">Bạn vẫn đang học chứ?</h2>
      <p id={descriptionId} className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
        Xác nhận để tiếp tục phiên học. Timer đang tạm dừng và thời gian chờ không được tính.
      </p>
      <p role="timer" aria-live="off" className="my-6 font-mono text-5xl font-semibold tabular-nums text-amber-600 dark:text-amber-300">
        {formatCountdown(remaining)}
      </p>
      <button ref={confirmRef} type="button" className="btn-primary h-12 w-full" disabled={busy} onClick={onConfirm}>
        {busy ? "Đang đồng bộ…" : "Tôi vẫn đang học"}
      </button>
      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Hết thời gian xác nhận, timer sẽ giữ trạng thái tạm dừng.</p>
    </dialog>
  );
}
