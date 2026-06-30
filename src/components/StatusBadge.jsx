import { CheckCircle2, Clock } from 'lucide-react'

export default function StatusBadge({ verified }) {
  if (verified) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-100 px-3 py-1 text-xs font-semibold text-forest-700">
        <CheckCircle2 className="h-3.5 w-3.5" /> Verified
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-600">
      <Clock className="h-3.5 w-3.5" /> Pending verification
    </span>
  )
}
