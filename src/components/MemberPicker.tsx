import { useEffect, useState } from "react"
import { Check, ChevronsUpDown } from "lucide-react"
import { useMembershipsQuery } from "@/graphql/queries/memberships.generated"
import type { ListMembershipFragment } from "@/graphql/fragments/membership.generated"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { cn } from "@/lib/utils"

const PICKER_LIMIT = 30

/**
 * A server-searched combobox over an organization's memberships. Picks one at a
 * time (by membership id); `exclude` leaves memberships out, `disabled` greys out
 * ones that cannot be picked, with the reason shown beside them.
 */
export function MemberPicker({
  organizationId,
  onPick,
  selected = [],
  disabled,
  label = "Select a member",
}: {
  organizationId: string
  onPick: (membership: ListMembershipFragment) => void
  selected?: string[]
  disabled?: (membership: ListMembershipFragment) => string | null
  label?: string
}) {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState("")
  const [search, setSearch] = useState("")

  useEffect(() => {
    const timer = setTimeout(() => setSearch(input.trim()), 200)
    return () => clearTimeout(timer)
  }, [input])

  const memberships = useMembershipsQuery({
    variables: {
      filters: { organization: organizationId, search: search || undefined },
      pagination: { limit: PICKER_LIMIT, offset: 0 },
    },
    skip: !open,
  })
  const options = (memberships.data ?? memberships.previousData)?.memberships ?? []

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" role="combobox" className="justify-between font-normal">
          <span className="truncate">{label}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-0" align="start">
        {/* Filtering happens on the server, so cmdk must not filter again. */}
        <Command shouldFilter={false}>
          <CommandInput placeholder="Search members..." value={input} onValueChange={setInput} />
          <CommandList>
            <CommandEmpty>{memberships.loading ? "Loading..." : "No members found."}</CommandEmpty>
            <CommandGroup>
              {options.map((membership) => {
                const isSelected = selected.includes(membership.id)
                const reason = disabled?.(membership) ?? null
                return (
                  <CommandItem
                    key={membership.id}
                    // cmdk keys items by value: keep it unique when two share a name.
                    value={`${membership.user.username} ${membership.id}`}
                    disabled={isSelected || reason !== null}
                    onSelect={() => {
                      onPick(membership)
                      setOpen(false)
                    }}
                  >
                    <Check className={cn("mr-2 h-4 w-4", isSelected ? "opacity-100" : "opacity-0")} />
                    <div className="min-w-0">
                      <div className="truncate">{membership.user.username}</div>
                      {(reason || membership.isScoped) && (
                        <div className="truncate text-xs text-muted-foreground">{reason ?? "Guest"}</div>
                      )}
                    </div>
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
