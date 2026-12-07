export function EmptyState({ icon: Icon, title, body }) {
  return (
    <div className="panel flex flex-col items-center justify-center rounded-2xl border border-dashed border-surface-line bg-surface-card/70 px-6 py-16 text-center">
      <Icon className="h-8 w-8 text-slate-400" aria-hidden="true" />
      <h2 className="mt-3 text-base font-semibold">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{body}</p>
    </div>
  );
}
