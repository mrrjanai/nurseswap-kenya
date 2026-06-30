import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  ArrowLeftRight,
  Sparkles,
  Building2,
  Phone,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { KENYAN_PUBLIC_HOSPITALS } from '../data/hospitals'

export default function Browse() {
  const { profile, user } = useAuth()
  const [members, setMembers] = useState([])
  const [requests, setRequests] = useState([]) // every swap_requests row involving me
  const [contacts, setContacts] = useState({}) // { [otherUserId]: { full_name, phone } }
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filterCurrent, setFilterCurrent] = useState('')
  const [filterDesired, setFilterDesired] = useState('')
  const [mutualOnly, setMutualOnly] = useState(false)
  const [actioningId, setActioningId] = useState(null)
  const [toast, setToast] = useState(null)

  const loadAll = async () => {
    setLoading(true)
    setError('')

    const [{ data: directory, error: dirError }, { data: myRequests, error: reqError }] =
      await Promise.all([
        supabase.rpc('browse_directory'),
        supabase
          .from('swap_requests')
          .select('id, requester_id, target_id, status')
          .or(`requester_id.eq.${user.id},target_id.eq.${user.id}`),
      ])

    if (dirError) setError(dirError.message)
    else setMembers(directory || [])

    if (reqError) setError((e) => e || reqError.message)
    else setRequests(myRequests || [])

    setLoading(false)
  }

  useEffect(() => {
    if (user) loadAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  // Map other user's id -> their swap_requests row with me, if any
  const requestByOtherId = useMemo(() => {
    const map = {}
    for (const r of requests) {
      const otherId = r.requester_id === user.id ? r.target_id : r.requester_id
      map[otherId] = r
    }
    return map
  }, [requests, user])

  const isMutual = (member) => {
    const myCurrent = profile?.current_hospital
    const myDesired = profile?.desired_hospitals || []
    if (!myCurrent) return false
    const theyWantMine = (member.desired_hospitals || []).includes(myCurrent)
    const iWantTheirs = myDesired.includes(member.current_hospital)
    return theyWantMine && iWantTheirs
  }

  const requestSwap = async (member) => {
    setActioningId(member.id)
    setToast(null)
    try {
      const { error: insertError } = await supabase.from('swap_requests').insert({
        requester_id: user.id,
        target_id: member.id,
      })
      if (insertError) throw insertError
      await loadAll()
      setToast({ type: 'success', text: 'Request sent. An admin will review it shortly.' })
    } catch (err) {
      setToast({ type: 'error', text: err.message || 'Could not send request.' })
    } finally {
      setActioningId(null)
    }
  }

  const revealContact = async (member) => {
    setActioningId(member.id)
    setToast(null)
    try {
      const { data, error: rpcError } = await supabase.rpc('get_match_contact', {
        p_other_id: member.id,
      })
      if (rpcError) throw rpcError
      if (!data || data.length === 0) {
        setToast({ type: 'error', text: 'Contact is not available yet.' })
      } else {
        setContacts((c) => ({ ...c, [member.id]: data[0] }))
      }
    } catch (err) {
      setToast({ type: 'error', text: err.message || 'Could not load contact.' })
    } finally {
      setActioningId(null)
    }
  }

  const filtered = useMemo(() => {
    return members
      .filter((m) => {
        if (search && !m.full_name?.toLowerCase().includes(search.toLowerCase())) return false
        if (filterCurrent && m.current_hospital !== filterCurrent) return false
        if (filterDesired && !(m.desired_hospitals || []).includes(filterDesired)) return false
        if (mutualOnly && !isMutual(m)) return false
        return true
      })
      .sort((a, b) => (isMutual(b) ? 1 : 0) - (isMutual(a) ? 1 : 0))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [members, search, filterCurrent, filterDesired, mutualOnly, profile])

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Browse verified nurses</h1>
        <p className="mt-1 text-sm text-forest-500">
          Find someone whose desired hospital matches where you currently work — and whose
          current hospital matches where you want to go.
        </p>
      </div>

      {toast && (
        <div
          className={`mb-6 flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm ${
            toast.type === 'success' ? 'bg-forest-50 text-forest-700' : 'bg-red-50 text-red-700'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      <div className="card mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <label className="label-field">Search by name</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-400" />
            <input
              type="text"
              className="input-field pl-9"
              placeholder="Search…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="label-field">Current hospital</label>
          <select
            className="input-field"
            value={filterCurrent}
            onChange={(e) => setFilterCurrent(e.target.value)}
          >
            <option value="">Any</option>
            {KENYAN_PUBLIC_HOSPITALS.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-field">Wants to move to</label>
          <select
            className="input-field"
            value={filterDesired}
            onChange={(e) => setFilterDesired(e.target.value)}
          >
            <option value="">Any</option>
            {KENYAN_PUBLIC_HOSPITALS.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2 lg:col-span-4">
          <input
            id="mutual"
            type="checkbox"
            checked={mutualOnly}
            onChange={(e) => setMutualOnly(e.target.checked)}
            className="h-4 w-4 rounded border-forest-300 text-forest-600 focus:ring-forest-400"
          />
          <label htmlFor="mutual" className="text-sm text-forest-700">
            Show only mutual interest matches
          </label>
        </div>
      </div>

      {!profile?.current_hospital && (
        <div className="mb-6 rounded-lg bg-amber-500/10 px-4 py-3 text-sm text-amber-700">
          Set your current and desired hospitals on your{' '}
          <a href="/dashboard" className="font-semibold underline">
            Dashboard
          </a>{' '}
          to see mutual interest matches.
        </div>
      )}

      {loading && <p className="text-sm text-forest-500">Loading members…</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!loading && !error && filtered.length === 0 && (
        <p className="text-sm text-forest-500">No verified nurses match your filters yet.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {filtered.map((m) => {
          const mutual = isMutual(m)
          const req = requestByOtherId[m.id]
          const contact = contacts[m.id]

          return (
            <div key={m.id} className={`card ${mutual ? 'ring-2 ring-forest-400' : ''}`}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold">{m.full_name}</h3>
                {mutual && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-forest-100 px-2.5 py-1 text-xs font-semibold text-forest-700">
                    <Sparkles className="h-3.5 w-3.5" /> Mutual
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-center gap-2 text-sm text-forest-600">
                <Building2 className="h-4 w-4 shrink-0 text-forest-400" />
                <span>
                  <span className="text-forest-400">Currently at:</span> {m.current_hospital || 'Not set'}
                </span>
              </div>

              <div className="mt-2 flex items-start gap-2 text-sm text-forest-600">
                <ArrowLeftRight className="mt-0.5 h-4 w-4 shrink-0 text-forest-400" />
                <span>
                  <span className="text-forest-400">Wants:</span>{' '}
                  {(m.desired_hospitals || []).join(', ') || 'Not set'}
                </span>
              </div>

              {mutual && (
                <div className="mt-4 border-t border-forest-100 pt-4">
                  {contact ? (
                    <div className="rounded-lg bg-forest-50 px-3 py-2.5 text-sm text-forest-700">
                      <p className="flex items-center gap-1.5 font-semibold">
                        <Phone className="h-3.5 w-3.5" /> {contact.full_name}
                      </p>
                      <p className="mt-0.5">{contact.phone}</p>
                    </div>
                  ) : !req ? (
                    <button
                      onClick={() => requestSwap(m)}
                      disabled={actioningId === m.id}
                      className="btn-primary w-full !py-2 text-sm"
                    >
                      {actioningId === m.id ? 'Sending…' : 'Request swap contact'}
                    </button>
                  ) : req.status === 'pending' ? (
                    <p className="flex items-center gap-1.5 rounded-lg bg-amber-500/10 px-3 py-2 text-sm font-medium text-amber-700">
                      <Clock className="h-3.5 w-3.5" /> Request sent — awaiting admin approval
                    </p>
                  ) : req.status === 'approved' ? (
                    <button
                      onClick={() => revealContact(m)}
                      disabled={actioningId === m.id}
                      className="btn-secondary w-full !py-2 text-sm"
                    >
                      {actioningId === m.id ? 'Loading…' : 'View contact details'}
                    </button>
                  ) : (
                    <p className="text-sm text-forest-400">Request was not approved.</p>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
