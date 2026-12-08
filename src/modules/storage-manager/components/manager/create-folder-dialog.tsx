"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ColorSelectField } from "@/components/form/color-select-field";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";
import { buildFolderSchema, type FolderFormData } from "../../validations/folder";

/** Always creates inside the open folder; moving it elsewhere is a separate action. */
export function CreateFolderDialog() {
  const { t } = useTranslation();
  const { view, path, dialogs, mutations } = useStorage();
  const open = Boolean(dialogs.of("folder"));
  const form = useForm<FolderFormData>({
    resolver: zodResolver(buildFolderSchema(t)),
    defaultValues: { name: "", color: "#3b82f6" },
  });

  const close = () => {
    dialogs.close();
    form.reset();
  };

  const onSubmit = (values: FolderFormData) =>
    mutations.createFolder.mutate(
      { ...values, parent_id: view.folder_id ? Number(view.folder_id) : null },
      { onSuccess: close }
    );

  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("storage_manager.create_folder_title")}</DialogTitle>
          <DialogDescription>
            {t("storage_manager.create_folder_in", { name: path.current?.name ?? t("storage_manager.all_files") })}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <FieldGroup>
            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="folder-name">{t("storage_manager.folder_name")}</FieldLabel>
                  <Input id="folder-name" autoFocus aria-invalid={fieldState.invalid} placeholder={t("storage_manager.folder_name_placeholder")} {...field} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <ColorSelectField control={form.control} name="color" label={t("storage_manager.folder_color")} />
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={close}>{t("storage_manager.cancel")}</Button>
            <Button type="submit" disabled={mutations.createFolder.isPending}>{t("storage_manager.create")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
