"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  buildNewsSchema,
  type NewsFormData,
} from "@/modules/news/validations";
import { NewsAttributes } from "@/modules/news/types";
import { useNewsMutations } from "@/modules/news/hooks/useNewsMutations";
import { useTranslation } from "@/context/i18n-context";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import ChruchComboboxField from "@/components/church-field";
import { NotificationRecipientsField } from "@/components/notification-recipients-field";
import { FilePickerField, type PickedFile } from "@/components/file-picker";
import {
  RichTextEditor,
  type RichTextEditorRef,
} from "@/components/rich-editor/rich-text-editor";

interface NewsFormProps {
  mode: "create" | "edit";
  initial_data?: NewsAttributes & { id?: string };
  id?: string;
}

export function NewsForm({ mode, initial_data, id }: NewsFormProps) {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { create, update } = useNewsMutations();

  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(() => {
    const resource = initial_data?.file?.data;
    if (!resource) return null;
    return {
      id: Number(resource.id),
      name: resource.attributes.name,
      original_name: resource.attributes.original_name,
      file_type: resource.attributes.file_type,
      file_extension: resource.attributes.file_extension,
      size: resource.attributes.size,
      url: resource.attributes.url,
    };
  });
  const editorRef = useRef<RichTextEditorRef | null>(null);

  const handleEditorReady = (methods: RichTextEditorRef) => {
    if (initial_data?.content) {
      methods.injectHTML(initial_data.content);
    }
  };

  const form = useForm<NewsFormData>({
    resolver: zodResolver(
      buildNewsSchema(locale === "en" ? "en" : "es")
    ) as Resolver<NewsFormData>,
    defaultValues: {
      title: initial_data?.title ?? "",
      content: initial_data?.content ?? "",
      category:
        (initial_data?.category as NewsFormData["category"]) ?? "announcement",
      status:
        initial_data?.status === "archived"
          ? "draft"
          : (initial_data?.status ?? "draft"),
      published_at: initial_data?.published_at ?? null,
      church_id: initial_data?.church_id ?? null,
      file_id: initial_data?.file_id ?? null,
      notification_recipients: initial_data?.notification_recipients ?? {
        mode: "all",
      },
    },
  });

  const watchedChurchId = useWatch({
    control: form.control,
    name: "church_id",
  });

  const onSubmit = async (data: NewsFormData) => {
    if (mode === "create") {
      await create.mutateAsync(data);
    } else {
      await update.mutateAsync({ id: id!, ...data });
    }
    router.push("/news");
    router.refresh();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <Controller
        control={form.control}
        name="title"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              {t("news.form.title_label")}
            </FieldLabel>
            <Input
              id={field.name}
              placeholder={t("news.form.title_placeholder")}
              aria-invalid={fieldState.invalid}
              {...field}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={form.control}
        name="church_id"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              {t("news.form.church_label")}
            </FieldLabel>
            <ChruchComboboxField
              type="openField"
              id={field.name}
              aria-invalid={fieldState.invalid}
              value={field.value ? Number(field.value) : undefined}
              onChange={(val) =>
                field.onChange(
                  val !== undefined && val !== null ? Number(val) : null,
                )
              }
              placeholder={t("news.form.church_placeholder")}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <div className="grid grid-cols-2 gap-4">
        <Controller
          control={form.control}
          name="category"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("news.form.category_label")}
              </FieldLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue
                    placeholder={t("news.form.category_placeholder")}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="announcement">
                    {t("news.categories.announcement")}
                  </SelectItem>
                  <SelectItem value="event">
                    {t("news.categories.event")}
                  </SelectItem>
                  <SelectItem value="internal">
                    {t("news.categories.internal")}
                  </SelectItem>
                  <SelectItem value="campaign">
                    {t("news.categories.campaign")}
                  </SelectItem>
                  <SelectItem value="testimony">
                    {t("news.categories.testimony")}
                  </SelectItem>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="status"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("news.form.status_label")}
              </FieldLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue
                    placeholder={t("news.form.status_placeholder")}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">
                    {t("news.status.draft")}
                  </SelectItem>
                  <SelectItem value="published">
                    {t("news.status.published")}
                  </SelectItem>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <Controller
        control={form.control}
        name="published_at"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              {t("news.form.published_at_label")}
            </FieldLabel>
            <Input
              id={field.name}
              type="datetime-local"
              aria-invalid={fieldState.invalid}
              value={field.value ?? ""}
              onChange={(e) => field.onChange(e.target.value || null)}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <FilePickerField
        label={t("news.form.image_label")}
        value={selectedFile}
        onChange={(file) => {
          setSelectedFile(file);
          form.setValue("file_id", file?.id ?? null);
        }}
        accept={["image/*"]}
        churchId={watchedChurchId ?? undefined}
      />

      <div className="space-y-2 pt-2 border-t">
        <NotificationRecipientsField form={form} />
      </div>

      <Field data-invalid={!!form.formState.errors.content}>
        <FieldLabel htmlFor="content">
          {t("news.form.content_label")}
        </FieldLabel>
        <RichTextEditor
          ref={editorRef}
          className="border rounded-md"
          onReady={handleEditorReady}
          onChange={(_markdown, html) => {
            form.setValue("content", html, { shouldValidate: true });
          }}
        />
        {form.formState.errors.content && (
          <FieldError errors={[form.formState.errors.content]} />
        )}
      </Field>

      <div className="flex justify-end pt-2">
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting
            ? t("news.form.btn_saving")
            : mode === "create"
              ? t("news.form.btn_create")
              : t("news.form.btn_update")}
        </Button>
      </div>
    </form>
  );
}
