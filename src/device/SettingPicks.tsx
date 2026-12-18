import { KeyRound } from "lucide-react"
import { Link } from "react-router-dom"
import type { PotentialSettingBindingFragment } from "@/graphql/fragments/setting.generated"
import { Badge } from "../components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select"
import { Textarea } from "../components/ui/textarea"
import { chosen, NEW, type Picks, UNSET } from "./settingPicks"

const candidateLabel = (c: PotentialSettingBindingFragment["candidates"][number]) =>
  `${c.name}${c.secret ? ` ••••${c.last4 ?? ""}` : c.value ? ` · ${c.value}` : ""}${c.organizationValue ? " (organization)" : ""}`

/**
 * The values the app reads from lok, one row per slot: lok's pick, or the
 * user's — another value they may use, or a new one stored as theirs.
 * A service's slots only show their status: they bind per user elsewhere.
 */
export function SettingPicks({
  slots,
  picks,
  onChange,
  organizationId,
}: {
  slots: PotentialSettingBindingFragment[]
  picks: Picks
  onChange: (picks: Picks) => void
  organizationId?: string
}) {
  if (slots.length === 0) return null
  const secrets = slots.filter((s) => s.secret && !s.serviceInstance).length
  const set = (key: string, pick: Picks[string]) => onChange({ ...picks, [key]: pick })

  return (
    <div className="space-y-2">
      <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">Settings it reads</p>
      {secrets > 0 && (
        <p className="text-destructive text-xs">
          The app reads {secrets === 1 ? "a secret" : `${secrets} secrets`} as you, every time it runs.
        </p>
      )}
      <div className="space-y-3">
        {slots.map((slot) => {
          const value = chosen(slot, picks)
          const manage = organizationId
            ? `/organization/${organizationId}/app-settings${slot.kind ? `?kind=${encodeURIComponent(slot.kind)}` : ""}`
            : null
          return (
            <div key={`${slot.serviceInstance?.id ?? "app"}:${slot.key}`} className="flex items-start gap-3">
              <KeyRound className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="flex flex-wrap items-center gap-1.5 text-sm leading-snug font-medium">
                  <span className="font-mono text-xs">{slot.key}</span>
                  {slot.secret && <Badge variant="secondary" className="text-[10px]">secret</Badge>}
                  {slot.optional && <span className="text-muted-foreground text-xs font-normal">optional</span>}
                  {slot.serviceInstance && (
                    <span className="text-muted-foreground text-xs font-normal">of {slot.serviceInstance.instanceId}</span>
                  )}
                </p>
                {slot.description && <p className="text-muted-foreground text-xs">{slot.description}</p>}
                {slot.serviceInstance ? (
                  <p className={slot.blocks ? "text-destructive text-xs" : "text-xs"}>
                    {slot.picked
                      ? (() => {
                          const used = slot.candidates.find((c) => c.id === slot.picked!.id)
                          return used ? `Uses ${candidateLabel(used)}` : "Uses a value bound to it."
                        })()
                      : slot.blocks
                        ? "No value of its kind you may use."
                        : "None set."}
                  </p>
                ) : (
                  <>
                    <Select
                      value={value}
                      onValueChange={(next) =>
                        set(
                          slot.key,
                          next === NEW ? { newValue: "" } : next === UNSET ? { unset: true } : { valueId: next },
                        )
                      }
                    >
                      <SelectTrigger className="h-8 w-full text-xs">
                        <SelectValue placeholder={slot.ambiguous ? "Several fit: pick one" : "Pick a value"} />
                      </SelectTrigger>
                      <SelectContent>
                        {slot.candidates.map((c) => (
                          <SelectItem key={c.id} value={c.id} className="text-xs">
                            {candidateLabel(c)}
                          </SelectItem>
                        ))}
                        <SelectItem value={NEW} className="text-xs">
                          Enter a new value…
                        </SelectItem>
                        {(slot.optional || slot.hasDefault) && (
                          <SelectItem value={UNSET} className="text-xs">
                            {slot.hasDefault ? "Use the app's default" : "Leave unset"}
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    {value === NEW && (
                      <Textarea
                        value={picks[slot.key]?.newValue ?? ""}
                        onChange={(e) => set(slot.key, { newValue: e.target.value })}
                        placeholder={slot.secret ? "Paste the key or the license: stored as yours, never shown again" : "The value: stored as yours"}
                        className="min-h-16 font-mono text-xs"
                        autoComplete="off"
                        spellCheck={false}
                      />
                    )}
                  </>
                )}
                {manage && (slot.blocks || slot.ambiguous) && (
                  <Link to={manage} className="text-muted-foreground hover:text-foreground text-xs underline">
                    Manage values{slot.kind ? ` of kind ${slot.kind}` : ""}
                  </Link>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
