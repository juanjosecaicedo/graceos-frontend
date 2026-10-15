"use client";

import type { Control, FieldValues, Path, UseFormReturn } from "react-hook-form";
import { Controller } from "react-hook-form";
import * as React from "react";
import { X } from "lucide-react";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";

interface TagsInputFieldProps<T extends FieldValues> {
  form?: UseFormReturn<T>;
  control?: Control<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  id?: string;
}

export default function TagsInputField<T extends FieldValues>({
  form,
  control,
  name,
  label,
  placeholder,
  id,
}: TagsInputFieldProps<T>) {
  const { t } = useTranslation();
  const [draft, setDraft] = React.useState("");
  const activeControl = control ?? form?.control;

  return (
    <Controller
      control={activeControl}
      name={name}
      render={({ field, fieldState }) => {
        const tags: string[] = Array.isArray(field.value) ? field.value : [];

        const addTag = (raw: string) => {
          const value = raw.trim();
          if (!value || tags.includes(value)) return;
          field.onChange([...tags, value]);
          setDraft("");
        };

        const removeTag = (tag: string) => {
          field.onChange(tags.filter((t) => t !== tag));
        };

        const inputId = id ?? field.name;

        return (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
            <div className="space-y-2">
              <Input
                id={inputId}
                value={draft}
                placeholder={placeholder ?? t("forms.tags_field.placeholder")}
                aria-invalid={fieldState.invalid}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addTag(draft);
                  } else if (
                    e.key === "Backspace" &&
                    !draft &&
                    tags.length > 0
                  ) {
                    removeTag(tags[tags.length - 1]);
                  }
                }}
                onBlur={() => addTag(draft)}
              />
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="gap-1 pr-1"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="rounded-full p-0.5 hover:bg-muted-foreground/20"
                        aria-label={t("forms.tags_field.remove")}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}
