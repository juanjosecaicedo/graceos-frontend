"use client";

import { LayoutPage } from "../../layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import DonationCertificatesContent from "@/modules/donation-certificates/components/donation-certificates-content";

export default function DonationCertificatesPageContent() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      title={t("donation_certificates.title")}
      description={t("donation_certificates.description")}
      permission_view={PERMISSIONS.INCOMES.VIEW}
      breadcrumbs={[
        { label: t("sidebar.sections.finances"), href: "/finances" },
        {
          label: t("donation_certificates.list.breadcrumb"),
          href: "/finances/donation-certificates",
        },
      ]}
    >
      <DonationCertificatesContent />
    </LayoutPage>
  );
}
