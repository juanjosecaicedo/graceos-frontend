"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { useDailyChallengeSettings } from "../../hooks/useDailyChallengeSettings";
import { FriendRulesValues, createFriendRulesSchema } from "../../validations/friends";

const SWITCHES = ["enabled", "network", "approval"] as const;
const LIMITS = ["max_created", "max_joined", "min_days", "max_days", "team_max", "bonus"] as const;
const key = (name: string) => `daily_challenge_friends_${name}` as keyof FriendRulesValues;

/** Switches and limits of friend challenges, saved with the system settings. */
export function FriendsRulesCard({ canEdit }: { canEdit: boolean }) {
  const { t } = useTranslation();
  const { settings, isSaving, saveSettings } = useDailyChallengeSettings();
  const k = (name: string) => t(`daily_challenges.friends.rules.${name}`);
  const values = Object.fromEntries([...SWITCHES, ...LIMITS].map((n) => [key(n), settings[key(n)]])) as FriendRulesValues;
  const form = useForm<FriendRulesValues>({ resolver: zodResolver(createFriendRulesSchema(t)), values });

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">{k("title")}</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit((v) => saveSettings({ ...settings, ...v }))} className="flex flex-col gap-4">
          {SWITCHES.map((name) => (
            <Controller key={name} control={form.control} name={key(name)} render={({ field }) => (
              <Field orientation="horizontal">
                <div className="flex flex-1 flex-col gap-0.5">
                  <FieldLabel htmlFor={name}>{k(name)}</FieldLabel>
                  <FieldDescription>{k(`${name}_hint`)}</FieldDescription>
                </div>
                <Switch id={name} checked={Boolean(field.value)} onCheckedChange={field.onChange} disabled={!canEdit} />
              </Field>
            )} />
          ))}
          <FieldGroup className="grid grid-cols-2 gap-3 border-t pt-4">
            {LIMITS.map((name) => (
              <Controller key={name} control={form.control} name={key(name)} render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={name} className="text-xs font-normal text-muted-foreground">{k(name)}</FieldLabel>
                  <Input
                    id={name} type="number" inputMode="numeric" disabled={!canEdit} aria-invalid={fieldState.invalid}
                    value={String(field.value)} onChange={(e) => field.onChange(e.target.value === "" ? Number.NaN : Number(e.target.value))}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )} />
            ))}
          </FieldGroup>
          {canEdit && <Button type="submit" disabled={isSaving}>{k("save")}</Button>}
        </form>
      </CardContent>
    </Card>
  );
}
