"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { useMembersMutations } from "@/modules/members/hooks/useMembersMutations";
import { attendanceKeys } from "../../types/attendance-keys";
import type { Gathering } from "../../types/gatherings";
import { getQuickVisitorSchema, type QuickVisitorFormValues } from "../../validations";

const FIELDS = [
  { name: "first_name", type: "text", autoComplete: "off" },
  { name: "last_name", type: "text", autoComplete: "off" },
  { name: "phone", type: "tel", autoComplete: "off" },
] as const;

const NOT_ASKED = { email: null, address: null, document_type: null, document_number: null, birth_date: null, gender: null, marital_status: null };

export function VisitorDialog({ name, gathering, onClose, onRegistered }: {
  name: string;
  gathering: Gathering;
  onClose: () => void;
  onRegistered: (id: number) => void;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { createVisitor } = useMembersMutations();
  const [first_name = "", ...rest] = name.trim().split(/\s+/);
  const { register, handleSubmit, formState: { errors } } = useForm<QuickVisitorFormValues>({
    resolver: zodResolver(getQuickVisitorSchema(t)),
    defaultValues: { first_name, last_name: rest.join(" "), phone: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    const { data } = await createVisitor.mutateAsync({
      ...NOT_ASKED,
      ...values,
      phone: values.phone || null,
      church_id: gathering.church.id,
      membership_date: gathering.date,
    });
    // La lista se vuelve a pedir antes de marcar, para que la persona ya esté.
    await queryClient.invalidateQueries({ queryKey: attendanceKeys.rosters() });
    onRegistered(Number(data.data.id));
    onClose();
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("attendances.visitor.title")}</DialogTitle>
          <DialogDescription>{t("attendances.visitor.description")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={(event) => { onSubmit(event).catch(() => { /* la mutación ya avisa */ }); }} noValidate className="flex flex-col gap-6">
          <FieldGroup>
            {FIELDS.map((field) => (
              <Field key={field.name} data-invalid={!!errors[field.name]}>
                <FieldLabel htmlFor={`visitor-${field.name}`}>{t(`attendances.visitor.${field.name}`)}</FieldLabel>
                <Input id={`visitor-${field.name}`} {...field} {...register(field.name)} className="h-11 text-base" aria-invalid={!!errors[field.name]} />
                <FieldError errors={[errors[field.name]]} />
              </Field>
            ))}
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" className="h-11 sm:h-10" onClick={onClose}>{t("common.cancel")}</Button>
            <Button type="submit" className="h-11 sm:h-10" disabled={createVisitor.isPending}>{t("attendances.visitor.submit")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
