import { useRouter } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import { Container } from '@/components/ui/section'
import { SearchBar } from '@/components/movie/search-bar'
import { CardGrid, CardGridSkeleton } from '@/components/movie/shelf'
import { ErrorBox } from '@/components/ui/loading'
import { searchMovies, type SubjectType } from '@/lib/api'

export function SearchPage() {
  const router = useRouter()
  const s = router.state.location.search as { q: string; type: SubjectType; page: number }
  const query = s.q.trim()
  const type = s.type
  const page = s.page

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['search', query, type, page],
    queryFn: () => searchMovies(query, type, page, 24),
    enabled: query.length >= 1,
    placeholderData: (prev) => prev,
  })

  const changePage = (p: number) => router.navigate({ to: '/search', search: { q: query, type, page: p }, resetScroll: false })

  return (
    <Container className="py-8">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl font-display font-semibold md:text-3xl">
          {query ? <>Results for “{query}”</> : 'Browse'}
        </h1>
        <SearchBar initialValue={query} type={type} className="w-full md:w-80" />
      </div>

      {query.length < 1 ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line py-16 text-center">
          <Search className="h-8 w-8 text-muted" />
          <p className="text-sm text-muted">Type a title, actor, or genre above to search the catalogue.</p>
        </div>
      ) : isLoading ? (
        <CardGridSkeleton count={15} />
      ) : error ? (
        <ErrorBox message="Couldn't load results." onRetry={() => refetch()} />
      ) : data && data.items.length === 0 ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 rounded-2xl border border-line py-16 text-center">
          <p className="text-lg font-display">No matches for “{query}”</p>
          <p className="text-sm text-muted">Try a different spelling, or switch to {type === 'MOVIES' ? 'series' : 'movies'}.</p>
        </div>
      ) : (
        <>
          <CardGrid items={data?.items} />
          {data && Number(data.pager.nextPage) > page && (
            <div className="mt-10 flex justify-center">
              <button onClick={() => changePage(page + 1)}
                className="rounded-full border border-line px-6 py-2.5 text-sm font-medium text-ink transition-colors hover:border-brand">
                Load more
              </button>
            </div>
          )}
        </>
      )}
    </Container>
  )
}
