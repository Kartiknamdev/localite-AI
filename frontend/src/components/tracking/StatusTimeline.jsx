function StatusTimeline({ items }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-xl font-bold text-slate-900">Tracking Timeline</h2>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item.key} className="flex items-center gap-3">
            <span
              className={`h-3 w-3 rounded-full ${item.done ? 'bg-teal-500' : 'bg-slate-300'}`}
              aria-hidden="true"
            />
            <span className={item.done ? 'font-semibold text-slate-800' : 'text-slate-500'}>{item.label}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default StatusTimeline
