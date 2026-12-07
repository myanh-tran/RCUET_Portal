import { ChevronRight } from "lucide-react";

export function Breadcrumb({ path, onSelect }) {
  if (!path?.length) return null;
  return (
    <nav aria-label="Đường dẫn thư mục" className="overflow-x-auto">
      <ol className="flex min-w-max items-center gap-1 text-sm">
        {path.map((node, index) => {
          const last = index === path.length - 1;
          return (
            <li key={node.id} className="flex items-center gap-1">
              {index > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />}
              {last ? (
                <span aria-current="page" className="font-medium text-slate-900 dark:text-white">
                  {node.name}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelect(node.id)}
                  className="rounded text-slate-500 hover:text-accent-700 dark:text-slate-400 dark:hover:text-accent-300"
                >
                  {node.name}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
