import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Smartphone, UploadCloud, CheckCircle2, AlertCircle, Clock } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

const MPESA_NUMBER = import.meta.env.VITE_MPESA_NUMBER || '0712345678'
const MPESA_NAME = import.meta.env.VITE_MPESA_NAME || 'NurseSwap Kenya'
const FEE = import.meta.env.VITE_REGISTRATION_FEE || '200'

export default function Payment() {
  const { user, profile, refreshProfile } = useAuth()
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const navigate = useNavigate()

  const alreadyUploaded = !!profile?.receipt_url
  const isVerified = !!profile?.verified

  const handleUpload = async (e) => {
    e.preventDefault()
    setError('')
    if (!file) {
      setError('Please choose a receipt screenshot or PDF first.')
      return
    }

    setUploading(true)
    try {
      const ext = file.name.split('.').pop()
      const path = `${user.id}/receipt-${Date.now()}.${ext}`

      const { error: uploadError } = await supabase.storage
        .from('receipts')
        .upload(path, file, { upsert: true })
      if (uploadError) throw uploadError

      // We store the storage object path (not a public URL) because the
      // 'receipts' bucket is private — only the owner and the admin can
      // read it, via a short-lived signed URL generated on demand.
      const { error: updateError } = await supabase
        .from('users')
        .update({ receipt_url: path })
        .eq('id', user.id)
      if (updateError) throw updateError

      await refreshProfile()
      setSuccess(true)
    } catch (err) {
      setError(err.message || 'Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  useEffect(() => {
    if (isVerified) navigate('/dashboard', { replace: true })
  }, [isVerified, navigate])

  if (isVerified) return null

  return (
    <div className="mx-auto max-w-lg px-4 py-14 sm:px-6">
      <div className="mb-8 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-forest-100 text-forest-700">
          <Smartphone className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-2xl font-bold">Pay your registration fee</h1>
        <p className="mt-1 text-sm text-forest-500">
          A one-time fee unlocks the verified directory once an admin confirms your payment.
        </p>
      </div>

      <div className="card mb-6">
        <h2 className="text-sm font-semibold text-forest-800">M-Pesa instructions (Lipa na M-Pesa)</h2>
        <ol className="mt-3 space-y-2 text-sm text-forest-600">
          <li>1. Go to M-Pesa on your phone and select <strong>Send Money</strong>.</li>
          <li>
            2. Send <strong>KES {FEE}</strong> to <strong>{MPESA_NUMBER}</strong> ({MPESA_NAME}).
          </li>
          <li>3. Take a screenshot of the M-Pesa confirmation message.</li>
          <li>4. Upload the screenshot below so our team can verify your account.</li>
        </ol>
      </div>

      <div className="card">
        {success || alreadyUploaded ? (
          <div className="flex items-start gap-3 rounded-lg bg-forest-50 px-4 py-3 text-sm text-forest-700">
            <Clock className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Receipt received — awaiting verification</p>
              <p className="mt-1 text-forest-600">
                Our admin team checks payments manually, usually within 24 hours. You'll be able
                to access your dashboard as soon as you're verified.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleUpload} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <label
              htmlFor="receipt"
              className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-forest-200 px-4 py-8 text-center hover:border-forest-400"
            >
              <UploadCloud className="h-7 w-7 text-forest-400" />
              <span className="text-sm font-medium text-forest-700">
                {file ? file.name : 'Click to choose your receipt (image or PDF)'}
              </span>
              <span className="text-xs text-forest-400">PNG, JPG, or PDF — optional but speeds up verification</span>
              <input
                id="receipt"
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </label>

            <button type="submit" disabled={uploading} className="btn-primary w-full">
              {uploading ? 'Uploading…' : 'Upload receipt'}
            </button>

            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn-secondary w-full"
            >
              I'll upload my receipt later
            </button>
          </form>
        )}
      </div>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-forest-400">
        <CheckCircle2 className="h-3.5 w-3.5" /> Verification is done manually — no automatic
        payment checks, no shortcuts.
      </p>
    </div>
  )
}
