"use client";

import { PlugZapIcon, SparklesIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";
import { SettingsPanelLoading } from "@/modules/settings/components/settings-panel-loading";
import { useAiSettings } from "../../hooks/useAiQueries";
import { useAiSettingsForm } from "../../hooks/useAiSettingsForm";
import { AiConnectionFields } from "./ai-connection-fields";
import { AiModuleFields } from "./ai-module-fields";

/** Settings > AI: provider, model, API key and which modules may use AI. */
export function AiSettingsTab() {
  const { t } = useTranslation();
  const { data: settings, isLoading } = useAiSettings();
  const { form, onSubmit, isSaving, test } = useAiSettingsForm(settings);

  if (isLoading || !settings) return <SettingsPanelLoading />;

  return (
    <form onSubmit={onSubmit}>
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <SparklesIcon className="size-5 text-primary" aria-hidden="true" />
            <CardTitle>{t("ai.settings.title")}</CardTitle>
            <Badge variant={settings.is_ready ? "default" : "outline"} className="ml-auto">
              {t(settings.is_ready ? "ai.settings.status_ready" : "ai.settings.status_off")}
            </Badge>
          </div>
          <CardDescription>{t("ai.settings.description")}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <AiConnectionFields
            form={form}
            providers={settings.providers}
            hasStoredKey={settings.has_api_key}
            keyHint={settings.api_key_hint}
          />
          <Separator />
          <AiModuleFields form={form} />
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={!settings.is_ready || test.isPending || form.formState.isDirty}
              title={form.formState.isDirty ? t("ai.settings.test_save_first") : undefined}
              onClick={() => test.mutate()}
            >
              {test.isPending ? <Spinner data-icon="inline-start" /> : <PlugZapIcon data-icon="inline-start" />}
              {t("ai.settings.test")}
            </Button>
            <Button type="submit" disabled={isSaving || !form.formState.isDirty}>
              {isSaving ? t("common.saving") : t("common.save_changes")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
