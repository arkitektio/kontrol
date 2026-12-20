// Renders the public landing route to real HTML at build time.
//
// Everything else in kontrol is per-user, cookie-authenticated and Apollo-driven,
// so it stays a client-rendered SPA. This one page is static copy: rendering it
// here means the banner paints from HTML instead of after ~250 KB of JS has
// parsed, and it gives crawlers and link-preview scrapers something to read.
//
// The copy comes from src/site/defaults.json, the same file src/site/config.ts
// imports, so the <title>/meta tags and the rendered banner cannot drift. A
// deployment that mounts its own /landing.json overrides them at runtime; what
// is baked in here is always the default.
//
// The output is still a plain static bundle behind nginx — no Node at runtime.
//
// IMPORTANT: dist/index.html is nginx's SPA fallback (try_files $uri /index.html).
// Prerendering the landing page into it would serve the landing HTML for every
// unmatched path — /home, /organization/:id/... — flashing the hero before the
// real route boots. So the pristine shell is preserved as dist/app.html and
// nginx falls back to that instead; see nginx.conf.

import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { prerenderToNodeStream } from 'react-dom/static'
import { createElement, isValidElement } from 'react'
import { BOOT_QUERIES } from './boot-queries.mjs'
import { bootDocument } from './vite-plugin-boot-query.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(root, 'dist')
const ssrDir = resolve(root, 'dist-ssr')

const site = JSON.parse(readFileSync(resolve(root, 'src/site/defaults.json'), 'utf8'))

const SITE_NAME = site.name

// The banner headline can be a slogan ("Take the K Pill"), which alone makes a
// poor browser tab and a poor link preview. Lead with the site name unless the
// two are the same string.
const PAGE_TITLE = site.title === site.name ? site.name : `${site.name} — ${site.title}`

// Keep in sync with the landing group in src/Router.tsx.
const PAGES = [
  {
    path: '/',
    out: 'index.html',
    title: PAGE_TITLE,
    description: site.description,
  },
]

function buildSsrBundle() {
  console.log('prerender: building SSR bundle')
  execFileSync(
    process.execPath,
    [
      resolve(root, 'node_modules/vite/bin/vite.js'),
      'build', '--ssr', 'src/entry-prerender.tsx', '--outDir', 'dist-ssr', '--logLevel', 'warn',
    ],
    { cwd: root, stdio: 'inherit' },
  )
}

async function renderToHtml(App, path) {
  const { prelude } = await prerenderToNodeStream(createElement(App, path === undefined ? {} : { path }))
  const chunks = []
  for await (const chunk of prelude) chunks.push(chunk)
  return Buffer.concat(chunks).toString('utf8')
}

/** Replace the empty root div with the rendered markup. */
function injectApp(template, html) {
  const marker = '<div id="root"></div>'
  if (!template.includes(marker)) {
    throw new Error(`prerender: could not find ${marker} in dist/index.html`)
  }
  return template.replace(marker, `<div id="root">${html}</div>`)
}

/** Per-page <title> and the description/OG/Twitter tags the shell has none of. */
function injectHead(template, { path, title, description }) {
  const tags = [
    `<meta name="description" content="${escapeAttr(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${escapeAttr(title)}" />`,
    `<meta property="og:description" content="${escapeAttr(description)}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${escapeAttr(title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(description)}" />`,
    // Deliberately relative: kontrol ships as one image serving any origin, so
    // there is no build-time canonical host to point at.
    `<link rel="canonical" href="${path}" />`,
  ].join('\n    ')

  return template
    .replace('<title>Kontrol</title>', `<title>${escapeAttr(title)}</title>\n    ${tags}`)
}

