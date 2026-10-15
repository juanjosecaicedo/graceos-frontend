"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, AlertCircle, Mail, ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@/lib/validations";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import AuthLayout from "@/components/auth/layout";
import Link from "next/link";
import PasswordField from "@/components/forms/PasswordField";
import { useTranslation } from "@/context/i18n-context";
import { getDeviceName } from "@/lib/utils";
import { authApi } from "@/lib/api/auth";
import { authKeys } from "@/lib/cache/auth-keys";

export default function LoginPage() {
  const { locale, t } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: z.infer<typeof loginSchema>) => {
    setIsLoading(true);
    setError("");
    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        device_name: getDeviceName(),
        redirect: false,
      });

      if (!result?.ok || result.error) {
        setError(t("login.invalid_credentials"));
        return;
      }

      // Warm up the cache before navigating so ProtectedRoute finds the user immediately
      try {
        const meData = await authApi.me();
        queryClient.setQueryData(authKeys.me(), meData);
        if (meData?.user?.request_new_password) {
          router.replace(`/${locale}/change-password`);
          return;
        }
      } catch {
        // If /me fails here, invalidate so the dashboard fetches fresh on mount
        await queryClient.invalidateQueries({ queryKey: authKeys.me() });
      }

      router.replace(`/${locale}/dashboard`);
    } catch {
      setError(t("login.connection_error"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="login.title">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium">
                  {t("login.email_label")}
                </FormLabel>
                <FormControl>
                  <div className="relative flex items-center">
                    <Mail className="pointer-events-none absolute left-3 z-10 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder={t("login.email_placeholder")}
                      autoComplete="email"
                      className="h-11 pl-9 transition-all duration-200"
                      {...field}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="space-y-1.5">
            <PasswordField
              control={form.control}
              name="password"
              label={t("login.password_label")}
              placeholder={t("login.password_placeholder")}
              autoComplete="current-password"
            />
            <div className="flex justify-end pt-1">
              <Link
                href={`/${locale}/forgot-password`}
                className="text-xs font-medium text-primary hover:underline transition-colors"
              >
                {t("login.forgot_password")}
              </Link>
            </div>
          </div>

          {error && (
            <Alert
              variant="destructive"
              role="alert"
              aria-live="polite"
              className="py-3 text-xs"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <AlertDescription className="text-xs font-medium leading-normal">
                {error}
              </AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            className="h-11 w-full text-sm font-semibold shadow-md transition-all hover:opacity-95"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("login.signin_loading")}
              </>
            ) : (
              <span className="inline-flex items-center gap-2">
                {t("login.submit_button")}
                <ArrowRight className="h-4 w-4" />
              </span>
            )}
          </Button>
        </form>
      </Form>
    </AuthLayout>
  );
}
