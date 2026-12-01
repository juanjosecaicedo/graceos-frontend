"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Building2, Calendar, CheckCircle2, User, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { dailyVersePublicLinksApi } from "../api-client/public-links";
import type { PublicRespondData } from "../types";

export function PublicRespondContent({ token }: { token: string }) {
  const { t, locale } = useTranslation();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PublicRespondData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rejectMode, setRejectMode] = useState(false);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [rejectedDone, setRejectedDone] = useState(false);

  useEffect(() => {
    let active = true;
    dailyVersePublicLinksApi
      .getRespond(token)
      .then((res) => {
        if (active) {
          setData(res.data);
          if (res.data.already_accepted && res.data.content_token) {
            router.replace(`/${locale}/daily-verse/content/${res.data.content_token}`);
          }
        }
      })
      .catch((err: Error) => {
        if (active) setErrorMsg(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, locale, router]);

  const handleDecision = async (decision: "accept" | "reject") => {
    setSubmitting(true);
    try {
      const res = await dailyVersePublicLinksApi.submitRespond(token, {
        decision,
        reason: decision === "reject" ? reason.trim() || undefined : undefined,
      });

      if (decision === "accept" && res.data.content_token) {
        router.replace(`/${locale}/daily-verse/content/${res.data.content_token}`);
        return;
      }
      setRejectedDone(true);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <p className="text-muted-foreground">{t("common.loading")}</p>
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-muted/20">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center space-y-2">
            <AlertCircle className="size-10 text-destructive mx-auto" />
            <CardTitle>{t("daily_verse.public.link_unavailable_title")}</CardTitle>
            <CardDescription>{errorMsg || t("daily_verse.public.link_unavailable_desc")}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (rejectedDone) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-muted/20">
        <Card className="max-w-md w-full text-center">
          <CardHeader className="space-y-3">
            <CheckCircle2 className="size-12 text-primary mx-auto" />
            <CardTitle>{t("daily_verse.public.rejected_done_title")}</CardTitle>
            <CardDescription>{t("daily_verse.public.rejected_done_desc")}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (data.already_accepted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-muted/20">
        <Card className="max-w-md w-full text-center">
          <CardHeader className="space-y-3">
            <CheckCircle2 className="size-12 text-primary mx-auto" />
            <CardTitle>{t("daily_verse.public.already_accepted_title")}</CardTitle>
            <CardDescription>{t("daily_verse.public.already_accepted_desc")}</CardDescription>
          </CardHeader>
          {data.content_token && (
            <CardContent>
              <Button
                className="w-full"
                onClick={() => router.replace(`/${locale}/daily-verse/content/${data.content_token}`)}
              >
                {t("daily_verse.public.go_to_content")}
              </Button>
            </CardContent>
          )}
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-linear-to-br from-primary/5 via-background to-secondary/5">
      <Card className="max-w-lg w-full shadow-xl">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-2xl">{t("daily_verse.public.respond_title")}</CardTitle>
          <CardDescription>{t("daily_verse.public.respond_subtitle")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-xl border bg-muted/30 p-4 space-y-2.5 text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="size-4 text-primary" />
              <span className="font-medium">{t("daily_verse.table.date")}:</span>
              <span>{data.assigned_date}</span>
            </div>
            {data.church_name && (
              <div className="flex items-center gap-2">
                <Building2 className="size-4 text-primary" />
                <span className="font-medium">{t("daily_verse.table.church")}:</span>
                <span>{data.church_name}</span>
              </div>
            )}
            {data.assigned_by_name && (
              <div className="flex items-center gap-2">
                <User className="size-4 text-primary" />
                <span className="font-medium">{t("daily_verse.public.assigned_by")}:</span>
                <span>{data.assigned_by_name}</span>
              </div>
            )}
          </div>

          {rejectMode ? (
            <div className="space-y-3">
              <label className="text-sm font-medium block">
                {t("daily_verse.public.reject_reason_label")}
              </label>
              <Textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={t("daily_verse.public.reject_reason_placeholder")}
              />
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setRejectMode(false)}
                  disabled={submitting}
                >
                  {t("common.cancel")}
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={submitting}
                  onClick={() => handleDecision("reject")}
                >
                  {t("daily_verse.public.confirm_reject")}
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={submitting}
                onClick={() => setRejectMode(true)}
              >
                <XCircle className="size-4 mr-2 text-destructive" />
                {t("daily_verse.public.reject_btn")}
              </Button>
              <Button
                type="button"
                size="lg"
                disabled={submitting}
                onClick={() => handleDecision("accept")}
              >
                <CheckCircle2 className="size-4 mr-2" />
                {t("daily_verse.public.accept_btn")}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

