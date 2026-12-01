import { Control, Controller, Path } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { CommercialUserFormData } from "../validations/commercial-users";
import { documentTypes, personTypes, businessPartnerTypes, sectors } from "./commercial-users-constants";
import { CommercialUserSelectField } from "./commercial-user-select-field";
import { TFunction } from "@/context/i18n-context";

interface StepGeneralProps {
  control: Control<CommercialUserFormData>;
  t: TFunction;
}

const TEXT_FIELDS: { name: Path<CommercialUserFormData>; labelKey: string; phKey: string }[] = [
  { name: "document", labelKey: "document_label", phKey: "document_placeholder" },
  { name: "name", labelKey: "name_label", phKey: "name_placeholder" },
  { name: "commercial_name", labelKey: "commercial_name_label", phKey: "commercial_name_placeholder" },
  { name: "ciiu", labelKey: "ciiu_label", phKey: "ciiu_placeholder" },
];

export function CommercialUserStepGeneral({ control, t }: StepGeneralProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <CommercialUserSelectField name="document_type" labelKey="document_type_label" options={documentTypes} control={control} t={t} />
      <Controller
        name={TEXT_FIELDS[0].name}
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t(`commercial_users.form.${TEXT_FIELDS[0].labelKey}`)}</FieldLabel>
            <Input id={field.name} placeholder={t(`commercial_users.form.${TEXT_FIELDS[0].phKey}`)} {...field} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        name={TEXT_FIELDS[1].name}
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t(`commercial_users.form.${TEXT_FIELDS[1].labelKey}`)}</FieldLabel>
            <Input id={field.name} placeholder={t(`commercial_users.form.${TEXT_FIELDS[1].phKey}`)} {...field} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        name={TEXT_FIELDS[2].name}
        control={control}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor={field.name}>{t(`commercial_users.form.${TEXT_FIELDS[2].labelKey}`)}</FieldLabel>
            <Input id={field.name} placeholder={t(`commercial_users.form.${TEXT_FIELDS[2].phKey}`)} {...field} />
          </Field>
        )}
      />
      <CommercialUserSelectField name="person_type" labelKey="person_type_label" options={personTypes} control={control} t={t} />
      <CommercialUserSelectField name="business_partner_type" labelKey="business_partner_type_label" options={businessPartnerTypes} control={control} t={t} />
      <CommercialUserSelectField name="sector" labelKey="sector_label" options={sectors} control={control} t={t} />
      <Controller
        name={TEXT_FIELDS[3].name}
        control={control}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor={field.name}>{t(`commercial_users.form.${TEXT_FIELDS[3].labelKey}`)}</FieldLabel>
            <Input id={field.name} placeholder={t(`commercial_users.form.${TEXT_FIELDS[3].phKey}`)} {...field} />
          </Field>
        )}
      />
    </div>
  );
}
