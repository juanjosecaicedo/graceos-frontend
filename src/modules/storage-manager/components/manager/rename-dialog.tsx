"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";
import { buildRenameSchema, type RenameFormData } from "../../validations/folder";

export function RenameDialog() {
  const { t } = useTranslation();
  const { dialogs, mutations } = useStorage();
  const item = dialogs.of("rename")?.item ?? null;
  const max = item?.type === "folder" ? 50 : 255;
  const form = useForm<RenameFormData>({ resolver: zodResolver(buildRenameSchema(t, max)), defaultValues: { name: "" } });

  useEffect(() => {
    if (item) form.reset({ name: item.name });
  }, [item, form]);

  const onSubmit = ({ name }: RenameFormData) => {
    if (!item || name === item.name) return dialogs.close();
    mutations.rename.mutate({ item, name }, { onSuccess: dialogs.close });
  };

  return (
    <Dialog open={Boolean(item)} onOpenChange={(o) => !o && dialogs.close()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {t(item?.type === "folder" ? "storage_manager.rename_folder_title" : "storage_manager.rename_file_title")}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Controller
            control={form.control}
            name="name"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="rename-name">{t("storage_manager.new_name")}</FieldLabel>
                <Input id="rename-name" autoFocus aria-invalid={fieldState.invalid} {...field} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={dialogs.close}>{t("storage_manager.cancel")}</Button>
            <Button type="submit" disabled={mutations.rename.isPending}>{t("storage_manager.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
