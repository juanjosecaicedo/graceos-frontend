"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { FinanceFormData } from "../validations";
import { SiigoMetadata } from "../types";
import { useTranslation } from "@/context/i18n-context";
import { SiigoVoucherField } from "./siigo-voucher-field";

interface SiigoConfigCardProps {
  form: UseFormReturn<FinanceFormData>;
  metadata: SiigoMetadata;
  loadingMetadata: boolean;
  onLoadMetadata: () => void;
  onLoadPaymentTypes: (docTypeOrId: string | number) => Promise<void>;
}

export function SiigoConfigCard({
  form,
  metadata,
  loadingMetadata,
  onLoadMetadata,
  onLoadPaymentTypes,
}: SiigoConfigCardProps) {
  const { t } = useTranslation();
  const username = form.watch("finance_siigo_config.username");
  const accessKey = form.watch("finance_siigo_config.access_key");
  const hasMetadata = metadata.documentTypes.length > 0;

  return (
    <Card className="border-blue-200 bg-blue-50/50">
      <CardHeader>
        <CardTitle className="text-base">
          {t("settings.finance.siigo_title")}
        </CardTitle>
        <CardDescription>
          {t("settings.finance.siigo_description")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <FieldGroup className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Controller
              control={form.control}
              name="finance_siigo_config.username"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("settings.finance.siigo_username_label")}
                  </FieldLabel>
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder={t(
                      "settings.finance.siigo_username_placeholder",
                    )}
                    {...field}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="finance_siigo_config.access_key"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("settings.finance.siigo_access_key_label")}
                  </FieldLabel>
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    type="password"
                    placeholder={t(
                      "settings.finance.siigo_access_key_placeholder",
                    )}
                    {...field}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>

          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onLoadMetadata}
              disabled={loadingMetadata || !username || !accessKey}
            >
              {loadingMetadata
                ? t("settings.finance.siigo_loading")
                : t("settings.finance.siigo_load_button")}
            </Button>
          </div>

          {hasMetadata && (
            <>
              <Separator />
              <div className="space-y-6">
                <SiigoCostCenterField form={form} metadata={metadata} />
                <SiigoSalesSection
                  form={form}
                  metadata={metadata}
                  onLoadPaymentTypes={onLoadPaymentTypes}
                />
                <SiigoPurchasesSection
                  form={form}
                  metadata={metadata}
                  onLoadPaymentTypes={onLoadPaymentTypes}
                />
              </div>
            </>
          )}
        </FieldGroup>
      </CardContent>
    </Card>
  );
}

interface SiigoSectionProps {
  form: UseFormReturn<FinanceFormData>;
  metadata: SiigoMetadata;
  onLoadPaymentTypes: (docTypeOrId: string | number) => Promise<void>;
}

