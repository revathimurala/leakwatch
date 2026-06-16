// Firestore returns Timestamp objects (not plain Dates) from snapshots.
// This safely handles both, plus the brief moment right after submit
// where serverTimestamp() hasn't resolved on the client yet.
export function formatDate(timestamp) {
  if (!timestamp) return 'Just now'
  const date = typeof timestamp.toDate === 'function' ? timestamp.toDate() : new Date(timestamp)
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// Turns a Firestore doc id into a short, stamp-friendly work order number.
export function toWorkOrderId(docId) {
  return `WL-${docId.slice(0, 5).toUpperCase()}`
}
