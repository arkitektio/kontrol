import { useState } from "react"
import { EyeOff, X } from "lucide-react"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AdminOnly } from "@/components/AdminOnly"
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog"
import { MemberPicker } from "@/components/MemberPicker"
import { useSetHubHiddenFromMutation } from "@/graphql/mutations/hub.generated"
import type { HubFragment } from "@/graphql/fragments/hub.generated"
import type { ListMembershipFragment } from "@/graphql/fragments/membership.generated"
import { toastError } from "@/lib/errors"

/** Admins are never hidden from a hub: lok refuses, so the picker says why up front. */
function notHideable(membership: ListMembershipFragment): string | null {
  return membership.roles.some((role) => role.identifier === "admin") ? "Admin — always sees every hub" : null
}

/**
 * Which members this hub is hidden from. A hidden member neither sees the hub nor
 * uses it: hiding ends their app logins and mandates on it at once.
 */
export function HubVisibilityCard({ hub, orgId }: { hub: HubFragment; orgId?: string }) {
  const [setHiddenFrom, { loading }] = useSetHubHiddenFromMutation()
  const [pending, setPending] = useState<ListMembershipFragment | null>(null)
  if (!orgId) return null

  const hiddenIds = hub.hiddenFrom.map((membership) => membership.id)

  const save = async (memberships: string[]) => {
    await setHiddenFrom({ variables: { input: { id: hub.id, memberships } } })
  }

  const hide = async () => {
    if (!pending) return
    try {
      await save([...hiddenIds, pending.id])
      toast.success(`${hub.name} is hidden from ${pending.user.username}`)
      setPending(null)
    } catch (e) {
      toastError(e, "Couldn't hide the hub")
      return false
    }
  }

  const show = async (membership: HubFragment["hiddenFrom"][number]) => {
    try {
      await save(hiddenIds.filter((id) => id !== membership.id))
      toast.success(`${membership.user.username} sees ${hub.name} again`)
    } catch (e) {
      toastError(e, "Couldn't show the hub")
    }
  }

  return (
    <AdminOnly orgId={orgId}>
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <CardTitle className="text-base flex items-center gap-2">
                <EyeOff className="h-4 w-4" />
                Hidden from
              </CardTitle>
              <CardDescription className="text-xs">
                Members listed here neither see this hub nor use it: they cannot log apps into it, and what they had
                running against it is signed out. Admins always see every hub.
              </CardDescription>
            </div>
            <MemberPicker
              organizationId={orgId}
              selected={hiddenIds}
              disabled={notHideable}
              onPick={setPending}
              label="Hide from…"
            />
          </div>
        </CardHeader>
        <CardContent>
          {hub.hiddenFrom.length === 0 ? (
            <p className="text-sm text-muted-foreground">Every member of the organization sees this hub.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {hub.hiddenFrom.map((membership) => (
                <Badge key={membership.id} variant="secondary" className="gap-1 pr-1">
                  {membership.user.username}
                  {membership.isScoped && <span className="text-muted-foreground">(guest)</span>}
                  {membership.roles.some((role) => role.identifier === "admin") && (
                    <span
                      className="text-muted-foreground"
                      title="Admins always see every hub. This applies again if they stop being an admin."
                    >
                      (admin, not applied)
                    </span>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-4 w-4"
                    disabled={loading}
                    onClick={() => show(membership)}
                    aria-label={`Show ${hub.name} to ${membership.user.username} again`}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      <ConfirmActionDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        title={`Hide ${hub.name} from ${pending?.user.username ?? ""}?`}
        description="They will no longer see this hub or be able to use it. Their apps logged into it are signed out and their mandate keys for it are revoked now; showing the hub again later does not bring those back — they approve their apps again."
        confirmLabel="Hide hub"
        pendingLabel="Hiding..."
        destructive
        onConfirm={hide}
      />
    </AdminOnly>
  )
}
