import { Link } from 'react-router-dom'
import { MdWaterDrop } from 'react-icons/md'

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <MdWaterDrop className="text-aqua" size={36} />
      <h1 className="mt-3 font-display text-3xl font-bold text-pipe-navy">Page not found</h1>
      <p className="mt-2 text-ink/60">This pipe doesn't lead anywhere.</p>
      <Link to="/" className="mt-5 rounded-md bg-aqua px-5 py-2.5 font-medium text-white hover:bg-aqua-light">
        Back home
      </Link>
    </div>
  )
}
