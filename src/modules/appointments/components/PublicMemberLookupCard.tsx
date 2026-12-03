"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { MemberLookupData } from "@/modules/members/api-client/members";
import { memberAuthApi } from "@/modules/members/api-client/member-auth";
import { PublicMemberCodeForm } from "./public-member-code-form";
import { useTranslation } from "@/context/i18n-context";
import { Search, UserCheck, AlertCircle, ArrowRight } from "lucide-react";
import { toast } from "@/lib/toast";
import { PublicMemberLookupFooter } from "./public-member-lookup-footer";

interface Props {
  onSuccess: (member: MemberLookupData) => void;
}

export function PublicMemberLookupCard({ onSuccess }: Props) {
  const { t } = useTranslation();
  const [documentNumber, setDocumentNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [challengeId, setChallengeId] = useState<string | null>(null);

  const attempt = async (step: () => Promise<void>) => {
    setIsLoading(true); setErrorMsg(null);
    try {
      await step();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Error");
    } finally {
      setIsLoading(false);
    }
  };

  const requestCode = () => attempt(async () => {
    const response = await memberAuthApi.requestCode(documentNumber.trim());
    setChallengeId(response.data.challenge_id);
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!documentNumber.trim()) { setErrorMsg(t("appointments.lookup.enter_document")); return; }
    requestCode();
  };

  const verifyCode = (code: string) => attempt(async () => {
    const { data: member } = await memberAuthApi.verifyCode(challengeId!, code);
    const name = member.full_name || member.first_name;
    toast.success(t("appointments.lookup.welcome_toast").replace("{name}", name));
    onSuccess(member);
  });

  const errorAlert = errorMsg && (
    <Alert variant="destructive" className="animate-in fade-in slide-in-from-top-2 duration-300">
      <AlertCircle className="h-4 w-4" /><AlertTitle>{t("appointments.lookup.error_title")}</AlertTitle>
      <AlertDescription className="text-sm leading-relaxed mt-1">{errorMsg}</AlertDescription>
    </Alert>
  );

  return (
    <Card className="w-full max-w-lg mx-auto border-none shadow-2xl bg-background/95 backdrop-blur-md overflow-hidden">
      <div className="h-2 bg-gradient-to-r from-primary via-primary/80 to-secondary" />
      <CardHeader className="text-center space-y-3 pt-8 pb-6 px-6">
        <div className="mx-auto bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center text-primary shadow-inner">
          <UserCheck className="h-8 w-8" />
        </div>
        <div>
          <CardTitle className="text-2xl font-bold tracking-tight sm:text-3xl text-foreground">{t("appointments.lookup.title")}</CardTitle>
          <CardDescription className="text-base mt-2 text-muted-foreground">{t("appointments.lookup.description")}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="px-6 py-4">
        {challengeId ? (
          <div className="space-y-4">
            {errorAlert}
            <PublicMemberCodeForm
              isLoading={isLoading} onSubmit={verifyCode} onResend={requestCode}
              onChangeDocument={() => { setChallengeId(null); setErrorMsg(null); }}
            />
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="document_number" className="text-sm font-semibold text-foreground">{t("appointments.lookup.document_label")}</Label>
            <div className="relative">
              <Search className="absolute left-3.5 top-3 h-5 w-5 text-muted-foreground" />
              <Input
                id="document_number" type="text" placeholder={t("appointments.lookup.document_placeholder")}
                value={documentNumber} onChange={(e) => { setDocumentNumber(e.target.value); if (errorMsg) setErrorMsg(null); }}
                className="pl-11 h-12 text-base font-medium transition-all duration-200" disabled={isLoading} autoFocus
              />
            </div>
          </div>
          {errorAlert}
          <Button type="submit" className="w-full h-12 text-base font-semibold" disabled={isLoading || !documentNumber.trim()}>
            {isLoading ? <span>{t("appointments.lookup.verifying")}</span> : (
              <span className="flex items-center justify-center gap-2">{t("appointments.lookup.submit")}<ArrowRight className="h-5 w-5" /></span>
            )}
          </Button>
        </form>
        )}
      </CardContent>
      <PublicMemberLookupFooter t={t} />
    </Card>
  );
}
