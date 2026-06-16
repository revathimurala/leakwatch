import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { MdDelete } from 'react-icons/md'
import { db } from '../firebase/config'
import ReportCard from '../components/ReportCard'
import Spinner from '../components/Spinner'
import { formatDate } from '../utils/formatDate'

const STATUSES = ['Pending', 'In Progress', 'Resolved']
const FILTERS = ['All', ...STATUSES]

export default function AdminDashboard() {
  const [tab, setTab] = useState('reports')
  const [reports, setReports] = useState(null)
  const [messages, setMessages] = useState(null)
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'))
    const unsubscribe = onSnapshot(q, (snap) => {
      setReports(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
    return unsubscribe
  }, [])

  useEffect(() => {
    const q = query(collection(db, 'messages'), orderBy('createdAt', 'desc'))
    const unsubscribe = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
    return unsubscribe
  }, [])

  async function updateStatus(reportId, status) {
    try {
      await updateDoc(doc(db, 'reports', reportId), { status, updatedAt: serverTimestamp() })
      toast.success(`Marked as ${status}`)
    } catch {
      toast.error('Could not update status.')
    }
  }

  async function removeReport(reportId) {
    if (!confirm('Delete this report? This cannot be undone.')) return
    try {
      await deleteDoc(doc(db, 'reports', reportId))
      toast.success('Report deleted')
    } catch {
      toast.error('Could not delete report.')
    }
  }

  const visibleReports = reports?.filter((r) => filter === 'All' || r.status === filter)

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-display text-2xl font-bold text-pipe-navy">Authority dashboard</h1>

      <div className="mt-4 flex gap-2 border-b border-pipe-navy/10">
        {[
          { id: 'reports', label: 'All Reports' },
          { id: 'messages', label: 'Messages' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3 py-2 text-sm font-medium ${
              tab === t.id ? 'border-b-2 border-aqua text-aqua' : 'text-ink/50 hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'reports' && (
        <>
          <div className="mt-5 flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-full border px-3 py-1 text-xs font-medium ${
                  filter === f
                    ? 'border-aqua bg-aqua text-white'
                    : 'border-pipe-navy/15 text-ink/60 hover:border-aqua/50'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="mt-5 flex flex-col gap-4">
            {reports === null && <Spinner label="Loading reports…" />}
            {visibleReports && visibleReports.length === 0 && (
              <p className="rounded-lg border border-dashed border-pipe-navy/20 p-8 text-center text-ink/60">
                No reports in this category.
              </p>
            )}
            {visibleReports?.map((report) => (
              <ReportCard key={report.id} report={report} showReporter>
                <div className="flex flex-wrap items-center gap-2">
                  {STATUSES.map((s) => (
                    <button
                      key={s}
                      onClick={() => updateStatus(report.id, s)}
                      disabled={report.status === s}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                        report.status === s
                          ? 'border-pipe-navy/10 bg-mist text-ink/40'
                          : 'border-aqua/40 text-aqua hover:bg-aqua/10'
                      }`}
                    >
                      Mark {s}
                    </button>
                  ))}
                  <button
                    onClick={() => removeReport(report.id)}
                    className="ml-auto flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-red-500 hover:bg-red-50"
                  >
                    <MdDelete /> Delete
                  </button>
                </div>
              </ReportCard>
            ))}
          </div>
        </>
      )}

      {tab === 'messages' && (
        <div className="mt-5 flex flex-col gap-3">
          {messages === null && <Spinner label="Loading messages…" />}
          {messages && messages.length === 0 && (
            <p className="rounded-lg border border-dashed border-pipe-navy/20 p-8 text-center text-ink/60">
              No messages yet.
            </p>
          )}
          {messages?.map((m) => (
            <div key={m.id} className="rounded-lg border border-pipe-navy/10 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="font-display font-semibold text-pipe-navy">{m.name}</p>
                <span className="text-xs text-ink/40">{formatDate(m.createdAt)}</span>
              </div>
              <p className="text-xs text-aqua">{m.email}</p>
              <p className="mt-2 text-sm text-ink/80">{m.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
