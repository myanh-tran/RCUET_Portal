import { ChevronRight } from "lucide-react";

export function PathLine({ path, onSelect }) {
  if (!path?.length) return null;
  return (
    <p className="mt-1 flex flex-wrap items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
      {path.map((crumb, index) => (
        <span key={`${crumb.id}-${index}`} className="inline-flex items-center gap-1">
          {index > 0 && <ChevronRight className="h-3 w-3 shrink-0" aria-hidden="true" />}
          <button
            type="button"
            className="rounded text-left hover:text-accent-700 hover:underline dark:hover:text-accent-300"
            onClick={() => onSelect(crumb.id)}
          >
            {crumb.name}
          </button>
        </span>
      ))}
    </p>
  );
}
