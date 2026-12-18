import type { SettingBindingPickInput } from "@/api/types"
import type { PotentialSettingBindingFragment } from "@/graphql/fragments/setting.generated"

/** Per app slot: a candidate's id, a new value's text, or (optional slots) nothing. */
export type Picks = Record<string, { valueId?: string; newValue?: string; unset?: boolean }>

export const NEW = "__new__"
export const UNSET = "__unset__"

export const appSlots = (slots: PotentialSettingBindingFragment[]) => slots.filter((s) => !s.serviceInstance)

export const chosen = (slot: PotentialSettingBindingFragment, picks: Picks) => {
  const pick = picks[slot.key]
  if (pick?.unset) return UNSET
  if (pick?.newValue !== undefined) return NEW
  return pick?.valueId ?? slot.picked?.id ?? (slot.candidates.length === 0 ? NEW : undefined)
}

/** Whether every app slot lok could not bind on its own now has a value. */
export function picksResolve(slots: PotentialSettingBindingFragment[], picks: Picks): boolean {
  return appSlots(slots)
    .filter((s) => s.blocks)
    .every((s) => Boolean(picks[s.key]?.valueId) || Boolean(picks[s.key]?.newValue?.trim()))
}

/** What acceptDeviceCode binds: only the slots the user decided; the rest lok binds itself. */
export function pickInputs(slots: PotentialSettingBindingFragment[], picks: Picks): SettingBindingPickInput[] {
  return appSlots(slots).flatMap((slot) => {
    const pick = picks[slot.key]
    if (!pick) return []
    if (pick.unset) return [{ key: slot.key }]
    if (pick.newValue?.trim()) return [{ key: slot.key, newValue: pick.newValue }]
    if (pick.valueId) return [{ key: slot.key, valueId: pick.valueId }]
    return []
  })
}

