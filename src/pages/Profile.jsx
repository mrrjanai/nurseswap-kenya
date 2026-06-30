import { useState, useEffect } from 'react'
import { Save, CheckCircle2, AlertCircle, User } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { KENYAN_PUBLIC_HOSPITALS } from '../data/hospitals'
import HospitalMultiSelect from '../components/HospitalMultiSelect'
import StatusBadge from '../components/StatusBadge'

export default function Profile() {
  const { profile, user, refreshProfile } = useAuth()
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [currentHospital, setCurrentHospital] = useState('')
  const [desired, setDesired] = useState([])
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '')
      setPhone(profile.phone || '')
      setCurrentHospital(profile.current_hospital || '')
      setDesired(profile.desired_hospitals || [])
    }
  }, [profile])

  const handleSave = async (e) => {
    e.preventDefault()
    setMessage(null)
    setSaving(true)
    try {
      const { error } = await supabase
        .from('users')
        .update({
          full_name: fullName,
          phone,
          current_hospital: currentHospital || null,
          desired_hospitals: desired,
        })
        .eq('id', user.id)
      if (error) throw error

      await refreshProfile()
      setMessage({ type: 'success', text: 'Profile updated.' })
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Could not save changes.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-100 text-forest-700">
            <User className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-bold">Your profile</h1>
            <p className="text-sm text-forest-500">{user?.email}</p>
          </div>
        </div>
        <StatusBadge verified={!!profile?.verified} />
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="card space-y-4">
          <div>
            <label className="label-field" htmlFor="full_name">
              Full name
            </label>
            <input
              id="full_name"
              type="text"
              className="input-field"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div>
            <label className="label-field" htmlFor="phone">
              Phone number
            </label>
            <input
              id="phone"
              type="tel"
              className="input-field"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
        </div>

        <div className="card">
          <h2 className="mb-2 text-sm font-semibold text-forest-800">Hospitali Yangu (Current hospital)</h2>
          <select
            className="input-field"
            value={currentHospital}
            onChange={(e) => setCurrentHospital(e.target.value)}
          >
            <option value="">Select your current hospital…</option>
            {KENYAN_PUBLIC_HOSPITALS.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </div>

        <div className="card">
          <h2 className="mb-3 text-sm font-semibold text-forest-800">
            Hospitali Tarajiwa (Desired hospitals — up to 5)
          </h2>
          <HospitalMultiSelect
            options={KENYAN_PUBLIC_HOSPITALS}
            value={desired}
            onChange={setDesired}
            max={5}
          />
        </div>

        {message && (
          <div
            className={`flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm ${
              message.type === 'success' ? 'bg-forest-50 text-forest-700' : 'bg-red-50 text-red-700'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        <button type="submit" disabled={saving} className="btn-primary w-full sm:w-auto">
          <Save className="h-4 w-4" /> {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </div>
  )
}
