"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sliders, QrCode } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { useQrGeneratorState } from "../hooks/useQrGeneratorState";
import { QrTypeSelector } from "./qr-type-selector";
import { QrFormDispatcher } from "./qr-forms/qr-form-dispatcher";
import { QrBasicSettings } from "./qr-settings/qr-basic-settings";
import { QrDesignSettings } from "./qr-settings/qr-design-settings";
import { QrAdvancedSettings } from "./qr-settings/qr-advanced-settings";

type State = ReturnType<typeof useQrGeneratorState>;

export function QrConfigPanel(s: State) {
  const { t } = useTranslation();

  return (
    <Card className="lg:col-span-7 border-border/80 shadow-2xs">
      <CardHeader className="border-b border-border/40 pb-4">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Sliders className="size-4 text-primary" />
          <span>{t("qr-codes.config_title")}</span>
        </CardTitle>
        <CardDescription className="text-xs text-muted-foreground">
          {t("qr-codes.config_desc")}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6 flex flex-col gap-6">
        <QrTypeSelector qr_type={s.qr_type} on_select={s.set_qr_type} />
        <div className="p-4 rounded-xl bg-muted/20 border border-border/60">
          <QrFormDispatcher {...s} />
        </div>
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="basic">{t("qr-codes.tabs.basic")}</TabsTrigger>
            <TabsTrigger value="design">{t("qr-codes.tabs.design")}</TabsTrigger>
            <TabsTrigger value="advanced">{t("qr-codes.tabs.advanced")}</TabsTrigger>
          </TabsList>
          <TabsContent value="basic">
            <QrBasicSettings settings={s.qr_settings} onChange={s.set_qr_settings} />
          </TabsContent>
          <TabsContent value="design">
            <QrDesignSettings settings={s.qr_settings} onChange={s.set_qr_settings} />
          </TabsContent>
          <TabsContent value="advanced">
            <QrAdvancedSettings settings={s.qr_settings} onChange={s.set_qr_settings} />
          </TabsContent>
        </Tabs>
        <Button onClick={s.generateQrCode} className="w-full" size="lg">
          <QrCode data-icon="inline-start" />
          {t("qr-codes.preview.generate_btn")}
        </Button>
      </CardContent>
    </Card>
  );
}

