"use client";

import { Loader2, X } from "lucide-react";
import {
  type Control,
  Controller,
  type FieldPath,
  type FieldValues,
  type UseFormReturn,
} from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import {
  useRecipientCatalog,
  useRecipientsPreview,
} from "@/hooks/use-recipients";
import type { RecipientMemberAttributes } from "@/lib/api/recipients";
import { cn } from "cn";
import {
  NotificationRecipients,
  NotificationRecipientMode,
  RECIPIENT_SEGMENT_TYPES,
  RecipientSegment,
  RecipientSegmentType,
} from "@/types/notifications";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { MultiSelectCombobox } from "@/components/ui/multi-select-combobox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const ORG_SEGMENT_TYPES: RecipientSegmentType[] = [
  "districts",
  "churches",
  "teams",
];

interface CatalogOption {
  value: number;
  label: string;
  color?: string;
}

function toCatalogOptions(
  type: RecipientSegmentType,
  data: { data: Array<{ id: string; attributes: unknown }> } | undefined,
): CatalogOption[] {
  if (!data) return [];
  const isOrg = ORG_SEGMENT_TYPES.includes(type);
  return data.data.map((item) => {
    if (isOrg) {
      const attrs = item.attributes as { name: string; color?: string };
      return { value: Number(item.id), label: attrs.name, color: attrs.color };
    }
    const attrs = item.attributes as RecipientMemberAttributes;
    return {
      value: Number(item.id),
      label: `${attrs.first_name} ${attrs.last_name}`,
      color: attrs.color,
    };
  });
}

interface SegmentRowProps {
  type: RecipientSegmentType;
  ids: number[];
  onChange: (ids: number[]) => void;
  onRemove: () => void;
  error?: string;
}

