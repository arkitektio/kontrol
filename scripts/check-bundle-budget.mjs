// Fails the build when what every page has to download before it can run has
// grown past its budget. Runs last, on the final dist/.
//
// The numbers are what the browser fetches for dist/app.html (the shell every
// signed-in page is served): the HTML itself, the entry chunk, the chunks it
// preloads and the stylesheet. Sizes are gzip at level 6, which is what nginx
// serves when nothing in front of it compresses better.
//
// A budget is a tripwire, not a target: when one trips, find out what grew
// (an eager import of something only one page needs is the usual cause) before
// raising the number. Budgets sit about 5% above the sizes at the time of writing.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'

const dist = resolve('dist')
const KB = 1024

const BUDGETS = {
  // Minified, not gzipped: this is the code the browser must parse and run.
  'entry chunk (minified)': 208 * KB,
  'critical path (gzip): app.html + entry + preloads + css': 280 * KB,
  'app.html (gzip)': 12 * KB,
  // The landing page: one round trip for a first-time visitor if it fits the
  // initial congestion window (about 14 KB).
  'index.html (gzip)': 14 * KB,
}

const read = (file) => readFileSync(resolve(dist, file))
const gz = (buffer) => gzipSync(buffer, { level: 6 }).length

const appHtml = read('app.html')
const html = appHtml.toString('utf8')
const entry = /<script type="module"[^>]*\ssrc="\/([^"]+)"/.exec(html)?.[1]
if (!entry) throw new Error('budget: no entry script in dist/app.html')
const preloads = [...html.matchAll(/<link rel="modulepreload"[^>]*\shref="\/([^"]+)"/g)].map((m) => m[1])
const styles = [...html.matchAll(/<link rel="stylesheet"[^>]*\shref="\/([^"]+)"/g)].map((m) => m[1])

const sizes = {
  'entry chunk (minified)': read(entry).length,
  'critical path (gzip): app.html + entry + preloads + css':
    gz(appHtml) + [entry, ...preloads, ...styles].reduce((sum, file) => sum + gz(read(file)), 0),
  'app.html (gzip)': gz(appHtml),
  'index.html (gzip)': gz(read('index.html')),
}

let failed = false
for (const [name, budget] of Object.entries(BUDGETS)) {
  const size = sizes[name]
  const over = size > budget
  failed ||= over
  console.log(
    `${over ? '✗' : '✓'} ${name}: ${(size / KB).toFixed(1)} KB (budget ${(budget / KB).toFixed(0)} KB)`,
  )
}

// The prerendered landing page must be complete HTML. A pending Suspense
// boundary (React's `<!--$?-->` marker) means a boundary above the page made
// its fallback the first paint and pushed the real content into a script-driven
// swap: the text is still in the file, so only this marker shows it.
if (read('index.html').includes('<!--$?-->')) {
  failed = true
  console.log('✗ index.html has a pending Suspense boundary: the landing page no longer paints from HTML')
}

if (failed) {
  console.error('bundle budget exceeded, see scripts/check-bundle-budget.mjs')
  process.exit(1)
}
