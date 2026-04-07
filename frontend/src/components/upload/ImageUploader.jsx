import { useRef, useState } from 'react'

function ImageUploader({ onImageSelect }) {
  const inputRef = useRef(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')

  const handleFile = (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file.')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('Image must be smaller than 8 MB.')
      return
    }

    setError('')
    const url = URL.createObjectURL(file)
    setPreview(url)
    onImageSelect(file)
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div
        className="cursor-pointer rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition hover:border-teal-500"
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            inputRef.current?.click()
          }
        }}
      >
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Upload evidence</p>
        <p className="mt-2 text-lg font-semibold text-slate-800">Drop image or click to browse</p>
        <p className="mt-1 text-sm text-slate-500">Supported: JPG, PNG, WEBP • Max 8MB</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => handleFile(event.target.files?.[0])}
      />
      {error ? <p className="mt-3 text-sm font-medium text-rose-600">{error}</p> : null}
      {preview ? <img src={preview} alt="Issue preview" className="mt-4 h-56 w-full rounded-xl object-cover" /> : null}
    </section>
  )
}

export default ImageUploader
