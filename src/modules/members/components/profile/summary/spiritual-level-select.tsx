"use client";

import { usePermissions } from "@/components/auth/permission-guard";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { LevelText } from "@/modules/spiritual-tracking/components/level-text";
import { LEVEL_FILTERS, toLevelFilter } from "@/modules/spiritual-tracking/utils/levels";
import { useUpdateMemberProfile } from "../../../hooks/useUpdateMemberProfile";

export function SpiritualLevelSelect({ memberId, level }: { memberId: string; level: string | null }) {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const { mutate, isPending } = useUpdateMemberProfile(memberId, "spiritual_tracking_page.level_field.success");
  const value = toLevelFilter(level);
  const canEdit = hasPermission(PERMISSIONS.MEMBERS.EDIT);

  return (
    <Field orientation="horizontal" className="flex-wrap items-center justify-between gap-3 border-t pt-4">
      <FieldContent className="basis-48">
        <FieldLabel htmlFor="member-spiritual-level" className="font-semibold">{t("members.profile.journey.level")}</FieldLabel>
        <FieldDescription>
          {value === "unassigned" && level && canEdit
            ? t("spiritual_tracking_page.level_field.previous", { level })
            : t("members.profile.journey.level_hint")}
        </FieldDescription>
      </FieldContent>
      {canEdit ? (
        <Select
          value={value}
          disabled={isPending}
          onValueChange={(next) => mutate({ spiritual_level: next === "unassigned" ? null : next })}
        >
          <SelectTrigger id="member-spiritual-level" className="h-11! w-44 sm:h-9!"><SelectValue /></SelectTrigger>
          <SelectContent>
            {LEVEL_FILTERS.map((item) => (
              <SelectItem key={item} value={item}>{t(`spiritual_tracking_page.levels.${item}`)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <LevelText level={level} className="font-semibold" />
      )}
    </Field>
  );
}
