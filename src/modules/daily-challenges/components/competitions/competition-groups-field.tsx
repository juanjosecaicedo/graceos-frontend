"use client";

import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel, FieldSet, FieldLegend } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useTranslation } from "@/context/i18n-context";
import { useSmallGroups } from "@/modules/small-groups/hooks/useSmallGroupsQueries";
import { CompetitionFormValues } from "../../validations/competition";

/** All of the church's active cells, or the ones picked by hand. */
export function CompetitionGroupsField({ form }: { form: UseFormReturn<CompetitionFormValues> }) {
  const { t } = useTranslation();
  const [churchId, allGroups] = useWatch({ control: form.control, name: ["church_id", "all_groups"] });
  const { data, isLoading } = useSmallGroups({ church_id: churchId ?? undefined, status: "active", per_page: 100 });
  const groups = churchId ? data?.data ?? [] : [];

  return (
    <FieldSet>
      <FieldLegend>{t("daily_challenges.competitions.form.groups_legend")}</FieldLegend>
      <Controller control={form.control} name="all_groups" render={({ field }) => (
        <ToggleGroup
          type="single" variant="outline" className="self-start"
          value={field.value ? "all" : "pick"} onValueChange={(v) => v && field.onChange(v === "all")}
          aria-label={t("daily_challenges.competitions.form.groups_legend")}
        >
          <ToggleGroupItem value="all">{t("daily_challenges.competitions.form.groups_all")}</ToggleGroupItem>
          <ToggleGroupItem value="pick">{t("daily_challenges.competitions.form.groups_pick")}</ToggleGroupItem>
        </ToggleGroup>
      )} />
      {allGroups ? (
        <FieldDescription>
          {churchId
            ? t("daily_challenges.competitions.form.groups_all_hint", { count: groups.length })
            : t("daily_challenges.competitions.form.groups_choose_church")}
        </FieldDescription>
      ) : (
        <Controller control={form.control} name="small_group_ids" render={({ field, fieldState }) => (
          <div className="flex flex-col gap-2">
            {isLoading && <Skeleton className="h-24 w-full" />}
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {groups.map((group) => {
                const id = Number(group.id);
                const checked = field.value.includes(id);
                return (
                  <Field key={group.id} orientation="horizontal" className="rounded-lg border p-3">
                    <Checkbox
                      id={`group-${id}`} checked={checked}
                      onCheckedChange={(on) => field.onChange(on ? [...field.value, id] : field.value.filter((v) => v !== id))}
                    />
                    <FieldLabel htmlFor={`group-${id}`} className="font-normal">{group.attributes.name}</FieldLabel>
                  </Field>
                );
              })}
            </div>
            {!isLoading && churchId && groups.length === 0 && (
              <FieldDescription>{t("daily_challenges.competitions.form.groups_none")}</FieldDescription>
            )}
            <FieldError errors={[fieldState.error]} />
          </div>
        )} />
      )}
    </FieldSet>
  );
}
