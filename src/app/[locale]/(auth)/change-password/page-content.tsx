"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";
import AuthLayout from "@/components/auth/layout";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Loader2, KeyRound, CheckCircle2, LogOut } from "lucide-react";
import { toast } from "sonner";
import PasswordField from "@/components/password-field";
import { useSession, signOut } from "next-auth/react";
import { useQueryClient } from "@tanstack/react-query";
import { authKeys } from "@/lib/cache/auth-keys";

export default function ChangePasswordPage() {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const { update } = useSession();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const FormSchema = useMemo(
    () =>
      z
        .object({
          currentPassword: z
            .string()
            .min(1, t("change_password.current_password_required")),
          newPassword: z.string().min(6, t("change_password.new_password_min")),
          confirmPassword: z
            .string()
            .min(1, t("change_password.confirm_password_required")),
        })
        .refine((data) => data.newPassword === data.confirmPassword, {
          message: t("change_password.passwords_dont_match"),
          path: ["confirmPassword"],
        }),
    [t],
  );

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_password: data.currentPassword,
          new_password: data.newPassword,
          new_password_confirmation: data.confirmPassword,
        }),
      });
      const result = await res.json();
      if (!res.ok) {
        let errorMsg =
          result?.message ||
          result?.error ||
          t("change_password.error_changing");

        if (result?.errors && typeof result.errors === "object") {
          const fieldEntries = Object.entries(result.errors) as [
            string,
            string[] | string,
          ][];
          const messages: string[] = [];
          for (const [field, errs] of fieldEntries) {
            const msg = Array.isArray(errs) ? errs.join(", ") : String(errs);
            messages.push(msg);
            if (field === "new_password") {
              form.setError("newPassword", { type: "server", message: msg });
            } else if (field === "current_password") {
              form.setError("currentPassword", {
                type: "server",
                message: msg,
              });
            } else if (field === "new_password_confirmation") {
              form.setError("confirmPassword", {
                type: "server",
                message: msg,
              });
            }
          }
          if (messages.length > 0) {
            errorMsg = result.message || messages.join(". ");
          }
        }

        toast.error(errorMsg, {
          position: "top-right",
        });
      } else {
        toast.success(t("change_password.success_message"), {
          position: "top-right",
        });
        form.reset();
        await update({ request_new_password: false });
        await queryClient.invalidateQueries({ queryKey: authKeys.me() });
        router.push(`/${locale}/dashboard`);
      }
    } catch {
      toast.error(t("forgot_password.error_connection"), {
        position: "top-right",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await signOut({ callbackUrl: `/${locale}/login` });
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <AuthLayout title="change_password.title">
      <div className="space-y-6">
        <div className="flex items-center justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20">
            <KeyRound className="h-6 w-6" />
          </div>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <PasswordField
            control={form.control}
            name="currentPassword"
            label={t("change_password.current_password_label")}
            placeholder={t("login.password_placeholder")}
            autoComplete="current-password"
          />
          <PasswordField
            control={form.control}
            name="newPassword"
            label={t("change_password.new_password_label")}
            placeholder={t("login.password_placeholder")}
            autoComplete="new-password"
          />
          <PasswordField
            control={form.control}
            name="confirmPassword"
            label={t("change_password.confirm_password_label")}
            placeholder={t("login.password_placeholder")}
            autoComplete="new-password"
          />

          <Button
            type="submit"
            className="h-11 w-full text-sm font-semibold shadow-md transition-all hover:opacity-95"
            disabled={isLoading || isLoggingOut}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("change_password.changing")}
              </>
            ) : (
              <span className="inline-flex items-center gap-2">
                {t("change_password.submit_button")}
                <CheckCircle2 className="h-4 w-4" />
              </span>
            )}
          </Button>

          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut || isLoading}
              className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              {isLoggingOut ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <LogOut className="h-3.5 w-3.5" />
              )}
              {t("auth.protected_route.back_to_login") || "Cerrar sesión"}
            </button>
          </div>
        </form>
      </div>
    </AuthLayout>
  );
}
