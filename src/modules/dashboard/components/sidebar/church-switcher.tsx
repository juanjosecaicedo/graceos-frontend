"use client"

import { useState } from "react"
import { ChevronsUpDown, Church } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { useTranslation } from "@/context/i18n-context"
import { useSelectedChurch } from "../../hooks/useSelectedChurch"

const ALL_VALUE = "__all__"

export function ChurchSwitcher() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const { church, churches, setChurchId } = useSelectedChurch()
  const meta = churches?.meta
  const items = churches?.data ?? []

  const select = (id: number | undefined) => {
    setChurchId(id)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        role="combobox"
        aria-expanded={open}
        className="flex min-h-11 w-full items-center gap-2.5 rounded-[10px] border bg-muted/40 px-2.5 py-1.5 text-left outline-none transition-colors hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring/50 group-data-[collapsible=icon]:hidden"
      >
        <Church className="size-4 shrink-0 text-primary" />
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] text-muted-foreground">{t("dashboard.scope.label")}</span>
          <span className="block truncate text-[13px] font-medium">{church?.name ?? t("dashboard.scope.all")}</span>
        </span>
        <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" />
      </PopoverTrigger>

      {/* Fondo sólido (bg-popover): el DropdownMenu usa vidrio translúcido y con scroll dejaba ver el sidebar detrás */}
      <PopoverContent
        align="start"
        sideOffset={6}
        className="w-(--radix-popover-trigger-width) min-w-64 overflow-hidden p-0 shadow-lg"
      >
        <Command>
          <CommandInput placeholder={t("dashboard.scope.search")} />
          <CommandList className="max-h-80">
            <CommandEmpty>{t("dashboard.scope.empty")}</CommandEmpty>

            <CommandGroup>
              <CommandItem
                value={ALL_VALUE}
                keywords={[t("dashboard.scope.all")]}
                data-checked={!church}
                onSelect={() => select(undefined)}
                className="min-h-10"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium">{t("dashboard.scope.all")}</span>
                  {meta && (
                    <span className="block text-xs text-muted-foreground">
                      {t("dashboard.scope.summary", { churches: meta.total_churches, members: meta.total_members })}
                    </span>
                  )}
                </span>
              </CommandItem>
            </CommandGroup>

            {items.length > 0 && <CommandSeparator />}

            <CommandGroup>
              {items.map((item) => (
                <CommandItem
                  key={item.id}
                  value={`${item.id}`}
                  keywords={[item.name]}
                  data-checked={item.id === church?.id}
                  onSelect={() => select(item.id)}
                  className="min-h-10"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px]" title={item.name}>
                      {item.name}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {t("dashboard.scope.members", { members: item.members_count })}
                    </span>
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
