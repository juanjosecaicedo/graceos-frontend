"use client";

import type { FieldValues } from "react-hook-form";
import { Controller, useWatch } from "react-hook-form";
import { useId, useMemo, useState } from "react";
import { ChevronsUpDownIcon } from "lucide-react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { MemberMultiSelectBadges } from "./member-multi-select/member-multi-select-badges";
import { MemberMultiSelectList } from "./member-multi-select/member-multi-select-list";
import { useMemberMultiSelect } from "./member-multi-select/use-member-multi-select";
import type { MemberMultiSelectFieldProps, MemberMultiSelectItem } from "./member-multi-select/types";

export type { MemberMultiSelectFieldProps, MemberMultiSelectItem };

export function MemberMultiSelectField<T extends FieldValues>(props: MemberMultiSelectFieldProps<T>) {
  const {
    form, control, name, label, placeholder, searchPlaceholder, emptyMessage,
    defaultValue = [], initialMembers = [], maxShownItems = 3,
    filterPastor, filterChurchId, disabled = false, onSelectAction,
  } = props;
  const activeControl = control ?? form?.control;
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const popoverId = useId();

  const watchedValue = useWatch({ control: activeControl, name });
  const watchedIds = useMemo<number[]>(
    () => (Array.isArray(watchedValue) ? watchedValue.map((v: unknown) => Number(v)) : defaultValue),
    [watchedValue, defaultValue],
  );

  const ms = useMemberMultiSelect({
    open, selectedIds: watchedIds, initialMembers, filterPastor, filterChurchId,
  });

  const resolvedPlaceholder = placeholder ?? t("forms.member_multi_select.placeholder");

  return (
    <Controller
      control={activeControl}
      name={name}
      render={({ field, fieldState }) => {
        const selectedValues: number[] = Array.isArray(field.value)
          ? field.value.map((v: unknown) => Number(v))
          : defaultValue;
        const updateSelection = (nextValues: number[]) => {
          field.onChange(nextValues);
          onSelectAction?.(nextValues);
        };
        return (
          <Field data-invalid={fieldState.invalid} className="flex flex-col">
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <Popover
              open={open}
              onOpenChange={(nextOpen) => {
                if (disabled) return;
                setOpen(nextOpen);
                if (!nextOpen) ms.setSearchValue("");
              }}
            >
              <PopoverTrigger asChild>
                <Button
                  id={id} type="button" variant="outline" role="combobox" disabled={disabled}
                  aria-expanded={open} aria-controls={popoverId} aria-invalid={fieldState.invalid}
                  className="h-auto min-h-9 w-full justify-between hover:bg-transparent"
                >
                  <div className="flex flex-wrap items-center gap-1 pr-2.5 text-left">
                    <MemberMultiSelectBadges
                      selectedValues={selectedValues} maxShownItems={maxShownItems} expanded={expanded}
                      onToggleExpanded={() => setExpanded((prev) => !prev)} memberMap={ms.memberMap}
                      placeholder={resolvedPlaceholder} disabled={disabled}
                      onRemove={(val) => updateSelection(selectedValues.filter((v) => v !== val))}
                    />
                  </div>
                  <ChevronsUpDownIcon size={16} className="text-muted-foreground/80 shrink-0" aria-hidden="true" />
                </Button>
              </PopoverTrigger>
              <PopoverContent id={popoverId} className="w-(--radix-popover-trigger-width) p-0" align="start">
                <MemberMultiSelectList
                  searchPlaceholder={searchPlaceholder ?? t("forms.member_multi_select.search_placeholder")}
                  emptyMessage={emptyMessage ?? t("forms.member_multi_select.empty_message")}
                  searchValue={ms.searchValue} onSearchChange={ms.setSearchValue}
                  isLoading={ms.isLoading} isFetchingNextPage={ms.isFetchingNextPage}
                  members={ms.members} selectedValues={selectedValues} bottomRef={ms.bottomRef}
                  onToggle={(item) => {
                    ms.rememberMember(item);
                    updateSelection(
                      selectedValues.includes(item.id)
                        ? selectedValues.filter((v) => v !== item.id)
                        : [...selectedValues, item.id],
                    );
                  }}
                />
              </PopoverContent>
            </Popover>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}

export default MemberMultiSelectField;