"use client";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useAssignSpiritualLevel } from "../../hooks/useAssignSpiritualLevel";
import type { SpiritualLevelFilter, SpiritualTrackingResource } from "../../types";
import { LEVEL_FILTERS, toLevelFilter } from "../../utils/levels";
import { LevelText } from "../level-text";

export function LevelField({ member }: { member: SpiritualTrackingResource }) {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const { mutate, isPending } = useAssignSpiritualLevel();
  const saved = member.attributes.spiritual_level;
  const level = toLevelFilter(saved);

  if (!hasPermission(PERMISSIONS.MEMBERS.EDIT)) {
    return (
      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium">{t("spiritual_tracking_page.level_field.label")}</span>
        <LevelText level={saved} />
      </div>
    );
  }

  return (
    <Field>
      <FieldLabel htmlFor="spiritual-level">{t("spiritual_tracking_page.level_field.label")}</FieldLabel>
      <Select value={level} disabled={isPending} onValueChange={(next) => mutate({ member, level: next as SpiritualLevelFilter })}>
        <SelectTrigger id="spiritual-level" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {LEVEL_FILTERS.map((item) => (
            <SelectItem key={item} value={item}>{t(`spiritual_tracking_page.levels.${item}`)}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldDescription>
        {level === "unassigned" && saved
          ? t("spiritual_tracking_page.level_field.previous", { level: saved })
          : t("spiritual_tracking_page.level_field.hint")}
      </FieldDescription>
    </Field>
  );
}
