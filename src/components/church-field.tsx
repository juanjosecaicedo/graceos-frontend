"use client";

import { Check, ChevronsUpDown, Loader2, XIcon } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import {
  useChurch,
  useInfiniteChurchesFromField,
  useInfinitePublicChurches,
} from "@/modules/churches/hooks/useChurchesQueries";
import { ChurchFromFieldResource } from "@/modules/churches/types";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { useDistricts } from "@/modules/districts/hooks/useDistrictsQueries";
import { useTranslation } from "@/context/i18n-context";
import { useScopedChurchValue } from "@/modules/church-scope/hooks/useScopedChurchValue";

interface ChurchFieldAdapter {
  value?: unknown;
  onChange: (...event: unknown[]) => void;
}

interface BaseChruchComboboxFieldProps {
  placeholder: string;
  emptyMessage?: string;
  inChurch?: boolean;
  enabledClearButton?: boolean;
  onChange?: (value?: number) => void;
  className?: string;
  isPublic?: boolean;
  filterByType?: boolean;
  filterByDistrict?: boolean;
  disabled?: boolean;
  /** El selector actúa como filtro: queda fijado a la sede activa. */
  asFilter?: boolean;
  id?: string;
  "aria-invalid"?: boolean;
}

interface FormFieldProps extends BaseChruchComboboxFieldProps {
  type: "formField";
  field: ChurchFieldAdapter;
}

interface OpenFieldProps extends BaseChruchComboboxFieldProps {
  type: "openField";
  field?: ChurchFieldAdapter;
  value?: number | null;
}

type ChruchComboboxFieldProps = FormFieldProps | OpenFieldProps;

