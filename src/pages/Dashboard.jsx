import { useState, useEffect } from 'react'
import { Save, CheckCircle2, AlertCircle, Building2 } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { KENYAN_PUBLIC_HOSPITALS } from '../data/hospitals'
import HospitalMultiSelect from '../components/HospitalMultiSelect'
import StatusBadge from '../components/StatusBadge'

export default function Dashboard() {
  const { profile, user, refreshProfile } = useAuth()
  const [currentHospital, setCurrentHospital] = useState('')
  const [desired, setDesired] = useState([])
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    if (profile) {
      setCurrentHospital(profile.current_hospital || '')
      setDesired(profile.desired_hospitals || [])
    }
  }, [profile])

  const handleSave = async (e) => {
    e.preventDefault()
    setMessage(null)

    if (!currentHospital) {
      setMessage({ type: 'error', text: 'Please select your current hospital (Hospitali Yangu).' })
      return
    }
    if (desired.length === 0) {
      setMessage({ type: 'error', text: 'Pick at least one desired hospital (Hospitali Tarajiwa).' })
      return
    }

    setSaving(true)
    try {
      const { error } = await supabase
        .from('users')
        .update({ current_hospital: currentHospital, desired_hospitals: desired })
        .eq('id', user.id)
      if (error) throw error

      await refreshProfile()
      setMessage({ type: 'success', text: 'Your preferences have been saved.' })
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Could not save. Please try again.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Karibu, {profile?.full_name?.split(' ')[0] || 'Nurse'}</h1>
          <p className="mt-1 text-sm text-forest-500">Set your hospitals so others can find a match with you.</p>
        </div>
        <StatusBadge verified={!!profile?.verified} />
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="card">
          <div className="mb-2 flex items-center gap-2">
            <Building2 className="h-4 w-4 text-forest-600" />
            <h2 className="text-sm font-semibold text-forest-800">Hospitali Yangu (Current hospital)</h2>
          </div>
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
          <div className="mb-3 flex items-center gap-2">
            <Building2 className="h-4 w-4 text-forest-600" />
            <h2 className="text-sm font-semibold text-forest-800">
              Hospitali Tarajiwa (Desired hospitals — pick up to 5)
            </h2>
          </div>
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
          <Save className="h-4 w-4" /> {saving ? 'Saving…' : 'Save preferences'}
        </button>
      </form>
    </div>
  )
}
