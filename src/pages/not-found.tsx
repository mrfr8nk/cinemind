import { Link } from '@tanstack/react-router'
import { Home, Search } from 'lucide-react'
import { Container } from '@/components/ui/section'
import { site } from '@/site'

export function NotFoundPage() {
  return (
    <Container className="flex min-h-[55vh] flex-col items-center justify-center gap-5 py-16 text-center">
      <p className="text-6xl font-display font-bold text-brand">404</p>
      <h1 className="text-2xl font-display font-semibold">Nothing at this address</h1>
      <p className="max-w-md text-sm text-muted">The title or page you're looking for isn't here. Head back home or start a fresh search.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link to="/" className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-brand-ink hover:bg-brand-hover">
          <Home className="h-4 w-4" /> {site.name} home
        </Link>
        <Link to="/search" search={{ q: '', type: 'MOVIES', page: 1 }} className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm text-ink hover:border-brand">
          <Search className="h-4 w-4" /> Browse
        </Link>
      </div>
    </Container>
  )
}
