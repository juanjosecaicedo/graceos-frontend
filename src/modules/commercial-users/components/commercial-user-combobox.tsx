"use client";

import * as React from "react";
import { ChevronsUpDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useTranslation } from "@/context/i18n-context";
import { useCommercialUsersQuery } from "../hooks/useCommercialUsersQueries";
import { CommercialUserResource } from "../types/commercial-users";
import { CommercialUserComboboxItem } from "./commercial-user-combobox-item";

interface CommercialUserComboboxProps {
  value?: string;
  onSelect: (user: CommercialUserResource | null) => void;
  disabled?: boolean;
}

export function CommercialUserCombobox({ value, onSelect, disabled = false }: CommercialUserComboboxProps) {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const comboboxId = React.useId();

  const { data, isLoading } = useCommercialUsersQuery({ search, page: 1, perPage: 100 });

  const selectedName = value
    ? data?.data.find((u) => u.id === value)?.attributes.name || t("commercial_users.select_user")
    : t("commercial_users.select_commercial_user");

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
          <CommandInput placeholder={t("commercial_users.search_placeholder")} value={search} onValueChange={setSearch} />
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
                    <CommercialUserComboboxItem
                      key={user.id}
                      user={user}
                      isSelected={value === user.id}
                      onSelect={() => {
                        onSelect(user);
                        setOpen(false);
                      }}
                    />
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
