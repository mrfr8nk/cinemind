import { Outlet, createRootRoute, createRoute, createRouter } from '@tanstack/react-router'
import { Header } from '@/components/site/header'
import { Footer } from '@/components/site/footer'
import { HomePage } from '@/pages/home'
import { SearchPage } from '@/pages/search'
import { TrendingPage } from '@/pages/trending'
import { DetailsPage } from '@/pages/details'
import { WatchPage } from '@/pages/watch'
import { NotFoundPage } from '@/pages/not-found'

function Layout() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-brand-ink">
        Skip to content
      </a>
      <Header />
      <main id="main" className="min-h-[60vh]">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}

const rootRoute = createRootRoute({ component: Layout, notFoundComponent: NotFoundPage })
const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: HomePage })
const searchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/search',
  component: SearchPage,
  validateSearch: (s: string | URLSearchParams | Record<string, unknown>) => {
    const sp = typeof s === 'string'
      ? new URLSearchParams(s)
      : s instanceof URLSearchParams
        ? s
        : new URLSearchParams(Object.entries(s ?? {}).map(([k, v]) => [k, String(v)]))
    const q = sp.get('q') ?? ''
    const type = (sp.get('type') ?? 'MOVIES') as 'MOVIES' | 'SERIES'
    const page = Number(sp.get('page')) || 1
    return { q, type, page }
  },
})
const trendingRoute = createRoute({ getParentRoute: () => rootRoute, path: '/trending', component: TrendingPage })
const detailsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/title/$id', component: DetailsPage })
const watchRoute = createRoute({ getParentRoute: () => rootRoute, path: '/watch/$id', component: WatchPage })

const routeTree = rootRoute.addChildren([indexRoute, searchRoute, trendingRoute, detailsRoute, watchRoute])
export const router = createRouter({ routeTree, defaultPreload: 'intent', scrollRestoration: true })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
