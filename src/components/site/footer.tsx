import { Link } from '@tanstack/react-router'
import { Container } from '@/components/ui/section'
import { site } from '@/site'

export function Footer() {
  const links = [...site.nav, { label: 'Browse', href: '/search' }]
  return (
    <footer className="border-t border-line bg-surface">
      <Container className="py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <p className="font-display text-lg font-semibold">{site.name}</p>
            <p className="mt-2 text-sm text-muted">{site.intro}</p>
          </div>
          <div className="flex flex-wrap gap-x-10 gap-y-4">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">Explore</p>
              <ul className="space-y-2">
                {links.slice(0, 3).map((l) => (
                  <li key={l.label}>
                    <Link to={l.href as '/' | '/search' | '/trending'} search={l.href === '/search' ? { q: '', type: 'MOVIES', page: 1 } : undefined}
                      className="text-sm text-ink hover:text-brand">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">Contact</p>
              <a href={`mailto:${site.email}`} className="text-sm text-ink hover:text-brand">{site.email}</a>
            </div>
          </div>
        </div>
        <div className="mt-10 border-t border-line pt-6 text-xs text-muted">
          <p>© {new Date().getFullYear()} {site.name}. Content via the GZ MovieBox API (God's Zeal). Not affiliated.</p>
        </div>
      </Container>
    </footer>
  )
}