function SegmentRow({ type, ids, onChange, onRemove, error }: SegmentRowProps) {
  const { t } = useTranslation();
  const { data, isLoading } = useRecipientCatalog(type);
  const options = toCatalogOptions(type, data);

  return (
    <div className="space-y-2 rounded-md border border-border p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">
          {t(`notification_recipients.segment_types.${type}`)}
        </span>
        <Button
          type="button"
          variant="ghost"
          className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
          size="icon-sm"
          onClick={onRemove}
          aria-label={t("notification_recipients.remove_segment")}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
      {isLoading ? (
        <Skeleton className="h-9 w-full" />
      ) : (
        <MultiSelectCombobox
          options={options}
          selected={ids}
          onChange={onChange}
          placeholder={t("notification_recipients.search_placeholder")}
          emptyMessage={t("notification_recipients.empty_catalog")}
        />
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

function RecipientsPreview({
  recipients,
}: {
  recipients: NotificationRecipients;
}) {
  const { t } = useTranslation();
  const { data, isLoading, isError, isFetching } =
    useRecipientsPreview(recipients);

  if (
    recipients.mode === "custom" &&
    !(recipients.segments ?? []).some((s) => s.ids.length > 0)
  ) {
    return null;
  }

  if (isError) {
    return (
      <p className="text-sm text-muted-foreground">
        {t("notification_recipients.preview.unavailable")}
      </p>
    );
  }

  if (isLoading || !data) {
    return (
      <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        {t("notification_recipients.preview.loading")}
      </p>
    );
  }

  return (
    <p
      className={cn(
        "flex items-center gap-1.5 text-sm text-muted-foreground",
        isFetching && "opacity-70",
      )}
    >
      {isFetching && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      {data.count === 1
        ? t("notification_recipients.preview.count_one")
        : t("notification_recipients.preview.count_other", {
            count: data.count,
          })}
    </p>
  );
}

interface NotificationRecipientsFieldProps<
  TFieldValues extends FieldValues & {
    notification_recipients: NotificationRecipients;
  },
> {
  form?: UseFormReturn<TFieldValues>;
  control?: Control<TFieldValues>;
  name?: FieldPath<TFieldValues>;
}

interface SegmentsFieldErrors {
  segments?: {
    message?: string;
  } & Record<number, { ids?: { message?: string } } | undefined>;
}

export function NotificationRecipientsField<
  TFieldValues extends FieldValues & {
    notification_recipients: NotificationRecipients;
  },
>({
  form,
  control: propControl,
  name = "notification_recipients" as FieldPath<TFieldValues>,
}: NotificationRecipientsFieldProps<TFieldValues>) {
  const { t } = useTranslation();
  const control = propControl ?? form?.control;

  if (!control) {
    throw new Error("NotificationRecipientsField requiere pasar 'form' o 'control'");
  }

  const nestedErrors = form?.formState?.errors?.notification_recipients as
    | SegmentsFieldErrors
    | undefined;
  const segmentsRootError = nestedErrors?.segments?.message;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const recipients = (field.value as NotificationRecipients) ?? {
          mode: "all",
        };
        const segments = recipients.segments ?? [];
        const usedTypes = new Set(segments.map((segment) => segment.type));
        const availableTypes = RECIPIENT_SEGMENT_TYPES.filter(
          (type) => !usedTypes.has(type),
        );

        const setMode = (mode: string) => {
          if (!mode) return;
          const nextMode = mode as NotificationRecipientMode;
          field.onChange(
            nextMode === "custom"
              ? { mode: nextMode, segments }
              : { mode: nextMode },
          );
        };

        const addSegment = (type: string) => {
          const nextSegments: RecipientSegment[] = [
            ...segments,
            { type: type as RecipientSegmentType, ids: [] },
          ];
          field.onChange({ mode: "custom", segments: nextSegments });
        };

        const removeSegment = (type: RecipientSegmentType) => {
          field.onChange({
            mode: "custom",
            segments: segments.filter((segment) => segment.type !== type),
          });
        };

        const updateSegmentIds = (
          type: RecipientSegmentType,
          ids: number[],
        ) => {
          field.onChange({
            mode: "custom",
            segments: segments.map((segment) =>
              segment.type === type ? { ...segment, ids } : segment,
            ),
          });
        };

        return (
          <Field data-invalid={fieldState.invalid} className="space-y-3">
            <FieldLabel htmlFor={field.name}>
              {t("notification_recipients.label")}
            </FieldLabel>

            <ToggleGroup
              type="single"
              variant="outline"
              value={recipients.mode}
              onValueChange={setMode}
              className="flex-wrap justify-start"
            >
              <ToggleGroupItem value="all">
                {t("notification_recipients.mode.all")}
              </ToggleGroupItem>
              <ToggleGroupItem value="local_church">
                {t("notification_recipients.mode.local_church")}
              </ToggleGroupItem>
              <ToggleGroupItem value="custom">
                {t("notification_recipients.mode.custom")}
              </ToggleGroupItem>
            </ToggleGroup>

            {recipients.mode === "custom" && (
              <div className="space-y-3">
                {segments.map((segment, index) => (
                  <SegmentRow
                    key={segment.type}
                    type={segment.type}
                    ids={segment.ids}
                    onChange={(ids) => updateSegmentIds(segment.type, ids)}
                    onRemove={() => removeSegment(segment.type)}
                    error={nestedErrors?.segments?.[index]?.ids?.message}
                  />
                ))}

                {segments.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    {t("notification_recipients.empty_segments")}
                  </p>
                )}

                {availableTypes.length > 0 && (
                  <Select value="" onValueChange={addSegment}>
                    <SelectTrigger className="w-full sm:w-64">
                      <SelectValue
                        placeholder={t(
                          "notification_recipients.add_segment_placeholder",
                        )}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {availableTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {t(`notification_recipients.segment_types.${type}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                {segmentsRootError && (
                  <p className="text-sm text-destructive">
                    {segmentsRootError}
                  </p>
                )}
              </div>
            )}

            <RecipientsPreview recipients={recipients} />

            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}
