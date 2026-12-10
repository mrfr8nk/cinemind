import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight, TrendingUp } from 'lucide-react'
import { Container } from '@/components/ui/section'
import { SearchBar } from '@/components/movie/search-bar'
import { Shelf, ShelfSkeleton } from '@/components/movie/shelf'
import { ErrorBox } from '@/components/ui/loading'
import { homepage, popularSearches, trending, type MovieItem } from '@/lib/api'
import { site } from '@/site'

function shelfItems(o: { banner?: { items: { subject: MovieItem | null }[] }; subjects?: (MovieItem | null)[] }) {
  const raw = o.banner?.items?.length ? o.banner.items.map((x) => x.subject) : o.subjects ?? []
  return raw.filter((x): x is MovieItem => !!x && !!x.cover?.url)
}

const norm = (t?: string) => (t ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

export function HomePage() {
  const { data: home, isLoading: hLoading, error: hErr, refetch: hRef } = useQuery({ queryKey: ['home'], queryFn: homepage })
  const { data: trends, isLoading: tLoading } = useQuery({ queryKey: ['trending'], queryFn: () => trending(30), staleTime: 5 * 60_000 })
  const { data: pops } = useQuery({ queryKey: ['popular'], queryFn: popularSearches, staleTime: 10 * 60_000 })

  const banner = home?.operatingList?.find((o) => o.banner?.items?.length)
  const heroItem = banner?.banner?.items?.[0]?.subject ?? null
  const bannerTitle = banner?.title

  // Drop poster-less items and de-duplicate titles that repeat across shelves.
  const seen = new Set<string>([...(banner?.banner?.items ?? []).map((b) => norm(b.subject?.title))])
  const shelves = (home?.operatingList ?? [])
    .map((o) => ({ title: o.title, items: shelfItems(o) }))
    .map((s) => ({ title: s.title, items: s.items.filter((x) => { const k = norm(x.title); if (seen.has(k)) return false; seen.add(k); return true }) }))
    .filter((s) => s.items.length > 0 && s.title !== bannerTitle)

  return (
    <>
      {/* Hero */}
      <section className="hero-vignette relative overflow-hidden border-b border-line bg-canvas">
        {heroItem?.cover?.url && (
          <img src={heroItem.cover.url} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-25 blur-2xl" />
        )}
        <div className="relative">
          <Container className="py-10 md:py-16">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-brand">{site.name} · Now streaming</p>
            <h1 className="max-w-2xl text-3xl font-display font-semibold leading-tight md:text-5xl">
              Stream anything, <span className="text-brand">in any quality.</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm text-muted md:text-base">{site.intro}</p>
            <SearchBar className="mt-7 max-w-xl" />
            {pops && pops.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-2.5">
                <span className="text-xs uppercase tracking-wide text-muted">Popular:</span>
                {pops.slice(0, 6).map((w) => (
                  <Link key={w} to="/search" search={{ q: w, type: 'MOVIES', page: 1 }}
                    className="rounded-full border border-line bg-surface/60 px-3.5 py-1.5 text-xs text-ink transition-colors hover:border-brand hover:text-brand">
                    {w}
                  </Link>
                ))}
              </div>
            )}
          </Container>
        </div>
      </section>

      <Container className="py-10">
        {hLoading ? (
          <><Shelf title="Featured" items={undefined}><ShelfSkeleton /></Shelf><Shelf title="Top picks" items={undefined}><ShelfSkeleton /></Shelf></>
        ) : hErr ? (
          <ErrorBox message="Couldn't load the homepage. Check your connection." onRetry={() => hRef()} />
        ) : (
          <>
            {banner && banner.banner && banner.banner.items.length > 0 && (
              <Shelf title={banner.title || 'Featured'} items={shelfItems(banner)} />
            )}
            {shelves.map((s) => (
              <Shelf key={s.title} title={s.title} items={s.items} />
            ))}
          </>
        )}

        {tLoading ? (
          <Shelf title="Trending now" items={undefined}><ShelfSkeleton /></Shelf>
        ) : (
          <Shelf title="Trending now" items={(trends?.subjectList ?? []).filter((x) => !!x && !!x.cover?.url)} />
        )}

        {/* Browse CTA */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-6">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold"><TrendingUp className="h-5 w-5 text-brand" /> Browse the catalogue</h2>
            <p className="mt-1 text-sm text-muted">Movies &amp; series from every platform.</p>
          </div>
          <Link to="/search" search={{ q: '', type: 'MOVIES', page: 1 }}
            className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-hover">
            Start browsing <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </Container>
    </>
  )
}
