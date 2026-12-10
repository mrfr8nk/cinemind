import type { ReactNode } from 'react'
import type { MovieItem } from '@/lib/api'
import { MovieCard } from '@/components/movie/movie-card'
import { Skeleton } from '@/components/ui/loading'

export function Shelf({ title, items, children }: { title?: string; items?: MovieItem[]; children?: React.ReactNode }) {
  return (
    <section className="mb-12 md:mb-14">
      {title && <h2 className="mb-4 text-lg font-display font-semibold">{title}</h2>}
      {items && items.length > 0 ? (
        <div className="relative">
          <div className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1 md:-mx-8 md:px-8">
            {items.map((it) => <MovieCard key={it.subjectId} item={it} />)}
          </div>
          {/* edge fade: next card peeks under a gradient instead of a hard cut */}
          <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-canvas to-transparent md:w-16" />
        </div>
      ) : children}
    </section>
  )
}

export function CardGrid({ items }: { items?: MovieItem[] }) {
  if (!items || items.length === 0) return null
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {items.map((it) => <MovieCard key={it.subjectId} item={it} className="w-full sm:w-auto" />)}
    </div>
  )
}

export function CardGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {Array.from({ length: count }).map((_, i) => <Skeleton key={i} className="aspect-[2/3] w-full" />)}
    </div>
  )
}

export function ShelfSkeleton() {
  return (
    <div className="no-scrollbar flex gap-3 overflow-hidden">
      {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="aspect-[2/3] w-36 shrink-0 sm:w-40" />)}
    </div>
  )
}
