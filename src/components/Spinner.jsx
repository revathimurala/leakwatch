export default function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-pipe-navy">
      <div
        className="h-10 w-10 rounded-full border-4 border-aqua/30 border-t-aqua animate-spin motion-reduce:animate-none"
        role="status"
        aria-label={label}
      />
      <p className="font-mono text-sm text-ink/60">{label}</p>
    </div>
  )
}
