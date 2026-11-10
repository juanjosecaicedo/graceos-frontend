"use client";

import { useFormContext } from "react-hook-form";
import { Separator } from "@/components/ui/separator";
import type { ChurchConfigFormValues } from "@/modules/churches/validations/churcheValidation";
import { useTranslation } from "@/context/i18n-context";
import { TEMPLATE_CATEGORIES, type Template } from "./email-templates/emailTemplateConfig";
import { TemplateSelectCard } from "./email-templates/TemplateSelectCard";

export type { Template };

export default function EmailTemplatesForm({
  templates,
  isLoading,
}: {
  templates: Template[];
  isLoading?: boolean;
}) {
  const { t } = useTranslation();
  const form = useFormContext<ChurchConfigFormValues>();

  return (
    <div className="space-y-8 w-full">
      {TEMPLATE_CATEGORIES.map((category) => {
        const CategoryIcon = category.icon;

        return (
          <div key={category.titleKey} className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <CategoryIcon className="size-4" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-foreground">{t(category.titleKey)}</h3>
                <p className="text-xs text-muted-foreground">{t(category.descKey)}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {category.fields.map((config) => (
                <TemplateSelectCard key={config.name} control={form.control} config={config} templates={templates} isLoading={isLoading} />
              ))}
            </div>

            <Separator className="mt-6 opacity-60" />
          </div>
        );
      })}
    </div>
  );
}
