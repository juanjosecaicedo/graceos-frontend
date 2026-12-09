"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { RenameValues, createRenameSchema } from "../../validations/friends";

interface Props {
  current: string;
  isTeam: boolean;
  disabled: boolean;
  onRename: (name: string) => void;
}

/** Gives a reported challenge or team a new name. */
export function FriendsRenameDialog({ current, isTeam, disabled, onRename }: Props) {
  const { t } = useTranslation();
  const k = (name: string, params?: Record<string, string | number>) => t(`daily_challenges.friends.reports.${name}`, params);
  const form = useForm<RenameValues>({ resolver: zodResolver(createRenameSchema(t, isTeam ? 40 : 60)), defaultValues: { name: "" } });
  const error = form.formState.errors.name;

  return (
    <Dialog onOpenChange={(open) => open && form.reset({ name: "" })}>
      <DialogTrigger asChild><Button variant="outline" size="sm" disabled={disabled}>{k("rename")}</Button></DialogTrigger>
      <DialogContent>
        <form onSubmit={form.handleSubmit((v) => onRename(v.name))} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{k("rename_title")}</DialogTitle>
            <DialogDescription>{k("rename_description", { name: current })}</DialogDescription>
          </DialogHeader>
          <Field data-invalid={Boolean(error)}>
            <FieldLabel htmlFor="new-name">{k("new_name")}</FieldLabel>
            <Input id="new-name" {...form.register("name")} aria-invalid={Boolean(error)} />
            <FieldError errors={[error]} />
          </Field>
          <DialogFooter><Button type="submit">{k("rename")}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
