import { useState } from "react";
import { Ban, CornerDownLeft, Loader2, ShieldCheck, ShieldQuestion } from "lucide-react";
import { ReturnAddressKind, ReturnVerdict } from "@/api/types";
import type { DeviceCodeReturnAddressQuery } from "@/graphql/queries/device_code.generated";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { returnAddressLabel } from "./returnAddress";

type Check = NonNullable<NonNullable<DeviceCodeReturnAddressQuery["deviceCodeByCode"]>["returnAddress"]>;

/**
 * Where a sign-in by redirect returns to, and whether it may in the picked
 * organization: lok's verdict for this approver (`returnAddress`).
 *
 * ALLOWED says where it goes. APPROVER_ALLOWS: approving allows the address for
 * the organization. ADMIN_ALLOWS (locked down, caller is an admin): allowing is
 * an explicit switch. NEEDS_ADMIN (locked down): the member requests it instead,
 * and signs in again once an admin has allowed it. BLOCKED: nothing to do.
 */
export function ReturnAddressPanel({
  check,
  loading,
  organizationName,
  allow,
  onAllowChange,
  requested,
  requesting,
  onRequest,
}: {
  check: Check | null;
  loading: boolean;
  organizationName: string;
  allow: boolean;
  onAllowChange: (allow: boolean) => void;
  requested: boolean;
  requesting: boolean;
  onRequest: (note: string) => void;
}) {
  const [note, setNote] = useState("");

  if (!check) {
    return loading ? (
      <p className="text-muted-foreground flex items-center gap-2 text-xs">
        <Loader2 className="h-3 w-3 animate-spin" /> Checking where this sign-in returns…
      </p>
    ) : null;
  }

  const address = <span className="font-mono text-foreground">{returnAddressLabel(check.kind, check.value)}</span>;
  const what = check.kind === ReturnAddressKind.Origin ? "this website" : "this app";

  switch (check.verdict) {
    case ReturnVerdict.Allowed:
      return (
        <p className="text-muted-foreground flex items-center gap-2 text-xs">
          <CornerDownLeft className="h-3 w-3 shrink-0" /> Returns to {address} once you decide.
        </p>
      );
    case ReturnVerdict.ApproverAllows:
      return (
        <div className="bg-muted/50 flex gap-3 rounded-lg px-3 py-2.5 text-sm">
          <ShieldCheck className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
          <p className="text-muted-foreground">
            Sign-ins into {organizationName} haven't returned to {address} before. Accepting allows it for the
            organization.
          </p>
        </div>
      );
    case ReturnVerdict.AdminAllows:
      return (
        <div className="bg-muted/50 flex items-start gap-3 rounded-lg px-3 py-2.5">
          <div className="flex-1 space-y-0.5">
            <p className="text-sm font-medium">Allow {address} for {organizationName}</p>
            <p className="text-muted-foreground text-xs">
              The organization is locked down: only an admin allows a new return address. You are one. Others
              will then be able to sign in to {what} too.
            </p>
          </div>
          <Switch checked={allow} onCheckedChange={onAllowChange} aria-label="Allow the return address" />
        </div>
      );
    case ReturnVerdict.NeedsAdmin:
      return requested ? (
        <div className="bg-muted/50 flex gap-3 rounded-lg px-3 py-2.5 text-sm">
          <ShieldQuestion className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
          <p className="text-muted-foreground">
            Requested. Once an admin of {organizationName} allows {address}, sign in again from {what}.
          </p>
        </div>
      ) : (
        <div className="space-y-2 rounded-lg border px-3 py-3">
          <div className="flex gap-3 text-sm">
            <ShieldQuestion className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
            <p className="text-muted-foreground">
              {organizationName} is locked down. An admin must allow sign-ins returning to {address} before you
              can accept. You can ask them to.
            </p>
          </div>
          <Textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="What it is, for the admin (optional)"
            rows={2}
            className="text-sm"
          />
          <Button size="sm" variant="secondary" className="w-full" onClick={() => onRequest(note)} disabled={requesting}>
            {requesting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Request it"}
          </Button>
        </div>
      );
    case ReturnVerdict.Blocked:
      return (
        <div className="bg-destructive/10 text-destructive flex gap-3 rounded-lg px-3 py-2.5 text-sm">
          <Ban className="mt-0.5 h-4 w-4 shrink-0" />
          <p>An admin of {organizationName} blocked sign-ins returning to {address}.</p>
        </div>
      );
    default:
      return null;
  }
}
