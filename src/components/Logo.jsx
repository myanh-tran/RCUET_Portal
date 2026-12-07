export function Logo({ className = "h-12 w-12" }) {
  return <img src="/logo.png" alt="RCUET" width={48} height={48} className={`shrink-0 object-contain ${className}`} />;
}
