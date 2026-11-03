"use client";

import { useTranslation } from "@/context/i18n-context";
import { loginSchema } from "@/lib/validations";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn, useSession } from "next-auth/react";
import { authApi } from "@/lib/api/auth";
import { authKeys } from "@/lib/cache/auth-keys";
import { saveTwoFactorChallenge } from "@/lib/two-factor-challenge-storage";
import { getDeviceName } from "@/lib/utils";
import AuthLayout from "@/components/auth/layout";
import { useAuth } from "@/context/auth-context";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import PasswordField from "@/components/password-field";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

function getValidRedirectUrl(
  callbackUrl: string | null,
  locale: string,
): string {
  if (!callbackUrl) {
    return `/${locale}/dashboard`;
  }

  try {
    if (typeof window !== "undefined") {
      const base = new URL(window.location.origin);
      const target = new URL(callbackUrl, base.origin);

      // Prevent open redirect to external origin
      if (target.origin !== base.origin) {
        return `/${locale}/dashboard`;
      }

      // Prevent protocol-relative URLs
      if (callbackUrl.startsWith("//")) {
        return `/${locale}/dashboard`;
      }

      const pathname = target.pathname;
      const cleanWithoutLocale =
        pathname.replace(new RegExp(`^/(?:es|en)(?:/|$)`), "/") || "/";
      const authRoutes = [
        "/",
        "/login",
        "/two-factor",
        "/forgot-password",
        "/validate-code",
        "/reset-password",
      ];
      if (authRoutes.includes(cleanWithoutLocale)) {
        return `/${locale}/dashboard`;
      }

      // Ensure locale prefix
      const hasLocalePrefix =
        pathname.startsWith("/es/") ||
        pathname === "/es" ||
        pathname.startsWith("/en/") ||
        pathname === "/en";

      const finalPath = hasLocalePrefix
        ? pathname
        : `/${locale}${pathname.startsWith("/") ? "" : "/"}${pathname}`;

      return `${finalPath}${target.search}${target.hash}`;
    }
  } catch {
    // Fallback if parsing fails
  }

  return `/${locale}/dashboard`;
}

function LoginContent() {
  const { locale, t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const { user, isLoading: isAuthLoading } = useAuth();
  const { status } = useSession();

  // Prevent authenticated users from staying on login page
  useEffect(() => {
    if (status === "authenticated" || (!isAuthLoading && user)) {
      if (user?.request_new_password) {
        router.replace(`/${locale}/change-password`);
      } else {
        const destination = getValidRedirectUrl(
          searchParams.get("callbackUrl"),
          locale,
        );
        router.replace(destination);
      }
    }
  }, [status, isAuthLoading, user, locale, router, searchParams]);

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: z.infer<typeof loginSchema>) => {
    setIsLoading(true);

    try {
      const destination = getValidRedirectUrl(
        searchParams.get("callbackUrl"),
        locale,
      );

      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        device_name: getDeviceName(),
        callbackUrl: destination,
        redirect: false,
      });

      if (!result?.ok || result.error) {
        if (result?.error?.startsWith("2FA_REQUIRED:")) {
          const challengeToken = result.error.slice("2FA_REQUIRED:".length);
          saveTwoFactorChallenge({
            challenge_token: challengeToken,
            email: data.email,
            callback_url: destination,
          });
          router.push(`/${locale}/two-factor`);
          return;
        }

        const errorMessage =
          result?.error && result.error !== "CredentialsSignin"
            ? result.error
            : t("login.invalid_credentials");

        form.setError("email", {});
        form.setError("password", {
          message: errorMessage,
        });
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

      router.replace(destination);
    } catch {
      toast.error(t("Oops!"), {
        description: t("login.connection_error"),
      });
    } finally {
      setIsLoading(false);
    }
  };

  // If already authenticated, show loader while redirecting
  if (status === "authenticated" || (!isAuthLoading && user)) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <form id="form-login" onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="form-login-email">
                  {t("login.email_label")}
                </FieldLabel>
                <Input
                  {...field}
                  id="form-login-email"
                  aria-invalid={fieldState.invalid}
                  placeholder={t("login.email_placeholder")}
                  autoComplete="on"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <PasswordField
            control={form.control}
            name="password"
            label={t("login.password_label")}
            placeholder="********"
          />
          <div className="flex justify-end pt-1">
            <Link
              href={`/${locale}/forgot-password`}
              className="text-xs font-medium text-primary hover:underline transition-colors"
            >
              {t("login.forgot_password")}
            </Link>
          </div>
        </FieldGroup>
      </form>
      <div></div>
      <Field orientation="horizontal" className="mt-4">
        <Button
          form="form-login"
          type="submit"
          variant="default"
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
      </Field>
    </>
  );
}

export default function LoginPage() {
  return (
    <AuthLayout title="login.title">
      <Suspense
        fallback={
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <LoginContent />
      </Suspense>
    </AuthLayout>
  );
}
