"use client";

import AuthLayout from "@/components/auth/layout";
import { CheckCheckIcon, SendIcon, ArrowLeft, Mail, KeyRound, Loader2 } from "lucide-react";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { Alert, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";

export default function ForgotPasswordPage() {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const FormSchema = useMemo(() => z.object({
    email: z.string().min(1, t("forgot_password.email_required")).email({ message: t("forgot_password.email_invalid") }),
  }), [t]);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok) {
        toast.custom(() => (
          <div className="p-1">
            <Alert className="border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400">
              <CheckCheckIcon className="h-4 w-4" />
              <AlertTitle className="text-xs font-semibold">{result.message || t("forgot_password.success_message")}</AlertTitle>
            </Alert>
          </div>
        ));
        form.reset();
        setTimeout(() => {
          router.push(`/${locale}/validate-code?email=${encodeURIComponent(data.email)}`);
        }, 1500);
      } else {
        toast.error("Error", {
          description: result.message || t("forgot_password.error_sending"),
          position: "top-right",
        });
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error", {
        description: t("forgot_password.error_connection"),
        position: "top-right",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="forgot_password.title" description="forgot_password.description">
      <div className="space-y-6">
        <div className="flex items-center justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20">
            <KeyRound className="h-6 w-6" />
          </div>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FieldGroup className="space-y-4">
            <Controller
              control={form.control}
              name="email"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name} className="text-sm font-medium">
                    {t("forgot_password.email_label")}
                  </FieldLabel>
                  <div className="relative flex items-center">
                    <Mail className="pointer-events-none absolute left-3 z-10 h-4 w-4 text-muted-foreground" />
                    <Input
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder={t("forgot_password.email_placeholder")}
                      autoComplete="email"
                      className="h-11 pl-9 transition-all duration-200"
                      {...field}
                    />
                  </div>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </FieldGroup>

          <Button className="h-11 w-full text-sm font-semibold shadow-md transition-all hover:opacity-95" type="submit" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("forgot_password.sending")}
              </>
            ) : (
              <span className="inline-flex items-center gap-2">
                {t("forgot_password.submit_button")}
                <SendIcon className="h-4 w-4" />
              </span>
            )}
          </Button>

          <div className="pt-2 text-center">
            <Link
              href={`/${locale}/login`}
              className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t("forgot_password.back_to_login")}
            </Link>
          </div>
        </form>
      </div>
    </AuthLayout>
  );
}