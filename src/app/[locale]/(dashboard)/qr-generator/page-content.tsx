"use client";

import { LayoutPage } from "../layoutPage";
import QrGeneratorContent from "@/modules/qr-codes/components/qr-generator-content";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

export default function QrGeneratorPage() {
  const { t, locale } = useTranslation();

  return (
    <LayoutPage
      title={t("qr-codes.page_title")}
      description={t("qr-codes.page_desc")}
      permission_view={PERMISSIONS.QR_CODES.VIEW}
      breadcrumbs={[{ label: t("qr_generator") || "QR Generator", href: `/${locale}/qr-generator` }]}
    >
      <QrGeneratorContent />
    </LayoutPage>
  );
}
