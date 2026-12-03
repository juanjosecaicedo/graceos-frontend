import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "@/lib/toast";
import { useCommunicationTemplates } from "@/modules/communication-templates/hooks/useCommunicationTemplatesQueries";
import type { Filters as TemplateFilters } from "@/modules/communication-templates/types";
import { useSaveChurchMetasMutation } from "@/modules/churches/hooks/useChurchConfigMutations";
import { useChurchMetas } from "@/modules/churches/hooks/useChurchesQueries";
import { getChurchConfigSchema, type ChurchConfigFormValues } from "@/modules/churches/validations/churcheValidation";
import { useTranslation } from "@/context/i18n-context";

export function useChurchConfigState(churchId: string | number) {
  const router = useRouter();
  const { t } = useTranslation();
  const filtersData: TemplateFilters = useMemo(() => ({ search: "", page: 1, perPage: 100, church_id: Number(churchId) }), [churchId]);
  const { data: templateData, isLoading: isLoadingTemplates } = useCommunicationTemplates(filtersData);

  const templates = useMemo(() => (templateData?.data || []).map((item) => ({
    id: item.id, name: item.attributes.name, key: item.attributes.key,
  })), [templateData]);

  const { data: metasData, isLoading: metasLoading } = useChurchMetas(churchId);

  const defaultValues: ChurchConfigFormValues = useMemo(() => {
    const metas = metasData?.metas ?? {};
    const getStr = (k: string): string => (metas[k] as string) ?? "";
    const getBool = (k: string): boolean => metas[k] === "true" || metas[k] === "1";

    return {
      general: {
        website_url: getStr("website_url"), facebook_url: getStr("facebook_url"),
        instagram_url: getStr("instagram_url"), tiktok_url: getStr("tiktok_url"),
        youtube_url: getStr("youtube_url"), phone: getStr("phone"),
        currency: getStr("currency") || "COP", cost_center: getStr("cost_center"),
        income_document: getStr("income_document"),
        enable_external_events_visibility: getBool("enable_external_events_visibility"),
      },
      messaging: {
        enable_birthday_messages: getBool("enable_birthday_messages"),
        enable_service_reminders: getBool("enable_service_reminders"),
        enable_public_registration_members: getBool("enable_public_registration_members"),
        enable_welcome_message_new_members: getBool("enable_welcome_message_new_members"),
        enable_event_notifications: getBool("enable_event_notifications"),
        enable_news_notifications: getBool("enable_news_notifications"),
      },
      emails: {
        birthday_mail_template: getStr("birthday_mail_template"),
        service_reminders_mail_template: getStr("service_reminders_mail_template"),
        welcome_new_members_mail_template: getStr("welcome_new_members_mail_template"),
        new_event_mail_template: getStr("new_event_mail_template"),
        update_event_mail_template: getStr("update_event_mail_template"),
        cancelled_event_mail_template: getStr("cancelled_event_mail_template"),
        reminder_event_mail_template: getStr("reminder_event_mail_template"),
        news_mail_template: getStr("news_mail_template"),
      },
    };
  }, [metasData]);

  const form = useForm<ChurchConfigFormValues>({ resolver: zodResolver(getChurchConfigSchema(t)), defaultValues, mode: "onChange" });

  useEffect(() => {
    form.reset(defaultValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [churchId, metasData]);

  const { mutateAsync: saveMetas, isPending } = useSaveChurchMetasMutation();

  const onSubmit = async (values: ChurchConfigFormValues) => {
    const metas: Record<string, string> = {};
    const pushEntries = (obj: Record<string, unknown>) => {
      Object.entries(obj).forEach(([name, value]) => {
        if (value === undefined) return;
        metas[name] = value === null ? "" : typeof value === "boolean" ? (value ? "1" : "0") : String(value);
      });
    };
    pushEntries(values.general);
    pushEntries(values.messaging);
    pushEntries(values.emails);
    try {
      await saveMetas({ churchId, metas });
      router.push(`/churches/${churchId}`);
      router.refresh();
    } catch (error) {
      toast.error(t("churches.config.save_error"), { description: error instanceof Error ? error.message : undefined });
    }
  };

  return { form, onSubmit: form.handleSubmit(onSubmit), isPending, metasLoading, templates, isLoadingTemplates, t };
}
