import { Star } from "lucide-react";

export function BookmarkButton({ marked, label, onToggle, className = "" }) {
  return (
    <button
      type="button"
      aria-pressed={marked}
      aria-label={marked ? `Bỏ đánh dấu ${label}` : `Đánh dấu ${label}`}
      title={marked ? "Bỏ đánh dấu" : "Đánh dấu"}
      onClick={(event) => {
        event.stopPropagation();
        event.preventDefault();
        onToggle();
      }}
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-500/10 dark:hover:text-red-300 ${
        marked ? "text-red-600 dark:text-red-400" : ""
      } ${className}`}
    >
      <Star className={`h-4 w-4 ${marked ? "fill-current" : ""}`} aria-hidden="true" />
    </button>
  );
}
