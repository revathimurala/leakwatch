import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from '../context/AuthContext'
import ReportCard from '../components/ReportCard'
import Spinner from '../components/Spinner'

export default function MyReports() {
  const { currentUser } = useAuth()
  const [reports, setReports] = useState(null)

  useEffect(() => {
    // Query without orderBy to avoid needing composite index
    // We'll sort client-side instead
    const q = query(
      collection(db, 'reports'),
      where('userId', '==', currentUser.uid)
    )
    
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        // Sort by createdAt descending on client side
        const reportsData = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        reportsData.sort((a, b) => {
          const timeA = a.createdAt?.toMillis?.() || 0
          const timeB = b.createdAt?.toMillis?.() || 0
          return timeB - timeA
        })
        setReports(reportsData)
      },
      (error) => {
        console.error('Error loading reports:', error)
        setReports([]) // Show empty state on error
      }
    )
    return unsubscribe
  }, [currentUser.uid])

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-pipe-navy">My reports</h1>
        <Link to="/report" className="rounded-md bg-aqua px-3 py-2 text-sm font-medium text-white hover:bg-aqua-light">
          + New report
        </Link>
      </div>

      <div className="mt-6 flex flex-col gap-4">
        {reports === null && <Spinner label="Loading your reports…" />}

        {reports && reports.length === 0 && (
          <div className="rounded-lg border border-dashed border-pipe-navy/20 p-10 text-center">
            <p className="text-ink/70">You haven't reported a leak yet.</p>
            <Link to="/report" className="mt-3 inline-block font-medium text-aqua hover:underline">
              Report your first one →
            </Link>
          </div>
        )}

        {reports?.map((report) => (
          <ReportCard key={report.id} report={report} />
        ))}
      </div>
    </div>
  )
}
