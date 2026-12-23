"use client";

import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

interface NewsDraftBarProps {
  isActing: boolean;
  onPublish: () => void;
}

/** Replaces the actions while members cannot see the entry. */
export function NewsDraftBar({ isActing, onPublish }: NewsDraftBarProps) {
  const { t } = useTranslation();

  return (
    <div className="mx-4 flex flex-wrap items-center justify-between gap-3 border-t py-3">
      <p className="min-w-0 flex-1 basis-56 text-sm text-muted-foreground">{t("news.not_visible")}</p>
      <PermissionGuard permissions={[PERMISSIONS.NEWS.EDIT]}>
        <Button type="button" className="h-10" disabled={isActing} onClick={onPublish}>
          {t("news.actions.publish")}
        </Button>
      </PermissionGuard>
    </div>
  );
}
