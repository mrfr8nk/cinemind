import { Link, useParams } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Clock, Download, Play, Star, Tv, Calendar } from 'lucide-react'
import { Container } from '@/components/ui/section'
import { Shelf, CardGridSkeleton } from '@/components/movie/shelf'
import { Center, ErrorBox } from '@/components/ui/loading'
import { itemDetails, recommendations, fmtDuration, type MovieItem } from '@/lib/api'

export function DetailsPage() {
  const { id } = useParams({ from: '/title/$id' })

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['details', id],
    queryFn: () => itemDetails(id, undefined),
  })
  const { data: recs, isLoading: rLoading } = useQuery({
    queryKey: ['recs', id],
    queryFn: () => recommendations(id, 12),
  })

  if (isLoading) return <Center label="Loading title…" />
  if (error || !data) return <ErrorBox message="Couldn't load this title." onRetry={() => refetch()} />

  const m = data.subject
  const year = m.releaseDate?.slice(0, 4)
  const rating = m.imdbRatingValue ? Number(m.imdbRatingValue) : 0
  const seasons = (data.resource?.seasons ?? m.seasons ?? []).filter((s) => s.maxEp > 0)
  const hasSeries = seasons.length > 0

  return (
    <>
      <section className="hero-vignette relative overflow-hidden border-b border-line">
        {m.cover?.url && <img src={m.cover.url} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-20 blur-3xl" />}
        <div className="relative">
          <Container className="py-8 md:py-12">
            <Link to="/search" search={{ q: m.title, type: 'MOVIES', page: 1 }} className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
              <ArrowLeft className="h-4 w-4" /> Back to search
            </Link>
            <div className="flex flex-col gap-6 md:flex-row md:gap-8">
              <div className="w-40 shrink-0 sm:w-48">
                {m.cover?.url ? (
                  <img src={m.cover.url} alt={m.title} className="aspect-[2/3] w-full rounded-2xl border border-line object-cover" />
                ) : (
                  <div className="flex aspect-[2/3] items-center justify-center rounded-2xl border border-line bg-surface-2 text-4xl font-display">{m.title?.[0]}</div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {hasSeries && <span className="rounded-full bg-surface-2 px-2.5 py-1 text-xs font-semibold"><Tv className="mr-1 inline h-3.5 w-3.5" /> {seasons.length} season{seasons.length > 1 ? 's' : ''}</span>}
                  {year && <span className="rounded-full bg-surface-2 px-2.5 py-1 text-xs font-semibold"><Calendar className="mr-1 inline h-3.5 w-3.5" /> {year}</span>}
                  {m.genre && <span className="rounded-full bg-surface-2 px-2.5 py-1 text-xs font-semibold">{m.genre.split(',').slice(0, 2).join(', ')}</span>}
                </div>
                <h1 className="mt-3 text-3xl font-display font-semibold leading-tight md:text-4xl">{m.title}</h1>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
                  {rating > 0 && <span className="inline-flex items-center gap-1.5"><Star className="h-4 w-4 fill-brand text-brand" /> <b className="text-ink">{rating.toFixed(1)}</b> {m.imdbRatingCount ? <span>({m.imdbRatingCount.toLocaleString()})</span> : null}</span>}
                  {fmtDuration(m.duration) && <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" /> {fmtDuration(m.duration)}</span>}
                  {m.countryName && <span>{m.countryName}</span>}
                </div>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">{m.description || 'No synopsis available.'}</p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to="/watch/$id" params={{ id }} className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-hover">
                    <Play className="h-4 w-4 fill-current" /> Watch now
                  </Link>
                  <Link to="/watch/$id" params={{ id }} className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-brand">
                    <Download className="h-4 w-4" /> Get quality
                  </Link>
                </div>

                {data.stars && data.stars.length > 0 && (
                  <div className="mt-7">
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Cast</h2>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {data.stars.slice(0, 8).map((c) => (
                        <span key={c.name} className="rounded-full border border-line px-3 py-1.5 text-xs">
                          <b className="text-ink">{c.name}</b> <span className="text-muted">· {c.role}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Container>
        </div>
      </section>

      <Container className="py-10">
        {rLoading ? (
          <Shelf title="You might also like" items={undefined}><CardGridSkeleton count={6} /></Shelf>
        ) : (
          <Shelf title="You might also like" items={recs?.items} />
        )}
      </Container>
    </>
  )
}
