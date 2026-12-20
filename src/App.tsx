import { Apollo, client } from './Apollo'
import { AuthContextProvider } from './auth'
import { ErrorBoundary } from './components/ErrorBoundary'
import Router, { preloadRoute } from './Router'
import { wasAuthenticated } from './lib/allauth'
import { waitForBootRoute } from './lib/bootRoute'
import { MeDocument } from './graphql/queries/me.generated'

// Speculative boot work, done while the module graph is still evaluating
// rather than when the first render gets to it.
//
// The page chunk for the URL being opened: React.lazy would only ask for it
// once the session check had resolved and the layout had mounted. <AuthGate>
// waits for it, so the page renders without a Suspense fallback in between.
waitForBootRoute(preloadRoute(window.location.pathname))

// `Me`, for returning users: every part of the shell reads it. index.html has
// usually sent it already, in parallel with the bundle download, and
// bootQueryLink (src/lib/bootQueries.ts) answers this from that response; if it
// did not run or failed, this is the request. Best-effort either way: a stale
// hint or a missing CSRF cookie just means the hooks ask again.
if (wasAuthenticated()) {
  client.query({ query: MeDocument }).catch(() => {})
}

function App () {
  return (
    <Apollo>
    <ErrorBoundary>
    <AuthContextProvider>
      <Router />
    </AuthContextProvider>
    </ErrorBoundary>
    </Apollo>
  )
}

export default App
