"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/user-avatar";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { ImageIcon, Calendar, Sparkles, Plus } from "lucide-react";

export function NewsComposerCard() {
  const { user } = useAuth();
  const { t, locale } = useTranslation();
  const createPath = `/${locale}/news/crear`;

  return (
    <Card className="border border-border/80 shadow-2xs p-4 flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <UserAvatar
          name={user?.name || "GraceOS"}
          avatar={user?.avatar ?? undefined}
          color={user?.color}
          className="size-10 font-bold text-xs shrink-0"
        />
        <Button
          asChild
          variant="outline"
          className="flex-1 justify-start text-muted-foreground hover:text-foreground text-xs h-10 rounded-full border-border/80 bg-muted/30 px-4 font-normal"
        >
          <Link href={createPath}>
            <span className="truncate">{t("news.composer.placeholder")}</span>
          </Link>
        </Button>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-border/60 text-xs">
        <Button asChild variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-primary">
          <Link href={createPath}>
            <ImageIcon className="size-4 text-blue-500" />
            <span>{t("news.composer.image")}</span>
          </Link>
        </Button>

        <Button asChild variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-primary">
          <Link href={createPath}>
            <Calendar className="size-4 text-purple-500" />
            <span>{t("news.composer.event")}</span>
          </Link>
        </Button>

        <Button asChild variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-primary">
          <Link href={createPath}>
            <Sparkles className="size-4 text-amber-500" />
            <span>{t("news.composer.announcement")}</span>
          </Link>
        </Button>

        <PermissionGuard permissions={[PERMISSIONS.NEWS.CREATE]}>
          <Button asChild size="xs" className="gap-1 rounded-full px-3">
            <Link href={createPath}>
              <Plus data-icon="inline-start" />
              <span>{t("news.actions.publish")}</span>
            </Link>
          </Button>
        </PermissionGuard>
      </div>
    </Card>
  );
}

