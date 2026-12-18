import { X } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { toastError } from "@/lib/errors"
import type { SettingValueFragment } from "@/graphql/fragments/setting.generated"
import { useSetSettingValueAccessMutation } from "@/graphql/mutations/setting.generated"
import { MemberPicker } from "../components/MemberPicker"
import { Badge } from "../components/ui/badge"
import { Button } from "../components/ui/button"
import { Checkbox } from "../components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../components/ui/dialog"
import { Label } from "../components/ui/label"

type Person = { id: string; username: string }
type Role = { id: string; identifier: string; description?: string | null }

const People = ({
  people,
  onRemove,
  empty,
}: {
  people: Person[]
  onRemove: (id: string) => void
  empty: string
}) =>
  people.length === 0 ? (
    <p className="text-muted-foreground text-xs">{empty}</p>
  ) : (
    <div className="flex flex-wrap gap-1.5">
      {people.map((p) => (
        <Badge key={p.id} variant="secondary" className="gap-1">
          {p.username}
          <button type="button" aria-label={`Remove ${p.username}`} onClick={() => onRemove(p.id)}>
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}
    </div>
  )

/** Who of the organization may use one of its values: named members, roles, and who never. */
export function SettingAccessDialog({
  value,
  roles,
  onOpenChange,
}: {
  value: SettingValueFragment
  roles: Role[]
  onOpenChange: (open: boolean) => void
}) {
  const [allowed, setAllowed] = useState<Person[]>(value.allowedUsers)
  const [denied, setDenied] = useState<Person[]>(value.deniedUsers)
  const [allowedRoles, setAllowedRoles] = useState<Set<string>>(new Set(value.allowedRoles.map((r) => r.id)))
  const [save, { loading }] = useSetSettingValueAccessMutation()
  const open = allowed.length === 0 && allowedRoles.size === 0

  const submit = async () => {
    try {
      await save({
        variables: {
          input: {
            id: value.id,
            allowedUsers: allowed.map((p) => p.id),
            allowedRoles: [...allowedRoles],
            deniedUsers: denied.map((p) => p.id),
          },
        },
      })
      toast.success("Access saved")
      onOpenChange(false)
    } catch (e) {
      toastError(e, "Couldn't save who may use it")
    }
  }

  const add = (list: Person[], set: (p: Person[]) => void) => (m: { user: Person }) =>
    list.some((p) => p.id === m.user.id) ? undefined : set([...list, { id: m.user.id, username: m.user.username }])

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Who may use "{value.name}"</DialogTitle>
          <DialogDescription>
            {open
              ? "Every full member may use it now. Name members or roles to limit it to them."
              : "Only the members and roles named here may use it."}{" "}
            Guests only when named.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Members</Label>
              <MemberPicker
                organizationId={value.organization.id}
                selected={allowed.map((p) => p.id)}
                onPick={add(allowed, setAllowed)}
                label="Add member"
              />
            </div>
            <People people={allowed} onRemove={(id) => setAllowed(allowed.filter((p) => p.id !== id))} empty="No one named." />
          </div>
          {roles.length > 0 && (
            <div className="space-y-2">
              <Label>Roles</Label>
              <div className="space-y-1.5">
                {roles.map((role) => (
                  <label key={role.id} className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={allowedRoles.has(role.id)}
                      onCheckedChange={(checked) => {
                        const next = new Set(allowedRoles)
                        if (checked) next.add(role.id)
                        else next.delete(role.id)
                        setAllowedRoles(next)
                      }}
                    />
                    <span className="font-mono text-xs">{role.identifier}</span>
                    {role.description && <span className="text-muted-foreground text-xs">{role.description}</span>}
                  </label>
                ))}
              </div>
            </div>
          )}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Never</Label>
              <MemberPicker
                organizationId={value.organization.id}
                selected={denied.map((p) => p.id)}
                onPick={add(denied, setDenied)}
                label="Exclude member"
              />
            </div>
            <People
              people={denied}
              onRemove={(id) => setDenied(denied.filter((p) => p.id !== id))}
              empty="No one excluded."
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={() => void submit()} disabled={loading}>
            {loading ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
