import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

const initialForm = {
  full_name: '',
  email: '',
  phone: '',
  national_id: '',
  password: '',
}

export default function Register() {
  const [form, setForm] = useState(initialForm)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.full_name || !form.email || !form.phone || !form.national_id || !form.password) {
      setError('Please fill in every field.')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)
    try {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          data: { full_name: form.full_name },
        },
      })
      if (signUpError) throw signUpError

      const userId = signUpData.user?.id
      if (!userId) {
        // Email confirmation is on — the user row will be created after first login
        // via the profile upsert step instead.
        navigate('/login', {
          replace: true,
          state: { message: 'Check your email to confirm your account, then log in.' },
        })
        return
      }

      const { error: profileError } = await supabase.from('users').upsert({
        id: userId,
        full_name: form.full_name,
        phone: form.phone,
        national_id: form.national_id,
        verified: false,
      })
      if (profileError) {
        // Postgres unique_violation — phone or national_id already used by
        // another account (enforced by the database, see supabase/schema.sql).
        if (profileError.code === '23505') {
          throw new Error(
            'An account with this phone number or national ID already exists. Please log in instead.'
          )
        }
        throw profileError
      }

      navigate('/payment', { replace: true })
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="mb-8 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-forest-100 text-forest-700">
          <UserPlus className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-2xl font-bold">Create your account</h1>
        <p className="mt-1 text-sm text-forest-500">
          Join verified nurses looking for a hospital transfer match.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4">
        {error && (
          <div className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="label-field" htmlFor="full_name">
            Full name
          </label>
          <input
            id="full_name"
            type="text"
            className="input-field"
            placeholder="Jane Wanjiku"
            value={form.full_name}
            onChange={update('full_name')}
          />
        </div>

        <div>
          <label className="label-field" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            className="input-field"
            placeholder="jane@example.com"
            value={form.email}
            onChange={update('email')}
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
            placeholder="07XXXXXXXX"
            value={form.phone}
            onChange={update('phone')}
          />
        </div>

        <div>
          <label className="label-field" htmlFor="national_id">
            National ID number
          </label>
          <input
            id="national_id"
            type="text"
            className="input-field"
            placeholder="12345678"
            value={form.national_id}
            onChange={update('national_id')}
          />
          <p className="mt-1 text-xs text-forest-400">
            Used once to prevent duplicate accounts. Never shown to other members.
          </p>
        </div>

        <div>
          <label className="label-field" htmlFor="password">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              className="input-field pr-10"
              placeholder="At least 6 characters"
              value={form.password}
              onChange={update('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-forest-400 hover:text-forest-600"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Creating account…' : 'Register'}
        </button>

        <p className="text-center text-sm text-forest-500">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-forest-700 hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </div>
  )
}
