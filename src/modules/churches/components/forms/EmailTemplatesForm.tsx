"use client";

import Link from "next/link";
import { useFormContext, type Control, type Path, Controller } from "react-hook-form";
import {
  Field,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { type ChurchConfigFormValues } from "@/modules/churches/validations/churcheValidation";
import { useTranslation } from "@/context/i18n-context";
import {
  Cake,
  UserPlus,
  CalendarClock,
  CalendarPlus,
  Calendar,
  CalendarX,
  BellRing,
  Newspaper,
  Users,
  Church,
  CalendarDays,
  Megaphone,
  Plus,
  AlertCircle,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";

export type Template = {
  id: string | number;
  name?: string;
  title?: string;
  key: string;
};

const labelFor = (tpl: Template) => tpl.name || tpl.title || String(tpl.id);

interface TemplateFieldConfig {
  name: keyof ChurchConfigFormValues["emails"];
  acceptKey: string;
  labelKey: string;
  descKey: string;
  icon: LucideIcon;
}

interface CategoryGroup {
  titleKey: string;
  descKey: string;
  icon: LucideIcon;
  fields: TemplateFieldConfig[];
}

const TEMPLATE_CATEGORIES: CategoryGroup[] = [
  {
    titleKey: "churches.config.email_categories.community_title",
    descKey: "churches.config.email_categories.community_desc",
    icon: Users,
    fields: [
      {
        name: "birthday_mail_template",
        acceptKey: "birthday",
        labelKey: "churches.config.email_fields.birthday_label",
        descKey: "churches.config.email_fields.birthday_desc",
        icon: Cake,
      },
      {
        name: "welcome_new_members_mail_template",
        acceptKey: "welcome",
        labelKey: "churches.config.email_fields.welcome_label",
        descKey: "churches.config.email_fields.welcome_desc",
        icon: UserPlus,
      },
    ],
  },
  {
    titleKey: "churches.config.email_categories.services_title",
    descKey: "churches.config.email_categories.services_desc",
    icon: Church,
    fields: [
      {
        name: "service_reminders_mail_template",
        acceptKey: "service_reminder",
        labelKey: "churches.config.email_fields.service_reminder_label",
        descKey: "churches.config.email_fields.service_reminder_desc",
        icon: CalendarClock,
      },
    ],
  },
  {
    titleKey: "churches.config.email_categories.events_title",
    descKey: "churches.config.email_categories.events_desc",
    icon: CalendarDays,
    fields: [
      {
        name: "new_event_mail_template",
        acceptKey: "event_invitation",
        labelKey: "churches.config.email_fields.event_invitation_label",
        descKey: "churches.config.email_fields.event_invitation_desc",
        icon: CalendarPlus,
      },
      {
        name: "update_event_mail_template",
        acceptKey: "event_update",
        labelKey: "churches.config.email_fields.event_update_label",
        descKey: "churches.config.email_fields.event_update_desc",
        icon: Calendar,
      },
      {
        name: "cancelled_event_mail_template",
        acceptKey: "event_cancelled",
        labelKey: "churches.config.email_fields.event_cancelled_label",
        descKey: "churches.config.email_fields.event_cancelled_desc",
        icon: CalendarX,
      },
      {
        name: "reminder_event_mail_template",
        acceptKey: "event_reminder",
        labelKey: "churches.config.email_fields.event_reminder_label",
        descKey: "churches.config.email_fields.event_reminder_desc",
        icon: BellRing,
      },
    ],
  },
  {
    titleKey: "churches.config.email_categories.news_title",
    descKey: "churches.config.email_categories.news_desc",
    icon: Megaphone,
    fields: [
      {
        name: "news_mail_template",
        acceptKey: "news",
        labelKey: "churches.config.email_fields.news_label",
        descKey: "churches.config.email_fields.news_desc",
        icon: Newspaper,
      },
    ],
  },
];

function TemplateSelectCard({
  control,
  config,
  templates,
  isLoading,
}: {
  control: Control<ChurchConfigFormValues>;
  config: TemplateFieldConfig;
  templates: Template[];
  isLoading?: boolean;
}) {
  const { t } = useTranslation();
  const Icon = config.icon;
  const filteredTemplates = templates.filter(
    (tpl) => tpl.key === config.acceptKey,
  );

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
                    <FieldLabel htmlFor={field.name} className="text-sm font-semibold text-foreground cursor-pointer">
                      {t(config.labelKey)}
                    </FieldLabel>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                      {t(config.descKey)}
                    </p>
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
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="size-3" />{" "}
                      {t("churches.config.status_configured")}
                    </span>
                  ) : (
                    t("churches.config.status_empty")
                  )}
                </Badge>
              </div>

              <Select
                value={(field.value as string) ?? "none"}
                onValueChange={(val) =>
                  field.onChange(val === "none" ? "" : val)
                }
                disabled={isLoading}
              >
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid} className="w-full">
                  <SelectValue
                    placeholder={t("churches.config.select_placeholder")}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    value="none"
                    className="text-muted-foreground italic"
                  >
                    {t("churches.config.select_none")}
                  </SelectItem>
                  {filteredTemplates.map((tpl) => (
                    <SelectItem key={tpl.id} value={String(tpl.id)}>
                      {labelFor(tpl)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}

              {filteredTemplates.length === 0 && !isLoading && (
                <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50/60 p-2.5 text-xs text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/20 dark:text-amber-300">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <span>{t("churches.config.no_templates_warning")}</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs gap-1 border-amber-300 dark:border-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900/50"
                    asChild
                  >
                    <Link href="/communication-templates/create">
                      <Plus className="size-3" />
                      {t("churches.config.btn_create_template")}
                    </Link>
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
                <h3 className="text-base font-semibold text-foreground">
                  {t(category.titleKey)}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {t(category.descKey)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {category.fields.map((config) => (
                <TemplateSelectCard
                  key={config.name}
                  control={form.control}
                  config={config}
                  templates={templates}
                  isLoading={isLoading}
                />
              ))}
            </div>

            <Separator className="mt-6 opacity-60" />
          </div>
        );
      })}
    </div>
  );
}
