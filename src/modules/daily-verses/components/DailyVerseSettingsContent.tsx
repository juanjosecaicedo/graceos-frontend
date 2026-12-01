"use client";

import { useMemo, useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { MultiSelectCombobox } from "@/components/ui/multi-select-combobox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { useRolesField } from "@/modules/roles/hooks/useRolesQueries";
import { cn } from "cn";
import {
  useDailyVerseSettings,
  usePlatformTimezones,
  useUpdateDailyVerseSettings,
} from "../hooks/useDailyVerseSettings";
import type {
  DailyVerseContrastEnforcement,
  DailyVerseFallbackStrategy,
  DailyVerseSettings,
} from "../types";
import { collectErrors, engagementSettingsSchema } from "../validations/engagement";
import { DailyVerseChurchOptOutCard } from "./DailyVerseChurchOptOutCard";
import { EngagementSettingsCard } from "./settings/EngagementSettingsCard";

export function DailyVerseSettingsContent() {
  const { t } = useTranslation();
  const { data, isLoading } = useDailyVerseSettings();
  const { data: timezonesData } = usePlatformTimezones();
  const { data: rolesData } = useRolesField();
  const updateMutation = useUpdateDailyVerseSettings();
  const [draft, setDraft] = useState<DailyVerseSettings | null>(null);
  const [timezoneOpen, setTimezoneOpen] = useState(false);
  const [engagementErrors, setEngagementErrors] = useState<Record<string, string>>({});
  const form = draft ?? data?.data ?? null;
  const currentTimezone = form?.timezone;
  const currentAlertRoles = form?.alert_role_names;
  const timezonesList = timezonesData?.data;
  const rolesList = rolesData?.data;

  const timezoneOptions = useMemo(() => {
    const items = timezonesList ?? [];
    if (currentTimezone && !items.some((tz) => tz.value === currentTimezone)) {
      return [
        { value: currentTimezone, label: currentTimezone, region: "", offset: "" },
        ...items,
      ];
    }
    return items;
  }, [timezonesList, currentTimezone]);

  const roleOptions = useMemo(() => {
    const map = new Map<string, { value: string; label: string }>();
    for (const role of rolesList ?? []) {
      const name = role.attributes?.name;
      if (name) map.set(name, { value: name, label: name });
    }
    for (const existing of currentAlertRoles ?? []) {
      if (existing && !map.has(existing)) {
        map.set(existing, { value: existing, label: existing });
      }
    }
    return Array.from(map.values());
  }, [rolesList, currentAlertRoles]);

  const selectedTimezoneLabel =
    timezoneOptions.find((tz) => tz.value === form?.timezone)?.label ??
    form?.timezone ??
    "";

  const setForm = (
    updater:
      | DailyVerseSettings
      | ((prev: DailyVerseSettings) => DailyVerseSettings),
  ) => {
    setDraft((prev) => {
      const base = prev ?? data?.data;
      if (!base) return null;
      return typeof updater === "function" ? updater(base) : updater;
    });
  };

  if (isLoading || !form) {
    return <p className="text-sm text-muted-foreground">{t("common.loading")}</p>;
  }

  const toggleChannel = (channel: string, checked: boolean) => {
    const next = checked
      ? Array.from(new Set([...form.notification_channels, channel]))
      : form.notification_channels.filter((c) => c !== channel);
    if (next.length > 0) {
      setForm({ ...form, notification_channels: next });
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const errors = collectErrors(engagementSettingsSchema(t).safeParse(form));
    setEngagementErrors(errors);
    if (Object.keys(errors).length > 0) return;
    updateMutation.mutate(form);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("daily_verse.settings.flow_section")}</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field>
              <FieldLabel>{t("daily_verse.settings.timezone")}</FieldLabel>
              <Popover open={timezoneOpen} onOpenChange={setTimezoneOpen}>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    role="combobox"
                    aria-expanded={timezoneOpen}
                    className="w-full justify-between font-normal"
                  >
                    <span className="truncate">
                      {selectedTimezoneLabel || t("daily_verse.settings.timezone_placeholder")}
                    </span>
                    <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0" align="start">
                  <Command>
                    <CommandInput
                      placeholder={t("daily_verse.settings.timezone_search_placeholder")}
                    />
                    <CommandList>
                      <CommandEmpty>
                        {t("daily_verse.settings.timezone_empty")}
                      </CommandEmpty>
                      <CommandGroup>
                        {timezoneOptions.map((tz) => (
                          <CommandItem
                            key={tz.value}
                            value={`${tz.label} ${tz.value}`}
                            onSelect={() => {
                              setForm({ ...form, timezone: tz.value });
                              setTimezoneOpen(false);
                            }}
                          >
                            <span className="truncate">{tz.label}</span>
                            <Check
                              className={cn(
                                "ml-auto size-4 shrink-0",
                                form.timezone === tz.value ? "opacity-100" : "opacity-0",
                              )}
                            />
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </Field>
            <Field>
              <FieldLabel>{t("daily_verse.settings.publish_time")}</FieldLabel>
              <Input
                type="time"
                value={form.publish_time}
                onChange={(e) => setForm({ ...form, publish_time: e.target.value })}
              />
            </Field>
            <Field>
              <FieldLabel>{t("daily_verse.settings.upload_deadline_hours")}</FieldLabel>
              <Input
                type="number"
                min={0}
                value={form.upload_deadline_hours_before}
                onChange={(e) =>
                  setForm({ ...form, upload_deadline_hours_before: Number(e.target.value) })
                }
              />
            </Field>
            <Field>
              <FieldLabel>{t("daily_verse.settings.fallback_strategy")}</FieldLabel>
              <Select
                value={form.fallback_strategy}
                onValueChange={(val) =>
                  setForm({ ...form, fallback_strategy: val as DailyVerseFallbackStrategy })
                }
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="last_published">{t("daily_verse.settings.fallback_last")}</SelectItem>
                  <SelectItem value="fallback_library">{t("daily_verse.settings.fallback_library")}</SelectItem>
                  <SelectItem value="none">{t("daily_verse.settings.fallback_none")}</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <div className="flex items-center justify-between border rounded-lg px-3 py-2">
              <span className="text-sm">{t("daily_verse.settings.require_approval")}</span>
              <Switch
                checked={form.require_approval}
                onCheckedChange={(v) => setForm({ ...form, require_approval: v })}
              />
            </div>
            <div className="flex items-center justify-between border rounded-lg px-3 py-2">
              <span className="text-sm">{t("daily_verse.settings.allow_edit_after_submit")}</span>
              <Switch
                checked={form.allow_edit_after_submit}
                onCheckedChange={(v) => setForm({ ...form, allow_edit_after_submit: v })}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("daily_verse.settings.notifications_section")}</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Field>
              <FieldLabel>{t("daily_verse.settings.notice_days_before")}</FieldLabel>
              <Input
                type="number"
                min={0}
                value={form.notice_days_before}
                onChange={(e) => setForm({ ...form, notice_days_before: Number(e.target.value) })}
              />
            </Field>
            <Field>
              <FieldLabel>{t("daily_verse.settings.response_deadline_hours")}</FieldLabel>
              <Input
                type="number"
                min={1}
                value={form.response_deadline_hours}
                onChange={(e) => setForm({ ...form, response_deadline_hours: Number(e.target.value) })}
              />
            </Field>
            <Field>
              <FieldLabel>{t("daily_verse.settings.reminder_count")}</FieldLabel>
              <Input
                type="number"
                min={0}
                value={form.reminder_count}
                onChange={(e) => setForm({ ...form, reminder_count: Number(e.target.value) })}
              />
            </Field>
            <Field>
              <FieldLabel>{t("daily_verse.settings.reminder_interval_hours")}</FieldLabel>
              <Input
                type="number"
                min={1}
                value={form.reminder_interval_hours}
                onChange={(e) => setForm({ ...form, reminder_interval_hours: Number(e.target.value) })}
              />
            </Field>
            <div className="md:col-span-2 flex items-center gap-6">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox
                  checked={form.notification_channels.includes("mail")}
                  onCheckedChange={(c) => toggleChannel("mail", Boolean(c))}
                />
                <span>{t("daily_verse.settings.channel_mail")}</span>
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox
                  checked={form.notification_channels.includes("whatsapp")}
                  onCheckedChange={(c) => toggleChannel("whatsapp", Boolean(c))}
                />
                <span>{t("daily_verse.settings.channel_whatsapp")}</span>
              </label>
            </div>
            <Field className="md:col-span-2">
              <FieldLabel>{t("daily_verse.settings.alert_roles")}</FieldLabel>
              <MultiSelectCombobox<string>
                options={roleOptions}
                selected={form.alert_role_names}
                onChange={(roles) =>
                  setForm({
                    ...form,
                    alert_role_names: roles,
                  })
                }
                placeholder={t("daily_verse.settings.alert_roles_placeholder")}
                emptyMessage={t("daily_verse.settings.alert_roles_empty")}
              />
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("daily_verse.settings.content_and_app_section")}</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field>
              <FieldLabel>{t("daily_verse.settings.video_max_duration")}</FieldLabel>
              <Input
                type="number"
                min={5}
                value={form.video_max_duration_seconds}
                onChange={(e) => setForm({ ...form, video_max_duration_seconds: Number(e.target.value) })}
              />
            </Field>
            <Field>
              <FieldLabel>{t("daily_verse.settings.video_max_size_mb")}</FieldLabel>
              <Input
                type="number"
                min={1}
                value={form.video_max_size_mb}
                onChange={(e) => setForm({ ...form, video_max_size_mb: Number(e.target.value) })}
              />
            </Field>
            <Field>
              <FieldLabel>{t("daily_verse.settings.max_length")}</FieldLabel>
              <Input
                type="number"
                min={50}
                value={form.max_length}
                onChange={(e) => setForm({ ...form, max_length: Number(e.target.value) })}
              />
            </Field>
            <Field>
              <FieldLabel>{t("daily_verse.settings.bible_versions")}</FieldLabel>
              <Input
                value={form.bible_versions.join(", ")}
                onChange={(e) =>
                  setForm({
                    ...form,
                    bible_versions: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                  })
                }
              />
            </Field>
            <Field>
              <FieldLabel>{t("daily_verse.settings.contrast_min_ratio")}</FieldLabel>
              <Input
                type="number"
                step="0.1"
                min={1}
                max={21}
                value={form.contrast_min_ratio}
                onChange={(e) => setForm({ ...form, contrast_min_ratio: Number(e.target.value) })}
              />
            </Field>
            <Field>
              <FieldLabel>{t("daily_verse.settings.contrast_enforcement")}</FieldLabel>
              <Select
                value={form.contrast_enforcement}
                onValueChange={(val) =>
                  setForm({ ...form, contrast_enforcement: val as DailyVerseContrastEnforcement })
                }
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="block">{t("daily_verse.settings.enforcement_block")}</SelectItem>
                  <SelectItem value="warn">{t("daily_verse.settings.enforcement_warn")}</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel>{t("daily_verse.settings.story_duration_seconds")}</FieldLabel>
              <Input
                type="number"
                min={3}
                value={form.story_duration_seconds}
                onChange={(e) => setForm({ ...form, story_duration_seconds: Number(e.target.value) })}
              />
            </Field>
            <Field>
              <FieldLabel>{t("daily_verse.settings.video_retention_days")}</FieldLabel>
              <Input
                type="number"
                min={1}
                value={form.video_retention_days}
                onChange={(e) => setForm({ ...form, video_retention_days: Number(e.target.value) })}
              />
            </Field>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between border rounded-lg px-3 py-2">
                <span className="text-sm">{t("daily_verse.settings.video_required")}</span>
                <Switch
                  checked={form.video_required}
                  onCheckedChange={(v) => setForm({ ...form, video_required: v })}
                />
              </div>
              <div className="flex items-center justify-between border rounded-lg px-3 py-2">
                <span className="text-sm">{t("daily_verse.settings.video_autoplay")}</span>
                <Switch
                  checked={form.video_autoplay}
                  onCheckedChange={(v) => setForm({ ...form, video_autoplay: v })}
                />
              </div>
              <div className="flex items-center justify-between border rounded-lg px-3 py-2">
                <span className="text-sm">{t("daily_verse.settings.metrics_enabled")}</span>
                <Switch
                  checked={form.metrics_enabled}
                  onCheckedChange={(v) => setForm({ ...form, metrics_enabled: v })}
                />
              </div>
            </div>
            <Field className="md:col-span-3">
              <FieldLabel>{t("daily_verse.settings.guidelines_es")}</FieldLabel>
              <Textarea
                rows={4}
                value={(form.guidelines.es ?? []).join("\n")}
                onChange={(e) =>
                  setForm({
                    ...form,
                    guidelines: { ...form.guidelines, es: e.target.value.split("\n").filter(Boolean) },
                  })
                }
              />
            </Field>
            <Field className="md:col-span-3">
              <FieldLabel>{t("daily_verse.settings.guidelines_en")}</FieldLabel>
              <Textarea
                rows={4}
                value={(form.guidelines.en ?? []).join("\n")}
                onChange={(e) =>
                  setForm({
                    ...form,
                    guidelines: { ...form.guidelines, en: e.target.value.split("\n").filter(Boolean) },
                  })
                }
              />
            </Field>
          </CardContent>
        </Card>

        <EngagementSettingsCard
          form={form}
          errors={engagementErrors}
          onChange={(patch) => setForm({ ...form, ...patch })}
        />

        <div className="flex justify-end">
          <Button type="submit" disabled={updateMutation.isPending}>
            {updateMutation.isPending ? t("common.saving") : t("common.save")}
          </Button>
        </div>
      </form>

      <DailyVerseChurchOptOutCard />
    </div>
  );
}

