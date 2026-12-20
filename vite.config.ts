import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"
// @ts-expect-error - plain .mjs build helper, no types
import { bootQueryPlugin } from "./scripts/vite-plugin-boot-query.mjs"

type ModuleInfoLookup = (id: string) => { isEntry: boolean, importers: readonly string[] } | null

// Whether a module is loaded by the entry itself, i.e. reachable from it
// through static imports alone (a dynamic import() ends the chain). Walks up
// the static importers; only the answer for the module asked about is cached,
// since a partial walk says nothing certain about the modules it passed.
const reached = new Map<string, boolean>()
function reachedFromEntry(id: string, getModuleInfo: ModuleInfoLookup): boolean {
  const known = reached.get(id)
  if (known !== undefined) return known
  const seen = new Set<string>([id])
  const queue = [id]
  let result = false
  while (queue.length > 0 && !result) {
    const info = getModuleInfo(queue.pop()!)
    if (!info) continue
    if (info.isEntry) result = true
    for (const importer of info.importers) {
      if (!seen.has(importer)) { seen.add(importer); queue.push(importer) }
    }
  }
  reached.set(id, result)
  return result
}

/**
 * Writes dist/.vite/chunks.json for scripts/prerender.mjs: which built file
 * each source module ended up in, and which files each file imports
 * statically. Vite's own manifest cannot answer the first question once small
 * chunks share a file: Rollup is free to put a page in a chunk that carries
 * another module's name, and the manifest is keyed by chunk, not by module.
 */
function chunkMapPlugin(root: string): Plugin {
  return {
    name: "kontrol-chunk-map",
    apply: "build",
    generateBundle(_options, bundle) {
      if (this.environment.name !== "client") return
      const modules: Record<string, string> = {}
      const imports: Record<string, string[]> = {}
      let entry = ""
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== "chunk") continue
        if (chunk.isEntry) entry = chunk.fileName
        imports[chunk.fileName] = chunk.imports
        for (const id of chunk.moduleIds) {
          if (id.startsWith(root + "/") && !id.includes("node_modules")) modules[id.slice(root.length + 1)] = chunk.fileName
        }
      }
      this.emitFile({ type: "asset", fileName: ".vite/chunks.json", source: JSON.stringify({ entry, modules, imports }) })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss(), bootQueryPlugin({ root: __dirname }), chunkMapPlugin(__dirname)],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    allowedHosts: true,
  },
  // The prerender bundle (scripts/prerender.mjs) runs in plain Node, where
  // externalised browser deps break on CJS/ESM interop (@apollo/client exports
  // no named ESM bindings). Bundling them sidesteps the interop entirely.
  ssr: {
    noExternal: true,
    // ...except React itself: scripts/prerender.mjs imports react-dom/static
    // from node_modules, and a second bundled copy means two renderers and a
    // null dispatcher ("Cannot read properties of null (reading 'useContext')").
    external: ['react', 'react-dom'],
  },
  build: {
    // The SSR build's manifest tells scripts/prerender.mjs which source module
    // a page loader imports; chunkMapPlugin tells it where that module went in
    // the client build. It deletes dist/.vite afterwards, so neither is served.
    manifest: true,
    rollupOptions: {
      // The SSR build (scripts/prerender.mjs) is a single bundle for Node and
      // must not be split — manualChunks is a client-only concern.
      output: isSsrBuild ? {} : {
        // Keep the big, rarely-changing vendors in their own hashed chunks so an
        // app deploy doesn't invalidate ~500 KB of cached framework code. Vite
        // emits <link rel="modulepreload"> for these, so there is no waterfall.
        // INVARIANT: these groups must form a DAG — a cycle (e.g. react ↔ apollo)
        // makes a chunk evaluate before its dependency and crashes at boot
        // ("can't access property 'Activity', C is undefined"). So:
        //  - "react" is a LEAF: react/react-dom/scheduler plus the shared helpers
        //    everyone needs (Rollup's CJS interop helper is a virtual module, not
        //    under node_modules, and must be pinned here or it lands wherever).
        //  - every other group may import only "react" or itself.
        // scripts/check-chunk-cycles.mjs verifies this after `pnpm build`.
        //
        // "radix" holds only what the entry reaches through static imports (the
        // sidebar, menus, dialog, tooltip): index.html preloads the chunk on
        // every page, and select, slider, popover and the other widgets that
        // only some pages use were a third of it. Those are left to Rollup,
        // which puts them with the pages that import them.
        manualChunks(id, { getModuleInfo }) {
          if (id.includes("commonjsHelpers") || /node_modules\/tslib\//.test(id)) return "react"
          if (!id.includes("node_modules")) return undefined
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return "react"
          if (
            /node_modules\/(@apollo|graphql|graphql-tag|@wry|optimism|zen-observable|zen-observable-ts|ts-invariant|rehackt|symbol-observable|hoist-non-react-statics|react-is|prop-types)\//.test(id)
          )
            return "apollo"
          if (/node_modules\/(react-router|react-router-dom|@remix-run|turbo-stream|cookie|set-cookie-parser)\//.test(id)) return "router"
          if (
            /node_modules\/(@radix-ui|@floating-ui|react-remove-scroll|react-remove-scroll-bar|react-style-singleton|aria-hidden|use-callback-ref|use-sidecar|get-nonce|detect-node-es)\//.test(id)
          )
            return reachedFromEntry(id, getModuleInfo) ? "radix" : undefined
          return undefined
        },
      },
    },
  },
}))
