// The queries the boot script in index.html sends for a route, before the
// bundle has downloaded. Read by scripts/prerender.mjs, which writes them into
// the route map; src/lib/bootQueries.ts hands the responses to Apollo.
//
// Each entry names a query and the variables the page's own hook passes. They
// must match that hook exactly (key order aside): a response is only used for
// the same operation with the same variables, so a mismatch is never wrong
// data, only a wasted request. A ":name" string stands for that route parameter.
//
// `at` is one route pattern; `under` is that route and everything nested in it.
// Patterns are the full paths from src/Router.tsx. An entry that matches no
// route fails the build, so a renamed route cannot silently drop its queries.
//
// Every query here is sent on every load of its routes by a returning user, and
// its text is shipped in every HTML response. Keep the list to what those pages
// always ask for first.
export const BOOT_QUERIES = [
  {
    // OrganizationSidebar, on every organization page.
    under: '/organization/:orgId',
    file: 'queries/sidebar_hubs.graphql',
    name: 'SidebarHubs',
    variables: { filters: { organization: ':orgId' } },
  },
  {
    // OrganizationDashboard (FullDashboard).
    at: '/organization/:orgId',
    file: 'queries/organization.graphql',
    name: 'SidebarOrganization',
    variables: { id: ':orgId' },
  },
  {
    at: '/organization/:orgId',
    file: 'queries/hub.graphql',
    name: 'Hubs',
    variables: { filters: { organization: ':orgId' } },
  },
]
