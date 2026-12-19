"use client";

import { ReactNode, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useTranslation } from "@/context/i18n-context";
import { useKidsCheckinMutations } from "../../hooks/useKidsCheckinMutations";
import { KidAlertFormValues, createKidAlertSchema } from "../../validations/alert";
import { KidAlertFields } from "./kid-alert-fields";

interface Props {
  checkinId: string;
  roomId: string;
  childName: string;
  children: ReactNode;
}

/** "Your child needs you": pushes a notice to the guardians' phones. */
export function KidAlertDialog({ checkinId, roomId, childName, children }: Props) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { sendAlert } = useKidsCheckinMutations();
  const form = useForm<KidAlertFormValues>({
    resolver: zodResolver(createKidAlertSchema(t)),
    defaultValues: { reason: "crying", message: "" },
  });

  const submit = form.handleSubmit(async ({ reason, message }) => {
    await sendAlert.mutateAsync({ id: checkinId, roomId, data: { reason, message: message || null } });
    form.reset();
    setOpen(false);
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{t("kids_checkin.room.alert_title", { name: childName })}</DialogTitle>
            <DialogDescription>{t("kids_checkin.room.alert_description")}</DialogDescription>
          </DialogHeader>
          <KidAlertFields control={form.control} />
          <DialogFooter>
            <Button type="submit" disabled={sendAlert.isPending}>{t("kids_checkin.room.alert_send")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
