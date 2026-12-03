"use client";

import AuthLayout from "@/components/auth/layout";
import { z } from "zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { ShieldCheck, Loader2, Mail, ArrowLeft, RotateCw } from "lucide-react";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import Link from "next/link";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

function ValidateCodeContent() {
  const { t, locale } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [countdown, setCountdown] = useState(60);

  const searchParams = useSearchParams();
  const router = useRouter();
  const email = searchParams.get("email") || "";

  useEffect(() => {
    if (!email) {
      router.replace(`/${locale}/forgot-password`);
    }
  }, [email, locale, router]);

  // Countdown timer effect
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const FormSchema = useMemo(
    () =>
      z.object({
        code: z.string().length(6, t("validate_code.code_required")),
      }),
    [t],
  );

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: { code: "" },
  });

  const codeValue = useWatch({ control: form.control, name: "code" });

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/validate-code", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, token: data.code }),
      });

      const result = await response.json();

      if (response.ok) {
        router.push(
          `/${locale}/reset-password?email=${encodeURIComponent(email)}&token=${encodeURIComponent(data.code)}`,
        );
      } else {
        toast.error(
          result.email ||
            result.message ||
            t("validate_code.error_invalid_code"),
          {
            description: t("validate_code.error_invalid_code"),
            position: "top-right",
          },
        );
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error(t("forgot_password.error_connection"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (countdown > 0 || isResending) return;
    setIsResending(true);
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        toast.success(t("forgot_password.success_message"));
        setCountdown(60);
      } else {
        const result = await response.json();
        toast.error(result.message || t("forgot_password.error_sending"));
      }
    } catch {
      toast.error(t("forgot_password.error_connection"));
    } finally {
      setIsResending(false);
    }
  };

  if (!email) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20">
          <ShieldCheck className="h-6 w-6" />
        </div>
      </div>

      {/* Targeted email badge */}
      <div className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-muted/40 p-3 text-xs text-muted-foreground">
        <Mail className="h-4 w-4 shrink-0 text-primary" />
        <span>
          {t("validate_code.sent_to")}{" "}
          <strong className="font-semibold text-foreground">{email}</strong>
        </span>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FieldGroup className="space-y-6">
          <Controller
            control={form.control}
            name="code"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="space-y-3">
                <FieldLabel
                  htmlFor={field.name}
                  className="text-center block text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                >
                  {t("validate_code.code_label")}
                </FieldLabel>
                <div className="flex justify-center py-2">
                  <InputOTP
                    id={field.name}
                    maxLength={6}
                    value={field.value}
                    onChange={field.onChange}
                    aria-invalid={fieldState.invalid}
                    containerClassName="gap-2"
                  >
                    <InputOTPGroup className="gap-2">
                      <InputOTPSlot
                        index={0}
                        className="h-12 w-11 text-lg font-bold rounded-lg border shadow-xs"
                      />
                      <InputOTPSlot
                        index={1}
                        className="h-12 w-11 text-lg font-bold rounded-lg border shadow-xs"
                      />
                      <InputOTPSlot
                        index={2}
                        className="h-12 w-11 text-lg font-bold rounded-lg border shadow-xs"
                      />
                      <InputOTPSlot
                        index={3}
                        className="h-12 w-11 text-lg font-bold rounded-lg border shadow-xs"
                      />
                      <InputOTPSlot
                        index={4}
                        className="h-12 w-11 text-lg font-bold rounded-lg border shadow-xs"
                      />
                      <InputOTPSlot
                        index={5}
                        className="h-12 w-11 text-lg font-bold rounded-lg border shadow-xs"
                      />
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                {fieldState.invalid && (
                  <FieldError
                    errors={[fieldState.error]}
                    className="text-center text-xs"
                  />
                )}
              </Field>
            )}
          />
        </FieldGroup>

        <Button
          className="h-11 w-full text-sm font-semibold shadow-md transition-all hover:opacity-95"
          type="submit"
          disabled={isLoading || codeValue?.length !== 6}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t("validate_code.validating")}
            </>
          ) : (
            <span className="inline-flex items-center gap-2">
              {t("validate_code.submit_button")}
              <ShieldCheck className="h-4 w-4" />
            </span>
          )}
        </Button>

        <div className="flex flex-col items-center justify-center gap-2 pt-2 text-center">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-auto p-0 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
            onClick={handleResendCode}
            disabled={countdown > 0 || isResending}
          >
            {isResending ? (
              <span className="inline-flex items-center gap-1.5">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {t("forgot_password.sending")}
              </span>
            ) : countdown > 0 ? (
              <span className="inline-flex items-center gap-1.5">
                <RotateCw className="h-3.5 w-3.5 text-muted-foreground" />
                {t("validate_code.resend_in")} {countdown}s
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <RotateCw className="h-3.5 w-3.5" />
                {t("validate_code.resend_code")}
              </span>
            )}
          </Button>

          <Link
            href={`/${locale}/forgot-password`}
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors pt-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t("validate_code.back_to_forgot")}
          </Link>
        </div>
      </form>
    </div>
  );
}

export default function ValidateCodePage() {
  return (
    <AuthLayout
      title="validate_code.title"
      description="validate_code.description"
    >
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <ValidateCodeContent />
      </Suspense>
    </AuthLayout>
  );
}
