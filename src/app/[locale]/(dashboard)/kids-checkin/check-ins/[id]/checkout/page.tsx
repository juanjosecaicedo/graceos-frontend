"use client";

import { use } from "react";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { KidCheckoutContent } from "@/modules/kids-checkin/components/checkout/kid-checkout-content";
import { LayoutPage } from "../../../../layoutPage";

export default function KidCheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useTranslation();

  return (
    <LayoutPage
      title={t("kids_checkin.checkout.page_title")}
      description={t("kids_checkin.checkout.page_description")}
      permission_view={PERMISSIONS.KIDS_CHECKIN.OPERATE}
      backUrl="/kids-checkin/rooms"
      breadcrumbs={[
        { label: t("kids_checkin.breadcrumb"), href: "/kids-checkin" },
        { label: t("kids_checkin.checkout.breadcrumb") },
      ]}
    >
      <KidCheckoutContent checkinId={id} />
    </LayoutPage>
  );
}
