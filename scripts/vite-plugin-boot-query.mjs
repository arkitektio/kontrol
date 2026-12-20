// Injects the printed `Me` GraphQL document into index.html so the pre-paint
// boot script can fire that request in parallel with the bundle download,
// instead of after ~250 KB of JS has been fetched and parsed.
//
// The text is derived from src/graphql/queries/me.graphql and its fragment
// closure at build time — never hand-copied — so it cannot drift from what
// MeDocument sends. src/App.tsx primes the Apollo cache with the result.

import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { Kind, parse, print, visit } from 'graphql'

const PLACEHOLDER = '__ME_QUERY__'

/** Read one `fragment X on Y { ... }` / `query X { ... }` block by brace matching. */
function readBlock(source, startIndex) {
  const open = source.indexOf('{', startIndex)
  if (open === -1) throw new Error('boot-query: unbalanced block')
  let depth = 0
  for (let i = open; i < source.length; i++) {
    if (source[i] === '{') depth++
    else if (source[i] === '}') {
      depth--
      if (depth === 0) return source.slice(startIndex, i + 1)
    }
  }
  throw new Error('boot-query: unterminated block')
}

function collectFragments(dir) {
  const fragments = new Map()
  for (const entry of readdirSync(dir, { withFileTypes: true, recursive: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.graphql')) continue
    const source = readFileSync(join(entry.parentPath ?? entry.path, entry.name), 'utf8')
    const re = /fragment\s+(\w+)\s+on\s+\w+\s*\{/g
    let match
    while ((match = re.exec(source)) !== null) {
      fragments.set(match[1], readBlock(source, match.index))
    }
  }
  return fragments
}

/** The operation plus every fragment it transitively spreads. */
function buildDocument(operation, fragments) {
  const needed = []
  const seen = new Set()
  const visit = (text) => {
    for (const [, name] of text.matchAll(/\.\.\.(\w+)/g)) {
      if (seen.has(name)) continue
      seen.add(name)
      const fragment = fragments.get(name)
      if (!fragment) throw new Error(`boot-query: no definition for fragment ${name}`)
      needed.push(fragment)
      visit(fragment)
    }
  }
  visit(operation)
  return [operation, ...needed].join('\n')
}

/**
 * Add `__typename` to every selection set below the operation root, as Apollo
 * does to each query it sends (addTypenameToDocument). The response then has
 * the shape Apollo expects from its own request: without the type names the
 * cache cannot normalise the objects, and stores a second, detached copy of
 * each that later mutations never update.
 */
function withTypenames(text) {
  const typename = { kind: Kind.FIELD, name: { kind: Kind.NAME, value: '__typename' } }
  return print(
    visit(parse(text), {
      SelectionSet: {
        enter(node, _key, parent) {
          if (parent && parent.kind === Kind.OPERATION_DEFINITION) return undefined
          const has = node.selections.some(
            (selection) => selection.kind === Kind.FIELD && selection.name.value.startsWith('__'),
          )
          if (has) return undefined
          return { ...node, selections: [...node.selections, typename] }
        },
      },
    }),
  )
}

/**
 * The text of one named query from a file under src/graphql, with its fragment
 * closure and type names, on one line. Also used by scripts/prerender.mjs for
 * the per-route queries in the route map.
 */
export function bootDocument(root, file, name) {
  const source = readFileSync(join(root, 'src/graphql', file), 'utf8').replace(/#[^\n]*/g, '')
  const start = new RegExp(`\\bquery\\s+${name}\\b`).exec(source)
  if (!start) throw new Error(`boot-query: no query ${name} in src/graphql/${file}`)
  const operation = readBlock(source, start.index)
  const fragments = collectFragments(join(root, 'src/graphql'))
  return withTypenames(buildDocument(operation, fragments)).replace(/\s+/g, ' ').trim()
}

export function bootQueryPlugin({ root }) {
  return {
    name: 'kontrol-boot-query',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        if (!html.includes(PLACEHOLDER)) return html
        const text = bootDocument(root, 'queries/me.graphql', 'Me')
        return html.replace(PLACEHOLDER, JSON.stringify(text).slice(1, -1))
      },
    },
  }
}
