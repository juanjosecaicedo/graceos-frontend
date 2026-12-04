import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "@/context/i18n-context";
import { AiSettings, UpdateAiSettingsData } from "../types";
import { AiSettingsFormValues, createAiSettingsSchema } from "../validations";
import { useAiSettingsMutations } from "./useAiSettingsMutations";

function toFormValues(settings?: AiSettings): AiSettingsFormValues {
  return {
    ai_enabled: settings?.ai_enabled ?? false,
    ai_provider: settings?.ai_provider ?? "anthropic",
    ai_model: settings?.ai_model ?? "",
    api_key: "",
    remove_api_key: false,
    has_stored_key: settings?.has_api_key ?? false,
    ai_daily_challenge_enabled: settings?.ai_daily_challenge_enabled ?? true,
    ai_daily_challenge_instructions: settings?.ai_daily_challenge_instructions ?? "",
  };
}

/** The key is write-only: it is sent only when typed, and the field is cleared after saving. */
function toPayload(values: AiSettingsFormValues): UpdateAiSettingsData {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { api_key, remove_api_key, has_stored_key, ...rest } = values;
  return {
    ...rest,
    ...(api_key ? { api_key } : {}),
    ...(remove_api_key && !api_key ? { remove_api_key: true } : {}),
  };
}

export function useAiSettingsForm(settings?: AiSettings) {
  const { t } = useTranslation();
  const { save, test } = useAiSettingsMutations();

  const form = useForm<AiSettingsFormValues>({
    resolver: zodResolver(createAiSettingsSchema(t)),
    defaultValues: toFormValues(settings),
  });

  useEffect(() => {
    if (settings) form.reset(toFormValues(settings));
  }, [settings, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    await save.mutateAsync(toPayload(values));
  });

  return { form, onSubmit, isSaving: save.isPending, test };
}
