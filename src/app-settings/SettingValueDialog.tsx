import { useState } from "react"
import { toast } from "sonner"
import { toastError } from "@/lib/errors"
import type { SettingValueFragment } from "@/graphql/fragments/setting.generated"
import { useCreateSettingValueMutation, useUpdateSettingValueMutation } from "@/graphql/mutations/setting.generated"
import { SettingValuesDocument } from "@/graphql/queries/setting.generated"
import { Button } from "../components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../components/ui/dialog"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"
import { Switch } from "../components/ui/switch"
import { Textarea } from "../components/ui/textarea"

/**
 * Add a value, or change one: rename it, retag its kind, or rotate it (a new
 * text replaces the old; a secret's old text is never shown).
 */
export function SettingValueDialog({
  open,
  onOpenChange,
  organizationId,
  mayAdminister,
  editing,
  presetKind,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  organizationId: string
  mayAdminister: boolean
  editing?: SettingValueFragment | null
  presetKind?: string
}) {
  const [name, setName] = useState(editing?.name ?? "")
  const [kind, setKind] = useState(editing?.kind ?? presetKind ?? "")
  const [value, setValue] = useState("")
  const [secret, setSecret] = useState(editing?.secret ?? true)
  const [forOrganization, setForOrganization] = useState(false)
  const refetchQueries = [{ query: SettingValuesDocument }]
  const [create, { loading: creating }] = useCreateSettingValueMutation({ refetchQueries })
  const [update, { loading: updating }] = useUpdateSettingValueMutation({ refetchQueries })
  const busy = creating || updating
  const valid = name.trim() !== "" && (editing ? true : value !== "")

  const submit = async () => {
    try {
      if (editing) {
        await update({
          variables: {
            input: {
              id: editing.id,
              name: name.trim(),
              kind: kind.trim() || null,
              value: value === "" ? null : value,
            },
          },
        })
        toast.success(value === "" ? "Saved" : "Rotated: apps read the new value from their next start")
      } else {
        await create({
          variables: {
            input: {
              organization: organizationId,
              name: name.trim(),
              kind: kind.trim() || null,
              value,
              secret,
              forOrganization,
            },
          },
        })
        toast.success(forOrganization ? "Added for the organization" : "Added")
      }
      onOpenChange(false)
    } catch (e) {
      toastError(e, editing ? "Couldn't save the value" : "Couldn't add the value")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{editing ? `Edit "${editing.name}"` : "Add a value"}</DialogTitle>
          <DialogDescription>
            An app slot of the same kind binds to it when the app is approved or installed.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="setting-name">Name</Label>
            <Input id="setting-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Lab FreeSurfer license" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="setting-kind">Kind</Label>
            <Input
              id="setting-kind"
              value={kind}
              onChange={(e) => setKind(e.target.value)}
              placeholder="freesurfer_license"
              className="font-mono"
            />
            <p className="text-muted-foreground text-xs">What the app asks for: it says which kind in its listing.</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="setting-value">{editing ? "New value" : "Value"}</Label>
            <Textarea
              id="setting-value"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={editing ? "Leave empty to keep the current one" : "Paste the key or the license text"}
              className="min-h-24 font-mono text-xs"
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          {!editing && (
            <div className="flex items-start justify-between gap-3">
              <div>
                <Label htmlFor="setting-secret">Secret</Label>
                <p className="text-muted-foreground text-xs">Never shown again, only its last characters.</p>
              </div>
              <Switch id="setting-secret" checked={secret} onCheckedChange={setSecret} />
            </div>
          )}
          {!editing && mayAdminister && (
            <div className="flex items-start justify-between gap-3">
              <div>
                <Label htmlFor="setting-org">For the organization</Label>
                <p className="text-muted-foreground text-xs">
                  Every full member may use it until you limit who. Otherwise it is yours alone.
                </p>
              </div>
              <Switch id="setting-org" checked={forOrganization} onCheckedChange={setForOrganization} />
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={() => void submit()} disabled={busy || !valid}>
            {busy ? "Saving…" : editing ? "Save" : "Add"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
