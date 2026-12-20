import * as React from "react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar"
import { IdentitySkeleton } from "@/components/skeletons"
import { OrgSwitcher } from "@/components/OrgSwitcher"
import { NavUser } from "@/components/nav-user"
import { useUser, useAuthResolved } from "@/auth"
import { useMeQuery } from "@/graphql/queries/me.generated"

// While the boot session check is still in flight the identity slots show
// IdentitySkeleton (shared with ShellSkeleton, so the two cannot drift): without
// it the header and footer would paint their signed-out fallbacks ("User", the
// bare Arkitekt mark) and then swap once `Me` arrives. Deliberately not
// SidebarMenuSkeleton: that randomises its width, which would differ between
// the build-time render and the client.
export function AppSidebar({
  children,
  header,
  ...props
}: React.ComponentProps<typeof Sidebar> & { header?: React.ReactNode }) {
  const user = useUser()
  const resolved = useAuthResolved()
  const { data: meData } = useMeQuery({ skip: !user })

  const userData = meData?.me
    ? {
        name: meData.me.username,
        email: meData.me.email,
        avatar: meData.me.profile?.avatar?.presignedUrl || "",
      }
    : {
        name: user?.username || "User",
        email: user?.email || "",
        avatar: "",
      }

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        {header ?? (resolved ? <OrgSwitcher /> : <IdentitySkeleton />)}
      </SidebarHeader>
      <SidebarContent>{children}</SidebarContent>
      <SidebarFooter>
        {resolved ? <NavUser user={userData} /> : <IdentitySkeleton />}
      </SidebarFooter>
    </Sidebar>
  )
}
