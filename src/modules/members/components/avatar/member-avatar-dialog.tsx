"use client";

import { useMemo, useState } from "react";
import { Controller, Resolver, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldError } from "@/components/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/context/i18n-context";
import { useMemberAvatarMutations } from "@/modules/members/hooks/useMemberAvatarMutations";
import type { MemberAttributes } from "@/modules/members/types/members";
import { getMemberAvatarSchema, type MemberAvatarFormData } from "@/modules/members/validations/memberAvatarValidation";
import { MemberAvatarPhotoField } from "./member-avatar-photo-field";
import { MemberAvatarPresetGrid } from "./member-avatar-preset-grid";

export function MemberAvatarDialog({ memberId, attrs, trigger }: { memberId: string; attrs: MemberAttributes; trigger: React.ReactNode }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(attrs.avatar_url);
  const { update, uploadPhoto } = useMemberAvatarMutations(memberId);
  const schema = useMemo(() => getMemberAvatarSchema(t), [t]);

  const form = useForm<MemberAvatarFormData>({
    resolver: zodResolver(schema) as Resolver<MemberAvatarFormData>,
    defaultValues: { avatar_type: attrs.avatar_type === "photo" ? "photo" : "preset", avatar_preset: attrs.avatar_preset ?? "" },
  });
  const type = useWatch({ control: form.control, name: "avatar_type" });
  const pending = update.isPending || uploadPhoto.isPending;

  const onSubmit = async (values: MemberAvatarFormData) => {
    if (values.avatar_type === "photo") {
      await uploadPhoto.mutateAsync(values.photo);
    } else {
      await update.mutateAsync({ avatar_type: "preset", avatar_preset: values.avatar_preset, preview_url: previewUrl });
    }
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("members.avatar.dialog_title")}</DialogTitle>
          <DialogDescription>{t("members.avatar.dialog_description", { name: attrs.full_name })}</DialogDescription>
        </DialogHeader>
        <form id="member-avatar-form" onSubmit={form.handleSubmit(onSubmit)}>
          <Tabs value={type} onValueChange={(value) => form.setValue("avatar_type", value as "preset" | "photo")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="preset">{t("members.avatar.tab_pack")}</TabsTrigger>
              <TabsTrigger value="photo">{t("members.avatar.tab_photo")}</TabsTrigger>
            </TabsList>
            <TabsContent value="preset" className="pt-4">
              <Controller control={form.control} name="avatar_preset" render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <MemberAvatarPresetGrid value={field.value} onChange={(preset) => { field.onChange(preset.key); setPreviewUrl(preset.url); }} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )} />
            </TabsContent>
            <TabsContent value="photo" className="pt-4">
              <Controller control={form.control} name="photo" render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <MemberAvatarPhotoField value={field.value as File | undefined} invalid={fieldState.invalid} onChange={field.onChange} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )} />
            </TabsContent>
          </Tabs>
        </form>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>{t("common.cancel")}</Button>
          <Button type="submit" form="member-avatar-form" disabled={pending}>{t("members.avatar.save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
