"use client";

import { FieldGroup } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { useSmtpFormState } from "./useSmtpFormState";
import { SmtpConnectionFields } from "./SmtpConnectionFields";
import { SmtpSenderFields } from "./SmtpSenderFields";

export default function SmtpForm() {
  const { form, onSubmit, loading, t } = useSmtpFormState();

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <FieldGroup className="space-y-4">
        <SmtpConnectionFields control={form.control} />
        <SmtpSenderFields control={form.control} />
      </FieldGroup>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? `${t("common.save")}...` : t("common.save")}
      </Button>
    </form>
  );
}
