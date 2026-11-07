"use client";

import { useState, useRef, useEffect } from "react";
import { useEventRegistrationMutations } from "@/modules/events/hooks/useEventRegistrationMutations";
import { useTranslation } from "@/context/i18n-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { QrCode, Search } from "lucide-react";
import { playScannerSound } from "@/modules/events/utils/scanner-sound";
import { ScannedRegistrationCard, ScannedResult } from "@/modules/events/components/scanned-registration-card";

export function EventCheckInScanner() {
  const { t } = useTranslation();
  const { checkInRegistration } = useEventRegistrationMutations();
  const [code, setCode] = useState("");
  const [lastScanned, setLastScanned] = useState<ScannedResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) return;

    try {
      const response = await checkInRegistration.mutateAsync(cleanCode);
      const reg = response.data?.attributes;
      if (response.already_checked_in) {
        playScannerSound("warning");
        setLastScanned({ registration: reg, status: "already_checked_in", message: response.message || t("events.scanner.msg_already_checked_in") });
      } else if (reg && reg.balance_due > 0) {
        playScannerSound("warning");
        setLastScanned({ registration: reg, status: "payment_pending", message: t("events.scanner.msg_payment_pending", { amount: reg.balance_due.toLocaleString() }) });
      } else {
        playScannerSound("success");
        setLastScanned({ registration: reg, status: "success", message: response.message || t("events.scanner.msg_success") });
      }
      setCode("");
    } catch (err: unknown) {
      playScannerSound("error");
      setLastScanned({ status: "error", message: (err as { message?: string })?.message || t("events.scanner.msg_invalid_code") });
    } finally {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card className="border border-border/80 shadow-md">
        <CardHeader className="text-center pb-4">
          <div className="mx-auto p-3 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 w-max mb-2">
            <QrCode className="h-8 w-8" />
          </div>
          <CardTitle className="text-xl">{t("events.scanner.card_title")}</CardTitle>
          <CardDescription>{t("events.scanner.card_desc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleScanSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-5 w-5 text-muted-foreground" />
              <Input ref={inputRef} value={code} onChange={(e) => setCode(e.target.value)} placeholder={t("events.scanner.input_placeholder")} className="pl-11 h-12 text-lg font-mono tracking-wider uppercase" disabled={checkInRegistration.isPending} />
            </div>
            <Button type="submit" size="lg" className="h-12 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold" disabled={checkInRegistration.isPending || !code.trim()}>
              {checkInRegistration.isPending ? t("events.scanner.verifying") : t("events.scanner.process")}
            </Button>
          </form>
        </CardContent>
      </Card>
      {lastScanned && (
        <ScannedRegistrationCard result={lastScanned} onClear={() => { setLastScanned(null); inputRef.current?.focus(); }} />
      )}
    </div>
  );
}
