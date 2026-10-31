"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { ColorDot } from "@/components/ui/color-dot";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Check, ChevronsUpDown } from "lucide-react";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Controller, UseFormReturn } from "react-hook-form";
import { CampaignFormData } from "@/modules/donations/validations";
import {
  CampaignResource,
  DonationCategoryResource,
} from "@/modules/donations/types/campaigns";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";
import DateField from "@/components/form/date-field";
import PriceField from "@/components/form/price-field";
import ChruchComboboxField from "@/components/church-field";
import Link from "next/link";
import { useTranslation } from "@/context/i18n-context";

interface CampaignFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<CampaignFormData>;
  onSubmit: (data: CampaignFormData) => Promise<void>;
  selectedCampaign: CampaignResource | null;
  onReset: () => void;
  categories: DonationCategoryResource[];
}

export function CampaignFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selectedCampaign,
  onReset,
  categories,
}: CampaignFormDialogProps) {
  const { t } = useTranslation();
  const baseId = useId();
  const nameFieldId = `${baseId}-name`;
  const descriptionFieldId = `${baseId}-description`;
  const categoryFieldId = `${baseId}-categoryId`;
  const comboboxId = `${baseId}-category-listbox`;
  const churchFieldId = `${baseId}-churchId`;
  const [categoryOpen, setCategoryOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onReset}>
          <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
          {t("donations.campaigns.actions.new_campaign")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {selectedCampaign
              ? t("donations.campaigns.form.edit_title", {
                  name: selectedCampaign.attributes.name,
                })
              : t("donations.campaigns.form.create_title")}
          </DialogTitle>
          <DialogDescription>
            {selectedCampaign
              ? t("donations.campaigns.form.edit_description")
              : t("donations.campaigns.form.create_description")}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="py-4">
            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={nameFieldId}>
                    {t("donations.campaigns.fields.name")}
                  </FieldLabel>
                  <Input
                    {...field}
                    id={nameFieldId}
                    aria-invalid={fieldState.invalid}
                    placeholder={t("donations.campaigns.fields.name_placeholder")}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="description"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={descriptionFieldId}>
                    {t("donations.campaigns.fields.description")}
                  </FieldLabel>
                  <Textarea
                    {...field}
                    id={descriptionFieldId}
                    aria-invalid={fieldState.invalid}
                    placeholder={t(
                      "donations.campaigns.fields.description_placeholder",
                    )}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <PriceField
                form={form}
                name="goal"
                label={t("donations.campaigns.fields.goal")}
                placeholder={t("donations.campaigns.fields.goal_placeholder")}
              />

              <Controller
                control={form.control}
                name="categoryId"
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    className="flex flex-col"
                  >
                    <FieldLabel htmlFor={categoryFieldId}>
                      {t("donations.campaigns.fields.category")}
                    </FieldLabel>
                    <Popover
                      open={categoryOpen}
                      onOpenChange={setCategoryOpen}
                    >
                      <PopoverTrigger asChild>
                        <Button
                          id={categoryFieldId}
                          type="button"
                          aria-invalid={fieldState.invalid}
                          variant="outline"
                          role="combobox"
                          aria-expanded={categoryOpen}
                          aria-controls={comboboxId}
                          className={cn(
                            "w-full justify-between",
                            !field.value && "text-muted-foreground",
                          )}
                        >
                          {field.value
                            ? categories.find(
                                (c) => Number(c.id) === field.value,
                              )?.attributes.name
                            : t("donations.campaigns.fields.category_placeholder")}
                          <ChevronsUpDown
                            className="opacity-50"
                            aria-hidden="true"
                          />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent
                        id={comboboxId}
                        className="w-[220px] p-0"
                      >
                        <Command>
                          <CommandInput
                            placeholder={t(
                              "donations.campaigns.fields.category_search",
                            )}
                            className="h-9"
                          />
                          <CommandList>
                            <CommandEmpty>
                              {t("donations.campaigns.fields.category_empty")}
                            </CommandEmpty>
                            <CommandGroup>
                              {categories.map((category) => (
                                <CommandItem
                                  value={category.attributes.name}
                                  key={category.id}
                                  onSelect={() => {
                                    form.setValue(
                                      "categoryId",
                                      Number(category.id),
                                      { shouldValidate: true, shouldDirty: true },
                                    );
                                    setCategoryOpen(false);
                                  }}
                                >
                                  <ColorDot
                                    color={category.attributes.color}
                                    className="mr-2"
                                    aria-hidden="true"
                                  />
                                  {category.attributes.name}
                                  <Check
                                    aria-hidden="true"
                                    className={cn(
                                      "ml-auto",
                                      Number(category.id) === field.value
                                        ? "opacity-100"
                                        : "opacity-0",
                                    )}
                                  />
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    {categories.length === 0 && (
                      <Link
                        className="text-sm underline mt-1"
                        href="/finances/donation-categories"
                      >
                        {t("donations.campaigns.actions.create_category")}
                      </Link>
                    )}
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <DateField
                form={form}
                name="startDate"
                label={t("donations.campaigns.fields.start_date")}
                placeholder={t(
                  "donations.campaigns.fields.start_date_placeholder",
                )}
              />
              <DateField
                form={form}
                name="endDate"
                label={t("donations.campaigns.fields.end_date")}
                placeholder={t(
                  "donations.campaigns.fields.end_date_placeholder",
                )}
              />
            </div>

            <Controller
              control={form.control}
              name="churchId"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={churchFieldId}>
                    {t("donations.campaigns.fields.church")}
                  </FieldLabel>
                  <ChruchComboboxField
                    type="openField"
                    id={churchFieldId}
                    aria-invalid={fieldState.invalid}
                    value={field.value ? Number(field.value) : undefined}
                    onChange={(val) =>
                      field.onChange(val ? Number(val) : undefined)
                    }
                    placeholder={t(
                      "donations.campaigns.fields.church_placeholder",
                    )}
                    emptyMessage={t("donations.campaigns.fields.church_empty")}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {t("donations.actions.cancel")}
            </Button>
            <Button
              type="submit"
              className="ml-2"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting
                ? t("donations.actions.saving")
                : selectedCampaign
                  ? t("donations.campaigns.actions.update_campaign")
                  : t("donations.campaigns.actions.create_campaign")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
