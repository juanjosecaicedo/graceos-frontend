"use client";

import Link from "next/link";
import { Controller, type Control, type Path } from "react-hook-form";
import { AlertCircle, CheckCircle2, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ChurchConfigFormValues } from "@/modules/churches/validations/churcheValidation";
import { useTranslation } from "@/context/i18n-context";
import { labelFor, type Template, type TemplateFieldConfig } from "./emailTemplateConfig";

interface Props {
  control: Control<ChurchConfigFormValues>;
  config: TemplateFieldConfig;
  templates: Template[];
  isLoading?: boolean;
}

export function TemplateSelectCard({ control, config, templates, isLoading }: Props) {
  const { t } = useTranslation();
  const Icon = config.icon;
  const filteredTemplates = templates.filter((tpl) => tpl.key === config.acceptKey);

  return (
    <Controller
      control={control}
      name={`emails.${config.name}` as Path<ChurchConfigFormValues>}
      render={({ field, fieldState }) => {
        const isSelected = Boolean(field.value);

        return (
          <Field data-invalid={fieldState.invalid} className="flex flex-col justify-between rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/30 hover:shadow-xs">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-4.5" />
                  </div>
                  <div>
                    <FieldLabel htmlFor={field.name} className="text-sm font-semibold text-foreground cursor-pointer">{t(config.labelKey)}</FieldLabel>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{t(config.descKey)}</p>
                  </div>
                </div>

                <Badge
                  variant={isSelected ? "default" : "outline"}
                  className={
                    isSelected
                      ? "bg-emerald-600 dark:bg-emerald-500 text-white font-medium text-[10px] shrink-0"
                      : "text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 font-medium text-[10px] shrink-0"
                  }
                >
                  {isSelected ? (
                    <span className="flex items-center gap-1"><CheckCircle2 className="size-3" /> {t("churches.config.status_configured")}</span>
                  ) : (
                    t("churches.config.status_empty")
                  )}
                </Badge>
              </div>

              <Select value={(field.value as string) ?? "none"} onValueChange={(val) => field.onChange(val === "none" ? "" : val)} disabled={isLoading}>
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid} className="w-full">
                  <SelectValue placeholder={t("churches.config.select_placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none" className="text-muted-foreground italic">{t("churches.config.select_none")}</SelectItem>
                  {filteredTemplates.map((tpl) => <SelectItem key={tpl.id} value={String(tpl.id)}>{labelFor(tpl)}</SelectItem>)}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}

              {filteredTemplates.length === 0 && !isLoading && (
                <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50/60 p-2.5 text-xs text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/20 dark:text-amber-300">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <span>{t("churches.config.no_templates_warning")}</span>
                  </div>
                  <Button variant="outline" size="sm" className="h-7 text-xs gap-1 border-amber-300 dark:border-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900/50" asChild>
                    <Link href="/communication-templates/create"><Plus className="size-3" />{t("churches.config.btn_create_template")}</Link>
                  </Button>
                </div>
              )}
            </div>
          </Field>
        );
      }}
    />
  );
}
