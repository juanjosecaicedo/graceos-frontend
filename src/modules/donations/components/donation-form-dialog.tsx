"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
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
import { Controller, UseFormReturn } from "react-hook-form";
import { DonationFormData } from "@/modules/donations/validations";
import { DonationResource } from "@/modules/donations/types/donations";
import { CampaignResource } from "@/modules/donations/types/campaigns";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";
import DateField from "@/components/form/date-field";
import PriceField from "@/components/form/price-field";
import { Input } from "@/components/ui/input";
import MemberComboboxField from "@/components/member-field";
import { useTranslation } from "@/context/i18n-context";

interface DonationFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<DonationFormData>;
  onSubmit: (data: DonationFormData) => Promise<void>;
  selectedDonation: DonationResource | null;
  onReset: () => void;
  campaigns: CampaignResource[];
  churchId?: number;
}

export function DonationFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selectedDonation,
  onReset,
  campaigns,
  churchId,
}: DonationFormDialogProps) {
  const { t } = useTranslation();
  const baseId = useId();
  const campaignFieldId = `${baseId}-campaignId`;
  const campaignComboboxId = `${baseId}-campaign-listbox`;
  const donorFieldId = `${baseId}-donor`;
  const memberFieldId = `${baseId}-memberId`;
  const donorHintId = `${baseId}-donor-hint`;
  const typeFieldId = `${baseId}-type`;
  const noteFieldId = `${baseId}-note`;
  const [campaignOpen, setCampaignOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onReset}>
          <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
          {t("donations.actions.new_donation")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {selectedDonation
              ? t("donations.form.edit_title")
              : t("donations.form.create_title")}
          </DialogTitle>
          <DialogDescription>
            {selectedDonation
              ? t("donations.form.edit_description")
              : t("donations.form.create_description")}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="py-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Controller
                control={form.control}
                name="campaignId"
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    className="flex flex-col"
                  >
                    <FieldLabel htmlFor={campaignFieldId}>
                      {t("donations.fields.campaign")}
                    </FieldLabel>
                    <Popover open={campaignOpen} onOpenChange={setCampaignOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          id={campaignFieldId}
                          type="button"
                          aria-invalid={fieldState.invalid}
                          variant="outline"
                          role="combobox"
                          aria-expanded={campaignOpen}
                          aria-controls={campaignComboboxId}
                          className={cn(
                            "w-full justify-between",
                            !field.value && "text-muted-foreground",
                          )}
                        >
                          {field.value
                            ? campaigns.find(
                                (c) => Number(c.id) === field.value,
                              )?.attributes.name
                            : t("donations.fields.campaign_placeholder")}
                          <ChevronsUpDown
                            className="opacity-50"
                            aria-hidden="true"
                          />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent
                        id={campaignComboboxId}
                        className="w-[220px] p-0"
                      >
                        <Command>
                          <CommandInput
                            placeholder={t("donations.fields.campaign_search")}
                            className="h-9"
                          />
                          <CommandList>
                            <CommandEmpty>
                              {t("donations.fields.campaign_empty")}
                            </CommandEmpty>
                            <CommandGroup>
                              {campaigns.map((campaign) => (
                                <CommandItem
                                  value={campaign.attributes.name}
                                  key={campaign.id}
                                  onSelect={() => {
                                    form.setValue(
                                      "campaignId",
                                      Number(campaign.id),
                                      { shouldValidate: true, shouldDirty: true },
                                    );
                                    setCampaignOpen(false);
                                  }}
                                >
                                  {campaign.attributes.name}
                                  <Check
                                    aria-hidden="true"
                                    className={cn(
                                      "ml-auto",
                                      Number(campaign.id) === field.value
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
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <DateField
                form={form}
                name="date"
                label={t("donations.fields.date")}
                placeholder={t("donations.fields.date_placeholder")}
              />
            </div>

            <fieldset
              aria-describedby={donorHintId}
              className="border border-border/80 rounded-lg p-3 space-y-3 bg-muted/10"
            >
              <legend className="sr-only">
                {t("donations.fields.donor_group_label")}
              </legend>
              <Controller
                control={form.control}
                name="donor"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={donorFieldId}>
                      {t("donations.fields.donor")}
                    </FieldLabel>
                    <Input
                      {...field}
                      id={donorFieldId}
                      aria-invalid={fieldState.invalid}
                      aria-describedby={donorHintId}
                      placeholder={t("donations.fields.donor_placeholder")}
                      value={field.value ?? ""}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="memberId"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={memberFieldId}>
                      {t("donations.fields.member")}
                    </FieldLabel>
                    <MemberComboboxField
                      type="openField"
                      id={memberFieldId}
                      aria-invalid={fieldState.invalid}
                      value={field.value ? Number(field.value) : undefined}
                      onChange={(val) =>
                        field.onChange(val ? Number(val) : undefined)
                      }
                      placeholder={t("donations.fields.member_placeholder")}
                      emptyMessage={t("donations.fields.member_empty")}
                      filterChurchId={churchId}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <p
                id={donorHintId}
                className="text-xs bg-amber-500/10 text-amber-900 dark:text-amber-300 rounded-md p-2 border border-amber-500/20"
              >
                {t("donations.fields.donor_member_hint")}
              </p>
            </fieldset>

            <PriceField
              form={form}
              name="amount"
              label={t("donations.fields.amount")}
              placeholder={t("donations.fields.amount_placeholder")}
            />

            <Controller
              control={form.control}
              name="type"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={typeFieldId}>
                    {t("donations.fields.type")}
                  </FieldLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value ?? ""}
                  >
                    <SelectTrigger
                      id={typeFieldId}
                      aria-invalid={fieldState.invalid}
                      className="w-full"
                    >
                      <SelectValue
                        placeholder={t("donations.fields.type_placeholder")}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="anonymous">
                        {t("donations.types.anonymous")}
                      </SelectItem>
                      <SelectItem value="identified">
                        {t("donations.types.identified")}
                      </SelectItem>
                      <SelectItem value="member">
                        {t("donations.types.member")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="note"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={noteFieldId}>
                    {t("donations.fields.note")}
                  </FieldLabel>
                  <Textarea
                    {...field}
                    id={noteFieldId}
                    aria-invalid={fieldState.invalid}
                    placeholder={t("donations.fields.note_placeholder")}
                    value={field.value ?? ""}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          <DialogFooter className="mt-2">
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
                : selectedDonation
                  ? t("donations.actions.update_donation")
                  : t("donations.actions.create_donation")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
