import { Suspense } from 'react'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { Apollo } from './Apollo'
import { AuthContextProvider } from './auth'
import { ErrorBoundary } from './components/ErrorBoundary'
import { createRoutes, RouteFallback } from './Router'
import { DetailLayout } from './components/layouts/DetailLayout'
import LavaBackground from './components/LavaBackground'
import { ShellSkeleton } from './components/skeletons'
import { SidebarProvider } from './components/ui/sidebar'

/**
 * Build-time entry for scripts/prerender.mjs. Mirrors the provider stack in
 * App.tsx + Router.tsx, but with a memory router and without App.tsx's
 * module-scope speculative work (it reads window.location and fires the `Me`
 * query — neither of which belongs in a build).
 *
 * Only the public landing routes are rendered this way. They sit outside
 * <AuthGate>, so they render with an unresolved session exactly as they do on a
 * cold client load: no queries (useMeQuery is skipped without a user) and the
 * sidebar identity slots showing their skeleton.
 */
export function App({ path }: { path: string }) {
  const router = createMemoryRouter(createRoutes(), { initialEntries: [path] })
  return (
    <Apollo>
      <ErrorBoundary>
        <AuthContextProvider>
          <Suspense fallback={<RouteFallback />}>
            <RouterProvider router={router} />
          </Suspense>
        </AuthContextProvider>
      </ErrorBoundary>
    </Apollo>
  )
}

/**
 * The static app shell the boot script shows a returning user before the
 * bundle has loaded: ShellSkeleton inside the same wrappers RootLayout gives
 * the real layout (minus the theme provider: the boot script has already put
 * the theme class on <html>).
 */
export function Shell() {
  return (
    <>
      <LavaBackground className="fixed inset-0 -z-10" dull />
      <SidebarProvider>
        <ShellSkeleton />
      </SidebarProvider>
    </>
  )
}

/**
 * For the route map: the real route tree, and the layout whose routes the
 * static shell stands in for (compared by identity in scripts/prerender.mjs).
 */
// eslint-disable-next-line react-refresh/only-export-components
export { createRoutes, DetailLayout }
