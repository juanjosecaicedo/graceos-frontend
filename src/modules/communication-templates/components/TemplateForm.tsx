"use client";

import { FieldGroup } from "@/components/ui/field";
import type { CommunicationTemplateResource } from "../types";
import { useTemplateForm } from "../hooks/useTemplateForm";
import { TemplateVariablesPanel } from "./form/template-variables-panel";
import { TemplateClassificationFields } from "./form/template-classification-fields";
import { TemplateHeaderFields } from "./form/template-header-fields";
import { TemplateContentField } from "./form/template-content-field";
import { TemplateScopeFields } from "./form/template-scope-fields";
import { TemplateFormActions } from "./form/template-form-actions";

export interface TemplateFormProps {
  mode: "create" | "edit";
  initialData?: CommunicationTemplateResource;
}

export function TemplateForm({ mode, initialData }: TemplateFormProps) {
  const {
    form,
    entityTypes,
    templateKeys,
    entity_type,
    isWhatsapp,
    initialContent,
    isPending,
    handleSubmit,
    handleCancel,
  } = useTemplateForm({ mode, initialData });

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <TemplateVariablesPanel entity_type={entity_type} />
      <div className="flex-1 min-w-0">
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex flex-col gap-4"
        >
          <FieldGroup>
            <TemplateClassificationFields
              control={form.control}
              templateKeys={templateKeys}
              entityTypes={entityTypes}
            />
            <TemplateHeaderFields
              control={form.control}
              isWhatsapp={isWhatsapp}
            />
            <TemplateContentField
              control={form.control}
              initialContent={initialContent}
            />
            <TemplateScopeFields control={form.control} />
          </FieldGroup>
          <TemplateFormActions
            mode={mode}
            isPending={isPending}
            onCancel={handleCancel}
          />
        </form>
      </div>
    </div>
  );
}
