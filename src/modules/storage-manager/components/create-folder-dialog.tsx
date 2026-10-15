"use client";

import { useState } from "react";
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
import { FolderPlus } from "lucide-react";
import { FolderSelector } from "./folder-selector";
import { useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  FolderFormData,
  folderSchema,
} from "@/modules/storage-manager/validations/folder";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ColorSelectField } from "@/components/form/color-select-field";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "@/context/i18n-context";

export function CreateFolderDialog() {
  const [open, setOpen] = useState(false);
  const searchParams = useSearchParams();
  const folderId = searchParams.get("id") || "";
  const [parentId, setParentId] = useState("");
  const { t } = useTranslation();

  const form = useForm<FolderFormData>({
    resolver: zodResolver(folderSchema),
    defaultValues: {
      name: "",
      parent_id: folderId ? parseInt(folderId) : undefined,
      color: "#3b82f6",
    },
  });

  const queryClient = useQueryClient();

  const onSubmit = async (values: FolderFormData) => {
    try {
      const response = await fetch("/api/folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (response.ok) {
        await queryClient.invalidateQueries({
          queryKey: ["folder-contents"],
        });

        await queryClient.invalidateQueries({
          queryKey: ["folder-tree"],
        });

        setOpen(false);
        form.reset();
        setParentId("");
      }
    } catch (error) {
      console.error("Error al crear carpeta:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <FolderPlus className="size-4" />
          <span>{t("storage_manager.new_folder")}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t("storage_manager.create_folder_title")}</DialogTitle>
          <DialogDescription>
            {t("storage_manager.create_folder_desc")}
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
        >
          <FieldGroup className="flex flex-col gap-4">
            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>{t("storage_manager.folder_name")}</FieldLabel>
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder={t("storage_manager.folder_name_placeholder")}
                    {...field}
                  />
                  <FieldDescription>
                    {t("storage_manager.folder_name_desc")}
                  </FieldDescription>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <ColorSelectField
              control={form.control}
              name="color"
              label={t("storage_manager.folder_color")}
            />

            <Controller
              control={form.control}
              name="parent_id"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>{t("storage_manager.parent_folder")}</FieldLabel>
                  <FolderSelector
                    value={parentId}
                    onValueChange={(value) => {
                      field.onChange(value ? parseInt(value) : undefined);
                      setParentId(value);
                    }}
                    placeholder={t("storage_manager.select_folder")}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </FieldGroup>

          <DialogFooter className="mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              {t("storage_manager.cancel")}
            </Button>
            <Button type="submit">{t("storage_manager.create")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
