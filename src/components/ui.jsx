// Shared building blocks for every page: one layout, one header style, one card style.

export function Page({ children, wide = false, className = "" }) {
  return (
    <main className={`motion-page scroll-thin min-h-0 flex-1 overflow-y-auto pb-24 lg:pb-0 ${className}`}>
      <div className={`mx-auto w-full px-4 py-6 sm:px-8 sm:py-8 ${wide ? "max-w-7xl" : "max-w-6xl"}`}>{children}</div>
    </main>
  );
}

export function PageHeader({ eyebrow, title, description, actions, children }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-[28px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">{description}</p>}
        {children}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Card({ title, action, children, className = "", bodyClassName = "", as: Tag = "section", ...rest }) {
  return (
    <Tag className={`panel rounded-xl border border-surface-line bg-surface-card shadow-card ${className}`} {...rest}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 border-b border-surface-line px-4 py-3 sm:px-5">
          {title && <h2 className="text-sm font-semibold">{title}</h2>}
          {action}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </Tag>
  );
}

export function LinkButton({ children, className = "", ...rest }) {
  return (
    <button type="button" className={`text-xs font-semibold text-accent-700 hover:underline dark:text-accent-300 ${className}`} {...rest}>
      {children}
    </button>
  );
}

const SEGMENT_ON = "bg-surface-card text-slate-900 shadow-xs dark:bg-white/10 dark:text-white";
const SEGMENT_OFF = "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200";

export function Segmented({ items, value, onChange, label, className = "", size = "md" }) {
  return (
    <div className={`flex rounded-lg border border-surface-line bg-surface-page p-1 ${className}`} role="tablist" aria-label={label}>
      {items.map((item) => {
        const active = item.id === value;
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-medium transition-colors duration-150 ease-out ${
              size === "sm" ? "h-7 px-2.5 text-xs" : "h-8 px-3 text-sm"
            } ${active ? SEGMENT_ON : SEGMENT_OFF}`}
          >
            {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export function Avatar({ user, size = "h-8 w-8" }) {
  const label = user?.displayName || user?.email || "?";
  if (user?.photoURL) return <img src={user.photoURL} alt="" className={`${size} shrink-0 rounded-full`} referrerPolicy="no-referrer" />;
  return (
    <span className={`${size} grid shrink-0 place-items-center rounded-full bg-accent-700 text-xs font-semibold text-white`} aria-hidden="true">
      {label.slice(0, 1).toUpperCase()}
    </span>
  );
}

export function DateBlock({ startsAt }) {
  const date = new Date(startsAt);
  return (
    <div className="flex w-12 shrink-0 flex-col items-center rounded-lg border border-surface-line bg-surface-page py-1.5" aria-hidden="true">
      <span className="text-[10px] font-semibold uppercase tracking-wide text-brand">Th {date.getMonth() + 1}</span>
      <span className="text-lg font-bold leading-tight tabular-nums">{date.getDate()}</span>
    </div>
  );
}

export function IconTile({ icon: Icon, tone = "accent" }) {
  const tones = {
    accent: "bg-accent-50 text-accent-700 dark:bg-accent-500/15 dark:text-accent-300",
    brand: "bg-brand/10 text-brand",
    amber: "bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300",
    slate: "bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-300",
  };
  return (
    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${tones[tone] || tones.accent}`}>
      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
    </span>
  );
}

export function Notice({ icon: Icon, title, children, actions }) {
  return (
    <main className="motion-page grid min-h-0 flex-1 place-items-center overflow-y-auto px-4 pb-24 pt-8 lg:pb-8">
      <section className="panel w-full max-w-md rounded-xl border border-surface-line bg-surface-card p-8 text-center shadow-card">
        {Icon && (
          <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-accent-50 text-accent-700 dark:bg-accent-500/15 dark:text-accent-300">
            <Icon className="h-6 w-6" aria-hidden="true" />
          </span>
        )}
        {title && <h1 className="text-xl font-semibold tracking-tight">{title}</h1>}
        <div className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{children}</div>
        {actions && <div className="mt-6 space-y-2">{actions}</div>}
      </section>
    </main>
  );
}
