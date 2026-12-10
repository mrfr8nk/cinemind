import { useNavigate, useRouterState } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { searchSuggestions, type SubjectType } from '@/lib/api'
import { cn } from '@/lib/cn'

export function SearchBar({
  initialValue = '',
  type,
  onPick,
  showTypeToggle = true,
  className,
}: {
  initialValue?: string
  type?: SubjectType
  onPick?: (q: string, t: SubjectType) => void
  showTypeToggle?: boolean
  className?: string
}) {
  const navigate = useNavigate()
  const routeState = useRouterState()
  const [q, setQ] = useState(initialValue)
  const [t, setT] = useState<SubjectType>(type ?? 'MOVIES')
  const [open, setOpen] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)
  const active = (routeState.location.pathname === '/search')
  const activeType = active ? (routeState.location.search as { type?: string }).type : undefined

  useEffect(() => setQ(initialValue), [initialValue])

  const { data: sugg } = useQuery({
    queryKey: ['suggestions', q, t],
    queryFn: () => searchSuggestions(q, 8),
    enabled: q.trim().length >= 2,
    staleTime: 30_000,
  })

  const submit = (query: string, subjectType: SubjectType) => {
    const term = query.trim()
    setOpen(false)
    if (onPick) {
      onPick(term, subjectType)
    } else {
      navigate({ to: '/search', search: { q: term, type: subjectType, page: 1 } })
    }
  }

  return (
    <div ref={boxRef} className={cn('relative flex items-center gap-3', className)}>
      <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-surface px-4 transition-colors focus-within:border-brand">
        <Search className="h-4 w-4 shrink-0 text-muted" />
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => e.key === 'Enter' && submit(q, t)}
          placeholder="Search movies & series…"
          className="h-full w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
          aria-label="Search movies and series"
        />
        {q && (
          <button onClick={() => { setQ(''); setOpen(false) }} aria-label="Clear search" className="text-muted hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      {showTypeToggle && (
        <div className="hidden shrink-0 overflow-hidden rounded-full border border-line text-xs font-semibold sm:flex">
          {(['MOVIES', 'SERIES'] as const).map((k) => (
            <button
              key={k}
              onClick={() => setT(k)}
              className={cn('h-11 px-3 transition-colors', (t === k) === (activeType === k) && active ? 'bg-surface-2 text-ink' : t === k ? 'bg-surface-2 text-ink' : 'text-muted hover:text-ink')}
            >
              {k === 'MOVIES' ? 'Movies' : 'Series'}
            </button>
          ))}
        </div>
      )}
      {open && sugg && sugg.length > 0 && (
        <ul className="absolute left-0 right-0 top-14 z-50 overflow-hidden rounded-xl border border-line bg-surface shadow-2xl shadow-canvas">
          {sugg.map((s) => (
            <li key={s}>
              <button
                onMouseDown={() => submit(s, t)}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-ink hover:bg-surface-2"
              >
                <Search className="h-3.5 w-3.5 text-muted" /> {s}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
