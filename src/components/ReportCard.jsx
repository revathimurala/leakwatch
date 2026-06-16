import { MdLocationOn, MdPerson } from 'react-icons/md'
import StatusBadge from './StatusBadge'
import { formatDate, toWorkOrderId } from '../utils/formatDate'

const SEVERITY_DOT = {
  Low: 'bg-repair-green',
  Medium: 'bg-leak-amber',
  High: 'bg-red-500',
}

export default function ReportCard({ report, showReporter = false, children }) {
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-pipe-navy/10 bg-white p-4 shadow-sm sm:flex-row">
      {report.photoURL ? (
        <img
          src={report.photoURL}
          alt={`Leak reported at ${report.location}`}
          className="h-40 w-full rounded-md object-cover sm:h-28 sm:w-36"
        />
      ) : (
        <div className="flex h-40 w-full items-center justify-center rounded-md bg-mist text-3xl sm:h-28 sm:w-36">
          💧
        </div>
      )}

      <div className="flex flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs tracking-wide text-ink/50">
            {toWorkOrderId(report.id)}
          </span>
          <StatusBadge status={report.status} />
        </div>

        <div className="flex items-center gap-1.5 font-display text-base font-semibold text-pipe-navy">
          <MdLocationOn className="shrink-0 text-aqua" />
          {report.location}
        </div>

        <p className="text-sm text-ink/80">{report.description}</p>

        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-ink/50">
          <span className="flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full ${SEVERITY_DOT[report.severity] || SEVERITY_DOT.Medium}`} />
            {report.severity} severity
          </span>
          <span>{formatDate(report.createdAt)}</span>
          {showReporter && (
            <span className="flex items-center gap-1">
              <MdPerson /> {report.userName || report.userEmail}
            </span>
          )}
        </div>

        {children && <div className="mt-2 border-t border-pipe-navy/10 pt-3">{children}</div>}
      </div>
    </div>
  )
}
