import { KeyRound, Pencil, Plus, Trash2, Users } from "lucide-react"
import { useState } from "react"
import { useParams, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { toastError } from "@/lib/errors"
import { timeAgo } from "@/lib/time"
import type { SettingValueFragment } from "@/graphql/fragments/setting.generated"
import { useDeleteSettingValueMutation } from "@/graphql/mutations/setting.generated"
import { useOrganizationQuery } from "@/graphql/queries/organization.generated"
import { SettingValuesDocument, useSettingValuesQuery } from "@/graphql/queries/setting.generated"
import { QueryError } from "@/components/status"
import { SettingsStackSkeleton } from "@/components/skeletons"
import { ConfirmActionDialog } from "../components/ConfirmActionDialog"
import { PageHeader } from "../components/PageHeader"
import { Badge } from "../components/ui/badge"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"
import { SettingAccessDialog } from "./SettingAccessDialog"
import { SettingValueDialog } from "./SettingValueDialog"

const access = (value: SettingValueFragment) => {
  const named = value.allowedUsers.length + value.allowedRoles.length
  const never = value.deniedUsers.length ? `, ${value.deniedUsers.length} excluded` : ""
  return named === 0 ? `Every full member${never}` : `${named} named${never}`
}

/**
 * The values apps read from Lok at run time (API keys, licenses): yours, and
 * the organization's. An app's slot binds to one of its kind on approval.
 * `?kind=` opens the add dialog for that kind (linked from an approval).
 */
export default function AppSettings() {
  const { orgId } = useParams<{ orgId: string }>()
  const [params, setParams] = useSearchParams()
  const presetKind = params.get("kind") ?? undefined
  const [adding, setAdding] = useState(Boolean(presetKind))
  const [editing, setEditing] = useState<SettingValueFragment | null>(null)
  const [sharing, setSharing] = useState<SettingValueFragment | null>(null)
  const [deleting, setDeleting] = useState<SettingValueFragment | null>(null)
  const org = useOrganizationQuery({ variables: { id: orgId! }, skip: !orgId })
  const values = useSettingValuesQuery()
  const [remove] = useDeleteSettingValueMutation({ refetchQueries: [{ query: SettingValuesDocument }] })

  if (org.loading || values.loading) return <SettingsStackSkeleton header="pageHeader" cards={2} rows={3} />
  if (values.error) return <QueryError error={values.error} resource="settings" onRetry={() => values.refetch()} />

  const organization = org.data?.organization
  const mayAdminister = Boolean(organization?.amIOwner || organization?.amIAdmin)
  const here = (values.data?.settingValues ?? []).filter((v) => v.organization.id === orgId)
  const mine = here.filter((v) => v.owner)
  const shared = here.filter((v) => !v.owner)

  const rows = (list: SettingValueFragment[], manage: boolean, empty: string) =>
    list.length === 0 ? (
      <p className="text-muted-foreground text-sm">{empty}</p>
    ) : (
      <ul className="divide-y">
        {list.map((value) => (
          <li key={value.id} className="flex items-center gap-3 py-2.5">
            <KeyRound className="text-muted-foreground h-4 w-4 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                {value.name}
                {value.kind && (
                  <Badge variant="outline" className="font-mono text-[10px]">
                    {value.kind}
                  </Badge>
                )}
                {value.secret && <Badge variant="secondary" className="text-[10px]">secret</Badge>}
              </p>
              <p className="text-muted-foreground truncate font-mono text-xs">
                {value.secret ? `••••${value.last4}` : value.value ?? "—"}
              </p>
              <p className="text-muted-foreground text-xs">
                {value.rotatedAt !== value.createdAt ? `Rotated ${timeAgo(value.rotatedAt)}` : `Added ${timeAgo(value.createdAt)}`}
                {!value.owner && ` · ${access(value)}`}
              </p>
            </div>
            {manage && (
              <div className="flex shrink-0 gap-1">
                {!value.owner && (
                  <Button size="icon" variant="ghost" aria-label="Who may use it" onClick={() => setSharing(value)}>
                    <Users />
                  </Button>
                )}
                <Button size="icon" variant="ghost" aria-label="Edit or rotate" onClick={() => setEditing(value)}>
                  <Pencil />
                </Button>
                <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => setDeleting(value)}>
                  <Trash2 />
                </Button>
              </div>
            )}
          </li>
        ))}
      </ul>
    )

  return (
    <div className="space-y-6">
      <PageHeader
        icon={KeyRound}
        title="App Settings"
        description="Values apps read from Lok while they run: API keys, licenses. When an app is approved or installed, each of its slots binds to the one value of its kind you may use."
        actions={
          <Button onClick={() => setAdding(true)}>
            <Plus />
            Add value
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Yours</CardTitle>
          <CardDescription>Only apps you approve read these, and only as you.</CardDescription>
        </CardHeader>
        <CardContent>{rows(mine, true, "None yet.")}</CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>The organization's</CardTitle>
          <CardDescription>
            Set by owners and admins for members to use. Your own value of a kind comes first.
          </CardDescription>
        </CardHeader>
        <CardContent>{rows(shared, mayAdminister, "None you may use.")}</CardContent>
      </Card>

      {(adding || editing) && orgId && (
        <SettingValueDialog
          open
          onOpenChange={(open) => {
            if (open) return
            setAdding(false)
            setEditing(null)
            if (presetKind) setParams({}, { replace: true })
          }}
          organizationId={orgId}
          mayAdminister={mayAdminister}
          editing={editing}
          presetKind={presetKind}
        />
      )}
      {sharing && (
        <SettingAccessDialog value={sharing} roles={organization?.roles ?? []} onOpenChange={() => setSharing(null)} />
      )}
      <ConfirmActionDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete "${deleting?.name}"?`}
        description="Apps bound to it lose it: a required slot then keeps them from starting until another value is bound."
        confirmLabel="Delete"
        pendingLabel="Deleting…"
        destructive
        onConfirm={async () => {
          if (!deleting) return
          try {
            await remove({ variables: { input: { id: deleting.id } } })
            toast.success("Deleted")
            setDeleting(null)
          } catch (e) {
            toastError(e, "Couldn't delete the value")
            return false
          }
        }}
      />
    </div>
  )
}
