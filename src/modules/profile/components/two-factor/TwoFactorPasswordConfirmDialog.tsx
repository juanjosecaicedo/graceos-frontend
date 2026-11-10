"use client";

import type { UseFormReturn } from "react-hook-form";
import { RefreshCw, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import PasswordField from "@/components/password-field";
import { useTranslation } from "@/context/i18n-context";
import type { PasswordConfirmFormValues } from "./twoFactorSchemas";

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<PasswordConfirmFormValues>;
  onSubmit: (values: PasswordConfirmFormValues) => void;
  isPending: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  pendingLabel: string;
  isDestructive?: boolean;
}

export function TwoFactorPasswordConfirmDialog({
  isOpen, onOpenChange, form, onSubmit, isPending,
  title, description, confirmLabel, pendingLabel, isDestructive,
}: Props) {
  const { t } = useTranslation();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { onOpenChange(open); if (!open) form.reset({ current_password: "" }); }}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle className={`flex items-center gap-2 ${isDestructive ? "text-destructive" : ""}`}>
              {isDestructive ? <ShieldAlert className="size-5" /> : <RefreshCw className="size-5 text-primary" />}
              {title}
            </DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <FieldGroup>
              <PasswordField
                control={form.control}
                name="current_password"
                label={t("two_factor.disable_dialog.password_label")}
                placeholder={t("two_factor.disable_dialog.password_placeholder")}
              />
            </FieldGroup>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              {t("two_factor.disable_dialog.cancel")}
            </Button>
            <Button type="submit" variant={isDestructive ? "destructive" : "default"} disabled={isPending}>
              {isPending && <Spinner className="mr-2 size-4" />}
              {isPending ? pendingLabel : confirmLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
