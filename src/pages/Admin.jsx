import { useEffect, useState } from 'react'
import {
  ShieldCheck,
  FileText,
  CheckCircle2,
  AlertCircle,
  Users,
  ArrowLeftRight,
  X,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

export default function Admin() {
  const [pending, setPending] = useState([])
  const [verifiedCount, setVerifiedCount] = useState(0)
  const [swapRequests, setSwapRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actioningId, setActioningId] = useState(null)
  const [toast, setToast] = useState(null)

  const load = async () => {
    setLoading(true)
    setError('')
    const [
      { data: pendingData, error: pendingError },
      { count },
      { data: swapData, error: swapError },
    ] = await Promise.all([
      supabase
        .from('users')
        .select('id, full_name, phone, national_id, receipt_url, created_at')
        .eq('verified', false)
        .order('created_at', { ascending: true }),
      supabase.from('users').select('id', { count: 'exact', head: true }).eq('verified', true),
      supabase
        .from('swap_requests')
        .select(
          'id, status, created_at, requester:requester_id(full_name, current_hospital), target:target_id(full_name, current_hospital)'
        )
        .eq('status', 'pending')
        .order('created_at', { ascending: true }),
    ])

    if (pendingError) {
      setError(pendingError.message)
    } else {
      setPending(pendingData || [])
      setVerifiedCount(count || 0)
    }

    if (swapError) {
      setError((e) => e || swapError.message)
    } else {
      setSwapRequests(swapData || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const viewReceipt = async (path) => {
    setToast(null)
    const { data, error: signError } = await supabase.storage
      .from('receipts')
      .createSignedUrl(path, 60 * 5) // valid for 5 minutes
    if (signError) {
      setToast({ type: 'error', text: 'Could not open receipt: ' + signError.message })
      return
    }
    window.open(data.signedUrl, '_blank', 'noopener')
  }

  const approve = async (id) => {
    setActioningId(id)
    setToast(null)
    try {
      const { error: updateError } = await supabase
        .from('users')
        .update({ verified: true })
        .eq('id', id)
      if (updateError) throw updateError

      setPending((prev) => prev.filter((p) => p.id !== id))
      setVerifiedCount((c) => c + 1)
      setToast({ type: 'success', text: 'User approved and verified.' })
    } catch (err) {
      setToast({ type: 'error', text: err.message || 'Could not approve this user.' })
    } finally {
      setActioningId(null)
    }
  }

  const decideSwap = async (id, status) => {
    setActioningId(id)
    setToast(null)
    try {
      const { error: updateError } = await supabase
        .from('swap_requests')
        .update({ status, decided_at: new Date().toISOString() })
        .eq('id', id)
      if (updateError) throw updateError

      setSwapRequests((prev) => prev.filter((r) => r.id !== id))
      setToast({
        type: 'success',
        text: status === 'approved' ? 'Swap request approved.' : 'Swap request rejected.',
      })
    } catch (err) {
      setToast({ type: 'error', text: err.message || 'Could not update this request.' })
    } finally {
      setActioningId(null)
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-100 text-forest-700">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-bold">Admin</h1>
          <p className="text-sm text-forest-500">
            {verifiedCount} verified member{verifiedCount === 1 ? '' : 's'} · {pending.length} pending
            verification · {swapRequests.length} pending swap request
            {swapRequests.length === 1 ? '' : 's'}
          </p>
        </div>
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

      {loading && <p className="text-sm text-forest-500">Loading…</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* Swap requests queue */}
      {!loading && (
        <section className="mb-12">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
            <ArrowLeftRight className="h-5 w-5 text-forest-600" /> Swap contact requests
          </h2>

          {swapRequests.length === 0 ? (
            <div className="card flex flex-col items-center gap-2 py-10 text-center">
              <ArrowLeftRight className="h-7 w-7 text-forest-300" />
              <p className="text-sm text-forest-500">No pending swap requests right now.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {swapRequests.map((r) => (
                <div
                  key={r.id}
                  className="card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="text-sm">
                    <p className="font-semibold">
                      {r.requester?.full_name || 'Unknown'}{' '}
                      <span className="font-normal text-forest-400">wants to connect with</span>{' '}
                      {r.target?.full_name || 'Unknown'}
                    </p>
                    <p className="mt-1 text-forest-500">
                      {r.requester?.current_hospital || '—'}
                      <span className="mx-2 text-forest-300">⇄</span>
                      {r.target?.current_hospital || '—'}
                    </p>
                    <p className="mt-1 text-xs text-forest-400">
                      Requested {new Date(r.created_at).toLocaleDateString('en-KE')}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      onClick={() => decideSwap(r.id, 'rejected')}
                      disabled={actioningId === r.id}
                      className="btn-secondary !px-4 !py-2 text-sm"
                    >
                      <X className="h-4 w-4" /> Reject
                    </button>
                    <button
                      onClick={() => decideSwap(r.id, 'approved')}
                      disabled={actioningId === r.id}
                      className="btn-primary !px-4 !py-2 text-sm"
                    >
                      {actioningId === r.id ? 'Saving…' : 'Approve'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Verification queue */}
      {!loading && (
        <section>
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
            <Users className="h-5 w-5 text-forest-600" /> Account verification
          </h2>

          {pending.length === 0 ? (
            <div className="card flex flex-col items-center gap-2 py-12 text-center">
              <Users className="h-8 w-8 text-forest-300" />
              <p className="text-sm text-forest-500">
                No pending users right now. New registrations will show up here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {pending.map((p) => (
                <div
                  key={p.id}
                  className="card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <h3 className="font-semibold">{p.full_name}</h3>
                    <p className="mt-1 text-sm text-forest-500">
                      Phone: {p.phone || '—'} · National ID: {p.national_id || '—'}
                    </p>
                    <p className="text-xs text-forest-400">
                      Registered {new Date(p.created_at).toLocaleDateString('en-KE')}
                    </p>
                    {p.receipt_url ? (
                      <button
                        type="button"
                        onClick={() => viewReceipt(p.receipt_url)}
                        className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-forest-700 hover:underline"
                      >
                        <FileText className="h-4 w-4" /> View receipt
                      </button>
                    ) : (
                      <p className="mt-2 text-sm text-amber-600">No receipt uploaded yet</p>
                    )}
                  </div>
                  <button
                    onClick={() => approve(p.id)}
                    disabled={actioningId === p.id}
                    className="btn-primary shrink-0"
                  >
                    {actioningId === p.id ? 'Approving…' : 'Approve'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
