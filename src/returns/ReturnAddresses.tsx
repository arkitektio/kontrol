import { useState } from "react"
import { useParams } from "react-router-dom"
import { formatDistanceToNow } from "date-fns"
import { Check, CornerDownLeft, Plus, Trash2, Undo2, Ban } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "../components/PageHeader"
import { ListEmpty } from "../components/ListEmpty"
import { Badge } from "../components/ui/badge"
import { Button } from "../components/ui/button"
import { Card } from "../components/ui/card"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"
import { Switch } from "../components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog"
import { QueryError, ResourceNotFound } from "@/components/status"
import { ListPageSkeleton } from "@/components/skeletons"
import { toastError } from "@/lib/errors"
import { ReturnAddressState } from "@/api/types"
import { useReturnAddressesQuery } from "@/graphql/queries/return_address.generated"
import {
  useAddReturnAddressMutation,
  useDecideReturnAddressMutation,
  useDeleteReturnAddressMutation,
  useSetOrganizationLockedDownMutation,
} from "@/graphql/mutations/return_address.generated"
import type { ReturnAddressFragment } from "@/graphql/fragments/return_address.generated"
import { returnAddressLabel } from "@/device/returnAddress"

const STATUS_LABEL: Record<string, string> = {
  [ReturnAddressState.Allowed]: "Allowed",
  [ReturnAddressState.Blocked]: "Blocked",
  [ReturnAddressState.Pending]: "Requested",
}

/**
 * Where apps and websites signing in to this organization by redirect may
 * return to (owner or admin). New addresses are allowed by whoever approves a
 * sign-in, unless the organization is locked down: then only an admin allows
 * them, and members request them here.
 */
