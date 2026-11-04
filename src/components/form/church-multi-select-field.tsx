"use client";

import type {
  Control,
  FieldValues,
  Path,
  UseFormReturn,
} from "react-hook-form";
import { Controller } from "react-hook-form";
import { useEffect, useId, useRef, useState, useMemo } from "react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { CheckIcon, ChevronsUpDownIcon, XIcon, Loader2 } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import UnauthorizedAlert from "@/components/auth/unauthorized-alert";
import { useTranslation } from "@/context/i18n-context";
import { useInfiniteChurchesFromField } from "@/modules/churches/hooks/useChurchesQueries";
import { ChurchApi } from "@/modules/churches/api-client/church";
import { useQuery } from "@tanstack/react-query";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDistricts } from "@/modules/districts/hooks/useDistrictsQueries";

interface FieldProps<T extends FieldValues> {
  form?: UseFormReturn<T>;
  control?: Control<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  emptyMessage?: string;
  defaultValue?: number[];
  maxShownItems?: number;
  filterByDistrict?: boolean;
  onSelectAction?: (value: number[]) => void;
}

export default function ChurchMultiSelectField<T extends FieldValues>({
  form,
  control,
  name,
  label,
  placeholder,
  emptyMessage,
  defaultValue = [],
  maxShownItems = 3,
  filterByDistrict = true,
  onSelectAction = () => {},
}: FieldProps<T>) {
  const activeControl = control ?? form?.control;
  const { t } = useTranslation();
  const resolvedPlaceholder =
    placeholder ?? t("forms.church_multi_select.placeholder");
  const resolvedEmptyMessage =
    emptyMessage ?? t("forms.church_multi_select.empty_message");

  const { hasPermission } = usePermissions();
  const cantAssignChurches = hasPermission(PERMISSIONS.USERS.ASSIGN_CHURCHES);

  const [open, setOpen] = useState(false);
  const id = useId();
  const popoverId = useId();
  const [expanded, setExpanded] = useState(false);
  const [selectedChurchesMap, setSelectedChurchesMap] = useState<
    Record<number, string>
  >({});

  const [searchValue, setSearchValue] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [districtId, setDistrictId] = useState<string>("all");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchValue), 300);
    return () => clearTimeout(timer);
  }, [searchValue]);

  const { data: initialChurchesData } = useQuery({
    queryKey: ["churches", "initial", defaultValue],
    queryFn: () => ChurchApi.index({ "filter[id]": defaultValue.join(",") }),
    enabled: defaultValue.length > 0,
  });

  const { data: districtsData } = useDistricts(
    { per_page: 100 },
    { enabled: filterByDistrict },
  );

  const activeQuery = useInfiniteChurchesFromField(
    { search: debouncedSearch, perPage: 15, district_id: districtId },
    { enabled: open },
  );

  const churches = useMemo(() => {
    return activeQuery.data?.pages.flatMap((p) => p.data) ?? [];
  }, [activeQuery.data]);

  const churchNameMap = useMemo(() => {
    const map = new Map<number, string>();
    if (initialChurchesData?.data) {
      for (const c of initialChurchesData.data) {
        map.set(Number(c.id), c.attributes.name);
      }
    }
    for (const c of churches) {
      map.set(Number(c.id), c.attributes.name);
    }
    for (const [key, churchName] of Object.entries(selectedChurchesMap)) {
      map.set(Number(key), churchName);
    }
    return map;
  }, [initialChurchesData, churches, selectedChurchesMap]);

  useEffect(() => {
    const el = bottomRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          entry.isIntersecting &&
          activeQuery.hasNextPage &&
          !activeQuery.isFetchingNextPage
        ) {
          activeQuery.fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [
    activeQuery.hasNextPage,
    activeQuery.isFetchingNextPage,
    activeQuery.fetchNextPage,
    activeQuery,
  ]);

  if (!cantAssignChurches) {
    return (
      <UnauthorizedAlert
        requiredPermissions={[PERMISSIONS.USERS.ASSIGN_CHURCHES]}
        description={t("forms.church_multi_select.no_permission")}
      />
    );
  }

  return (
    <Controller
      control={activeControl}
      name={name}
      render={({ field, fieldState }) => {
        const selectedValues: number[] = Array.isArray(field.value)
          ? field.value
          : defaultValue;
        const visibleItems = expanded
          ? selectedValues
          : selectedValues.slice(0, maxShownItems);
        const hiddenCount = selectedValues.length - visibleItems.length;

        const toggleSelection = (valueId: number, churchName: string) => {
          const newValues = selectedValues.includes(valueId)
            ? selectedValues.filter((v) => v !== valueId)
            : [...selectedValues, valueId];
          field.onChange(newValues);
          if (onSelectAction) onSelectAction(newValues);
          setSelectedChurchesMap((prev) => ({
            ...prev,
            [valueId]: churchName,
          }));
        };

        const removeSelection = (valueId: number) => {
          const newValues = selectedValues.filter((v) => v !== valueId);
          field.onChange(newValues);
          if (onSelectAction) onSelectAction(newValues);
        };

        return (
          <Field data-invalid={fieldState.invalid} className="flex flex-col">
            <FieldLabel htmlFor={id}>{label}</FieldLabel>

            {filterByDistrict && (
              <div className="mb-2">
                <Select value={districtId} onValueChange={setDistrictId}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={t("forms.church_multi_select.filter_by_district")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("forms.church_multi_select.all_districts")}</SelectItem>
                    {districtsData?.data.map((district) => (
                      <SelectItem key={district.id} value={String(district.id)}>
                        {district.attributes.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <Popover
              open={open}
              onOpenChange={(o) => {
                setOpen(o);
                if (!o) setSearchValue("");
              }}
            >
              <PopoverTrigger asChild>
                <Button
                  id={id}
                  variant="outline"
                  role="combobox"
                  aria-expanded={open}
                  aria-controls={popoverId}
                  aria-invalid={fieldState.invalid}
                  className="h-auto min-h-8 w-full justify-between hover:bg-transparent"
                >
                  <div className="flex flex-wrap items-center gap-1 pr-2.5">
                    {selectedValues.length > 0 ? (
                      <>
                        {visibleItems.map((val) => {
                          const nameLabel = churchNameMap.get(val);

                          return (
                            <Badge key={val} variant="outline">
                              {nameLabel || t("common.loading")}
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-4 ml-1"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  removeSelection(val);
                                }}
                                asChild
                              >
                                <span>
                                  <XIcon className="size-3" />
                                </span>
                              </Button>
                            </Badge>
                          );
                        })}
                        {hiddenCount > 0 || expanded ? (
                          <Badge
                            variant="outline"
                            className="cursor-pointer"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setExpanded((prev) => !prev);
                            }}
                          >
                            {expanded
                              ? t("forms.church_multi_select.show_less")
                              : t("forms.church_multi_select.more_items", {
                                  count: hiddenCount,
                                })}
                          </Badge>
                        ) : null}
                      </>
                    ) : (
                      <span className="text-muted-foreground">
                        {resolvedPlaceholder}
                      </span>
                    )}
                  </div>
                  <ChevronsUpDownIcon
                    size={16}
                    className="text-muted-foreground/80 shrink-0"
                    aria-hidden="true"
                  />
                </Button>
              </PopoverTrigger>
              <PopoverContent
                id={popoverId}
                className="w-(--radix-popper-anchor-width) p-0"
                align="start"
              >
                <Command shouldFilter={false}>
                  <CommandInput
                    placeholder={resolvedPlaceholder}
                    value={searchValue}
                    onValueChange={setSearchValue}
                  />
                  <CommandList onWheel={(e) => e.stopPropagation()}>
                    {activeQuery.isLoading ? (
                      <div className="flex items-center justify-center py-6">
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                      </div>
                    ) : (
                      <>
                        <CommandEmpty>{resolvedEmptyMessage}</CommandEmpty>
                        <CommandGroup>
                          {churches.map((item) => (
                            <CommandItem
                              key={item.id}
                              value={String(item.id)}
                              onSelect={() =>
                                toggleSelection(
                                  Number(item.id),
                                  item.attributes.name,
                                )
                              }
                            >
                              {item.attributes.color && (
                                <span
                                  className="w-3 h-3 rounded-full shrink-0 mr-2"
                                  style={{
                                    backgroundColor: item.attributes.color,
                                  }}
                                />
                              )}
                              <span className="truncate">
                                {item.attributes.name}
                              </span>
                              {selectedValues.includes(Number(item.id)) && (
                                <CheckIcon size={16} className="ml-auto" />
                              )}
                            </CommandItem>
                          ))}
                          <div ref={bottomRef} className="py-1">
                            {activeQuery.isFetchingNextPage && (
                              <div className="flex justify-center py-2">
                                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                              </div>
                            )}
                          </div>
                        </CommandGroup>
                      </>
                    )}
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}
