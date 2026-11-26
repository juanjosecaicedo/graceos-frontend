"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/context/i18n-context";

/** The server accepts one code request per minute for a document. */
const RESEND_WAIT_SECONDS = 60;

interface Props {
  isLoading: boolean;
  onSubmit: (code: string) => void;
  onResend: () => void;
  onChangeDocument: () => void;
}

export function PublicMemberCodeForm({ isLoading, onSubmit, onResend, onChangeDocument }: Props) {
  const { t } = useTranslation();
  const [code, setCode] = useState("");
  const [wait, setWait] = useState(RESEND_WAIT_SECONDS);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (code.length === 6) onSubmit(code);
      }}
      className="space-y-4"
    >
      <p className="text-sm text-muted-foreground">{t("appointments.lookup.code_sent")}</p>
      <div className="space-y-2">
        <Label htmlFor="member_code" className="text-sm font-semibold text-foreground">
          {t("appointments.lookup.code_label")}
        </Label>
        <Input
          id="member_code" inputMode="numeric" autoComplete="one-time-code" placeholder="000000" maxLength={6}
          value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          className="h-12 text-center text-xl tracking-[0.5em]" disabled={isLoading} autoFocus
        />
      </div>
      <Button type="submit" className="w-full h-12 text-base font-semibold" disabled={isLoading || code.length !== 6}>
        {t(isLoading ? "appointments.lookup.verifying" : "appointments.lookup.verify_code")}
      </Button>
      <div className="flex justify-between">
        <Button type="button" variant="link" size="sm" disabled={isLoading} onClick={onChangeDocument}>
          {t("appointments.lookup.change_document")}
        </Button>
        <Button
          type="button" variant="link" size="sm" disabled={isLoading || wait > 0}
          onClick={() => { setCode(""); setWait(RESEND_WAIT_SECONDS); onResend(); }}
        >
          {t("appointments.lookup.resend_code")}{wait > 0 ? ` (${wait} s)` : ""}
        </Button>
      </div>
    </form>
  );
}