export default function ReturnAddresses() {
  const { orgId } = useParams<{ orgId: string }>()
  const { data, loading, error, refetch } = useReturnAddressesQuery({
    variables: { id: orgId ?? "" },
    skip: !orgId,
  })
  const refetchQueries = ["ReturnAddresses"]
  const [addAddress, { loading: adding }] = useAddReturnAddressMutation({ refetchQueries })
  const [decide] = useDecideReturnAddressMutation({ refetchQueries })
  const [remove] = useDeleteReturnAddressMutation({ refetchQueries })
  const [setLockedDown, { loading: locking }] = useSetOrganizationLockedDownMutation()
  const [addOpen, setAddOpen] = useState(false)
  const [draft, setDraft] = useState("")

  const org = data?.organization
  if (loading && !org) return <ListPageSkeleton columns={3} count={3} />
  if (error && !org) return <QueryError error={error} resource="organization" onRetry={() => refetch()} />
  if (!org) return <ResourceNotFound resource="organization" id={orgId} />
  const isAdmin = org.amIOwner || org.amIAdmin

  const entries = org.returnAddresses
  const pending = entries.filter((e) => e.status === ReturnAddressState.Pending)
  const decided = entries.filter((e) => e.status !== ReturnAddressState.Pending)

  const add = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!draft.trim()) return
    try {
      await addAddress({ variables: { input: { organization: org.id, address: draft.trim() } } })
      toast.success("Return address allowed")
      setAddOpen(false)
      setDraft("")
    } catch (err) {
      toastError(err, "Couldn't allow the address")
    }
  }

  const setStatus = async (entry: ReturnAddressFragment, status: ReturnAddressState) => {
    try {
      await decide({ variables: { input: { id: entry.id, status } } })
    } catch (err) {
      toastError(err, "Couldn't update the address")
    }
  }

  const forget = async (entry: ReturnAddressFragment) => {
    try {
      await remove({ variables: { input: { id: entry.id } } })
    } catch (err) {
      toastError(err, "Couldn't remove the address")
    }
  }

  const toggleLocked = async (next: boolean) => {
    try {
      await setLockedDown({ variables: { input: { organization: org.id, lockedDown: next } } })
      toast.success(next ? "Locked down: only admins allow new return addresses" : "Members may allow new return addresses")
    } catch (err) {
      toastError(err, "Couldn't change locked-down mode")
    }
  }

  const row = (entry: ReturnAddressFragment) => (
    <Card key={entry.id} className="flex flex-row items-center gap-3 p-4">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <code className="truncate text-sm">{returnAddressLabel(entry.kind, entry.value)}</code>
          <Badge variant={entry.status === ReturnAddressState.Blocked ? "destructive" : "secondary"} className="text-xs">
            {STATUS_LABEL[entry.status] ?? entry.status}
          </Badge>
          {entry.appIdentifier && <Badge variant="outline" className="text-xs">{entry.appIdentifier}</Badge>}
        </div>
        <p className="text-xs text-muted-foreground">
          {entry.status === ReturnAddressState.Pending
            ? `Requested by ${entry.requestedBy?.username ?? "a member"} ${formatDistanceToNow(new Date(entry.createdAt), { addSuffix: true })}`
            : entry.decidedBy
              ? `${STATUS_LABEL[entry.status]} by ${entry.decidedBy.username}${entry.decidedAt ? ` ${formatDistanceToNow(new Date(entry.decidedAt), { addSuffix: true })}` : ""}`
              : null}
        </p>
        {entry.note && <p className="text-sm text-muted-foreground">“{entry.note}”</p>}
      </div>
      {isAdmin && (
        <div className="flex shrink-0 gap-1">
          {entry.status !== ReturnAddressState.Allowed && (
            <Button size="sm" variant="outline" onClick={() => setStatus(entry, ReturnAddressState.Allowed)}>
              <Check className="mr-1 h-4 w-4" /> Allow
            </Button>
          )}
          {entry.status !== ReturnAddressState.Blocked && (
            <Button size="sm" variant="ghost" onClick={() => setStatus(entry, ReturnAddressState.Blocked)}>
              <Ban className="mr-1 h-4 w-4" /> Block
            </Button>
          )}
          {entry.status === ReturnAddressState.Blocked && (
            <Button size="sm" variant="ghost" onClick={() => setStatus(entry, ReturnAddressState.Pending)} aria-label="Reopen">
              <Undo2 className="h-4 w-4" />
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => forget(entry)} aria-label="Remove">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )}
    </Card>
  )

  return (
    <div className="flex flex-1 flex-col gap-8 p-6">
      <PageHeader
        icon={CornerDownLeft}
        title="Sign-in returns"
        description="The apps and websites a sign-in to this organization may send you back to."
        actions={
          isAdmin && (
            <Dialog
              open={addOpen}
              onOpenChange={(open) => {
                setAddOpen(open)
                if (!open) setDraft("")
              }}
            >
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Allow an address
                </Button>
              </DialogTrigger>
              <DialogContent>
                <form onSubmit={add} className="grid gap-4">
                  <DialogHeader>
                    <DialogTitle>Allow an address</DialogTitle>
                    <DialogDescription>
                      An app's URL scheme, such as <code>myapp</code>, or a website, such as{" "}
                      <code>https://lab.example.org</code>. Sign-ins into this organization may then return there.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-2">
                    <Label htmlFor="return-address">Address</Label>
                    <Input
                      id="return-address"
                      placeholder="https://lab.example.org"
                      autoFocus
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                    />
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={adding || !draft.trim()}>
                      {adding ? "Allowing..." : "Allow"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )
        }
      />

      <Card className="flex flex-row items-start gap-4 p-4">
        <div className="flex-1 space-y-1">
          <p className="text-sm font-medium">Locked down</p>
          <p className="text-sm text-muted-foreground">
            {org.lockedDown
              ? "Only an admin allows a new address. Members signing in to a new app or website request it, and sign in again once it's allowed."
              : "Whoever approves a sign-in to a new app or website allows its address for the organization. Turn this on so only admins can."}
          </p>
        </div>
        <Switch
          checked={org.lockedDown}
          disabled={!isAdmin || locking}
          onCheckedChange={(next) => void toggleLocked(next)}
          aria-label="Locked down"
        />
      </Card>

      {pending.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Requests</h2>
          <p className="text-sm text-muted-foreground">
            Allowing an address lets the member approve their own sign-in again; it signs no one in.
          </p>
          <div className="grid gap-2">{pending.map(row)}</div>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Addresses</h2>
        {decided.length === 0 ? (
          <ListEmpty
            icon={CornerDownLeft}
            title="None yet"
            description="The apps this deployment ships, and the local machine, are always allowed. Others appear here once allowed."
          />
        ) : (
          <div className="grid gap-2">{decided.map(row)}</div>
        )}
      </section>
    </div>
  )
}