export default function ChruchComboboxField(props: ChruchComboboxFieldProps) {
  const {
    type,
    field,
    onChange,
    placeholder,
    emptyMessage = "No hay iglesias",
    inChurch,
    enabledClearButton,
    className,
    isPublic,
    filterByType,
    filterByDistrict,
    disabled,
    asFilter,
    id,
    "aria-invalid": ariaInvalid,
  } = props;
  const propsValue = type === "openField" ? props.value : undefined;
  const { t } = useTranslation();

  const [open, setOpen] = useState(false);
  const [internalValue, setInternalValue] = useState<number | undefined>(
    undefined,
  );
  const [selectedLabel, setSelectedLabel] = useState<string | undefined>(
    undefined,
  );
  const [searchValue, setSearchValue] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const comboboxId = useId();

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchValue), 300);
    return () => clearTimeout(timer);
  }, [searchValue]);

  const value =
    type === "openField"
      ? propsValue !== undefined
        ? propsValue
        : internalValue
      : (field.value as number | undefined);

  const { isFixed, churches: scopeChurches } = useScopedChurchValue({
    value,
    asFilter,
    // `inChurch` elige "otra" sede (traslados): no se precarga.
    disabled: isPublic || inChurch || disabled,
    onChange: (churchId) => {
      if (type === "openField" && propsValue === undefined) setInternalValue(churchId);
      onChange?.(churchId);
    },
  });

  const { data: initialChurch } = useChurch(value ?? undefined, {
    enabled: !!value && !selectedLabel && !isPublic,
  });

  const [churchType, setChurchType] = useState<string | null>(null);
  const [districtId, setDistrictId] = useState<string>("all");

  const { data: districtsData } = useDistricts(
    { per_page: 100 },
    { enabled: !!filterByDistrict && !isPublic },
  );

  const infiniteFromField = useInfiniteChurchesFromField(
    {
      search: debouncedSearch,
      perPage: 15,
      type: churchType ?? undefined,
      district_id: districtId,
    },
    { enabled: !isPublic && open },
  );
  const infinitePublic = useInfinitePublicChurches(
    { search: debouncedSearch, perPage: 15 },
    { enabled: !!isPublic && open },
  );

  const activeQuery = isPublic ? infinitePublic : infiniteFromField;

  const churches = useMemo(() => {
    const all = activeQuery.data?.pages.flatMap((p) => p.data) ?? [];
    const unique = Array.from(
      new Map(all.map((c) => [String(c.id), c])).values(),
    );
    if (unique.length === 1 && inChurch) return [];
    return unique;
  }, [activeQuery.data, inChurch]);

  const messageEmpty = useMemo(() => {
    if (churches.length === 0 && inChurch) return t("forms.church_field.no_other_churches");
    return emptyMessage;
  }, [churches, inChurch, emptyMessage, t]);

  const {
    hasNextPage,
    isFetchingNextPage,
    isFetching,
    isError,
    fetchNextPage,
  } = activeQuery;

  useEffect(() => {
    const el = bottomRef.current;
    if (!el || !open) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          entry.isIntersecting &&
          hasNextPage &&
          !isFetchingNextPage &&
          !isFetching &&
          !isError
        ) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [
    open,
    hasNextPage,
    isFetchingNextPage,
    isFetching,
    isError,
    fetchNextPage,
  ]);

  const selectedName =
    selectedLabel ??
    scopeChurches.find((c) => c.id === value)?.name ??
    initialChurch?.data.attributes.name ??
    churches.find((c: ChurchFromFieldResource) => Number(c.id) === value)
      ?.attributes.name;

  const handleSelect = (churchId: number, churchName: string) => {
    if (type === "openField" && propsValue === undefined) {
      setInternalValue(churchId);
    }
    setSelectedLabel(churchName);
    onChange?.(churchId);
  };

  const handleClear = () => {
    if (type === "openField" && propsValue === undefined) {
      setInternalValue(undefined);
    }
    setSelectedLabel(undefined);
    onChange?.(undefined);
  };

  const triggerButton = (
    <Button
      id={id}
      aria-invalid={ariaInvalid}
      disabled={disabled || isFixed}
      variant="outline"
      role="combobox"
      aria-expanded={open}
      aria-controls={comboboxId}
      className={cn(
        "justify-between",
        !value && "text-muted-foreground",
        className,
      )}
    >
      {value ? selectedName : placeholder}
      <ChevronsUpDown className="opacity-50" />
    </Button>
  );

  const churchTypes = [
    { value: "all", label: t("forms.church_field.type_all") },
    { value: "church", label: t("forms.church_field.type_church") },
    { value: "child_church", label: t("forms.church_field.type_child_church") },
    { value: "cell", label: t("forms.church_field.type_cell") },
    { value: "preaching_point", label: t("forms.church_field.type_preaching_point") },
    { value: "mission_field", label: t("forms.church_field.type_mission_field") },
  ];

  return (
    <>
      {filterByType && (
        <Select
          value={churchType ?? ""}
          onValueChange={(value) => setChurchType(value)}
        >
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder={t("forms.church_field.select_type")} />
          </SelectTrigger>
          <SelectContent>
            {churchTypes.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      {filterByDistrict && (
        <Select
          value={districtId}
          onValueChange={(value) => setDistrictId(value)}
        >
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder={t("forms.church_field.select_district")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("forms.church_field.all_districts")}</SelectItem>
            {districtsData?.data.map((district) => (
              <SelectItem key={district.id} value={String(district.id)}>
                {district.attributes.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      <Popover
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) setSearchValue("");
        }}
      >
        <PopoverTrigger asChild>{triggerButton}</PopoverTrigger>
        <PopoverContent id={comboboxId} className="p-0">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder={placeholder}
              className="h-9"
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
                  <CommandEmpty>{messageEmpty}</CommandEmpty>
                  <CommandGroup>
                    {churches.map((church: ChurchFromFieldResource) => (
                      <CommandItem
                        value={church.id}
                        key={church.id}
                        onSelect={() =>
                          handleSelect(
                            Number(church.id),
                            church.attributes.name,
                          )
                        }
                      >
                        {church.attributes.color && (
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: church.attributes.color }}
                          />
                        )}

                        <span>{church.attributes.name}</span>
                        <Check
                          className={cn(
                            "ml-auto",
                            Number(church.id) === value
                              ? "opacity-100"
                              : "opacity-0",
                          )}
                        />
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
      {enabledClearButton && !isFixed && value && (
        <Button
          variant="outline"
          className="border-none px-1"
          title={t("forms.church_field.clear")}
          onClick={handleClear}
        >
          <XIcon size={16} />
        </Button>
      )}
    </>
  );
}
