function DetectionCard({ detection }) {
  if (!detection) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">Vision Agent</h2>
        <p className="mt-2 text-sm text-slate-600">Upload an image to run issue detection.</p>
      </section>
    )
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-xl font-bold text-slate-900">Vision Agent Result</h2>
      <p className="mt-3 text-sm text-slate-600">
        Detected issue: <span className="font-semibold text-slate-800">{detection.label}</span>
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-slate-100 p-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Confidence</p>
          <p className="mt-1 text-lg font-bold text-teal-700">{Math.round(detection.confidence * 100)}%</p>
        </div>
        <div className="rounded-xl bg-slate-100 p-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Severity</p>
          <p className="mt-1 text-lg font-bold text-amber-700">{detection.severity}</p>
        </div>
        <div className="rounded-xl bg-slate-100 p-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Area Type</p>
          <p className="mt-1 text-lg font-bold text-slate-800">{detection.areaType}</p>
        </div>
      </div>
    </section>
  )
}

export default DetectionCard
