import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { markOnce } from './lib/marks'

markOnce('kontrol:app')

// The CSP forbids eval; without `jitless` zod probes `new Function` once and
// the browser logs a CSP violation for it (zod then falls back to the same
// code path). Set on the global object zod adopts as its config when it loads
// (`globalThis.__zod_globalConfig ??= {}` in zod/v4/core/core.js) instead of
// through `import { config } from 'zod'`: that import put zod's core in the
// entry chunk of every page, though only the forms use zod. If a zod upgrade
// renames the global, the only effect is that console message coming back.
;(globalThis as { __zod_globalConfig?: Record<string, unknown> }).__zod_globalConfig = { jitless: true }

const container = document.getElementById('root')!
const tree = (
  <StrictMode>
    <App />
  </StrictMode>
)

// The public landing route ships as prerendered HTML (scripts/prerender.mjs), so
// it hydrates. Every other path is served the shell (dist/app.html) and mounts
// normally — hydrating that would make React discard and re-render the whole
// tree. A #root holding the static app-shell placeholder counts as empty: the
// boot script in index.html put it there (also over the landing HTML, for a
// returning user it sent on to /home), and React replaces it on first commit.
if (container.hasChildNodes() && !container.hasAttribute('data-boot-shell')) {
  hydrateRoot(container, tree)
} else {
  createRoot(container).render(tree)
}
