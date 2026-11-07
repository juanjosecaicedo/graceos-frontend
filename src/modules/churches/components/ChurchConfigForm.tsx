"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCommunicationTemplates } from "@/modules/communication-templates/hooks/useCommunicationTemplatesQueries";
import { Filters as TemplateFilters } from "@/modules/communication-templates/types";
import { useSaveChurchMetasMutation } from "@/modules/churches/hooks/useChurchConfigMutations";
import { useChurchMetas } from "@/modules/churches/hooks/useChurchesQueries";
import {
  getChurchConfigSchema,
  type ChurchConfigFormValues,
} from "@/modules/churches/validations/churcheValidation";
import GeneralFinancialForm from "@/modules/churches/components/forms/GeneralFinancialForm";
import MessagingSettingsForm from "@/modules/churches/components/forms/MessagingSettingsForm";
import EmailTemplatesForm from "@/modules/churches/components/forms/EmailTemplatesForm";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "sonner";
import {
  Globe,
  Receipt,
  BellRing,
  Mail,
  Save,
  ArrowLeft,
  Loader2,
  Settings2,
} from "lucide-react";

interface ChurchConfigFormProps {
  churchId: string | number;
}

export function ChurchConfigForm({ churchId }: ChurchConfigFormProps) {
  const router = useRouter();
  const { t } = useTranslation();

  const filtersData: TemplateFilters = useMemo(
    () => ({
      search: "",
      page: 1,
      perPage: 100,
      church_id: Number(churchId),
    }),
    [churchId],
  );

  const { data: templateData, isLoading: isLoadingTemplates } =
    useCommunicationTemplates(filtersData);
  const templates = useMemo(
    () =>
      (templateData?.data || []).map((item) => ({
        id: item.id,
        name: item.attributes.name,
        key: item.attributes.key,
      })),
    [templateData],
  );

  const { data: metasData, isLoading: metasLoading } = useChurchMetas(churchId);

  const defaultValues: ChurchConfigFormValues = useMemo(() => {
    const metas = metasData?.metas ?? {};
    const getStr = (k: string): string => (metas[k] as string) ?? "";
    const getBool = (k: string): boolean =>
      metas[k] === "true" || metas[k] === "1";

    return {
      general: {
        website_url: getStr("website_url"),
        facebook_url: getStr("facebook_url"),
        instagram_url: getStr("instagram_url"),
        tiktok_url: getStr("tiktok_url"),
        youtube_url: getStr("youtube_url"),
        phone: getStr("phone"),
        currency: getStr("currency") || "COP",
        cost_center: getStr("cost_center"),
        income_document: getStr("income_document"),
        enable_external_events_visibility: getBool(
          "enable_external_events_visibility",
        ),
      },
      messaging: {
        enable_birthday_messages: getBool("enable_birthday_messages"),
        enable_service_reminders: getBool("enable_service_reminders"),
        enable_public_registration_members: getBool(
          "enable_public_registration_members",
        ),
        enable_welcome_message_new_members: getBool(
          "enable_welcome_message_new_members",
        ),
        enable_event_notifications: getBool("enable_event_notifications"),
        enable_news_notifications: getBool("enable_news_notifications"),
      },
      emails: {
        birthday_mail_template: getStr("birthday_mail_template"),
        service_reminders_mail_template: getStr(
          "service_reminders_mail_template",
        ),
        welcome_new_members_mail_template: getStr(
          "welcome_new_members_mail_template",
        ),
        new_event_mail_template: getStr("new_event_mail_template"),
        update_event_mail_template: getStr("update_event_mail_template"),
        cancelled_event_mail_template: getStr("cancelled_event_mail_template"),
        reminder_event_mail_template: getStr("reminder_event_mail_template"),
        news_mail_template: getStr("news_mail_template"),
      },
    };
  }, [metasData]);

  const form = useForm<ChurchConfigFormValues>({
    resolver: zodResolver(getChurchConfigSchema(t)),
    defaultValues,
    mode: "onChange",
  });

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
        metas[name] =
          value === null
            ? ""
            : typeof value === "boolean"
              ? value
                ? "1"
                : "0"
              : String(value);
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
      toast.error(t("churches.config.save_error"), {
        description: error instanceof Error ? error.message : undefined,
      });
    }
  };

  if (metasLoading) {
    return (
      <Card className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-7 w-64" />
          <Skeleton className="h-9 w-32" />
        </div>
        <Skeleton className="h-10 w-full rounded-lg" />
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      </Card>
    );
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Header Action Card */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-border bg-card p-5 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Settings2 className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground tracking-tight">
                {t("churches.config.title")}
              </h2>
              <p className="text-xs text-muted-foreground">
                {t("churches.config.description")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button type="button" variant="outline" size="sm" asChild>
              <Link href={`/churches/${churchId}`}>
                <ArrowLeft className="size-4 mr-1.5" />
                {t("churches.config.btn_cancel")}
              </Link>
            </Button>
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin mr-1.5" />
                  {t("churches.config.btn_saving")}
                </>
              ) : (
                <>
                  <Save className="size-4 mr-1.5" />
                  {t("churches.config.btn_save")}
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Tab Navigation System */}
        <Tabs defaultValue="general" className="w-full space-y-6">
          <TabsList
            variant="line"
            className="w-full justify-start border-b border-border p-0 h-auto gap-2 overflow-x-auto flex-nowrap scrollbar-none"
          >
            <TabsTrigger
              value="general"
              className="gap-2 px-4 py-2.5 text-sm data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
            >
              <Globe className="size-4 text-muted-foreground group-data-[state=active]/tabs-trigger:text-primary" />
              {t("churches.config.tabs.general")}
            </TabsTrigger>
            <TabsTrigger
              value="billing"
              className="gap-2 px-4 py-2.5 text-sm data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
            >
              <Receipt className="size-4 text-muted-foreground group-data-[state=active]/tabs-trigger:text-primary" />
              {t("churches.config.tabs.billing")}
            </TabsTrigger>
            <TabsTrigger
              value="messaging"
              className="gap-2 px-4 py-2.5 text-sm data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
            >
              <BellRing className="size-4 text-muted-foreground group-data-[state=active]/tabs-trigger:text-primary" />
              {t("churches.config.tabs.messaging")}
            </TabsTrigger>
            <TabsTrigger
              value="emails"
              className="gap-2 px-4 py-2.5 text-sm data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
            >
              <Mail className="size-4 text-muted-foreground group-data-[state=active]/tabs-trigger:text-primary" />
              {t("churches.config.tabs.emails")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="focus-visible:outline-none">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base font-semibold">
                  {t("churches.config.general_title")}
                </CardTitle>
                <CardDescription className="text-xs">
                  {t("churches.config.general_desc")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <GeneralFinancialForm section="general" />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="billing" className="focus-visible:outline-none">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base font-semibold">
                  {t("churches.config.billing_title")}
                </CardTitle>
                <CardDescription className="text-xs">
                  {t("churches.config.billing_desc")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <GeneralFinancialForm section="billing" />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="messaging" className="focus-visible:outline-none">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base font-semibold">
                  {t("churches.config.messaging_title")}
                </CardTitle>
                <CardDescription className="text-xs">
                  {t("churches.config.messaging_desc")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <MessagingSettingsForm />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="emails" className="focus-visible:outline-none">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base font-semibold">
                  {t("churches.config.emails_title")}
                </CardTitle>
                <CardDescription className="text-xs">
                  {t("churches.config.emails_desc")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <EmailTemplatesForm
                  templates={templates}
                  isLoading={isLoadingTemplates}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Bottom Action Footer */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="outline" asChild>
            <Link href={`/churches/${churchId}`}>
              {t("churches.config.btn_cancel")}
            </Link>
          </Button>
          <Button type="submit" disabled={isPending} className="min-w-[140px]">
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin mr-1.5" />
                {t("churches.config.btn_saving")}
              </>
            ) : (
              <>
                <Save className="size-4 mr-1.5" />
                {t("churches.config.btn_save")}
              </>
            )}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
