import { useParams, Link, useSearchParams, useNavigate } from "react-router-dom";
import {
  useDeviceCodeByCodeQuery,
  useDeviceCodeReturnAddressQuery,
  useDeviceCodeReturnToLazyQuery,
  useValidateDeviceCodeQuery,
} from "@/graphql/queries/device_code.generated"
import { useRequestReturnAddressMutation } from "@/graphql/mutations/return_address.generated"
import { ReturnVerdict } from "@/api/types"
import { useAcceptDeviceCodeMutation, useDeclineDeviceCodeMutation } from "@/graphql/mutations/device_code.generated"
import { useHubsQuery } from "@/graphql/queries/hub.generated"
import { useMeQuery } from "@/graphql/queries/me.generated"
import { ConfigureCardSkeleton } from "@/components/skeletons"
import { Skeleton } from "@/components/ui/skeleton"
import { toastError } from "@/lib/errors";
import { QueryError } from "@/components/status";

import { useState, useEffect, useMemo } from "react";
import { SettingPicks } from "./SettingPicks";
import { type Picks, pickInputs, picksResolve } from "./settingPicks";
import { useForm, Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { logout } from "@/lib/allauth";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Monitor, Smartphone, Globe, CheckCircle2, XCircle, Circle,
  Loader2, ExternalLink, Github, ChevronDown, Check, X, History, ShieldAlert, UserRound, Network, AlertTriangle,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useActiveOrganization } from "@/hooks/useActiveOrganization";
import { RequestedScopes } from "@/components/RequestedScopes";
import { applyBrand, DEFAULT_BRAND_CHROMA, DEFAULT_BRAND_HUE } from "@/lib/brand";
import { VersionCheck } from "@/components/ServiceVersion";
import { useGrantScopesQuery } from "@/graphql/queries/grant_scopes.generated";
import { ReturnAddressPanel } from "./ReturnAddressPanel";

interface ConfigureFormData {
  hub: string;
}

const KIND_ICON = { development: Smartphone, mobile: Smartphone, desktop: Monitor, website: Globe } as const;

/** The hub picker's row: the organization name over its hub below it. */
function WorkspaceRow({ org, hub }: { org: string; hub: string }) {
  return (
    <div className="grid min-w-0 flex-1 text-left leading-tight">
      <span className="truncate text-sm font-medium">{org}</span>
      <span className="text-muted-foreground truncate text-xs">{hub}</span>
    </div>
  );
}

