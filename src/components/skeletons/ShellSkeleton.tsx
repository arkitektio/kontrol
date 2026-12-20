import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
} from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { RouteSkeleton } from "./RouteSkeleton"

/** The org switcher and the user chip, before anyone knows who is signed in. */
export function IdentitySkeleton() {
  return (
    <div className="flex h-12 items-center gap-2 px-1">
      <Skeleton className="size-8 shrink-0 rounded-lg" />
      <div className="grid flex-1 gap-1.5 group-data-[collapsible=icon]:hidden">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  )
}

// Literal widths, in a fixed order: this markup is rendered at build time and
// must come out the same every time (see Bones.tsx on determinism).
const NAV_ROWS = ["w-24", "w-32", "w-20", "w-28", "w-24", "w-36", "w-20", "w-28"] as const

/**
 * The whole app shell as a placeholder: DetailLayout's sidebar, header and
 * content area, with nothing in them that needs a session or a query.
 *
 * It is shown twice, and has to look the same both times:
 *
 * 1. As static HTML. scripts/prerender.mjs renders it into a <template> in
 *    app.html, and the boot script puts it on screen before any JavaScript has
 *    downloaded, for a returning user opening a page that uses this shell.
 * 2. By <AuthGate>, from the first React render until the session check
 *    resolves. React replaces the static copy with this one, and then with the
 *    real DetailLayout, so the frame stays put from first paint to content.
 *
 * Mirrors the structure and classes of DetailLayout and AppSidebar. Change
 * those and this together, or the frame jumps when the real one mounts.
 * Needs a SidebarProvider above it, like DetailLayout.
 */
export function ShellSkeleton() {
  return (
    <>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <IdentitySkeleton />
        </SidebarHeader>
        <SidebarContent>
          <div className="flex flex-col gap-1 p-2">
            <Skeleton className="mx-2 my-2 h-3 w-20" />
            {NAV_ROWS.map((width, index) => (
              <div key={index} className="flex h-8 items-center gap-2 px-2">
                <Skeleton className="size-4 shrink-0 rounded-md" />
                <Skeleton className={`h-4 ${width}`} />
              </div>
            ))}
          </div>
        </SidebarContent>
        <SidebarFooter>
          <IdentitySkeleton />
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="bg-transparent">
        <header className="flex h-16 shrink-0 items-center gap-2">
          <div className="flex w-full items-center gap-2 px-4">
            <Skeleton className="-ml-1 size-7" />
            <Skeleton className="mr-2 h-4 w-px" />
            <Skeleton className="h-4 w-40" />
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <RouteSkeleton />
        </div>
      </SidebarInset>
    </>
  )
}
