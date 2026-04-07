import { Link } from 'react-router-dom'

function HomePage() {
  return (
    <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="rounded-3xl border border-slate-200 bg-white/85 p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">Citizen-first civic ops</p>
        <h2 className="mt-3 text-4xl font-bold text-slate-900">Report city issues in under 60 seconds</h2>
        <p className="mt-4 text-base text-slate-600">
          Upload a photo, let AI detect the issue, generate a professional complaint, and track updates from authority.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/report/new" className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700">
            Start New Report
          </Link>
          <Link to="/track" className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-500">
            Track Existing Report
          </Link>
        </div>
      </div>

      <div className="rounded-3xl border border-teal-100 bg-teal-50 p-8 shadow-sm">
        <h3 className="text-2xl font-bold text-slate-900">Agent Flow</h3>
        <ul className="mt-4 space-y-3 text-sm text-slate-700">
          <li><strong>1. Vision Agent:</strong> Detects pothole/garbage/streetlight from image.</li>
          <li><strong>2. Context Agent:</strong> Captures location and severity context.</li>
          <li><strong>3. Reasoning Agent:</strong> Normalizes risk and issue summary.</li>
          <li><strong>4. Complaint Agent:</strong> Drafts formal report and email copy.</li>
          <li><strong>5. Authority Agent:</strong> Suggests correct department routing.</li>
        </ul>
      </div>
    </section>
  )
}

export default HomePage
