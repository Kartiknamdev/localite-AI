import { useMemo, useState } from 'react'
import ImageUploader from '../components/upload/ImageUploader'
import DetectionCard from '../components/report/DetectionCard'
import ComplaintPreview from '../components/report/ComplaintPreview'
import AuthoritySuggestion from '../components/report/AuthoritySuggestion'
import CategoryConfirmation from '../components/report/CategoryConfirmation'
import { detectIssue, getInstagramDraft, submitIssue } from '../lib/api'

function NewReportPage() {
  const [imageFile, setImageFile] = useState(null)
  const [location, setLocation] = useState('')
  const [detection, setDetection] = useState(null)
  const [trackingId, setTrackingId] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [submitMessage, setSubmitMessage] = useState('')
  const [error, setError] = useState('')
  const [userConfirmedCategory, setUserConfirmedCategory] = useState(false)
  const [overriddenCategory, setOverriddenCategory] = useState(null)
  const [instagramMessage, setInstagramMessage] = useState('')

  const detectionHint = useMemo(() => {
    if (!imageFile) return 'Upload an image to start detection.'
    return 'Image ready. Click Detect Issue to run AI pipeline.'
  }, [imageFile])

  const runDetection = async () => {
    if (!imageFile) return

    setIsLoading(true)
    setError('')
    setSubmitMessage('')

    try {
      const payload = await detectIssue(location, imageFile)
      setTrackingId(payload.tracking_id)
      const needsConfirm = payload.needs_user_confirmation || false
      setDetection({
        label: payload.issue_type,
        confidence: payload.confidence,
        severity: payload.severity,
        areaType: payload.area_type,
        complaint: payload.complaint_text,
        emailSubject: payload.email_subject,
        authority: payload.suggested_authority,
        needsUserConfirmation: needsConfirm,
      })
      if (needsConfirm) {
        setUserConfirmedCategory(false)
        setOverriddenCategory(null)
      }
    } catch {
      setDetection(null)
      setTrackingId('')
      setUserConfirmedCategory(false)
      setOverriddenCategory(null)
      setError('Detection failed. Ensure backend is running and image upload is valid.')
    } finally {
      setIsLoading(false)
    }
  }

  const confirmSubmit = async () => {
    if (!trackingId) {
      setSubmitMessage('Run detection first to generate a tracking ID.')
      return
    }

    if (detection?.needsUserConfirmation && !userConfirmedCategory) {
      setError('Please confirm the issue category before submitting.')
      return
    }

    setIsLoading(true)
    setError('')
    setInstagramMessage('')
    try {
      const response = await submitIssue(trackingId, true)
      setSubmitMessage(response.message)
      if (response.email_draft_url) {
        window.open(response.email_draft_url, '_blank', 'noopener,noreferrer')
      }
    } catch {
      setError('Could not submit report right now. Please retry.')
    } finally {
      setIsLoading(false)
    }
  }

  const prepareInstagramPost = async () => {
    if (!trackingId) {
      setError('Run detection first to generate a tracking ID.')
      return
    }

    setIsLoading(true)
    setError('')
    setInstagramMessage('')
    try {
      const draft = await getInstagramDraft(trackingId)
      await navigator.clipboard.writeText(draft.caption)
      window.open('https://www.instagram.com/create/select/', '_blank', 'noopener,noreferrer')
      setInstagramMessage('Instagram caption copied. Upload the same image in Instagram and paste the caption.')
    } catch {
      setError('Could not prepare Instagram post. Please retry.')
    } finally {
      setIsLoading(false)
    }
  }

  const clearWorkflow = () => {
    setImageFile(null)
    setDetection(null)
    setLocation('')
    setTrackingId('')
    setSubmitMessage('')
    setError('')
    setUserConfirmedCategory(false)
    setOverriddenCategory(null)
    setInstagramMessage('')
  }

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">New Civic Report</h2>
        <p className="mt-1 text-sm text-slate-600">Upload to detect, review generated content, then confirm submission.</p>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <ImageUploader onImageSelect={setImageFile} />

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">Context Agent</h2>
          <p className="mt-2 text-sm text-slate-600">Add location context for better authority mapping.</p>
          <input
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="Enter location or landmark"
            className="mt-4 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-teal-500"
          />
          <p className="mt-3 text-sm font-medium text-slate-600">{detectionHint}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={runDetection}
              disabled={!imageFile || isLoading}
              className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition enabled:hover:bg-teal-500 disabled:cursor-not-allowed disabled:bg-teal-200"
            >
              {isLoading ? 'Running Agents...' : 'Detect Issue'}
            </button>
            <button
              type="button"
              onClick={confirmSubmit}
              disabled={!detection || isLoading}
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition enabled:hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              Confirm Submit
            </button>
            <button
              type="button"
              onClick={prepareInstagramPost}
              disabled={!detection || isLoading}
              className="rounded-xl border border-fuchsia-300 bg-fuchsia-50 px-4 py-2 text-sm font-semibold text-fuchsia-700 transition enabled:hover:bg-fuchsia-100 disabled:cursor-not-allowed disabled:bg-fuchsia-100"
            >
              Prepare Instagram Post
            </button>
            <button
              type="button"
              onClick={clearWorkflow}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400"
            >
              Reset
            </button>
          </div>
          {trackingId ? (
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Tracking ID: {trackingId}</p>
          ) : null}
          {submitMessage ? <p className="mt-2 text-sm font-medium text-teal-700">{submitMessage}</p> : null}
          {instagramMessage ? <p className="mt-2 text-sm font-medium text-fuchsia-700">{instagramMessage}</p> : null}
          {error ? <p className="mt-2 text-sm font-medium text-rose-600">{error}</p> : null}
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <DetectionCard detection={detection} />
        <ComplaintPreview detection={detection} location={location} />
        <AuthoritySuggestion detection={detection} />
      </div>

      {detection?.needsUserConfirmation && !userConfirmedCategory ? (
        <CategoryConfirmation
          detection={detection}
          onConfirm={() => setUserConfirmedCategory(true)}
          onOverride={(category) => {
            setOverriddenCategory(category)
            setDetection({ ...detection, label: category })
          }}
        />
      ) : null}
    </section>
  )
}

export default NewReportPage