function SiigoCostCenterField({
  form,
  metadata,
}: {
  form: UseFormReturn<FinanceFormData>;
  metadata: SiigoMetadata;
}) {
  const { t } = useTranslation();
  return (
    <div className="grid gap-4 md:grid-cols-2 mt-2">
      <Controller
        control={form.control}
        name="finance_siigo_config.cost_center_id"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              {t("settings.finance.siigo_cost_center_label")}
            </FieldLabel>
            <Select
              onValueChange={(val) => field.onChange(parseInt(val))}
              value={field.value?.toString()}
            >
              <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                <SelectValue
                  placeholder={t(
                    "settings.finance.siigo_cost_center_placeholder",
                  )}
                />
              </SelectTrigger>
              <SelectContent>
                {metadata.costCenters.map((cc) => (
                  <SelectItem key={cc.id} value={cc.id.toString()}>
                    {cc.name} ({cc.id})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <SiigoVoucherField form={form} metadata={metadata} />
    </div>
  );
}

function SiigoSalesSection({
  form,
  metadata,
  onLoadPaymentTypes,
}: SiigoSectionProps) {
  const { t } = useTranslation();
  return (
    <div className="space-y-4 pt-2">
      <h3 className="text-sm font-semibold text-blue-800 border-b border-blue-100 pb-1">
        {t("settings.finance.siigo_sales_title")}
      </h3>
      <div className="grid gap-4 md:grid-cols-3">
        <Controller
          control={form.control}
          name="finance_siigo_config.invoice_document_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("settings.finance.siigo_invoice_doc_label")}
              </FieldLabel>
              <Select
                onValueChange={(val) => {
                  field.onChange(parseInt(val));
                  onLoadPaymentTypes("FV");
                }}
                value={field.value?.toString()}
              >
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue
                    placeholder={t(
                      "settings.finance.siigo_invoice_doc_placeholder",
                    )}
                  />
                </SelectTrigger>
                <SelectContent>
                  {metadata.documentTypes
                    .filter((d) => d.type === "FV")
                    .map((doc) => (
                      <SelectItem key={doc.id} value={doc.id.toString()}>
                        {doc.name} ({doc.id})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="finance_siigo_config.seller_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.finance.siigo_seller_label")}</FieldLabel>
              <Select
                onValueChange={(val) => field.onChange(parseInt(val))}
                value={field.value?.toString()}
              >
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue
                    placeholder={t(
                      "settings.finance.siigo_seller_placeholder",
                    )}
                  />
                </SelectTrigger>
                <SelectContent>
                  {metadata.users.map((user) => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      {user.first_name} {user.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="finance_siigo_config.payment_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.finance.siigo_payment_label")}</FieldLabel>
              <Select
                onValueChange={(val) => field.onChange(parseInt(val))}
                value={field.value?.toString()}
              >
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue
                    placeholder={t(
                      "settings.finance.siigo_payment_placeholder",
                    )}
                  />
                </SelectTrigger>
                <SelectContent>
                  {metadata.paymentTypes.map((p) => (
                    <SelectItem key={p.id} value={p.id.toString()}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Controller
          control={form.control}
          name="finance_siigo_config.tax_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.finance.siigo_tax_label")}</FieldLabel>
              <Select
                onValueChange={(val) => field.onChange(parseInt(val))}
                value={field.value?.toString()}
              >
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue
                    placeholder={t("settings.finance.siigo_tax_placeholder")}
                  />
                </SelectTrigger>
                <SelectContent>
                  {metadata.taxes.map((t) => (
                    <SelectItem key={t.id} value={t.id.toString()}>
                      {t.name} ({t.percentage}%)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="finance_siigo_config.product_code"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.finance.siigo_product_label")}</FieldLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue
                    placeholder={t(
                      "settings.finance.siigo_product_placeholder",
                    )}
                  />
                </SelectTrigger>
                <SelectContent>
                  {metadata.items.map((item) => (
                    <SelectItem key={item.code} value={item.code}>
                      {item.name} ({item.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
    </div>
  );
}

function SiigoPurchasesSection({
  form,
  metadata,
  onLoadPaymentTypes,
}: SiigoSectionProps) {
  const { t } = useTranslation();
  return (
    <div className="space-y-4 pt-2">
      <h3 className="text-sm font-semibold text-blue-800 border-b border-blue-100 pb-1">
        {t("settings.finance.siigo_purchases_title")}
      </h3>
      <div className="grid gap-4 md:grid-cols-3">
        <Controller
          control={form.control}
          name="finance_siigo_config.purchase_document_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("settings.finance.siigo_purchase_doc_label")}
              </FieldLabel>
              <Select
                onValueChange={(val) => {
                  field.onChange(parseInt(val));
                  onLoadPaymentTypes("FC");
                }}
                value={field.value?.toString()}
              >
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue
                    placeholder={t(
                      "settings.finance.siigo_purchase_doc_placeholder",
                    )}
                  />
                </SelectTrigger>
                <SelectContent>
                  {metadata.documentTypes
                    .filter((d) => d.type === "FC")
                    .map((doc) => (
                      <SelectItem key={doc.id} value={doc.id.toString()}>
                        {doc.name} ({doc.id})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="finance_siigo_config.purchase_seller_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("settings.finance.siigo_responsible_label")}
              </FieldLabel>
              <Select
                onValueChange={(val) => field.onChange(parseInt(val))}
                value={field.value?.toString()}
              >
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue
                    placeholder={t(
                      "settings.finance.siigo_responsible_placeholder",
                    )}
                  />
                </SelectTrigger>
                <SelectContent>
                  {metadata.users.map((user) => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      {user.first_name} {user.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="finance_siigo_config.purchase_payment_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("settings.finance.siigo_purchase_payment_label")}
              </FieldLabel>
              <Select
                onValueChange={(val) => field.onChange(parseInt(val))}
                value={field.value?.toString()}
              >
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue
                    placeholder={t(
                      "settings.finance.siigo_purchase_payment_placeholder",
                    )}
                  />
                </SelectTrigger>
                <SelectContent>
                  {metadata.paymentTypes.map((p) => (
                    <SelectItem key={p.id} value={p.id.toString()}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Controller
          control={form.control}
          name="finance_siigo_config.purchase_tax_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("settings.finance.siigo_purchase_tax_label")}
              </FieldLabel>
              <Select
                onValueChange={(val) => field.onChange(parseInt(val))}
                value={field.value?.toString()}
              >
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue
                    placeholder={t(
                      "settings.finance.siigo_purchase_tax_placeholder",
                    )}
                  />
                </SelectTrigger>
                <SelectContent>
                  {metadata.taxes.map((t) => (
                    <SelectItem key={t.id} value={t.id.toString()}>
                      {t.name} ({t.percentage}%)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="finance_siigo_config.purchase_product_code"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("settings.finance.siigo_purchase_product_label")}
              </FieldLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue
                    placeholder={t(
                      "settings.finance.siigo_purchase_product_placeholder",
                    )}
                  />
                </SelectTrigger>
                <SelectContent>
                  {metadata.items.map((item) => (
                    <SelectItem key={item.code} value={item.code}>
                      {item.name} ({item.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
    </div>
  );
}
