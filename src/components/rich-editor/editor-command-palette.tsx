"use client";

import { useMemo } from "react";
import type { CommandPaletteItem } from "@lexkit/editor";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import { useTranslation } from "@/context/i18n-context";

interface EditorCommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: CommandPaletteItem[];
}

export function EditorCommandPalette({
  open,
  onOpenChange,
  items,
}: EditorCommandPaletteProps) {
  const { t } = useTranslation();

  const groupedItems = useMemo(() => {
    return items.reduce(
      (groups, cmd) => {
        const category = cmd.category || "Other";
        if (!groups[category]) groups[category] = [];
        groups[category].push(cmd);
        return groups;
      },
      {} as Record<string, CommandPaletteItem[]>
    );
  }, [items]);

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <Command>
        <CommandInput placeholder={t("richEditor.commandPalette.placeholder")} />
        <CommandList>
          <CommandEmpty>{t("richEditor.commandPalette.noResults")}</CommandEmpty>
          {Object.entries(groupedItems).map(([category, categoryCommands]) => (
            <CommandGroup key={category} heading={category}>
              {categoryCommands.map((cmd) => (
                <CommandItem
                  key={cmd.id}
                  onSelect={() => {
                    cmd.action();
                    onOpenChange(false);
                  }}
                >
                  {cmd.label}
                  {cmd.shortcut && <CommandShortcut>{cmd.shortcut}</CommandShortcut>}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
