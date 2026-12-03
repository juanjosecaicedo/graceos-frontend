import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "@/lib/toast";
import { SettingApi } from "@/lib/setting-api";
import { useTranslation } from "@/context/i18n-context";
import { getSmtpSchema, SMTP_DEFAULT_VALUES, SMTP_SETTINGS_KEYS, type SmtpFormValues } from "../../validations";

export function useSmtpFormState() {
  const { t } = useTranslation();

  const form = useForm<SmtpFormValues>({
    resolver: zodResolver(getSmtpSchema(t)),
    defaultValues: SMTP_DEFAULT_VALUES,
  });

  const onSubmit = async (data: SmtpFormValues) => {
    try {
      const result = await SettingApi.setMultiple(data);
      if (result.success) {
        toast.success(t("settings.messages.save_success"), { description: t("settings.messages.smtp_save_success") });
      } else {
        throw new Error("Failed to save");
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("settings.messages.save_error"));
    }
  };

  useEffect(() => {
    SettingApi.getMultiple(SMTP_SETTINGS_KEYS).then((smtpConfig) => {
      form.reset(smtpConfig.data);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { form, onSubmit: form.handleSubmit(onSubmit), loading: form.formState.isSubmitting, t };
}
