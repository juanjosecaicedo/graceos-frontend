"use client";

import { BellRing, Globe, Mail, Receipt } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import GeneralFinancialForm from "@/modules/churches/components/forms/GeneralFinancialForm";
import MessagingSettingsForm from "@/modules/churches/components/forms/MessagingSettingsForm";
import EmailTemplatesForm, { type Template } from "@/modules/churches/components/forms/EmailTemplatesForm";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  templates: Template[];
  isLoadingTemplates?: boolean;
}

export function ChurchConfigTabs({ templates, isLoadingTemplates }: Props) {
  const { t } = useTranslation();

  return (
    <Tabs defaultValue="general" className="w-full space-y-6">
      <TabsList variant="line" className="w-full justify-start border-b border-border p-0 h-auto gap-2 overflow-x-auto flex-nowrap scrollbar-none">
        <TabsTrigger value="general" className="gap-2 px-4 py-2.5 text-sm data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none">
          <Globe className="size-4 text-muted-foreground group-data-[state=active]/tabs-trigger:text-primary" />
          {t("churches.config.tabs.general")}
        </TabsTrigger>
        <TabsTrigger value="billing" className="gap-2 px-4 py-2.5 text-sm data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none">
          <Receipt className="size-4 text-muted-foreground group-data-[state=active]/tabs-trigger:text-primary" />
          {t("churches.config.tabs.billing")}
        </TabsTrigger>
        <TabsTrigger value="messaging" className="gap-2 px-4 py-2.5 text-sm data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none">
          <BellRing className="size-4 text-muted-foreground group-data-[state=active]/tabs-trigger:text-primary" />
          {t("churches.config.tabs.messaging")}
        </TabsTrigger>
        <TabsTrigger value="emails" className="gap-2 px-4 py-2.5 text-sm data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none">
          <Mail className="size-4 text-muted-foreground group-data-[state=active]/tabs-trigger:text-primary" />
          {t("churches.config.tabs.emails")}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="general" className="focus-visible:outline-none">
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold">{t("churches.config.general_title")}</CardTitle>
            <CardDescription className="text-xs">{t("churches.config.general_desc")}</CardDescription>
          </CardHeader>
          <CardContent><GeneralFinancialForm section="general" /></CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="billing" className="focus-visible:outline-none">
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold">{t("churches.config.billing_title")}</CardTitle>
            <CardDescription className="text-xs">{t("churches.config.billing_desc")}</CardDescription>
          </CardHeader>
          <CardContent><GeneralFinancialForm section="billing" /></CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="messaging" className="focus-visible:outline-none">
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold">{t("churches.config.messaging_title")}</CardTitle>
            <CardDescription className="text-xs">{t("churches.config.messaging_desc")}</CardDescription>
          </CardHeader>
          <CardContent><MessagingSettingsForm /></CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="emails" className="focus-visible:outline-none">
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold">{t("churches.config.emails_title")}</CardTitle>
            <CardDescription className="text-xs">{t("churches.config.emails_desc")}</CardDescription>
          </CardHeader>
          <CardContent><EmailTemplatesForm templates={templates} isLoading={isLoadingTemplates} /></CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
