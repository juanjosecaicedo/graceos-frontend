"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";
import { CreateRegistrationForm } from "@/modules/events/components/create-registration-form";

export function CreateRegistrationDialog({
  defaultEventId,
}: {
  defaultEventId?: string;
}) {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();

  return (
    <PermissionGuard permissions={[PERMISSIONS.EVENT_REGISTRATIONS.CREATE]}>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            <span>{t("events.registrations.new_button")}</span>
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t("events.registrations.form.title")}</DialogTitle>
            <DialogDescription>{t("events.registrations.form.description")}</DialogDescription>
          </DialogHeader>
          <CreateRegistrationForm
            defaultEventId={defaultEventId}
            onSuccess={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </PermissionGuard>
  );
}

