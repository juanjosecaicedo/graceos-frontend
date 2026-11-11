"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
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
import {
  useDailyVerseSettings,
  useUpdateDailyVerseSettings,
} from "../hooks/useDailyVerseSettings";
import type {
  DailyVerseContrastEnforcement,
  DailyVerseFallbackStrategy,
  DailyVerseSettings,
} from "../types";
import { DailyVerseChurchOptOutCard } from "./DailyVerseChurchOptOutCard";

export function DailyVerseSettingsContent() {
  const { t } = useTranslation();
  const { data, isLoading } = useDailyVerseSettings();
  const updateMutation = useUpdateDailyVerseSettings();
  const [draft, setDraft] = useState<DailyVerseSettings | null>(null);
  const form = draft ?? data?.data ?? null;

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
              <Input
                value={form.timezone}
                onChange={(e) => setForm({ ...form, timezone: e.target.value })}
              />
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
              <Input
                value={form.alert_role_names.join(", ")}
                onChange={(e) =>
                  setForm({
                    ...form,
                    alert_role_names: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                  })
                }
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

