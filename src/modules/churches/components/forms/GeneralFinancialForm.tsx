"use client";

import { useFormContext, type Path, Controller } from "react-hook-form";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { type ChurchConfigFormValues } from "@/modules/churches/validations/churcheValidation";
import { CurrencySelectField } from "@/components/form/currency-field";
import { useCostCenters } from "@/hooks/queries/useCostCenters";
import { PhoneInput } from "@/components/ui/phone-input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";
import {
  Globe,
  Share2,
  Video,
  Phone,
  Eye,
  Receipt,
  Building2,
} from "lucide-react";

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <polygon points="10 15 15 12 10 9 10 15" />
    </svg>
  );
}

interface GeneralFinancialFormProps {
  section?: "general" | "billing";
}

export default function GeneralFinancialForm({
  section,
}: GeneralFinancialFormProps) {
  const form = useFormContext<ChurchConfigFormValues>();
  const { t } = useTranslation();
  const { data: costCenters = [], isLoading: loadingCostCenters } =
    useCostCenters();

  const showGeneral = !section || section === "general";
  const showBilling = !section || section === "billing";

  return (
    <div className="space-y-6 w-full">
      {showGeneral && (
        <>
          {/* Sección 1: Presencia Web y Contacto */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Controller
              control={form.control}
              name={"general.website_url" as Path<ChurchConfigFormValues>}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5 font-medium">
                    <Globe className="size-4 text-primary" />
                    {t("churches.config.fields.website_label")}
                  </FieldLabel>
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder={t(
                      "churches.config.fields.website_placeholder",
                    )}
                    {...field}
                    value={(field.value as string) ?? ""}
                  />
                  <FieldDescription className="text-xs">
                    {t("churches.config.fields.website_desc")}
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name={"general.phone" as Path<ChurchConfigFormValues>}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5 font-medium">
                    <Phone className="size-4 text-primary" />
                    {t("churches.config.fields.phone_label")}
                  </FieldLabel>
                  <PhoneInput
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder="+57 300 000 0000"
                    value={(field.value as string) ?? ""}
                    onChange={field.onChange}
                    defaultCountry="CO"
                  />
                  <FieldDescription className="text-xs">
                    {t("churches.config.fields.phone_desc")}
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          {/* Redes Sociales */}
          <div className="rounded-xl border border-border bg-card p-5 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Share2 className="size-4" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground">
                    {t("churches.config.social.title")}
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    {t("churches.config.social.desc")}
                  </p>
                </div>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Controller
                control={form.control}
                name={"general.facebook_url" as Path<ChurchConfigFormValues>}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <FacebookIcon className="size-3.5 text-blue-600 dark:text-blue-400" />
                      {t("churches.config.social.facebook")}
                    </FieldLabel>
                    <Input
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      type="url"
                      placeholder="https://facebook.com/iglesia"
                      {...field}
                      value={(field.value as string) ?? ""}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name={"general.instagram_url" as Path<ChurchConfigFormValues>}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <InstagramIcon className="size-3.5 text-pink-600 dark:text-pink-400" />
                      {t("churches.config.social.instagram")}
                    </FieldLabel>
                    <Input
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      type="url"
                      placeholder="https://instagram.com/iglesia"
                      {...field}
                      value={(field.value as string) ?? ""}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name={"general.tiktok_url" as Path<ChurchConfigFormValues>}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Video className="size-3.5 text-slate-800 dark:text-slate-200" />
                      {t("churches.config.social.tiktok")}
                    </FieldLabel>
                    <Input
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      type="url"
                      placeholder="https://tiktok.com/@iglesia"
                      {...field}
                      value={(field.value as string) ?? ""}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name={"general.youtube_url" as Path<ChurchConfigFormValues>}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <YoutubeIcon className="size-3.5 text-red-600 dark:text-red-400" />
                      {t("churches.config.social.youtube")}
                    </FieldLabel>
                    <Input
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      type="url"
                      placeholder="https://youtube.com/c/iglesia"
                      {...field}
                      value={(field.value as string) ?? ""}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>
          </div>

          {/* Visibilidad externa */}
          <Controller
            control={form.control}
            name="general.enable_external_events_visibility"
            render={({ field, fieldState }) => (
              <Field
                orientation="horizontal"
                data-invalid={fieldState.invalid}
                className="items-start justify-between gap-4 rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/30"
              >
                <div className="flex gap-3.5 items-start">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Eye className="size-4" />
                  </div>
                  <FieldContent className="space-y-1">
                    <div className="flex items-center gap-2">
                      <FieldLabel htmlFor={field.name} className="text-sm font-semibold cursor-pointer">
                        {t("churches.config.external_visibility.label")}
                      </FieldLabel>
                      <Badge
                        variant={field.value ? "default" : "outline"}
                        className="text-[10px] px-1.5 py-0"
                      >
                        {field.value
                          ? t("churches.config.external_visibility.visible")
                          : t("churches.config.external_visibility.hidden")}
                      </Badge>
                    </div>
                    <FieldDescription className="text-xs text-muted-foreground leading-normal">
                      {t("churches.config.external_visibility.desc")}
                    </FieldDescription>
                  </FieldContent>
                </div>
                <Switch
                  id={field.name}
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  aria-invalid={fieldState.invalid}
                  className="mt-0.5"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </>
      )}

      {showGeneral && showBilling && <Separator className="my-2" />}

      {showBilling && (
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Receipt className="size-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground">
                {t("churches.config.billing.title")}
              </h3>
              <p className="text-xs text-muted-foreground">
                {t("churches.config.billing.subtitle")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <CurrencySelectField
              control={form.control}
              name={"general.currency" as Path<ChurchConfigFormValues>}
              description={t("churches.config.billing.currency_desc")}
            />

            <Controller
              control={form.control}
              name={"general.cost_center" as Path<ChurchConfigFormValues>}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5">
                    <Building2 className="size-3.5 text-muted-foreground" />
                    {t("churches.config.billing.cost_center_label")}
                  </FieldLabel>
                  <Select
                    onValueChange={(val) => field.onChange(val === "none" ? "" : val)}
                    value={field.value?.toString() || "none"}
                  >
                    <SelectTrigger id={field.name} aria-invalid={fieldState.invalid} disabled={loadingCostCenters}>
                      <SelectValue
                        placeholder={
                          loadingCostCenters
                            ? t("churches.config.billing.loading")
                            : t(
                                "churches.config.billing.cost_center_placeholder",
                              )
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">
                        {t("common.none")}
                      </SelectItem>
                      {costCenters.map((cc) => (
                        <SelectItem key={cc.id} value={cc.id.toString()}>
                          {cc.name} ({cc.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription className="text-xs">
                    {t("churches.config.billing.cost_center_desc")}
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name={"general.income_document" as Path<ChurchConfigFormValues>}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5">
                    <Receipt className="size-3.5 text-muted-foreground" />
                    {t("churches.config.billing.income_doc_label")}
                  </FieldLabel>
                  <Select
                    onValueChange={(val) => field.onChange(val === "none" ? "" : val)}
                    value={field.value?.toString() || "none"}
                  >
                    <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                      <SelectValue
                        placeholder={t(
                          "churches.config.billing.income_doc_placeholder",
                        )}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">
                        {t("common.none")}
                      </SelectItem>
                      <SelectItem value="RC">
                        {t("churches.config.billing.income_doc_rc")}
                      </SelectItem>
                      <SelectItem value="FV">
                        {t("churches.config.billing.income_doc_fv")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FieldDescription className="text-xs">
                    {t("churches.config.billing.income_doc_desc")}
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>
        </div>
      )}
    </div>
  );
}
