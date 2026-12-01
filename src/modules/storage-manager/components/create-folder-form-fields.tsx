"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { FolderFormData } from "@/modules/storage-manager/validations/folder";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ColorSelectField } from "@/components/form/color-select-field";
import { FolderSelector } from "./folder-selector";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  form: UseFormReturn<FolderFormData>;
  parentId: string;
  setParentId: (id: string) => void;
}

export function CreateFolderFormFields({ form, parentId, setParentId }: Props) {
  const { t } = useTranslation();

  return (
    <FieldGroup className="flex flex-col gap-4">
      <Controller
        control={form.control}
        name="name"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("storage_manager.folder_name")}</FieldLabel>
            <Input
              id={field.name}
              aria-invalid={fieldState.invalid}
              placeholder={t("storage_manager.folder_name_placeholder")}
              {...field}
            />
            <FieldDescription>{t("storage_manager.folder_name_desc")}</FieldDescription>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <ColorSelectField control={form.control} name="color" label={t("storage_manager.folder_color")} />

      <Controller
        control={form.control}
        name="parent_id"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("storage_manager.parent_folder")}</FieldLabel>
            <FolderSelector
              value={parentId}
              onValueChange={(value) => {
                field.onChange(value ? parseInt(value) : undefined);
                setParentId(value);
              }}
              placeholder={t("storage_manager.select_folder")}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </FieldGroup>
  );
}

