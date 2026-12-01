"use client";

import { useFormContext, type Path, Controller } from "react-hook-form";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { type ChurchConfigFormValues } from "@/modules/churches/validations/churcheValidation";
import { useTranslation } from "@/context/i18n-context";
import { Cake, CalendarClock, UserPlus, Sparkles, Megaphone, Newspaper, type LucideIcon } from "lucide-react";

interface MessagingSettingConfig {
  name: keyof ChurchConfigFormValues["messaging"];
  labelKey: string;
  descKey: string;
  icon: LucideIcon;
}

const MESSAGING_SETTINGS: MessagingSettingConfig[] = [
  { name: "enable_birthday_messages", labelKey: "churches.config.messaging.birthday_label", descKey: "churches.config.messaging.birthday_desc", icon: Cake },
  { name: "enable_service_reminders", labelKey: "churches.config.messaging.service_reminders_label", descKey: "churches.config.messaging.service_reminders_desc", icon: CalendarClock },
  { name: "enable_public_registration_members", labelKey: "churches.config.messaging.public_registration_label", descKey: "churches.config.messaging.public_registration_desc", icon: UserPlus },
  { name: "enable_welcome_message_new_members", labelKey: "churches.config.messaging.welcome_label", descKey: "churches.config.messaging.welcome_desc", icon: Sparkles },
  { name: "enable_event_notifications", labelKey: "churches.config.messaging.events_label", descKey: "churches.config.messaging.events_desc", icon: Megaphone },
  { name: "enable_news_notifications", labelKey: "churches.config.messaging.news_label", descKey: "churches.config.messaging.news_desc", icon: Newspaper },
];

export default function MessagingSettingsForm() {
  const form = useFormContext<ChurchConfigFormValues>();
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
      {MESSAGING_SETTINGS.map(({ name, labelKey, descKey, icon: Icon }) => (
        <Controller
          key={name}
          control={form.control}
          name={`messaging.${name}` as Path<ChurchConfigFormValues>}
          render={({ field, fieldState }) => (
            <Field
              orientation="horizontal"
              data-invalid={fieldState.invalid}
              className="items-start justify-between gap-4 rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/30 hover:shadow-xs"
            >
              <div className="flex gap-3.5 items-start">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </div>
                <FieldContent className="space-y-1">
                  <div className="flex items-center gap-2">
                    <FieldLabel htmlFor={field.name} className="text-sm font-semibold cursor-pointer text-foreground">
                      {t(labelKey)}
                    </FieldLabel>
                    <Badge variant={field.value ? "default" : "outline"} className="text-[10px] px-1.5 py-0 font-medium">
                      {field.value ? t("churches.config.messaging.active") : t("churches.config.messaging.inactive")}
                    </Badge>
                  </div>
                  <FieldDescription className="text-xs text-muted-foreground leading-normal">
                    {t(descKey)}
                  </FieldDescription>
                </FieldContent>
              </div>
              <Switch
                id={field.name}
                checked={!!field.value}
                onCheckedChange={(val) => field.onChange(!!val)}
                aria-invalid={fieldState.invalid}
                aria-label={t(labelKey)}
                className="mt-0.5 shrink-0"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      ))}
    </div>
  );
}
