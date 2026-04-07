import { Link, Navigate, Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage'
import NewReportPage from './pages/NewReportPage'
import TrackReportPage from './pages/TrackReportPage'

function App() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6 md:px-8">
      <header className="rounded-2xl border border-slate-200 bg-white/85 p-5 shadow-sm backdrop-blur">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-teal-600">Localite AI</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">Click. Detect. Report. Track.</h1>
          </div>
          <nav className="flex gap-2 text-sm font-semibold">
            <Link className="rounded-lg bg-slate-900 px-4 py-2 text-white transition hover:bg-slate-700" to="/">
              Home
            </Link>
            <Link className="rounded-lg bg-teal-600 px-4 py-2 text-white transition hover:bg-teal-500" to="/report/new">
              New Report
            </Link>
            <Link className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-700 transition hover:border-slate-400" to="/track">
              Track
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 py-6">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/report/new" element={<NewReportPage />} />
          <Route path="/track" element={<TrackReportPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
