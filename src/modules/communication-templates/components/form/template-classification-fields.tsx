"use client";

import { Control } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import type { CommunicationTemplateFormData } from "@/modules/communication-templates/validations";
import type {
  CommunicationTemplateKey,
  EntityType,
} from "@/modules/communication-templates/types";
import { TemplateSelectField } from "./template-select-field";

interface TemplateClassificationFieldsProps {
  control: Control<CommunicationTemplateFormData>;
  templateKeys: CommunicationTemplateKey[];
  entityTypes: EntityType[];
}

export function TemplateClassificationFields({
  control,
  templateKeys,
  entityTypes,
}: TemplateClassificationFieldsProps) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <TemplateSelectField
        control={control}
        name="type"
        label={t("communication_templates.form.type_label")}
        placeholder={t("communication_templates.form.type_placeholder")}
        description={t("communication_templates.form.type_desc")}
        options={[
          {
            value: "email",
            label: t("communication_templates.form.type_option_email"),
          },
          {
            value: "whatsapp",
            label: t("communication_templates.form.type_option_whatsapp"),
          },
        ]}
      />

      <TemplateSelectField
        control={control}
        name="key"
        label={t("communication_templates.form.key_label")}
        placeholder={t("communication_templates.form.key_placeholder")}
        description={t("communication_templates.form.key_desc")}
        options={templateKeys.map((item) => ({
          value: item.key,
          label: item.label,
        }))}
      />

      <TemplateSelectField
        control={control}
        name="entity_type"
        label={t("communication_templates.form.entity_type_label")}
        placeholder={t("communication_templates.form.entity_type_placeholder")}
        description={t("communication_templates.form.entity_type_desc")}
        options={entityTypes.map((entity) => ({
          value: entity.key,
          label: entity.label,
        }))}
      />
    </div>
  );
}