function escapeAttr(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

// ---------------------------------------------------------------------------
// The route map and the static app shell, for the boot script in index.html.
// ---------------------------------------------------------------------------

const MAP_PLACEHOLDER = '/*__ROUTE_MAP__*/null'
const SHELL_PLACEHOLDER = '<!--__BOOT_SHELL__-->'

function readManifest(dir) {
  return JSON.parse(readFileSync(resolve(dir, '.vite/manifest.json'), 'utf8'))
}

/** Same joining rule as src/routeRegistry.ts. */
function joinPath(parent, child) {
  if (child === undefined || child === '') return parent
  if (child.startsWith('/')) return child
  return (parent === '/' ? '' : parent).replace(/\/$/, '') + '/' + child
}

/** The import() of every lazy page inside a route element (`__loader`, see src/Router.tsx). */
function loadersIn(node, into) {
  if (Array.isArray(node)) return node.forEach((child) => loadersIn(child, into))
  if (!isValidElement(node)) return
  if (node.type && node.type.__loader) into.push(node.type.__loader)
  // Every prop, not only children: a layout takes its sidebar as a prop.
  for (const value of Object.values(node.props ?? {})) loadersIn(value, into)
}

/**
 * Every navigable route as { pattern, shell, loads }: `loads` are the page
 * loaders of the route and of the layout routes above it, `shell` says whether
 * it renders inside DetailLayout.
 */
function flattenRoutes(routes, DetailLayout) {
  const out = []
  const walk = (list, parent, shell, loads) => {
    for (const route of list) {
      const pattern = joinPath(parent, route.path)
      const inShell = shell || (isValidElement(route.element) && route.element.type === DetailLayout)
      const own = [...loads]
      loadersIn(route.element, own)
      // An index route is what renders at its parent's path, so where there is
      // one the parent is not listed a second time with fewer pages.
      const addressable = route.index || (route.path !== undefined && route.path !== '*')
      const hasIndexChild = route.children?.some((child) => child.index) ?? false
      if (addressable && !hasIndexChild) out.push({ pattern, shell: inShell, loads: own })
      if (route.children) walk(route.children, pattern, inShell, own)
    }
  }
  walk(routes, '/', false, [])
  return out
}

/**
 * Builds the map the boot script matches the URL against:
 *
 *   f: chunk file names (without "assets/")
 *   d: per file in f, the indexes of the files it imports statically
 *   q: [operationName, text, variablesTemplate] per boot query
 *   r: [pattern, usesAppShell (0|1), page chunks as indexes into f, indexes into q] per route
 *
 * A page loader is a function in the SSR bundle; its source names the SSR chunk
 * it imports, the SSR manifest maps that chunk back to its source module, and
 * the client build's chunk map (chunkMapPlugin in vite.config.ts) says which
 * browser file that module is in and what the file imports. Nothing is
 * matched by name, so a page that cannot be resolved is a build error rather
 * than a silently missing preload.
 */
function buildRouteMap(routes, DetailLayout) {
  const client = JSON.parse(readFileSync(resolve(dist, '.vite/chunks.json'), 'utf8'))
  const ssr = readManifest(ssrDir)
  const sourceOfSsrFile = new Map(Object.entries(ssr).map(([source, chunk]) => [chunk.file, source]))

  // What index.html already loads: the entry and its static imports.
  const preloaded = new Set()
  const closure = (file) => {
    if (preloaded.has(file)) return
    preloaded.add(file)
    for (const dep of client.imports[file] ?? []) closure(dep)
  }
  closure(client.entry)

  // Files get an index as they are first needed; `deps` runs parallel to
  // `files`. What index.html preloads anyway is left out of both.
  const files = []
  const deps = []
  const fileIndex = (file) => {
    const name = file.replace(/^assets\//, '')
    let index = files.indexOf(name)
    if (index !== -1) return index
    index = files.push(name) - 1
    deps[index] = [] // placeholder first: the import graph may revisit this file
    deps[index] = (client.imports[file] ?? []).filter((dep) => !preloaded.has(dep)).map(fileIndex)
    return index
  }

  const queries = BOOT_QUERIES.map((query) => ({
    ...query,
    used: false,
    entry: [query.name, bootDocument(root, query.file, query.name), query.variables],
  }))

  const table = flattenRoutes(routes, DetailLayout).map(({ pattern, shell, loads }) => {
    // The page chunks; the boot script follows `d` from them to everything
    // they import statically. Preloading only the pages would not do: browsers
    // do not fetch a preloaded module's own imports until it is executed
    // (measured in Chromium), which leaves one round trip per level of the
    // import graph.
    const wanted = new Set()
    for (const load of loads) {
      const imported = /import\(\s*["']\.\/([^"']+)["']\s*\)/.exec(load.toString())?.[1]
      const source = imported && sourceOfSsrFile.get(imported)
      const file = source && client.modules[source]
      if (!file) {
        throw new Error(`prerender: cannot resolve the page of ${pattern} to a built file (${load})`)
      }
      if (!preloaded.has(file)) wanted.add(fileIndex(file))
    }
    const chunkIndexes = [...wanted]

    const queryIndexes = []
    queries.forEach((query, index) => {
      const hit = query.at
        ? pattern === query.at
        : pattern === query.under || pattern.startsWith(query.under + '/')
      if (!hit) return
      query.used = true
      queryIndexes.push(index)
    })
    return [pattern, shell ? 1 : 0, chunkIndexes, queryIndexes]
  })

  const unused = queries.find((query) => !query.used)
  if (unused) {
    throw new Error(`prerender: boot query ${unused.name} matches no route (${unused.at ?? unused.under})`)
  }
  return { f: files, d: deps, q: queries.map((query) => query.entry), r: table }
}

/**
 * The part of the map one route needs, with its indexes rewritten. The
 * prerendered landing page carries only this: the one thing its boot script
 * can do with a route is send a returning visitor on to LANDING_FORWARD, and
 * the full map would push that page past what fits in the first round trip.
 */
function mapForRoute(map, pattern) {
  const route = map.r.find((entry) => entry[0] === pattern)
  if (!route) throw new Error(`prerender: no route ${pattern} in the route map`)
  const kept = []
  const keep = (index) => {
    if (kept.includes(index)) return
    kept.push(index)
    map.d[index].forEach(keep)
  }
  route[2].forEach(keep)
  const renumber = (index) => kept.indexOf(index)
  return {
    f: kept.map((index) => map.f[index]),
    d: kept.map((index) => map.d[index].map(renumber)),
    q: route[3].map((index) => map.q[index]),
    r: [[route[0], route[1], route[2].map(renumber), route[3].map((_, i) => i)]],
  }
}

// Where the boot script in index.html sends a returning visitor who opens "/".
const LANDING_FORWARD = '/home'

/** JSON that is safe inside an inline <script>. */
function scriptJson(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}

/**
 * Drop full-line comments and indentation from the inline scripts. Vite leaves
 * inline classic scripts as written, and the boot script is mostly explanation:
 * about 2 KB of every HTML response after compression. Only whole lines that
 * start with `//` go, so a `//` inside a string or a URL is never touched.
 */
function compactInlineScripts(html) {
  return html.replace(/<script>([\s\S]*?)<\/script>/g, (_match, code) => {
    const lines = code
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line !== '' && !line.startsWith('//'))
    return `<script>${lines.join('\n')}</script>`
  })
}

function injectBoot(template, map, shellHtml) {
  for (const marker of [MAP_PLACEHOLDER, SHELL_PLACEHOLDER]) {
    if (!template.includes(marker)) throw new Error(`prerender: could not find ${marker} in dist/index.html`)
  }
  // A function as the replacement: the query texts contain "$", which a string
  // replacement would read as a substitution pattern.
  return compactInlineScripts(template)
    .replace(MAP_PLACEHOLDER, () => scriptJson(map))
    .replace(SHELL_PLACEHOLDER, () => `<template id="boot-shell">${shellHtml}</template>`)
}

async function main() {
  buildSsrBundle()
  const { App, Shell, createRoutes, DetailLayout } = await import(resolve(ssrDir, 'entry-prerender.js'))

  const map = buildRouteMap(createRoutes(), DetailLayout)
  const shellHtml = await renderToHtml(Shell)
  const bare = readFileSync(resolve(dist, 'index.html'), 'utf8')
  console.log(
    `prerender: route map with ${map.r.length} routes, ${map.f.length} files, ${map.q.length} queries; ` +
    `app shell ${(shellHtml.length / 1024).toFixed(1)} KB`,
  )

  // The SPA fallback: the shell with an empty #root.
  writeFileSync(resolve(dist, 'app.html'), injectBoot(bare, map, shellHtml))
  console.log('prerender: wrote dist/app.html (SPA fallback shell)')

  const template = injectBoot(bare, mapForRoute(map, LANDING_FORWARD), shellHtml)
  for (const page of PAGES) {
    const html = await renderToHtml(App, page.path)
    const out = resolve(dist, page.out)
    mkdirSync(dirname(out), { recursive: true })
    writeFileSync(out, injectApp(injectHead(template, page), html))
    console.log(`prerender: ${page.path} -> dist/${page.out} (${(html.length / 1024).toFixed(1)} KB)`)
  }

  rmSync(ssrDir, { recursive: true, force: true })
  // The client manifest has served its purpose; it lists every source file.
  rmSync(resolve(dist, '.vite'), { recursive: true, force: true })
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
