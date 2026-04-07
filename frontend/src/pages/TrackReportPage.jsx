import { useMemo, useState } from 'react'
import StatusTimeline from '../components/tracking/StatusTimeline'
import { getIssue } from '../lib/api'
import { statusTimeline } from '../lib/workflow'

function TrackReportPage() {
  const [trackingId, setTrackingId] = useState('')
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')

  const reportSummary = useMemo(() => {
    if (!report) {
      return {
        id: trackingId || 'N/A',
        issue: 'Not fetched yet',
        status: 'Unknown',
        updatedAt: 'N/A',
        mode: 'In-app + Email alerts',
      }
    }

    return {
      id: report.tracking_id,
      issue: report.issue_type,
      status: report.status,
      updatedAt: new Date(report.updated_at).toLocaleString(),
      mode: 'In-app + Email alerts',
    }
  }, [report, trackingId])

  const mappedTimeline = useMemo(() => {
    if (!report?.timeline?.length) {
      return statusTimeline
    }

    const doneSet = new Set(report.timeline.map((item) => item.status))
    return statusTimeline.map((item) => ({
      ...item,
      done: doneSet.has(item.key),
    }))
  }, [report])

  const findReport = async () => {
    if (!trackingId) return

    setError('')
    try {
      const payload = await getIssue(trackingId)
      setReport(payload)
    } catch {
      setReport(null)
      setError('Tracking ID not found or backend unavailable.')
    }
  }

  return (
    <section className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Track Report</h2>
        <p className="mt-1 text-sm text-slate-600">Guest users can track with ID. Logged-in users see full history.</p>
        <label className="mt-4 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Tracking ID</label>
        <input
          value={trackingId}
          onChange={(event) => setTrackingId(event.target.value)}
          placeholder="Enter tracking ID from New Report"
          className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-teal-500"
        />
        <button
          type="button"
          onClick={findReport}
          className="mt-3 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          Fetch Status
        </button>
        {error ? <p className="mt-3 text-sm font-medium text-rose-600">{error}</p> : null}

        <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
          <p><strong>ID:</strong> {reportSummary.id}</p>
          <p className="mt-1"><strong>Issue:</strong> {reportSummary.issue}</p>
          <p className="mt-1"><strong>Status:</strong> {reportSummary.status}</p>
          <p className="mt-1"><strong>Last Update:</strong> {reportSummary.updatedAt}</p>
          <p className="mt-1"><strong>Update Mode:</strong> {reportSummary.mode}</p>
        </div>
      </div>

      <StatusTimeline items={mappedTimeline} />
    </section>
  )
}

export default TrackReportPage
