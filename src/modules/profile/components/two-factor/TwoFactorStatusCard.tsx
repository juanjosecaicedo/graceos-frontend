"use client";

import { CheckCircle2, RefreshCw, ShieldCheck, ShieldOff, Smartphone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  has2faEnabled: boolean;
  isPending: boolean;
  onStartSetup: () => void;
  onOpenRegenerate: () => void;
  onOpenDisable: () => void;
}

export function TwoFactorStatusCard({ has2faEnabled, isPending, onStartSetup, onOpenRegenerate, onOpenDisable }: Props) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              {t("two_factor.profile.title")}
              {has2faEnabled ? (
                <Badge variant="default" className="bg-emerald-600 hover:bg-emerald-600 text-white">
                  <CheckCircle2 className="mr-1 size-3" />
                  {t("two_factor.profile.status_enabled")}
                </Badge>
              ) : (
                <Badge variant="secondary">{t("two_factor.profile.status_disabled")}</Badge>
              )}
            </CardTitle>
            <CardDescription className="mt-1">{t("two_factor.profile.description")}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className={`flex size-10 shrink-0 items-center justify-center rounded-full ${has2faEnabled ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-muted text-muted-foreground"}`}>
              {has2faEnabled ? <ShieldCheck className="size-5" /> : <Smartphone className="size-4" />}
            </div>
            <div>
              <p className="text-sm font-medium">
                {has2faEnabled ? t("two_factor.profile.enabled_hint") : t("two_factor.profile.disabled_hint")}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {has2faEnabled ? (
              <>
                <Button type="button" variant="outline" size="sm" onClick={onOpenRegenerate}>
                  <RefreshCw className="mr-1.5 size-3.5" />
                  {t("two_factor.profile.regenerate_codes_button")}
                </Button>
                <Button type="button" variant="destructive" size="sm" onClick={onOpenDisable}>
                  <ShieldOff className="mr-1.5 size-3.5" />
                  {t("two_factor.profile.disable_button")}
                </Button>
              </>
            ) : (
              <Button type="button" size="sm" onClick={onStartSetup} disabled={isPending}>
                {isPending ? <Spinner className="mr-2 size-4" /> : <ShieldCheck className="mr-1.5 size-4" />}
                {t("two_factor.profile.enable_button")}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
