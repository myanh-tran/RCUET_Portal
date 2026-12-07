import { useEffect, useId, useRef } from "react";
import { ImagePlus, Trash2, X } from "lucide-react";
import { PALETTES } from "../lib/palette.js";

export function AppearanceDialog({
  palette,
  onPalette,
  backgroundUrl,
  busy,
  error,
  onUpload,
  onClear,
  onClose,
}) {
  const titleId = useId();
  const closeRef = useRef(null);
  const fileRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previous = document.activeElement;
    closeRef.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/70 p-3 sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[calc(100dvh-1.5rem)] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl dark:bg-[#1c1c1f]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id={titleId} className="text-lg font-semibold">
              Tùy chỉnh giao diện
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Màu và ảnh nền được lưu trên trình duyệt này.</p>
          </div>
          <button ref={closeRef} type="button" className="btn h-10 w-10 px-0" onClick={onClose} aria-label="Đóng">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className="relative mt-4 overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10"
          style={backgroundUrl ? { backgroundImage: `url("${backgroundUrl}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
        >
          <div className="bg-[#f6f6f7]/90 p-4 dark:bg-[#141416]/90">
            <div className="h-1.5 rounded-full bg-accent-700" />
            <p className="mt-3 text-sm font-semibold">Xem trước</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Chữ vẫn nổi trên nền nhờ lớp phủ mờ.</p>
            <span className="mt-3 inline-flex rounded-lg bg-accent-700 px-3 py-1.5 text-sm font-medium text-white">Mục đang chọn</span>
          </div>
        </div>

        <fieldset className="mt-5">
          <legend className="text-sm font-semibold">Màu nhấn</legend>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {PALETTES.map((item) => {
              const selected = item.id === palette;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onPalette(item.id)}
                  className={`flex flex-col items-center gap-2 rounded-xl border px-2 py-3 text-xs font-medium ${
                    selected
                      ? "border-accent-700 bg-accent-50 text-accent-800 dark:bg-accent-500/15 dark:text-accent-300"
                      : "border-slate-200 hover:border-accent-400 dark:border-white/10"
                  }`}
                >
                  <span className="h-7 w-7 rounded-full ring-2 ring-white dark:ring-[#1c1c1f]" style={{ backgroundColor: item.swatch }} />
                  {item.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-5">
          <p className="text-sm font-semibold">Ảnh nền</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Ảnh được thu nhỏ và nén trước khi lưu. Tối đa 8 MB.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn" disabled={busy} onClick={() => fileRef.current?.click()}>
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              {busy ? "Đang xử lý…" : "Chọn ảnh"}
            </button>
            <button type="button" className="btn" disabled={busy || !backgroundUrl} onClick={onClear}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Xóa ảnh nền
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) onUpload(file);
              }}
            />
          </div>
          {error && <p className="mt-2 text-sm text-red-700 dark:text-red-300">{error}</p>}
        </div>
      </div>
    </div>
  );
}
