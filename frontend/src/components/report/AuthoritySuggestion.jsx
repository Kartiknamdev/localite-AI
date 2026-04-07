function AuthoritySuggestion({ detection }) {
  if (!detection) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">Authority Mapper Agent</h2>
        <p className="mt-2 text-sm text-slate-600">Authority recommendation appears after detection.</p>
      </section>
    )
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-xl font-bold text-slate-900">Authority Mapper Agent</h2>
      <p className="mt-2 text-sm text-slate-600">Recommended department for this issue:</p>
      <p className="mt-3 rounded-xl bg-teal-50 p-3 text-lg font-bold text-teal-800">{detection.authority}</p>
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-slate-700">
        <li>Review the complaint draft and confirm location details.</li>
        <li>Submit to the mapped authority portal/email from the next release.</li>
        <li>Use tracking ID to monitor action updates.</li>
      </ol>
    </section>
  )
}

export default AuthoritySuggestion
