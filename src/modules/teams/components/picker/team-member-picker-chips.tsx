"use client";

import { X } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import type { PickedMember } from "@/modules/teams/hooks/useTeamMemberPicker";

interface Props {
  selected: PickedMember[];
  onRemove: (member: PickedMember) => void;
}

export function TeamMemberPickerChips({ selected, onRemove }: Props) {
  const { t } = useTranslation();
  if (!selected.length) return null;

  return (
    <div className="flex max-h-20 flex-wrap gap-1.5 overflow-y-auto">
      {selected.map((m) => (
        <button
          key={m.id}
          type="button"
          onClick={() => onRemove(m)}
          aria-label={t("teams.picker.unselect", { name: m.name })}
          className="inline-flex h-7 items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 pl-2.5 pr-2 text-xs font-medium text-primary hover:bg-primary/15"
        >
          {m.name}
          <X className="size-3" />
        </button>
      ))}
    </div>
  );
}
