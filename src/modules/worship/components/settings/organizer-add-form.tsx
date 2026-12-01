"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import MemberComboboxField from "@/components/member-field";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { WorshipOrganizerRole } from "../../types";
import { createOrganizerSchema } from "../../validations";

const ROLES: WorshipOrganizerRole[] = [
  "administrative_director",
  "music_director",
  "scheduler",
  "song_editor",
];

interface Props {
  churchId: number;
  isAdding: boolean;
  onAdd: (payload: { member_id: number; role: WorshipOrganizerRole }) => Promise<void>;
}

export function OrganizerAddForm({ churchId, isAdding, onAdd }: Props) {
  const { t } = useTranslation();
  const form = useForm({
    resolver: zodResolver(createOrganizerSchema(t)),
    defaultValues: { member_id: 0, role: "scheduler" as WorshipOrganizerRole },
  });

  const submit = form.handleSubmit(async (vals) => {
    await onAdd({ member_id: Number(vals.member_id), role: vals.role });
    form.reset({ member_id: 0, role: vals.role });
  });

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-[1fr_200px_auto] sm:items-end">
      <Controller
        name="member_id"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel>{t("worship.organizers.member")}</FieldLabel>
            <MemberComboboxField
              type="formField"
              field={field}
              filterChurchId={churchId}
              aria-invalid={fieldState.invalid}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        name="role"
        control={form.control}
        render={({ field }) => (
          <Field>
            <FieldLabel>{t("worship.organizers.role")}</FieldLabel>
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {t(`worship.organizers.roles.${r}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        )}
      />
      <Button type="submit" disabled={isAdding}>
        <Plus className="mr-1.5 size-4" />
        {t("worship.common.add")}
      </Button>
    </form>
  );
}
