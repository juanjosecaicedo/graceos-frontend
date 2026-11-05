"use client";

import { Control } from "react-hook-form";
import { IdCard } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import type { PastorFormData } from "@/modules/pastors/validations";
import { PastorOrdinationFields } from "./pastor-ordination-fields";
import { PastorCredentialFields } from "./pastor-credential-fields";

interface Props {
  control: Control<PastorFormData>;
  onGenerateCredential: () => void;
}

export function PastorOrdinationSection({
  control,
  onGenerateCredential,
}: Props) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <IdCard className="h-4 w-4" />
          {t("pastors.form.ordination_section")}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <PastorOrdinationFields control={control} />
        <PastorCredentialFields
          control={control}
          onGenerateCredential={onGenerateCredential}
        />
      </CardContent>
    </Card>
  );
}

