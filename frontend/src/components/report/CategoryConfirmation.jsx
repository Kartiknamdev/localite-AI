function CategoryConfirmation({ detection, onConfirm, onOverride }) {
  const categories = [
    { key: 'Pothole', label: 'Pothole' },
    { key: 'Garbage Overflow', label: 'Garbage Overflow' },
    { key: 'Broken Streetlight', label: 'Broken Streetlight' },
  ]

  if (!detection?.needsUserConfirmation) {
    return null
  }

  return (
    <section className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 shadow-sm">
      <h2 className="text-lg font-bold text-amber-900">Low Confidence Detection</h2>
      <p className="mt-2 text-sm text-amber-800">
        We detected <strong>{detection.label}</strong> at {Math.round(detection.confidence * 100)}% confidence. Please confirm or select the correct issue:
      </p>

      <div className="mt-4 space-y-2">
        {categories.map((cat) => (
          <label
            key={cat.key}
            className="flex items-center gap-3 rounded-lg border border-amber-200 bg-white p-3 transition hover:bg-amber-100 cursor-pointer"
          >
            <input
              type="radio"
              name="category"
              value={cat.key}
              defaultChecked={cat.key === detection.label}
              onChange={() => onOverride(cat.key)}
              className="h-4 w-4"
            />
            <span className="text-sm font-medium text-slate-800">{cat.label}</span>
          </label>
        ))}
      </div>

      <button
        type="button"
        onClick={onConfirm}
        className="mt-4 rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-500"
      >
        Confirm and Continue
      </button>
    </section>
  )
}

export default CategoryConfirmation
