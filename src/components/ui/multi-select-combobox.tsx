"use client";

import * as React from "react";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { ColorDot } from "@/components/ui/color-dot";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";

export interface MultiSelectComboboxProps<
  T extends string | number = string | number,
> {
  options: Array<{ value: T; label: string; color?: string }>;
  selected: T[];
  onChange: (selected: T[]) => void;
  placeholder?: string;
  emptyMessage?: string;
  className?: string;
}

export function MultiSelectCombobox<
  T extends string | number = string | number,
>({
  options,
  selected = [],
  onChange,
  placeholder,
  emptyMessage,
  className,
}: MultiSelectComboboxProps<T>) {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false);
  const comboboxId = React.useId();
  const resolvedPlaceholder = placeholder ?? t("forms.multi_select.placeholder") ?? "Select...";
  const resolvedEmptyMessage = emptyMessage ?? t("forms.multi_select.empty") ?? "No results found.";

  const handleSelect = (value: T) => {
    const isSelected = selected.includes(value);
    const newSelected = isSelected
      ? selected.filter((item) => item !== value)
      : [...selected, value];
    onChange(newSelected);
  };

  const handleRemove = (value: T, e: React.SyntheticEvent) => {
    e.stopPropagation();
    onChange(selected.filter((item) => item !== value));
  };

  const selectedOptions = options.filter((option) =>
    selected.includes(option.value),
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-controls={comboboxId}
          className={cn(
            "w-full justify-between min-h-9 h-auto py-1 px-2.5 text-xs",
            className,
          )}
        >
          <div className="flex gap-1 flex-wrap items-center max-w-[calc(100%-24px)] overflow-hidden">
            {selectedOptions.length > 0 ? (
              selectedOptions.map((option) => (
                <Badge
                  key={String(option.value)}
                  variant="secondary"
                  className="mr-0.5 text-[11px] px-1.5 py-0.5 font-normal h-5"
                  style={
                    option.color
                      ? { backgroundColor: option.color, color: "white" }
                      : {}
                  }
                >
                  <span className="truncate max-w-[120px]">{option.label}</span>
                  <span
                    className="ml-1 ring-offset-background rounded-full outline-hidden cursor-pointer inline-flex items-center"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleRemove(option.value, e);
                      }
                    }}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={(e) => handleRemove(option.value, e)}
                  >
                    <X className="size-3 text-muted-foreground hover:text-foreground" />
                  </span>
                </Badge>
              ))
            ) : (
              <span className="text-muted-foreground truncate">
                {resolvedPlaceholder}
              </span>
            )}
          </div>
          <ChevronsUpDown className="ml-1 size-3.5 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        id={comboboxId}
        className="w-full min-w-[200px] p-0 shadow-md"
        align="start"
      >
        <Command>
          <CommandInput
            placeholder={t("forms.multi_select.search_placeholder") || "Search option..."}
            className="h-8 text-xs"
          />
          <CommandList className="max-h-52">
            <CommandEmpty className="py-2 text-xs text-center text-muted-foreground">
              {resolvedEmptyMessage}
            </CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
                const isSelected = selected.includes(option.value);
                return (
                  <CommandItem
                    key={String(option.value)}
                    value={option.label}
                    onSelect={() => handleSelect(option.value)}
                    className="text-xs py-1.5 cursor-pointer"
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      {option.color && <ColorDot color={option.color} />}
                      <span className="truncate">{option.label}</span>
                    </div>
                    <Check
                      className={cn(
                        "ml-auto size-3.5 text-primary",
                        isSelected ? "opacity-100" : "opacity-0",
                      )}
                    />
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