export function ConfigurePage() {
  const { deviceCode: code } = useParams<{ deviceCode: string }>();
  // Hints the device may append to the configure link. Both are self-asserted by
  // the device, so they only ever *suggest*: `hub` preselects a hub the user can
  // already see, `sub` lets us warn when a different account than the one that
  // last used the app is signed in. Neither is trusted for anything else.
  const [searchParams] = useSearchParams();
  const hubHint = searchParams.get("hub");
  const subHint = searchParams.get("sub");
  const navigate = useNavigate();
  const { control, watch, setValue } = useForm<ConfigureFormData>();
  const selectedHub = watch("hub");

  const { data: deviceCodeData, loading, error, refetch: refetchCode } = useDeviceCodeByCodeQuery({
    variables: { code: code || "" },
    skip: !code,
  });
  const { data: compData, loading: hubsLoading, error: hubsError, refetch: refetchHubs } = useHubsQuery();
  const { data: meData } = useMeQuery();
  const { data: validationData, loading: validating, error: validationError } = useValidateDeviceCodeQuery({
    variables: {
      deviceCode: deviceCodeData?.deviceCodeByCode?.id || "",
      hub: selectedHub,
      code: deviceCodeData?.deviceCodeByCode?.code || "",
    },
    skip: !deviceCodeData?.deviceCodeByCode?.id || !selectedHub,
  });

  // The organization's client lists are cached; drop them so the new app
  // shows up on an already-open dashboard without a reload.
  const [acceptDeviceCode, { loading: accepting }] = useAcceptDeviceCodeMutation({
    update: (cache) => {
      cache.evict({ id: "ROOT_QUERY", fieldName: "clients" });
      cache.gc();
    },
  });
  const [declineDeviceCode, { loading: declining }] = useDeclineDeviceCodeMutation();
  const busy = accepting || declining;
  const [declinedRequirements, setDeclinedRequirements] = useState<Set<string>>(new Set());
  const [submitted, setSubmitted] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  // Where the approved client lives in kontrol, for an "Open" link on success.
  const [approvedClientPath, setApprovedClientPath] = useState<string | null>(null);
  const [deviceName, setDeviceName] = useState("");
  const [deviceNotice, setDeviceNotice] = useState<string | null>(null);
  const [allowMesh, setAllowMesh] = useState(true);
  const [settingPicks, setSettingPicks] = useState<Picks>({});

  const { effectiveHueForOrg, effectiveChromaForOrg, activeOrgId } = useActiveOrganization();

  // Preselect, in order: the hub the device asked for (`?hub=`), the hub this app
  // was last approved into on this device (most recently seen first), the first hub.
  // Only a suggestion: the picker stays editable, and both the hint and the device
  // id behind the prior match are self-asserted by the device.
  const priorAuthorizations = useMemo(
    () => deviceCodeData?.deviceCodeByCode?.priorAuthorizations ?? [],
    [deviceCodeData],
  );
  const hubHintKnown = !!hubHint && !!compData?.hubs?.some((h) => h.id === hubHint);
  useEffect(() => {
    if (!compData?.hubs?.length || selectedHub) return;
    const hubIds = new Set(compData.hubs.map((h) => h.id));
    const requested = hubHint && hubIds.has(hubHint) ? hubHint : undefined;
    const remembered = priorAuthorizations.find((p) => hubIds.has(p.hub.id))?.hub.id;
    setValue("hub", requested ?? remembered ?? compData.hubs[0].id);
  }, [compData, hubHint, priorAuthorizations, selectedHub, setValue]);

  useEffect(() => setSettingPicks({}), [selectedHub]);

  // `sub` is the user id the app's last token was issued for. A mismatch with the
  // signed-in account usually means a shared machine or a stale browser session,
  // so we warn and offer to switch — the id itself is never shown or looked up.
  const me = meData?.me ?? null;
  const differentUser = !!subHint && !!me && subHint !== me.id;

  const switchAccount = async () => {
    try {
      await logout();
    } catch (e) {
      console.error(e);
    }
    navigate(`/account/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
  };

  // The workspace lives in an organization; tint the whole page with that org's
  // membership brand hue and chroma (the member's personal value → the org
  // default → the neutral brand value) so the authorization screen wears the
  // workspace's colours.
  const selectedComp =
    compData?.hubs?.find((c) => c.id === selectedHub) ?? null;
  const activeHue = selectedComp
    ? effectiveHueForOrg(selectedComp.organization.id) ?? DEFAULT_BRAND_HUE
    : null;
  const activeChroma = selectedComp
    ? effectiveChromaForOrg(selectedComp.organization.id) ?? DEFAULT_BRAND_CHROMA
    : null;

  useEffect(() => {
    applyBrand({ hue: activeHue, chroma: activeChroma });
  }, [activeHue, activeChroma]);

  // What the selected organization offers: a requested scope it doesn't define was never
  // granted, so it is not "new" on a re-authorization either (same query RequestedScopes runs).
  const { data: grantScopes } = useGrantScopesQuery({
    variables: { organization: selectedComp?.organization.id ?? "" },
    skip: !selectedComp,
  });

  // A sign-in by redirect returns to the app (or website) once decided. Where it
  // returns must be allowed in the organization picked, which lok decides per
  // approver (`returnAddress`): see ReturnAddressPanel.
  const redirectMode = deviceCodeData?.deviceCodeByCode?.mode === "REDIRECT";
  const { data: returnData, loading: returnLoading } = useDeviceCodeReturnAddressQuery({
    variables: { code: code || "", organization: selectedComp?.organization.id ?? "" },
    skip: !code || !redirectMode || !selectedComp,
    fetchPolicy: "network-only",
  });
  const [fetchReturnTo] = useDeviceCodeReturnToLazyQuery({ fetchPolicy: "network-only" });
  const [requestReturnAddress, { loading: requesting }] = useRequestReturnAddressMutation();
  const [allowReturn, setAllowReturn] = useState(false);
  const [requested, setRequested] = useState(false);
  const [returnTo, setReturnTo] = useState<string | null>(null);
  useEffect(() => {
    setAllowReturn(false);
    setRequested(false);
  }, [selectedHub]);

  // Back to the app: the redirect URI with the code (or access_denied), which only
  // the approver is given.
  const returnToApp = async () => {
    if (!redirectMode || !code) return;
    try {
      const result = await fetchReturnTo({ variables: { code } });
      const url = result.data?.deviceCodeByCode?.returnTo ?? null;
      setReturnTo(url);
      if (url) window.location.assign(url);
    } catch (e) {
      toastError(e, "Couldn't send you back to the app");
    }
  };

  if (!code) return null;

  if (loading) {
    return (
      <ConfigureCardSkeleton />
    );
  }

  // A failed request is not an expired link: say so, and offer a retry.
  if (error) {
    return <QueryError error={error} resource="authorization request" onRetry={() => refetchCode()} />;
  }

  if (!deviceCodeData?.deviceCodeByCode) {
    return (
      <div className="flex flex-col items-center justify-center gap-1 py-16 text-center">
        <p className="text-sm font-medium">This authorization link is invalid or has expired.</p>
        <p className="text-sm text-muted-foreground">Start connecting again from the app to get a new link.</p>
      </div>
    );
  }

  const deviceCode = deviceCodeData.deviceCodeByCode;
  const manifest = deviceCode.stagingManifest;
  const requirements = manifest?.requirements ?? [];
  const requiredReqs = requirements.filter((r) => !r.optional);
  const optionalReqs = requirements.filter((r) => r.optional);

  const hasValidation = !!validationData && !!selectedHub && !validating;
  const mappings = validationData?.validateDeviceCode?.mappings ?? [];
  const mappingByKey = Object.fromEntries(mappings.map((m) => [m.key, m.serviceInstance ?? null]));
  const potentialByKey = Object.fromEntries(mappings.map((m) => [m.key, m]));
  // Advisory only: lok maps an instance outside the app's version range anyway.
  const versionNote = (req: { key: string; version?: string | null }) => {
    const m = hasValidation ? potentialByKey[req.key] : undefined;
    const running = m?.serviceInstance?.release.version;
    if (!req.version || (hasValidation && !m?.serviceInstance)) return null;
    return (
      <div className="mt-0.5 flex flex-wrap items-center gap-2">
        <VersionCheck wants={m?.wantsVersion ?? req.version} satisfied={m?.satisfied} running={running} />
      </div>
    );
  };
  const unmet = hasValidation ? mappings.filter((m) => m.satisfied === false && !declinedRequirements.has(m.key)).length : 0;
  // lok refuses an app slot it cannot bind itself; a pick here binds it, so those
  // reasons (one line each) give way once every such slot has a value.
  const settingSlots = validationData?.validateDeviceCode?.settings ?? [];
  const appBlocks = settingSlots.filter((s) => s.blocks && !s.serviceInstance).length;
  const reasonLines = validationData?.validateDeviceCode.reason?.split("\n").length ?? 0;
  const onlySettingsBlock = appBlocks > 0 && reasonLines === appBlocks;
  const picksDone = picksResolve(settingSlots, settingPicks);
  const returnCheck = redirectMode ? returnData?.deviceCodeByCode?.returnAddress ?? null : null;
  const returnVerdict = returnCheck?.verdict ?? null;
  const returnBlocks =
    redirectMode &&
    (!returnCheck ||
      returnVerdict === ReturnVerdict.Blocked ||
      returnVerdict === ReturnVerdict.NeedsAdmin ||
      (returnVerdict === ReturnVerdict.AdminAllows && !allowReturn));
  const canAllow =
    hasValidation &&
    !returnBlocks &&
    (validationData!.validateDeviceCode.valid || (onlySettingsBlock && picksDone));
  // Why "Allow access" is disabled, once a hub is picked and the check has run.
  const blockedReason = !selectedHub || validating
    ? null
    : validationError
      ? `Couldn't check this request against the hub: ${validationError.message}`
      : validationData && !validationData.validateDeviceCode.valid
        ? onlySettingsBlock
          ? picksDone
            ? null
            : "Pick or enter a value for each required setting."
          : validationData.validateDeviceCode.reason || "This app can't be connected to the selected hub."
        : null;

  // Devices are keyed per organization. `existingDevice` is only known once validation
  // has resolved for the selected workspace; until then we don't know whether accepting
  // would create a new device, so we hold off on prompting for a name.
  const existingDevice = validationData?.validateDeviceCode.existingDevice ?? null;
  const isNodeManifest = !!manifest?.hasNodeId;
  const willCreateNewDevice = isNodeManifest && hasValidation && !existingDevice;

  // The earlier approval of this app on this device. `prior` is the one for the
  // currently selected hub (re-approving there replaces its credential); `anyPrior`
  // is the most recent one anywhere, used for the badge when another hub is picked.
  const anyPrior = priorAuthorizations[0] ?? null;
  const prior = priorAuthorizations.find((p) => p.hub.id === selectedHub) ?? null;
  const priorScopes = new Set(prior?.scopes ?? []);
  const offeredScopes = grantScopes?.scopes?.length ? new Set(grantScopes.scopes.map((s) => s.identifier)) : null;
  const newScopes = prior && offeredScopes
    ? [...new Set(manifest?.scopes ?? [])].filter((scope) => offeredScopes.has(scope) && !priorScopes.has(scope))
    : [];
  const versionChanged = !!prior && !!manifest?.version && prior.version !== manifest.version;
  const relative = (iso: string) => formatDistanceToNow(new Date(iso), { addSuffix: true });

  const toggleRequirement = (key: string) =>
    setDeclinedRequirements((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  const onAllow = async () => {
    if (!selectedHub) return;
    try {
      const result = await acceptDeviceCode({
        variables: {
          input: {
            deviceCode: deviceCode.id,
            code: deviceCode.code,
            hub: selectedHub,
            declinedRequirements: Array.from(declinedRequirements),
            allowIonscale: allowMesh,
            settingBindings: pickInputs(settingSlots, settingPicks),
            allowReturnAddress: returnVerdict === ReturnVerdict.AdminAllows && allowReturn,
            // Only send a name when a new device will actually be created; for an
            // existing device the backend ignores it, so don't imply otherwise.
            ...(willCreateNewDevice ? { deviceName: deviceName.trim() || undefined } : {}),
          },
        },
      });
      const approved = result.data?.acceptDeviceCode;
      setAuthorized(!!approved?.id);
      if (approved?.id && approved.organization?.id) {
        setApprovedClientPath(`/organization/${approved.organization.id}/clients/${approved.id}`);
      }
      if (isNodeManifest) {
        const trimmedName = deviceName.trim();
        setDeviceNotice(
          existingDevice
            ? `The device "${existingDevice.name ?? "device"}" is already available in your workspace.`
            : trimmedName
              ? `A device named "${trimmedName}" will appear in your workspace soon.`
              : "A device will appear in your workspace soon."
        );
      }
      setSubmitted(true);
      if (approved?.id) void returnToApp();
    } catch (e) {
      // Stay on the form so the user can retry — a failed call is not a denial.
      toastError(e, "Couldn't approve the app");
    }
  };

  const onDeny = async () => {
    try {
      await declineDeviceCode({ variables: { input: { deviceCode: deviceCode.id, code } } });
      setAuthorized(false);
      setSubmitted(true);
      void returnToApp();
    } catch (e) {
      toastError(e, "Couldn't decline the request");
    }
  };

  const onRequestReturn = async (note: string) => {
    if (!selectedComp) return;
    try {
      await requestReturnAddress({
        variables: {
          input: {
            deviceCode: deviceCode.id,
            code: deviceCode.code,
            organization: selectedComp.organization.id,
            note: note.trim() || undefined,
          },
        },
      });
      setRequested(true);
    } catch (e) {
      toastError(e, "Couldn't send the request");
    }
  };

  if (submitted) {
    return (
      <div className="flex items-center justify-center p-6">
        <Card className="w-full max-w-md border-0 shadow-lg">
          <CardContent className="flex flex-col items-center gap-5 px-8 py-10 text-center">
            <div
              className={`flex size-16 items-center justify-center rounded-full ${
                authorized ? "bg-green-500/10 text-green-500" : "bg-destructive/10 text-destructive"
              }`}
            >
              {authorized ? <Check className="size-8" strokeWidth={2.5} /> : <X className="size-8" strokeWidth={2.5} />}
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-semibold">{authorized ? "Access granted" : "Request declined"}</h1>
              <p className="text-muted-foreground text-sm">
                {!redirectMode
                  ? "You can close this tab and return to the application."
                  : returnTo
                    ? "Taking you back to the app…"
                    : "Go back to the app to continue."}
              </p>
            </div>
            {redirectMode && returnTo && (
              <Button size="sm" asChild>
                <a href={returnTo}>Return to the app</a>
              </Button>
            )}
            {authorized && approvedClientPath && (
              <Button variant="outline" size="sm" asChild>
                <Link to={approvedClientPath}>View the app in kontrol</Link>
              </Button>
            )}
            {deviceNotice && (
              <p className="bg-muted/50 text-muted-foreground w-full rounded-lg px-4 py-3 text-sm">
                {deviceNotice}
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  const Icon = KIND_ICON[deviceCode.stagingKind as keyof typeof KIND_ICON] ?? Smartphone;
  const githubSource = manifest?.publicSources?.find((s) => s.kind === "github");
  const websiteSource = manifest?.publicSources?.find((s) => s.kind === "website");
  const appIdentifier = manifest?.identifier ?? deviceCode.client?.release?.app.identifier;

  return (
    <div className="w-full max-w-3xl space-y-4">
      {differentUser && (
        <Alert variant="destructive">
          <UserRound className="h-4 w-4" />
          <AlertTitle>Signed in as a different account</AlertTitle>
          <AlertDescription>
            <p>
              This app was last used by another account, but you are signed in as{" "}
              <span className="font-medium">{me?.username}</span>. Approving now grants access to this account's hubs.
            </p>
            <button type="button" onClick={switchAccount} className="mt-1 underline underline-offset-2">
              Switch account
            </button>
          </AlertDescription>
        </Alert>
      )}
      <Card className="w-full gap-0 overflow-hidden border p-0 shadow-lg">
        <div className="grid md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.3fr)]">

          {/* LEFT — who is asking (stacks to the top on mobile) */}
          <div className="bg-muted/30 flex flex-col gap-4 border-b p-6 md:border-r md:border-b-0">
            <div className="flex items-center gap-4 md:flex-col md:items-start">
              {manifest?.logo ? (
                <img src={manifest.logo} alt="" className="h-16 w-16 shrink-0 rounded-2xl object-cover md:h-20 md:w-20" />
              ) : (
                <div className="bg-background flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border md:h-20 md:w-20">
                  <Icon className="text-muted-foreground h-8 w-8" />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-lg leading-tight font-semibold break-words">{appIdentifier}</p>
                <p className="text-muted-foreground text-sm">
                  Version {manifest?.version ?? deviceCode.client?.release?.version}
                </p>
                <p className="text-muted-foreground mt-1 text-xs" title="Check that it matches the code the app printed">
                  Code <span className="text-foreground font-mono">{deviceCode.code}</span>
                </p>
              </div>
            </div>

            {anyPrior && (
              anyPrior.accessState === "REVOKED" ? (
                <div className="border-destructive/40 bg-destructive/10 text-destructive space-y-1 rounded-lg border px-3 py-2 text-xs">
                  <p className="flex items-center gap-1.5 font-medium">
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" /> Access was revoked
                  </p>
                  <p>
                    You approved this app on this device for {anyPrior.hub.name} {relative(anyPrior.authorizedAt)}, and that
                    access has since been revoked. Only re-authorize it if you expect this request.
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <Badge variant="secondary" className="max-w-full">
                    <History /> Previously authorized
                  </Badge>
                  <p className="text-muted-foreground text-xs">
                    Matches a device you approved for {anyPrior.hub.name} ({anyPrior.hub.organization.name}) {relative(anyPrior.authorizedAt)}
                    {anyPrior.lastSeenAt ? `, last seen ${relative(anyPrior.lastSeenAt)}` : ""}.
                    {anyPrior.accessState === "ACTIVE" ? " That access is still active." : ""}
                  </p>
                </div>
              )
            )}

            {(githubSource || websiteSource || manifest?.repoUrl) && (
              <div className="text-muted-foreground flex flex-wrap items-center gap-3 text-xs">
                {githubSource && (
                  <a href={githubSource.url} target="_blank" rel="noopener noreferrer" className="hover:text-foreground flex items-center gap-1">
                    <Github className="h-3 w-3" /> Source
                  </a>
                )}
                {websiteSource && (
                  <a href={websiteSource.url} target="_blank" rel="noopener noreferrer" className="hover:text-foreground flex items-center gap-1">
                    <ExternalLink className="h-3 w-3" /> Website
                  </a>
                )}
                {manifest?.repoUrl && !githubSource && (
                  <a href={manifest.repoUrl} target="_blank" rel="noopener noreferrer" className="hover:text-foreground flex items-center gap-1">
                    <ExternalLink className="h-3 w-3" /> Repo
                  </a>
                )}
              </div>
            )}
          </div>

          {/* RIGHT — what it wants + where to assign + actions */}
          <div className="space-y-5 p-6">
            {manifest?.description && (
              <p className="text-muted-foreground text-sm">{manifest.description}</p>
            )}

            <p className="text-muted-foreground text-sm">
              A new app wants to connect to one of your hubs. Review the requested permissions and required services, then choose which hub to assign it to.
            </p>

            {/* Requested permissions */}
            {(manifest?.scopes?.length ?? 0) > 0 && (
              <div className="space-y-2">
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Requested permissions
                </p>
                <RequestedScopes
                  keys={manifest!.scopes}
                  organizationId={selectedComp?.organization.id}
                  newKeys={prior ? new Set(newScopes) : undefined}
                />
                {(newScopes.length > 0 || versionChanged) && (
                  <p className="text-destructive text-xs">
                    {newScopes.length > 0 &&
                      `This request asks for ${newScopes.length} permission${newScopes.length === 1 ? "" : "s"} the previous authorization did not have.`}
                    {newScopes.length > 0 && versionChanged && " "}
                    {versionChanged && `Version changed from ${prior!.version} to ${manifest!.version}.`}
                  </p>
                )}
              </div>
            )}

            {/* Required services */}
            {requiredReqs.length > 0 && (
              <div className="space-y-2">
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Required services
                </p>
                <div className="space-y-2">
                  {unmet > 0 && (
                    <p className="flex items-start gap-1.5 rounded-md bg-amber-500/10 px-2.5 py-1.5 text-xs text-amber-700 dark:text-amber-400">
                      <AlertTriangle className="mt-px h-3.5 w-3.5 shrink-0" />
                      {unmet === 1 ? "One service in this hub runs" : `${unmet} services in this hub run`} a version the app wasn't written for. You can still connect it; some features may not work.
                    </p>
                  )}
                  {requiredReqs.map((req) => {
                    const available = hasValidation ? mappingByKey[req.key] != null : undefined;
                    return (
                      <div key={req.key} className="flex items-start gap-3">
                        <div className="mt-0.5 shrink-0">
                          {validating ? (
                            <Loader2 className="text-muted-foreground/50 h-4 w-4 animate-spin" />
                          ) : available === undefined ? (
                            <Circle className="text-muted-foreground/30 h-4 w-4" />
                          ) : available ? (
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          ) : (
                            <XCircle className="text-destructive h-4 w-4" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm leading-snug font-medium">{req.key}</p>
                          <p className="text-muted-foreground text-xs">{req.description ?? req.service}</p>
                          {available === false && (
                            <p className="text-destructive mt-0.5 text-xs">Not available in this hub</p>
                          )}
                          {versionNote(req)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Optional services — collapsed by default */}
            {optionalReqs.length > 0 && (
              <Collapsible className="space-y-2">
                <CollapsibleTrigger className="group text-muted-foreground hover:text-foreground flex w-full items-center justify-between text-xs font-semibold tracking-wide uppercase">
                  <span>
                    Optional services · {optionalReqs.filter((r) => !declinedRequirements.has(r.key)).length} of {optionalReqs.length} shared
                  </span>
                  <ChevronDown className="h-4 w-4 transition-transform group-data-[state=open]:rotate-180" />
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-2 pt-1">
                  <p className="text-muted-foreground text-xs">
                    The app works without these. Disable any you'd prefer not to share.
                  </p>
                  <div className="mt-1 space-y-3">
                    {optionalReqs.map((req) => {
                      const available = hasValidation ? mappingByKey[req.key] != null : undefined;
                      const declined = declinedRequirements.has(req.key);
                      const canToggle = available === true;

                      return (
                        <div key={req.key} className="flex items-start gap-3">
                          <div className="mt-0.5 shrink-0">
                            {validating ? (
                              <Loader2 className="text-muted-foreground/50 h-4 w-4 animate-spin" />
                            ) : available === undefined ? (
                              <Circle className="text-muted-foreground/30 h-4 w-4" />
                            ) : available ? (
                              <CheckCircle2 className={`h-4 w-4 ${declined ? "text-muted-foreground/40" : "text-green-500"}`} />
                            ) : (
                              <XCircle className="text-muted-foreground/40 h-4 w-4" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className={`text-sm leading-snug font-medium ${!canToggle && hasValidation ? "text-muted-foreground" : ""}`}>
                              {req.key}
                            </p>
                            <p className="text-muted-foreground text-xs">
                              {req.description ?? req.service}
                            </p>
                            {available === false && hasValidation && (
                              <p className="text-muted-foreground/60 mt-0.5 text-xs">Not available in this hub</p>
                            )}
                            {!declined && versionNote(req)}
                          </div>
                          {canToggle && (
                            <Switch
                              checked={!declined}
                              aria-label={`Share ${req.key} with this app`}
                              onCheckedChange={() => toggleRequirement(req.key)}
                              className="mt-0.5 shrink-0"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            )}

            {hasValidation && (
              <SettingPicks
                slots={settingSlots}
                picks={settingPicks}
                onChange={setSettingPicks}
                organizationId={selectedComp?.organization.id}
              />
            )}

            {/* Mesh access */}
            {deviceCode.requestAuthKey && (
              <div className="space-y-2">
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Network
                </p>
                <div className="flex items-start gap-3">
                  <Network className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-snug font-medium">Join the organization's mesh</p>
                    <p className="text-muted-foreground text-xs">
                      Hands the app a pre-authorized key, so this device joins the private network without a
                      separate sign-in. Only applies if the organization has a mesh.
                    </p>
                  </div>
                  <Switch checked={allowMesh} onCheckedChange={setAllowMesh} className="mt-0.5 shrink-0" />
                </div>
              </div>
            )}

            {/* Where to assign + actions */}
            <div className="space-y-4 border-t pt-5">
              {!compData && hubsLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : !compData && hubsError ? (
                <QueryError compact error={hubsError} resource="your hubs" onRetry={() => void refetchHubs()} />
              ) : compData?.hubs?.length ? (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Assign to hub</p>
                  {hubHint && !hubHintKnown && (
                    <p className="text-muted-foreground text-xs">
                      The app asked for a hub this account cannot access, so pick one below.
                    </p>
                  )}
                  <Controller
                    control={control}
                    name="hub"
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger className="h-auto w-full py-2" aria-label="Hub">
                          {selectedComp ? (
                            <WorkspaceRow
                              org={selectedComp.organization.name || "Organization"}
                              hub={selectedComp.name || "Unnamed"}
                            />
                          ) : (
                            <span className="text-muted-foreground">Select a hub…</span>
                          )}
                        </SelectTrigger>
                        <SelectContent position="popper" className="w-[var(--radix-select-trigger-width)]">
                          {compData.hubs.map((c) => (
                            <SelectItem key={c.id} value={c.id} className="py-2">
                              <WorkspaceRow
                                org={c.organization.name || "Organization"}
                                hub={c.name || "Unnamed"}
                              />
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">
                  You have no hub to connect this app to.{" "}
                  <Link to={activeOrgId ? `/organization/${activeOrgId}/connect-hub` : "/home"} className="underline">
                    Connect one first
                  </Link>
                  , then open this link again.
                </p>
              )}

              {willCreateNewDevice && (
                <div className="space-y-1.5">
                  <p className="text-sm font-medium">Device name</p>
                  <Input
                    value={deviceName}
                    onChange={(event) => setDeviceName(event.target.value)}
                    placeholder="My device"
                    autoComplete="off"
                  />
                  <p className="text-muted-foreground text-xs">
                    A new device will be registered in this workspace (optional).
                  </p>
                </div>
              )}

              {isNodeManifest && existingDevice && (
                <p className="text-muted-foreground text-xs">
                  Reusing your existing device
                  {existingDevice.name ? ` "${existingDevice.name}"` : ""} in this workspace.
                </p>
              )}

              {prior && (
                <p className="text-muted-foreground text-xs">
                  Re-authorizing replaces the credential issued {relative(prior.authorizedAt)}; the old one stops working.
                </p>
              )}

              {redirectMode && selectedComp && (
                <ReturnAddressPanel
                  check={returnCheck}
                  loading={returnLoading}
                  organizationName={selectedComp.organization.name || "this organization"}
                  allow={allowReturn}
                  onAllowChange={setAllowReturn}
                  requested={requested}
                  requesting={requesting}
                  onRequest={onRequestReturn}
                />
              )}

              {blockedReason && (
                <p className="text-destructive text-sm" role="alert">{blockedReason}</p>
              )}

              <div className="flex gap-2 pt-1">
                <Button variant="outline" className="flex-1" onClick={onDeny} disabled={busy}>
                  {declining ? "Declining..." : "Decline"}
                </Button>
                <Button className="flex-1" onClick={onAllow} disabled={busy || !canAllow}>
                  {validating || accepting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Accept"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
