const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1'

export function getApiBase() {
  return API_BASE
}

export async function detectIssue(location, imageFile) {
  const formData = new FormData()
  formData.append('image', imageFile)
  if (location) formData.append('location', location)

  const response = await fetch(`${API_BASE}/issues/detect`, {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    throw new Error('Detection failed')
  }

  return response.json()
}

export async function submitIssue(trackingId, userConfirmation) {
  const response = await fetch(`${API_BASE}/issues/submit`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ tracking_id: trackingId, user_confirmation: userConfirmation }),
  })

  if (!response.ok) {
    throw new Error('Submit failed')
  }

  return response.json()
}

export async function getIssue(trackingId) {
  const response = await fetch(`${API_BASE}/issues/${trackingId}`)
  if (!response.ok) {
    throw new Error('Tracking lookup failed')
  }
  return response.json()
}

export async function getInstagramDraft(trackingId) {
  const response = await fetch(`${API_BASE}/issues/${trackingId}/instagram-draft`)
  if (!response.ok) {
    throw new Error('Instagram draft generation failed')
  }
  return response.json()
}
