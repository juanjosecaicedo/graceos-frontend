import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "@/context/i18n-context";
import { smtpTestSchema, type SmtpTestFormData } from "../../validations";

export function useTestSmtp() {
  const { t } = useTranslation();
  const [sending, setSending] = useState(false);
  const [response, setResponse] = useState<string | null>(null);

  const form = useForm<SmtpTestFormData>({
    resolver: zodResolver(smtpTestSchema(t)),
    defaultValues: { to: "", subject: "", message: "" },
  });

  const onSubmit = async (data: SmtpTestFormData) => {
    setSending(true);
    setResponse(null);
    try {
      const res = await fetch("/api/test-smtp", {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
      const result = await res.json();
      setResponse(result.message || t("settings.smtp.test_success"));
    } catch {
      setResponse(t("settings.smtp.test_error"));
    } finally {
      setSending(false);
    }
  };

  return { form, onSubmit: form.handleSubmit(onSubmit), sending, response, t };
}
