import { useMemo, useState } from 'react'
import { Search, X, Check } from 'lucide-react'

export default function HospitalMultiSelect({ options, value, onChange, max = 5 }) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter((h) => h.toLowerCase().includes(q))
  }, [options, query])

  const toggle = (hospital) => {
    if (value.includes(hospital)) {
      onChange(value.filter((h) => h !== hospital))
    } else {
      if (value.length >= max) return
      onChange([...value, hospital])
    }
  }

  return (
    <div>
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search hospitals…"
          className="input-field pl-9"
        />
      </div>

      {value.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {value.map((h) => (
            <span
              key={h}
              className="inline-flex items-center gap-1.5 rounded-full bg-forest-100 px-3 py-1 text-xs font-medium text-forest-700"
            >
              {h}
              <button
                type="button"
                onClick={() => toggle(h)}
                className="rounded-full p-0.5 hover:bg-forest-200"
                aria-label={`Remove ${h}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <p className="mb-2 text-xs text-forest-500">
        {value.length}/{max} selected
      </p>

      <div className="max-h-64 overflow-y-auto rounded-xl border border-forest-100">
        {filtered.length === 0 && (
          <p className="px-4 py-3 text-sm text-forest-400">No hospitals match your search.</p>
        )}
        {filtered.map((h) => {
          const selected = value.includes(h)
          const disabled = !selected && value.length >= max
          return (
            <button
              type="button"
              key={h}
              disabled={disabled}
              onClick={() => toggle(h)}
              className={`flex w-full items-center justify-between gap-2 border-b border-forest-50 px-4 py-2.5 text-left text-sm transition last:border-b-0 ${
                selected
                  ? 'bg-forest-50 text-forest-800'
                  : disabled
                  ? 'cursor-not-allowed text-forest-300'
                  : 'text-forest-700 hover:bg-forest-50'
              }`}
            >
              <span>{h}</span>
              {selected && <Check className="h-4 w-4 shrink-0 text-forest-600" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
