import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-pipe-navy/10 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-sm text-ink/60 sm:flex-row sm:items-center sm:justify-between">
        <p>
          LeakWatch — built as a Computer Science Project to get public water leaks
          fixed faster.
        </p>
        <Link to="/admin-login" className="font-mono text-xs text-ink/40 hover:text-aqua">
          Authority login →
        </Link>
      </div>
    </footer>
  )
}
