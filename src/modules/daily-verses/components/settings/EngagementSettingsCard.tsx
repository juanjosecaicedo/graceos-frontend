"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import type { DailyVerseSettings } from "../../types";
import { SettingSwitchRow } from "./SettingSwitchRow";

type EngagementKeys =
  | "reactions_enabled"
  | "reactions_allow_anonymous"
  | "comments_enabled"
  | "comments_allow_anonymous"
  | "comments_max_length"
  | "summary_max_length";

interface Props {
  form: DailyVerseSettings;
  errors: Record<string, string>;
  onChange: (patch: Partial<Pick<DailyVerseSettings, EngagementKeys>>) => void;
}

export function EngagementSettingsCard({ form, errors, onChange }: Props) {
  const { t } = useTranslation();
  const k = (key: string) => t(`daily_verse.settings.engagement.${key}`);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{k("title")}</CardTitle>
        <CardDescription>{k("description")}</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">{k("reactions_group")}</p>
          <SettingSwitchRow
            label={k("reactions_enabled")}
            checked={form.reactions_enabled}
            onCheckedChange={(v) => onChange({ reactions_enabled: v })}
          />
          <SettingSwitchRow
            label={k("reactions_allow_anonymous")}
            hint={k("anonymous_hint")}
            checked={form.reactions_allow_anonymous}
            disabled={!form.reactions_enabled}
            onCheckedChange={(v) => onChange({ reactions_allow_anonymous: v })}
          />
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">{k("comments_group")}</p>
          <SettingSwitchRow
            label={k("comments_enabled")}
            checked={form.comments_enabled}
            onCheckedChange={(v) => onChange({ comments_enabled: v })}
          />
          <SettingSwitchRow
            label={k("comments_allow_anonymous")}
            hint={k("anonymous_hint")}
            checked={form.comments_allow_anonymous}
            disabled={!form.comments_enabled}
            onCheckedChange={(v) => onChange({ comments_allow_anonymous: v })}
          />
        </div>
        <Field data-invalid={Boolean(errors.comments_max_length)}>
          <FieldLabel>{k("comments_max_length")}</FieldLabel>
          <Input
            type="number"
            min={20}
            max={2000}
            value={form.comments_max_length}
            disabled={!form.comments_enabled}
            onChange={(e) => onChange({ comments_max_length: Number(e.target.value) })}
          />
          {errors.comments_max_length && (
            <FieldError errors={[{ message: errors.comments_max_length }]} />
          )}
        </Field>
        <Field data-invalid={Boolean(errors.summary_max_length)}>
          <FieldLabel>{k("summary_max_length")}</FieldLabel>
          <Input
            type="number"
            min={100}
            max={20000}
            value={form.summary_max_length}
            onChange={(e) => onChange({ summary_max_length: Number(e.target.value) })}
          />
          <FieldDescription>{k("summary_max_length_hint")}</FieldDescription>
          {errors.summary_max_length && (
            <FieldError errors={[{ message: errors.summary_max_length }]} />
          )}
        </Field>
      </CardContent>
    </Card>
  );
}
