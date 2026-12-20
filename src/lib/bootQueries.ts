import { ApolloLink, Observable, type FetchResult } from "@apollo/client"

/**
 * Hands the app the GraphQL responses the boot script already asked for.
 *
 * The inline script in index.html knows, from the URL alone, which queries the
 * page being opened will send (the route map written by scripts/prerender.mjs),
 * and sends them while the bundle is still downloading. This link sits in front
 * of the HTTP link: when the app then asks for the same operation with the same
 * variables, it gets that response instead of a second round trip.
 *
 * The boot script sends the text Apollo itself would send (`__typename`
 * included, see scripts/vite-plugin-boot-query.mjs), so the response is the
 * one the HTTP link would have produced and the cache normalises it as usual.
 *
 * Each response is used once, and only during boot: anything not claimed
 * within MAX_AGE_MS is dropped, so a page opened minutes later never renders
 * from a response that old. A prefetch that failed or came back with errors
 * is not used either; the operation goes to the network as if this link were
 * not there.
 */

type BootQuery = {
  /** Operation name. */
  n: string
  /** Variables, as sent. */
  v: Record<string, unknown>
  /** The parsed response body, or null if the request failed. */
  p: Promise<{ data?: Record<string, unknown> | null, errors?: unknown[] } | null>
}

declare global {
  interface Window {
    __kontrolQueries?: BootQuery[]
  }
}

const MAX_AGE_MS = 15_000

/** Key-order independent, and blind to `undefined` members, like JSON on the wire. */
function stable (value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stable).join(",")}]`
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stable(v)}`).join(",")}}`
  }
  return JSON.stringify(value) ?? "null"
}

function take (name: string, variables: Record<string, unknown>) {
  const pending = typeof window === "undefined" ? undefined : window.__kontrolQueries
  if (!pending?.length) return undefined
  if (performance.now() > MAX_AGE_MS) {
    window.__kontrolQueries = []
    return undefined
  }
  const wanted = stable(variables ?? {})
  const index = pending.findIndex((q) => q.n === name && stable(q.v ?? {}) === wanted)
  if (index === -1) return undefined
  return pending.splice(index, 1)[0].p
}

export const bootQueryLink = new ApolloLink((operation, forward) => {
  const prefetched = take(operation.operationName, operation.variables)
  if (!prefetched) return forward(operation)

  return new Observable<FetchResult>((observer) => {
    let inner: { unsubscribe: () => void } | undefined
    let cancelled = false
    prefetched.then((body) => {
      if (cancelled) return
      if (body?.data && !body.errors?.length) {
        observer.next(body as FetchResult)
        observer.complete()
        return
      }
      inner = forward(operation).subscribe(observer)
    })
    return () => {
      cancelled = true
      inner?.unsubscribe()
    }
  })
})
