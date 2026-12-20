import { useSyncExternalStore } from "react"

/**
 * Whether the page chunks for the URL the app booted on are in.
 *
 * App.tsx starts them (preloadRoute in Router.tsx) and reports here when they
 * have settled; <AuthGate> waits for this as well as for the session, so the
 * first render below the gate finds its page loaded and no Suspense fallback
 * is shown. A separate module because the gate cannot import the router: the
 * router imports the gate.
 *
 * Starts out ready, so anything that never calls waitForBootRoute (the
 * build-time render) is not held back.
 */
let ready = true
const listeners = new Set<() => void>()

export function waitForBootRoute (pages: Promise<unknown>) {
  ready = false
  const done = () => {
    ready = true
    for (const listener of listeners) listener()
  }
  pages.then(done, done)
}

function subscribe (listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function useBootRouteReady (): boolean {
  return useSyncExternalStore(subscribe, () => ready, () => true)
}
