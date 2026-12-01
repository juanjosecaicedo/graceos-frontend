"use client";

import { Separator } from "@/components/ui/separator";
import { GeneralWebContactSection } from "./general-financial/GeneralWebContactSection";
import { GeneralSocialLinksSection } from "./general-financial/GeneralSocialLinksSection";
import { GeneralExternalVisibilityField } from "./general-financial/GeneralExternalVisibilityField";
import { BillingConfigSection } from "./general-financial/BillingConfigSection";

interface GeneralFinancialFormProps {
  section?: "general" | "billing";
}

export default function GeneralFinancialForm({ section }: GeneralFinancialFormProps) {
  const showGeneral = !section || section === "general";
  const showBilling = !section || section === "billing";

  return (
    <div className="space-y-6 w-full">
      {showGeneral && (
        <>
          <GeneralWebContactSection />
          <GeneralSocialLinksSection />
          <GeneralExternalVisibilityField />
        </>
      )}
      {showGeneral && showBilling && <Separator className="my-2" />}
      {showBilling && <BillingConfigSection />}
    </div>
  );
}
