"use client";

import { useRouter } from "next/navigation";
import { Edit, ExternalLink, MapPin } from "lucide-react";
import type { ChurchTreeNodeData } from "../../types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";
import { ChurchTreeDetailInfo } from "./ChurchTreeDetailInfo";

interface Props {
  church: ChurchTreeNodeData | null;
  onClose: () => void;
}

export function ChurchTreeDetailSheet({ church, onClose }: Props) {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <Sheet open={!!church} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="sm:max-w-md space-y-6 overflow-y-auto">
        {church && (
          <>
            <div className="space-y-3 pt-2">
              <div className="h-2 w-full rounded-full" style={{ backgroundColor: church.color || "#3B82F6" }} />
              <SheetHeader>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="capitalize">{t(`churches.types.${church.type}`) || church.type}</Badge>
                  <Badge variant="secondary" className="capitalize">{t(`churches.statuses.${church.status}`) || church.status}</Badge>
                </div>
                <SheetTitle className="text-xl font-bold leading-snug">{church.name}</SheetTitle>
                <SheetDescription className="flex items-center gap-1 text-xs">
                  <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                  {[church.city, church.state].filter(Boolean).join(", ")}
                </SheetDescription>
              </SheetHeader>
            </div>

            <ChurchTreeDetailInfo church={church} />

            <div className="space-y-2 pt-4">
              <Button className="w-full" onClick={() => router.push(`/churches/${church.id}`)}>
                <ExternalLink className="h-4 w-4 mr-2" />{t("churches.tree.drawer.btn_view_full")}
              </Button>
              <PermissionGuard permissions={[PERMISSIONS.CHURCHES.EDIT]}>
                <Button variant="outline" className="w-full" onClick={() => router.push(`/churches/${church.id}/edit`)}>
                  <Edit className="h-4 w-4 mr-2" />{t("churches.tree.drawer.btn_edit")}
                </Button>
              </PermissionGuard>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
