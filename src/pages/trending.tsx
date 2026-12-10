import { useQuery } from '@tanstack/react-query'
import { Container } from '@/components/ui/section'
import { CardGrid, CardGridSkeleton } from '@/components/movie/shelf'
import { ErrorBox } from '@/components/ui/loading'
import { trending } from '@/lib/api'

export function TrendingPage() {
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ['trending', 60], queryFn: () => trending(60), staleTime: 5 * 60_000 })

  return (
    <Container className="py-8">
      <h1 className="mb-1 text-2xl font-display font-semibold md:text-3xl">Trending now</h1>
      <p className="mb-6 text-sm text-muted">What everyone is watching right now.</p>

      {isLoading ? (
        <CardGridSkeleton count={15} />
      ) : error ? (
        <ErrorBox message="Couldn't load trending titles." onRetry={() => refetch()} />
      ) : (
        <CardGrid items={data?.subjectList} />
      )}
    </Container>
  )
}
