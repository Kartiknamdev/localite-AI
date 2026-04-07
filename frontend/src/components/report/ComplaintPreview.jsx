function ComplaintPreview({ detection, location }) {
  if (!detection) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">Complaint Generator Agent</h2>
        <p className="mt-2 text-sm text-slate-600">Complaint draft will appear after detection.</p>
      </section>
    )
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-xl font-bold text-slate-900">Complaint Generator Agent</h2>
      <p className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
        {detection.complaint}
      </p>
      <div className="mt-3 rounded-xl bg-slate-900 p-3 text-sm text-slate-100">
        <p className="font-semibold">Email Subject: {detection.emailSubject}</p>
        <p className="mt-1 text-slate-300">Location: {location || 'User will set location manually'}</p>
      </div>
    </section>
  )
}

export default ComplaintPreview
