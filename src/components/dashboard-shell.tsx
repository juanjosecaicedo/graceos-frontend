"use client";

import * as React from "react";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { useRouter } from "next/navigation";
import RootLocaleLoading from "@/app/[locale]/loading";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const { locale } = useTranslation();
  const router = useRouter();

  React.useEffect(() => {
    if (!isLoading && !user) {
      const currentPath =
        typeof window !== "undefined"
          ? `${window.location.pathname}${window.location.search}`
          : "";
      const isAuthPage =
        currentPath.includes("/login") ||
        currentPath.includes("/forgot-password") ||
        currentPath.includes("/reset-password") ||
        currentPath.includes("/validate-code");

      const target =
        currentPath && !isAuthPage
          ? `/${locale}/login?callbackUrl=${encodeURIComponent(currentPath)}`
          : `/${locale}/login`;
      router.push(target);
    }
  }, [isLoading, user, router, locale]);

  if (isLoading || !user) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-svh w-full">
        <RootLocaleLoading />
      </div>
    );
  }

  return <>{children}</>;
}
