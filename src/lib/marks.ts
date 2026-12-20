/**
 * Boot milestones on the browser's performance timeline, each recorded once.
 * Read them in the console of any build with
 *
 *   performance.getEntriesByType("mark").map((m) => [m.name, Math.round(m.startTime)])
 *
 * kontrol:shell    the static app shell was put on screen (index.html, returning users)
 * kontrol:app      the entry chunk started running
 * kontrol:session  the boot session check resolved
 * kontrol:route    the first page chunk rendered inside the app shell
 *
 * Times are milliseconds since the navigation started.
 */
const done = new Set<string>()

export function markOnce (name: string) {
  if (done.has(name)) return
  done.add(name)
  try {
    performance.mark(name)
  } catch {
    /* no performance timeline (build-time render) */
  }
}
