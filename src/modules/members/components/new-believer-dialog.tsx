"use client";

import { useState } from "react";
import { cn } from "cn";
import { Sparkles } from "lucide-react";
import type { ComponentProps } from "react";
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
import { NewBelieverForm } from "@/modules/members/components/new-believer-form";

export function NewBelieverDialog({
  defaultChurchId,
  triggerVariant = "outline",
}: {
  defaultChurchId?: number;
  triggerVariant?: ComponentProps<typeof Button>["variant"];
}) {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();

  return (
    <PermissionGuard permissions={[PERMISSIONS.MEMBERS.CREATE]}>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant={triggerVariant} className="gap-2">
            <Sparkles className={cn("h-4 w-4", triggerVariant === "outline" && "text-amber-500")} />
            <span>{t("members.actions.new_believer")}</span>
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[540px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("members.new_believer_dialog.title")}</DialogTitle>
            <DialogDescription>{t("members.new_believer_dialog.description")}</DialogDescription>
          </DialogHeader>
          <NewBelieverForm
            defaultChurchId={defaultChurchId}
            onSuccess={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </PermissionGuard>
  );
}

