"use client"

import type { FieldValues, Path, UseFormReturn } from "react-hook-form"
import * as React from "react"
import { X } from "lucide-react"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { useTranslation } from "@/context/i18n-context"

interface TagsInputFieldProps<T extends FieldValues> {
  form: UseFormReturn<T>
  name: Path<T>
  label: string
  placeholder?: string
}

export default function TagsInputField<T extends FieldValues>({
  form,
  name,
  label,
  placeholder,
}: TagsInputFieldProps<T>) {
  const { t } = useTranslation()
  const [draft, setDraft] = React.useState("")

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => {
        const tags: string[] = Array.isArray(field.value) ? field.value : []

        const addTag = (raw: string) => {
          const value = raw.trim()
          if (!value || tags.includes(value)) return
          field.onChange([...tags, value])
          setDraft("")
        }

        const removeTag = (tag: string) => {
          field.onChange(tags.filter((t) => t !== tag))
        }

        return (
          <FormItem>
            <FormLabel>{label}</FormLabel>
            <FormControl>
              <div className="space-y-2">
                <Input
                  value={draft}
                  placeholder={placeholder ?? t("forms.tags_field.placeholder")}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === ",") {
                      e.preventDefault()
                      addTag(draft)
                    } else if (e.key === "Backspace" && !draft && tags.length > 0) {
                      removeTag(tags[tags.length - 1])
                    }
                  }}
                  onBlur={() => addTag(draft)}
                />
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="gap-1 pr-1">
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
            </FormControl>
            <FormMessage />
          </FormItem>
        )
      }}
    />
  )
}
