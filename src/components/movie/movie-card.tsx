import { Link } from '@tanstack/react-router'
import { Star } from 'lucide-react'
import type { MovieItem } from '@/lib/api'
import { fmtDuration } from '@/lib/api'
import { cn } from '@/lib/cn'

function isSeries(item: MovieItem) {
  return item.subjectType === 2
}

export function MovieCard({ item, className }: { item: MovieItem; className?: string }) {
  const year = item.releaseDate ? item.releaseDate.slice(0, 4) : ''
  const dur = fmtDuration(item.duration)
  const rating = item.imdbRatingValue ? Number(item.imdbRatingValue) : 0

  return (
    <Link
      to="/title/$id"
      params={{ id: item.subjectId }}
      className={cn('group relative block w-36 shrink-0 snap-start sm:w-40', className)}
      aria-label={item.title}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-line bg-surface-2">
        {item.cover?.url ? (
          <img
            src={item.cover.url}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            style={{ background: item.cover.avgHueDark }}
          />
        ) : (
          <div
            className="flex h-full w-full flex-col items-center justify-center gap-3 p-3 text-center"
            style={{
              background: item.cover?.avgHueDark
                ? `linear-gradient(160deg, ${item.cover.avgHueDark} 0%, rgba(10,12,18,0.95) 100%)`
                : 'linear-gradient(160deg, #232b3d 0%, #111520 100%)',
            }}
          >
            <span className="font-display text-5xl font-bold text-white/90">{item.title?.[0]?.toUpperCase() ?? '?'}</span>
            <span className="line-clamp-2 max-w-full text-xs font-medium text-white/55">{item.title}</span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-canvas/90 via-canvas/10 to-transparent" />
        {rating > 0 && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-canvas/80 px-2 py-1 text-xs font-semibold backdrop-blur">
            <Star className="h-3 w-3 fill-brand text-brand" />
            {rating.toFixed(1)}
          </span>
        )}
        {isSeries(item) && (
          <span className="absolute right-2 top-2 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-ink">
            Series
          </span>
        )}
      </div>
      <div className="mt-2.5 px-0.5">
        <h3 className="truncate text-sm font-medium leading-tight group-hover:text-brand">{item.title}</h3>
        <p className="mt-0.5 text-xs text-muted">
          {[year, dur, item.genre?.split(',')[0]].filter(Boolean).join(' · ')}
        </p>
      </div>
    </Link>
  )
}
