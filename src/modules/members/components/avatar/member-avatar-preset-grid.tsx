"use client";

import { Check } from "lucide-react";
import { cn } from "cn";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { useAvatarPresets } from "@/modules/members/hooks/useAvatarPresets";
import type { AvatarPresetAttributes } from "@/modules/members/types/avatar";

interface Props {
  value?: string;
  onChange: (preset: AvatarPresetAttributes) => void;
}

function groupPresets(presets: AvatarPresetAttributes[]) {
  return presets.reduce<Record<string, AvatarPresetAttributes[]>>((groups, preset) => {
    (groups[preset.group_label] ??= []).push(preset);
    return groups;
  }, {});
}

export function MemberAvatarPresetGrid({ value, onChange }: Props) {
  const { t } = useTranslation();
  const { data, isLoading } = useAvatarPresets();

  if (isLoading) return <Skeleton className="h-40 w-full" />;

  const groups = groupPresets((data?.data ?? []).map((item) => item.attributes));

  return (
    <div className="space-y-4" role="radiogroup" aria-label={t("members.avatar.pack_label")}>
      {Object.entries(groups).map(([label, presets]) => (
        <div key={label} className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
            {presets.map((preset) => {
              const selected = preset.key === value;
              return (
                <button
                  key={preset.key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={preset.label}
                  onClick={() => onChange(preset)}
                  className={cn(
                    "relative aspect-square rounded-full outline-none transition focus-visible:ring-2 focus-visible:ring-ring",
                    selected && "ring-2 ring-primary ring-offset-2 ring-offset-background",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={preset.url} alt="" className="size-full rounded-full" />
                  {selected && (
                    <span className="absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground">
                      <Check className="size-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
