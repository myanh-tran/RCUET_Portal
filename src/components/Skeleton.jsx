export function Skeleton() {
  return (
    <div role="status" aria-live="polite" className="flex min-h-0 flex-1">
      <span className="sr-only">Đang tải tài liệu</span>
      <div className="hidden w-80 shrink-0 flex-col gap-2 border-r border-surface-line bg-surface-sidebar p-4 lg:flex">
        {Array.from({ length: 10 }, (_, index) => (
          <div key={index} className="skeleton h-8 rounded-lg" style={{ width: `${78 - (index % 4) * 8}%` }} />
        ))}
      </div>
      <div className="min-w-0 flex-1 p-4 sm:p-6">
        <div className="skeleton mb-4 h-4 w-56 max-w-full rounded" />
        <div className="skeleton mb-2 h-8 w-64 max-w-full rounded-lg" />
        <div className="skeleton mb-6 h-4 w-40 rounded" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="skeleton h-28 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
