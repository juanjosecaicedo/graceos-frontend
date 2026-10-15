"use client";

import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { LayoutPage } from "../layoutPage";
import { PERMISSIONS } from "@/lib/permissions";
import UnauthorizedAlert from "@/components/auth/unauthorized-alert";
import BackupsContent from "@/modules/backups/components/backups-content";

export default function BackupsPage() {
  const { t } = useTranslation();
  const { user, permissions } = useAuth();

  // No renderizar nada mientras se resuelve la sesión, para evitar el flash del mensaje de acceso restringido.
  if (!user) return null;

  // Este módulo requiere el permiso view_backups Y que el usuario tenga is_system: true.
  const hasAccess =
    user.is_system && permissions.includes(PERMISSIONS.BACKUPS.VIEW);

  if (!hasAccess) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4">
        <UnauthorizedAlert
          title={t("backups.unauthorized.title")}
          description={t("backups.unauthorized.description")}
          requiredPermissions={[PERMISSIONS.BACKUPS.VIEW]}
        />
      </div>
    );
  }

  return (
    <LayoutPage
      title={t("backups.page.title")}
      description={t("backups.page.description")}
      permission_view={PERMISSIONS.BACKUPS.VIEW}
      breadcrumbs={[{ label: t("backups.page.breadcrumbs") }]}
    >
      <BackupsContent />
    </LayoutPage>
  );
}
