'use client'

import * as React from "react"
import { Check, ChevronsUpDown, Loader2 } from "lucide-react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useTranslation } from "@/context/i18n-context"
import { useCommercialUsersQuery } from "../hooks/useCommercialUsersQueries"
import { CommercialUserResource } from "../types/commercial-users"

interface CommercialUserComboboxProps {
  value?: string
  onSelect: (user: CommercialUserResource | null) => void
  disabled?: boolean
}

export function CommercialUserCombobox({
  value,
  onSelect,
  disabled = false
}: CommercialUserComboboxProps) {
  const { t } = useTranslation()
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const comboboxId = React.useId()

  const { data, isLoading } = useCommercialUsersQuery({
    search: search,
    page: 1,
    perPage: 100
  })

  const selectedName = value
    ? data?.data.find((user) => user.id === value)?.attributes.name || t("commercial_users.select_user")
    : t("commercial_users.select_commercial_user")

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-controls={comboboxId}
          aria-label={t("commercial_users.select_commercial_user")}
          className="w-full justify-between"
          disabled={disabled}
        >
          <span className="truncate">{selectedName}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent id={comboboxId} className="w-[400px] p-0">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={t("commercial_users.search_placeholder")}
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            {isLoading ? (
              <div className="py-6 text-center text-sm text-muted-foreground" role="status">
                <Loader2 className="mr-2 h-4 w-4 animate-spin inline" aria-hidden="true" />
                {t("commercial_users.loading")}
              </div>
            ) : (
              <>
                <CommandEmpty>{t("commercial_users.empty")}</CommandEmpty>
                <CommandGroup>
                  {data?.data.map((user) => (
                    <CommandItem
                      key={user.id}
                      value={user.id}
                      onSelect={() => {
                        onSelect(user)
                        setOpen(false)
                      }}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          value === user.id ? "opacity-100" : "opacity-0"
                        )}
                        aria-hidden="true"
                      />
                      <div className="flex flex-col">
                        <span className="font-medium">{user.attributes.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {user.attributes.document} - {user.attributes.contact_information?.data?.attributes.email}
                        </span>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
