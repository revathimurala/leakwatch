const STYLES = {
  Pending: 'border-leak-amber text-leak-amber',
  'In Progress': 'border-aqua text-aqua',
  Resolved: 'border-repair-green text-repair-green',
}

export default function StatusBadge({ status, className = '' }) {
  const style = STYLES[status] || STYLES.Pending
  return (
    <span
      className={`inline-flex select-none items-center rounded-sm border-2 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${style} ${className}`}
      style={{ transform: 'rotate(-1.5deg)' }}
    >
      {status}
    </span>
  )
}
