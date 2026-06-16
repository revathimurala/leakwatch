import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore'
import { MdWaterDrop, MdCameraAlt, MdTrackChanges, MdPhoneInTalk } from 'react-icons/md'
import { db } from '../firebase/config'
import { useAuth } from '../context/AuthContext'
import ReportCard from '../components/ReportCard'
import Spinner from '../components/Spinner'

const STEPS = [
  {
    icon: MdCameraAlt,
    title: 'Report it',
    body: 'Spot a leak, snap a photo, and drop a pin on the location. Takes under a minute.',
  },
  {
    icon: MdPhoneInTalk,
    title: 'Authority notified',
    body: 'Your report lands directly in the municipal dashboard — no phone calls, no waiting rooms.',
  },
  {
    icon: MdTrackChanges,
    title: 'Track the fix',
    body: 'Watch the status move from Pending to In Progress to Resolved, in real time.',
  },
]

export default function Home() {
  const { currentUser } = useAuth()
  const [reports, setReports] = useState(null)

  useEffect(() => {
    const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'))
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        setReports(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
      },
      (error) => {
        console.error('Error loading reports:', error)
        setReports([]) // Show empty state on error
      }
    )
    return unsubscribe
  }, [])

  const counts = {
    total: reports?.length ?? 0,
    inProgress: reports?.filter((r) => r.status === 'In Progress').length ?? 0,
    resolved: reports?.filter((r) => r.status === 'Resolved').length ?? 0,
  }

  return (
    <div>
      {/* Hero */}
      <section className="bg-pipe-navy">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:py-24 md:grid-cols-2">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-aqua-light">
              Public Infrastructure, Fixed Faster
            </span>
            <h1 className="mt-3 font-display text-4xl font-bold leading-tight text-white sm:text-5xl">
              Spot a leak.
              <br />
              Report it. Watch it
              <br />
              get fixed.
            </h1>
            <p className="mt-4 max-w-md text-mist/70">
              Public water leaks go unfixed for weeks because no one tells the right
              people. LeakWatch turns a five-second photo into a tracked work order
              authorities can actually act on.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to={currentUser ? '/report' : '/signup'}
                className="rounded-md bg-aqua px-5 py-3 font-medium text-white shadow-lg shadow-aqua/20 transition-colors hover:bg-aqua-light"
              >
                Report a Leak
              </Link>
              <Link
                to="/contact"
                className="rounded-md border border-white/20 px-5 py-3 font-medium text-white transition-colors hover:bg-white/10"
              >
                Contact Authorities
              </Link>
            </div>
          </div>

          {/* Meter readout */}
          <div className="rounded-lg border border-aqua/30 bg-[#082530] p-6 font-mono text-mist shadow-inner">
            <p className="mb-4 text-xs uppercase tracking-widest text-aqua-light/80">
              Community Meter Reading
            </p>
            <div className="grid grid-cols-3 divide-x divide-white/10 text-center">
              <div className="px-2">
                <p className="text-3xl font-semibold tabular-nums sm:text-4xl">{counts.total}</p>
                <p className="mt-1 text-[11px] text-mist/50">Reported</p>
              </div>
              <div className="px-2">
                <p className="text-3xl font-semibold tabular-nums text-leak-amber sm:text-4xl">
                  {counts.inProgress}
                </p>
                <p className="mt-1 text-[11px] text-mist/50">In Progress</p>
              </div>
              <div className="px-2">
                <p className="text-3xl font-semibold tabular-nums text-repair-green sm:text-4xl">
                  {counts.resolved}
                </p>
                <p className="mt-1 text-[11px] text-mist/50">Resolved</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="font-display text-2xl font-bold text-pipe-navy">How it works</h2>
        <div className="mt-8 grid gap-8 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <div key={step.title} className="relative">
              <span className="font-mono text-xs text-aqua/60">0{i + 1}</span>
              <step.icon className="mt-2 text-aqua" size={28} />
              <h3 className="mt-3 font-display text-lg font-semibold text-pipe-navy">
                {step.title}
              </h3>
              <p className="mt-1 text-sm text-ink/70">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent reports */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-pipe-navy">Recent reports</h2>
          <MdWaterDrop className="text-aqua" size={20} />
        </div>

        <div className="mt-6 flex flex-col gap-4">
          {reports === null && <Spinner label="Loading reports…" />}
          {reports && reports.length === 0 && (
            <p className="rounded-lg border border-dashed border-pipe-navy/20 p-8 text-center text-ink/60">
              No leaks reported yet. Be the first to flag one.
            </p>
          )}
          {reports?.slice(0, 3).map((report) => (
            <ReportCard key={report.id} report={report} />
          ))}
        </div>
      </section>
    </div>
  )
}
